import * as THREE from 'three';
import type { Ghost } from './actors';
import { scales } from './animals';
import { arm, fabric, hand, loft, pivot } from './body';
import { createHead } from './head';
import { disposeTree } from './kit';
import { canvasTexture, silhouette } from './textures';

type Mood = Parameters<Ghost['setMood']>[0];
const CALM: Mood = { rooted: false, stunned: false, angry: false, windup: 0 };
const approach = (cur: number, to: number, k: number) => cur + (to - cur) * Math.min(1, k);
const std = (color: number, roughness: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o });
function put(parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, shadow = true): THREE.Mesh {
  const mesh = new THREE.Mesh(g, m);
  mesh.position.set(x, y, z);
  mesh.castShadow = shadow;
  mesh.receiveShadow = shadow;
  parent.add(mesh);
  return mesh;
}
function fade(mats: THREE.Material[], presence: number): void {
  const solid = presence > 0.995;
  for (const m of mats) { m.opacity = presence; if (m.transparent === solid) { m.transparent = !solid; m.needsUpdate = true; } }
}

/** Thân rắn mềm: mỗi khung hình tính lại các vòng da theo một dãy điểm. */
function softTube(rows: number, seg: number, radius: (k: number) => number): { geo: THREE.BufferGeometry; shape(p: THREE.Vector3[]): void } {
  const geo = new THREE.BufferGeometry();
  const n = rows * (seg + 1);
  const pos = new Float32Array(n * 3);
  const nor = new Float32Array(n * 3);
  const uv = new Float32Array(n * 2);
  const idx: number[] = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i <= seg; i++) {
    uv.set([(i / seg) * 2, (j / rows) * 7], (j * (seg + 1) + i) * 2);
    if (j === rows - 1 || i === seg) continue;
    const k = j * (seg + 1) + i;
    idx.push(k, k + 1, k + seg + 1, k + 1, k + seg + 2, k + seg + 1);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const t = new THREE.Vector3();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3(1, 0, 0);
  return {
    geo,
    shape(p) {
      b.set(1, 0, 0);
      for (let j = 0; j < rows; j++) {
        t.subVectors(p[Math.min(rows - 1, j + 1)]!, p[Math.max(0, j - 1)]!).normalize();
        // Giữ hướng ngang của vòng trước để da không bị xoắn
        a.crossVectors(t, b).normalize();
        b.crossVectors(a, t).normalize();
        const r = radius(j / (rows - 1));
        for (let i = 0; i <= seg; i++) {
          const q = (i / seg) * Math.PI * 2;
          const c = Math.cos(q);
          const s = Math.sin(q);
          const k = (j * (seg + 1) + i) * 3;
          const nx = b.x * c + a.x * s;
          const ny = b.y * c + a.y * s;
          const nz = b.z * c + a.z * s;
          nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz;
          pos[k] = p[j]!.x + nx * r; pos[k + 1] = p[j]!.y + ny * r; pos[k + 2] = p[j]!.z + nz * r;
        }
      }
      geo.attributes.position!.needsUpdate = true;
      geo.attributes.normal!.needsUpdate = true;
    },
  };
}

/** Rắn con: thân đen mảnh, dựng cao ngang ngực, mắt xanh; lúc mê hoặc thì sau lưng hiện bóng một cô gái. */
export function createChildSnake(): Ghost {
  const object = new THREE.Group();
  const map = scales('#1d211f', '#050606', '#4a5550');
  const skin = std(map ? 0xffffff : 0x1d211f, 0.28, map ? { map } : {});
  const belly = std(0x6f7a62, 0.5);
  const eye = std(0x061004, 0.15, { emissive: 0x6dff4a, emissiveIntensity: 2 });
  const slit = std(0x000000, 0.2);
  const red = std(0xa01418, 0.4);
  const bone = std(0xeee4c8, 0.3);
  const mats = [skin, belly, eye, slit, red, bone];
  const ROWS = 84;
  const tube = softTube(ROWS, 14, (k) => (k < 0.05 ? 0.036 + k * 0.3 : k < 0.45 ? 0.05 + 0.03 * Math.sin(((k - 0.05) / 0.4) * Math.PI * 0.5) : 0.08 * (1 - (k - 0.45) / 0.55) ** 0.75 + 0.004));
  const trunk = put(object, tube.geo, skin);
  trunk.frustumCulled = false;
  const head = pivot(object, 0, 1.2, 0.3);
  put(head, new THREE.SphereGeometry(0.075, 22, 16), skin, 0, 0.004, 0.02).scale.set(0.9, 0.58, 1.35);
  put(head, new THREE.SphereGeometry(0.05, 18, 12), skin, 0, -0.004, 0.10).scale.set(0.82, 0.5, 1.15);
  const jaw = pivot(head, 0, -0.018, -0.01);
  put(jaw, new THREE.SphereGeometry(0.06, 18, 12), belly, 0, -0.012, 0.07).scale.set(0.8, 0.26, 1.35);
  for (const s of [-1, 1]) {
    put(head, new THREE.SphereGeometry(0.0165, 14, 10), eye, s * 0.05, 0.018, 0.062, false);
    put(head, new THREE.SphereGeometry(0.0168, 8, 10), slit, s * 0.0535, 0.018, 0.0645, false).scale.set(0.5, 0.86, 0.2);
    const f = put(head, new THREE.ConeGeometry(0.005, 0.045, 7), bone, s * 0.022, -0.030, 0.135, false);
    f.rotation.x = Math.PI - 0.15;
  }
  const tongue = pivot(head, 0, -0.018, 0.14);
  put(tongue, new THREE.CylinderGeometry(0.003, 0.003, 0.08, 5), red, 0, 0, 0.04, false).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const f = put(tongue, new THREE.CylinderGeometry(0.001, 0.0025, 0.035, 4), red, s * 0.006, 0, 0.093, false); f.rotation.set(Math.PI / 2, 0, -s * 0.35); }
  // Bóng cô gái lạ, chỉ là một vệt mờ
  const tex = silhouette();
  const girlMat = new THREE.MeshBasicMaterial({ color: 0x4f8f70, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, ...(tex ? { map: tex } : {}) });
  const girl = put(object, new THREE.PlaneGeometry(0.95, 1.9), girlMat, 0, 0.98, -0.45, false);

  const cur = Array.from({ length: ROWS }, (_, j) => new THREE.Vector3(0, 0.05, -j * 0.03));
  const goal = new THREE.Vector3();
  let mode = 'coil';
  let t = 0;
  let hit = 0;
  let presence = 0;
  let guise = 0;
  let wantGuise = 0;
  let mood = CALM;
  const last = new THREE.Vector3();
  const pointAt = (j: number, w: number, v: number): THREE.Vector3 => {
    const k = j / (ROWS - 1);
    if (mode === 'slither') return goal.set(Math.sin(k * 15 - t * 13) * 0.15 * Math.min(1, k * 5), 0.07 + (k < 0.06 ? (0.06 - k) * 1.4 : 0), 0.2 - k * 2.3);
    if (mode === 'caught') {
      const a = k * 13 + t * 16;
      return goal.set(Math.sin(a) * 0.3 * (0.35 + k), 0.09 + Math.max(0, Math.sin(k * 9 - t * 19)) * 0.26 * (1 - k), 0.35 - k * 1.15 + Math.cos(a * 0.7) * 0.12);
    }
    if (k < 0.36) {
      // Khúc cổ dựng lên hình chữ S
      const q = k / 0.36;
      const rise = 1.28 - w * 0.12 + Math.sin(t * 1.6) * 0.03;
      return goal.set(Math.sin(q * 4.2 + t * 1.3) * 0.1 * Math.sin(q * Math.PI), rise * (1 - q) ** 1.15 + 0.08, 0.30 * (1 - q) ** 2 - 0.38 * w * (1 - q) + Math.sin(q * Math.PI) * -0.16);
    }
    const q = (k - 0.36) / 0.64;
    const a = q * 9.4 + t * (0.25 + v * 0.5);
    const r = 0.16 + 0.46 * q;
    return goal.set(Math.sin(a) * r, 0.075 * (1 - q * 0.7), Math.cos(a) * r - 0.05);
  };
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setGuise(v) { wantGuise = v; },
    setMode(m) { mode = m; },
    animate(dt) {
      t += dt * (mood.stunned && mode === 'coil' ? 0.05 : 1);
      hit = Math.max(0, hit - dt * 6);
      const w = mode === 'coil' ? mood.windup : 0;
      const v = dt > 0 ? Math.min(3, last.distanceTo(object.position) / dt) : 0;
      last.copy(object.position);
      for (let j = 0; j < ROWS; j++) cur[j]!.lerp(pointAt(j, w, v), Math.min(1, dt * (mode === 'coil' ? 9 : 16)));
      tube.shape(cur);
      head.position.copy(cur[0]!);
      const strike = mode === 'coil' ? Math.max(0, w - 0.75) * 1.6 : 0;
      head.rotation.set(mode === 'coil' ? 0.22 - w * 0.5 + strike : mode === 'caught' ? Math.sin(t * 14) * 0.5 - 0.3 : -0.12, Math.sin(t * 0.9) * 0.2 * (1 - w), Math.sin(t * 1.4) * 0.08);
      jaw.rotation.x = mode === 'caught' ? 0.55 + Math.sin(t * 18) * 0.2 : 0.04 + w * 0.85;
      const lick = Math.sin(t * 3.1);
      tongue.scale.z = lick > 0.35 ? 0.6 + Math.sin(t * 40) * 0.4 : 0.02;
      guise = approach(guise, wantGuise, dt * 3);
      girlMat.opacity = guise * presence * (0.55 + Math.sin(t * 5) * 0.12);
      girl.position.x = Math.sin(t * 0.8) * 0.12;
      skin.emissive.setHex(mood.angry ? 0x24100a : 0x000000).lerp(new THREE.Color(0xffffff), hit * 0.3);
      eye.emissiveIntensity = 1.6 + w * 4;
      fade(mats, presence);
    },
    dispose: () => { tex?.dispose(); disposeTree(object); },
  };
}

/** Vải đỏ thẫm thêu chỉ vàng đã sờn, gấu sũng nước. */
const oldSilk = () => canvasTexture(512, 512, (g, w, h, rnd) => {
  g.fillStyle = '#5e0f14';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(196,150,70,.5)';
  for (let i = 0; i < 26; i++) {
    const x = rnd() * w;
    const y = rnd() * h * 0.8;
    g.lineWidth = 2;
    for (let p = 0; p < 6; p++) { g.beginPath(); g.ellipse(x + Math.cos(p * 1.05) * 13, y + Math.sin(p * 1.05) * 13, 10, 5, p * 1.05, 0, 7); g.stroke(); }
  }
  for (let i = 0; i < 150; i++) {
    const [x, y, r] = [rnd() * w, h * (1 - rnd() ** 2.2), 6 + rnd() * 46];
    const s = g.createRadialGradient(x, y, 0, x, y, r);
    s.addColorStop(0, 'rgba(8,3,5,.6)');
    s.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = s;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
});

/** Tỷ Tỷ Bài: mặt trát phấn trắng, má hai chấm son tròn, miệng bị chỉ khâu kéo thành nụ cười. */
export function createSisterGhost(): Ghost {
  const object = new THREE.Group();
  const body = pivot(object, 0, 0.16);
  const map = oldSilk();
  const silk = fabric(map ? 0xffffff : 0x5e0f14, { side: THREE.DoubleSide, ...(map ? { map } : {}) });
  const skin = std(0x8f938f, 0.7);
  const dark = std(0x020202, 0.95);
  const glint = std(0x000000, 0.2, { emissive: 0xdff4ff, emissiveIntensity: 1.4 });
  const rouge = new THREE.MeshStandardMaterial({ color: 0x9c0a14, emissive: 0x300206, roughness: 0.95, transparent: true, opacity: 0.85 });
  const thread = std(0x14060a, 0.8);
  const hairMat = std(0x07070a, 0.45, { side: THREE.DoubleSide });
  const face = createHead('ta-dao');
  const flesh = face.materials[0]!;
  flesh.color.setRGB(1.05, 1.12, 1.16);
  flesh.roughness = 0.9;
  const mats = [silk, skin, dark, glint, thread, hairMat, ...face.materials];
  const wave = (n: number, depth: number) => (q: number, y: number) => depth * Math.min(1, Math.max(0, 0.95 - y)) * (Math.sin(q * n + y * 3) + 0.5 * Math.sin(q * (n * 2 - 3)));
  const gown = put(body, loft([
    [0.02, 0.30, 0.26, -0.10], [0.25, 0.235, 0.20, -0.05], [0.55, 0.185, 0.150, -0.01], [0.85, 0.150, 0.115, 0], [1.00, 0.128, 0.097, 0], [1.14, 0.146, 0.118, 0.008], [1.26, 0.160, 0.110, 0],
    [1.335, 0.146, 0.090, -0.010], [1.375, 0.100, 0.072, -0.012], [1.43, 0.062, 0.060, -0.010],
  ], { rows: 80, seg: 96, fold: wave(9, 0.03) }), silk);
  const torso = pivot(body, 0, 0.92);
  const head = pivot(torso, 0, 0.53, 0.004);
  head.add(face.group);
  const arms = [1, -1].map((s) => {
    const a = arm(torso, skin, s, 0.66, 0.152);
    hand(a.tip, skin, s, 0.2, 1.05, 0.075);
    put(a.a, loft([[-0.42, 0.115, 0.135, 0.01], [-0.3, 0.085, 0.098, 0.004], [-0.12, 0.060, 0.064, 0], [0.0, 0.052, 0.058, 0], [0.045, 0.012, 0.014, 0]], { rows: 30, seg: 40, fold: (q, y) => 0.012 * Math.max(0, -y * 2) * Math.sin(q * 6) }), silk);
    return a;
  });
  // Mắt đen kịt, một chấm sáng; má son; miệng khâu chỉ
  const [e0, e1] = face.eyes as [THREE.Vector3, THREE.Vector3];
  for (const e of [e0, e1]) {
    put(face.group, new THREE.SphereGeometry(0.0128, 16, 12), dark, e.x, e.y, e.z - 0.0035, false).scale.set(1.25, 0.78, 0.8);
    put(face.group, new THREE.SphereGeometry(0.0022, 8, 6), glint, e.x, e.y + 0.001, e.z + 0.0068, false);
    const c = put(face.group, new THREE.SphereGeometry(0.0165, 18, 12), rouge, e.x * 1.28, e.y - 0.036, e.z - 0.0075, false);
    c.scale.set(1, 1, 0.55);
    c.rotation.y = Math.sign(e.x) * 0.55;
    const s = Math.sign(e.x);
    const smile = new THREE.CatmullRomCurve3([[0.020, 0.028, 0.0905], [0.031, 0.036, 0.0835], [0.042, 0.049, 0.0725]].map(([x, y, z]) => new THREE.Vector3(x! * s, y!, z!)));
    put(face.group, new THREE.TubeGeometry(smile, 14, 0.0011, 5), thread, 0, 0, 0, false);
    for (let i = 0; i < 5; i++) {
      const p = smile.getPointAt((i + 0.5) / 5);
      const k = put(face.group, new THREE.CylinderGeometry(0.0009, 0.0009, 0.011, 4), thread, p.x, p.y, p.z + 0.0008, false);
      k.rotation.z = -s * 0.9;
    }
  }
  // Tóc xõa trước ngực, dài quá gối
  face.hair.visible = false;
  put(head, loft([[-0.02, 0.092, 0.100, -0.030], [0.06, 0.097, 0.112, -0.026], [0.14, 0.098, 0.116, -0.022], [0.205, 0.092, 0.108, -0.020], [0.25, 0.062, 0.074, -0.022], [0.268, 0.003, 0.003, -0.022]],
    { rows: 34, seg: 80, from: 0.62, to: Math.PI * 2 - 0.62, fold: (q) => 0.0018 * Math.sin(q * 60) }), hairMat);
  const locks: THREE.Object3D[] = [];
  for (let i = 0; i < 15; i++) {
    const a = 0.72 + (i / 14) * (Math.PI * 2 - 1.44);
    const l = pivot(head, Math.sin(a) * 0.088, 0.07, Math.cos(a) * 0.10 - 0.026);
    const len = 0.62 + ((i * 7) % 5) * 0.09;
    put(l, loft([[-len, 0.003, 0.002], [-len * 0.7, 0.017, 0.008], [-len * 0.3, 0.024, 0.012], [0, 0.026, 0.014], [0.06, 0.012, 0.008]], { rows: 22, seg: 14, fold: (q, y) => 0.002 * Math.sin(q * 5 + y * 30) }), hairMat).rotation.y = a;
    locks.push(l);
  }

  let t = 0;
  let hit = 0;
  let presence = 0;
  let mood = CALM;
  let mode = '';
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setMode(m) { mode = m; },
    animate(dt) {
      const bound = mode === 'bound';
      t += dt * (mood.stunned && !bound ? 0.05 : 1);
      hit = Math.max(0, hit - dt * 6);
      const w = mood.windup;
      body.position.y = 0.16 + Math.sin(t * 1.5) * 0.05 + w * 0.12;
      body.rotation.z = Math.sin(t * 0.8) * 0.05 + (bound ? Math.sin(t * 13) * 0.04 : 0);
      gown.rotation.y = Math.sin(t * 0.6) * 0.1;
      // Đầu ngoẹo hẳn sang vai, thỉnh thoảng giật một cái
      head.rotation.z = 0.30 * Math.sin(t * 0.7) + (Math.sin(t * 6.3) > 0.965 ? 0.45 : 0);
      head.rotation.x = 0.10 - w * 0.28;
      locks.forEach((l, i) => { l.rotation.x = Math.sin(t * 1.5 + i) * 0.05 - w * 0.25 * Math.cos((i / 14) * 5); l.rotation.z = Math.sin(t * 1.1 + i * 0.7) * 0.05; });
      arms.forEach((a, i) => {
        a.a.rotation.x = approach(a.a.rotation.x, bound ? -0.2 : -0.35 - w * 1.5 + Math.sin(t * 1.7 + i * 2) * 0.07, dt * 11);
        a.b.rotation.x = -0.35 - w * 0.3;
      });
      silk.emissive.setHex(mood.angry ? 0x2a0604 : 0x060203).lerp(new THREE.Color(0xffffff), hit * 0.3);
      glint.emissiveIntensity = 1.2 + w * 6;
      rouge.opacity = 0.85 * presence;
      fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Da trẻ sơ sinh tái xanh, nổi gân. */
const babySkin = () => canvasTexture(256, 256, (g, w, h, rnd) => {
  g.fillStyle = '#54788a';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    const [x, y, r] = [rnd() * w, rnd() * h, 5 + rnd() * 26];
    const s = g.createRadialGradient(x, y, 0, x, y, r);
    s.addColorStop(0, rnd() > 0.5 ? 'rgba(22,34,62,.55)' : 'rgba(130,160,168,.35)');
    s.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = s;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.strokeStyle = 'rgba(20,16,50,.7)';
  for (let i = 0; i < 16; i++) {
    let [x, y, a] = [rnd() * w, rnd() * h, rnd() * 6.3];
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 7; k++) { a += (rnd() - 0.5) * 1.5; x += Math.cos(a) * 11; y += Math.sin(a) * 11; g.lineTo(x, y); }
    g.stroke();
  }
});

/** Tiểu quỷ da xanh: to bằng con mèo, đầu nặng, bò bốn chân, miệng đầy răng kim. */
export function createImp(): Ghost {
  const object = new THREE.Group();
  const root = pivot(object, 0, 0);
  const map = babySkin();
  const skin = std(map ? 0xffffff : 0x54788a, 0.62, { emissive: 0x0a1a24, ...(map ? { map } : {}) });
  const eye = std(0x020204, 0.08);
  const glow = std(0x000000, 0.3, { emissive: 0x9fe8ff, emissiveIntensity: 1.6 });
  const maw = std(0x1a0408, 0.3);
  const tooth = std(0xe9e4d2, 0.3);
  const claw = std(0x140c10, 0.4);
  const cordMat = std(0x5a2a3a, 0.35);
  const silver = std(0xdfe6ea, 0.2, { metalness: 0.8, emissive: 0x44505a });
  const mats = [skin, eye, glow, maw, tooth, claw, cordMat, silver];
  const trunk = pivot(root, 0, 0.21, 0);
  const belly = put(trunk, loft([[-0.17, 0.03, 0.03, 0], [-0.13, 0.082, 0.078, 0], [-0.04, 0.092, 0.095, 0.012], [0.05, 0.078, 0.076, 0.004], [0.11, 0.066, 0.060, 0], [0.15, 0.036, 0.036, 0]], { rows: 30, seg: 30, fold: (q, y) => 0.0018 * Math.sin(y * 120 + Math.sin(q) * 2) }), skin);
  belly.rotation.x = Math.PI / 2;
  // Dây rốn còn kéo lê
  const cord = put(trunk, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -0.08, 0], [0.05, -0.16, -0.05], [0.10, -0.195, -0.16], [0.06, -0.2, -0.28]].map(([x, y, z]) => new THREE.Vector3(x, y, z))), 24, 0.0085, 7), cordMat);
  const head = pivot(trunk, 0, 0.075, 0.20);
  put(head, new THREE.SphereGeometry(0.118, 32, 24), skin, 0, 0.045, 0).scale.set(0.95, 0.98, 1.08);
  put(head, new THREE.SphereGeometry(0.075, 24, 18), skin, 0, -0.030, 0.052).scale.set(1.05, 0.72, 0.9);
  for (const s of [-1, 1]) {
    put(head, new THREE.SphereGeometry(0.031, 20, 14), eye, s * 0.046, 0.028, 0.092, false).scale.set(1.05, 0.82, 0.6);
    put(head, new THREE.SphereGeometry(0.0085, 10, 8), glow, s * 0.043, 0.030, 0.108, false);
    const brow = put(head, new THREE.CapsuleGeometry(0.009, 0.04, 4, 8), skin, s * 0.046, 0.060, 0.098);
    brow.rotation.set(0, s * 0.35, Math.PI / 2 + s * 0.38);
    put(head, new THREE.SphereGeometry(0.022, 14, 10), skin, s * 0.112, 0.020, -0.005).scale.set(0.4, 1, 0.75);
  }
  put(head, new THREE.SphereGeometry(0.010, 12, 8), skin, 0, 0.002, 0.121).scale.set(1.2, 0.75, 0.7);
  const mouth = pivot(head, 0, -0.034, 0.121);
  mouth.rotation.x = 0.12;
  put(mouth, new THREE.SphereGeometry(0.032, 20, 14), maw, 0, 0, -0.008, false).scale.set(1.55, 0.72, 0.5);
  const lower = pivot(mouth, 0, 0, 0);
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * 0.0084;
    const z = 0.0075 - Math.abs(i - 5) ** 1.8 * 0.0006;
    const len = 0.013 + (i % 3) * 0.003;
    put(mouth, new THREE.ConeGeometry(0.0031, len * 1.25, 5), tooth, x, 0.013 - Math.abs(i - 5) * 0.0012, z, false).rotation.x = Math.PI;
    put(lower, new THREE.ConeGeometry(0.0031, len, 5), tooth, x, -0.013 + Math.abs(i - 5) * 0.0012, z, false);
  }
  // Tay chân mập, móng dài
  const limbs = [[1, 0.10], [-1, 0.10], [1, -0.12], [-1, -0.12]].map(([s, z], i) => {
    const a = pivot(trunk, s! * 0.072, -0.01, z!);
    const l1 = 0.105;
    put(a, new THREE.CapsuleGeometry(i < 2 ? 0.024 : 0.030, l1 * 0.8, 5, 12), skin, 0, -l1 / 2, 0);
    const b = pivot(a, 0, -l1, 0);
    put(b, new THREE.CapsuleGeometry(i < 2 ? 0.019 : 0.023, 0.07, 5, 12), skin, 0, -0.045, 0);
    const paw = pivot(b, 0, -0.095, 0);
    put(paw, new THREE.SphereGeometry(0.023, 12, 9), skin, 0, 0, 0.008).scale.set(1, 0.6, 1.2);
    for (let k = 0; k < 4; k++) {
      const f = put(paw, new THREE.CapsuleGeometry(0.0058, 0.016, 3, 6), skin, (k - 1.5) * 0.012, -0.002, 0.036);
      f.rotation.x = Math.PI / 2;
      put(paw, new THREE.ConeGeometry(0.004, 0.026, 5), claw, (k - 1.5) * 0.013, -0.003, 0.058, false).rotation.x = Math.PI / 2;
    }
    return { a, b, paw, s: s! };
  });
  const needles = [[0, 0.115], [-0.035, 0.10], [0.035, 0.10]].map(([x, y]) => {
    const n = put(head, new THREE.CylinderGeometry(0.0016, 0.0016, 0.11, 6), silver, x, y, 0.125, false);
    n.rotation.x = Math.PI / 2 - 0.35;
    put(n, new THREE.SphereGeometry(0.0045, 8, 6), silver, 0, 0.055, 0, false);
    n.visible = false;
    return n;
  });

  const last = new THREE.Vector3();
  let mode = 'crawl';
  let t = 0;
  let gait = 0;
  let hit = 0;
  let presence = 0;
  let mood = CALM;
  let roll = 0;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setMode(m) { mode = m; },
    setNeedles(n) { needles.forEach((x, i) => { x.visible = i < n; }); },
    animate(dt) {
      const pinned = mode === 'pinned';
      t += dt * (mood.stunned && mode === 'crawl' ? 0.05 : 1);
      hit = Math.max(0, hit - dt * 6);
      const v = dt > 0 ? Math.min(5, last.distanceTo(object.position) / dt) : 0;
      last.copy(object.position);
      gait += v * dt * 9;
      const w = mode === 'crawl' ? mood.windup : mode === 'leap' ? 1 : 0;
      const run = Math.min(1, v * 0.5);
      roll = approach(roll, pinned ? Math.PI : 0, dt * 14);
      root.rotation.z = roll;
      root.position.y = pinned ? 0.33 : 0;
      trunk.position.y = 0.21 - w * 0.06 + Math.abs(Math.sin(gait)) * 0.02 * run;
      trunk.rotation.x = mode === 'cling' ? -1.15 : -0.12 - w * 0.25;
      trunk.rotation.y = Math.sin(gait) * 0.16 * run;
      limbs.forEach((l, i) => {
        const phase = i === 0 || i === 3 ? 0 : Math.PI;
        const s = Math.sin(gait + phase) * 0.8 * run;
        const twitch = pinned ? Math.sin(t * 21 + i * 2) * 0.25 : 0;
        l.a.rotation.z = l.s * (mode === 'cling' ? 0.15 : 0.55);
        l.a.rotation.x = mode === 'cling' ? -1.3 : (i < 2 ? -0.35 : 0.35) + s - (i < 2 ? w * 0.7 : -w * 0.4) + twitch;
        l.b.rotation.x = mode === 'cling' ? -0.7 : (i < 2 ? 0.25 : -0.75) + twitch;
        l.b.rotation.z = -l.s * 0.45;
      });
      head.rotation.x = pinned ? -0.5 : mode === 'cling' ? 0.7 + Math.sin(t * 15) * 0.25 : 0.05 - w * 0.4;
      head.rotation.z = Math.sin(t * 1.7) * 0.22 + (Math.sin(t * 8.3) > 0.95 ? 0.4 : 0);
      const open = pinned ? 1.1 : 0.55 + w * 1.5 + (mode === 'cling' ? Math.abs(Math.sin(t * 13)) * 0.9 : 0);
      mouth.scale.set(1, open, 1);
      cord.rotation.y = Math.sin(t * 2) * 0.2;
      skin.emissive.setHex(mood.angry ? 0x2a0c0a : 0x0a1a24).lerp(new THREE.Color(0xffffff), hit * 0.35);
      glow.emissiveIntensity = pinned ? 0.2 : 1.4 + w * 5;
      fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}
