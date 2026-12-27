import * as THREE from 'three';
import { BRICK_WARN, type NailRitual } from '../core/nailRitual';
import { ARM_WARN, SLAM_WIDTH, type TideRitual } from '../core/tideRitual';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { disposeTree, WorldBuilder, type CaseWorld } from './kit';
import * as tex from './textures';

const [W, N] = [6.5, -11.5];

/** Khối đá trấn tạc hình thú ngồi. */
function guardian(stone: THREE.Material, dark: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, s: [number, number, number] = [1, 1, 1], ry = 0) => {
    const q = new THREE.Mesh(geo, m);
    q.position.set(x, y, z); q.scale.set(...s); q.rotation.y = ry; q.castShadow = q.receiveShadow = true;
    g.add(q);
  };
  add(new THREE.BoxGeometry(0.62, 0.2, 0.62), stone, 0, 0.1, 0);
  add(loft([[0, 0.24, 0.26], [0.12, 0.27, 0.29], [0.34, 0.22, 0.22], [0.5, 0.17, 0.17], [0.56, 0.02, 0.02]], { rows: 18, seg: 26 }), stone, 0, 0.2, -0.02);
  add(new THREE.SphereGeometry(0.2, 22, 16), stone, 0, 0.8, 0.07, [1.05, 0.95, 1]);
  add(new THREE.BoxGeometry(0.24, 0.13, 0.16), stone, 0, 0.74, 0.23);
  add(new THREE.BoxGeometry(0.2, 0.025, 0.02), dark, 0, 0.725, 0.312);
  for (const s of [-1, 1]) {
    add(new THREE.SphereGeometry(0.036, 12, 10), dark, s * 0.085, 0.86, 0.235);
    add(new THREE.ConeGeometry(0.055, 0.16, 8), stone, s * 0.13, 1.0, 0.0);
    add(new THREE.CylinderGeometry(0.06, 0.075, 0.42, 12), stone, s * 0.13, 0.4, 0.2);
    for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(0.06, 10, 8), stone, s * (0.17 + i * 0.012), 0.66 + i * 0.1, -0.06);
  }
  return g;
}

/** Hố móng ban đêm. Vụ 10: hai cây cọc cũ, cỗ quan tài trong lòng cọc. Vụ 11: hố ngập nước máu, người ta lát ván gỗ mà đi. */
export function createCongTruong(flooded: boolean): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(flooded ? 0x0c0608 : 0x080a10);
  scene.fog = new THREE.FogExp2(flooded ? 0x120709 : 0x0b0d13, 0.04);

  // Sân trên: đất nện, rào tôn, nhà tạm bên trái
  b.block('dirt', 0, -0.1, 3, 13, 0.1, 6.2, { solid: false, tile: 3 });
  b.wall('wallCold', 'x', 6, -W, W);
  b.wall('wallCold', 'z', -W, 0, 6);
  b.wall('wallCold', 'z', W, 0, 6);
  b.wall('wallCold', 'x', 0, -W, W, [[0.4, 1.9]]);
  for (let i = 0; i < 44; i++) { const x = -W + 0.15 + i * 0.3; if (Math.abs(x - 0.4) > 1.05) for (const z of [-0.12, 0.12]) b.block('ceramic', x, 0, z, 0.09, 3, 0.03, { solid: false }); }
  b.wall('wallWarm', 'z', -1.7, 1.9, 6, [[3.1, 1.2]]);
  b.wall('wallWarm', 'x', 1.9, -W, -1.7);
  b.block('floorWood', -4.1, -0.095, 3.95, 4.8, 0.1, 4.1, { solid: false });
  b.block('ceiling', -4.1, 3, 3.95, 5, 0.1, 4.3, { solid: false });
  // Bàn gấp trong nhà tạm
  b.block('darkWood', -4.6, 0.72, 5.3, 2.6, 0.05, 0.8, { solid: false });
  for (const x of [-5.8, -3.4]) for (const z of [4.98, 5.62]) b.block('steel', x, 0, z, 0.05, 0.72, 0.05, { solid: false });
  b.walls.push({ minX: -5.9, maxX: -3.3, minZ: 4.9, maxZ: 5.7, low: true });
  b.block('steel', -6.1, 0, 2.7, 0.55, 1.9, 1.1);
  for (let i = 0; i < 4; i++) b.block('brass', -2.2, 1.45 + (i % 2) * 0.02, 2.2 + i * 0.27, 0.18, 0.14, 0.2, { solid: false });
  const plan = b.plane(tex.sign('THƯƠNG XÁ', '#20303a', '#b8c8c8'), -4.0, 1.75, 5.88, 1.6, 0.8, { rotY: Math.PI });
  plan.receiveShadow = false;

  // Lòng hố: vách đất giật cấp, dải bê tông chống
  const floorY = flooded ? -1.1 : -0.1;
  b.block('dirt', 0, floorY, (N + 0) / 2, 13, 0.1, -N, { solid: false, tile: 3 });
  b.wall('mud', 'z', -W, N, 0);
  b.wall('mud', 'z', W, N, 0);
  b.wall('mud', 'x', N, -W, W);
  if (flooded) for (const [x, z, w, d] of [[-W, N / 2, 0.2, -N], [W, N / 2, 0.2, -N], [0, N, 13, 0.2], [0, 0, 13, 0.2]] as const) b.block('mud', x, -1.1, z, w, 1.1, d, { solid: false });
  for (const [y, k] of [[3, 1.1], [3.9, 2.4]] as const) {
    for (const s of [-1, 1]) b.block('dirt', s * (W + k), y - 0.9, N / 2, 2.4, 0.9, -N + 6, { solid: false, tile: 3 });
    b.block('dirt', 0, y - 0.9, N - k, 18, 0.9, 2.4, { solid: false, tile: 3 });
  }
  for (const y of [0.9, 2.2]) {
    for (const s of [-1, 1]) b.block('stone', s * (W - 0.14), y, N / 2, 0.14, 0.24, -N, { solid: false });
    b.block('stone', 0, y, N + 0.14, 13, 0.24, 0.14, { solid: false });
  }
  for (let i = 0; i < 7; i++) { const x = -5.4 + i * 1.8; b.block('steel', x, 0, N + 0.24, 0.12, 3, 0.12, { solid: false }); }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.block('steel', s * (W - 0.24), 0, -1.2 - i * 1.9, 0.12, 3, 0.12, { solid: false });

  // Cao ốc bốn phía, tòa nào cũng quay một góc nhọn vào hố
  const front = tex.facade();
  const towerMat = new THREE.MeshBasicMaterial({ color: front ? 0xa8a8b4 : 0x10131c, fog: false, ...(front ? { map: front } : {}) });
  const edgeMat = new THREE.MeshBasicMaterial({ color: flooded ? 0x8a2a28 : 0x9ab0d8, fog: false });
  const towers = new THREE.Group();
  for (const [x, z, w, h] of [[-15, -22, 9, 26], [-1, -27, 10, 34], [14, -23, 9, 28], [-23, -7, 9, 24], [23, -8, 9, 30], [-20, 12, 9, 22], [21, 11, 9, 24], [2, 25, 10, 28]] as const) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), towerMat);
    m.position.set(x, h / 2 - 2, z);
    const aim = Math.atan2(-x, -5.5 - z);
    m.rotation.y = aim + Math.PI / 4;
    towers.add(m);
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.09, h, 0.09), edgeMat);
    e.position.set(x + Math.sin(aim) * w * 0.708, h / 2 - 2, z + Math.cos(aim) * w * 0.708);
    towers.add(e);
  }
  scene.add(towers);

  // Vật liệu sát vách, chừa lòng hố trống
  const stack = (x: number, z: number, n: number) => {
    for (let i = 0; i < n; i++) b.block('redCloth', x + ((i * 7) % 3) * 0.02, Math.floor(i / 6) * 0.13, z - 0.36 + (i % 6) * 0.145, 0.62, 0.11, 0.125, { solid: false });
    b.walls.push({ minX: x - 0.33, maxX: x + 0.33, minZ: z - 0.45, maxZ: z + 0.45, low: true });
  };
  stack(5.75, -6.4, 24);
  stack(-5.8, -5.2, 18);
  for (let i = 0; i < 9; i++) b.cylinder('steel', -2.6 + (i % 5) * 0.07, 0.05 + Math.floor(i / 5) * 0.07, N + 0.55, 0.02, 0.02, 0.01, false, 6);
  for (let i = 0; i < 12; i++) { const g = new THREE.CylinderGeometry(0.018, 0.018, 3.4, 6); g.rotateZ(Math.PI / 2); g.translate(2.2 + (i % 3) * 0.1, 0.03 + Math.floor(i / 4) * 0.04, N + 0.45 + (i % 4) * 0.05); b.add('bark', g); }
  b.walls.push({ minX: 0.5, maxX: 4.1, minZ: N, maxZ: N + 0.75, low: true });
  for (let i = 0; i < 5; i++) { const g = loft([[0, 0.27, 0.17], [0.08, 0.3, 0.2], [0.16, 0.26, 0.16]], { rows: 8, seg: 20 }); g.rotateY(i); g.translate(-5.85 + (i % 2) * 0.25, Math.floor(i / 2) * 0.15, -7.4 + (i % 3) * 0.3); b.add('cloth', g); }
  b.walls.push({ minX: -W, maxX: -5.35, minZ: -7.8, maxZ: -6.6, low: true });
  // Đèn pha trên giá ba chân
  const lampAt = { x: 6.0, z: -0.55 };
  for (let i = 0; i < 3; i++) { const g = new THREE.CylinderGeometry(0.02, 0.025, 2.5, 8); g.rotateX(0.18); g.rotateY((i * Math.PI * 2) / 3); g.translate(lampAt.x + Math.sin((i * Math.PI * 2) / 3) * 0.22, 1.2, lampAt.z + Math.cos((i * Math.PI * 2) / 3) * 0.22); b.add('brass', g); }
  b.walls.push({ minX: 5.65, maxX: 6.5, minZ: -0.95, maxZ: 0, low: true });
  b.block('black', lampAt.x, 2.35, lampAt.z, 0.5, 0.36, 0.22, { solid: false, rotY: -2.4 });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28), new THREE.MeshBasicMaterial({ color: 0xe8f0ff }));
  glass.position.set(lampAt.x - 0.085, 2.53, lampAt.z - 0.095);
  glass.rotation.y = -2.4;
  scene.add(glass);

  // Mặt xi măng trồi trên vách lúc đấu
  const faceMap = tex.cementFace();
  const faces = ([[-3.6, 1.5, N + 0.24, 0], [4.7, 1.6, N + 0.24, 0], [-W + 0.24, 1.5, -9.2, 1], [W - 0.24, 1.5, -9.0, -1], [-W + 0.24, 1.6, -3.3, 1]] as const).map(([x, y, z, s]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.35), new THREE.MeshStandardMaterial({ transparent: true, opacity: 0, roughness: 1, depthWrite: false, ...(faceMap ? { map: faceMap } : {}) }));
    m.position.set(x, y, z);
    m.rotation.y = (s * Math.PI) / 2;
    m.visible = !flooded;
    scene.add(m);
    return m;
  });

  // Hai bóng trẻ, hoặc bà cụ đứng chờ: chỉ thấy bằng Âm Nhãn
  const shade = tex.silhouette();
  const spiritMat = new THREE.MeshBasicMaterial({ color: flooded ? 0xff9a8a : 0x9fd8ff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, ...(shade ? { map: shade } : {}) });
  const spirits = new THREE.Group();
  for (const [x, z, h] of flooded ? [[-5.2, -9.7, 1.55]] as const : [[-2.75, -8.0, 1.0], [-0.55, -6.85, 1.05]] as const) for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.52, h), spiritMat);
    m.position.set(x, h / 2, z);
    m.rotation.y = (i * Math.PI) / 4;
    spirits.add(m);
  }
  scene.add(spirits);

  const coffinAt: Vec2 = { x: 0, z: -6 };
  const stoneAt: Vec2[] = [{ x: -4.6, z: -9.9 }, { x: 4.6, z: -9.9 }, { x: 4.4, z: -2.2 }, { x: -4.6, z: -2.2 }];
  const own = new THREE.Group();
  scene.add(own);
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = own) => { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; parent.add(q); return q; };

  // ----- Vụ 10 -----
  const pile = new THREE.Group();
  const coffin = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: 0x5e0c08, roughness: 0.45, emissive: 0x1c0201, emissiveIntensity: 0.6 });
  const pins: { m: THREE.Mesh; glow: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> }[] = [];
  const bricks = new THREE.Group();
  if (!flooded) {
    own.add(pile, coffin, bricks);
    const concrete = b.mats.stone;
    // Cọc vỡ, còn trơ gốc và cốt thép
    b.cylinder('stone', -3.3, 0, -8.6, 0.42, 0.5, 0.7, false, 18);
    b.walls.push({ minX: -3.7, maxX: -2.9, minZ: -9.0, maxZ: -8.2, low: true });
    for (let i = 0; i < 7; i++) { const g = new THREE.CylinderGeometry(0.014, 0.014, 0.9 + (i % 3) * 0.25, 6); g.rotateX(0.2 * Math.sin(i * 2)); g.rotateZ(0.22 * Math.cos(i * 3)); g.translate(-3.3 + Math.sin(i * 0.9) * 0.3, 1.05, -8.6 + Math.cos(i * 0.9) * 0.3); b.add('bark', g); }
    for (let i = 0; i < 12; i++) b.block('stone', -3.3 + Math.sin(i * 2.3) * (0.7 + (i % 4) * 0.14), 0, -8.6 + Math.cos(i * 2.3) * (0.7 + (i % 3) * 0.16), 0.12 + (i % 3) * 0.07, 0.1, 0.14, { solid: false, rotY: i });
    // Cọc thứ hai còn nguyên; vào trận thì bị xô đổ, lòi quan tài ra trên gốc cọc
    const whole = mesh(new THREE.CylinderGeometry(0.42, 0.44, 2.5, 26), concrete, pile);
    whole.position.set(coffinAt.x, 1.25, coffinAt.z);
    const crack = mesh(new THREE.BoxGeometry(0.02, 0.9, 0.02), b.mats.redCloth, pile);
    crack.position.set(coffinAt.x + 0.06, 1.0, coffinAt.z + 0.425);
    crack.rotation.z = 0.12;
    b.walls.push({ minX: -0.46, maxX: 0.46, minZ: -6.46, maxZ: -5.54, low: true });
    coffin.position.set(coffinAt.x, 0, coffinAt.z);
    const stump = mesh(new THREE.CylinderGeometry(0.4, 0.46, 0.42, 24), concrete, coffin);
    stump.position.y = 0.21;
    const box = mesh(loft([[-0.31, 0.10, 0.075], [-0.3, 0.115, 0.09], [0.1, 0.15, 0.105], [0.28, 0.135, 0.1], [0.31, 0.12, 0.08]], { rows: 20, seg: 28, square: 5 }), red, coffin);
    box.rotation.x = -Math.PI / 2;
    box.position.y = 0.52;
    const lid = mesh(loft([[-0.33, 0.115, 0.022], [0.1, 0.165, 0.034], [0.33, 0.135, 0.022]], { rows: 14, seg: 28, square: 5 }), red, coffin);
    lid.rotation.x = -Math.PI / 2;
    lid.position.y = 0.638;
    for (let i = 0; i < 3; i++) {
      const m = mesh(new THREE.CylinderGeometry(0.011, 0.006, 0.17, 8), b.mats.steel, coffin);
      const cap = mesh(new THREE.CylinderGeometry(0.027, 0.024, 0.014, 12), b.mats.steel, m);
      cap.position.y = 0.09;
      m.position.set(0, 0.6, -0.2 + i * 0.2);
      const glow = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.055, 24), new THREE.MeshBasicMaterial({ color: 0xff4a20, transparent: true, opacity: 0, depthWrite: false }));
      glow.rotation.x = -Math.PI / 2;
      glow.position.set(0, 0.678, -0.2 + i * 0.2);
      coffin.add(glow);
      pins.push({ m, glow });
    }
    for (let i = 0; i < 9; i++) { const c = mesh(new THREE.DodecahedronGeometry(0.11 + (i % 3) * 0.06), concrete, coffin); c.position.set(Math.sin(i * 1.9) * (0.55 + (i % 3) * 0.1), 0.05, Math.cos(i * 1.9) * (0.55 + (i % 2) * 0.12)); c.rotation.set(i, i * 2, 0); }
    for (let i = 0; i < 4; i++) { const m = mesh(new THREE.BoxGeometry(0.24, 0.07, 0.12), b.mats.redCloth, bricks); m.position.set(Math.sin(i * 1.7) * 0.42, i * 0.35, Math.cos(i * 1.7) * 0.42); m.rotation.set(i, i * 2, i); }
    coffin.visible = bricks.visible = false;
    // Mảnh búp bê, cỗ quan tài đầu tiên trên bàn, ba lô
    for (let i = 0; i < 9; i++) b.block('mud', 4.3 + Math.sin(i * 2.1) * 0.24, 0.005, -8.9 + Math.cos(i * 2.1) * 0.24, 0.07 + (i % 3) * 0.03, 0.05, 0.06, { solid: false, rotY: i });
    b.block('redCloth', -5.0, 0.77, 5.3, 0.22, 0.17, 0.52, { solid: false, rotY: 0.5 });
    b.block('black', -5.0, 0.9, 5.3, 0.15, 0.045, 0.42, { solid: false, rotY: 0.5 });
    const bag = loft([[0, 0.17, 0.11], [0.05, 0.2, 0.13], [0.26, 0.19, 0.12], [0.4, 0.12, 0.08], [0.43, 0.02, 0.02]], { rows: 18, seg: 28 });
    bag.translate(-3.8, 0.77, 5.35);
    b.add('leaf', bag);
    for (const s of [-1, 1]) b.block('black', -3.8 + s * 0.085, 0.8, 5.235, 0.035, 0.32, 0.02, { solid: false });
    b.block('leaf', -3.8, 0.82, 5.23, 0.2, 0.13, 0.05, { solid: false });
  }

  // ----- Vụ 11 -----
  const bump = tex.ripples();
  bump?.repeat.set(5, 5);
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x6a0a0c, roughness: 0.16, metalness: 0.15, emissive: 0x2c0204, emissiveIntensity: 0.9, transparent: true, opacity: 0.94, ...(bump ? { bumpMap: bump, bumpScale: 5 } : {}) });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(12.8, -N - 0.1), waterMat);
  const stones: THREE.Group[] = [];
  const spout = new THREE.Group();
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xff3a1c, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }));
  const marks: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  const ember = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), new THREE.MeshBasicMaterial({ color: 0xff7a28 }));
  if (flooded) {
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -0.16, N / 2);
    water.receiveShadow = true;
    scene.add(water);
    // Ván gỗ lát trên mặt nước: thứ nước này không ăn gỗ
    for (let i = 0; i < 14; i++) for (let k = 0; k < 3; k++) b.block('floorWood', -4.27 + k * 4.27 + ((i * 5) % 3) * 0.03, -0.055, -0.45 - i * 0.81, 4.2, 0.055, 0.6, { solid: false, tile: 2.4 });
    for (const x of [-4.6, -1.5, 1.5, 4.6]) b.block('darkWood', x, -0.12, N / 2, 0.14, 0.065, -N, { solid: false });
    stoneAt.forEach((s) => {
      const g = guardian(b.mats.rock, b.mats.black);
      const turn = new THREE.Group();
      turn.position.set(s.x, 0, s.z);
      turn.rotation.y = Math.atan2(-s.x, -6 - s.z);
      turn.add(g);
      own.add(turn);
      stones.push(g);
      b.walls.push({ minX: s.x - 0.28, maxX: s.x + 0.28, minZ: s.z - 0.28, maxZ: s.z + 0.28, low: true });
      const m = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.72, 40), new THREE.MeshBasicMaterial({ color: 0xffc34d, transparent: true, opacity: 0, depthWrite: false }));
      m.rotation.x = -Math.PI / 2;
      m.position.set(s.x, 0.04, s.z);
      scene.add(m);
      marks.push(m);
    });
    const jet = mesh(loft([[0, 0.55, 0.55], [0.25, 0.3, 0.3], [0.9, 0.2, 0.2], [1.6, 0.24, 0.24], [2.0, 0.12, 0.12], [2.15, 0.01, 0.01]], { rows: 40, seg: 32, fold: (q, y) => 0.03 * Math.sin(q * 5 + y * 9) }), waterMat, spout);
    jet.rotation.z = 0.08;
    spout.visible = lane.visible = false;
    lane.rotation.x = -Math.PI / 2;
    lane.renderOrder = 3;
    scene.add(lane);
    own.add(spout);
    // Chậu than đốt vàng mã, lông ngỗng, hộp di vật, giấy tìm con
    b.cylinder('steel', 0, 0, -6, 0.3, 0.2, 0.24, false, 20);
    b.walls.push({ minX: -0.24, maxX: 0.24, minZ: -6.24, maxZ: -5.76, low: true });
    ember.rotation.x = -Math.PI / 2;
    ember.position.set(0, 0.2, -6);
    scene.add(ember);
    for (let i = 0; i < 5; i++) b.block('paper', 0.5 + (i % 3) * 0.16, 0.005 + i * 0.02, -5.7 + (i % 2) * 0.12, 0.2, 0.018, 0.12, { solid: false, rotY: i * 0.7 });
    for (let i = 0; i < 16; i++) { const g = new THREE.SphereGeometry(0.05, 8, 6); g.scale(0.35, 0.12, 1.5); g.rotateY(i * 1.3); g.translate(4.9 + Math.sin(i * 2.4) * 0.35, 0.015, -5.4 + Math.cos(i * 1.7) * 0.5); b.add('white', g); }
    b.block('darkWood', -3.9, 0.77, 5.3, 0.42, 0.2, 0.3, { solid: false, rotY: 0.15 });
    b.block('redWood', -3.9, 0.97, 5.3, 0.3, 0.035, 0.22, { solid: false, rotY: 0.15 });
    const note = b.plane(tex.missingPoster('TÌM CON'), -5.1, 0.785, 5.25, 0.3, 0.4, { rotX: -Math.PI / 2 });
    note.rotation.y = 0;
  }

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.25, 0.07), b.mats.ceramic);
  door.position.set(0.4, 1.125, 0);
  door.visible = false;
  scene.add(door);

  scene.add(new THREE.HemisphereLight(flooded ? 0xa88a90 : 0x8c98b0, flooded ? 0x3a1210 : 0x241c14, 1.05));
  const moon = new THREE.DirectionalLight(flooded ? 0xe0a8a0 : 0xa8bce0, 0.55);
  moon.position.set(-4, 12, 4);
  scene.add(moon);
  const lights = [
    b.light(0xffc080, 8, 8, -4.2, 2.5, 3.7),
    b.light(0xffb070, 7, 8, 3.2, 2.7, 3.2),
    b.light(0xdce8ff, 13, 12, 4.2, 2.8, -2.6),
    b.light(flooded ? 0xff5a48 : 0xa8c0e8, 6, 9, -3.6, 2.3, -9.2),
    b.light(flooded ? 0xff6a50 : 0xc8d0e0, 6, 9, 1.8, 2.8, -7.4),
  ].map((l, i) => ({ l, p: l.intensity, k: i * 2.3 }));

  if (flooded) b.interactables.push(
    { id: 'mat-nuoc', pos: { x: -2.6, z: -2.4 }, radius: 1.0, label: 'Nhìn mặt nước dưới khe ván' },
    { id: 'long-ngong', pos: { x: 4.6, z: -5.3 }, radius: 1.0, label: 'Mấy cọng lông ngỗng' },
    { id: 'cuong-tu', pos: { x: 3.0, z: 1.4 }, radius: 0.95, label: 'Hỏi Cường Tử về khu nhà cũ' },
    { id: 'to-tim-con', pos: { x: -5.1, z: 4.5 }, radius: 0.75, label: 'Tờ giấy tìm con ố vàng' },
    { id: 'bong-ba-lao', pos: { x: -4.7, z: -8.8 }, radius: 1.0, label: 'Góc hố lạnh buốt', needsAmNhan: true },
    { id: 'hop-di-vat', pos: { x: -3.8, z: 4.5 }, radius: 0.75, label: 'Hộp di vật hàng xóm gửi: lấy album ảnh' },
    { id: 'vang-ma', pos: { x: 0, z: -5.3 }, radius: 1.0, label: 'Đốt vàng mã: khấn mời bà ấy' },
    { id: 'phat-ca-2', pos: { x: 4.9, z: 3.4 }, radius: 0.85, label: 'Nói chuyện với Trần Kim Phát' },
    { id: 'a-long-2', pos: { x: 5.5, z: 1.6 }, radius: 0.85, label: 'Nói chuyện với A Long' },
    { id: 'ho-tu-ho', pos: { x: -1.0, z: 1.0 }, radius: 0.8, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 1.6, z: 5.3 }, radius: 0.85, label: 'Rút lui về tiệm' },
  );
  else b.interactables.push(
    { id: 'quan-tai-do', pos: { x: -5.1, z: 4.5 }, radius: 0.75, label: 'Quan tài đỏ dài nửa mét' },
    { id: 'manh-dat-set', pos: { x: 4.2, z: -8.6 }, radius: 1.0, label: 'Đống vụn đất sét' },
    { id: 'coc-cu', pos: { x: -3.6, z: -7.7 }, radius: 0.8, label: 'Cây cọc vỡ' },
    { id: 'goc-nhon', pos: { x: 3.2, z: -4.4 }, radius: 1.0, label: 'Ngẩng nhìn mấy tòa nhà' },
    { id: 'hai-dua-nho', pos: { x: -1.7, z: -7.7 }, radius: 0.95, label: 'Khoảng trống giữa hai cây cọc', needsAmNhan: true },
    { id: 'ba-lo', pos: { x: -3.8, z: 4.5 }, radius: 0.75, label: 'Ba lô: lấy bình nước bùa' },
    { id: 'coc-thu-hai', pos: { x: 0, z: -5.2 }, radius: 1.0, label: 'Dán bùa lên cây cọc thứ hai: dụ nó tới' },
    { id: 'phat-ca', pos: { x: 4.4, z: 2.4 }, radius: 0.9, label: 'Nói chuyện với Trần Kim Phát' },
    { id: 'a-long', pos: { x: 5.3, z: 4.4 }, radius: 0.85, label: 'Nói chuyện với A Long' },
    { id: 'ho-tu-ho-mong', pos: { x: -1.0, z: 1.0 }, radius: 0.8, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 1.6, z: 5.3 }, radius: 0.85, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0;
  let eye = 0;
  let eyeOn = false;
  let dread = 0;
  let nails: NailRitual | null = null;
  let tide: TideRitual | null = null;
  let level = -0.16;
  let calm = false;
  return {
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 1.4, z: 4.4 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -6.4, maxX: 6.4, minZ: -11.4, maxZ: -0.1 },
    door: { minX: -0.55, maxX: 1.35, minZ: -0.1, maxZ: 0.1 }, lair: { ...coffinAt },
    enemySpawn: flooded ? { x: 0, z: -9.4 } : { x: 2.6, z: -8.8 }, fightStart: { x: 0.4, z: -3.2 },
    ...(flooded
      ? { tide: { stones: stoneAt, box: { minX: -4.8, maxX: 4.8, minZ: -10, maxZ: -2 } } }
      : { nails: { coffin: coffinAt, posts: [{ x: -4.9, z: -9.8 }, { x: 5.2, z: -8.9 }, { x: 4.9, z: -2.6 }, { x: -5.0, z: -3.0 }] } }),
    patrols: [],
    people: flooded ? [
      { id: 'phat-ca-2', outfit: 'tran-kim-phat', pos: { x: 5.6, z: 3.6 }, yaw: -2.0 },
      { id: 'a-long-2', outfit: 'a-long', pos: { x: 5.9, z: 0.9 }, yaw: -1.2 },
      { id: 'cuong-tu', outfit: 'cuong-tu', pos: { x: 3.5, z: 0.7 }, yaw: -0.7 },
      { id: 'ho-tu-ho', outfit: 'ho-tu', pos: { x: -1.2, z: 0.6 }, yaw: 1.0 },
    ] : [
      { id: 'phat-ca', outfit: 'tran-kim-phat', pos: { x: 5.1, z: 2.0 }, yaw: -1.2 },
      { id: 'a-long', outfit: 'a-long', pos: { x: 5.7, z: 5.1 }, yaw: -2.2 },
      { id: 'ho-tu-ho-mong', outfit: 'ho-tu', pos: { x: -1.2, z: 0.6 }, yaw: 1.0 },
    ],
    theme: flooded ? 'ho-mau' : 'cong-truong', dust: flooded ? 0xb06a60 : 0x9aa0ac, warm: flooded ? 0.35 : 0.15,
    intro: flooded ? 'Một đêm mà hố móng ngập đỏ. Người ta lát ván gỗ lên trên, thứ nước này không ăn gỗ.' : 'Hố móng sâu ba tầng, một ngọn đèn pha. Cọc nào đóng xuống cũng bị đẩy lên.',
    setSun() { /* vụ này không dùng nắng */ },
    setLamp() { /* vụ này không dùng đèn */ },
    setAmNhan(on) { eyeOn = on; },
    setFound() { /* manh mối vẫn nằm nguyên chỗ */ },
    setDoor(closed) { door.visible = closed; if (!flooded) { pile.visible = !closed; coffin.visible = closed; } },
    setTaken(spot) {
      const i = b.interactables.findIndex((x) => x.id === spot);
      if (i >= 0) b.interactables.splice(i, 1);
    },
    setDread(v) { dread = v; },
    setNails(r) { nails = r; },
    setTide(r) { tide = r; },
    setBroken() { nails = null; tide = null; calm = true; lane.visible = spout.visible = bricks.visible = false; pins.forEach((p) => { p.m.visible = false; p.glow.material.opacity = 0; }); red.color.setHex(0x6a5048); red.emissiveIntensity = 0; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      spiritMat.opacity = eye * (0.5 + 0.1 * Math.sin(t * 1.7));
      spirits.visible = eye > 0.02;
      for (const x of lights) x.l.intensity = x.p * (0.95 + 0.05 * Math.sin(t * 6 + x.k)) * (1 - 0.25 * dread);
      if (door.visible) ([[0, -4.4, -4.2], [1, 3.6, -9.8]] as const).forEach(([n, x, z]) => { const { l } = lights[n]!; l.position.set(x, 2.6, z); l.intensity = 5.5; });
      if (!flooded) {
        faces.forEach((m, i) => { m.material.opacity = door.visible && !calm ? Math.max(0, Math.sin(t * 0.55 + i * 2.1)) ** 2 * 0.95 : 0; m.scale.setScalar(1 + 0.05 * Math.sin(t * 2 + i)); });
        coffin.rotation.z = nails ? Math.sin(t * 38) * (nails.pour !== null ? 0.03 : 0.008) : 0;
        pins.forEach((p, i) => {
          const s = nails?.nails[i] ?? 'in';
          const now = nails?.index === i;
          p.m.visible = !calm && s === 'in';
          p.m.position.y = 0.6 + (now && nails ? nails.pull * 0.12 : 0);
          p.glow.material.opacity = nails ? (s === 'sealed' ? 0.55 : now ? 0.7 + 0.3 * Math.sin(t * 12) : 0.12) : 0;
          p.glow.material.color.setHex(s === 'sealed' ? 0x7ac8e8 : s === 'open' ? 0xffffff : 0xff4a20);
        });
        if (nails) red.color.setHex(0x5e0c08).lerp(new THREE.Color(0x6a5048), nails.sealed / 3);
        const k = nails?.brick;
        bricks.visible = !!k;
        if (k) { bricks.position.set(k.at.x, 0.1 + (k.left / BRICK_WARN) ** 0.7 * 6, k.at.z); bricks.rotation.y = t * 3; }
        return;
      }
      const want = calm ? -0.95 : tide ? -0.16 + tide.level * 0.3 : -0.1 + Math.sin(t * 0.9) * 0.05;
      level += (want - level) * Math.min(1, dt * (calm ? 0.8 : 3));
      water.position.y = level;
      waterMat.emissiveIntensity = 0.7 + 0.25 * Math.sin(t * 1.8);
      if (bump) bump.offset.set(t * 0.012, Math.sin(t * 0.3) * 0.05);
      ember.scale.setScalar(1 + 0.1 * Math.sin(t * 11));
      stones.forEach((g, i) => {
        const s = tide?.stones[i];
        const up = !s || s.set ? 1 : tide!.propping === i ? tide!.prop : 0;
        const lie = (1 - up) * 1.25;
        g.rotation.x += (lie - g.rotation.x) * Math.min(1, dt * 9);
        g.position.y = Math.sin(Math.max(0, g.rotation.x)) * 0.26;
        marks[i]!.material.opacity = !tide ? 0 : s!.set ? 0.3 : 0.65 + 0.3 * Math.sin(t * 7);
        marks[i]!.material.color.setHex(s?.set ? 0x7ac8e8 : 0xffc34d);
      });
      const a = tide?.arm;
      spout.visible = !!a && a.left < ARM_WARN * 0.3;
      if (a) { spout.position.set(a.at.x, 0, a.at.z); spout.scale.set(1, Math.max(0.05, 1 - a.left / (ARM_WARN * 0.3)), 1); spout.rotation.y = t * 5; }
      const aim = tide && (tide.state === 'aim' || tide.state === 'charge');
      lane.visible = !!aim;
      if (aim) {
        const p = tide!.pos;
        const q = tide!.target;
        const d = Math.hypot(q.x - p.x, q.z - p.z) + (tide!.state === 'aim' ? 2 : 0);
        const ry = Math.atan2(q.x - p.x, q.z - p.z);
        lane.scale.set(SLAM_WIDTH * 2, d, 1);
        lane.rotation.set(-Math.PI / 2, ry, 0, 'YXZ');
        lane.position.set(p.x + (Math.sin(ry) * d) / 2, 0.05, p.z + (Math.cos(ry) * d) / 2);
        lane.material.opacity = 0.18 + 0.14 * Math.sin(t * 20);
      }
    },
    dispose: () => { door.geometry.dispose(); [own, pile, coffin, towers, spirits].forEach(disposeTree); b.dispose(); },
  };
}
