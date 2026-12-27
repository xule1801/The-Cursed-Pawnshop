import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CUTS_EACH, LOCK_HITS, type ShoeRitual } from '../core/shoeRitual';
import type { Vec2 } from '../core/types';
import { taperTube, v3 } from './animals';
import { loft, pivot } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

const N = -9.7;
const BOX = { minX: -4.2, maxX: 3.8, minZ: -5.8, maxZ: -0.6 };
const LOCK: Vec2 = { x: 0, z: -7.6 };
const RED = new THREE.Color(0xff2a18);
const PALE = new THREE.Color(0x9ad8c8);

const merged = (list: THREE.BufferGeometry[]) => { const g = mergeGeometries(list); list.forEach((x) => x.dispose()); return g; };
const flat = (g: THREE.BufferGeometry) => { g.setIndex(Array.from({ length: g.attributes.position!.count }, (_, i) => i)); return g; };

/** Một chiếc giày vải đỏ thêu, mũi cong, dài chừng bàn chân; mũi hướng +z. side: 1 chiếc trái, -1 chiếc phải. */
export function redShoe(side: number): { object: THREE.Group; heel: THREE.Object3D; glow(k: number): void } {
  const object = new THREE.Group();
  const silk = new THREE.MeshStandardMaterial({ color: 0xa3140f, roughness: 0.55, emissive: 0xff2010, emissiveIntensity: 0.12, side: THREE.DoubleSide });
  const sole = new THREE.MeshStandardMaterial({ color: 0xd0c4a4, roughness: 0.95 });
  const thread = new THREE.MeshStandardMaterial({ color: 0xd8a83a, roughness: 0.4, metalness: 0.4 });
  const teal = new THREE.MeshStandardMaterial({ color: 0x2f8a80, roughness: 0.5 });
  const put = (p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material) => { const q = new THREE.Mesh(g, m); q.castShadow = true; p.add(q); return q; };
  // Thân giày: vỏ hở miệng, chạy dọc trục z
  const w = (k: number) => 0.036 + 0.017 * Math.sin(Math.min(1, k * 1.15) * Math.PI * 0.86) - 0.022 * Math.max(0, k - 0.8) * 5;
  const shell = new THREE.PlaneGeometry(1, 1, 26, 40); const p = shell.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const a = (p.getX(i) + 0.5) * Math.PI; const k = p.getY(i) + 0.5;
    const open = k < 0.56 ? 1 : Math.max(0, 1 - (k - 0.56) / 0.12);
    const h = k < 0.56 ? 0.062 : 0.062 - 0.03 * ((k - 0.56) / 0.44); const up = Math.max(0, k - 0.86) * 0.34;
    const q = open > 0 ? Math.min(1, Math.sin(a) * 1.5) : Math.sin(a);
    p.setXYZ(i, -Math.cos(a) * w(k) * (open > 0 ? 0.55 + 0.45 * Math.abs(Math.cos(a)) + 0.4 * (1 - q) : 1) * (open > 0 && Math.abs(Math.cos(a)) < 0.6 ? 1.35 : 1), 0.012 + (open > 0.5 ? Math.min(h, h * q) : h * Math.sin(a)) + up, -0.115 + k * 0.25);
  }
  shell.computeVertexNormals(); put(object, shell, silk);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(0.034, 24), new THREE.MeshStandardMaterial({ color: 0x1a0606, roughness: 1 })); inner.scale.set(1, 1.9, 1); inner.rotation.x = -Math.PI / 2; inner.position.set(0, 0.05, -0.05); object.add(inner);
  { const s = new THREE.Shape(); for (let i = 0; i <= 30; i++) { const k = i / 30; const x = w(k) * 1.04; if (i) s.lineTo(x, k * 0.25 - 0.115); else s.moveTo(x, -0.115); } for (let i = 30; i >= 0; i--) { const k = i / 30; s.lineTo(-w(k) * 1.04, k * 0.25 - 0.115); } const g = new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.translate(0, 0.014, 0); g.scale(1, 1, 1); put(object, g, sole); }
  // Uyên ương thêu trên mũi, quai cài
  put(object, merged([0, 1, 2, 3].map((i) => { const g = new THREE.TorusGeometry(0.011 + i * 0.004, 0.0016, 5, 20, 4.4); g.rotateX(-1.1); g.translate(side * (0.006 - i * 0.003), 0.052 - i * 0.002, 0.06 + i * 0.008); return g; })), thread);
  { const g = new THREE.SphereGeometry(0.009, 12, 8); g.scale(1.5, 0.5, 1); g.translate(side * 0.008, 0.05, 0.068); put(object, g, teal); }
  const heel = pivot(object, 0, 0, -0.095);
  { const g = new THREE.BoxGeometry(0.05, 0.05, 0.022, 3, 3, 1); g.translate(0, 0.036, -0.022); put(heel, g, silk); }
  object.scale.setScalar(1.75);
  return { object, heel, glow(k) { silk.emissiveIntensity = 0.12 + k * 1.3; } };
}

/** Lớp học bỏ hoang thôn Hoàng Miếu: tường sau đổ, lớp học thông thẳng ra ngôi mộ đè tảng đá hình ổ khóa. */
export function createHoangMieu(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x10181d);
  scene.fog = new THREE.FogExp2(0x131b1e, 0.034);
  b.block('dirt', 0, -0.13, 0, 46, 0.1, 40, { solid: false, tile: 3 });
  // Nền lớp gạch tàu, tới chỗ tường đổ thì chỉ còn từng viên
  b.block('tile', 0, -0.1, -2.75, 12, 0.1, 6.7, { solid: false, tile: 1.5 });
  for (let i = 0; i < 24; i++) b.block('tile', -5.2 + ((i * 2.31) % 10.4), -0.07, -6.3 - ((i * 0.77) % 1.5), 0.48, 0.07, 0.48, { solid: false, rotY: i * 0.7 });

  // ----- Tường lớp học, cửa sổ song gỗ -----
  const wall = (x: number, y: number, z: number, w: number, h: number, d: number) => b.block('wallCold', x, y, z, w, h, d, { solid: false, tile: 2.4 });
  for (const s of [-1, 1]) {
    // Bên trái là tường kín treo bảng, bên phải có hai cửa sổ
    if (s < 0) wall(-6.08, 0, -2.75, 0.22, 3.1, 6.7);
    else { wall(6.08, 0, -2.75, 0.22, 1, 6.7); wall(6.08, 2.4, -2.75, 0.22, 0.7, 6.7); }
    if (s > 0) for (const [z, d] of [[-5.75, 0.7], [-3.3, 0.9], [-0.05, 1.3]] as const) wall(s * 6.08, 1, z, 0.22, 1.4, d);
    if (s > 0) for (const z of [-4.57, -1.77]) for (let k = 0; k < 6; k++) b.block('darkWood', s * 6.08, 1, z - 0.62 + k * 0.25, 0.04, 1.4, 0.04, { solid: false });
    // Tường gãy dần ra phía mộ
    for (let i = 0; i < 13; i++) wall(s * 6.08, 0, -6.2 - i * 0.27, 0.22, Math.max(0.16, 2.5 - i * 0.2 + 0.32 * Math.sin(i * 2.3 + s) + 0.16 * Math.sin(i * 5.1)), 0.275);
    for (let i = 0; i < 9; i++) { const g = new THREE.BoxGeometry(0.3, 0.13, 0.19); g.rotateX(i * 0.9); g.rotateY(i * 1.7); g.translate(s * (5.45 + 0.45 * Math.sin(i * 2.9)), 0.07 + (i % 4 === 0 ? 0.1 : 0), -7.6 - i * 0.22); b.add('wallCold', g); }
  }
  wall(-3.25, 0, 0.7, 5.8, 3.1, 0.22); wall(3.75, 0, 0.7, 4.8, 3.1, 0.22); wall(0.5, 2.35, 0.7, 1.7, 0.75, 0.22);
  for (const x of [-0.4, 1.4]) b.block('darkWood', x, 0, 0.7, 0.13, 2.35, 0.32, { solid: false });
  b.walls.push(
    { minX: -6.8, maxX: 6.8, minZ: -10.6, maxZ: N, low: true }, { minX: -6.8, maxX: -5.95, minZ: -10.6, maxZ: 6.4, low: true }, { minX: 5.95, maxX: 6.8, minZ: -10.6, maxZ: 6.4, low: true }, { minX: -6.8, maxX: 6.8, minZ: 5.6, maxZ: 6.4, low: true },
    { minX: -6.1, maxX: -0.35, minZ: 0.58, maxZ: 0.82, low: false }, { minX: 1.35, maxX: 6.1, minZ: 0.58, maxZ: 0.82, low: false },
  );
  // Rui mèo còn lại trên mái
  for (let i = 0; i < 8; i++) b.block('darkWood', -5.4 + i * 1.55, 3.12, -2.8 - (i % 3) * 0.2, 0.09, 0.1, 6.6 - (i % 3) * 0.7, { solid: false, rotY: (i % 2 ? 1 : -1) * 0.025 });
  b.block('darkWood', 0, 3.0, -2.6, 12.2, 0.16, 0.16, { solid: false });

  // ----- Bảng đen bên trái, bàn giáo viên, bàn học dồn sang phải -----
  b.plane(tex.chalkBoard(), -5.94, 1.72, -3.2, 2.7, 1.2, { rotY: Math.PI / 2 }); b.block('darkWood', -5.95, 1.06, -3.2, 0.09, 0.06, 2.85, { solid: false }); b.block('darkWood', -5.95, 2.33, -3.2, 0.07, 0.06, 2.85, { solid: false });
  b.block('darkWood', -5.25, 0.74, -7.1, 1.1, 0.06, 0.7, { solid: false }); for (const dx of [-0.48, 0.48]) for (const dz of [-0.28, 0.28]) b.block('darkWood', -5.25 + dx, 0, -7.1 + dz, 0.07, 0.74, 0.07, { solid: false });
  b.walls.push({ minX: -6.1, maxX: -4.66, minZ: -7.5, maxZ: -6.7, low: true });
  const desk = (x: number, y: number, z: number, r: number) => { const parts: [number, number, number, number, number, number][] = [[0, 0.64, 0, 1.05, 0.05, 0.4], [-0.46, 0, 0, 0.05, 0.64, 0.34], [0.46, 0, 0, 0.05, 0.64, 0.34], [0, 0.42, 0, 0.94, 0.03, 0.32]]; for (const [dx, dy, dz, w, h, d] of parts) { const g = new THREE.BoxGeometry(w, h, d); g.translate(dx, dy + h / 2, dz); g.rotateY(r); g.translate(x, y, z); b.add('darkWood', g); } };
  for (const [i, z] of [-5.4, -4.4, -3.4, -2.4, -1.4].entries()) { desk(5.2, 0, z, Math.PI / 2 + (i % 2) * 0.05); if (i % 2) { const g = new THREE.BoxGeometry(0.94, 0.05, 0.4); g.rotateZ(0.5); g.rotateY(Math.PI / 2); g.translate(5.4, 0.95, z); b.add('darkWood', g); } }
  b.walls.push({ minX: 4.72, maxX: 6.1, minZ: -6.1, maxZ: -0.7, low: true });
  b.plane(tex.copyBook(), 5.12, 0.705, -3.4, 0.42, 0.31, { rotX: -Math.PI / 2, rotY: -Math.PI / 2 + 0.2 });
  const deed = b.plane(tex.debtNote(), -5.9, 1.12, -0.35, 0.3, 0.4, { rotY: Math.PI / 2, transparent: true }); deed.rotation.z = 0.24;

  // ----- Ngôi mộ và tảng đá khóa -----
  { const g = new THREE.SphereGeometry(1, 44, 18, 0, Math.PI * 2, 0, Math.PI / 2); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i); const z = p.getZ(i); const n = 1 + 0.06 * Math.sin(x * 7) * Math.sin(z * 9); p.setXYZ(i, x * 2.0 * n, p.getY(i) * 0.62 * n, z * 1.15 * n); } g.computeVertexNormals(); g.translate(0, -0.03, -9.15); b.add('mud', g); }
  for (let i = 0; i < 46; i++) { const a = i * 2.4; const r = 1.3 + (i % 7) * 0.17; const x = Math.cos(a) * r * 1.35; const z = -9.1 + Math.sin(a) * r * 0.72; if (z > -8.05 && Math.abs(x) < 1) continue; const g = new THREE.ConeGeometry(0.014, 0.3 + (i % 5) * 0.09, 4); g.rotateZ(Math.sin(i) * 0.3); g.translate(x, 0.14 + 0.25 * Math.max(0, 1 - r / 2), z); b.add('thatch', g); }
  b.walls.push({ minX: -2.0, maxX: 2.0, minZ: N, maxZ: -8.15, low: true });
  const lock = pivot(scene, 0, 0.3, -8.5);
  const lockStone = new THREE.MeshStandardMaterial({ roughness: 0.95, color: 0x8a857a, ...((m) => (m ? { map: m } : {}))(tex.plaster('#77726a', '#24221d')), emissive: 0xff2010, emissiveIntensity: 0 });
  const half = [-1, 1].map((s) => { const g = pivot(lock, 0, 0); const body = new THREE.BoxGeometry(0.62, 0.86, 0.42, 6, 8, 3); const p = body.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const y = p.getY(i); const e = s * p.getX(i) < -0.3 ? 0.05 * Math.sin(y * 13) : 0; p.setX(i, p.getX(i) * (1 - 0.14 * Math.max(0, y)) + e); } body.computeVertexNormals(); body.translate(s * 0.31, 0.42, 0); const m = new THREE.Mesh(body, lockStone); m.castShadow = true; g.add(m); const ring = new THREE.TorusGeometry(0.34, 0.085, 14, 24, Math.PI / 2); if (s < 0) ring.rotateY(Math.PI); ring.translate(0, 0.86, 0); const q = new THREE.Mesh(ring, lockStone); q.castShadow = true; g.add(q); return g; });
  const hole = pivot(lock, 0, 0.42, 0.215);
  { const m = new THREE.Mesh(new THREE.CircleGeometry(0.075, 24), b.mats.black); m.position.y = 0.07; hole.add(m); const q = new THREE.Mesh(new THREE.PlaneGeometry(0.065, 0.2), b.mats.black); q.position.y = -0.06; hole.add(q); }
  const crackMat = new THREE.MeshBasicMaterial({ color: 0xff5a30, transparent: true, opacity: 0, depthWrite: false });
  const cracks = new THREE.Mesh(merged([0, 1, 2, 3, 4].map((i) => taperTube([v3(0, 0.45, 0.225), v3(Math.cos(i * 1.3) * 0.18, 0.45 + Math.sin(i * 1.3) * 0.2, 0.228), v3(Math.cos(i * 1.3 + 0.4) * 0.38, 0.45 + Math.sin(i * 1.3 + 0.4) * 0.36, 0.222)], (k) => 0.012 * (1 - k * 0.8), 14, 5))), crackMat); lock.add(cracks);

  // ----- Sân trường: long não, quả tím, ghế đá, rổ may -----
  const camphor = (x: number, z: number, h: number, lean: number) => {
    b.add('bark', taperTube([v3(x, -0.1, z), v3(x + lean * 0.3, h * 0.4, z + 0.05), v3(x + lean, h * 0.75, z - 0.1), v3(x + lean * 1.4, h, z)], (k) => 0.36 * (1 - k * 0.6), 34, 16));
    for (let i = 0; i < 6; i++) { const a = i * 1.05; const l = 1.7 + (i % 3) * 0.45; const y = h * (0.62 + (i % 3) * 0.13); b.add('bark', taperTube([v3(x + lean, y, z), v3(x + lean + Math.cos(a) * l * 0.5, y + 0.45, z + Math.sin(a) * l * 0.5), v3(x + lean + Math.cos(a) * l, y + 0.6, z + Math.sin(a) * l)], (k) => 0.1 * (1 - k * 0.75), 16, 8)); for (let k = 0; k < 3; k++) { const g = flat(new THREE.IcosahedronGeometry(0.75 + (k % 2) * 0.25, 1)); g.scale(1.2, 0.6, 1.1); g.translate(x + lean + Math.cos(a + k * 0.3) * (l * 0.75 + k * 0.3), y + 0.7 + k * 0.2, z + Math.sin(a + k * 0.3) * (l * 0.75 + k * 0.3)); b.add('leaf', g); } }
  };
  camphor(-4.9, 3.5, 5.4, 0.3); b.walls.push({ minX: -5.35, maxX: -4.45, minZ: 3.05, maxZ: 3.95, low: false });
  camphor(5.2, 4.6, 5.0, -0.2); b.walls.push({ minX: 4.8, maxX: 5.95, minZ: 4.2, maxZ: 5.6, low: false });
  camphor(-9, -6, 6, 0.6); camphor(9.4, -4, 5.6, -0.7); camphor(8.8, -12, 6, -0.4); camphor(-7.6, -13, 5.8, 0.5);
  const berry = new THREE.MeshStandardMaterial({ color: 0x2a1236, roughness: 0.35 });
  const berries = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 8, 6), berry, 220); const mt = new THREE.Matrix4();
  for (let i = 0; i < 220; i++) { mt.makeTranslation(-5.4 + ((i * 1.73) % 10.6), 0.012, 1.0 + ((i * 2.91) % 4.4)); berries.setMatrixAt(i, mt); } scene.add(berries);
  // Hai hàng dấu chân tím song song, một bên trái, một bên phải
  const stain = new THREE.MeshStandardMaterial({ color: 0x3a1a4c, roughness: 0.6, transparent: true, opacity: 0.8, depthWrite: false });
  const sole = (x: number, z: number, r: number) => { const g = new THREE.CircleGeometry(0.05, 18); g.scale(0.9, 1.9, 1); g.rotateX(-Math.PI / 2); g.rotateY(r); g.translate(x, 0.012, z); const h = new THREE.CircleGeometry(0.034, 14); h.rotateX(-Math.PI / 2); h.rotateY(r); h.translate(x - Math.sin(r) * -0.13, 0.012, z + Math.cos(r) * 0.13); return [g, h]; };
  scene.add(new THREE.Mesh(merged(Array.from({ length: 9 }, (_, i) => { const k = i / 8; const x = -2.3 + 2.5 * k * k; const z = 5.0 - 4.0 * k; return [...sole(x, z, -0.45 * k), ...sole(x + 0.5, z - 0.1, -0.45 * k)]; }).flat()), stain));
  b.block('stone', 3.0, 0, 1.28, 1.5, 0.42, 0.46, { solid: false }); b.walls.push({ minX: 2.2, maxX: 3.8, minZ: 0.82, maxZ: 1.54, low: true });
  const basket = new THREE.Group(); basket.position.set(3.45, 0.42, 1.28); scene.add(basket);
  { const m = new THREE.Mesh(loft([[0, 0.13, 0.13], [0.08, 0.175, 0.175], [0.1, 0.17, 0.17]], { rows: 12, seg: 40, fold: (q, y) => 0.004 * Math.sin(q * 24 + y * 90) }), b.mats.thatch); basket.add(m); for (const [i, c] of [b.mats.redCloth, b.mats.cloth, b.mats.pink].entries()) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.06, 14), c); s.position.set(-0.05 + i * 0.05, 0.08, 0.04 - i * 0.04); s.rotation.z = 1 + i; basket.add(s); }
    for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(0.018, 0.005, 0.2); const q = new THREE.Mesh(g, b.mats.steel); q.position.set(0, 0.115, 0.02); q.rotation.y = s * 0.2; basket.add(q); const r = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.006, 8, 18), b.mats.black); r.rotation.x = Math.PI / 2; r.position.set(s * 0.03, 0.115, -0.1); basket.add(r); } }
  // Cánh cửa lớp có ổ khóa bên ngoài, đang mở ngả vào tường
  b.block('darkWood', -1.25, 0, 0.88, 1.55, 2.2, 0.06, { solid: false }); b.block('steel', -0.72, 1.02, 0.93, 0.22, 0.05, 0.03, { solid: false }); b.block('brass', -0.66, 0.86, 0.95, 0.12, 0.13, 0.05, { solid: false });
  b.plane(tex.sign('LỚP BỐN', '#24382c', '#cfc8a8', 384, 128), 0.5, 2.7, 0.83, 1.1, 0.36);
  b.block('stone', 0.5, -0.03, 1.15, 1.9, 0.08, 0.7, { solid: false });

  // Cửa đóng lúc đấu: chỉ đỏ giăng kín
  const gate = pivot(scene, 0.5, 0, 0.7);
  for (let i = 0; i < 9; i++) { const y0 = 0.15 + ((i * 0.61) % 2.0); const y1 = 0.2 + ((i * 0.97 + 0.8) % 2.0); const m = new THREE.Mesh(taperTube([v3(-0.85, y0, 0), v3(0, (y0 + y1) / 2 - 0.08, 0.05), v3(0.85, y1, 0)], () => 0.011, 20, 5), b.mats.redCloth); gate.add(m); }
  gate.visible = false;

  // Âm Nhãn: hai sợi chỉ từ bàn giáo viên ra tảng đá, hai bóng ngồi cạnh mộ
  const threadMat = new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: 0, depthWrite: false });
  scene.add(new THREE.Mesh(merged([0, 1].map((i) => taperTube([v3(-5.0, 0.85, -7.1 + i * 0.16), v3(-3.6, 0.35 + i * 0.2, -7.0), v3(-1.8, 0.2 + i * 0.14, -7.9), v3(-0.5, 0.6 + i * 0.25, -8.2)], () => 0.012, 40, 6))), threadMat));
  const soulMat = new THREE.MeshBasicMaterial({ color: 0x9fe0d0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const souls = [-1.05, 1.05].map((x) => { const g = merged([loft([[0, 0.34, 0.3, 0.12], [0.18, 0.3, 0.28, 0.1], [0.42, 0.17, 0.13, 0], [0.62, 0.2, 0.11, 0], [0.72, 0.07, 0.06, 0.02]], { rows: 20, seg: 26 }), (() => { const h = new THREE.SphereGeometry(0.105, 20, 16); h.scale(0.9, 1.15, 1); h.translate(0, 0.83, 0.05); return h; })()]); const m = new THREE.Mesh(g, soulMat); m.position.set(x, 0.18, -8.35); m.rotation.y = x > 0 ? -0.4 : 0.4; scene.add(m); return m; });

  // ----- Nghi thức -----
  const pair = [redShoe(1), redShoe(-1)]; const glow = tex.glow();
  const onDesk = pair.map((s, i) => { const o = redShoe(i ? -1 : 1); o.object.position.set(-5.12 + i * 0.24, 0.8, -7.05); o.object.rotation.y = 0.35; scene.add(o.object); s.object.visible = false; scene.add(s.object); return o; });
  const ringMats = pair.map(() => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  const rings = ringMats.map((m) => { const r = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.48, 44), m); r.rotation.x = -Math.PI / 2; r.position.y = 0.04; scene.add(r); return r; });
  const waves = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 50), new THREE.MeshBasicMaterial({ color: 0xff3a20, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = 0.05; scene.add(m); return m; });
  // Dáng người múa mờ phía trên đôi giày: một áo váy, một áo sơ mi
  const dancerMat = [0xff5a40, 0x9ad8c8].map((c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  const dancers = dancerMat.map((m, i) => { const g = i ? loft([[0.1, 0.1, 0.09], [0.8, 0.15, 0.11], [1.0, 0.16, 0.11], [1.32, 0.2, 0.11], [1.42, 0.06, 0.06], [1.5, 0.09, 0.1], [1.66, 0.08, 0.09], [1.72, 0.01, 0.01]], { rows: 40, seg: 26 }) : loft([[0.08, 0.36, 0.34], [0.5, 0.24, 0.22], [0.92, 0.12, 0.1], [1.2, 0.16, 0.1], [1.3, 0.05, 0.05], [1.38, 0.09, 0.1], [1.54, 0.08, 0.09], [1.6, 0.01, 0.01]], { rows: 40, seg: 30, fold: (q, y) => (y < 0.8 ? 0.03 * Math.sin(q * 9) * (0.8 - y) : 0) }); const o = new THREE.Mesh(g, m); o.visible = false; scene.add(o); return o; });
  const lockMark = new THREE.MeshBasicMaterial({ color: 0xffc060, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  { const r = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.7, 50), lockMark); r.rotation.x = -Math.PI / 2; r.position.set(LOCK.x, 0.045, LOCK.z); scene.add(r); }

  // Nến trên bệ cửa sổ
  for (const [x, z] of [[-5.9, -4.4], [-5.9, -2.0], [5.98, -4.9], [5.98, -1.5]] as const) { const y = x < 0 ? 1.12 : 1; b.cylinder('white', x, y, z, 0.028, 0.032, 0.12, false, 12); b.cylinder('flame', x, y + 0.12, z, 0.002, 0.012, 0.05, false, 8); }
  const halo = new THREE.SpriteMaterial({ color: 0xffa050, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, ...(glow ? { map: glow } : {}) });
  for (const [x, z] of [[-5.8, -4.4], [-5.8, -2.0], [5.9, -4.9], [5.9, -1.5]] as const) { const s = new THREE.Sprite(halo); s.position.set(x, x < 0 ? 1.27 : 1.15, z); s.scale.setScalar(0.6); scene.add(s); }

  scene.add(new THREE.HemisphereLight(0xa4bcc6, 0x382e26, 2.7));
  const lights = [
    b.light(0xffb070, 10, 8, -4.4, 1.9, -3.0), b.light(0xffb070, 9, 8, 4.4, 1.9, -3.0), b.light(0xa4cce0, 30, 12, 1.2, 4.2, -7.0),
    b.light(0xffb878, 7, 7.5, 1.6, 2.4, 3.6), b.light(0x9cc0d0, 15, 10, -2.6, 3.2, 3.8),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 2.7 }));

  b.interactables.push(
    { id: 'dau-chan-tim', pos: { x: -1.6, z: 3.6 }, radius: 0.8, label: 'Hai hàng dấu chân tím' },
    { id: 'o-khoa-ngoai', pos: { x: -1.2, z: 1.5 }, radius: 0.75, label: 'Ổ khóa cài phía ngoài cửa lớp' },
    { id: 'vo-tap-viet', pos: { x: 4.3, z: -3.3 }, radius: 0.8, label: 'Quyển vở trên bàn học' },
    { id: 'giay-ban', pos: { x: -5.3, z: -0.5 }, radius: 0.8, label: 'Tờ giấy nhét trong khe tường' },
    { id: 'khoa-da', pos: { x: 1.3, z: -7.6 }, radius: 0.75, label: 'Tảng đá hình ổ khóa', needsAmNhan: true },
    { id: 'ro-may', pos: { x: 3.4, z: 1.9 }, radius: 0.6, label: 'Rổ may của bà thợ già' },
    { id: 'ban-giao-vien', pos: { x: -4.3, z: -6.9 }, radius: 0.75, label: 'Đặt đôi giày đỏ lên bàn giáo viên' },
    { id: 'ho-tu-anh', pos: { x: 1.9, z: 2.6 }, radius: 0.65, label: 'Nói chuyện với Hồ Tú Anh' },
    { id: 'huu-lai', pos: { x: 3.3, z: 3.0 }, radius: 0.65, label: 'Nói chuyện với Hoàng Hữu Lai' },
    { id: 'hoang-lao-tu', pos: { x: -3.0, z: 2.4 }, radius: 0.7, label: 'Nói chuyện với Hoàng lão tứ' },
    { id: 'cua-ra', pos: { x: 0.8, z: 5.0 }, radius: 0.8, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let broken = false; let ritual: ShoeRitual | null = null; let split = 0; let shake = 0; let hits = 0;
  const c = new THREE.Color();
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.4, z: 4.6 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -5.95, maxX: 5.95, minZ: N, maxZ: 0.6 },
    door: { minX: -0.4, maxX: 1.4, minZ: 0.6, maxZ: 0.8 }, lair: { x: -3.6, z: -6.6 },
    enemySpawn: { x: -2.4, z: -5.8 }, fightStart: { x: 0.5, z: -1.6 },
    shoes: { box: BOX, lock: LOCK },
    patrols: [],
    people: [
      { id: 'ho-tu-anh', outfit: 'ho-tu-anh', pos: { x: 2.3, z: 2.2 }, yaw: -0.5 },
      { id: 'huu-lai', outfit: 'huu-lai', pos: { x: 3.8, z: 2.6 }, yaw: -0.7, pose: 'tied' },
      { id: 'hoang-lao-tu', outfit: 'hoang-lao-tu', pos: { x: -3.5, z: 1.8 }, yaw: 0.7 },
    ],
    theme: 'hoang-mieu', dust: 0xb0b8a8, warm: 0.4,
    intro: 'Quả long não vỡ lép bép dưới chân. Trường bỏ hoang hai mươi sáu năm mà trên bệ cửa sổ lớp học, đêm nào cũng có người thắp nến.',
    setSun() { /* vụ này không phơi nắng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { gate.visible = closed; },
    setTaken(spot) {
      const i = b.interactables.findIndex((x) => x.id === spot);
      if (i >= 0) b.interactables.splice(i, 1);
      if (spot === 'ro-may') basket.children.slice(-4).forEach((o) => { o.visible = false; });
      if (spot === 'ban-giao-vien') onDesk.forEach((o) => { o.object.visible = false; });
    },
    setDread(v) { dread = v; },
    setShoes(r) { ritual = r; if (!r && !broken) hits = 0; },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      const r = ritual;
      onDesk.forEach((o, i) => { if (o.object.visible) o.glow(0.15 + 0.1 * Math.sin(t * 2 + i) + eye * 0.5); if (r) o.object.visible = false; });
      pair.forEach((s, i) => {
        s.object.visible = !!r || broken;
        if (r) {
          const q = r.shoes[i]!; const still = q.cuts >= CUTS_EACH; const sing = r.singing === i; const quietSoon = r.warn > 0;
          const o = s.object; const k = Math.min(1, dt * 16);
          o.position.x += (q.pos.x - o.position.x) * k; o.position.z += (q.pos.z - o.position.z) * k;
          const up = still ? 0 : q.hop > 0 ? Math.sin((q.hop / 0.34) * Math.PI) * 0.3 : sing ? Math.abs(Math.sin(t * 9)) * 0.1 : 0.01;
          o.position.y += (0.01 + up - o.position.y) * Math.min(1, dt * 20);
          o.rotation.set(still ? 0 : sing ? Math.sin(t * 9) * 0.3 : 0, q.yaw, still ? 1.2 : 0, 'YXZ');
          s.heel.rotation.x = -q.cuts * 0.45; s.heel.visible = q.cuts < CUTS_EACH;
          s.glow(still ? 0 : sing ? 0.85 + 0.15 * Math.sin(t * 9) : 0.05);
          rings[i]!.position.set(q.pos.x, 0.04, q.pos.z); rings[i]!.scale.setScalar(sing ? 1.25 : 1 + 0.06 * Math.sin(t * 5));
          c.copy(sing ? RED : PALE); if (quietSoon && !still) c.lerp(new THREE.Color(0xffffff), 0.5 + 0.5 * Math.sin(t * 26));
          ringMats[i]!.color.copy(c); ringMats[i]!.opacity = still || r.state === 'lock' ? 0 : 0.85;
          const d = dancers[i]!; d.visible = !still; d.position.set(o.position.x, o.position.y, o.position.z); d.rotation.y = q.yaw + Math.sin(t * 3 + i) * 0.5; d.rotation.z = Math.sin(t * 4.5 + i * 2) * 0.07;
          dancerMat[i]!.opacity = sing ? 0.17 + 0.05 * Math.sin(t * 9) : 0.055;
        } else { rings[i] && (ringMats[i]!.opacity = 0); dancers[i]!.visible = false; if (broken) { s.glow(0); s.object.position.y = 0.01; } }
      });
      const singer = r && r.singing >= 0 ? r.shoes[r.singing]! : null;
      waves.forEach((w, i) => { const k = (t * 0.8 + i / 3) % 1; const m = w.material as THREE.MeshBasicMaterial; m.opacity = singer ? 0.35 * (1 - k) : 0; if (singer) { w.position.x = singer.pos.x; w.position.z = singer.pos.z; w.scale.setScalar(0.4 + k * 1.3); } });
      const lockOn = r?.state === 'lock';
      lockMark.opacity = lockOn ? 0.55 + 0.35 * Math.sin(t * 7) : 0;
      if (r && r.hits !== hits) { hits = r.hits; shake = 0.25; }
      shake = Math.max(0, shake - dt);
      lock.position.x = shake > 0 ? Math.sin(t * 90) * 0.025 : 0;
      const hurt = r ? r.hits / LOCK_HITS : 0;
      crackMat.opacity = broken ? 0 : hurt * 0.95 + (lockOn ? 0.12 : 0); cracks.scale.setScalar(0.5 + hurt * 0.6); cracks.position.y = 0.45 * (1 - cracks.scale.x);
      lockStone.emissiveIntensity = lockOn ? 0.1 + hurt * 0.25 : eye * 0.12;
      split += ((broken ? 1 : 0) - split) * Math.min(1, dt * 4);
      half.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.z = -s * split * 1.15; g.position.set(s * split * 0.28, -split * 0.1, 0); }); hole.visible = split < 0.05;
      threadMat.opacity = broken ? 0 : eye * (0.75 + 0.2 * Math.sin(t * 5)) + (r ? 0.12 : 0);
      // Mộ vỡ thì hai bóng đứng dậy, bay về phía cổng
      souls.forEach((m, i) => { m.position.y = 0.18 + (broken ? Math.min(2.4, split * 0.6 + Math.max(0, split - 0.98) * 60) : 0.02 * Math.sin(t * 1.4 + i)); });
      soulMat.opacity = broken ? 0.3 * split : eye * (0.32 + 0.06 * Math.sin(t * 2));
      halo.opacity = 0.3 + 0.08 * Math.sin(t * 8);
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 2 || i === 4 ? 1 : 0.9 + 0.1 * Math.sin(t * 8 + x.k) * Math.sin(t * 3.7)) * (1 - 0.25 * dread);
    },
    dispose: () => b.dispose(),
  };
}
