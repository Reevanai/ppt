import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import { SLIDES, SECTIONS, EXTRA, QUIZ } from './slides.js';
import { mountBot, mountAvatar } from './bot.jsx';
import { makeMats, buildProp } from './props.js';
import { buildOffice } from './office.js';
const botEl = document.getElementById('bot');
const botInner = document.getElementById('botInner');
const bubble = document.getElementById('bubble');
const bot = botEl ? mountBot(botInner) : () => {};
if (botEl) botEl.style.transform = 'translate(1146px, 576px)';
const whoAv = document.getElementById('whoAv'); if (whoAv) mountAvatar(whoAv);
botEl?.addEventListener('click', (e) => e.stopPropagation());
let botTimer = null;

const NOTES = window.__NOTES__ || [];
{
  const REACT0 = { 0: 'hi!', 1: '?', 9: '!', 10: '!', 16: 'wow', 26: '!', 27: '!', 28: '✓', 29: 'yay!' };
  const PROPS0 = ['chair','keyboard','plant','molecule','droplet','plant','droplet','bin','chair','cone','glasses','mouse','dumbbell','clock','mouse','chair','eye','glasses','dumbbell','mug','laptop','plant','keyboard','chair','lamp','headphones','plug','cone','keyboard','mug'];
  SLIDES.forEach((s, i) => { s.note = NOTES[i] || ''; s.react = REACT0[i]; s.celebrate = i === 16 || i === 29; s.propName = PROPS0[i]; });
  const ins = [[12, EXTRA.demo]];
  ins.forEach(([at, sl]) => { if (sl) SLIDES.splice(at, 0, sl); });
}
const W = 1280, H = 720;
const stage = document.getElementById('stage');
const deckEl = document.getElementById('slides');
const total = SLIDES.length;

// ---------- build slide DOM ----------
SLIDES.forEach((s, i) => {
  const el = document.createElement('section');
  el.className = 'slide ' + (s.cls || '');
  el.innerHTML = s.html;
  el.querySelectorAll('h1,h2').forEach((h) => {
    h.innerHTML = h.innerHTML.split(/<br\s*\/?>/).map((l) => `<span class="ml"><span>${l}</span></span>`).join('');
  });
  deckEl.appendChild(el);
});
const slideEls = [...deckEl.children];

// ---------- stage scaling ----------
let scale = 1;
function fit() {
  scale = Math.min(innerWidth / W, innerHeight / H);
  stage.style.transform = `translate(-50%,-50%) scale(${scale})`;
  if (renderer) { renderer.setPixelRatio(Math.min(2.5, devicePixelRatio * scale)); renderer.setSize(W, H, false); }
  if (typeof fitFlow === 'function' && fctx) fitFlow();
  if (oRenderer) { oRenderer.setPixelRatio(Math.min(lowPower ? 0.8 : 1.6, devicePixelRatio * scale)); oRenderer.setSize(W, H, false); }
}

// ---------- 3D monitor ----------
let parts = {}, renderer, scene, camera, mon, screenTex, screenCanvas, halo, shadow, rim, bezelMat;
const PX = H / (2 * 10 * Math.tan(THREE.MathUtils.degToRad(17.5)));
const state = { x: 0, y: 0, s: 1, rx: 0, ry: 0, rz: 0, spin: 0, hop: 0 };
const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
const SW = 3.2, SH = 2.0;
const xp = { k: 0 };
const PROPS = ['chair','keyboard','plant','molecule','droplet','plant','droplet','bin','chair','cone','glasses','mouse','dumbbell','clock','mouse','chair','eye','glasses','dumbbell','mug','laptop','plant','keyboard','chair','lamp','headphones','plug','cone','keyboard','mug'];
const TPL = [
  { a: { x: 70, y: 445, s: 1.0 }, b: { x: 105, y: 650, s: 1.15 } },
  { a: { x: 95, y: 645, s: 1.1 }, b: { x: 610, y: 705, s: 0.95 } },
  { a: { x: 560, y: 708, s: 0.95 }, b: { x: 30, y: 470, s: 1.05 } },
  { a: { x: 25, y: 520, s: 1.0 }, b: { x: 985, y: 712, s: 0.9 } },
  { a: { x: 960, y: 712, s: 0.9 }, b: { x: 115, y: 655, s: 1.1 } },
  { a: { x: 110, y: 650, s: 1.1 }, b: { x: 520, y: 712, s: 0.95 } },
];
let propMats = null; const propInst = {}; const shown = new Set();
function propAt(i) { if (!propInst[i]) propInst[i] = buildProp(SLIDES[i].propName || 'plant', propMats); return propInst[i]; }
const toW = (sp) => ({ x: (sp.x - W / 2) / PX, y: (H / 2 - sp.y) / PX, s: sp.s });
function swapProp(n, instant) {
  if (office) return;
  if (!scene || !propMats) return;
  const tpl = SLIDES[n].tpl || TPL[n % TPL.length];
  const want = []; if (n > 0) want.push([n - 1, tpl.a]); want.push([n, tpl.b]);
  const ids = new Set(want.map((w) => w[0]));
  for (const i of [...shown]) if (!ids.has(i)) {
    const o = propInst[i]; shown.delete(i);
    gsap.killTweensOf(o.position); gsap.killTweensOf(o.scale);
    gsap.to(o.scale, { x: 0.001, y: 0.001, z: 0.001, duration: instant ? 0 : 0.5, ease: 'back.in(2)', onComplete: () => !shown.has(i) && scene.remove(o) });
    gsap.to(o.position, { y: o.position.y - 1.5, duration: 0.5, ease: 'power2.in' });
  }
  for (const [i, sp] of want) {
    const o = propAt(i), t = toW(sp); o.userData.base = { x: t.x, y: t.y };
    gsap.killTweensOf(o.position); gsap.killTweensOf(o.scale);
    if (shown.has(i)) {       // relay: carried over from the previous slide
      gsap.to(o.position, { x: t.x, y: t.y, z: 0, duration: instant ? 0 : 1.4, ease: 'power3.inOut' });
      gsap.to(o.scale, { x: t.s, y: t.s, z: t.s, duration: instant ? 0 : 1.4, ease: 'power3.inOut' });
      gsap.to(o.rotation, { y: o.rotation.y + Math.PI, duration: instant ? 0 : 1.4, ease: 'power3.inOut' });
    } else {                  // new arrival
      shown.add(i); scene.add(o);
      o.position.set(t.x + 1.5, t.y - 2.5, -1.5); o.scale.setScalar(0.001); o.rotation.set(0.2, -2, 0);
      gsap.to(o.position, { x: t.x, y: t.y, z: 0, duration: instant ? 0 : 1.2, delay: instant ? 0 : 0.45, ease: 'back.out(1.4)' });
      gsap.to(o.scale, { x: t.s, y: t.s, z: t.s, duration: instant ? 0 : 1.2, delay: instant ? 0 : 0.45, ease: 'elastic.out(1,0.55)' });
    }
  }
}

const xlab = document.getElementById('xlab');

function radial(stops) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  stops.forEach(([o, a]) => g.addColorStop(o, `rgba(255,255,255,${a})`));
  x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
}
function rr(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
function slab(w, h, r, d) {
  const g = new THREE.ExtrudeGeometry(rr(w, h, r), { depth: d, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 4, curveSegments: 12 });
  g.translate(0, 0, -d / 2); return g;
}

function drawScreen(acc, n, sec) {
  const c = screenCanvas, x = c.getContext('2d'), w = c.width, h = c.height;
  const base = new THREE.Color(acc), light = base.clone().lerp(new THREE.Color('#ffffff'), 0.55), dark = base.clone().lerp(new THREE.Color('#000000'), 0.25);
  const g = x.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#' + light.getHexString()); g.addColorStop(1, '#' + dark.getHexString());
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  // soft orbs
  const o = x.createRadialGradient(w * 0.78, h * 0.25, 0, w * 0.78, h * 0.25, h * 0.7);
  o.addColorStop(0, 'rgba(255,255,255,.45)'); o.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = o; x.fillRect(0, 0, w, h);
  // window chrome
  x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(0, 0, w, 54);
  ['#ff6159', '#ffbd2e', '#28c941'].forEach((col, i) => { x.fillStyle = col; x.beginPath(); x.arc(40 + i * 34, 27, 10, 0, 7); x.fill(); });
  x.fillStyle = 'rgba(255,255,255,.85)'; x.font = '500 20px "Overpass Mono", monospace'; x.letterSpacing = '4px';
  x.fillText(`SLIDE ${String(n + 1).padStart(2, '0')} / ${total}`, w - 260, 34);
  // content
  const el0 = slideEls[n], num = (el0?.querySelector('.eb')?.textContent || '').trim().toUpperCase().slice(0, 34), hh = el0?.querySelector('h1,h2'), name = (hh ? [...hh.querySelectorAll('.ml')].map((l) => l.textContent.trim()).join(' ') || hh.textContent : sec.name).trim();
  x.fillStyle = 'rgba(255,255,255,.9)'; x.font = '500 24px "Overpass Mono", monospace'; x.letterSpacing = '5px'; x.fillText(num, 64, 150);
  x.letterSpacing = '0px'; x.fillStyle = '#ffffff'; x.font = `700 ${name.length > 22 ? 92 : 112}px Overpass, sans-serif`;
  const words = name.toLowerCase().split(' ');
  let line = '', y = 270; const lines = [];
  words.forEach((wd) => { const t = line ? line + ' ' + wd : wd; if (x.measureText(t).width > w - 128) { lines.push(line); line = wd; } else line = t; });
  lines.push(line); const lh = name.length > 22 ? 96 : 116; lines.slice(0, 3).forEach((l, i) => x.fillText(l, 64, y + i * lh));
  // progress bar
  x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(64, h - 60, w - 128, 8);
  x.fillStyle = '#ffffff'; x.fillRect(64, h - 60, (w - 128) * ((n + 1) / total), 8);
  screenTex.needsUpdate = true;
  if (office && office.dyn.screenMat.map !== screenTex) { office.dyn.screenMat.map = screenTex; office.dyn.screenMat.color.set('#ffffff'); office.dyn.screenMat.needsUpdate = true; }
}

// ---------- 3D office world ----------
let oRenderer = null, oCam = null, office = null;
const cam = { px: 7.5, py: 6.2, pz: 5.5, lx: 0, ly: 0.9, lz: -2.8 };
const OFFICE_KEYS = [
  ['objectives', 'overview2'], ['why it matters', 'desk'], ['air quality', 'purifier'], ['water quality', 'cooler'],
  ['cleanliness', 'shelf'], ['office ergonomics', 'chair'], ['early warning signs · 1', 'chair'], ['early warning signs · 2', 'deskclose'],
  ['health & safety tips', 'posture'], ['try it', 'deskclose'], ['musculoskeletal', 'chair'], ['prevention', 'clock'],
  ['occupational overuse', 'keyboard'], ['legs', 'under'], ['eye strain', 'deskclose'], ['headaches', 'lamp'], ['obesity', 'plant'],
  ['stress', 'plant'], ['laptops', 'laptop'], ['health & safety requirements', 'desk'], ['workstation · 1', 'deskclose'],
  ['workstation · 2', 'chair'], ['workstation · 3', 'window'], ['workstation · 4', 'lamp'], ['cautions', 'under'], ['cords', 'cords'],
  ['summary', 'overview2'], ['quick check', 'overview'],
];
function stationFor(n) {
  const el = slideEls[n], eb = (el.querySelector('.eb')?.textContent || '').toLowerCase(), h = (el.querySelector('h1,h2')?.textContent || '').toLowerCase();
  if (eb.startsWith('guidelines')) return h.includes('air') ? 'window' : 'cooler';
  for (const [k, st] of OFFICE_KEYS) if (eb.includes(k)) return st;
  return 'overview';
}
function initOffice() {
  const c = document.getElementById('office');
  if (!c) return;
  try { oRenderer = new THREE.WebGLRenderer({ canvas: c, antialias: true }); } catch (e) { c.remove(); return; }
  oRenderer.outputColorSpace = THREE.SRGBColorSpace; oRenderer.toneMapping = THREE.ACESFilmicToneMapping; oRenderer.toneMappingExposure = 1.05;
  office = buildOffice();
  { const env = new THREE.PMREMGenerator(oRenderer).fromScene(new RoomEnvironment(), 0.04).texture; office.scene.environment = env; office.scene.environmentIntensity = 0.55; }
  oCam = new THREE.PerspectiveCamera(38, W / H, 0.1, 60);
  oCam.setViewOffset(W, H, -W * 0.24, 0, W, H);
  office.dyn.pendingScreen = true;
}
let curStation = 'overview';
function gotoStation(name, instant) {
  if (!office) return;
  curStation = name;
  const [p, l] = office.stations[name] || office.stations.overview;
  const from = { ...cam }, dist = Math.hypot(p[0] - from.px, p[1] - from.py, p[2] - from.pz), lift = Math.min(1.6, dist * 0.18);
  const o = { k: 0 };
  gsap.killTweensOf(cam);
  gsap.to(o, { k: 1, duration: instant ? 0 : 2.1, ease: 'power2.inOut', overwrite: true, onUpdate: () => {
    const k = o.k, L = (a, b) => a + (b - a) * k;
    cam.px = L(from.px, p[0]); cam.py = L(from.py, p[1]) + Math.sin(Math.PI * k) * lift; cam.pz = L(from.pz, p[2]);
    cam.lx = L(from.lx, l[0]); cam.ly = L(from.ly, l[1]); cam.lz = L(from.lz, l[2]);
  } });
  const hot = document.getElementById('hot');
  if (hot) { const f = office.dyn.focus[name]; hot.querySelector('b').textContent = f ? f[3] : ''; const stg = document.getElementById('stage'); hot.classList.toggle('on', !!f && !stg.classList.contains('figbg') && !stg.classList.contains('wide') && !stg.classList.contains('p3d')); gsap.fromTo(hot, { opacity: 0 }, { opacity: f ? 1 : 0, duration: 0.6, delay: instant ? 0 : 1.7 }); }
}
function renderOffice(t) {
  if (!oRenderer) return;
  const sway = lowPower ? 0 : 1;
  oCam.position.set(cam.px + Math.sin(t * 0.25) * 0.06 * sway + mouse.x * 0.12 * sway, cam.py + Math.sin(t * 0.33) * 0.04 * sway - mouse.y * 0.06 * sway, cam.pz);
  oCam.lookAt(cam.lx, cam.ly, cam.lz);
  const d = office.dyn;
  d.airParticles.children.forEach((p) => { p.position.y += p.userData.v * 0.016; if (p.position.y > 2.1) p.position.y = 1.05; p.material.opacity = 0.75 * (1 - (p.position.y - 1.05) / 1.05); });
  d.mh.rotation.z = -t * 0.5; d.hh.rotation.z = -t * 0.04;
  if (!lowPower) {
    d.sway.forEach((s, i) => { s.rotation.z = Math.sin(t * 0.7 + i * 0.6) * 0.035; });
    const mp = d.motes.geometry.attributes.position, b = d.motes.userData.base, sd = d.motes.userData.seed;
    for (let i = 0; i < sd.length; i++) { mp.array[i * 3] = b[i * 3] + Math.sin(t * 0.21 + sd[i]) * 0.12; mp.array[i * 3 + 1] = b[i * 3 + 1] + Math.sin(t * 0.13 + sd[i] * 2) * 0.18; mp.array[i * 3 + 2] = b[i * 3 + 2] + Math.cos(t * 0.17 + sd[i]) * 0.1; }
    mp.needsUpdate = true;
  }
  d.shafts.children.forEach((sh) => { sh.material.opacity = 0.75 + Math.sin(t * 0.6 + sh.userData.ph) * 0.25; });
  const pins = document.getElementById('pins3d');
  if (pins) {
    if (d.person.visible) {
      oCam.updateMatrixWorld(); d.person.updateMatrixWorld(true);
      const P = d.P, v = new THREE.Vector3(), pts = [d.monTop.clone(), P.arms[0].el.getWorldPosition(v.clone()), P.arms[0].hand.getWorldPosition(v.clone()), P.lumbar.getWorldPosition(v.clone()), P.legs[0].ft.getWorldPosition(v.clone())];
      pins.style.display = 'block';
      [...pins.children].forEach((el, i) => { const q = pts[i].project(oCam); el.style.transform = `translate(${(q.x * 0.5 + 0.5) * W}px, ${(-q.y * 0.5 + 0.5) * H}px)`; });
    } else pins.style.display = 'none';
  }
  const f = d.focus[curStation], hot = document.getElementById('hot');
  if (f && hot) { oCam.updateMatrixWorld(); const v = new THREE.Vector3(f[0], f[1], f[2]).project(oCam); hot.style.transform = `translate(${(v.x * 0.5 + 0.5) * W}px, ${(-v.y * 0.5 + 0.5) * H}px)`; }
  oRenderer.render(office.scene, oCam);
}

function initGL() {
  const canvas = document.getElementById('gl');
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { canvas.remove(); return false; }
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 100); camera.position.set(0, 0, 10);

  const alu = new THREE.MeshPhysicalMaterial({ color: '#d9dbe0', metalness: 0.9, roughness: 0.28, clearcoat: 0.5 });
  bezelMat = new THREE.MeshPhysicalMaterial({ color: '#141518', metalness: 0.3, roughness: 0.25, clearcoat: 1 });
  screenCanvas = document.createElement('canvas'); screenCanvas.width = 1024; screenCanvas.height = 640;
  screenTex = new THREE.CanvasTexture(screenCanvas); screenTex.colorSpace = THREE.SRGBColorSpace; screenTex.anisotropy = 8;
  mon = new THREE.Group();
  const head = new THREE.Group();
  const bezel = new THREE.Mesh(slab(SW, SH, 0.1, 0.1), [bezelMat, alu]); head.add(bezel);
  const back = new THREE.Mesh(slab(SW - 0.3, SH - 0.3, 0.2, 0.12), alu); back.position.z = -0.1; head.add(back);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(SW - 0.16, SH - 0.16), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
  scr.position.z = 0.072; head.add(scr);
  const gloss = new THREE.Mesh(new THREE.PlaneGeometry(SW - 0.16, SH - 0.16), new THREE.MeshPhysicalMaterial({ transparent: true, opacity: 0.08, roughness: 0.05, metalness: 0, clearcoat: 1, color: '#ffffff' }));
  gloss.position.z = 0.075; head.add(gloss);
  mon.add(head);
  const neck = new THREE.Mesh(slab(0.42, 1.0, 0.08, 0.1), alu); neck.position.set(0, -SH / 2 - 0.42, -0.2); mon.add(neck);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.9, 0.07, 48), alu); foot.scale.z = 0.55; foot.position.set(0, -SH / 2 - 0.9, -0.15); mon.add(foot);
  scene.add(mon);
  parts = { gloss, scr, bezel, back, neck, foot };
  propMats = makeMats();
  Object.values(propMats).forEach((mt) => { mt.transparent = true; mt.opacity = mt === propMats.glass ? 0.3 : 0.42; mt.depthWrite = false; });
  Object.values(parts).forEach((o) => (o.userData.base = o.position.clone()));

  halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial([[0, .9], [.4, .3], [1, 0]]), color: '#2D5BFF', transparent: true, opacity: 0.2, depthWrite: false }));
  halo.position.z = -3; scene.add(halo);
  shadow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial([[0, 1], [.5, .35], [1, 0]]), color: '#1a1a24', transparent: true, opacity: 0.2, depthWrite: false }));
  scene.add(shadow);
  rim = new THREE.DirectionalLight('#ffffff', 1.6); rim.position.set(-4, 4, 3); scene.add(rim);
  const key = new THREE.DirectionalLight('#ffffff', 1.3); key.position.set(4, 3, 6); scene.add(key);
  scene.add(new THREE.AmbientLight('#ffffff', 0.6));
  return true;
}

function poseWorld(p) {
  return { x: (p.x - W / 2) / PX, y: (H / 2 - p.y) / PX, s: p.s, rx: p.rx * 0.6, ry: p.ry, rz: p.rz * 0.35 };
}

let t0 = performance.now(), headMode = false, lowPower = false, fpsAcc = [], fpsLast = performance.now();
function setLow(on, why) {
  lowPower = on; document.body.classList.toggle('low', on);
  if (renderer) renderer.setPixelRatio(on ? 1 : Math.min(2.5, devicePixelRatio * scale));
  if (oRenderer) oRenderer.setPixelRatio(on ? 0.8 : Math.min(1.6, devicePixelRatio * scale));
  const tst = document.getElementById('toast'); if (tst) { tst.textContent = on ? 'smooth mode on' + (why ? ' (slow computer detected)' : '') + ' · press L to undo' : 'full quality mode'; gsap.fromTo(tst, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 }); gsap.to(tst, { opacity: 0, delay: 3 }); }
}
function frame() {
  { const now = performance.now(); fpsAcc.push(now - fpsLast); fpsLast = now; if (fpsAcc.length > 120) { const avg = fpsAcc.reduce((a, b) => a + b) / fpsAcc.length; fpsAcc = []; if (!lowPower && !window.__lowChecked && cur > 0 && 1000 / avg < 24) { window.__lowChecked = true; setLow(true, true); } } }
  if (renderer) {
    const t = (performance.now() - t0) / 1000;
    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
    const still = headMode ? 0 : 1;
    const float = Math.sin(t * 0.9) * 0.07 * state.s * still;
    mon.position.set(state.x, state.y + float + state.hop, 0);
    mon.scale.setScalar(state.s);
    mon.rotation.set(state.rx + mouse.y * 0.08 * still + Math.sin(t * 0.6) * 0.02 * still, state.ry + state.spin + mouse.x * 0.2 * still, state.rz);
    const k = xp.k;
    if (parts.gloss) {
      const off = { gloss: [0.2, 0.75, 2.5], scr: [0.1, 0.4, 1.55], bezel: [0, 0.05, 0.55], back: [-0.1, -0.3, -1.05], neck: [-0.15, -0.75, -1.9], foot: [-0.2, -1.15, -2.6] };
      for (const [n, o] of Object.entries(parts)) { const b = o.userData.base, d = off[n]; o.position.set(b.x + d[0] * k, b.y + d[1] * k, b.z + d[2] * k); }
      if (k > 0.02 && xlab) {
        mon.updateMatrixWorld(true);
        const v = new THREE.Vector3();
        xlab.style.opacity = Math.min(1, k * 1.4);
        for (const el of xlab.children) {
          const o = parts[el.dataset.p]; o.getWorldPosition(v);
          if (el.dataset.p === 'gloss' || el.dataset.p === 'scr' || el.dataset.p === 'bezel' || el.dataset.p === 'back') v.y += (SH / 2) * state.s;
          v.project(camera);
          el.style.transform = `translate(${(v.x * 0.5 + 0.5) * W}px, ${(-v.y * 0.5 + 0.5) * H}px)`;
        }
      } else if (xlab) xlab.style.opacity = 0;
    }
    for (const i of shown) { const o = propInst[i]; if (lowPower || gsap.isTweening(o.rotation)) continue; o.rotation.y += 0.006; o.rotation.x = 0.25 + Math.sin(performance.now() / 1400 + i) * 0.12; if (!gsap.isTweening(o.position) && o.userData.base) o.position.y = o.userData.base.y + Math.sin(performance.now() / 900 + i) * 0.08; }
    halo.position.set(state.x, state.y, -3); halo.scale.setScalar(5.5 * state.s + 1);
    shadow.position.set(state.x, state.y - state.s * (SH / 2 + 0.95), -0.6);
    shadow.scale.set(state.s * 2.6, state.s * 0.4, 1);
    shadow.material.opacity = (0.22 - (float + state.hop) * 0.4) * still;
    renderer.render(scene, camera);
  }
  renderOffice((performance.now() - t0) / 1000);
  drawFlow(performance.now());
  requestAnimationFrame(frame);
}

// ---------- flying mascot with rainbow tail ----------
const flowC = document.getElementById('flow');
const beamEl = document.getElementById('beam');
const fctx = flowC ? flowC.getContext('2d') : null;
const bp = { x: 1190, y: 620, t: 0 };     // anchor / flight position
const trail = [];
let flying = false, lastF = performance.now(), clock = 0;
function fitFlow() {
  if (!flowC) return;
  const d = Math.min(2, devicePixelRatio * scale);
  flowC.width = W * d; flowC.height = H * d; fctx.setTransform(d, 0, 0, d, 0, 0);
}
const DOCK = { x: 64, y: 640, yaw: 0.45, pitch: -0.12 };
function botSpot(sl) { return DOCK; }
function flyBot(to, instant) {
  if (instant) { bp.x = to.x; bp.y = to.y; bot({ state: 'default', pose: { yaw: to.yaw, pitch: to.pitch ?? -0.12 } }); return; }
  const from = { x: bp.x, y: bp.y };
  const near = Math.hypot(from.x - to.x, from.y - to.y) < 12;
  const ctrl = near ? { x: from.x + 18, y: from.y - 150 } : { x: (from.x + to.x) / 2 + (Math.random() - 0.5) * 300, y: Math.min(from.y, to.y) - 220 - Math.random() * 120 };
  const o = { t: 0 }; flying = true;
  bot({ state: 'working', face: 'mouth', pose: undefined });
  clearTimeout(sleepTimer); squash('stretch');
  if (bubbleTl) { bubbleTl.kill(); gsap.to(bubble, { scale: 0, duration: 0.15 }); }
  const landN = cur;
  gsap.to(o, { t: 1, duration: near ? 0.85 : 1.5, ease: near ? 'power1.inOut' : 'power2.inOut', overwrite: true,
    onUpdate: () => { const t = o.t, u = 1 - t; bp.x = u * u * from.x + 2 * u * t * ctrl.x + t * t * to.x; bp.y = u * u * from.y + 2 * u * t * ctrl.y + t * t * to.y; },
    onComplete: () => { flying = false; bot({ state: 'default', face: to.face || 'eyes', pose: { yaw: to.yaw, pitch: to.pitch ?? -0.12 } }); if (!to.noLand) landed(landN); } });
}
// ---------- mascot effects ----------
const fxParts = [];
const REACT = { 0: 'hi!', 1: '?', 9: '!', 10: '!', 16: 'wow', 26: '!', 27: '!', 28: '✓', 29: 'yay!' };
const CELEBRATE = new Set([16, 29]);
let bubbleTl = null, sleepTimer = null;
function squash(kind) {
  if (!botInner) return;
  if (kind === 'stretch') gsap.to(botInner, { scaleX: 0.84, scaleY: 1.2, duration: 0.25, ease: 'power2.out' });
  else gsap.timeline().to(botInner, { scaleX: 1.32, scaleY: 0.7, duration: 0.09, ease: 'power2.in' })
    .to(botInner, { scaleX: 1, scaleY: 1, duration: 0.9, ease: 'elastic.out(1.2,0.3)' });
}
function dust(x, y) {
  for (let i = 0; i < 10; i++) { const a = Math.PI + (i / 9) * Math.PI; fxParts.push({ k: 'dust', x: x + Math.cos(a) * 10, y: y + 34, vx: Math.cos(a) * (60 + Math.random() * 60), vy: -Math.random() * 30, r: 5 + Math.random() * 6, a: 0.6 }); }
}
function confetti(x, y, n = 70) {
  for (let i = 0; i < n; i++) fxParts.push({ k: 'conf', x, y, vx: (Math.random() - 0.5) * 520, vy: -200 - Math.random() * 420, r: 4 + Math.random() * 5, a: 1, h: Math.random() * 360, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14 });
}
function say(text, hold = 1.7) {
  if (!bubble) return;
  if (bubbleTl) bubbleTl.kill();
  bubble.textContent = text; bubble.classList.toggle('flip', bp.x > 1060);
  bubbleTl = gsap.timeline().fromTo(bubble, { scale: 0, opacity: 1, rotate: -12 }, { scale: 1, rotate: 0, duration: 0.5, ease: 'back.out(3)' })
    .to(bubble, { y: -4, duration: 0.4, yoyo: true, repeat: Math.max(1, Math.round(hold / 0.4)), ease: 'sine.inOut' })
    .to(bubble, { scale: 0, opacity: 0, duration: 0.25, ease: 'back.in(2)' });
}
function landed(n) {
  squash('land'); dust(bp.x, bp.y);
  const r = SLIDES[n].react;
  if (r) setTimeout(() => say(r), 250);
  if (SLIDES[n].celebrate) setTimeout(() => { confetti(bp.x, bp.y - 20); bot({ state: 'working', face: 'mouth', pose: undefined }); setTimeout(() => cur === n && bot({ state: 'default', face: 'mouth', pose: { yaw: -0.5, pitch: -0.1 } }), 1800); }, 350);
  clearTimeout(sleepTimer);
  sleepTimer = setTimeout(() => { if (!flying) { bot({ state: 'sleeping', pose: undefined }); say('z z z', 600); } }, 60000);
}
if (botEl) botEl.addEventListener('click', () => {
  squash('land'); confetti(bp.x, bp.y - 10, 45); say(['hehe', 'boop!', ':)'][Math.floor(Math.random() * 3)], 1);
  bot({ state: 'working', face: 'mouth', pose: undefined });
  setTimeout(() => !flying && bot({ state: 'default', face: 'eyes', pose: { yaw: -0.55, pitch: -0.12 } }), 1500);
});

function beamDrop(to) {
  if (!beamEl) { flyBot(to); return; }
  flying = true; bp.x = to.x; bp.y = -140;
  bot({ state: 'working', face: 'eyes', pose: undefined });
  gsap.set(beamEl, { opacity: 0 });
  gsap.timeline({ onComplete: () => { flying = false; bot({ state: 'default', face: 'mouth', pose: { yaw: to.yaw, pitch: to.pitch } }); landed(cur); } })
    .to(beamEl, { opacity: 1, duration: 0.4 })
    .to(bp, { y: to.y - 60, duration: 1.4, ease: 'power2.out' }, 0.1)
    .to(bp, { y: to.y, duration: 0.5, ease: 'bounce.out' })
    .to(beamEl, { opacity: 0, duration: 0.9, ease: 'power2.out' }, '-=0.2');
}
let topicTimers = [];
function topicRoutine(final, acc) {
  const up = (z) => { botEl.style.zIndex = z; flowC.style.zIndex = z - 1; };
  up(8);
  const at = (ms, fn) => topicTimers.push(setTimeout(fn, ms));
  at(0, () => bot({ color: '#FFFFFF' }));
  at(3500, () => bot({ color: acc }));
  at(400, () => { flyBot({ x: 1130, y: 205, yaw: -0.75, pitch: -0.3, noLand: true }); setTimeout(() => squash('land'), 1500); });           // fly in, lands looking at the topic
  at(1200, () => bot({ state: 'default', face: 'eyes', pose: { yaw: -0.75, pitch: -0.3 } }));   // study the topic
  at(2200, () => { bot({ state: 'default', face: 'mouth', pose: { yaw: 0, pitch: 0.06 } }); say('ready?', 0.6); });       // turn to the audience, smile
  at(3200, () => { flyBot(final); });
  at(3900, () => up(5));
}
function drawFlow(now) {
  if (!fctx) return;
  const dt = Math.min(0.05, (now - lastF) / 1000); lastF = now; clock += dt;
  if (botEl) {
    const wx = flying ? 0 : Math.sin(clock * 0.9) * 3;
    const wy = flying ? 0 : Math.sin(clock * 1.6) * 5;
    const x = bp.x + wx, y = bp.y + wy;
    botEl.style.transform = `translate(${x - 36}px, ${y - 36}px)`;
    if (beamEl) { beamEl.style.transform = `translate(${x - 40}px, 0)`; beamEl.style.height = `${Math.max(0, y)}px`; }
    if (!flying && botInner && !gsap.isTweening(botInner)) { const br = Math.sin(clock * 2.4) * 0.035; botInner.style.transform = `scale(${1 + br}, ${1 - br})`; }
  }
  fctx.clearRect(0, 0, W, H);
  for (let i = sparks.length - 1; i >= 0; i--) {
    const sp = sparks[i]; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.a -= dt * 1.4;
    if (sp.a <= 0) { sparks.splice(i, 1); continue; }
    fctx.fillStyle = `hsla(${sp.h}, 100%, 62%, ${sp.a})`; fctx.beginPath(); fctx.arc(sp.x, sp.y, 2.5, 0, 7); fctx.fill();
  }
  drawFx(dt);
}
const sparks = [];
function drawFx(dt) {
  for (let i = fxParts.length - 1; i >= 0; i--) {
    const p = fxParts[i];
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.k === 'conf') { p.vy += 900 * dt; p.vx *= 0.99; p.rot += p.vr * dt; p.a -= dt * 0.55; }
    else { p.vx *= 0.92; p.r += dt * 14; p.a -= dt * 1.1; }
    if (p.a <= 0 || p.y > H + 20) { fxParts.splice(i, 1); continue; }
    if (p.k === 'conf') { fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.rot); fctx.fillStyle = `hsla(${p.h},90%,58%,${p.a})`; fctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); fctx.restore(); }
    else { fctx.fillStyle = `rgba(150,150,160,${p.a * 0.35})`; fctx.beginPath(); fctx.arc(p.x, p.y, p.r, 0, 7); fctx.fill(); }
  }
}

// ---------- navigation ----------
let cur = -1, busy = null;
const counter = document.getElementById('count');
const prevBtn = document.getElementById('prevbtn'), nextBtn = document.getElementById('nextbtn');
const secLabel = document.getElementById('sec');
const bar = document.getElementById('bar');
const notesEl = document.getElementById('notes');
let presenter = null;

function setAccent(acc, instant) {
  document.documentElement.style.setProperty('--acc', acc);
  bot({ color: acc });
  if (!renderer) return;
  const c = new THREE.Color(acc), d = instant ? 0 : 1.3;
  gsap.to(halo.material.color, { r: c.r, g: c.g, b: c.b, duration: d, ease: 'power2.inOut' });
  if (propMats) gsap.to(propMats.acc.color, { r: c.r, g: c.g, b: c.b, duration: d });
  if (office) office.dyn.accMats.forEach((mt) => gsap.to(mt.color, { r: c.r, g: c.g, b: c.b, duration: d }));
  const r2 = new THREE.Color('#ffffff').lerp(c, 0.5);
  gsap.to(rim.color, { r: r2.r, g: r2.g, b: r2.b, duration: d });
}

const ART = {
  1: `<path d="M40 120 C140 60 220 160 330 110 S520 60 560 120"/><path d="M80 190 C180 140 260 230 370 180 S520 150 540 200"/><path d="M60 260 C150 220 240 300 340 260"/><path d="M340 260 c40 -20 70 10 60 40 c-10 30 -55 25 -55 -5"/><path d="M420 300 C420 300 360 380 360 420 a60 60 0 0 0 120 0 C480 380 420 300 420 300 Z"/><path d="M400 420 a22 22 0 0 0 22 22"/><path d="M60 470 q35 -30 70 0 t70 0 t70 0 t70 0 t70 0 t70 0"/><path d="M60 520 q35 -30 70 0 t70 0 t70 0 t70 0 t70 0 t70 0"/>`,
  2: `<line x1="40" y1="520" x2="560" y2="520"/><circle cx="200" cy="120" r="34"/><path d="M196 156 L182 330"/><path d="M190 190 L210 290 L320 296"/><path d="M182 332 L330 338 L336 500 L392 500"/><path d="M150 210 L160 360 L330 360"/><line x1="245" y1="360" x2="245" y2="460"/><line x1="195" y1="470" x2="295" y2="470"/><rect x="380" y="150" width="150" height="110" rx="8"/><line x1="455" y1="260" x2="455" y2="300"/><line x1="300" y1="300" x2="560" y2="300"/><path d="M210 260 a30 30 0 0 0 30 30" class="acc"/><text x="236" y="250">90°</text><path d="M236 120 L380 170" stroke-dasharray="6 10"/>`,
  3: `<path d="M20 300 L150 300 L180 240 L210 380 L250 170 L290 420 L320 300 L560 300"/><path d="M330 120 C380 60 500 60 550 120 C500 180 380 180 330 120 Z"/><circle cx="440" cy="120" r="30"/><circle cx="440" cy="120" r="10"/><circle cx="150" cy="470" r="70"/><line x1="150" y1="470" x2="150" y2="425"/><line x1="150" y1="470" x2="185" y2="490"/><path d="M380 520 c0 -40 30 -60 60 -60 s60 20 60 60"/><circle cx="440" cy="425" r="26"/>`,
  4: `<rect x="60" y="80" width="300" height="190" rx="12"/><line x1="210" y1="270" x2="210" y2="340"/><path d="M150 350 L270 350"/><line x1="20" y1="350" x2="580" y2="350"/><line x1="60" y1="350" x2="60" y2="540"/><line x1="540" y1="350" x2="540" y2="540"/><path d="M430 340 L470 250 L420 180"/><path d="M380 180 L460 180 L440 140 L400 140 Z"/><path d="M400 180 L370 230 M460 180 L490 230" stroke-dasharray="4 8"/><rect x="120" y="420" width="60" height="70" rx="10"/><line x1="138" y1="420" x2="138" y2="395"/><line x1="162" y1="420" x2="162" y2="395"/><path d="M150 490 C150 540 260 520 300 540"/>`,
};
const TOPICS = {
  1: 'air quality · water quality · clean air & water · cleanliness',
  2: 'what ergonomics is · warning signs · sitting right',
  3: 'muscles · OOS · legs · eyes · headaches · obesity · stress · sleep',
  4: 'workstation · screen & keyboard · desk & chair · light, noise & heat · cautions',
};
let curtainTl = null;
const TRANS = ['push', 'iris', 'zoom', 'blinds', 'tilt', 'diag', 'cube', 'split'];
const fxEl = document.getElementById('fx');
function screenFx(type, fwd) {
  fxEl.innerHTML = ''; gsap.set(fxEl, { visibility: 'visible' });
  const col = 'color-mix(in srgb, var(--acc) 26%, #F4F2ED)', deep = 'color-mix(in srgb, var(--acc) 70%, #F4F2ED)';
  const mk = (css) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;' + css; fxEl.appendChild(d); return d; };
  const done = () => { gsap.set(fxEl, { visibility: 'hidden' }); fxEl.innerHTML = ''; };
  const g = gsap.timeline({ onComplete: done });
  if (type === 'iris') {
    const cx = W / 2 + state.x * PX, cy = H / 2 - state.y * PX;
    const ring = mk(`inset:0;background:${deep}`), d = mk(`inset:0;background:${col}`);
    g.fromTo(ring, { clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(1600px at ${cx}px ${cy}px)`, duration: 0.55, ease: 'power3.in' })
     .fromTo(d, { clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(1600px at ${cx}px ${cy}px)`, duration: 0.5, ease: 'power3.in' }, 0.08)
     .to([d, ring], { opacity: 0, duration: 0.5, ease: 'power2.out' }, '+=0.05');
    return 0.6;
  }
  if (type === 'blinds') {
    const bars = Array.from({ length: 8 }, (_, i) => mk(`top:0;bottom:0;left:${i * 160 - 1}px;width:162px;background:${i % 2 ? col : deep};transform-origin:50% 0%;transform:scaleY(0)`));
    const order = fwd ? bars : [...bars].reverse();
    g.to(order, { scaleY: 1, duration: 0.38, ease: 'power3.in', stagger: 0.04 })
     .set(bars, { transformOrigin: '50% 100%' })
     .to(order, { scaleY: 0, duration: 0.45, ease: 'power3.out', stagger: 0.04 }, '+=0.05');
    return 0.7;
  }
  if (type === 'split') {
    const top = mk(`left:0;right:0;top:0;height:50%;background:${deep}`), bot2 = mk(`left:0;right:0;bottom:0;height:50%;background:${col}`);
    g.fromTo(top, { yPercent: -100 }, { yPercent: 0, duration: 0.45, ease: 'power3.in' })
     .fromTo(bot2, { yPercent: 100 }, { yPercent: 0, duration: 0.45, ease: 'power3.in' }, 0)
     .to(top, { xPercent: fwd ? -100 : 100, duration: 0.55, ease: 'power3.out' }, '+=0.08')
     .to(bot2, { xPercent: fwd ? 100 : -100, duration: 0.55, ease: 'power3.out' }, '<');
    return 0.5;
  }
  // diag
  const band = mk(`top:-20%;bottom:-20%;left:-40%;width:180%;background:linear-gradient(90deg, ${deep} 0 12%, ${col} 12% 100%);transform:skewX(-18deg)`);
  const from = fwd ? 110 : -110;
  g.fromTo(band, { xPercent: from }, { xPercent: 0, duration: 0.55, ease: 'power3.in' })
   .to(band, { xPercent: -from, duration: 0.6, ease: 'power3.out' }, '+=0.05');
  return 0.58;
}

function go(n, instant = false) {
  n = Math.max(0, Math.min(total - 1, n));
  if (n === cur) return;
  const prev = cur, s = SLIDES[n], sec = SECTIONS[s.sec];
  const fwd = n > prev;
  cur = n;
  if (busy) busy.progress(1);
  if (curtainTl && curtainTl.progress() < 1) { curtainTl.progress(1); topicTimers.forEach(clearTimeout); topicTimers = []; }
  const tl = gsap.timeline(); busy = tl;
  const isSec = prev >= 0 && SLIDES[prev].sec !== s.sec && s.sec !== 0;
  const type = instant || prev < 0 ? 'none' : isSec ? 'curtain' : TRANS[n % TRANS.length];
  const el = slideEls[n];
  gsap.set(slideEls, { clearProps: 'transform,filter,opacity' });
  if (prev >= 0) {
    const old = slideEls[prev];
    const dir = fwd ? 1 : -1;
    if (type === 'push') {
      tl.to(old, { x: -220 * dir, opacity: 0, duration: 0.45, ease: 'power2.in' }).set(old, { visibility: 'hidden', clearProps: 'transform,opacity' }).addLabel('in');
      tl.fromTo(el, { x: 220 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.9, ease: 'expo.out', clearProps: 'transform' }, 'in');
    } else if (type === 'zoom') {
      tl.to(old, { scale: 0.86, opacity: 0, filter: 'blur(10px)', duration: 0.45, ease: 'power2.in' }).set(old, { visibility: 'hidden', clearProps: 'transform,opacity,filter' }).addLabel('in');
      tl.fromTo(el, { scale: 1.12, opacity: 0, filter: 'blur(12px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.9, ease: 'expo.out', clearProps: 'transform,filter' }, 'in');
    } else if (type === 'tilt') {
      tl.to(old, { rotateY: -55 * dir, x: -160 * dir, opacity: 0, transformOrigin: fwd ? '0% 50%' : '100% 50%', duration: 0.5, ease: 'power2.in' }).set(old, { visibility: 'hidden', clearProps: 'transform,opacity' }).addLabel('in');
      tl.fromTo(el, { rotateY: 55 * dir, x: 160 * dir, opacity: 0, transformOrigin: fwd ? '100% 50%' : '0% 50%' }, { rotateY: 0, x: 0, opacity: 1, duration: 1.0, ease: 'expo.out', clearProps: 'transform' }, 'in');
    } else if (type === 'cube') {
      gsap.set([old, el], { transformOrigin: '50% 50% -640px' });
      tl.to(old, { rotateY: -90 * dir, opacity: 0.2, duration: 0.85, ease: 'power3.inOut' }).set(old, { visibility: 'hidden', clearProps: 'transform,opacity,transformOrigin' }, '>');
      tl.addLabel('in', 0);
      tl.fromTo(el, { rotateY: 90 * dir, opacity: 0.2 }, { rotateY: 0, opacity: 1, duration: 0.85, ease: 'power3.inOut', clearProps: 'transform,transformOrigin' }, 0);
    } else if (['iris', 'blinds', 'diag', 'split'].includes(type)) {
      const cover = screenFx(type, fwd);
      tl.set(old, { visibility: 'hidden' }, cover).addLabel('in', cover);
    } else {
      tl.to(old.querySelectorAll('.ml > span, .r'), { y: fwd ? -40 : 40, opacity: 0, duration: 0.3, ease: 'power2.in', stagger: 0.012 })
        .set(old, { visibility: 'hidden' }).addLabel('in');
    }
  } else tl.addLabel('in', 0);
  tl.set(el, { visibility: 'visible' }, 'in')
    .fromTo(el.querySelectorAll('.ml > span'), { yPercent: 115, rotate: 3, y: 0, opacity: 1 }, { yPercent: 0, rotate: 0, duration: instant ? 0 : 1.0, ease: 'expo.out', stagger: 0.07 }, instant ? 0 : 'in+=0.12')
    .fromTo(el.querySelectorAll('.r'), { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: instant ? 0 : 0.8, ease: 'expo.out', stagger: 0.05 }, instant ? 0 : '<0.15');
  if (!instant) {
    tl.fromTo(el.querySelectorAll('.cell, .sc, .tr:not(.th), .row, .nlist li, ul.list li'), { x: -30 }, { x: 0, duration: 0.9, ease: 'expo.out', stagger: 0.05 }, '<');
    el.querySelectorAll('.sl').forEach((l) => tl.fromTo(l, { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'power3.inOut' }, '<0.1'));
    el.querySelectorAll('.dot').forEach((d, i) => tl.fromTo(d, { scale: 0 }, { scale: 1, duration: 0.6, ease: 'back.out(3)' }, `<${i ? 0.12 : 0}`));
    el.querySelectorAll('.phbar').forEach((b) => tl.fromTo(b, { clipPath: 'inset(-90px 100% -30px 0)' }, { clipPath: 'inset(-90px 0% -30px 0)', duration: 1.3, ease: 'power3.inOut' }, '<'));
    el.querySelectorAll('.safe').forEach((b) => tl.fromTo(b, { y: -60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'bounce.out' }, '>-0.2'));
    el.querySelectorAll('.cnt').forEach((c, i) => { const o = { v: 0 }; tl.to(o, { v: 20, duration: 1.4, ease: 'power2.out', onUpdate: () => (c.textContent = Math.round(o.v)) }, `<${i ? 0.15 : 0}`); });
    el.querySelectorAll('.tape').forEach((tp) => tl.fromTo(tp, { xPercent: 60, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.1, ease: 'expo.out' }, '<0.2'));
    el.querySelectorAll('.tick').forEach((tk, i) => tl.fromTo(tk, { scale: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' }, i ? '<0.025' : '<'));
    el.querySelectorAll('.chip').forEach((cp, i) => tl.fromTo(cp, { y: 20, scale: 0.9 }, { y: 0, scale: 1, duration: 0.6, ease: 'back.out(2)' }, i ? '<0.06' : '<'));
  }
  if (!instant && el.querySelector('.net')) {
    tl.fromTo(el.querySelectorAll('.net .edges path'), { strokeDasharray: 700, strokeDashoffset: 700 }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.out', stagger: 0.05 }, '<');
    tl.fromTo(el.querySelectorAll('.net .nd'), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out', stagger: 0.04 }, '<0.2');
    el.querySelectorAll('.net .nd circle').forEach((c, i) => { const r = +c.getAttribute('data-r') || +c.getAttribute('r'); c.setAttribute('data-r', r); tl.fromTo(c, { attr: { r: 0 } }, { attr: { r }, duration: 0.7, ease: 'back.out(3)' }, `<${i ? 0.0 : 0}`); });
  }
  if (el.querySelector('.fig')) tl.fromTo(el.querySelectorAll('.fig .ln > *'), { strokeDasharray: 600, strokeDashoffset: 600 }, { strokeDashoffset: 0, duration: 1.2, stagger: 0.03, ease: 'power2.out' }, '<');

  topicTimers.forEach(clearTimeout); topicTimers = []; if (botEl) { botEl.style.zIndex = 5; flowC.style.zIndex = 4; }
  if (!botEl || window.__beam) {} else if (type === 'curtain') topicRoutine(botSpot(s), sec.acc); else flyBot(botSpot(s), instant);
  swapProp(n, instant);
  updateChapnav(n);
  if (slideEls[n]._demoInit) slideEls[n]._demoInit();
  document.getElementById('stage').classList.toggle('wide', !!slideEls[n].querySelector('.grid, .spec, .tbl, .rows, .quiz, .steps, .twenty, .tester'));
  document.getElementById('stage').classList.toggle('figbg', !!slideEls[n].querySelector('.fig'));
  gotoStation(stationFor(n), instant);
  if (office) {
    const on = !!s.person3d, d = office.dyn;
    document.getElementById('stage').classList.toggle('p3d', on);
    if (on) { d.person.visible = true; d.P.apply(d.POSE.good); d.P.bad = false; d.P.skin.color.set('#eceae6'); }
    gsap.to(d.chair.position, { z: on ? -2.98 : -2.75, duration: instant ? 0 : 1.2, ease: 'power2.inOut' });
    gsap.to(d.chair.rotation, { y: on ? Math.PI : Math.PI + 0.15, duration: instant ? 0 : 1.2, ease: 'power2.inOut' });
    if (!on) d.person.visible = false;
    const b = slideEls[n].querySelector('.postbtn'); if (b) { b.classList.remove('bad'); b.querySelector('.t').textContent = 'show bad posture'; }
    slideEls[n].querySelectorAll('.warn3d span').forEach((w) => (w.style.opacity = 0));
  }
  // monitor
  const heroPose = office && !s.head && !s.explode && !(s.cls || '').includes('title') ? { x: 1250, y: -60, s: 0.001, rx: 0.2, ry: -0.5, rz: -0.28 } : s.pose;
  const p = poseWorld(heroPose);
  const secChange = prev < 0 || SLIDES[prev].sec !== s.sec;
  headMode = !!s.head;
  if (renderer) {
    const dur = instant ? 0 : 1.4;
    gsap.to(state, { x: p.x, y: p.y, s: p.s, rx: p.rx, ry: p.ry, rz: p.rz, duration: dur, ease: 'power3.inOut', overwrite: 'auto' });
    if (!(secChange || s.spin)) gsap.to(state, { spin: Math.round(state.spin / (Math.PI * 2)) * Math.PI * 2, duration: dur, ease: 'power3.inOut', overwrite: 'auto' });
    if (!instant) {
      gsap.timeline().to(state, { hop: 0.5 * Math.min(1, p.s + 0.3), duration: 0.6, ease: 'power2.out' }).to(state, { hop: 0, duration: 0.9, ease: 'bounce.out' });
      if (secChange || s.spin) gsap.to(state, { spin: Math.round(state.spin / (Math.PI * 2)) * Math.PI * 2 + (fwd ? Math.PI * 2 : -Math.PI * 2), duration: 1.6, ease: 'power3.inOut', overwrite: 'auto' });
    }
    gsap.to(xp, s.explode ? { k: 1, duration: 1.4, delay: instant ? 0 : 1.5, ease: 'expo.out', overwrite: true } : { k: 0, duration: 0.6, ease: 'power3.inOut', overwrite: true });
    // swap the screen mid-move
    setTimeout(() => drawScreen(sec.acc, n, sec), instant ? 0 : 500);
  }
  if (secChange) setAccent(sec.acc, instant);
  // full-screen section wipe
  if (type === 'curtain') {
    const cur2 = document.getElementById('curtain');
    cur2.querySelector('b').textContent = sec.name.split(' — ')[1]?.toLowerCase() || '';
    cur2.querySelector('span').textContent = sec.name.split(' — ')[0] || '';
    cur2.style.background = `radial-gradient(ellipse at 78% 30%, color-mix(in srgb, ${sec.acc} 70%, #fff) 0%, ${sec.acc} 45%, color-mix(in srgb, ${sec.acc} 75%, #000) 100%)`;
    cur2.querySelector('.bgnum').textContent = (sec.name.split(' — ')[0] || '').trim();
    cur2.querySelector('.art').innerHTML = ART[s.sec] || '';
    cur2.querySelector('.topics').textContent = TOPICS[s.sec] || '';
    curtainTl = gsap.timeline()
      .set(cur2, { visibility: 'visible', clipPath: fwd ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' })
      .to(cur2, { clipPath: 'inset(0 0% 0 0%)', duration: 0.55, ease: 'expo.inOut' })
      .fromTo(cur2.querySelectorAll('span, b'), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.06 }, '-=0.15')
      .fromTo(cur2.querySelector('.bgnum'), { x: 260, opacity: 0 }, { x: 0, opacity: 1, duration: 1.4, ease: 'expo.out' }, '<')
      .fromTo(cur2.querySelectorAll('.art > *'), { strokeDasharray: 900, strokeDashoffset: 900 }, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.out', stagger: 0.08 }, '<0.1')
      .fromTo(cur2.querySelector('.topics'), { y: 20, opacity: 0 }, { y: 0, opacity: 0.85, duration: 0.7, ease: 'expo.out' }, '<0.3')
      .to(cur2, { clipPath: fwd ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)', duration: 0.6, ease: 'expo.inOut' }, 3.2)
      .set(cur2, { visibility: 'hidden' });
    if (prev >= 0) gsap.set(slideEls[prev], { visibility: 'hidden', delay: 0.56 });
    tl.delay(3.25);
  }

  counter.textContent = String(n + 1).padStart(2, '0') + ' / ' + total;
  prevBtn.disabled = n === 0;
  secLabel.textContent = sec.name;
  gsap.to(bar, { scaleX: (n + 1) / total, duration: 0.6, ease: 'power2.out' });
  notesEl.querySelector('p').textContent = SLIDES[n].note || '';
  if (location.hash !== '#' + (n + 1)) history.replaceState(null, '', '#' + (n + 1));
  updatePresenter();
}

function updatePresenter() {
  if (!presenter || presenter.closed) return;
  const d = presenter.document, title = (k) => (slideEls[k]?.querySelector('h1,h2')?.textContent || '').trim();
  d.getElementById('c').textContent = `slide ${cur + 1} of ${total}`;
  d.getElementById('sec').textContent = SECTIONS[SLIDES[cur].sec].name;
  d.getElementById('sec').style.color = SECTIONS[SLIDES[cur].sec].acc;
  d.getElementById('now').textContent = title(cur);
  d.getElementById('n').textContent = SLIDES[cur].note || '';
  d.getElementById('x').textContent = cur + 1 < total ? title(cur + 1) : 'end credits';
  d.getElementById('bar').style.width = `${((cur + 1) / total) * 100}%`;
  const tips = [];
  if (slideEls[cur].querySelector('.tester')) tips.push('demo: click a water sample');
  if (slideEls[cur].querySelector('.arange')) tips.push('demo: drag the AQI meter');
  if (slideEls[cur].querySelector('.mrange')) tips.push('demo: drag the eye-level slider');
  if (slideEls[cur].querySelector('.eyebtn')) tips.push('demo: start the 20-second eye break');
  if (slideEls[cur].querySelector('.quiz')) tips.push('demo: read each question, let the class answer, then click');
  d.getElementById('tip').textContent = tips.join(' · ');
}
function openPresenter() {
  presenter = window.open('', 'presenter', 'width=900,height=640');
  if (!presenter) return;
  presenter.document.write(`<!doctype html><title>Presenter · Chapter 14</title>
  <style>body{margin:0;background:#0b0d12;color:#fff;font:20px/1.5 system-ui,sans-serif;display:grid;grid-template-rows:auto 1fr auto;height:100vh}
  header{display:flex;justify-content:space-between;align-items:center;padding:20px 28px;border-bottom:1px solid #222}
  #t{font:600 46px/1 ui-monospace,monospace;letter-spacing:2px}#c{font:13px ui-monospace,monospace;letter-spacing:3px;opacity:.6;text-transform:uppercase}
  #sec{font:600 13px ui-monospace,monospace;letter-spacing:3px}
  main{padding:22px 28px;overflow:auto}#now{font:700 30px/1.2 system-ui;margin:4px 0 14px}#n{font-size:24px;line-height:1.55;opacity:.92;margin:0}
  #tip{margin-top:16px;color:#ffd23f;font-size:18px}
  footer{display:grid;grid-template-columns:auto 1fr auto;gap:16px;align-items:center;padding:16px 28px;border-top:1px solid #222}
  button{font:600 18px system-ui;background:#1d2130;color:#fff;border:1px solid #333;border-radius:12px;padding:14px 22px;cursor:pointer}button:hover{background:#2a3045}
  .nx{opacity:.6;font-size:16px}.nx b{display:block;opacity:1;font-size:20px;color:#fff}
  .pb{height:4px;background:#222;border-radius:2px;margin-top:8px}.pb i{display:block;height:100%;background:#4f7bff;border-radius:2px;width:0}
  </style><body>
  <header><div><div id="c"></div><div id="sec"></div></div><div id="t">00:00</div></header>
  <main><div id="now"></div><p id="n"></p><div id="tip"></div></main>
  <footer><button id="bk">← back</button><div class="nx">up next<b id="x"></b><div class="pb"><i id="bar"></i></div></div><button id="fw">next →</button></footer>
  <script>const s=Date.now();setInterval(()=>{const m=Math.floor((Date.now()-s)/1000);document.getElementById('t').textContent=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')},1000);
  addEventListener('keydown',e=>opener&&opener.__deckKey&&opener.__deckKey(e));
  document.getElementById('bk').onclick=()=>opener.__deckKey({key:'ArrowLeft'});document.getElementById('fw').onclick=()=>opener.__deckKey({key:'ArrowRight'});<\/script></body>`);
  presenter.document.close();
  updatePresenter();
}

function onKey(e) {
  const k = e.key;
  if (e.target && e.target.tagName === 'INPUT') return;
  if (/^F\d{1,2}$/.test(k) || ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab', 'Fn', 'ContextMenu'].includes(k) || e.ctrlKey || e.metaKey || e.altKey) return; // browser keys (F11 fullscreen, zoom) never skip or navigate
  if (window.__skip) { window.__skip(); return; }
  const whoEl = document.getElementById('who');
  if (whoEl && whoEl.style.visibility === 'visible' && whoEl._go) { whoEl._go(); return; }
  if (introTl && introTl.isActive()) { introTl.progress(1); return; }
  if (k === 'i' || k === 'I') { location.hash = '#1'; location.reload(); return; }
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault?.(); if (cur === total - 1) runCredits(); else go(cur + 1); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault?.(); go(cur - 1); }
  else if (k === 'Home') go(0);
  else if (k === 'End') go(total - 1);
  else if (k === 'f' || k === 'F') toggleFull();
  else if (k === 'n' || k === 'N') document.body.classList.toggle('shownotes');
  else if (k === 'l' || k === 'L') { window.__lowChecked = true; setLow(!lowPower); }
  else if (k === 's' || k === 'S') document.body.classList.toggle('spot');
  else if (k === '?' || k === '/' || k === 'h' || k === 'H') document.body.classList.toggle('help');
  else if (k === 'Escape') document.body.classList.remove('help', 'spot', 'shownotes');
  else if (k === 'p' || k === 'P') openPresenter();
}
window.__deckKey = onKey;
addEventListener('keydown', onKey);
stage.addEventListener('click', (e) => { if (window.__skip) { window.__skip(); return; } if (e.clientX < innerWidth * 0.25) go(cur - 1); else if (cur === total - 1) runCredits(); else go(cur + 1); });
// on-screen previous / next buttons (they never take keyboard focus, so Space can't double-advance)
const navBtn = (dir) => (e) => { e.stopPropagation(); if (window.__skip) { window.__skip(); return; } if (dir < 0) go(cur - 1); else if (cur === total - 1) runCredits(); else go(cur + 1); };
prevBtn.addEventListener('click', navBtn(-1)); nextBtn.addEventListener('click', navBtn(1));
function toggleFull() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); }
document.getElementById('fsbtn').addEventListener('click', (e) => { e.stopPropagation(); toggleFull(); });
document.addEventListener('fullscreenchange', () => document.documentElement.classList.toggle('fs', !!document.fullscreenElement));
{ const nb = document.getElementById('navbtns'); nb.addEventListener('mousedown', (e) => e.preventDefault()); nb.addEventListener('click', (e) => e.stopPropagation()); } // a click on the pill itself (or a disabled button) never reaches the stage's click-to-advance
let tx = null;
addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
addEventListener('touchend', (e) => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1)); tx = null; });
addEventListener('mousemove', (e) => { mouse.tx = (e.clientX / innerWidth - 0.5) * 2; mouse.ty = (e.clientY / innerHeight - 0.5) * 2; });
addEventListener('resize', fit);

// ---------- cinematic intro ----------
let introTl = null;
function runIntro() {
  return new Promise((resolve) => {
    const box = document.getElementById('intro'), inner = box.querySelector('.in'), flash = document.getElementById('flash');
    const cols = ['#2D5BFF', '#0AA5BA', '#4C9A2A', '#6B4CFF', '#F2541B', '#FFD23F', '#FF3D7F', '#FFFFFF', '#3FD6E6'];
    const st = box.querySelector('.streaks');
    const bars = Array.from({ length: 56 }, (_, i) => {
      const d = document.createElement('i');
      const w = 4 + Math.random() * 22;
      d.style.cssText = `left:${640 + (i / 55 - 0.5) * 520 + (Math.random() - 0.5) * 30 - w / 2}px;width:${w}px;background:linear-gradient(180deg,transparent,${cols[i % cols.length]} 30%,${cols[(i + 3) % cols.length]} 70%,transparent)`;
      st.appendChild(d); return d;
    });
    box.style.visibility = 'visible';
    let done = false;
    const finish = () => { if (done) return; done = true; box.remove(); document.getElementById('who').style.visibility = 'visible'; gsap.to(flash, { opacity: 0, duration: 0.6, ease: 'power2.out' }); runWho().then(resolve); };
    const cns = box.querySelectorAll('.cn'), letters = box.querySelectorAll('.num span');
    box.classList.add('inv');
    window.__skip = () => introTl && introTl.progress(1);
    introTl = gsap.timeline({ onComplete: finish })
      .from(cns, { x: (i) => (i % 2 ? 80 : -80), y: (i) => (i < 2 ? -60 : 60), opacity: 0, duration: 0.7, ease: 'expo.out', stagger: 0.06 })
      .from(letters, { yPercent: 120, opacity: 0, duration: 0.7, ease: 'expo.out', stagger: { amount: 0.8 } }, '<0.2')
      .from(box.querySelectorAll('.kick'), { opacity: 0, y: 12, duration: 0.6, ease: 'expo.out', stagger: 0.3 }, '<')
      .fromTo(box.querySelector('.tag'), { opacity: 0, letterSpacing: '1.0em' }, { opacity: 0.85, letterSpacing: '0.45em', duration: 0.9, ease: 'expo.out' }, '<0.4')
      .add(() => box.classList.remove('inv'), '+=0.5')
      .fromTo(box.querySelector('.wmbox'), { scale: 1.06 }, { scale: 1, duration: 0.4, ease: 'power3.out' }, '<')
      .to(box.querySelector('.num'), { scale: 1.1, textShadow: '0 0 60px rgba(120,150,255,.7), 0 0 140px rgba(255,80,140,.45)', duration: 1.0, ease: 'none' }, '<')
      .fromTo(bars, { scaleY: 0, opacity: 0 }, { scaleY: () => 0.5 + Math.random() * 0.7, opacity: 0.95, duration: 0.55, ease: 'power3.out', stagger: { each: 0.008, from: 'center' } }, '-=0.5')
      .to(box.querySelector('.wmbox'), { opacity: 0, scale: 1.6, filter: 'blur(10px)', duration: 0.6, ease: 'power2.in' }, '<0.25')
      .to(box.querySelector('.tag'), { opacity: 0, duration: 0.3 }, '<')
      .to(bars, { x: (i) => (i / 55 - 0.5) * 2200, scaleX: () => 2 + Math.random() * 6, scaleY: 1.4, duration: 1.0, ease: 'power3.in' }, '<0.1')
      .to(inner, { scale: 7, duration: 1.0, ease: 'power3.in' }, '<')
      .to(flash, { opacity: 1, duration: 0.18, ease: 'power2.in' }, '-=0.18');
  });
}
function runWho() {
  return new Promise((resolve) => {
    const who = document.getElementById('who'), tile = who.querySelector('.prof'), flash = document.getElementById('flash');
    let done = false;
    const go2 = () => {
      if (done) return; done = true; window.__skip = null;
      if (introTl) introTl.kill();
      introTl = gsap.timeline({ onComplete: () => { who.remove(); const cd = document.getElementById('cd'); if (cd) cd.remove(); gsap.to(flash, { opacity: 0, duration: 0.6, onComplete: () => flash.remove() }); titleReveal(); resolve(); } })
        .to(tile.querySelector('.av'), { scale: 0.94, duration: 0.1 })
        .to(tile.querySelector('.av'), { scale: 1, duration: 0.15 })
        .to(who.querySelectorAll('h1, .prof span'), { opacity: 0, duration: 0.2 }, '<')
        .to(tile.querySelector('.av'), { scale: 14, borderRadius: 0, duration: 0.6, ease: 'power3.in' })
        .to(flash, { opacity: 1, duration: 0.15 }, '-=0.15');
    };
    tile.addEventListener('click', go2);
    who._go = go2; window.__skip = go2;
    introTl = gsap.timeline({ onComplete: go2 })
      .fromTo(who.querySelector('h1'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out' })
      .fromTo(tile, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(1.8)' }, '<0.15')
      .add(() => tile.classList.add('hover'), '+=0.6')
      .to(tile, { scale: 1.08, duration: 0.35, ease: 'power2.out' }, '<')
      .to({}, { duration: 0.9 });
  });
}
function runCountdown() {
  return new Promise((resolve) => {
    const cd = document.getElementById('cd'), num = cd.querySelector('b'), fg = cd.querySelector('.fg'), flash = document.getElementById('flash');
    cd.style.visibility = 'visible';
    let done = false;
    const end = () => { if (done) return; done = true; window.__skip = null; tl.kill(); gsap.to(flash, { opacity: 1, duration: 0.15, onComplete: () => { cd.remove(); resolve(); } }); };
    window.__skip = end;
    const tl = gsap.timeline({ onComplete: end })
      .from(cd.querySelectorAll('.cdk, .cdh, .ring, .cda'), { y: 30, opacity: 0, duration: 0.6, ease: 'expo.out', stagger: 0.08 });
    [3, 2, 1].forEach((v, i) => {
      tl.add(() => { num.textContent = v; }, i === 0 ? '>' : '>')
        .fromTo(num, { scale: 1.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(2)' })
        .fromTo(fg, { strokeDashoffset: 553 }, { strokeDashoffset: 0, duration: 0.85, ease: 'none' }, '<')
        .to(num, { scale: 0.7, opacity: 0, duration: 0.2, ease: 'power2.in' }, '>-0.15');
    });
  });
}
function titleReveal() {
  window.__beam = !!botEl; bp.y = -200; bp.x = DOCK.x;
  go(0);
  if (botEl) setTimeout(() => { window.__beam = false; beamDrop(DOCK); }, 400);
  if (!renderer) return;
  const p = poseWorld(SLIDES[0].pose);
  gsap.killTweensOf(state);
  Object.assign(state, p, { ry: p.ry + Math.PI / 2 - 0.05, s: p.s * 1.05 });
  gsap.to(state, { ry: p.ry, s: p.s, duration: 2.8, ease: 'power2.inOut', delay: 0.3 });
  const bw = document.getElementById('bigword');
  gsap.fromTo(bw, { x: 900, opacity: 0 }, { x: -1500, opacity: 0.16, duration: 3.6, ease: 'power1.inOut', onComplete: () => gsap.to(bw, { opacity: 0, duration: 0.4 }) });
  gsap.to(bw, { opacity: 0, duration: 0.6, delay: 3.0 });
}

// ---------- live demos ----------
function stopNav(el) { ['click', 'mousedown', 'pointerdown', 'touchstart', 'keydown'].forEach((ev) => el.addEventListener(ev, (e) => e.stopPropagation())); }
document.querySelectorAll('.ui').forEach(stopNav);
// pH tester
document.querySelectorAll('.tester').forEach((tst) => {
  const slide = tst.closest('.slide'), pin = slide.querySelector('.pin'), verdict = tst.querySelector('.verdict');
  tst.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    const ph = +b.dataset.ph, ok = ph >= 6.5 && ph <= 8.5;
    tst.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    pin.querySelector('b').textContent = `${b.dataset.n} · ${ph}`;
    gsap.to(pin, { left: `${(ph / 14) * 100}%`, opacity: 1, duration: 0.9, ease: 'elastic.out(1,0.6)' });
    verdict.textContent = `pH ${ph} ${ok ? '✓ safe' : '✗ unsafe'}`;
    verdict.className = 'verdict ' + (ok ? 'ok' : 'bad');
    gsap.fromTo(verdict, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(3)' });
    say(ok ? 'safe!' : 'nope!', 1); squash('land');
  }));
});
// 20-second eye break
document.querySelectorAll('.eyebtn').forEach((btn) => {
  let running = null;
  btn.addEventListener('click', () => {
    if (running) return;
    const slide = btn.closest('.slide'), nums = slide.querySelectorAll('.cnt'), last = nums[nums.length - 1], label = btn.querySelector('.t');
    const o = { v: 20 };
    say('look far away!', 1.5);
    running = gsap.timeline({ onComplete: () => { running = null; label.textContent = 'done! eyes rested ✓'; last.textContent = '20'; confetti(btn.offsetLeft + btn.offsetWidth / 2, btn.offsetTop + btn.offsetHeight / 2, 60); say('done!', 1.2); setTimeout(() => (label.textContent = 'start a 20-second eye break'), 3000); gsap.set(btn.querySelector('.fill'), { scaleX: 0 }); } })
      .to(o, { v: 0, duration: 20, ease: 'none', onUpdate: () => { last.textContent = Math.ceil(o.v); label.textContent = `look 20 feet away… ${Math.ceil(o.v)}s`; } })
      .fromTo(btn.querySelector('.fill'), { scaleX: 0 }, { scaleX: 1, duration: 20, ease: 'none' }, 0);
  });
});
// never let focus scroll the fixed stage
document.addEventListener('scroll', (e) => { const t = e.target; if (t && t !== document && t.scrollTop !== undefined && (t.scrollTop || t.scrollLeft)) { t.scrollTop = 0; t.scrollLeft = 0; } }, true);
// looping process highlights
document.querySelectorAll('.steps').forEach((st) => {
  const steps = st.querySelectorAll('.step'), sl = st.querySelector('.sl');
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.8, delay: 2 });
  steps.forEach((s, i) => {
    tl.to(s.querySelector('.dot'), { backgroundColor: 'var(--acc)', color: '#fff', scale: 1.18, duration: 0.3, ease: 'back.out(3)' }, i * 0.9)
      .to(s.querySelector('span:last-child'), { color: 'var(--acc)', duration: 0.3 }, i * 0.9)
      .to(s.querySelector('.dot'), { backgroundColor: 'var(--bg)', color: 'var(--acc)', scale: 1, duration: 0.4 }, i * 0.9 + 0.75)
      .to(s.querySelector('span:last-child'), { color: 'var(--ink)', duration: 0.4 }, i * 0.9 + 0.75);
  });
});
document.querySelectorAll('.flow i').forEach((ar, i) => gsap.to(ar, { x: 8, duration: 0.6, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: i * 0.2 }));
// good vs bad posture toggle
document.querySelectorAll('.postbtn').forEach((btn) => {
  const slide = btn.closest('.slide');
  btn.addEventListener('click', () => {
    if (!office) return;
    const d = office.dyn, P = d.P; P.bad = !P.bad;
    const from = {}, to = P.bad ? d.POSE.bad : d.POSE.good;
    const cur0 = P.bad ? d.POSE.good : d.POSE.bad; Object.assign(from, cur0);
    gsap.to(from, { ...to, duration: 1.1, ease: P.bad ? 'power2.inOut' : 'back.out(1.6)', onUpdate: () => P.apply(from) });
    const c = new THREE.Color(P.bad ? '#f2c3bb' : '#eceae6'); gsap.to(P.skin.color, { r: c.r, g: c.g, b: c.b, duration: 0.8 });
    gsap.to(slide.querySelectorAll('.warn3d span'), { opacity: P.bad ? 1 : 0, x: P.bad ? 0 : -10, duration: 0.5, stagger: 0.1 });
    document.getElementById('pins3d').classList.toggle('bad', P.bad);
    btn.classList.toggle('bad', P.bad);
    btn.querySelector('.t').textContent = P.bad ? 'show good posture' : 'show bad posture';
    say(P.bad ? 'ouch!' : 'much better!', 1); squash('land');
  });
});
// AQI meter
document.querySelectorAll('.arange').forEach((rg) => {
  const out = rg.parentElement.querySelector('.aval');
  const bands = [[50, 'good', '#2e9d4b'], [100, 'satisfactory', '#8bbf2f'], [200, 'moderate', '#e6a817'], [300, 'poor', '#e8701a'], [400, 'very poor', '#d63b2f']];
  let last = '';
  const upd = () => {
    const v = +rg.value, b = bands.find((x) => v <= x[0]);
    out.textContent = `AQI ${v} · ${b[1]}`; out.style.color = b[2];
    if (b[1] !== last) { gsap.fromTo(out, { scale: 1.15 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' }); if (last) say(v > 200 ? 'cough!' : v > 100 ? 'hmm' : 'fresh!', 0.8); last = b[1]; }
  };
  rg.addEventListener('input', upd); upd();
});
// monitor height demo
document.querySelectorAll('.mrange').forEach((rg) => {
  const slide = rg.closest('.slide'), ang = slide.querySelector('.ang'), stat = slide.querySelector('.stat'), sight = slide.querySelector('.sight'), eyeline = slide.querySelector('.eyeline');
  const update = (anim = true) => {
    if (SLIDES[cur] !== SLIDES[slideEls.indexOf(slide)]) return;
    const v = +rg.value / 100;                         // -1 low … +1 high
    const cy = 420 - (v + 1) * 105;                    // screen centre y in px (420 … 210)
    const top = cy - (SH / 2) * 0.5 * PX;
    const angle = Math.round(Math.atan2(top + 20 - 292, 170) * 57.3);
    const ok = Math.abs(top - 292) < 16;
    ang.textContent = `neck angle ${Math.abs(angle)}° ${angle > 0 ? 'down' : angle < 0 ? 'up' : ''}`;
    stat.textContent = ok ? 'relaxed ✓' : angle > 0 ? 'neck strain: raise it' : 'too high: lower it';
    stat.className = 'stat ' + (ok ? 'ok' : 'bad');
    sight.setAttribute('y2', top + 8); eyeline.classList.toggle('ok', ok);
    gsap.to(state, { y: (H / 2 - cy) / PX, duration: anim ? 0.35 : 0, ease: 'power2.out', overwrite: 'auto' });
    if (ok && !rg._ok) { say('perfect!', 1); squash('land'); }
    rg._ok = ok;
  };
  rg.addEventListener('input', () => update());
  slide._demoInit = () => setTimeout(() => update(true), 1500);
});
// quiz
document.querySelectorAll('.quiz').forEach((qz) => {
  let i = 0, score = 0, lock = false;
  const qn = qz.querySelector('.qn'), qq = qz.querySelector('.qq'), qa = qz.querySelector('.qa'), res = qz.querySelector('.qres'), dots = qz.querySelectorAll('.qdots i');
  const render = () => {
    const Q = QUIZ[i]; lock = false;
    qn.textContent = `question ${i + 1} / ${QUIZ.length}`; qq.textContent = Q.q; res.textContent = '';
    dots.forEach((d, k) => d.className = k < i ? 'done' : k === i ? 'now' : '');
    qa.innerHTML = Q.a.map((t, k) => `<button data-k="${k}"><em>${'ABCD'[k]}</em>${t}</button>`).join('');
    gsap.fromTo(qq, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'expo.out' });
    gsap.fromTo(qa.children, { y: 24, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: 'back.out(2)', stagger: 0.06 });
    qa.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => pick(+b.dataset.k, b)));
  };
  const pick = (k, b) => {
    if (lock) return; lock = true;
    const Q = QUIZ[i], right = k === Q.c, btns = qa.querySelectorAll('button');
    btns[Q.c].classList.add('right');
    if (right) { score++; confetti(bp.x, bp.y - 20, 50); say('yes!', 1); bot({ state: 'working', face: 'mouth', pose: undefined }); setTimeout(() => bot({ state: 'default', face: 'mouth', pose: { yaw: -0.6, pitch: -0.1 } }), 1300); }
    else { b.classList.add('wrong'); gsap.fromTo(b, { x: -10 }, { x: 0, duration: 0.5, ease: 'elastic.out(1,0.25)' }); say('oops!', 1); squash('land'); }
    res.textContent = right ? 'correct!' : `answer: ${Q.a[Q.c]}`;
    res.className = 'qres ' + (right ? 'ok' : 'bad');
    setTimeout(() => {
      i++;
      if (i < QUIZ.length) render();
      else {
        dots.forEach((d) => d.className = 'done');
        qn.textContent = 'quiz complete'; qq.textContent = `you scored ${score} / ${QUIZ.length}`; qa.innerHTML = '';
        res.textContent = score === QUIZ.length ? 'perfect score! 🎉'.replace(' 🎉', '!') : 'great effort!'; res.className = 'qres ok';
        gsap.fromTo(qq, { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(2.5)' });
        confetti(640, 300, 120); confetti(bp.x, bp.y - 20, 60); say('yay!', 1.5);
        const again = document.createElement('button'); again.className = 'again'; again.textContent = 'play again';
        again.addEventListener('click', () => { i = 0; score = 0; again.remove(); render(); }); qa.appendChild(again);
      }
    }, 1700);
  };
  render();
});
// ---------- product-site polish ----------
const chapnav = document.getElementById('chapnav');
if (chapnav) {
  const firsts = SECTIONS.map((_, si) => SLIDES.findIndex((sl) => sl.sec === si)).map((v, si) => ({ si, v })).filter((o) => o.si > 0 && o.v >= 0);
  chapnav.innerHTML = firsts.map((o) => `<button data-go="${o.v}" data-sec="${o.si}"><i></i><span>${SECTIONS[o.si].name.split(' — ')[1]}</span></button>`).join('');
  stopNav(chapnav);
  chapnav.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => go(+b.dataset.go)));
}
function updateChapnav(n) {
  if (!chapnav) return;
  chapnav.querySelectorAll('button').forEach((b) => {
    const si = +b.dataset.sec, idx = SLIDES.map((sl, k) => (sl.sec === si ? k : -1)).filter((k) => k >= 0);
    const done = idx.filter((k) => k <= n).length / idx.length;
    b.classList.toggle('on', SLIDES[n].sec === si);
    b.querySelector('i').style.setProperty('--p', done);
  });
}
const ring = document.getElementById('cring');
let rx = 0, ry = 0, tx2 = 0, ty2 = 0;
addEventListener('mousemove', (e) => { tx2 = e.clientX; ty2 = e.clientY; if (ring) ring.style.opacity = 1; document.documentElement.style.setProperty('--sx', e.clientX + 'px'); document.documentElement.style.setProperty('--sy', e.clientY + 'px'); });
document.addEventListener('mouseover', (e) => { if (ring) ring.classList.toggle('big', !!e.target.closest('button, input, .prof')); });
(function ringLoop() {
  rx += (tx2 - rx) * 0.18; ry += (ty2 - ry) * 0.18;
  if (ring) ring.style.transform = `translate(${rx}px, ${ry}px)`;
  // depth parallax on slide content
  const sl = slideEls[cur]; if (sl && !gsap.isTweening(sl)) sl.style.translate = `${-mouse.x * 6}px ${-mouse.y * 4}px`;
  requestAnimationFrame(ringLoop);
})();
document.addEventListener('visibilitychange', () => { document.hidden ? gsap.globalTimeline.pause() : gsap.globalTimeline.resume(); });

// ---------- end credits ----------
let creditsOn = false;
function runCredits() {
  const c = document.getElementById('credits'); if (!c || creditsOn) return;
  creditsOn = true;
  const roll = c.querySelector('.roll'), up = c.querySelector('.upnext');
  c.style.visibility = 'visible';
  const h = roll.scrollHeight;
  const ctl = gsap.timeline()
    .fromTo(c, { opacity: 0 }, { opacity: 1, duration: 0.8 })
    .fromTo(roll, { y: 0 }, { y: -(h - 720 / 2 - 140), duration: 22, ease: 'none' }, 0.3)
    .to(up, { opacity: 1, duration: 0.6 }, 4)
    .fromTo(up.querySelector('circle'), { strokeDashoffset: 107 }, { strokeDashoffset: 0, duration: 18, ease: 'none' }, 4);
  window.__skip = () => { ctl.kill(); gsap.to(c, { opacity: 0, duration: 0.5, onComplete: () => { c.style.visibility = 'hidden'; creditsOn = false; } }); window.__skip = null; };
}

// ---------- boot ----------
(async () => {
  initOffice(); initGL(); fit();
  try { await Promise.all([document.fonts.load('300 104px Overpass'), document.fonts.load('500 22px "Overpass Mono"'), document.fonts.ready]); } catch (e) {}
  const start = Math.max(0, Math.min(total - 1, (parseInt(location.hash.slice(1)) || 1) - 1));
  if (renderer) { const p = poseWorld(SLIDES[start].pose); Object.assign(state, p, { y: p.y - 6, s: p.s * 0.4 }); }
  requestAnimationFrame(frame);
  const loader = document.getElementById('loader');
  const typed = document.getElementById('typed');
  const words = ['AIR', 'WATER', 'POSTURE', 'WORKSPACE'];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const playIntro = start === 0;
  if (playIntro) {
    for (const w of words) { for (let i = 1; i <= w.length; i++) { typed.textContent = w.slice(0, i); await wait(55); } await wait(w === 'WORKSPACE' ? 450 : 220); }
  } else await wait(400);
  gsap.to(loader, { opacity: 0, duration: 0.4, onComplete: () => loader.remove() });
  if (playIntro) await runIntro(); else go(start);
  const hint = document.getElementById('hint');
  gsap.to(hint, { opacity: 1, duration: 0.6, delay: 1.6 }); gsap.to(hint, { opacity: 0, duration: 0.8, delay: 6 });
})();
