import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Ghost } from './actors';
import { taperTube, v3 } from './animals';
import { arm, fabric, hand, loft, pivot } from './body';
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
  mesh.castShadow = mesh.receiveShadow = shadow;
  parent.add(mesh);
  return mesh;
}
function fade(mats: THREE.Material[], presence: number): void {
  const solid = presence > 0.995;
  for (const m of mats) { m.opacity = presence; if (m.transparent === solid) { m.transparent = !solid; m.needsUpdate = true; } }
}
const merged = (list: THREE.BufferGeometry[]) => { const g = mergeGeometries(list); list.forEach((x) => x.dispose()); return g; };
/** Dải mềm nối nhiều khớp, lượn như ở trong nước. */
function ribbon(parent: THREE.Object3D, n: number, len: number, make: (i: number) => THREE.BufferGeometry, m: THREE.Material): THREE.Group[] {
  const out: THREE.Group[] = [];
  let at = parent;
  for (let i = 0; i < n; i++) { const g = pivot(at, 0, i ? -len : 0); put(g, make(i), m); out.push(g); at = g; }
  return out;
}

/** Tử Mẫu Âm Thai: hình người đàn bà bện toàn bằng tóc, mặt trắng khuất sau mái, bốn bím tóc vươn ra từ lưng. */
export function createHairMother(): Ghost {
  const object = new THREE.Group();
  const body = pivot(object, 0, 0.05);
  const hair = std(0x0c0a0b, 0.36, { emissive: 0x100204, side: THREE.DoubleSide });
  const core = std(0x050304, 0.9, { side: THREE.DoubleSide });
  const pale = std(0x7d807c, 0.65);
  const heart = std(0x200204, 0.4, { emissive: 0xff2010, emissiveIntensity: 0.8 });
  // Lõi thân và mấy lớp tóc phủ ngoài, đổ dài xuống sàn
  put(body, loft([[0, 0.36, 0.33, -0.04], [0.35, 0.22, 0.19, -0.02], [0.85, 0.145, 0.11, 0], [1.1, 0.125, 0.092, 0], [1.3, 0.155, 0.11, 0], [1.44, 0.125, 0.082, -0.01], [1.5, 0.05, 0.05, -0.01]], { rows: 60, seg: 72, fold: (q, y) => 0.014 * Math.sin(q * 14 + y * 5) + 0.008 * Math.sin(q * 33) }), core);
  const drop = (n: number, r0: number, r1: number, y0: number, seed: number) => merged(Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + seed;
    const w = 0.05 * Math.sin(i * 3.7 + seed);
    const end = 0.02 + 0.09 * Math.abs(Math.sin(i * 2.1));
    const p = (r: number, y: number, j: number) => v3(Math.sin(a + j) * r, y, Math.cos(a + j) * r * 0.86);
    return taperTube([p(r0 * 0.7, y0, 0), p(r0, y0 - 0.22, w), p(r0 * 0.95, y0 * 0.55, w * 2), p((r0 + r1) / 2, y0 * 0.26, w), p(r1, end, w * 3)], (k) => 0.016 * (1 - k * 0.7), 26, 5);
  }));
  const layers = [drop(62, 0.165, 0.44, 1.42, 0), drop(50, 0.15, 0.36, 1.3, 1.1)].map((g) => { const p = pivot(body, 0, 0); put(p, g, hair); return p; });
  const pulse = put(body, new THREE.SphereGeometry(0.075, 26, 18), heart, 0, 0.98, 0.075, false);

  const head = pivot(body, 0, 1.44, 0.01);
  const face = createHead('ta-dao');
  face.hair.visible = false;
  head.add(face.group);
  for (const m of face.materials) m.color.setRGB(0.72, 0.78, 0.8);
  const eye = std(0x020202, 0.15, { emissive: 0xa01008, emissiveIntensity: 0.5 });
  for (const e of face.eyes) put(face.group, new THREE.SphereGeometry(0.0128, 16, 12), eye, e.x, e.y, e.z - 0.003, false).scale.set(1.2, 0.8, 0.8);
  // Mái tóc: phủ từ đỉnh, hai mảng trước chừa một khe mặt
  const mane = pivot(head, 0, 0);
  put(mane, merged(Array.from({ length: 96 }, (_, i) => {
    const a = 0.24 + (i / 95) * (Math.PI * 2 - 0.48);
    const front = Math.cos(a) > 0.45;
    const s = Math.sin(a); const c = Math.cos(a);
    const l = front ? 0.5 + 0.12 * Math.sin(i * 2.7) : 0.9 + 0.18 * Math.sin(i * 1.9);
    return taperTube([v3(s * 0.012, 0.285, c * 0.012 - 0.024), v3(s * 0.085, 0.245, c * 0.1 - 0.018), v3(s * 0.108, 0.13, c * 0.124 - 0.012), v3(s * 0.104, -0.02, c * 0.116 - 0.01), v3(s * 0.13 + 0.02 * Math.sin(i), 0.12 - l, c * 0.13 - 0.02)], (k) => 0.0125 * (1 - k * 0.72), 24, 5);
  })), hair);
  put(mane, new THREE.SphereGeometry(0.104, 28, 20), core, 0, 0.158, -0.03).scale.set(0.95, 1.12, 1.02);

  const arms = [1, -1].map((s) => {
    const a = arm(body, pale, s, 0.66, 0.15);
    a.a.position.y = 0.92;
    hand(a.tip, pale, s, 0.1, 0.92, 0.035);
    put(a.a, new THREE.SphereGeometry(0.075, 20, 14), core, -s * 0.02, 0.0, 0).scale.set(1.1, 0.95, 1.1);
    put(a.a, loft([[-0.3, 0.046, 0.05], [-0.1, 0.056, 0.062], [0.03, 0.06, 0.066], [0.06, 0.01, 0.01]], { rows: 24, seg: 28, fold: (q, y) => 0.006 * Math.sin(q * 9 + y * 22) }), hair);
    return a;
  });
  // Bốn bím tóc sau lưng, mỗi bím ba tao xoắn
  const braids = ([[0.15, 1.3, 1], [-0.15, 1.3, -1], [0.17, 1.0, 1], [-0.17, 1.0, -1]] as const).map(([x, y, s], j) => {
    const root = pivot(body, x, y, -0.09);
    const make = (i: number) => { const r = 0.036 * (1 - i / 9); return merged([0, 1, 2].map((k) => taperTube(Array.from({ length: 7 }, (_, q) => { const a = (k * Math.PI * 2) / 3 + q * 0.95; return v3(Math.cos(a) * r * 0.62, 0.02 - q * 0.036, Math.sin(a) * r * 0.62); }), () => r * 0.62, 18, 7))); };
    return { links: ribbon(root, 8, 0.19, make, hair), s, j };
  });
  const mats = [hair, core, pale, heart, eye, ...face.materials];
  let t = 0;
  let hit = 0;
  let presence = 0;
  let mood = CALM;
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    animate(dt) {
      t += dt * (mood.stunned ? 0.06 : 1);
      hit = Math.max(0, hit - dt * 6);
      const w = mood.windup;
      body.position.y = 0.05 + Math.sin(t * 1.2) * 0.02 + w * 0.07;
      layers.forEach((l, i) => { l.rotation.y = Math.sin(t * 0.6 + i * 2) * 0.12; l.scale.set(1 + 0.05 * Math.sin(t * 1.3 + i), 1, 1 + 0.05 * Math.cos(t * 1.1 + i)); });
      head.rotation.set(0.24 - w * 0.4 + (mood.stunned ? 0.35 : 0), Math.sin(t * 0.5) * 0.12, Math.sin(t * 0.8) * 0.09 + (Math.sin(t * 4.3) > 0.97 ? 0.32 : 0));
      mane.rotation.z = Math.sin(t * 1.4) * 0.02;
      arms.forEach((a, i) => { a.a.rotation.x = approach(a.a.rotation.x, -0.35 - w * 1.35 + Math.sin(t * 1.3 + i * 2) * 0.05, dt * 11); a.a.rotation.z = (i ? -1 : 1) * (0.1 + w * 0.12); a.b.rotation.x = -0.35 + w * 0.2; });
      braids.forEach(({ links, s, j }) => links.forEach((g, i) => {
        // Khớp gốc giơ bím ngang vai, các khớp sau uốn sóng; lấy đà thì cong ngược như bọ cạp
        const base = i === 0 ? s * (j < 2 ? 1.95 : 1.35) : s * (0.05 - w * 0.13);
        g.rotation.z = approach(g.rotation.z, base + Math.sin(t * 1.7 - i * 0.7 + j * 1.6) * (i ? 0.17 : 0.1), dt * 9);
        g.rotation.x = approach(g.rotation.x, (i ? -0.08 : -0.2) - w * (i ? 0.14 : 0.3) + Math.sin(t * 1.3 - i * 0.6 + j) * 0.1, dt * 9);
      }));
      const beat = Math.max(0, Math.sin(t * 2.4)) ** 6;
      heart.emissiveIntensity = 0.5 + beat * 1.6 + w * 1.5;
      pulse.scale.set(1 + beat * 0.1, 1.3 + beat * 0.12, 0.62);
      eye.emissiveIntensity = 0.5 + w * 3;
      hair.emissive.setHex(mood.angry ? 0x380604 : 0x100204).lerp(FLASH, hit * 0.3);
      fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Quỷ Cờ Bạc: nhà cái gầy guộc ba tay, áo gấm mục, mũ quả dưa, hạt xúc xắc xương cháy đỏ giữa ngực. */
export function createDiceBanker(): Ghost {
  const object = new THREE.Group();
  const body = pivot(object, 0, 0);
  const brocade = fabric(0x3c1512, { side: THREE.DoubleSide });
  const trim = std(0x8a6a2c, 0.45, { metalness: 0.4 });
  const dark = fabric(0x0f0c0c, { side: THREE.DoubleSide });
  const bone = std(0x9a8c6c, 0.6);
  const ember = std(0xe8d8b0, 0.4, { emissive: 0xff3a10, emissiveIntensity: 0.4 });
  const gown = put(body, loft([[0.02, 0.33, 0.29, -0.02], [0.3, 0.26, 0.225, -0.01], [0.7, 0.2, 0.155, 0], [0.95, 0.172, 0.13, 0], [1.2, 0.195, 0.128, 0], [1.38, 0.2, 0.105, -0.01], [1.46, 0.12, 0.08, -0.012], [1.5, 0.062, 0.062, -0.01]], { rows: 80, seg: 90, square: 2.2, fold: (q, y) => 0.024 * Math.min(1, Math.max(0, 0.95 - y)) * (Math.sin(q * 9 + y * 4) + 0.5 * Math.sin(q * 17 - y * 8)) }), brocade);
  put(body, loft([[0.93, 0.176, 0.134, 0], [0.97, 0.178, 0.136, 0], [1.0, 0.176, 0.133, 0]], { rows: 6, seg: 60 }), dark);
  // Đồng tiền và thẻ nợ treo quanh lưng
  const coins = Array.from({ length: 13 }, (_, i) => {
    const a = (i / 13) * Math.PI * 2;
    const p = pivot(body, Math.sin(a) * 0.182, 0.95, Math.cos(a) * 0.14);
    p.rotation.y = a;
    for (let k = 0; k < 2 + (i % 3); k++) { const c = put(p, new THREE.TorusGeometry(0.019, 0.007, 7, 18), trim, 0, -0.03 - k * 0.043, 0.012); c.rotation.y = k * 0.4; }
    return p;
  });
  const chest = put(body, new THREE.BoxGeometry(0.1, 0.1, 0.1, 3, 3, 3), ember, 0, 1.22, 0.135);
  chest.rotation.set(0.6, 0.7, 0);
  for (const [x, y] of [[0, 0], [-0.025, 0.025], [0.025, -0.025]] as const) put(chest, new THREE.CircleGeometry(0.011, 12), dark, x, y, 0.0505, false);

  const neck = pivot(body, 0, 1.47, 0.01);
  const face = createHead('luc-phi', 'gia');
  neck.add(face.group);
  neck.scale.set(0.86, 1.03, 0.92);
  face.materials[0]!.color.setRGB(0.55, 0.60, 0.52);
  const eye = std(0x040202, 0.2, { emissive: 0xffa020, emissiveIntensity: 1.4 });
  for (const e of face.eyes) put(face.group, new THREE.SphereGeometry(0.0125, 14, 10), eye, e.x, e.y, e.z - 0.003, false).scale.set(1.2, 0.62, 0.8);
  put(neck, loft([[0.17, 0.107, 0.13, -0.017], [0.2, 0.107, 0.128, -0.018], [0.25, 0.088, 0.104, -0.022], [0.285, 0.045, 0.053, -0.025], [0.292, 0.001, 0.001, -0.025]], { rows: 26, seg: 60, fold: (q) => 0.0022 * Math.cos(q * 6) }), dark).rotation.x = -0.12;
  put(neck, new THREE.SphereGeometry(0.014, 12, 10), ember, 0, 0.29, -0.06, false);
  // Bím tóc sau gáy
  put(neck, taperTube([v3(0, 0.12, -0.13), v3(0.01, -0.02, -0.16), v3(-0.02, -0.25, -0.17), v3(0.02, -0.5, -0.19)], (k) => 0.017 * (1 - k * 0.6), 40, 8), dark);

  const sleeve = (a: THREE.Object3D, b: THREE.Object3D) => {
    put(a, loft([[-0.31, 0.062, 0.072], [-0.12, 0.064, 0.07], [0, 0.07, 0.074], [0.045, 0.05, 0.05], [0.065, 0.004, 0.004]], { rows: 26, seg: 36 }), brocade);
    put(b, loft([[-0.2, 0.1, 0.13, 0.01], [-0.08, 0.075, 0.09, 0], [0.03, 0.056, 0.062, 0]], { rows: 22, seg: 44, fold: (q, y) => 0.008 * Math.sin(q * 6 + y * 24) * (0.1 - y) * 3 }), brocade);
    put(b, loft([[-0.215, 0.103, 0.133, 0.01], [-0.195, 0.104, 0.134, 0.01]], { rows: 3, seg: 44 }), trim);
  };
  const arms = [1, -1].map((s) => { const a = arm(body, bone, s, 0.62, 0.178); a.a.position.y = 0.925; hand(a.tip, bone, s, 0.35, 1.08, 0.04); sleeve(a.a, a.b); return a; });
  // Tay thứ ba mọc giữa lưng, vắt qua vai
  const extra = arm(body, bone, 1, 0.62, 0.02);
  extra.a.position.set(0.05, 0.92, -0.11);
  hand(extra.tip, bone, 1, 0.3, 1.2, 0.05);
  sleeve(extra.a, extra.b);
  // Xúc xắc nhỏ bay vòng quanh
  const orbit = Array.from({ length: 5 }, (_, i) => { const m = put(body, new THREE.BoxGeometry(0.052, 0.052, 0.052), i % 2 ? bone : ember, 0, 0, 0); return m; });
  const mats = [brocade, trim, dark, bone, ember, eye, ...face.materials];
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
      const table = mode === 'deal' || mode === 'cheat' || mode === 'shuffle';
      t += dt * (mood.stunned && !table ? 0.06 : 1);
      hit = Math.max(0, hit - dt * 6);
      const w = mood.windup;
      body.position.y = Math.sin(t * 1.5) * 0.02 + 0.04;
      body.rotation.x = approach(body.rotation.x, table ? 0.16 : 0.07 + w * 0.12, dt * 6);
      gown.rotation.y = Math.sin(t * 0.8) * 0.06;
      neck.rotation.set((table ? 0.15 : 0.05) - w * 0.2, Math.sin(t * 0.7) * 0.16, Math.sin(t * 1.1) * 0.08 + (Math.sin(t * 3.7) > 0.96 ? -0.28 : 0));
      arms.forEach((a, i) => {
        const s = i ? -1 : 1;
        const mix = mode === 'shuffle' ? Math.sin(t * 13 + i * Math.PI) * 0.22 : 0;
        a.a.rotation.x = approach(a.a.rotation.x, table ? -0.95 + mix : -0.6 - w * (i ? 0.7 : 1.5) + Math.sin(t * 1.4 + i * 2) * 0.06, dt * 12);
        a.a.rotation.z = approach(a.a.rotation.z, table ? s * (0.16 + mix * 0.7) : s * 0.18, dt * 12);
        a.b.rotation.x = approach(a.b.rotation.x, table ? -0.45 : -0.85 + w * 0.7, dt * 12);
      });
      extra.a.rotation.x = approach(extra.a.rotation.x, table ? 0.5 : -2.35 - w * 0.4 + Math.sin(t * 1.9) * 0.08, dt * 12);
      extra.a.rotation.z = -0.34 + Math.sin(t * 1.2) * 0.05;
      extra.b.rotation.x = table ? -0.2 : -1.55 + Math.sin(t * 2.3) * 0.12 + w * 0.9;
      coins.forEach((c, i) => { c.rotation.x = Math.sin(t * 2.1 + i) * 0.1 - 0.05; });
      orbit.forEach((m, i) => { const a = t * (1.2 + w * 3) + i * 1.257; const r = 0.46 + 0.05 * Math.sin(t * 2 + i); m.position.set(Math.cos(a) * r, 1.15 + 0.16 * Math.sin(t * 1.6 + i * 1.9), Math.sin(a) * r); m.rotation.set(t * 2 + i, t * 1.6 + i * 2, 0); });
      chest.rotation.y = 0.7 + t * 0.6;
      ember.emissiveIntensity = 0.3 + 0.15 * Math.sin(t * 5) + w * 0.9;
      eye.emissiveIntensity = 1.3 + w * 3;
      brocade.emissive.setHex(mood.angry ? 0x2c0602 : 0x000000).lerp(FLASH, hit * 0.3);
      fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}

/** Đầu cá trê bẹt: miệng rộng, tám sợi râu, mắt nhỏ trắng đục. Mõm hướng +z. */
function catHead(parent: THREE.Object3D, size: number, skin: THREE.Material, belly: THREE.Material, eye: THREE.Material, gum: THREE.Material) {
  const root = pivot(parent, 0, 0);
  root.scale.setScalar(size);
  const lay = (g: THREE.BufferGeometry) => { g.rotateX(Math.PI / 2); return g; };
  put(root, lay(loft([[-0.2, 0.125, 0.12, 0.0], [-0.08, 0.15, 0.108, -0.005], [0.06, 0.152, 0.086, -0.008], [0.16, 0.132, 0.058, -0.006], [0.215, 0.09, 0.03, 0.0], [0.232, 0.002, 0.002, 0.004]], { rows: 40, seg: 50, square: 2.3 })), skin);
  const jaw = pivot(root, 0, -0.03, -0.08);
  put(jaw, lay(loft([[-0.06, 0.1, 0.045, 0.03], [0.08, 0.138, 0.042, 0.024], [0.2, 0.118, 0.028, 0.014], [0.275, 0.07, 0.014, 0.008], [0.29, 0.002, 0.002, 0.006]], { rows: 30, seg: 44, square: 2.3 })), belly);
  const maw = put(root, new THREE.SphereGeometry(0.1, 28, 16), gum, 0, -0.022, 0.08, false);
  maw.scale.set(1.15, 0.3, 1.18);
  const teeth = merged(Array.from({ length: 30 }, (_, i) => { const a = ((i / 29) - 0.5) * 2.5; const g = new THREE.ConeGeometry(0.0045, 0.022, 5); g.rotateX(Math.PI); g.translate(Math.sin(a) * 0.112, -0.028, 0.075 + Math.cos(a) * 0.115); return g; }));
  put(root, teeth, belly, 0, 0, 0, false);
  for (const s of [-1, 1]) { put(root, new THREE.SphereGeometry(0.026, 20, 16), eye, s * 0.098, 0.056, 0.135, false); const lid = put(root, new THREE.TorusGeometry(0.027, 0.0085, 8, 22), skin, s * 0.104, 0.058, 0.143, false); lid.rotation.set(-0.35, s * 0.6, 0); }
  const beard = Array.from({ length: 8 }, (_, i) => {
    const s = i % 2 ? 1 : -1; const k = Math.floor(i / 2);
    const p = pivot(root, s * [0.115, 0.05, 0.1, 0.045][k]!, [-0.005, 0.028, -0.055, -0.06][k]!, [0.165, 0.205, 0.15, 0.2][k]!);
    const l = [0.62, 0.3, 0.46, 0.34][k]!;
    put(p, taperTube([v3(0, 0, 0), v3(s * l * 0.3, 0.03, l * 0.18), v3(s * l * 0.62, -0.07 * l, l * 0.14), v3(s * l * 0.85, -0.45 * l, l * 0.02)], (q) => 0.0105 * (1 - q * 0.85), 34, 8), skin);
    return { p, s, k };
  });
  return { root, jaw, beard };
}

/** Ngư Yêu: người đàn bà váy đen che mạng, dưới mạng là đầu cá trê. Xuống nước thì hiện nguyên con cá dài hơn hai mét. */
export function createCatfish(): Ghost {
  const object = new THREE.Group();
  const lady = pivot(object, 0, 0);
  const hide = tex.eelSkin();
  const slick = std(hide ? 0x8fa098 : 0x2c3632, 0.42, { emissive: 0x020606, ...(hide ? { map: hide } : {}) });
  const belly = std(0x5c6052, 0.5);
  const eye = std(0xd8e0d0, 0.12, { emissive: 0xa8ffd0, emissiveIntensity: 0.5 });
  const gum = std(0x3a0c10, 0.3);
  const silk = fabric(0x0b0d10, { side: THREE.DoubleSide });
  silk.roughness = 0.5;
  const weed = std(0x1c3422, 0.35, { side: THREE.DoubleSide, emissive: 0x020a04 });
  const gown = put(lady, loft([[0.01, 0.4, 0.38, -0.08], [0.3, 0.28, 0.25, -0.04], [0.7, 0.19, 0.155, 0], [1.0, 0.142, 0.108, 0], [1.2, 0.158, 0.124, 0.008], [1.38, 0.178, 0.104, -0.006], [1.47, 0.12, 0.078, -0.012], [1.55, 0.07, 0.066, -0.008]], { rows: 90, seg: 100, fold: (q, y) => 0.034 * Math.min(1, Math.max(0, 1 - y)) * (Math.sin(q * 8 + y * 5) + 0.5 * Math.sin(q * 15 - y * 6)) }), silk);
  const neck = pivot(lady, 0, 1.68, 0.02);
  const top = catHead(neck, 1.02, slick, belly, eye, gum);
  const veil = new THREE.MeshStandardMaterial({ color: 0x07090b, roughness: 0.8, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false });
  const lace = put(neck, loft([[-0.58, 0.3, 0.3, -0.03], [-0.25, 0.235, 0.27, 0.0], [0.02, 0.185, 0.25, 0.01], [0.14, 0.13, 0.17, -0.02], [0.185, 0.02, 0.03, -0.04]], { rows: 40, seg: 80, fold: (q, y) => 0.014 * Math.max(0, 0.15 - y) * Math.sin(q * 11) }), veil, 0, 0, 0, false);
  put(neck, loft([[0.095, 0.15, 0.17, -0.06], [0.12, 0.145, 0.165, -0.06], [0.17, 0.12, 0.14, -0.03], [0.215, 0.09, 0.1, -0.035], [0.22, 0.001, 0.001, -0.035]], { rows: 24, seg: 60 }), silk);
  // Tay áo tuôn thành rong
  const arms = [1, -1].map((s) => {
    const a = arm(lady, slick, s, 0.68, 0.166);
    a.a.position.y = 0.92;
    hand(a.tip, slick, s, 0.1, 1.12, 0.045);
    put(a.a, loft([[-0.3, 0.068, 0.078], [-0.1, 0.064, 0.07], [0.0, 0.07, 0.074], [0.045, 0.05, 0.05], [0.065, 0.004, 0.004]], { rows: 24, seg: 36 }), silk);
    const strands = Array.from({ length: 6 }, (_, i) => {
      const p = pivot(a.b, Math.sin(i * 1.05) * 0.05, -0.02, Math.cos(i * 1.05) * 0.055);
      return ribbon(p, 4, 0.17, (k) => { const g = loft([[-0.19, 0.022 * (1 - k * 0.2), 0.005], [-0.09, 0.032 * (1 - k * 0.18), 0.006], [0, 0.024 * (1 - k * 0.15), 0.005]], { rows: 10, seg: 12, fold: (_q, y) => 0.004 * Math.sin(y * 60) }); return g; }, weed);
    });
    return { ...a, strands };
  });

  // Nguyên hình: thân cá chia khúc để uốn
  const fish = pivot(object, 0, 0);
  const jawed = catHead(fish, 2.0, slick, belly, eye, gum);
  jawed.root.position.z = 0.95;
  const SEG = 9;
  const spine: THREE.Group[] = [];
  let at: THREE.Object3D = fish;
  for (let i = 0; i < SEG; i++) {
    const g = pivot(at, 0, 0, i ? -0.24 : 0.62);
    const r = (k: number) => 0.25 * (1 - 0.86 * (k / SEG) ** 1.4);
    const s = loft([[-0.29, r(i + 1) * 0.74, r(i + 1)], [-0.12, r(i + 0.5) * 0.82, r(i + 0.5) * 1.02], [0.05, r(i) * 0.86, r(i)]], { rows: 10, seg: 36 });
    s.rotateX(Math.PI / 2);
    put(g, s, slick);
    if (i > 0) { const f = loft([[0, 0.012, 0.13], [0.1, 0.007, 0.125], [0.15 + 0.02 * (i % 2), 0.002, 0.1]], { rows: 8, seg: 18 }); f.translate(0, r(i) * 0.86, -0.06); put(g, f, weed); }
    spine.push(g);
    at = g;
  }
  const tail = loft([[0, 0.012, 0.03], [0.14, 0.01, 0.17], [0.3, 0.002, 0.2]], { rows: 16, seg: 24 });
  tail.rotateX(-Math.PI / 2); tail.rotateZ(0); tail.translate(0, 0, -0.24);
  put(at, tail, weed);
  const fins = [-1, 1].map((s) => { const p = pivot(fish, s * 0.2, -0.08, 0.5); const g = loft([[0, 0.014, 0.05], [0.18, 0.01, 0.13], [0.34, 0.002, 0.08]], { rows: 14, seg: 20 }); g.rotateZ(-s * 1.75); put(p, g, weed); return p; });
  const splashMap = tex.glow();
  const foam = new THREE.SpriteMaterial({ color: 0xb8dce0, transparent: true, opacity: 0, depthWrite: false, ...(splashMap ? { map: splashMap } : {}) });
  const spray = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Sprite(foam); m.scale.setScalar(0.5 + (i % 3) * 0.2); fish.add(m); return m; });
  const mats = [slick, belly, eye, gum, silk, weed];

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
      const swim = mode === 'fight' || mode === 'beached';
      t += dt * (mood.stunned && !swim ? 0.06 : 1);
      hit = Math.max(0, hit - dt * 6);
      const w = mood.windup;
      lady.visible = !swim;
      fish.visible = swim;
      foam.opacity = mode === 'fight' ? 0.4 * presence : 0;
      if (swim) {
        const land = mode === 'beached';
        fish.position.y = land ? 0.24 + Math.abs(Math.sin(t * 9)) * 0.07 : -0.2 + Math.sin(t * 5) * 0.09;
        fish.rotation.set(land ? 0 : -0.12 + Math.sin(t * 5) * 0.1, 0, land ? 0.3 * Math.sin(t * 9) : 0.12 * Math.sin(t * 4));
        spine.forEach((g, i) => { g.rotation.y = Math.sin(t * (land ? 13 : 7) - i * 0.6) * (0.05 + i * 0.022) * (land ? 1.5 : 1); g.rotation.x = land ? -Math.max(0, Math.sin(t * 9)) * 0.08 * (i > 3 ? 1 : 0) : 0; });
        fins.forEach((f, i) => { f.rotation.z = Math.sin(t * 9 + i * Math.PI) * 0.35; });
        spray.forEach((m, i) => { const k = (t * 1.6 + i / 7) % 1; m.position.set(Math.sin(i * 2.6) * (0.3 + k * 0.4), 0.05 + Math.sin(k * Math.PI) * 0.45, 0.9 - i * 0.28); });
      } else {
        lady.position.y = Math.sin(t * 1.2) * 0.015;
        lady.rotation.z = Math.sin(t * 0.8) * 0.03;
        gown.rotation.y = Math.sin(t * 0.7) * 0.07;
        neck.rotation.set(-0.02 - w * 0.3 + (mood.stunned ? 0.3 : 0), Math.sin(t * 0.6) * 0.15, Math.sin(t * 0.9) * 0.08);
        lace.rotation.y = Math.sin(t * 1.0) * 0.05;
        veil.opacity = (0.4 - w * 0.25) * presence;
        arms.forEach((a, i) => {
          a.a.rotation.x = approach(a.a.rotation.x, -0.4 - w * 1.3 + Math.sin(t * 1.2 + i * 2) * 0.06, dt * 11);
          a.a.rotation.z = (i ? -1 : 1) * (0.14 + w * 0.1);
          a.b.rotation.x = -0.45 + w * 0.3;
          a.strands.forEach((r, j) => r.forEach((g, k) => { g.rotation.x = 0.1 + Math.sin(t * 2.1 - k * 0.8 + j) * 0.14 + (k ? 0 : 0.35 + w * 0.7); g.rotation.z = Math.sin(t * 1.6 - k * 0.7 + j * 1.3) * 0.13; }));
        });
      }
      for (const h of [top, jawed]) {
        h.jaw.rotation.x = 0.1 + w * 0.5 + 0.07 * (1 + Math.sin(t * (swim ? 7 : 2.2)));
        h.beard.forEach(({ p, s, k }, i) => { p.rotation.set(Math.sin(t * 1.9 + i) * 0.14, s * Math.sin(t * 1.4 + k) * 0.16, Math.sin(t * 2.3 + i * 0.8) * 0.15); });
      }
      eye.emissiveIntensity = 0.5 + w * 1.2;
      slick.emissive.setHex(mood.angry ? 0x200604 : 0x020606).lerp(FLASH, hit * 0.3);
      silk.emissive.setHex(0x000000).lerp(FLASH, hit * 0.22);
      fade(mats, presence);
    },
    dispose: () => disposeTree(object),
  };
}
