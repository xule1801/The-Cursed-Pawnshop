import * as THREE from 'three';
import { SNATCH_REACH, type FeedRitual } from '../core/feedRitual';
import type { Vec2 } from '../core/types';
import { createHuman, type Actor } from './actors';
import { loft, pivot } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { boneGeometry, mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';

const N = -9.7;
const BUCKET: Vec2 = { x: -4.2, z: -1.7 };
const TANK: Vec2 = { x: 2.4, z: -7.55 };
const FIRE: Vec2 = { x: 4.0, z: -2.4 };
/** Mặt nước trong bể, chỗ đáy bình chạm tới. */
export const TANK_TOP = 0.62;

/** Căn hộ tầng bốn khu tập thể cũ: hành lang có bàn mộc của Mặc đại sư, bên trong sạch bong mà ẩm lạnh, cuối phòng là bể kính sau tấm rèm. */
export function createNhaDaiXoa(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x0a1014);
  scene.fog = new THREE.FogExp2(0x101a1e, 0.03);
  b.block('tile', 0, -0.12, -4.5, 12.4, 0.12, 10.5, { solid: false, tile: 1.6 });
  b.block('stone', 0, -0.14, 3.3, 13.4, 0.12, 5.2, { solid: false, tile: 2 });
  b.wall('wallCold', 'x', N - 0.1, -6.1, 6.1); b.wall('wallCold', 'z', -6.05, N, 6.2); b.wall('wallCold', 'z', 6.05, N, 6.2); b.wall('wallCold', 'x', 0.7, -6.1, 6.1, [[0.5, 1.75]]);
  b.block('ceiling', 0, 3, -4.5, 12.4, 0.1, 10.6, { solid: false });
  // Chân tường sơn xanh kiểu tập thể cũ
  const dado = new THREE.MeshStandardMaterial({ color: 0x2f5a52, roughness: 0.55 });
  const panel = (w: number, x: number, z: number, r: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.15), dado); m.position.set(x, 0.575, z); m.rotation.y = r; m.receiveShadow = true; scene.add(m); };
  panel(12, 0, N + 0.012, 0); panel(10.2, -5.94, -4.55, Math.PI / 2); panel(10.2, 5.94, -4.55, -Math.PI / 2); panel(5.6, -3.2, 0.59, Math.PI); panel(4.5, 3.65, 0.59, Math.PI); panel(5.6, -3.2, 0.81, 0); panel(4.5, 3.65, 0.81, 0);
  // Lan can hành lang và phố đêm bên ngoài
  b.block('stone', 0, 0, 6.05, 12.2, 0.95, 0.16, { solid: true, low: true }); b.block('darkWood', 0, 0.95, 6.05, 12.2, 0.07, 0.24, { solid: false });
  const night = b.plane(tex.cityNight(), 0, 2.2, 14, 34, 13, { rotY: Math.PI, unlit: true, color: 0x6a7c90 }); night.receiveShadow = false;

  // ----- Phòng trong: tường giấy khen, giá giày, bếp, xô đỏ -----
  const praise = tex.praise();
  for (let i = 0; i < 12; i++) { const p = b.plane(praise, -5.93, 1.42 + Math.floor(i / 6) * 0.48, -5.1 + (i % 6) * 0.6, 0.52, 0.38, { rotY: Math.PI / 2 }); p.rotation.z = Math.sin(i * 7) * 0.035; }
  b.block('darkWood', 5.62, 0, -5.6, 0.72, 0.9, 1.5, { solid: true, low: true }); b.block('redWood', 5.62, 0.9, -5.6, 0.8, 0.05, 1.6, { solid: false });
  { const f = b.plane(tex.familyPhoto(), 5.93, 1.55, -5.6, 0.72, 0.54, { rotY: -Math.PI / 2 }); f.renderOrder = 0; }
  b.block('redWood', 5.58, 0, -0.2, 0.74, 0.44, 1.5, { solid: true, low: true });
  const red = new THREE.MeshStandardMaterial({ color: 0xa8161c, roughness: 0.22 });
  for (const z of [-0.37, -0.11]) { const g = loft([[-0.13, 0.03, 0.035], [-0.06, 0.042, 0.04], [0.05, 0.05, 0.028], [0.13, 0.03, 0.016], [0.145, 0.003, 0.003]], { rows: 20, seg: 24 }); g.rotateX(Math.PI / 2); g.rotateX(0.3); g.rotateY(-Math.PI / 2); g.translate(5.45, 0.53, z); const h = new THREE.CylinderGeometry(0.016, 0.009, 0.11, 10); h.translate(5.56, 0.5, z); for (const q of [g, h]) { const m = new THREE.Mesh(q, red); m.castShadow = true; scene.add(m); } }
  // Váy hoa treo trên móc
  { const g = loft([[-0.95, 0.3, 0.08], [-0.5, 0.21, 0.07], [-0.16, 0.14, 0.055], [-0.02, 0.18, 0.05], [0.04, 0.08, 0.03]], { rows: 40, seg: 60, fold: (q, y) => 0.018 * Math.sin(q * 8) * Math.max(0, -y) }); g.rotateY(Math.PI / 2); g.translate(5.86, 1.95, -1.75); b.add('pink', g); b.cylinder('steel', 5.88, 2.0, -1.75, 0.01, 0.01, 0.12, false, 6); }
  b.block('stone', -4.75, 0, -9.3, 2.5, 0.84, 0.75, { solid: true }); b.block('tile', -4.75, 0.84, -9.3, 2.56, 0.05, 0.8, { solid: false }); b.block('steel', -4.4, 0.89, -9.3, 0.7, 0.09, 0.5, { solid: false });
  { const g = loft([[0, 0.17, 0.17], [0.02, 0.19, 0.19], [0.19, 0.19, 0.19], [0.2, 0.205, 0.205], [0.205, 0.17, 0.17]], { rows: 20, seg: 40 }); g.translate(-4.4, 0.98, -9.3); b.add('steel', g); }
  b.block('white', -5.55, 0, -8.5, 0.85, 1.75, 0.8, { solid: true });
  const bucketMat = new THREE.MeshStandardMaterial({ color: 0xb01c18, roughness: 0.35, side: THREE.DoubleSide });
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xd6cdb4, roughness: 0.5 });
  const bin = pivot(scene, -4.75, 0, -1.7);
  { const m = new THREE.Mesh(loft([[0, 0.19, 0.19], [0.42, 0.26, 0.26], [0.44, 0.275, 0.275], [0.45, 0.255, 0.255], [0.2, 0.225, 0.225]], { rows: 20, seg: 44 }), bucketMat); m.castShadow = true; bin.add(m); for (let i = 0; i < 6; i++) { const q = new THREE.Mesh(boneGeometry(0.42, 0.018), boneMat); q.position.set(Math.sin(i * 2.1) * 0.12, 0.36 + (i % 3) * 0.05, Math.cos(i * 2.1) * 0.12); q.rotation.set(Math.sin(i) * 0.4, i, 0.35 * Math.cos(i * 3)); q.castShadow = true; bin.add(q); } }
  b.walls.push({ minX: -5.02, maxX: -4.55, minZ: -1.95, maxZ: -1.45, low: true });

  // ----- Bể kính và tấm rèm -----
  b.block('darkWood', 2.4, 0, -8.95, 2.3, 0.4, 1.1, { solid: true, low: false });
  const glass = new THREE.MeshStandardMaterial({ color: 0x8fd0c8, transparent: true, opacity: 0.2, roughness: 0.04, metalness: 0.2, depthWrite: false, side: THREE.DoubleSide });
  const water = new THREE.MeshStandardMaterial({ color: 0x1c5a58, transparent: true, opacity: 0.62, roughness: 0.05, metalness: 0.3, emissive: 0x0c4844, emissiveIntensity: 0.9, depthWrite: false });
  const box = (w: number, h: number, d: number, y: number, m: THREE.Material) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(2.4, y, -8.95); scene.add(q); return q; };
  box(2.12, 0.62, 0.96, 0.72, glass); box(2.06, 0.3, 0.9, 0.56, water);
  for (const x of [1.34, 3.46]) for (const z of [-9.42, -8.48]) b.block('steel', x, 0.4, z, 0.035, 0.64, 0.035, { solid: false }); for (const z of [-9.42, -8.48]) b.block('steel', 2.4, 1.03, z, 2.15, 0.03, 0.035, { solid: false });
  const curtainMat = new THREE.MeshStandardMaterial({ color: 0x4c5f7a, roughness: 0.95, side: THREE.DoubleSide });
  const curtain = pivot(scene, 1.0, 0, -8.25);
  { const g = new THREE.PlaneGeometry(2.8, 2.35, 140, 6); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setZ(i, 0.05 * Math.sin(p.getX(i) * 19) + 0.02 * Math.sin(p.getX(i) * 43)); g.computeVertexNormals(); g.translate(1.4, 1.35, 0); const m = new THREE.Mesh(g, curtainMat); m.castShadow = true; curtain.add(m); }
  b.block('brass', 2.4, 2.55, -8.25, 3.0, 0.035, 0.035, { solid: false });
  // Chậu than ở góc phòng
  { const g = loft([[0, 0.16, 0.16], [0.1, 0.3, 0.3], [0.26, 0.36, 0.36], [0.28, 0.33, 0.33], [0.16, 0.24, 0.24]], { rows: 24, seg: 44 }); g.translate(4.75, 0.02, -2.4); b.add('black', g); b.walls.push({ minX: 4.42, maxX: 6, minZ: -2.75, maxZ: -2.05, low: true }); }
  const emberMat = new THREE.MeshBasicMaterial({ color: 0xff5a1c }); const coals = new THREE.Mesh(merged(Array.from({ length: 16 }, (_, i) => { const g = new THREE.IcosahedronGeometry(0.055 + (i % 3) * 0.015, 0); g.translate(4.75 + Math.sin(i * 2.4) * 0.17 * ((i % 4) / 3), 0.2 + (i % 3) * 0.025, -2.4 + Math.cos(i * 2.4) * 0.17 * ((i % 4) / 3)); return g; })), emberMat); scene.add(coals);
  const flames = Array.from({ length: 5 }, (_, i) => { const g = new THREE.SphereGeometry(0.075, 12, 10); g.scale(1, 2.1, 1); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffa030 : 0xff6a20, transparent: true, opacity: 0.75, depthWrite: false })); m.position.set(4.75 + Math.sin(i * 1.3) * 0.12, 0.35, -2.4 + Math.cos(i * 1.3) * 0.12); scene.add(m); return m; });
  // Vệt nước bò ngược về phía bể
  const trail = b.plane(tex.ripples(), 1.7, 0.012, -4.6, 0.9, 6.2, { rotX: -Math.PI / 2, transparent: true, opacity: 0.34, color: 0x7aa4a8 });
  const seen = new THREE.Mesh(merged(Array.from({ length: 9 }, (_, i) => { const x = 1.7 + Math.sin(i * 2) * 0.25; return taperTube([v3(x, 0.02, -2.2 - i * 0.42), v3(x + 0.13 * Math.sin(i), 0.03, -2.9 - i * 0.42), v3(x - 0.12, 0.02, -3.7 - i * 0.42)], (k) => 0.012 * (1 - k * 0.7), 22, 5); })), new THREE.MeshBasicMaterial({ color: 0x74ffd8, transparent: true, opacity: 0, depthWrite: false })); scene.add(seen);

  // ----- Hành lang: bàn mộc, xe đạp, chậu cây -----
  b.block('darkWood', -4.45, 0.72, 3.0, 2.2, 0.09, 0.9, { solid: true, low: true }); for (const x of [-5.4, -3.5]) for (const z of [2.65, 3.35]) b.block('darkWood', x, 0, z, 0.1, 0.72, 0.1, { solid: false });
  const sword = new THREE.Group(); sword.position.set(-4.0, 0.84, 3.05); sword.rotation.y = 1.25; scene.add(sword);
  const makeSword = (o: THREE.Group) => { const add = (g: THREE.BufferGeometry, m: THREE.Material) => { const q = new THREE.Mesh(g, m); q.castShadow = true; o.add(q); }; const blade = loft([[0, 0.027, 0.009], [0.5, 0.023, 0.008], [0.62, 0.015, 0.006], [0.69, 0.002, 0.002]], { rows: 20, seg: 20 }); blade.rotateX(Math.PI / 2); add(blade, b.mats.redWood); const guard = new THREE.BoxGeometry(0.13, 0.03, 0.03); add(guard, b.mats.brass); const grip = new THREE.CylinderGeometry(0.015, 0.018, 0.17, 12); grip.rotateX(Math.PI / 2); grip.translate(0, 0, -0.095); add(grip, b.mats.darkWood); };
  makeSword(sword);
  for (let i = 0; i < 7; i++) b.block(i % 2 ? 'redWood' : 'floorWood', -5.2 + i * 0.13, 0.81, 2.85 + (i % 3) * 0.1, 0.1, 0.05 + (i % 3) * 0.03, 0.34, { solid: false, rotY: i * 0.4 }); for (let i = 0; i < 22; i++) { const g = new THREE.TorusGeometry(0.035, 0.006, 5, 12, 4.4); g.rotateX(i); g.translate(-4.4 + Math.sin(i * 3) * 0.8, 0.02 + (i % 2) * 0.01, 3.5 + Math.cos(i * 5) * 0.35); b.add('floorWood', g); }
  { const spoke = (x: number) => { const t = new THREE.TorusGeometry(0.32, 0.02, 10, 40); t.translate(x, 0.33, 5.62); b.add('black', t); for (let i = 0; i < 8; i++) { const g = new THREE.CylinderGeometry(0.004, 0.004, 0.62, 5); g.rotateZ((i / 8) * Math.PI); g.translate(x, 0.33, 5.62); b.add('steel', g); } }; spoke(-3.4); spoke(-2.35); for (const [p, q] of [[v3(-3.4, 0.33, 5.62), v3(-3.15, 0.85, 5.62)], [v3(-3.15, 0.8, 5.62), v3(-2.75, 0.32, 5.62)], [v3(-2.75, 0.32, 5.62), v3(-2.5, 0.78, 5.62)], [v3(-3.12, 0.74, 5.62), v3(-2.5, 0.76, 5.62)], [v3(-2.35, 0.33, 5.62), v3(-2.52, 0.95, 5.62)], [v3(-2.7, 0.97, 5.62), v3(-2.36, 0.95, 5.62)]] as const) b.add('ceramic', taperTube([p, p.clone().lerp(q, 0.5), q], () => 0.017, 8, 8)); b.block('black', -3.15, 0.86, 5.62, 0.24, 0.05, 0.13, { solid: false }); b.walls.push({ minX: -3.8, maxX: -1.95, minZ: 5.35, maxZ: 6, low: true }); }
  for (const x of [3.2, 4.4, 5.3]) { const g = loft([[0, 0.12, 0.12], [0.24, 0.17, 0.17], [0.26, 0.15, 0.15]], { rows: 10, seg: 24 }); g.translate(x, 0, 5.65); b.add('mud', g); for (let i = 0; i < 6; i++) b.add('leaf', taperTube([v3(x, 0.22, 5.65), v3(x + Math.sin(i) * 0.12, 0.5, 5.65 + Math.cos(i) * 0.1), v3(x + Math.sin(i) * 0.3, 0.52 + (i % 3) * 0.1, 5.65 + Math.cos(i) * 0.2)], (k) => 0.018 * (1 - k * 0.8), 10, 5)); } b.walls.push({ minX: 2.95, maxX: 6, minZ: 5.4, maxZ: 6, low: true });
  // Cửa ra vào
  const gate = new THREE.Group(); gate.position.set(0.5, 0, 0.7); gate.visible = false; scene.add(gate); { const m = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.24, 0.06), b.mats.ceramic); m.position.y = 1.12; m.castShadow = true; gate.add(m); const h = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), b.mats.brass); h.position.set(0.7, 1.05, -0.06); gate.add(h); }

  // ----- Nghi thức -----
  let man: Actor | null = null;
  const bone = () => { const m = new THREE.Mesh(boneGeometry(0.4, 0.022), new THREE.MeshStandardMaterial({ color: 0xe6dcc0, roughness: 0.45, emissive: 0x3a6a5c, emissiveIntensity: 0.6 })); m.rotation.z = Math.PI / 2; m.visible = false; m.castShadow = true; scene.add(m); return m; };
  const carried = bone(); const held = bone();
  const blade = new THREE.Group(); makeSword(blade); blade.visible = false; scene.add(blade);
  const ring = new THREE.RingGeometry(0.62, 0.72, 48);
  const manRing = mark(scene, ring, 0x70ffcc); const fireRing = mark(scene, new THREE.RingGeometry(1.2, 1.3, 56), 0xffa040, FIRE); const jarRing = mark(scene, new THREE.RingGeometry(0.9, 1.0, 56), 0xff5040, TANK);
  const gazeMat = new THREE.MeshBasicMaterial({ color: 0x9affea, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const cone = new THREE.Mesh(new THREE.CircleGeometry(8, 48, -Math.PI / 2 - 1.1, 2.2), gazeMat); cone.rotation.x = -Math.PI / 2; cone.position.set(2.4, 0.03, -8.4); scene.add(cone);

  scene.add(new THREE.HemisphereLight(0xb8d0d0, 0x2c3632, 2.5));
  const lights = [b.light(0x70d8cc, 17, 10, 2.4, 2.5, -7.0), b.light(0xd8e4d8, 22, 11, -3.0, 2.8, -5.4), b.light(0xff9050, 16, 8, 4.4, 1.2, -2.4), b.light(0xffc078, 22, 12, -2.8, 2.7, 3.2), b.light(0xa8c0d8, 15, 10, 3.4, 2.8, 3.2)].map((l, i) => ({ l, p: l.intensity, k: i * 1.7 }));

  b.interactables.push(
    { id: 'bang-khen', pos: { x: -5.2, z: -3.7 }, radius: 0.8, label: 'Bức tường đầy giấy khen' },
    { id: 'giay-do', pos: { x: 4.75, z: -0.3 }, radius: 0.7, label: 'Đôi giày cao gót đỏ' },
    { id: 'noi-canh', pos: { x: -4.4, z: -8.4 }, radius: 0.7, label: 'Nồi canh còn ấm' },
    { id: 'xo-do', pos: { x: -4.0, z: -1.7 }, radius: 0.7, label: 'Cái xô đỏ đựng cá' },
    { id: 'vet-nuoc', pos: { x: 1.7, z: -4.4 }, radius: 0.8, label: 'Vệt nước chảy ngược', needsAmNhan: true },
    { id: 'ban-moc', pos: { x: -3.9, z: 3.95 }, radius: 0.75, label: 'Bàn mộc của Mặc đại sư' },
    { id: 'tam-rem', pos: { x: 2.4, z: -7.4 }, radius: 0.75, label: 'Kéo tấm rèm' },
    { id: 'dai-xoa', pos: { x: 2.9, z: 2.6 }, radius: 0.65, label: 'Nói chuyện với Đại Xỏa' },
    { id: 'mac-dai-su', pos: { x: -1.8, z: 3.1 }, radius: 0.65, label: 'Nói chuyện với Mặc đại sư' },
    { id: 'cua-ra', pos: { x: 0.6, z: 5.1 }, radius: 0.7, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let broken = false; let open = 0; let opened = false; let ritual: FeedRitual | null = null; let me: Vec2 = { x: 0, z: 0 }; let yaw = 0; let last: Vec2 = BUCKET; let burst = 0; let burnt = 0;
  const ahead = (o: THREE.Object3D, p: Vec2, y: number, h: number, d: number) => { o.position.set(p.x + Math.sin(y) * d, h, p.z + Math.cos(y) * d); o.rotation.y = y; };
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.5, z: 4.5 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -5.95, maxX: 5.95, minZ: N, maxZ: 0.6 },
    door: { minX: -0.4, maxX: 1.4, minZ: 0.6, maxZ: 0.8 }, lair: { x: 2.4, z: -8.95 },
    enemySpawn: { x: 1.6, z: -6.6 }, fightStart: { x: 0.2, z: -1.6 },
    feed: { bucket: BUCKET, tank: TANK, fire: FIRE },
    patrols: [],
    people: [
      { id: 'dai-xoa', outfit: 'dai-xoa', pos: { x: 3.4, z: 2.2 }, yaw: -0.8 },
      { id: 'mac-dai-su', outfit: 'mac-dai-su', pos: { x: -2.4, z: 2.7 }, yaw: 0.9 },
    ],
    theme: 'khu-tap-the', dust: 0x9ac8c0, warm: 0.4,
    intro: 'Nhà của một người đàn ông sống một mình mà không có lấy một hạt bụi. Nền ẩm, lạnh từ dưới gót lên, và sau tấm rèm trong cùng có tiếng ai đang ngân nga.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; if (closed) opened = true; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'ban-moc') sword.visible = false; },
    setDread(v) { dread = v; },
    setFeed(r, at, face) {
      ritual = r; me = at; yaw = face;
      if (r && !man) { man = createHuman('dai-xoa'); scene.add(man.object); }
      if (r && r.burnt !== burnt) { if (r.burnt > burnt) burst = 1; burnt = r.burnt; }
    },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      open += ((opened || broken ? 1 : 0) - open) * Math.min(1, dt * 3);
      curtain.scale.x = 1 - open * 0.8; curtain.position.z = -8.25 + Math.sin(t * 0.8) * 0.012 * (1 + dread * 3);
      const r = ritual;
      water.emissiveIntensity = 0.8 + 0.25 * Math.sin(t * 1.4) + (r?.gaze === 'open' ? 1.6 : 0);
      (trail.material as THREE.MeshStandardMaterial).opacity = 0.28 + eye * 0.3; (seen.material as THREE.MeshBasicMaterial).opacity = broken ? 0 : eye * (0.65 + 0.2 * Math.sin(t * 3)); seen.position.z = -((t * 0.25) % 0.42) * eye;
      if (man) {
        man.object.visible = !!r || broken;
        if (r) {
          const v = Math.hypot(r.man.x - last.x, r.man.z - last.z) / Math.max(dt, 1e-4);
          if (v > 0.05) man.object.rotation.y = Math.atan2(r.man.x - last.x, r.man.z - last.z);
          last = { ...r.man }; man.object.position.set(r.man.x, 0, r.man.z);
          man.animate(dt, { speed: r.state === 'jar' ? 0 : Math.min(1.7, v), state: r.state === 'jar' ? 'tied' : v > 0.05 ? 'walk' : 'idle' });
        } else man.animate(dt, { speed: 0, state: 'tied' });
      }
      carried.visible = !!r?.carrying; held.visible = !!r?.holding; blade.visible = r?.state === 'jar';
      if (r) { ahead(carried, r.man, man!.object.rotation.y, 1.05, 0.33); carried.rotation.z = Math.PI / 2; ahead(held, me, yaw, 1.08, 0.4); held.rotation.z = Math.PI / 2; ahead(blade, { x: me.x - Math.cos(yaw) * 0.22, z: me.z + Math.sin(yaw) * 0.22 }, yaw, 1.05, 0.38); }
      const blink = 0.55 + 0.3 * Math.sin(t * 6);
      if (r) { manRing.position.x = r.man.x; manRing.position.z = r.man.z; }
      manRing.material.opacity = r?.carrying && !r.holding ? (Math.hypot(r.man.x - me.x, r.man.z - me.z) < SNATCH_REACH ? 0.95 : blink) : 0;
      fireRing.material.opacity = r?.holding ? blink : 0; jarRing.material.opacity = r?.state === 'jar' ? (r.gaze === 'shut' ? 0.9 : 0.25) : 0;
      gazeMat.opacity = r ? (r.gaze === 'open' ? 0.26 : r.gaze === 'warn' ? 0.09 + 0.07 * Math.sin(t * 16) : 0) : 0;
      burst = Math.max(0, burst - dt * 0.8);
      emberMat.color.setRGB(1, 0.3 + 0.08 * Math.sin(t * 5), 0.08);
      flames.forEach((m, i) => { m.scale.setScalar((0.55 + burst * 1.9) * (0.8 + 0.3 * Math.sin(t * 9 + i * 2))); m.position.y = 0.33 + burst * 0.3 + 0.04 * Math.sin(t * 11 + i); });
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 2 ? 0.85 + 0.15 * Math.sin(t * 9) + burst * 1.6 : i === 0 ? 0.55 + 0.45 * open + (r?.gaze === 'open' ? 0.8 : 0) : i === 1 && Math.sin(t * 1.9) * Math.sin(t * 7.3) > 0.86 ? 0.45 : 1) * (1 - 0.2 * dread);
    },
    dispose: () => { man?.dispose(); b.dispose(); },
  };
}
