import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Vec2 } from '../core/types';
import { FLIGHT, SPLASH, VAT_REACH, type WaterRitual } from '../core/waterRitual';
import { createHuman, type Actor } from './actors';
import { createCat, taperTube, v3 } from './animals';
import { loft, pivot } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

const N = -9.7;
/** Mặt trên xà nhà, chỗ mèo chạy. */
export const BEAM_Y = 2.5;
const TRACK: Vec2[] = [{ x: -3.5, z: -7.9 }, { x: 3.5, z: -7.9 }, { x: 3.5, z: -1.9 }, { x: -3.5, z: -1.9 }];
const VATS: Vec2[] = [{ x: -5.2, z: -5.0 }, { x: 5.2, z: -5.0 }];
const WARD: Vec2 = { x: 0, z: -5.2 };
const merged = (list: THREE.BufferGeometry[]) => { const g = mergeGeometries(list); list.forEach((x) => x.dispose()); return g; };
const flat = (g: THREE.BufferGeometry) => { g.setIndex(Array.from({ length: g.attributes.position!.count }, (_, i) => i)); return g; };

/** Nhà cũ của lão Căn ở thôn Cổ Tỉnh: sân đất nứt vì hạn có giếng thôn, nhà gỗ ba gian xà lộ, bàn thờ, chái bếp. */
export function createNhaLaoCan(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x141210);
  scene.fog = new THREE.FogExp2(0x1b1712, 0.032);
  const clayMap = tex.dryClay(); if (clayMap) clayMap.repeat.set(9, 7);
  { const g = new THREE.PlaneGeometry(40, 26); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ roughness: 1, ...(clayMap ? { map: clayMap } : { color: 0x6a5438 }) })); m.position.set(0, -0.035, 6); m.receiveShadow = true; scene.add(m); }
  b.block('dirt', 0, -0.12, -4.5, 12.4, 0.115, 10.5, { solid: false, tile: 2.4 });
  // Vách đất, khung gỗ
  b.wall('mud', 'x', N - 0.1, -6.1, 6.1); b.wall('mud', 'z', -6.05, N, 0.8); b.wall('mud', 'z', 6.05, N, 0.8); b.wall('mud', 'x', 0.7, -6.1, 6.1, [[0.5, 1.75]]);
  b.walls.push({ minX: -6.8, maxX: -5.95, minZ: 0.6, maxZ: 6.4, low: true }, { minX: 5.95, maxX: 6.8, minZ: 0.6, maxZ: 6.4, low: true }, { minX: -6.8, maxX: 6.8, minZ: 5.6, maxZ: 6.4, low: true });
  const posts: [number, number][] = [[-3.5, -9.55], [3.5, -9.55], [-5.9, -7.9], [5.9, -7.9], [-5.9, -1.9], [5.9, -1.9], [-3.5, 0.55], [3.5, 0.55]];
  for (const [x, z] of posts) b.cylinder('darkWood', x, 0, z, 0.11, 0.13, 3.2, false, 14);
  // Xà vòng quanh nhà: mèo chạy trên này
  const beam = (x0: number, z0: number, x1: number, z1: number, y: number, r: number) => { const g = new THREE.CylinderGeometry(r, r, Math.hypot(x1 - x0, z1 - z0), 14); g.rotateX(Math.PI / 2); g.rotateY(Math.atan2(x1 - x0, z1 - z0)); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2); b.add('darkWood', g); };
  for (const z of [-7.9, -1.9]) beam(-6, z, 6, z, BEAM_Y - 0.11, 0.115); for (const x of [-3.5, 3.5]) beam(x, N, x, 0.6, BEAM_Y - 0.1, 0.11); beam(-6, -4.9, 6, -4.9, 3.35, 0.09);
  // Mái tranh hở nóc, rui mè
  for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(12.8, 0.16, 5.9); g.rotateX(s * 0.42); g.translate(0, 4.05, -4.55 + s * 2.7); b.add('thatch', g); }
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b.add('bark', taperTube([v3(-5.6 + i * 1.4, 2.85, -4.55 + s * 5.2), v3(-5.6 + i * 1.4, 5.1, -4.55)], () => 0.04, 6, 7));
  { const g = new THREE.CylinderGeometry(0.1, 0.1, 12.4, 12); g.rotateZ(Math.PI / 2); g.translate(0, 5.05, -4.55); b.add('darkWood', g); }

  // ----- Bàn thờ, di ảnh -----
  b.block('darkWood', 0, 0, -9.2, 2.3, 1.02, 0.7, { solid: true, low: true }); b.block('redWood', 0, 1.02, -9.2, 2.45, 0.06, 0.8, { solid: false }); b.block('redCloth', 0, 0.5, -8.835, 2.0, 0.5, 0.015, { solid: false });
  const photo = pivot(scene, 0, 1.08, -9.3); { const f = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.8, 0.05), b.mats.black); f.position.y = 0.4; f.castShadow = true; photo.add(f); const map = tex.deadPortrait(); const q = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.7), new THREE.MeshStandardMaterial({ roughness: 0.5, ...(map ? { map } : { color: 0xa09c90 }) })); q.position.set(0, 0.4, 0.028); photo.add(q); }
  for (const x of [-0.85, 0.85]) { b.cylinder('brass', x, 1.08, -9.1, 0.03, 0.06, 0.16, false, 16); b.cylinder('redCloth', x, 1.24, -9.1, 0.022, 0.024, 0.16, false, 12); const g = new THREE.SphereGeometry(0.017, 10, 8); g.scale(1, 2, 1); g.translate(x, 1.44, -9.1); b.add('flame', g); }
  b.cylinder('ceramic', 0, 1.08, -8.98, 0.095, 0.075, 0.11, false, 24); for (let i = 0; i < 3; i++) b.cylinder('redCloth', -0.03 + i * 0.03, 1.18, -8.98, 0.004, 0.004, 0.2, false, 6);

  // ----- Chum nước, giường, đồ đạc -----
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x16303a, roughness: 0.05, metalness: 0.4, emissive: 0x0a2830, emissiveIntensity: 0.4 });
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x70c8ff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  for (const p of VATS) {
    const g = loft([[0, 0.24, 0.24], [0.12, 0.36, 0.36], [0.42, 0.45, 0.45], [0.7, 0.4, 0.4], [0.8, 0.36, 0.36], [0.85, 0.4, 0.4], [0.86, 0.36, 0.36]], { rows: 40, seg: 50, fold: (q, y) => 0.004 * Math.sin(y * 70) + 0.003 * Math.sin(q * 5) }); g.translate(p.x, 0, p.z); b.add('ceramic', g);
    b.walls.push({ minX: p.x - 0.42, maxX: p.x + 0.42, minZ: p.z - 0.42, maxZ: p.z + 0.42, low: true });
    const w = new THREE.Mesh(new THREE.CircleGeometry(0.36, 40), waterMat); w.rotation.x = -Math.PI / 2; w.position.set(p.x, 0.78, p.z); scene.add(w);
    const r = new THREE.Mesh(new THREE.RingGeometry(VAT_REACH - 0.07, VAT_REACH, 56), ringMat); r.rotation.x = -Math.PI / 2; r.position.set(p.x, 0.03, p.z); scene.add(r);
  }
  b.block('darkWood', -5.1, 0.34, -8.8, 1.5, 0.08, 1.5, { solid: true, low: true }); for (const x of [-5.75, -4.45]) for (const z of [-9.45, -8.15]) b.block('darkWood', x, 0, z, 0.08, 0.36, 0.08, { solid: false }); { const g = loft([[-0.7, 0.68, 0.05], [0, 0.72, 0.07], [0.68, 0.68, 0.05]], { rows: 40, seg: 60, square: 5, fold: (q, y) => 0.012 * Math.sin(q * 6 + y * 14) }); g.rotateX(Math.PI / 2); g.translate(-5.1, 0.46, -8.8); b.add('cloth', g); }
  b.block('redWood', 5.45, 0, -8.7, 0.95, 1.35, 1.5, { solid: true, low: true }); b.block('darkWood', 5.45, 1.35, -8.7, 1.05, 0.05, 1.6, { solid: false });
  for (let i = 0; i < 5; i++) b.add('thatch', taperTube([v3(5.75, 2.0, -2.4 - i * 0.24), v3(5.7, 1.6, -2.4 - i * 0.24), v3(5.76, 1.25, -2.4 - i * 0.24)], (k) => 0.05 * (1 - k * 0.7), 14, 9)); b.cylinder('bark', 5.82, 2.0, -2.9, 0.02, 0.02, 0.02, false, 6);
  // Vết cào trên xà và vết mèo dưới đất
  const claw = tex.clawMarks(); for (const [x, z, r] of [[-3.38, -3.4, Math.PI / 2], [3.38, -6.6, -Math.PI / 2], [-3.38, -6.2, Math.PI / 2], [3.38, -3.0, -Math.PI / 2]] as const) b.plane(claw, x, BEAM_Y - 0.1, z, 0.62, 0.2, { rotY: r, transparent: true }); for (const x of [-1.6, 1.7]) b.plane(claw, x, BEAM_Y - 0.1, -7.78, 0.7, 0.2, { transparent: true });
  // Cột có vết cào vừa tầm nhìn
  b.plane(claw, -5.76, 1.55, -1.9, 0.34, 0.26, { rotY: Math.PI / 2, transparent: true });

  // ----- Sân trước: giếng thôn, chái bếp, mộ đốt -----
  const brick = new THREE.MeshStandardMaterial({ roughness: 0.95, ...((m) => (m ? { map: m } : { color: 0x6a6052 }))(tex.plaster('#74685a', '#2a221a')) });
  { const parts: THREE.BufferGeometry[] = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 15; i++) { const g = new THREE.BoxGeometry(0.29, 0.13, 0.17); g.translate(0, 0.065 + j * 0.137, 0.66 + 0.01 * Math.sin(i * 5 + j)); g.rotateY(((i + (j % 2) / 2) / 15) * 6.283); g.translate(4.6, 0, 3.2); parts.push(g); } const m = new THREE.Mesh(merged(parts), brick); m.castShadow = m.receiveShadow = true; scene.add(m); const d = new THREE.Mesh(new THREE.CircleGeometry(0.6, 36), new THREE.MeshBasicMaterial({ color: 0x020202 })); d.rotation.x = -Math.PI / 2; d.position.set(4.6, 0.3, 3.2); scene.add(d); }
  b.walls.push({ minX: 3.85, maxX: 6.1, minZ: 2.45, maxZ: 3.95, low: true });
  for (const z of [2.45, 3.95]) b.add('bark', taperTube([v3(4.6, 0, z), v3(4.62, 1.9, z)], () => 0.05, 6, 9)); { const g = new THREE.CylinderGeometry(0.045, 0.045, 1.7, 12); g.rotateX(Math.PI / 2); g.translate(4.6, 1.85, 3.2); b.add('bark', g); }
  b.add('thatch', taperTube([v3(4.6, 1.82, 3.2), v3(4.62, 0.9, 3.22), v3(4.4, 0.58, 2.72), v3(4.3, 0.1, 2.35)], () => 0.014, 24, 6)); b.cylinder('darkWood', 4.25, 0, 2.2, 0.17, 0.14, 0.26, false, 18);
  // Mộc hiệu trên vách, hai cái bát, chái bếp lợp tạm
  b.block('mud', -5.2, 0, 1.35, 1.4, 0.62, 0.7, { solid: true, low: true }); { const g = new THREE.BoxGeometry(2.0, 0.07, 1.6); g.rotateX(0.24); g.translate(-5.0, 2.05, 1.5); b.add('thatch', g); } for (const x of [-5.85, -4.15]) b.cylinder('bark', x, 0, 2.2, 0.04, 0.05, 1.95, false, 9);
  { const g = loft([[0, 0.12, 0.12], [0.08, 0.2, 0.2], [0.16, 0.22, 0.22], [0.165, 0.19, 0.19]], { rows: 16, seg: 30 }); g.translate(-5.35, 0.62, 1.3); b.add('black', g); }
  const dish = (x: number, z: number, r: number, m: 'white' | 'ceramic') => { const g = loft([[0, r * 0.5, r * 0.5], [r * 0.3, r * 0.85, r * 0.85], [r * 0.6, r, r], [r * 0.55, r * 0.88, r * 0.88], [r * 0.15, r * 0.4, r * 0.4]], { rows: 20, seg: 30 }); g.translate(x, 0.0, z); b.add(m, g); };
  dish(-4.0, 2.65, 0.12, 'white'); dish(-3.72, 2.75, 0.1, 'ceramic');
  const ladle = new THREE.Group(); ladle.position.set(-4.62, 0.82, 1.62); scene.add(ladle);
  const shell = new THREE.MeshStandardMaterial({ color: 0x4a3020, roughness: 0.65, side: THREE.DoubleSide });
  const makeLadle = (o: THREE.Group) => { const c = new THREE.Mesh(new THREE.SphereGeometry(0.085, 28, 16, 0, 6.283, Math.PI / 2, Math.PI / 2), shell); c.castShadow = true; o.add(c); const h = new THREE.Mesh(taperTube([v3(0, -0.02, 0.08), v3(0, 0.05, 0.25), v3(0, 0.07, 0.42)], () => 0.011, 16, 7), b.mats.thatch); h.castShadow = true; o.add(h); };
  makeLadle(ladle); ladle.rotation.set(0.9, 0.5, 0);
  // Nấm mộ cháy đen, hũ tro
  { const g = flat(new THREE.IcosahedronGeometry(1, 3)); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * 0.85, Math.max(0, p.getY(i)) * 0.42 * (1 + 0.2 * Math.sin(p.getX(i) * 7)), p.getZ(i) * 0.6); g.computeVertexNormals(); g.translate(-4.7, 0, 4.6); b.add('dirt', g); }
  { const g = loft([[0, 0.09, 0.09], [0.1, 0.15, 0.15], [0.24, 0.14, 0.14], [0.32, 0.08, 0.08], [0.34, 0.1, 0.1]], { rows: 20, seg: 30 }); g.translate(-4.35, 0.2, 4.45); b.add('ceramic', g); } b.walls.push({ minX: -6.1, maxX: -3.95, minZ: 4.1, maxZ: 5.6, low: true });
  for (let i = 0; i < 9; i++) { const g = new THREE.CylinderGeometry(0.02, 0.026, 0.4, 7); g.rotateZ(1.3); g.rotateY(i * 1.3); g.translate(-4.8 + Math.sin(i * 2) * 0.4, 0.38 + 0.04 * (i % 2), 4.65 + Math.cos(i * 3) * 0.25); b.add('black', g); }
  // Cây khô, hàng rào tre, ruộng nứt ngoài xa
  for (const [x, z, h] of [[-8, 3, 3.6], [8.2, 1.4, 4], [7.6, 6.6, 3.2], [-7.6, 7.2, 3.4]] as const) { b.add('bark', taperTube([v3(x, 0, z), v3(x + 0.2, h * 0.5, z), v3(x - 0.1, h, z + 0.2)], (k) => 0.17 * (1 - k * 0.7), 20, 10)); for (let i = 0; i < 6; i++) { const a = i * 1.1; b.add('bark', taperTube([v3(x + 0.1, h * (0.45 + i * 0.09), z), v3(x + Math.cos(a) * 0.8, h * (0.6 + i * 0.09), z + Math.sin(a) * 0.8), v3(x + Math.cos(a + 0.4) * 1.4, h * (0.66 + i * 0.09), z + Math.sin(a + 0.4) * 1.4)], (k) => 0.055 * (1 - k * 0.85), 12, 6)); } }
  for (let i = 0; i < 34; i++) { const x = -6.2 + i * 0.38; if (x > -0.5 && x < 1.9) continue; b.cylinder('thatch', x, 0, 5.95 + 0.04 * Math.sin(i * 3), 0.022, 0.028, 1.15 + 0.12 * Math.sin(i * 5), false, 7); } for (const s of [-6.12, 6.12]) for (let i = 0; i < 13; i++) b.cylinder('thatch', s, 0, 1.1 + i * 0.38, 0.022, 0.028, 1.15 + 0.12 * Math.sin(i * 4), false, 7);
  { const g = new THREE.SphereGeometry(1.5, 30, 20); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xd8903c, fog: false })); m.position.set(-14, 9, 30); scene.add(m); }

  // Cửa khép: hai cánh ván
  const gate = new THREE.Group(); gate.position.set(0.5, 0, 0.7); gate.visible = false; scene.add(gate);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.24, 0.06), b.mats.darkWood); m.position.set(s * 0.43, 1.12, 0); m.castShadow = true; gate.add(m); } { const m = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.08), b.mats.redWood); m.position.set(0, 1.1, -0.06); gate.add(m); }

  // Âm Nhãn: dấu chân trên vách leo lên mái
  const toes = b.plane(tex.catToes(), 5.93, 1.55, -6.7, 1.9, 0.62, { rotY: -Math.PI / 2, transparent: true, opacity: 0, unlit: true }); toes.rotation.z = 0.75; const toesMat = toes.material as THREE.MeshBasicMaterial;

  // Mèo đen của tiệm ngồi trên tủ nhìn theo
  const watcher = createCat(); watcher.object.position.set(5.4, 1.4, -8.5); watcher.object.rotation.y = -0.9; scene.add(watcher.object);

  // ----- Nghi thức: lão Căn, gáo nước, vòng ngắm, tia nước, bụi rơi -----
  let old: Actor | null = null;
  const held = new THREE.Group(); makeLadle(held); held.visible = false; scene.add(held); const fill = new THREE.Mesh(new THREE.CircleGeometry(0.075, 24), waterMat); fill.rotation.x = -Math.PI / 2; fill.position.y = -0.012; held.add(fill);
  const aimMat = new THREE.MeshBasicMaterial({ color: 0x60c0ff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); const aim = new THREE.Mesh(new THREE.RingGeometry(SPLASH - 0.1, SPLASH, 60), aimMat); aim.rotation.x = -Math.PI / 2; aim.position.y = 0.04; scene.add(aim);
  const shadeMat = new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); const shade = new THREE.Mesh(new THREE.CircleGeometry(0.34, 36), shadeMat); shade.rotation.x = -Math.PI / 2; shade.position.y = 0.035; scene.add(shade);
  const wardMat = new THREE.MeshBasicMaterial({ color: 0xff4020, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); const wardRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.72, 50), wardMat); wardRing.rotation.x = -Math.PI / 2; wardRing.position.set(WARD.x, 0.035, WARD.z); scene.add(wardRing);
  const dropMat = new THREE.MeshStandardMaterial({ color: 0x9ad4f0, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.85, emissive: 0x1a4a60 });
  const drops = Array.from({ length: 30 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03 + (i % 4) * 0.012, 8, 6), dropMat); m.visible = false; scene.add(m); return m; });
  const dustMat = new THREE.MeshBasicMaterial({ color: 0xd8b888, transparent: true, opacity: 0.75, depthWrite: false }); const dust = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 5), dustMat); m.visible = false; scene.add(m); return m; });
  const from = new THREE.Vector3(); let throwAt: Vec2 | null = null; let splashed = 0; const spot = new THREE.Vector3();

  scene.add(new THREE.HemisphereLight(0xd8c0a0, 0x3e3022, 2.6));
  const lights = [
    b.light(0xffb060, 22, 10, 0, 2.2, -8.3), b.light(0xd8b890, 20, 11, -3.6, 3.0, -3.8), b.light(0x90b0c8, 17, 10, 3.9, 3.0, -4.8),
    b.light(0xffa858, 22, 12, 2.4, 3.2, 3.4), b.light(0xe8a868, 16, 10, -3.4, 2.8, 3.4),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 1.8 }));

  b.interactables.push(
    { id: 'gieng-thon', pos: { x: 3.35, z: 2.95 }, radius: 0.75, label: 'Giếng thôn cạn trơ đáy' },
    { id: 'bat-meo', pos: { x: -3.45, z: 2.45 }, radius: 0.65, label: 'Hai cái bát ngoài chái bếp' },
    { id: 'mo-khoi', pos: { x: -3.4, z: 4.55 }, radius: 0.75, label: 'Ngôi mộ bị đốt' },
    { id: 'vet-cao', pos: { x: -5.1, z: -2.1 }, radius: 0.75, label: 'Vết cào trên cột và xà nhà' },
    { id: 'dau-chan-nho', pos: { x: 5.1, z: -6.75 }, radius: 0.75, label: 'Dấu chân leo lên vách', needsAmNhan: true },
    { id: 'bep-cu', pos: { x: -3.95, z: 1.45 }, radius: 0.6, label: 'Gáo dừa treo ở chái bếp' },
    { id: 'di-anh', pos: { x: 0, z: -8.2 }, radius: 0.75, label: 'Dựng lại di ảnh bà cụ' },
    { id: 'lao-can', pos: { x: 2.1, z: 1.7 }, radius: 0.65, label: 'Nói chuyện với lão Căn' },
    { id: 'me-ho-tu', pos: { x: 1.9, z: 4.5 }, radius: 0.6, label: 'Nói chuyện với mẹ Hổ Tử' },
    { id: 'kinh-kiem', pos: { x: -1.6, z: 3.5 }, radius: 0.65, label: 'Nói chuyện với Kinh Kiếm' },
    { id: 'cua-ra', pos: { x: 0.6, z: 5.1 }, radius: 0.7, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let broken = false; let upright = false; let ritual: WaterRitual | null = null; let me: Vec2 = { x: 0, z: 0 }; let yaw = 0;
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.5, z: 4.4 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -5.95, maxX: 5.95, minZ: N, maxZ: 0.6 },
    door: { minX: -0.4, maxX: 1.4, minZ: 0.6, maxZ: 0.8 }, lair: { x: 0, z: -7 },
    enemySpawn: { x: 0, z: -7.0 }, fightStart: { x: 0.5, z: -1.2 },
    ladle: { track: TRACK, vats: VATS, ward: WARD },
    patrols: [],
    people: [
      { id: 'lao-can', outfit: 'lao-can', pos: { x: 2.55, z: 1.3 }, yaw: -0.6 },
      { id: 'me-ho-tu', outfit: 'me-ho-tu', pos: { x: 2.5, z: 4.85 }, yaw: -2.4 },
      { id: 'kinh-kiem', outfit: 'kinh-kiem', pos: { x: -2.1, z: 3.9 }, yaw: 2.4 },
    ],
    theme: 'thon-han', dust: 0xd8b080, warm: 0.6,
    intro: 'Ba tháng không mưa, sân nứt toác đút lọt bàn tay. Trong nhà có bụi rơi xuống từ xà, rơi thành một vòng, như có gì đang đi trên đó.',
    setSun() { /* vụ này không phơi nắng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { gate.visible = closed; if (closed) upright = true; },
    setTaken(id) {
      const i = b.interactables.findIndex((x) => x.id === id);
      if (i >= 0) b.interactables.splice(i, 1);
      if (id === 'bep-cu') ladle.visible = false;
    },
    setDread(v) { dread = v; },
    setLadle(r, at, face) {
      ritual = r; me = at; yaw = face;
      if (r && !old) { old = createHuman('lao-can'); old.object.position.set(WARD.x, 0, WARD.z); scene.add(old.object); }
    },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      const r = ritual;
      // Di ảnh úp mặt xuống, dựng lên lúc bắt đầu đấu
      photo.rotation.x += ((upright || broken ? -0.08 : 1.5) - photo.rotation.x) * Math.min(1, dt * 5);
      toesMat.opacity = broken ? 0 : eye * (0.7 + 0.2 * Math.sin(t * 4));
      watcher.animate(dt, dread > 0.75 ? 'attack' : 'idle');
      if (old) { old.object.visible = !!r || broken; const diving = !!r && (r.mode === 'warn' || r.mode === 'dive'); old.object.rotation.y = r ? Math.atan2(r.cat.x - WARD.x, r.cat.z - WARD.z) : Math.PI; old.animate(dt, { speed: 0, state: broken ? 'tied' : diving ? 'guard' : 'idle' }); }
      ringMat.opacity = r ? (r.water ? 0.18 : 0.65 + 0.25 * Math.sin(t * 6)) : 0;
      const danger = !!r && (r.mode === 'warn' || r.mode === 'dive'); wardMat.opacity = danger ? 0.6 + 0.35 * Math.sin(t * 12) : 0;
      held.visible = !!r; fill.visible = !!r?.water;
      if (r) {
        held.position.set(me.x + Math.sin(yaw) * 0.34 - Math.cos(yaw) * 0.2, 1.08, me.z + Math.cos(yaw) * 0.34 + Math.sin(yaw) * 0.2); held.rotation.set(0, yaw + Math.PI, 0);
        const q = r.aim(me, yaw); aim.position.x = q.x; aim.position.z = q.z; const on = r.water > 0; const good = on && r.hittable && Math.hypot(q.x - r.cat.x, q.z - r.cat.z) < SPLASH; aimMat.opacity = on ? (good ? 0.9 : 0.5) : 0.12; aimMat.color.setHex(good ? 0x80ffb0 : 0x60c0ff);
        shade.position.x = r.cat.x; shade.position.z = r.cat.z; shadeMat.opacity = r.mode === 'run' || r.mode === 'warn' ? 0.42 : 0.15; shadeMat.color.setHex(danger ? 0xff4020 : 0xffa040);
      } else { aimMat.opacity = 0; shadeMat.opacity = 0; }
      // Tia nước cong từ gáo tới điểm rơi, rồi tóe ra
      if (r?.splash && (!throwAt || throwAt !== r.splash.at)) { throwAt = r.splash.at; from.set(me.x + Math.sin(yaw) * 0.4, 1.2, me.z + Math.cos(yaw) * 0.4); splashed = 0; }
      if (throwAt && !r?.splash) { splashed += dt; if (splashed > 0.5) throwAt = null; }
      drops.forEach((m, i) => {
        m.visible = !!throwAt; if (!throwAt) return;
        if (r?.splash) { const k = Math.min(1, Math.max(0, 1 - r.splash.left / FLIGHT - (i / 30) * 0.22)); m.position.lerpVectors(from, spot.set(throwAt.x, 1.6, throwAt.z), k); m.position.y += Math.sin(k * Math.PI) * 1.1; m.position.x += Math.sin(i * 7) * 0.2 * k; m.position.z += Math.cos(i * 5) * 0.2 * k; }
        else { const a = i * 2.4; const d = splashed * (1.2 + (i % 5) * 0.4); m.position.set(throwAt.x + Math.cos(a) * d, Math.max(0.03, 1.7 + splashed * (1.6 - (i % 3)) - 9 * splashed * splashed), throwAt.z + Math.sin(a) * d); }
      });
      // Bụi rơi dưới chỗ mèo đang chạy; lúc điều tra thì rơi quanh vòng xà
      dust.forEach((m, i) => {
        const k = (t * 0.9 + i / 16) % 1; const roam = !r && !broken; m.visible = (roam && dread > 0.15) || r?.mode === 'run' || r?.mode === 'warn';
        const per = 27; const s = (t * 2.2) % per; const c = r ? r.cat : s < 7 ? { x: -3.5 + s, z: -7.9 } : s < 13 ? { x: 3.5, z: -7.9 + (s - 7) } : s < 20 ? { x: 3.5 - (s - 13), z: -1.9 } : { x: -3.5, z: Math.max(-7.9, -1.9 - (s - 20)) };
        m.position.set(c.x + Math.sin(i * 9) * 0.22, BEAM_Y - 0.2 - k * k * 2.3, c.z + Math.cos(i * 7) * 0.22);
      });
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 0 ? 0.86 + 0.14 * Math.sin(t * 8) * Math.sin(t * 5.1) : 1) * (1 - 0.25 * dread);
    },
    dispose: () => { old?.dispose(); watcher.dispose(); b.dispose(); },
  };
}
