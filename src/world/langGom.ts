import * as THREE from 'three';
import type { KilnRitual } from '../core/kilnRitual';
import { ARM_WARN, BURN_NEED, HEAT_HIGH, HEAT_LOW } from '../core/kilnRitual';
import type { Vec2 } from '../core/types';
import { hand, loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { basinShape, crazedGlaze } from './mirrorFiends';
import { candle, mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';

const KILNS: Vec2[] = [{ x: -4.2, z: -6.5 }, { x: 0, z: -7.4 }, { x: 4.2, z: -6.5 }];
const DOMES: Vec2[] = [{ x: -4.6, z: -8.7 }, { x: 0, z: -9.6 }, { x: 4.6, z: -8.7 }];
const WOOD: Vec2 = { x: 2.5, z: -1.5 };
const STAND: Vec2 = { x: 0, z: -4.5 };

/** Đất nện trộn mảnh gốm. */
const clay = () => tex.canvasTexture(512, 512, (g, w, h, rnd) => { g.fillStyle = '#8a5e3c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { const x = rnd() * w; const y = rnd() * h; const r = 3 + rnd() ** 2 * 60; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, ['rgba(40,24,16,.35)', 'rgba(170,120,78,.3)', 'rgba(20,14,12,.35)'][Math.floor(rnd() * 3)]!); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); } g.strokeStyle = 'rgba(24,14,10,.6)'; for (let i = 0; i < 26; i++) { let x = rnd() * w; let y = rnd() * h; g.lineWidth = 1 + rnd() * 2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rnd() * 60 - 30; y += rnd() * 60 - 30; g.lineTo(x, y); } g.stroke(); } });

/** Làng gốm bên hố vạn người: sân phơi gốm nhà lão thợ phía trước, hố đất trắng; sau nhà ba lò nung vòm đất trát kín cửa. */
export function createLangGom(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x120d12);
  scene.fog = new THREE.FogExp2(0x1e1416, 0.026);
  const m0 = clay(); if (m0) { b.mats.mud.map?.dispose(); b.mats.mud.map = m0; b.mats.mud.color.setHex(0xffffff); } b.mats.dirt.color.setHex(0xb89878);
  b.block('dirt', 0, -0.12, -1, 40, 0.12, 40, { solid: false, tile: 3 });
  for (let i = 0; i < 8; i++) { const g = new THREE.SphereGeometry(6 + (i % 3) * 2, 24, 12); g.scale(1.7, 0.42, 1); g.translate(-24 + i * 7, -0.6, -23 - (i % 2) * 4); b.add('leaf', g); }

  // ----- Ba lò nung -----
  const stone = new THREE.MeshBasicMaterial({ color: 0x1a0c08 }); const doors = DOMES.map((d, i) => {
    const g = loft([[0, 1.55, 1.45], [0.5, 1.6, 1.5], [1.2, 1.38, 1.3], [1.8, 0.92, 0.88], [2.15, 0.42, 0.42], [2.25, 0.3, 0.3], [2.9, 0.25, 0.25], [2.95, 0.29, 0.29], [3.0, 0.24, 0.24]], { rows: 90, seg: 80, fold: (q, y) => 0.03 * Math.sin(q * 5 + i) * Math.sin(y * 4) + 0.014 * Math.sin(y * 42) + 0.01 * Math.sin(q * 19 + y * 9) }); g.translate(d.x, 0, d.z); b.add('mud', g);
    b.walls.push({ minX: d.x - 1.45, maxX: d.x + 1.45, minZ: d.z - 1.4, maxZ: d.z + 1.35, low: false });
    const z = d.z + 1.42; const arch = new THREE.TorusGeometry(0.62, 0.15, 10, 34, Math.PI); arch.translate(d.x, 0.75, z); b.add('mud', arch); for (const s of [-1, 1]) b.block('mud', d.x + s * 0.62, 0, z, 0.28, 0.75, 0.3, { solid: false });
    const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0.5, 0.75); s.absarc(0, 0.75, 0.5, 0, Math.PI, false); const hole = new THREE.Mesh(new THREE.ShapeGeometry(s, 24), stone.clone()); hole.position.set(d.x, 0, z + 0.09); scene.add(hole);
    const plug = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false, curveSegments: 20 }), b.mats.mud); plug.position.set(d.x, 0, z + 0.1); plug.castShadow = true; scene.add(plug);
    const ring = mark(scene, new THREE.RingGeometry(0.5, 0.6, 44), 0xffc060, KILNS[i]!);
    return { hole, plug, ring };
  });
  for (let k = 0; k < 60; k++) { const g = new THREE.TorusGeometry(0.09 + (k % 4) * 0.03, 0.012, 4, 8, 1.3); g.rotateX(-Math.PI / 2); g.rotateY(k); g.translate(Math.sin(k * 2.4) * (1.5 + (k % 9) * 0.5), 0.012, -4.8 + Math.cos(k * 2.4) * (1 + (k % 7) * 0.55)); b.add(k % 3 ? 'mud' : 'white', g); }

  // ----- Tường đất thấp quanh sân lò -----
  for (const s of [-1, 1]) { const g = loft([[-5.6, 0.2, 0.55], [0, 0.18, 0.62], [5.6, 0.2, 0.5]], { rows: 60, seg: 26, square: 4, fold: (q, y) => 0.03 * Math.sin(y * 5 + q * 3) }); g.rotateX(Math.PI / 2); g.translate(s * 6.4, 0.5, -4.9); b.add('mud', g); b.walls.push({ minX: s * 6.4 - 0.3, maxX: s * 6.4 + 0.3, minZ: -11, maxZ: 7.9, low: true }); const f = loft([[-2.6, 0.55, 0.18], [0, 0.62, 0.17], [2.6, 0.55, 0.18]], { rows: 40, seg: 26, square: 4, fold: (q, y) => 0.03 * Math.sin(y * 5 + q * 3) }); f.rotateZ(Math.PI / 2); f.translate(s * 3.75, 0.5, 0.8); b.add('mud', f); b.walls.push({ minX: s > 0 ? 1.1 : -6.7, maxX: s > 0 ? 6.7 : -1.1, minZ: 0.6, maxZ: 1.0, low: true }); }
  b.walls.push({ minX: -6.7, maxX: 6.7, minZ: -11, maxZ: -10.3, low: false }, { minX: -6.7, maxX: 6.7, minZ: 7.4, maxZ: 7.9, low: true });
  for (let i = 0; i < 40; i++) { const x = i < 24 ? -6.4 + i * 0.56 : (i % 2 ? 6.4 : -6.4); const z = i < 24 ? 7.6 : 1.4 + Math.floor((i - 24) / 2) * 0.8; b.cylinder('bark', x, 0, z, 0.03, 0.04, 0.9 + (i % 3) * 0.1, false, 6); } for (const y of [0.4, 0.78]) { for (const s of [-1, 1]) b.add('bark', taperTube([v3(s * 6.4, y, 1.2), v3(s * 6.42, y + 0.03, 4.4), v3(s * 6.4, y, 7.6)], () => 0.022, 10, 6)); b.add('bark', taperTube([v3(-6.4, y, 7.6), v3(0, y + 0.02, 7.62), v3(6.4, y, 7.6)], () => 0.022, 10, 6)); }

  // ----- Đống củi trong sân lò -----
  { const list: THREE.BufferGeometry[] = []; for (let r = 0; r < 5; r++) for (let i = 0; i < 8 - r; i++) { const g = new THREE.CylinderGeometry(0.075, 0.08, 1.1, 9); g.rotateX(Math.PI / 2); g.rotateY((i % 3) * 0.05); g.translate(2.5 - (8 - r) * 0.08 + i * 0.16 + 0.08, 0.08 + r * 0.14, -0.35); list.push(g); } for (const g of list) b.add('bark', g); b.walls.push({ minX: 1.75, maxX: 3.25, minZ: -0.92, maxZ: 0.2, low: true }); }
  const woodRing = mark(scene, new THREE.RingGeometry(0.45, 0.54, 40), 0xffd070, WOOD);

  // ----- Chậu trên bệ đất -----
  b.cylinder('mud', STAND.x, 0, STAND.z, 0.3, 0.38, 0.5, false, 20); b.walls.push({ minX: -0.32, maxX: 0.32, minZ: STAND.z - 0.32, maxZ: STAND.z + 0.32, low: true });
  const glaze = crazedGlaze(); const china = new THREE.MeshStandardMaterial({ roughness: 0.3, side: THREE.DoubleSide, color: glaze ? 0xb4aca0 : 0xa8a298, ...(glaze ? { map: glaze } : {}) }); const basin = new THREE.Mesh(basinShape(0.62), china); basin.position.set(STAND.x, 0.5, STAND.z); basin.castShadow = true; scene.add(basin);
  const log = new THREE.Mesh(merged([0, 1, 2].map((i) => { const g = new THREE.CylinderGeometry(0.045, 0.05, 0.62, 9); g.rotateZ(Math.PI / 2); g.translate(0, i === 2 ? 0.08 : 0, i === 2 ? 0 : (i - 0.5) * 0.1); return g; })), b.mats.bark); log.visible = false; scene.add(log);
  const palms = Array.from({ length: 8 }, (_, i) => { const o = new THREE.Group(); hand(o, new THREE.MeshBasicMaterial({ color: 0x90ffd0, transparent: true, opacity: 0 }), i % 2 ? 1 : -1, 0.1, 1.05); const a = i * 0.785; o.position.set(STAND.x + Math.sin(a) * 0.36, 0.78, STAND.z + Math.cos(a) * 0.36); o.rotation.set(Math.PI - 0.35, a, 0); scene.add(o); const mats: THREE.MeshBasicMaterial[] = []; o.traverse((q) => { if (q instanceof THREE.Mesh) { q.castShadow = false; mats.push(q.material as THREE.MeshBasicMaterial); } }); return { o, mats }; });

  // ----- Lửa, tay khói, thước lửa -----
  const fire = new THREE.Group(); fire.visible = false; scene.add(fire); const tongues = Array.from({ length: 14 }, (_, i) => { const g = new THREE.ConeGeometry(0.09, 0.42, 7); g.translate(0, 0.21, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: i % 3 ? 0xff7a20 : 0xffd060, transparent: true, opacity: 0.85, depthWrite: false })); m.position.set(-0.36 + (i % 7) * 0.12, 0.04, -0.02 + (i % 2) * 0.08); fire.add(m); return m; }); const fireLight = new THREE.PointLight(0xff7a30, 0, 10, 1.7); fireLight.position.set(0, 0.8, 0.7); fire.add(fireLight);
  const smokeMat = new THREE.MeshStandardMaterial({ color: 0x1c171a, roughness: 1, transparent: true, opacity: 0.92, emissive: 0x120608 }); const armO = new THREE.Group(); { const m = new THREE.Mesh(taperTube([v3(0, 0, 0), v3(0.1, 0.5, 0.35), v3(-0.05, 0.95, 0.75), v3(0, 0.75, 1.15)], (k) => 0.16 - 0.09 * k, 40, 12), smokeMat); armO.add(m); const h = new THREE.Group(); h.position.set(0, 0.74, 1.16); h.rotation.x = -0.9; armO.add(h); hand(h, smokeMat, 1, 0.35, 2.3, 0.06); } armO.visible = false; scene.add(armO);
  const gauge = new THREE.Group(); gauge.visible = false; scene.add(gauge); { const bar = (y0: number, y1: number, c: number, z: number, w = 0.13) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, y1 - y0), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.92, depthTest: false })); m.position.set(0, (y0 + y1) / 2, z); m.renderOrder = 5 + z * 100; gauge.add(m); return m; }; bar(-0.03, 1.23, 0x100a08, 0, 0.19); bar(0, 1.2 * HEAT_LOW, 0x35507a, 0.01); bar(1.2 * HEAT_LOW, 1.2 * HEAT_HIGH, 0x3f9a50, 0.011); bar(1.2 * HEAT_HIGH, 1.2, 0xb03020, 0.012); } const needle = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.035), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false })); needle.position.z = 0.03; needle.renderOrder = 9; gauge.add(needle);
  const sparks = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff0c0 }), 40); sparks.visible = false; sparks.frustumCulled = false; scene.add(sparks);

  // ----- Sân trước: chái củi, giàn phơi gốm, hố đất trắng, bàn sổ -----
  for (const [x, z] of [[-5.9, 1.7], [-3.4, 1.7], [-5.9, 3.7], [-3.4, 3.7]] as const) b.cylinder('bark', x, 0, z, 0.06, 0.07, 2.0, true, 9); { const g = new THREE.BoxGeometry(3.2, 0.12, 2.9); g.rotateX(0.16); g.translate(-4.65, 2.1, 2.7); b.add('thatch', g); for (let r = 0; r < 6; r++) for (let i = 0; i < 9; i++) { const c = new THREE.CylinderGeometry(0.065, 0.07, 1.0, 8); c.rotateX(Math.PI / 2); c.translate(-5.55 + i * 0.15, 0.08 + r * 0.125, 2.15); b.add('bark', c); } b.walls.push({ minX: -5.75, maxX: -4.2, minZ: 1.55, maxZ: 2.7, low: true }); }
  const bundle = new THREE.Group(); bundle.position.set(-3.85, 0, 2.6); scene.add(bundle); { const m = new THREE.Mesh(merged(Array.from({ length: 9 }, (_, i) => { const g = new THREE.CylinderGeometry(0.035, 0.04, 0.75, 8); g.rotateZ(0.06 * (i % 3)); g.translate(Math.sin(i * 2.4) * 0.09, 0.38, Math.cos(i * 2.4) * 0.09); return g; })), new THREE.MeshStandardMaterial({ color: 0xa06a3a, roughness: 0.9 })); m.castShadow = true; const r = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.014, 8, 26), b.mats.redCloth); r.rotation.x = Math.PI / 2; r.position.y = 0.42; bundle.add(m, r); }
  for (const y of [0.45, 0.95, 1.45]) { b.block('darkWood', -5.75, y, 5.6, 0.5, 0.05, 2.6, { solid: false }); for (let i = 0; i < 7; i++) { const g = new THREE.LatheGeometry([[0, 0], [0.06, 0], [0.09 + (i % 3) * 0.02, 0.1], [0.07, 0.2 + (i % 2) * 0.05], [0.045, 0.24 + (i % 2) * 0.05], [0.06, 0.27 + (i % 2) * 0.05]].map(([x, v]) => new THREE.Vector2(x, v)), 20); g.translate(-5.75, y + 0.05, 4.5 + i * 0.37); b.add(i % 4 === 1 ? 'white' : 'mud', g); } } for (const z of [4.35, 6.85]) b.block('darkWood', -5.75, 0, z, 0.5, 1.5, 0.06, { solid: false }); b.walls.push({ minX: -6.05, maxX: -5.45, minZ: 4.3, maxZ: 6.9, low: true });
  { const pit = new THREE.CircleGeometry(1.15, 44); pit.rotateX(-Math.PI / 2); pit.translate(4.7, 0.012, 3.0); b.add('white', pit); for (let i = 0; i < 24; i++) { const a = i * 0.262; const s = 0.13 + (i % 4) * 0.04; const g = new THREE.DodecahedronGeometry(s, 1); g.scale(1.3, 0.6, 1); g.rotateY(i); g.translate(4.7 + Math.sin(a) * 1.18, 0.05, 3.0 + Math.cos(a) * 1.18); b.add(i % 3 ? 'white' : 'dirt', g); } const st = loft([[0, 0.3, 0.07], [0.7, 0.29, 0.065], [0.85, 0.2, 0.05], [0.9, 0.05, 0.03]], { rows: 20, seg: 40, square: 4 }); st.rotateZ(0.09); st.translate(5.3, 0, 1.75); b.add('stone', st); b.walls.push({ minX: 3.95, maxX: 5.95, minZ: 1.5, maxZ: 3.9, low: true }); }
  b.block('darkWood', 2.9, 0, 6.2, 1.1, 0.7, 0.6, { solid: true, low: true }); b.block('paper', 2.85, 0.7, 6.18, 0.34, 0.03, 0.26, { solid: false, rotY: 0.15 }); b.block('redCloth', 2.85, 0.695, 6.18, 0.37, 0.012, 0.29, { solid: false, rotY: 0.15 }); candle(b, 3.25, 0.7, 6.1, 0.12);
  b.block('stone', -1.95, 0, 6.35, 0.75, 0.45, 0.45, { solid: true, low: true }); for (const x of [-2.08, -1.82]) { const g = loft([[-0.09, 0.03, 0.022], [-0.05, 0.048, 0.036], [0, 0.05, 0.04], [0.05, 0.048, 0.036], [0.09, 0.03, 0.022]], { rows: 14, seg: 18, square: 3 }); g.rotateZ(Math.PI / 2); g.rotateY(0.3); g.translate(x, 0.49, 6.33); b.add('brass', g); } { const g = new THREE.CircleGeometry(0.09, 18); g.rotateX(-Math.PI / 2); g.translate(-1.72, 0.456, 6.42); b.add('white', g); }
  const gate = new THREE.Mesh(merged(Array.from({ length: 7 }, (_, i) => { const g = new THREE.BoxGeometry(0.28, 1.5 + (i % 2) * 0.1, 0.05); g.translate(-0.93 + i * 0.31, 0.78, 0); return g; }).concat([0.4, 1.15].map((y) => { const g = new THREE.BoxGeometry(2.15, 0.1, 0.07); g.translate(0, y, 0.04); return g; }))), b.mats.darkWood); gate.position.set(0, 0, 0.8); gate.castShadow = true; gate.visible = false; scene.add(gate);

  scene.add(new THREE.HemisphereLight(0xc0a8b0, 0x3a2a20, 1.75)); const moon = new THREE.DirectionalLight(0xa8b0d8, 1.1); moon.position.set(5, 11, 4); scene.add(moon);
  const lights = [b.light(0xffa860, 17, 13, 0, 3.0, -3.6), b.light(0xffb878, 16, 13, 0, 3.8, -6.6), b.light(0xffc080, 17, 10, 2.4, 1.8, 5.2), b.light(0xffb070, 14, 9, -3.2, 1.9, 4.4)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'vang-doi', pos: { x: -1.9, z: 5.6 }, radius: 0.65, label: 'Hai thỏi vàng giống hệt' },
    { id: 'so-no', pos: { x: 2.8, z: 5.4 }, radius: 0.65, label: 'Sổ của Viên tiên sư' },
    { id: 'chai-cui', pos: { x: -3.6, z: 3.3 }, radius: 0.55, label: 'Bó củi thông khô' },
    { id: 'dat-trang', pos: { x: 3.4, z: 3.0 }, radius: 0.65, label: 'Hố đất trắng' },
    { id: 'ba-lo', pos: { x: -2.4, z: -6.6 }, radius: 0.75, label: 'Ba lò nung trát kín cửa' },
    { id: 'tieng-goi', pos: { x: 1.5, z: -4.7 }, radius: 0.8, label: 'Tiếng gọi trong lòng chậu', needsAmNhan: true },
    { id: 'cai-chau', pos: { x: -0.1, z: -3.6 }, radius: 0.65, label: 'Thả đồng xu vào chậu' },
    { id: 'dai-tru', pos: { x: 1.4, z: 2.3 }, radius: 0.6, label: 'Nói chuyện với Đại Trụ' },
    { id: 'lao-gom', pos: { x: -3.8, z: 5.2 }, radius: 0.6, label: 'Nói chuyện với lão thợ gốm' },
    { id: 'ho-tu', pos: { x: -1.4, z: 2.3 }, radius: 0.6, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 0.4, z: 6.7 }, radius: 0.65, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let broken = false; let ritual: KilnRitual | null = null; let me: Vec2 = { x: 0, z: 0 }; let yaw = 0; let lit = -1; let freed = 0; let fighting = false; const o3 = new THREE.Object3D();
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.4, z: 5.6 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -6.1, maxX: 6.1, minZ: -10.3, maxZ: 0.6 },
    door: { minX: -1.1, maxX: 1.1, minZ: 0.62, maxZ: 1.0 }, lair: { x: 0, z: -5.2 },
    enemySpawn: { x: 0, z: -5.9 }, fightStart: { x: -0.4, z: -1.0 },
    kiln: { kilns: KILNS, wood: WOOD },
    patrols: [],
    people: [
      { id: 'dai-tru', outfit: 'dai-tru', pos: { x: 1.9, z: 1.75 }, yaw: -0.5 },
      { id: 'lao-gom', outfit: 'lao-gom', pos: { x: -4.5, z: 5.3 }, yaw: 1.5 },
      { id: 'ho-tu', outfit: 'ho-tu', pos: { x: -1.9, z: 1.75 }, yaw: 0.5 },
    ],
    theme: 'lang-gom', dust: 0xe0b890, warm: 0.7,
    intro: 'Cả làng nghề giờ chỉ còn một nhà sáng đèn. Sau nhà là ba lò nung trát kín cửa, giữa sân có cái chậu sứ trắng tinh, trắng hơn mọi thứ sứ từng thấy. Bên hố đất, cỏ không mọc.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; if (closed) fighting = true; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'chai-cui') bundle.visible = false; },
    setDread(v) { dread = v; },
    setKiln(r, at, y) { ritual = r; me = at; yaw = y; if (r?.state === 'fire') lit = r.real; else if (!r && !broken) lit = -1; },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt; eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6); const r = ritual; const look = r || broken || fighting ? 0 : eye;
      for (const [i, p] of palms.entries()) { for (const m of p.mats) m.opacity = look * (0.45 + 0.25 * Math.sin(t * 2 + i)); p.o.visible = look > 0.02; }
      const burning = lit >= 0; const heat = r ? r.heat : broken ? 0.6 : 0;
      // Chậu: trên bệ, trên tay, rồi trong lò
      const s = Math.sin(yaw); const c = Math.cos(yaw); basin.visible = !!r || broken || !fighting;
      if (r?.state === 'probe') { const k = r.tremble(me); basin.scale.setScalar(0.78); basin.position.set(me.x + s * 0.46 + Math.sin(t * 61) * 0.022 * k * k, 0.98 + Math.sin(t * 73) * 0.02 * k * k, me.z + c * 0.46); basin.rotation.set(Math.sin(t * 57) * 0.09 * k * k, t * 0.2, Math.cos(t * 49) * 0.09 * k * k); china.emissive.setHex(0xfff2d0).multiplyScalar(k > 0.9 ? 0.5 + 0.2 * Math.sin(t * 20) : k * 0.14); } else if (burning) { const d = DOMES[lit]!; basin.scale.setScalar(0.72); basin.position.set(d.x, 0.16, d.z + 1.62); basin.rotation.set(0, t * 0.1, 0); china.emissive.setHex(0xff7a30).multiplyScalar(r ? 0.15 + 0.4 * (r.burn / BURN_NEED) : 0.1); } else { basin.scale.setScalar(1); basin.position.set(STAND.x, 0.5, STAND.z); basin.rotation.set(0, 0, 0); china.emissive.setHex(0); }
      log.visible = !!r && r.carry; if (log.visible) { log.position.set(me.x + s * 0.4, 1.02, me.z + c * 0.4); log.rotation.y = yaw; }
      doors.forEach((d, i) => { d.plug.visible = !r && !(broken && i === lit); d.ring.material.opacity = r ? (r.state === 'probe' ? 0.5 : i === r.real ? (r.carry || r.arm ? 0.75 : 0.25) : 0) : 0; d.ring.material.color.setHex(r?.arm ? 0xff4030 : 0xffc060); (d.hole.material as THREE.MeshBasicMaterial).color.setHex(i === lit ? 0xff5a18 : 0x1a0c08).multiplyScalar(i === lit ? 0.35 + heat * 0.6 : 1); });
      woodRing.material.opacity = r?.state === 'fire' && !r.carry ? 0.6 + 0.2 * Math.sin(t * 5) : 0;
      fire.visible = burning; if (burning) { const d = DOMES[lit]!; fire.position.set(d.x, 0, d.z + 1.55); tongues.forEach((f, i) => { f.scale.set(1, (0.25 + heat * 1.5) * (0.75 + 0.35 * Math.sin(t * 11 + i * 2.1)), 1); f.rotation.z = Math.sin(t * 7 + i) * 0.18; }); fireLight.intensity = 8 + heat * 26 + Math.sin(t * 13) * 2; }
      armO.visible = !!r?.arm && burning; if (r?.arm && burning) { const d = DOMES[lit]!; const k = 1 - r.arm.left / ARM_WARN; armO.position.set(d.x + 0.35, 0.35, d.z + 1.0); armO.scale.setScalar(0.45 + Math.min(1, k * 2.4) * 0.75); armO.rotation.set(Math.sin(t * 5) * 0.07 + k * 0.25, -0.25 + Math.sin(t * 3) * 0.16, 0); }
      gauge.visible = r?.state === 'fire'; if (gauge.visible && burning) { const d = DOMES[lit]!; gauge.position.set(d.x + (lit === 2 ? -1.15 : 1.15), 1.15, d.z + 1.75); gauge.rotation.y = Math.atan2(me.x - gauge.position.x, me.z + 3 - gauge.position.z) * 0.6; needle.position.y = heat * 1.2; }
      sparks.visible = broken; if (broken) { freed += dt; for (let i = 0; i < 40; i++) { const k = Math.max(0, freed * 0.5 - i * 0.05); const d = DOMES[Math.max(0, lit)]!; o3.position.set(d.x + (4.7 - d.x) * Math.min(1, k * 0.3) + Math.sin(i * 2.4 + t) * 0.35, 1.2 + Math.min(3, k) + Math.sin(t * 1.4 + i) * 0.2, d.z + 1.6 + (1.4 - d.z) * Math.min(1, k * 0.3)); o3.scale.setScalar(k > 0 ? 1 : 0.001); o3.updateMatrix(); sparks.setMatrixAt(i, o3.matrix); } sparks.instanceMatrix.needsUpdate = true; }
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i > 1 ? 0.9 + 0.1 * Math.sin(t * 9 + i) : 1) * (1 - 0.18 * dread);
    },
    dispose: () => { stone.dispose(); smokeMat.dispose(); b.dispose(); },
  };
}
