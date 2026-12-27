import * as THREE from 'three';
import type { DiceRitual } from '../core/diceRitual';
import type { Vec2 } from '../core/types';
import { taperTube, v3 } from './animals';
import { hand, loft, pivot } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

const N = -9.7;
const TABLE: Vec2 = { x: 0, z: -5.2 };
const BANKER: Vec2 = { x: 0, z: -6.7 };
const MATS: Vec2[] = [{ x: -1.35, z: -3.65 }, { x: 0, z: -3.45 }, { x: 1.35, z: -3.65 }];
const TOP = 0.62;
/** Ô thứ i trên mặt bàn. */
const slot = (i: number) => (i - 1) * 0.62;

/** Hạt xúc xắc xương, chấm lõm đỏ và đen. */
function die(size: number): THREE.Group {
  const g = new THREE.Group();
  const bone = new THREE.MeshStandardMaterial({ color: 0xe2d6b4, roughness: 0.4, emissive: 0x3a1206, emissiveIntensity: 0.5 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(size, size, size, 4, 4, 4), bone);
  const p = box.geometry.attributes.position as THREE.BufferAttribute;
  // Mài tròn cạnh
  for (let i = 0; i < p.count; i++) { const q = v3(p.getX(i), p.getY(i), p.getZ(i)); const k = q.length() / (size * 0.5); if (k > 1.32) q.multiplyScalar(1.32 / k); p.setXYZ(i, q.x, q.y, q.z); }
  box.geometry.computeVertexNormals();
  box.castShadow = true;
  g.add(box);
  const red = new THREE.MeshBasicMaterial({ color: 0xc01810 });
  const black = new THREE.MeshBasicMaterial({ color: 0x120806 });
  const faces: [THREE.Vector3, number][] = [[v3(0, 1, 0), 1], [v3(0, -1, 0), 6], [v3(1, 0, 0), 2], [v3(-1, 0, 0), 5], [v3(0, 0, 1), 3], [v3(0, 0, -1), 4]];
  const pips: Record<number, [number, number][]> = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
  for (const [n, k] of faces) for (const [a, b] of pips[k]!) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(size * (k === 1 ? 0.16 : 0.085), 14), k === 1 || k === 4 ? red : black);
    const u = Math.abs(n.y) > 0.5 ? v3(1, 0, 0) : v3(0, 1, 0);
    const w = u.clone().cross(n);
    m.position.copy(n).multiplyScalar(size * 0.503).addScaledVector(u, a * size * 0.24).addScaledVector(w, b * size * 0.24);
    m.lookAt(m.position.clone().add(n));
    g.add(m);
  }
  return g;
}

/** Bãi tha ma chôn những con bạc: mộ đất lô nhô, cây chết, bàn bạc kê bằng ván hòm ở giữa. */
export function createBaiThaMa(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x06070a);
  scene.fog = new THREE.FogExp2(0x0a0d0e, 0.055);
  b.block('dirt', 0, -0.1, -2, 34, 0.1, 26, { solid: false, tile: 3 });

  const stones = ['300', '1.200', '8.000', '55', '9.999', '720'].map((n) => tex.debtStone(n));
  /** Nấm mộ đất, trước đầu có bia nghiêng. */
  const grave = (x: number, z: number, i: number, solid = true) => {
    const g = new THREE.SphereGeometry(1, 26, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < p.count; k++) { const w = 1 + 0.07 * Math.sin(p.getX(k) * 7 + i) * Math.cos(p.getZ(k) * 6 + i); p.setXYZ(k, p.getX(k) * 0.62 * w, p.getY(k) * 0.42 * w, p.getZ(k) * 0.85 * w); }
    g.computeVertexNormals();
    g.translate(x, -0.01, z);
    b.add('dirt', g);
    const s = new THREE.Group();
    s.position.set(x, 0, z + 0.92);
    s.rotation.set(-0.06 + 0.05 * Math.sin(i * 3), 0.16 * Math.sin(i * 5), 0.09 * Math.sin(i * 2.3));
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.85, 0.13), b.mats.rock);
    slab.position.y = 0.4;
    slab.castShadow = slab.receiveShadow = true;
    const map = stones[i % stones.length]!;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.8), new THREE.MeshStandardMaterial({ roughness: 0.95, ...(map ? { map } : { color: 0x5c5a54 }) }));
    face.position.set(0, 0.42, 0.067);
    s.add(slab, face);
    scene.add(s);
    if (solid) b.walls.push({ minX: x - 0.58, maxX: x + 0.58, minZ: z - 0.8, maxZ: z + 1.02, low: true });
  };
  // Trong vòng đấu để trống quanh bàn, mộ dồn ra mép
  [[-5.2, -8.75], [-3.1, -8.85], [3.1, -8.85], [5.2, -8.75], [-5.25, -5.4], [5.25, -5.4], [5.25, -1.9]].forEach(([x, z], i) => grave(x!, z!, i));
  [[-9, -7], [-8.4, -3], [-9.4, 1.4], [8.6, -7.4], [9.2, -3.4], [8.5, 0.6], [-7.4, -11.4], [-3.8, -12], [0.2, -11.6], [4.2, -12.2], [7.8, -11.6], [-9, 5], [9.4, 4.6]].forEach(([x, z], i) => grave(x!, z!, i + 7, false));

  // Hàng rào cọc tre xiêu vẹo quanh bãi
  const stake = (x: number, z: number, i: number) => { const g = new THREE.CylinderGeometry(0.022, 0.032, 1.0, 6); g.translate(0, 0.48, 0); g.rotateZ(Math.sin(i * 2.7) * 0.14); g.rotateX(Math.cos(i * 1.9) * 0.12); g.translate(x, 0, z); b.add('thatch', g); };
  const rail = (x: number, z: number, w: number, d: number) => { for (const y of [0.34, 0.68]) b.block('thatch', x, y, z, w, 0.03, d, { solid: false }); };
  for (let i = 0; i < 48; i++) for (const s of [-1, 1]) stake(s * 6.05, N + i * 0.33, i + s * 9);
  for (let i = 0; i < 37; i++) { stake(-6 + i * 0.333, N - 0.1, i); stake(-6 + i * 0.333, 5.75, i + 50); const x = -6 + i * 0.333; if (x < -0.35 || x > 1.35) stake(x, 0.7, i + 90); }
  for (const s of [-1, 1]) { rail(s * 6.05, -2, 0.03, 15.5); b.walls.push({ minX: s < 0 ? -6.8 : 5.92, maxX: s < 0 ? -5.92 : 6.8, minZ: -10.6, maxZ: 6.4, low: true }); }
  rail(0, N - 0.1, 12, 0.03); rail(0, 5.75, 12, 0.03); rail(-3.2, 0.7, 5.7, 0.03); rail(3.65, 0.7, 4.7, 0.03);
  b.walls.push({ minX: -6.8, maxX: 6.8, minZ: -10.6, maxZ: N, low: true }, { minX: -6.8, maxX: 6.8, minZ: 5.6, maxZ: 6.4, low: true }, { minX: -6, maxX: -0.35, minZ: 0.62, maxZ: 0.78, low: true }, { minX: 1.35, maxX: 6, minZ: 0.62, maxZ: 0.78, low: true });

  // Cây chết: thân vặn, cành khẳng khiu
  const tree = (x: number, z: number, h: number, seed: number) => {
    const at = (k: number) => v3(x + Math.sin(k * 3 + seed) * 0.28, k * h, z + Math.cos(k * 2.4 + seed) * 0.22);
    b.add('bark', taperTube([at(0), at(0.3), at(0.6), at(1)], (k) => 0.23 * (1 - k * 0.86) + (k < 0.06 ? 0.08 : 0), 30, 10));
    for (let i = 0; i < 12; i++) {
      const o = at(0.38 + i * 0.05); const a = i * 2.4 + seed; const l = 1.75 - i * 0.09;
      b.add('bark', taperTube([o, v3(o.x + Math.cos(a) * l * 0.4, o.y + 0.24 * l, o.z + Math.sin(a) * l * 0.4), v3(o.x + Math.cos(a + 0.3) * l * 0.75, o.y + 0.38 * l, o.z + Math.sin(a + 0.3) * l * 0.75), v3(o.x + Math.cos(a - 0.2) * l, o.y + 0.75 * l, o.z + Math.sin(a - 0.2) * l)], (k) => 0.05 * (1 - k * 0.9) * (1 - i * 0.05), 16, 6));
    }
  };
  tree(-5.0, -1.6, 4.6, 1); tree(-8, -9.4, 6, 3); tree(8.2, -9.8, 6.4, 5); tree(9.6, 1.8, 5.4, 7); tree(-9.4, 3.4, 5.8, 9);
  b.walls.push({ minX: -5.3, maxX: -4.7, minZ: -1.9, maxZ: -1.3, low: true });

  // Bàn bạc: ba tấm ván hòm kê trên hai khúc gỗ, vải đỏ đã mục
  for (const z of [-0.27, 0, 0.27]) b.block('redWood', TABLE.x + z * 0.12, TOP - 0.06, TABLE.z + z, 2.5, 0.06, 0.25, { solid: false, rotY: z * 0.05 });
  for (const s of [-0.95, 0.95]) b.block('bark', TABLE.x + s, 0, TABLE.z, 0.3, TOP - 0.06, 0.6, { solid: false });
  b.block('redCloth', TABLE.x, TOP, TABLE.z, 2.1, 0.006, 0.62, { solid: false });
  b.walls.push({ minX: -1.28, maxX: 1.28, minZ: TABLE.z - 0.44, maxZ: TABLE.z + 0.44, low: true });
  // Ba chiếc chiếu trước ba ô
  const matMats = MATS.map((m, i) => {
    const k = new THREE.MeshStandardMaterial({ color: 0x8a7440, roughness: 1, emissive: 0xffa030, emissiveIntensity: 0, ...(tex.wood('#7a6636', '#3a2c12', 14) ? { map: tex.wood('#7a6636', '#3a2c12', 14)! } : {}) });
    const q = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.018, 0.8), k);
    q.position.set(m.x, 0.012, m.z); q.rotation.y = (i - 1) * -0.12; q.receiveShadow = true;
    scene.add(q);
    return k;
  });
  // Tiền giấy, tiền đồng rơi vãi
  for (let i = 0; i < 46; i++) b.block(i % 4 ? 'paper' : 'brass', -5.4 + ((i * 3.37) % 10.8), 0.003 + (i % 5) * 0.001, -9 + ((i * 2.71) % 14), i % 4 ? 0.13 : 0.05, 0.004, i % 4 ? 0.075 : 0.05, { solid: false, rotY: i * 1.9 });
  for (let i = 0; i < 11; i++) b.cylinder('brass', TABLE.x - 1.05 + (i % 4) * 0.03, TOP + 0.01 + Math.floor(i / 4) * 0.012, TABLE.z + 0.2 - (i % 3) * 0.03, 0.035, 0.035, 0.01, false, 14);
  // Vết chân ướt nối đuôi nhau, dừng trước vạch tro nhang
  const damp = new THREE.MeshStandardMaterial({ color: 0x08090a, roughness: 0.35, transparent: true, opacity: 0.75, depthWrite: false });
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.5, 14), damp); m.scale.set(0.13, 0.28, 1); m.rotation.x = -Math.PI / 2; m.position.set(3.35 + (i % 2 ? 0.16 : -0.02), 0.006, 4.9 - i * 0.24); scene.add(m); }
  b.block('paper', 3.4, 0.002, 1.1, 1.5, 0.006, 0.12, { solid: false, rotY: 0.06 });
  // Đống lửa của Giả Bán Tiên
  for (let i = 0; i < 7; i++) { const g = new THREE.CylinderGeometry(0.03, 0.04, 0.62, 7); g.rotateZ(1.15); g.rotateY(i * 0.9); g.translate(-2.4, 0.13, 3.1); b.add('bark', g); }
  for (let i = 0; i < 10; i++) { const g = new THREE.SphereGeometry(0.1, 6, 4); g.translate(-2.4 + Math.cos(i * 0.628) * 0.48, 0.05, 3.1 + Math.sin(i * 0.628) * 0.48); b.add('rock', g); }
  b.walls.push({ minX: -2.85, maxX: -1.95, minZ: 2.65, maxZ: 3.55, low: true });
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending });
  const flames = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(loft([[0, 0.09, 0.09], [0.15, 0.11, 0.11], [0.36, 0.05, 0.05], [0.56, 0.003, 0.003]], { rows: 12, seg: 12 }), flameMat); m.position.set(-2.4 + Math.cos(i * 1.05) * 0.12, 0.08, 3.1 + Math.sin(i * 1.05) * 0.12); scene.add(m); return m; });
  // Tờ giấy nợ dằn dưới hòn đá trên mộ
  b.block('rock', 3.9, 0, -1.0, 0.7, 0.34, 0.5);
  b.plane(tex.debtNote(), 3.9, 0.346, -1.0, 0.34, 0.44, { rotX: -Math.PI / 2, rotY: 0.2 });

  // ----- Ván bạc -----
  const porcelain = new THREE.MeshStandardMaterial({ color: 0x8b9592, roughness: 0.25, side: THREE.DoubleSide });
  const blue = new THREE.MeshStandardMaterial({ color: 0x24456e, roughness: 0.25 });
  const bowls = [0, 1, 2].map((i) => {
    const g = pivot(scene, slot(i), TOP + 0.01, TABLE.z);
    const shell = new THREE.Mesh(loft([[0, 0.185, 0.185], [0.03, 0.18, 0.18], [0.1, 0.145, 0.145], [0.16, 0.085, 0.085], [0.175, 0.06, 0.06], [0.176, 0.001, 0.001]], { rows: 30, seg: 44 }), porcelain);
    shell.castShadow = true;
    const foot = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.011, 8, 30), porcelain);
    foot.rotation.x = Math.PI / 2; foot.position.y = 0.18;
    g.add(shell, foot);
    for (const [y, r] of [[0.035, 0.1805], [0.115, 0.1355]] as const) { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.004, 6, 44), blue); m.rotation.x = Math.PI / 2; m.position.y = y; g.add(m); }
    return g;
  });
  const bone = die(0.11);
  bone.position.set(0, TOP + 0.07, TABLE.z);
  scene.add(bone);
  const spark = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xff5020, transparent: true, opacity: 0, depthWrite: false, ...(tex.glow() ? { map: tex.glow()! } : {}) }));
  spark.scale.setScalar(0.7);
  scene.add(spark);
  // Bàn tay thứ ba: tay áo mục thò từ bên hông nhà cái ra
  const third = new THREE.Group();
  third.visible = false;
  scene.add(third);
  const rag = new THREE.MeshStandardMaterial({ color: 0x39110e, roughness: 0.95, side: THREE.DoubleSide, emissive: 0x701408, emissiveIntensity: 0.35 });
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xd8c9a0, roughness: 0.5, emissive: 0x803010, emissiveIntensity: 0.5 });
  const sleeve = new THREE.Mesh(loft([[0, 0.075, 0.085], [0.5, 0.095, 0.11], [0.95, 0.12, 0.14]], { rows: 30, seg: 34, fold: (q, y) => 0.012 * Math.sin(q * 5 + y * 14) }), rag);
  sleeve.castShadow = true;
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.3, 10), boneMat);
  wrist.position.y = -0.08;
  const claw = pivot(third, 0, -0.2);
  hand(claw, boneMat, 1, 0.45, 1.25, 0.05);
  third.add(sleeve, wrist);
  third.rotation.order = 'YXZ';

  // Bóng ma con bạc ngồi quanh, chỉ là khói có hình người
  const shade = new THREE.MeshStandardMaterial({ color: 0x7fa0a0, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, emissive: 0x2a4a48, emissiveIntensity: 0.8 });
  const crowd = ([[-2.5, -4.9, 1.6], [2.5, -4.9, -1.6], [-2.2, -6.5, 0.9], [2.2, -6.5, -0.9], [-3.3, -3.2, 2.3], [3.4, -3.4, -2.3]] as const).map(([x, z, r], i) => {
    const g = pivot(scene, x, 0, z);
    g.rotation.y = r;
    g.add(new THREE.Mesh(loft([[0, 0.42, 0.38], [0.22, 0.36, 0.33], [0.55, 0.2, 0.15], [0.8, 0.21, 0.13], [0.9, 0.07, 0.07]], { rows: 34, seg: 44, fold: (q, y) => 0.02 * Math.sin(q * 6 + i) * (1 - y) }), shade));
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.115, 22, 16), shade); h.scale.set(0.9, 1.15, 1); h.position.set(0, 1.03, 0.03); g.add(h);
    // Nón lá, mũ quả dưa hoặc búi tóc
    const cap = i % 3 === 0 ? new THREE.ConeGeometry(0.26, 0.15, 26, 1, true) : i % 3 === 1 ? new THREE.SphereGeometry(0.118, 22, 10, 0, Math.PI * 2, 0, 1.45) : new THREE.SphereGeometry(0.05, 14, 10);
    const top = new THREE.Mesh(cap, shade); top.position.y = i % 3 === 0 ? 0.13 : i % 3 === 1 ? 0.045 : 0.145; h.add(top);
    for (const s of [-1, 1]) g.add(new THREE.Mesh(taperTube([v3(s * 0.2, 0.76, 0), v3(s * 0.27, 0.55, 0.16), v3(s * 0.12, 0.52, 0.4)], (k) => 0.05 - 0.02 * k, 18, 9), shade));
    return g;
  });

  // Cổng rào kéo lại lúc đấu: một dây bùa căng ngang
  const gate = new THREE.Group();
  gate.position.set(0.5, 0, 0.7);
  for (const y of [0.4, 0.72]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.75, 6), b.mats.redCloth); m.rotation.z = Math.PI / 2; m.position.y = y; gate.add(m); }
  for (let i = 0; i < 5; i++) { const t = tex.talisman(); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.32), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9, ...(t ? { map: t } : { color: 0xc8a040 }) })); m.position.set(-0.64 + i * 0.32, 0.55, 0.02); gate.add(m); }
  gate.visible = false;
  scene.add(gate);

  scene.add(new THREE.HemisphereLight(0x8a9ea8, 0x24211a, 2.0));
  const moon = new THREE.DirectionalLight(0x90a8c0, 1.0);
  moon.position.set(5, 10, -5);
  scene.add(moon);
  const lights = [
    b.light(0xff9a48, 14, 10, -2.4, 1.0, 3.1),
    b.light(0xb8e0c0, 9, 8, 0, 2.7, -4.6),
    b.light(0x70a8a0, 6, 8, -4.4, 1.8, -7.4),
    b.light(0x70a8a0, 6, 8, 4.4, 1.8, -7.4),
    b.light(0xff8a50, 2, 5, 0, 1.75, TABLE.z + 0.5),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 1.7 }));

  b.interactables.push(
    { id: 'dau-chan', pos: { x: 3.4, z: 2.0 }, radius: 0.85, label: 'Hàng dấu chân thừa' },
    { id: 'bia-mo', pos: { x: -3.9, z: -4.2 }, radius: 0.85, label: 'Tấm bia không tên' },
    { id: 'giay-no', pos: { x: 3.4, z: -1.7 }, radius: 0.85, label: 'Tờ giấy nợ dằn dưới đá' },
    { id: 'cay-chet', pos: { x: -4.2, z: -1.5 }, radius: 0.75, label: 'Cây chết: đẽo một hạt xúc xắc' },
    { id: 'chieu-bac', pos: { x: -1.9, z: -5.0 }, radius: 0.7, label: 'Chiếu bạc bằng ván hòm' },
    { id: 'hat-xuong', pos: { x: 1.9, z: -5.4 }, radius: 0.7, label: 'Thứ dưới gầm bàn', needsAmNhan: true },
    { id: 'bat-su', pos: { x: 0, z: -4.2 }, radius: 0.7, label: 'Ba cái bát úp: mở ván' },
    { id: 'gia-ban-tien', pos: { x: -2.4, z: 2.1 }, radius: 0.8, label: 'Nói chuyện với Giả Bán Tiên' },
    { id: 'ho-tu-mo', pos: { x: 1.9, z: 3.1 }, radius: 0.75, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 4.8, z: 4.7 }, radius: 0.85, label: 'Xuống núi, về tiệm' },
  );
  b.finish();

  let t = 0;
  let eye = 0;
  let eyeOn = false;
  let dread = 0;
  let ritual: DiceRitual | null = null;
  let broken = false;
  const lift = [0, 0, 0];
  let reach = 0;
  let toX = 0;
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 4.0, z: 4.6 }, spawnYaw: -2.6,
    lamps: [], arena: { minX: -5.95, maxX: 5.95, minZ: N, maxZ: 0.62 },
    door: { minX: -0.4, maxX: 1.4, minZ: 0.6, maxZ: 0.8 }, lair: TABLE,
    enemySpawn: { x: 0, z: -7.4 }, fightStart: { x: 0.4, z: -1.9 },
    dice: { table: TABLE, mats: MATS, banker: BANKER },
    patrols: [],
    people: [
      { id: 'gia-ban-tien', outfit: 'gia-ban-tien', pos: { x: -3.4, z: 2.3 }, yaw: 1.2 },
      { id: 'ho-tu-mo', outfit: 'ho-tu', pos: { x: 1.4, z: 4.0 }, yaw: 2.6 },
    ],
    theme: 'bai-tha-ma', dust: 0x93a8a0, warm: 0.15,
    intro: 'Bãi tha ma phía bắc thành phố. Gió mang theo tiếng bát sứ úp xuống ván gỗ, rồi tiếng người reo khẽ.',
    setSun() { /* vụ này không dùng nắng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { gate.visible = closed; },
    setTaken(spot) {
      const i = b.interactables.findIndex((x) => x.id === spot);
      if (i >= 0) b.interactables.splice(i, 1);
    },
    setDread(v) { dread = v; },
    setDice(r) { ritual = r; },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      const r = ritual;
      const show = !r ? 0 : r.state === 'show' ? 1 : r.state === 'lift' ? 0.55 : r.state === 'reveal' ? 1 : 0;
      bowls.forEach((g, i) => {
        // Mở ván thì nhấc bát có hạt; đặt xong thì nhấc bát đã chọn; ngã ngũ thì nhấc cả ba
        const up = r?.state === 'show' ? (i === r.die ? show : 0) : r?.state === 'lift' ? (i === r.bet ? show : 0) : show;
        lift[i]! += (up - lift[i]!) * Math.min(1, dt * 9);
        let x = slot(i);
        let z = 0;
        const s = r?.swap;
        if (s && (i === s.a || i === s.b)) {
          const k = Math.min(1, s.k);
          const e = k * k * (3 - 2 * k);
          const to = i === s.a ? s.b : s.a;
          x += (slot(to) - x) * e;
          z = Math.sin(e * Math.PI) * 0.21 * (i === s.a ? 1 : -1);
        }
        g.position.set(x, TOP + 0.01 + lift[i]! * 0.34, TABLE.z + z);
        g.rotation.x = -lift[i]! * 0.5;
        g.visible = !broken;
      });
      const s = r?.sleeve;
      reach += ((s ? 1 : 0) - reach) * Math.min(1, dt * 11);
      if (s) toX = slot(s.from) + (slot(s.to) - slot(s.from)) * Math.max(0, 1 - s.left / 0.4);
      third.visible = reach > 0.05;
      third.position.set(toX + 0.1, 0.98, TABLE.z - 1.15 + 0.88 * reach);
      third.rotation.set(-1.2, toX * 0.3, 0);
      const hidden = r && (r.state === 'shuffle' || r.state === 'bet');
      bone.visible = broken || !hidden;
      bone.position.set(s ? toX : r ? slot(r.die) : 0, broken ? TOP + 0.09 : r ? TOP + 0.07 : 0.1, TABLE.z + (r || broken ? 0 : 0.1));
      bone.rotation.set(0, t * (r?.state === 'show' ? 7 : 0.4), 0);
      spark.position.copy(bone.position);
      spark.material.opacity = (r && !hidden ? 0.4 : 0) + eye * (0.45 + 0.2 * Math.sin(t * 6));
      matMats.forEach((m, i) => { m.emissiveIntensity = r?.state === 'bet' ? 0.13 + 0.08 * Math.sin(t * 6) : r && r.bet === i && r.state !== 'show' ? 0.4 : 0; });
      shade.opacity = broken ? Math.max(0, shade.opacity - dt * 0.05) : 0.1 + eye * 0.22 + (r ? 0.12 : 0);
      crowd.forEach((g, i) => { g.position.y = Math.sin(t * 0.9 + i) * 0.03; g.children[1]!.rotation.z = Math.sin(t * 1.4 + i * 2) * 0.16; g.rotation.x = 0.06 * Math.sin(t * 1.1 + i) + (r?.state === 'reveal' ? 0.2 : 0); });
      flames.forEach((m, i) => m.scale.set(1, 0.8 + 0.35 * Math.sin(t * 11 + i * 2.2), 1));
      for (const x of lights) x.l.intensity = x.p * (0.95 + 0.05 * Math.sin(t * 7 + x.k)) * (1 - 0.25 * dread);
      lights[0]!.l.intensity *= 0.86 + 0.14 * Math.sin(t * 17) * Math.sin(t * 5.3);
      lights[4]!.l.intensity = 2 + (r ? 2.5 : 0) + (s ? 4 : 0);
    },
    dispose: () => b.dispose(),
  };
}
