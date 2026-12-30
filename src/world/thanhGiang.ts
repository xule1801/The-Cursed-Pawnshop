import * as THREE from 'three';
import { CART_REACH, GHOST_REACH, HANDS_RADIUS, type GrainRitual } from '../core/grainRitual';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { createStarved } from './graveFiends';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';

const GHOST_AT: Vec2[] = [{ x: -4.3, z: -8.2 }, { x: 4.3, z: -8.0 }, { x: -4.6, z: -4.9 }, { x: 4.6, z: -4.6 }, { x: -1.7, z: -6.4 }, { x: 1.9, z: -5.6 }];
const CART: Vec2 = { x: 0, z: -1.1 };
const PIT: Vec2 = { x: 0, z: -8.5 };

const soil = () => tex.canvasTexture(1024, 1024, (g, w, h, rnd) => { g.fillStyle = '#4c4a3e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1300; i++) { const x = rnd() * w; const y = rnd() * h; const r = 3 + rnd() ** 2 * 60; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, ['rgba(22,20,16,.4)', 'rgba(120,112,88,.3)', 'rgba(56,74,40,.34)'][Math.floor(rnd() * 3)]!); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); } g.strokeStyle = 'rgba(14,12,8,.5)'; for (let i = 0; i < 110; i++) { let x = rnd() * w; let y = rnd() * h; g.lineWidth = 1 + rnd() * 2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (rnd() - 0.5) * 70; y += (rnd() - 0.5) * 70; g.lineTo(x, y); } g.stroke(); } });
const mudWall = () => tex.canvasTexture(512, 512, (g, w, h, rnd) => { g.fillStyle = '#7a6a4e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.strokeStyle = ['rgba(200,180,130,.25)', 'rgba(40,30,18,.3)'][i % 2]!; g.lineWidth = 1 + rnd() * 1.5; const x = rnd() * w; const y = rnd() * h; const a = rnd() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); g.stroke(); } for (let i = 0; i < 40; i++) { const x = rnd() * w; const y = rnd() * h; const r = 20 + rnd() * 70; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, rnd() < 0.5 ? 'rgba(30,24,14,.45)' : 'rgba(60,70,40,.3)'); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); } });
const plaque = () => tex.canvasTexture(128, 256, (g, w, h) => { g.fillStyle = '#3a1a12'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a8843c'; g.lineWidth = 6; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = '#c8a45a'; g.textAlign = 'center'; g.font = '700 25px serif'; for (const [i, s] of ['LINH VỊ', 'mất năm', 'ẤT HỢI'].entries()) g.fillText(s, w / 2, 70 + i * 58); }, false);

/** Thôn Thanh Giang chín mươi năm không người: nhà đất đổ, cây táo trụi vỏ, từ đường còn nguyên bài vị, trước mộ có cái hố chôn tấm bia. */
export function createThanhGiang(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x10161c); scene.fog = new THREE.FogExp2(0x18222a, 0.034);
  { const m = soil(); if (m) { b.mats.dirt.map?.dispose(); b.mats.dirt.map = m; b.mats.dirt.color.setHex(0xffffff); } } { const m = mudWall(); if (m) { b.mats.mud.map?.dispose(); b.mats.mud.map = m; b.mats.mud.color.setHex(0xffffff); } } b.mats.leaf.color.setHex(0x34421e); { const m = plaque(); if (m) { b.mats.pink.map = m; b.mats.pink.color.setHex(0xffffff); } }
  b.block('dirt', 0, -0.12, -1, 46, 0.12, 48, { solid: false, tile: 7 });
  // Tường đất lở quanh sân từ đường: cao thấp như răng gãy
  for (const s of [-1, 1]) { for (let i = 0; i < 14; i++) b.block('mud', s * 6.75, 0, -10.2 + i * 1.32, 0.38, 0.9 + 0.75 * Math.abs(Math.sin(i * 2.3 + s)), 1.34, { solid: false, tile: 1.8 }); b.walls.push({ minX: s * 6.75 - 0.3, maxX: s * 6.75 + 0.3, minZ: -11.2, maxZ: 8 }); for (let i = 0; i < 4; i++) b.block('mud', s * (1.75 + i * 1.3), 0, 0.86, 1.32, 1.25 + 0.45 * Math.abs(Math.sin(i * 1.7 + s)), 0.32, { solid: false, tile: 1.8 }); b.walls.push({ minX: s > 0 ? 1.15 : -6.6, maxX: s > 0 ? 6.6 : -1.15, minZ: 0.66, maxZ: 1.06 }); }
  b.walls.push({ minX: -6.9, maxX: 6.9, minZ: -11.4, maxZ: -10.6 }, { minX: -6.9, maxX: 6.9, minZ: 7.7, maxZ: 8.1, low: true });
  // Từ đường: ba gian mở, mái sụp một góc, kệ bài vị ba bậc
  b.block('stone', 0, 0, -11.9, 11, 0.16, 2.6, { solid: false }); b.block('mud', 0, 0, -13.1, 11, 3.1, 0.3, { solid: false, tile: 2 }); for (const x of [-5.4, -1.9, 1.9, 5.4]) b.cylinder('redWood', x, 0.16, -10.95, 0.11, 0.13, 2.65); b.block('darkWood', 0, 2.75, -10.95, 11.2, 0.2, 0.2, { solid: false });
  { for (let i = 0; i < 44; i++) { const x = -5.9 + i * 0.275; if (x > 3.6 && i % 3) continue; const g = new THREE.CylinderGeometry(0.11, 0.11, 3.0, 9, 1, true, 0, Math.PI); g.rotateX(Math.PI / 2 + 0.42); g.translate(x, 3.3, -11.8); b.add('rock', g); } b.block('rock', -1, 3.92, -13.0, 10, 0.2, 0.24, { solid: false }); }
  for (let r = 0; r < 3; r++) { b.block('darkWood', 0, 0.16 + r * 0.42, -12.05 - r * 0.32, 8.6, 0.5, 0.36, { solid: false }); for (let i = 0; i < 17; i++) { if ((i * 5 + r * 3) % 11 === 0) continue; const x = -4 + i * 0.5; b.block('darkWood', x, 0.66 + r * 0.42, -12.05 - r * 0.32, 0.23, 0.05, 0.13, { solid: false }); const g = new THREE.BoxGeometry(0.19, 0.36, 0.035); g.rotateX(-0.06); g.rotateZ(((i * 7 + r) % 5 - 2) * 0.02); g.translate(x, 0.89 + r * 0.42, -12.03 - r * 0.32); b.add('pink', g); } }
  b.block('darkWood', 0, 0.16, -11.3, 1.5, 0.62, 0.4, { solid: false }); b.cylinder('brass', 0, 0.78, -11.3, 0.13, 0.09, 0.13); for (let i = 0; i < 7; i++) b.cylinder('thatch', (i - 3) * 0.028, 0.9, -11.3 + (i % 2) * 0.03, 0.004, 0.004, 0.12);
  // Nhà đất đổ ngoài tường, kèo gãy
  for (const [x, z, r] of [[-10.6, -7, 0.1], [-10.2, 1.5, -0.15], [10.6, -6, -0.08], [10.4, 3, 0.2]] as const) { b.block('mud', x, 0, z, 3.6, 2.1, 0.32, { solid: false, rotY: r, tile: 1.8 }); b.block('mud', x + (x < 0 ? -1.7 : 1.7), 0, z + 2, 0.32, 2.6, 4, { solid: false, rotY: r, tile: 1.8 }); b.block('mud', x, 0, z + 3.9, 3.4, 1.3, 0.32, { solid: false, rotY: r, tile: 1.8 }); for (let i = 0; i < 5; i++) b.add('bark', taperTube([v3(x - 1.8 + i * 0.8, 2.2 - i * 0.2, z), v3(x - 1.4 + i * 0.7, 2.7 - i * 0.35, z + 2), v3(x - 1.6 + i * 0.8, 1.2 - i * 0.12, z + 3.9)], () => 0.06, 14, 7)); }
  // Núi xa
  const far = new THREE.MeshBasicMaterial({ color: 0x18242c, fog: false }); for (let r = 0; r < 2; r++) { const s = new THREE.Shape(); s.moveTo(-60, -2); for (let i = 0; i <= 90; i++) { const x = -60 + i * 1.34; s.lineTo(x, 5 - r * 2.2 + 2.6 * Math.sin(x * 0.11 + r * 2) + 1.3 * Math.sin(x * 0.31 + r) + 0.35 * Math.sin(x * 1.3) + 0.2 * Math.sin(x * 2.9)); } s.lineTo(60, -2); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), r ? far.clone() : far); if (r) m.material.color.setHex(0x111a20); m.position.z = -34 + r * 5; scene.add(m); }
  // Cỏ dại và hoa trắng rải rác chân tường
  for (let i = 0; i < 230; i++) { const s = i % 2 ? 1 : -1; const x = s * (5.6 + ((i * 37) % 90) / 100); const z = -10.2 + ((i * 53) % 178) / 10; const h = 0.12 + (i % 6) * 0.05; const g = new THREE.ConeGeometry(0.012, h, 4); g.rotateZ(((i % 7) - 3) * 0.1); g.translate(x, h / 2, z); b.add('leaf', g); if (i % 9 === 0) { const f = new THREE.IcosahedronGeometry(0.025, 0); f.translate(x, h + 0.02, z); b.add('white', f); } }

  // ----- Hố bia trước mộ -----
  { const heap = loft([[0, 1.25, 0.8], [0.28, 0.95, 0.6], [0.52, 0.5, 0.32], [0.6, 0.02, 0.02]], { rows: 24, seg: 50, fold: (q, y) => 0.06 * Math.sin(q * 5 + y * 8) }); heap.translate(-2.9, 0, -9.75); b.add('dirt', heap); b.walls.push({ minX: -3.9, maxX: -1.95, minZ: -10.5, maxZ: -9.2, low: true }); }
  const pit = new THREE.Group(); scene.add(pit); { const hole = new THREE.Mesh(new THREE.CircleGeometry(0.72, 44), new THREE.MeshBasicMaterial({ color: 0x040405 })); hole.rotation.x = -Math.PI / 2; hole.position.set(PIT.x, 0.02, PIT.z); pit.add(hole); const rim = new THREE.Mesh(merged(Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * Math.PI * 2; const g = new THREE.IcosahedronGeometry(0.1 + (i % 4) * 0.03, 0); g.scale(1.3, 0.6, 1); g.translate(PIT.x + Math.sin(a) * 0.78, 0.03, PIT.z + Math.cos(a) * 0.78); return g; })), b.mats.dirt); pit.add(rim); }
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.95), b.mats.rock); lid.position.set(PIT.x, -0.02, PIT.z); lid.rotation.set(0.1, 0.3, 0); scene.add(lid); const buds = new THREE.Mesh(merged(Array.from({ length: 22 }, (_, i) => { const a = i * 2.4; const x = Math.sin(a) * 0.26; const z = Math.cos(a) * 0.4; return taperTube([v3(PIT.x + x, 0.03, PIT.z + z), v3(PIT.x + x * 1.2, 0.12, PIT.z + z * 1.1), v3(PIT.x + x * 1.5, 0.16 + (i % 4) * 0.05, PIT.z + z * 1.3)], (k) => 0.014 * (1 - k * 0.95), 8, 5); })), b.mats.black); scene.add(buds);

  // ----- Đầu làng: cây táo trụi vỏ, xe thóc, va li -----
  { const x = -4.7; const z = 2.9; b.add('thatch', taperTube([v3(x, 0, z), v3(x + 0.1, 0.7, z + 0.05), v3(x - 0.05, 1.35, z), v3(x + 0.02, 1.5, z + 0.04)], (k) => 0.2 - 0.03 * k, 30, 14)); b.add('bark', taperTube([v3(x - 0.05, 1.3, z), v3(x + 0.02, 1.5, z + 0.04), v3(x + 0.35, 2.1, z + 0.2), v3(x + 0.2, 2.9, z - 0.1), v3(x + 0.8, 3.7, z)], (k) => 0.19 * (1 - k * 0.74), 34, 12)); for (let i = 0; i < 13; i++) { const a = i * 2.4; const y = 1.9 + (i % 7) * 0.26; b.add('bark', taperTube([v3(x + 0.25, y, z), v3(x + 0.25 + Math.sin(a) * 0.6, y + 0.35, z + Math.cos(a) * 0.6), v3(x + 0.25 + Math.sin(a + 0.5) * 1.2, y + 0.4 + (i % 3) * 0.25, z + Math.cos(a + 0.5) * 1.2)], (k) => 0.05 * (1 - k * 0.85), 14, 6)); } b.walls.push({ minX: x - 0.25, maxX: x + 0.25, minZ: z - 0.25, maxZ: z + 0.25 }); }
  // Xe kéo hai bánh chất bao thóc
  { const x = 4.7; const z = 3.6; b.block('floorWood', x, 0.62, z, 1.4, 0.09, 2.2, { solid: false }); for (const s of [-1, 1]) { b.block('floorWood', x + s * 0.68, 0.71, z, 0.06, 0.3, 2.2, { solid: false }); const t = new THREE.TorusGeometry(0.48, 0.045, 10, 40); t.rotateY(Math.PI / 2); t.translate(x + s * 0.82, 0.5, z + 0.1); b.add('darkWood', t); for (let i = 0; i < 5; i++) { const q = new THREE.BoxGeometry(0.035, 0.92, 0.045); q.rotateX(i * Math.PI / 5); q.translate(x + s * 0.82, 0.5, z + 0.1); b.add('darkWood', q); } b.add('floorWood', taperTube([v3(x + s * 0.5, 0.62, z - 1), v3(x + s * 0.45, 0.45, z - 1.7), v3(x + s * 0.4, 0.28, z - 2.3)], () => 0.035, 12, 8)); } for (let i = 0; i < 9; i++) { const g = loft([[-0.42, 0.05, 0.05], [-0.34, 0.21, 0.16], [0, 0.25, 0.18], [0.3, 0.2, 0.15], [0.38, 0.06, 0.05], [0.44, 0.09, 0.07]], { rows: 26, seg: 28, fold: (q, y) => 0.008 * Math.sin(q * 7 + y * 20) }); g.rotateZ(Math.PI / 2 + ((i % 3) - 1) * 0.05); g.translate(x + (i % 2 ? 0.08 : -0.06), 0.88 + Math.floor(i / 4) * 0.3, z - 0.75 + (i % 4) * 0.46 + (i > 7 ? 0.7 : 0)); b.add('cloth', g); } b.walls.push({ minX: x - 0.9, maxX: x + 0.9, minZ: z - 1.2, maxZ: z + 1.15, low: true }); }
  const poleKit = (parent: THREE.Object3D) => { const o = new THREE.Group(); parent.add(o); const bar = new THREE.Mesh(taperTube([v3(-0.95, -0.05, 0), v3(0, 0.05, 0), v3(0.95, -0.05, 0)], () => 0.021, 24, 8), b.mats.floorWood); bar.castShadow = true; o.add(bar); const pans = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.9, -0.05, 0); o.add(p); const cords = new THREE.Mesh(merged(Array.from({ length: 4 }, (_, i) => { const a = i * Math.PI / 2 + 0.4; return taperTube([v3(0, 0, 0), v3(Math.sin(a) * 0.12, -0.36, Math.cos(a) * 0.12), v3(Math.sin(a) * 0.25, -0.72, Math.cos(a) * 0.25)], () => 0.007, 8, 5); })), b.mats.thatch); p.add(cords); const basket = new THREE.Mesh(new THREE.LatheGeometry([[0.12, -0.92], [0.2, -0.9], [0.27, -0.74], [0.265, -0.7], [0.245, -0.74], [0.17, -0.87]].map(([r, y]) => new THREE.Vector2(r!, y!)), 34), b.mats.thatch); basket.castShadow = true; p.add(basket); const heap = new THREE.Mesh(new THREE.SphereGeometry(0.235, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2), grainM); heap.scale.y = 0.5; heap.position.y = -0.77; p.add(heap); return { p, heap }; }); return { o, pans }; };
  const grainM = new THREE.MeshStandardMaterial({ color: 0xd4b050, roughness: 0.85, emissive: 0x241a06 }); const spare = poleKit(scene); spare.o.position.set(3.35, 1.0, 3.9); spare.o.rotation.y = 1.35;
  const mine = poleKit(scene); mine.o.visible = false; const store = new THREE.Group(); store.position.set(CART.x, 0, CART.z); scene.add(store); { const kit = new THREE.Mesh(merged(Array.from({ length: 5 }, (_, i) => { const g = new THREE.CylinderGeometry(0.3, 0.22, 0.3, 24); g.translate(Math.sin(i * 1.26) * 0.42, 0.15, Math.cos(i * 1.26) * 0.42); return g; })), b.mats.thatch); store.add(kit); const top = new THREE.Mesh(merged(Array.from({ length: 5 }, (_, i) => { const g = new THREE.SphereGeometry(0.27, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.5, 1); g.translate(Math.sin(i * 1.26) * 0.42, 0.29, Math.cos(i * 1.26) * 0.42); return g; })), grainM); store.add(top); } store.visible = false;
  // Va li mở của đạo diễn Trương: ấn đồng, hai thẻ gỗ
  b.block('darkWood', -1.9, 0, 4.7, 0.72, 0.2, 0.46); b.block('redCloth', -1.9, 0.2, 4.7, 0.66, 0.02, 0.4, { solid: false }); b.block('darkWood', -1.9, 0.12, 4.46, 0.72, 0.42, 0.05, { solid: false }); b.block('brass', -2.05, 0.22, 4.7, 0.11, 0.07, 0.11, { solid: false }); b.cylinder('brass', -2.05, 0.29, 4.7, 0.02, 0.035, 0.07); for (const x of [-1.85, -1.68]) b.block('floorWood', x, 0.22, 4.72, 0.09, 0.012, 0.2, { solid: false, rotY: 0.2 });
  // Hai cọc tre treo đèn dầu
  for (const s of [-1, 1]) { b.cylinder('thatch', s * 1.6, 0, 1.5, 0.025, 0.032, 2.0); b.block('black', s * 1.6, 1.62, 1.62, 0.13, 0.03, 0.13, { solid: false }); b.cylinder('flame', s * 1.6, 1.65, 1.62, 0.02, 0.035, 0.1); b.block('black', s * 1.6, 1.8, 1.62, 0.15, 0.03, 0.15, { solid: false }); }

  // ----- Nghi thức -----
  const starved = createStarved(GHOST_AT.length); scene.add(starved.object); const rings = GHOST_AT.map((p) => mark(scene, new THREE.RingGeometry(GHOST_REACH - 0.06, GHOST_REACH, 48), 0xffe090, p)); const dial = GHOST_AT.map((p) => mark(scene, new THREE.CircleGeometry(GHOST_REACH - 0.08, 44), 0xffb850, p, 0.028)); const cartRing = mark(scene, new THREE.RingGeometry(CART_REACH - 0.1, CART_REACH, 56), 0x90ffa0, CART);
  const paws = new THREE.Group(); scene.add(paws); { const m = new THREE.MeshStandardMaterial({ color: 0x5a6660, roughness: 0.8, emissive: 0x0c100e }); for (let i = 0; i < 7; i++) { const a = i * 0.9; const g = merged([taperTube([v3(0, -0.1, 0), v3(0.02, 0.18, 0.02), v3(0, 0.4, 0)], (k) => 0.036 - 0.01 * k, 14, 8), ...Array.from({ length: 4 }, (_, k) => taperTube([v3((k - 1.5) * 0.015, 0.39, 0), v3((k - 1.5) * 0.03, 0.47, 0.03), v3((k - 1.5) * 0.034, 0.51, 0.08)], (q) => 0.009 * (1 - q * 0.5), 7, 5))]); const o = new THREE.Mesh(g, m); o.position.set(Math.sin(a) * HANDS_RADIUS * 0.72, 0, Math.cos(a) * HANDS_RADIUS * 0.72); o.rotation.y = a + Math.PI; paws.add(o); } } paws.visible = false; const paw = mark(scene, new THREE.CircleGeometry(HANDS_RADIUS, 44), 0xff3a20);
  const bowls = GHOST_AT.map((p) => p);

  const gate = new THREE.Group(); { const g = merged(Array.from({ length: 11 }, (_, i) => { const a = -1.1 + i * 0.22; return taperTube([v3(a, 0, 0), v3(a + 0.08 * Math.sin(i * 2), 0.8, 0.05), v3(a - 0.1 * Math.cos(i), 1.75, 0)], (k) => 0.045 * (1 - k * 0.8), 16, 7); })); gate.add(new THREE.Mesh(g, b.mats.black)); } gate.position.set(0, 0, 0.86); gate.visible = false; scene.add(gate);
  const soft = tex.glow(); const mist = new THREE.SpriteMaterial({ color: 0x5a7484, transparent: true, opacity: soft ? 0.16 : 0.03, depthWrite: false, ...(soft ? { map: soft } : {}) }); const veils = Array.from({ length: 12 }, () => { const p = new THREE.Sprite(mist); scene.add(p); return p; });
  scene.add(new THREE.HemisphereLight(0x9ab4cc, 0x34302a, 1.35)); const moon = new THREE.DirectionalLight(0xbcd4f4, 1.5); moon.position.set(5, 10, 4); scene.add(moon);
  const lights = [b.light(0xff9a50, 13, 9, 0, 1.5, -10.7), b.light(0xa8c4e8, 11, 13, 0, 4, -5.2), b.light(0xffa858, 16, 9, 0, 1.9, 1.9), b.light(0xffc890, 11, 9, 2.2, 2.2, 4.8)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'an-lang', pos: { x: -1.9, z: 4.1 }, radius: 0.6, label: 'Hỏi chuyện đạo diễn Trương' },
    { id: 'cay-tao', pos: { x: -4.1, z: 2.5 }, radius: 0.65, label: 'Cây táo trụi vỏ' },
    { id: 'xe-thoc', pos: { x: 3.2, z: 3.7 }, radius: 0.65, label: 'Đôi quang gánh trên xe thóc' },
    { id: 'loi-thai-nai', pos: { x: 1.8, z: 5.6 }, radius: 0.6, label: 'Hỏi chuyện Bạch Tam Thái Nãi' },
    { id: 'bai-vi', pos: { x: 1.6, z: -10.0 }, radius: 0.75, label: 'Kệ bài vị trong từ đường' },
    { id: 'da-den', pos: { x: 1.3, z: -8.1 }, radius: 0.55, label: 'Gai đen mọc quanh tấm bia', needsAmNhan: true },
    { id: 'ho-bia', pos: { x: -0.4, z: -7.4 }, radius: 0.6, label: 'Cúi xuống hố, chạm vào tấm bia' },
    { id: 'cua-ra', pos: { x: 0, z: 6.95 }, radius: 0.6, label: 'Xuống núi, về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let r: GrainRitual | null = null; let fed = false; const me = { x: 0, z: 0, yaw: 0 };
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.2, z: 6.0 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -6.2, maxX: 6.2, minZ: -10.4, maxZ: 0.6 },
    door: { minX: -1.2, maxX: 1.2, minZ: 0.62, maxZ: 1.05 }, lair: PIT,
    enemySpawn: { x: 0, z: -8.0 }, fightStart: { x: 0, z: -1.2 },
    grain: { ghosts: GHOST_AT, cart: CART },
    patrols: [],
    people: [
      { id: 'an-lang', outfit: 'dao-dien-truong', pos: { x: -2.9, z: 5.0 }, yaw: 2.2 },
      { id: 'loi-thai-nai', outfit: 'bach-tam-thai-nai', pos: { x: 2.6, z: 5.9 }, yaw: -2.0 },
      { id: 'vo-dai-ca', outfit: 'vo-dai-ca', pos: { x: 3.4, z: 6.5 }, yaw: -2.4, extra: true, awake: true },
    ],
    theme: 'thanh-giang', dust: 0xa8bccc, warm: 0.12,
    intro: 'Đường lên núi hết ở một cái biển ghi "đường cụt". Đèn xe tắt, trong bóng tối có hai người không đầu đứng vẫy. Qua khỏi họ là một ngôi làng không ánh đèn, không tiếng chó, chỉ có tiếng ai đó nhai rất khẽ.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; lid.visible = buds.visible = !closed && !fed; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'xe-thoc') spare.o.visible = false; },
    setDread(v) { dread = v; },
    setGrain(q, at, yaw) { r = q; me.x = at.x; me.z = at.z; me.yaw = yaw; },
    setBroken() { r = null; fed = true; },
    update(dt) {
      t += dt; eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      bowls.forEach((p, i) => { const g = r?.ghosts[i]; const show = !!g || fed; const yaw = r ? Math.atan2(me.x - p.x, me.z - p.z) : Math.atan2(-p.x, -p.z); starved.set(i, show ? p : null, fed || g?.state !== 'hungry' ? 0 : 1 - Math.min(1, g.hold / 1.1) * 0.8, fed || g?.state === 'fed', yaw); const live = !!g && g.state !== 'fed'; rings[i]!.material.opacity = live ? 0.4 + 0.2 * Math.sin(t * 4 + i) : 0; rings[i]!.material.color.setHex(g?.state === 'calm' ? 0x90ffa0 : 0xffe090); const k = g ? Math.min(1, g.hold / (g.state === 'hungry' ? 1.1 : 0.55)) : 0; dial[i]!.material.opacity = live && k > 0 ? 0.35 : 0; dial[i]!.scale.setScalar(Math.max(0.01, k)); });
      starved.animate(dt); store.visible = !!r || fed; cartRing.material.opacity = r && !r.load ? 0.55 + 0.3 * Math.sin(t * 5) : 0;
      const load = r?.load ?? 0; mine.o.visible = load > 0; if (load) { const s = r!.sway; mine.o.position.set(me.x, 1.47, me.z); mine.o.rotation.set(0, me.yaw + 0.12, Math.sin(t * 5) * 0.06 * (0.4 + s * 3)); mine.pans.forEach(({ p, heap }, i) => { p.rotation.z = Math.sin(t * 4.2 + i) * (0.05 + s * 0.5) - mine.o.rotation.z; p.rotation.x = Math.cos(t * 3.6 + i) * (0.05 + s * 0.45); heap.visible = load > i; }); }
      const h = r?.hands ?? null; paws.visible = !!h; paw.material.opacity = h ? 0.16 + 0.3 * (1 - h.left / h.total) : 0; if (h) { const k = 1 - h.left / h.total; paws.position.set(h.at.x, -0.55 + k * 0.6, h.at.z); paw.position.set(h.at.x, 0.035, h.at.z); paws.children.forEach((o, i) => { o.rotation.z = Math.sin(t * 7 + i) * 0.16; }); }
      veils.forEach((p, i) => { p.position.set(Math.sin(t * 0.05 + i * 2.1) * 6.4, 0.4 + (i % 3) * 0.3, -9 + ((i * 1.5 + t * 0.12) % 16)); p.scale.set(5.5, 1.9, 1); });
      buds.scale.y = 1 + eye * 1.6 + 0.08 * Math.sin(t * 2);
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 1 ? 1 : 0.88 + 0.12 * Math.sin(t * (7 + i))) * (fed && i === 0 ? 1.5 : 1) * (1 - 0.18 * dread);
    },
    dispose: () => { starved.dispose(); grainM.dispose(); soft?.dispose(); mist.dispose(); b.dispose(); },
  };
}
