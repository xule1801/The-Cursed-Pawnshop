import * as THREE from 'three';
import type { Ghost } from './actors';
import { arm, fabric, hand, loft, pivot, type Limb } from './body';
import { createHead } from './head';
import { disposeTree } from './kit';
import * as tex from './textures';

type Mood = Parameters<Ghost['setMood']>[0];
const CALM: Mood = { rooted: false, stunned: false, angry: false, windup: 0 };
const approach = (cur: number, to: number, k: number) => cur + (to - cur) * Math.min(1, k);
const std = (color: number, roughness: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o });
const FLASH = new THREE.Color(0xffffff);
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

/** Thanh đao: lưỡi gỉ dài hơn một mét, chuôi gỗ mun chạm đầu quỷ có sừng. Gốc tọa độ ở chỗ tay cầm, lưỡi hướng +y. */
function greatBlade(): { object: THREE.Group; mats: THREE.MeshStandardMaterial[]; edge: THREE.MeshStandardMaterial } {
  const object = new THREE.Group();
  const map = tex.rust();
  const edge = std(map ? 0xffffff : 0x6a6460, 0.55, { metalness: 0.35, emissive: 0x240604, ...(map ? { map } : {}) });
  const ebony = std(0x15100e, 0.4);
  const ember = std(0x100000, 0.3, { emissive: 0xff3a18, emissiveIntensity: 1.6 });
  const brass = std(0x7a5a26, 0.4, { metalness: 0.6 });
  const s = new THREE.Shape();
  s.moveTo(-0.045, 0); s.lineTo(-0.05, 0.6); s.quadraticCurveTo(-0.055, 0.95, -0.02, 1.16); s.lineTo(0.05, 1.05);
  s.quadraticCurveTo(0.17, 0.85, 0.145, 0.5); s.quadraticCurveTo(0.125, 0.2, 0.06, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 18 });
  g.translate(0, 0.16, -0.006);
  put(object, g, edge);
  put(object, new THREE.CylinderGeometry(0.02, 0.022, 0.42, 14), ebony, 0, -0.08, 0);
  for (let i = 0; i < 9; i++) put(object, new THREE.TorusGeometry(0.022, 0.0045, 6, 18), brass, 0, -0.26 + i * 0.04, 0).rotation.x = Math.PI / 2;
  // Đầu quỷ ngậm lưỡi đao
  const skull = pivot(object, 0, 0.15);
  put(skull, new THREE.SphereGeometry(0.058, 22, 16), ebony).scale.set(1.1, 1.05, 0.8);
  put(skull, new THREE.SphereGeometry(0.04, 18, 12), ebony, 0, 0.036, 0).scale.set(1.35, 0.6, 1);
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) put(skull, new THREE.SphereGeometry(0.0095, 10, 8), ember, x * 0.026, 0.004, z * 0.043, false);
    const horn = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x * 0.05, -0.01, 0), new THREE.Vector3(x * 0.1, -0.02, 0), new THREE.Vector3(x * 0.125, 0.04, 0), new THREE.Vector3(x * 0.115, 0.085, 0)]), 16, 0.011, 8);
    put(skull, horn, ebony);
  }
  const ring = put(object, new THREE.TorusGeometry(0.035, 0.006, 8, 24), brass, 0, -0.33, 0);
  ring.rotation.y = 0.6;
  return { object, mats: [edge, ebony, ember, brass], edge };
}

/** Quỷ Đầu Đao: bóng đao phủ đặc lại từ sát khí, chỉ có thanh đao là thật. Trong nghi thức, đao cắm giữa vòng tro. */
export function createBladeGhost(): Ghost {
  const object = new THREE.Group();
  const body = pivot(object, 0, 0);
  const smoke = std(0x0c0d10, 1, { transparent: true, emissive: 0x12060a, side: THREE.DoubleSide });
  const flesh = std(0x1b1a1c, 0.9, { transparent: true, emissive: 0x0c0406 });
  const sash = std(0x5a0c0a, 0.9, { transparent: true });
  const ember = std(0x100000, 0.3, { emissive: 0xff4a1e, emissiveIntensity: 2, transparent: true });
  put(body, loft([[0.0, 0.34, 0.30, 0], [0.3, 0.27, 0.24, 0], [0.8, 0.22, 0.18, 0], [1.0, 0.215, 0.16, 0], [1.25, 0.27, 0.18, 0], [1.45, 0.30, 0.17, -0.01], [1.56, 0.2, 0.13, -0.01], [1.62, 0.085, 0.08, 0]], { rows: 60, seg: 72, fold: (q, y) => 0.03 * Math.max(0, 1 - y) * (Math.sin(q * 7 + y * 5) + 0.5 * Math.sin(q * 12)) }), smoke);
  put(body, loft([[0.98, 0.222, 0.168, 0], [1.03, 0.226, 0.172, 0], [1.08, 0.228, 0.17, 0]], { rows: 6, seg: 44 }), sash);
  put(body, loft([[0.45, 0.05, 0.012, 0], [1.0, 0.06, 0.014, 0]], { rows: 10, seg: 14 }), sash, 0.05, 0, 0.19);
  const head = pivot(body, 0, 1.62);
  // Mũ trùm đao phủ, chỉ hở hai đốm mắt
  put(head, loft([[-0.03, 0.12, 0.11, 0], [0.04, 0.115, 0.115, 0], [0.16, 0.11, 0.12, 0.005], [0.26, 0.085, 0.095, 0], [0.33, 0.035, 0.04, -0.02], [0.36, 0.002, 0.002, -0.03]], { rows: 30, seg: 40, fold: (q, y) => 0.004 * Math.sin(q * 5 + y * 30) }), smoke);
  for (const s of [-1, 1]) put(head, new THREE.SphereGeometry(0.013, 12, 8), ember, s * 0.042, 0.13, 0.116, false).scale.set(1.5, 0.6, 0.6);
  const arms = [1, -1].map((s) => {
    const a: Limb = arm(pivot(body, 0, 0.98), flesh, s, 1.35, 0.27);
    hand(a.tip, flesh, s, 0.95, 1.3);
    return a;
  });
  const wisps = Array.from({ length: 7 }, (_, i) => { const map = tex.glow(); const m = put(object, new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ color: 0x050507, transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide, ...(map ? { map } : {}) }), 0, 0.4 + i * 0.28, 0, false); m.rotation.y = i * 0.9; return m; });
  const blade = greatBlade();
  object.add(blade.object);

  let t = 0;
  let hit = 0;
  let presence = 0;
  let ghostly = 1;
  let mood = CALM;
  let mode = '';
  const rest = new THREE.Vector3(-0.42, 1.0, 0.32);
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setMode(m) { mode = m; },
    animate(dt) {
      const stuck = mode === 'stuck';
      t += dt * (mood.stunned && !stuck ? 0.05 : 1);
      hit = Math.max(0, hit - dt * 6);
      ghostly = approach(ghostly, stuck ? 0.16 : 1, dt * 2.5);
      const w = mood.windup;
      body.position.y = 0.05 + Math.sin(t * 1.4) * 0.03;
      body.rotation.x = 0.1 - w * 0.28;
      const [left, right] = arms as [Limb, Limb];
      const raise = -0.75 - w * 1.75 + Math.sin(t * 1.4) * 0.05;
      right.a.rotation.x = approach(right.a.rotation.x, raise, dt * 13);
      left.a.rotation.x = approach(left.a.rotation.x, raise + 0.1, dt * 13);
      right.b.rotation.x = left.b.rotation.x = -0.55;
      left.a.rotation.z = -0.35;
      right.a.rotation.z = 0.2;
      const o = blade.object;
      if (stuck) {
        // Mũi đao cắm xuống đất, run lên khi bị nắng rọi
        o.position.lerp(new THREE.Vector3(0, 1.28, 0), Math.min(1, dt * 7));
        o.rotation.x = approach(o.rotation.x, Math.PI, dt * 7);
        o.rotation.y = approach(o.rotation.y, 0, dt * 7);
        o.rotation.z = Math.sin(t * 34) * 0.015;
      } else {
        const k = Math.min(1, w * 1.25);
        o.position.lerp(new THREE.Vector3(rest.x * (1 - k * 0.7), rest.y + k * 0.95, rest.z + k * 0.12), Math.min(1, dt * 13));
        o.rotation.x = approach(o.rotation.x, 0.75 - k * 1.7, dt * 13);
        o.rotation.y = approach(o.rotation.y, Math.PI / 2, dt * 7);
        o.rotation.z = Math.sin(t * 1.7) * 0.05;
      }
      wisps.forEach((m, i) => { m.rotation.y = i * 0.9 + t * 0.3; m.scale.setScalar(0.8 + 0.2 * Math.sin(t * 1.3 + i)); (m.material as THREE.Material).opacity = 0.42 * presence * ghostly; });
      smoke.opacity = 0.94 * presence * ghostly;
      flesh.opacity = sash.opacity = ember.opacity = presence * ghostly;
      smoke.emissive.setHex(mood.angry ? 0x3a0a06 : 0x12060a).lerp(FLASH, hit * 0.3);
      blade.edge.emissive.setHex(0x240604).lerp(new THREE.Color(0xff5020), Math.max(hit * 0.4, w * 0.35));
      ember.emissiveIntensity = 1.8 + w * 5;
      fade(blade.mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Lụa cưới đỏ thêu chỉ vàng. */
const bridalSilk = () => tex.canvasTexture(512, 512, (g, w, h, rnd) => {
  g.fillStyle = '#a01016';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(226,176,84,.75)';
  g.lineWidth = 2.5;
  for (let i = 0; i < 16; i++) {
    const [x, y] = [(i % 4) * 128 + 64, Math.floor(i / 4) * 128 + 64 + (i % 2) * 20];
    for (let p = 0; p < 8; p++) { g.beginPath(); g.ellipse(x + Math.cos(p * 0.785) * 22, y + Math.sin(p * 0.785) * 22, 17, 8, p * 0.785, 0, 7); g.stroke(); }
    g.beginPath(); g.arc(x, y, 7, 0, 7); g.stroke();
  }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(30,0,4,${rnd() * 0.25})`; g.fillRect(rnd() * w, 0, 2 + rnd() * 6, h); }
});

/** Vết nứt sứ chạy trên mặt. */
function cracks(face: THREE.Object3D, m: THREE.Material): void {
  const line = (pts: number[][]) => put(face, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z))), 20, 0.0011, 5), m, 0, 0, 0, false);
  line([[0.030, 0.150, 0.0895], [0.026, 0.135, 0.0945], [0.034, 0.122, 0.0915]]);
  line([[-0.046, 0.055, 0.0715], [-0.038, 0.045, 0.0795], [-0.040, 0.030, 0.0745]]);
}

interface Lady { object: THREE.Group; body: THREE.Group; gown: THREE.Mesh; head: THREE.Group; arms: Limb[]; face: ReturnType<typeof createHead>; skin: THREE.MeshStandardMaterial }
/** Thân người mặc áo dài chấm đất, dùng chung cho tân nương và Tiểu Mỹ. */
function lady(silk: THREE.Material, skin: THREE.MeshStandardMaterial, sleeve: number): Lady {
  const object = new THREE.Group();
  const body = pivot(object, 0, 0);
  const fold = (q: number, y: number) => 0.028 * Math.min(1, Math.max(0, 0.95 - y)) * (Math.sin(q * 8 + y * 3) + 0.5 * Math.sin(q * 13));
  const gown = put(body, loft([
    [0.01, 0.31, 0.28, -0.05], [0.25, 0.245, 0.215, -0.03], [0.55, 0.19, 0.155, -0.01], [0.85, 0.156, 0.120, 0], [1.00, 0.132, 0.099, 0], [1.14, 0.150, 0.120, 0.008], [1.26, 0.163, 0.112, 0],
    [1.335, 0.148, 0.091, -0.010], [1.375, 0.100, 0.073, -0.012], [1.425, 0.064, 0.062, -0.010],
  ], { rows: 80, seg: 96, fold }), silk);
  const torso = pivot(body, 0, 0.92);
  const head = pivot(torso, 0, 0.525, 0.004);
  const face = createHead('ta-dao');
  head.add(face.group);
  const arms = [1, -1].map((s) => {
    const a = arm(torso, skin, s, 0.7, 0.154);
    hand(a.tip, skin, s, 0.22, 0.95, 0.02);
    put(a.a, loft([[-0.27 - sleeve, 0.075 + sleeve * 0.35, 0.09 + sleeve * 0.5, 0.01], [-0.27, 0.072, 0.082, 0.004], [-0.12, 0.060, 0.064, 0], [0.0, 0.053, 0.059, 0], [0.045, 0.012, 0.014, 0]], { rows: 34, seg: 40, fold: (q, y) => 0.01 * Math.max(0, -y * 2) * Math.sin(q * 6) }), silk);
    // Ống tay phủ tới cổ tay
    put(a.b, loft([[-0.225, 0.040 + sleeve * 0.3, 0.044 + sleeve * 0.45, 0.004], [-0.1, 0.047 + sleeve * 0.1, 0.050 + sleeve * 0.15, 0], [0.0, 0.052, 0.056, 0], [0.04, 0.045, 0.048, 0]], { rows: 24, seg: 36, fold: (q, y) => 0.004 * Math.sin(q * 5 + y * 30) }), silk);
    return a;
  });
  return { object, body, gown, head, arms, face, skin };
}

/** Quỷ Tân Nương: áo cưới đỏ, mũ phượng, mặt trắng như sứ rạn. */
export function createPaintedBride(): Ghost {
  const map = bridalSilk();
  const silk = fabric(map ? 0xffffff : 0xa01016, { side: THREE.DoubleSide, ...(map ? { map } : {}) });
  const skin = std(0x8f8a84, 0.6);
  const { object, body, gown, head, arms, face } = lady(silk, skin, 0.22);
  const flesh = face.materials[0]!;
  flesh.color.setRGB(0.92, 0.97, 1.0);
  flesh.roughness = 0.6;
  const gold = std(0xd2a040, 0.3, { metalness: 0.7, emissive: 0x2a1a04, emissiveIntensity: 0.4 });
  const ruby = std(0x8a0a10, 0.2, { emissive: 0x500408 });
  const line = std(0x1a0a08, 0.9);
  const dark = std(0x050304, 0.3, { emissive: 0xb01810, emissiveIntensity: 0.4 });
  const lip = std(0xa00c14, 0.5);
  const veil = new THREE.MeshStandardMaterial({ color: 0xb01018, roughness: 0.9, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
  cracks(face.group, line);
  for (const e of face.eyes) put(face.group, new THREE.SphereGeometry(0.0118, 16, 12), dark, e.x, e.y, e.z - 0.0028, false).scale.set(1.2, 0.72, 0.8);
  put(face.group, new THREE.SphereGeometry(0.0075, 14, 10), lip, 0, 0.0335, 0.0955, false).scale.set(1.2, 0.95, 0.4);
  // Mũ phượng: vòng vàng, tua ngọc, hai cánh
  put(head, loft([[0.150, 0.100, 0.120, -0.016], [0.17, 0.106, 0.127, -0.016], [0.20, 0.104, 0.124, -0.018]], { rows: 8, seg: 48 }), gold).rotation.x = -0.1;
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * 0.27;
    const h = 0.03 + 0.035 * Math.cos(a * 1.4);
    const f = put(head, new THREE.ConeGeometry(0.014, h, 6), gold, Math.sin(a) * 0.102, 0.205 + h / 2, Math.cos(a) * 0.115 - 0.028);
    f.rotation.set(0.12 * Math.cos(a), 0, -a * 0.4);
    put(head, new THREE.SphereGeometry(0.0085, 10, 8), i % 2 ? gold : ruby, Math.sin(a) * 0.107, 0.195, Math.cos(a) * 0.122 - 0.02);
  }
  const tassels = [-1, 1].flatMap((s) => [0, 1, 2].map((i) => { const p = pivot(head, s * (0.094 + i * 0.006), 0.175, 0.045 - i * 0.032); for (let k = 0; k < 7; k++) put(p, new THREE.SphereGeometry(0.005, 8, 6), k % 3 ? gold : ruby, 0, -0.018 - k * 0.017, 0, false); return p; }));
  const cloth = put(head, loft([[-0.62, 0.21, 0.17, -0.08], [-0.2, 0.155, 0.145, -0.05], [0.1, 0.125, 0.145, -0.03], [0.26, 0.108, 0.128, -0.025], [0.33, 0.03, 0.04, -0.03]], { rows: 40, seg: 60, from: 0.85, to: Math.PI * 2 - 0.85, fold: (q, y) => 0.008 * Math.max(0, 0.3 - y) * Math.sin(q * 9) }), veil, 0, 0, 0, false);
  const mats = [silk, skin, gold, ruby, line, dark, lip, ...face.materials];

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
      const gate = mode === 'gate' || mode === 'snatch';
      t += dt * (mood.stunned && !gate ? 0.05 : 1);
      hit = Math.max(0, hit - dt * 6);
      const w = mode === 'snatch' ? 1 : mood.windup;
      body.position.y = 0.07 + Math.sin(t * 1.3) * 0.035 + w * 0.08;
      body.rotation.z = Math.sin(t * 0.7) * 0.025;
      gown.rotation.y = Math.sin(t * 0.6) * 0.08;
      head.rotation.x = 0.16 - w * 0.3;
      head.rotation.z = Math.sin(t * 0.8) * 0.06 + (Math.sin(t * 5.1) > 0.975 ? 0.3 : 0);
      tassels.forEach((p, i) => { p.rotation.z = Math.sin(t * 2.3 + i) * 0.12; p.rotation.x = Math.sin(t * 1.9 + i) * 0.1; });
      cloth.rotation.y = Math.sin(t * 1.1) * 0.03;
      arms.forEach((a, i) => {
        a.a.rotation.x = approach(a.a.rotation.x, -0.55 - w * 1.15 + Math.sin(t * 1.5 + i * 2) * 0.05, dt * 11);
        a.b.rotation.x = -0.75 + w * 0.6;
      });
      silk.emissive.setHex(mood.angry ? 0x300402 : 0x0c0102).lerp(FLASH, hit * 0.3);
      dark.emissiveIntensity = 0.4 + w * 3;
      veil.opacity = 0.42 * presence;
      fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Tiểu Mỹ: áo choàng dài kín cổ tay, khăn đen hoa đỏ quấn cổ. Trong nghi thức chỉ còn cái đầu bay, rồi trơ đầu lâu. */
export function createScarfWoman(): Ghost {
  const robe = fabric(0x3b2a3c, { side: THREE.DoubleSide });
  const skin = std(0xc6a896, 0.45);
  const map = tex.scarfCloth();
  const scarfMat = fabric(map ? 0xffffff : 0x0b090b, { side: THREE.DoubleSide, ...(map ? { map } : {}) });
  const belt = fabric(0x1c141e);
  const l = lady(robe, skin, 0.03);
  const { object, body, head, arms, face } = l;
  face.materials[0]!.color.setRGB(0.98, 0.98, 1.0);
  skin.color.set(face.skin).multiply(new THREE.Color(0.95, 0.95, 0.98));
  const thread = std(0x8a0c10, 0.7);
  const smoke = tex.glow();
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0x08070a, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, ...(smoke ? { map: smoke } : {}) });
  put(body, loft([[0.965, 0.140, 0.107, 0], [1.0, 0.138, 0.105, 0], [1.04, 0.142, 0.109, 0]], { rows: 6, seg: 44 }), belt);
  const neck = pivot(body, 0, 1.42);
  const scarf = pivot(neck, 0, 0);
  put(scarf, loft([[-0.055, 0.098, 0.090, -0.004], [-0.02, 0.086, 0.084, -0.002], [0.025, 0.074, 0.078, 0], [0.055, 0.066, 0.070, 0.002]], { rows: 22, seg: 56, fold: (q, y) => 0.005 * Math.sin(y * 170 + q * 2) }), scarfMat);
  const tail = put(scarf, loft([[-0.46, 0.055, 0.006, 0.02], [-0.2, 0.045, 0.012, 0.03], [0, 0.028, 0.016, 0.02]], { rows: 24, seg: 24, fold: (q, y) => 0.004 * Math.sin(q * 5 + y * 26) }), scarfMat, 0.055, -0.02, 0.075);
  // Đường chỉ quanh cổ, thấy khi khăn tuột
  const seam = put(neck, new THREE.TorusGeometry(0.0555, 0.0022, 6, 40), thread, 0, 0.022, -0.006, false);
  seam.rotation.x = Math.PI / 2;
  // Đầu lâu còn lại sau khi tan hết khói
  const bone = std(0x9a8f78, 0.7);
  const hollow = std(0x080605, 0.9);
  const skull = pivot(object, 0, 0.14);
  put(skull, new THREE.SphereGeometry(0.098, 28, 20), bone, 0, 0.03, -0.012).scale.set(0.9, 0.95, 1.12);
  put(skull, new THREE.BoxGeometry(0.088, 0.062, 0.07, 4, 3, 3), bone, 0, -0.05, 0.052);
  put(skull, new THREE.SphereGeometry(0.052, 18, 12), bone, 0, -0.092, 0.036).scale.set(0.95, 0.42, 1);
  for (const s of [-1, 1]) {
    put(skull, new THREE.SphereGeometry(0.024, 16, 12), hollow, s * 0.037, 0.012, 0.081, false).scale.set(1, 0.92, 0.6);
    put(skull, new THREE.SphereGeometry(0.03, 14, 10), bone, s * 0.05, -0.026, 0.05).scale.set(0.7, 0.45, 1);
  }
  put(skull, new THREE.ConeGeometry(0.0135, 0.03, 3), hollow, 0, -0.022, 0.09, false);
  for (let i = 0; i < 8; i++) for (const y of [-0.068, -0.082]) put(skull, new THREE.BoxGeometry(0.0085, 0.013, 0.006), bone, (i - 3.5) * 0.0098, y, 0.088 - Math.abs(i - 3.5) * 0.0022, false);
  skull.rotation.set(-0.12, 0.2, 0.35);
  skull.visible = false;
  const trail = Array.from({ length: 9 }, (_, i) => { const m = put(object, new THREE.PlaneGeometry(0.62, 0.62), smokeMat, 0, 1.4, -0.12 - i * 0.12, false); m.rotation.y = i; return m; });
  const cloths = [robe, scarfMat, belt, skin, thread];
  const flesh = [...face.materials];
  const rest = head.position.clone();
  const parent = head.parent!;

  let t = 0;
  let hit = 0;
  let presence = 0;
  let mood = CALM;
  let mode = '';
  let slip = 0;
  let height = 1.45;
  const last = new THREE.Vector3();
  let gait = 0;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setMode(m) { mode = m; },
    animate(dt) {
      const flying = mode === 'hover' || mode === 'aim' || mode === 'dash' || mode === 'down' || mode === 'skull';
      t += dt * (mood.stunned && !flying ? 0.05 : 1);
      hit = Math.max(0, hit - dt * 6);
      const v = dt > 0 ? Math.min(4, last.distanceTo(object.position) / dt) : 0;
      last.copy(object.position);
      gait += v * dt * 3.2;
      const w = mood.windup;
      body.visible = !flying;
      skull.visible = mode === 'skull';
      if (flying && head.parent !== object) object.add(head);
      if (!flying && head.parent !== parent) { parent.add(head); head.position.copy(rest); height = 1.45; }
      head.visible = mode !== 'skull';
      if (flying) {
        height = approach(height, mode === 'down' ? 0.1 : mode === 'dash' ? 1.3 : 1.5 + Math.sin(t * 3) * 0.1, dt * (mode === 'down' ? 12 : 6));
        head.position.set(0, height, 0);
        head.rotation.set(mode === 'dash' ? 0.35 : mode === 'aim' ? -0.25 + Math.sin(t * 40) * 0.04 : 0, 0, mode === 'down' ? 1.1 + Math.sin(t * 22) * 0.12 : Math.sin(t * 2.6) * 0.18);
      } else {
        body.position.y = Math.abs(Math.sin(gait)) * 0.03;
        body.rotation.x = 0.04 + Math.min(0.22, v * 0.07) - w * 0.12;
        body.rotation.z = Math.sin(gait) * 0.035;
        head.rotation.x = -body.rotation.x + (mood.open ? 0 : 0.05);
        head.rotation.z = mood.open ? 0.55 + Math.sin(t * 9) * 0.05 : Math.sin(t * 0.9) * 0.05;
        arms.forEach((a, i) => {
          a.a.rotation.x = approach(a.a.rotation.x, -0.15 - w * 1.6 + Math.sin(gait + i * Math.PI) * 0.35, dt * 13);
          a.b.rotation.x = -0.3 - w * 0.35;
        });
      }
      slip = approach(slip, mood.open ? 1 : 0, dt * 9);
      scarf.position.set(0, -0.075 * slip, 0.012 * slip);
      scarf.scale.setScalar(1 + 0.28 * slip);
      tail.rotation.x = Math.sin(t * 2) * 0.06 - 0.1;
      seam.scale.setScalar(1 + slip * 0.06);
      trail.forEach((m, i) => { m.visible = flying && mode !== 'skull'; m.position.set(Math.sin(t * 5 + i) * 0.04 * i, height - i * 0.05 * (mode === 'down' ? 0 : 1), -0.05 - i * (mode === 'dash' ? 0.2 : 0.07)); m.scale.setScalar(1 - i * 0.07); });
      smokeMat.opacity = 0.75 * presence;
      robe.emissive.setHex(mood.angry ? 0x240806 : 0x000000).lerp(FLASH, hit * 0.25);
      face.materials[0]!.emissive.setHex(flying ? 0x140404 : 0x000000).lerp(FLASH, hit * 0.25);
      face.blink(flying ? 0 : Math.sin(t * 0.9) > 0.985 ? 1 : 0);
      fade([...cloths, bone, hollow, ...flesh], presence);
    },
    dispose: () => { if (head.parent !== object) object.add(head); disposeTree(object); },
  };
}
