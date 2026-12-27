import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BOW_STEP, type BowRitual } from '../core/bowRitual';
import type { Vec2 } from '../core/types';
import { taperTube, v3 } from './animals';
import { fabric, loft, pivot } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

const N = -9.7;
const FRONT: Vec2 = { x: 0, z: -4.3 };
const STATUE: Vec2 = { x: 0, z: -8.3 };
const YELLOW = 0xffb040;
const GREEN = 0x4cff9a;

const merged = (list: THREE.BufferGeometry[]) => { const g = mergeGeometries(list); list.forEach((x) => x.dispose()); return g; };

/** Củ nhân sâm biết chạy: thân củ, hai chân rễ, chùm lá trên đầu. */
function ginseng(): { object: THREE.Group; animate(t: number): void } {
  const object = new THREE.Group();
  const root = new THREE.MeshStandardMaterial({ color: 0xc09a5c, roughness: 0.8, emissive: 0x4a3010, emissiveIntensity: 0.5 });
  const leaf = new THREE.MeshStandardMaterial({ color: 0x3c6a2c, roughness: 0.9, side: THREE.DoubleSide });
  const body = pivot(object, 0, 0.13);
  const put = (p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material) => { const q = new THREE.Mesh(g, m); q.castShadow = true; p.add(q); return q; };
  put(body, loft([[0, 0.035, 0.035], [0.06, 0.062, 0.055], [0.14, 0.05, 0.046], [0.19, 0.056, 0.052], [0.25, 0.03, 0.03], [0.27, 0.005, 0.005]], { rows: 22, seg: 22, fold: (q, y) => 0.003 * Math.sin(y * 130) + 0.002 * Math.sin(q * 5) }), root);
  const legs = [-1, 1].map((s) => { const p = pivot(body, s * 0.025, 0.02); put(p, taperTube([v3(0, 0, 0), v3(s * 0.012, -0.05, 0.006), v3(s * 0.006, -0.1, -0.004), v3(s * 0.016, -0.145, 0.014)], (k) => 0.02 * (1 - k * 0.8), 14, 8), root); return p; });
  const arms = [-1, 1].map((s) => { const p = pivot(body, s * 0.05, 0.16); put(p, taperTube([v3(0, 0, 0), v3(s * 0.05, 0.01, 0.01), v3(s * 0.09, -0.02, 0.02), v3(s * 0.13, -0.01, 0.04)], (k) => 0.013 * (1 - k * 0.85), 12, 7), root); return p; });
  for (let i = 0; i < 9; i++) { const g = new THREE.CircleGeometry(0.06, 10); g.scale(0.42, 1, 1); g.translate(0, 0.07, 0); g.rotateX(0.75); g.rotateY(i * 0.7); g.translate(0, 0.27 + (i % 3) * 0.02, 0); put(body, g, leaf); }
  return { object, animate(t) { body.position.y = 0.14 + Math.abs(Math.sin(t * 14)) * 0.06; body.rotation.z = Math.sin(t * 14) * 0.16; legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 14 + i * Math.PI) * 0.9; }); arms.forEach((l, i) => { l.rotation.z = Math.sin(t * 14 + i * 2) * 0.5; }); } };
}

/** Miếu đổ giữa rừng cây câm trên Đại Âm Sơn: tượng đá ngồi không đầu, hai cây nến, mấy nắp quan tài nhô khỏi nền. */
export function createBaiAmMieu(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x05080a);
  scene.fog = new THREE.FogExp2(0x0a1011, 0.055);
  b.block('dirt', 0, -0.1, -2, 40, 0.1, 30, { solid: false, tile: 3 });
  // Nền gạch miếu đã vỡ, cỏ đất chen vào
  for (let i = 0; i < 12; i++) for (let j = 0; j < 10; j++) if ((i * 7 + j * 5) % 9) b.block('stone', -5.4 + i * 0.98, -0.06 + ((i * 3 + j) % 4) * 0.008, -9.2 + j * 1.02, 0.94, 0.07, 0.97, { solid: false, rotY: Math.sin(i * 3 + j) * 0.02 });

  // Tường miếu sụp nham nhở: từng đoạn cao thấp khác nhau
  const run = (axis: 'x' | 'z', at: number, from: number, to: number, seed: number) => {
    const n = Math.ceil((to - from) / 0.72); const d = (to - from) / n;
    for (let i = 0; i < n; i++) {
      const c = from + d * (i + 0.5); const h = 1.95 + 0.85 * Math.sin(i * 1.7 + seed) * Math.sin(i * 0.6 + seed * 2) + ((i * 5 + seed) % 3) * 0.22;
      if (axis === 'x') b.block('rock', c, 0, at, d + 0.01, h, 0.24, { solid: false }); else b.block('rock', at, 0, c, 0.24, h, d + 0.01, { solid: false });
      const g = new THREE.DodecahedronGeometry(0.17 + (i % 3) * 0.05, 0); g.rotateY(i); g.scale(1.2, 0.7, 1); const [x, z] = axis === 'x' ? [c, at] : [at, c]; g.translate(x, h, z);
      const q = mergeReady(g); b.add('rock', q);
    }
  };
  const mergeReady = (g: THREE.BufferGeometry) => { const n = g.attributes.position!.count; g.setIndex(Array.from({ length: n }, (_, i) => i)); return g; };
  run('x', N - 0.1, -6.1, 6.1, 1); run('z', -6.1, N, 0.7, 2); run('z', 6.1, N, 0.7, 4); run('x', 0.7, -6.1, -0.35, 6); run('x', 0.7, 1.35, 6.1, 3);
  b.walls.push(
    { minX: -6.8, maxX: 6.8, minZ: -10.6, maxZ: N, low: true }, { minX: -6.8, maxX: -5.95, minZ: -10.6, maxZ: 6.4, low: true }, { minX: 5.95, maxX: 6.8, minZ: -10.6, maxZ: 6.4, low: true }, { minX: -6.8, maxX: 6.8, minZ: 5.6, maxZ: 6.4, low: true },
    { minX: -6.1, maxX: -0.35, minZ: 0.58, maxZ: 0.82, low: false }, { minX: 1.35, maxX: 6.1, minZ: 0.58, maxZ: 0.82, low: false },
  );
  // Cột và xà gãy
  for (const [x, z, h] of [[-4.9, -8.9, 3.4], [4.9, -8.9, 3.1], [-5.6, 0.28, 2.6], [5.6, 0.28, 3.3]] as const) { b.cylinder('redWood', x, 0, z, 0.15, 0.17, h, true, 16); b.cylinder('rock', x, 0, z, 0.24, 0.28, 0.16, false, 14); }
  { const g = new THREE.BoxGeometry(6.2, 0.22, 0.2); g.rotateZ(0.13); g.translate(-1.9, 3.2, -8.9); b.add('darkWood', g); const k = new THREE.BoxGeometry(0.18, 0.18, 7.2); k.rotateX(-0.11); k.translate(5.5, 2.9, -4.4); b.add('darkWood', k); }
  for (const s of [-0.42, 1.42]) b.block('redWood', s, 0, 0.7, 0.16, 2.7, 0.3, { solid: false });
  b.block('darkWood', 0.5, 2.65, 0.7, 2.3, 0.3, 0.26, { solid: false });
  b.plane(tex.sign('BÁI ÂM MIẾU', '#2a1a12', '#a8853f', 512, 128), 0.5, 2.8, 0.85, 1.7, 0.32);

  // Bệ và tượng ngồi không đầu
  b.block('rock', STATUE.x, 0, STATUE.z - 0.1, 2.7, 0.32, 1.7, { solid: false }); b.block('stone', STATUE.x, 0.32, STATUE.z - 0.15, 2.3, 0.42, 1.35, { solid: false });
  b.walls.push({ minX: -1.36, maxX: 1.36, minZ: N, maxZ: STATUE.z + 0.78, low: true });
  const stoneMat = new THREE.MeshStandardMaterial({ roughness: 0.95, emissive: 0x1c4a30, emissiveIntensity: 0, color: 0x6c6b62 });
  const idol = pivot(scene, STATUE.x, 0.74, STATUE.z - 0.15);
  const carve = (p: THREE.Object3D, g: THREE.BufferGeometry, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(g, stoneMat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const folds = (q: number, y: number) => 0.022 * Math.sin(q * 11 + y * 4) + 0.01 * Math.sin(q * 23 - y * 9);
  carve(idol, loft([[0, 0.92, 0.62, 0.1], [0.16, 0.9, 0.62, 0.1], [0.34, 0.66, 0.46, 0.03], [0.55, 0.44, 0.33, -0.05]], { rows: 34, seg: 90, square: 2.6, fold: folds }));
  carve(idol, loft([[0.38, 0.44, 0.33, -0.05], [0.8, 0.4, 0.29, -0.06], [1.2, 0.47, 0.29, -0.06], [1.46, 0.49, 0.25, -0.07], [1.6, 0.36, 0.2, -0.08], [1.68, 0.17, 0.155, -0.08], [1.8, 0.135, 0.13, -0.08]], { rows: 60, seg: 90, square: 2.3, fold: (q, y) => (y < 1.5 ? folds(q, y) * 0.8 : 0) }));
  // Vết cưa ở cổ, phẳng và sẫm
  const cut = new THREE.Mesh(new THREE.CircleGeometry(0.133, 34), new THREE.MeshStandardMaterial({ color: 0x1a1512, roughness: 0.5, emissive: 0x1a6038, emissiveIntensity: 0.2 }));
  cut.rotation.x = -Math.PI / 2; cut.position.set(0, 1.803, -0.08); idol.add(cut);
  for (const s of [-1, 1]) {
    carve(idol, taperTube([v3(s * 0.24, 1.4, -0.07), v3(s * 0.46, 1.38, -0.05), v3(s * 0.6, 1.08, 0.02), v3(s * 0.5, 0.74, 0.28), v3(s * 0.16, 0.62, 0.46)], (k) => 0.15 - 0.05 * k, 40, 24));
    for (let i = 0; i < 4; i++) carve(idol, taperTube([v3(s * 0.15, 0.6 + i * 0.03, 0.44), v3(s * 0.06, 0.58 + i * 0.032, 0.53), v3(-s * 0.03, 0.59 + i * 0.03, 0.55), v3(-s * 0.09, 0.6 + i * 0.03, 0.53)], (k) => 0.022 - 0.006 * k, 16, 10));
    carve(idol, loft([[-0.05, 0.02, 0.02], [0.02, 0.32, 0.24], [0.16, 0.3, 0.23], [0.24, 0.1, 0.09]], { rows: 18, seg: 40, fold: folds }), s * 0.56, 0.06, 0.4);
  }
  const heart = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0x60ffa0, transparent: true, opacity: 0, depthWrite: false, ...(tex.glow() ? { map: tex.glow()! } : {}) }));
  heart.position.set(0, 1.2, 0.34); heart.scale.setScalar(0.9); idol.add(heart);
  // Bàn thờ, lư nhang, hai cây nến trắng lớn
  b.block('darkWood', 0, 0.56, STATUE.z + 0.92, 2.1, 0.07, 0.46, { solid: false });
  for (const x of [-0.94, 0.94]) b.block('darkWood', x, 0, STATUE.z + 0.92, 0.1, 0.56, 0.4, { solid: false });
  b.walls.push({ minX: -1.1, maxX: 1.1, minZ: STATUE.z + 0.6, maxZ: STATUE.z + 1.17, low: true });
  b.cylinder('brass', 0, 0.63, STATUE.z + 0.92, 0.17, 0.1, 0.15, false, 26); b.cylinder('brass', 0, 0.76, STATUE.z + 0.92, 0.19, 0.19, 0.025, false, 26);
  const ember = new THREE.MeshBasicMaterial({ color: 0xff5020 });
  const sticks = Array.from({ length: 3 }, (_, i) => { b.cylinder('redWood', -0.05 + i * 0.05, 0.76, STATUE.z + 0.92, 0.004, 0.004, 0.3, false, 6); const m = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), ember); m.position.set(-0.05 + i * 0.05, 1.065, STATUE.z + 0.92); scene.add(m); return m; });
  const flameMat = new THREE.MeshBasicMaterial({ color: YELLOW, transparent: true, opacity: 0.92, depthWrite: false, blending: THREE.AdditiveBlending });
  const haloMat = new THREE.SpriteMaterial({ color: YELLOW, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, ...(tex.glow() ? { map: tex.glow()! } : {}) });
  const wax = new THREE.MeshStandardMaterial({ color: 0xd8d2c0, roughness: 0.4, emissive: YELLOW, emissiveIntensity: 0.12 });
  const flames = [-0.75, 0.75].map((x) => {
    const c = new THREE.Mesh(loft([[0, 0.062, 0.062], [0.05, 0.05, 0.05], [0.42, 0.045, 0.045], [0.45, 0.04, 0.04], [0.452, 0.001, 0.001]], { rows: 26, seg: 26, fold: (q, y) => 0.006 * Math.max(0, Math.sin(q * 5 + x)) * (0.5 - y) * 2 }), wax);
    c.position.set(x, 0.63, STATUE.z + 0.92); c.castShadow = true; scene.add(c);
    const f = new THREE.Mesh(loft([[0, 0.012, 0.012], [0.05, 0.034, 0.034], [0.14, 0.016, 0.016], [0.24, 0.001, 0.001]], { rows: 16, seg: 14 }), flameMat);
    f.position.set(x, 1.09, STATUE.z + 0.92); scene.add(f);
    const h = new THREE.Sprite(haloMat); h.position.set(x, 1.2, STATUE.z + 0.95); h.scale.setScalar(1.1); scene.add(h);
    return f;
  });
  // Dải chiếu lạy, hai vệt mòn
  b.block('thatch', FRONT.x, 0.005, FRONT.z, 1.7, 0.016, 4.6, { solid: false, tile: 0.7 });
  for (const s of [-0.24, 0.24]) b.block('mud', s, 0.02, FRONT.z + 0.1, 0.13, 0.003, 3.2, { solid: false });

  // Quan tài nửa chôn: cái chính nắp hé, hai cái ngoài mép chỉ lộ nắp
  const lid = (x: number, z: number, y: number, r: number, tilt: number) => { const g = loft([[-1.05, 0.34, 0.13], [1.05, 0.42, 0.16]], { rows: 4, seg: 36, square: 5 }); g.rotateX(Math.PI / 2); g.rotateZ(tilt); g.rotateY(r); g.translate(x, y, z); b.add('black', g); };
  b.block('darkWood', -4.3, 0, -5.4, 0.86, 0.5, 2.1, { solid: false, rotY: 0.12 }); lid(-4.42, -5.3, 0.62, 0.2, 0.09);
  b.walls.push({ minX: -5.95, maxX: -3.68, minZ: -6.55, maxZ: -4.25, low: true });
  lid(4.75, -6.5, 0.1, -0.35, -0.08); lid(4.9, -3.4, 0.07, 0.25, 0.12); lid(5.05, -4.95, 0.02, 1.4, 0.05);
  b.walls.push({ minX: 4.25, maxX: 5.95, minZ: -7.6, maxZ: -2.35, low: true });
  // Nấm quan tài: chùm nhỏ xanh lè
  const capMat = new THREE.MeshStandardMaterial({ color: 0x5a8a5c, roughness: 0.5, emissive: 0x30c070, emissiveIntensity: 0.35 });
  const caps: THREE.BufferGeometry[] = [];
  for (const [x, z, y, n] of [[-4.35, -5.2, 0.76, 12], [4.72, -6.4, 0.24, 9], [4.9, -3.4, 0.22, 9]] as const) for (let i = 0; i < n; i++) {
    const a = i * 2.4; const r = 0.07 * Math.sqrt(i); const h = 0.07 + ((i * 5) % 4) * 0.025;
    const g = loft([[0, 0.008, 0.008], [h, 0.007, 0.007], [h + 0.004, 0.036, 0.036], [h + 0.022, 0.03, 0.03], [h + 0.038, 0.001, 0.001]], { rows: 12, seg: 14 }); g.translate(x + Math.cos(a) * r * 1.3, y, z + Math.sin(a) * r * 2.4); caps.push(g);
  }
  scene.add(new THREE.Mesh(merged(caps), capMat));
  // Đầu tượng cưa rời nằm trong góc, úp mặt
  { const g = loft([[0, 0.12, 0.12], [0.1, 0.19, 0.2], [0.3, 0.21, 0.23], [0.45, 0.13, 0.14], [0.5, 0.001, 0.001]], { rows: 30, seg: 36 }); g.rotateX(1.9); g.translate(3.4, 0.2, -8.9); b.add('rock', g); }
  for (let i = 0; i < 46; i++) { const g = mergeReady(new THREE.DodecahedronGeometry(0.05 + ((i * 7) % 6) * 0.022, 0)); g.rotateY(i * 1.3); const e = i % 4; g.translate(e < 2 ? (e ? 5.55 : -5.55) + Math.sin(i * 3) * 0.3 : -5.4 + ((i * 2.3) % 10.8), 0.03, e < 2 ? -9.2 + ((i * 1.9) % 9.4) : N + 0.3 + Math.abs(Math.sin(i)) * 0.35); b.add('rock', g); }

  // ----- Rừng ngoài cổng -----
  const tree = (x: number, z: number, h: number, seed: number, limbs = 9) => {
    const at = (k: number) => v3(x + Math.sin(k * 5 + seed) * 0.26, k * h, z + Math.cos(k * 4 + seed) * 0.22);
    b.add('bark', taperTube([at(0), at(0.2), at(0.45), at(0.7), at(1)], (k) => 0.21 * (1 - k * 0.8) + (k < 0.07 ? 0.1 : 0) + 0.015 * Math.sin(k * 40), 34, 11));
    for (let i = 0; i < limbs; i++) { const o = at(0.42 + i * 0.06); const a = i * 2.4 + seed; const l = 1.9 - i * 0.1; b.add('bark', taperTube([o, v3(o.x + Math.cos(a) * l * 0.4, o.y + 0.3 * l, o.z + Math.sin(a) * l * 0.4), v3(o.x + Math.cos(a + 0.5) * l * 0.8, o.y + 0.25 * l, o.z + Math.sin(a + 0.5) * l * 0.8), v3(o.x + Math.cos(a + 0.2) * l, o.y - 0.15 * l, o.z + Math.sin(a + 0.2) * l)], (k) => 0.055 * (1 - k * 0.88), 16, 6)); }
  };
  [[-9, -8], [-8.4, -3.4], [-9.2, 1.6], [-7.6, 6.8], [-3.4, 7.6], [1, 8], [5, 7.4], [8.8, 5], [9.2, 0.6], [8.6, -4.6], [9, -9.4], [-4, -12.6], [0.6, -12.2], [5, -12.8]].forEach(([x, z], i) => tree(x!, z!, 5 + (i % 4) * 0.6, i * 1.9));
  tree(-5.35, 4.7, 4.8, 2.2, 7);
  b.walls.push({ minX: -5.95, maxX: -5.05, minZ: 4.4, maxZ: 5.05, low: true });
  // Vết khắc mũi tên đang khép miệng
  const sap = new THREE.MeshStandardMaterial({ color: 0xc8903c, roughness: 0.2, emissive: 0x9a5a14, emissiveIntensity: 0.6 });
  const mark = pivot(scene, -5.262, 1.225, 4.5); mark.rotation.y = Math.PI / 2 - 0.1;
  for (const [y, r] of [[1.28, 0.7], [1.17, -0.7], [1.22, 0]] as const) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, r ? 0.12 : 0.2, 4, 8), sap); m.position.set(r ? 0.045 : -0.04, y - 1.225, 0); m.rotation.z = r || Math.PI / 2; mark.add(m); }
  // Cây táo trúng sét: thân toác đôi, ruột còn đỏ than
  for (const s of [-1, 1]) b.add('black', taperTube([v3(4.85, 0, 1.9), v3(4.85 + s * 0.09, 0.7, 1.9), v3(4.85 + s * 0.34, 1.5, 1.9 + s * 0.08), v3(4.85 + s * 0.62, 2.2, 1.9 - s * 0.1)], (k) => 0.17 * (1 - k * 0.82), 24, 10));
  const coal = new THREE.MeshStandardMaterial({ color: 0x1a0a06, roughness: 0.9, emissive: 0xa82a08, emissiveIntensity: 0.4 });
  const core = new THREE.Mesh(taperTube([v3(4.85, 0.35, 1.98), v3(4.85, 0.7, 2.02), v3(4.85, 0.95, 1.99)], (k) => 0.055 * (1 - k * 0.75), 14, 8), coal); scene.add(core);
  const stake = new THREE.Mesh(loft([[0, 0.004, 0.004], [0.14, 0.026, 0.026], [0.4, 0.034, 0.034], [0.42, 0.03, 0.03]], { rows: 18, seg: 12 }), b.mats.redWood); stake.position.set(4.62, 0.05, 2.3); stake.rotation.set(1.4, 0, 0.4); scene.add(stake);
  b.walls.push({ minX: 4.6, maxX: 5.1, minZ: 1.65, maxZ: 2.15, low: true });
  // Bia ranh giới nửa chôn, vết cào dừng đúng mép
  const stele = new THREE.Group(); stele.position.set(-3.1, 0, 1.9); stele.rotation.set(0.05, 0.25, -0.09);
  { const m = new THREE.Mesh(loft([[-0.1, 0.42, 0.13], [0.9, 0.4, 0.12], [1.12, 0.3, 0.11], [1.2, 0.05, 0.05]], { rows: 20, seg: 40, square: 5, fold: (q, y) => 0.008 * Math.sin(q * 9 + y * 13) }), b.mats.rock); m.castShadow = m.receiveShadow = true; stele.add(m); }
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.3), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.9, ...(tex.sign('DỪNG BƯỚC', '#4c4b44', '#7a1c12', 256, 128) ? { map: tex.sign('DỪNG BƯỚC', '#4c4b44', '#7a1c12', 256, 128)! } : { color: 0x4c4b44 }) })); m.position.set(0, 0.78, 0.134); stele.add(m); }
  for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.3 + (i % 4) * 0.05, 0.006), b.mats.black); m.position.set(-0.33 + (i % 5) * 0.045 + (i > 5 ? 0.42 : 0), 0.42 + (i % 3) * 0.05, -0.128); m.rotation.z = 0.12; stele.add(m); }
  scene.add(stele);
  b.walls.push({ minX: -3.55, maxX: -2.65, minZ: 1.7, maxZ: 2.12, low: true });
  // Bù nhìn áo khoác treo trên cành, dưới chân là túi thuốc
  tree(2.55, 2.0, 4.2, 5.1, 6);
  b.walls.push({ minX: 2.25, maxX: 2.85, minZ: 1.7, maxZ: 2.3, low: true });
  const dummy = pivot(scene, 2.05, 2.05, 2.55);
  const coat = fabric(0x3b3d3a, { side: THREE.DoubleSide });
  { const m = new THREE.Mesh(loft([[-0.95, 0.24, 0.13], [-0.4, 0.2, 0.12], [-0.12, 0.24, 0.12], [0, 0.07, 0.06]], { rows: 26, seg: 44, fold: (q, y) => 0.018 * Math.sin(q * 7 + y * 5) * -y }), coat); m.castShadow = true; dummy.add(m); for (const s of [-1, 1]) { const a = new THREE.Mesh(taperTube([v3(s * 0.2, -0.1, 0), v3(s * 0.33, -0.3, 0.02), v3(s * 0.3, -0.6, 0.04)], (k) => 0.062 - 0.012 * k, 18, 12), coat); a.castShadow = true; dummy.add(a); } const r = new THREE.Mesh(taperTube([v3(0, 0, 0), v3(0.1, 0.2, -0.1), v3(0.2, 0.42, -0.25)], () => 0.009, 12, 6), b.mats.thatch); dummy.add(r); }
  { const g = loft([[0, 0.16, 0.1], [0.12, 0.17, 0.11], [0.2, 0.12, 0.07]], { rows: 14, seg: 30, square: 3, fold: (q, y) => 0.01 * Math.sin(q * 6 + y * 20) }); g.rotateZ(0.5); g.translate(1.7, 0.02, 2.9); b.add('floorWood', g); }
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.012, 10), b.mats.black); m.position.set(1.62 + i * 0.045, 0.16 + i * 0.014, 3.012); scene.add(m); }
  // Lối mòn lát đá, cỏ khô
  for (let i = 0; i < 13; i++) b.block('stone', 4.3 - i * 0.32 + Math.sin(i * 2) * 0.1, -0.05, 4.7 - i * 0.31, 0.5, 0.07, 0.4, { solid: false, rotY: i * 0.7 });
  for (let i = 0; i < 150; i++) { const g = new THREE.ConeGeometry(0.012, 0.22 + (i % 5) * 0.07, 3); g.rotateZ(Math.sin(i * 3) * 0.4); g.translate(-5.8 + ((i * 1.87) % 11.6), 0.1, 0.95 + ((i * 1.31) % 4.6)); b.add('thatch', g); }

  // Cổng khép bằng rễ cây lúc đấu
  const gate = pivot(scene, 0.5, 0, 0.7);
  for (let i = 0; i < 13; i++) { const x = -0.85 + i * 0.14; const m = new THREE.Mesh(taperTube([v3(x, 0, 0.05 * Math.sin(i)), v3(x + 0.12 * Math.sin(i * 2), 0.7, 0.06), v3(x - 0.1 * Math.cos(i * 3), 1.5, -0.04), v3(x + 0.1 * Math.sin(i), 2.5, 0)], (k) => 0.036 - 0.014 * k, 26, 7), b.mats.bark); m.castShadow = true; gate.add(m); }
  gate.visible = false;

  // Khói nhang từ cổ tượng xuống quan tài, chỉ thấy bằng Âm Nhãn
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0x7affb4, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const thread = new THREE.Mesh(merged([0, 1, 2].map((i) => taperTube([v3(0, 2.55, STATUE.z - 0.2), v3(-0.9 - i * 0.1, 3.0 + i * 0.12, -7.8), v3(-2.7, 2.0 + i * 0.15, -6.7 + i * 0.1), v3(-4.3, 0.75, -6.1)], () => 0.014 - i * 0.003, 70, 6))), smokeMat);
  scene.add(thread);

  // ----- Nghi thức lạy -----
  const cueMat = new THREE.MeshBasicMaterial({ color: YELLOW, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.9), cueMat); strip.rotation.x = -Math.PI / 2; strip.position.y = 0.035; scene.add(strip);
  const ringMat = new THREE.MeshBasicMaterial({ color: YELLOW, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 56), ringMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.045; scene.add(ring);
  const claws = Array.from({ length: 6 }, (_, i) => {
    const g = pivot(scene, 0, -1.4);
    const a = i * 1.047; const c = Math.cos(a); const s = Math.sin(a);
    const m = new THREE.Mesh(taperTube([v3(c * 0.75, 0, s * 0.75), v3(c * 0.85, 0.5, s * 0.85), v3(c * 0.62, 1.0, s * 0.62), v3(c * 0.18, 1.25, s * 0.18)], (k) => 0.11 * (1 - k * 0.92), 22, 9), stoneMat); m.castShadow = true; g.add(m); g.visible = false;
    return g;
  });
  let clawT = 0;
  const clawAt = { x: 0, z: 0 };

  const runner = ginseng();
  scene.add(runner.object);

  // Mưa
  const drops = new Float32Array(420 * 6);
  for (let i = 0; i < 420; i++) { const x = -9 + ((i * 7.31) % 18); const y = (i * 3.77) % 7; const z = -11 + ((i * 4.93) % 19); drops.set([x, y, z, x + 0.02, y + 0.26, z], i * 6); }
  const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(drops, 3));
  const rainMat = new THREE.LineBasicMaterial({ color: 0x9ab4b0, transparent: true, opacity: 0.22, depthWrite: false });
  const rain = [0, 1].map(() => { const l = new THREE.LineSegments(rainGeo, rainMat); l.frustumCulled = false; scene.add(l); return l; });

  scene.add(new THREE.HemisphereLight(0x8aa4a0, 0x20241c, 1.9));
  const moon = new THREE.DirectionalLight(0x8fb0b8, 0.9); moon.position.set(-5, 10, 3); scene.add(moon);
  const altar = b.light(YELLOW, 13, 9, 0, 1.7, STATUE.z + 1.7);
  const lights = [b.light(0x70c090, 6, 7, -3.6, 1.6, -4.6), b.light(0x8ab4c0, 8, 9, 3.6, 2.6, -3.2), b.light(0xffa860, 8, 8, -0.6, 2.6, 3.0), b.light(0x9ac0c8, 8, 9, 3.6, 2.5, 3.6)].map((l, i) => ({ l, p: l.intensity, k: i * 2.3 }));

  b.interactables.push(
    { id: 'bia-gioi', pos: { x: -3.0, z: 2.6 }, radius: 0.8, label: 'Bia đá ranh giới' },
    { id: 'tui-thuoc', pos: { x: 1.6, z: 3.1 }, radius: 0.75, label: 'Túi thuốc dưới áo khoác treo' },
    { id: 'cay-lien-seo', pos: { x: -4.6, z: 4.4 }, radius: 0.75, label: 'Vết khắc trên thân cây' },
    { id: 'cay-set', pos: { x: 4.3, z: 2.2 }, radius: 0.75, label: 'Cây táo trúng sét: đẽo lấy dùi gỗ' },
    { id: 'tuong-khong-dau', pos: { x: 1.8, z: -6.8 }, radius: 0.8, label: 'Tượng đá không đầu' },
    { id: 'soi-khoi', pos: { x: -2.3, z: -7.4 }, radius: 0.8, label: 'Mùi nhang lạnh sau tượng', needsAmNhan: true },
    { id: 'nap-quan', pos: { x: -3.2, z: -5.2 }, radius: 0.75, label: 'Nắp quan tài: cạy nấm' },
    { id: 'trieu-phuong-xuan', pos: { x: -1.3, z: 3.6 }, radius: 0.8, label: 'Nói chuyện với Triệu Phượng Xuân' },
    { id: 'duong-thi-nu', pos: { x: 2.7, z: -1.5 }, radius: 0.85, label: 'Nói chuyện với người đàn bà áo đen' },
    { id: 'ho-tu-mieu', pos: { x: 1.0, z: 4.6 }, radius: 0.7, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 5.1, z: 4.8 }, radius: 0.8, label: 'Xuống núi, về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let broken = false; let green = 0;
  let ritual: BowRitual | null = null;
  const yellow = new THREE.Color(YELLOW); const jade = new THREE.Color(GREEN); const mix = new THREE.Color();
  const you = { x: 0, z: 0 };
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 4.6, z: 4.6 }, spawnYaw: -2.4,
    lamps: [], arena: { minX: -5.95, maxX: 5.95, minZ: N, maxZ: 0.6 },
    door: { minX: -0.4, maxX: 1.4, minZ: 0.6, maxZ: 0.8 }, lair: { x: -4.2, z: -5.4 },
    enemySpawn: { x: -2.6, z: -5.6 }, fightStart: { x: 0.5, z: -1.6 },
    bow: { front: FRONT, statue: STATUE },
    patrols: [],
    people: [
      { id: 'trieu-phuong-xuan', outfit: 'trieu-phuong-xuan', pos: { x: -2.0, z: 4.0 }, yaw: 2.2 },
      { id: 'duong-thi-nu', outfit: 'duong-thi-nu', pos: { x: 3.4, z: -1.0 }, yaw: -2.4 },
      { id: 'em-gai-cam', outfit: 'em-gai-cam', pos: { x: 4.2, z: -1.5 }, yaw: -2.1, extra: true },
      { id: 'ho-tu-mieu', outfit: 'ho-tu', pos: { x: 0.6, z: 5.1 }, yaw: 2.6 },
    ],
    theme: 'bai-am-mieu', dust: 0x8aa89a, warm: 0.12,
    intro: 'Đại Âm Sơn, nửa đêm. Ban ngày chỗ này chỉ có cây. Giờ thì có một ngôi miếu, cửa mở sẵn, nến thắp sẵn.',
    setSun() { /* vụ này không dùng nắng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { gate.visible = closed; },
    setTaken(spot) {
      const i = b.interactables.findIndex((x) => x.id === spot);
      if (i >= 0) b.interactables.splice(i, 1);
      if (spot === 'cay-set') stake.visible = false;
    },
    setDread(v) { dread = v; },
    setBow(r, at) { ritual = r; you.x = at.x; you.z = at.z; },
    claw(at) { clawT = 1.1; clawAt.x = at.x; clawAt.z = at.z; },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      const r = ritual;
      const beat = r?.state === 'beat';
      green += ((beat && r!.way === 'toi' ? 1 : 0) - green) * Math.min(1, dt * 16);
      mix.copy(yellow).lerp(jade, green);
      flameMat.color.copy(mix); haloMat.color.copy(mix); wax.emissive.copy(mix); altar.color.copy(mix); cueMat.color.copy(mix); ringMat.color.copy(mix);
      const lit = broken ? 0 : 1;
      flames.forEach((f, i) => { f.visible = !broken; f.scale.set(1, (0.85 + 0.25 * Math.sin(t * 9 + i * 2)) * (beat ? 1.7 : 1), 1); });
      haloMat.opacity = lit * (0.4 + (beat ? 0.4 : 0) + 0.05 * Math.sin(t * 11));
      altar.intensity = lit * (9 + (beat ? 9 : 0) + Math.sin(t * 9) * Math.sin(t * 4.1) * 2) + (broken ? 2 : 0);
      sticks.forEach((m) => { m.visible = !broken; });
      strip.visible = ring.visible = beat;
      if (beat) {
        const z = r!.mark!.z + (r!.way === 'toi' ? -1 : 1) * (BOW_STEP + 0.45);
        strip.position.set(r!.mark!.x, 0.035, z); cueMat.opacity = 0.22 + 0.08 * Math.sin(t * 10);
        ring.position.set(you.x, 0.045, you.z); ring.scale.setScalar(0.42 + 1.2 * Math.max(0, r!.left / r!.total)); ringMat.opacity = r!.clasped ? 0.95 : 0.4;
      }
      stoneMat.emissiveIntensity = green * 0.35 + (r ? 0.12 : 0);
      heart.material.opacity = (r ? 0.18 + r.count * 0.08 : 0) + eye * 0.35;
      smokeMat.opacity = broken ? 0 : eye * (0.6 + 0.2 * Math.sin(t * 5)) + (r ? 0.1 : 0);
      clawT = Math.max(0, clawT - dt);
      claws.forEach((g) => { g.visible = clawT > 0; g.position.set(clawAt.x, -1.4 + 1.4 * Math.min(1, Math.sin(Math.min(1, clawT / 1.1) * Math.PI) * 1.8), clawAt.z); });
      // Nhân sâm chạy vòng quanh bãi, thỉnh thoảng lặn mất
      const k = (t * 0.16) % 1; const hide = k > 0.62;
      const px = -4.6 + k * 13.5; runner.object.visible = !hide && !broken;
      runner.object.position.set(px, 0, 1.35 + Math.sin(k * 16) * 0.24); runner.object.rotation.y = Math.PI / 2 - Math.cos(k * 16) * 0.3; runner.animate(t);
      dummy.rotation.set(0.05 * Math.sin(t * 0.9), 0.5 * Math.sin(t * 0.35), 0.07 * Math.sin(t * 1.1));
      coal.emissiveIntensity = 0.35 + 0.2 * Math.sin(t * 3);
      capMat.emissiveIntensity = 0.3 + 0.12 * Math.sin(t * 1.6) + (broken ? 0.5 : 0);
      rain.forEach((l, i) => { l.position.y = ((-t * 9 + i * 7) % 14 + 14) % 14 - 7; });
      for (const x of lights) x.l.intensity = x.p * (0.95 + 0.05 * Math.sin(t * 5 + x.k)) * (1 - 0.3 * dread);
    },
    dispose: () => b.dispose(),
  };
}
