// Seedream 5.5 生图管线：并发、重试、断点续跑。
// 用法：ARK_API_KEY=xxx node tools/gen-assets.mjs [--only id1,id2] [--force] [--conc 3]
// 产物：_raw/<id>.png|jpg（原图，不入库），随后用 tools/build-assets.py 转 webp 到 dist/assets/vn/。
import fs from 'node:fs/promises';
import path from 'node:path';
import { BY_ID, JOBS } from './prompts.mjs';

const ENDPOINT = 'https://ark.cn-beijing.volces.com/api/v3/images/generations';
const MODEL = 'doubao-seedream-5-5-261028';
const RAW = path.resolve('_raw');
const KEY = process.env.ARK_API_KEY;

if (!KEY) {
  console.error('缺少 ARK_API_KEY 环境变量（仅本地设置，禁止写入代码）');
  process.exit(1);
}

const args = process.argv.slice(2);
const force = args.includes('--force');
const concArg = args.indexOf('--conc');
const conc = concArg >= 0 ? Number(args[concArg + 1]) : 3;
const onlyArg = args.indexOf('--only');
const only = onlyArg >= 0 ? args[onlyArg + 1].split(',').map(s => s.trim()).filter(Boolean) : null;

const jobs = only ? only.map(id => BY_ID[id]).filter(Boolean) : JOBS;
if (!jobs.length) { console.error('没有可执行的任务'); process.exit(1); }

await fs.mkdir(RAW, { recursive: true });

const sleep = ms => new Promise(r => setTimeout(r, ms));
let done = 0;
const failed = [];

async function request(job) {
  const body = {
    model: MODEL,
    prompt: job.prompt,
    size: `${job.width}x${job.height}`,
    output_format: job.format,
    watermark: false,
    response_format: 'url'
  };
  if (job.transparent) body.background = 'transparent';
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
        body: JSON.stringify(body)
      });
      const text = await res.text();
      if (!res.ok) throw new Error(`HTTP ${res.status} ${text.slice(0, 220)}`);
      const json = JSON.parse(text);
      const url = json?.data?.[0]?.url;
      if (!url) throw new Error('响应里没有图片 URL');
      const img = await fetch(url);
      if (!img.ok) throw new Error(`下载失败 HTTP ${img.status}`);
      return Buffer.from(await img.arrayBuffer());
    } catch (error) {
      if (attempt === 4) throw error;
      const wait = 1200 * attempt * attempt;
      console.warn(`  ↻ ${job.id} 第 ${attempt} 次失败：${String(error.message).slice(0, 140)}；${wait}ms 后重试`);
      await sleep(wait);
    }
  }
}

async function run(job) {
  const ext = job.format === 'png' ? 'png' : 'jpg';
  const out = path.join(RAW, `${job.id}.${ext}`);
  if (!force) {
    try { await fs.access(out); console.log(`✓ 已有 ${job.id}（跳过）`); done++; return; } catch {}
  }
  const t0 = Date.now();
  const buf = await request(job);
  await fs.writeFile(out, buf);
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`✓ ${job.id}  ${(buf.length / 1024).toFixed(0)} KB  ${secs}s  [${++done}/${jobs.length}]`);
}

async function worker(queue) {
  while (queue.length) {
    const job = queue.shift();
    try { await run(job); }
    catch (error) {
      failed.push(job.id);
      console.error(`✗ ${job.id} 失败：${String(error.message).slice(0, 300)}`);
    }
  }
}

console.log(`Seedream 任务 ${jobs.length} 个，并发 ${conc}`);
const queue = jobs.slice();
await Promise.all(Array.from({ length: Math.min(conc, jobs.length) }, () => worker(queue)));

const manifestPath = path.join(RAW, 'manifest.json');
let manifest = {};
try { manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8')); } catch {}
for (const job of jobs) {
  manifest[job.id] = { model: MODEL, size: [job.width, job.height], format: job.format, transparent: !!job.transparent };
}
await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2));

if (failed.length) { console.error(`\n失败 ${failed.length} 个：${failed.join(', ')}`); process.exit(1); }
console.log('\n全部完成。');
