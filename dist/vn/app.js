import { createRenderer } from './engine.js';
import { CHAPTERS, SCENES, CAMS, CHARACTERS, KNOWLEDGE, TOTAL_KNOWLEDGE } from './story.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const mobile = () => window.innerWidth <= 720;
const url = id => `assets/vn/${id}.webp`;

const MODES = { ink: 1, silk: 2, fresco: 3, gold: 4, fade: 5, push: 6 };
const ROLES = {
  zhangqian: '汉使', keeper: '掌灯人', envoy: '执节郎', guide: '向导', monk: '老僧',
  emperor: '天子', king: '大月氏王', veteran: '戍卒', you: '', narrator: ''
};
const MOODS = {
  cave: { tint: [0.86, 0.97, 1.05], amt: 0.42 },
  mural: { tint: [1.0, 0.99, 0.96], amt: 0.2 },
  beacon: { tint: [1.07, 0.96, 0.85], amt: 0.3 },
  village: { tint: [0.94, 0.95, 0.97], amt: 0.22 },
  court: { tint: [1.05, 0.99, 0.9], amt: 0.34 },
  courtMap: { tint: [1.04, 0.98, 0.9], amt: 0.3 },
  ganquan: { tint: [0.9, 0.97, 1.07], amt: 0.32 },
  ganquanHall: { tint: [1.03, 0.96, 0.89], amt: 0.28 },
  farewell: { tint: [1.06, 0.98, 0.88], amt: 0.3 },
  pass: { tint: [0.92, 0.98, 1.06], amt: 0.36 },
  mountain: { tint: [0.94, 1.02, 1.0], amt: 0.3 },
  ferry: { tint: [1.02, 0.98, 0.94], amt: 0.24 },
  camp: { tint: [0.9, 0.96, 1.06], amt: 0.36 },
  daxia: { tint: [1.07, 0.96, 0.85], amt: 0.32 },
  stupa: { tint: [1.04, 0.96, 0.88], amt: 0.3 },
  return: { tint: [1.02, 0.97, 0.9], amt: 0.3 },
  desk: { tint: [1.04, 0.98, 0.9], amt: 0.3 },
  silk: { tint: [1.03, 0.97, 0.9], amt: 0.28 }
};
const AMB = { beacon: .022, village: .018, mountain: .02, camp: .012, pass: .016, ferry: .012, cave: .004, default: .008 };

// 需要预载的资源
const ASSET_IDS = (() => {
  const set = new Set(['fx-fresco', 'fx-silk']);
  for (const s of Object.values(SCENES)) {
    if (s.bg) set.add(s.bg);
    for (const f of s.fg || []) set.add(f.id);
  }
  for (const c of Object.values(CHARACTERS)) if (c.asset) set.add(c.asset);
  return [...set];
})();

const canvas = $('#gl');
const renderer = createRenderer(canvas);
if (!renderer) {
  $('#loader').innerHTML = '<div class="loaderInner"><p style="color:#d9cdb2;font-size:14px;line-height:2">这卷画需要 WebGL 2 才能展开。<br>请换用较新的 Chrome / Edge / Safari 打开。</p></div>';
}

const state = {
  chapter: 0, beat: 0, pending: [], flags: {}, knowledge: new Set(), unlocked: new Set([0]),
  started: false, ended: false, typing: false, full: '', shown: 0, nextAt: 0,
  sceneId: null, layers: [], charLayer: null, charTarget: 0, pov: '',
  labelSolved: 0, lastSave: null, soundOn: true
};

// ── 存取 ──────────────────────────────────────────────
const SAVE_KEY = 'xunfo.v2.save';
function save() {
  if (!state.started || state.ended) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      c: state.chapter, b: state.beat, f: state.flags, k: [...state.knowledge], u: [...state.unlocked], s: state.sceneId
    }));
  } catch {}
}
function readSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || typeof s.c !== 'number') return null;
    return s;
  } catch { return null; }
}

// ── 覆盖层 ────────────────────────────────────────────
const opens = () => !!document.querySelector('.overlay:not(.is-hidden)') || $('#codex').classList.contains('open');
const hide = el => el.classList.add('is-hidden');
const show = el => el.classList.remove('is-hidden');
function openOv(el) { el.classList.remove('is-hidden'); }
function closeOv(el) { el.classList.add('is-hidden'); }

// ── 场景 ──────────────────────────────────────────────
function setScenery(def, key, mode = 'ink') {
  const layers = [];
  if (def.bg) layers.push({ id: def.bg, z: -3.6, fit: 'cover', zoom: 1.18, fog: def.fog ?? .32 });
  for (const f of def.fg || []) {
    layers.push({ id: f.id, z: f.z ?? -1.2, scale: f.scale ?? .5, cx: f.x || 0, cy: f.y || 0, alpha: f.alpha ?? 1, glow: 1.12 });
  }
  state.layers = layers;
  state.charLayer = null;
  state.charTarget = 0;
  state.sceneId = key;
  renderer.setScene(layers, { mode: MODES[mode] ?? 1, duration: mode === 'push' ? 1.9 : 1.35 });
  renderer.setMood(MOODS[key] || MOODS.mural);
  setAmb(AMB[key] ?? AMB.default);
}

function applyCamera(preset, { instant = false, wide = false } = {}) {
  const p = { ...CAMS[preset] };
  if (instant) { renderer.jumpCamera(p); return; }
  if (wide) {
    renderer.jumpCamera({ ...p, z: p.z + 0.1, fov: p.fov + 3, x: p.x * 0.5, y: p.y * 0.5 });
  }
  renderer.setCamera(p, { duration: p.dur ?? 6 });
}

// ── 角色 ──────────────────────────────────────────────
function showChar(key) {
  const ch = CHARACTERS[key];
  if (!ch?.asset) return;
  if (state.charLayer && state.charLayer.id === ch.asset) { state.charTarget = 1; return; }
  if (state.charLayer) {
    const i = state.layers.indexOf(state.charLayer);
    if (i >= 0) state.layers.splice(i, 1);
  }
  const layer = {
    id: ch.asset,
    z: -2.0,
    scale: mobile() ? .8 : .88,
    cx: (ch.side === 'left' ? -1 : 1) * (mobile() ? .18 : .36),
    cy: -.3,
    alpha: 0,
    glow: 1.0
  };
  state.layers.push(layer);
  state.charLayer = layer;
  state.charTarget = 1;
}
function hideChar() { state.charTarget = 0; }

// ── 文本 ──────────────────────────────────────────────
const delayFor = ch => ('。！？'.includes(ch) ? 210 : '，、；：'.includes(ch) ? 110 : '—…'.includes(ch) ? 70 : 32);
function typeText(text) {
  state.full = text || '';
  state.shown = 0;
  state.typing = true;
  state.nextAt = performance.now() + 140;
  $('#line').textContent = '';
  $('#nextHint').classList.add('is-hidden');
}
function completeLine() {
  state.shown = state.full.length;
  $('#line').textContent = state.full;
  state.typing = false;
  $('#nextHint').classList.remove('is-hidden');
}

// ── 顶栏 / 绢 ─────────────────────────────────────────
function updateTop() {
  const c = CHAPTERS[state.chapter];
  if (!c) return;
  $('#chNo').textContent = c.no;
  $('#chTitle').textContent = c.title;
  $('#chSub').textContent = c.sub;
  $('#povName').textContent = '视角 · ' + (state.pov || c.pov);
  document.title = `${c.title} · 寻佛西行`;
}
function recordLabels() {
  const f = state.flags, out = [];
  if ('trace' in f) out.push(f.trace ? '摹下金人' : '记下口述');
  if (f.route) out.push(f.route === 'ford' ? '亲至渡口' : '岭上望塔');
  if (f.ask) out.push(f.ask === 'deep' ? '城门一问' : '门内还有路');
  return out;
}
function updateSilk() {
  const rec = recordLabels();
  $('#silkText').textContent = rec.length ? rec.join(' · ') : '留白待记';
  if (state.started) $('#silkHud').classList.remove('is-hidden');
}

// ── 知识 ──────────────────────────────────────────────
function unlockKnowledge(key) {
  const k = KNOWLEDGE[key];
  if (!k) return;
  const isNew = !state.knowledge.has(key);
  state.knowledge.add(key);
  updateCodexCount();
  if (isNew) toast(`敦煌小识 · ${k.title}`);
}
function updateCodexCount() {
  $('#codexCount').textContent = `${state.knowledge.size}/${TOTAL_KNOWLEDGE}`;
  $('#codexProgress').textContent = `${state.knowledge.size} / ${TOTAL_KNOWLEDGE}`;
}
let toastTimer = 0;
function toast(text) {
  let el = $('#toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    document.body.append(el);
  }
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
function renderCodex(expand = null) {
  const keys = Object.keys(KNOWLEDGE);
  const list = $('#codexList');
  list.innerHTML = keys.map(key => {
    const k = KNOWLEDGE[key];
    const got = state.knowledge.has(key);
    if (!got) {
      return `<div class="kItem locked"><span class="kNo">${k.no}</span><span class="kT">未收录</span><span class="kTag">继续剧情，解锁这一条</span></div>`;
    }
    return `<div class="kItem" data-k="${key}"><span class="kNo">${k.no}</span><span class="kT">${k.title}</span><span class="kTag">${k.tag}</span></div>
      <div class="kBody" data-body="${key}">${k.body}<span class="kSrc">来源：${k.source}</span></div>`;
  }).join('');
  $$('#codexList .kItem[data-k]').forEach(item => {
    item.onclick = () => {
      const body = list.querySelector(`[data-body="${item.dataset.k}"]`);
      if (body) body.classList.toggle('open');
    };
  });
  if (expand) {
    const body = list.querySelector(`[data-body="${expand}"]`);
    if (body) { body.classList.add('open'); body.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  }
  updateCodexCount();
}

// ── 章节卡 / 特殊 Beat ────────────────────────────────
function showChapterCard(ch) {
  $('#ccNo').textContent = ch.no;
  $('#ccTitle').textContent = ch.title;
  $('#ccSub').textContent = ch.sub;
  $('#ccPov').textContent = '视角 · ' + ch.pov;
  openOv($('#chapterCard'));
  chime();
}
function showDraft(beat) {
  $('#draftKicker').textContent = beat.kicker || '展签草稿';
  $('#draftTitle').textContent = beat.title || '';
  $('#draftNote').textContent = beat.note || '';
  openOv($('#draftCard'));
}
function showMission(m) {
  $('#mPrimary').textContent = m.primary;
  $('#mSecret').textContent = m.secret;
  state.flags.mission = true;
  state.flags.missionText = '联络大月氏';
  state.flags.missionSecret = m.secret;
  updateMissionTag();
  openOv($('#missionCard'));
  chime();
}
function updateMissionTag() {
  const tag = $('#missionTag');
  if (!tag) return;
  if (!state.flags.mission) { tag.classList.add('is-hidden'); return; }
  tag.classList.remove('is-hidden');
  tag.title = '密令：' + (state.flags.missionSecret || '问清甘泉宫两尊金人的名字');
  $('b', tag).textContent = state.flags.missionText || '联络大月氏';
}
function showEnd() {
  state.ended = true;
  $('#endK').textContent = state.knowledge.size;
  $('#endR').textContent = recordLabels().length;
  openOv($('#endScreen'));
  hide($('#dialogue'));
  hide($('#choices'));
  try { localStorage.removeItem(SAVE_KEY); } catch {}
}

// ── 校签 ──────────────────────────────────────────────
const QUESTIONS = [
  {
    q: '「张骞西行问佛」这件事，出自哪里？',
    a: 0,
    opts: ['初唐壁画所讲的传说', '西汉首次出使的使命'],
    hint: '再看第二幕：金人、问名、佛塔——那是画工讲的故事。'
  },
  {
    q: '「大月氏没有应允结盟」，又出自哪里？',
    a: 1,
    opts: ['城门外的二僧说的话', '《史记》记述的出使经历'],
    hint: '僧人只讲了佛。结盟的结局，是史书写下来的。'
  }
];
function labelText() {
  const f = state.flags, rec = [];
  rec.push(f.trace ? '摹下两尊金人的轮廓' : '记下掌灯人的口述');
  if (f.route === 'ford') rec.push('在渡口摸过会晃的踏石');
  else if (f.route === 'ridge') rec.push('在山口只画了一个塔尖');
  if (f.ask === 'deep') rec.push('在城门外把问题问到底');
  else if (f.ask === 'stay') rec.push('答应在门内再走一段');
  return `初唐的敦煌画工，在莫高窟第323窟北壁，画下张骞西行问佛的传说。甘泉宫的礼拜、长安的辞别、山间的行旅、城外的佛塔，把一个问题接成了一条路。<br><br>画中的「寻佛」是传说；画外的张骞，奉汉武帝之命联络大月氏，夹击匈奴。盟约没有谈成，他带回了西域的见闻。两条线，在壁上合成同一条路。<br><br><span class="lpN">你此行的绢上记着：${rec.join(' · ')}。</span>`;
}
function showLabel() {
  state.labelSolved = 0;
  $('#labelQuestions').classList.remove('is-hidden');
  $('#labelResult').classList.add('is-hidden');
  const host = $('#labelQuestions');
  host.innerHTML = QUESTIONS.map((q, qi) => `
    <div class="q" data-q="${qi}">
      <p>${q.q}</p>
      <div class="ops">${q.opts.map((o, oi) => `<button type="button" data-o="${oi}">${o}</button>`).join('')}</div>
      <div class="hint is-hidden"></div>
    </div>`).join('');
  $$('#labelQuestions .q').forEach((qEl, qi) => {
    $$('button', qEl).forEach(btn => {
      btn.onclick = () => {
        const ok = Number(btn.dataset.o) === QUESTIONS[qi].a;
        const hint = $('.hint', qEl);
        if (!ok) {
          btn.classList.add('wrong');
          hint.textContent = QUESTIONS[qi].hint;
          hint.classList.remove('is-hidden');
          setTimeout(() => btn.classList.remove('wrong'), 900);
          return;
        }
        btn.classList.add('correct');
        $$('button', qEl).forEach(b => b.disabled = true);
        hint.classList.add('is-hidden');
        state.labelSolved++;
        if (state.labelSolved === 2) {
          $('#labelPaper').innerHTML = `<span class="lpT">莫高窟第323窟 · 北壁西侧 · 展签</span>${labelText()}`;
          $('#labelQuestions').classList.add('is-hidden');
          const res = $('#labelResult');
          res.classList.remove('is-hidden');
          chime();
        }
      };
    });
  });
  openOv($('#labelPanel'));
}

// ── 卷目 ──────────────────────────────────────────────
function renderMenu() {
  $('#chapterList').innerHTML = CHAPTERS.map((c, i) => {
    const locked = !state.unlocked.has(i);
    return `<button class="chapterItem" data-i="${i}" ${locked ? 'disabled' : ''}>
      <span class="cno">${c.no}</span>
      <span><span class="ct">${c.title}</span><span class="cs">${c.sub}</span></span>
      <span class="cp">${locked ? '未展开' : '第 ' + (i + 1) + ' 幕'}</span>
    </button>`;
  }).join('');
  $$('.chapterItem[data-i]').forEach(btn => {
    if (btn.disabled) return;
    btn.onclick = () => {
      closeOv($('#chapterMenu'));
      jumpTo(Number(btn.dataset.i));
    };
  });
}

// ── 主流程 ────────────────────────────────────────────
function resetState() {
  state.chapter = 0; state.beat = 0; state.pending = [];
  state.flags = {}; state.knowledge = new Set(); state.unlocked = new Set([0]);
  state.started = false; state.ended = false; state.typing = false;
  state.sceneId = null; state.charLayer = null; state.charTarget = 0;
  updateCodexCount(); updateSilk();
  try { localStorage.removeItem(SAVE_KEY); } catch {}
}

function jumpTo(chapterIndex) {
  $('#titleScreen').classList.add('is-hidden');
  $('#topbar').classList.remove('is-hidden');
  $('#topbar').classList.add('show');
  startAudio();
  state.started = true;
  beginAt(chapterIndex, 0);
}

function beginStory(mode) {
  const save = mode === 'resume' ? readSave() : null;
  $('#titleScreen').classList.add('fade');
  setTimeout(() => $('#titleScreen').classList.add('is-hidden'), 950);
  $('#topbar').classList.remove('is-hidden');
  $('#topbar').classList.add('show');
  startAudio();
  state.started = true;
  if (save) {
    state.chapter = Math.min(save.c, CHAPTERS.length - 1);
    state.beat = Math.max(0, save.b | 0);
    state.flags = save.f || {};
    state.knowledge = new Set(save.k || []);
    state.unlocked = new Set(save.u || [0]);
    updateCodexCount();
    updateSilk();
    beginAt(state.chapter, state.beat, save.s);
  } else {
    beginAt(0, 0);
  }
}

function beginAt(chapterIndex, beatIndex, savedScene = null) {
  state.chapter = chapterIndex;
  state.beat = beatIndex;
  state.pending = [];
  state.ended = false;
  hide($('#dialogue'));
  hide($('#choices'));
  state.unlocked.add(chapterIndex);
  state.pov = CHAPTERS[chapterIndex].pov;
  updateMissionTag();
  state.charTarget = 0;
  if (state.charLayer) {
    const ci = state.layers.indexOf(state.charLayer);
    if (ci >= 0) state.layers.splice(ci, 1);
    state.charLayer = null;
  }
  ['#chapterCard', '#draftCard', '#missionCard', '#labelPanel', '#chapterMenu', '#aboutPanel', '#endScreen'].forEach(sel => closeOv($(sel)));
  updateTop();
  const beats = CHAPTERS[chapterIndex].beats;
  const beat = beats[beatIndex];
  if (!beat) return showEnd();
  // 恢复场景（若首拍自带场景，则交给 showBeat 做转场）
  let sceneKey = savedScene;
  if (!sceneKey) {
    for (let i = beatIndex; i >= 0; i--) {
      const b = beats[i];
      if (b.scene) { sceneKey = b.scene; break; }
    }
  }
  const ownScene = beat.scene && SCENES[beat.scene];
  if (sceneKey && SCENES[sceneKey] && !(beatIndex === 0 && ownScene)) {
    const def = SCENES[sceneKey];
    setScenery(def, sceneKey, 'fade');
    applyCamera(def.cam, { instant: true });
    state.sceneId = sceneKey;
  }
  showBeat(beat);
}

function playNext() {
  if (state.pending.length) { showBeat(state.pending.shift()); return; }
  state.beat++;
  const beats = CHAPTERS[state.chapter].beats;
  if (state.beat >= beats.length) { showEnd(); return; }
  showBeat(beats[state.beat]);
}

function showBeat(beat) {
  if (!beat) return playNext();
  if (beat.pov) { state.pov = beat.pov; updateTop(); }

  if (beat.chapter) { hideDialogue(); showChapterCard(beat.chapter); return; }
  if (beat.card) { hideDialogue(); showDraft(beat); return; }
  if (beat.mission) { hideDialogue(); showMission(beat.mission); return; }
  if (beat.label) { hideDialogue(); showLabel(); return; }
  if (beat.end) { hideDialogue(); showEnd(); return; }
  if (beat.choice) { showChoice(beat.choice); return; }

  // 场景
  let sceneChanged = false;
  if (beat.scene && SCENES[beat.scene]) {
    const def = SCENES[beat.scene];
    if (state.sceneId !== beat.scene) {
      setScenery(def, beat.scene, beat.trans || 'ink');
      sceneChanged = true;
    }
    if (sceneChanged || beat.cam) applyCamera(beat.cam || def.cam, { wide: true });
  } else if (beat.cam) {
    applyCamera(beat.cam);
  }

  // 角色
  if (beat.who && CHARACTERS[beat.who]?.asset) showChar(beat.who);
  else if (sceneChanged) hideChar();

  // 知识
  const chip = $('#knowChip');
  if (beat.knowledge) {
    unlockKnowledge(beat.knowledge);
    chip.dataset.k = beat.knowledge;
    $('#knowChipTitle').textContent = KNOWLEDGE[beat.knowledge].title;
    chip.classList.remove('is-hidden');
  } else {
    chip.classList.add('is-hidden');
  }

  // 对白
  const narration = !beat.who || beat.who === 'narrator' || (!beat.text && beat.narration);
  const ch = CHARACTERS[beat.who] || null;
  $('#dialogue').classList.toggle('narration', narration);
  $('#speakerName').textContent = narration ? '' : (ch?.name || '');
  $('#speakerRole').textContent = narration ? '' : (ROLES[beat.who] || '');
  $('#speakerName').style.display = narration ? 'none' : '';
  typeText(beat.narration || beat.text || '');
  $('#dialogue').classList.remove('is-hidden');
  $('#dialogue').classList.add('show');
  updateSilk();
  if (!state.pending.length) save();
}

function hideDialogue() {
  $('#dialogue').classList.remove('show');
  hide($('#dialogue'));
}

function showChoice(choice) {
  hide($('#dialogue'));
  const box = $('#choices');
  box.innerHTML = `<div class="lead">${choice.prompt || '你怎么做？'}</div>` +
    choice.options.map((o, i) => `<button class="choiceBtn" data-i="${i}" type="button">
      <span class="no">${['一', '二', '三'][i] || i + 1}</span>
      <span><span class="txt">${o.label}</span><span class="note">${o.note || ''}</span></span>
    </button>`).join('');
  box.classList.remove('is-hidden');
  $$('.choiceBtn', box).forEach(btn => {
    btn.onclick = () => {
      const i = Number(btn.dataset.i);
      const opt = choice.options[i];
      Object.assign(state.flags, opt.set || {});
      box.classList.add('is-hidden');
      updateSilk();
      state.pending = (opt.reply || []).slice();
      playNext();
    };
  });
}

function advance() {
  if (!state.started || state.ended) return;
  if (opens()) return;
  if (!$('#choices').classList.contains('is-hidden')) return;
  if (state.typing) { completeLine(); return; }
  playNext();
}

// ── 声音 ──────────────────────────────────────────────
const bgm = new Audio('assets/liu-shui.ogg');
bgm.loop = true;
bgm.volume = .28;
let amb = null;
function startAudio() {
  if (state.soundOn) bgm.play().catch(() => {});
  initAmb();
}
function initAmb() {
  if (amb) { amb.ctx.resume().catch(() => {}); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const ctx = new AC();
  const len = ctx.sampleRate * 4;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + .02 * white) / 1.02;
    data[i] = last * 2.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = 420; filter.Q.value = .5;
  const gain = ctx.createGain(); gain.gain.value = .008;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
  amb = { ctx, filter, gain };
}
let ambTarget = .008;
function setAmb(value) {
  ambTarget = value;
  if (amb) amb.gain.gain.setTargetAtTime(value, amb.ctx.currentTime, 1.2);
}
function chime() {
  if (!amb || !state.soundOn) return;
  const { ctx } = amb;
  [523.25, 783.99].forEach((freq, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    const t = ctx.currentTime + i * .12;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.05, t + .03);
    g.gain.exponentialRampToValueAtTime(.0001, t + 2.4);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + 2.5);
  });
}
function toggleSound() {
  state.soundOn = !state.soundOn;
  $('#soundBtn').setAttribute('aria-pressed', String(state.soundOn));
  if (state.soundOn) {
    bgm.play().catch(() => {});
    if (amb) { amb.ctx.resume(); amb.gain.gain.setTargetAtTime(ambTarget, amb.ctx.currentTime, .3); }
  } else {
    bgm.pause();
    if (amb) amb.ctx.suspend();
  }
}

// ── 渲染循环 ──────────────────────────────────────────
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000);
  last = now;
  state.frames = (state.frames || 0) + 1;
  if (renderer) renderer.render(dt);
  if (state.typing) {
    while (state.typing && now >= state.nextAt && state.shown < state.full.length) {
      const ch = state.full[state.shown];
      state.shown++;
      state.nextAt += delayFor(ch);
    }
    $('#line').textContent = state.full.slice(0, state.shown);
    if (state.shown >= state.full.length) {
      state.typing = false;
      $('#nextHint').classList.remove('is-hidden');
    }
  }
  if (state.charLayer) {
    const layer = state.charLayer;
    layer.alpha += (state.charTarget - layer.alpha) * Math.min(1, dt * 5.5);
    layer.cy = -.3 + (1 - layer.alpha) * .025;
    if (state.charTarget === 0 && layer.alpha < .02) {
      const i = state.layers.indexOf(layer);
      if (i >= 0) state.layers.splice(i, 1);
      state.charLayer = null;
    }
  }
  if (amb) {
    const target = state.soundOn ? ambTarget : 0;
    amb.gain.gain.setTargetAtTime(target, amb.ctx.currentTime, .6);
  }
  requestAnimationFrame(frame);
}

// ── 交互绑定 ──────────────────────────────────────────
document.addEventListener('click', e => {
  if (e.target.closest('button,a,input,.overlay,.drawer,#titleScreen')) return;
  advance();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if ($('#codex').classList.contains('open')) { $('#codex').classList.remove('open'); return; }
    if (!$('#chapterMenu').classList.contains('is-hidden')) { closeOv($('#chapterMenu')); return; }
    if (!$('#aboutPanel').classList.contains('is-hidden')) { closeOv($('#aboutPanel')); return; }
    return;
  }
  if ([' ', 'Enter', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
    if (e.target.closest('button')) return;
    e.preventDefault();
    advance();
  }
  const choicesOpen = !$('#choices').classList.contains('is-hidden');
  if (choicesOpen && ['1', '2', '3'].includes(e.key)) {
    const btn = $(`.choiceBtn[data-i='${Number(e.key) - 1}']`);
    if (btn) { e.preventDefault(); btn.click(); }
  }
});
document.addEventListener('pointermove', e => {
  const nx = (e.clientX / window.innerWidth) * 2 - 1;
  const ny = (e.clientY / window.innerHeight) * 2 - 1;
  if (renderer) renderer.pointer(nx, ny);
});
window.addEventListener('beforeunload', save);

$('#startBtn').onclick = () => { resetState(); beginStory('new'); };
$('#restartBtn').onclick = () => { closeOv($('#endScreen')); resetState(); beginStory('new'); };
$('#ccNext').onclick = () => {
  closeOv($('#chapterCard'));
  const next = state.chapter + 1;
  if (next >= CHAPTERS.length) return showEnd();
  beginAt(next, 0);
};
$('#missionNext').onclick = () => { closeOv($('#missionCard')); playNext(); };
$('#draftNext').onclick = () => { closeOv($('#draftCard')); playNext(); };
$('#labelNext').onclick = () => { closeOv($('#labelPanel')); playNext(); };
$('#resumeBtn').onclick = () => beginStory('resume');
$('#aboutBtn').onclick = () => openOv($('#aboutPanel'));
$('#aboutClose').onclick = () => closeOv($('#aboutPanel'));
$('#menuBtn').onclick = () => { renderMenu(); openOv($('#chapterMenu')); };
$('#menuBtnTop').onclick = () => { renderMenu(); openOv($('#chapterMenu')); };
$('#menuClose').onclick = () => closeOv($('#chapterMenu'));
$('#endMenuBtn').onclick = () => { closeOv($('#endScreen')); renderMenu(); openOv($('#chapterMenu')); };
$('#codexBtn').onclick = () => { renderCodex(); $('#codex').classList.add('open'); };
$('#knowChip').onclick = () => { renderCodex($('#knowChip').dataset.k); $('#codex').classList.add('open'); };
$('#codexClose').onclick = () => $('#codex').classList.remove('open');
$('#soundBtn').onclick = toggleSound;

// ── 启动 ──────────────────────────────────────────────
async function boot() {
  if (!renderer) return;
  renderer.setOpts({ dust: 1, grade: 1 });
  // 标题背景
  if (renderer) {
    const layers = [{ id: 'bg-mural', z: -3.6, fit: 'cover', zoom: 1.2, fog: .55 }];
    renderer.setScene(layers, { mode: 0, duration: 0 });
    renderer.jumpCamera({ x: 0, y: 0, z: -0.05, yaw: 0, pitch: 0, roll: 0, fov: 44 });
    renderer.setCamera({ x: 0.1, y: 0.02, z: -0.5, yaw: 0.02, pitch: 0.01, roll: 0, fov: 38 }, { duration: 26 });
  }
  let loaded = 0;
  const total = ASSET_IDS.length;
  await Promise.all(ASSET_IDS.map(async id => {
    await Promise.resolve(renderer.load(id, url(id)));
    loaded++;
    $('#loadBar').style.width = Math.min(100, (loaded / total) * 100) + '%';
  }));
  updateCodexCount();
  updateSilk();
  $('#loadText').textContent = '正在展卷…';
  const saved = readSave();
  if (saved) $('#resumeBtn').classList.remove('is-hidden');
  $('#loader').classList.add('done');
  requestAnimationFrame(frame);
  updateTop();
}

window.__VN = { state, advance, beginAt, showBeat, renderer, CHAPTERS };

boot();
