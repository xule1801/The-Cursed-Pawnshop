import * as THREE from 'three';
import { WAVE_RADIUS, WAVE_WARN, type FishRitual } from '../core/fishRitual';
import type { Vec2 } from '../core/types';
import { taperTube, v3 } from './animals';
import { loft, pivot } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

const N = -9.7;
const SHORE: Vec2 = { x: 0.9, z: -4.3 };
const LANDING: Vec2 = { x: 0.9, z: -6.2 };
/** Mép nước và mép cầu gỗ. */
const EDGE = -7.0;
const PIER: readonly [number, number] = [-5.6, -4.0];
const LEVEL = -0.32;

/** Bến lau bên Hồ Phủ Tiên giữa cơn mưa: bãi đá, cầu gỗ mục, chòi cứu hộ, nước đen dâng lên từng nhịp. */
export function createHoPhuTien(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x070c10);
  scene.fog = new THREE.FogExp2(0x0a1116, 0.05);
  b.block('mud', 0, -0.1, 4.5, 70, 0.1, 23, { solid: false, tile: 3 });
  // Bờ dốc xuống nước
  { const g = new THREE.BoxGeometry(70, 0.1, 1.7); g.rotateX(-0.36); g.translate(0, -0.33, EDGE - 0.75); b.add('mud', g); }
  const ripple = tex.ripples();
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x0a2028, roughness: 0.1, metalness: 0.25, transparent: true, opacity: 0.94, ...(ripple ? { bumpMap: ripple, bumpScale: 5 } : {}) });
  const waterGeo = new THREE.PlaneGeometry(60, 34, 60, 40);
  waterGeo.rotateX(-Math.PI / 2);
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.position.set(0, LEVEL, EDGE - 0.4 - 17);
  water.receiveShadow = true;
  scene.add(water);
  // Đá cuội dọc mép nước
  for (let i = 0; i < 90; i++) { const g = new THREE.SphereGeometry(0.05 + ((i * 7) % 9) * 0.014, 6, 4); g.scale(1.3, 0.6, 1); g.rotateY(i); g.translate(-6 + ((i * 2.37) % 12.4), i % 3 ? -0.03 : 0.0, EDGE + 0.25 - ((i * 1.3) % 1.1) * (i % 3 ? 0.8 : -0.35)); b.add('rock', g); }
  b.walls.push(
    { minX: PIER[1] + 0.02, maxX: 6.8, minZ: -10.6, maxZ: EDGE, low: true }, { minX: -6.8, maxX: PIER[0], minZ: -10.6, maxZ: EDGE, low: true }, { minX: -6.8, maxX: 6.8, minZ: -10.8, maxZ: N, low: true },
    { minX: -6.8, maxX: -5.92, minZ: -10.6, maxZ: 6.4, low: true }, { minX: 5.92, maxX: 6.8, minZ: -10.6, maxZ: 6.4, low: true }, { minX: -6.8, maxX: 6.8, minZ: 5.6, maxZ: 6.4, low: true },
  );
  // Cầu gỗ ra ngoài nước
  for (let i = 0; i < 17; i++) b.block('floorWood', (PIER[0] + PIER[1]) / 2 + Math.sin(i * 5) * 0.02, -0.055, EDGE + 0.45 - i * 0.196, 1.62, 0.06, 0.175, { solid: false, rotY: Math.sin(i * 3.3) * 0.02 });
  for (const x of [PIER[0] + 0.04, PIER[1] - 0.04]) for (const z of [-7.2, -8.4, -9.75]) { b.cylinder('bark', x, -1.2, z, 0.07, 0.085, 2.0, false, 9); }
  for (const x of [PIER[0] + 0.04, PIER[1] - 0.04]) b.add('thatch', taperTube([v3(x, 0.66, -7.2), v3(x, 0.48, -7.8), v3(x, 0.66, -8.4), v3(x, 0.46, -9.1), v3(x, 0.66, -9.75)], () => 0.016, 40, 6));
  const slime = new THREE.MeshStandardMaterial({ color: 0x050a08, roughness: 0.08, metalness: 0.2 });
  const smear = new THREE.Mesh(loft([[0.02, 0.092, 0.092], [0.3, 0.1, 0.1], [0.62, 0.094, 0.094]], { rows: 20, seg: 24, fold: (q, y) => 0.008 * Math.sin(q * 5 + y * 20) }), slime);
  smear.position.set(PIER[1] - 0.04, 0, -7.2);
  scene.add(smear);
  scene.add(new THREE.Mesh(taperTube([v3(PIER[1] + 0.03, 0.55, -7.15), v3(PIER[1] + 0.14, 0.2, -7.0), v3(PIER[1] + 0.3, 0.012, -6.7), v3(PIER[1] + 0.8, 0.012, -6.5), v3(PIER[1] + 1.2, 0.012, -6.75)], (k) => 0.017 * (1 - k * 0.8), 50, 8), slime));

  // Lau sậy hai bên và bờ xa
  for (let i = 0; i < 300; i++) {
    const s = i % 2 ? 1 : -1;
    const x = i < 200 ? s * (6.2 + ((i * 1.73) % 3.4)) : -13 + ((i * 3.1) % 26);
    const z = i < 200 ? 5 - ((i * 2.93) % 14) : 6.4 + ((i * 1.7) % 2);
    const h = 1.0 + ((i * 13) % 9) * 0.12;
    const g = new THREE.ConeGeometry(0.018, h, 4);
    g.rotateZ(0.16 + Math.sin(i * 3.3) * 0.16); g.rotateX(Math.cos(i * 2.1) * 0.12); g.translate(x, h / 2 - 0.05, z);
    b.add('leaf', g);
    if (i % 5 === 0) { const c = new THREE.CapsuleGeometry(0.026, 0.13, 4, 8); c.translate(x - h * 0.12, h * 0.95, z); b.add('bark', c); }
  }
  // Hàng rào chắn bãi, biển cấm bơi
  for (const [a, z] of [[-6, -0.35], [1.35, 6]] as const) {
    for (let x = a + 0.1; x <= z; x += 0.94) b.cylinder('bark', x, 0, 0.7, 0.045, 0.055, 0.95, false, 8);
    for (const y of [0.42, 0.78]) b.block('thatch', (a + z) / 2, y, 0.7, z - a, 0.07, 0.04, { solid: false });
    b.walls.push({ minX: a, maxX: z, minZ: 0.6, maxZ: 0.8, low: true });
  }
  b.plane(tex.sign('CẤM BƠI', '#c8bca0', '#8a1a12', 256, 128), 2.4, 1.02, 0.77, 0.9, 0.42);
  b.block('darkWood', 2.4, 0.8, 0.74, 0.98, 0.5, 0.03, { solid: false });

  // Chòi cứu hộ: bốn cột, mái, phao treo, bàn có sổ trực
  for (const [x, z] of [[-5.3, 1.7], [-2.7, 1.7], [-5.3, 4.1], [-2.7, 4.1]] as const) b.cylinder('steel', x, 0, z, 0.045, 0.045, 2.4, true, 10);
  { const g = new THREE.ConeGeometry(2.25, 0.75, 4); g.rotateY(Math.PI / 4); g.translate(-4, 2.75, 2.9); b.add('redWood', g); }
  b.block('white', -4.5, 0.72, 2.0, 1.2, 0.05, 0.5, { solid: false });
  for (const x of [-5.0, -4.0]) b.block('steel', x, 0, 2.0, 0.04, 0.72, 0.4, { solid: false });
  b.walls.push({ minX: -5.1, maxX: -3.9, minZ: 1.75, maxZ: 2.25, low: true });
  b.block('paper', -4.5, 0.77, 2.02, 0.34, 0.02, 0.24, { solid: false, rotY: 0.2 });
  b.block('black', -4.15, 0.77, 1.95, 0.1, 0.18, 0.06, { solid: false });
  for (const [x, z, y] of [[-2.72, 1.78, 1.45], [-5.28, 1.78, 1.35]] as const) for (let i = 0; i < 4; i++) { const g = new THREE.TorusGeometry(0.24, 0.065, 12, 14, Math.PI / 2 - 0.02); g.rotateZ((i * Math.PI) / 2); g.translate(x, y, z); b.add(i % 2 ? 'white' : 'redCloth', g); }
  // Đèn bão trên bàn
  b.cylinder('brass', -4.9, 0.77, 2.05, 0.05, 0.06, 0.05, false, 14); b.cylinder('flame', -4.9, 0.82, 2.05, 0.02, 0.03, 0.09, false, 10);

  // Thuyền nhỏ kéo lên bãi, úp nghiêng
  const hull = loft([[-1.45, 0.02, 0.02], [-1.1, 0.26, 0.2], [-0.4, 0.42, 0.3], [0.5, 0.42, 0.3], [1.15, 0.3, 0.24], [1.45, 0.16, 0.14]], { rows: 40, seg: 30, from: Math.PI / 2, to: Math.PI * 1.5 });
  hull.rotateZ(Math.PI / 2); hull.rotateX(Math.PI / 2 + 0.12); hull.rotateY(1.25); hull.translate(4.95, 0.02, -2.4);
  const boat = new THREE.Mesh(hull, new THREE.MeshStandardMaterial({ color: 0x4a5a58, roughness: 0.8, side: THREE.DoubleSide }));
  boat.castShadow = boat.receiveShadow = true;
  scene.add(boat);
  b.walls.push({ minX: 4.3, maxX: 5.92, minZ: -3.8, maxZ: -1.0, low: true });
  // Túi đồ câu của Kinh Kiếm, cần câu to gác trên đá
  const bag = pivot(scene, 3.1, 0, -1.4);
  { const m = new THREE.Mesh(loft([[0, 0.3, 0.18], [0.2, 0.32, 0.2], [0.33, 0.26, 0.13], [0.36, 0.2, 0.03]], { rows: 20, seg: 40, square: 3, fold: (q, y) => 0.01 * Math.sin(q * 7 + y * 18) }), b.mats.cloth); m.castShadow = true; bag.add(m); }
  b.walls.push({ minX: 2.78, maxX: 3.42, minZ: -1.62, maxZ: -1.18, low: true });
  const hookMat = new THREE.MeshStandardMaterial({ color: 0x9aa2a6, metalness: 0.8, roughness: 0.3 });
  const hook = new THREE.Group();
  hook.add(new THREE.Mesh(taperTube([v3(0, 0.26, 0), v3(0, 0.1, 0), v3(0.02, 0, 0), v3(0.09, -0.04, 0), v3(0.15, 0.02, 0), v3(0.14, 0.09, 0)], (k) => 0.014 - 0.011 * k * k, 40, 9), hookMat));
  hook.position.set(3.1, 0.42, -1.4); hook.rotation.set(1.2, 0.4, 0.5);
  scene.add(hook);
  // Hài thêu đỏ trong giỏ cá, dấu chân nhỏ đi từ mép nước lên
  b.cylinder('thatch', 5.0, 0, -5.4, 0.24, 0.19, 0.3, true, 22);
  const shoe = new THREE.Mesh(loft([[-0.09, 0.02, 0.012], [-0.05, 0.031, 0.024], [0.03, 0.033, 0.02], [0.09, 0.016, 0.02]], { rows: 20, seg: 22 }), new THREE.MeshStandardMaterial({ color: 0x9c1418, roughness: 0.45, emissive: 0x300406 }));
  shoe.rotation.set(Math.PI / 2, 0, 0.7); shoe.position.set(5.0, 0.325, -5.4); shoe.scale.setScalar(1.3);
  scene.add(shoe);
  const wet = new THREE.MeshStandardMaterial({ color: 0x050708, roughness: 0.18, transparent: true, opacity: 0.8, depthWrite: false });
  for (let i = 0; i < 11; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.5, 14), wet); m.rotation.x = -Math.PI / 2; m.scale.set(i % 2 ? 0.075 : 0.062, 0.16, 1); m.position.set(-2.3 + (i % 2 ? 0.09 : -0.05) + Math.sin(i * 0.4) * 0.12, 0.006, EDGE + 0.4 + i * 0.27); scene.add(m); }

  // Gương mặt ngủ dưới đáy, chỉ Âm Nhãn mới thấy
  const giantMap = tex.drownedGiant();
  const giant = new THREE.Mesh(new THREE.PlaneGeometry(10, 12), new THREE.MeshBasicMaterial({ color: giantMap ? 0xffffff : 0x2a6a50, transparent: true, opacity: 0, depthWrite: false, ...(giantMap ? { map: giantMap } : {}) }));
  giant.rotation.x = -Math.PI / 2; giant.position.set(1.4, LEVEL + 0.1, -13.6);
  scene.add(giant);
  const shape = new THREE.MeshBasicMaterial({ color: 0x010304, transparent: true, opacity: 0, depthWrite: false });
  const lurk = new THREE.Mesh((() => { const q = new THREE.Shape(); q.moveTo(0, 1); q.bezierCurveTo(0.75, 1, 0.8, 0.35, 0.42, -0.2); q.quadraticCurveTo(0.14, -0.7, 0.1, -0.85); q.lineTo(0.5, -1.15); q.quadraticCurveTo(0, -1.0, -0.5, -1.15); q.lineTo(-0.1, -0.85); q.quadraticCurveTo(-0.14, -0.7, -0.42, -0.2); q.bezierCurveTo(-0.8, 0.35, -0.75, 1, 0, 1); return new THREE.ShapeGeometry(q, 18); })(), shape);
  lurk.rotation.x = -Math.PI / 2; lurk.scale.set(0.8, 2.6, 1);
  scene.add(lurk);

  // Mưa: hai lớp vạch rơi nối đuôi nhau
  const RAIN_H = 9;
  const drops = new Float32Array(900 * 6);
  for (let i = 0; i < 900; i++) { const x = -11 + ((i * 7.919) % 22); const y = (i * 3.571) % RAIN_H; const z = -17 + ((i * 5.237) % 24); drops.set([x, y, z, x - 0.05, y + 0.3, z], i * 6); }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(drops, 3));
  const rainMat = new THREE.LineBasicMaterial({ color: 0x9ab4c0, transparent: true, opacity: 0.32, depthWrite: false });
  const rain = [0, 1].map(() => { const l = new THREE.LineSegments(rainGeo, rainMat); l.frustumCulled = false; scene.add(l); return l; });

  // ----- Kéo cá -----
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xe8e0c8 });
  const rope = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 6), lineMat); m.visible = false; scene.add(m); return m; });
  const wake = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.86, 40), new THREE.MeshBasicMaterial({ color: 0xa8d0d8, transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); return m; });
  // Dải sáng chỉ phía nên đứng, mũi tên chỉ hướng cá bơi
  const side = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 3.6), new THREE.MeshBasicMaterial({ color: 0x70e0a0, transparent: true, opacity: 0, depthWrite: false, ...(tex.glow() ? { map: tex.glow()! } : {}) }));
  side.rotation.x = -Math.PI / 2;
  scene.add(side);
  const tip = new THREE.Shape(); tip.moveTo(0.7, 0); tip.lineTo(0, 0.4); tip.lineTo(0, 0.15); tip.lineTo(-0.7, 0.15); tip.lineTo(-0.7, -0.15); tip.lineTo(0, -0.15); tip.lineTo(0, -0.4);
  const arrow = new THREE.Mesh(new THREE.ShapeGeometry(tip), new THREE.MeshBasicMaterial({ color: 0xffb050, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  scene.add(arrow);
  const ring = new THREE.Mesh(new THREE.RingGeometry(WAVE_RADIUS - 0.1, WAVE_RADIUS, 56), new THREE.MeshBasicMaterial({ color: 0xff4030, transparent: true, opacity: 0, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  const fill = new THREE.Mesh(new THREE.CircleGeometry(WAVE_RADIUS, 44), new THREE.MeshBasicMaterial({ color: 0xff4030, transparent: true, opacity: 0, depthWrite: false }));
  fill.rotation.x = -Math.PI / 2;
  // Cột sóng cuộn từ mép nước tới chỗ đó
  const surge = new THREE.Mesh(loft([[0, 1.25, 0.42, 0], [0.4, 1.1, 0.3, 0.1], [0.85, 0.85, 0.18, 0.34], [1.05, 0.5, 0.06, 0.52]], { rows: 24, seg: 50, fold: (q, y) => 0.06 * Math.sin(q * 7 + y * 6) }), new THREE.MeshStandardMaterial({ color: 0x2a5a68, roughness: 0.15, transparent: true, opacity: 0.8, side: THREE.DoubleSide, emissive: 0x0a2028 }));
  surge.visible = false;
  scene.add(ring, fill, surge);

  // Rong bện kín lối ra lúc đấu
  const weed = new THREE.MeshStandardMaterial({ color: 0x16281c, roughness: 0.4 });
  const gate = new THREE.Group();
  gate.position.set(0.5, 0, 0.7);
  for (let i = 0; i < 15; i++) gate.add(new THREE.Mesh(taperTube([v3(-0.85 + i * 0.12, 0, 0), v3(-0.8 + i * 0.12 + Math.sin(i) * 0.14, 0.45, 0.06), v3(-0.85 + i * 0.12 - Math.sin(i) * 0.12, 0.9, -0.05), v3(-0.8 + i * 0.12 + Math.sin(i * 2) * 0.2, 1.35 + (i % 4) * 0.12, 0.05)], (k) => 0.034 * (1 - k * 0.85), 22, 6), weed));
  gate.visible = false;
  scene.add(gate);

  scene.add(new THREE.HemisphereLight(0x86a0b0, 0x1a1e1c, 1.5));
  const storm = new THREE.DirectionalLight(0x9ab8d0, 1.0);
  storm.position.set(-5, 10, -6);
  scene.add(storm);
  const lights = [
    b.light(0xffb868, 12, 9, -4.6, 1.9, 2.3),
    b.light(0xa0d0e0, 9, 9, 0.9, 2.6, -4.6),
    b.light(0x7ab8c0, 7, 8, -4.6, 1.8, -7.6),
    b.light(0xffc890, 7, 7, 2.6, 2.0, 2.6),
    b.light(0x60c0a0, 5, 9, 1.4, 0.9, -8.6),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 1.8 }));

  b.interactables.push(
    { id: 'so-truc', pos: { x: -4.4, z: 2.75 }, radius: 0.8, label: 'Sổ trực cứu hộ' },
    { id: 'hai-theu', pos: { x: 4.6, z: -4.7 }, radius: 0.8, label: 'Chiếc hài trong giỏ cá' },
    { id: 'dau-chan-nho', pos: { x: -2.2, z: -5.2 }, radius: 0.85, label: 'Dấu chân nhỏ' },
    { id: 'vay-nhot', pos: { x: -4.4, z: -7.3 }, radius: 0.65, label: 'Nhớt đen trên cọc cầu' },
    { id: 'tui-moi', pos: { x: 3.1, z: -2.1 }, radius: 0.75, label: 'Túi đồ câu: lấy móc và áo thế thân' },
    { id: 'mua-ho', pos: { x: 1.8, z: -6.4 }, radius: 0.85, label: 'Mưa trên mặt hồ', needsAmNhan: true },
    { id: 'dau-cau', pos: { x: -4.8, z: -9.1 }, radius: 0.7, label: 'Đầu cầu gỗ: ném áo thế thân xuống' },
    { id: 'cuu-ho', pos: { x: -2.9, z: 3.2 }, radius: 0.75, label: 'Nói chuyện với người cứu hộ' },
    { id: 'kinh-kiem-ho', pos: { x: 1.6, z: 2.2 }, radius: 0.75, label: 'Nói chuyện với Kinh Kiếm' },
    { id: 'ho-tu-ho', pos: { x: 3.4, z: 2.6 }, radius: 0.75, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 4.8, z: 4.7 }, radius: 0.85, label: 'Rời bến, về tiệm' },
  );
  b.finish();

  let t = 0;
  let eye = 0;
  let eyeOn = false;
  let dread = 0;
  let calm = 0;
  let ritual: FishRitual | null = null;
  let broken = false;
  const at = new THREE.Vector3();
  const A = new THREE.Vector3();
  const B = new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0);
  const wp = waterGeo.attributes.position as THREE.BufferAttribute;
  const point = (f: Vec2, on: boolean, k: number, tension: number, out: THREE.Vector3) => out.set(at.x + (f.x - at.x) * k, 1.15 + ((on ? 0.45 : LEVEL + 0.35) - 1.15) * k - Math.sin(k * Math.PI) * 0.75 * (1 - tension), at.z + (f.z - at.z) * k);
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 4.0, z: 4.6 }, spawnYaw: -2.6,
    lamps: [], arena: { minX: -5.95, maxX: 5.95, minZ: N, maxZ: 0.62 },
    door: { minX: -0.4, maxX: 1.4, minZ: 0.6, maxZ: 0.8 }, lair: { x: 1.4, z: -8.4 },
    enemySpawn: { x: 1.2, z: -6.2 }, fightStart: { x: 0.4, z: -1.9 },
    fish: { shore: SHORE, landing: LANDING },
    patrols: [],
    people: [
      { id: 'cuu-ho', outfit: 'cuu-ho', pos: { x: -3.6, z: 3.8 }, yaw: 2.5 },
      { id: 'kinh-kiem-ho', outfit: 'kinh-kiem', pos: { x: 1.0, z: 3.0 }, yaw: 2.4 },
      { id: 'ho-tu-ho', outfit: 'ho-tu', pos: { x: 3.3, z: 3.5 }, yaw: 3.0 },
    ],
    theme: 'ho-phu-tien', dust: 0x8aa8b0, warm: 0.1,
    intro: 'Bến lau, Hồ Phủ Tiên. Trên đường không có giọt mưa nào, vậy mà mặt hồ trắng xóa.',
    setSun() { /* vụ này không dùng nắng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { gate.visible = closed; },
    setTaken(spot) {
      const i = b.interactables.findIndex((x) => x.id === spot);
      if (i >= 0) b.interactables.splice(i, 1);
      if (spot === 'tui-moi') hook.visible = false;
    },
    setDread(v) { dread = v; },
    setFish(r, p) { ritual = r; at.set(p.x, 0, p.z); },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      calm += ((broken ? 1 : 0) - calm) * Math.min(1, dt * 0.8);
      const wild = (0.045 + 0.05 * dread + (ritual ? 0.05 : 0)) * (1 - calm * 0.8);
      for (let i = 0; i < wp.count; i++) { const x = wp.getX(i); const z = wp.getZ(i); wp.setY(i, wild * (Math.sin(x * 0.9 + t * 1.7) + Math.sin(z * 1.3 - t * 2.1 + x * 0.4)) * Math.min(1, (17 - z) / 3)); }
      wp.needsUpdate = true;
      if (ripple) ripple.offset.set(t * 0.012, t * 0.02);
      const fall = (t * 11) % RAIN_H;
      rain[0]!.position.y = -fall; rain[1]!.position.y = RAIN_H - fall;
      rainMat.opacity = 0.32 * (1 - calm) + eye * 0.25;
      rainMat.color.setHex(eye > 0.5 ? 0x70e0c0 : 0x9ab4c0);
      giant.material.opacity = eye * 0.5 + calm * 0.12;
      giant.scale.setScalar(1 + 0.015 * Math.sin(t * 0.7));
      const r = ritual;
      shape.opacity = r || broken ? 0 : eye * 0.75 + dread * 0.3;
      lurk.position.set(1 + Math.sin(t * 0.5) * 1.6, LEVEL + 0.13, -9.9 + Math.cos(t * 0.5) * 0.9);
      lurk.rotation.z = -t * 0.5 + 1.2;

      const f = r?.pos;
      const fight = r?.state === 'fight';
      lineMat.color.setHex(0xe8e0c8).lerp(new THREE.Color(0xff2a14), r ? Math.max(0, (r.tension - 0.45) / 0.55) : 0);
      rope.forEach((m, i) => {
        m.visible = !!f && fight;
        if (!f || !fight) return;
        point(f, !fight, i / rope.length, r!.tension, A);
        point(f, !fight, (i + 1) / rope.length, r!.tension, B);
        m.position.copy(A).add(B).multiplyScalar(0.5);
        const l = Math.max(0.01, A.distanceTo(B));
        m.scale.set(1, l, 1);
        m.quaternion.setFromUnitVectors(UP, B.sub(A).divideScalar(l));
      });
      wake.forEach((m, i) => { const k = (t * 0.8 + i / 3) % 1; m.material.opacity = f && fight ? 0.55 * (1 - k) : 0; if (f) m.position.set(f.x, LEVEL + 0.12, f.z); m.scale.setScalar(0.5 + k * 1.3); });
      side.material.opacity = fight ? (r!.leaning({ x: at.x, z: at.z }) ? 0.25 : 0.55 + 0.2 * Math.sin(t * 8)) : 0;
      arrow.material.opacity = fight ? (r!.turning ? 0.3 + 0.6 * Math.abs(Math.sin(t * 16)) : 0.85) : 0;
      if (fight) { side.position.set(SHORE.x - r!.dir * 2.0, 0.02, SHORE.z + 0.4); arrow.position.set(f!.x + r!.dir * 0.3, 1.25, f!.z); arrow.rotation.y = r!.dir > 0 ? 0 : Math.PI; }
      const w = r?.wave;
      ring.material.opacity = w ? 0.9 : 0; fill.material.opacity = w ? 0.26 : 0;
      surge.visible = !!w;
      if (w) {
        const k = 1 - w.left / WAVE_WARN;
        ring.position.set(w.at.x, 0.03, w.at.z); fill.position.set(w.at.x, 0.026, w.at.z); fill.scale.setScalar(Math.max(0.01, k));
        const z0 = EDGE - 1.2;
        surge.position.set(w.at.x, LEVEL + 0.05 + 0.3 * k, z0 + (w.at.z - 0.3 - z0) * k * k);
        surge.scale.set(1, 0.45 + 0.75 * k, 1);
      }
      for (const x of lights) x.l.intensity = x.p * (0.95 + 0.05 * Math.sin(t * 8 + x.k)) * (1 - 0.2 * dread);
      storm.intensity = 1.0 + (Math.sin(t * 0.83) > 0.985 && !broken ? 2.2 * Math.abs(Math.sin(t * 31)) : 0);
    },
    dispose: () => { rainGeo.dispose(); b.dispose(); },
  };
}
