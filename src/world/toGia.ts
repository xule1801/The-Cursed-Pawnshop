import * as THREE from 'three';
import { ROOSTER_TIME, type RoosterRitual } from '../core/roosterRitual';
import type { Vec2 } from '../core/types';
import { createCat, createRooster, createSnakelet, taperTube, v3 } from './animals';
import { loft } from './body';
import { disposeTree, WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

const ALTAR = { x: 0, z: -5 };
const ALTAR_TOP = 0.78;

/** Biệt thự họ Tô về đêm: sảnh lớn, thư phòng, phòng ăn, bếp và Phật đường khóa kín. */
export function createToGia(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x070504);
  scene.fog = new THREE.FogExp2(0x0c0806, 0.055);

  // Sàn, trần
  b.block('marble', 0, -0.1, 3.5, 20, 0.1, 7, { solid: false, tile: 2.4 });
  b.block('floorWood', -7, -0.1, -3.5, 6, 0.1, 7, { solid: false });
  b.block('stone', 0, -0.1, -3.5, 8, 0.1, 7, { solid: false });
  b.block('marble', 7, -0.1, -3.5, 6, 0.1, 7, { solid: false, tile: 1.2 });
  b.block('ceiling', 0, 3, 0, 20, 0.1, 14, { solid: false });
  // Tường
  b.wall('wallWarm', 'x', -7, -10, 10);
  b.wall('wallWarm', 'x', 7, -10, 10);
  b.wall('wallWarm', 'z', -10, -7, 7);
  b.wall('wallWarm', 'z', 10, -7, 7);
  b.wall('wallWarm', 'x', 0, -10, 10, [[-7, 1.5], [0, 1.8], [7.5, 1.5]]);
  b.wall('wallWarm', 'z', -4, -7, 0);
  b.wall('wallWarm', 'z', 4, -7, 0);
  b.wall('wallWarm', 'z', 5, 0, 7, [[3.8, 1.7]]);
  // Phào chân tường và nẹp gỗ quanh sảnh
  for (const [x, z, w, d] of [[-2.5, 6.86, 14.8, 0.06], [-9.86, 3.5, 0.06, 6.8], [4.86, 1.5, 0.06, 2.8], [4.86, 5.8, 0.06, 2.2], [-9, 0.14, 1.9, 0.06], [-3.6, 0.14, 5.2, 0.06], [2.9, 0.14, 3.9, 0.06]] as const) {
    b.block('redWood', x, 0, z, w, 0.95, d, { solid: false });
    b.block('darkWood', x, 0.95, z, w + 0.01, 0.03, d + 0.01, { solid: false });
  }

  // Cửa chính
  b.block('redWood', 0, 0, 6.86, 2.1, 2.35, 0.09, { solid: false });
  b.block('brass', -0.08, 1.05, 6.79, 0.05, 0.22, 0.05, { solid: false });
  b.block('brass', 0.08, 1.05, 6.79, 0.05, 0.22, 0.05, { solid: false });

  // Sảnh: thảm, bộ ghế, tủ trưng bày, ảnh gia đình
  b.plane(tex.rug(), -5.4, 0.014, 3.6, 4.6, 3.4, { rotX: -Math.PI / 2 });
  b.block('redWood', -5.4, 0, 3.6, 1.5, 0.42, 0.8);
  b.block('marble', -5.4, 0.42, 3.6, 1.6, 0.04, 0.9, { solid: false });
  const sofa = (x: number, z: number, w: number, d: number, bx: number, bz: number) => {
    b.block('redWood', x, 0, z, w, 0.3, d);
    b.block('redCloth', x, 0.3, z, w - 0.12, 0.16, d - 0.12, { solid: false });
    b.block('redWood', x + (bx * (w - 0.12)) / 2, 0.3, z + (bz * (d - 0.12)) / 2, bx ? 0.12 : w, 0.68, bz ? 0.12 : d, { solid: false });
  };
  sofa(-5.4, 5.6, 2.6, 0.9, 0, 1);
  sofa(-8.2, 3.6, 0.9, 1.9, -1, 0);
  for (const x of [-9.4, 4.4]) {
    b.cylinder('ceramic', x, 0, 6.3, 0.16, 0.24, 0.5, true);
    b.cylinder('ceramic', x, 0.5, 6.3, 0.10, 0.2, 0.32);
  }
  b.block('redWood', -2.9, 0, 0.42, 2.2, 0.85, 0.5);
  const photo = b.plane(tex.familyPhoto(), -2.9, 1.72, 0.125, 1.5, 1.05);
  b.block('brass', -2.9, 1.16, 0.115, 1.62, 1.14, 0.015, { solid: false });
  photo.position.z = 0.135;
  // Mười hai con giáp bằng đồng xếp trên kệ
  for (let i = 0; i < 12; i++) b.cylinder('brass', -3.85 + i * 0.172, 0.85, 0.46, 0.022, 0.05, 0.13 + (i % 3) * 0.03, false, 7);

  // Thư phòng
  b.block('redWood', -7, 0, -4.6, 2.2, 0.76, 0.95);
  b.block('darkWood', -7, 0.76, -4.6, 2.3, 0.05, 1.05, { solid: false });
  for (let i = 0; i < 4; i++) {
    b.block('paper', -7.65 + i * 0.42, 0.812, -4.5, 0.28, 0.008, 0.38, { solid: false, rotY: (i - 1.5) * 0.09 });
    b.block('redCloth', -7.58 + i * 0.42, 0.82, -4.4, 0.05, 0.003, 0.05, { solid: false });
  }
  b.block('darkWood', -7, 0, -5.75, 0.7, 0.48, 0.65);
  b.block('darkWood', -7, 0.48, -6.02, 0.7, 0.85, 0.1, { solid: false });
  b.block('darkWood', -9.62, 0, -3.6, 0.5, 2.4, 4.6);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 15; j++) {
    b.block((['redCloth', 'cloth', 'paper', 'black', 'leaf'] as const)[(i * 3 + j * 2) % 5]!, -9.36, 0.22 + i * 0.53, -5.6 + j * 0.28, 0.08, 0.3 + ((i + j) % 3) * 0.05, 0.17, { solid: false });
  }

  // Phòng ăn: bàn dài phủ khăn, bệnh án để trên
  b.block('redWood', 7.7, 0, 4.9, 2.9, 0.72, 1.2);
  b.block('cloth', 7.7, 0.72, 4.9, 3.0, 0.03, 1.3, { solid: false });
  for (const x of [6.8, 8.6]) for (const s of [-1, 1]) {
    b.block('darkWood', x, 0, 4.9 + s * 0.98, 0.45, 0.45, 0.42);
    b.block('darkWood', x, 0.45, 4.9 + s * 1.17, 0.45, 0.6, 0.05, { solid: false });
  }
  for (let i = 0; i < 4; i++) b.block('paper', 6.75 + i * 0.36, 0.752 + i * 0.001, 4.55, 0.24, 0.006, 0.33, { solid: false, rotY: 0.12 - i * 0.07 });

  // Bếp và lồng gà
  b.block('darkWood', 7, 0, -6.6, 5.8, 0.88, 0.6);
  b.block('marble', 7, 0.88, -6.6, 5.9, 0.05, 0.66, { solid: false });
  b.block('ceramic', 9.55, 0, -4.2, 0.7, 1.95, 0.85);
  b.block('darkWood', 6.7, 0, -3.6, 1.7, 0.86, 0.8);
  b.block('marble', 6.7, 0.86, -3.6, 1.8, 0.05, 0.9, { solid: false });
  const cage = { x: 4.75, z: -1.2 };
  b.block('darkWood', cage.x, 0, cage.z, 0.75, 0.06, 0.75, { solid: false });
  b.block('darkWood', cage.x, 0.78, cage.z, 0.75, 0.04, 0.75, { solid: false });
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) {
    b.cylinder('thatch', cage.x - 0.35 + i * 0.1, 0.05, cage.z + s * 0.35, 0.009, 0.009, 0.74, false, 5);
    b.cylinder('thatch', cage.x + s * 0.35, 0.05, cage.z - 0.35 + i * 0.1, 0.009, 0.009, 0.74, false, 5);
  }
  b.walls.push({ minX: cage.x - 0.38, maxX: cage.x + 0.38, minZ: cage.z - 0.38, maxZ: cage.z + 0.38, low: true });

  // Phật đường: rèm đỏ, bệ thờ, hương đèn, đồ cúng còn tươi
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
    b.block('redCloth', s * 3.84, 0, -6.6 + i * 0.75, 0.05 + (i % 2) * 0.05, 2.9, 0.72, { solid: false });
  }
  for (let i = 0; i < 10; i++) b.block('redCloth', -3.5 + i * 0.78, 0, -6.84, 0.74, 2.9, 0.05 + (i % 2) * 0.05, { solid: false });
  b.block('redWood', ALTAR.x, 0, ALTAR.z, 1.7, 0.62, 1.3);
  b.block('brass', ALTAR.x, 0.62, ALTAR.z, 1.8, 0.04, 1.4, { solid: false });
  // Tòa sen
  b.cylinder('brass', ALTAR.x, 0.66, ALTAR.z, 0.62, 0.55, ALTAR_TOP - 0.66, false, 28);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const g = new THREE.SphereGeometry(1, 8, 6);
    g.scale(0.115, 0.10, 0.045);
    g.rotateX(-0.45);
    g.translate(0, 0.72, 0.62);
    g.rotateY(a);
    g.translate(ALTAR.x, 0, ALTAR.z);
    b.add('redWood', g);
  }
  const offer = { x: 0, z: -3.75 };
  b.block('redWood', offer.x, 0, offer.z, 1.5, 0.3, 0.4, { solid: false });
  b.cylinder('brass', offer.x, 0.3, offer.z, 0.13, 0.09, 0.14);
  for (const o of [-0.03, 0, 0.03]) b.cylinder('redCloth', offer.x + o, 0.42, offer.z, 0.004, 0.004, 0.3, false, 5);
  for (const s of [-1, 1]) {
    b.cylinder('ceramic', s * 0.45, 0.3, offer.z, 0.14, 0.08, 0.05);
    for (let i = 0; i < 4; i++) { const g = new THREE.SphereGeometry(0.05, 10, 8); g.translate(s * 0.45 + Math.cos(i * 1.57) * 0.06 * (i < 3 ? 1 : 0), 0.39 + (i === 3 ? 0.07 : 0), offer.z + Math.sin(i * 1.57) * 0.06 * (i < 3 ? 1 : 0)); b.add(s > 0 ? 'redCloth' : 'brass', g); }
  }
  // Cột đèn hai bên
  const candles: THREE.Mesh[] = [];
  for (const [x, z] of [[-1.75, -5.6], [1.75, -5.6], [-3.3, -0.7], [3.3, -0.7]] as const) {
    b.cylinder('brass', x, 0, z, 0.05, 0.15, 0.08);
    b.cylinder('brass', x, 0.08, z, 0.025, 0.03, 1.15);
    b.cylinder('redCloth', x, 1.23, z, 0.04, 0.04, 0.24);
    b.walls.push({ minX: x - 0.1, maxX: x + 0.1, minZ: z - 0.1, maxZ: z + 0.1, low: true });
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.13, 7), new THREE.MeshBasicMaterial({ color: 0xffa040 }));
    m.position.set(x, 1.54, z);
    scene.add(m);
    candles.push(m);
  }

  // Tượng trùm vải đỏ, lưng vải rách một lỗ
  const veil = new THREE.Group();
  veil.position.set(ALTAR.x, ALTAR_TOP - 0.03, ALTAR.z);
  const cloth = new THREE.MeshStandardMaterial({ color: 0x8c120c, roughness: 0.92, side: THREE.DoubleSide });
  const drape = new THREE.Mesh(loft([[0, 0.66, 0.58], [0.2, 0.60, 0.52], [0.5, 0.44, 0.38], [0.8, 0.33, 0.26], [1.02, 0.30, 0.20], [1.12, 0.17, 0.15], [1.3, 0.125, 0.135], [1.42, 0.08, 0.085], [1.47, 0.006, 0.006]],
    { rows: 70, seg: 110, fold: (q, y) => Math.max(0, 1.1 - y) * (0.035 * Math.sin(q * 11 + y * 2) + 0.014 * Math.sin(q * 23 + 1)) }), cloth);
  drape.castShadow = drape.receiveShadow = true;
  const holeMat = new THREE.MeshStandardMaterial({ color: 0x020101, roughness: 1 });
  const hole = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 10), holeMat);
  hole.scale.set(1, 1.2, 0.35);
  hole.position.set(0, 0.66, -0.375);
  veil.add(drape, hole);
  scene.add(veil);
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x141813, roughness: 0.3 });
  const tail = new THREE.Mesh(taperTube([v3(0, 0, 0), v3(0.16, -0.06, 0.06), v3(0.28, -0.24, 0.10), v3(0.27, -0.42, 0.20), v3(0.38, -0.5, 0.27)], (t) => 0.055 * (1 - t) + 0.006, 30, 10), tailMat);
  tail.position.set(ALTAR.x + 0.5, ALTAR_TOP + 0.06, ALTAR.z + 0.36);
  tail.castShadow = true;
  scene.add(tail);

  // Xác tượng vỡ và tấm da rắn lột, chỉ hiện khi xong
  const remains = new THREE.Group();
  const shardMat = new THREE.MeshStandardMaterial({ color: 0xa87c34, roughness: 0.4, metalness: 0.3 });
  for (let i = 0; i < 22; i++) {
    const s = new THREE.Mesh(new THREE.TetrahedronGeometry(0.05 + ((i * 7) % 5) * 0.02), shardMat);
    const a = i * 2.4;
    const r = 0.25 + ((i * 13) % 10) * 0.13;
    s.position.set(ALTAR.x + Math.cos(a) * r, r < 0.7 ? ALTAR_TOP + 0.03 : 0.04, ALTAR.z + Math.sin(a) * r + (r < 0.7 ? 0 : 0.5));
    s.rotation.set(i, i * 2, i * 3);
    remains.add(s);
  }
  const shedMat = new THREE.MeshStandardMaterial({ color: 0xa8a496, roughness: 0.6, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
  const shed = new THREE.Mesh(taperTube(Array.from({ length: 16 }, (_, i) => { const a = i * 0.85; const r = 0.42 - i * 0.02; return v3(Math.cos(a) * r, 0.06 + i * 0.012, Math.sin(a) * r); }), (t) => 0.015 + 0.055 * Math.sin(Math.min(1, t * 1.2 + 0.05) * Math.PI * 0.8), 120, 10), shedMat);
  shed.scale.y = 0.6;
  shed.position.set(ALTAR.x, ALTAR_TOP, ALTAR.z);
  remains.add(shed);
  remains.visible = false;
  scene.add(remains);

  // Khí lạnh, chỉ thấy bằng Âm Nhãn
  const hidden: THREE.Mesh[] = [];
  const puff = tex.glow();
  for (let i = 0; i < 9; i++) hidden.push(b.plane(puff, Math.sin(i * 2.1) * 1.6, 0.35 + (i % 4) * 0.45, -4.6 + Math.cos(i * 1.7) * 1.2, 1.5, 1.5, { transparent: true, unlit: true, color: 0x58d88a, opacity: 0 }));

  // Cửa Phật đường sập lại khi đấu
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.25, 0.1), b.mats.redWood);
  door.position.set(0, 1.125, 0);
  door.visible = false;
  scene.add(door);

  // Gà trong lồng, mèo ngoài sân, rắn con chờ sẵn
  const rooster = createRooster();
  rooster.object.position.set(cage.x, 0.06, cage.z);
  rooster.object.rotation.y = 1;
  const cat = createCat();
  cat.object.visible = false;
  const snakes = [createSnakelet(), createSnakelet(), createSnakelet()];
  for (const s of snakes) s.object.visible = false;
  scene.add(rooster.object, cat.object, ...snakes.map((s) => s.object));

  // Cửa sổ trăng
  const win = (x: number, z: number, rotY: number) => {
    b.plane(null, x, 1.75, z, 1.3, 1.5, { rotY, unlit: true, color: 0x2c3f5a });
    const [sx, sz] = [Math.sin(rotY), Math.cos(rotY)];
    for (const o of [-0.62, 0, 0.62]) b.block('redWood', x + sz * o + sx * 0.02, 1, z - sx * o + sz * 0.02, 0.06, 1.5, 0.06, { solid: false });
  };
  win(-9.88, 5.6, Math.PI / 2);
  win(-9.88, 1.5, Math.PI / 2);
  win(9.88, 3, -Math.PI / 2);
  win(-7, -6.88, 0);

  scene.add(new THREE.HemisphereLight(0x9a8a78, 0x1c130c, 1.3));
  // Đèn chùm giữa sảnh
  b.cylinder('brass', -5.4, 2.5, 3.6, 0.32, 0.12, 0.08);
  b.cylinder('brass', -5.4, 2.58, 3.6, 0.015, 0.015, 0.42);
  for (let i = 0; i < 6; i++) b.cylinder('flame', -5.4 + Math.cos(i * 1.047) * 0.3, 2.58, 3.6 + Math.sin(i * 1.047) * 0.3, 0.018, 0.03, 0.09);
  const lights = [
    b.light(0xffc68a, 12, 10, -3.4, 2.3, 3.6),
    b.light(0xffb070, 6, 6.5, -7, 2.3, -3.2),
    b.light(0xffc890, 6, 6.5, 7.6, 2.3, 3.6),
    b.light(0xc8d8d0, 5, 6.5, 7, 2.4, -3),
    b.light(0xff8550, 5.5, 7.5, 0, 2.3, -3.1),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 2.3 }));
  // Đấu ở Phật đường thì ba phòng kia không ai thấy: mượn đèn của chúng
  const borrowed: [number, number, number][] = [[1, -1.75, -5.3], [2, 1.75, -5.3], [3, 0, -1]];

  b.interactables.push(
    { id: 'hop-dong', pos: { x: -7, z: -4 }, radius: 1.2, label: 'Xấp hợp đồng trên bàn' },
    { id: 'benh-an', pos: { x: 7.2, z: 4.3 }, radius: 1.2, label: 'Bốn tờ bệnh án' },
    { id: 'con-giap', pos: { x: -2.9, z: 0.9 }, radius: 1.1, label: 'Ảnh gia đình họ Tô' },
    { id: 'duoi-vai-do', pos: { x: 1.35, z: -4.3 }, radius: 0.9, label: 'Có gì động đậy dưới vải đỏ', needsAmNhan: true },
    { id: 'lo-sau-tuong', pos: { x: 0, z: -6 }, radius: 0.95, label: 'Lưng tượng', needsAmNhan: true },
    { id: 'long-ga-trong', pos: { ...cage }, radius: 1.3, label: 'Bắt gà trống đỏ' },
    { id: 'keo-khan', pos: { x: 0, z: -3.3 }, radius: 0.95, label: 'Giật vải đỏ: bắt nó hiện hình' },
    { id: 'to-lap-quoc', pos: { x: -3.5, z: 4.4 }, radius: 1.2, label: 'Nói chuyện với Tô Lập Quốc' },
    { id: 'luu-phu-quy', pos: { x: 2.4, z: 5.2 }, radius: 1.2, label: 'Nói chuyện với Lưu Phú Quý' },
    { id: 'lao-truong', pos: { x: 1.9, z: 1.1 }, radius: 1.0, label: 'Nói chuyện với quản gia Trương' },
    { id: 'duong-dai-su', pos: { x: -5.4, z: 1.9 }, radius: 1.2, label: 'Nói chuyện với Dương đại sư' },
    { id: 'cua-ra', pos: { x: 0, z: 6.5 }, radius: 1.0, label: 'Rút lui về tiệm' },
  );
  b.finish();

  const front: Vec2 = { x: 0, z: -3.7 };
  let t = 0;
  let eye = 0;
  let eyeOn = false;
  let dread = 0;
  let ritual = false;
  let sinceCat = 0;
  const sway = (l: (typeof lights)[number]) => Math.sin(t * 9 + l.k) * Math.sin(t * 5.3 + l.k * 3) * Math.sin(t * 2.1 + l.k);
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0, z: 5.7 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -3.9, maxX: 3.9, minZ: -6.9, maxZ: -0.1 },
    door: { minX: -0.9, maxX: 0.9, minZ: -0.1, maxZ: 0.1 }, lair: { ...ALTAR },
    enemySpawn: { ...front }, fightStart: { x: 0, z: -1.5 },
    statue: { front, spread: { x: 2.9, z: 2.6 }, at: { ...ALTAR }, top: ALTAR_TOP },
    lure: true,
    patrols: [],
    people: [
      { id: 'to-lap-quoc', outfit: 'to-lap-quoc', pos: { x: -3.5, z: 4.9 }, yaw: 1.9 },
      { id: 'luu-phu-quy', outfit: 'luu-phu-quy', pos: { x: 3, z: 5.4 }, yaw: -1.7 },
      { id: 'lao-truong', outfit: 'lao-truong', pos: { x: 2.1, z: 0.6 }, yaw: 0.1, thrall: { x: -2.9, z: -1.6 } },
      { id: 'duong-dai-su', outfit: 'duong-dai-su', pos: { x: -5.6, z: 1.3 }, yaw: 0.3, thrall: { x: 2.9, z: -1.6 } },
    ],
    theme: 'biet-thu', dust: 0xc09a6a, warm: 0.5,
    intro: 'Phật đường ở sau cửa giữa sảnh. Ở trong đó lâu sẽ bị mê, thấy choáng thì lui ra.',
    setSun() { /* vụ này không dùng nắng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { door.visible = closed; veil.visible = tail.visible = !closed; },
    setTaken(spot) {
      const i = b.interactables.findIndex((x) => x.id === spot);
      if (i >= 0) b.interactables.splice(i, 1);
      if (spot === 'long-ga-trong') rooster.object.visible = false;
    },
    setDread(v) { dread = v; },
    setBroken() { remains.visible = true; for (const s of snakes) s.object.visible = false; },
    setRooster(r: RoosterRitual | null, carrier, yaw, dt) {
      ritual = !!r;
      rooster.object.visible = !!r;
      cat.object.visible = !!r?.cat;
      snakes.forEach((s, i) => {
        const at = r?.snakes[i];
        s.object.visible = !!at;
        if (!at) return;
        s.object.position.set(at.pos.x, 0, at.pos.z);
        s.object.rotation.y = at.yaw;
        s.animate(dt, 'idle');
      });
      if (!r) { sinceCat = 0; return; }
      const o = rooster.object;
      if (r.rooster === 'carried') {
        o.position.set(carrier.x + Math.sin(yaw) * 0.3, 0.88, carrier.z + Math.cos(yaw) * 0.3);
        o.rotation.y = yaw + 0.5;
        rooster.animate(dt, 'held');
      } else if (r.rooster === 'pecking') {
        o.position.set(ALTAR.x + 0.27, ALTAR_TOP + 0.44, ALTAR.z + 0.33);
        o.rotation.y = Math.PI + 0.45;
        rooster.animate(dt, 'attack');
      } else {
        o.position.set(r.roosterAt.x, 0, r.roosterAt.z);
        rooster.animate(dt, 'hurt');
      }
      if (r.cat) {
        // Chạy từ cửa lên bệ, rồi cào phía bên kia
        const before = ROOSTER_TIME - r.timeLeft;
        sinceCat = Math.min(before, sinceCat + dt);
        const k = Math.min(1, sinceCat / 1.5);
        const hop = Math.max(0, (k - 0.72) / 0.28);
        cat.object.position.set(-0.42 * k, hop * (ALTAR_TOP + 0.02) + Math.sin(hop * Math.PI) * 0.35, -0.4 + (ALTAR.z + 0.66 + 0.4) * k);
        cat.object.rotation.y = Math.PI - 0.35;
        cat.animate(dt, k < 1 || r.rooster !== 'pecking' ? 'idle' : 'attack', k < 1 ? 4 : 0);
      }
    },
    update(dt) {
      t += dt;
      if (!ritual && rooster.object.visible) rooster.animate(dt, 'idle');
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      hidden.forEach((m, i) => { (m.material as THREE.Material).opacity = eye * (0.16 + 0.08 * Math.sin(t * 1.2 + i)); m.position.y = 0.35 + ((i * 0.45 + t * 0.12) % 1.9); });
      // Đuôi lay chậm, thỉnh thoảng giật một cái
      tail.rotation.y = Math.sin(t * 0.8) * 0.25 + (Math.sin(t * 0.43) > 0.93 ? Math.sin(t * 22) * 0.3 : 0);
      drape.scale.x = 1 + Math.sin(t * 1.3) * 0.008;
      for (const x of lights) x.l.intensity = x.p * (1 - (0.06 + 0.5 * dread) * Math.max(0, sway(x) * 1.6)) * (1 - 0.3 * dread);
      if (door.visible) borrowed.forEach(([n, x, z], i) => {
        const { l } = lights[n]!;
        l.position.set(x, 1.8, z);
        l.color.setHex(i === 2 ? 0xffb878 : 0xff9040);
        l.intensity = 3.6 + Math.sin(t * 11 + i) * 0.5;
      });
      candles.forEach((m, i) => { m.scale.y = 1 + Math.sin(t * 13 + i * 2) * 0.18; });
    },
    dispose: () => { door.geometry.dispose(); rooster.dispose(); cat.dispose(); snakes.forEach((s) => s.dispose()); disposeTree(remains); b.dispose(); },
  };
}
