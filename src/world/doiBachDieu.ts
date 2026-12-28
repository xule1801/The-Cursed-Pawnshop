import * as THREE from 'three';
import type { WeighRitual } from '../core/weighRitual';
import { WEIGHT_RADIUS, WEIGHT_WARN, WIPE_NEED } from '../core/weighRitual';
import type { Vec2 } from '../core/types';
import { createCrow, createSow } from './animals';
import { loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { candle, mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';

const PIG: Vec2 = { x: 0, z: -2.2 };
const LIDS: Vec2[] = [{ x: -4.3, z: -3.9 }, { x: -3.2, z: -7.2 }, { x: 0, z: -8.2 }, { x: 3.2, z: -7.2 }, { x: 4.3, z: -3.9 }];
/** Cỗ quan tài nằm sau chỗ đứng, dịch ra ngoài. */
const COFFINS = LIDS.map((p) => { const d = Math.hypot(p.x, p.z + 3.6); const k = Math.abs(p.x) === 3.2 ? 1.4 : 0.98; return { x: p.x + (p.x / d) * k, z: p.z + ((p.z + 3.6) / d) * k, rot: Math.atan2(p.x, p.z + 3.6) + Math.PI / 2 }; });

/** Đồi Bách Điểu: sân nhà tranh của Kim Hoa Thẩm phía trước; trên đồi năm cỗ quan tài dời mộ quanh gốc ngô đồng, trăng thấp. */
export function createDoiBachDieu(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x101a2c);
  scene.fog = new THREE.FogExp2(0x17223a, 0.026);
  b.mats.dirt.color.setHex(0xb8b48c); b.mats.leaf.color.setHex(0x263a22);
  b.block('dirt', 0, -0.12, -1, 44, 0.12, 44, { solid: false, tile: 3 });
  // Cỏ
  { const blade = new THREE.ConeGeometry(0.014, 0.26, 3); blade.translate(0, 0.13, 0); const m = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: 0x4a5e34, roughness: 1 }), 2600); const o = new THREE.Object3D(); for (let i = 0; i < 2600; i++) { const a = i * 2.39996; const r = Math.sqrt(i / 2600) * 15; const x = Math.sin(a) * r; const z = -3 + Math.cos(a) * r; o.position.set(x, 0, z); o.rotation.set(Math.sin(i) * 0.4, i, Math.cos(i * 1.7) * 0.4); o.scale.setScalar(Math.abs(x) < 1.4 && z > 0 ? 0.3 : 0.6 + (i % 5) * 0.18); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } scene.add(m); }
  // Đồi xa, trăng
  for (let i = 0; i < 9; i++) { const g = new THREE.SphereGeometry(6 + (i % 3) * 1.8, 26, 12); g.scale(1.6, 0.5, 1); g.translate(-26 + i * 6.6, -0.8, -23 - (i % 2) * 5); b.add('leaf', g); }
  { const m = new THREE.Mesh(new THREE.CircleGeometry(2.1, 48), new THREE.MeshBasicMaterial({ color: 0xf4e8c4, fog: false })); m.position.set(-7.5, 10, -30); scene.add(m); const g = tex.glow(); if (g) { const h = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), new THREE.MeshBasicMaterial({ map: g, color: 0xb8c8e8, transparent: true, opacity: 0.5, depthWrite: false, fog: false })); h.position.set(-7.5, 10, -30.2); scene.add(h); } }

  // ----- Gốc ngô đồng trăm chim -----
  { const trunk = taperTube([v3(0, -0.2, -11.6), v3(0.15, 1.6, -11.7), v3(-0.1, 3.3, -11.6), v3(0.2, 4.8, -11.8)], (k) => 0.62 - 0.36 * k, 40, 18); b.add('bark', trunk); for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3; b.add('bark', taperTube([v3(Math.sin(a) * 0.35, 0.35, -11.6 + Math.cos(a) * 0.35), v3(Math.sin(a) * 0.9, 0.06, -11.6 + Math.cos(a) * 0.9), v3(Math.sin(a) * 1.6, -0.06, -11.6 + Math.cos(a) * 1.5)], (k) => 0.17 * (1 - k * 0.8), 14, 8)); } for (let i = 0; i < 12; i++) { const a = i * 2.4; const r = 1.9 + (i % 4) * 0.7; const y = 4.4 + (i % 5) * 0.55; const end = v3(Math.sin(a) * r, y + 0.7, -11.7 + Math.cos(a) * r * 0.8); b.add('bark', taperTube([v3(0.05, 3.1 + (i % 4) * 0.4, -11.7), v3(Math.sin(a) * r * 0.5, y, -11.7 + Math.cos(a) * r * 0.4), end], (k) => 0.13 * (1 - k * 0.8), 18, 7)); for (let k = 0; k < 4; k++) { const g = new THREE.IcosahedronGeometry(0.75, 2); const p = g.attributes.position as THREE.BufferAttribute; for (let q = 0; q < p.count; q++) { const n = 1 + 0.2 * Math.sin(p.getX(q) * 9 + i) * Math.sin(p.getY(q) * 8 + k); p.setXYZ(q, p.getX(q) * n, p.getY(q) * n * 0.55, p.getZ(q) * n); } g.computeVertexNormals(); g.translate(end.x + Math.sin(k * 1.6) * 0.6, end.y + (k % 2) * 0.35, end.z + Math.cos(k * 1.6) * 0.6); b.add('leaf', g); } } }
  b.walls.push({ minX: -0.75, maxX: 0.75, minZ: -12.3, maxZ: -10.9, low: false });
  // Bờ đá và rào tre quanh đỉnh đồi
  for (const s of [-1, 1]) { for (let i = 0; i < 16; i++) { const g = new THREE.DodecahedronGeometry(0.3 + (i % 4) * 0.07, 1); g.scale(1.2, 0.8, 1); g.rotateY(i * 1.3); g.translate(s * 6.35, 0.12, 0.6 - i * 0.74); b.add('rock', g); } for (let i = 0; i < 7; i++) { const g = new THREE.DodecahedronGeometry(0.3 + (i % 3) * 0.07, 1); g.scale(1.2, 0.8, 1); g.rotateY(i * 1.9); g.translate(s * (1.5 + i * 0.8), 0.12, 0.85); b.add('rock', g); const h = new THREE.DodecahedronGeometry(0.32 + (i % 3) * 0.07, 1); h.rotateY(i); h.translate(s * (0.5 + i * 0.9), 0.14, -10.55); b.add('rock', h); } b.walls.push({ minX: s * 6.35 - 0.35, maxX: s * 6.35 + 0.35, minZ: -11, maxZ: 7.9, low: true }, { minX: s > 0 ? 1.1 : -6.7, maxX: s > 0 ? 6.7 : -1.1, minZ: 0.55, maxZ: 1.15, low: true }); }
  b.walls.push({ minX: -6.7, maxX: 6.7, minZ: -10.95, maxZ: -10.2, low: true }, { minX: -6.7, maxX: 6.7, minZ: 7.4, maxZ: 7.9, low: true });
  for (const [x0, z0, x1, z1] of [[-6.4, 1, -6.4, 7.6], [6.4, 1, 6.4, 7.6], [-6.4, 7.6, 6.4, 7.6]] as const) { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.55); for (let i = 0; i <= n; i++) b.cylinder('thatch', x0 + ((x1 - x0) * i) / n, 0, z0 + ((z1 - z0) * i) / n, 0.026, 0.032, 0.95 + (i % 3) * 0.08, false, 7); for (const y of [0.35, 0.75]) b.add('thatch', taperTube([v3(x0, y, z0), v3((x0 + x1) / 2, y + 0.03, (z0 + z1) / 2), v3(x1, y, z1)], () => 0.02, 12, 6)); }

  // ----- Năm cỗ quan tài dời mộ -----
  const discs = COFFINS.map((c, i) => {
    const put = (g: THREE.BufferGeometry, m: 'redWood' | 'darkWood' | 'brass') => { g.rotateY(c.rot); g.translate(c.x, 0, c.z); b.add(m, g); };
    const base = loft([[-0.98, 0.27, 0.24], [0, 0.32, 0.28], [0.98, 0.37, 0.32]], { rows: 20, seg: 44, square: 6 }); base.rotateX(Math.PI / 2); base.translate(0, 0.42, 0); put(base, i === 2 ? 'redWood' : 'darkWood'); const lid = loft([[-1.05, 0.31, 0.07], [0, 0.36, 0.11], [1.05, 0.42, 0.08]], { rows: 20, seg: 44, square: 3.6 }); lid.rotateX(Math.PI / 2); lid.translate(0, 0.74, 0); put(lid, i === 2 ? 'redWood' : 'darkWood'); for (const k of [-0.7, 0.7]) { const g = new THREE.BoxGeometry(0.95, 0.12, 0.14); g.translate(0, 0.06, k); put(g, 'darkWood'); }
    const h = 0.62; b.walls.push({ minX: c.x - (0.34 * Math.abs(Math.cos(c.rot)) + h * Math.abs(Math.sin(c.rot))) - 0.05, maxX: c.x + 0.34 * Math.abs(Math.cos(c.rot)) + h * Math.abs(Math.sin(c.rot)) + 0.05, minZ: c.z - (0.34 * Math.abs(Math.sin(c.rot)) + h * Math.abs(Math.cos(c.rot))), maxZ: c.z + 0.34 * Math.abs(Math.sin(c.rot)) + h * Math.abs(Math.cos(c.rot)), low: true });
    const seal = mark(scene, merged([new THREE.RingGeometry(0.19, 0.235, 40), new THREE.CircleGeometry(0.11, 6)]), 0xff5030, { x: c.x, z: c.z }, 0.862); const ring = mark(scene, new THREE.RingGeometry(0.52, 0.6, 44), 0xffd070, LIDS[i]!); const bar = mark(scene, new THREE.RingGeometry(0.66, 0.76, 50, 1, 0, Math.PI * 2), 0x80ffa0, LIDS[i]!); return { seal, ring, bar, shown: 0 };
  });
  // Cỗ giữa: đòn khiêng gác chéo, dây thừng
  b.add('thatch', taperTube([v3(-1.3, 0.9, -8.75), v3(0, 0.97, -9.0), v3(1.35, 0.9, -9.4)], () => 0.045, 14, 9));
  const thread = new THREE.Mesh(taperTube([v3(0, 0.9, -9.18), v3(0.02, 4, -9.18), v3(0, 12, -9.18)], () => 0.012, 20, 5), new THREE.MeshBasicMaterial({ color: 0xff6050, transparent: true, opacity: 0 })); const ghost = new THREE.Mesh(loft([[0, 0.1, 0.1], [0.04, 0.12, 0.12], [0.13, 0.095, 0.095], [0.24, 0.115, 0.115], [0.33, 0.05, 0.05], [0.36, 0.01, 0.01]], { rows: 24, seg: 30 }), new THREE.MeshBasicMaterial({ color: 0x90ffd0, transparent: true, opacity: 0 })); ghost.position.set(0, 0.88, -9.18); scene.add(thread, ghost);

  // ----- Quả cân rơi trong nghi thức -----
  const warn = mark(scene, new THREE.CircleGeometry(WEIGHT_RADIUS, 48), 0xff5020); const ballast = new THREE.Group(); { const iron = new THREE.MeshStandardMaterial({ color: 0x4c4844, metalness: 0.6, roughness: 0.5 }); const m = new THREE.Mesh(loft([[0, 0.36, 0.36], [0.08, 0.42, 0.42], [0.45, 0.33, 0.33], [0.8, 0.4, 0.4], [1.02, 0.2, 0.2], [1.1, 0.03, 0.03]], { rows: 50, seg: 50 }), iron); m.castShadow = true; const r = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 10, 30), iron); r.position.y = 1.18; ballast.add(m, r); } ballast.visible = false; scene.add(ballast);

  // ----- Sân nhà Kim Hoa Thẩm -----
  // Chái tranh bên trái, máng ăn, ổ rơm
  for (const [x, z] of [[-5.9, 1.9], [-5.9, 5.2], [-3.3, 1.9], [-3.3, 5.2]] as const) b.cylinder('bark', x, 0, z, 0.07, 0.085, 2.1, true, 10);
  { const roof = new THREE.BoxGeometry(3.4, 0.16, 4.3); roof.rotateZ(0.2); roof.translate(-4.65, 2.32, 3.55); b.add('thatch', roof); for (let i = 0; i < 90; i++) { const g = new THREE.CylinderGeometry(0.012, 0.006, 0.42, 4); g.rotateZ(0.35); g.translate(-2.98, 2.5, 1.45 + i * 0.047); b.add('thatch', g); } } b.block('mud', -6.05, 0, 3.55, 0.12, 2, 3.6, { solid: true }); 
  b.block('darkWood', -4.8, 0.05, 2.25, 1.5, 0.3, 0.46, { solid: true, low: true }); b.block('black', -4.8, 0.32, 2.25, 1.3, 0.035, 0.3, { solid: false });
  { const straw: THREE.BufferGeometry[] = []; for (let i = 0; i < 170; i++) { const g = new THREE.CylinderGeometry(0.006, 0.006, 0.5, 4); g.rotateZ(1.5); g.rotateY(i * 1.9); const r = Math.sqrt(i / 170); g.translate(-5.1 + Math.sin(i * 2.4) * r * 0.7, 0.03 + (1 - r) * 0.12, 4.75 + Math.cos(i * 2.4) * r * 0.55); straw.push(g); } b.add('thatch', merged(straw)); }
  const basket = new THREE.Group(); basket.position.set(-3.95, 0, 2.3); scene.add(basket); { const m = new THREE.Mesh(loft([[0, 0.15, 0.15], [0.1, 0.19, 0.19], [0.22, 0.215, 0.215]], { rows: 22, seg: 60, fold: (q, y) => 0.006 * Math.sin(q * 26) * Math.sin(y * 90) }), new THREE.MeshStandardMaterial({ color: 0x9a7a44, roughness: 0.9, side: THREE.DoubleSide })); const apple = new THREE.MeshStandardMaterial({ color: 0xc02a1c, roughness: 0.3 }); basket.add(m); for (let i = 0; i < 11; i++) { const a = new THREE.Mesh(new THREE.SphereGeometry(0.052, 18, 14), apple); a.position.set(Math.sin(i * 2.4) * (i ? 0.1 : 0), 0.21 + (i < 4 ? 0.06 : 0), Math.cos(i * 2.4) * (i ? 0.1 : 0)); basket.add(a); } }
  // Đòn khiêng gãy, quạt xếp trên bàn đá, nhẫn dẫm bẹp
  for (const [x, z, r] of [[2.6, 2.45, 0.2], [3.4, 2.75, -0.35]] as const) { const g = new THREE.CylinderGeometry(0.045, 0.05, 1.25, 10); g.rotateZ(Math.PI / 2); g.rotateY(r); g.translate(x, 0.06, z); b.add('thatch', g); for (let i = 0; i < 5; i++) { const q = new THREE.ConeGeometry(0.011, 0.2, 4); q.rotateZ(-Math.PI / 2); q.rotateY(r); q.translate(x + 0.66 * Math.cos(r), 0.05 + i * 0.012, z - 0.66 * Math.sin(r) + i * 0.012); b.add('thatch', q); } } b.add('thatch', taperTube([v3(2.1, 0.03, 2.9), v3(2.7, 0.04, 3.1), v3(3.2, 0.03, 2.95), v3(2.9, 0.03, 3.2)], () => 0.018, 24, 6));
  b.cylinder('stone', 4.7, 0, 4.7, 0.5, 0.36, 0.62, true, 18); b.cylinder('stone', 3.75, 0, 5.4, 0.2, 0.22, 0.36, true, 14); { const s = new THREE.Shape(); s.moveTo(0, 0); s.absarc(0, 0, 0.3, 0.3, Math.PI - 0.3, false); s.lineTo(0, 0); const g = new THREE.ShapeGeometry(s, 20); g.rotateX(-Math.PI / 2 + 0.1); g.translate(4.62, 0.645, 4.92); b.add('paper', g); for (let i = 0; i < 9; i++) { const a = 0.3 + i * 0.318; const q = new THREE.BoxGeometry(0.31, 0.006, 0.008); q.rotateY(a); q.translate(4.62 + Math.cos(a) * 0.15, 0.66, 4.92 - Math.sin(a) * 0.15); b.add('darkWood', q); } }
  { const g = new THREE.TorusGeometry(0.045, 0.01, 8, 26); g.scale(1.4, 0.7, 1); g.rotateX(-Math.PI / 2); g.translate(-0.9, 0.02, 4.6); b.add('brass', g); const h = new THREE.CircleGeometry(0.17, 24); h.rotateX(-Math.PI / 2); h.translate(-0.9, 0.008, 4.6); b.add('mud', h); }
  candle(b, 4.95, 0.62, 4.5, 0.14); b.cylinder('steel', -3.3, 1.35, 5.33, 0.07, 0.085, 0.07, false, 14); b.cylinder('flame', -3.3, 1.42, 5.33, 0.03, 0.035, 0.13, false, 10); b.cylinder('steel', -3.3, 1.57, 5.33, 0.03, 0.08, 0.06, false, 14);
  const gate = new THREE.Mesh(merged([-0.8, -0.4, 0, 0.4, 0.8].map((x) => { const g = new THREE.CylinderGeometry(0.035, 0.04, 1.5, 8); g.translate(x, 0.75, 0); return g; }).concat([0.4, 1.1].map((y) => { const g = new THREE.CylinderGeometry(0.03, 0.03, 2.1, 8); g.rotateZ(Math.PI / 2); g.translate(0, y, 0); return g; }))), b.mats.thatch); gate.position.set(0, 0, 0.85); gate.castShadow = true; gate.visible = false; scene.add(gate);

  const sow = createSow(); sow.object.position.set(-4.6, 0, 3.4); sow.object.rotation.y = 0.9; scene.add(sow.object);
  const birds = Array.from({ length: 5 }, (_, i) => { const c = createCrow(); c.object.scale.setScalar(0.8); c.object.visible = false; c.object.position.set(-2.4 + i * 1.2, 0.02, -3 - (i % 2) * 2.2); c.object.rotation.y = i * 1.3; scene.add(c.object); return c; });
  scene.add(new THREE.HemisphereLight(0xa8bce8, 0x3a3a26, 1.9));
  const moon = new THREE.DirectionalLight(0xbccdf4, 1.5); moon.position.set(-6, 12, -9); scene.add(moon);
  const lights = [b.light(0xffc078, 18, 11, 0, 2.4, -5.4), b.light(0xffb468, 17, 10, -3.6, 1.7, 5.0), b.light(0xffc88a, 10, 8, 4.6, 1.5, 4.4), b.light(0x9ab4ff, 14, 12, 0, 4, -9)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'don-khieng', pos: { x: 2.9, z: 3.5 }, radius: 0.65, label: 'Đòn khiêng gãy' },
    { id: 'quat-xep', pos: { x: 4.3, z: 5.7 }, radius: 0.65, label: 'Chiếc quạt xếp bỏ quên' },
    { id: 'nhan-vang', pos: { x: -0.9, z: 4.6 }, radius: 0.6, label: 'Chiếc nhẫn bị dẫm bẹp' },
    { id: 'mang-an', pos: { x: -4.1, z: 3.0 }, radius: 0.6, label: 'Giỏ táo cạnh máng ăn' },
    { id: 'dau-can', pos: { x: -1.6, z: -8.5 }, radius: 0.65, label: 'Vết tròn trên nắp quan tài' },
    { id: 'chim-bo-cay', pos: { x: 0, z: -5.2 }, radius: 0.9, label: 'Gốc cây không còn chim', needsAmNhan: true },
    { id: 'nap-quan', pos: { x: 0.2, z: -8.0 }, radius: 0.7, label: 'Đặt tay lên nắp quan tài' },
    { id: 'cat-tue-van', pos: { x: 1.4, z: 2.3 }, radius: 0.6, label: 'Nói chuyện với Cát Tuệ Vân' },
    { id: 'kim-hoa-tham', pos: { x: -2.4, z: 3.9 }, radius: 0.6, label: 'Nói chuyện với Kim Hoa Thẩm' },
    { id: 'ma-vinh-minh', pos: { x: 2.6, z: 5.7 }, radius: 0.6, label: 'Nói chuyện với Mã Vĩnh Minh' },
    { id: 'ho-tu', pos: { x: -1.3, z: 2.4 }, radius: 0.6, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 0.4, z: 6.8 }, radius: 0.65, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let broken = false; let ritual: WeighRitual | null = null; let fell = 9; let had = false; let last: Vec2 | null = null; let yaw = 0.9;
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.4, z: 5.7 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -6.0, maxX: 6.0, minZ: -10.2, maxZ: 0.55 },
    door: { minX: -1.1, maxX: 1.1, minZ: 0.6, maxZ: 1.05 }, lair: { x: 0, z: -8.2 },
    enemySpawn: { x: 0, z: -6.9 }, fightStart: { x: 0, z: -1.2 },
    weigh: { pig: PIG, lids: LIDS },
    patrols: [],
    people: [
      { id: 'cat-tue-van', outfit: 'cat-tue-van', pos: { x: 1.9, z: 1.75 }, yaw: -0.4 },
      { id: 'kim-hoa-tham', outfit: 'kim-hoa-tham', pos: { x: -3.0, z: 4.1 }, yaw: 1.3 },
      { id: 'ma-vinh-minh', outfit: 'ma-vinh-minh', pos: { x: 2.7, z: 6.4 }, yaw: Math.PI },
      { id: 'ho-tu', outfit: 'ho-tu', pos: { x: -1.8, z: 1.75 }, yaw: 0.4 },
    ],
    theme: 'doi-mo', dust: 0xa8b8d8, warm: 0.45,
    intro: 'Trăng treo sau gốc ngô đồng, đất đẹp tới mức ai cũng muốn nằm. Năm cỗ quan tài đợi xuống huyệt, bốn cỗ ngay ngắn, một cỗ lún nửa gang. Trong chái tranh, có ai đó nhai táo rất to.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'mang-an') basket.visible = false; },
    setDread(v) { dread = v; },
    setWeigh(r) { ritual = r; },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt; fell += dt; eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6); const r = ritual; const lit = r || broken ? 0 : eye;
      thread.material.opacity = lit * 0.8; ghost.material.opacity = lit * 0.6; ghost.rotation.y = t;
      // Hoa Tỷ: trong nghi thức thì chạy đi ngửi, bình thường nằm nhai ở chái
      if (r) { const p = sow.object.position; const dx = r.pigAt.x - p.x; const dz = r.pigAt.z - p.z; const go = Math.hypot(dx, dz); if (go > 3) p.set(r.pigAt.x, 0, r.pigAt.z); const sp = go / Math.max(dt, 1e-3); if (go > 0.004) yaw = Math.atan2(dx, dz); if (r.sniffing) { const c = COFFINS[r.sniffing.lid]!; yaw = Math.atan2(c.x - p.x, c.z - p.z); } else if (r.state === 'feed' && go < 0.01) yaw = 0; p.set(r.pigAt.x, 0, r.pigAt.z); const d = Math.atan2(Math.sin(yaw - sow.object.rotation.y), Math.cos(yaw - sow.object.rotation.y)); sow.object.rotation.y += d * Math.min(1, dt * 9); sow.animate(dt, r.sniffing ? (r.sniffing.left > 0.5 ? 'held' : r.sniffing.real ? 'attack' : 'hurt') : 'idle', Math.min(4, sp)); } else sow.animate(dt, 'held', 0);
      discs.forEach((d, i) => { const on = !!r; const s = r?.sniffing; if (s && s.lid === i && s.left < 0.5) d.shown = s.real ? 1 : -1; if (r?.state === 'feed') d.shown = 0; const rub = r ? r.rub[i]! / WIPE_NEED : 0; d.seal.material.opacity = on ? (0.55 + 0.2 * Math.sin(t * 3 + i)) * (1 - rub * 0.8) : 0; d.seal.rotation.z = t * 0.4 * (i % 2 ? 1 : -1); d.ring.material.opacity = on && r!.state === 'wipe' ? 0.4 : 0; d.bar.material.opacity = rub > 0 ? 0.85 : 0; if (rub > 0) { d.bar.scale.setScalar(1.15 - rub * 0.35); d.bar.material.color.setHex(rub > 0.6 ? 0x80ffa0 : 0xffe080); } });
      const e = r?.drop; if (e) { last = { ...e.at }; had = true; } else if (had) { had = false; fell = 0; }
      const k = e ? 1 - e.left / WEIGHT_WARN : 1; warn.material.opacity = e ? 0.2 + k * 0.4 : Math.max(0, 0.5 - fell); if (last) { warn.position.x = last.x; warn.position.z = last.z; ballast.position.set(last.x, e ? 6 * (1 - k * k) : -fell * 0.6, last.z); } ballast.visible = !!last && (!!e || fell < 0.7) && !broken;
      birds.forEach((c, i) => { c.object.visible = broken; if (broken) { c.object.position.y = 0.02 + Math.max(0, Math.sin(t * 1.5 + i * 2)) * 0.1; c.animate(dt, 'idle'); } });
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 1 ? 0.9 + 0.1 * Math.sin(t * 9) : 1) * (1 - 0.18 * dread);
    },
    dispose: () => { sow.dispose(); birds.forEach((c) => c.dispose()); b.dispose(); },
  };
}
