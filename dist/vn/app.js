import { createRenderer } from './engine.js';
import { CHAPTERS, SCENES, CAMS, CHARACTERS, KNOWLEDGE, TOTAL_KNOWLEDGE } from './story.js';
import { CARDS, SCENE_HOTSPOTS, CARD_TOTAL } from './hotspots.js';
import { SHOP_ITEMS } from './rewards.js';

const $ = (s, r = document) => r.querySelector(s);
function clearTextSelection() { try { const sel = window.getSelection(); if (sel && sel.rangeCount) sel.removeAllRanges(); } catch {} }
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const mobile = () => window.innerWidth <= 720;
const url = id => `assets/vn/${id}.webp`;

const MODES = { cut: 0, ink: 1, silk: 2, fresco: 3, gold: 4, fade: 5, push: 6 };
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
const AMB_SCENE = {
  beacon: { wind: .022, fire: .022 }, village: { wind: .012, fire: .012, birds: .003 },
  mountain: { wind: .018, birds: .003 }, camp: { wind: .01, crickets: .006 }, pass: { wind: .018, birds: .006 },
  ferry: { wind: .006, water: .016, birds: .002 }, cave: { wind: .004 },
  daxia: { wind: .01 }, stupa: { wind: .003 },
  court: { wind: .004, birds: .002 }, ganquan: { wind: .006 }, farewell: { wind: .012 },
  default: { wind: .007 }
};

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
  sceneId: null, layers: [], charLayer: null, charTarget: 0, charKey: null, pov: '',
  hotspots: [], hotKey: '', collected: new Set(), lastSave: null, soundOn: true
};

// ── 存取 ──────────────────────────────────────────────
const SAVE_KEY = 'xunfo.v2.save';
function save() {
  if (!state.started || state.ended) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      c: state.chapter, b: state.beat, f: state.flags, k: [...state.knowledge], u: [...state.unlocked], s: state.sceneId, r: [...state.collected]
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


// ── 隐藏积分彩蛋 ──────────────────────────────────────
const REWARDS_KEY = 'xunfo.rewards.v1';
const CHAPTER_POINTS = 10;
const CARD_POINTS = 5;
const rewards = { points: 0, chapters: {}, cards: {}, owned: {}, ended: false };

function saveRewards() {
  try {
    localStorage.setItem(REWARDS_KEY, JSON.stringify({
      points: rewards.points, chapters: rewards.chapters, cards: rewards.cards,
      owned: rewards.owned, ended: rewards.ended
    }));
  } catch {}
}

function loadRewards() {
  let raw = null;
  try { raw = localStorage.getItem(REWARDS_KEY); } catch {}
  if (raw) {
    try {
      const r = JSON.parse(raw);
      if (r && typeof r === 'object') {
        rewards.points = Math.max(0, r.points | 0);
        rewards.chapters = r.chapters && typeof r.chapters === 'object' ? r.chapters : {};
        rewards.cards = r.cards && typeof r.cards === 'object' ? r.cards : {};
        rewards.owned = r.owned && typeof r.owned === 'object' ? r.owned : {};
        rewards.ended = !!r.ended;
      }
    } catch {}
    return;
  }
  // 首次启用：旧存档里已经收录的图录，按首次阅读一次性回填
  const saved = readSave();
  if (saved && Array.isArray(saved.r)) {
    for (const key of saved.r) {
      if (CARDS[key] && !rewards.cards[key]) {
        rewards.cards[key] = true;
        rewards.points += CARD_POINTS;
      }
    }
    if (Object.keys(rewards.cards).length) saveRewards();
  }
}

function awardChapter(id) {
  if (!id || rewards.chapters[id]) return;
  rewards.chapters[id] = true;
  rewards.points += CHAPTER_POINTS;
  saveRewards();
}

function awardCard(id) {
  if (!id || !CARDS[id] || rewards.cards[id]) return;
  rewards.cards[id] = true;
  rewards.points += CARD_POINTS;
  saveRewards();
}

function markEnded() {
  if (rewards.ended) return;
  rewards.ended = true;
  saveRewards();
  updateRewardEntry();
}

function updateRewardEntry() {
  const seal = $('#rewardSeal');
  if (seal) seal.classList.toggle('is-hidden', !rewards.ended);
}

function renderReward() {
  if (!rewards.ended) return;
  const chapterCount = CHAPTERS.filter(c => rewards.chapters[c.id]).length;
  const cardCount = Object.keys(rewards.cards).filter(k => CARDS[k]).length;
  $('#rewardPoints').textContent = rewards.points;
  $('#rewardChapters').textContent = chapterCount;
  $('#rewardCards').textContent = cardCount;
  const left = CARD_TOTAL - cardCount;
  $('#rewardHint').textContent = left > 0
    ? `还有 ${left} 张场景图录没读。重复走章节不会再加分。`
    : '所有场景图录都读过了，藏礼已尽数找回。';
}

function openRewardMenu() {
  if (!rewards.ended) return;
  renderReward();
  openOv($('#rewardPanel'));
}

function renderShop() {
  if (!rewards.ended) return;
  $('#shopPoints').textContent = rewards.points;
  const grid = $('#shopGrid');
  if (!grid) return;
  grid.innerHTML = SHOP_ITEMS.map(item => {
    const owned = !!rewards.owned[item.id];
    const short = !owned && rewards.points < item.cost;
    const tierName = item.tier === 'low' ? '案头小礼' : '敦煌珍藏';
    const label = owned ? '已兑换' : short ? `还差 ${item.cost - rewards.points} 分` : '兑换';
    return `<article class="shopItem${owned ? ' owned' : ''}" data-id="${item.id}">
      <div class="shopThumb">
        <img loading="lazy" src="${url(item.img)}" alt="${item.name}">
        <span class="shopTier ${item.tier}">${tierName}</span>
      </div>
      <div class="shopInfo">
        <div class="shopName">${item.name}</div>
        <div class="shopSub">${item.sub}</div>
        <div class="shopRow">
          <span class="shopCost">${item.cost}<small>积分</small></span>
          <button class="shopBuy" type="button" data-buy="${item.id}" ${owned || short ? 'disabled' : ''}>${label}</button>
        </div>
      </div>
    </article>`;
  }).join('');
  $$('#shopGrid [data-buy]').forEach(btn => btn.addEventListener('click', () => redeemItem(btn.dataset.buy)));
}

function redeemItem(id) {
  const item = SHOP_ITEMS.find(i => i.id === id);
  if (!item || rewards.owned[id] || rewards.points < item.cost) return;
  rewards.owned[id] = true;
  rewards.points -= item.cost;
  saveRewards();
  renderShop();
  renderReward();
  toast(`已兑换 · ${item.name} · 余 ${rewards.points} 积分`);
}

function openShop() {
  if (!rewards.ended) return;
  closeOv($('#rewardPanel'));
  renderShop();
  openOv($('#shopOverlay'));
}

function closeShop() {
  closeOv($('#shopOverlay'));
  if (rewards.ended) { renderReward(); openOv($('#rewardPanel')); }
}

function returnToTitle() {
  clearTextSelection();
  closeOv($('#endScreen'));
  closeOv($('#chapterMenu'));
  closeOv($('#rewardPanel'));
  closeOv($('#shopOverlay'));
  hide($('#dialogue'));
  hide($('#choices'));
  hide($('#topbar'));
  $('#topbar').classList.remove('show');
  state.started = false;
  state.ended = true;
  const title = $('#titleScreen');
  title.classList.remove('is-hidden');
  title.classList.remove('fade');
  $('#resumeBtn').classList.add('is-hidden');
  updateRewardEntry();
}

// ── 覆盖层 ────────────────────────────────────────────
const opens = () => !!document.querySelector('.overlay:not(.is-hidden)') || $('#codex').classList.contains('open') || $('#archive').classList.contains('open');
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
  const dur = mode === 'cut' ? 0.45 : mode === 'push' ? 1.9 : 1.35;
  renderer.setScene(layers, { mode: MODES[mode] ?? 1, duration: dur });
  renderer.setMood(MOODS[key] || MOODS.mural);
  setAmbience(key);
  playMusic(MUSIC_SCENE[key] || 'guqin');
  state.hotKey = '';
  refreshHotspots();
}

function applyCamera(preset, { instant = false, wide = false } = {}) {
  const p = { ...CAMS[preset] };
  if (mobile()) {
    const wide = ['caveWide', 'mural', 'court', 'courtMap', 'beacon', 'daxia', 'farewell'].includes(preset);
    p.fov = Math.min(78, p.fov + (wide ? 20 : 8));
    p.z += wide ? 0.85 : 0.14;
  }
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
    scale: mobile() ? .7 : .88,
    cx: (ch.side === 'left' ? -1 : 1) * (mobile() ? .18 : .36),
    cy: -.3,
    _ndcX: mobile() ? 0 : (ch.side === 'left' ? -1 : 1) * .33,
    _ndcY: mobile() ? -.27 : -.34,
    alpha: 0,
    glow: 1.0
  };
  state.layers.push(layer);
  state.charLayer = layer;
  state.charTarget = 1;
  state.charKey = key;
  refreshHotspots();
}
function hideChar() { state.charTarget = 0; if (state.charKey) { state.charKey = null; refreshHotspots(); } }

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
  const keys = Object.keys(KNOWLEDGE).sort((a, b) => String(KNOWLEDGE[a].no).localeCompare(String(KNOWLEDGE[b].no)));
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
  clearTextSelection();
  awardChapter(CHAPTERS[state.chapter]?.id);
  markEnded();
  state.ended = true;
  playMusic('desert');
  $('#endK').textContent = state.knowledge.size;
  $('#endR').textContent = recordLabels().length;
  openOv($('#endScreen'));
  hide($('#dialogue'));
  hide($('#choices'));
  try { localStorage.removeItem(SAVE_KEY); } catch {}
}

// ── 热点与图录 ────────────────────────────────────────
function refreshHotspots() {
  const sig = `${state.sceneId || ''}|${state.charKey || ''}`;
  if (sig === state.hotKey) { updateHotspots(); return; }
  state.hotKey = sig;
  const host = $('#hotspots');
  if (!host) return;
  host.innerHTML = '';
  state.hotspots = [];
  const list = (SCENE_HOTSPOTS[state.sceneId] || []).slice();
  if (state.charKey && CARDS[state.charKey]) {
    list.push({ card: state.charKey, layer: 'char', u: 0.5, v: 0.3, label: CHARACTERS[state.charKey].name });
  }
  for (const h of list) {
    const card = CARDS[h.card];
    if (!card) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hotspot';
    btn.setAttribute('aria-label', `细看${card.title}`);
    btn.innerHTML = `<span class="halo"></span><span class="corners"><i></i><i></i><i></i><i></i></span><span class="lbl">${h.label || card.title}</span>`;
    btn.onclick = () => openRelic(h.card);
    host.append(btn);
    state.hotspots.push({ ...h, el: btn });
  }
  updateHotspots();
}
function updateHotspots() {
  if (!renderer) return;
  for (const h of state.hotspots || []) {
    const p = renderer.project(h.layer, h.u, h.v);
    if (!p || !p.on) { h.el.style.visibility = 'hidden'; continue; }
    h.el.style.visibility = '';
    h.el.style.transform = `translate(${p.x}px,${p.y}px) scale(${p.scale})`;
  }
}
const decodedCards = new Set();
let relicToken = 0;
function setRelicImage(src) {
  const img = $('#relicImg');
  const token = ++relicToken;
  img.style.opacity = '0';
  const show = () => {
    if (token !== relicToken) return;
    img.src = src;
    requestAnimationFrame(() => { img.style.opacity = '1'; });
  };
  if (decodedCards.has(src)) { show(); return; }
  const pre = new Image();
  pre.onload = () => { decodedCards.add(src); show(); };
  pre.onerror = show;
  pre.src = src;
}
function openRelic(key) {
  const c = CARDS[key];
  if (!c) return;
  $('#archive').classList.remove('open');
  $('#codex').classList.remove('open');
  state.collected.add(key);
  awardCard(key);
  updateArchiveCount();
  save();
  setRelicImage(`assets/vn/${c.img}.webp`);
  $('#relicImg').alt = c.title;
  $('#relicNo').textContent = c.no;
  $('#relicTag').innerHTML = `${c.kind} <i>·</i> ${c.tag}`;
  $('#relicTitle').textContent = c.title;
  $('#relicBody').textContent = c.body;
  $('#relicSource').textContent = '来源 · ' + c.source;
  $('#relicStatus').textContent = `图录 ${state.collected.size} / ${CARD_TOTAL}`;
  $('#relicCard').style.transform = '';
  openOv($('#relicPanel'));
  chime();
}
function closeRelic() {
  closeOv($('#relicPanel'));
  $('#relicCard').style.transform = '';
}
function updateArchiveCount() {
  const n = state.collected.size;
  $('#archiveCount').textContent = `${n}/${CARD_TOTAL}`;
  $('#archiveProgress').textContent = `${n} / ${CARD_TOTAL}`;
}
function renderArchive() {
  const grid = $('#archiveGrid');
  grid.innerHTML = Object.entries(CARDS).map(([key, c]) => {
    const got = state.collected.has(key);
    return `<div class="arcItem ${got ? '' : 'locked'}" data-k="${key}" ${got ? 'role="button" tabindex="0"' : 'aria-disabled="true"'}>
      <span class="thumb">${got ? `<img loading="lazy" src="assets/vn/${c.img}.webp" alt="">` : ''}</span>
      <span class="cap">${got ? c.title : '未收录'}<small>${got ? c.tag : '在场景中点亮光点'}</small></span>
    </div>`;
  }).join('');
  $$('#archiveGrid .arcItem[data-k]').forEach(b => {
    if (b.classList.contains('locked')) return;
    b.onclick = () => openRelic(b.dataset.k);
    b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openRelic(b.dataset.k); } };
  });
  updateArchiveCount();
}

// ── 终章 · 落笔 ───────────────────────────────────────
function labelText() {
  const f = state.flags, rec = [];
  rec.push(f.trace ? '摹下两尊金人的轮廓' : '记下掌灯人的口述');
  if (f.route === 'ford') rec.push('在渡口摸过会晃的踏石');
  else if (f.route === 'ridge') rec.push('在山口只画了一个塔尖');
  if (f.ask === 'deep') rec.push('在城门外把问题问到底');
  else if (f.ask === 'stay') rec.push('答应在门内再走一段');
  return `初唐的敦煌画工，在莫高窟第323窟北壁，画下张骞西行问佛的传说。甘泉宫的礼拜、长安的辞别、山间的行旅、城外的佛塔，把一个问题接成了一条路。<br><br>画中的「寻佛」是传说；画外的张骞，奉汉武帝之命联络大月氏，夹击匈奴。盟约没有谈成，他带回了西域的见闻。两条线，在壁上合成同一条路。<br><br><span class="lpN">你此行的绢上记着：${rec.join(' · ')}。</span>`;
}
function showFinalLabel() {
  $('#labelPaper').innerHTML = `<span class="lpT">莫高窟第323窟 · 北壁西侧 · 展签</span>${labelText()}`;
  openOv($('#labelPanel'));
  chime();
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
  state.collected = new Set(); state.hotKey = ''; state.hotspots = [];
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
  clearTextSelection();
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
    state.collected = new Set(save.r || []);
    updateCodexCount();
    updateArchiveCount();
    updateMissionTag();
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
  state.charKey = null;
  state.hotKey = '';
  if (state.charLayer) {
    const ci = state.layers.indexOf(state.charLayer);
    if (ci >= 0) state.layers.splice(ci, 1);
    state.charLayer = null;
  }
  ['#chapterCard', '#missionCard', '#labelPanel', '#chapterMenu', '#aboutPanel', '#endScreen'].forEach(sel => closeOv($(sel)));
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
  if (beat.mission) { hideDialogue(); showMission(beat.mission); return; }
  if (beat.finalLabel) { hideDialogue(); showFinalLabel(); return; }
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
  clearTextSelection();
  playNext();
}

// ── 声音 ──────────────────────────────────────────────
const MUSIC_DEF = {
  ritual: { src: 'assets/audio/ritual.ogg', vol: .16 },
  nomads: { src: 'assets/audio/nomads.mp3', vol: .17 },
  desert: { src: 'assets/audio/desert.mp3', vol: .16 },
  caravan: { src: 'assets/audio/caravan.ogg', vol: .18 },
  meditation: { src: 'assets/audio/meditation.ogg', vol: .15 },
  solemn: { src: 'assets/audio/solemn.ogg', vol: .16 }
};
const MUSIC_SCENE = {
  cave: 'meditation', caveWide: 'meditation', mural: 'meditation',
  beacon: 'solemn', village: 'solemn', court: 'ritual', courtMap: 'ritual',
  ganquan: 'ritual', ganquanHall: 'ritual', farewell: 'nomads',
  pass: 'nomads', mountain: 'nomads', ferry: 'nomads', camp: 'caravan',
  daxia: 'desert', stupa: 'meditation', return: 'desert', desk: 'meditation', silk: 'meditation'
};
const musicEls = new Map();
const musicFades = new Map();
let currentMusic = null;
let amb = null;

function musicEl(name) {
  const def = MUSIC_DEF[name];
  if (!def) return null;
  if (!musicEls.has(name)) {
    const a = new Audio(def.src);
    a.loop = true;
    a.preload = 'auto';
    a.volume = 0;
    musicEls.set(name, a);
  }
  return musicEls.get(name);
}
function fadeAudio(audio, target, ms = 1200) {
  if (!audio) return;
  if (musicFades.has(audio)) clearInterval(musicFades.get(audio));
  const from = audio.volume;
  const t0 = performance.now();
  const id = setInterval(() => {
    const k = Math.min(1, (performance.now() - t0) / ms);
    audio.volume = Math.max(0, Math.min(1, from + (target - from) * k));
    if (k >= 1) {
      clearInterval(id);
      musicFades.delete(audio);
      if (target === 0) audio.pause();
    }
  }, 40);
  musicFades.set(audio, id);
}
function playMusic(name) {
  if (currentMusic === name) return;
  const prev = currentMusic ? musicEls.get(currentMusic) : null;
  const next = musicEl(name);
  currentMusic = name;
  if (!state.soundOn) { if (next) next.volume = 0; return; }
  if (prev) fadeAudio(prev, 0, 900);
  if (next) {
    next.play().catch(() => {});
    fadeAudio(next, MUSIC_DEF[name].vol, 1600);
  }
}
function startAudio() {
  playMusic(MUSIC_SCENE[state.sceneId] || 'desert');
  initAmb();
}
function noiseBuffer(ctx, kind) {
  const len = ctx.sampleRate * 4;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    if (kind === 'fire') {
      last = (last + 0.03 * white) / 1.02;
      if (Math.random() < 0.0009) last += (Math.random() * 2 - 1) * 0.9;
      d[i] = last * 1.6;
    } else {
      last = (last + 0.02 * white) / 1.02;
      d[i] = last * 2.2;
    }
  }
  return buf;
}
function chirpBuffer(ctx, kind) {
  const len = Math.round(ctx.sampleRate * 7);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  if (kind === 'birds') {
    for (let e = 0; e < 9; e++) {
      const at = Math.floor(Math.random() * (len - 4410));
      const n = 2 + Math.floor(Math.random() * 3);
      const base = 2200 + Math.random() * 1600;
      for (let k = 0; k < n; k++) {
        const start = at + k * 900 + Math.floor(Math.random() * 300);
        const dur = Math.floor(400 + Math.random() * 500);
        for (let i = 0; i < dur && start + i < len; i++) {
          const t = i / dur;
          const env = Math.sin(Math.PI * t) ** 2;
          const f = base + Math.sin(t * 6 + k) * 900;
          d[start + i] += Math.sin((2 * Math.PI * f * i) / ctx.sampleRate) * env * 0.12;
        }
      }
    }
  } else {
    for (let e = 0; e < 22; e++) {
      const at = Math.floor(Math.random() * (len - 2205));
      const base = 3800 + Math.random() * 700;
      for (let k = 0; k < 4; k++) {
        const start = at + k * 1400;
        const dur = 220;
        for (let i = 0; i < dur && start + i < len; i++) {
          const t = i / dur;
          const env = Math.sin(Math.PI * t) * 0.5;
          d[start + i] += Math.sin((2 * Math.PI * base * i) / ctx.sampleRate) * env * 0.07;
        }
      }
    }
  }
  return buf;
}
function makeLoop(ctx, buffer, type, freq, q, gainValue) {
  const src = ctx.createBufferSource();
  src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = type; filter.frequency.value = freq; filter.Q.value = q;
  const gain = ctx.createGain(); gain.gain.value = gainValue;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
  return gain;
}
function initAmb() {
  if (amb) { amb.ctx.resume().catch(() => {}); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const ctx = new AC();
  const wind = makeLoop(ctx, noiseBuffer(ctx, 'wind'), 'bandpass', 420, .5, .008);
  wind.gain.value = 0;
  const fire = makeLoop(ctx, noiseBuffer(ctx, 'fire'), 'bandpass', 900, .8, 0);
  const water = makeLoop(ctx, noiseBuffer(ctx, 'water'), 'lowpass', 1100, .4, 0);
  const birds = makeLoop(ctx, chirpBuffer(ctx, 'birds'), 'highpass', 1600, .5, 0);
  const crickets = makeLoop(ctx, chirpBuffer(ctx, 'crickets'), 'bandpass', 4200, 1.2, 0);
  amb = { ctx, wind, fire, water, birds, crickets };
}
function setAmbience(key) {
  if (!amb) return;
  const conf = AMB_SCENE[key] || AMB_SCENE.default;
  const now = amb.ctx.currentTime;
  const set = (node, v) => node.gain.setTargetAtTime(v, now, 1.2);
  set(amb.wind, conf.wind || 0);
  set(amb.fire, conf.fire || 0);
  set(amb.water, conf.water || 0);
  if (amb.birds) set(amb.birds, conf.birds || 0);
  if (amb.crickets) set(amb.crickets, conf.crickets || 0);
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
  const active = currentMusic ? musicEls.get(currentMusic) : null;
  if (state.soundOn) {
    if (amb) amb.ctx.resume().catch(() => {});
    if (active) { active.play().catch(() => {}); fadeAudio(active, MUSIC_DEF[currentMusic].vol, 600); }
  } else {
    if (active) fadeAudio(active, 0, 400);
    if (amb) amb.ctx.suspend();
  }
}

// ── 渲染循环 ──────────────────────────────────────────
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000);
  last = now;
  state.frames = (state.frames || 0) + 1;
  const modal = opens();
  if (renderer && !modal) renderer.render(dt);
  if (!modal) updateHotspots();
  const hs = $('#hotspots');
  if (hs) hs.classList.toggle('is-hidden', !state.started || state.ended || modal);
  document.body.classList.toggle('modal', modal);
  if (state.typing && !opens()) {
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
    // 屏幕锚定：相机推拉时立绘不跟着上下漂；只保留极小的呼吸
    if (renderer.unproject && layer._ndcX !== undefined) {
      const p = renderer.unproject(layer._ndcX, layer._ndcY + Math.sin(now * 0.0009) * 0.0035, layer.z);
      if (p) { layer.cx = p.x; layer.cy = p.y; }
    }
    if (state.charTarget === 0 && layer.alpha < .02) {
      const i = state.layers.indexOf(layer);
      if (i >= 0) state.layers.splice(i, 1);
      state.charLayer = null;
    }
  }
  requestAnimationFrame(frame);
}

// 游戏中双击/连点不触发浏览器选字；仅创作题记与来源允许选中复制
document.addEventListener('selectstart', e => {
  const el = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
  if (el && el.closest && el.closest('#aboutPanel .aboutInner p, #aboutPanel .src, input, textarea, [contenteditable="true"]')) return;
  e.preventDefault();
});
document.addEventListener('dragstart', e => {
  if (e.target && e.target.tagName === 'IMG') e.preventDefault();
});

// ── 交互绑定 ──────────────────────────────────────────
document.addEventListener('click', e => {
  if (e.target.closest('button,a,input,.overlay,.drawer,#titleScreen')) return;
  advance();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (!$('#relicPanel').classList.contains('is-hidden')) { closeRelic(); return; }
    if ($('#archive').classList.contains('open')) { $('#archive').classList.remove('open'); return; }
    if ($('#codex').classList.contains('open')) { $('#codex').classList.remove('open'); return; }
    if (!$('#chapterMenu').classList.contains('is-hidden')) { closeOv($('#chapterMenu')); return; }
    if (!$('#aboutPanel').classList.contains('is-hidden')) { closeOv($('#aboutPanel')); clearTextSelection(); return; }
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
  awardChapter(CHAPTERS[state.chapter]?.id);
  const next = state.chapter + 1;
  if (next >= CHAPTERS.length) return showEnd();
  beginAt(next, 0);
};
$('#missionNext').onclick = () => { closeOv($('#missionCard')); playNext(); };
$('#labelNext').onclick = () => { closeOv($('#labelPanel')); playNext(); };
$('#resumeBtn').onclick = () => beginStory('resume');
$('#aboutBtn').onclick = () => openOv($('#aboutPanel'));
$('#aboutClose').onclick = () => { closeOv($('#aboutPanel')); clearTextSelection(); };
$('#menuBtn').onclick = () => { renderMenu(); openOv($('#chapterMenu')); };
$('#menuBtnTop').onclick = () => { renderMenu(); openOv($('#chapterMenu')); };
$('#menuClose').onclick = () => closeOv($('#chapterMenu'));
$('#endMenuBtn').onclick = () => { closeOv($('#endScreen')); renderMenu(); openOv($('#chapterMenu')); };
$('#toTitleBtn').onclick = returnToTitle;
$('#rewardSeal').onclick = openRewardMenu;
$('#rewardClose').onclick = () => closeOv($('#rewardPanel'));
$('#openShopBtn').onclick = openShop;
$('#shopClose').onclick = closeShop;
$('#codexBtn').onclick = () => { renderCodex(); $('#codex').classList.add('open'); };
$('#archiveBtn').onclick = () => { renderArchive(); $('#archive').classList.add('open'); };
$('#archiveClose').onclick = () => $('#archive').classList.remove('open');
$('#relicClose').onclick = () => closeRelic();
$('#relicPanel').addEventListener('click', e => { if (e.target === $('#relicPanel')) closeRelic(); });
$('#knowChip').onclick = () => { renderCodex($('#knowChip').dataset.k); $('#codex').classList.add('open'); };
$('#codexClose').onclick = () => $('#codex').classList.remove('open');
$('#soundBtn').onclick = toggleSound;




// 展签卡不再做指针倾斜：持续 transform 会让纸纹在高 DPI 下抖动。


(() => {
  const card = $('#relicCard');
  if (!card) return;
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `rotateY(${x * 5}deg) rotateX(${-y * 4}deg) translateZ(0)`;
  });
  card.addEventListener('pointerleave', () => { card.style.transform = ''; });
})();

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
  updateArchiveCount();
  updateSilk();
  Object.values(CARDS).forEach(c => { const im = new Image(); im.src = `assets/vn/${c.img}.webp`; });
  loadRewards();
  updateRewardEntry();
  $('#loadText').textContent = '正在展卷…';
  const saved = readSave();
  if (saved) $('#resumeBtn').classList.remove('is-hidden');
  $('#loader').classList.add('done');
  requestAnimationFrame(frame);
  updateTop();
}

window.__VN = { state, advance, beginAt, showBeat, renderer, CHAPTERS, CARDS, openRelic, rewards, openRewardMenu, openShop, returnToTitle, audio: () => ({ current: currentMusic, loaded: [...musicEls.keys()] }) };

$('#buildLine').textContent = '构建 ' + (document.querySelector('meta[name="xunfo-build"]')?.content || 'dev');
console.info('[寻佛西行] build', document.querySelector('meta[name="xunfo-build"]')?.content || 'dev');

boot();
