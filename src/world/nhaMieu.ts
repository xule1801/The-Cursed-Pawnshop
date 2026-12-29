import * as THREE from 'three';
import { GOAL_REACH, JAR_R, RUSH_HALF, type RollRitual } from '../core/rollRitual';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';

const GU: Vec2[] = [{ x: -4.0, z: -2.2 }, { x: 0.2, z: -1.9 }, { x: 4.0, z: -2.6 }, { x: -3.9, z: -5.6 }, { x: 4.1, z: -6.0 }, { x: -2.6, z: -8.2 }, { x: 2.8, z: -8.4 }];
const JAR: Vec2 = { x: 0, z: -4.6 };
const GOAL: Vec2 = { x: 0, z: -9.85 };

const yard = () => tex.canvasTexture(1024, 1024, (g, w, h, rnd) => { g.fillStyle = '#6a5a44'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1000; i++) { const x = rnd() * w; const y = rnd() * h; const r = 3 + rnd() ** 2 * 52; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, ['rgba(38,30,20,.38)', 'rgba(150,128,92,.3)', 'rgba(70,78,44,.32)'][Math.floor(rnd() * 3)]!); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); } g.strokeStyle = 'rgba(30,22,14,.4)'; for (let i = 0; i < 60; i++) { let x = rnd() * w; let y = rnd() * h; g.lineWidth = 1 + rnd() * 1.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - 0.5) * 60; y += (rnd() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); } });
const board = () => tex.canvasTexture(256, 256, (g, w, h, rnd) => { g.fillStyle = '#9a7a50'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 6) { g.fillStyle = `rgba(60,40,20,${0.08 + rnd() * 0.08})`; g.fillRect(0, y, w, 2); } g.fillStyle = 'rgba(190,160,110,.6)'; g.fillRect(0, 112, w, 30); g.fillStyle = 'rgba(40,24,12,.45)'; g.fillRect(0, 126, w, 3); for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(40,28,18,.22)'; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 10 + rnd() * 30, 6 + rnd() * 18, rnd() * 3, 0, 7); g.fill(); } });
/** Vại sành bụng phình, miệng loe, trục dọc theo y, tâm ở giữa bụng. */
const crock = (r: number, h: number): THREE.BufferGeometry => loft([[-h / 2, r * 0.62, r * 0.62], [-h * 0.32, r * 0.86, r * 0.86], [0, r, r], [h * 0.25, r * 0.92, r * 0.92], [h * 0.4, r * 0.68, r * 0.68], [h * 0.46, r * 0.76, r * 0.76], [h / 2, r * 0.74, r * 0.74], [h * 0.47, r * 0.6, r * 0.6], [h * 0.3, r * 0.55, r * 0.55]], { rows: 50, seg: 44 });

/** Khu nhà cũ của bà lao công họ Miêu: đầu sân có xe ông chủ Cao và bếp than; trong sân chất thùng giấy, giàn tre phơi thuốc, một hàng vại muối dưa. */
export function createNhaMieu(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x2a2420); scene.fog = new THREE.FogExp2(0x3a3028, 0.032);
  { const m = yard(); if (m) { b.mats.dirt.map?.dispose(); b.mats.dirt.map = m; b.mats.dirt.color.setHex(0xffffff); } } { const m = board(); if (m) { b.mats.cloth.map = m; b.mats.cloth.color.setHex(0xffffff); } else b.mats.cloth.color.setHex(0x9a7a50); } b.mats.leaf.color.setHex(0x3c5a24); b.mats.ceramic.color.setHex(0x5a3c28);
  b.block('dirt', 0, -0.12, -1, 40, 0.12, 44, { solid: false, tile: 7 });
  // Tường gạch thấp trát vữa quanh sân, mái nhà cấp bốn phía sau
  for (const s of [-1, 1]) { b.block('wallCold', s * 6.72, 0, -1.6, 0.26, 1.9, 19.0, { solid: false, tile: 2.4 }); b.block('stone', s * 6.72, 1.9, -1.6, 0.4, 0.1, 19.0, { solid: false }); b.walls.push({ minX: s * 6.6 - 0.25, maxX: s * 6.6 + 0.25, minZ: -11, maxZ: 8 }); b.block('wallCold', s * 3.95, 0, 0.86, 5.4, 1.7, 0.24, { solid: false, tile: 2.4 }); b.block('stone', s * 3.95, 1.7, 0.86, 5.4, 0.09, 0.36, { solid: false }); b.block('stone', s * 1.36, 0, 0.86, 0.34, 2.1, 0.38, { solid: false }); b.walls.push({ minX: s > 0 ? 1.2 : -6.6, maxX: s > 0 ? 6.6 : -1.2, minZ: 0.64, maxZ: 1.06 }); }
  b.walls.push({ minX: -6.8, maxX: 6.8, minZ: -11.2, maxZ: -10.72 }, { minX: -6.8, maxX: 6.8, minZ: 7.7, maxZ: 8.1, low: true }); b.block('wallCold', 0, 0, 7.95, 13.6, 1.0, 0.24, { solid: false, tile: 2.4 });
  b.block('wallCold', 0, 0, -11.0, 13.6, 3.0, 0.3, { solid: false, tile: 2.6 }); { const g = new THREE.BoxGeometry(14.4, 0.12, 2.6); g.rotateX(0.32); g.translate(0, 3.15, -10.6); b.add('thatch', g); } for (const x of [-3.9, 3.9]) { b.block('darkWood', x, 0.95, -10.83, 1.3, 1.0, 0.06, { solid: false }); const m = b.plane(null, x, 1.45, -10.79, 1.12, 0.84, { unlit: true, color: 0xb88444 }); m.renderOrder = 1; for (const d of [-0.28, 0, 0.28]) b.block('darkWood', x + d, 0.98, -10.78, 0.035, 0.94, 0.03, { solid: false }); } b.block('redWood', 0, 0, -10.83, 1.2, 2.15, 0.07, { solid: false }); b.block('darkWood', 0, 2.15, -10.82, 1.4, 0.1, 0.12, { solid: false });
  // Dây phơi bó thuốc dưới hiên
  b.add('darkWood', taperTube([v3(-6, 2.55, -9.9), v3(0, 2.45, -9.9), v3(6, 2.55, -9.9)], () => 0.012, 20, 5)); for (let i = 0; i < 17; i++) { const x = -5.6 + i * 0.7; if (Math.abs(x) < 0.5) continue; for (let k = 0; k < 5; k++) b.add(i % 3 ? 'leaf' : 'thatch', taperTube([v3(x, 2.48, -9.9), v3(x + (k - 2) * 0.03, 2.25, -9.88), v3(x + (k - 2) * 0.06, 2.0 - (i % 3) * 0.08, -9.9)], (q) => 0.012 + 0.012 * Math.sin(q * 3), 8, 5)); }
  // Thùng giấy từng chồng buộc dây, sát tường trái
  const stack = (x: number, z: number, n: number, w: number, turn: number) => { for (let i = 0; i < n; i++) b.block('cloth', x, i * 0.42, z, w, 0.4, 0.62, { solid: false, rotY: turn + (i % 2) * 0.06, tile: 0.8 }); for (const d of [-0.18, 0.18]) b.block('redCloth', x + d, 0, z, 0.02, n * 0.42 + 0.01, 0.64, { solid: false, rotY: turn }); };
  for (const [x, z, n] of [[-6.05, -9.9, 4], [-6.05, -0.0, 3], [6.05, -0.1, 4], [6.05, -9.9, 3]] as const) { stack(x, z, n, 0.62, 0); b.walls.push({ minX: x - 0.33, maxX: x + 0.33, minZ: z - 0.33, maxZ: z + 0.33, low: true }); }
  stack(-5.75, 2.3, 5, 0.85, 0); stack(-5.75, 3.0, 4, 0.85, 0.03); stack(-4.95, 2.35, 3, 0.62, -0.05); b.walls.push({ minX: -6.3, maxX: -4.55, minZ: 1.95, maxZ: 3.35, low: true });
  // Vại muối dưa hai bên cửa bếp
  for (const [x, z, r] of [[-5.0, -10.25, 0.34], [-3.7, -10.3, 0.3], [5.0, -10.25, 0.36], [3.7, -10.3, 0.28]] as const) { const g = crock(r, r * 2.1); g.translate(x, r * 1.05, z); b.add('ceramic', g); b.cylinder('redCloth', x, r * 2.1 - 0.02, z, r * 0.7, r * 0.78, 0.07); b.walls.push({ minX: x - r, maxX: x + r, minZ: z - r, maxZ: z + r, low: true }); }
  // Bụi tre ngoài tường
  for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1; const x = s * (7.4 + (i % 5) * 0.42); const z = -11 + ((i * 7) % 23) * 0.82; const h = 4.4 + (i % 4) * 0.8; b.add('leaf', taperTube([v3(x, 0, z), v3(x + 0.05 * s, h * 0.6, z), v3(x - s * 0.7, h, z + 0.2)], (k) => 0.045 * (1 - k * 0.7), 14, 7)); for (let k = 0; k < 7; k++) { const y = h * (0.45 + k * 0.08); const a = k * 2.1 + i; const g = new THREE.SphereGeometry(1, 6, 4); g.scale(0.045, 0.012, 0.34); g.rotateX(0.6); g.rotateY(a); g.translate(x + Math.sin(a) * 0.3 - s * k * 0.06, y, z + Math.cos(a) * 0.3); b.add('leaf', g); } }
  // Vòng cỏ cháy trong sân, ở phía trước
  { const m = mark(scene, new THREE.RingGeometry(0.72, 0.98, 60), 0x120c08, { x: 1.7, z: 2.6 }, 0.012); m.material.opacity = 0.85; for (let i = 0; i < 90; i++) { const a = i * 2.4; const q = 1.0 + (i % 9) * 0.09; const g = new THREE.ConeGeometry(0.008, 0.14 + (i % 4) * 0.04, 4); g.translate(1.7 + Math.sin(a) * q, 0.07, 2.6 + Math.cos(a) * q); b.add('leaf', g); } }

  // ----- Phía trước: xe ông chủ Cao kéo rèm, bếp than, ghế châm cứu -----
  { const x = 4.9; const z = 4.4; const car = new THREE.MeshStandardMaterial({ color: 0x14161c, roughness: 0.22, metalness: 0.5, emissive: 0x040406 }); const g = loft([[0.32, 0.82, 1.95], [0.5, 0.9, 2.08], [0.78, 0.9, 2.08], [0.92, 0.84, 1.95], [0.98, 0.74, 1.2], [1.38, 0.62, 0.86], [1.46, 0.5, 0.68]], { rows: 60, seg: 90, square: 4.5 }); const m = new THREE.Mesh(g, car); m.position.set(x, 0, z); m.castShadow = true; scene.add(m); const cloth = new THREE.MeshStandardMaterial({ color: 0x3a3430, roughness: 0.9 }); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.3), cloth); p.position.set(x + s * 0.735, 1.17, z); p.rotation.y = s * Math.PI / 2; p.rotation.order = 'YXZ'; p.rotation.x = -0.3; scene.add(p); } for (const s of [-1, 1]) for (const d of [-1.25, 1.25]) { const w = new THREE.CylinderGeometry(0.33, 0.33, 0.22, 28); w.rotateZ(Math.PI / 2); w.translate(x + s * 0.78, 0.33, z + d); b.add('black', w); const h = new THREE.CylinderGeometry(0.17, 0.17, 0.235, 20); h.rotateZ(Math.PI / 2); h.translate(x + s * 0.78, 0.33, z + d); b.add('steel', h); } for (const s of [-1, 1]) { const l = new THREE.SphereGeometry(0.11, 16, 10); l.scale(1.5, 0.7, 0.5); l.translate(x + s * 0.58, 0.7, z - 2.0); b.add('white', l); } b.walls.push({ minX: x - 0.95, maxX: x + 0.95, minZ: z - 2.1, maxZ: z + 2.1, low: true }); }
  const coal = new THREE.MeshBasicMaterial({ color: 0xff6a20 }); { const x = -2.5; const z = 2.3; b.cylinder('rock', x, 0, z, 0.26, 0.22, 0.34, true, 20); const c = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), coal); c.rotation.x = -Math.PI / 2; c.position.set(x, 0.345, z); scene.add(c); b.cylinder('steel', x, 0.36, z, 0.27, 0.22, 0.2, false, 26); }
  const eggs = new THREE.Mesh(merged(Array.from({ length: 9 }, (_, i) => { const g = new THREE.SphereGeometry(0.052, 14, 12); g.scale(1, 1.28, 1); g.rotateZ(1.2); g.rotateY(i * 1.3); const q = i < 6 ? 0.13 : 0.05; g.translate(-2.5 + Math.sin(i * 1.05) * q, 0.585 + (i < 6 ? 0 : 0.05), 2.3 + Math.cos(i * 1.05) * q); return g; })), new THREE.MeshStandardMaterial({ color: 0xa8957c, roughness: 0.55 })); scene.add(eggs);
  b.block('darkWood', -3.6, 0.42, 5.7, 0.9, 0.05, 0.4); for (const [dx, dz] of [[-0.4, -0.15], [0.4, -0.15], [-0.4, 0.15], [0.4, 0.15]] as const) b.block('darkWood', -3.6 + dx, 0, 5.7 + dz, 0.05, 0.42, 0.05, { solid: false }); b.block('paper', -3.5, 0.47, 5.7, 0.4, 0.015, 0.24, { solid: false }); for (let i = 0; i < 9; i++) b.block('steel', -3.66 + i * 0.04, 0.486, 5.7, 0.004, 0.004, 0.16, { solid: false });

  // ----- Nghi thức: vại lăn, bảy con cổ, lằn rết phóng -----
  const roller = new THREE.Group(); const spin = new THREE.Group(); roller.add(spin); const clay = new THREE.MeshStandardMaterial({ color: 0x7a4e30, roughness: 0.35, emissive: 0x140804 }); { const g = crock(JAR_R, 0.92); g.rotateZ(-Math.PI / 2); const m = new THREE.Mesh(g, clay); m.castShadow = true; spin.add(m); const band = merged([-0.1, 0.12].map((x) => { const q = new THREE.TorusGeometry(JAR_R * 1.0, 0.014, 6, 44); q.rotateY(Math.PI / 2); q.translate(x, 0, 0); return q; })); spin.add(new THREE.Mesh(band, new THREE.MeshStandardMaterial({ color: 0xb08a50, roughness: 0.5 }))); for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.17), b.mats.redCloth); const a = i * Math.PI / 2; p.position.set(0.01, Math.cos(a) * (JAR_R + 0.012), Math.sin(a) * (JAR_R + 0.012)); p.rotation.x = a - Math.PI / 2; spin.add(p); } }
  const cracks = [0, 1].map((i) => { const m = new THREE.Mesh(merged(Array.from({ length: 5 }, (_, k) => { const a = i * 2.6 + k * 0.17; const R = JAR_R + 0.006; const at = (q: number, x: number) => v3(x, Math.cos(a + q) * R * (1 - x * x * 0.5), Math.sin(a + q) * R * (1 - x * x * 0.5)); return taperTube([at(0, -0.25 + k * 0.1), at(0.12, -0.17 + k * 0.1), at(-0.05, -0.08 + k * 0.1)], () => 0.009, 6, 4); })), new THREE.MeshBasicMaterial({ color: 0xffb050 })); spin.add(m); return m; });
  roller.position.set(JAR.x, JAR_R, JAR.z); scene.add(roller);
  const bug = new THREE.MeshStandardMaterial({ color: 0x4a6a2c, roughness: 0.2, metalness: 0.3, emissive: 0x142404 }); const legM = new THREE.MeshStandardMaterial({ color: 0x1a1408, roughness: 0.6 }); const gu = GU.map((_, i) => { const o = new THREE.Group(); const body = new THREE.SphereGeometry(0.13, 20, 14); body.scale(0.85, 0.6, 1.25); body.translate(0, 0.12, 0); const h = new THREE.SphereGeometry(0.07, 14, 10); h.translate(0, 0.11, 0.17); o.add(new THREE.Mesh(merged([body, h]), bug)); o.add(new THREE.Mesh(merged([-1, 1].flatMap((s) => [-0.08, 0.02, 0.11].map((z) => taperTube([v3(s * 0.08, 0.1, z), v3(s * 0.2, 0.17, z * 1.4), v3(s * 0.26, 0.0, z * 1.8)], (k) => 0.013 * (1 - k * 0.6), 8, 5)))), legM)); const ring = mark(scene, new THREE.RingGeometry(0.34, 0.4, 36), 0xc8ff70, GU[i]!, 0.03); scene.add(o); o.visible = false; return { o, ring }; });
  const lane = mark(scene, new THREE.PlaneGeometry(RUSH_HALF * 2, 14), 0xff4a18, JAR, 0.028); lane.rotation.order = 'YXZ'; const goal = mark(scene, new THREE.RingGeometry(GOAL_REACH - 0.1, GOAL_REACH, 60), 0x80ffc0, { x: GOAL.x, z: GOAL.z + 0.3 }); const swallow = mark(scene, new THREE.RingGeometry(0.76, 0.82, 50), 0xffd890, JAR);

  const gate = new THREE.Group(); { const g = merged(Array.from({ length: 13 }, (_, i) => { const q = new THREE.CylinderGeometry(0.035, 0.04, 1.75 + (i % 3) * 0.08, 9); q.translate(-1.08 + i * 0.18, 0.88, 0); return q; })); gate.add(new THREE.Mesh(g, b.mats.leaf)); for (const y of [0.45, 1.3]) { const m = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.07, 0.09), b.mats.darkWood); m.position.y = y; gate.add(m); } } gate.position.set(0, 0, 0.86); gate.visible = false; scene.add(gate);
  const soft = tex.glow(); const smoke = new THREE.SpriteMaterial({ color: 0xb0a088, transparent: true, opacity: soft ? 0.14 : 0.03, depthWrite: false, ...(soft ? { map: soft } : {}) }); const puffs = Array.from({ length: 9 }, () => { const p = new THREE.Sprite(smoke); scene.add(p); return p; });
  scene.add(new THREE.HemisphereLight(0xe0ccb0, 0x4a3c2c, 1.7)); const dusk = new THREE.DirectionalLight(0xffc890, 1.35); dusk.position.set(-6, 9, 3); scene.add(dusk);
  const lights = [b.light(0xffb468, 18, 12, 0, 2.6, -9.4), b.light(0xffd8a0, 13, 13, 0, 3.6, -4.6), b.light(0xff9048, 13, 8, -2.5, 1.2, 2.5), b.light(0xffe0b8, 13, 10, 2.0, 2.8, 4.6)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'cao-tu-hai', pos: { x: 3.1, z: 5.4 }, radius: 0.6, label: 'Hỏi chuyện Cao Tứ Hải' },
    { id: 'thung-giay', pos: { x: -4.1, z: 2.9 }, radius: 0.6, label: 'Đống thùng giấy' },
    { id: 'kim-chau', pos: { x: -2.3, z: 5.3 }, radius: 0.6, label: 'Hỏi chuyện Ôn Như Ngọc' },
    { id: 'vet-chay', pos: { x: 1.7, z: 2.6 }, radius: 0.7, label: 'Vòng cỏ cháy' },
    { id: 'bep-than', pos: { x: -1.9, z: 2.6 }, radius: 0.5, label: 'Nồi trứng trên bếp than' },
    { id: 'dau-vai', pos: { x: 4.2, z: -9.5 }, radius: 0.75, label: 'Tiếng sột soạt trong vại', needsAmNhan: true },
    { id: 'vai-dua', pos: { x: -4.2, z: -9.4 }, radius: 0.65, label: 'Mở nắp vại muối dưa' },
    { id: 'cua-ra', pos: { x: 0.3, z: 6.95 }, radius: 0.6, label: 'Ra ngõ, về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let r: RollRitual | null = null; let home = false; let turn = 0; const was = { ...JAR };
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.2, z: 5.6 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -6.2, maxX: 6.2, minZ: -10.5, maxZ: 0.6 },
    door: { minX: -1.25, maxX: 1.25, minZ: 0.62, maxZ: 1.05 }, lair: { x: -4.2, z: -9.0 },
    enemySpawn: { x: 0, z: -8.0 }, fightStart: { x: 0, z: -1.0 },
    roll: { jar: JAR, gu: GU, goal: GOAL, box: { minX: -5.0, maxX: 5.0, minZ: -9.1, maxZ: -0.5 } },
    patrols: [],
    people: [
      { id: 'cao-tu-hai', outfit: 'cao-tu-hai', pos: { x: 3.35, z: 6.1 }, yaw: -2.2 },
      { id: 'kim-chau', outfit: 'on-nhu-ngoc', pos: { x: -2.5, z: 6.1 }, yaw: 2.6 },
      { id: 'to-to', outfit: 'mieu-to-to', pos: { x: 0, z: -10.35 }, yaw: 0, extra: true, awake: true },
      { id: 'que-hoa', outfit: 'mieu-que-hoa', pos: { x: 1.6, z: -10.4 }, yaw: -0.3, extra: true, awake: true },
    ],
    theme: 'nha-mieu', dust: 0xe0c8a0, warm: 0.5,
    intro: 'Con ngõ sau bãi giấy vụn chỉ vừa một người đi. Nắng chiều vàng như mật, vậy mà ve không kêu, chim cũng không. Trong sân có mùi dưa muối, mùi thuốc, và tiếng gì đó rất nhỏ đang gặm.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'bep-than') eggs.visible = false; },
    setDread(v) { dread = v; },
    setRoll(q) { r = q; },
    setBroken() { r = null; home = true; },
    update(dt) {
      t += dt; eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      roller.visible = !!r || home; const at = r ? r.jar : home ? { x: GOAL.x, z: GOAL.z + 0.75 } : JAR; const dx = at.x - was.x; const dz = at.z - was.z; const go = Math.hypot(dx, dz); if (go > 1e-4 && go < 1) { const want = Math.atan2(dx, dz); let d = want - roller.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); const back = Math.abs(d) > Math.PI / 2; if (back) d -= Math.sign(d) * Math.PI; roller.rotation.y += d * Math.min(1, go * 9); turn += (back ? -1 : 1) * go / JAR_R; } was.x = at.x; was.z = at.z; roller.position.set(at.x, JAR_R, at.z); spin.rotation.x = turn; cracks.forEach((m, i) => { m.visible = !!r && r.cracks <= 2 - i; });
      gu.forEach(({ o, ring }, i) => { const g = r?.gu[i]; o.visible = !!g && !g.taken; ring.material.opacity = o.visible ? 0.4 + 0.2 * Math.sin(t * 4 + i) : 0; if (!g || g.taken) return; o.rotation.y = Math.atan2(g.at.x - o.position.x, g.at.z - o.position.z + 1e-6); o.position.set(g.at.x, 0.05 * Math.abs(Math.sin(t * 9 + i)), g.at.z); ring.position.set(g.at.x, 0.03, g.at.z); });
      const q = r?.rush; lane.material.opacity = q ? (q.warn > 0 ? 0.2 + 0.18 * Math.sin(t * 14) : 0.4) : 0; if (q) { lane.position.set(q.from.x + Math.sin(q.yaw) * 7, 0.028, q.from.z + Math.cos(q.yaw) * 7); lane.rotation.y = q.yaw; } swallow.material.opacity = r?.state === 'catch' ? 0.4 : 0; swallow.position.set(at.x, 0.034, at.z); goal.material.opacity = r?.state === 'home' ? 0.65 + 0.3 * Math.sin(t * 6) : 0;
      puffs.forEach((p, i) => { const k = (t * 0.09 + i / 9) % 1; p.position.set(-2.5 + 0.4 * Math.sin(i * 2 + t * 0.4) * k, 0.7 + k * 2.6, 2.3 + 0.2 * k); p.scale.setScalar(0.3 + k * 1.6); });
      clay.emissive.setHex(0x140804).multiplyScalar(1 + eye * 2); coal.color.setHex(0xff6a20).multiplyScalar(0.8 + 0.2 * Math.sin(t * 7));
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 2 ? 0.85 + 0.15 * Math.sin(t * 8) : 1) * (1 - 0.18 * dread);
    },
    dispose: () => { clay.dispose(); bug.dispose(); legM.dispose(); coal.dispose(); soft?.dispose(); smoke.dispose(); b.dispose(); },
  };
}
