import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Vec2 } from '../core/types';
import { COMES_IN, MARK_REACH, WELL_REACH, type WellRitual } from '../core/wellRitual';
import { createHuman, type Actor } from './actors';
import { taperTube, v3 } from './animals';
import { loft, pivot } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

const N = -9.7;
const WELL: Vec2 = { x: 0, z: -4.7 };
const MARKS: Vec2[] = [{ x: -3.9, z: -7.5 }, { x: 3.9, z: -7.5 }, { x: -3.9, z: -1.6 }, { x: 3.9, z: -1.6 }];
const NAMES = ['Gốc hòe', 'Ngựa gỗ', 'Xích đu', 'Xe rác'];

const merged = (list: THREE.BufferGeometry[]) => { const g = mergeGeometries(list); list.forEach((x) => x.dispose()); return g; };
const flat = (g: THREE.BufferGeometry) => { g.setIndex(Array.from({ length: g.attributes.position!.count }, (_, i) => i)); return g; };

/** Búp bê nhựa quần đỏ, một tay chỉ thẳng. */
function plasticDoll(): THREE.Group {
  const o = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xc8a48c, roughness: 0.28 });
  const red = new THREE.MeshStandardMaterial({ color: 0xa81812, roughness: 0.7 });
  const white = new THREE.MeshStandardMaterial({ color: 0xb8b2a4, roughness: 0.8 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x14100e, roughness: 0.6 });
  const put = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; o.add(q); return q; };
  put(loft([[0.19, 0.075, 0.06], [0.25, 0.082, 0.064], [0.36, 0.075, 0.055], [0.41, 0.03, 0.03]], { rows: 18, seg: 26 }), white);
  for (const s of [-1, 1]) {
    put(loft([[0.03, 0.034, 0.036], [0.12, 0.038, 0.04], [0.21, 0.045, 0.05]], { rows: 10, seg: 18 }), red, s * 0.04); put(new THREE.SphereGeometry(0.036, 14, 10), dark, s * 0.04, 0.026, 0.014).scale.set(0.9, 0.7, 1.4);
    const a = put(new THREE.CapsuleGeometry(0.019, 0.14, 4, 10), skin, s * 0.095, s > 0 ? 0.35 : 0.3, s > 0 ? 0.075 : 0); a.rotation.set(s > 0 ? 1.45 : 0, 0, s > 0 ? 0 : -0.25);
  }
  put(new THREE.SphereGeometry(0.088, 28, 20), skin, 0, 0.485, 0).scale.set(0.95, 1, 0.95);
  put(new THREE.SphereGeometry(0.093, 28, 16, 0, Math.PI * 2, 0, 1.35), dark, 0, 0.492, -0.008);
  for (const s of [-1, 1]) { put(new THREE.SphereGeometry(0.013, 12, 8), dark, s * 0.032, 0.487, 0.077).scale.set(1, 1.25, 0.5); put(new THREE.SphereGeometry(0.0035, 8, 6), white, s * 0.032 + 0.004, 0.492, 0.0835); }
  put(new THREE.TorusGeometry(0.014, 0.003, 6, 14, Math.PI), red, 0, 0.462, 0.08).rotation.z = Math.PI;
  o.scale.setScalar(1.25);
  return o;
}

/** Lồng chim treo và con vẹt xanh. */
function parrotCage(): { object: THREE.Group; animate(t: number, loud: number): void } {
  const object = new THREE.Group();
  const wire = new THREE.MeshStandardMaterial({ color: 0x8a744a, roughness: 0.5, metalness: 0.4 });
  const green = new THREE.MeshStandardMaterial({ color: 0x3c9a34, roughness: 0.7 }); const beak = new THREE.MeshStandardMaterial({ color: 0xd8552a, roughness: 0.4 }); const dark = new THREE.MeshStandardMaterial({ color: 0x0c0c0c, roughness: 0.3 });
  const bars: THREE.BufferGeometry[] = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * 6.283; return taperTube([v3(Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15), v3(Math.cos(a) * 0.15, 0.2, Math.sin(a) * 0.15), v3(Math.cos(a) * 0.09, 0.31, Math.sin(a) * 0.09), v3(0, 0.36, 0)], () => 0.0028, 14, 4); });
  for (const y of [0.005, 0.12, 0.22]) { const g = new THREE.TorusGeometry(0.15, 0.004, 5, 30); g.rotateX(Math.PI / 2); g.translate(0, y, 0); bars.push(g); }
  object.add(new THREE.Mesh(merged(bars), wire));
  const bird = pivot(object, 0, 0.1);
  const put = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); bird.add(q); return q; };
  put(loft([[-0.05, 0.012, 0.014, -0.02], [0, 0.03, 0.034, 0], [0.05, 0.033, 0.036, 0], [0.085, 0.024, 0.026, 0], [0.11, 0.028, 0.03, 0.004], [0.135, 0.018, 0.02, 0.004], [0.142, 0.002, 0.002, 0.004]], { rows: 26, seg: 20 }), green);
  const tail = put(new THREE.BoxGeometry(0.02, 0.1, 0.006), green, 0, -0.07, -0.035); tail.rotation.x = 0.4;
  put(new THREE.ConeGeometry(0.011, 0.026, 10), beak, 0, 0.108, 0.036).rotation.x = 2.3;
  for (const s of [-1, 1]) put(new THREE.SphereGeometry(0.005, 8, 6), dark, s * 0.022, 0.118, 0.02);
  return { object, animate(t, loud) { bird.rotation.y = Math.sin(t * 1.3) * 0.7; bird.position.y = 0.1 + loud * Math.abs(Math.sin(t * 16)) * 0.035; bird.rotation.z = Math.sin(t * (4 + loud * 14)) * (0.05 + loud * 0.2); } };
}

/** Công viên Tây Sơn bỏ hoang: giếng khô giữa sân, quanh nó là hòe, ngựa gỗ, xích đu và chiếc xe rác. */
export function createTaySon(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x111a24);
  scene.fog = new THREE.FogExp2(0x131c25, 0.034);
  b.block('dirt', 0, -0.13, -3, 54, 0.1, 44, { solid: false, tile: 3 });
  // Sân lát gạch vòng quanh giếng, cỏ chen
  for (let r = 0; r < 6; r++) { const n = 12 + r * 7; const R = 1.35 + r * 0.78; for (let i = 0; i < n; i++) { if ((i * 5 + r * 3) % 11 === 0) continue; const a = (i / n) * 6.283 + r * 0.2; const x = WELL.x + Math.cos(a) * R; const z = WELL.z + Math.sin(a) * R; if (Math.abs(x) > 5.8 || z < N || z > 0.4) continue; b.block('stone', x, -0.07 + ((i + r) % 3) * 0.006, z, 0.7, 0.07, 0.68, { solid: false, rotY: -a }); } }
  b.block('stone', 0.5, -0.09, 3.2, 2.6, 0.1, 5.2, { solid: false, tile: 1.3 });
  b.walls.push(
    { minX: -6.8, maxX: 6.8, minZ: -10.6, maxZ: N, low: true }, { minX: -6.8, maxX: -5.95, minZ: -10.6, maxZ: 6.4, low: true }, { minX: 5.95, maxX: 6.8, minZ: -10.6, maxZ: 6.4, low: true }, { minX: -6.8, maxX: 6.8, minZ: 5.6, maxZ: 6.4, low: true },
    { minX: -6.1, maxX: -0.35, minZ: 0.58, maxZ: 0.82, low: true }, { minX: 1.35, maxX: 6.1, minZ: 0.58, maxZ: 0.82, low: true },
  );
  // Hàng rào sắt gỉ
  const rust = tex.rust(); const iron = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0.2, ...(rust ? { map: rust } : { color: 0x5a3a28 }) });
  const irons: THREE.BufferGeometry[] = [];
  const bar = (x: number, y: number, z: number, w: number, h: number, d: number) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y + h / 2, z); irons.push(g); };
  const fence = (axis: 'x' | 'z', at: number, from: number, to: number, h: number) => { for (const y of [0.18, h - 0.16]) if (axis === 'x') bar((from + to) / 2, y, at, to - from, 0.045, 0.045); else bar(at, y, (from + to) / 2, 0.045, 0.045, to - from); for (let p = from; p <= to; p += 0.2) { const miss = Math.sin(p * 13.7 + at) > 0.93; const k = miss ? h * 0.5 : h + 0.06 * Math.sin(p * 9); if (axis === 'x') bar(p, 0, at, 0.026, k, 0.026); else bar(at, 0, p, 0.026, k, 0.026); } };
  fence('x', N - 0.12, -6.1, 6.1, 1.9); fence('z', -6.12, N, 5.9, 1.9); fence('z', 6.12, N, 5.9, 1.9); fence('x', 0.7, -6.1, -0.45, 1.05); fence('x', 0.7, 1.45, 6.1, 1.05); fence('x', 5.95, -6.1, -1.0, 1.9); fence('x', 5.95, 2.0, 6.1, 1.9);
  for (const x of [-0.4, 1.4]) bar(x, 0, 0.7, 0.12, 3.1, 0.12); bar(0.5, 3.05, 0.7, 2.1, 0.12, 0.12);

  // ----- Giếng khô -----
  const brick = new THREE.MeshStandardMaterial({ roughness: 0.95, ...((m) => (m ? { map: m } : { color: 0x54504a }))(tex.plaster('#5e5850', '#191713')) });
  const rimParts: THREE.BufferGeometry[] = [];
  for (let j = 0; j < 5; j++) for (let i = 0; i < 18; i++) { const a = ((i + (j % 2) * 0.5) / 18) * 6.283; const g = new THREE.BoxGeometry(0.3, 0.135, 0.2); g.translate(0, 0.07 + j * 0.142, 0.84 + 0.012 * Math.sin(i * 7 + j)); g.rotateY(a); g.translate(WELL.x, 0, WELL.z); rimParts.push(g); }
  { const m = new THREE.Mesh(merged(rimParts), brick); m.castShadow = m.receiveShadow = true; scene.add(m); }
  { const g = new THREE.CylinderGeometry(0.74, 0.74, 0.72, 40, 1, true); g.translate(WELL.x, 0.36, WELL.z); scene.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x0c0b0a, roughness: 1, side: THREE.BackSide }))); }
  const dark = new THREE.Mesh(new THREE.CircleGeometry(0.75, 40), new THREE.MeshBasicMaterial({ color: 0x010203 })); dark.rotation.x = -Math.PI / 2; dark.position.set(WELL.x, 0.05, WELL.z); scene.add(dark);
  b.walls.push({ minX: WELL.x - 0.86, maxX: WELL.x + 0.86, minZ: WELL.z - 0.86, maxZ: WELL.z + 0.86, low: true });
  const rune = tex.wellRune(); for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3; const q = b.plane(rune, WELL.x + Math.sin(a) * 0.955, 0.36, WELL.z + Math.cos(a) * 0.955, 0.24, 0.36, { rotY: a, transparent: true, opacity: 0.75 }); q.renderOrder = 1; }
  // Giá quay tay và sợi dây
  for (const s of [-1, 1]) { const g = taperTube([v3(WELL.x + s * 0.98, 0, WELL.z), v3(WELL.x + s * 0.95, 1.0, WELL.z), v3(WELL.x + s * 0.9, 1.85, WELL.z)], () => 0.05, 12, 8); b.add('darkWood', g); }
  { const g = new THREE.CylinderGeometry(0.055, 0.055, 2.0, 14); g.rotateZ(Math.PI / 2); g.translate(WELL.x, 1.78, WELL.z); b.add('darkWood', g); }
  const coil = new THREE.Mesh(merged(Array.from({ length: 8 }, (_, i) => { const g = new THREE.TorusGeometry(0.066, 0.012, 7, 18); g.rotateY(Math.PI / 2); g.translate(-0.1 + i * 0.026, 0, 0); return g; })), b.mats.thatch); coil.position.set(WELL.x, 1.78, WELL.z); scene.add(coil);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 8), b.mats.thatch); rope.visible = false; scene.add(rope);
  const jar = new THREE.Group(); jar.visible = false; scene.add(jar);
  const seal = new THREE.MeshStandardMaterial({ color: 0xa81c10, roughness: 0.5, emissive: 0xff2410, emissiveIntensity: 0.8 });
  { const m = new THREE.Mesh(loft([[0, 0.07, 0.07], [0.05, 0.12, 0.12], [0.15, 0.13, 0.13], [0.22, 0.07, 0.07], [0.25, 0.075, 0.075]], { rows: 24, seg: 30 }), b.mats.ceramic); jar.add(m); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.04, 24), seal); c.position.y = 0.26; jar.add(c); }

  // ----- Hòe, ngựa gỗ, xích đu, xe rác -----
  b.add('bark', taperTube([v3(-5.35, -0.1, -8.95), v3(-5.2, 1.1, -8.85), v3(-5.4, 2.4, -9.0), v3(-5.0, 3.9, -8.8)], (k) => 0.42 * (1 - k * 0.55), 40, 18)); b.walls.push({ minX: -6.1, maxX: -4.85, minZ: N, maxZ: -8.45, low: false });
  for (let i = 0; i < 8; i++) { const a = i * 0.8; const l = 1.3 + (i % 3) * 0.6; const y = 2.3 + (i % 4) * 0.42; b.add('bark', taperTube([v3(-5.3, y, -8.95), v3(-5.3 + Math.cos(a) * l * 0.5, y + 0.6, -8.95 + Math.sin(a) * l * 0.5), v3(-5.3 + Math.cos(a) * l, y + 0.75 + 0.3 * Math.sin(i), -8.95 + Math.sin(a) * l)], (k) => 0.11 * (1 - k * 0.85), 18, 8)); const g = flat(new THREE.IcosahedronGeometry(0.62 + (i % 3) * 0.16, 1)); g.scale(1.2, 0.55, 1.1); g.translate(-5.3 + Math.cos(a) * l, y + 0.95, -8.95 + Math.sin(a) * l); b.add('leaf', g); }
  const feather = new THREE.MeshStandardMaterial({ color: 0x3c9a34, roughness: 0.8, side: THREE.DoubleSide });
  scene.add(new THREE.Mesh(merged(Array.from({ length: 12 }, (_, i) => { const g = new THREE.CircleGeometry(0.05, 8); g.scale(0.32, 1.3, 1); g.rotateX(-Math.PI / 2); g.rotateY(i * 1.3); g.translate(-4.7 + ((i * 0.37) % 0.9), 0.015, -8.25 + ((i * 0.53) % 0.6)); return g; })), feather));
  // Ngựa gỗ đu quay: mái đổ, còn hai con
  const horse = (x: number, z: number, r: number, m: 'white' | 'pink') => { const at = (g: THREE.BufferGeometry) => { g.rotateY(r); g.translate(x, 0, z); b.add(m, g); }; { const g = loft([[-0.42, 0.13, 0.14], [-0.2, 0.17, 0.19], [0.15, 0.16, 0.18], [0.38, 0.13, 0.17], [0.46, 0.03, 0.04]], { rows: 24, seg: 22 }); g.rotateX(Math.PI / 2); g.translate(0, 0.95, 0); at(g); } at(taperTube([v3(0, 1.02, 0.34), v3(0, 1.3, 0.48), v3(0, 1.52, 0.6), v3(0, 1.5, 0.74), v3(0, 1.38, 0.88)], (k) => 0.11 - k * 0.045, 26, 12)); for (const [dx, dz, f] of [[0.09, 0.3, 0.32], [-0.09, 0.3, 0.12], [0.09, -0.3, -0.28], [-0.09, -0.3, -0.1]] as const) at(taperTube([v3(dx, 0.88, dz), v3(dx, 0.6, dz + f * 0.5), v3(dx, 0.33, dz + f * 0.35)], (k) => 0.05 - k * 0.02, 12, 8)); at(taperTube([v3(0, 1.02, -0.4), v3(0, 0.98, -0.6), v3(0, 0.66, -0.68)], (k) => 0.045 * (1 - k * 0.7), 14, 8)); b.cylinder('brass', x, 0.1, z, 0.022, 0.022, 2.3, false, 10); };
  b.cylinder('redWood', 5.0, 0, -9.0, 1.05, 1.1, 0.16, false, 32); horse(4.75, -8.95, -0.5, 'white'); horse(5.55, -9.2, 0.9, 'pink'); b.walls.push({ minX: 4.05, maxX: 6.1, minZ: N, maxZ: -8.3, low: true });
  { const g = new THREE.ConeGeometry(1.35, 0.5, 12, 1, true); g.rotateZ(0.12); g.translate(5.1, 2.65, -9.05); b.add('redCloth', g); }
  // Xích đu
  for (const z of [-1.7, 0.2]) for (const s of [-1, 1]) { irons.push(taperTube([v3(-5.45 + s * 0.42, 0, z), v3(-5.45, 2.1, z)], () => 0.035, 8, 8)); }
  { const g = new THREE.CylinderGeometry(0.035, 0.035, 2.0, 10); g.rotateX(Math.PI / 2); g.translate(-5.45, 2.1, -0.75); irons.push(g); }
  b.walls.push({ minX: -6.1, maxX: -4.95, minZ: -1.85, maxZ: 0.6, low: true });
  const seat = pivot(scene, -5.45, 2.1, -0.75); { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.03, 0.46), b.mats.darkWood); m.position.y = -1.62; seat.add(m); for (const z of [-0.2, 0.2]) { const q = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 1.62, 6), iron); q.position.set(0, -0.81, z); seat.add(q); } }
  // Xe rác, đồ chơi mới tinh, bao gạo nếp
  b.block('ceramic', 5.35, 0.32, -0.75, 0.85, 0.62, 1.35, { solid: false }); b.block('black', 5.35, 0.94, -0.75, 0.75, 0.02, 1.25, { solid: false }); for (const z of [-1.2, -0.3]) for (const x of [4.9, 5.8]) { const g = new THREE.CylinderGeometry(0.2, 0.2, 0.07, 22); g.rotateZ(Math.PI / 2); g.translate(x, 0.2, z); b.add('black', g); } b.walls.push({ minX: 4.75, maxX: 6.1, minZ: -1.55, maxZ: 0.6, low: true });
  irons.push(taperTube([v3(5.0, 0.8, -1.42), v3(5.0, 1.0, -1.75), v3(5.35, 1.02, -1.82), v3(5.7, 1.0, -1.75), v3(5.7, 0.8, -1.42)], () => 0.02, 30, 8));
  { const c = new THREE.BoxGeometry(0.16, 0.06, 0.3); c.translate(5.2, 1.0, -0.95); b.add('redWood', c); const d = new THREE.BoxGeometry(0.13, 0.05, 0.14); d.translate(5.2, 1.05, -0.95); b.add('steel', d); }
  for (const [x, y, z, r] of [[5.48, 1.04, -0.45, 0.1], [5.48, 1.17, -0.38, 0.07]] as const) { const g = new THREE.SphereGeometry(r, 18, 14); g.translate(x, y, z); b.add('thatch', g); }
  for (let i = 0; i < 3; i++) { const g = loft([[0, 0.17, 0.12], [0.1, 0.21, 0.15], [0.34, 0.18, 0.13], [0.42, 0.06, 0.05], [0.47, 0.08, 0.06]], { rows: 20, seg: 24, fold: (q, y) => 0.006 * Math.sin(q * 7 + y * 30) }); g.rotateY(i); g.translate(5.62, 0, -2.0 - i * 0.42); b.add('cloth', g); } b.walls.push({ minX: 5.35, maxX: 6.1, minZ: -3.15, maxZ: -1.55, low: true });

  // ----- Phía cổng: giấy tìm người, quầy hàng, bảng tên -----
  const poster = tex.missingPoster('TÌM NGƯỜI'); for (let i = 0; i < 7; i++) { const q = b.plane(poster, -6.02, 1.05 + (i % 3) * 0.2, 2.35 + i * 0.27, 0.34, 0.46, { rotY: Math.PI / 2, color: [0x6a6458, 0x7a7466, 0x8a8474, 0x9a9484, 0xa8a292, 0xbab4a4, 0xd8d2c2][i]! }); q.rotation.z = Math.sin(i * 2.3) * 0.12; q.position.x += i * 0.004; }
  b.block('redWood', 4.9, 0, 3.4, 1.0, 0.95, 1.9, { solid: false }); b.block('darkWood', 4.9, 0.95, 3.4, 1.15, 0.05, 2.05, { solid: false }); for (const x of [4.45, 5.4]) for (const z of [2.5, 4.3]) b.block('darkWood', x, 0.95, z, 0.06, 1.35, 0.06, { solid: false });
  { const g = new THREE.BoxGeometry(1.6, 0.05, 2.3); g.rotateZ(0.2); g.translate(4.8, 2.38, 3.4); b.add('redCloth', g); } b.walls.push({ minX: 4.3, maxX: 6.1, minZ: 2.35, maxZ: 4.45, low: true });
  const garlic = new THREE.Group(); garlic.position.set(4.42, 1.98, 3.0); scene.add(garlic);
  for (let i = 0; i < 14; i++) { const g = loft([[-0.03, 0.02, 0.02], [0, 0.038, 0.038], [0.03, 0.03, 0.03], [0.06, 0.006, 0.006]], { rows: 10, seg: 18, fold: (q) => 0.003 * Math.cos(q * 6) }); const m = new THREE.Mesh(g, b.mats.white); m.position.set(Math.cos(i * 2.3) * 0.045, -0.08 - i * 0.035, Math.sin(i * 2.3) * 0.045); m.rotation.set(Math.sin(i) * 0.7, 0, Math.cos(i * 2) * 0.8); garlic.add(m); }
  for (let i = 0; i < 5; i++) b.cylinder(i % 2 ? 'pink' : 'ceramic', 4.85 + (i % 2) * 0.22, 1.0, 2.75 + i * 0.32, 0.06, 0.06, 0.18, false, 14);
  b.plane(tex.sign('CÔNG VIÊN TÂY SƠN', '#23382e', '#b8b088', 640, 128), 0.5, 3.42, 0.72, 2.5, 0.5);
  // Khung tàu lượn chết đứng ngoài xa
  for (let i = 0; i < 12; i++) { const x = -15 + i * 2.7; const h = 3.6 + 2.6 * Math.sin(i * 0.9) ** 2; for (const dz of [0, 0.9]) irons.push(taperTube([v3(x, 0, -14 + dz), v3(x + 0.15, h, -14 + dz)], () => 0.07, 4, 5)); }
  irons.push(...[0, 0.9].map((dz) => taperTube(Array.from({ length: 12 }, (_, i) => v3(-15 + i * 2.7, 3.6 + 2.6 * Math.sin(i * 0.9) ** 2, -14 + dz)), () => 0.08, 120, 6)));
  for (const [i, [x, z]] of ([[-9, -12], [9.5, -12.5], [-10, -3], [10, -4], [-9.5, 4], [10, 5]] as const).entries()) { b.cylinder('bark', x, 0, z, 0.13, 0.22, 3.2, false, 10); for (let k = 0; k < 4; k++) { const g = flat(new THREE.IcosahedronGeometry(1.2, 1)); g.scale(1, 0.75, 1); g.translate(x + Math.cos(k * 1.9 + i) * 0.8, 3.4 + (k % 2) * 0.6, z + Math.sin(k * 1.9 + i) * 0.8); b.add('leaf', g); } }
  { const m = new THREE.Mesh(merged(irons), iron); m.castShadow = true; scene.add(m); }

  // Cổng khép lúc đấu: xích sắt
  const gate = pivot(scene, 0.5, 0, 0.7);
  for (let k = 0; k < 4; k++) gate.add(new THREE.Mesh(merged(Array.from({ length: 22 }, (_, i) => { const u = i / 21; const g = new THREE.TorusGeometry(0.045, 0.011, 6, 12); g.scale(1.3, 0.8, 1); if (i % 2) g.rotateX(Math.PI / 2); g.translate(-0.86 + u * 1.72, 0.45 + k * 0.45 - Math.sin(u * Math.PI) * 0.16, 0); return g; })), iron));
  gate.visible = false;

  // Vẹt trong lồng treo ở giá giếng lúc làm nghi thức; lúc điều tra thì treo cạnh Giả Bán Tiên
  const cage = parrotCage(); scene.add(cage.object);
  const hook = new THREE.Vector3(2.75, 1.2, 2.3);
  b.cylinder('darkWood', 2.75, 0, 2.3, 0.03, 0.035, 1.75, false, 8); b.block('darkWood', 2.75, 1.72, 2.3, 0.05, 0.05, 0.5, { solid: false });

  // Âm Nhãn: viên gạch sáng trong lòng giếng, khí dữ xoáy về
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff3018, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  { const g = new THREE.BoxGeometry(0.3, 0.14, 0.04); g.translate(WELL.x + 0.1, 0.4, WELL.z - 0.7); scene.add(new THREE.Mesh(g, eyeMat)); }
  const swirl = new THREE.Mesh(merged(Array.from({ length: 5 }, (_, i) => { const a = i * 1.257; return taperTube([v3(Math.cos(a) * 4.2, 0.1, Math.sin(a) * 4.2), v3(Math.cos(a + 0.6) * 2.8, 0.15, Math.sin(a + 0.6) * 2.8), v3(Math.cos(a + 1.3) * 1.5, 0.5, Math.sin(a + 1.3) * 1.5), v3(Math.cos(a + 2) * 0.5, 0.8, Math.sin(a + 2) * 0.5)], (k) => 0.035 * (1 - k * 0.5), 40, 6); })), eyeMat); swirl.position.set(WELL.x, 0, WELL.z); scene.add(swirl);

  // ----- Nghi thức: kẻ quét rác, búp bê, dấu bốn mốc -----
  const doll = plasticDoll(); doll.position.set(WELL.x - 0.45, 0.72, WELL.z + 0.68); scene.add(doll);
  let sweeper: Actor | null = null;
  const hookTool = new THREE.Mesh(taperTube([v3(0, 0, 0), v3(0, 0.7, 0), v3(0, 0.95, 0.04), v3(0, 0.98, 0.18), v3(0, 0.85, 0.24)], (k) => 0.014 * (1 - k * 0.5), 30, 7), iron); hookTool.visible = false; scene.add(hookTool);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xb8d8e0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  MARKS.forEach((p) => { const r = new THREE.Mesh(new THREE.RingGeometry(MARK_REACH - 0.06, MARK_REACH, 56), ringMat); r.rotation.x = -Math.PI / 2; r.position.set(p.x, 0.035, p.z); scene.add(r); });
  const wellMat = new THREE.MeshBasicMaterial({ color: 0xffa050, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  { const r = new THREE.Mesh(new THREE.RingGeometry(WELL_REACH - 0.06, WELL_REACH, 60), wellMat); r.rotation.x = -Math.PI / 2; r.position.set(WELL.x, 0.035, WELL.z); scene.add(r); }

  scene.add(new THREE.HemisphereLight(0x9fb8d0, 0x342e28, 3.1));
  const lights = [
    b.light(0xa8cce4, 34, 13, 0.6, 4.4, -6.4), b.light(0xa8c4d8, 18, 10, -4.0, 3.2, -3.4), b.light(0xffa050, 8, 7, 4.3, 2.0, -2.4),
    b.light(0xffb068, 11, 8, 2.6, 2.3, 2.9), b.light(0x9cbcd4, 16, 10, -3.2, 3.2, 3.6),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 1.9 }));

  b.interactables.push(
    { id: 'to-tim-nguoi', pos: { x: -5.2, z: 3.1 }, radius: 0.85, label: 'Bảy tờ tìm người' },
    { id: 'goc-hoe', pos: { x: -4.4, z: -8.1 }, radius: 0.75, label: 'Lông xanh dưới gốc hòe' },
    { id: 'xe-rac', pos: { x: 4.5, z: -1.9 }, radius: 0.75, label: 'Xe rác của ông lão' },
    { id: 'bua-nguoc', pos: { x: 1.4, z: -4.4 }, radius: 0.7, label: 'Bùa khắc trên thành giếng' },
    { id: 'lo-trong-vach', pos: { x: -1.3, z: -5.5 }, radius: 0.7, label: 'Viên gạch sáng trong lòng giếng', needsAmNhan: true },
    { id: 'quay-hang', pos: { x: 3.9, z: 3.2 }, radius: 0.7, label: 'Bó tỏi treo ở quầy hàng' },
    { id: 'mieng-gieng', pos: { x: -0.1, z: -3.3 }, radius: 0.7, label: 'Thả dây xuống giếng khô' },
    { id: 'gia-ban-tien', pos: { x: 1.9, z: 2.6 }, radius: 0.65, label: 'Nói chuyện với Giả Bán Tiên' },
    { id: 'luong-ca', pos: { x: -2.0, z: 3.6 }, radius: 0.75, label: 'Nói chuyện với Lương ca' },
    { id: 'cua-ra', pos: { x: 0.7, z: 5.0 }, radius: 0.8, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let broken = false; let ritual: WellRitual | null = null; let last = -1; let gone = 0;
  const spot = new THREE.Vector3();
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.5, z: 4.4 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -5.95, maxX: 5.95, minZ: N, maxZ: 0.6 },
    door: { minX: -0.4, maxX: 1.4, minZ: 0.6, maxZ: 0.8 }, lair: { x: WELL.x, z: WELL.z },
    enemySpawn: { x: 0, z: -6.6 }, fightStart: { x: 0.5, z: -1.4 },
    well: { center: WELL, marks: MARKS, names: NAMES },
    patrols: [],
    people: [
      { id: 'gia-ban-tien', outfit: 'gia-ban-tien', pos: { x: 2.3, z: 2.0 }, yaw: -0.5 },
      { id: 'luong-ca', outfit: 'luong-ca', pos: { x: -2.6, z: 3.4 }, yaw: 0.9 },
    ],
    theme: 'tay-son', dust: 0x90a8b8, warm: 0.3,
    intro: 'Cổng công viên khóa năm năm rồi, xích còn mới. Xích đu tự đưa rất khẽ. Con vẹt trong lồng im bặt từ lúc bước qua cổng.',
    setSun() { /* vụ này không phơi nắng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { gate.visible = closed; },
    setTaken(id) {
      const i = b.interactables.findIndex((x) => x.id === id);
      if (i >= 0) b.interactables.splice(i, 1);
      if (id === 'quay-hang') garlic.visible = false;
    },
    setDread(v) { dread = v; },
    setWell(r) {
      ritual = r;
      if (r && !sweeper) { sweeper = createHuman('quet-rac'); sweeper.object.visible = false; scene.add(sweeper.object); }
    },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      const r = ritual; const alarm = !!r && r.at >= 0;
      seat.rotation.z = Math.sin(t * 1.5) * (0.16 + 0.12 * dread);
      // Dây và lọ
      rope.visible = !!r; jar.visible = !!r || broken;
      if (r) { const top = 1.72; const y = 0.1 + r.depth * 1.0; rope.scale.y = top - y - 0.28; rope.position.set(WELL.x, (top + y + 0.28) / 2, WELL.z); jar.position.set(WELL.x + (r.hauling ? Math.sin(t * 13) * 0.012 : 0), y, WELL.z); jar.rotation.y = t * 0.8; if (r.hauling) coil.rotation.x -= dt * 3; }
      if (broken) jar.position.set(WELL.x + 0.2, 0.74, WELL.z + 0.82);
      seal.emissiveIntensity = broken ? 0.05 : 0.7 + 0.4 * Math.sin(t * 5);
      // Kẻ quét rác hiện từ bóng tối ngoài mốc rồi bước vào
      if (r && r.at >= 0) last = r.at;
      gone = alarm ? 1 : Math.max(0, gone - dt * 1.6);
      if (sweeper) {
        sweeper.object.visible = !!r && gone > 0.02 && last >= 0; hookTool.visible = sweeper.object.visible;
        if (last >= 0) {
          const m = MARKS[last]!; const dx = m.x - WELL.x; const dz = m.z - WELL.z; const d = Math.hypot(dx, dz);
          const k = alarm ? 1 + 0.3 * (r!.left / COMES_IN) : 1.0 + (1 - gone) * 0.5;
          spot.set(WELL.x + dx * k, 0, WELL.z + dz * k); spot.x = Math.max(-5.6, Math.min(5.6, spot.x));
          sweeper.object.position.copy(spot); const yaw = Math.atan2(-dx, -dz); sweeper.object.rotation.y = yaw; sweeper.animate(dt, { speed: 0.8, state: 'idle' });
          hookTool.position.set(spot.x + Math.sin(yaw) * 0.3 - Math.cos(yaw) * 0.26, 0.55, spot.z + Math.cos(yaw) * 0.3 + Math.sin(yaw) * 0.26); hookTool.rotation.set(0.35, yaw, 0, 'YXZ'); void d;
        }
      }
      if (r && r.doll >= 0) { const m = MARKS[r.doll]!; const dx = m.x - WELL.x; const dz = m.z - WELL.z; const d = Math.hypot(dx, dz); doll.position.set(m.x + (dx / d) * 0.35, 0.02 + Math.abs(Math.sin(t * 7)) * 0.05, m.z + (dz / d) * 0.35); doll.rotation.y = Math.atan2(-dx, -dz); doll.visible = true; } else if (r) doll.visible = false;
      else { doll.visible = !broken; doll.position.set(WELL.x - 0.45, 0.72, WELL.z + 0.68); doll.rotation.y = 2.4; }
      ringMat.opacity = r ? (alarm ? 0.5 + 0.2 * Math.sin(t * 8) : 0.16) : 0;
      wellMat.opacity = r && !alarm ? (r.hauling ? 0.3 : 0.6 + 0.25 * Math.sin(t * 6)) : 0;
      cage.object.position.set(r ? WELL.x + 0.72 : hook.x, r ? 1.38 : hook.y + 0.15, r ? WELL.z : hook.z + 0.2); cage.animate(t, alarm ? 1 : 0);
      eyeMat.opacity = broken ? 0 : eye * (0.55 + 0.2 * Math.sin(t * 4)); swirl.rotation.y = -t * 0.5;
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 2 ? 0.75 + 0.25 * Math.sign(Math.sin(t * 11) + 0.8) : 1) * (1 - 0.25 * dread);
    },
    dispose: () => { sweeper?.dispose(); b.dispose(); },
  };
}
