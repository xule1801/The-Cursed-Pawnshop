import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FIRE_RANGE, HEARTS, HOT, LAYERS, MIST_RADIUS, type EmberRitual } from '../core/emberRitual';
import type { Vec2 } from '../core/types';
import { taperTube, v3 } from './animals';
import { fabric, loft, pivot } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

const N = -9.7;
const TOP = 3.6;
const FIRE: Vec2 = { x: -4.2, z: -4.6 };
const TUB: Vec2 = { x: 0, z: -6.7 };
const STARTS: Vec2[] = [{ x: 3.6, z: -1.2 }, { x: -2.9, z: -1.1 }, { x: 4.0, z: -4.4 }];
const COLD_STEEL = new THREE.Color(0x3a3e44);
const HOT_STEEL = new THREE.Color(0xff5a14);

const merged = (list: THREE.BufferGeometry[]) => { const g = mergeGeometries(list); list.forEach((x) => x.dispose()); return g; };

/** Khối thịt linh chi: ba lớp chồng nhau như tai nấm, giữa là quả tim. Dùng cho nghi thức và cho bể nước. */
export function fleshLump(): { object: THREE.Group; set(layers: number, open: boolean): void; animate(t: number, fast: number): void } {
  const object = new THREE.Group();
  const flesh = new THREE.MeshStandardMaterial({ color: 0x5c1210, roughness: 0.3, emissive: 0x3a0404, emissiveIntensity: 0.7 });
  const pale = new THREE.MeshStandardMaterial({ color: 0x7e3a30, roughness: 0.36, emissive: 0x300606, emissiveIntensity: 0.5 });
  const heartMat = new THREE.MeshStandardMaterial({ color: 0xd81818, roughness: 0.2, emissive: 0xff1c10, emissiveIntensity: 1.4 });
  const wob = (g: THREE.BufferGeometry, k: number, a: number) => {
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i); const n = 1 + a * (Math.sin(x * 9 + k) * Math.sin(z * 8 + k * 2) + 0.5 * Math.sin(y * 17 + k)); p.setXYZ(i, x * n, y * n, z * n); }
    g.computeVertexNormals(); return g;
  };
  const put = (g: THREE.BufferGeometry, m: THREE.Material) => { const q = new THREE.Mesh(g, m); q.castShadow = true; object.add(q); return q; };
  const base = put(wob(new THREE.SphereGeometry(0.34, 40, 26), 1, 0.11), flesh); base.scale.set(1.2, 0.62, 1.05); base.position.y = 0.18;
  // Mỗi lớp là một vành tai nấm loe ra, cắt lớp nào thì mất lớp đó
  const shells = Array.from({ length: LAYERS }, (_, i) => {
    const r = 0.44 - i * 0.075;
    const g = loft([[0, r * 0.5, r * 0.45], [0.05, r, r * 0.92], [0.085, r * 0.96, r * 0.88], [0.12, r * 0.45, r * 0.4]], { rows: 16, seg: 60, fold: (q, y) => 0.055 * Math.sin(q * (3 + i) + i * 2) + 0.022 * Math.sin(q * 11 + i) + 0.01 * Math.sin(q * 27 + y * 40) });
    const m = put(g, i % 2 ? pale : flesh); m.position.set(0.05 * Math.sin(i * 2.4), 0.2 + i * 0.085, 0.05 * Math.cos(i * 2.4)); m.rotation.set(0.12 * Math.sin(i * 2 + 1), i * 1.3, 0.14 * Math.cos(i * 1.7)); return m;
  });
  const feet = put(merged(Array.from({ length: 11 }, (_, i) => { const a = i * 0.571; const r = 0.5 + (i % 3) * 0.12; return taperTube([v3(Math.cos(a) * 0.2, 0.12, Math.sin(a) * 0.2), v3(Math.cos(a) * 0.38, 0.11, Math.sin(a) * 0.38), v3(Math.cos(a + 0.15) * r, 0.02, Math.sin(a + 0.15) * r)], (k) => 0.05 * (1 - k * 0.85), 14, 8); })), flesh);
  const heart = put(wob(new THREE.SphereGeometry(0.15, 28, 20), 4, 0.08), heartMat); heart.scale.set(1, 1.15, 0.9); heart.position.y = 0.44;
  return {
    object,
    set(layers, open) { shells.forEach((m, i) => { m.visible = i < layers; }); heart.visible = open; },
    animate(t, fast) {
      const b = Math.max(0, Math.sin(t * fast)) ** 4;
      base.scale.set(1.2 + b * 0.09, 0.62 + b * 0.06, 1.05 + b * 0.08);
      shells.forEach((m, i) => { m.scale.setScalar(1 + 0.04 * Math.sin(t * fast * 0.5 + i)); });
      heart.scale.setScalar(1 + b * 0.22); heartMat.emissiveIntensity = 0.9 + b * 1.8;
      feet.rotation.y = Math.sin(t * 2.2) * 0.16; feet.scale.set(1 + 0.08 * Math.sin(t * 5), 1, 1 + 0.08 * Math.cos(t * 5));
    },
  };
}

/** Linh Vân quán: sân bày bảy cái chum cạn, hậu điện có bể đá dưới lỗ mái cho trăng rọi xuống. */
export function createLinhVanQuan(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x05070d);
  scene.fog = new THREE.FogExp2(0x090c14, 0.036);
  b.block('dirt', 0, -0.13, 6, 44, 0.1, 26, { solid: false, tile: 3 });
  b.block('stone', 0, -0.1, 3.3, 12, 0.1, 5.3, { solid: false, tile: 1.6 });
  b.block('stone', 0, -0.1, -4.6, 12.4, 0.1, 10.6, { solid: false, tile: 2.2 });

  // ----- Tường hậu điện và tường sân -----
  const plain = (x: number, z: number, w: number, h: number, d: number) => b.block('wallCold', x, 0, z, w, h, d, { solid: false, tile: 2.6 });
  plain(0, N - 0.12, 12.4, TOP, 0.24); plain(-6.1, -4.5, 0.24, TOP, 10.4); plain(6.1, -4.5, 0.24, TOP, 10.4);
  plain(-3.25, 0.7, 5.8, TOP, 0.24); plain(3.75, 0.7, 4.8, TOP, 0.24); b.block('wallCold', 0.5, 2.5, 0.7, 1.7, TOP - 2.5, 0.24, { solid: false });
  for (const s of [-1, 1]) { plain(s * 6.1, 3.3, 0.24, 2.0, 5.2); b.block('darkWood', s * 6.1, 2.0, 3.3, 0.5, 0.12, 5.3, { solid: false }); }
  for (const x of [-4.2, 4.2]) plain(x, 5.95, 3.9, 2.0, 0.24);
  for (const x of [-0.4, 1.4]) b.block('redWood', x, 0, 0.7, 0.14, 2.5, 0.36, { solid: false });
  b.walls.push(
    { minX: -6.8, maxX: 6.8, minZ: -10.6, maxZ: N, low: false }, { minX: -6.8, maxX: -5.95, minZ: -10.6, maxZ: 6.4, low: false }, { minX: 5.95, maxX: 6.8, minZ: -10.6, maxZ: 6.4, low: false }, { minX: -6.8, maxX: 6.8, minZ: 5.6, maxZ: 6.4, low: true },
    { minX: -6.1, maxX: -0.35, minZ: 0.58, maxZ: 0.82, low: false }, { minX: 1.35, maxX: 6.1, minZ: 0.58, maxZ: 0.82, low: false },
  );
  // Cột sơn đỏ sát tường, xà ngang, mái hở giữa
  for (const s of [-1, 1]) for (const z of [-9.25, 0.25]) { b.cylinder('redWood', s * 5.7, 0, z, 0.16, 0.17, TOP, true, 18); b.cylinder('stone', s * 5.7, 0, z, 0.24, 0.27, 0.16, false, 16); }
  for (const z of [-9.25, -7.0, -2.6, 0.25]) b.block('darkWood', 0, TOP - 0.05, z, 12.2, 0.2, 0.18, { solid: false });
  for (const x of [-4.6, -2.6, 2.6, 4.6]) b.block('darkWood', x, TOP + 0.12, -4.5, 0.12, 0.12, 10.2, { solid: false });

  // ----- Bể đá -----
  { const g = loft([[0, 1.12, 1.12], [0.12, 1.2, 1.2], [0.6, 1.22, 1.22], [0.68, 1.29, 1.29], [0.78, 1.27, 1.27]], { rows: 40, seg: 80, fold: (q, y) => 0.012 * Math.sin(q * 16) * (y < 0.6 ? 1 : 0.2) }); g.translate(0, 0, -8.2); b.add('rock', g); }
  { const g = new THREE.RingGeometry(1.03, 1.28, 72); g.rotateX(-Math.PI / 2); g.translate(0, 0.78, -8.2); b.add('rock', g); }
  b.walls.push({ minX: -1.25, maxX: 1.25, minZ: N, maxZ: -7.1, low: true });
  const water = new THREE.MeshStandardMaterial({ color: 0x3a0c10, roughness: 0.06, metalness: 0.35, emissive: 0x2a0406, emissiveIntensity: 0.6 });
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1.05, 60), water); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.66, -8.2); scene.add(pool);
  const resident = fleshLump(); resident.object.position.set(0.12, 0.5, -8.3); resident.object.scale.setScalar(1.25); resident.set(LAYERS, false); scene.add(resident.object);
  // Trăng rọi qua lỗ mái
  const shaftMat = new THREE.MeshBasicMaterial({ color: 0x9fb8e8, transparent: true, opacity: 0.03, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  for (const r of [0.42, 0.55, 0.68, 0.8]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r * 1.22, 4.2, 40, 1, true), shaftMat); m.position.set(0.18, 2.76, -8.25); m.rotation.z = 0.08; scene.add(m); }

  // ----- Bếp than hơ dao -----
  b.block('mud', -5.45, 0, -4.6, 0.95, 0.72, 1.5, { solid: false });
  b.block('stone', -5.45, 0.72, -4.6, 1.02, 0.06, 1.58, { solid: false });
  b.walls.push({ minX: -6.1, maxX: -4.92, minZ: -5.42, maxZ: -3.78, low: true });
  const coal = new THREE.MeshStandardMaterial({ color: 0x2a0c06, roughness: 0.9, emissive: 0xff4a10, emissiveIntensity: 1.2 });
  { const g = loft([[0, 0.2, 0.2], [0.05, 0.31, 0.31], [0.16, 0.36, 0.36], [0.19, 0.37, 0.37]], { rows: 12, seg: 30 }); g.translate(-5.3, 0.78, -4.6); b.add('black', g); }
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055 + (i % 4) * 0.012, 0), i % 4 ? coal : b.mats.black); const r = 0.058 * Math.sqrt(i); m.position.set(-5.3 + Math.cos(i * 2.4) * r, 0.97 - r * 0.1, -4.6 + Math.sin(i * 2.4) * r); m.rotation.set(i, i * 2, 0); scene.add(m); }
  const tongue = new THREE.MeshBasicMaterial({ color: 0xff7a24, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const blaze = new THREE.Mesh(merged(Array.from({ length: 9 }, (_, i) => { const l = 0.2 + 0.12 * Math.sin(i * 2.3) ** 2; const g = loft([[0, 0.03, 0.03], [l * 0.3, 0.05, 0.045], [l * 0.7, 0.02, 0.02], [l, 0.001, 0.001]], { rows: 10, seg: 9 }); g.translate(Math.cos(i * 2.4) * 0.15, 0, Math.sin(i * 2.4) * 0.15); return g; })), tongue); blaze.position.set(-5.3, 0.96, -4.6); scene.add(blaze);
  b.cylinder('steel', -5.62, 0.78, -5.12, 0.16, 0.12, 0.24, false, 20); b.block('darkWood', -5.7, 0.78, -4.02, 0.3, 0.05, 0.4, { solid: false });
  const mark = new THREE.MeshBasicMaterial({ color: 0xff8a30, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const fireRing = new THREE.Mesh(new THREE.RingGeometry(FIRE_RANGE - 0.07, FIRE_RANGE, 60), mark); fireRing.rotation.x = -Math.PI / 2; fireRing.position.set(FIRE.x, 0.035, FIRE.z); scene.add(fireRing);

  // ----- Tủ thuốc và thớt bên phải -----
  b.block('darkWood', 5.72, 0, -7.2, 0.46, 2.2, 2.7, { solid: false });
  b.walls.push({ minX: 5.42, maxX: 6.1, minZ: N, maxZ: -5.8, low: false });
  for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { b.block('redWood', 5.475, 0.32 + j * 0.26, -8.36 + i * 0.44, 0.03, 0.22, 0.4, { solid: false }); b.cylinder('brass', 5.445, 0.42 + j * 0.26, -8.36 + i * 0.44, 0.017, 0.017, 0.02, false, 8); }
  b.block('darkWood', 5.45, 0.72, -2.2, 0.85, 0.07, 1.5, { solid: false }); for (const x of [5.12, 5.78]) for (const z of [-2.85, -1.55]) b.block('darkWood', x, 0, z, 0.08, 0.72, 0.08, { solid: false });
  b.walls.push({ minX: 5.02, maxX: 6.1, minZ: -2.98, maxZ: -1.42, low: true });
  b.cylinder('mud', 5.38, 0.79, -2.2, 0.24, 0.25, 0.09, false, 30);
  const slice = new THREE.MeshStandardMaterial({ color: 0xb4504a, roughness: 0.3 });
  scene.add(new THREE.Mesh(merged(Array.from({ length: 9 }, (_, i) => { const g = loft([[0, 0.055, 0.04], [0.012, 0.058, 0.043]], { rows: 3, seg: 20, fold: (q) => 0.006 * Math.sin(q * 5 + i) }); g.rotateZ(0.35); g.translate(5.26 + i * 0.028, 0.885 + (i % 2) * 0.004, -2.3 + i * 0.022); return g; })), slice));
  { const g = new THREE.BoxGeometry(0.012, 0.09, 0.26); g.translate(5.5, 0.93, -1.98); b.add('steel', g); const h = new THREE.CylinderGeometry(0.016, 0.016, 0.13, 10); h.rotateX(Math.PI / 2); h.translate(5.5, 0.95, -1.79); b.add('darkWood', h); }

  // Tranh tổ sư, bồ đoàn quán chủ
  for (const [x, y, w, h] of [[-3.6, 1.05, 1.05, 1.72]] as const) { b.plane(tex.masterPainting(), x, y + h / 2, N + 0.03, w, h); b.cylinder('darkWood', x, y - 0.05, N + 0.05, 0.03, 0.03, 0.05, false, 10); b.block('darkWood', x, y + h, N + 0.05, w + 0.2, 0.05, 0.05, { solid: false }); b.block('darkWood', x, y - 0.05, N + 0.05, w + 0.2, 0.05, 0.05, { solid: false }); }
  b.block('darkWood', -3.6, 0.7, -9.4, 1.3, 0.06, 0.45, { solid: false }); for (const x of [-4.15, -3.05]) b.block('darkWood', x, 0, -9.4, 0.08, 0.7, 0.4, { solid: false });
  b.walls.push({ minX: -5.95, maxX: -2.9, minZ: N, maxZ: -9.12, low: true });
  b.cylinder('brass', -3.6, 0.76, -9.4, 0.1, 0.07, 0.12, false, 20); for (const d of [-0.03, 0, 0.03]) b.cylinder('redCloth', -3.6 + d, 0.86, -9.4, 0.003, 0.003, 0.24, false, 5);
  { const g = loft([[0, 0.42, 0.42], [0.05, 0.47, 0.47], [0.11, 0.45, 0.45], [0.13, 0.05, 0.05]], { rows: 14, seg: 44, fold: (q) => 0.008 * Math.sin(q * 22) }); g.translate(2.6, 0, -8.3); b.add('thatch', g); }

  // ----- Sân: bảy chum, dãy giường đất, bàn của Tiểu Lục -----
  const jar = (x: number, z: number, k: number) => { const g = loft([[0, 0.2, 0.2], [0.1, 0.27, 0.27], [0.38, 0.36, 0.36], [0.62, 0.32, 0.32], [0.7, 0.25, 0.25], [0.75, 0.275, 0.275]], { rows: 30, seg: 36, fold: (q, y) => 0.003 * Math.sin(y * 60) }); g.scale(k, k, k); g.rotateY(x); g.translate(x, 0, z); b.add('ceramic', g); const d = new THREE.CircleGeometry(0.24 * k, 24); d.rotateX(-Math.PI / 2); d.translate(x, 0.73 * k, z); b.add('black', d); };
  for (const [i, [x, z]] of ([[-5.5, 1.35], [-5.5, 2.15], [-5.5, 2.95], [-5.5, 3.75], [-5.5, 4.55], [-4.72, 4.95], [-3.95, 5.15]] as const).entries()) jar(x, z, 0.98 + (i % 3) * 0.05);
  b.walls.push({ minX: -6.1, maxX: -5.1, minZ: 0.9, maxZ: 5.7, low: true }, { minX: -5.1, maxX: -3.55, minZ: 4.55, maxZ: 5.7, low: true });
  b.block('darkWood', 5.2, 0.28, 3.0, 1.3, 0.08, 3.9, { solid: false }); for (const z of [1.2, 3.0, 4.8]) b.block('darkWood', 5.2, 0, z, 1.25, 0.28, 0.1, { solid: false });
  b.walls.push({ minX: 4.55, maxX: 6.1, minZ: 1.0, maxZ: 5.0, low: true });
  for (let i = 0; i < 4; i++) {
    const z = 1.5 + i * 1.0; b.block('thatch', 5.2, 0.36, z, 1.16, 0.03, 0.82, { solid: false, tile: 0.7 });
    // Chỉ còn đất khô trong nếp áo xám, không ra hình người
    if (i % 3 !== 2) { for (let k = 0; k < 7; k++) { const g = new THREE.DodecahedronGeometry(0.1 + (k % 3) * 0.03, 0); g.scale(1.4, 0.4, 1.1); g.setIndex(Array.from({ length: g.attributes.position!.count }, (_, q) => q)); g.translate(4.8 + k * 0.12, 0.41, z + Math.sin(k * 2) * 0.13); b.add('mud', g); } b.block('cloth', 5.1, 0.42, z + 0.05, 0.62, 0.03, 0.5, { solid: false, rotY: 0.1 * i }); }
  }
  b.block('ceiling', 5.2, 2.15, 3.0, 1.9, 0.07, 4.4, { solid: false }); for (const z of [0.95, 5.05]) b.block('darkWood', 4.4, 0, z, 0.09, 2.15, 0.09, { solid: false });
  b.block('darkWood', -2.9, 0.68, 1.35, 1.3, 0.06, 0.62, { solid: false }); for (const x of [-3.45, -2.35]) b.block('darkWood', x, 0, 1.35, 0.07, 0.68, 0.5, { solid: false });
  b.walls.push({ minX: -3.6, maxX: -2.2, minZ: 0.82, maxZ: 1.7, low: true });
  const pot = new THREE.Group(); pot.position.set(-2.7, 0.74, 1.4); scene.add(pot);
  { const m = new THREE.Mesh(loft([[0, 0.05, 0.05], [0.03, 0.075, 0.075], [0.11, 0.07, 0.07], [0.14, 0.04, 0.04], [0.16, 0.045, 0.045]], { rows: 14, seg: 26 }), b.mats.white); m.castShadow = true; pot.add(m); }
  for (const x of [-3.3, -3.12]) b.cylinder('ceramic', x, 0.74, 1.3, 0.055, 0.03, 0.05, false, 18);
  b.cylinder('stone', -1.7, 0, 3.6, 0.36, 0.28, 0.6, true, 26); b.cylinder('brass', -1.7, 0.6, 3.6, 0.32, 0.24, 0.22, false, 26); for (let i = 0; i < 7; i++) b.cylinder('redCloth', -1.7 + Math.cos(i * 2.4) * 0.12, 0.78, 3.6 + Math.sin(i * 2.4) * 0.12, 0.004, 0.004, 0.2 + (i % 3) * 0.05, false, 5);
  b.plane(tex.sign('LINH VÂN QUÁN', '#1a2422', '#b99a4e', 640, 128), 0.5, 3.0, 0.835, 2.3, 0.5);
  for (const x of [-1.35, 2.35]) { b.cylinder('redCloth', x, 1.95, 0.98, 0.12, 0.12, 0.3, false, 20); b.cylinder('brass', x, 1.92, 0.98, 0.07, 0.07, 0.03, false, 16); b.cylinder('brass', x, 2.25, 0.98, 0.07, 0.07, 0.03, false, 16); }
  // Thông trên núi quanh quán
  for (let i = 0; i < 13; i++) { const a = -0.5 + i * 0.55; const r = 10.5 + (i % 4) * 1.6; const x = Math.cos(a) * r; const z = 1.5 + Math.sin(a) * r * 0.8; if (Math.abs(x) < 7 && z > -11 && z < 7.5) continue; b.cylinder('bark', x, 0, z, 0.09, 0.2, 5.4, false, 10); for (let k = 0; k < 4; k++) { const g = new THREE.ConeGeometry(1.35 - k * 0.27, 1.35, 11); g.translate(x, 2.2 + k * 0.95, z); b.add('leaf', g); } }

  // Cửa hậu điện khép lúc đấu: song gỗ và rễ đỏ
  const gate = pivot(scene, 0.5, 0, 0.7);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.45, 0.06), b.mats.darkWood); m.position.set(-0.78 + i * 0.31, 1.22, 0); gate.add(m); }
  const rootMat = new THREE.MeshStandardMaterial({ color: 0x7a1c1a, roughness: 0.4, emissive: 0x3a0404, emissiveIntensity: 0.7 });
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(taperTube([v3(-0.85, 0.2 + i * 0.45, 0.02), v3(-0.3, 0.45 + i * 0.4, 0.09), v3(0.3, 0.15 + i * 0.47, -0.07), v3(0.85, 0.4 + i * 0.42, 0.02)], (k) => 0.03 * (1 - k * 0.4), 26, 8), rootMat); gate.add(m); }
  gate.visible = false;

  // Âm Nhãn: mạch đỏ từ bể tới bồ đoàn
  const veinMat = new THREE.MeshBasicMaterial({ color: 0xff2a20, transparent: true, opacity: 0, depthWrite: false });
  scene.add(new THREE.Mesh(merged(Array.from({ length: 9 }, (_, i) => { const s = i - 4; return taperTube(i < 5 ? [v3(0.6, 0.03, -7.3), v3(1.3, 0.03, -7.2 + s * 0.12), v3(2.0, 0.03, -7.8 + s * 0.16), v3(2.6, 0.05, -8.2)] : [v3(0, 0.03, -7.05), v3(-0.8 + s * 0.5, 0.03, -5.8), v3(-1.6 + s, 0.03, -4.0 + s * 0.3), v3(-2 + s * 1.3, 0.03, -2.2)], (k) => 0.028 * (1 - k * 0.6), 34, 6); })), veinMat));

  // ----- Nghi thức -----
  const lump = fleshLump(); lump.object.visible = false; scene.add(lump.object);
  const mistMat = new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const mistRing = new THREE.Mesh(new THREE.RingGeometry(MIST_RADIUS - 0.07, MIST_RADIUS, 64), mistMat); mistRing.rotation.x = -Math.PI / 2; mistRing.position.y = 0.045; scene.add(mistRing);
  const fillMat = mistMat.clone(); const mistFill = new THREE.Mesh(new THREE.CircleGeometry(MIST_RADIUS, 48), fillMat); mistFill.rotation.x = -Math.PI / 2; mistFill.position.y = 0.04; scene.add(mistFill);
  const glow = tex.glow();
  const puffMat = new THREE.SpriteMaterial({ color: 0x9a1010, transparent: true, opacity: 0, depthWrite: false, ...(glow ? { map: glow } : {}) });
  const puffs = Array.from({ length: 6 }, (_, i) => { const s = new THREE.Sprite(puffMat); s.scale.setScalar(1.5 + (i % 3) * 0.4); scene.add(s); return s; });
  const knifeMat = new THREE.MeshStandardMaterial({ color: COLD_STEEL, roughness: 0.32, metalness: 0.6, emissive: 0xff3a08, emissiveIntensity: 0 });
  const knife = new THREE.Group();
  { const s = new THREE.Shape(); s.moveTo(-0.025, 0); s.lineTo(0.03, 0); s.lineTo(0.034, 0.26); s.quadraticCurveTo(0.02, 0.36, -0.025, 0.4); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false }); knife.add(new THREE.Mesh(g, knifeMat)); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.021, 0.14, 12), fabric(0x3a2014)); h.position.set(0.003, -0.07, 0.004); knife.add(h); }
  knife.visible = false; scene.add(knife);
  const spark = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xff6a20, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, ...(glow ? { map: glow } : {}) })); spark.scale.setScalar(0.7); scene.add(spark);

  scene.add(new THREE.HemisphereLight(0x9caccc, 0x2c221e, 1.7));
  const lights = [
    b.light(0xa8c0f0, 16, 10, 0.3, 4.3, -7.6), b.light(0xff7a34, 13, 8.5, -4.7, 1.5, -4.6), b.light(0xffa860, 9, 8, 4.2, 2.3, -2.6),
    b.light(0xffa868, 11, 8, -0.4, 2.7, 3.0), b.light(0x90a8d8, 9, 9, 3.0, 2.8, 4.0),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 2.1 }));

  b.interactables.push(
    { id: 'chum-nuoc', pos: { x: -4.7, z: 3.2 }, radius: 0.8, label: 'Bảy cái chum cạn' },
    { id: 'giuong-dat', pos: { x: 4.2, z: 2.6 }, radius: 0.8, label: 'Dãy giường phủ đất khô' },
    { id: 'tranh-to-su', pos: { x: -3.6, z: -8.7 }, radius: 0.85, label: 'Tranh tổ sư' },
    { id: 'dao-mau', pos: { x: 4.7, z: -2.2 }, radius: 0.8, label: 'Thớt thịt hồng tươi' },
    { id: 'mach-do', pos: { x: 1.9, z: -7.3 }, radius: 0.75, label: 'Mạch đỏ dưới nền', needsAmNhan: true },
    { id: 'gian-bep', pos: { x: -2.7, z: 2.0 }, radius: 0.65, label: 'Lọ gia vị trắng trên bàn bếp' },
    { id: 'be-da', pos: { x: -0.4, z: -6.7 }, radius: 0.8, label: 'Khuấy nước trong bể đá' },
    { id: 'tieu-luc', pos: { x: -1.5, z: 1.9 }, radius: 0.6, label: 'Nói chuyện với Tiểu Lục' },
    { id: 'dong-than-ba', pos: { x: 2.4, z: 3.5 }, radius: 0.75, label: 'Nói chuyện với Đổng thần bà' },
    { id: 'quan-chu', pos: { x: 2.9, z: -7.1 }, radius: 0.6, label: 'Nói chuyện với quán chủ' },
    { id: 'cua-ra', pos: { x: 0.9, z: 5.0 }, radius: 0.8, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let broken = false; let ritual: EmberRitual | null = null; let burst = 0;
  const you = { x: 0, z: 0, yaw: 0 };
  let wasMist = false;
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.5, z: 4.6 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -5.95, maxX: 5.95, minZ: N, maxZ: 0.6 },
    door: { minX: -0.4, maxX: 1.4, minZ: 0.6, maxZ: 0.8 }, lair: { x: 0, z: -7.0 },
    enemySpawn: { x: 0.4, z: -6.2 }, fightStart: { x: 0.5, z: -1.6 },
    ember: { fire: FIRE, tub: TUB, starts: STARTS },
    patrols: [],
    people: [
      { id: 'tieu-luc', outfit: 'tieu-luc', pos: { x: -1.7, z: 1.3 }, yaw: 0.3 },
      { id: 'dong-than-ba', outfit: 'dong-than-ba', pos: { x: 2.9, z: 3.2 }, yaw: -0.9 },
      { id: 'quan-chu', outfit: 'quan-chu', pos: { x: 2.7, z: -8.0 }, yaw: 0.1 },
    ],
    theme: 'linh-van-quan', dust: 0x9aa8c8, warm: 0.35,
    intro: 'Quán nhỏ trên lưng núi, đèn lồng còn sáng. Ngoài sân bảy cái chum lớn, cái nào cũng cạn. Có tiếng ai uống nước ừng ực trong bóng tối.',
    setSun() { /* vụ này không phơi nắng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { gate.visible = closed; },
    setTaken(spot) {
      const i = b.interactables.findIndex((x) => x.id === spot);
      if (i >= 0) b.interactables.splice(i, 1);
      if (spot === 'gian-bep') pot.visible = false;
    },
    setDread(v) { dread = v; },
    setEmber(r, at, yaw) { ritual = r; you.x = at.x; you.z = at.z; you.yaw = yaw; },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      const r = ritual;
      lump.object.visible = !!r; resident.object.visible = !r && !broken;
      resident.object.rotation.y = t * 0.12; resident.object.position.y = 0.5 + 0.03 * Math.sin(t * 1.1); resident.animate(t, 2.6);
      if (r) {
        const o = lump.object; o.position.x += (r.pos.x - o.position.x) * Math.min(1, dt * 14); o.position.z += (r.pos.z - o.position.z) * Math.min(1, dt * 14);
        o.rotation.y = Math.atan2(TUB.x - r.pos.x, TUB.z - r.pos.z) + Math.sin(t * 3) * 0.12;
        lump.set(r.layers, r.state === 'heart'); lump.animate(t, r.state === 'heart' ? 9 : 4.5);
        o.scale.setScalar(1.12 - r.count * 0.12);
      }
      const m = r?.mist ?? null;
      if (wasMist && !m && r?.state === 'crawl') burst = 0.7;
      wasMist = !!m; burst = Math.max(0, burst - dt);
      if (r) { for (const q of [mistRing, mistFill]) { q.position.x = lump.object.position.x; q.position.z = lump.object.position.z; } }
      mistMat.opacity = m ? 0.9 : 0; fillMat.opacity = m ? 0.28 : 0; mistFill.scale.setScalar(m ? Math.max(0.02, 1 - m.left / m.total) : 0.02);
      puffMat.opacity = burst * 0.75;
      puffs.forEach((s, i) => { const a = i * 1.05; const d = (1 - burst / 0.7) * 1.3 + 0.2; s.position.set(lump.object.position.x + Math.cos(a) * d, 0.6 + (i % 2) * 0.35, lump.object.position.z + Math.sin(a) * d); });
      knife.visible = !!r;
      const heat = r?.heat ?? 0;
      if (r) {
        const c = Math.cos(you.yaw); const s = Math.sin(you.yaw);
        const reach = r.heating ? 0.62 : 0.36;
        knife.position.set(you.x + s * reach - c * 0.26, r.heating ? 1.1 : 1.0, you.z + c * reach + s * 0.26);
        knife.rotation.set(r.heating ? 1.35 : 0.85, you.yaw, 0, 'YXZ');
        spark.position.copy(knife.position).add(new THREE.Vector3(s * 0.2, 0.12, c * 0.2));
      }
      knifeMat.color.copy(COLD_STEEL).lerp(HOT_STEEL, heat); knifeMat.emissiveIntensity = heat * 2.4;
      (spark.material as THREE.SpriteMaterial).opacity = r ? (heat >= HOT ? 0.25 + heat * 0.5 : heat * 0.3) : 0;
      mark.opacity = r ? (r.hot ? 0.25 : 0.65 + 0.25 * Math.sin(t * 6)) : 0;
      coal.emissiveIntensity = 1.1 + 0.35 * Math.sin(t * 4.3) * Math.sin(t * 2.1) + (r?.heating ? 1 : 0);
      blaze.scale.set(1, 0.85 + 0.25 * Math.sin(t * 13) + (r?.heating ? 0.8 : 0), 1); blaze.rotation.y = t * 0.6;
      water.emissiveIntensity = broken ? 0.05 : 0.5 + 0.25 * Math.sin(t * 2.6) + (r ? r.count / HEARTS : 0) * 0.5; if (broken) water.color.setHex(0x1a2630);
      veinMat.opacity = broken ? 0 : eye * (0.6 + 0.25 * Math.sin(t * 2.6)) + (r ? 0.18 : 0);
      rootMat.emissiveIntensity = 0.5 + 0.3 * Math.sin(t * 2.6);
      shaftMat.opacity = 0.028 + 0.006 * Math.sin(t * 0.7);
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 1 || i === 3 ? 0.9 + 0.1 * Math.sin(t * 9 + x.k) * Math.sin(t * 4.1) : 1) * (1 - 0.25 * dread);
    },
    dispose: () => b.dispose(),
  };
}
