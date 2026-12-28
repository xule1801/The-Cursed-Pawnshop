import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PECK, START_REACH, type InkRitual } from '../core/inkRitual';
import type { Vec2 } from '../core/types';
import { createCrow, taperTube, v3 } from './animals';
import { loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

const N = -9.7;
const CHAIR: Vec2 = { x: 0, z: -5 };
const STROKES: Vec2[][] = [
  [{ x: -4.2, z: -8.2 }, { x: -4.2, z: -5.6 }, { x: -2.8, z: -4.2 }], [{ x: 4.2, z: -4.2 }, { x: 4.2, z: -6.7 }, { x: 2.8, z: -8.1 }],
  [{ x: -1.8, z: -8.3 }, { x: 0, z: -7.2 }, { x: 1.7, z: -8.3 }], [{ x: -4.2, z: -2.4 }, { x: -1.8, z: -1.5 }, { x: 0, z: -2.6 }], [{ x: 4.2, z: -1.5 }, { x: 2.3, z: -2.6 }, { x: 1.6, z: -1.1 }],
];
const merged = (list: THREE.BufferGeometry[]) => { const g = mergeGeometries(list); list.forEach((x) => x.dispose()); return g; };

/** Nét mực dẹt trên nền: chuỗi đốt ngắn để hiện dần theo đầu bút. */
function strokeMesh(path: Vec2[], width: number, mat: THREE.Material): { mesh: THREE.Mesh; count: number } {
  const c = new THREE.CatmullRomCurve3(path.flatMap((p, i) => (i ? [new THREE.Vector3((p.x + path[i - 1]!.x) / 2, 0, (p.z + path[i - 1]!.z) / 2), new THREE.Vector3(p.x, 0, p.z)] : [new THREE.Vector3(p.x, 0, p.z)])), false, 'centripetal');
  const n = 80; const pos: number[] = []; const idx: number[] = [];
  for (let i = 0; i <= n; i++) { const k = i / n; const p = c.getPointAt(k); const d = c.getTangentAt(k); const w = width * (0.45 + 0.55 * Math.sin(Math.min(1, k * 1.15) * Math.PI) ** 0.5) * (1 + 0.12 * Math.sin(i * 1.9)); pos.push(p.x - d.z * w, 0, p.z + d.x * w, p.x + d.z * w, 0, p.z - d.x * w); if (i < n) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return { mesh: new THREE.Mesh(g, mat), count: idx.length };
}

/** Tiệm xăm cuối ngõ Ô Nha: phòng trước tiếp khách, phòng sau có ghế xăm giữa nhà, mẫu hình kín tường, lồng quạ phủ vải đen. */
export function createTiemXam(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x0b0a10);
  scene.fog = new THREE.FogExp2(0x120f16, 0.03);
  b.block('tile', 0, -0.12, -4.5, 12.4, 0.1, 10.6, { solid: false, tile: 1.3 }); b.block('floorWood', 0, -0.12, 3.4, 12.4, 0.1, 5.4, { solid: false });
  b.block('ceiling', 0, 3, -2, 12.6, 0.1, 16.2, { solid: false });
  b.wall('wallCold', 'x', N - 0.1, -6.1, 6.1); b.wall('wallCold', 'z', -6.05, N, 6.0); b.wall('wallCold', 'z', 6.05, N, 6.0);
  b.wall('wallWarm', 'x', 0.7, -6.1, 6.1, [[0.5, 1.75]]); b.wall('wallWarm', 'x', 5.75, -6.1, 6.1, [[0.7, 1.3]]);
  for (let i = 0; i < 5; i++) b.block('darkWood', 0, 2.82, -9 + i * 2.1, 12, 0.16, 0.14, { solid: false });
  for (const x of [-5.94, 5.94]) b.block('darkWood', x, 0, -4.5, 0.05, 0.95, 10.3, { solid: false });

  // ----- Tường mẫu xăm -----
  const big = tex.coffinBearers(); b.plane(big, -5.92, 1.75, 2.55, 1.35, 1.12, { rotY: Math.PI / 2 }); b.block('redWood', -5.95, 1.14, 2.55, 0.05, 1.22, 1.46, { solid: false });
  const sheets = [0, 1, 2, 3, 4, 5].map((k) => tex.flashSheet(k));
  for (let i = 0; i < 26; i++) { const m = sheets[(i * 5) % 6]!; const row = i % 2; const h = 1.25 + row * 0.72; if (i < 9) b.plane(m, -5.0 + i * 1.25, h + 0.1 * Math.sin(i * 3), N + 0.02, 0.46, 0.6).rotation.z = Math.sin(i * 2.7) * 0.05; else if (i < 17) b.plane(m, -5.9, h, -8.9 + (i - 9) * 1.1, 0.46, 0.6, { rotY: Math.PI / 2 }); else b.plane(m, 5.9, h, -8.2 + (i - 17) * 0.98, 0.46, 0.6, { rotY: -Math.PI / 2 }); }

  // ----- Ghế xăm -----
  const seatParts: [number, number, number, number, number, number, number][] = [[0, 0.62, 0.1, 0.62, 0.13, 0.85, 0], [0, 0.86, -0.62, 0.6, 0.12, 0.78, -0.62], [0, 0.48, 0.82, 0.5, 0.1, 0.6, 0.5]];
  for (const [x, y, z, w, h, d, r] of seatParts) { const g = new THREE.BoxGeometry(w, h, d, 6, 2, 6); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const k = (1 - (Math.abs(p.getX(i)) / (w / 2)) ** 4) * (1 - (Math.abs(p.getZ(i)) / (d / 2)) ** 4); p.setY(i, p.getY(i) * (0.72 + 0.4 * k)); } g.computeVertexNormals(); g.rotateX(r); g.translate(CHAIR.x + x, y, CHAIR.z + z); b.add('black', g); }
  b.cylinder('steel', CHAIR.x, 0.05, CHAIR.z, 0.07, 0.09, 0.5, false, 20); b.cylinder('steel', CHAIR.x, 0, CHAIR.z, 0.34, 0.38, 0.06, false, 32); b.walls.push({ minX: -0.42, maxX: 0.42, minZ: CHAIR.z - 0.95, maxZ: CHAIR.z + 1.05, low: true });
  for (const s of [-1, 1]) b.add('steel', taperTube([v3(s * 0.3, 0.6, CHAIR.z + 0.2), v3(s * 0.46, 0.7, CHAIR.z), v3(s * 0.44, 0.86, CHAIR.z - 0.2)], () => 0.018, 16, 8));
  // Tấm hình trải trên ghế: nét năm con quỷ, tối dần khi được vẽ lại
  const sheet = b.plane(tex.coffinBearers(true), CHAIR.x, 0.735, CHAIR.z + 0.12, 0.56, 0.7, { rotX: -Math.PI / 2, transparent: true }); sheet.renderOrder = 2; const sheetMat = sheet.material as THREE.MeshStandardMaterial;
  { const m = b.plane(null, CHAIR.x, 0.725, CHAIR.z + 0.12, 0.6, 0.78, { rotX: -Math.PI / 2, color: 0x7a6a50 }); m.castShadow = false; }
  // Đèn cánh tay treo trên ghế
  b.add('steel', taperTube([v3(-0.75, 0, -5.9), v3(-0.75, 1.6, -5.9), v3(-0.55, 2.2, -5.6), v3(-0.1, 2.25, -5.15)], () => 0.017, 40, 8)); { const g = new THREE.CylinderGeometry(0.05, 0.17, 0.16, 26, 1, true); g.translate(-0.05, 2.17, -5.1); b.add('steel', g); const f = new THREE.SphereGeometry(0.05, 14, 10); f.translate(-0.05, 2.12, -5.1); b.add('flame', f); }

  // ----- Bàn pha mực, tủ, lồng quạ -----
  b.block('darkWood', -5.55, 0, -6.6, 0.75, 0.82, 1.9, { solid: true, low: true }); b.block('darkWood', -5.55, 0.82, -6.6, 0.82, 0.04, 2.0, { solid: false });
  for (let i = 0; i < 12; i++) { const m = (['redCloth', 'black', 'ceramic', 'brass'] as const)[i % 4]!; b.cylinder(m, -5.75 + (i % 2) * 0.17, 0.86, -7.4 + i * 0.09, 0.03, 0.034, 0.1 + (i % 3) * 0.02, false, 14); }
  const ink = new THREE.Group(); ink.position.set(-5.35, 0.86, -6.05); scene.add(ink);
  { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.045, 0.28), b.mats.stone); m.position.y = 0.022; ink.add(m); const d = new THREE.Mesh(new THREE.CircleGeometry(0.075, 28), new THREE.MeshStandardMaterial({ color: 0x8a1408, roughness: 0.15, emissive: 0x5a0a04 })); d.rotation.x = -Math.PI / 2; d.position.set(0, 0.047, 0.03); ink.add(d); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.14, 10), b.mats.redCloth); s.rotation.set(0.5, 0, 0.9); s.position.set(0.04, 0.09, -0.06); ink.add(s); }
  // Máy xăm dây cuộn, bút lông
  for (let i = 0; i < 3; i++) b.add('steel', taperTube([v3(-5.4, 0.88, -7.3 + i * 0.16), v3(-5.3, 0.9, -7.28 + i * 0.16), v3(-5.2, 0.88, -7.24 + i * 0.16)], (k) => 0.018 * (1 - k * 0.8), 14, 8));
  b.block('redWood', 5.6, 0, -3.0, 0.65, 1.0, 1.4, { solid: true, low: true }); b.block('darkWood', 5.6, 1.0, -3.0, 0.72, 0.04, 1.5, { solid: false });
  const forms = b.plane(tex.debtNote(), 5.45, 1.05, -2.85, 0.32, 0.42, { rotX: -Math.PI / 2 }); forms.rotation.z = 0.4;
  // Máy hát loa kèn: gã thợ nghe tuồng suốt đêm
  { const g = loft([[0, 0.02, 0.02], [0.18, 0.035, 0.035], [0.32, 0.1, 0.1], [0.4, 0.2, 0.2]], { rows: 24, seg: 30, fold: (q) => 0.006 * Math.cos(q * 8) }); g.rotateX(0.8); g.rotateY(-1.1); g.translate(5.62, 1.18, -3.4); b.add('brass', g); b.block('redWood', 5.62, 1.04, -3.42, 0.32, 0.14, 0.32, { solid: false }); }
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.008, 36), b.mats.black); disc.position.set(5.62, 1.19, -3.42); scene.add(disc);
  const cage = new THREE.Group(); cage.position.set(4.95, 0, -8.95); scene.add(cage);
  { const bars: THREE.BufferGeometry[] = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 6.283; return taperTube([v3(Math.cos(a) * 0.34, 0.75, Math.sin(a) * 0.34), v3(Math.cos(a) * 0.34, 1.35, Math.sin(a) * 0.34), v3(Math.cos(a) * 0.2, 1.62, Math.sin(a) * 0.2), v3(0, 1.72, 0)], () => 0.006, 16, 5); }); for (const y of [0.76, 1.05, 1.34]) { const g = new THREE.TorusGeometry(0.34, 0.008, 6, 40); g.rotateX(Math.PI / 2); g.translate(0, y, 0); bars.push(g); } const m = new THREE.Mesh(merged(bars), b.mats.steel); m.castShadow = true; cage.add(m); }
  b.block('darkWood', 4.95, 0, -8.95, 0.8, 0.74, 0.8, { solid: true, low: true });
  const cover = new THREE.Mesh(loft([[0.95, 0.42, 0.42], [1.35, 0.375, 0.375], [1.62, 0.23, 0.23], [1.75, 0.03, 0.03], [1.76, 0.002, 0.002]], { rows: 40, seg: 70, fold: (q, y) => 0.028 * Math.sin(q * 9) * (1.7 - y) }), new THREE.MeshStandardMaterial({ color: 0x0c0a10, roughness: 1, side: THREE.DoubleSide })); cage.add(cover);
  const caged = createCrow(); caged.object.position.set(4.95, 0.86, -8.95); caged.object.rotation.y = -0.5; scene.add(caged.object);

  // ----- Phòng trước: quầy, ghế chờ, sổ -----
  b.block('redWood', 4.75, 0, 2.6, 0.8, 1.0, 2.3, { solid: true, low: true }); b.block('darkWood', 4.75, 1.0, 2.6, 0.95, 0.05, 2.45, { solid: false });
  { const c = new THREE.BoxGeometry(0.32, 0.05, 0.44); c.rotateY(0.2); c.translate(4.6, 1.08, 2.2); b.add('redCloth', c); const p = new THREE.BoxGeometry(0.29, 0.03, 0.41); p.rotateY(0.2); p.translate(4.6, 1.105, 2.2); b.add('paper', p); }
  for (let i = 0; i < 7; i++) { const g = new THREE.BoxGeometry(0.17, 0.004, 0.075); g.rotateY(i * 0.35); g.translate(4.62 + Math.sin(i * 2) * 0.06, 1.055 + i * 0.005, 3.2 + Math.cos(i * 3) * 0.05); b.add('paper', g); }
  b.block('darkWood', -3.6, 0.4, 5.25, 2.2, 0.06, 0.45, { solid: true, low: true }); for (const x of [-4.5, -2.7]) b.block('darkWood', x, 0, 5.25, 0.07, 0.4, 0.4, { solid: false });
  b.plane(tex.sign('XĂM  ·  HỎI GIỜ SINH TRƯỚC', '#140c10', '#c8402c', 768, 128), 0.5, 2.62, 0.82, 2.3, 0.38);
  b.plane(tex.sign('Ô NHA', '#08060a', '#ff5a78', 256, 128), -2.4, 2.1, 5.62, 0.9, 0.45, { rotY: Math.PI, unlit: true });
  for (let i = 0; i < 4; i++) { b.add('cloth', taperTube([v3(-0.2 + i * 0.4, 2.2, 5.66), v3(-0.2 + i * 0.4, 1.9, 5.68), v3(-0.2 + i * 0.4 + 0.02 * Math.sin(i), 1.5, 5.66)], () => 0.012, 10, 5)); }
  // Bùa dán cửa sổ, hai cửa sổ kính mờ phòng sau
  const night = tex.cityNight(); for (const z of [-5.2, -0.8]) { b.block('darkWood', 5.97, 1.0, z, 0.06, 1.3, 1.15, { solid: false }); b.plane(night, 5.93, 1.65, z, 1.0, 1.15, { rotY: -Math.PI / 2, unlit: true, color: 0x8890a8 }); b.plane(tex.talisman(), 5.92, 1.7, z + 0.1, 0.2, 0.46, { rotY: -Math.PI / 2 }); }

  // Cửa khép: rèm xích và tấm ván
  const gate = new THREE.Group(); gate.position.set(0.5, 0, 0.7); gate.visible = false; scene.add(gate);
  { const m = new THREE.Mesh(new THREE.BoxGeometry(1.72, 2.24, 0.07), b.mats.redWood); m.position.y = 1.12; m.castShadow = true; gate.add(m); const map = tex.talisman(); for (const x of [-0.42, 0.42]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.6), new THREE.MeshStandardMaterial({ roughness: 0.9, ...(map ? { map } : {}) })); q.position.set(x, 1.45, -0.045); q.rotation.y = Math.PI; gate.add(q); } }

  // ----- Âm Nhãn: năm sợi mực nối ghế với lồng -----
  const threadMat = new THREE.MeshBasicMaterial({ color: 0x58ff9a, transparent: true, opacity: 0, depthWrite: false });
  scene.add(new THREE.Mesh(merged(Array.from({ length: 5 }, (_, i) => taperTube([v3(-0.2 + i * 0.1, 0.78, CHAIR.z), v3(1.2 + i * 0.12, 1.5 + i * 0.12, -6.2), v3(3.2, 1.15 + i * 0.1, -7.7 + i * 0.12), v3(4.9, 0.95, -8.8)], () => 0.009, 46, 5))), threadMat));

  // ----- Nghi thức: nét mực trên nền -----
  const faintMat = new THREE.MeshBasicMaterial({ color: 0xc03a28, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const marks = STROKES.map((s) => {
    const faint = strokeMesh(s, 0.13, faintMat); faint.mesh.position.y = 0.012; scene.add(faint.mesh);
    const mat = new THREE.MeshStandardMaterial({ color: 0x3a0806, roughness: 0.12, emissive: 0xff3a1c, emissiveIntensity: 0.5, side: THREE.DoubleSide }); const wet = strokeMesh(s, 0.15, mat); wet.mesh.position.y = 0.02; wet.mesh.visible = false; scene.add(wet.mesh);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffc870, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); const ring = new THREE.Mesh(new THREE.RingGeometry(START_REACH - 0.07, START_REACH, 48), ringMat); ring.rotation.x = -Math.PI / 2; ring.position.set(s[0]!.x, 0.03, s[0]!.z); scene.add(ring);
    return { wet, mat, ringMat };
  });
  const tip = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.2, 32), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide })); tip.rotation.x = -Math.PI / 2; tip.visible = false; scene.add(tip);
  const flock = [0, 1, 2].map(() => { const c = createCrow(); c.object.visible = false; c.object.scale.setScalar(1.5); scene.add(c.object); const r = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 40), new THREE.MeshBasicMaterial({ color: 0xff5030, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.visible = false; scene.add(r); return { c, r, y: 2.6 }; });

  scene.add(new THREE.HemisphereLight(0xc0b4c8, 0x3a2c28, 2.5));
  const lights = [
    b.light(0xffd8a0, 13, 9, -0.05, 2.0, -4.7), b.light(0xd86a5a, 15, 9, -4.0, 2.4, -7.4), b.light(0x8a9ad8, 16, 9, 4.4, 2.4, -5.4),
    b.light(0xffb068, 14, 8, 3.2, 2.4, 2.8), b.light(0xff6a86, 9, 7, -2.6, 2.1, 4.4),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 1.9 }));

  b.interactables.push(
    { id: 'xap-tien', pos: { x: 3.85, z: 3.3 }, radius: 0.65, label: 'Xấp tiền Hoàng Mao nhặt được' },
    { id: 'so-gio-sinh', pos: { x: 3.85, z: 1.75 }, radius: 0.65, label: 'Sổ ghi giờ sinh của khách' },
    { id: 'mau-hinh', pos: { x: -5.0, z: 2.55 }, radius: 0.75, label: 'Mẫu xăm quỷ khiêng quan' },
    { id: 'may-tay', pos: { x: 4.75, z: -2.95 }, radius: 0.7, label: 'Đơn xóa xăm' },
    { id: 'long-qua', pos: { x: 4.1, z: -8.5 }, radius: 0.75, label: 'Lồng quạ phủ vải đen', needsAmNhan: true },
    { id: 'nghien-muc', pos: { x: -4.7, z: -6.2 }, radius: 0.7, label: 'Mài mực chu sa' },
    { id: 'ghe-xam', pos: { x: 0, z: -3.4 }, radius: 0.7, label: 'Trải tấm hình lên ghế xăm' },
    { id: 'hoang-mao', pos: { x: -2.9, z: 4.0 }, radius: 0.65, label: 'Nói chuyện với Hoàng Mao' },
    { id: 'chi-hoang-mao', pos: { x: -4.5, z: 4.2 }, radius: 0.65, label: 'Nói chuyện với chị Hoàng Mao' },
    { id: 'a-long', pos: { x: 2.2, z: 4.6 }, radius: 0.65, label: 'Nói chuyện với A Long' },
    { id: 'tho-xam', pos: { x: -1.9, z: 1.9 }, radius: 0.65, label: 'Hỏi chuyện ông thợ xăm' },
    { id: 'truong-son', pos: { x: 2.3, z: 1.7 }, radius: 0.6, label: 'Hỏi chuyện Trương Sơn' },
    { id: 'cua-ra', pos: { x: 0.7, z: 5.1 }, radius: 0.7, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let broken = false; let ritual: InkRitual | null = null;
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.5, z: 4.4 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -5.95, maxX: 5.95, minZ: N, maxZ: 0.6 },
    door: { minX: -0.4, maxX: 1.4, minZ: 0.6, maxZ: 0.8 }, lair: CHAIR,
    enemySpawn: { x: 0, z: -7.3 }, fightStart: { x: 0.5, z: -1.4 },
    ink: { strokes: STROKES },
    patrols: [],
    people: [
      { id: 'hoang-mao', outfit: 'hoang-mao', pos: { x: -2.9, z: 4.75 }, yaw: Math.PI },
      { id: 'chi-hoang-mao', outfit: 'chi-hoang-mao', pos: { x: -5.1, z: 4.5 }, yaw: 1.9 },
      { id: 'a-long', outfit: 'a-long', pos: { x: 2.8, z: 4.95 }, yaw: -2.6 },
      { id: 'tho-xam', outfit: 'tho-xam', pos: { x: -2.3, z: 1.35 }, yaw: 0.5 },
      { id: 'truong-son', outfit: 'truong-son', pos: { x: 2.6, z: 1.2 }, yaw: -0.5 },
    ],
    theme: 'tiem-xam', dust: 0xb09890, warm: 0.45,
    intro: 'Tiệm mở nhạc tuồng rất nhỏ. Hình trên tường con nào cũng nhìn về phía cửa. Trong phòng sau có thứ gì đập cánh dưới tấm vải đen.',
    setSun() { /* vụ này không phơi nắng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { gate.visible = closed; },
    setTaken(id) {
      const i = b.interactables.findIndex((x) => x.id === id);
      if (i >= 0) b.interactables.splice(i, 1);
      if (id === 'nghien-muc') ink.visible = false;
    },
    setDread(v) { dread = v; },
    setInk(r) { ritual = r; },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      const r = ritual;
      disc.rotation.y -= dt * 3; cover.rotation.y = Math.sin(t * 9) * 0.02 * dread;
      caged.object.visible = !r && !broken; caged.animate(dt, dread > 0.5 ? 'attack' : 'idle');
      threadMat.opacity = broken ? 0 : eye * (0.6 + 0.25 * Math.sin(t * 5));
      sheetMat.opacity = broken ? 1 : r ? 0.35 + 0.65 * (r.count / 5) : 0.7;
      faintMat.opacity = r ? 0.42 + 0.14 * Math.sin(t * 4) : 0;
      marks.forEach((m, i) => {
        const k = r ? (r.done[i] ? 1 : r.drawn[i]! / r.length[i]!) : broken ? 1 : 0;
        m.wet.mesh.visible = k > 0.01; m.wet.mesh.geometry.setDrawRange(0, Math.floor((m.wet.count / 6) * k) * 6);
        m.mat.emissiveIntensity = r?.done[i] || broken ? 0.55 + 0.15 * Math.sin(t * 3 + i) : 1.1;
        m.ringMat.opacity = r && !r.done[i] && r.active < 0 ? 0.55 + 0.3 * Math.sin(t * 6 + i) : 0;
      });
      tip.visible = !!r && r.active >= 0;
      if (r && r.active >= 0) { const p = r.ahead(r.active, 0); tip.position.set(p.x, 0.04, p.z); tip.scale.setScalar(1 + 0.15 * Math.sin(t * 9)); }
      flock.forEach((f, i) => {
        const c = r?.crows[i]; f.c.object.visible = !!c; f.r.visible = !!c;
        if (!c) { f.y = 2.6; return; }
        f.y += (0.02 - f.y) * Math.min(1, dt * 5); f.c.object.position.set(c.at.x, f.y, c.at.z); f.c.object.rotation.y = i * 2.1 + Math.sin(t * 2 + i) * 0.3; f.c.animate(dt, 'attack');
        f.r.position.set(c.at.x, 0.045, c.at.z); f.r.scale.setScalar(0.35 + 1.3 * (c.left / PECK));
      });
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 0 ? 0.88 + 0.12 * Math.sign(Math.sin(t * 13) + 0.86) : 1) * (1 - 0.25 * dread);
    },
    dispose: () => { caged.dispose(); flock.forEach((f) => f.c.dispose()); b.dispose(); },
  };
}
