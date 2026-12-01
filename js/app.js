// Promethia Play: core app (state, island, HUD, timer, rewards, parent area)
import { ZONES, SHOP, QUEST_POOL, NICK_A, NICK_B, LEVEL_NAMES, NARRATION, DRILLS, KID_OPTS, DEFAULT_KID, ZONE_TEASE } from './data.js';
import { Stage } from './stage3d.js';
import { kidPortrait } from './voxel.js';
import { GAMES } from './games.js';

const $ = (s, r = document) => r.querySelector(s);
const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) { if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'html') e.innerHTML = v; else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k)); return e; };
export { $, h };
const TEST = new URLSearchParams(location.search).has('test');
const KEY = 'promethia_play_v1';
const pad = n => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
const rand = a => a[Math.floor(Math.random() * a.length)];
const zoneById = id => ZONES.find(z => z.id === id);

// ---------- state ----------
function fresh() { return { v: 1, onboarded: false, nick: rand(NICK_A) + ' ' + rand(NICK_B), avatar: { color: '#ff7a1a' }, owned: [], xp: 0, sparks: 20,
  zones: Object.fromEntries(ZONES.map(z => [z.id, { stars: 0, plays: 0, lessons: 0, practice: 0, missions: [0, 0, 0] }])),
  streak: { count: 0, last: '', freezes: 1, best: 0 }, days: {}, quests: { date: '', ids: [], claimed: [], chest: false }, badges: [],
  settings: { limit: 30, sound: true, narr: true, bedtime: '', motion: true }, extra: { date: '', min: 0 }, gems: 0, shields: 0, kid: { ...DEFAULT_KID }, stories: [] }; }
let S;
try { S = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch { S = fresh(); }
S = Object.assign(fresh(), S); S.settings = Object.assign(fresh().settings, S.settings); S.kid = Object.assign({ ...DEFAULT_KID }, S.kid || {}); if (!Array.isArray(S.stories)) S.stories = [];
for (const z of ZONES) S.zones[z.id] = Object.assign({ stars: 0, plays: 0, lessons: 0, practice: 0, missions: [0, 0, 0] }, S.zones[z.id] || {});
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
export const state = () => S;
const today = () => { const k = dayKey(); if (S.days[k] && !Array.isArray(S.days[k].zones)) S.days[k].zones = []; if (!S.days[k]) S.days[k] = { sec: 0, xp: 0, games: 0, lessons: 0, practice: 0, voice: 0, perfect: 0, missions: 0, zones: [], log: [] }; return S.days[k]; };

// ---------- level ----------
export const levelOf = xp => { let l = 1, need = 100, acc = 0; while (xp >= acc + need) { acc += need; l++; need = Math.round(need * 1.25); } return { l, cur: xp - acc, need, name: LEVEL_NAMES[Math.min(l - 1, LEVEL_NAMES.length - 1)] }; };

// ---------- sound ----------
let AC;
export function sfx(kind) { if (!S.settings.sound) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
  const seq = { tap: [[660, 0.05]], good: [[523, 0.09], [659, 0.09], [784, 0.16]], soft: [[330, 0.12], [294, 0.16]], win: [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.3]], pop: [[880, 0.04], [1320, 0.05]], coin: [[988, 0.06], [1319, 0.12]], level: [[392, 0.1], [523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.35]] }[kind] || [[600, 0.05]];
  let t = AC.currentTime; for (const [f, d] of seq) { const o = AC.createOscillator(), g = AC.createGain(); o.type = kind === 'soft' ? 'sine' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + 0.02); t += d * 0.9; } } catch {} }

// ---------- narration ----------
let audioEl;
export function say(key, text) { if (!S.settings.narr) return; stopSay();
  if (key && NARRATION[key]) { audioEl = new Audio(`audio/${key}.mp3`); audioEl.play().catch(() => speak(NARRATION[key])); return; }
  if (text) speak(text); }
function speak(text) { try { const u = new SpeechSynthesisUtterance(text.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, '')); const v = speechSynthesis.getVoices().find(v => /en[-_]IN/i.test(v.lang)) || speechSynthesis.getVoices().find(v => /^en/i.test(v.lang)); if (v) u.voice = v; u.rate = 0.95; u.pitch = 1.15; speechSynthesis.speak(u); } catch {} }
export function stopSay() { try { audioEl?.pause(); speechSynthesis?.cancel(); } catch {} }

// ---------- toast / confetti ----------
export function toast(msg, ms = 2200) { const t = h('div', { class: 'toast', role: 'status' }, msg); $('#toasts').append(t); setTimeout(() => t.classList.add('out'), ms); setTimeout(() => t.remove(), ms + 400); }
export function confetti(n = 90) { if (!S.settings.motion) return; const c = $('#confetti'); const x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight; c.dataset.on = '1'; const t0 = performance.now();
  const cols = ['#f26b21', '#ffd23f', '#18a34a', '#4fc3ff', '#ff4f8b', '#8a5cf6']; const ps = Array.from({ length: n }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.4, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4, r: 4 + Math.random() * 6, c: rand(cols), a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3 }));
  let f = 0; const step = () => { x.clearRect(0, 0, c.width, c.height); ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); }); if (++f < 150 && performance.now() - t0 < 2600) requestAnimationFrame(step); else { x.clearRect(0, 0, c.width, c.height); delete c.dataset.on; } }; step(); }

// ---------- modal ----------
export function modal(content, { cls = '', onClose, dismiss = true } = {}) { const bg = h('div', { class: 'modal-bg ' + cls }); const box = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true' }, content);
  bg.append(box); $('#modals').append(bg); const close = () => { bg.remove(); onClose?.(); }; if (dismiss) bg.addEventListener('click', e => { if (e.target === bg) close(); }); requestAnimationFrame(() => bg.classList.add('in')); return close; }

// ---------- streak ----------
function touchStreak() { const t = dayKey(); const st = S.streak; if (st.last === t) return;
  if (!st.last) st.count = 1; else { const gap = daysBetween(st.last, t);
    if (gap === 1) st.count++; else if (gap === 2 && st.freezes > 0) { st.freezes--; st.count++; setTimeout(() => { toast('🧊 Streak freeze used. Your streak is safe!'); say('freeze'); }, 900); }
    else { st.count = 1; setTimeout(() => toast('🌱 New streak starts today. Every day counts!'), 900); } }
  st.last = t; if (st.count % 5 === 0 && st.freezes < 2) { st.freezes++; setTimeout(() => toast('🧊 You earned a streak freeze!'), 1800); } st.best = Math.max(st.best, st.count); }

// ---------- quests ----------
function hashStr(s) { let x = 2166136261; for (const c of s) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; }
function ensureQuests() { const t = dayKey(); if (S.quests.date === t) return; let seed = hashStr(t); const pool = [...QUEST_POOL]; const ids = [];
  while (ids.length < 3) { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; const i = seed % pool.length; ids.push(pool.splice(i, 1)[0].id); } S.quests = { date: t, ids, claimed: [], chest: false }; save(); }
export function questProgress(q) { const d = today(); const v = q.k === 'zones' ? d.zones.length : d[q.k] || 0; return Math.min(v, q.n); }

// ---------- rewards ----------
export function track(kind, n = 1, zoneId) { const d = today(); if (kind !== 'zones') d[kind] = (d[kind] || 0) + n; if (zoneId && !d.zones.includes(zoneId)) d.zones.push(zoneId); save(); refreshHUD(); }
export function award({ xp = 0, sparks = 0, zoneId, kind, stars, label }) { const before = levelOf(S.xp).l; const d = today(); touchStreak();
  S.xp += xp; S.sparks += sparks; d.xp += xp; if (zoneId && !d.zones.includes(zoneId)) d.zones.push(zoneId);
  if (kind) d[kind] = (d[kind] || 0) + 1; if (stars === 3) d.perfect++;
  if (zoneId && stars != null) { const z = S.zones[zoneId]; z.stars = Math.max(z.stars, stars); }
  if (label) d.log.push({ t: Date.now(), label, xp, stars }); checkBadges(); save(); refreshHUD();
  const after = levelOf(S.xp).l; if (after > before) { const wait = () => { if ($('#modals').children.length || cur === 'lock') setTimeout(wait, 400); else levelUp(after); }; setTimeout(wait, 700); } return { leveled: after > before }; }
function levelUp(l) { sfx('level'); confetti(140); say('levelup'); const L = levelOf(S.xp);
  modal(h('div', { class: 'center' }, h('div', { class: 'big-emoji bounce' }, '🚀'), h('h2', {}, `Level ${l}!`), h('p', { class: 'lead' }, `You're now a ${L.name}!`), h('button', { class: 'btn primary', onclick: e => e.target.closest('.modal-bg').remove() }, 'Yay! 🎉'))); }

const BADGES = [
  { id: 'first', e: '🌟', n: 'First Spark', test: s => s.xp > 0 }, { id: 'story', e: '📖', n: 'Storyteller', test: s => s.zones.story.plays >= 1 },
  { id: 'voice', e: '🦁', n: 'Lion Voice', test: s => s.zones.voice.plays >= 1 }, { id: 'gems', e: '💎', n: 'Word Collector', test: s => s.gems >= 15 },
  { id: 'kind', e: '💛', n: 'Kind Heart', test: s => s.zones.feelings.plays >= 1 }, { id: 'shield', e: '🛡️', n: 'Safety Shield', test: s => s.shields >= 3 },
  { id: 'shop', e: '🪙', n: 'Smart Shopper', test: s => s.zones.market.plays >= 1 }, { id: 'focus', e: '🏮', n: 'Focus Ninja', test: s => s.zones.focus.stars >= 3 },
  { id: 'all', e: '🏝️', n: 'Island Explorer', test: s => ZONES.every(z => s.zones[z.id].plays > 0) }, { id: 'mission', e: '🌍', n: 'Real-World Hero', test: s => ZONES.reduce((a, z) => a + s.zones[z.id].missions.reduce((x, y) => x + y, 0), 0) >= 3 },
  { id: 'streak3', e: '🔥', n: '3-Day Streak', test: s => s.streak.best >= 3 }, { id: 'streak7', e: '☄️', n: '7-Day Streak', test: s => s.streak.best >= 7 },
];
function checkBadges() { for (const b of BADGES) if (!S.badges.includes(b.id) && b.test(S)) { S.badges.push(b.id); setTimeout(() => { toast(`${b.e} New badge: ${b.n}!`); sfx('coin'); }, 1200); } }

// ---------- time limit ----------
export const limitSec = () => S.settings.limit * 60 + (S.extra.date === dayKey() ? S.extra.min * 60 : 0);
export const remaining = () => Math.max(0, limitSec() - today().sec);
let winddownShown = '', locked = false, graceUntil = 0;
function inBedtime() { const b = S.settings.bedtime; if (!b) return false; const now = new Date(); const m = now.getHours() * 60 + now.getMinutes(); const [bh, bm] = b.split(':').map(Number); return m >= bh * 60 + bm || m < 6 * 60; }
function tick() { if (!S.onboarded || locked || document.hidden || ['parent', 'lock'].includes(cur)) { refreshTimer(); return; }
  if (inBedtime()) { lock('bed'); return; }
  today().sec++; if (today().sec % 10 === 0) save();
  const r = remaining();
  if (r <= 300 && r > 0 && winddownShown !== dayKey() + S.extra.min) { winddownShown = dayKey() + S.extra.min; windDown(); }
  if (r <= 0) { if (cur === 'game' && !graceUntil) { graceUntil = Date.now() + 60000; toast('⏳ Time\'s up soon! Finish this round.', 3500); }
    else if (cur !== 'game' || Date.now() > graceUntil) { lock('time'); } }
  refreshTimer(); }
function windDown() { say('windown'); const b = $('#winddown'); b.hidden = false; b.querySelector('b').textContent = '5 minutes left!'; setTimeout(() => b.hidden = true, 7000); }
export function maybeLockAfterGame() { if (remaining() <= 0 || inBedtime()) { lock(inBedtime() ? 'bed' : 'time'); return true; } return false; }
function refreshTimer() { const r = remaining(); const pct = r / Math.max(1, limitSec()); document.querySelectorAll('.timer').forEach(el => { el.querySelector('span').textContent = `${Math.floor(r / 60)}:${pad(r % 60)}`;
  el.classList.toggle('low', r <= 300); el.style.setProperty('--p', pct); }); }

// ---------- screens ----------
let cur = 'home'; let stage; let islandApi = null; let gameCleanup = null;
const screens = ['onboard', 'home', 'game', 'parent', 'lock', 'profile'];
function show(id) { cur = id; for (const s of screens) $('#' + s).hidden = s !== id; document.body.dataset.screen = id; }
export const current = () => cur;

function refreshHUD() { const L = levelOf(S.xp); $('#lvl').textContent = L.l; $('#xpfill').style.width = (L.cur / L.need * 100) + '%'; $('#xptext').textContent = `${L.cur}/${L.need} XP`;
  $('#streak').textContent = S.streak.count; $('#sparks').textContent = S.sparks; $('#freeze').hidden = !S.streak.freezes; $('#freeze').textContent = '🧊' + S.streak.freezes;
  ensureQuests(); const done = S.quests.ids.filter(id => { const q = QUEST_POOL.find(x => x.id === id); return questProgress(q) >= q.n && !S.quests.claimed.includes(id); }).length;
  const dot = $('#questdot'); dot.hidden = !done; dot.textContent = done; $('#nick').textContent = S.nick; const img = $('#hud-avatar img'); const src = kidPortrait(S.kid, 64); if (img.dataset.k !== src.length + S.kid.skin + S.kid.hairStyle + S.kid.hairColor + S.kid.extra) { img.src = src; img.dataset.k = src.length + S.kid.skin + S.kid.hairStyle + S.kid.hairColor + S.kid.extra; } }

function goHome() { stopSay(); gameCleanup?.(); gameCleanup = null; if (maybeLockAfterGame()) return; show('home'); mountIsland(); refreshHUD(); }
let zonePending = null, keys = new Set(), padVec = { x: 0, z: 0 };
function mountIsland() { const wrap = $('#island'); const labels = $('#labels'); zonePending = null;
  islandApi = stage.mount(wrap, 'island', { zones: ZONES, avatar: S.avatar, kid: S.kid, motion: S.settings.motion, onPromoTap: promoTap, onFrame: placeLabels,
    onZone: id => enterZone(id), onNear: id => { const b = $('#enterbtn'); if (!id) { b.hidden = true; return; } const z = zoneById(id); b.hidden = false; b.dataset.zone = id; b.style.setProperty('--c', z.color); b.innerHTML = ''; b.append(h('span', {}, z.emoji), ` Enter ${z.name}`);
      if (!zonePending) { bubble(ZONE_TEASE[id] || 'Shall we go in?'); sfx('tap'); } } });
  labels.innerHTML = ''; $('#enterbtn').hidden = true; for (const z of ZONES) { const st = S.zones[z.id].stars;
    labels.append(h('button', { class: 'zlabel', 'data-zone': z.id, style: `--c:${z.color}`, onclick: () => walkToZone(z.id), 'aria-label': z.name }, h('span', { class: 'ze' }, z.emoji), h('span', { class: 'zn' }, z.name), h('span', { class: 'zs' }, '★'.repeat(st) + '☆'.repeat(3 - st)))); }
  if (!islandApi) { labels.classList.add('grid'); } }
// walking: a tapped label walks you there, then the door opens (with a safety timeout so it never gets stuck)
function walkToZone(id) { sfx('tap'); if (!islandApi?.goZone) return openZone(id); if (islandApi.near?.() === id) return enterZone(id); zonePending = id; islandApi.goZone(id); const z = zoneById(id); bubble(`To ${z.name}! ${z.emoji}`);
  clearTimeout(walkToZone.t); walkToZone.t = setTimeout(() => { if (zonePending === id && cur === 'home') enterZone(id); }, 4500); }
function enterZone(id) { if (cur !== 'home') { zonePending = null; return; } if ($('#modals').children.length) { if (zonePending === id) { clearTimeout(walkToZone.t); walkToZone.t = setTimeout(() => enterZone(id), 600); } return; } zonePending = null; clearTimeout(walkToZone.t); islandApi?.hop?.(); openZone(id); }
function setPad() { let x = padVec.x, z = padVec.z; if (keys.has('l')) x -= 1; if (keys.has('r')) x += 1; if (keys.has('u')) z -= 1; if (keys.has('d')) z += 1; if (x || z) zonePending = null; islandApi?.setInput?.(x, z); }
function initPad() { const pad = $('#dpad'); let pid = null;
  const upd = e => { const r = pad.getBoundingClientRect(); let dx = e.clientX - (r.left + r.width / 2), dz = e.clientY - (r.top + r.height / 2); const d = Math.hypot(dx, dz); const dead = r.width * 0.12;
    if (d < dead) { padVec = { x: 0, z: 0 }; } else { padVec = { x: dx / d, z: dz / d }; } pad.style.setProperty('--kx', (d < dead ? 0 : dx / d * Math.min(1, d / (r.width / 2)) * 22) + 'px'); pad.style.setProperty('--kz', (d < dead ? 0 : dz / d * Math.min(1, d / (r.width / 2)) * 22) + 'px'); setPad(); };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); pid = e.pointerId; try { pad.setPointerCapture(pid); } catch {} pad.classList.add('on'); upd(e); });
  pad.addEventListener('pointermove', e => { if (e.pointerId === pid) upd(e); });
  const end = e => { if (e.pointerId !== pid) return; pid = null; padVec = { x: 0, z: 0 }; pad.classList.remove('on'); pad.style.setProperty('--kx', '0px'); pad.style.setProperty('--kz', '0px'); setPad(); };
  pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
  const map = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
  addEventListener('keydown', e => { if (cur !== 'home' || $('#modals').children.length || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return; const k = map[e.code]; if (k) { e.preventDefault(); keys.add(k); setPad(); }
    else if ((e.code === 'Enter' || e.code === 'Space') && islandApi?.near?.() && document.activeElement === document.body) { e.preventDefault(); enterZone(islandApi.near()); } });
  addEventListener('keyup', e => { const k = map[e.code]; if (k) { keys.delete(k); setPad(); } });
  addEventListener('blur', () => { keys.clear(); padVec = { x: 0, z: 0 }; setPad(); });
  $('#enterbtn').onclick = () => { const id = $('#enterbtn').dataset.zone; if (id) enterZone(id); }; }
function placeLabels() { if (!islandApi || cur !== 'home') return; const w = innerWidth; const ls = islandApi.labels(); const k = islandApi.kidScreen?.(); for (const l of ls) { const el = $(`.zlabel[data-zone="${l.id}"]`); if (el) { const x = Math.max(46, Math.min(w - 46, l.x)), y = Math.max(176, Math.min(innerHeight - 250, l.y)); el.style.transform = `translate(${x}px, ${y}px) translate(-50%,-100%)`; el.classList.toggle('far', !!l.behind || (k && Math.abs(x - k.x) < 70 && y > k.y - 40 && y - 56 < k.y + 40)); el.classList.toggle('near', islandApi.near?.() === l.id); } }
  const b = $('#bubble'); if (!b.hidden && islandApi.promoScreen) { const p = islandApi.promoScreen(); const bw = b.offsetWidth || 200; const x = Math.max(bw / 2 + 8, Math.min(w - bw / 2 - 8, p.x)), y = Math.max(140, Math.min(innerHeight - 200, p.y)); b.style.transform = `translate(${x}px, ${y}px) translate(-50%,-100%)`; b.style.setProperty('--tx', Math.max(-bw / 2 + 20, Math.min(bw / 2 - 20, p.x - x)) + 'px'); } }
const PROMO_LINES = ['Which glowing door should we try first?', 'Mistakes are how brains grow. Want to try something new?', 'Did you know practising out loud makes you braver? Want to test it?', 'I love a good story. Got one for me?', 'Can you walk us to the place with the most stars left to win?', 'What do you think is inside the brick library?'];
function promoTap() { sfx('pop'); islandApi?.wave?.(); const t = rand(PROMO_LINES); bubble(t); say(null, t); }
function bubble(t) { const b = $('#bubble'); b.textContent = t; b.hidden = false; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); clearTimeout(bubble.t); bubble.t = setTimeout(() => b.hidden = true, 4500); placeLabels(); }

// ---------- zone sheet ----------
function openZone(id) { const z = zoneById(id); sfx('tap'); const zs = S.zones[id]; const d = today();
  const tile = (e, t, sub, fn, done) => h('button', { class: 'ztile' + (done ? ' done' : ''), onclick: () => { close(); fn(); } }, h('span', { class: 'te' }, e), h('b', {}, t), h('small', {}, sub), done ? h('span', { class: 'tick' }, '✓') : null);
  const close = modal(h('div', { class: 'zone-sheet', style: `--c:${z.color}` },
    h('div', { class: 'zs-head' }, h('div', { class: 'zs-emoji' }, z.emoji), h('div', {}, h('h2', {}, z.name), h('p', { class: 'muted' }, z.skill + ' · ' + '★'.repeat(zs.stars) + '☆'.repeat(3 - zs.stars)))),
    h('div', { class: 'ztiles' },
      tile('📚', 'Learn', '1 min', () => startLesson(z), zs.lessons > 0),
      tile('🎮', 'Play', GAMES[id].title, () => startGame(z), zs.plays > 0),
      tile('🏋️', 'Practice', 'Drill + mission', () => startPractice(z), zs.practice > 0)),
    h('button', { class: 'btn ghost', onclick: () => close() }, 'Back to island')), { cls: 'sheet' }); }

// ---------- game frame ----------
function frame(z, title, { stage3d } = {}) { show('game'); const root = $('#game'); root.innerHTML = ''; root.style.setProperty('--c', z.color);
  const head = h('div', { class: 'ghead' }, h('button', { class: 'iconbtn', 'aria-label': 'Back to island', onclick: () => confirmLeave() }, '✕'), h('div', { class: 'gtitle' }, h('span', {}, z.emoji), title), h('div', { class: 'dots', id: 'dots' }), timerPill());
  const st = h('div', { class: 'gstage' + (stage3d ? '' : ' flat') }); const panel = h('div', { class: 'gpanel' });
  const promo = h('div', { class: 'promo-row' }, h('img', { src: 'assets/promo.webp', alt: '', class: 'promo-face' }), h('div', { class: 'pbubble', id: 'pbubble' }, '…'), h('button', { class: 'iconbtn hintbtn', id: 'hintbtn', 'aria-label': 'Hint' }, '💡'));
  root.append(head, st, promo, panel); return { root, st, panel }; }
function timerPill() { const t = h('div', { class: 'timer mini', 'aria-label': 'Time left today' }, '⏳', h('span', {}, '')); setTimeout(refreshTimer); return t; }
function confirmLeave() { const close = modal(h('div', { class: 'center' }, h('div', { class: 'big-emoji' }, '🏝️'), h('h3', {}, 'Leave this game?'), h('p', { class: 'muted' }, 'Your stars from this round won\'t count yet.'),
  h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: () => close() }, 'Keep playing'), h('button', { class: 'btn primary', onclick: () => { close(); goHome(); } }, 'Go to island')))); }
function setDots(n, i) { const d = $('#dots'); if (!d) return; d.innerHTML = ''; for (let k = 0; k < n; k++) d.append(h('i', { class: k < i ? 'on' : k === i ? 'cur' : '' })); }
function pSay(text, key) { const b = $('#pbubble'); if (b) { b.textContent = text; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } if (key) say(key); }

function makeCtx(z, fr) { return { zone: z, root: fr.root, stage3d: fr.st, panel: fr.panel, h, $, sfx, say, stopSay, toast, confetti, modal, state: () => S, save, track,
  mount: (name, opts = {}) => stage.mount(fr.st, name, { avatar: S.avatar, ...opts }), promo: pSay, dots: setDots,
  hint: (fn) => { const b = $('#hintbtn'); b.onclick = () => { sfx('tap'); fn(); }; }, test: TEST,
  done: (stars, extra = {}) => finishGame(z, stars, extra), }; }

function startGame(z) { stopSay(); const G = GAMES[z.id]; const fr = frame(z, G.title, { stage3d: true }); track('zones', 0, z.id);
  const ctx = makeCtx(z, fr); gameCleanup = G.start(ctx) || null; window.__pp && (window.__pp.ctx = ctx); }
function finishGame(z, stars, extra) { stars = Math.max(1, Math.min(3, stars)); const xp = 20 + stars * 10 + (extra.xp || 0); const sparks = 5 + stars * 5;
  S.zones[z.id].plays++; award({ xp, sparks, zoneId: z.id, kind: 'games', stars, label: GAMES[z.id].title }); sfx('win'); confetti(); say(rand(['great1', 'great2', 'great3']));
  const close = modal(h('div', { class: 'center celebrate' }, h('div', { class: 'stars' }, [0, 1, 2].map(i => h('span', { class: i < stars ? 'on' : '', style: `animation-delay:${i * 0.25}s` }, '★'))),
    h('h2', {}, extra.title || ['Nice try!', 'Great job!', 'Superstar!'][stars - 1]), extra.learned ? h('p', { class: 'lead' }, '🧠 ' + extra.learned) : null,
    h('div', { class: 'rewards' }, h('span', { class: 'chip xp' }, `+${xp} XP`), h('span', { class: 'chip sp' }, `+${sparks} ✨`)),
    h('div', { class: 'col' }, h('button', { class: 'btn primary', onclick: () => { close(); if (!maybeLockAfterGame()) startPractice(z); } }, '🏋️ Practice it'),
      h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: () => { close(); if (!maybeLockAfterGame()) startGame(z); } }, '🔁 Again'), h('button', { class: 'btn ghost', onclick: () => { close(); goHome(); } }, '🏝️ Island')))), { dismiss: false }); }

// ---------- lesson ----------
function startLesson(z) { stopSay(); const fr = frame(z, 'Learn: ' + z.skill); fr.st.classList.add('lesson-stage'); $('#hintbtn').hidden = true; let i = 0; track('zones', 0, z.id);
  const render = () => { const s = z.lesson[i]; setDots(z.lesson.length, i); fr.st.innerHTML = ''; fr.st.append(h('div', { class: 'lesson-card', style: `--c:${z.color}` }, h('div', { class: 'lesson-emoji bounce' }, s.e), h('h2', {}, s.t)));
    pSay(s.l, s.k); fr.panel.innerHTML = ''; fr.panel.append(h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: () => say(s.k) }, '🔊 Hear it'), h('button', { class: 'btn primary', onclick: next }, i < z.lesson.length - 1 ? 'Next ➜' : 'Got it! ✓'))); };
  const next = () => { sfx('tap'); if (++i < z.lesson.length) return render(); S.zones[z.id].lessons++; award({ xp: 10, sparks: 3, zoneId: z.id, kind: 'lessons', label: 'Lesson: ' + z.skill }); sfx('good');
    const close = modal(h('div', { class: 'center' }, h('div', { class: 'big-emoji bounce' }, '🧠'), h('h2', {}, 'Lesson done!'), h('div', { class: 'rewards' }, h('span', { class: 'chip xp' }, '+10 XP'), h('span', { class: 'chip sp' }, '+3 ✨')),
      h('button', { class: 'btn primary', onclick: () => { close(); if (!maybeLockAfterGame()) startGame(z); } }, '🎮 Now play it!'), h('button', { class: 'btn ghost', onclick: () => { close(); goHome(); } }, 'Island')), { dismiss: false }); };
  render(); }

// ---------- practice ----------
function startPractice(z) { stopSay(); const fr = frame(z, 'Practice'); fr.st.classList.add('lesson-stage'); track('zones', 0, z.id);
  fr.st.innerHTML = ''; fr.st.append(h('div', { class: 'lesson-card', style: `--c:${z.color}` }, h('div', { class: 'lesson-emoji' }, '🏋️'), h('h2', {}, 'Practice makes progress')));
  pSay('Pick one: a quick drill, or a real-life mission!'); $('#hintbtn').hidden = true;
  const zs = S.zones[z.id];
  fr.panel.innerHTML = ''; fr.panel.append(h('button', { class: 'bigcard', onclick: () => drill(z, fr) }, h('span', { class: 'te' }, '⚡'), h('div', {}, h('b', {}, 'Quick drill'), h('small', {}, '5 fast questions'))),
    h('h3', { class: 'sect' }, '🌍 Real-life missions'), h('p', { class: 'muted small' }, 'Do it away from the screen, then tap "I did it!"'),
    ...z.missions.map((m, k) => h('div', { class: 'mission' }, h('p', {}, m), h('button', { class: 'btn small ' + (zs.missions[k] ? 'ghost' : 'primary'), onclick: e => { zs.missions[k]++; award({ xp: 20, sparks: 10, zoneId: z.id, kind: 'missions', label: 'Mission done' }); sfx('good'); confetti(50); toast('🌍 Real-world hero! +20 XP'); e.target.textContent = `Done ×${zs.missions[k]}`; e.target.className = 'btn small ghost'; } }, zs.missions[k] ? `Done ×${zs.missions[k]}` : 'I did it!')))); }
function drill(z, fr) { const qs = [...DRILLS[z.id]].sort(() => Math.random() - 0.5); let i = 0, first = 0, miss = false; $('#hintbtn').hidden = false;
  const render = () => { setDots(qs.length, i); const [q, opts, a] = qs[i]; const order = opts.map((o, k) => k).sort(() => Math.random() - 0.5); miss = false;
    pSay(q); fr.st.innerHTML = ''; fr.st.append(h('div', { class: 'lesson-card', style: `--c:${z.color}` }, h('div', { class: 'lesson-emoji' }, '⚡'), h('h2', {}, `${i + 1} / ${qs.length}`)));
    $('#hintbtn').onclick = () => pSay('Think back to the lesson. Which answer would Promo\'s lesson agree with?');
    fr.panel.innerHTML = ''; const grid = h('div', { class: 'opts' }); order.forEach(k => grid.append(h('button', { class: 'opt', 'data-ok': TEST && k === a ? '1' : null, onclick: e => { if (k === a) { sfx('good'); e.target.classList.add('right'); if (!miss) first++; setTimeout(() => { if (++i < qs.length) render(); else end(); }, 650); } else { sfx('soft'); miss = true; e.target.classList.add('wrong'); e.target.disabled = true; pSay('Hmm, not that one. Think again: what did the lesson say?'); } } }, opts[k]))); fr.panel.append(grid); };
  const end = () => { zs().practice++; award({ xp: 15 + first * 3, sparks: 5, zoneId: z.id, kind: 'practice', label: 'Practice drill' }); sfx('win'); confetti(60);
    const close = modal(h('div', { class: 'center' }, h('div', { class: 'big-emoji bounce' }, '⚡'), h('h2', {}, `${first}/${qs.length} first try!`), h('p', { class: 'lead' }, first >= 4 ? 'Lightning brain!' : 'Every try makes you stronger.'), h('div', { class: 'rewards' }, h('span', { class: 'chip xp' }, `+${15 + first * 3} XP`)),
      h('button', { class: 'btn primary', onclick: () => { close(); goHome(); } }, '🏝️ Island'), h('button', { class: 'btn ghost', onclick: () => { close(); if (!maybeLockAfterGame()) startPractice(z); } }, 'More practice')), { dismiss: false }); };
  const zs = () => S.zones[z.id]; render(); }

// ---------- quests screen ----------
function openQuests() { ensureQuests(); sfx('tap'); const list = h('div', { class: 'quests' });
  const render = () => { list.innerHTML = ''; S.quests.ids.forEach(id => { const q = QUEST_POOL.find(x => x.id === id); const p = questProgress(q); const done = p >= q.n; const claimed = S.quests.claimed.includes(id);
      list.append(h('div', { class: 'quest' + (claimed ? ' claimed' : '') }, h('div', { class: 'qtext' }, h('b', {}, q.t), h('div', { class: 'bar' }, h('i', { style: `width:${p / q.n * 100}%` })), h('small', {}, `${p}/${q.n}`)),
        claimed ? h('span', { class: 'chip' }, '✓') : h('button', { class: 'btn small ' + (done ? 'primary' : 'ghost'), disabled: !done, onclick: () => { S.quests.claimed.push(id); S.sparks += 15; save(); sfx('coin'); toast('+15 ✨'); refreshHUD(); render(); } }, done ? 'Claim +15✨' : 'Go!'))); });
    const all = S.quests.claimed.length === 3; list.append(h('div', { class: 'chest' + (all ? ' ready' : '') }, h('span', { class: 'chest-e' + (all && !S.quests.chest ? ' bounce' : '') }, S.quests.chest ? '🎁' : '🧰'),
      all && !S.quests.chest ? h('button', { class: 'btn primary', onclick: () => { S.quests.chest = true; S.sparks += 30; save(); sfx('win'); confetti(); say('quests'); refreshHUD(); render(); } }, 'Open chest! +30✨') : h('small', {}, S.quests.chest ? 'Chest opened. All done for today! Rest is part of learning too 🌙' : 'Finish all 3 to open the daily chest'))); };
  render(); modal(h('div', {}, h('h2', {}, '📜 Daily quests'), h('p', { class: 'muted small' }, 'New quests every day. Small steps, big growth.'), list), { cls: 'sheet' }); }

// ---------- wardrobe / shop ----------
function openShop() { sfx('tap'); const body = h('div', {}); const preview = h('div', { class: 'shop-preview' });
  const render = () => { body.innerHTML = ''; const slots = [['color', 'Flame colour'], ['hat', 'Hats'], ['eyes', 'Eyes'], ['pet', 'Buddies']];
    body.append(h('p', { class: 'center' }, h('span', { class: 'chip sp big' }, `${S.sparks} ✨`)));
    for (const [slot, name] of slots) { body.append(h('h3', { class: 'sect' }, name)); const g = h('div', { class: 'shopgrid' });
      if (slot === 'color') g.append(item({ id: 'col_orange', slot: 'color', e: '🧡', n: 'Classic', cost: 0, c: '#ff7a1a' }));
      SHOP.filter(i => i.slot === slot).forEach(i => g.append(item(i))); body.append(g); } };
  const isOn = i => i.slot === 'color' ? (S.avatar.color === i.c) : S.avatar[i.slot] === i.id;
  const item = i => { const owned = i.cost === 0 || S.owned.includes(i.id); const on = isOn(i);
    return h('button', { class: 'shopitem' + (on ? ' on' : '') + (owned ? ' owned' : ''), onclick: () => {
      if (!owned) { if (S.sparks < i.cost) { sfx('soft'); toast(`Need ${i.cost - S.sparks} more ✨. Play a game to earn!`); return; } S.sparks -= i.cost; S.owned.push(i.id); sfx('coin'); toast(`${i.e} ${i.n} unlocked!`); }
      if (i.slot === 'color') S.avatar.color = i.c; else S.avatar[i.slot] = on ? undefined : i.id; save(); refreshHUD(); islandApi?.setPromo?.(S.avatar); profileApi?.setPromo?.(S.avatar); render(); sfx('pop'); } },
      h('span', { class: 'se' }, i.e), h('small', {}, i.n), h('span', { class: 'price' }, on ? 'Wearing' : owned ? 'Wear' : `${i.cost}✨`)); };
  render(); modal(h('div', {}, h('h2', {}, '🎒 Promo\'s wardrobe'), h('p', { class: 'muted small' }, 'Spend sparks you earn by learning. No real money, ever.'), body), { cls: 'sheet', onClose: () => { if (cur === 'home') islandApi?.setPromo?.(S.avatar); if (cur === 'profile') profileApi?.setPromo?.(S.avatar); } }); }

// ---------- me / trophies ----------
const skillRows = () => h('div', { class: 'skills' }, ZONES.map(z => { const zs = S.zones[z.id]; const pct = Math.min(100, (zs.plays * 15 + zs.lessons * 10 + zs.practice * 10 + zs.missions.reduce((a, b) => a + b, 0) * 15));
  return h('div', { class: 'skill' }, h('span', {}, z.emoji), h('div', {}, h('b', {}, z.skill), h('div', { class: 'bar' }, h('i', { style: `width:${pct}%;background:${z.color}` }))), h('small', {}, '★'.repeat(zs.stars) + '☆'.repeat(3 - zs.stars))); }));
const LOOK_NAMES = { skin: 'Skin', hairStyle: 'Hair', hairColor: 'Hair colour', shirt: 'Top', pants: 'Bottoms', extra: 'Extras' };
const EXTRA_E = { none: '🚫', glasses: '👓', cap: '🧢', phones: '🎧', bow: '🎀' }; const HAIR_E = { short: '💇', long: '👩', spiky: '⚡', puff: '☁️', pony: '🎀', bun: '🍩' };
function lookPicker(keysList, onChange) { const box = h('div', { class: 'look' });
  for (const k of keysList) { const row = h('div', { class: 'swrow' }); box.append(h('h4', { class: 'swname' }, LOOK_NAMES[k]), row);
    KID_OPTS[k].forEach(o => { const [v, label] = Array.isArray(o) ? o : [o, o]; const isCol = !Array.isArray(o);
      row.append(h('button', { class: 'sw' + (isCol ? ' col' : ' txt') + (S.kid[k] === v ? ' on' : ''), 'data-k': k, 'data-v': v, 'aria-label': `${LOOK_NAMES[k]} ${label}`, style: isCol ? `--c:${v}` : '',
        onclick: e => { S.kid[k] = v; save(); sfx('pop'); row.querySelectorAll('.sw').forEach(b => b.classList.toggle('on', b === e.currentTarget)); onChange?.(); } }, isCol ? '' : h('span', {}, (k === 'extra' ? EXTRA_E[v] : HAIR_E[v]) || '', h('small', {}, label)))); }); }
  return box; }
let profileApi = null, profileTab = 'me';
function openMe() { sfx('tap'); stopSay(); show('profile'); renderProfile(); }
function renderProfile() { const root = $('#profile'); root.innerHTML = ''; const L = levelOf(S.xp);
  const st = h('div', { class: 'prof-stage' }); const body = h('div', { class: 'prof-body' });
  const tabs = [['me', '🏆', 'Me'], ['look', '🧑', 'My look'], ['promo', '🔥', 'Promo'], ['stories', '📖', 'Stories']];
  root.append(h('div', { class: 'prof-top' }, h('button', { class: 'iconbtn', id: 'prof-back', 'aria-label': 'Back to island', onclick: () => { sfx('tap'); goHome(); } }, '✕'), h('img', { class: 'prof-av', id: 'prof-av', src: kidPortrait(S.kid, 96), alt: 'My avatar' }), h('div', { class: 'prof-id' }, h('b', { id: 'prof-nick' }, S.nick), h('small', {}, `Level ${L.l} · ${L.name}`)), h('span', { class: 'chip sp' }, `${S.sparks} ✨`)),
    st, h('div', { class: 'tabs', role: 'tablist' }, tabs.map(([id, e, n]) => h('button', { class: 'tab' + (profileTab === id ? ' on' : ''), 'data-tab': id, role: 'tab', onclick: () => { profileTab = id; sfx('tap'); renderProfile(); } }, h('span', {}, e), n))), body);
  profileApi = stage.mount(st, 'avatar', { kid: S.kid, avatar: S.avatar, bg: '#bfe6ff' });
  if (profileTab === 'me') { const best = S.streak.best || 0;
    body.append(h('div', { class: 'statgrid' }, [['⭐', S.xp, 'XP'], ['🔥', S.streak.count, 'day streak'], ['🏅', S.badges.length, 'badges'], ['📖', S.stories.length, 'stories']].map(([e, v, n]) => h('div', { class: 'stat' }, h('span', {}, e), h('b', {}, v), h('small', {}, n)))),
      h('div', { class: 'bar big' }, h('i', { style: `width:${L.cur / L.need * 100}%` })), h('p', { class: 'muted small center' }, `${L.cur}/${L.need} XP to level ${L.l + 1} · best streak ${best} 🔥`),
      h('div', { class: 'nick' }, h('span', { class: 'muted small' }, 'Hero name:'), h('b', {}, S.nick), h('button', { class: 'iconbtn', 'aria-label': 'New hero name', onclick: () => { S.nick = rand(NICK_A) + ' ' + rand(NICK_B); save(); sfx('tap'); refreshHUD(); renderProfile(); } }, '🔀')),
      h('h3', { class: 'sect' }, 'Skills'), skillRows(),
      h('h3', { class: 'sect' }, 'Badges'), h('div', { class: 'badges' }, BADGES.map(b => h('div', { class: 'badge' + (S.badges.includes(b.id) ? ' on' : '') }, h('span', {}, S.badges.includes(b.id) ? b.e : '🔒'), h('small', {}, b.n))))); }
  else if (profileTab === 'look') { body.append(h('p', { class: 'muted small center' }, 'Make your blocky hero! Tap to change.'), lookPicker(['skin', 'hairStyle', 'hairColor', 'shirt', 'pants', 'extra'], () => { profileApi?.setKid?.(S.kid); refreshHUD(); const pa = $('#prof-av'); if (pa) pa.src = kidPortrait(S.kid, 96); })); }
  else if (profileTab === 'promo') { body.append(h('p', { class: 'center lead' }, 'Promo is your learning buddy. Dress Promo up with sparks you earn!'), h('button', { class: 'btn primary', id: 'prof-wardrobe', onclick: openShop }, '🎒 Open Promo\'s wardrobe'),
      h('p', { class: 'muted small center' }, `Wearing: ${[S.avatar.hat, S.avatar.eyes, S.avatar.pet].filter(Boolean).map(id => SHOP.find(i => i.id === id)?.n).filter(Boolean).join(', ') || 'just the classic flame'}`)); }
  else { const list = [...S.stories].reverse();
    body.append(list.length ? h('div', { class: 'stories' }, list.map(s => h('div', { class: 'story-card' }, h('div', { class: 'sc-cards' }, s.cards.map(c => h('span', { class: 'chip' }, c))), h('p', {}, `"${s.hook}"`), h('small', { class: 'muted' }, new Date(s.t).toLocaleDateString())))) :
      h('div', { class: 'center empty' }, h('div', { class: 'big-emoji' }, '📖'), h('p', {}, 'No stories yet. Play Story Spark to glue your first one!'), h('button', { class: 'btn primary', onclick: () => { goHome(); setTimeout(() => walkToZone('story'), 300); } }, 'Go to Story Stage'))); } }

// ---------- parent gate (grown-up password) ----------
let gateFails = 0, gateLockUntil = 0;
async function hashPw(pw, salt) { const txt = `promethia-play:${salt}:${pw}`;
  try { if (crypto?.subtle) { const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)); return 'sha256:' + [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join(''); } } catch {}
  let a = 2166136261, b = 5381; for (const ch of txt) { const c = ch.codePointAt(0); a = Math.imul(a ^ c, 16777619) >>> 0; b = (Math.imul(b, 33) + c) >>> 0; } return 'fnv:' + a.toString(16) + b.toString(16); }
const newSalt = () => { try { return [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join(''); } catch { return String(Math.random()).slice(2); } };
async function checkPw(pw) { const st = S.settings; if (!st.pw) return false; return (await hashPw(pw, st.pwSalt || '')) === st.pw; }
async function storePw(pw) { const salt = newSalt(); S.settings.pwSalt = salt; S.settings.pw = await hashPw(pw, salt); save(); }
const pwField = (id, label) => h('input', { class: 'gate-in gate-pw', id, type: 'password', inputmode: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': label, placeholder: label });
function validNew(p1, p2, msg) { if (p1.length < 4) { msg.textContent = 'Use at least 4 characters.'; return false; } if (p1 !== p2) { msg.textContent = 'The two passwords don\'t match.'; return false; } return true; }
export function parentGate(onPass, reason = 'Grown-ups only') { if (Date.now() < gateLockUntil) { toast('Please wait a moment and try again.'); return; }
  const msg = h('p', { class: 'muted small', id: 'gatemsg' }, ''); let busy = false;
  if (!S.settings.pw) { // first time: set a password
    const p1 = pwField('gatepw', 'New password'), p2 = pwField('gatepw2', 'Type it again');
    const submit = async () => { if (busy) return; msg.textContent = ''; if (!validNew(p1.value, p2.value, msg)) return; busy = true; await storePw(p1.value); busy = false; close(); toast('🔑 Grown-up password set'); onPass(); };
    const close = modal(h('div', { class: 'center gate', 'data-mode': 'set' }, h('div', { class: 'big-emoji' }, '🔐'), h('h3', {}, 'Grown-ups only'), h('p', {}, 'Set a password. You\'ll use it to change settings and add play time.'),
      p1, p2, msg, h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: () => close() }, 'Cancel'), h('button', { class: 'btn primary', id: 'gatego', onclick: submit }, 'Set password'))));
    [p1, p2].forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); })); setTimeout(() => p1.focus(), 100); return; }
  const input = pwField('gatein', 'Password');
  const submit = async () => { if (busy) return; busy = true; const ok = await checkPw(input.value); busy = false;
    if (ok) { gateFails = 0; close(); onPass(); } else { gateFails++; msg.textContent = 'Not quite. Try again.'; input.value = ''; if (gateFails >= 3) { gateLockUntil = Date.now() + 30000; gateFails = 0; close(); toast('Locked for 30 seconds.'); } } };
  const close = modal(h('div', { class: 'center gate', 'data-mode': 'unlock' }, h('div', { class: 'big-emoji' }, '🔐'), h('h3', {}, reason), h('p', {}, 'Ask a grown-up to unlock'),
    input, msg, h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: () => close() }, 'Cancel'), h('button', { class: 'btn primary', id: 'gatego', onclick: submit }, 'Unlock'))));
  input.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); }); setTimeout(() => input.focus(), 100); }
function changePassword() { const cur = pwField('pwcur', 'Current password'), p1 = pwField('pwnew', 'New password'), p2 = pwField('pwnew2', 'Type new again'); const msg = h('p', { class: 'muted small', id: 'pwmsg' }, ''); let busy = false;
  const submit = async () => { if (busy) return; msg.textContent = ''; busy = true; const ok = await checkPw(cur.value); busy = false;
    if (!ok) { msg.textContent = 'Current password is not right.'; cur.value = ''; return; } if (!validNew(p1.value, p2.value, msg)) return; busy = true; await storePw(p1.value); busy = false; close(); toast('🔑 Password changed'); };
  const close = modal(h('div', { class: 'center gate', 'data-mode': 'change' }, h('div', { class: 'big-emoji' }, '🔑'), h('h3', {}, 'Change password'), cur, p1, p2, msg,
    h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: () => close() }, 'Cancel'), h('button', { class: 'btn primary', id: 'pwsave', onclick: submit }, 'Save'))));
  [cur, p1, p2].forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); })); setTimeout(() => cur.focus(), 100); }

// ---------- lock screen ----------
function lock(why) { if (locked && cur === 'lock') return; locked = true; stopSay(); gameCleanup?.(); gameCleanup = null; graceUntil = 0; save(); $('#winddown').hidden = true; $('#modals').innerHTML = ''; show('lock'); const root = $('#lock'); root.innerHTML = '';
  const d = today(); const st = h('div', { class: 'lock-stage' });
  root.append(st, h('div', { class: 'lock-card' }, h('h1', {}, why === 'bed' ? 'Sleep time! 🌙' : 'Great job today! 🌟'), h('p', { class: 'lead' }, why === 'bed' ? 'Brains grow while you sleep. See you tomorrow!' : 'Come back tomorrow for more. Your brain needs rest to grow!'),
    h('div', { class: 'lock-stats' }, h('div', {}, h('b', {}, d.xp), h('small', {}, 'XP today')), h('div', {}, h('b', {}, d.games), h('small', {}, 'games')), h('div', {}, h('b', {}, S.streak.count + '🔥'), h('small', {}, 'streak'))),
    h('div', { class: 'offline-idea' }, h('b', {}, '🌍 Try this offline:'), h('p', {}, rand(ZONES.flatMap(z => z.missions)))),
    h('button', { class: 'btn ghost small', id: 'addtime', onclick: () => parentGate(() => extendTime(), 'Add more time?') }, '🔐 Grown-up: add time')));
  stage.mount(st, 'promo', { avatar: S.avatar, night: true }); say('lock'); }
function extendTime() { const close = modal(h('div', { class: 'center' }, h('h3', {}, 'Add time for today'), h('div', { class: 'row wrap' }, [10, 15, 30].map(m => h('button', { class: 'btn primary', 'data-min': m, onclick: () => { if (S.extra.date !== dayKey()) S.extra = { date: dayKey(), min: 0 }; S.extra.min += m; save(); close(); unlock(); toast(`+${m} minutes added`); } }, `+${m} min`))), h('button', { class: 'btn ghost', onclick: () => close() }, 'Cancel'))); }
function unlock() { locked = false; goHome(); }

// ---------- parent dashboard ----------
function openParent() { parentGate(() => { show('parent'); stage.unmount(); renderParent(); }); }
function renderParent() { const root = $('#parent'); root.innerHTML = ''; const d = today(); const used = Math.round(d.sec / 60); const L = levelOf(S.xp);
  const week = []; for (let i = 6; i >= 0; i--) { const dt = new Date(); dt.setDate(dt.getDate() - i); const k = dayKey(dt); week.push({ k, lab: dt.toLocaleDateString('en-IN', { weekday: 'short' }), min: Math.round((S.days[k]?.sec || 0) / 60), xp: S.days[k]?.xp || 0 }); }
  const maxMin = Math.max(S.settings.limit, ...week.map(w => w.min));
  const sel = (id, val, opts, fn) => { const s = h('select', { id, onchange: e => fn(e.target.value) }, opts.map(([v, l]) => h('option', { value: v, selected: String(v) === String(val) }, l))); return s; };
  const tog = (id, key, label) => h('label', { class: 'tog' }, h('input', { type: 'checkbox', id, checked: S.settings[key], onchange: e => { S.settings[key] = e.target.checked; save(); } }), h('span', {}, label));
  const logs = Object.entries(S.days).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 3).flatMap(([k, v]) => (v.log || []).slice(-6).reverse().map(l => h('li', {}, `${k.slice(5)} · ${l.label}` + (l.stars ? ' · ' + '★'.repeat(l.stars) : '') + ` · +${l.xp} XP`)));
  root.append(h('div', { class: 'phead' }, h('h1', {}, '👨‍👩‍👧 Grown-ups'), h('button', { class: 'btn primary small', id: 'pclose', onclick: () => goHome() }, 'Back to kid mode')),
    h('div', { class: 'pcard' }, h('h3', {}, 'Today'), h('div', { class: 'ring', style: `--p:${Math.min(1, used / Math.max(1, limitSec() / 60))}` }, h('b', {}, `${used}`), h('small', {}, `of ${Math.round(limitSec() / 60)} min`)),
      h('div', { class: 'pstats' }, h('div', {}, h('b', {}, d.xp), h('small', {}, 'XP')), h('div', {}, h('b', {}, d.games), h('small', {}, 'games')), h('div', {}, h('b', {}, d.lessons), h('small', {}, 'lessons')), h('div', {}, h('b', {}, d.missions), h('small', {}, 'real-life missions')))),
    h('div', { class: 'pcard' }, h('h3', {}, 'Last 7 days (minutes)'), h('div', { class: 'week' }, week.map(w => h('div', { class: 'wbar' }, h('i', { style: `height:${Math.max(3, w.min / maxMin * 100)}%` }), h('small', {}, w.lab), h('b', {}, w.min)))),
      h('p', { class: 'muted small' }, `Level ${L.l} (${L.name}) · ${S.xp} XP total · streak ${S.streak.count} (best ${S.streak.best}) · ${S.streak.freezes} freeze(s)`)),
    h('div', { class: 'pcard' }, h('h3', {}, 'Skills'), h('div', { class: 'skills' }, ZONES.map(z => { const zs = S.zones[z.id]; return h('div', { class: 'skill' }, h('span', {}, z.emoji), h('div', {}, h('b', {}, z.skill), h('small', { class: 'muted' }, `${zs.lessons} lessons · ${zs.plays} games · ${zs.practice} drills · ${zs.missions.reduce((a, b) => a + b, 0)} missions`)), h('small', {}, '★'.repeat(zs.stars) + '☆'.repeat(3 - zs.stars))); })),
      h('details', {}, h('summary', {}, 'What each place teaches'), h('ul', { class: 'small' }, ZONES.map(z => h('li', {}, h('b', {}, z.name + ': '), z.teaches))))),
    h('div', { class: 'pcard' }, h('h3', {}, 'Recent activity'), logs.length ? h('ul', { class: 'small log' }, logs) : h('p', { class: 'muted small' }, 'Nothing yet. Activity shows up here after your child plays.')),
    h('div', { class: 'pcard' }, h('h3', {}, 'Settings'),
      h('label', { class: 'field' }, 'Daily play time', sel('limitsel', S.settings.limit, [[10, '10 min'], [15, '15 min'], [20, '20 min'], [30, '30 min (recommended)'], [45, '45 min'], [60, '60 min']], v => { S.settings.limit = Number(v); save(); renderParent(); })),
      h('label', { class: 'field' }, 'Bedtime lock', sel('bedsel', S.settings.bedtime, [['', 'Off'], ['20:00', 'After 8:00 pm'], ['20:30', 'After 8:30 pm'], ['21:00', 'After 9:00 pm'], ['21:30', 'After 9:30 pm'], ['22:00', 'After 10:00 pm']], v => { S.settings.bedtime = v; save(); })),
      tog('narrtog', 'narr', 'Promo voice narration'), tog('soundtog', 'sound', 'Sound effects'), tog('motiontog', 'motion', 'Confetti & big animations'),
      h('button', { class: 'btn ghost small', onclick: () => { if (S.extra.date !== dayKey()) S.extra = { date: dayKey(), min: 0 }; S.extra.min += 10; save(); toast('+10 min for today'); renderParent(); } }, '+10 min today only'), h('button', { class: 'btn ghost small', id: 'changepw', onclick: changePassword }, '🔑 Change password')),
    h('div', { class: 'pcard' }, h('h3', {}, '📲 Install on this phone'), h('p', { class: 'small' }, 'Android (Chrome): menu ⋮ → "Add to Home screen" or "Install app". iPhone (Safari): Share → "Add to Home Screen". Works offline after the first load.'),
      installBtn()),
    h('div', { class: 'pcard' }, h('h3', {}, '🔒 Privacy & safety'), h('ul', { class: 'small' }, h('li', {}, 'No accounts, no names, no email. Your child gets a fun nickname.'), h('li', {}, 'All progress stays on this device (local storage). Nothing is sent anywhere.'), h('li', {}, 'The microphone meter only measures loudness live. Nothing is recorded or uploaded.'), h('li', {}, 'No ads, no chat, no trackers, no in-app purchases.'), h('li', {}, 'Promo gives hints as questions, never just the answer, so kids learn how to think.')),
      h('button', { class: 'btn danger small', onclick: () => { if (confirm('Erase all progress on this device?')) { localStorage.removeItem(KEY); location.reload(); } } }, 'Erase all progress')),
    h('p', { class: 'muted small center' }, 'Promethia Play · a Promethia learning prototype · v1')); }
let deferredPrompt = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; });
function installBtn() { return h('button', { class: 'btn primary small', onclick: async () => { if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt = null; } else toast('Use your browser menu to add it to your home screen.'); } }, 'Install Promethia Play'); }

// ---------- onboarding ----------
function onboard() { show('onboard'); const root = $('#onboard'); let step = 0; const colors = [['#ff7a1a', '🧡'], ['#38bdf8', '💙'], ['#a78bfa', '💜'], ['#4ade80', '💚']];
  const st = h('div', { class: 'ob-stage' }); const card = h('div', { class: 'ob-card' }); root.innerHTML = ''; root.append(st, card); let api = stage.mount(st, 'promo', { avatar: S.avatar });
  const render = () => { card.innerHTML = '';
    if (step === 0) { card.append(h('h1', {}, 'Hi! I\'m Promo 🔥'), h('p', { class: 'lead' }, 'Let\'s learn by playing: stories, speaking, words, feelings, money and focus!'), h('button', { class: 'btn primary big', id: 'ob-next', onclick: () => { sfx('tap'); say('welcome'); step++; render(); } }, 'Let\'s go! ➜')); }
    else if (step === 1) { card.append(h('h2', {}, 'Pick my colour!'), h('div', { class: 'row wrap' }, colors.map(([c, e]) => h('button', { class: 'colorbtn' + (S.avatar.color === c ? ' on' : ''), style: `--c:${c}`, 'aria-label': 'colour ' + e, onclick: () => { S.avatar.color = c; sfx('pop'); stage.mount(st, 'promo', { avatar: S.avatar }); render(); } }, e))),
      h('h2', {}, 'Your secret hero name'), h('div', { class: 'nick' }, h('b', { id: 'ob-nick' }, S.nick), h('button', { class: 'iconbtn', 'aria-label': 'New name', onclick: () => { S.nick = rand(NICK_A) + ' ' + rand(NICK_B); sfx('tap'); render(); } }, '🔀')),
      h('p', { class: 'muted small' }, 'No real names needed!'), h('button', { class: 'btn primary big', id: 'ob-next', onclick: () => { step++; api = stage.mount(st, 'avatar', { kid: S.kid, avatar: S.avatar, bg: '#ffe9a8' }); render(); } }, 'Next ➜')); }
    else if (step === 2) { card.append(h('h2', {}, 'Now make YOU! 🧑'), h('p', { class: 'muted small' }, 'Your blocky hero walks the island with Promo.'), lookPicker(['skin', 'hairStyle', 'hairColor', 'shirt'], () => api?.setKid?.(S.kid)),
      h('button', { class: 'btn primary big', id: 'ob-next', onclick: () => { sfx('tap'); api?.cheer?.(); step++; render(); } }, 'Looking good! ➜')); }
    else { card.append(h('h2', {}, '👨‍👩‍👧 Grown-up step'), h('p', {}, 'Choose today\'s play time. Promo will gently stop when it\'s up.'), h('div', { class: 'row wrap' }, [15, 30, 45, 60].map(m => h('button', { class: 'btn ' + (S.settings.limit === m ? 'primary' : 'ghost'), 'data-limit': m, onclick: () => parentGate(() => { S.settings.limit = m; save(); render(); toast(`Daily time: ${m} min`); }) }, `${m} min`))),
      h('p', { class: 'muted small' }, 'Default is 30 minutes. You can change it later in the 🔐 Grown-ups area.'), h('button', { class: 'btn primary big', id: 'ob-done', onclick: () => { const go = () => { S.onboarded = true; save(); sfx('win'); confetti(); goHome(); setTimeout(() => bubble('Hi! Walk with the pad, or tap a glowing place. Where shall we go first?'), 600); }; if (S.settings.pw) go(); else parentGate(go); } }, 'Start playing! 🎉')); } };
  render(); }

// ---------- boot ----------
function boot() { stage = new Stage(); ensureQuests();
  $('#nav-quests').onclick = openQuests; $('#nav-shop').onclick = openShop; $('#nav-me').onclick = openMe; $('#nav-parent').onclick = openParent; $('#nav-home').onclick = () => { sfx('tap'); if (cur !== 'home') goHome(); else promoTap(); };
  initPad();
  $('#hud-avatar').onclick = openMe;
  setInterval(tick, 1000); refreshHUD(); refreshTimer();
  if (!S.onboarded) onboard(); else if (remaining() <= 0 || inBedtime()) lock(inBedtime() ? 'bed' : 'time'); else goHome();
  if ('serviceWorker' in navigator && !TEST) { const had = !!navigator.serviceWorker.controller; let reloaded = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloaded) { reloaded = true; save(); location.reload(); } }); navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {}); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); stopSay(); } });
  if (TEST) window.__pp = { S: () => S, addSec: n => { today().sec += n; save(); }, lock, goHome, openZone, startGame: id => startGame(zoneById(id)), startLesson: id => startLesson(zoneById(id)), startPractice: id => startPractice(zoneById(id)), remaining, island: () => islandApi, openMe, walkToZone, setStreak: (c, last) => { S.streak.count = c; S.streak.last = last; save(); } };
}
boot();
