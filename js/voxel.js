// Promethia Play blocky world: original pixel textures, blocky kid avatar, blocky Promo, walkable home island.
import * as THREE from './three.module.min.js';
import { registerBuilder, setPromoFactory, emojiTex } from './stage3d.js';

const BOX = new THREE.BoxGeometry(1, 1, 1); BOX.userData.shared = true;
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
function pixTex(draw, size = 16) { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); draw(g, size);
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; t.colorSpace = THREE.SRGBColorSpace; t.userData.shared = true; return t; }
function noise(g, s, cols, rows = s, y0 = 0) { for (let y = y0; y < y0 + rows; y++) for (let x = 0; x < s; x++) { g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.fillRect(x, y, 1, 1); } }
let T = null, MAT = null;
function textures() { if (T) return T; T = {
  grassTop: pixTex((g, s) => noise(g, s, ['#5fbf4a', '#56b443', '#6ccb52', '#4fa83d', '#63c24c'])),
  grassSide: pixTex((g, s) => { noise(g, s, ['#8b5a2b', '#7d4f25', '#96643a', '#704622']); noise(g, s, ['#5fbf4a', '#56b443', '#4fa83d'], 4, 0); for (let x = 0; x < s; x++) if (rnd() < 0.5) { g.fillStyle = '#4fa83d'; g.fillRect(x, 4, 1, 1 + Math.floor(rnd() * 2)); } }),
  dirt: pixTex((g, s) => noise(g, s, ['#8b5a2b', '#7d4f25', '#96643a', '#704622'])),
  stone: pixTex((g, s) => { noise(g, s, ['#8a8f99', '#7d828c', '#959aa3', '#727781']); g.fillStyle = '#62666e'; for (let i = 0; i < 6; i++) g.fillRect(Math.floor(rnd() * s), Math.floor(rnd() * s), 2, 1); }),
  sand: pixTex((g, s) => noise(g, s, ['#ecd49a', '#e6cb8b', '#f1dca8', '#dfc283'])),
  plank: pixTex((g, s) => { noise(g, s, ['#c28a4a', '#b98143', '#c99252']); g.fillStyle = '#8f5f2e'; for (let y = 3; y < s; y += 4) g.fillRect(0, y, s, 1); for (let y = 0; y < s; y += 4) g.fillRect(((y / 4) % 2) * 8 + 3, y, 1, 3); }),
  log: pixTex((g, s) => { noise(g, s, ['#7a4b25', '#6e4321', '#86542b']); g.fillStyle = '#5a361a'; for (let x = 1; x < s; x += 4) g.fillRect(x, 0, 1, s); }),
  leaves: pixTex((g, s) => { noise(g, s, ['#2f9e44', '#2b8f3e', '#37b04d', '#24803a']); g.fillStyle = '#1d6b30'; for (let i = 0; i < 10; i++) g.fillRect(Math.floor(rnd() * s), Math.floor(rnd() * s), 1, 1); }),
  water: pixTex((g, s) => { noise(g, s, ['#3fa9f5', '#3a9fe8', '#49b3fb']); g.fillStyle = '#9fd8ff'; for (let i = 0; i < 6; i++) g.fillRect(Math.floor(rnd() * s), Math.floor(rnd() * s), 3, 1); }),
  brick: pixTex((g, s) => { noise(g, s, ['#b4553a', '#a94e35', '#bd5d40']); g.fillStyle = '#e8d8c8'; for (let y = 0; y < s; y += 4) { g.fillRect(0, y, s, 1); const o = (y / 4) % 2 ? 4 : 0; for (let x = o; x < s; x += 8) g.fillRect(x, y, 1, 4); } }),
  tint: pixTex((g, s) => noise(g, s, ['#ffffff', '#f2f2f2', '#e8e8e8', '#fafafa'])),
  path: pixTex((g, s) => { noise(g, s, ['#d9c08a', '#cfb57d', '#e2ca96']); g.fillStyle = '#b89c66'; for (let i = 0; i < 8; i++) g.fillRect(Math.floor(rnd() * s), Math.floor(rnd() * s), 2, 2); }),
}; T.water.wrapS = T.water.wrapT = THREE.RepeatWrapping; return T; }
const L = o => { const m = new THREE.MeshLambertMaterial(o); m.userData.shared = true; return m; };
function mats() { if (MAT) return MAT; const t = textures(); MAT = {
  grass: [L({ map: t.grassSide }), L({ map: t.grassSide }), L({ map: t.grassTop }), L({ map: t.dirt }), L({ map: t.grassSide }), L({ map: t.grassSide })],
  dirt: L({ map: t.dirt }), stone: L({ map: t.stone }), sand: L({ map: t.sand }), plank: L({ map: t.plank }), log: L({ map: t.log }), leaves: L({ map: t.leaves }),
  brick: L({ map: t.brick }), path: [L({ map: t.dirt }), L({ map: t.dirt }), L({ map: t.path }), L({ map: t.dirt }), L({ map: t.dirt }), L({ map: t.dirt })],
  water: L({ map: t.water, transparent: true, opacity: 0.88 }), dark: L({ color: '#3a2a1e' }), white: L({ map: t.tint, color: '#ffffff' }),
  glowO: L({ color: '#ffb02e', emissive: '#ff8a1f', emissiveIntensity: 0.9 }), glowB: L({ color: '#60a5fa', emissive: '#3b82f6', emissiveIntensity: 0.8 }),
  gold: L({ color: '#ffd23f', emissive: '#ff9d00', emissiveIntensity: 0.5 }), glass: L({ color: '#bfe9ff', emissive: '#7fd3ff', emissiveIntensity: 0.3 }),
}; return MAT; }
const colorMats = new Map();
function cmat(c, glow = 0) { const k = c + glow; if (!colorMats.has(k)) colorMats.set(k, L({ map: textures().tint, color: c, emissive: glow ? c : '#000000', emissiveIntensity: glow })); return colorMats.get(k); }
const plain = new Map();
function pm(c) { if (!plain.has(c)) plain.set(c, L({ color: c })); return plain.get(c); }
function cube(mat, x, y, z, sx, sy, sz, parent) { const o = new THREE.Mesh(BOX, mat); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; parent.add(o); return o; }

// ---------------- blocky kid ----------------
export function makeKid(cfg) {
  const P = new THREE.Group(); const add = (c, x, y, z, sx, sy, sz, par = P) => cube(typeof c === 'string' ? pm(c) : c, x, y, z, sx, sy, sz, par);
  const legL = new THREE.Group(); legL.position.set(-0.1, 0.38, 0); P.add(legL); add(cfg.pants, 0, -0.17, 0, 0.18, 0.34, 0.2, legL); add('#2a2a2a', 0, -0.35, 0.02, 0.19, 0.06, 0.24, legL);
  const legR = new THREE.Group(); legR.position.set(0.1, 0.38, 0); P.add(legR); add(cfg.pants, 0, -0.17, 0, 0.18, 0.34, 0.2, legR); add('#2a2a2a', 0, -0.35, 0.02, 0.19, 0.06, 0.24, legR);
  const body = add(cfg.shirt, 0, 0.6, 0, 0.42, 0.46, 0.24); add('#ffd23f', 0, 0.62, 0.125, 0.12, 0.12, 0.02);
  const arm = x => { const a = new THREE.Group(); a.position.set(x, 0.8, 0); P.add(a); add(cfg.shirt, 0, -0.14, 0, 0.14, 0.28, 0.18, a); add(cfg.skin, 0, -0.36, 0, 0.13, 0.18, 0.16, a); return a; };
  const armL = arm(-0.28), armR = arm(0.28);
  const head = new THREE.Group(); head.position.set(0, 1.04, 0); P.add(head); add(cfg.skin, 0, 0, 0, 0.42, 0.42, 0.42, head);
  // face
  for (const sx of [-0.1, 0.1]) { add('#ffffff', sx, 0.03, 0.211, 0.11, 0.09, 0.01, head); add('#1a2a4f', sx + 0.02, 0.03, 0.216, 0.055, 0.08, 0.01, head); }
  add('#a5410c', 0, -0.11, 0.211, 0.13, 0.035, 0.01, head); add('#ff8fa3', -0.15, -0.06, 0.212, 0.06, 0.03, 0.01, head); add('#ff8fa3', 0.15, -0.06, 0.212, 0.06, 0.03, 0.01, head);
  const hc = cfg.hairColor, st = cfg.hairStyle;
  add(hc, 0, 0.19, -0.01, 0.44, 0.08, 0.45, head); add(hc, 0, 0.04, -0.2, 0.44, 0.34, 0.06, head); add(hc, 0, 0.14, 0.19, 0.44, 0.1, 0.06, head);
  if (st !== 'spiky') { add(hc, -0.205, 0.08, -0.02, 0.04, 0.22, 0.4, head); add(hc, 0.205, 0.08, -0.02, 0.04, 0.22, 0.4, head); }
  if (st === 'long') { add(hc, 0, -0.15, -0.21, 0.44, 0.36, 0.06, head); add(hc, -0.21, -0.08, -0.05, 0.05, 0.36, 0.3, head); add(hc, 0.21, -0.08, -0.05, 0.05, 0.36, 0.3, head); }
  if (st === 'spiky') for (let i = 0; i < 5; i++) { const s = add(hc, -0.16 + i * 0.08, 0.28, -0.02 + (i % 2) * 0.06, 0.08, 0.14, 0.1, head); s.rotation.z = (i - 2) * 0.15; }
  if (st === 'puff') { add(hc, 0, 0.26, -0.02, 0.52, 0.16, 0.52, head); add(hc, -0.24, 0.12, -0.04, 0.1, 0.2, 0.44, head); add(hc, 0.24, 0.12, -0.04, 0.1, 0.2, 0.44, head); add(hc, 0, 0.1, -0.25, 0.48, 0.3, 0.08, head); }
  if (st === 'pony') { const t = add(hc, 0, -0.06, -0.3, 0.12, 0.34, 0.1, head); t.rotation.x = 0.35; add('#f26b21', 0, 0.12, -0.25, 0.14, 0.06, 0.06, head); }
  if (st === 'bun') { add(hc, 0, 0.3, -0.06, 0.2, 0.16, 0.2, head); }
  const ex = cfg.extra;
  if (ex === 'glasses') { for (const sx of [-0.1, 0.1]) { add('#1a2a4f', sx, 0.03, 0.222, 0.15, 0.025, 0.01, head); add('#1a2a4f', sx, -0.03, 0.222, 0.15, 0.02, 0.01, head); add('#1a2a4f', sx - 0.07, 0, 0.222, 0.02, 0.08, 0.01, head); add('#1a2a4f', sx + 0.07, 0, 0.222, 0.02, 0.08, 0.01, head); } }
  if (ex === 'cap') { add('#f26b21', 0, 0.25, 0, 0.46, 0.1, 0.46, head); add('#f26b21', 0, 0.21, 0.28, 0.4, 0.04, 0.16, head); }
  if (ex === 'phones') { add('#1a2a4f', 0, 0.27, 0, 0.5, 0.05, 0.08, head); for (const sx of [-0.24, 0.24]) add('#8a5cf6', sx, 0.02, 0, 0.08, 0.16, 0.16, head); }
  if (ex === 'bow') { add('#ec4899', -0.09, 0.26, 0.05, 0.12, 0.1, 0.06, head); add('#ec4899', 0.09, 0.26, 0.05, 0.12, 0.1, 0.06, head); add('#be185d', 0, 0.26, 0.05, 0.06, 0.06, 0.07, head); }
  P.userData.parts = { legL, legR, armL, armR, head, body };
  let blinkT = 0;
  P.userData.tick = (t, speed = 0, wave = 0) => { const s = Math.sin(t * 11) * Math.min(1, speed / 3) * 0.7; const idle = Math.sin(t * 2) * 0.05;
    legL.rotation.x = s; legR.rotation.x = -s; armL.rotation.x = -s; armR.rotation.x = s; armL.rotation.z = -0.05 - idle; armR.rotation.z = 0.05 + idle;
    if (wave > 0) { armR.rotation.z = 2.6 + Math.sin(t * 14) * 0.35; armR.rotation.x = 0; }
    body.position.y = 0.6 + Math.abs(s) * 0.03; head.position.y = 1.04 + Math.abs(s) * 0.03 + idle * 0.2; head.rotation.y = speed > 0.1 ? 0 : Math.sin(t * 0.6) * 0.25; };
  return P;
}

// ---------------- blocky Promo ----------------
export function makeBlockPromo(av = {}) {
  const g = new THREE.Group(); const col = av.color || '#ff7a1a'; const flame = new THREE.Group(); g.add(flame);
  const fm = c => { const m = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.55 }); m.userData.shared = false; return m; };
  const body = cube(fm(col), 0, 0.45, 0, 0.62, 0.62, 0.55, flame); const mid = cube(fm(col), 0.04, 0.9, 0, 0.42, 0.36, 0.4, flame); const top = cube(fm(col), 0.1, 1.18, 0, 0.22, 0.26, 0.24, flame);
  const core = cube(fm('#ffd23f'), 0, 0.36, 0.2, 0.36, 0.3, 0.2, flame); const tip = cube(fm('#fff1a8'), -0.2, 0.92, 0.1, 0.14, 0.2, 0.14, flame);
  for (const sx of [-0.13, 0.13]) { cube(pm('#ffffff'), sx, 0.56, 0.28, 0.14, 0.15, 0.02, flame); cube(pm('#1a2a4f'), sx + 0.02, 0.55, 0.292, 0.07, 0.1, 0.01, flame); }
  cube(pm('#7a1f0b'), 0, 0.38, 0.29, 0.16, 0.04, 0.01, flame); cube(pm('#7a1f0b'), -0.09, 0.4, 0.29, 0.04, 0.04, 0.01, flame); cube(pm('#7a1f0b'), 0.09, 0.4, 0.29, 0.04, 0.04, 0.01, flame);
  const base = cube(pm('#1a2a4f'), 0, 0.08, 0, 0.62, 0.16, 0.55, flame);
  if (av.hat === 'hat_cap') { cube(pm('#e53935'), 0, 0.82, 0, 0.5, 0.12, 0.46, flame); cube(pm('#e53935'), 0, 0.78, 0.3, 0.44, 0.04, 0.2, flame); }
  if (av.hat === 'hat_crown') { cube(mats().gold, 0, 0.82, 0, 0.5, 0.12, 0.46, flame); for (const [x, z] of [[-0.2, 0.18], [0.2, 0.18], [0, 0.18], [-0.2, -0.18], [0.2, -0.18]]) cube(mats().gold, x, 0.94, z, 0.08, 0.12, 0.08, flame); }
  if (av.hat === 'hat_wizard') { cube(pm('#5b3cc4'), 0, 0.8, 0, 0.7, 0.06, 0.62, flame); cube(pm('#5b3cc4'), 0, 0.95, 0, 0.42, 0.24, 0.4, flame); cube(pm('#5b3cc4'), 0.05, 1.15, 0, 0.26, 0.2, 0.26, flame); cube(mats().gold, 0.1, 0.98, 0.21, 0.08, 0.08, 0.02, flame); }
  if (av.hat === 'hat_phones') { cube(pm('#1a2a4f'), 0, 0.82, 0, 0.7, 0.06, 0.1, flame); for (const sx of [-0.34, 0.34]) cube(pm('#f26b21'), sx, 0.56, 0, 0.1, 0.22, 0.22, flame); }
  if (av.eyes === 'eye_round') for (const sx of [-0.13, 0.13]) { cube(pm('#1a2a4f'), sx, 0.64, 0.3, 0.2, 0.03, 0.01, flame); cube(pm('#1a2a4f'), sx, 0.48, 0.3, 0.2, 0.03, 0.01, flame); }
  if (av.eyes === 'eye_star') for (const sx of [-0.13, 0.13]) cube(pm('#ff4f8b'), sx, 0.56, 0.3, 0.2, 0.18, 0.02, flame);
  let pet = null; if (av.pet) { pet = new THREE.Group(); g.add(pet); const p = av.pet === 'pet_bird' ? cube(pm('#4fc3ff'), 0.75, 0.9, 0, 0.18, 0.16, 0.2, pet) : cube(mats().gold, 0.75, 0.9, 0, 0.16, 0.16, 0.16, pet); if (av.pet === 'pet_bird') cube(pm('#ffb02e'), 0.75, 0.9, 0.12, 0.06, 0.05, 0.06, pet); }
  g.userData.tick = (t) => { flame.position.y = Math.sin(t * 2.4) * 0.06; mid.position.x = 0.04 + Math.sin(t * 6) * 0.03; top.position.x = 0.1 + Math.sin(t * 7 + 1) * 0.06; top.scale.y = 0.26 + Math.sin(t * 9) * 0.04; tip.position.y = 0.92 + Math.sin(t * 8) * 0.04; if (pet) pet.rotation.y = t * 1.5; };
  return g;
}
setPromoFactory(av => { const p = makeBlockPromo(av); const w = new THREE.Group(); p.scale.setScalar(1.6); w.add(p); w.userData.tick = p.userData.tick; return w; });

// ---------------- portrait for HUD (2D pixel face) ----------------
export function kidPortrait(cfg, size = 96) { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); const f = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  f('#ffd23f', 0, 0, 16, 16); f(cfg.skin, 3, 3, 10, 11); const hc = cfg.hairColor; f(hc, 3, 2, 10, 3); f(hc, 3, 3, 1, 4); f(hc, 12, 3, 1, 4);
  if (cfg.hairStyle === 'long') { f(hc, 2, 3, 1, 10); f(hc, 13, 3, 1, 10); } if (cfg.hairStyle === 'spiky') { f(hc, 4, 1, 1, 1); f(hc, 7, 1, 1, 1); f(hc, 10, 1, 1, 1); f(cfg.skin, 3, 4, 1, 3); f(cfg.skin, 12, 4, 1, 3); }
  if (cfg.hairStyle === 'puff') { f(hc, 2, 1, 12, 3); f(hc, 2, 3, 1, 5); f(hc, 13, 3, 1, 5); } if (cfg.hairStyle === 'bun') f(hc, 6, 0, 4, 2); if (cfg.hairStyle === 'pony') f(hc, 13, 5, 2, 5);
  f('#fff', 5, 7, 2, 2); f('#fff', 9, 7, 2, 2); f('#1a2a4f', 6, 7, 1, 2); f('#1a2a4f', 10, 7, 1, 2); f('#a5410c', 7, 11, 2, 1); f('#ff8fa3', 4, 10, 1, 1); f('#ff8fa3', 11, 10, 1, 1);
  if (cfg.extra === 'glasses') { f('#1a2a4f', 4, 6, 4, 1); f('#1a2a4f', 8, 6, 4, 1); } if (cfg.extra === 'cap') { f('#f26b21', 3, 1, 10, 3); f('#f26b21', 6, 4, 8, 1); } if (cfg.extra === 'bow') { f('#ec4899', 9, 1, 4, 2); } if (cfg.extra === 'phones') { f('#8a5cf6', 2, 6, 1, 3); f('#8a5cf6', 13, 6, 1, 3); f('#1a2a4f', 3, 1, 10, 1); }
  f(cfg.shirt, 4, 14, 8, 2); const o = document.createElement('canvas'); o.width = o.height = size; const og = o.getContext('2d'); og.imageSmoothingEnabled = false; og.drawImage(c, 0, 0, size, size); return o.toDataURL(); }

// ---------------- batching ----------------
function batch(list, parent) { const groups = new Map(); for (const b of list) { if (!groups.has(b.m)) groups.set(b.m, []); groups.get(b.m).push(b); }
  const d = new THREE.Object3D(); const out = [];
  groups.forEach((arr, m) => { const mat = typeof m === 'string' ? (mats()[m] || cmat(m)) : m; const im = new THREE.InstancedMesh(BOX, mat, arr.length);
    arr.forEach((b, i) => { d.position.set(b.x, b.y, b.z); d.rotation.set(0, b.r || 0, 0); d.scale.set(b.sx || 1, b.sy || 1, b.sz || 1); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
    im.castShadow = !b0(arr).noShadow; im.receiveShadow = true; im.userData.mat = m; parent.add(im); out.push(im); }); return out; }
const b0 = a => a[0];
function sky() { const c = document.createElement('canvas'); c.width = 2; c.height = 256; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#5cb8ff'); g.addColorStop(0.6, '#a9dcff'); g.addColorStop(1, '#e6f6ff'); x.fillStyle = g; x.fillRect(0, 0, 2, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function lights(scene, shadowSize = 16) { scene.add(new THREE.HemisphereLight('#ffffff', '#7a8fb0', 1.25)); const sun = new THREE.DirectionalLight('#fff3dc', 1.7); sun.position.set(10, 18, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -shadowSize, right: shadowSize, top: shadowSize, bottom: -shadowSize, near: 1, far: 60 }); sun.shadow.bias = -0.0008; scene.add(sun); scene.add(sun.target); return sun; }

// ---------------- zone buildings (local coords, +z faces the plaza) ----------------
function building(id, color) { const B = []; const add = (m, x, y, z, sx, sy, sz) => B.push({ m, x, y, z, sx, sy, sz }); const anim = [];
  const floor = m => { for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) add(m, x, 0.1, z, 1, 0.2, 1); };
  const walls = (m, h, doorW = 1) => { for (let y = 0; y < h; y++) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) { const edge = Math.abs(x) === 2 || Math.abs(z) === 2; if (!edge) continue; if (z === 2 && Math.abs(x) < doorW && y < 2) continue; add(m, x, 0.7 + y, z); } };
  const roof = (c, y0) => { for (let k = 0; k < 3; k++) for (let x = -2.5 + k; x <= 2.5 - k; x++) for (let z = -2.5 + k; z <= 2.5 - k; z++) add(c, x, y0 + k, z); };
  const sign = (c) => { add(c, 0, 2.95, 2.6, 2.2, 0.7, 0.15); add('dark', 0, 2.95, 2.52, 2.4, 0.85, 0.05); };
  if (id === 'story') { floor('plank'); for (let x = -2; x <= 2; x++) for (let y = 0; y < 3; y++) add(y === 2 ? color : '#c62828', x, 0.7 + y, -2); for (const x of [-2, 2]) for (let y = 0; y < 3; y++) { add('#b91c1c', x, 0.7 + y, -1); add('log', x, 0.7 + y, 2); }
    for (let x = -2; x <= 2; x++) add(color, x, 3.6, 2, 1, 0.5, 1); roof(color, 3.9); add('#fff3d6', -0.35, 1.3, -1.3, 0.6, 0.8, 0.1); add('#fff3d6', 0.35, 1.3, -1.3, 0.6, 0.8, 0.1); add('#1a2a4f', 0, 1.3, -1.32, 0.05, 0.8, 0.1); }
  if (id === 'voice') { floor('stone'); for (let y = 0; y < 5; y++) for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) { if (Math.abs(x) + Math.abs(z) === 0) continue; if (z === 1 && x === 0 && y < 2) continue; add(y % 2 ? color : 'stone', x, 0.7 + y, z); }
    for (let x = -1.5; x <= 1.5; x++) for (let z = -1.5; z <= 1.5; z++) add('#1a2a4f', x, 5.3, z, 1, 0.3, 1); anim.push({ kind: 'mic', y: 6.3 }); }
  if (id === 'words') { floor('plank'); walls('brick', 3); roof(color, 3.7); for (const x of [-1, 1]) add('glass', x, 1.7, 2.02, 0.7, 0.7, 0.1); anim.push({ kind: 'gem', y: 7.2, color }); }
  if (id === 'feelings') { for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) { const edge = Math.abs(x) === 2 || Math.abs(z) === 2; if (edge && !(z === 2 && Math.abs(x) < 1)) add('leaves', x, 0.5, z, 1, 1, 1); }
    const heart = ['01010', '11111', '11111', '01110', '00100']; heart.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === '1') add(color, (c - 2) * 0.5, 4.2 - r * 0.5, -1, 0.5, 0.5, 0.5); }));
    add('log', 0, 1.2, -1, 0.3, 1.6, 0.3); for (const [x, z, c] of [[-1, 0, '#ffd23f'], [1, 0.5, '#a78bfa'], [0, 1, '#ff4f8b'], [-1, 1.2, '#ff4f8b'], [1.1, -0.9, '#ffd23f']]) { add('leaves', x, 0.35, z, 0.12, 0.5, 0.12); add(c, x, 0.65, z, 0.3, 0.3, 0.3); } }
  if (id === 'market') { floor('plank'); for (let x = -2; x <= 2; x++) add('plank', x, 0.7, 0.8, 1, 1, 0.8); for (const [x, z] of [[-2, -1.6], [2, -1.6], [-2, 1.6], [2, 1.6]]) for (let y = 0; y < 3; y++) add('log', x, 0.7 + y, z, 0.4, 1, 0.4);
    for (let x = -2.5; x <= 2.5; x += 1) for (let z = -2; z <= 2; z++) add(((x + 2.5 + z + 10) % 2) ? '#ffffff' : color, x, 3.4 + (z === 2 ? -0.2 : 0), z, 1, 0.25, 1);
    for (const [x, c] of [[-1.2, '#ffd23f'], [0, '#ff4f8b'], [1.2, '#f26b21']]) add(c, x, 1.4, 0.8, 0.4, 0.4, 0.4); anim.push({ kind: 'coin', y: 4.8 }); }
  if (id === 'focus') { for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) { const edge = Math.abs(x) === 2 || Math.abs(z) === 2; add(edge ? 'stone' : 'water', x, edge ? 0.35 : 0.1, z, 1, edge ? 0.7 : 0.2, 1); }
    for (const [x, z] of [[-2, -2], [2, -2]]) { for (let y = 0; y < 3; y++) add('log', x, 0.9 + y, z, 0.3, 1, 0.3); add('glowO', x, 3.6, z, 0.5, 0.6, 0.5); } anim.push({ kind: 'lanterns', y: 0.6 }); }
  if (id !== 'feelings' && id !== 'focus') sign(color);
  return { B, anim };
}

// ---------------- HOME island ----------------
registerBuilder('island', (opts, stage) => {
  const scene = new THREE.Scene(); scene.background = sky(); scene.fog = new THREE.Fog('#bfe6ff', 28, 60); const sun = lights(scene, 14);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 120); const world = new THREE.Group(); scene.add(world);
  const motion = opts.motion !== false; const R = 11.2; const blocks = []; const zones = opts.zones || []; const ZR = 7.4;
  const zinfo = zones.map((z, i) => { const a = i / zones.length * Math.PI * 2 - Math.PI / 2; const cx = Math.cos(a) * ZR, cz = Math.sin(a) * ZR; const th = Math.atan2(-cx, -cz);
    const dir = { x: -Math.cos(a), z: -Math.sin(a) }; return { ...z, a, cx, cz, th, door: { x: cx + dir.x * 3.1, z: cz + dir.z * 3.1 } }; });
  const isPath = (x, z) => { if (x * x + z * z <= 2.6 * 2.6) return true; for (const zi of zinfo) { const len = Math.hypot(zi.door.x, zi.door.z); const ux = zi.door.x / len, uz = zi.door.z / len; const t = x * ux + z * uz; const perp = Math.abs(-x * uz + z * ux); if (t > 0 && t < len + 0.8 && perp < 0.95) return true; } return false; };
  const inZone = (x, z) => zinfo.some(zi => Math.abs(x - zi.cx) < 2.6 && Math.abs(z - zi.cz) < 2.6);
  for (let x = -12; x <= 12; x++) for (let z = -12; z <= 12; z++) { const d = Math.hypot(x, z) + (Math.sin(x * 1.7) + Math.cos(z * 1.3)) * 0.35; if (d > R) continue;
    blocks.push({ m: isPath(x, z) && !inZone(x, z) ? 'path' : 'grass', x, y: -0.5, z }); if (d > R - 2.2) blocks.push({ m: 'dirt', x, y: -1.5, z }); if (d < R - 1.2 && d > R - 3.6) blocks.push({ m: 'dirt', x, y: -1.5, z });
    if (d < R - 2.4 && d > R - 4.4) blocks.push({ m: 'stone', x, y: -2.5, z }); if (d < R - 4 && d > R - 6) blocks.push({ m: 'stone', x, y: -3.5, z }); if (d < 3.2 && (x + z) % 2 === 0) blocks.push({ m: 'stone', x, y: -4.5, z }); }
  // plaza ring + fountain of fire bowl
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; blocks.push({ m: 'stone', x: Math.cos(a) * 1.4, y: 0.2, z: Math.sin(a) * 1.4, sx: 0.55, sy: 0.4, sz: 0.55, r: -a }); }
  // trees & flowers
  const blockers = []; const treeSpots = [];
  zinfo.forEach((zi, i) => { for (const [rr, off] of [[9.6, 0.5], [10, -0.3]]) { const a = zi.a + Math.PI / zones.length * off * 2; const x = Math.round(Math.cos(a) * rr), z = Math.round(Math.sin(a) * rr); if (!isPath(x, z) && !inZone(x, z) && Math.hypot(x, z) < R - 1.2) treeSpots.push([x, z, 3 + ((i + rr) % 2)]); } });
  for (const [x, z, h] of treeSpots) { for (let y = 0; y < h; y++) blocks.push({ m: 'log', x, y: 0.5 + y, z }); for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (let dy = 0; dy < 2; dy++) { if (dy === 1 && Math.abs(dx) + Math.abs(dz) === 2) continue; blocks.push({ m: 'leaves', x: x + dx, y: h + dy + 0.5, z: z + dz }); } blocks.push({ m: 'leaves', x, y: h + 2.5, z }); blockers.push({ x0: x - 0.7, x1: x + 0.7, z0: z - 0.7, z1: z + 0.7 }); }
  const fcols = ['#ff4f8b', '#ffd23f', '#a78bfa', '#ffffff', '#f26b21'];
  for (let i = 0; i < 60; i++) { const a = rnd() * Math.PI * 2, r = 3 + rnd() * 7.5; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (isPath(x, z) || inZone(x, z)) continue; blocks.push({ m: '#2f9e44', x, y: 0.12, z, sx: 0.06, sy: 0.24, sz: 0.06, noShadow: true }); blocks.push({ m: fcols[i % 5], x, y: 0.28, z, sx: 0.16, sy: 0.12, sz: 0.16, noShadow: true }); }
  // buildings
  const animParts = []; const pickBoxes = [];
  zinfo.forEach(zi => { const { B, anim } = building(zi.id, zi.color); const c = Math.cos(zi.th), s = Math.sin(zi.th);
    for (const b of B) blocks.push({ ...b, x: zi.cx + b.x * c + b.z * s, z: zi.cz - b.x * s + b.z * c, r: zi.th });
    blockers.push({ x0: zi.cx - 2.55, x1: zi.cx + 2.55, z0: zi.cz - 2.55, z1: zi.cz + 2.55, zone: zi.id });
    const pb = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ visible: false })); pb.position.set(zi.cx, 2.5, zi.cz); pb.scale.set(5.4, 5.5, 5.4); pb.userData.pick = zi.id; world.add(pb); pickBoxes.push(pb);
    for (const an of anim) { const g = new THREE.Group(); g.position.set(zi.cx, an.y, zi.cz); world.add(g); g.userData.kind = an.kind;
      if (an.kind === 'mic') { cube(pm('#1a2a4f'), 0, -0.4, 0, 0.25, 0.8, 0.25, g); cube(pm('#d1d5db'), 0, 0.25, 0, 0.7, 0.7, 0.7, g); cube(pm('#9ca3af'), 0, 0.25, 0.36, 0.5, 0.1, 0.02, g); }
      if (an.kind === 'gem') { const m = cube(cmat(an.color, 0.5), 0, 0, 0, 0.8, 0.8, 0.8, g); m.rotation.set(Math.PI / 4, 0, Math.PI / 4); }
      if (an.kind === 'coin') { cube(mats().gold, 0, 0, 0, 0.9, 0.9, 0.18, g); cube(pm('#b7791f'), 0, 0, 0.1, 0.3, 0.5, 0.02, g); }
      if (an.kind === 'lanterns') { [[-0.8, 0.3, 'glowO'], [0.7, -0.5, 'glowB'], [0.2, 0.9, 'glowO']].forEach(([x, z, m]) => cube(mats()[m], x, 0, z, 0.4, 0.45, 0.4, g)); }
      animParts.push(g); } });
  const ground = batch(blocks, world); ground.forEach(im => { if (im.userData.mat === 'grass' || im.userData.mat === 'path') im.userData.pick = 'ground'; });
  // water
  const wt = textures().water.clone(); wt.needsUpdate = true; wt.repeat.set(24, 24); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.magFilter = THREE.NearestFilter;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshLambertMaterial({ map: wt, transparent: true, opacity: 0.92 })); water.rotation.x = -Math.PI / 2; water.position.y = -1.9; water.receiveShadow = true; scene.add(water);
  // clouds
  const clouds = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); const n = 3 + (i % 3); for (let k = 0; k < n; k++) cube(pm('#ffffff'), k * 1.2 - n * 0.6, (k % 2) * 0.5, (k % 3) * 0.6, 1.6, 0.9, 1.4, g); g.position.set(-20 + i * 8, 9 + (i % 3) * 1.5, -14 + (i % 4) * 7); g.traverse(o => o.castShadow = false); scene.add(g); clouds.push(g); }
  // fire bowl in plaza
  const bowl = new THREE.Group(); world.add(bowl); cube(mats().stone, 0, 0.3, 0, 1.1, 0.6, 1.1, bowl); const fire = [cube(mats().glowO, 0, 0.85, 0, 0.6, 0.6, 0.6, bowl), cube(pm('#fff1a8'), 0, 1.25, 0, 0.3, 0.4, 0.3, bowl)]; blockers.push({ x0: -0.8, x1: 0.8, z0: -0.8, z1: 0.8 });
  // door sparkles
  const sp = new THREE.InstancedMesh(BOX, mats().gold, zinfo.length * 4); sp.castShadow = false; world.add(sp);
  // player + promo
  let kid = makeKid(opts.kid); kid.scale.setScalar(1.3); world.add(kid); const P = { x: -1.2, z: 2.1, face: 0, speed: 0, target: null, input: { x: 0, z: 0 }, hop: 0, stuck: 0, wave: 0 };
  let promo = makeBlockPromo(opts.avatar || {}); world.add(promo); promo.userData.pick = 'promo'; const PR = { x: -2.35, z: 2.1, spin: 0 };
  const marker = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.9), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.8 })); marker.visible = false; world.add(marker);
  // dust pool
  const dust = []; for (let i = 0; i < 16; i++) { const d = cube(pm('#e2d3b0'), 0, -5, 0, 0.12, 0.12, 0.12, world); d.castShadow = false; d.userData.life = 0; dust.push(d); } let dustT = 0, di = 0;
  const camPos = new THREE.Vector3(0, 12, 14), look = new THREE.Vector3(0, 0, 3); let camOff = { y: 17, z: 12 };
  const blocked = (x, z) => { if (Math.hypot(x, z) > R - 1.3) return true; for (const b of blockers) if (x > b.x0 - 0.25 && x < b.x1 + 0.25 && z > b.z0 - 0.25 && z < b.z1 + 0.25) return true; return false; };
  let near = null; const v3 = new THREE.Vector3();
  const api = {
    setInput(x, z) { P.input.x = x; P.input.z = z; if (x || z) { P.target = null; marker.visible = false; } },
    walkTo(x, z, zone) { P.target = { x, z, zone }; marker.position.set(x, 0.05, z); marker.visible = !zone; P.stuck = 0; },
    goZone(id) { const zi = zinfo.find(z => z.id === id); if (!zi) return; api.walkTo(zi.door.x, zi.door.z, id); },
    setKid(cfg) { world.remove(kid); kid = makeKid(cfg); kid.scale.setScalar(1.3); world.add(kid); }, setPromo(av) { world.remove(promo); promo = makeBlockPromo(av); promo.userData.pick = 'promo'; world.add(promo); },
    wave() { P.wave = 1.6; }, hop() { P.hop = 1; }, spinPromo() { PR.spin = 1; },
    promoScreen() { v3.set(promo.position.x, promo.position.y + 2.6, promo.position.z); return stage.project(v3); },
    promoPos: () => ({ x: PR.x, z: PR.z }),
    kidScreen() { v3.set(P.x, 1.4, P.z); return stage.project(v3); },
    labels() { return zinfo.map(zi => { v3.set(zi.cx, 6.4, zi.cz); return { id: zi.id, ...stage.project(v3) }; }); },
    player: () => ({ x: P.x, z: P.z, moving: P.speed > 0.1 }), near: () => near, zones: zinfo,
  };
  function fit(a) { camOff = a < 0.8 ? { y: 19, z: 13 } : a < 1.3 ? { y: 15, z: 12 } : { y: 21, z: 15 }; camera.fov = a < 0.8 ? 46 : a < 1.3 ? 40 : 36; camPos.set(P.x * 0.85, camOff.y, P.z * 0.85 + camOff.z); }
  return { scene, camera, api, fit, pickables: () => [...ground, ...pickBoxes, promo],
    onPick(id, obj, point) { if (id === 'promo') { PR.spin = 1; opts.onPromoTap?.(); return; } if (id === 'ground') { opts.onGround?.(); api.walkTo(point.x, point.z); return; } api.goZone(id); },
    update(dt, t) {
      // movement
      let vx = 0, vz = 0, spd = 0; const inp = P.input;
      if (inp.x || inp.z) { const l = Math.hypot(inp.x, inp.z); vx = inp.x / l; vz = inp.z / l; spd = 4.2; }
      else if (P.target) { const dx = P.target.x - P.x, dz = P.target.z - P.z, d = Math.hypot(dx, dz); if (d < 0.15) { const zone = P.target.zone; P.target = null; marker.visible = false; if (zone) { P.hop = 1; P.face = Math.atan2(-P.x, -P.z) + Math.PI; opts.onZone?.(zone); } } else { vx = dx / d; vz = dz / d; spd = P.target.zone ? 6.5 : 5; } }
      if (spd) { const nx = P.x + vx * spd * dt, nz = P.z + vz * spd * dt; let moved = false; const free = (x, z) => !blocked(x, z) || (P.target?.zone && Math.hypot(x - P.target.x, z - P.target.z) < 0.3);
        if (free(nx, P.z)) { P.x = nx; moved = true; } if (free(P.x, nz)) { P.z = nz; moved = true; }
        if (!moved) { P.stuck += dt; if (P.stuck > 0.4 && P.target) { // try sliding around: nudge sideways
            const sx = -vz, sz = vx; if (free(P.x + sx * 0.3, P.z + sz * 0.3)) { P.x += sx * 0.3; P.z += sz * 0.3; } else if (free(P.x - sx * 0.3, P.z - sz * 0.3)) { P.x -= sx * 0.3; P.z -= sz * 0.3; } if (P.stuck > 2.5) { P.target = null; marker.visible = false; } } } else P.stuck = 0;
        const want = Math.atan2(vx, vz); let da = want - P.face; da = Math.atan2(Math.sin(da), Math.cos(da)); P.face += da * Math.min(1, dt * 12); }
      P.speed += (spd - P.speed) * Math.min(1, dt * 10);
      P.hop = Math.max(0, P.hop - dt * 2.5); P.wave = Math.max(0, P.wave - dt);
      kid.position.set(P.x, Math.sin(P.hop * Math.PI) * 0.6, P.z); kid.rotation.y = P.face; kid.userData.tick(t, P.speed, P.wave);
      // dust
      if (P.speed > 1 && motion) { dustT -= dt; if (dustT <= 0) { dustT = 0.12; const d = dust[di++ % dust.length]; d.position.set(P.x + (rnd() - 0.5) * 0.3, 0.08, P.z + (rnd() - 0.5) * 0.3); d.userData.life = 0.5; } }
      for (const d of dust) if (d.userData.life > 0) { d.userData.life -= dt; d.position.y += dt * 0.5; d.scale.setScalar(Math.max(0.01, d.userData.life * 0.3)); if (d.userData.life <= 0) d.position.y = -5; }
      // promo follows beside the kid
      const ox = Math.sin(P.face - 1.6) * 1.15, oz = Math.cos(P.face - 1.6) * 1.15; const tx = P.x + ox, tz = P.z + oz; const k = Math.min(1, dt * 3);
      PR.x += (tx - PR.x) * k; PR.z += (tz - PR.z) * k; PR.spin = Math.max(0, PR.spin - dt * 1.5);
      promo.position.set(PR.x, 0.9 + Math.sin(t * 2.2) * 0.12 + Math.sin(PR.spin * Math.PI) * 0.8, PR.z); promo.rotation.y = Math.atan2(camera.position.x - PR.x, camera.position.z - PR.z) * 0.6 + PR.spin * Math.PI * 4; promo.userData.tick(t);
      // camera follow (gentle)
      const ck = Math.min(1, dt * (motion ? 3 : 1.8)); camPos.lerp(v3.set(P.x * 0.85, camOff.y, P.z * 0.85 + camOff.z), ck); camera.position.copy(camPos); look.lerp(v3.set(P.x * 0.85, 0.4, P.z * 0.85), ck); camera.lookAt(look);
      sun.position.set(look.x + 10, 18, look.z + 8); sun.target.position.copy(look);
      // ambient
      wt.offset.x = (t * 0.02) % 1; wt.offset.y = (t * 0.013) % 1; clouds.forEach((c, i) => { c.position.x += dt * (0.4 + i * 0.05); if (c.position.x > 28) c.position.x = -28; });
      fire[0].scale.set(0.6, 0.6 + Math.sin(t * 9) * 0.08, 0.6); fire[1].position.y = 1.25 + Math.sin(t * 11) * 0.06; fire[0].rotation.y = t;
      animParts.forEach((g, i) => { const kd = g.userData.kind; if (kd === 'gem' || kd === 'coin') { g.rotation.y = t * 1.2; g.position.y = (kd === 'gem' ? 7.2 : 4.8) + Math.sin(t * 2 + i) * 0.15; } if (kd === 'mic') g.rotation.y = Math.sin(t) * 0.4; if (kd === 'lanterns') g.position.y = 0.6 + Math.sin(t * 1.6) * 0.1; });
      const dm = new THREE.Object3D(); zinfo.forEach((zi, i) => { for (let s = 0; s < 4; s++) { const a = t * 1.5 + s * Math.PI / 2; dm.position.set(zi.door.x + Math.cos(a) * 0.7, 0.4 + ((t * 0.6 + s * 0.25) % 1) * 1.4, zi.door.z + Math.sin(a) * 0.7); dm.scale.setScalar(0.1); dm.rotation.set(t, t, 0); dm.updateMatrix(); sp.setMatrixAt(i * 4 + s, dm.matrix); } }); sp.instanceMatrix.needsUpdate = true;
      // proximity
      let nz = null; for (const zi of zinfo) if (Math.hypot(P.x - zi.door.x, P.z - zi.door.z) < 1.6) nz = zi.id; if (nz !== near) { near = nz; opts.onNear?.(nz); }
      opts.onFrame?.(); } };
});

// ---------------- avatar preview (profile / onboarding) ----------------
function avatarBuilder(opts) {
  const scene = new THREE.Scene(); scene.background = null; scene.background = new THREE.Color(opts.bg || '#bfe6ff'); lights(scene, 4);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50); const g = new THREE.Group(); scene.add(g);
  const ped = []; for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) ped.push({ m: 'grass', x: x * 0.8, y: -0.4, z: z * 0.8, sx: 0.8, sy: 0.8, sz: 0.8 }); ped.push({ m: '#ff4f8b', x: -0.8, y: 0.1, z: 0.7, sx: 0.18, sy: 0.18, sz: 0.18 }, { m: '#ffd23f', x: 0.9, y: 0.1, z: -0.6, sx: 0.18, sy: 0.18, sz: 0.18 }); batch(ped, g);
  let kid = opts.kid ? makeKid(opts.kid) : null; if (kid) { kid.position.set(opts.promoOnly ? 0 : -0.35, 0, 0); g.add(kid); }
  let promo = opts.noPromo ? null : makeBlockPromo(opts.avatar || {}); if (promo) { promo.position.set(kid ? 0.75 : 0, 0.5, 0.1); promo.scale.setScalar(kid ? 0.8 : 1.3); g.add(promo); }
  let cheer = 0, wave = 1.5;
  const api = { setKid(c) { if (kid) g.remove(kid); kid = makeKid(c); kid.position.set(-0.35, 0, 0); g.add(kid); cheer = 1; wave = 1.2; }, setPromo(av) { if (promo) g.remove(promo); promo = makeBlockPromo(av); promo.position.set(kid ? 0.75 : 0, 0.5, 0.1); promo.scale.setScalar(kid ? 0.8 : 1.3); g.add(promo); cheer = 1; }, cheer() { cheer = 1; } };
  return { scene, camera, api, fit(a) { const d = a < 0.9 ? 4.6 / Math.max(a, 0.5) : 4.4; camera.position.set(0, 1.5, d); camera.lookAt(0, 0.7, 0); },
    update(dt, t) { g.rotation.y = Math.sin(t * 0.5) * 0.5; cheer = Math.max(0, cheer - dt * 2); wave = Math.max(0, wave - dt);
      if (kid) { kid.position.y = Math.sin(cheer * Math.PI) * 0.35; kid.userData.tick(t, 0, wave); } if (promo) { promo.userData.tick(t); promo.position.y = 0.5 + Math.sin(t * 2) * 0.08 + Math.sin(cheer * Math.PI) * 0.3; } } };
}
registerBuilder('avatar', avatarBuilder);
// onboarding / lock scene: blocky Promo (and kid) on a grass block
registerBuilder('promo', (opts, stage) => { const b = { ...opts, bg: opts.night ? '#2b2a6b' : '#ffe9a8' }; const r = avatarBuilder(b, stage);
  if (opts.night) { for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(BOX, pm('#ffffff')); s.position.set((rnd() - 0.5) * 12, 1 + rnd() * 5, -4 - rnd() * 3); s.scale.setScalar(0.05); r.scene.add(s); } const moon = new THREE.Mesh(BOX, pm('#fff3d6')); moon.position.set(2.2, 3.4, -3); moon.scale.setScalar(0.8); r.scene.add(moon); }
  return r; });
