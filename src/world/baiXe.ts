import * as THREE from 'three';
import type { SmokeRitual } from '../core/smokeRitual';
import type { Vec2 } from '../core/types';
import type { Box } from '../engine/collision';
import { loft } from './body';
import { car } from './duongVang';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';
import { halfFace } from './weddingFiends';

const CAR: Vec2 = { x: 0, z: -6.6 };
const CENTER: Vec2 = { x: 0, z: -3.6 };
const GATES: Vec2[] = [-100, -62, -22, 22, 62, 100].map((d) => { const a = (d * Math.PI) / 180; return { x: CENTER.x + Math.sin(a) * 5.6, z: CENTER.z + Math.cos(a) * 5.6 }; });
const POSTS: Vec2[] = [{ x: -5.6, z: -8.8 }, { x: 5.6, z: -8.8 }];

/** Bãi xe khu tập thể ban đêm: chòi bảo vệ và thanh chắn phía trước, chiếc xe đen nằm chình ình giữa bãi, nhà tập thể sáng lác đác ô cửa. */
export function createBaiXe(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x070a12);
  scene.fog = new THREE.FogExp2(0x0b0f18, 0.024);
  b.mats.rock.roughness = 0.95;
  b.block('rock', 0, -0.1, -1.5, 32, 0.1, 30, { solid: false, tile: 3 });
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) b.block('white', s * 6.2, 0.002, -10.4 + i * 2.7, 2.9, 0.006, 0.09, { solid: false });
  for (const [x, z, w, d] of [[-1.35, -6.6, 0.09, 5.2], [1.35, -6.6, 0.09, 5.2], [0, -9.2, 2.79, 0.09]] as const) b.block('white', x, 0.002, z, w, 0.006, d, { solid: false });

  // ----- Ranh bãi: tường gạch thấp có hàng rào sắt, hai đầu nhà tập thể -----
  const edge = (x0: number, x1: number, z0: number, z1: number) => b.walls.push({ minX: x0, maxX: x1, minZ: z0, maxZ: z1, low: true });
  for (const s of [-1, 1]) { b.block('mud', s * 8.0, 0, -3.7, 0.3, 0.55, 15.6, { solid: false }); for (let i = 0; i < 52; i++) b.cylinder('black', s * 8.0, 0.55, -11.4 + i * 0.3, 0.014, 0.014, 0.95, false, 6); for (const y of [0.75, 1.4]) b.block('black', s * 8.0, y, -3.7, 0.03, 0.04, 15.6, { solid: false }); edge(s < 0 ? -8.4 : 7.8, s < 0 ? -7.8 : 8.4, -11.8, 8.6); }
  b.block('mud', 0, 0, -11.55, 16.3, 0.55, 0.3, { solid: false }); for (let i = 0; i < 54; i++) b.cylinder('black', -7.95 + i * 0.3, 0.55, -11.55, 0.014, 0.014, 0.95, false, 6); for (const y of [0.75, 1.4]) b.block('black', 0, y, -11.55, 16.3, 0.04, 0.03, { solid: false }); edge(-8.4, 8.4, -11.9, -11.4);
  const block = (x: number, z: number, w: number, h: number, rotY: number) => { const m = b.plane(tex.facade(), x, h / 2 - 0.3, z, w, h, { rotY, unlit: true, color: 0xa8a8b0 }); const mat = m.material as THREE.MeshBasicMaterial; if (mat.map) { mat.map.repeat.set(Math.round(w / 6), 1); } };
  block(0, -19, 30, 15, 0); block(-15, -3, 26, 13, Math.PI / 2); block(15, -3, 26, 14, -Math.PI / 2);
  // Hàng xe đạp, xe máy phủ bạt và xe hàng xóm đỗ ngoài rào
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x080c10, roughness: 0.1, metalness: 0.3 });
  for (const [x, z, c, r] of [[-10.6, -7.2, 0x5a6470, 0.05], [10.6, -8, 0x6a5a48, 3.1], [10.4, -2.6, 0x3a4a3e, 0.04], [-10.5, -1.8, 0x70706c, 3.12]] as const) { const k = car(new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, metalness: 0.4 }), b.mats, glassMat); k.position.set(x, 0, z); k.rotation.y = r; k.traverse((q) => { if (q instanceof THREE.Mesh && q.material instanceof THREE.MeshBasicMaterial) q.material.color.multiplyScalar(0.12); }); scene.add(k); }

  // ----- Cột đèn trong bãi: chỗ dụ xe đâm -----
  for (const p of POSTS) { b.cylinder('steel', p.x, 0, p.z, 0.05, 0.08, 4.3, false, 12); b.block('rock', p.x, 0, p.z, 0.42, 0.42, 0.42, { solid: true, low: true }); b.block('steel', p.x * 0.93, 4.22, p.z + 0.3, 0.85, 0.06, 0.08, { solid: false }); const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), new THREE.MeshBasicMaterial({ color: 0xffd8a0 })); lamp.scale.y = 0.6; lamp.position.set(p.x * 0.86, 4.16, p.z + 0.3); scene.add(lamp); }

  // ----- Chiếc xe đen lúc còn đỗ -----
  const parked = new THREE.Group(); parked.position.set(CAR.x, 0, CAR.z); scene.add(parked);
  const shape = car(new THREE.MeshStandardMaterial({ color: 0x14161c, roughness: 0.2, metalness: 0.65 }), b.mats, new THREE.MeshStandardMaterial({ color: 0x0b1014, roughness: 0.08, metalness: 0.4, transparent: true, opacity: 0.72 })); shape.rotation.y = -Math.PI / 2; parked.add(shape); shape.traverse((q) => { if (q instanceof THREE.Mesh && q.material instanceof THREE.MeshBasicMaterial) q.material.color.multiplyScalar(0.3); });
  { const dent = new THREE.Mesh(taperTube([v3(-0.62, 0.86, 1.95), v3(-0.2, 0.83, 1.62), v3(0.1, 0.86, 1.78), v3(0.55, 0.87, 1.4)], () => 0.012, 30, 6), b.mats.black); parked.add(dent);
    // Chăn gối trên ghế lái nhìn qua cửa hé
    const quilt = new THREE.Mesh(loft([[-0.4, 0.28, 0.06], [0, 0.34, 0.12], [0.4, 0.26, 0.06]], { rows: 24, seg: 36, square: 3, fold: (q, y) => 0.014 * Math.sin(q * 7 + y * 18) }), new THREE.MeshStandardMaterial({ color: 0x7a5a6a, roughness: 1 })); quilt.rotation.x = Math.PI / 2; quilt.position.set(0.95, 0.2, 0.05); parked.add(quilt);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.7, 1.0), new THREE.MeshStandardMaterial({ color: 0x14161c, roughness: 0.2, metalness: 0.65 })); flap.position.set(1.12, 0.72, 0.62); flap.rotation.y = 0.75; flap.castShadow = true; parked.add(flap); }
  const carBox: Box = { minX: CAR.x - 1.0, maxX: CAR.x + 1.0, minZ: CAR.z - 2.25, maxZ: CAR.z + 2.25, low: true }; b.walls.push(carBox);
  const radio = new THREE.MeshBasicMaterial({ color: 0x40ff90 }); const dial = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.02), radio); dial.position.set(-0.1, 1.0, 0.75); dial.rotation.y = Math.PI; parked.add(dial);
  // Thẻ nhân viên, tờ giấy bán xe trên bệ
  b.block('paper', -1.55, 0.004, -5.3, 0.16, 0.006, 0.1, { solid: false, rotY: 0.5 }); b.block('stone', -6.9, 0, 0.9, 0.9, 0.5, 0.42, { solid: true, low: true }); b.plane(tex.debtNote(), -6.9, 0.506, 0.9, 0.26, 0.34, { rotX: -Math.PI / 2, rotY: 0.3 });

  // ----- Phía trước: chòi bảo vệ, thanh chắn, thùng đồ nghề -----
  b.block('mud', -4.75, 0, 3.0, 6.1, 0.8, 0.22, { solid: false }); b.block('mud', 4.75, 0, 3.0, 6.1, 0.8, 0.22, { solid: false }); edge(-7.9, -1.7, 2.9, 3.1); edge(1.7, 7.9, 2.9, 3.1); b.block('mud', 0, 0, 8.45, 16.2, 0.8, 0.22, { solid: false }); edge(-8.2, 8.2, 8.3, 8.6);
  for (let i = 0; i < 24; i++) for (const s of [-1, 1]) { if (i > 11) break; const g = new THREE.IcosahedronGeometry(0.3, 1); g.scale(1, 0.75, 0.8); g.rotateY(i); g.translate(s * (1.95 + i * 0.52), 0.95 + (i % 3) * 0.05, 3.0); b.add('leaf', g); }
  b.block('ceramic', -5.7, 0, 5.4, 1.9, 0.95, 1.8, { solid: true }); b.block('white', -5.7, 0.95, 5.4, 1.8, 0.05, 1.7, { solid: false }); for (const [x, z] of [[-6.58, 4.58], [-4.82, 4.58], [-6.58, 6.22], [-4.82, 6.22]] as const) b.block('white', x, 0.95, z, 0.08, 1.3, 0.08, { solid: false }); b.block('ceramic', -5.7, 2.25, 5.4, 2.2, 0.12, 2.1, { solid: false }); b.plane(null, -4.8, 1.6, 5.4, 1.55, 1.2, { rotY: Math.PI / 2, transparent: true, opacity: 0.55, unlit: true, color: 0xffd890 }); b.plane(tex.sign('BẢO VỆ', '#1c3a5a', '#e8e4d8', 256, 96), -4.62, 2.42, 5.4, 1.0, 0.36, { rotY: Math.PI / 2 });
  const boom = new THREE.Group(); boom.position.set(-1.8, 0.95, 3.0); scene.add(boom); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.09, 0.05), i % 2 ? b.mats.white : b.mats.redCloth); m.position.x = 0.2 + i * 0.4; m.castShadow = true; boom.add(m); } b.block('steel', -1.85, 0, 3.0, 0.28, 1.05, 0.28, { solid: false }); b.block('steel', 1.85, 0, 3.0, 0.16, 0.92, 0.16, { solid: false }); boom.rotation.z = 1.25;
  const kit = new THREE.Group(); kit.position.set(-3.6, 0, 6.9); kit.rotation.y = -0.4; scene.add(kit); { const add = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.castShadow = true; kit.add(q); return q; }; add(0.72, 0.36, 0.42, 0, 0.18, 0, b.mats.redCloth); add(0.74, 0.05, 0.44, 0, 0.385, 0, b.mats.black); add(0.3, 0.05, 0.05, 0, 0.45, 0, b.mats.steel); } b.walls.push({ minX: -4.0, maxX: -3.2, minZ: 6.6, maxZ: 7.2, low: true });
  const sticks = new THREE.Group(); kit.add(sticks); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.42, 6), b.mats.redWood); m.position.set(0.42 + i * 0.02, 0.24, 0.1); m.rotation.z = -0.25; sticks.add(m); }
  // Ghế đá, vài chiếc xe đạp dựng rào
  b.block('stone', 5.4, 0.36, 6.6, 1.6, 0.1, 0.5, { solid: true, low: true }); for (const x of [4.85, 5.95]) b.block('stone', x, 0, 6.6, 0.22, 0.36, 0.42, { solid: false });
  for (let i = 0; i < 3; i++) { const list: THREE.BufferGeometry[] = []; for (const z of [-0.5, 0.5]) { const g = new THREE.TorusGeometry(0.31, 0.018, 8, 36); g.rotateY(Math.PI / 2); g.translate(0, 0.33, z); list.push(g); for (let k = 0; k < 6; k++) { const s = new THREE.CylinderGeometry(0.004, 0.004, 0.6, 4); s.rotateX(k * 0.523); s.translate(0, 0.33, z); list.push(s); } } const tube = (p: THREE.Vector3[]) => list.push(taperTube(p, () => 0.018, 8, 6)); tube([v3(0, 0.33, -0.5), v3(0, 0.36, 0.0), v3(0, 0.75, 0.32), v3(0, 0.33, 0.5)]); tube([v3(0, 0.36, 0), v3(0, 0.6, -0.08), v3(0, 0.88, -0.16)]); tube([v3(-0.24, 1.0, 0.24), v3(0, 0.98, 0.32), v3(0.24, 1.0, 0.24)]); tube([v3(0, 0.98, 0.32), v3(0, 0.87, 0.31), v3(0, 0.75, 0.32)]); const seat = new THREE.SphereGeometry(0.1, 14, 10); seat.scale(0.7, 0.35, 1.3); seat.translate(0, 0.9, -0.17); list.push(seat); const g = merged(list.map((q) => { for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; })); g.rotateZ(-0.12); g.translate(7.35 - i * 0.02, 0, 3.95 + i * 0.02); g.translate(-i * 0.42, 0, 0); b.add('black', g); } b.walls.push({ minX: 6.2, maxX: 7.8, minZ: 3.1, maxZ: 4.8, low: true });

  // ----- Dưới gầm xe, nhìn bằng Âm Nhãn -----
  const ghostGlow = mark(scene, new THREE.RingGeometry(0.5, 0.62, 48), 0x90ffd0, { x: 1.7, z: -7.4 });
  let spy: ReturnType<typeof halfFace> | null = null;

  // ----- Nghi thức: nén hương, mặt khói, vòng sáng -----
  const stand = new THREE.Group(); stand.position.set(CENTER.x, 0, CENTER.z); stand.visible = false; scene.add(stand);
  { const bowl = new THREE.Mesh(loft([[0, 0.1, 0.1], [0.04, 0.17, 0.17], [0.14, 0.19, 0.19], [0.17, 0.17, 0.17]], { rows: 16, seg: 30 }), b.mats.brass); bowl.castShadow = true; stand.add(bowl); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.8, 8), b.mats.redWood); s.position.y = 0.52; stand.add(s); }
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffa040 })); tip.position.set(0, 0.94, 0); stand.add(tip);
  const wisp = new THREE.Mesh(taperTube([v3(0, 0.95, 0), v3(0.05, 1.3, 0.02), v3(-0.06, 1.75, 0), v3(0.05, 2.3, -0.04)], (k) => 0.012 + k * 0.035, 34, 8), new THREE.MeshBasicMaterial({ color: 0xffe0b0, transparent: true, opacity: 0.3, depthWrite: false })); stand.add(wisp);
  const reach = mark(scene, new THREE.RingGeometry(3.3, 3.4, 90), 0xffd890, CENTER); const seal = mark(scene, new THREE.RingGeometry(0.75, 0.85, 48), 0xffd060, CENTER);
  // Mỗi mặt: khối khói xám lúc chưa rõ, rồi lộ mặt cô gái hoặc mặt khói đen
  const greyMat = new THREE.MeshBasicMaterial({ color: 0x4a5060, transparent: true, opacity: 0.55, depthWrite: false }); const darkMat = new THREE.MeshStandardMaterial({ color: 0x040406, roughness: 1, emissive: 0x060609 }); const ember = new THREE.MeshBasicMaterial({ color: 0xd83a18 }); const haze = new THREE.MeshBasicMaterial({ color: 0x08080c, transparent: true, opacity: 0.32, depthWrite: false });
  const skull = loft([[-0.2, 0.05, 0.06], [-0.13, 0.12, 0.13], [0, 0.17, 0.18], [0.14, 0.18, 0.19], [0.25, 0.1, 0.11], [0.29, 0.01, 0.01]], { rows: 64, seg: 96, fold: (q, y) => {
    // Hốc mắt, miệng há và sống mũi lõm sâu vào khối khói
    const pit = (a: number, h: number, w: number, tall: number) => Math.exp(-((Math.sin((q - a) / 2) * 2 / w) ** 2) - ((y - h) / tall) ** 2);
    return 0.007 * Math.sin(q * 6 + y * 24) - 0.075 * (pit(0.42, 0.06, 0.2, 0.034) + pit(-0.42, 0.06, 0.2, 0.034)) - 0.085 * pit(0, -0.1, 0.27, 0.05) - 0.025 * pit(0, 0.0, 0.1, 0.02) + 0.014 * pit(0, 0.045, 0.14, 0.03);
  } });
  const puff = new THREE.IcosahedronGeometry(0.22, 2);
  const slots = Array.from({ length: 5 }, () => {
    const g = new THREE.Group(); g.visible = false; scene.add(g);
    const veil = new THREE.Group(); for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(puff, greyMat); veil.add(m); } g.add(veil);
    const bad = new THREE.Group(); bad.add(new THREE.Mesh(skull, darkMat)); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 8), ember); e.position.set(s * 0.06, 0.06, 0.112); bad.add(e); } for (const [k, o] of [[1.09, 0], [1.2, -0.03]] as const) { const h = new THREE.Mesh(skull, haze); h.scale.set(k, k * 1.04, k); h.position.z = o - 0.02; bad.add(h); } bad.scale.setScalar(1.25); g.add(bad);
    return { g, veil, bad, good: null as ReturnType<typeof halfFace> | null, ring: mark(scene, new THREE.RingGeometry(0.4, 0.47, 40), 0xffffff) };
  });

  scene.add(new THREE.HemisphereLight(0x8c9cc0, 0x241f1c, 1.9));
  const lights = [b.light(0xffc888, 30, 15, -4.8, 4.0, -8.2), b.light(0xffc888, 30, 15, 4.8, 4.0, -8.2), b.light(0xffd8a0, 17, 11, -3.6, 2.6, 5.2), b.light(0xa8c0ff, 24, 15, 3.6, 4.2, 1.0), b.light(0xff5030, 9, 7, CAR.x, 1.0, CAR.z + 3)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'dau-xe', pos: { x: 0.9, z: -3.8 }, radius: 0.65, label: 'Đầu xe móp' },
    { id: 'ghe-lai', pos: { x: 1.7, z: -6.0 }, radius: 0.65, label: 'Chăn gối trên ghế lái' },
    { id: 'dai-phat', pos: { x: -1.7, z: -5.6 }, radius: 0.7, label: 'Đài phát thanh tự bật' },
    { id: 'giay-ban', pos: { x: -6.6, z: 0.2 }, radius: 0.75, label: 'Giấy bán xe' },
    { id: 'gam-xe', pos: { x: 1.7, z: -7.6 }, radius: 0.7, label: 'Dưới gầm xe', needsAmNhan: true },
    { id: 'nap-capo', pos: { x: -0.7, z: -3.7 }, radius: 0.6, label: 'Rắc tro nhang xuống gầm xe' },
    { id: 'thung-do', pos: { x: -3.3, z: 6.1 }, radius: 0.7, label: 'Thùng đồ nghề của Hổ Tử' },
    { id: 'lao-dich', pos: { x: 2.4, z: 4.4 }, radius: 0.62, label: 'Nói chuyện với lão Dịch' },
    { id: 'tieu-dich', pos: { x: 3.9, z: 5.6 }, radius: 0.62, label: 'Nói chuyện với Tiểu Dịch' },
    { id: 'vuong-phong', pos: { x: 3.9, z: 0.6 }, radius: 0.62, label: 'Nói chuyện với Vương Phong' },
    { id: 'ho-tu', pos: { x: -1.7, z: 5.6 }, radius: 0.62, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 0.8, z: 7.7 }, radius: 0.7, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let broken = false; let shut = false; let ritual: SmokeRitual | null = null; let me: Vec2 = CENTER; let boomAt = 1.25; let flare = 0; let burns = 3;
  const solid = (on: boolean) => { const i = b.walls.indexOf(carBox); if (on && i < 0) b.walls.push(carBox); else if (!on && i >= 0) b.walls.splice(i, 1); };
  const clear = () => me.x < carBox.minX - 0.4 || me.x > carBox.maxX + 0.4 || me.z < carBox.minZ - 0.4 || me.z > carBox.maxZ + 0.4;
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.6, z: 6.4 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -7.8, maxX: 7.8, minZ: -11.4, maxZ: 2.9 },
    door: { minX: -1.75, maxX: 1.75, minZ: 2.9, maxZ: 3.1 }, lair: CAR,
    enemySpawn: CAR, fightStart: { x: 0, z: 0.6 },
    smoke: { center: CENTER, gates: GATES },
    patrols: [],
    people: [
      { id: 'lao-dich', outfit: 'lao-dich', pos: { x: 2.9, z: 4.0 }, yaw: -0.8 },
      { id: 'tieu-dich', outfit: 'tieu-dich', pos: { x: 4.4, z: 5.3 }, yaw: -1.2 },
      { id: 'vuong-phong', outfit: 'vuong-phong', pos: { x: 4.3, z: 0.1 }, yaw: -2.6 },
      { id: 'ho-tu', outfit: 'ho-tu', pos: { x: -2.2, z: 5.2 }, yaw: 1.0 },
    ],
    theme: 'bai-xe', dust: 0xa8b0c8, warm: 0.35,
    intro: 'Đèn khu tập thể tắt dần từng ô. Giữa bãi, chiếc xe đen bóng loáng nằm một mình, hai bên không ai dám đỗ. Máy đã tắt từ chiều, mà đài trong xe vẫn hát.',
    setAmNhan(on) { eyeOn = on; if (on && !spy) { spy = halfFace(); spy.group.position.set(1.18, 0.24, -7.4); spy.group.rotation.set(0, Math.PI / 2, 1.45); spy.group.scale.setScalar(1.15); scene.add(spy.group); } },
    setDoor(closed) { if (closed) { shut = true; parked.visible = false; solid(false); } else if (shut && !ritual) { shut = false; parked.visible = !broken; solid(!broken); } boomAt = closed ? 0 : 1.25; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'thung-do') sticks.visible = false; },
    setDread(v) { dread = v; },
    setSmoke(r, at) {
      ritual = r; me = at;
      if (r && clear()) solid(true);
      for (const s of slots) if (r && !s.good) { s.good = halfFace(); s.good.group.scale.setScalar(1.55); s.g.add(s.good.group); }
    },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt; flare = Math.max(0, flare - dt * 2);
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      const r = ritual; const see = !shut && !broken ? eye : 0;
      ghostGlow.material.opacity = see * 0.8; if (spy) { spy.group.visible = see > 0.4; spy.blink(1); }
      boom.rotation.z += (boomAt - boom.rotation.z) * Math.min(1, dt * 5);
      radio.color.setHex(Math.sin(t * 5) > -0.2 ? 0x40ff90 : 0x0a3018);
      stand.visible = !!r || broken; if (r && r.burns < burns) { burns = r.burns; flare = 1; }
      tip.scale.setScalar((r ? 0.5 + 0.25 * r.burns : 0.6) * (1 + 0.15 * Math.sin(t * 7))); wisp.rotation.y = t * 0.6; reach.material.opacity = r?.state === 'guard' ? 0.35 + flare * 0.5 : 0; reach.material.color.setHex(flare > 0.05 ? 0xff4020 : 0xffd890); seal.material.opacity = r?.state === 'seal' ? 0.6 + 0.35 * Math.sin(t * 6) : 0;
      slots.forEach((s, n) => {
        const f = r?.faces.find((x) => x.id % slots.length === n); s.g.visible = !!f; s.ring.material.opacity = 0; if (!f) return;
        s.g.position.set(f.at.x, 1.45 + Math.sin(t * 2 + n) * 0.07, f.at.z); s.g.rotation.y = f.shown ? Math.atan2(me.x - f.at.x, me.z - f.at.z) : f.yaw;
        const her = f.kind === 'mich'; s.bad.visible = f.shown && !her; if (s.good) { s.good.group.visible = f.shown && her; s.good.blink(0); }
        s.veil.children.forEach((m, i) => { const a = i * 1.257 + t * 1.6; const back = f.shown ? 0.3 : 0; m.position.set(Math.sin(a) * 0.13, Math.cos(a * 1.3) * 0.13 - back * 0.3, Math.cos(a) * 0.1 - back - (f.shown ? i * 0.08 : 0)); m.scale.setScalar(f.shown ? 0.6 : 1.05); });
        s.ring.position.x = f.at.x; s.ring.position.z = f.at.z; s.ring.material.color.setHex(!f.shown ? 0x8890a0 : her ? 0xa0e8ff : 0xff3a20); s.ring.material.opacity = f.shown ? 0.85 : 0.35;
      });
      for (const [i, x] of lights.entries()) x.l.intensity = i === 4 ? (shut || broken ? 0 : x.p * (0.3 + dread) * (0.7 + 0.3 * Math.sin(t * 3))) : x.p * (i === 0 && Math.sin(t * 2.7) * Math.sin(t * 7.9) > 0.8 ? 0.3 : 1) * (1 - 0.16 * dread);
    },
    dispose: () => { b.dispose(); },
  };
}
