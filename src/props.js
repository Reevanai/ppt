import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Procedural workspace props. Each builder returns a Group roughly 2 units across, centred.
export function makeMats() {
  return {
    white: new THREE.MeshPhysicalMaterial({ color: '#f4f4f6', roughness: 0.35, clearcoat: 0.6 }),
    alu: new THREE.MeshPhysicalMaterial({ color: '#c9ccd3', metalness: 0.85, roughness: 0.3 }),
    dark: new THREE.MeshPhysicalMaterial({ color: '#1d1f24', roughness: 0.4, clearcoat: 0.5 }),
    acc: new THREE.MeshPhysicalMaterial({ color: '#2D5BFF', roughness: 0.25, clearcoat: 1 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#bfe8ff', roughness: 0.05, transmission: 0, transparent: true, opacity: 0.75, clearcoat: 1 }),
    green: new THREE.MeshPhysicalMaterial({ color: '#4caf50', roughness: 0.5 }),
    yellow: new THREE.MeshPhysicalMaterial({ color: '#f5c21b', roughness: 0.35, clearcoat: 0.6, emissive: '#f5c21b', emissiveIntensity: 0.25 }),
  };
}

const M = (g, m) => new THREE.Mesh(g, m);
const box = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2));
const cyl = (rt, rb, h, s = 32) => new THREE.CylinderGeometry(rt, rb, h, s);
const sph = (r, s = 32) => new THREE.SphereGeometry(r, s, s);

const B = {
  chair(m) {
    const g = new THREE.Group();
    const seat = M(box(1.3, 0.22, 1.2, 0.1), m.acc); seat.position.y = 0.1; g.add(seat);
    const back = M(box(1.2, 1.3, 0.2, 0.1), m.acc); back.position.set(0, 0.9, -0.55); back.rotation.x = -0.12; g.add(back);
    const post = M(cyl(0.07, 0.07, 0.8), m.alu); post.position.y = -0.4; g.add(post);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2, leg = M(box(0.75, 0.08, 0.12, 0.03), m.alu);
      leg.position.set(Math.cos(a) * 0.37, -0.82, Math.sin(a) * 0.37); leg.rotation.y = -a; g.add(leg);
      const w = M(sph(0.09, 16), m.dark); w.position.set(Math.cos(a) * 0.72, -0.92, Math.sin(a) * 0.72); g.add(w);
    }
    const arm1 = M(box(0.1, 0.1, 0.8, 0.04), m.dark); arm1.position.set(0.7, 0.45, 0); g.add(arm1);
    const arm2 = arm1.clone(); arm2.position.x = -0.7; g.add(arm2);
    return g;
  },
  keyboard(m) {
    const g = new THREE.Group();
    const base = M(box(2.4, 0.14, 0.9, 0.06), m.white); g.add(base);
    const kg = box(0.15, 0.08, 0.15, 0.03);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) {
      const k = M(kg, (r === 3 && c > 3 && c < 8) ? m.white : (r + c) % 7 === 0 ? m.acc : m.dark);
      k.position.set(-1.0 + c * 0.182, 0.1, -0.3 + r * 0.2); g.add(k);
    }
    const space = M(box(0.7, 0.08, 0.15, 0.03), m.dark); space.position.set(0, 0.1, 0.32); g.add(space);
    g.rotation.x = 0.5; return g;
  },
  mouse(m) {
    const g = new THREE.Group();
    const body = M(new THREE.CapsuleGeometry(0.42, 0.55, 8, 24), m.white); body.scale.set(1, 1, 0.55); body.rotation.x = Math.PI / 2; body.scale.set(1, 1, 0.5); g.add(body);
    const wheel = M(cyl(0.07, 0.07, 0.08, 16), m.acc); wheel.rotation.z = Math.PI / 2; wheel.position.set(0, 0.22, -0.3); g.add(wheel);
    const cable = M(new THREE.TorusGeometry(0.5, 0.025, 8, 40, Math.PI), m.dark); cable.position.set(0, 0, -0.95); cable.rotation.x = Math.PI / 2; g.add(cable);
    g.scale.setScalar(1.3); g.rotation.x = 0.6; return g;
  },
  droplet(m) {
    const pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30, a = t * Math.PI; pts.push(new THREE.Vector2(Math.sin(a) * (1 - t) ** 0.9 * 0.9 + 0.0001, -Math.cos(a) * 0.9 + t * 0.6)); }
    const g = new THREE.Group(); const d = M(new THREE.LatheGeometry(pts, 48), m.acc); d.rotation.z = Math.PI; d.position.y = 0.1; g.add(d);
    const hi = M(sph(0.12, 16), m.white); hi.position.set(-0.25, -0.1, 0.6); g.add(hi);
    return g;
  },
  molecule(m) {
    const g = new THREE.Group();
    const c = M(sph(0.42), m.dark); g.add(c);
    [[1, 0.2, 0], [-1, 0.2, 0]].forEach(([x, y, z]) => { const o = M(sph(0.34), m.acc); o.position.set(x, y, z); g.add(o); const b = M(cyl(0.07, 0.07, 1), m.alu); b.position.set(x / 2, y / 2, 0); b.rotation.z = Math.PI / 2 - Math.atan2(y, x); g.add(b); });
    const small = M(sph(0.2), m.white); small.position.set(0.6, 0.9, 0.3); g.add(small);
    const small2 = M(sph(0.16), m.white); small2.position.set(-0.7, -0.8, -0.2); g.add(small2);
    return g;
  },
  plant(m) {
    const g = new THREE.Group();
    const pot = M(cyl(0.55, 0.42, 0.8), m.white); pot.position.y = -0.6; g.add(pot);
    const rim = M(new THREE.TorusGeometry(0.55, 0.06, 12, 40), m.acc); rim.rotation.x = Math.PI / 2; rim.position.y = -0.2; g.add(rim);
    for (let i = 0; i < 7; i++) {
      const leaf = M(sph(0.32, 20), m.green); leaf.scale.set(0.45, 1.3, 0.2);
      const a = (i / 7) * Math.PI * 2; leaf.position.set(Math.cos(a) * 0.25, 0.4 + (i % 3) * 0.15, Math.sin(a) * 0.25);
      leaf.rotation.set(Math.sin(a) * 0.6, -a, Math.cos(a) * 0.6); g.add(leaf);
    }
    return g;
  },
  cone(m) {
    const g = new THREE.Group();
    const c = M(cyl(0.08, 0.6, 1.6, 40), m.acc); c.position.y = 0.1; g.add(c);
    [0.25, -0.2].forEach((y) => { const s = M(cyl(0.6 - (y + 0.7) * 0.32 + 0.02, 0.6 - (y + 0.6) * 0.32 + 0.02, 0.18, 40), m.white); s.position.y = y + 0.1; g.add(s); });
    const base = M(box(1.5, 0.14, 1.5, 0.05), m.dark); base.position.y = -0.75; g.add(base);
    return g;
  },
  dumbbell(m) {
    const g = new THREE.Group();
    const bar = M(cyl(0.08, 0.08, 2.0), m.alu); bar.rotation.z = Math.PI / 2; g.add(bar);
    [-0.75, 0.75].forEach((x) => { [0, 0.2].forEach((o) => { const p = M(cyl(0.45 - o, 0.45 - o, 0.16, 40), o ? m.dark : m.acc); p.rotation.z = Math.PI / 2; p.position.x = x + Math.sign(x) * o; g.add(p); }); });
    g.rotation.set(0.3, 0.4, 0.2); return g;
  },
  clock(m) {
    const g = new THREE.Group();
    const body = M(cyl(0.95, 0.95, 0.25, 48), m.acc); body.rotation.x = Math.PI / 2; g.add(body);
    const face = M(cyl(0.82, 0.82, 0.05, 48), m.white); face.rotation.x = Math.PI / 2; face.position.z = 0.13; g.add(face);
    for (let i = 0; i < 12; i++) { const t = M(box(0.04, 0.14, 0.03, 0.01), m.dark); const a = (i / 12) * Math.PI * 2; t.position.set(Math.sin(a) * 0.68, Math.cos(a) * 0.68, 0.17); t.rotation.z = -a; g.add(t); }
    const h1 = M(box(0.06, 0.45, 0.03, 0.01), m.dark); h1.position.set(0, 0.2, 0.19); g.add(h1);
    const h2 = M(box(0.04, 0.6, 0.03, 0.01), m.dark); h2.position.set(0.21, -0.08, 0.2); h2.rotation.z = -2.2; g.add(h2);
    [-0.55, 0.55].forEach((x) => { const bell = M(sph(0.28, 20), m.alu); bell.scale.y = 0.6; bell.position.set(x, 0.95, 0); bell.rotation.z = -x; g.add(bell); });
    return g;
  },
  eye(m) {
    const g = new THREE.Group();
    const ball = M(sph(0.9, 48), m.white); g.add(ball);
    const iris = M(cyl(0.42, 0.42, 0.06, 40), m.acc); iris.rotation.x = Math.PI / 2; iris.position.z = 0.82; g.add(iris);
    const pupil = M(cyl(0.2, 0.2, 0.08, 32), m.dark); pupil.rotation.x = Math.PI / 2; pupil.position.z = 0.86; g.add(pupil);
    const glint = M(sph(0.07, 12), m.white); glint.position.set(0.12, 0.12, 0.92); g.add(glint);
    return g;
  },
  glasses(m) {
    const g = new THREE.Group();
    [-0.55, 0.55].forEach((x) => { const r = M(new THREE.TorusGeometry(0.42, 0.06, 12, 40), m.dark); r.position.x = x; g.add(r); const l = M(cyl(0.4, 0.4, 0.02, 40), m.glass); l.rotation.x = Math.PI / 2; l.position.x = x; g.add(l); });
    const bridge = M(new THREE.TorusGeometry(0.14, 0.04, 8, 20, Math.PI), m.dark); bridge.position.y = 0.05; g.add(bridge);
    [-0.97, 0.97].forEach((x) => { const t = M(box(0.06, 0.06, 1.2, 0.02), m.acc); t.position.set(x, 0.1, -0.6); g.add(t); });
    g.rotation.y = 0.35; return g;
  },
  mug(m) {
    const g = new THREE.Group();
    const body = M(cyl(0.6, 0.55, 1.2, 40), m.acc); g.add(body);
    const coffee = M(cyl(0.54, 0.54, 0.05, 40), m.dark); coffee.position.y = 0.52; g.add(coffee);
    const handle = M(new THREE.TorusGeometry(0.33, 0.09, 12, 30), m.acc); handle.position.x = 0.62; g.add(handle);
    for (let i = 0; i < 3; i++) { const st = M(new THREE.TorusGeometry(0.12 + i * 0.03, 0.025, 8, 20, Math.PI), m.white); st.position.set(-0.15 + i * 0.15, 0.85 + i * 0.12, 0); st.rotation.z = i % 2 ? 0 : Math.PI; g.add(st); }
    return g;
  },
  laptop(m) {
    const g = new THREE.Group();
    const base = M(box(2.1, 0.09, 1.4, 0.05), m.alu); g.add(base);
    const kb = M(box(1.8, 0.02, 0.7, 0.01), m.dark); kb.position.set(0, 0.055, -0.15); g.add(kb);
    const lid = new THREE.Group(); lid.position.set(0, 0.04, -0.7); lid.rotation.x = -1.85;
    const panel = M(box(2.1, 1.4, 0.06, 0.05), m.alu); panel.position.y = 0.7; lid.add(panel);
    const scr = M(box(1.9, 1.2, 0.02, 0.02), m.acc); scr.position.set(0, 0.7, 0.035); lid.add(scr);
    g.add(lid); g.rotation.x = 0.35; g.position.y = -0.3; return g;
  },
  lamp(m) {
    const g = new THREE.Group();
    const bulb = M(sph(0.6, 40), m.yellow); bulb.position.y = 0.35; g.add(bulb);
    const neck = M(cyl(0.3, 0.32, 0.45, 32), m.alu); neck.position.y = -0.4; g.add(neck);
    for (let i = 0; i < 3; i++) { const r = M(new THREE.TorusGeometry(0.31, 0.03, 8, 30), m.dark); r.rotation.x = Math.PI / 2; r.position.y = -0.25 - i * 0.12; g.add(r); }
    const tip = M(cyl(0.12, 0.05, 0.12, 20), m.dark); tip.position.y = -0.7; g.add(tip);
    for (let i = 0; i < 8; i++) { const ray = M(box(0.05, 0.3, 0.05, 0.02), m.yellow); const a = (i / 8) * Math.PI * 2; ray.position.set(Math.cos(a) * 1.0, 0.35 + Math.sin(a) * 1.0, 0); ray.rotation.z = a - Math.PI / 2; g.add(ray); }
    return g;
  },
  headphones(m) {
    const g = new THREE.Group();
    const band = M(new THREE.TorusGeometry(0.85, 0.08, 12, 40, Math.PI), m.dark); band.position.y = 0.1; g.add(band);
    [-0.85, 0.85].forEach((x) => { const cup = M(cyl(0.38, 0.38, 0.3, 40), m.acc); cup.rotation.z = Math.PI / 2; cup.position.set(x, -0.15, 0); g.add(cup); const pad = M(new THREE.TorusGeometry(0.3, 0.08, 12, 30), m.dark); pad.rotation.y = Math.PI / 2; pad.position.set(x - Math.sign(x) * 0.17, -0.15, 0); g.add(pad); });
    g.rotation.y = 0.5; return g;
  },
  plug(m) {
    const g = new THREE.Group();
    const body = M(box(0.8, 1.0, 0.5, 0.15), m.white); g.add(body);
    [-0.18, 0.18].forEach((x) => { const p = M(box(0.08, 0.45, 0.04, 0.01), m.alu); p.position.set(x, 0.7, 0); g.add(p); });
    const earth = M(cyl(0.05, 0.05, 0.4, 12), m.alu); earth.position.set(0, 0.68, -0.12); g.add(earth);
    const cable = M(new THREE.TorusGeometry(0.6, 0.06, 10, 40, Math.PI * 1.3), m.acc); cable.position.set(0.6, -0.55, 0); cable.rotation.z = Math.PI * 0.9; g.add(cable);
    const bolt = M(box(0.12, 0.35, 0.03, 0.01), m.yellow); bolt.position.set(0, 0, 0.27); bolt.rotation.z = 0.4; g.add(bolt);
    return g;
  },
  bin(m) {
    const g = new THREE.Group();
    const b = M(cyl(0.6, 0.48, 1.3, 40, 1, true), m.acc); b.material = m.acc; g.add(b);
    const bottom = M(cyl(0.48, 0.48, 0.05, 40), m.acc); bottom.position.y = -0.65; g.add(bottom);
    const lid = M(cyl(0.65, 0.65, 0.12, 40), m.white); lid.position.y = 0.72; lid.rotation.z = 0.25; g.add(lid);
    const knob = M(box(0.3, 0.08, 0.1, 0.03), m.dark); knob.position.set(0.02, 0.84, 0); knob.rotation.z = 0.25; g.add(knob);
    const recycle = M(new THREE.TorusGeometry(0.22, 0.05, 8, 3), m.white); recycle.position.set(0, 0, 0.58); g.add(recycle);
    return g;
  },
};

export function buildProp(name, mats) {
  const g = (B[name] || B.plant)(mats);
  const wrap = new THREE.Group(); wrap.add(g);
  wrap.traverse((o) => { if (o.isMesh) o.material = o.material; });
  return wrap;
}
export const PROP_NAMES = Object.keys(B);
