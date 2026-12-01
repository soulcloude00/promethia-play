// Promethia Play 3D stage: one WebGL renderer shared by all scenes.
import * as THREE from './three.module.min.js';

const grad = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 1; const x = c.getContext('2d');
  ['#6b6b6b', '#a8a8a8', '#e6e6e6', '#ffffff'].forEach((col, i) => { x.fillStyle = col; x.fillRect(i, 0, 1, 1); });
  const t = new THREE.CanvasTexture(c); t.minFilter = t.magFilter = THREE.NearestFilter; return t; })();
const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...extra });
const M = (geo, mat, x = 0, y = 0, z = 0, parent) => { const m = new THREE.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat); m.position.set(x, y, z); m.castShadow = true; if (parent) parent.add(m); return m; };

function skyTex(top, mid, bot) { const c = document.createElement('canvas'); c.width = 2; c.height = 256; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, bot); x.fillStyle = g; x.fillRect(0, 0, 2, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

export function emojiTex(emoji, opts = {}) {
  const s = 256, c = document.createElement('canvas'); c.width = s; c.height = opts.h || s; const x = c.getContext('2d');
  if (opts.bg) { x.fillStyle = opts.bg; roundRect(x, 8, 8, s - 16, c.height - 16, 36); x.fill(); x.lineWidth = 12; x.strokeStyle = opts.border || '#1a2a4f'; x.stroke(); }
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `${opts.size || 140}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`;
  x.fillText(emoji, s / 2, opts.label ? c.height * 0.4 : c.height / 2);
  if (opts.label) { x.fillStyle = '#1a2a4f'; x.font = '800 30px Nunito, sans-serif'; wrapText(x, opts.label, s / 2, c.height * 0.74, s - 40, 34); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function roundRect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function wrapText(x, text, cx, y, maxW, lh) { const words = text.split(' '); let line = '', lines = [];
  for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; } lines.push(line);
  lines.slice(0, 3).forEach((l, i) => x.fillText(l, cx, y + (i - (lines.length - 1) / 2) * lh)); }

// ---------------- Promo (3D mascot) ----------------
export function makePromo(av = {}) {
  const g = new THREE.Group(); const col = av.color || '#ff7a1a';
  const bodyMat = toon(col, { emissive: col, emissiveIntensity: 0.18 });
  const body = M(new THREE.SphereGeometry(1, 32, 24), bodyMat, 0, 1.15, 0, g); body.scale.set(1, 1.05, 0.95);
  const tip = M(new THREE.ConeGeometry(0.72, 1.5, 24), bodyMat, 0.1, 2.35, 0, g); tip.rotation.z = -0.25;
  const tip2 = M(new THREE.ConeGeometry(0.35, 0.8, 16), toon('#ffd23f', { emissive: '#ffb02e', emissiveIntensity: 0.4 }), -0.45, 2.0, 0.1, g); tip2.rotation.z = 0.45;
  const base = M(new THREE.CylinderGeometry(0.95, 1.05, 0.45, 32), '#1a2a4f', 0, 0.22, 0, g);
  const eyeW = toon('#ffffff'), eyeB = toon('#1a2a4f');
  for (const sx of [-0.35, 0.35]) { const e = M(new THREE.SphereGeometry(0.24, 20, 16), eyeW, sx, 1.35, 0.82, g); e.scale.z = 0.6;
    const p = M(new THREE.SphereGeometry(0.14, 16, 12), eyeB, sx, 1.35, 0.95, g); const h = M(new THREE.SphereGeometry(0.05, 8, 8), eyeW, sx + 0.05, 1.41, 1.04, g); }
  const smile = M(new THREE.TorusGeometry(0.22, 0.05, 8, 20, Math.PI), '#7a1f0b', 0, 1.0, 0.9, g); smile.rotation.z = Math.PI;
  for (const sx of [-0.6, 0.6]) { const ch = M(new THREE.SphereGeometry(0.1, 10, 8), toon('#ff4f8b', { transparent: true, opacity: 0.6 }), sx, 1.08, 0.78, g); ch.scale.z = 0.3; }
  // accessories
  const hat = av.hat;
  if (hat === 'hat_cap') { M(new THREE.SphereGeometry(0.62, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#e53935', 0, 1.95, 0, g); const b = M(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 20), '#e53935', 0, 1.97, 0.45, g); b.scale.z = 0.8; }
  if (hat === 'hat_crown') { const r = M(new THREE.CylinderGeometry(0.55, 0.55, 0.35, 20, 1, true), toon('#ffd23f', { side: THREE.DoubleSide, emissive: '#ffb02e', emissiveIntensity: 0.3 }), 0, 2.15, 0, g);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; M(new THREE.ConeGeometry(0.12, 0.3, 8), '#ffd23f', Math.cos(a) * 0.52, 2.45, Math.sin(a) * 0.52, g); } }
  if (hat === 'hat_wizard') { M(new THREE.ConeGeometry(0.6, 1.4, 24), '#5b3cc4', 0, 2.75, 0, g); M(new THREE.CylinderGeometry(0.85, 0.85, 0.08, 24), '#5b3cc4', 0, 2.05, 0, g); M(new THREE.OctahedronGeometry(0.15), '#ffd23f', 0.2, 2.7, 0.45, g); }
  if (hat === 'hat_phones') { const t = M(new THREE.TorusGeometry(0.95, 0.08, 8, 24, Math.PI), '#1a2a4f', 0, 1.4, 0, g); for (const sx of [-0.98, 0.98]) { const p = M(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 16), '#f26b21', sx, 1.35, 0, g); p.rotation.z = Math.PI / 2; } }
  if (av.eyes === 'eye_round') for (const sx of [-0.35, 0.35]) M(new THREE.TorusGeometry(0.27, 0.04, 8, 20), '#1a2a4f', sx, 1.35, 1.02, g);
  if (av.eyes === 'eye_star') for (const sx of [-0.35, 0.35]) { const s = M(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 5), '#ff4f8b', sx, 1.35, 1.0, g); s.rotation.x = Math.PI / 2; }
  if (av.pet) { const pet = new THREE.Group(); pet.name = 'pet'; g.add(pet);
    if (av.pet === 'pet_bird') { M(new THREE.SphereGeometry(0.25, 16, 12), '#4fc3ff', 1.5, 1.9, 0, pet); M(new THREE.ConeGeometry(0.08, 0.2, 8), '#ffb02e', 1.5, 1.9, 0.26, pet).rotation.x = Math.PI / 2; }
    else { M(new THREE.OctahedronGeometry(0.25), toon('#ffd23f', { emissive: '#ffd23f', emissiveIntensity: 0.6 }), 1.5, 1.9, 0, pet); } }
  g.userData.tick = (t) => { g.position.y = Math.sin(t * 2.2) * 0.08; tip.rotation.z = -0.25 + Math.sin(t * 5) * 0.08; tip2.rotation.z = 0.45 + Math.sin(t * 6 + 1) * 0.1;
    const pet = g.getObjectByName('pet'); if (pet) pet.rotation.y = t * 1.2; };
  return g;
}

// ---------------- Stage ----------------
export class Stage {
  constructor() {
    this.ok = true;
    try { this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' }); }
    catch (e) { this.ok = false; return; }
    const r = this.renderer; r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75)); r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.canvas = r.domElement; this.canvas.className = 'stage-canvas';
    this.ray = new THREE.Raycaster(); this.ptr = new THREE.Vector2(); this.clock = new THREE.Clock(); this.cur = null; this.el = null;
    this.ro = new ResizeObserver(() => this.resize());
    this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
    let down = null;
    this.canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; this.cur?.drag?.start(e.clientX); });
    this.canvas.addEventListener('pointermove', e => { if (down) this.cur?.drag?.move(e.clientX); });
    this.canvas.addEventListener('pointerup', e => { if (!down) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); this.cur?.drag?.end(); down = null; if (moved < 12) this.tap(e); });
    this.canvas.addEventListener('pointercancel', () => { down = null; this.cur?.drag?.end(); });
    document.addEventListener('visibilitychange', () => { this.hidden = document.hidden; });
  }
  mount(el, name, opts = {}) {
    if (!this.ok) { el.classList.add('no3d'); return null; }
    this.unmount(); this.el = el; el.prepend(this.canvas); this.ro.observe(el);
    this.cur = BUILDERS[name](opts, this); this.resize(); return this.cur.api || {};
  }
  unmount() { if (this.el) { this.ro.unobserve(this.el); } if (this.cur?.dispose) this.cur.dispose(); if (this.cur?.scene) disposeTree(this.cur.scene); this.cur = null; if (this.canvas.parentNode) this.canvas.remove(); this.el = null; }
  resize() { if (!this.el || !this.cur) return; const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1; this.renderer.setSize(w, h, false); this.canvas.style.width = w + 'px'; this.canvas.style.height = h + 'px';
    this.cur.camera.aspect = w / h; this.cur.fit?.(w / h); this.cur.camera.updateProjectionMatrix(); }
  tap(e) { if (!this.cur?.pickables) return; const rc = this.canvas.getBoundingClientRect();
    this.ptr.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1); this.ray.setFromCamera(this.ptr, this.cur.camera);
    const hits = this.ray.intersectObjects(this.cur.pickables(), true); if (hits.length) { let o = hits[0].object; while (o && !o.userData.pick) o = o.parent; if (o) this.cur.onPick?.(o.userData.pick, o, hits[0].point); } else this.cur.onMiss?.(); }
  project(v) { const c = this.cur.camera, p = v.clone().project(c); return { x: (p.x + 1) / 2 * this.el.clientWidth, y: (1 - p.y) / 2 * this.el.clientHeight, behind: p.z > 1 }; }
  loop() { requestAnimationFrame(this.loop); const dt = Math.min(this.clock.getDelta(), 0.05); if (!this.cur || this.hidden) return; this.t = (this.t || 0) + dt;
    this.cur.update?.(dt, this.t); this.renderer.render(this.cur.scene, this.cur.camera); }
}
function disposeTree(o) { o.traverse(n => { if (!n.geometry?.userData?.shared) n.geometry?.dispose?.(); const m = n.material; if (m) (Array.isArray(m) ? m : [m]).forEach(mm => { if (mm.userData?.shared) return; mm.map?.dispose?.(); mm.dispose?.(); }); }); }
let promoFactory = null; export function setPromoFactory(fn) { promoFactory = fn; }
export function registerBuilder(name, fn) { BUILDERS[name] = fn; }
const promoOf = av => promoFactory ? promoFactory(av) : makePromo(av);
export { disposeTree };

function baseScene(sky = ['#7fd3ff', '#bfe9ff', '#fff3d6']) {
  const scene = new THREE.Scene(); scene.background = skyTex(...sky);
  scene.add(new THREE.HemisphereLight('#ffffff', '#88aacc', 1.4));
  const sun = new THREE.DirectionalLight('#fff4e0', 1.8); sun.position.set(8, 16, 10); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 }); scene.add(sun);
  return scene;
}
function cloud(scene, x, y, z, s = 1) { const g = new THREE.Group(); const m = toon('#ffffff');
  [[0, 0, 0, 1], [0.9, -0.1, 0, 0.75], [-0.9, -0.15, 0, 0.7], [0.3, 0.45, 0, 0.7]].forEach(([a, b, c, r]) => M(new THREE.SphereGeometry(r, 14, 10), m, a, b, c, g));
  g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g); return g; }
function tree(parent, x, z, s = 1) { const g = new THREE.Group(); M(new THREE.CylinderGeometry(0.12, 0.16, 0.7, 8), '#8b5a2b', 0, 0.35, 0, g);
  M(new THREE.SphereGeometry(0.55, 12, 10), ['#2fbf71', '#22a35a', '#5ccf6e'][Math.floor(Math.abs(x * 7 + z * 3)) % 3], 0, 1.0, 0, g); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); return g; }

// ---------------- Builders ----------------
const BUILDERS = {
  island(opts, stage) {
    const scene = baseScene(); const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    const world = new THREE.Group(); scene.add(world);
    // water
    const wg = new THREE.CircleGeometry(40, 64); const water = M(wg, toon('#4fc3ff', { transparent: true, opacity: 0.95 }), 0, -0.6, 0, scene); water.rotation.x = -Math.PI / 2; water.receiveShadow = true;
    const ring = M(new THREE.RingGeometry(9.6, 10.4, 64), toon('#e0f7ff', { transparent: true, opacity: 0.7 }), 0, -0.55, 0, scene); ring.rotation.x = -Math.PI / 2;
    // island body
    const top = M(new THREE.CylinderGeometry(9, 9.2, 0.8, 48), '#7ed957', 0, -0.2, 0, world); top.receiveShadow = true;
    M(new THREE.CylinderGeometry(9.2, 7.5, 1.6, 48), '#e9c48a', 0, -1.3, 0, world);
    M(new THREE.ConeGeometry(7.5, 3, 48), '#c98f65', 0, -3.6, 0, world).rotation.x = Math.PI;
    const plaza = M(new THREE.CylinderGeometry(2.1, 2.1, 0.12, 32), '#fff3d6', 0, 0.26, 0, world); plaza.receiveShadow = true;
    // paths
    const zones = opts.zones || []; const zoneObjs = []; const R = 5.9;
    zones.forEach((z, i) => { const a = i / zones.length * Math.PI * 2 - Math.PI / 2; const x = Math.cos(a) * R, zz = Math.sin(a) * R;
      const path = M(new THREE.BoxGeometry(0.9, 0.06, R - 2.4), '#fff3d6', Math.cos(a) * (R / 2 + 0.6), 0.23, Math.sin(a) * (R / 2 + 0.6), world); path.rotation.y = -a + Math.PI / 2; path.receiveShadow = true;
      const g = new THREE.Group(); g.position.set(x, 0.2, zz); g.userData.pick = z.id; world.add(g); g.lookAt(0, 0.2, 0);
      M(new THREE.CylinderGeometry(1.7, 1.8, 0.2, 32), z.color, 0, 0.1, 0, g).receiveShadow = true;
      BUILD[z.id]?.(g, z.color); zoneObjs.push({ id: z.id, g, anchor: new THREE.Vector3(0, 3.4, 0) }); });
    // trees & clouds
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + 0.2, r = 8 - (i % 3) * 0.3; tree(world, Math.cos(a) * r, Math.sin(a) * r, 0.8 + (i % 3) * 0.15); }
    const clouds = [cloud(scene, -9, 9, -12, 1.4), cloud(scene, 10, 10, -14, 1.2), cloud(scene, 2, 11, -20, 1.8), cloud(scene, -14, 7, 4, 1)];
    const promo = makePromo(opts.avatar || {}); promo.scale.setScalar(0.85); promo.position.y = 0.3; world.add(promo); promo.userData.pick = 'promo';
    let yaw = 0, vel = 0, drag = null; const labelV = new THREE.Vector3();
    const api = {
      setAvatar(av) { world.remove(api.promo); disposeTree(api.promo); api.promo = makePromo(av); api.promo.scale.setScalar(0.85); api.promo.userData.pick = 'promo'; world.add(api.promo); },
      promo, labels() { return zoneObjs.map(o => { labelV.copy(o.anchor); o.g.localToWorld(labelV); return { id: o.id, ...stage.project(labelV) }; }); },
      spin(dir) { vel += dir * 0.06; },
    };
    let dist = 24;
    return { scene, camera, api, fit(a) { const half = Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * a); dist = Math.max(20, 8.6 / Math.tan(half)); dist = Math.min(dist, 60);
        camera.position.set(0, dist * 0.8, dist * 0.6); camera.lookAt(0, -1.2, 0); },
      pickables: () => [world], onPick: (id) => opts.onPick?.(id),
      drag: { start(x) { drag = x; vel = 0; }, move(x) { if (drag == null) return; const d = (x - drag) / 160; yaw += d; vel = d; drag = x; }, end() { drag = null; } },
      update(dt, t) { if (drag == null) { yaw += vel; vel *= 0.92; yaw += dt * 0.04; } world.rotation.y = yaw; api.promo.userData.tick(t); api.promo.rotation.y = -yaw + Math.sin(t * 0.7) * 0.4;
        water.position.y = -0.6 + Math.sin(t) * 0.04; clouds.forEach((c, i) => { c.position.x += dt * 0.3 * (i % 2 ? 1 : 0.6); if (c.position.x > 18) c.position.x = -18; });
        zoneObjs.forEach((o, i) => { const s = o.g.userData.spin; if (s) s.rotation.y = t * (0.8 + i * 0.1); const b = o.g.userData.bob; if (b) b.position.y = b.userData.y0 + Math.sin(t * 2 + i) * 0.15; }); opts.onFrame?.(); } };
  },

  cards(opts) { // Story Spark: three flip cards
    const scene = baseScene(['#ffd9a8', '#ffeacc', '#fff8ec']); const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    const floor = M(new THREE.CylinderGeometry(6, 6, 0.3, 40), '#c0392b', 0, -2.2, 0, scene); floor.receiveShadow = true;
    // curtains
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) M(new THREE.CylinderGeometry(0.35, 0.4, 7, 12), '#b91c1c', sx * (4.2 + i * 0.45), 1.2, -1.5 - i * 0.2, scene);
    const cards = []; const back = emojiTex('✨', { bg: '#1a2a4f', border: '#ffd23f', h: 340, size: 120 });
    const labels = ['WHO', 'WHERE', 'UH-OH'];
    [-2.3, 0, 2.3].forEach((x, i) => { const g = new THREE.Group(); g.position.set(x, 0, 0); g.userData.pick = i; scene.add(g);
      const geo = new THREE.BoxGeometry(1.9, 2.5, 0.08);
      const front = new THREE.MeshBasicMaterial({ map: emojiTex('❔', { bg: '#fff8ec', h: 340, label: labels[i] }) });
      const backM = new THREE.MeshBasicMaterial({ map: back }); const edge = toon('#ffd23f');
      const card = new THREE.Mesh(geo, [edge, edge, edge, edge, backM, front]); card.rotation.y = 0; card.castShadow = true; g.add(card);
      cards.push({ g, card, front, flipped: false, target: 0 }); });
    const sparks = [];
    const api = { flip(i, emoji, label, color) { const c = cards[i]; c.front.map?.dispose(); c.front.map = emojiTex(emoji, { bg: '#fff8ec', border: color || '#f26b21', h: 340, label }); c.front.needsUpdate = true; c.target = Math.PI; c.flipped = true; burst(c.g.position); },
      reset() { cards.forEach(c => { c.target = 0; c.flipped = false; }); } };
    function burst(p) { for (let k = 0; k < 14; k++) { const s = M(new THREE.OctahedronGeometry(0.08), toon(['#ffd23f', '#f26b21', '#ff4f8b', '#4fc3ff'][k % 4]), p.x, p.y, 0.4, scene); s.userData.v = new THREE.Vector3((Math.random() - 0.5) * 4, Math.random() * 4 + 1, Math.random() * 2); s.userData.life = 1; sparks.push(s); } }
    return { scene, camera, api, fit(a) { const d = a < 0.9 ? 7 / a : 8; camera.position.set(0, 0.6, d); camera.lookAt(0, 0, 0); },
      pickables: () => cards.map(c => c.g), onPick: (i) => opts.onPick?.(i),
      update(dt, t) { cards.forEach((c, i) => { c.card.rotation.y += (c.target - c.card.rotation.y) * Math.min(1, dt * 8); c.g.position.y = Math.sin(t * 1.8 + i) * 0.12; c.g.rotation.z = Math.sin(t + i) * 0.03; });
        for (let k = sparks.length - 1; k >= 0; k--) { const s = sparks[k]; s.userData.v.y -= dt * 6; s.position.addScaledVector(s.userData.v, dt); s.userData.life -= dt; s.rotation.x += dt * 6; if (s.userData.life <= 0) { scene.remove(s); s.geometry.dispose(); sparks.splice(k, 1); } } } };
  },

  balloon(opts) { // Voice Gym
    const scene = baseScene(['#a78bfa', '#d8ccff', '#fff3d6']); const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    const ground = M(new THREE.CylinderGeometry(5, 5, 0.4, 32), '#7ed957', 0, -3.2, 0, scene); ground.receiveShadow = true;
    const goal = cloud(scene, 0, 3.6, -1, 0.9); const flag = M(new THREE.OctahedronGeometry(0.35), toon('#ffd23f', { emissive: '#ffd23f', emissiveIntensity: 0.5 }), 0, 4.4, -0.6, scene);
    const bal = new THREE.Group(); scene.add(bal);
    const skin = toon('#ff4f8b', { emissive: '#ff4f8b', emissiveIntensity: 0.15 }); const sphere = M(new THREE.SphereGeometry(1, 28, 20), skin, 0, 0.6, 0, bal); sphere.scale.set(0.9, 1.05, 0.9);
    M(new THREE.ConeGeometry(0.18, 0.25, 12), skin, 0, -0.5, 0, bal).rotation.x = Math.PI;
    const basket = M(new THREE.CylinderGeometry(0.35, 0.28, 0.4, 12), '#a0652e', 0, -1.4, 0, bal);
    for (const sx of [-0.25, 0.25]) M(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 4), '#5b3a1a', sx, -0.95, 0, bal);
    const mini = promoOf(opts.avatar || {}); mini.scale.setScalar(0.3); mini.position.set(0, -1.35, 0); bal.add(mini);
    // zone band
    const band = M(new THREE.PlaneGeometry(0.25, 1), new THREE.MeshBasicMaterial({ color: '#18a34a', transparent: true, opacity: 0.35 }), 2.3, 0, 0, scene);
    const meterBg = M(new THREE.PlaneGeometry(0.25, 6), new THREE.MeshBasicMaterial({ color: '#1a2a4f', transparent: true, opacity: 0.25 }), 2.3, 0.3, -0.01, scene);
    const needle = M(new THREE.BoxGeometry(0.5, 0.08, 0.05), '#f26b21', 2.3, -2.7, 0.02, scene);
    let level = 0, height = 0, target = 0, popped = 0, scale = 1;
    const api = { setLevel(v) { level = v; }, setHeight(p) { target = p; }, setBand(lo, hi) { band.visible = hi > lo; band.scale.y = (hi - lo) * 6; band.position.y = -2.7 + (lo + hi) / 2 * 6; },
      pop() { popped = 1; }, reset() { popped = 0; target = 0; height = 0; sphere.visible = true; } };
    api.setBand(0, 0);
    return { scene, camera, api, fit(a) { const d = a < 0.9 ? 8 / a : 9; camera.position.set(0, 0.5, d); camera.lookAt(0, 0.4, 0); },
      update(dt, t) { height += (target - height) * Math.min(1, dt * 3); bal.position.y = -1.5 + height * 4.6 + Math.sin(t * 2) * 0.06; bal.rotation.z = Math.sin(t * 1.3) * 0.05;
        scale += ((1 + level * 0.35) - scale) * Math.min(1, dt * 10); sphere.scale.set(0.9 * scale, 1.05 * scale, 0.9 * scale);
        needle.position.y = -2.7 + Math.min(1, level) * 6; flag.rotation.y = t * 2; mini.userData.tick(t);
        if (popped) { popped += dt; sphere.visible = Math.floor(popped * 10) % 2 === 0; if (popped > 0.8) { popped = 0; sphere.visible = true; } } } };
  },

  gems(opts) { // Word Quest
    const scene = baseScene(['#5eead4', '#c7fff4', '#fff8ec']); const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    const ped = M(new THREE.CylinderGeometry(1.4, 1.7, 0.8, 8), '#1a2a4f', 0, -2, 0, scene);
    for (let i = 0; i < 6; i++) tree(scene, Math.cos(i) * 5, -3 - Math.sin(i) * 1.5, 1.4);
    const big = M(new THREE.OctahedronGeometry(1.1, 0), toon('#14b8a6', { emissive: '#14b8a6', emissiveIntensity: 0.3 }), 0, 0, 0, scene); big.scale.y = 1.4;
    const ring = new THREE.Group(); scene.add(ring); const colors = ['#f26b21', '#ffd23f', '#ff4f8b', '#8a5cf6', '#4fc3ff', '#18a34a'];
    let pulse = 0, shake = 0;
    const api = { add(i) { const a = ring.children.length / 8 * Math.PI * 2; const g = M(new THREE.OctahedronGeometry(0.32), toon(colors[ring.children.length % 6], { emissive: colors[ring.children.length % 6], emissiveIntensity: 0.35 }), Math.cos(a) * 2.2, 0.2, Math.sin(a) * 2.2, ring); g.scale.y = 1.3; pulse = 1; },
      shake() { shake = 0.5; }, reset() { while (ring.children.length) ring.remove(ring.children[0]); } };
    return { scene, camera, api, fit(a) { const d = a < 0.9 ? 6.5 / a : 8; camera.position.set(0, 1.2, d); camera.lookAt(0, -0.2, 0); },
      update(dt, t) { big.rotation.y = t * 0.8; pulse = Math.max(0, pulse - dt * 2); big.scale.setScalar(1 + pulse * 0.25); big.scale.y *= 1.4; big.position.y = Math.sin(t * 2) * 0.15; ring.rotation.y = -t * 0.6;
        ring.children.forEach((c, i) => { c.rotation.y = t * 2 + i; c.position.y = 0.2 + Math.sin(t * 3 + i) * 0.15; });
        if (shake > 0) { shake -= dt; big.position.x = Math.sin(t * 60) * 0.12 * shake * 2; } else big.position.x = 0; } };
  },

  face(opts) { // Feelings Detective: buddy with expressions
    const scene = baseScene(['#f9a8d4', '#ffe0f0', '#fff8ec']); const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const f = new THREE.Group(); f.position.set(Math.cos(a) * 3.6, -2, Math.sin(a) * 1.5 - 2); scene.add(f);
      M(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 6), '#22a35a', 0, 0.6, 0, f); for (let k = 0; k < 5; k++) { const b = k / 5 * Math.PI * 2; M(new THREE.SphereGeometry(0.22, 10, 8), ['#ff4f8b', '#ffd23f', '#a78bfa'][i % 3], Math.cos(b) * 0.25, 1.3 + Math.sin(b) * 0.25, 0, f); } M(new THREE.SphereGeometry(0.16, 10, 8), '#ffd23f', 0, 1.3, 0.1, f); }
    const head = new THREE.Group(); scene.add(head);
    const skin = toon('#f2b48a'); M(new THREE.SphereGeometry(1.5, 32, 24), skin, 0, 0, 0, head);
    const hair = M(new THREE.SphereGeometry(1.55, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.4), '#2a1a0e', 0, 0.08, -0.05, head);
    const eyes = [], brows = [], pupils = [];
    for (const sx of [-0.5, 0.5]) { const e = M(new THREE.SphereGeometry(0.28, 20, 16), '#ffffff', sx, 0.2, 1.3, head); e.scale.z = 0.5; eyes.push(e);
      const p = M(new THREE.SphereGeometry(0.15, 16, 12), '#1a2a4f', sx, 0.2, 1.42, head); pupils.push(p);
      const b = M(new THREE.BoxGeometry(0.45, 0.08, 0.08), '#2a1a0e', sx, 0.62, 1.35, head); brows.push(b); }
    const mouthHappy = M(new THREE.TorusGeometry(0.4, 0.07, 8, 24, Math.PI), '#7a1f0b', 0, -0.45, 1.33, head); mouthHappy.rotation.z = Math.PI;
    const mouthSad = M(new THREE.TorusGeometry(0.35, 0.07, 8, 24, Math.PI), '#7a1f0b', 0, -0.75, 1.3, head);
    const mouthO = M(new THREE.TorusGeometry(0.17, 0.07, 8, 20), '#7a1f0b', 0, -0.55, 1.36, head);
    const mouthFlat = M(new THREE.BoxGeometry(0.6, 0.08, 0.08), '#7a1f0b', 0, -0.55, 1.36, head);
    const tear = M(new THREE.SphereGeometry(0.09, 10, 8), toon('#4fc3ff', { transparent: true, opacity: 0.9 }), 0.55, -0.05, 1.35, head);
    const sweat = M(new THREE.SphereGeometry(0.1, 10, 8), toon('#bfe9ff'), 1.1, 0.7, 0.9, head);
    const blush = [-0.85, 0.85].map(sx => { const b = M(new THREE.SphereGeometry(0.18, 10, 8), toon('#ff4f8b', { transparent: true, opacity: 0.5 }), sx, -0.25, 1.15, head); b.scale.z = 0.3; return b; });
    for (const sx of [-1.5, 1.5]) M(new THREE.SphereGeometry(0.25, 12, 10), skin, sx, 0, 0, head);
    let expr = 'happy', tt = 0;
    function apply() { [mouthHappy, mouthSad, mouthO, mouthFlat, tear, sweat].forEach(m => m.visible = false); blush.forEach(b => b.visible = false);
      brows.forEach((b, i) => { b.rotation.z = 0; b.position.y = 0.62; }); eyes.forEach(e => e.scale.set(1, 1, 0.5));
      const s = i => i === 0 ? 1 : -1;
      if (expr === 'happy' || expr === 'proud') { mouthHappy.visible = true; blush.forEach(b => b.visible = true); if (expr === 'proud') brows.forEach(b => b.position.y = 0.7); }
      if (expr === 'sad') { mouthSad.visible = true; tear.visible = true; brows.forEach((b, i) => b.rotation.z = s(i) * -0.35); }
      if (expr === 'angry') { mouthFlat.visible = true; brows.forEach((b, i) => { b.rotation.z = s(i) * 0.45; b.position.y = 0.52; }); }
      if (expr === 'scared' || expr === 'worried') { mouthO.visible = expr === 'scared'; mouthFlat.visible = expr === 'worried'; sweat.visible = true; brows.forEach((b, i) => { b.rotation.z = s(i) * -0.3; b.position.y = 0.72; }); }
      if (expr === 'surprised') { mouthO.visible = true; brows.forEach(b => b.position.y = 0.8); eyes.forEach(e => e.scale.set(1.2, 1.2, 0.5)); } }
    apply();
    return { scene, camera, api: { setFace(e) { expr = e; tt = 0; apply(); } }, fit(a) { const d = a < 0.9 ? 6 / a : 7; camera.position.set(0, 0.3, d); camera.lookAt(0, -0.2, 0); },
      update(dt, t) { tt += dt; head.rotation.y = Math.sin(t * 0.8) * 0.25; head.rotation.z = Math.sin(t * 0.6) * 0.05; head.position.y = Math.sin(t * 1.5) * 0.08 + (expr === 'proud' ? Math.abs(Math.sin(t * 4)) * 0.2 : 0);
        if (expr === 'scared' || expr === 'worried') head.position.x = Math.sin(t * 30) * 0.02; else head.position.x = 0;
        tear.position.y = -0.05 - (tt % 1.5) * 0.5; pupils.forEach(p => p.position.y = 0.2 + (expr === 'sad' ? -0.06 : 0));
        const blink = (t % 3.2) < 0.12; eyes.forEach(e => e.scale.y = blink ? 0.1 : (expr === 'surprised' ? 1.2 : 1)); } };
  },

  stall(opts) { // Market Day
    const scene = baseScene(['#86efac', '#dcfce7', '#fff8ec']); const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    const ground = M(new THREE.CylinderGeometry(6, 6, 0.3, 32), '#e9c48a', 0, -2.2, 0, scene); ground.receiveShadow = true;
    const st = new THREE.Group(); st.position.set(0, -2, -1.2); scene.add(st); buildStall(st, 1.4);
    const basket = new THREE.Group(); basket.position.set(0, -1.6, 1.2); scene.add(basket);
    M(new THREE.CylinderGeometry(1.2, 0.9, 0.8, 16, 1, true), toon('#a0652e', { side: THREE.DoubleSide }), 0, 0, 0, basket); M(new THREE.TorusGeometry(1.2, 0.08, 8, 24), '#7a4a1e', 0, 0.4, 0, basket).rotation.x = Math.PI / 2;
    const items = new THREE.Group(); basket.add(items); const coins = new THREE.Group(); scene.add(coins);
    const api = { setItems(list) { while (items.children.length) { const c = items.children[0]; items.remove(c); c.material.map?.dispose(); c.material.dispose(); }
        list.forEach((e, i) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTex(e) })); const a = i * 2.1; sp.position.set(Math.cos(a) * 0.5 * (i ? 1 : 0), 0.55 + i * 0.12, Math.sin(a) * 0.4 * (i ? 1 : 0)); sp.scale.setScalar(0.9); sp.userData.drop = 1; items.add(sp); }); },
      coinRain(n = 8) { for (let i = 0; i < n; i++) { const c = M(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 16), toon('#ffd23f', { emissive: '#ffb02e', emissiveIntensity: 0.4 }), (Math.random() - 0.5) * 4, 4 + Math.random() * 2, (Math.random() - 0.5) * 2, coins); c.rotation.x = Math.PI / 2; c.userData.v = 0; } } };
    return { scene, camera, api, fit(a) { const d = a < 0.9 ? 7 / a : 8; camera.position.set(0, 1.5, d); camera.lookAt(0, -0.8, 0); },
      update(dt, t) { items.children.forEach((s, i) => { if (s.userData.drop > 0) { s.userData.drop -= dt * 3; s.position.y = 0.55 + i * 0.12 + Math.max(0, s.userData.drop) * 2; } });
        for (let i = coins.children.length - 1; i >= 0; i--) { const c = coins.children[i]; c.userData.v -= dt * 9; c.position.y += c.userData.v * dt; c.rotation.z += dt * 8; if (c.position.y < -2) { coins.remove(c); c.geometry.dispose(); } } } };
  },

  lake(opts) { // Focus Lanterns
    const scene = baseScene(['#1e3a8a', '#3b82f6', '#fcd9a8']); const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    const water = M(new THREE.PlaneGeometry(60, 60), toon('#1d4ed8', { transparent: true, opacity: 0.9 }), 0, -4, 0, scene); water.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 40; i++) { const s = M(new THREE.SphereGeometry(0.04, 6, 6), new THREE.MeshBasicMaterial({ color: '#fff7cc' }), (Math.random() - 0.5) * 30, 4 + Math.random() * 8, -12 - Math.random() * 6, scene); }
    const moon = M(new THREE.SphereGeometry(1.2, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff3d6' }), 5, 7, -14, scene);
    const lanterns = new THREE.Group(); scene.add(lanterns); const pops = [];
    let W = 3;
    function make(kind) { const g = new THREE.Group(); const col = kind === 'orange' ? '#ff8a1f' : '#3b82f6';
      const body = M(new THREE.CylinderGeometry(0.5, 0.42, 0.9, 12), toon(col, { emissive: col, emissiveIntensity: kind === 'orange' ? 0.7 : 0.35 }), 0, 0, 0, g);
      M(new THREE.CylinderGeometry(0.3, 0.5, 0.15, 12), '#7a1f0b', 0, 0.52, 0, g); M(new THREE.CylinderGeometry(0.42, 0.3, 0.1, 12), '#7a1f0b', 0, -0.5, 0, g);
      for (const sx of [-0.17, 0.17]) { if (kind === 'orange') { M(new THREE.SphereGeometry(0.08, 8, 6), '#1a2a4f', sx, 0.08, 0.46, g); } else { M(new THREE.BoxGeometry(0.16, 0.04, 0.04), '#0f1a33', sx, 0.08, 0.46, g); } }
      const m = M(new THREE.TorusGeometry(0.1, 0.03, 6, 12, Math.PI), '#1a2a4f', 0, -0.1, 0.46, g); m.rotation.z = kind === 'orange' ? Math.PI : 0;
      g.userData.pick = kind; return g; }
    const api = { spawn(kind, speed = 1.6) { const g = make(kind); g.position.set((Math.random() * 2 - 1) * W, -4.5, (Math.random() - 0.5) * 1.5); g.userData.sp = speed * (0.8 + Math.random() * 0.4); g.userData.ph = Math.random() * 6; lanterns.add(g); return g; },
      clear() { while (lanterns.children.length) { const l = lanterns.children[0]; lanterns.remove(l); disposeTree(l); } }, count: () => lanterns.children.length,
      tapFirst(kind) { const l = lanterns.children.find(c => c.userData.pick === kind && c.position.y > -3.5); if (l) hit(l); return !!l; } };
    function hit(o) { opts.onHit?.(o.userData.pick); const p = o.position.clone(); lanterns.remove(o); disposeTree(o);
      for (let k = 0; k < 12; k++) { const s = M(new THREE.SphereGeometry(0.08, 6, 6), new THREE.MeshBasicMaterial({ color: o.userData.pick === 'orange' ? '#ffd23f' : '#93c5fd' }), p.x, p.y, p.z, scene); s.userData.v = new THREE.Vector3((Math.random() - 0.5) * 5, (Math.random() - 0.3) * 5, (Math.random() - 0.5) * 2); s.userData.life = 0.7; pops.push(s); } }
    return { scene, camera, api, fit(a) { W = Math.max(1.6, Math.min(4, a * 4.2)); camera.position.set(0, 0.5, 10); camera.lookAt(0, 0.5, 0); },
      pickables: () => [lanterns], onPick: (kind, obj) => { while (obj.parent !== lanterns) obj = obj.parent; hit(obj); },
      update(dt, t) { for (let i = lanterns.children.length - 1; i >= 0; i--) { const l = lanterns.children[i]; l.position.y += l.userData.sp * dt; l.position.x += Math.sin(t * 1.5 + l.userData.ph) * dt * 0.4; l.rotation.z = Math.sin(t * 2 + l.userData.ph) * 0.1;
          if (l.position.y > 6.5) { opts.onEscape?.(l.userData.pick); lanterns.remove(l); disposeTree(l); } }
        for (let k = pops.length - 1; k >= 0; k--) { const s = pops[k]; s.position.addScaledVector(s.userData.v, dt); s.userData.life -= dt; s.scale.setScalar(Math.max(0.01, s.userData.life * 1.5)); if (s.userData.life <= 0) { scene.remove(s); s.geometry.dispose(); pops.splice(k, 1); } } } };
  },

  promo(opts) { // small celebration / lock scene
    const scene = baseScene(opts.night ? ['#1e1b4b', '#4338ca', '#f9a8d4'] : ['#ffd23f', '#ffe9a8', '#fff8ec']); const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    const p = makePromo(opts.avatar || {}); scene.add(p); const ped = M(new THREE.CylinderGeometry(1.5, 1.6, 0.4, 32), '#1a2a4f', 0, -0.2, 0, scene);
    if (opts.night) { const moon = M(new THREE.SphereGeometry(0.6, 20, 16), new THREE.MeshBasicMaterial({ color: '#fff3d6' }), 2.2, 3.4, -2, scene); for (let i = 0; i < 30; i++) M(new THREE.SphereGeometry(0.03, 6, 6), new THREE.MeshBasicMaterial({ color: '#fff' }), (Math.random() - 0.5) * 10, Math.random() * 5 + 1, -4, scene); }
    return { scene, camera, api: {}, fit(a) { const d = a < 0.9 ? 6 / a : 7; camera.position.set(0, 1.6, d); camera.lookAt(0, 1.2, 0); },
      update(dt, t) { p.userData.tick(t); p.rotation.y = Math.sin(t * 0.8) * 0.5; } };
  },
};

// ---------- island buildings ----------
function buildStall(g, s = 1) { const posts = [[-1, -0.6], [1, -0.6], [-1, 0.6], [1, 0.6]];
  const grp = new THREE.Group(); grp.scale.setScalar(s); g.add(grp);
  M(new THREE.BoxGeometry(2.2, 0.8, 1.2), '#c98f65', 0, 0.5, 0, grp);
  posts.forEach(([x, z]) => M(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 6), '#8b5a2b', x, 1.2, z, grp));
  for (let i = 0; i < 6; i++) { const b = M(new THREE.BoxGeometry(0.38, 0.1, 1.5), i % 2 ? '#ffffff' : '#18a34a', -0.95 + i * 0.38, 2.15, 0, grp); b.rotation.x = 0.2; }
  ['#ffd23f', '#ff4f8b', '#f26b21'].forEach((c, i) => M(new THREE.SphereGeometry(0.18, 10, 8), c, -0.6 + i * 0.6, 1.05, 0.25, grp)); }
const BUILD = {
  story(g, c) { M(new THREE.BoxGeometry(2.2, 0.5, 1.6), '#8b5a2b', 0, 0.45, 0, g); M(new THREE.BoxGeometry(2.4, 2, 0.15), '#1a2a4f', 0, 1.6, -0.75, g);
    for (const sx of [-1, 1]) M(new THREE.CylinderGeometry(0.22, 0.3, 2.1, 10), '#c62828', sx * 0.95, 1.55, -0.55, g);
    const roof = M(new THREE.ConeGeometry(1.7, 0.9, 4), c, 0, 3.05, -0.5, g); roof.rotation.y = Math.PI / 4;
    const book = new THREE.Group(); book.position.set(0, 1.5, 0.2); g.add(book); g.userData.bob = book; book.userData.y0 = 1.5;
    const l = M(new THREE.BoxGeometry(0.55, 0.7, 0.06), '#fff3d6', -0.28, 0, 0, book); l.rotation.y = 0.3; const r = M(new THREE.BoxGeometry(0.55, 0.7, 0.06), '#fff3d6', 0.28, 0, 0, book); r.rotation.y = -0.3; },
  voice(g, c) { M(new THREE.CylinderGeometry(0.75, 0.95, 2.2, 16), c, 0, 1.2, 0, g); M(new THREE.CylinderGeometry(1.0, 1.0, 0.2, 16), '#1a2a4f', 0, 2.35, 0, g);
    const mic = new THREE.Group(); mic.position.set(0, 2.5, 0); g.add(mic); g.userData.spin = mic;
    M(new THREE.CylinderGeometry(0.12, 0.16, 0.9, 10), '#1a2a4f', 0, 0.45, 0, mic); M(new THREE.SphereGeometry(0.42, 16, 12), toon('#d1d5db', {}), 0, 1.1, 0, mic);
    for (let i = 0; i < 3; i++) { const w = M(new THREE.TorusGeometry(0.7 + i * 0.25, 0.04, 6, 24, Math.PI / 2), '#ffd23f', 0, 1.1, 0, mic); w.rotation.z = -Math.PI / 4; } },
  words(g, c) { const books = ['#f26b21', '#14b8a6', '#8a5cf6', '#ffd23f']; books.forEach((b, i) => { const bk = M(new THREE.BoxGeometry(1.6 - i * 0.2, 0.35, 1.1 - i * 0.1), b, 0, 0.4 + i * 0.36, 0, g); bk.rotation.y = i * 0.25; });
    const gem = M(new THREE.OctahedronGeometry(0.55), toon(c, { emissive: c, emissiveIntensity: 0.4 }), 0, 2.6, 0, g); gem.scale.y = 1.4; g.userData.spin = gem; g.userData.bob = gem; gem.userData.y0 = 2.6;
    tree(g, 1.2, -0.6, 0.8); tree(g, -1.2, -0.5, 0.9); },
  feelings(g, c) { const shape = new THREE.Shape(); shape.moveTo(0, -0.5); shape.bezierCurveTo(-1.2, 0.3, -0.6, 1.1, 0, 0.55); shape.bezierCurveTo(0.6, 1.1, 1.2, 0.3, 0, -0.5);
    const heart = M(new THREE.ExtrudeGeometry(shape, { depth: 0.35, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3 }), toon(c, { emissive: c, emissiveIntensity: 0.25 }), 0, 2.4, 0, g); heart.geometry.center(); g.userData.spin = heart; g.userData.bob = heart; heart.userData.y0 = 2.4;
    M(new THREE.CylinderGeometry(0.08, 0.1, 1.8, 8), '#22a35a', 0, 1.1, 0, g);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const f = M(new THREE.SphereGeometry(0.25, 10, 8), ['#ffd23f', '#ff4f8b', '#a78bfa'][i % 3], Math.cos(a) * 1.1, 0.4, Math.sin(a) * 1.1, g); } },
  market(g, c) { buildStall(g, 0.85); const coin = M(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 20), toon('#ffd23f', { emissive: '#ffb02e', emissiveIntensity: 0.4 }), 0, 2.9, 0, g); coin.rotation.x = Math.PI / 2; g.userData.spin = coin; g.userData.bob = coin; coin.userData.y0 = 2.9; },
  focus(g, c) { const pond = M(new THREE.CylinderGeometry(1.3, 1.3, 0.12, 24), toon('#38bdf8', { emissive: '#0ea5e9', emissiveIntensity: 0.2 }), 0, 0.3, 0, g);
    M(new THREE.CylinderGeometry(0.08, 0.1, 2.4, 8), '#1a2a4f', 1.1, 1.3, -0.6, g); M(new THREE.BoxGeometry(0.9, 0.08, 0.08), '#1a2a4f', 0.7, 2.45, -0.6, g);
    const lan = M(new THREE.CylinderGeometry(0.3, 0.25, 0.5, 12), toon('#ff8a1f', { emissive: '#ff8a1f', emissiveIntensity: 0.7 }), 0.3, 2.1, -0.6, g);
    const fl = new THREE.Group(); g.add(fl); g.userData.bob = fl; fl.userData.y0 = 0.5;
    [[-0.5, 0.2], [0.4, 0.4], [0, -0.5]].forEach(([x, z], i) => M(new THREE.CylinderGeometry(0.18, 0.15, 0.3, 10), toon(i === 1 ? '#3b82f6' : '#ff8a1f', { emissive: i === 1 ? '#3b82f6' : '#ff8a1f', emissiveIntensity: 0.6 }), x, 0, z, fl)); },
};
export { THREE };
