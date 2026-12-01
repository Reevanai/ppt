import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// A small stylised office diorama. Units ≈ metres. Floor y = 0. Back wall z = -6, left wall x = -6.
export function buildOffice() {
  const scene = new THREE.Scene();
  const BG = new THREE.Color('#F4F2ED');
  scene.background = BG;
  scene.fog = new THREE.Fog(BG, 14, 30);

  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0, ...o });
  const plastic = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2, ...o });
  const fabric = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.9, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color('#ffffff') });
  const M = {
    wall: mat('#e7e0d5'), wall2: mat('#ddd5c9'), floor: mat('#dccbb3', { roughness: 0.6 }), trim: mat('#ffffff'),
    desk: mat('#efe9df', { roughness: 0.45 }), dark: plastic('#24262c'), metal: mat('#cdd0d6', { metalness: 0.85, roughness: 0.25 }),
    acc: new THREE.MeshPhysicalMaterial({ color: '#2D5BFF', roughness: 0.85, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ffffff') }), white: plastic('#fbfbfb'), green: mat('#5aa469'), green2: mat('#7cc28a'),
    wood: mat('#c49a6c'), water: new THREE.MeshPhysicalMaterial({ color: '#8fd0ff', transparent: true, opacity: 0.55, roughness: 0.05, clearcoat: 1 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.18, roughness: 0.05 }),
    yellow: mat('#f5c21b'), red: mat('#e0533d'), screen: new THREE.MeshBasicMaterial({ color: '#2D5BFF' }),
  };
  const dynAcc = [], swayList = [];
  const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0, parent = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); parent.add(o); return o; };
  const box = (w, h, d, m, x, y, z, r = 0.02, parent) => add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2)), m, x, y + h / 2, z, 0, 0, 0, parent);
  const cyl = (rt, rb, h, m, x, y, z, s = 32, parent) => add(new THREE.CylinderGeometry(rt, rb, h, s), m, x, y + h / 2, z, 0, 0, 0, parent);
  const sph = (r, m, x, y, z, parent) => add(new THREE.SphereGeometry(r, 24, 24), m, x, y, z, 0, 0, 0, parent);
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

  // ---- room shell ----
  const floorTex = canvasTex(1024, 1024, (x, w, h) => {
    const tones = ['#d8c3a5', '#d2bb9b', '#dcc8ab', '#cfb796', '#d6c09f'];
    const pw = 64;
    for (let c = 0; c < w / pw; c++) { let y = -((c * 173) % 300); while (y < h) { const len = 220 + ((c * 97 + y) % 260); x.fillStyle = tones[(c * 3 + Math.floor(y / 50)) % tones.length]; x.fillRect(c * pw, y, pw - 2, len - 2); for (let g = 0; g < 7; g++) { x.strokeStyle = 'rgba(120,90,55,.08)'; x.lineWidth = 1; x.beginPath(); const gx = c * pw + 6 + g * 8 + Math.sin(y + g) * 2; x.moveTo(gx, y); x.bezierCurveTo(gx + 3, y + len * 0.3, gx - 3, y + len * 0.6, gx + 1, y + len); x.stroke(); } x.fillStyle = 'rgba(90,65,40,.18)'; x.fillRect(c * pw, y + len - 2, pw - 2, 2); y += len; } x.fillStyle = 'rgba(90,65,40,.16)'; x.fillRect(c * pw + pw - 2, 0, 2, h); }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(3, 2.6); floorTex.anisotropy = 8;
  M.floor = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55 });
  add(new THREE.PlaneGeometry(14, 12), M.floor, 0, 0, -1, -Math.PI / 2);
  const wallTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * 0.025})`; x.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } });
  wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping; wallTex.repeat.set(6, 2);
  M.wall.map = wallTex; M.wall2.map = wallTex;
  box(14, 4.2, 0.2, M.wall, 0, 0, -6.1);
  box(0.2, 4.2, 12, M.wall2, -6.1, 0, -1);
  box(14, 0.14, 0.05, M.trim, 0, 0, -5.98); box(0.05, 0.14, 12, M.trim, -5.98, 0, -1);
  box(14, 0.04, 0.05, M.trim, 0, 2.6, -5.985); box(0.05, 0.04, 12, M.trim, -5.985, 2.6, -1);
  // rug
  const rug = add(new THREE.CircleGeometry(2.2, 64), fabric('#d9def0'), 1.2, 0.004, -2.6, -Math.PI / 2); rug.scale.set(1.2, 0.85, 1);
  const rugRing = add(new THREE.RingGeometry(2.0, 2.12, 96), M.acc, 1.2, 0.006, -2.6, -Math.PI / 2); rugRing.scale.set(1.2, 0.85, 1);

  // ---- window with blinds (back wall) ----
  const sky = canvasTex(512, 336, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#86c3ff'); g.addColorStop(0.65, '#dcefff'); g.addColorStop(1, '#f3f9ff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,.88)'; [[90, 64, 30], [300, 104, 24], [430, 52, 20], [205, 40, 16]].forEach(([cx, cy, r]) => { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.arc(cx + r * 0.9, cy + 6, r * 0.75, 0, 7); x.arc(cx - r * 0.8, cy + 8, r * 0.6, 0, 7); x.fill(); });
    let bx = -10; x.fillStyle = 'rgba(140,168,200,.5)'; while (bx < w) { const bw = 20 + ((bx * 7 + 700) % 30), bh = 50 + ((bx * 13 + 1300) % 90); x.fillRect(bx, h - 80 - bh, bw, bh + 80); bx += bw + 5; }
    x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 60; i++) x.fillRect((i * 37) % w, h - 100 - ((i * 53) % 110), 3, 4);
    for (let i = 0; i < 18; i++) { const tx = i * 31 + ((i * 11) % 9), ty = h - 34 - ((i * 17) % 22), r = 20 + ((i * 7) % 14); x.fillStyle = ['#5fa56f', '#4b8f5c', '#6db37b'][i % 3]; x.beginPath(); x.arc(tx, ty, r, 0, 7); x.fill(); }
    x.fillStyle = '#3f7a4e'; x.fillRect(0, h - 20, w, 20);
  });
  add(new THREE.PlaneGeometry(3.2, 2.1), new THREE.MeshBasicMaterial({ map: sky }), -2.6, 2.25, -5.99);
  [[-2.6, 3.33, 3.4, 0.12], [-2.6, 1.17, 3.4, 0.16]].forEach(([x, y, w, h]) => box(w, h, 0.2, M.trim, x, y - h / 2, -5.9));
  [-4.3, -2.6, -0.9].forEach((x) => box(0.1, 2.1, 0.18, M.trim, x, 1.2, -5.9));
  box(3.6, 0.05, 0.32, M.trim, -2.6, 1.08, -5.84, 0.02);
  add(new THREE.PlaneGeometry(3.2, 2.1), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, roughness: 0.02, metalness: 0.1, clearcoat: 1 }), -2.6, 2.25, -5.97);
  cyl(0.055, 0.045, 0.08, plastic('#d8cfc4'), -1.55, 1.13, -5.8, 24); for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, l = sph(0.022, M.green2, -1.55 + Math.cos(a) * 0.025, 1.23 + (i % 2) * 0.015, -5.8 + Math.sin(a) * 0.025); l.scale.set(0.7, 1.5, 0.7); l.rotation.set(Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5); }
  // right-hand wall: only its inside face renders, so the overview camera still sees into the room
  add(new THREE.PlaneGeometry(12, 4.2), M.wall, 7, 2.1, -1, 0, -Math.PI / 2, 0);
  add(new THREE.PlaneGeometry(12, 0.14), M.trim, 6.99, 0.07, -1, 0, -Math.PI / 2, 0);
  const blinds = new THREE.Group(); scene.add(blinds);
  for (let i = 0; i < 9; i++) box(3.2, 0.03, 0.12, M.white, -2.6, 3.2 - i * 0.1, -5.82, 0.01, blinds);
  box(3.3, 0.08, 0.14, M.white, -2.6, 3.25, -5.82);

  // ---- desk ----
  const oakTex = canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#e2cfb0'; x.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(150,110,65,${0.05 + Math.random() * 0.07})`; x.lineWidth = 1 + Math.random() * 1.5; x.beginPath(); const y0 = Math.random() * h; x.moveTo(0, y0); x.bezierCurveTo(w * 0.3, y0 + (Math.random() - 0.5) * 20, w * 0.6, y0 + (Math.random() - 0.5) * 20, w, y0 + (Math.random() - 0.5) * 10); x.stroke(); } });
  const oak = new THREE.MeshPhysicalMaterial({ map: oakTex, roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.3 });
  box(2.6, 0.045, 1.1, oak, 1, 0.745, -3.9, 0.02);
  box(2.62, 0.012, 1.12, M.white, 1, 0.735, -3.9, 0.006);
  [-0.15, 2.15].forEach((x) => { box(0.045, 0.7, 0.045, M.metal, x, 0.035, -3.48, 0.015); box(0.045, 0.7, 0.045, M.metal, x, 0.035, -4.32, 0.015); box(0.05, 0.035, 0.98, M.metal, x, 0.0, -3.9, 0.015); box(0.05, 0.03, 0.9, M.metal, x, 0.7, -3.9, 0.012); });
  box(2.3, 0.035, 0.035, M.metal, 1, 0.67, -4.3, 0.012);
  // desk monitor
  const dm = new THREE.Group(); dm.position.set(1, 0.79, -4.15); scene.add(dm);
  add(new RoundedBoxGeometry(1.02, 0.6, 0.035, 4, 0.02), M.dark, 0, 0.66, 0, 0, 0, 0, dm);
  add(new THREE.PlaneGeometry(0.98, 0.55), M.screen, 0, 0.665, 0.019, 0, 0, 0, dm);
  add(new RoundedBoxGeometry(0.5, 0.3, 0.05, 3, 0.04), M.metal, 0, 0.62, -0.035, 0, 0, 0, dm);
  const arm = add(new RoundedBoxGeometry(0.07, 0.42, 0.035, 3, 0.015), M.metal, 0, 0.24, -0.09, -0.32, 0, 0, dm);
  add(new THREE.CylinderGeometry(0.17, 0.18, 0.018, 48), M.metal, 0, 0.01, -0.05, 0, 0, 0, dm).scale.z = 0.75;
  // keyboard + mouse + doc holder + mug + headphones + small plant + laptop
  box(0.62, 0.025, 0.2, M.white, 0.95, 0.8, -3.65);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) box(0.045, 0.012, 0.045, M.dark, 0.71 + c * 0.053, 0.825, -3.71 + r * 0.055, 0.006);
  const mouse = add(new THREE.SphereGeometry(0.045, 16, 16), M.white, 1.42, 0.818, -3.65); mouse.scale.set(1, 0.5, 1.5);
  const doc = box(0.26, 0.34, 0.02, M.white, 0.25, 0.8, -3.95); doc.rotation.x = -0.25;
  cyl(0.045, 0.04, 0.11, M.acc, 1.85, 0.8, -3.6); const hnd = add(new THREE.TorusGeometry(0.03, 0.01, 8, 16), M.acc, 1.9, 0.86, -3.6); hnd.rotation.y = Math.PI / 2;
  const hp = new THREE.Group(); hp.position.set(1.75, 0.82, -4.1); scene.add(hp);
  add(new THREE.TorusGeometry(0.12, 0.015, 8, 24, Math.PI), M.dark, 0, 0.0, 0, 0, 0, 0, hp).rotation.x = -Math.PI / 2 + 0.3;
  [-0.12, 0.12].forEach((x) => { const c = add(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 20), M.acc, x, 0, 0, 0, 0, Math.PI / 2, hp); });
  cyl(0.07, 0.06, 0.12, M.white, 2.1, 0.8, -4.2); for (let i = 0; i < 5; i++) { const l = sph(0.06, M.green, 2.1 + Math.cos(i) * 0.05, 1.0 + (i % 2) * 0.04, -4.2 + Math.sin(i) * 0.05); l.scale.set(0.6, 1.4, 0.4); l.rotation.z = Math.cos(i) * 0.5; }
  const lap = new THREE.Group(); lap.position.set(-0.05, 0.8, -3.75); lap.rotation.y = 0.5; scene.add(lap);
  box(0.42, 0.02, 0.3, M.metal, 0, 0, 0, 0.01, lap);
  const lid = new THREE.Group(); lid.position.set(0, 0.012, -0.15); lid.rotation.x = -0.3; lap.add(lid);
  box(0.42, 0.3, 0.015, M.metal, 0, 0, 0, 0.01, lid); add(new THREE.PlaneGeometry(0.38, 0.26), M.screen, 0, 0.15, 0.009, 0, 0, 0, lid);
  // desk lamp (architect style)
  const lamp = new THREE.Group(); lamp.position.set(2.15, 0.79, -3.75); scene.add(lamp);
  add(new THREE.CylinderGeometry(0.1, 0.11, 0.025, 40), M.dark, 0, 0.012, 0, 0, 0, 0, lamp);
  sph(0.022, M.metal, 0, 0.035, 0, lamp);
  add(new THREE.CylinderGeometry(0.011, 0.011, 0.42), M.dark, 0.0, 0.23, -0.06, -0.3, 0, 0, lamp);
  sph(0.02, M.metal, 0, 0.43, -0.12, lamp);
  add(new THREE.CylinderGeometry(0.011, 0.011, 0.36), M.dark, -0.15, 0.5, -0.12, 0, 0, 1.15, lamp);
  sph(0.018, M.metal, -0.31, 0.57, -0.12, lamp);
  const shade = add(new THREE.ConeGeometry(0.1, 0.17, 40, 1, true), plastic('#2D5BFF', { side: THREE.DoubleSide }), -0.36, 0.53, -0.12, 0, 0, 2.5, lamp);
  dynAcc.push(shade.material);
  const bulb = sph(0.04, new THREE.MeshBasicMaterial({ color: '#fff4c2' }), -0.4, 0.49, -0.12, lamp);
  const glow = add(new THREE.CircleGeometry(0.26, 32), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.35, depthWrite: false }), -0.45, 0.003, -0.05, -Math.PI / 2, 0, 0, lamp);
  const lampLight = new THREE.PointLight('#fff1c9', 1.4, 3); lampLight.position.set(1.75, 1.25, -3.85); scene.add(lampLight);
  // under desk: PC tower, UPS, footrest
  box(0.22, 0.48, 0.48, M.dark, 1.95, 0, -4.05, 0.02); box(0.01, 0.4, 0.02, M.acc, 1.839, 0.04, -3.82);
  box(0.3, 0.2, 0.36, mat('#3b3e47'), 1.55, 0, -4.15, 0.02); add(new THREE.PlaneGeometry(0.12, 0.06), new THREE.MeshBasicMaterial({ color: '#7dff9c' }), 1.55, 0.13, -3.969);
  const foot = box(0.5, 0.08, 0.32, M.dark, 0.95, 0, -3.55, 0.02); foot.rotation.x = 0.25; foot.position.y = 0.08;
  // ---- office chair ----
  const chair = new THREE.Group(); chair.position.set(1, 0, -2.75); chair.rotation.y = Math.PI + 0.15; scene.add(chair);
  add(new RoundedBoxGeometry(0.56, 0.1, 0.52, 5, 0.05), M.acc, 0, 0.5, 0, 0, 0, 0, chair);
  add(new RoundedBoxGeometry(0.5, 0.03, 0.46, 3, 0.012), M.dark, 0, 0.44, 0, 0, 0, 0, chair);
  const bk = new THREE.Group(); bk.position.set(0, 0.6, -0.27); bk.rotation.x = -0.14; chair.add(bk);
  add(new RoundedBoxGeometry(0.52, 0.56, 0.08, 5, 0.05), M.acc, 0, 0.32, 0, 0, 0, 0, bk);
  add(new RoundedBoxGeometry(0.34, 0.14, 0.07, 4, 0.04), M.acc, 0, 0.72, 0.0, 0, 0, 0, bk);
  add(new RoundedBoxGeometry(0.06, 0.12, 0.04, 2, 0.015), M.dark, 0, 0.62, -0.02, 0, 0, 0, bk);
  add(new RoundedBoxGeometry(0.42, 0.06, 0.03, 2, 0.015), M.dark, 0, 0.12, -0.05, 0, 0, 0, bk);
  add(new RoundedBoxGeometry(0.06, 0.3, 0.04, 2, 0.015), M.dark, 0, -0.02, 0.02, 0.4, 0, 0, bk);
  cyl(0.032, 0.032, 0.2, M.metal, 0, 0.24, 0, 24, chair); cyl(0.045, 0.045, 0.16, M.dark, 0, 0.1, 0, 24, chair);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const leg = add(new RoundedBoxGeometry(0.32, 0.035, 0.055, 2, 0.015), M.dark, Math.cos(a) * 0.17, 0.085, Math.sin(a) * 0.17, 0, -a, -0.08, chair);
    const w = add(new THREE.SphereGeometry(0.035, 16, 12), M.dark, Math.cos(a) * 0.32, 0.036, Math.sin(a) * 0.32, 0, 0, 0, chair); w.scale.set(1, 1, 0.7);
  }
  [-0.31, 0.31].forEach((x) => { add(new RoundedBoxGeometry(0.035, 0.22, 0.035, 2, 0.012), M.dark, x, 0.64, -0.04, 0, 0, 0, chair); add(new RoundedBoxGeometry(0.07, 0.035, 0.3, 3, 0.015), M.dark, x, 0.76, -0.02, 0, 0, 0, chair); });

  // ---- air purifier near window ----
  const pur = new THREE.Group(); pur.position.set(-4.7, 0, -5.2); scene.add(pur);
  add(new RoundedBoxGeometry(0.5, 1.1, 0.5, 3, 0.12), mat('#9fb0c8', { roughness: 0.35 }), 0, 0.55, 0, 0, 0, 0, pur);
  for (let i = 0; i < 3; i++) add(new THREE.TorusGeometry(0.12 - i * 0.035, 0.008, 8, 32), M.dark, 0, 1.005, 0, -Math.PI / 2, 0, 0, pur);
  for (let i = 0; i < 9; i++) add(new RoundedBoxGeometry(0.018, 0.5, 0.01, 1, 0.004), M.dark, -0.16 + i * 0.04, 0.42, 0.252, 0, 0, 0, pur);
  const pring = add(new THREE.TorusGeometry(0.05, 0.008, 8, 32), new THREE.MeshBasicMaterial({ color: '#4fd1ff' }), 0, 0.88, 0.253, 0, 0, 0, pur);
  const airParticles = new THREE.Group(); pur.add(airParticles);
  for (let i = 0; i < 18; i++) { const p = sph(0.02, new THREE.MeshBasicMaterial({ color: '#9fd0ff', transparent: true, opacity: 0.7 }), (Math.random() - 0.5) * 0.3, 1.05 + Math.random() * 0.9, (Math.random() - 0.5) * 0.3, airParticles); p.userData.v = 0.2 + Math.random() * 0.3; }

  // ---- water cooler ----
  const wc = new THREE.Group(); wc.position.set(-5.2, 0, -2.2); scene.add(wc);
  add(new RoundedBoxGeometry(0.46, 1.0, 0.46, 2, 0.05), mat('#d9e2ee', { roughness: 0.35 }), 0, 0.5, 0, 0, 0, 0, wc);
  add(new THREE.CylinderGeometry(0.2, 0.2, 0.56, 32), new THREE.MeshPhysicalMaterial({ color: '#3fa2f0', transparent: true, opacity: 0.75, roughness: 0.05, clearcoat: 1 }), 0, 1.3, 0, 0, 0, 0, wc);
  add(new THREE.CylinderGeometry(0.06, 0.17, 0.08, 32), M.water, 0, 1.03, 0, 0, 0, 0, wc);
  [-0.07, 0.07].forEach((x, i) => box(0.05, 0.06, 0.04, i ? M.red : M.acc, x, 0.7, 0.23, 0.01, wc));
  add(new RoundedBoxGeometry(0.3, 0.025, 0.12, 2, 0.01), M.dark, 0, 0.6, 0.24, 0, 0, 0, wc);
  add(new THREE.CylinderGeometry(0.035, 0.035, 0.32, 20), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, roughness: 0.1 }), 0.26, 0.55, 0.05, 0, 0, 0, wc);
  add(new THREE.CylinderGeometry(0.04, 0.032, 0.08, 20), M.white, 0.08, 0.66, 0.24, 0, 0, 0, wc);

  // ---- shelf + bin (cleanliness) ----
  const shelf = new THREE.Group(); shelf.position.set(-5.8, 0, 0.2); shelf.rotation.y = Math.PI / 2; scene.add(shelf);
  [0, 0.6, 1.2, 1.8].forEach((y) => box(1.6, 0.04, 0.35, M.desk, 0, y + 0.3, 0, 0.01, shelf));
  [-0.79, 0.79].forEach((x) => box(0.04, 1.9, 0.35, M.desk, x, 0.3, 0, 0.01, shelf));
  const bcol = ['#2D5BFF', '#0AA5BA', '#F2541B', '#6B4CFF', '#4C9A2A', '#f5c21b'];
  [0.34, 0.94, 1.54].forEach((y, r) => { let x = -0.7; for (let i = 0; i < 9; i++) { const w = 0.06 + ((i * 7 + r) % 3) * 0.02; if (x + w > 0.7) break; box(w, 0.22 + ((i + r) % 3) * 0.04, 0.24, mat(bcol[(i + r) % 6]), x + w / 2, y, 0, 0.005, shelf); x += w + 0.015; } });
  box(0.36, 0.26, 0.26, M.white, 0.5, 2.14, 0, 0.03, shelf);
  const bin = new THREE.Group(); bin.position.set(-0.6, 0, -5.4); scene.add(bin);
  add(new THREE.CylinderGeometry(0.2, 0.16, 0.42, 32, 1, true), M.acc, 0, 0.21, 0, 0, 0, 0, bin).material.side = THREE.DoubleSide;
  add(new THREE.CircleGeometry(0.16, 32), M.acc, 0, 0.01, 0, -Math.PI / 2, 0, 0, bin);

  // ---- plant corner (stress / fresh air) ----
  const plant = new THREE.Group(); plant.position.set(5.0, 0, -5.1); scene.add(plant);
  add(new THREE.CylinderGeometry(0.32, 0.25, 0.55, 48), plastic('#f4f1ec'), 0, 0.275, 0, 0, 0, 0, plant);
  add(new THREE.TorusGeometry(0.32, 0.025, 12, 48), plastic('#f4f1ec'), 0, 0.55, 0, Math.PI / 2, 0, 0, plant);
  add(new THREE.CircleGeometry(0.3, 32), mat('#5b4334'), 0, 0.53, 0, -Math.PI / 2, 0, 0, plant);
  const leafShape = new THREE.Shape(); leafShape.moveTo(0, 0); leafShape.bezierCurveTo(0.12, 0.12, 0.1, 0.38, 0, 0.5); leafShape.bezierCurveTo(-0.1, 0.38, -0.12, 0.12, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 12);
  const leafM1 = new THREE.MeshStandardMaterial({ color: '#4f9e63', roughness: 0.55, side: THREE.DoubleSide }), leafM2 = new THREE.MeshStandardMaterial({ color: '#6dbb7d', roughness: 0.55, side: THREE.DoubleSide });
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 * 2.2, hgt = 0.6 + (i % 5) * 0.16, tilt = 0.35 + (i % 3) * 0.2;
    const stem = new THREE.Group(); stem.position.set(0, 0.55, 0); stem.rotation.set(0, a, 0); plant.add(stem); swayList.push(stem);
    add(new THREE.CylinderGeometry(0.006, 0.008, hgt), mat('#3f7d4c'), Math.sin(tilt) * hgt * 0.5, hgt / 2, 0, 0, 0, -tilt, stem);
    const lf = add(leafGeo, i % 2 ? leafM1 : leafM2, Math.sin(tilt) * hgt, hgt * Math.cos(tilt * 0.6), 0, 0.3, Math.PI / 2, -tilt - 0.4, stem); lf.scale.setScalar(0.9 + (i % 4) * 0.12);
  }
  // armchair + side table near plant
  const ac = new THREE.Group(); ac.position.set(4.2, 0, -4.0); scene.add(ac);
  const acF = fabric('#cfd6ec');
  add(new RoundedBoxGeometry(0.95, 0.22, 0.8, 4, 0.06), acF, 0, 0.3, 0, 0, 0, 0, ac);
  add(new RoundedBoxGeometry(0.78, 0.14, 0.66, 5, 0.06), fabric('#dbe1f3'), 0, 0.47, 0.04, 0, 0, 0, ac);
  add(new RoundedBoxGeometry(0.95, 0.6, 0.18, 5, 0.08), acF, 0, 0.6, -0.33, -0.1, 0, 0, ac);
  [-0.44, 0.44].forEach((x) => add(new RoundedBoxGeometry(0.14, 0.42, 0.78, 4, 0.06), acF, x, 0.45, 0, 0, 0, 0, ac));
  [[-0.4, -0.32], [0.4, -0.32], [-0.4, 0.32], [0.4, 0.32]].forEach(([x, z]) => add(new THREE.CylinderGeometry(0.025, 0.018, 0.2, 12), M.wood, x, 0.1, z, 0, 0, 0, ac));
  cyl(0.22, 0.22, 0.03, oak, 3.3, 0.5, -4.3, 48); cyl(0.015, 0.015, 0.5, M.dark, 3.3, 0, -4.3); cyl(0.12, 0.12, 0.012, M.dark, 3.3, 0, -4.3);
  cyl(0.05, 0.045, 0.1, M.white, 3.3, 0.53, -4.3);
  // ---- wall clock + poster ----
  const clock = new THREE.Group(); clock.position.set(3.2, 2.9, -5.98); scene.add(clock);
  add(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 48), M.white, 0, 0, 0, Math.PI / 2, 0, 0, clock);
  add(new THREE.TorusGeometry(0.34, 0.025, 8, 48), M.acc, 0, 0, 0.03, 0, 0, 0, clock);
  const hh = box(0.02, 0.17, 0.01, M.dark, 0, 0, 0.04, 0.005, clock), mh = box(0.015, 0.25, 0.01, M.dark, 0, 0, 0.05, 0.005, clock);
  const posterTex = canvasTex(256, 340, (x, w, h) => { x.fillStyle = '#2D5BFF'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '700 40px sans-serif'; ['breathe.', 'move.', 'rest.'].forEach((t, i) => x.fillText(t, 26, 90 + i * 70)); x.font = '500 16px monospace'; x.fillText('20 · 20 · 20', 26, 310); });
  const poster = add(new THREE.PlaneGeometry(0.8, 1.06), new THREE.MeshBasicMaterial({ map: posterTex }), 5.95 - 1.6, 2.1, -5.98);
  // ---- floor cables with hazard tape (cords) ----
  const cablePath = new THREE.CatmullRomCurve3([new THREE.Vector3(1.95, 0.15, -4.3), new THREE.Vector3(2.4, 0.02, -3.6), new THREE.Vector3(3.2, 0.02, -2.9), new THREE.Vector3(4.6, 0.02, -2.6), new THREE.Vector3(5.84, 0.04, -2.6)]);
  add(new THREE.TubeGeometry(cablePath, 60, 0.018, 8), M.dark, 0, 0, 0);
  box(0.26, 0.045, 0.26, M.white, 5.95, 0, -2.6, 0.02); box(0.07, 0.05, 0.05, M.dark, 5.9, 0.04, -2.6, 0.012); add(new THREE.PlaneGeometry(0.04, 0.04), new THREE.MeshBasicMaterial({ color: '#ff8a3d' }), 6.02, 0.047, -2.52, -Math.PI / 2);
  const tape = canvasTex(256, 32, (x, w, h) => { for (let i = -2; i < 20; i++) { x.fillStyle = i % 2 ? '#111' : '#f5c21b'; x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16 + 16, 0); x.lineTo(i * 16, h); x.lineTo(i * 16 - 16, h); x.fill(); } });
  tape.wrapS = THREE.RepeatWrapping; tape.repeat.set(2, 1);
  add(new THREE.PlaneGeometry(1.2, 0.14), new THREE.MeshStandardMaterial({ map: tape, roughness: 0.6 }), 3.4, 0.008, -2.85, -Math.PI / 2, 0, -0.35);
  // ceiling light panels (glow on floor)
  [[-1, -2.5], [2.5, -2.5]].forEach(([x, z]) => { const g = add(new THREE.CircleGeometry(1.4, 40), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.25 }), x, 0.006, z, -Math.PI / 2); });

  // ---- polish pass 2: desk details ----
  box(0.6, 0.02, 0.075, plastic('#3a3d46', { roughness: 0.6 }), 0.95, 0.79, -3.5, 0.01);
  box(0.27, 0.005, 0.23, mat('#2b2e36', { roughness: 0.9 }), 1.42, 0.79, -3.65, 0.004);
  const nb = box(0.2, 0.014, 0.27, M.acc, 0.42, 0.79, -3.55, 0.006); nb.rotation.y = 0.22;
  box(0.19, 0.004, 0.26, M.white, 0.42, 0.804, -3.55, 0.002).rotation.y = 0.22;
  add(new THREE.CylinderGeometry(0.006, 0.006, 0.15, 12), M.dark, 0.44, 0.815, -3.53, 0, 0.6, Math.PI / 2);
  cyl(0.04, 0.035, 0.1, M.dark, 0.35, 0.79, -4.3, 24);
  [['#2D5BFF', -0.012, 0.1], ['#e0533d', 0.012, -0.08], ['#f5c21b', 0, 0.02]].forEach(([c, dx, t]) => add(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 10), mat(c), 0.35 + dx, 0.92, -4.3 + dx, t, 0, t));
  const ph = box(0.075, 0.009, 0.155, M.dark, 1.62, 0.79, -3.86, 0.008); ph.rotation.y = -0.3;
  add(new THREE.PlaneGeometry(0.065, 0.14), new THREE.MeshPhysicalMaterial({ color: '#141a2e', roughness: 0.05, clearcoat: 1 }), 1.62, 0.8, -3.86, -Math.PI / 2, 0, -0.3);
  [[0.475, 0.83, '#ffe066', 0.08], [0.475, 0.75, '#ff9ec4', -0.06]].forEach(([lx, ly, c, rz]) => add(new THREE.PlaneGeometry(0.075, 0.075), mat(c, { side: THREE.DoubleSide }), lx, ly, 0.021, 0, 0, rz, dm));
  add(new THREE.PlaneGeometry(1.0, 0.36), new THREE.MeshBasicMaterial({ color: '#c3d3ff', transparent: true, opacity: 0.16, depthWrite: false }), 1, 0.792, -3.97, -Math.PI / 2);
  // surge protector under the desk
  box(0.44, 0.045, 0.09, M.white, 1.15, 0, -4.38, 0.015);
  [0.98, 1.1, 1.22].forEach((x) => cyl(0.014, 0.014, 0.004, M.dark, x, 0.045, -4.38, 12));
  box(0.05, 0.05, 0.04, M.dark, 1.1, 0.045, -4.38, 0.01);
  add(new THREE.PlaneGeometry(0.05, 0.03), new THREE.MeshBasicMaterial({ color: '#ff8a3d' }), 1.34, 0.046, -4.38, -Math.PI / 2);
  // wall sockets
  [[0.15, 0.3], [2.6, 0.3]].forEach(([x, y]) => { box(0.12, 0.08, 0.012, M.white, x, y, -5.99, 0.01); [-0.025, 0.025].forEach((dx) => add(new THREE.CircleGeometry(0.008, 12), M.dark, x + dx, y + 0.04, -5.983)); });

  // ---- polish pass 2: walls with chapter-related items ----
  const hand = (sz) => `600 ${sz}px "Segoe Print","Comic Sans MS","Bradley Hand",cursive`;
  const corkTex = canvasTex(768, 448, (x, w, h) => {
    x.fillStyle = '#c99b66'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${90 + (i % 60)},${60 + (i % 40)},30,${0.08 + (i % 5) * 0.02})`; x.fillRect((i * 97) % w, (i * 61) % h, 2, 2); }
    const notes = [[40, 40, '#ffe066', 'drink\nwater'], [210, 60, '#9ee6c3', 'stretch\nevery hour'], [390, 36, '#ffb3c7', '20 · 20 · 20'], [560, 70, '#a8c8ff', 'lumbar\nsupport ✓'], [120, 230, '#ffffff', 'eye level\nmonitor'], [330, 240, '#ffd59e', 'tidy desk\n= safe desk'], [520, 250, '#e3d4ff', 'unplug\nbefore fixing']];
    notes.forEach(([nx, ny, c, tx], i) => { x.save(); x.translate(nx + 75, ny + 75); x.rotate(((i % 3) - 1) * 0.06); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(-71, -67, 150, 150); x.fillStyle = c; x.fillRect(-75, -75, 150, 150); x.fillStyle = '#2a2c33'; x.font = hand(24); tx.split('\n').forEach((ln, k) => x.fillText(ln, -62, -25 + k * 32)); x.fillStyle = ['#e0533d', '#2D5BFF', '#2e9d4b'][i % 3]; x.beginPath(); x.arc(0, -62, 8, 0, 7); x.fill(); x.restore(); });
  });
  add(new THREE.PlaneGeometry(1.25, 0.73), new THREE.MeshStandardMaterial({ map: corkTex, roughness: 0.9 }), 1.0, 2.1, -5.982);
  [[1.0, 2.48, 1.31, 0.035], [1.0, 1.72, 1.31, 0.035]].forEach(([x, y, w, h]) => box(w, h, 0.03, M.wood, x, y - h / 2, -5.975, 0.008));
  [0.36, 1.64].forEach((x) => box(0.035, 0.8, 0.03, M.wood, x, 1.7, -5.975, 0.008));
  // AC unit (fresh air) high on the back wall
  const acu = new THREE.Group(); acu.position.set(1.0, 3.45, -5.86); scene.add(acu);
  add(new RoundedBoxGeometry(1.05, 0.32, 0.24, 4, 0.06), plastic('#fafafa'), 0, 0, 0, 0, 0, 0, acu);
  add(new RoundedBoxGeometry(0.95, 0.025, 0.02, 2, 0.008), M.dark, 0, -0.11, 0.115, 0, 0, 0, acu);
  add(new THREE.PlaneGeometry(0.06, 0.02), new THREE.MeshBasicMaterial({ color: '#4fd1ff' }), 0.42, 0.06, 0.121, 0, 0, 0, acu);
  // whiteboard with the chapter checklist (left wall)
  const wbTex = canvasTex(1024, 600, (x, w, h) => {
    x.fillStyle = '#fbfcfd'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#2D5BFF'; x.font = hand(58); x.fillText('workplace quality', 60, 100);
    x.strokeStyle = '#2D5BFF'; x.lineWidth = 5; x.beginPath(); x.moveTo(60, 120); x.quadraticCurveTo(320, 135, 600, 118); x.stroke();
    [['clean air & water', '#2e9d4b'], ['ergonomic setup', '#2e9d4b'], ['regular breaks', '#2e9d4b'], ['safe cords & power', '#e0533d']].forEach(([tx, c], i) => {
      const y = 205 + i * 92; x.strokeStyle = '#2a2c33'; x.lineWidth = 4; x.strokeRect(70, y - 42, 46, 46);
      x.strokeStyle = c; x.lineWidth = 7; x.beginPath(); x.moveTo(78, y - 20); x.lineTo(92, y - 4); x.lineTo(124, y - 52); x.stroke();
      x.fillStyle = '#2a2c33'; x.font = hand(44); x.fillText(tx, 150, y);
    });
    x.strokeStyle = '#e0533d'; x.lineWidth = 5; x.beginPath(); x.arc(840, 330, 92, 0, 7); x.stroke(); x.fillStyle = '#e0533d'; x.font = hand(64); x.fillText('14', 798, 352);
  });
  const wb = new THREE.Group(); wb.position.set(-5.97, 1.8, -3.9); wb.rotation.y = Math.PI / 2; scene.add(wb);
  add(new RoundedBoxGeometry(1.76, 1.06, 0.03, 2, 0.01), M.metal, 0, 0, 0, 0, 0, 0, wb);
  add(new THREE.PlaneGeometry(1.7, 1.0), new THREE.MeshPhysicalMaterial({ map: wbTex, roughness: 0.25, clearcoat: 0.6 }), 0, 0, 0.017, 0, 0, 0, wb);
  add(new RoundedBoxGeometry(1.2, 0.03, 0.07, 2, 0.01), M.metal, 0, -0.55, 0.04, 0, 0, 0, wb);
  [['#2D5BFF', -0.25], ['#e0533d', -0.12], ['#2a2c33', 0.02]].forEach(([c, dx]) => add(new THREE.CylinderGeometry(0.011, 0.011, 0.13, 12), mat(c), dx, -0.52, 0.045, 0, 0, Math.PI / 2, wb));
  // fire extinguisher + sign, first-aid kit
  const fe = new THREE.Group(); fe.position.set(-5.74, 0, -1.05); scene.add(fe);
  const feRed = plastic('#d7322a', { roughness: 0.25 });
  add(new THREE.CylinderGeometry(0.085, 0.085, 0.46, 32), feRed, 0, 0.27, 0, 0, 0, 0, fe);
  add(new THREE.SphereGeometry(0.085, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), feRed, 0, 0.5, 0, 0, 0, 0, fe);
  add(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 32), M.dark, 0, 0.02, 0, 0, 0, 0, fe);
  add(new THREE.CylinderGeometry(0.025, 0.03, 0.05, 16), M.metal, 0, 0.6, 0, 0, 0, 0, fe);
  add(new RoundedBoxGeometry(0.16, 0.022, 0.035, 2, 0.008), M.dark, 0.05, 0.64, 0, 0, 0, -0.25, fe);
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.02, 0.6, 0.02), new THREE.Vector3(0.1, 0.5, 0.09), new THREE.Vector3(0.11, 0.3, 0.09), new THREE.Vector3(0.1, 0.2, 0.08)]), 20, 0.012, 8), M.dark, 0, 0, 0, 0, 0, 0, fe);
  add(new THREE.PlaneGeometry(0.1, 0.12), new THREE.MeshStandardMaterial({ color: '#ffffff' }), 0, 0.3, 0.086, 0, 0, 0, fe);
  const signTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#d7322a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(128, 40); x.bezierCurveTo(190, 110, 180, 190, 128, 200); x.bezierCurveTo(70, 190, 70, 120, 110, 90); x.bezierCurveTo(105, 130, 130, 140, 128, 40); x.fill(); x.font = '700 28px sans-serif'; x.textAlign = 'center'; x.fillText('FIRE', 128, 240); });
  add(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: signTex }), -5.985, 1.25, -1.05, 0, Math.PI / 2, 0);
  const fa = new THREE.Group(); fa.position.set(-5.93, 1.55, -1.6); fa.rotation.y = Math.PI / 2; scene.add(fa);
  add(new RoundedBoxGeometry(0.36, 0.27, 0.1, 3, 0.03), plastic('#2e9d4b'), 0, 0, 0, 0, 0, 0, fa);
  add(new THREE.PlaneGeometry(0.035, 0.13), M.white, 0, 0, 0.051, 0, 0, 0, fa); add(new THREE.PlaneGeometry(0.13, 0.035), M.white, 0, 0, 0.051, 0, 0, 0, fa);
  add(new RoundedBoxGeometry(0.06, 0.03, 0.02, 2, 0.008), M.white, 0, 0.15, 0, 0, 0, 0, fa);
  // exit door near the front of the left wall
  const door = new THREE.Group(); door.position.set(-5.985, 0, 2.7); door.rotation.y = Math.PI / 2; scene.add(door);
  add(new RoundedBoxGeometry(0.96, 2.12, 0.05, 2, 0.01), oak, 0, 1.06, 0, 0, 0, 0, door);
  [[-0.53, 1.1, 0.08, 2.24], [0.53, 1.1, 0.08, 2.24], [0, 2.2, 1.14, 0.08]].forEach(([dx, y, w, h]) => add(new RoundedBoxGeometry(w, h, 0.07, 2, 0.01), M.trim, dx, y, 0, 0, 0, 0, door));
  add(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 16), M.metal, -0.38, 1.0, 0.045, Math.PI / 2, 0, 0, door);
  add(new RoundedBoxGeometry(0.15, 0.025, 0.025, 2, 0.008), M.metal, -0.32, 1.0, 0.075, 0, 0, 0, door);
  const exitTex = canvasTex(256, 96, (x, w, h) => { x.fillStyle = '#1f9d55'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '800 54px sans-serif'; x.textAlign = 'center'; x.fillText('EXIT', 150, 68); x.fillRect(30, 30, 10, 36); x.beginPath(); x.arc(52, 30, 9, 0, 7); x.fill(); x.fillRect(46, 42, 22, 8); });
  add(new RoundedBoxGeometry(0.44, 0.17, 0.06, 2, 0.01), M.white, 0, 2.42, 0.02, 0, 0, 0, door);
  add(new THREE.PlaneGeometry(0.4, 0.15), new THREE.MeshBasicMaterial({ map: exitTex }), 0, 2.42, 0.052, 0, 0, 0, door);
  box(0.06, 0.1, 0.012, M.white, -5.979, 1.25, 1.95, 0.01).rotation.y = Math.PI / 2;

  // ---- polish pass 2: dust motes in the sunlight ----
  const moteTex = canvasTex(64, 64, (x, w, h) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,250,235,1)'); g.addColorStop(1, 'rgba(255,250,235,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const MOTES = 80, mpos = new Float32Array(MOTES * 3), mseed = [];
  for (let i = 0; i < MOTES; i++) { mpos.set([-4 + Math.random() * 2.9, 0.4 + Math.random() * 2.6, -5.6 + Math.random() * 1.9], i * 3); mseed.push(Math.random() * 10); }
  const moteGeo = new THREE.BufferGeometry(); moteGeo.setAttribute('position', new THREE.BufferAttribute(mpos, 3));
  const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ map: moteTex, size: 0.035, transparent: true, opacity: 0.75, depthWrite: false, color: '#fff6e0' }));
  motes.userData.seed = mseed; motes.userData.base = mpos.slice(); scene.add(motes);

  // ---- 3D person (for the posture slide) ----
  const skin = new THREE.MeshPhysicalMaterial({ color: '#eceae6', roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.25 });
  const jointM = new THREE.MeshPhysicalMaterial({ color: '#2D5BFF', roughness: 0.3, clearcoat: 0.8 }); dynAcc.push(jointM);
  const cap = (r, len) => new THREE.CapsuleGeometry(r, len, 8, 16);
  const seg = (parent, r, len, dir = -1) => { const m = new THREE.Mesh(cap(r, len), skin); m.position.y = dir * (len / 2 + r * 0.2); parent.add(m); return m; };
  const joint = (parent, r, y = 0) => { const j = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), jointM); j.position.y = y; parent.add(j); return j; };
  const person = new THREE.Group(); person.position.set(1, 0, -3.05); person.visible = false; scene.add(person);
  const P = {};
  P.pelvis = new THREE.Group(); P.pelvis.position.set(0, 0.6, 0.05); person.add(P.pelvis);
  const hips = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.12, 0.2, 3, 0.05), skin); P.pelvis.add(hips);
  P.torso = new THREE.Group(); P.torso.position.y = 0.04; P.pelvis.add(P.torso);
  const chest = new THREE.Mesh(cap(0.14, 0.34), skin); chest.position.y = 0.3; chest.scale.set(1.15, 1, 0.8); P.torso.add(chest);
  P.neck = new THREE.Group(); P.neck.position.y = 0.6; P.torso.add(P.neck);
  joint(P.neck, 0.04);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 20), skin); head.position.y = 0.14; head.scale.set(0.92, 1.08, 1); P.neck.add(head);
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), jointM); visor.position.set(0, 0.15, -0.1); P.neck.add(visor);
  P.eye = visor;
  P.arms = [-1, 1].map((sx) => {
    const sh = new THREE.Group(); sh.position.set(sx * 0.2, 0.53, 0); P.torso.add(sh); joint(sh, 0.05);
    seg(sh, 0.045, 0.24);
    const el = new THREE.Group(); el.position.y = -0.31; sh.add(el); joint(el, 0.045);
    seg(el, 0.04, 0.24);
    const hand = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.1, 0.035, 2, 0.015), skin); hand.position.y = -0.36; el.add(hand);
    return { sh, el, hand };
  });
  P.legs = [-1, 1].map((sx) => {
    const hip = new THREE.Group(); hip.position.set(sx * 0.1, -0.02, 0); P.pelvis.add(hip); joint(hip, 0.06);
    seg(hip, 0.065, 0.32);
    const kn = new THREE.Group(); kn.position.y = -0.43; hip.add(kn); joint(kn, 0.055);
    seg(kn, 0.05, 0.34);
    const ft = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.06, 0.22, 2, 0.025), skin); ft.position.set(0, -0.45, -0.06); kn.add(ft);
    return { hip, kn, ft };
  });
  P.lumbar = new THREE.Object3D(); P.lumbar.position.set(0, 0.16, 0.12); P.torso.add(P.lumbar);
  const POSE = {
    good: { pz: 0.05, torso: 0.0, neck: 0.0, sh: 0.38, el: 1.95, hip: 1.57, kn: -1.5 },
    bad: { pz: 0.16, torso: -0.5, neck: -0.55, sh: 0.15, el: 1.45, hip: 1.32, kn: -0.75 },
  };
  P.apply = (p) => {
    P.pelvis.position.z = p.pz; P.torso.rotation.x = p.torso; P.neck.rotation.x = p.neck;
    P.arms.forEach((a) => { a.sh.rotation.x = p.sh; a.el.rotation.x = p.el; });
    P.legs.forEach((l) => { l.hip.rotation.x = p.hip; l.kn.rotation.x = p.kn; });
  };
  P.apply(POSE.good);
  P.skin = skin;

  // ---- premium: contact shadows, wall shading, sunlight ----
  const shTex = canvasTex(128, 128, (x, w, h) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(40,30,20,.45)'); g.addColorStop(1, 'rgba(40,30,20,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const shMat = new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false });
  [[1, -3.9, 3.2, 1.6], [1, -2.75, 1.0, 1.0], [-4.7, -5.2, 0.9, 0.9], [-5.2, -2.2, 0.9, 0.9], [5.0, -5.1, 1.1, 1.1], [4.2, -4.0, 1.4, 1.2], [-0.6, -5.4, 0.6, 0.6], [-5.6, 0.2, 0.8, 2.2], [3.3, -4.3, 0.6, 0.6]].forEach(([x, z, w, d]) => add(new THREE.PlaneGeometry(w, d), shMat, x, 0.003, z, -Math.PI / 2));
  const aoTex = canvasTex(8, 128, (x, w, h) => { const g = x.createLinearGradient(0, h, 0, 0); g.addColorStop(0, 'rgba(60,45,30,.22)'); g.addColorStop(1, 'rgba(60,45,30,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const aoMat = new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false });
  add(new THREE.PlaneGeometry(14, 1.2), aoMat, 0, 0.6, -5.99);
  add(new THREE.PlaneGeometry(12, 1.2), aoMat, -5.99, 0.6, -1, 0, Math.PI / 2);
  const cornerTex = canvasTex(128, 8, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(60,45,30,.18)'); g.addColorStop(1, 'rgba(60,45,30,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const cMat = new THREE.MeshBasicMaterial({ map: cornerTex, transparent: true, depthWrite: false });
  add(new THREE.PlaneGeometry(1.4, 4.2), cMat, -5.3, 2.1, -5.985);
  add(new THREE.PlaneGeometry(1.4, 4.2), cMat, -5.985, 2.1, -5.3, 0, Math.PI / 2);
  // sun patch with blind stripes on the floor
  const patch = canvasTex(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,248,225,0)'); g.addColorStop(0.5, 'rgba(255,248,225,.55)'); g.addColorStop(1, 'rgba(255,248,225,0)'); x.fillStyle = g; x.fillRect(0, i * 28 + 4, w, 16); } });
  const sunPatch = add(new THREE.PlaneGeometry(3.4, 2.6), new THREE.MeshBasicMaterial({ map: patch, transparent: true, depthWrite: false }), -2.1, 0.005, -4.0, -Math.PI / 2, 0, 0.25);
  // light shafts from the window
  const shaftTex = canvasTex(64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,250,232,.38)'); g.addColorStop(1, 'rgba(255,250,232,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); const g2 = x.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(255,255,255,1)'); x.globalCompositeOperation = 'destination-in'; const m = x.createLinearGradient(0, 0, w, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.5, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = m; x.fillRect(0, 0, w, h); });
  const shaftMat = new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const shafts = new THREE.Group(); scene.add(shafts);
  [-3.6, -2.6, -1.6].forEach((x, i) => { const p = add(new THREE.PlaneGeometry(0.8, 3.4), shaftMat, x + 0.3, 1.6, -4.9, -0.75, 0.2, 0.18, shafts); p.userData.ph = i; });

  // ---- lights ----
  scene.add(new THREE.HemisphereLight('#ffffff', '#d9cfc0', 1.25));
  const sun = new THREE.DirectionalLight('#fff3df', 1.4); sun.position.set(-3, 6, -1); scene.add(sun);
  const fill = new THREE.DirectionalLight('#dfe7ff', 0.5); fill.position.set(6, 4, 6); scene.add(fill);

  // ---- camera stations: [camera position, look-at target] ----
  const S = {
    overview: [[7.5, 6.2, 5.5], [0, 0.9, -2.8]],
    overview2: [[-3.5, 6.5, 6.5], [0.5, 0.8, -3]],
    desk: [[3.2, 2.1, -0.6], [1, 0.9, -3.9]],
    deskclose: [[1.6, 1.3, -2.45], [1.0, 1.05, -4.1]],
    keyboard: [[1.9, 1.35, -2.75], [0.95, 0.8, -3.7]],
    laptop: [[0.9, 1.4, -2.7], [-0.05, 0.85, -3.8]],
    lamp: [[3.0, 1.6, -2.4], [2.0, 1.15, -3.9]],
    chair: [[3.4, 1.7, -0.6], [1, 0.6, -2.9]],
    chairside: [[-0.9, 1.4, -2.0], [1, 0.7, -3.2]],
    posture: [[-3.3, 1.5, -2.6], [1.0, 0.95, -3.55]],
    under: [[2.9, 0.75, -1.9], [1.6, 0.25, -4.0]],
    cords: [[5.2, 1.9, -0.6], [3.4, 0.0, -3.0]],
    purifier: [[-2.7, 1.7, -2.3], [-4.7, 0.85, -5.2]],
    window: [[-0.8, 2.0, -1.4], [-2.6, 2.1, -6]],
    cooler: [[-2.8, 1.55, 0.5], [-5.2, 0.95, -2.2]],
    shelf: [[-2.6, 1.8, 2.6], [-5.8, 1.1, 0.2]],
    bin: [[0.4, 1.3, -3.6], [-0.6, 0.3, -5.4]],
    plant: [[2.2, 1.9, -0.6], [5.0, 1.0, -5.1]],
    clock: [[2.0, 2.4, -2.6], [3.2, 2.8, -6]],
  };
  const F = {
    desk: [1, 1.2, -4.1, 'your workstation'], deskclose: [1, 1.45, -4.1, 'monitor at eye level'], keyboard: [0.95, 0.86, -3.66, 'keyboard & mouse'],
    laptop: [-0.05, 1.0, -3.85, 'laptop'], lamp: [1.85, 1.42, -3.8, 'desk lamp'], chair: [1, 1.0, -2.75, 'office chair'], chairside: [1, 1.0, -2.75, 'office chair'],
    under: [1.6, 0.3, -3.9, 'footrest · PC · UPS'], cords: [3.4, 0.05, -2.85, 'cables & hazard tape'], purifier: [-4.7, 1.15, -5.2, 'air purifier'],
    window: [-2.6, 2.3, -5.9, 'window & blinds'], cooler: [-5.2, 1.6, -2.2, 'water cooler'], shelf: [-5.7, 1.6, 0.2, 'tidy storage'], bin: [-0.6, 0.45, -5.4, 'waste bin'],
    plant: [5.0, 1.3, -5.1, 'calm corner'], clock: [3.2, 2.9, -5.95, 'take regular breaks'],
  };
  const dyn = { motes, sway: swayList, person, P, POSE, monTop: new THREE.Vector3(1, 1.74, -4.15), shafts, sunPatch, focus: F, blinds, airParticles, hh, mh, chair, lampLight, accMats: [M.acc, ...dynAcc], screens: [M.screen], screenMat: M.screen };
  return { scene, stations: S, dyn };
}
