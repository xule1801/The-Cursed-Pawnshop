import * as THREE from 'three';
import { DEALS, LEAVE, type TradeRitual } from '../core/tradeRitual';
import type { Vec2 } from '../core/types';
import { loft, pivot } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';

const N = -9.7;
const PLINTH: Vec2 = { x: 0, z: -6.3 };

/** Bờ đầm sen dưới cầu đá treo kiếm; qua miệng hang nước xoáy là kho vàng của cóc ba chân, giữa hang có bệ đặt giá. */
export function createHangVang(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x0c1218);
  scene.fog = new THREE.FogExp2(0x18170f, 0.028);
  b.block('rock', 0, -0.12, -4.7, 13.4, 0.12, 11.1, { solid: false, tile: 3 }); b.block('dirt', 0, -0.13, 3.6, 13.6, 0.12, 5.9, { solid: false, tile: 2.6 });
  // Vách hang gồ ghề: tường va chạm phẳng, phủ đá lồi lõm phía ngoài
  const rockMap = tex.plaster('#6a5a38', '#1d160a'); if (rockMap) rockMap.repeat.set(3, 1);
  const rockMat = new THREE.MeshStandardMaterial({ roughness: 0.95, side: THREE.DoubleSide, ...(rockMap ? { map: rockMap } : { color: 0x6a5a38 }) });
  const veinMap = tex.goldVein(); const veinMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide, ...(veinMap ? { map: veinMap } : { color: 0xffc050 }) });
  const cliff = (w: number, h: number, x: number, z: number, r: number, seed: number) => {
    const g = new THREE.PlaneGeometry(w, h, Math.round(w * 6), 20); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i); const v = p.getY(i) + h / 2; p.setZ(i, -0.16 + 0.13 * Math.sin(u * 2.3 + seed) * Math.cos(v * 1.9 + seed) + 0.07 * Math.sin(u * 5.1 + v * 3.3) + Math.max(0, v - 2.1) ** 1.7 * 0.62); }
    g.computeVertexNormals();
    for (const [m, off] of [[rockMat, 0], [veinMat, 0.014]] as const) { const q = new THREE.Mesh(off ? g.clone() : g, m); q.position.set(x + Math.sin(r) * off, h / 2, z + Math.cos(r) * off); q.rotation.y = r; q.receiveShadow = !off; scene.add(q); }
  };
  cliff(12.6, 4.4, 0, N + 0.02, 0, 1); cliff(10.8, 4.4, -5.93, -4.5, Math.PI / 2, 2.4); cliff(10.8, 4.4, 5.93, -4.5, -Math.PI / 2, 4.1); cliff(6.0, 4.4, -3.35, 0.55, Math.PI, 5.2); cliff(4.9, 4.4, 3.75, 0.55, Math.PI, 0.6);
  b.walls.push({ minX: -6.3, maxX: 6.3, minZ: -10, maxZ: N, low: false }, { minX: -6.3, maxX: -5.95, minZ: -10, maxZ: 0.8, low: false }, { minX: 5.95, maxX: 6.3, minZ: -10, maxZ: 0.8, low: false }, { minX: -6.3, maxX: -0.375, minZ: 0.6, maxZ: 0.8, low: false }, { minX: 1.375, maxX: 6.3, minZ: 0.6, maxZ: 0.8, low: false });
  { const g = new THREE.SphereGeometry(8, 40, 14, 0, 6.283, 0, 0.9); g.scale(1, 0.42, 1); g.translate(0, 1.05, -4.5); const m = new THREE.Mesh(g, rockMat); scene.add(m); }
  // Miệng hang nhìn từ ngoài: vòm đá
  for (const [r, z, n] of [[1.22, 0.95, 0], [1.36, 1.15, 2.1]] as const) { const g = taperTube(Array.from({ length: 26 }, (_, i) => { const a = -0.42 + (i / 25) * (Math.PI + 0.84); return v3(0.5 - Math.cos(a) * r * (1 + 0.04 * Math.sin(i * 1.7 + n)), 0.92 + Math.sin(a) * (r + 0.22) + 0.04 * Math.sin(i * 2.3 + n), z + 0.05 * Math.sin(i * 1.3 + n)); }), (k) => 0.24 + 0.05 * Math.sin(k * 31 + n) + 0.03 * Math.sin(k * 73), 120, 12); const m = new THREE.Mesh(g, rockMat); m.castShadow = m.receiveShadow = true; scene.add(m); }
  for (const [x, w, y0, h] of [[-4.6, 8, 0, 6.2], [5.6, 8, 0, 6.2], [0.5, 2.4, 2.35, 3.85]] as const) { const g = new THREE.PlaneGeometry(w, h, 34, 20); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setZ(i, 0.12 * Math.sin(p.getX(i) * 2.7 + x) + 0.09 * Math.cos(p.getY(i) * 3.1)); g.computeVertexNormals(); g.translate(x, y0 + h / 2, 0.92); const m = new THREE.Mesh(g, rockMat); m.receiveShadow = true; scene.add(m); }

  // ----- Kho báu: gò tiền dọc vách, rương, cột đá rủ -----
  const gold = new THREE.MeshStandardMaterial({ color: 0xd8a030, roughness: 0.3, metalness: 0.75, emissive: 0x5a3404, emissiveIntensity: 0.7 });
  const heap = (x: number, z: number, r: number, h: number) => { const g = loft([[0, r, r * 0.8], [h * 0.5, r * 0.62, r * 0.5], [h * 0.85, r * 0.26, r * 0.2], [h, 0.01, 0.01]], { rows: 16, seg: 40, fold: (q, y) => 0.03 * Math.sin(q * 9 + y * 30) }); g.translate(x, 0, z); scene.add(new THREE.Mesh(g, gold)); const n = 46; const c = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.052, 0.052, 0.012, 16), gold, n); const o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const k = (i % 11) / 11; const a = i * 2.4; o.position.set(x + Math.sin(a) * r * (1.12 - k), h * k * 0.95 + 0.02, z + Math.cos(a) * r * 0.8 * (1.12 - k)); o.rotation.set(Math.sin(i) * 0.7, i, Math.cos(i * 2) * 0.6); o.updateMatrix(); c.setMatrixAt(i, o.matrix); } c.castShadow = true; scene.add(c); };
  heap(-5.1, -8.8, 0.85, 0.75); heap(5.1, -8.9, 0.9, 0.85); heap(-5.4, -5.6, 0.55, 0.45); heap(5.45, -5.2, 0.5, 0.4); heap(5.35, -0.4, 0.5, 0.42); heap(0, -8.0, 0.55, 0.3);
  b.walls.push({ minX: -6, maxX: -4.3, minZ: N, maxZ: -8.1, low: true }, { minX: 4.25, maxX: 6, minZ: N, maxZ: -8.15, low: true }, { minX: -6, maxX: -4.95, minZ: -6.0, maxZ: -5.2, low: true }, { minX: 5.0, maxX: 6, minZ: -5.6, maxZ: -4.8, low: true }, { minX: 4.9, maxX: 6, minZ: -0.8, maxZ: 0.6, low: true }, { minX: -0.5, maxX: 0.5, minZ: -8.4, maxZ: -7.6, low: true });
  for (const [x, z, h] of [[-3.4, -9.2, 1.4], [3.2, -9.3, 1.1], [-5.6, -2.6, 1.0], [5.5, -7.0, 1.2], [-2.0, -8.9, 0.8], [2.4, -1.2, 0.9], [-4.6, -7.4, 1.0]] as const) { const g = new THREE.ConeGeometry(0.16, h, 9); g.rotateX(Math.PI); g.translate(x, 3.7 - h / 2, z); b.add('rock', g); }
  // Bệ đặt giá
  { const g = loft([[0, 0.5, 0.5], [0.1, 0.5, 0.5], [0.14, 0.36, 0.36], [0.62, 0.32, 0.32], [0.7, 0.46, 0.46], [0.8, 0.47, 0.47], [0.805, 0.01, 0.01]], { rows: 30, seg: 40, square: 5 }); g.translate(0, 0, -7.15); b.add('stone', g); b.walls.push({ minX: -0.5, maxX: 0.5, minZ: -7.6, maxZ: -6.7, low: true }); }
  // Bậc đá chỗ tượng cóc ngồi
  b.block('stone', 0, 0, -9.0, 2.5, 0.3, 1.3, { solid: true, low: false });
  // Dấu chân ba ngón
  { const list: THREE.BufferGeometry[] = []; for (const [x, z, r] of [[-3.5, -3.6, 0.2], [-2.7, -2.7, -0.3], [-3.6, -1.9, 0.1]] as const) for (let i = -1; i <= 1; i++) { const g = new THREE.CircleGeometry(0.17, 20); g.scale(0.55, 1.35, 1); g.translate(0, 0.2, 0); g.rotateZ(i * 0.62 + r); g.rotateX(-Math.PI / 2); g.translate(x, 0.008, z); list.push(g); } const m = new THREE.Mesh(merged(list), new THREE.MeshStandardMaterial({ color: 0x120d06, roughness: 1 })); scene.add(m); for (let i = 0; i < 7; i++) { const g = new THREE.CylinderGeometry(0.05, 0.05, 0.012, 14); g.translate(-3.4 + Math.sin(i * 2) * 0.5, 0.012, -2.8 + Math.cos(i * 2.6) * 0.8); b.add('brass', g); } }
  // Vũng nước trong hang
  const rip = tex.ripples(); const water = new THREE.MeshStandardMaterial({ color: 0x1c4a4c, roughness: 0.06, metalness: 0.4, emissive: 0x0a2a24, emissiveIntensity: 0.8, ...(rip ? { bumpMap: rip, bumpScale: 3 } : {}) });
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.85, 48), water); pool.rotation.x = -Math.PI / 2; pool.position.set(3.3, 0.014, -2.6); scene.add(pool);
  const vision = mark(scene, new THREE.CircleGeometry(0.8, 48), 0xffc040, { x: 3.3, z: -2.6 }, 0.022); const small = new THREE.Mesh(loft([[0, 0.1, 0.13], [0.06, 0.14, 0.17], [0.13, 0.08, 0.1], [0.16, 0.01, 0.01]], { rows: 16, seg: 26 }), new THREE.MeshBasicMaterial({ color: 0xffd860, transparent: true, opacity: 0, depthWrite: false })); small.position.set(3.3, 0.05, -2.6); scene.add(small);

  // ----- Ngoài hang: đầm sen, cầu đá, kiếm treo, mộ cóc, vò rượu -----
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(60, 34), new THREE.MeshStandardMaterial({ color: 0x0c2628, roughness: 0.42, metalness: 0, emissive: 0x04100e, ...(rip ? { bumpMap: rip, bumpScale: 2 } : {}) })); lake.rotation.x = -Math.PI / 2; lake.position.set(0, -0.32, 23.6); scene.add(lake);
  for (let i = 0; i < 46; i++) { const x = -13 + ((i * 7.3) % 26); const z = 7.3 + ((i * 4.7) % 11); const g = new THREE.CircleGeometry(0.42 + (i % 4) * 0.09, 20, 0.2, 5.9); g.rotateX(-Math.PI / 2 + 0.08 * Math.sin(i)); g.translate(x, -0.26 + (i % 5) * 0.06, z); b.add('leaf', g); if (i % 5 === 0) { const f = merged(Array.from({ length: 8 }, (_, k) => { const p = new THREE.SphereGeometry(0.09, 10, 8); p.scale(0.45, 1.5, 0.25); p.translate(0, 0.1, 0.06); p.rotateX(0.5); p.rotateY(k * 0.785); return p; })); f.translate(x + 0.3, 0.35, z); b.add('pink', f); b.cylinder('leaf', x + 0.3, -0.3, z, 0.012, 0.014, 0.65, false, 6); } }
  b.walls.push({ minX: -6.8, maxX: 6.8, minZ: 6.2, maxZ: 6.6, low: true }, { minX: -6.8, maxX: -6.3, minZ: 0.6, maxZ: 6.5, low: true }, { minX: 6.3, maxX: 6.8, minZ: 0.6, maxZ: 6.5, low: true });
  { const list: THREE.BufferGeometry[] = []; for (let i = 0; i < 21; i++) { const a = (i / 20) * Math.PI; const g = new THREE.BoxGeometry(0.7, 0.62, 2.1); g.rotateZ(-a + Math.PI / 2); g.translate(-Math.cos(a) * 4.4, Math.sin(a) * 3.1 + 0.3, 11); list.push(g); } for (let i = 0; i < 24; i++) { const x = -8 + i * 0.7; const g = new THREE.BoxGeometry(0.72, 0.4, 2.3); g.translate(x, 3.9 - Math.abs(x) * 0.13, 11); list.push(g); if (i % 2) for (const s of [-1.05, 1.05]) { const q = new THREE.BoxGeometry(0.14, 0.75, 0.14); q.translate(x, 4.4 - Math.abs(x) * 0.13, 11 + s); list.push(q); } } const m = new THREE.Mesh(merged(list), b.mats.stone); m.castShadow = true; scene.add(m); }
  const blade = pivot(scene, 0, 3.2, 10.0); { const s = new THREE.MeshStandardMaterial({ color: 0x9a7a60, metalness: 0.7, roughness: 0.5, emissive: 0x181008 }); const g = loft([[-1.75, 0.004, 0.004], [-1.55, 0.05, 0.014], [0, 0.075, 0.02]], { rows: 20, seg: 16 }); blade.add(new THREE.Mesh(g, s)); const h = new THREE.BoxGeometry(0.42, 0.07, 0.09); blade.add(new THREE.Mesh(h, s)); const c = new THREE.CylinderGeometry(0.03, 0.03, 0.4, 12); c.translate(0, 0.22, 0); blade.add(new THREE.Mesh(c, s)); }
  // Bia nhỏ dựng lại chuyện thanh kiếm
  b.block('stone', 4.9, 0, 2.0, 0.75, 1.25, 0.24, { solid: true, low: true }); b.plane(tex.sign('KIẾM TRẤN', '#4e4a42', '#c8b890', 256, 128), 4.9, 0.85, 2.13, 0.6, 0.3);
  // Mộ cóc và vò rượu
  { const g = loft([[0, 0.7, 0.55], [0.2, 0.56, 0.44], [0.36, 0.28, 0.2], [0.4, 0.01, 0.01]], { rows: 20, seg: 40, fold: (q, y) => 0.03 * Math.sin(q * 7 + y * 12) }); g.translate(4.7, 0, 5.0); b.add('mud', g); b.block('darkWood', 4.7, 0, 4.42, 0.32, 0.6, 0.05, { solid: false }); b.walls.push({ minX: 4.05, maxX: 5.4, minZ: 4.4, maxZ: 5.6, low: true }); }
  for (const [x, z, k] of [[-5.3, 2.3, 1], [-4.6, 1.9, 0.72]] as const) { const g = loft([[0, 0.2, 0.2], [0.2, 0.36, 0.36], [0.48, 0.36, 0.36], [0.66, 0.17, 0.17], [0.72, 0.2, 0.2], [0.74, 0.19, 0.19]], { rows: 30, seg: 44 }); g.scale(k, k, k); g.translate(x, 0, z); b.add('ceramic', g); const c = new THREE.SphereGeometry(0.21 * k, 24, 12, 0, 6.283, 0, 1.6); c.translate(x, 0.72 * k, z); b.add('redCloth', c); } b.walls.push({ minX: -5.7, maxX: -4.3, minZ: 1.6, maxZ: 2.7, low: true });
  // Tráp ngọc trên chõng tre
  b.block('thatch', -4.9, 0.36, 4.8, 1.7, 0.06, 0.95, { solid: true, low: true }); for (const x of [-5.65, -4.15]) for (const z of [4.4, 5.2]) b.cylinder('thatch', x, 0, z, 0.03, 0.03, 0.38, false, 8);
  const jade = new THREE.MeshStandardMaterial({ color: 0x5ac890, roughness: 0.2, emissive: 0x0e4a2c, emissiveIntensity: 0.7 });
  const pendant = () => { const o = new THREE.Group(); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.02, 12, 26, Math.PI), jade); m.rotation.z = s > 0 ? 0 : Math.PI; m.position.x = s * 0.012; o.add(m); } return o; };
  const casket = new THREE.Group(); casket.position.set(-4.5, 0.42, 4.7); scene.add(casket); { const m = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.24), b.mats.redWood); m.position.y = 0.05; m.castShadow = true; casket.add(m); const p = pendant(); p.rotation.x = -Math.PI / 2; p.position.y = 0.115; casket.add(p); }
  const gate = new THREE.Group(); gate.position.set(0.5, 0, 0.7); gate.visible = false; scene.add(gate); const swirl = new THREE.MeshStandardMaterial({ color: 0x3a8a8c, transparent: true, opacity: 0.72, emissive: 0x0e4a48, side: THREE.DoubleSide, ...(rip ? { bumpMap: rip, bumpScale: 4 } : {}) }); const fall = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48), swirl); fall.position.y = 1.05; gate.add(fall);

  // ----- Nghi thức: giá đặt trên bệ, vòng nhắc, cả hang sáng vàng -----
  const price = pendant(); price.scale.setScalar(2.1); price.position.set(0, 0.96, -7.15); price.visible = false; scene.add(price);
  const plinthRing = mark(scene, new THREE.RingGeometry(0.8, 0.9, 56), 0xffd060, PLINTH); const leaveRing = mark(scene, new THREE.RingGeometry(LEAVE, LEAVE + 0.06, 90), 0x80d0ff, PLINTH);
  const wins = Array.from({ length: DEALS }, (_, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.03, 30), gold); m.rotation.x = Math.PI / 2; m.position.set(-0.4 + i * 0.4, 0.42, -8.3); m.visible = false; scene.add(m); return m; });

  scene.add(new THREE.HemisphereLight(0xe8d4a0, 0x3a2e18, 2.3));
  const lights = [b.light(0xffc050, 26, 11, 0, 2.9, -7.4), b.light(0xffb850, 18, 10, -4.0, 2.4, -3.8), b.light(0xe8c070, 18, 10, 4.2, 2.4, -4.2), b.light(0xa8c8e8, 22, 13, -2.6, 3.6, 4.0), b.light(0x90b8d8, 18, 12, 3.6, 3.4, 4.0)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'vo-ruou', pos: { x: -4.0, z: 3.0 }, radius: 0.75, label: 'Vò rượu ngâm cóc' },
    { id: 'mo-coc', pos: { x: 3.6, z: 4.6 }, radius: 0.75, label: 'Ngôi mộ tám mươi mốt con' },
    { id: 'cau-kiem', pos: { x: 4.6, z: 2.8 }, radius: 0.65, label: 'Bia đá kể chuyện thanh kiếm' },
    { id: 'dau-chan-ba', pos: { x: -3.2, z: -2.8 }, radius: 0.85, label: 'Dấu chân ba ngón' },
    { id: 'guong-dam', pos: { x: 3.2, z: -2.6 }, radius: 0.85, label: 'Bóng dưới vũng nước', needsAmNhan: true },
    { id: 'trap-ngoc', pos: { x: -3.7, z: 4.7 }, radius: 0.65, label: 'Tráp ngọc trên chõng' },
    { id: 'be-da', pos: { x: 0, z: -6.2 }, radius: 0.75, label: 'Đặt tay lên bệ đá' },
    { id: 'lai-tien-sinh', pos: { x: -1.7, z: 3.0 }, radius: 0.65, label: 'Nói chuyện với Lại tiên sinh' },
    { id: 'ba-lai', pos: { x: -1.9, z: 5.2 }, radius: 0.6, label: 'Nói chuyện với bà Lại' },
    { id: 'cua-ra', pos: { x: 0.7, z: 5.4 }, radius: 0.7, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let broken = false; let glowNow = 0; let ritual: TradeRitual | null = null;
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.5, z: 4.6 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -5.95, maxX: 5.95, minZ: N, maxZ: 0.6 },
    door: { minX: -0.4, maxX: 1.4, minZ: 0.6, maxZ: 0.8 }, lair: { x: 0, z: -9.0 },
    enemySpawn: { x: 2.2, z: -6.4 }, fightStart: { x: 0.2, z: -1.4 },
    trade: { plinth: PLINTH },
    patrols: [],
    people: [
      { id: 'lai-tien-sinh', outfit: 'lai-tien-sinh', pos: { x: -2.3, z: 2.7 }, yaw: 1.0 },
      { id: 'ba-lai', outfit: 'ba-lai', pos: { x: -2.6, z: 5.4 }, yaw: 1.6 },
    ],
    theme: 'hang-vang', dust: 0xffd878, warm: 0.75,
    intro: 'Nước đầm rút xuống một quãng, để lộ miệng hang dưới gầm cầu. Bên trong ấm và sáng như có ai đốt đèn, và cứ một lúc lại nghe một tiếng ộp rất trầm.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'trap-ngoc') casket.visible = false; },
    setDread(v) { dread = v; },
    setTrade(r) { ritual = r; },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      const r = ritual; const deal = r?.call?.kind === 'deal';
      glowNow += ((deal ? 1 : 0) - glowNow) * Math.min(1, dt * (deal ? 7 : 4));
      if (rip) { rip.offset.x = Math.sin(t * 0.2) * 0.05; rip.offset.y = t * 0.012; } fall.rotation.z = -t * 1.2; blade.rotation.z = Math.sin(t * 0.7) * 0.04;
      vision.material.opacity = broken ? 0 : eye * 0.5; (small.material as THREE.MeshBasicMaterial).opacity = broken ? 0 : eye * 0.95; small.position.y = 0.05 + Math.abs(Math.sin(t * 2.4)) * 0.12;
      veinMat.opacity = 0.32 + 0.1 * Math.sin(t * 1.1) + glowNow * 0.68; gold.emissiveIntensity = 0.65 + 0.15 * Math.sin(t * 1.7) + glowNow * 2.2;
      price.visible = r?.state === 'haggle'; price.rotation.y = t * 1.3; price.position.y = 0.98 + Math.sin(t * 2) * 0.025;
      wins.forEach((m, i) => { m.visible = !!r && r.deals > i; m.rotation.z = t * 2; });
      const blink = 0.55 + 0.3 * Math.sin(t * 6);
      plinthRing.material.opacity = r ? (r.state === 'offer' ? blink : deal ? 1 : 0.1) : 0; leaveRing.material.opacity = r?.state === 'haggle' ? (deal ? 0 : 0.45) : 0;
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i < 3 ? 0.9 + 0.1 * Math.sin(t * 2 + i) + glowNow * 1.5 : 1) * (1 - 0.2 * dread);
    },
    dispose: () => b.dispose(),
  };
}
