import * as THREE from 'three';
import { RED, BLACK, type RulerRitual } from '../core/rulerRitual';
import type { Vec2 } from '../core/types';
import { createHuman, type Actor } from './actors';
import { loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { boneGeometry, candle, mark, merged, quiet, woodPuppet } from './props';
import * as tex from './textures';

const N = -9.7;
const DOORS: Vec2[] = [{ x: -4.7, z: -8.4 }, { x: 4.7, z: -8.4 }, { x: -4.7, z: -0.6 }, { x: 4.7, z: -0.6 }];
const WARD: Vec2 = { x: 0, z: -4.4 };
const MASTER: Vec2 = { x: 0, z: -8.0 };

/** Phòng khách nhà họ Lâm lúc làm ma: sân trước có cổng và ghế đá, trong nhà phủ khăn trắng, trên nóc tủ cao giấu rối gỗ với gương bát quái. */
export function createNhaHoLam(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x0c0d13);
  scene.fog = new THREE.FogExp2(0x141418, 0.028);
  b.mats.marble.roughness = 0.6; b.block('marble', 0, -0.12, -4.5, 12.4, 0.12, 10.5, { solid: false, tile: 2.4 }); b.block('stone', 0, -0.14, 5, 26, 0.12, 9, { solid: false, tile: 2.2 });
  b.wall('wallWarm', 'x', N - 0.1, -6.1, 6.1); b.wall('wallWarm', 'z', -6.05, N, 0.8); b.wall('wallWarm', 'z', 6.05, N, 0.8); b.wall('wallWarm', 'x', 0.7, -6.1, 6.1, [[0.5, 1.75]]); b.block('ceiling', 0, 3, -4.5, 12.4, 0.1, 10.6, { solid: false });
  // Phào gỗ, chân tường, khăn trắng rủ
  for (const y of [0, 2.86]) { b.block('redWood', 0, y, N + 0.04, 12, 0.14, 0.06, { solid: false }); for (const x of [-5.92, 5.92]) b.block('redWood', x, y, -4.5, 0.06, 0.14, 10.2, { solid: false }); }
  { const drape: THREE.BufferGeometry[] = []; for (let i = 0; i < 8; i++) { const g = loft([[-0.62, 0.03, 0.02], [-0.2, 0.05, 0.03], [0, 0.03, 0.02]], { rows: 14, seg: 18 }); g.translate(-5.25 + i * 1.5, 2.84, N + 0.1); drape.push(g); if (i < 7) { const q = new THREE.TorusGeometry(0.75, 0.05, 8, 26, Math.PI); q.scale(1, 0.4, 0.5); q.rotateX(Math.PI); q.translate(-4.5 + i * 1.5, 2.82, N + 0.1); drape.push(q); } } const m = new THREE.Mesh(merged(drape.map((g) => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; })), new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: 0.95 })); scene.add(m); }

  // ----- Phòng khách: tủ cao, gương bát quái, rối cái -----
  b.block('redWood', 0, 0, -9.3, 2.1, 1.75, 0.72, { solid: true }); b.block('darkWood', 0, 1.75, -9.3, 2.25, 0.07, 0.82, { solid: false }); for (const x of [-0.52, 0.52]) { b.block('darkWood', x, 0.18, -8.93, 0.95, 1.4, 0.025, { solid: false }); b.cylinder('brass', x * 0.18, 0.88, -8.9, 0.022, 0.022, 0.03, false, 12); }
  const disc = b.plane(tex.bagua(), 0, 2.25, -9.28, 0.74, 0.74, { transparent: true }); disc.rotation.x = 0.1; const discMat = disc.material as THREE.MeshStandardMaterial; discMat.emissive.setHex(0xffb060); discMat.emissiveMap = discMat.map; discMat.emissiveIntensity = 0;
  const wood = new THREE.MeshStandardMaterial({ color: 0xb08850, roughness: 0.55 }); const dark = new THREE.MeshStandardMaterial({ color: 0x1c0e08, roughness: 0.5 }); const steel = new THREE.MeshStandardMaterial({ color: 0xc8d0d4, metalness: 0.85, roughness: 0.2 });
  const boss = woodPuppet(wood, dark, steel); boss.object.position.set(0, 1.82, -9.05); boss.object.scale.setScalar(1.25); scene.add(boss.object);
  // Giường nhỏ kê tạm cho Lâm Hàn, gối
  b.block('darkWood', -5.1, 0, -5.6, 1.5, 0.34, 2.3, { solid: true, low: true }); { const g = loft([[-1.08, 0.68, 0.05], [0, 0.72, 0.08], [1.05, 0.69, 0.05]], { rows: 40, seg: 60, square: 5, fold: (q, y) => 0.012 * Math.sin(q * 7 + y * 15) }); g.rotateX(Math.PI / 2); g.translate(-5.1, 0.4, -5.6); b.add('white', g); const p = loft([[-0.2, 0.1, 0.02], [0, 0.32, 0.075], [0.2, 0.1, 0.02]], { rows: 20, seg: 40, square: 4 }); p.rotateX(Math.PI / 2); p.translate(-5.1, 0.52, -6.45); b.add('cloth', p); }
  const nailMat = new THREE.MeshStandardMaterial({ color: 0xd8c4a8, roughness: 0.35, side: THREE.DoubleSide });
  const nailGeo = () => { const g = new THREE.SphereGeometry(0.018, 10, 6, 0, 6.283, 0, 1.1); g.scale(0.8, 0.5, 1.2); return g; };
  scene.add(new THREE.Mesh(merged(Array.from({ length: 40 }, (_, i) => { const g = nailGeo(); g.rotateY(i * 2); g.translate(-5.1 + Math.sin(i * 2.4) * 0.28 * ((i % 7) / 6), 0.59, -6.42 + Math.cos(i * 3.1) * 0.13); return g; })), nailMat));
  // Bàn làm việc với tờ góp vốn
  b.block('darkWood', 5.5, 0, -4.9, 0.85, 0.76, 1.7, { solid: true, low: true }); b.block('redWood', 5.5, 0.76, -4.9, 0.92, 0.04, 1.8, { solid: false }); b.plane(tex.debtNote(), 5.35, 0.806, -4.8, 0.34, 0.46, { rotX: -Math.PI / 2, rotY: -Math.PI / 2 }); b.cylinder('brass', 5.65, 0.8, -5.5, 0.07, 0.09, 0.03, false, 20); b.cylinder('brass', 5.65, 0.83, -5.5, 0.01, 0.01, 0.3, false, 8); { const g = new THREE.SphereGeometry(0.11, 22, 12, 0, 6.283, 0, 1.6); g.translate(5.65, 1.1, -5.5); b.add('ceramic', g); }
  // Bộ ghế dài dựa vách, bàn thờ nhỏ
  b.block('redCloth', -5.45, 0, -2.6, 0.95, 0.42, 1.9, { solid: true, low: true }); b.block('redCloth', -5.8, 0.42, -2.6, 0.26, 0.5, 1.9, { solid: false }); b.block('redCloth', 5.45, 0, -2.6, 0.95, 0.42, 1.6, { solid: true, low: true }); b.block('redCloth', 5.8, 0.42, -2.6, 0.26, 0.5, 1.6, { solid: false });
  b.plane(tex.deadPortrait(), 5.93, 1.75, -6.25, 0.62, 0.8, { rotY: -Math.PI / 2 }); b.block('darkWood', 5.65, 0, -6.25, 0.55, 0.92, 0.95, { solid: true, low: true }); candle(b, 5.6, 0.92, -6.6); candle(b, 5.6, 0.92, -5.9); { const g = loft([[0, 0.05, 0.05], [0.05, 0.08, 0.08], [0.09, 0.085, 0.085]], { rows: 10, seg: 26 }); g.translate(5.55, 0.92, -6.25); b.add('ceramic', g); }
  // Vết chém trên cột ốp gỗ
  b.block('redWood', -2.6, 0, 0.46, 0.34, 2.9, 0.3, { solid: true }); const cuts = b.plane(tex.clawMarks(), -2.6, 1.35, 0.3, 0.33, 0.24, { rotY: Math.PI, transparent: true }); cuts.rotation.z = 0.4;
  // Thảm, dấu chân, đinh gỗ
  const rug = tex.rug(); b.plane(rug, 0, 0.006, -4.4, 4.6, 3.4, { rotX: -Math.PI / 2 });
  const peg = new THREE.MeshBasicMaterial({ color: 0xff6a3a, transparent: true, opacity: 0, depthWrite: false }); const sole = mark(scene, merged([-0.13, 0.13].flatMap((x, i) => { const z = i * 0.22; const a = new THREE.CircleGeometry(0.075, 20); a.scale(0.8, 1.5, 1); a.translate(x, z, 0); const h = new THREE.CircleGeometry(0.05, 16); h.translate(x, z - 0.17, 0); return [a, h]; })), 0x90ffd0, { x: 2.3, z: -2.6 }, 0.014);
  const pegs = new THREE.Mesh(merged([[-0.13, 0], [0.13, -0.22], [-0.13, 0.15], [0.13, -0.06]].map(([x, z]) => { const g = new THREE.ConeGeometry(0.022, 0.32, 8); g.rotateX(Math.PI); g.translate(2.3 + x!, 0.13, -2.6 + z!); return g; })), peg); scene.add(pegs);

  // ----- Sân trước: mắc áo, ghế đá, cổng -----
  b.cylinder('darkWood', -3.9, 0, 1.45, 0.035, 0.045, 1.85, false, 12); b.cylinder('darkWood', -3.9, 0, 1.45, 0.24, 0.26, 0.05, false, 24); for (let i = 0; i < 4; i++) { const g = new THREE.CylinderGeometry(0.012, 0.014, 0.26, 8); g.rotateZ(1); g.translate(0.12, 1.8, 0); g.rotateY(i * 1.571); g.translate(-3.9, 0, 1.45); b.add('darkWood', g); } { const g = loft([[-0.95, 0.27, 0.13], [-0.4, 0.23, 0.12], [-0.05, 0.22, 0.1], [0.04, 0.07, 0.05]], { rows: 40, seg: 60, fold: (q, y) => 0.014 * Math.sin(q * 7) * Math.max(0, -y) }); g.translate(-3.75, 1.72, 1.52); b.add('steel', g); } b.walls.push({ minX: -4.2, maxX: -3.5, minZ: 1.15, maxZ: 1.8, low: true });
  const pouch = new THREE.Group(); pouch.position.set(-3.62, 1.02, 1.72); scene.add(pouch); { const m = new THREE.Mesh(loft([[-0.07, 0.03, 0.02], [-0.03, 0.055, 0.03], [0.03, 0.045, 0.026], [0.045, 0.018, 0.014], [0.07, 0.034, 0.02]], { rows: 20, seg: 26 }), new THREE.MeshStandardMaterial({ color: 0x3a7a94, roughness: 0.8 })); pouch.add(m); }
  b.block('stone', 4.7, 0.36, 3.2, 1.7, 0.12, 0.55, { solid: true, low: true }); for (const x of [4.1, 5.3]) b.block('stone', x, 0, 3.2, 0.24, 0.36, 0.45, { solid: false }); b.plane(tex.copyBook(), 4.45, 0.486, 3.2, 0.3, 0.22, { rotX: -Math.PI / 2, rotY: 0.3 });
  for (const x of [-6.35, 6.35]) b.block('stone', x, 0, 3.6, 0.25, 1.5, 5.7, { solid: true, low: true }); b.block('stone', -3.6, 0, 6.35, 5.4, 1.5, 0.25, { solid: true, low: true }); b.block('stone', 4.1, 0, 6.35, 4.6, 1.5, 0.25, { solid: true, low: true }); b.walls.push({ minX: -1, maxX: 1.9, minZ: 6.1, maxZ: 6.5, low: true });
  for (const x of [-0.85, 1.75]) { b.block('stone', x, 0, 6.35, 0.45, 2.4, 0.45, { solid: false }); const g = new THREE.SphereGeometry(0.17, 20, 14); g.translate(x, 2.55, 6.35); b.add('white', g); } for (let i = 0; i < 8; i++) b.cylinder('black', -0.5 + i * 0.27, 0, 6.35, 0.014, 0.014, 1.9, false, 8);
  for (const [x, z, s] of [[-5.3, 5.2, 1], [5.4, 5.3, 1.1], [-5.5, 3.2, 0.8]] as const) { for (let i = 0; i < 9; i++) { const g = new THREE.IcosahedronGeometry(0.3 * s, 1); g.translate(x + Math.sin(i * 2.4) * 0.3 * s, 0.35 * s + (i % 3) * 0.22 * s, z + Math.cos(i * 2.4) * 0.3 * s); b.add('leaf', g); } b.walls.push({ minX: x - 0.55 * s, maxX: x + 0.55 * s, minZ: z - 0.55 * s, maxZ: z + 0.55 * s, low: true }); }
  b.plane(tex.sign('LÂM GIA', '#2a1810', '#d8b060', 384, 128), 0.5, 2.66, 0.83, 1.7, 0.56);
  const gate = new THREE.Group(); gate.position.set(0.5, 0, 0.7); gate.visible = false; scene.add(gate); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.86, 2.24, 0.06), b.mats.redWood); m.position.set(s * 0.43, 1.12, 0); m.castShadow = true; gate.add(m); const h = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), b.mats.brass); h.position.set(s * 0.08, 1.05, -0.06); gate.add(h); }

  // ----- Nghi thức: Lâm Thần, bầy rối, thước, lỗ rối chui ra -----
  let boy: Actor | null = null;
  const puppets = Array.from({ length: 3 }, () => { const p = woodPuppet(wood, dark, steel); p.object.scale.setScalar(1.35); p.object.visible = false; scene.add(p.object); return p; });
  const under = puppets.map(() => mark(scene, new THREE.RingGeometry(0.34, 0.42, 40), 0xff4030));
  const wardRing = mark(scene, new THREE.RingGeometry(0.6, 0.68, 48), 0xffe0a0, WARD); const masterRing = mark(scene, new THREE.RingGeometry(0.85, 0.95, 48), 0xff5040, MASTER);
  const redMat = new THREE.MeshStandardMaterial({ color: 0xc02a1c, roughness: 0.4, emissive: 0xff2a10, emissiveIntensity: 0 }); const blackMat = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.4, emissive: 0x3a4868, emissiveIntensity: 0 });
  const ruler = new THREE.Group(); ruler.visible = false; scene.add(ruler); { const add = (w: number, h: number, d: number, y: number, m: THREE.Material) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.y = y; q.castShadow = true; ruler.add(q); }; add(0.075, 0.86, 0.016, 0.3, wood); for (let i = 0; i < 8; i++) add(0.079, 0.085, 0.022, -0.06 + i * 0.104, i % 2 ? blackMat : redMat); }
  const dial = new THREE.Group(); dial.visible = false; scene.add(dial); const arcMat = new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: 0.9, depthTest: false, side: THREE.DoubleSide }); const arc = new THREE.Mesh(new THREE.RingGeometry(0.52, 0.6, 60), arcMat); arc.rotation.x = -Math.PI / 2; dial.add(arc);
  const chips = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(i % 2 ? boneGeometry(0.1, 0.012) : new THREE.BoxGeometry(0.07, 0.03, 0.02), wood); m.visible = false; scene.add(m); return m; }); let chipAt: Vec2 | null = null; let chipT = 1; let was: { id: number; at: Vec2 }[] = []; let count = 0;

  scene.add(new THREE.HemisphereLight(0xd0c4b4, 0x302820, 2.0));
  const lights = [b.light(0xffc890, 15, 11, 0, 2.75, -6.4), b.light(0xf0d8b0, 13, 11, -3.8, 2.75, -3.4), b.light(0xffb070, 12, 9, 3.6, 2.4, -4.6), b.light(0xa8b8e0, 21, 12, -2.6, 3.2, 3.6), b.light(0xffd098, 18, 11, 2.8, 2.9, 3.4)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'mong-goi', pos: { x: -4.05, z: -6.2 }, radius: 0.7, label: 'Gối của Lâm Hàn' },
    { id: 'thu-nhan', pos: { x: 4.4, z: 2.4 }, radius: 0.7, label: 'Lá thư bỏ quên trên ghế đá' },
    { id: 'hop-dong', pos: { x: 4.6, z: -4.9 }, radius: 0.7, label: 'Tờ góp vốn' },
    { id: 'vet-dao', pos: { x: -2.6, z: -0.3 }, radius: 0.7, label: 'Vết chém trên cột' },
    { id: 'dinh-go', pos: { x: 2.3, z: -2.6 }, radius: 0.8, label: 'Dấu chân dưới sàn', needsAmNhan: true },
    { id: 'ao-khoac', pos: { x: -3.2, z: 2.3 }, radius: 0.7, label: 'Áo khoác của Lâm Hàn' },
    { id: 'tu-giay', pos: { x: 0, z: -8.2 }, radius: 0.75, label: 'Gỡ gương trên nóc tủ' },
    { id: 'lam-than', pos: { x: 2.4, z: 4.8 }, radius: 0.65, label: 'Nói chuyện với Lâm Thần' },
    { id: 'ba-lam', pos: { x: -2.2, z: 4.9 }, radius: 0.65, label: 'Nói chuyện với bà Lâm' },
    { id: 'kho-dang', pos: { x: -1.6, z: 2.9 }, radius: 0.6, label: 'Nói chuyện với Khổ Đăng' },
    { id: 'luu-kiet', pos: { x: 2.7, z: 1.8 }, radius: 0.6, label: 'Nói chuyện với Lưu Kiệt' },
    { id: 'cua-ra', pos: { x: 0.5, z: 5.4 }, radius: 0.7, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let broken = false; let shut = false; let ritual: RulerRitual | null = null; let me: Vec2 = WARD; let yaw = 0;
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.5, z: 4.6 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -5.95, maxX: 5.95, minZ: N, maxZ: 0.6 },
    door: { minX: -0.4, maxX: 1.4, minZ: 0.6, maxZ: 0.8 }, lair: { x: -2.6, z: -8.6 },
    enemySpawn: { x: 0, z: -6.8 }, fightStart: { x: 0.3, z: -1.3 },
    ruler: { doors: DOORS, ward: WARD, master: MASTER },
    patrols: [],
    people: [
      { id: 'lam-than', outfit: 'lam-than', pos: { x: 3.0, z: 5.1 }, yaw: -2.2 },
      { id: 'ba-lam', outfit: 'ba-lam', pos: { x: -2.8, z: 5.3 }, yaw: 2.2 },
      { id: 'kho-dang', outfit: 'kho-dang', pos: { x: -2.2, z: 2.7 }, yaw: 1.3 },
      { id: 'luu-kiet', outfit: 'luu-kiet', pos: { x: 3.3, z: 1.5 }, yaw: -0.8 },
    ],
    theme: 'nha-ho-lam', dust: 0xe0c8a0, warm: 0.6,
    intro: 'Khăn trắng còn treo, di ảnh còn mới. Trong căn nhà bảy hôm không ai ngủ, tiếng đồng hồ cứ chốc chốc lại bị tiếng móng tay cào lên gỗ chen ngang.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; if (closed) shut = true; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'ao-khoac') pouch.visible = false; },
    setDread(v) { dread = v; },
    setRuler(r, at, face) { ritual = r; me = at; yaw = face; if (r && !boy) { boy = createHuman('lam-than'); boy.object.position.set(WARD.x, 0, WARD.z); scene.add(boy.object); } },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      const r = ritual;
      sole.material.opacity = broken || r ? 0 : eye * 0.85; peg.opacity = broken || r ? 0 : eye * (0.75 + 0.2 * Math.sin(t * 5));
      const master = r?.state === 'master';
      boss.object.visible = !broken; boss.object.rotation.y = master ? Math.sin(t * 9) * 0.35 : Math.sin(t * 0.6) * 0.12; boss.object.scale.setScalar(master ? 1.7 : 1.25); if (master || (shut && r)) boss.walk(t * (master ? 0.8 : 0.3)); boss.object.position.y = master ? 1.0 : 1.82; boss.object.position.z = master ? -8.75 : -9.05;
      discMat.emissiveIntensity = broken ? 0 : master ? 0.6 + 0.4 * Math.sin(t * 7) : dread * 0.25; disc.rotation.z = r ? t * 0.4 : 0;
      if (boy) { boy.object.visible = !!r || broken; const near = r?.puppets.reduce<number>((m, p) => Math.min(m, Math.hypot(p.at.x - WARD.x, p.at.z - WARD.z)), 9) ?? 9; boy.animate(dt, { speed: 0, state: near < 2.2 ? 'guard' : 'idle' }); }
      if (r) { for (const w of was) if (r.broken > count && !r.puppets.some((p) => p.id === w.id)) { chipAt = w.at; chipT = 0; } count = r.broken; was = r.puppets.map((p) => ({ id: p.id, at: { ...p.at } })); }
      puppets.forEach((p, i) => { const q = r?.puppets[i]; p.object.visible = !!q; under[i]!.material.opacity = q ? (r!.red ? 0.95 : 0.4) : 0; if (!q) return; p.walk(t + q.id); p.object.position.x = q.at.x; p.object.position.z = q.at.z; p.object.rotation.y = q.yaw; under[i]!.position.x = q.at.x; under[i]!.position.z = q.at.z; under[i]!.material.color.setHex(r!.red ? 0xff3020 : 0x8890a8); });
      wardRing.material.opacity = r && !master ? 0.4 : 0; masterRing.material.opacity = master ? (r!.red ? 1 : 0.3) : 0;
      chipT += dt; chips.forEach((m, i) => { m.visible = !!chipAt && chipT < 0.8; if (!m.visible) return; const a = i * 2.2; m.position.set(chipAt!.x + Math.sin(a) * chipT * 1.6, Math.max(0.03, 0.45 + chipT * (2.4 - (i % 3) * 0.5) - 6 * chipT * chipT), chipAt!.z + Math.cos(a) * chipT * 1.6); m.rotation.set(chipT * 11, i, chipT * 8); });
      // Thước cầm tay, cung đang chỉ sáng lên; vòng quanh chân đếm ngược tới lúc đổi cung
      ruler.visible = dial.visible = !!r;
      if (r) { const side = 0.24; ruler.position.set(me.x + Math.sin(yaw) * 0.36 - Math.cos(yaw) * side, 0.98, me.z + Math.cos(yaw) * 0.36 + Math.sin(yaw) * side); ruler.rotation.set(0.45, yaw, 0, 'YXZ'); redMat.emissiveIntensity = r.red ? 1.7 : 0.05; blackMat.emissiveIntensity = r.red ? 0 : 0.8; dial.position.set(me.x, 0.05, me.z); arcMat.color.setHex(r.red ? 0xff3020 : 0x707c98); arcMat.opacity = r.red ? 0.95 : 0.5; arc.geometry.setDrawRange(0, Math.max(1, Math.round((r.left / (r.red ? RED : BLACK)) * 60)) * 6); }

      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 1 && Math.sin(t * 2.3) * Math.sin(t * 8.1) > 0.88 ? 0.4 : i === 2 ? 0.9 + 0.1 * Math.sin(t * 8) : 1) * (1 - 0.22 * dread);
    },
    dispose: () => { boy?.dispose(); b.dispose(); },
  };
}
