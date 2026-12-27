import * as THREE from 'three';
import { arm, fabric, footwear, hand, leg, lantern, loft, neck, pivot, whip, type Whip } from './body';
import { FACES } from './faces';
import { createHead, curve } from './head';
import { disposeTree } from './kit';
import { canvasTexture, silhouette } from './textures';

export type ActorState = 'idle' | 'walk' | 'run' | 'dodge' | 'attack' | 'cast' | 'down';
export interface Actor {
  object: THREE.Group;
  animate(dt: number, s: { speed: number; state: ActorState }): void;
  dispose(): void;
}
export type Outfit = 'luc-phi' | 'ta-dao';

function put(parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const mesh = new THREE.Mesh(g, m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
const approach = (cur: number, to: number, k: number) => cur + (to - cur) * Math.min(1, k);
/** Nếp vải đổ dọc, sâu dần về gấu. */
const drape = (n: number, depth: number, top: number, bottom: number) => (a: number, y: number) => {
  const k = Math.min(1, Math.max(0, (top - y) / (top - bottom)));
  return depth * k * (Math.sin(a * n + Math.sin(y * 7) * 0.5) + 0.45 * Math.sin(a * (n * 2 - 3) + 1.7));
};

// y, nửa ngang, nửa dày, lệch z
const JACKET = [
  [-0.17, 0.202, 0.146, 0], [-0.10, 0.193, 0.139, 0], [0.00, 0.170, 0.121, 0], [0.08, 0.163, 0.115, 0.002], [0.20, 0.179, 0.124, 0.004], [0.32, 0.196, 0.127, 0.002],
  [0.39, 0.201, 0.114, -0.004], [0.440, 0.188, 0.099, -0.008], [0.467, 0.152, 0.083, -0.012], [0.488, 0.098, 0.071, -0.012], [0.505, 0.064, 0.062, -0.010],
];

function dressLucPhi(body: THREE.Object3D, torso: THREE.Object3D, skin: THREE.Material) {
  const coat = fabric(0x3a4560);
  const trim = fabric(0x171a22);
  const trousers = fabric(0x35322e);
  // Áo khoác cổ tàu, vạt dài qua hông
  put(torso, loft(JACKET, {
    rows: 60, seg: 64, square: 2.35,
    fold: (q, y) => drape(7, 0.004, 0.0, -0.17)(q, y) + 0.0022 * Math.sin(y * 85 + Math.sin(q * 2) * 2) * Math.exp(-(((y - 0.03) / 0.07) ** 2)) + 0.0025 * Math.sin(q * 5 + y * 22),
  }), coat);
  put(torso, loft([[0.485, 0.0675, 0.0665, -0.011], [0.51, 0.0630, 0.0640, -0.009], [0.538, 0.0610, 0.0630, -0.006], [0.541, 0.0580, 0.0600, -0.006]], { rows: 10, seg: 40, from: 0.13, to: 6.153 }), trim).material = (() => { const m = trim.clone(); m.side = THREE.DoubleSide; return m; })();
  // Nẹp áo và khuy vải
  const front = (y: number) => curve(JACKET, y, 2) + curve(JACKET, y, 3) + 0.0015;
  const plac = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, k) => { const y = -0.165 + k * 0.0555; return new THREE.Vector3(0.004, y, front(y) + 0.001); })), 40, 0.0035, 6);
  put(torso, plac, trim);
  for (let k = 0; k < 6; k++) {
    const y = -0.03 + k * 0.083;
    const f = put(torso, new THREE.CapsuleGeometry(0.0038, 0.05, 4, 8), trim, 0.004, y, front(y) + 0.004);
    f.rotation.z = Math.PI / 2;
    put(torso, new THREE.SphereGeometry(0.0078, 10, 8), trim, 0.004, y, front(y) + 0.008);
  }
  neck(torso, skin, 1.03);
  const legL = leg(body, trousers, 1);
  const legR = leg(body, trousers, -1);
  footwear(legL.tip, 0x121010, false);
  footwear(legR.tip, 0x121010, false);
  const armL = arm(torso, coat, 1);
  const armR = arm(torso, coat, -1);
  hand(armL.tip, skin, 1, 0.95);
  hand(armR.tip, skin, -1, 0.95);
  return { legL, legR, armL, armR };
}

function dressTaDao(body: THREE.Object3D, torso: THREE.Object3D, skin: THREE.Material) {
  const knit = fabric(0x6d7f86);
  const dress = fabric(0xc9bda9, { side: THREE.DoubleSide });
  const ribbon = fabric(0x5a2a2a);
  put(torso, loft([
    [-0.04, 0.146, 0.106, 0], [0.04, 0.129, 0.095, 0], [0.12, 0.130, 0.097, 0.002], [0.22, 0.148, 0.121, 0.012], [0.28, 0.157, 0.127, 0.014], [0.36, 0.172, 0.108, 0.002],
    [0.405, 0.168, 0.092, -0.006], [0.438, 0.146, 0.080, -0.010], [0.462, 0.098, 0.070, -0.012], [0.480, 0.068, 0.061, -0.012],
  ], { rows: 50, seg: 56, square: 2.2, fold: (q, y) => 0.0018 * Math.sin(y * 70 + Math.sin(q) * 2) + 0.0016 * Math.sin(q * 6 + y * 25) }), knit);
  put(torso, loft([
    [-0.49, 0.262, 0.236, 0.004], [-0.40, 0.243, 0.216, 0.004], [-0.25, 0.212, 0.178, 0.002], [-0.12, 0.183, 0.140, 0], [-0.04, 0.152, 0.111, 0], [0.03, 0.134, 0.099, 0], [0.05, 0.131, 0.096, 0],
  ], { rows: 44, seg: 96, fold: drape(11, 0.0125, 0.0, -0.49) }), dress);
  put(torso, loft([[0.02, 0.137, 0.102, 0], [0.035, 0.1385, 0.1035, 0], [0.055, 0.136, 0.101, 0]], { rows: 6, seg: 48 }), ribbon);
  neck(torso, skin, 0.86);
  const legL = leg(body, skin, 0.86, true);
  const legR = leg(body, skin, -0.86, true);
  footwear(legL.tip, 0x3a2420, true);
  footwear(legR.tip, 0x3a2420, true);
  const armL = arm(torso, knit, 1, 0.82, 0.158);
  const armR = arm(torso, knit, -1, 0.82, 0.158);
  hand(armL.tip, skin, 1, 0.25, 0.88);
  hand(armR.tip, skin, -1, 0.25, 0.88);
  return { legL, legR, armL, armR };
}

/** Người mặt hướng +z khi rotation.y = 0. Lục Phi cầm lồng đèn tay trái, roi liễu tay phải. */
export function createHuman(who: Outfit): Actor {
  const object = new THREE.Group();
  const body = pivot(object, 0, 0);
  const torso = pivot(body, 0, 0.92);
  const hero = who === 'luc-phi';
  const face = createHead(hero ? FACES.lucPhi : FACES.taDao);
  const skin = new THREE.MeshStandardMaterial({ color: hero ? FACES.lucPhi.skin : FACES.taDao.skin, roughness: 0.58 });
  const head = pivot(torso, 0, hero ? 0.566 : 0.538, 0.006);
  if (hero) head.scale.set(1, 0.965, 1);
  else head.scale.set(0.97, 0.89, 0.95);
  head.add(face.group);
  const { legL, legR, armL, armR } = hero ? dressLucPhi(body, torso, skin) : dressTaDao(body, torso, skin);
  if (!hero) object.scale.setScalar(0.965);
  let roi: Whip | null = null;
  if (hero) { lantern(armL.tip); roi = whip(armR.tip); }

  let t = 0;
  let act = 0;
  let blink = 2;
  let last: ActorState = 'idle';
  return {
    object,
    animate(dt, { speed, state }) {
      if (state !== last) { act = 0; last = state; }
      act += dt;
      t += dt * (1.4 + speed * 2.1);
      const k = dt * 14;
      const swing = Math.min(0.85, speed * 0.19);
      const s = Math.sin(t) * swing;
      const breathe = Math.sin(t * 1.3) * 0.02;
      legL.a.rotation.x = approach(legL.a.rotation.x, s, k);
      legR.a.rotation.x = approach(legR.a.rotation.x, -s, k);
      legL.b.rotation.x = approach(legL.b.rotation.x, 0.04 + Math.max(0, -Math.cos(t)) * swing * 1.3, k);
      legR.b.rotation.x = approach(legR.b.rotation.x, 0.04 + Math.max(0, Math.cos(t)) * swing * 1.3, k);
      legL.tip.rotation.x = -(legL.a.rotation.x + legL.b.rotation.x) * 0.6;
      legR.tip.rotation.x = -(legR.a.rotation.x + legR.b.rotation.x) * 0.6;
      let ax = s * 0.8;
      let elbow = -0.25 - swing * 0.7;
      let lean = speed * 0.035;
      let crouch = 0;
      let fall = 0;
      let wrist = 0.55;
      if (state === 'attack') {
        // Vung từ trên xuống trong 0,3 giây.
        ax = act < 0.1 ? -2.6 : -2.6 + Math.min(1, (act - 0.1) / 0.16) * 1.7;
        elbow = -0.15;
        lean = 0.22;
        wrist = act < 0.1 ? 0 : 1.15;
      } else if (state === 'cast') { ax = -1.55; elbow = -0.1; wrist = 1.5; }
      else if (state === 'dodge') { lean = 0.85; crouch = 0.3; }
      else if (state === 'down') { fall = 1.45; }
      armR.a.rotation.x = approach(armR.a.rotation.x, ax, dt * 26);
      armR.b.rotation.x = approach(armR.b.rotation.x, elbow, k);
      armL.a.rotation.x = approach(armL.a.rotation.x, hero ? -0.75 - s * 0.15 : -s * 0.8, k);
      armL.b.rotation.x = approach(armL.b.rotation.x, hero ? -0.55 : elbow, k);
      armL.tip.rotation.x = hero ? -(armL.a.rotation.x + armL.b.rotation.x) : 0;
      if (roi) {
        roi.root.rotation.x = approach(roi.root.rotation.x, wrist, dt * 20);
        roi.root.rotation.y = approach(roi.root.rotation.y, state === 'attack' ? 0 : -0.35, k);
        roi.animate(dt, state === 'attack' ? act : null);
      }
      torso.rotation.x = approach(torso.rotation.x, lean + breathe, k);
      torso.rotation.y = approach(torso.rotation.y, -s * 0.16, k);
      head.rotation.x = -torso.rotation.x * 0.7 + Math.sin(t * 0.7) * 0.015;
      head.rotation.y = -torso.rotation.y + Math.sin(t * 0.37) * 0.05;
      body.position.y = approach(body.position.y, -crouch + Math.abs(Math.cos(t)) * swing * 0.05, k);
      body.rotation.x = approach(body.rotation.x, -fall, dt * 4);
      blink -= dt;
      if (blink < 0) blink = 2 + Math.random() * 3.5;
      face.blink(state === 'down' ? 1 : blink < 0.16 ? 1 - Math.abs(blink - 0.08) / 0.08 : 0);
    },
    dispose: () => disposeTree(object),
  };
}

export interface Ghost extends Actor {
  /** Phần bóng còn lại, 0–1. */
  setShadows(f: number): void;
  flash(): void;
  setPresence(v: number): void;
  setMood(m: { rooted: boolean; stunned: boolean; angry: boolean; windup: number }): void;
}
const SHADOWS = 12;

/** Vải liệm ố bẩn, gấu rách tơi. */
const shroud = () => canvasTexture(512, 1024, (g, w, h, rnd) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = '#a9aba0';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 240; i++) {
    const x = rnd() * w;
    const y = h * (1 - rnd() ** 2);
    const r = 8 + rnd() * 60;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rnd() > 0.35 ? 'rgba(60,54,38,.26)' : 'rgba(70,14,10,.30)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const dark = g.createLinearGradient(0, h * 0.55, 0, h);
  dark.addColorStop(0, 'rgba(20,18,14,0)');
  dark.addColorStop(1, 'rgba(20,18,14,.8)');
  g.fillStyle = dark;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { g.strokeStyle = 'rgba(30,26,18,.16)'; g.lineWidth = 1 + rnd() * 2; const x = rnd() * w; g.beginPath(); g.moveTo(x, rnd() * h); g.lineTo(x + rnd() * 10 - 5, h); g.stroke(); }
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 70; i++) { const x = rnd() * w; const d = 20 + rnd() * 190; const b = 5 + rnd() * 20; g.beginPath(); g.moveTo(x - b, h); g.lineTo(x + rnd() * 14 - 7, h - d); g.lineTo(x + b, h); g.fill(); }
}, false);

/** Quỷ Đa Ảnh: áo liệm rách, tóc dài ướt, miệng há, đi bằng mũi chân, kéo theo mười hai cái bóng. */
export function createGhost(): Ghost {
  const object = new THREE.Group();
  const body = pivot(object, 0, 0.12);
  const map = shroud();
  const robe = new THREE.MeshStandardMaterial({ roughness: 0.95, side: THREE.DoubleSide, emissive: 0x0c1614, ...(map ? { map, alphaTest: 0.5 } : { color: 0xa9aba0 }) });
  const skin = new THREE.MeshStandardMaterial({ color: 0x8f968e, roughness: 0.45, emissive: 0x070c0a });
  const face = createHead(FACES.quyDaAnh);
  face.eyeMat.emissive.setHex(0xffffff);
  if (face.eyeMat.map) face.eyeMat.emissiveMap = face.eyeMat.map;
  const mats = [robe, skin, ...face.materials];
  const fit = (g: THREE.BufferGeometry, y0: number, y1: number) => {
    const p = g.attributes.position as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 4, (p.getY(i) - y0) / (y1 - y0));
    return g;
  };
  put(body, fit(loft([
    [0.10, 0.330, 0.300, -0.02], [0.30, 0.285, 0.250, -0.012], [0.60, 0.215, 0.180, -0.004], [0.85, 0.166, 0.130, 0], [1.00, 0.138, 0.103, 0], [1.14, 0.150, 0.108, 0], [1.26, 0.162, 0.108, -0.004],
    [1.335, 0.150, 0.092, -0.010], [1.375, 0.110, 0.074, -0.012], [1.40, 0.078, 0.064, -0.012],
  ], { rows: 90, seg: 110, fold: (q, y) => drape(9, 0.022, 1.0, 0.1)(q, y) + 0.004 * Math.sin(q * 5 + y * 18) }), 0.10, 1.40), robe);
  const torso = pivot(body, 0, 0.92);
  neck(torso, skin, 0.8);
  for (const s of [-1, 1]) {
    const l = leg(body, skin, s * 0.75, true);
    l.tip.rotation.x = 0.95;
    footwear(l.tip, 0x8f968e, true);
  }
  const head = pivot(torso, 0, 0.525, 0.004);
  head.add(face.group);
  const sleeves = [1, -1].map((s) => {
    const a = arm(torso, skin, s, 0.62, 0.150);
    hand(a.tip, skin, s, 0.22, 1.18, 0.05);
    const cloth = put(a.a, fit(loft([
      [-0.50, 0.098, 0.128, 0.01], [-0.40, 0.083, 0.106, 0.006], [-0.25, 0.066, 0.076, 0], [-0.1, 0.056, 0.060, 0], [0.0, 0.050, 0.056, 0], [0.045, 0.012, 0.014, 0],
    ], { rows: 34, seg: 44, fold: drape(6, 0.012, -0.05, -0.5) }), -0.50, 0.6), robe);
    cloth.castShadow = true;
    return a;
  });
  const [armL, armR] = sleeves as [typeof sleeves[0], typeof sleeves[0]];

  const tex = silhouette();
  const floorMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide, ...(tex ? { map: tex } : {}) });
  const standMat = new THREE.MeshBasicMaterial({ color: 0x020606, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, ...(tex ? { map: tex } : {}) });
  const shades = Array.from({ length: SHADOWS }, (_, i) => {
    const holder = pivot(object, 0, 0);
    const g = new THREE.PlaneGeometry(0.95, 2.1);
    g.translate(0, 1.05, 0);
    const flat = new THREE.Mesh(g, floorMat);
    flat.rotation.x = -Math.PI / 2;
    flat.position.y = 0.02 + i * 0.0012;
    flat.scale.set(1, -1, 1);
    holder.add(flat);
    let stand: THREE.Mesh | null = null;
    if (i % 3 === 0) {
      stand = new THREE.Mesh(g, standMat);
      stand.position.set(0, 0, -1.15);
      holder.add(stand);
    }
    return { holder, flat, stand, base: (i / SHADOWS) * Math.PI * 2 };
  });

  let t = 0;
  let hit = 0;
  let want = 1;
  let presence = 0;
  let mood = { rooted: false, stunned: false, angry: false, windup: 0 };
  return {
    object,
    setShadows(f) { want = f; },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    animate(dt) {
      t += dt * (mood.stunned ? 0.05 : 1);
      hit = Math.max(0, hit - dt * 6);
      body.position.y = 0.12 + Math.sin(t * 1.7) * 0.05;
      body.rotation.z = Math.sin(t * 0.9) * 0.05;
      head.rotation.z = Math.sin(t * 2.3) * 0.12 + (Math.sin(t * 7.1) > 0.97 ? 0.35 : 0);
      head.rotation.x = 0.14 - mood.windup * 0.25;
      face.hair.rotation.x = Math.sin(t * 1.3) * 0.012;
      const reach = -0.55 - mood.windup * 1.9;
      armL.a.rotation.x = approach(armL.a.rotation.x, reach + Math.sin(t * 1.9) * 0.08, dt * 12);
      armL.b.rotation.x = -0.12 - mood.windup * 0.2;
      armR.a.rotation.x = approach(armR.a.rotation.x, reach - Math.sin(t * 1.9) * 0.08, dt * 12);
      armR.b.rotation.x = -0.12 - mood.windup * 0.2;
      robe.emissive.setHex(mood.angry ? 0x38100a : 0x0c1614).lerp(new THREE.Color(0xffffff), hit * 0.32);
      const solid = presence > 0.995;
      for (const m of mats) { m.opacity = presence; if (m.transparent === solid) { m.transparent = !solid; m.needsUpdate = true; } }
      face.eyeMat.emissiveIntensity = 1.6 + mood.windup * 5;
      floorMat.opacity = 0.72 * presence;
      standMat.opacity = 0.5 * presence;
      shades.forEach((s, i) => {
        const on = i < Math.round(want * SHADOWS);
        s.holder.visible = on;
        if (!on) return;
        // Mỗi bóng lệch nhịp với chủ.
        s.holder.rotation.y = s.base + Math.sin(t * (0.5 + (i % 5) * 0.17) + i) * 0.3;
        s.flat.scale.y = -(1 + Math.sin(t * 1.3 + i * 1.7) * 0.28 + mood.windup * 0.4);
        if (s.stand) s.stand.position.y = Math.sin(t * 1.1 + i) * 0.05;
      });
    },
    dispose: () => disposeTree(object),
  };
}
