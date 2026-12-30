import * as THREE from 'three';
import { BELL_GAP, BELL_HEAR, type BellRitual } from '../core/bellRitual';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { createSleepers } from './graveFiends';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';

const SLOTS: Vec2[] = [{ x: -5.0, z: -8.6 }, { x: -5.0, z: -5.7 }, { x: -5.0, z: -2.8 }, { x: 5.0, z: -8.6 }, { x: 5.0, z: -5.7 }, { x: 5.0, z: -2.8 }];
const BODIES: Vec2[] = [{ x: -1.6, z: -2.8 }, { x: 1.7, z: -3.1 }, { x: -2.2, z: -5.6 }, { x: 2.1, z: -5.9 }, { x: 0.1, z: -4.5 }, { x: 0.4, z: -7.0 }];
const BED: Vec2 = { x: 0, z: -9.3 };

const lino = () => tex.canvasTexture(1024, 1024, (g, w, h, rnd) => { const n = 8; const s = w / n; for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { const v = 118 + rnd() * 16; g.fillStyle = `rgb(${v * 0.9},${v},${v * 0.94})`; g.fillRect(i * s, k * s, s, s); g.strokeStyle = 'rgba(30,40,38,.7)'; g.lineWidth = 3; g.strokeRect(i * s, k * s, s, s); } for (let i = 0; i < 90; i++) { const x = rnd() * w; const y = rnd() * h; const r = 20 + rnd() * 90; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, ['rgba(40,34,24,.3)', 'rgba(24,50,40,.26)', 'rgba(170,180,170,.16)'][i % 3]!); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); } g.strokeStyle = 'rgba(20,18,16,.3)'; for (let i = 0; i < 24; i++) { g.lineWidth = 2; const y = rnd() * h; g.beginPath(); g.moveTo(rnd() * w, y); g.quadraticCurveTo(rnd() * w, y + 60 * rnd(), rnd() * w, y + 20); g.stroke(); } });
const wallTile = () => tex.canvasTexture(512, 512, (g, w, h, rnd) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = 150 + rnd() * 22; g.fillStyle = `rgb(${v * 0.92},${v},${v * 0.95})`; g.fillRect(x * 64, y * 64, 64, 64); g.strokeStyle = 'rgba(44,56,52,.65)'; g.lineWidth = 3; g.strokeRect(x * 64, y * 64, 64, 64); } for (let i = 0; i < 26; i++) { const x = rnd() * w; const l = 60 + rnd() * 240; const c = g.createLinearGradient(0, 0, 0, l); c.addColorStop(0, 'rgba(70,50,24,.4)'); c.addColorStop(1, 'rgba(70,50,24,0)'); g.fillStyle = c; g.fillRect(x, 0, 3 + rnd() * 9, l); } });

/** Tầng hầm bệnh viện: ngoài là hành lang có bàn trực, trong là nhà xác lát gạch, hai vách ngăn lạnh, cuối phòng kê chiếc giường số 144. */
export function createNhaXac(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x0a100f); scene.fog = new THREE.FogExp2(0x101a18, 0.03);
  { const m = lino(); if (m) { b.mats.tile.map?.dispose(); b.mats.tile.map = m; b.mats.tile.color.setHex(0xffffff); } } { const m = wallTile(); if (m) { b.mats.wallCold.map?.dispose(); b.mats.wallCold.map = m; b.mats.wallCold.color.setHex(0xffffff); b.mats.wallCold.roughness = 0.4; } } b.mats.cloth.color.setHex(0xc8d0cc); b.mats.steel.color.setHex(0x8a9498); b.mats.leaf.color.setHex(0x3a5a50);
  b.block('tile', 0, -0.12, -1.6, 14.4, 0.12, 19.6, { solid: false, tile: 5 });
  for (const s of [-1, 1]) { b.block('wallCold', s * 6.95, 0, -1.6, 0.24, 3.2, 19.4, { solid: false, tile: 1.7 }); b.block('leaf', s * 6.82, 0, 4.3, 0.04, 1.15, 7, { solid: false }); b.walls.push({ minX: s * 6.75 - 0.35, maxX: s * 6.75 + 0.35, minZ: -11, maxZ: 8 }); b.block('wallCold', s * 4.05, 0, 0.86, 5.6, 3.2, 0.24, { solid: false, tile: 1.7 }); b.walls.push({ minX: s > 0 ? 1.25 : -6.7, maxX: s > 0 ? 6.7 : -1.25, minZ: 0.66, maxZ: 1.06 }); b.block('steel', s * 1.28, 0, 0.86, 0.1, 2.35, 0.34, { solid: false }); }
  b.block('wallCold', 0, 2.35, 0.86, 2.6, 0.85, 0.24, { solid: false, tile: 1.7 }); b.block('steel', 0, 2.3, 0.86, 2.6, 0.08, 0.34, { solid: false });
  for (const [z, d] of [[-11.1, -1], [7.95, 1]] as const) { b.block('wallCold', 0, 0, z, 14.2, 3.2, 0.24, { solid: false, tile: 1.7 }); b.walls.push({ minX: -7, maxX: 7, minZ: z - 0.2, maxZ: z + (d < 0 ? 0.35 : 0.2) }); }
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(14.4, 19.6), b.mats.rock); m.rotation.x = Math.PI / 2; m.position.set(0, 3.2, -1.6); scene.add(m); }
  // Ống nước, máng điện trên trần
  for (const x of [-4.4, -4.1, 3.6]) { b.add(x === -4.1 ? 'brass' : 'steel', taperTube([v3(x, 3.0, -11), v3(x, 2.98, -4), v3(x, 3.0, 7.9)], () => 0.07, 6, 12)); for (let i = 0; i < 6; i++) b.block('black', x, 2.9, -10 + i * 3.3, 0.2, 0.3, 0.05, { solid: false }); }
  // Đèn huỳnh quang
  const tube = new THREE.MeshBasicMaterial({ color: 0xc0d8cc }); const dying = tube.clone(); for (const [x, z, m] of [[0, -8.0, tube], [-2.4, -4.0, tube], [2.4, -4.0, dying], [0, 3.0, tube], [0, 6.2, dying]] as const) { b.block('white', x, 3.08, z, 1.5, 0.08, 0.3, { solid: false }); for (const d of [-0.07, 0.07]) { const g = new THREE.CylinderGeometry(0.022, 0.022, 1.36, 10); g.rotateZ(Math.PI / 2); const q = new THREE.Mesh(g, m); q.position.set(x, 3.04, z + d); scene.add(q); } }

  // ----- Ngăn lạnh hai vách: ba cột ba tầng, tầng giữa kéo ra được -----
  const trays = SLOTS.map((p) => { const s = Math.sign(p.x); const wall = s * 6.55; b.block('steel', wall, 0, p.z, 0.6, 2.5, 2.3, { solid: false }); b.walls.push({ minX: s > 0 ? 6.2 : -6.9, maxX: s > 0 ? 6.9 : -6.2, minZ: p.z - 1.15, maxZ: p.z + 1.15 }); const face = s * 6.235; for (let r = 0; r < 3; r++) for (const d of [-0.56, 0.56]) { if (r === 1 && d < 0) continue; b.block('white', face, 0.12 + r * 0.8, p.z + d, 0.035, 0.7, 1.02, { solid: false }); b.block('black', face - s * 0.04, 0.42 + r * 0.8, p.z + d + 0.34, 0.05, 0.14, 0.05, { solid: false }); b.block('paper', face - s * 0.022, 0.62 + r * 0.8, p.z + d - 0.2, 0.012, 0.09, 0.2, { solid: false }); }
    const o = new THREE.Group(); o.position.set(face, 0.92, p.z - 0.56); scene.add(o); const slot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.7, 1.02), b.mats.black); slot.position.set(s * 0.006, 0.35, 0); o.add(slot); const door = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.7, 1.02), b.mats.white); const hinge = new THREE.Group(); hinge.position.set(-s * 0.02, 0.35, -0.51); door.position.z = 0.51; hinge.add(door); o.add(hinge); const tray = new THREE.Group(); o.add(tray); const plate = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.05, 0.78), b.mats.steel); plate.position.set(s * 0.5, 0.12, 0); plate.castShadow = true; tray.add(plate); const sheet = new THREE.Mesh(loft([[-0.8, 0.02, 0.02], [-0.72, 0.18, 0.1], [-0.2, 0.24, 0.14], [0.35, 0.2, 0.12], [0.62, 0.11, 0.11], [0.74, 0.02, 0.02]], { rows: 30, seg: 34, fold: (q, y) => 0.012 * Math.sin(q * 6 + y * 14) }), b.mats.cloth); sheet.geometry.rotateZ(Math.PI / 2); sheet.geometry.scale(0.64, 1, 1.3); sheet.position.set(s * 0.5, 0.24, 0); tray.add(sheet); const ring = mark(scene, new THREE.RingGeometry(0.62, 0.72, 44), 0x90ffb0, p); return { tray, hinge, sheet, ring, s, k: 0 }; });
  // Giường 144
  const bed = new THREE.Group(); bed.position.set(BED.x, 0, BED.z); scene.add(bed); { const add = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; bed.add(q); return q; }; add(new THREE.BoxGeometry(0.95, 0.06, 2.05), b.mats.steel, 0, 0.55, 0); add(new THREE.BoxGeometry(0.9, 0.12, 1.98), b.mats.cloth, 0, 0.64, 0); for (const z of [-1.03, 1.03]) { for (const x of [-0.42, 0.42]) { add(new THREE.CylinderGeometry(0.022, 0.022, 1.0, 10), b.mats.steel, x, 0.5, z); add(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 14), b.mats.black, x, 0.05, z).rotation.z = Math.PI / 2; } add(new THREE.BoxGeometry(0.86, 0.03, 0.03), b.mats.steel, 0, 0.98, z); add(new THREE.BoxGeometry(0.86, 0.03, 0.03), b.mats.steel, 0, 0.8, z); } add(new THREE.BoxGeometry(0.62, 0.1, 0.34), b.mats.white, 0, 0.74, -0.76); const num = tex.sign('144', '#d8d4c4', '#a01c18', 256, 128); if (num) add(new THREE.PlaneGeometry(0.42, 0.21), new THREE.MeshStandardMaterial({ map: num, roughness: 0.6 }), 0, 0.88, 1.055); } b.walls.push({ minX: -0.55, maxX: 0.55, minZ: BED.z - 1.1, maxZ: BED.z + 1.1, low: true });
  const shape = new THREE.Mesh(loft([[-0.85, 0.05, 0.02], [-0.78, 0.14, 0.09], [-0.2, 0.24, 0.13], [0.35, 0.26, 0.15], [0.55, 0.12, 0.1], [0.72, 0.13, 0.14], [0.86, 0.03, 0.03]], { rows: 44, seg: 44, fold: (q, y) => 0.014 * Math.sin(q * 5 + y * 17) }), b.mats.cloth); shape.geometry.rotateX(-Math.PI / 2); shape.position.set(BED.x, 0.76, BED.z); scene.add(shape);
  // Bồn rửa, xe đẩy, cân
  b.block('steel', -2.9, 0.78, -10.55, 1.5, 0.16, 0.6, { solid: false }); b.block('steel', -2.9, 0, -10.55, 1.3, 0.78, 0.5, { solid: false }); b.add('steel', taperTube([v3(-2.9, 0.94, -10.75), v3(-2.9, 1.3, -10.72), v3(-2.9, 1.32, -10.5), v3(-2.9, 1.22, -10.45)], () => 0.018, 20, 8)); b.walls.push({ minX: -3.7, maxX: -2.1, minZ: -10.9, maxZ: -10.2, low: true });
  b.block('steel', 2.9, 0.72, -10.5, 1.0, 0.03, 0.5, { solid: false }); b.block('steel', 2.9, 0.3, -10.5, 1.0, 0.03, 0.5, { solid: false }); for (const [x, z] of [[2.45, -10.72], [3.35, -10.72], [2.45, -10.28], [3.35, -10.28]] as const) b.cylinder('steel', x, 0, z, 0.015, 0.015, 0.9); for (let i = 0; i < 5; i++) b.cylinder(i % 2 ? 'ceramic' : 'brass', 2.55 + i * 0.17, 0.75, -10.5, 0.03, 0.045, 0.13 + (i % 3) * 0.03); b.walls.push({ minX: 2.35, maxX: 3.45, minZ: -10.9, maxZ: -10.2, low: true });
  // Bảng treo thẻ
  b.block('darkWood', 2.6, 1.25, 0.72, 1.5, 0.85, 0.05, { solid: false }); for (let i = 0; i < 6; i++) { b.block('paper', 2.08 + (i % 3) * 0.5, 1.72 - Math.floor(i / 3) * 0.36, 0.68, 0.2, 0.26, 0.015, { solid: false, rotY: ((i % 3) - 1) * 0.05 }); b.add('redCloth', taperTube([v3(2.08 + (i % 3) * 0.5, 2.06 - Math.floor(i / 3) * 0.36, 0.67), v3(2.08 + (i % 3) * 0.5, 1.96 - Math.floor(i / 3) * 0.36, 0.665)], () => 0.006, 4, 4)); }

  // ----- Hành lang ngoài: bàn trực, ghế nhựa, xe lăn, biển thoát hiểm -----
  b.block('white', -4.3, 0, 3.4, 2.4, 0.98, 0.7); b.block('floorWood', -4.3, 0.98, 3.4, 2.5, 0.05, 0.8, { solid: false }); b.block('paper', -4.8, 1.03, 3.4, 0.42, 0.03, 0.3, { solid: false, rotY: 0.15 }); b.block('black', -4.2, 1.03, 3.25, 0.22, 0.07, 0.18, { solid: false }); b.add('black', taperTube([v3(-4.3, 1.13, 3.25), v3(-4.2, 1.17, 3.25), v3(-4.1, 1.13, 3.25)], () => 0.025, 10, 8)); b.block('paper', -3.75, 1.035, 3.62, 0.17, 0.004, 0.24, { solid: false, rotY: -0.3 });
  const box = new THREE.Group(); box.position.set(-3.45, 1.03, 3.4); scene.add(box); { const add = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); box.add(q); return q; }; add(new THREE.BoxGeometry(0.34, 0.1, 0.26), b.mats.darkWood, 0, 0.05, 0); add(new THREE.BoxGeometry(0.31, 0.02, 0.23), b.mats.redCloth, 0, 0.1, 0); add(new THREE.BoxGeometry(0.34, 0.26, 0.03), b.mats.darkWood, 0, 0.17, -0.14).rotation.x = -0.25; }
  const bellShape = () => { const o = new THREE.Group(); const g = new THREE.LatheGeometry([[0, 0.1], [0.022, 0.098], [0.032, 0.08], [0.036, 0.045], [0.05, 0.008], [0.056, 0], [0.047, 0.003], [0.03, 0.045]].map(([r, y]) => new THREE.Vector2(r!, y!)), 32); o.add(new THREE.Mesh(g, b.mats.brass)); const h = new THREE.Mesh(taperTube([v3(0, 0.095, 0), v3(0, 0.15, 0), v3(0, 0.21, 0)], (k) => 0.012 + 0.005 * Math.sin(k * 9), 14, 10), b.mats.darkWood); o.add(h); const c = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 8), b.mats.black); c.position.y = -0.004; o.add(c); return o; }; const spare = bellShape(); spare.position.set(0, 0.14, 0); spare.rotation.x = Math.PI / 2; box.add(spare); const mine = bellShape(); mine.visible = false; mine.scale.setScalar(1.35); scene.add(mine);
  for (let i = 0; i < 4; i++) { const z = 3.4 + i * 0.62; b.block('leaf', 6.1, 0.42, z, 0.44, 0.05, 0.5, { solid: false }); b.block('leaf', 6.36, 0.5, z, 0.05, 0.45, 0.5, { solid: false }); } b.block('steel', 6.1, 0.36, 4.33, 0.06, 0.05, 2.5, { solid: false }); for (const z of [3.3, 5.35]) b.block('steel', 6.1, 0, z, 0.4, 0.36, 0.05, { solid: false }); b.walls.push({ minX: 5.8, maxX: 6.5, minZ: 3.1, maxZ: 5.6, low: true });
  { const x = 4.4; const z = 1.8; for (const s of [-1, 1]) { const t = new THREE.TorusGeometry(0.3, 0.02, 8, 34); t.rotateY(Math.PI / 2); t.translate(x + s * 0.3, 0.32, z); b.add('black', t); b.add('steel', taperTube([v3(x + s * 0.24, 0.5, z + 0.24), v3(x + s * 0.24, 0.95, z + 0.28), v3(x + s * 0.24, 1.0, z + 0.4)], () => 0.014, 12, 7)); b.block('black', x + s * 0.24, 0.68, z, 0.05, 0.03, 0.36, { solid: false }); } b.block('black', x, 0.46, z, 0.46, 0.05, 0.44, { solid: false }); b.block('black', x, 0.55, z + 0.24, 0.44, 0.42, 0.03, { solid: false }); b.walls.push({ minX: x - 0.4, maxX: x + 0.4, minZ: z - 0.4, maxZ: z + 0.4, low: true }); }
  const exit = tex.sign('LỐI THOÁT', '#0c5a34', '#d8ffe8', 512, 128); { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), new THREE.MeshBasicMaterial(exit ? { map: exit } : { color: 0x1a8a50 })); m.position.set(0, 2.62, 7.8); m.rotation.y = Math.PI; scene.add(m); } const plate = tex.sign('NHÀ XÁC', '#c8ccc4', '#1c2a26', 512, 128); { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.32), new THREE.MeshStandardMaterial({ roughness: 0.6, ...(plate ? { map: plate } : { color: 0xc8ccc4 }) })); m.position.set(0, 2.72, 0.985); scene.add(m); }
  b.block('steel', 0.3, 0, 7.8, 1.7, 2.3, 0.08, { solid: false }); b.block('black', 0.3, 0, 7.75, 0.02, 2.25, 0.02, { solid: false });
  // Vệt khói bệnh dọc chân tường
  const soft = tex.glow(); const fumeM = new THREE.SpriteMaterial({ color: 0x2c6a44, transparent: true, opacity: soft ? 0.3 : 0.05, depthWrite: false, ...(soft ? { map: soft } : {}) }); const fumes = Array.from({ length: 14 }, () => { const p = new THREE.Sprite(fumeM); scene.add(p); return p; });

  // ----- Nghi thức -----
  const sleepers = createSleepers(BODIES.length); scene.add(sleepers.object); const clouds = Array.from({ length: 6 }, () => mark(scene, new THREE.CircleGeometry(1, 48), 0x50e078, { x: 0, z: 0 })); const hear = mark(scene, new THREE.RingGeometry(BELL_HEAR - 0.06, BELL_HEAR, 90), 0xffe0a0); const pulse = mark(scene, new THREE.RingGeometry(0.94, 1, 80), 0xffd070); const dial = mark(scene, new THREE.RingGeometry(0.44, 0.53, 50), 0xffd070); let wave = 1;

  const gate = new THREE.Group(); { const glass = new THREE.MeshStandardMaterial({ color: 0x9ac0b4, transparent: true, opacity: 0.32, roughness: 0.1 }); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.25, 0.05), glass); m.position.set(s * 0.61, 1.13, 0); gate.add(m); const f = new THREE.Mesh(merged([[0, 0.05, 1.2, 0.1], [0, 2.22, 1.2, 0.08], [-0.58, 1.13, 0.05, 2.25], [0.58, 1.13, 0.05, 2.25]].map(([x, y, w, h]) => { const g = new THREE.BoxGeometry(w!, h!, 0.07); g.translate(s * 0.61 + x!, y!, 0); return g; })), b.mats.steel); gate.add(f); } } gate.position.set(0, 0, 0.86); gate.visible = false; scene.add(gate);
  scene.add(new THREE.HemisphereLight(0xb8d4cc, 0x26342e, 0.85)); const top = new THREE.DirectionalLight(0xd8fff0, 0.4); top.position.set(1, 9, 3); scene.add(top);
  const lights = [b.light(0xd0ffe8, 6.5, 12, 0, 2.3, -7.4), b.light(0xd8fff0, 7, 13, 0, 2.3, -3.6), b.light(0xe8fff4, 7, 11, 0, 2.3, 3.9), b.light(0x40d080, 7, 7, 0.4, 2.3, 7.0)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'so-truc', pos: { x: -4.8, z: 4.3 }, radius: 0.55, label: 'Sổ trực đêm' },
    { id: 'hop-kinh', pos: { x: -3.0, z: 2.6 }, radius: 0.6, label: 'Chiếc hộp Giả bán tiên gửi tới' },
    { id: 'chuong-cu', pos: { x: -3.5, z: 4.4 }, radius: 0.55, label: 'Mẩu giấy viết tay cạnh hộp' },
    { id: 'lenh-bai', pos: { x: 2.0, z: 4.6 }, radius: 0.6, label: 'Hỏi chuyện Ngô Hắc' },
    { id: 'the-chan', pos: { x: 2.6, z: -0.1 }, radius: 0.65, label: 'Bảng treo sáu cái thẻ' },
    { id: 'khoi-den', pos: { x: -1.9, z: -8.9 }, radius: 0.7, label: 'Vệt xích trên sàn gạch', needsAmNhan: true },
    { id: 'giuong-144', pos: { x: 0.2, z: -7.6 }, radius: 0.65, label: 'Kéo tấm khăn trên giường số 144' },
    { id: 'cua-ra', pos: { x: 0.3, z: 6.95 }, radius: 0.6, label: 'Vào thang máy, về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let r: BellRitual | null = null; let shut = false; let risen = false; let was = 0; const me = { x: 0, z: 0, yaw: 0 };
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.3, z: 6.0 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -6.0, maxX: 6.0, minZ: -10.2, maxZ: 0.5 },
    door: { minX: -1.25, maxX: 1.25, minZ: 0.62, maxZ: 1.08 }, lair: { x: 0, z: -8.2 },
    enemySpawn: { x: 0, z: -7.4 }, fightStart: { x: 0, z: -1.0 },
    bell: { bodies: BODIES, drawers: SLOTS },
    patrols: [],
    people: [
      { id: 'lenh-bai', outfit: 'ngo-hac', pos: { x: 2.8, z: 5.0 }, yaw: -2.2 },
      { id: 'ho-tu', outfit: 'ho-tu', pos: { x: -1.6, z: 5.6 }, yaw: 2.9, extra: true, awake: true },
    ],
    theme: 'nha-xac', dust: 0xb0d8c8, warm: 0.05,
    intro: 'Thang máy mở ra ở tầng B2. Lạnh, mùi thuốc sát trùng, đèn chớp từng hồi. Trên kia người ta đang ho, còn dưới này im lặng, chỉ có tiếng xích kéo rất chậm trên nền gạch.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; risen = closed; shape.visible = !closed && !shut; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'hop-kinh') spare.visible = false; },
    setDread(v) { dread = v; },
    setBell(q, at, yaw) { r = q; me.x = at.x; me.z = at.z; me.yaw = yaw; },
    setBroken() { r = null; shut = true; shape.visible = false; },
    update(dt) {
      t += dt; eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      BODIES.forEach((_, i) => { const x = r?.bodies[i]; if (!x || x.stored) { sleepers.set(i, null, 0, 0, 0); return; } const lift = x.hop > 0 ? 0.22 * Math.sin(Math.min(1, x.hop / 0.95) * Math.PI) : 0; const soon = x.calm > 0 ? 0 : Math.max(0, 1 - x.tickle / 1.4); sleepers.set(i, x.at, x.yaw, lift, soon); });
      trays.forEach((q, i) => { const d = r?.drawers[i]; const want = d && !d.full ? 1 : 0; q.k += (want - q.k) * Math.min(1, dt * 5); q.tray.position.x = -q.s * 1.02 * q.k; q.hinge.rotation.y = q.s * 1.75 * Math.min(1, q.k * 1.8); q.sheet.visible = shut || !!d?.full; q.tray.visible = q.k > 0.02; q.ring.material.opacity = want ? 0.5 + 0.3 * Math.sin(t * 5 + i) : 0; });
      clouds.forEach((m, i) => { const c = r?.clouds[i]; m.material.opacity = c ? 0.18 + 0.4 * (1 - c.left / c.total) : 0; if (c) { m.position.set(c.at.x, 0.036, c.at.z); m.scale.setScalar(c.radius); } });
      mine.visible = !!r; hear.material.opacity = r ? 0.2 : 0; const ready = !!r && r.wait <= 0; dial.material.opacity = r ? (ready ? 0.65 + 0.3 * Math.sin(t * 12) : 0.4) : 0; dial.material.color.setHex(ready ? 0x90ffa0 : 0xffb050); if (r) { const k = r.wait / BELL_GAP; if (r.wait > was + 0.01) wave = 0; was = r.wait; dial.position.set(me.x, 0.04, me.z); dial.scale.setScalar(ready ? 1 : 0.35 + 0.65 * (1 - k)); hear.position.set(me.x, 0.034, me.z); const sx = Math.sin(me.yaw); const sz = Math.cos(me.yaw); mine.position.set(me.x + sx * 0.36 - sz * 0.2, 1.3, me.z + sz * 0.36 + sx * 0.2); mine.rotation.set(0, me.yaw, Math.max(0, k - 0.4) * Math.sin(t * 34) * 0.9); } wave = Math.min(1, wave + dt * 1.8); pulse.material.opacity = r && wave < 1 ? 0.6 * (1 - wave) : 0; pulse.position.set(me.x, 0.05, me.z); pulse.scale.setScalar(0.3 + wave * (BELL_HEAR - 0.3));
      fumes.forEach((p, i) => { const k = (t * 0.05 + i / 14) % 1; const s = i % 2 ? 1 : -1; p.position.set(i < 5 ? Math.sin(i * 2.3 + t * 0.2) * 1.3 : s * (4.9 + Math.sin(i) * 0.4), 0.15 + k * 0.5, i < 5 ? -9.2 : -10 + ((i * 1.37) % 10)); p.scale.set(2.2, 0.8, 1); }); fumeM.opacity = (soft ? 1 : 0.2) * (shut ? 0.03 : 0.1 + 0.3 * eye + (risen ? 0.08 : 0));
      shape.scale.y = 1 + 0.05 * Math.sin(t * 1.3); const blink = Math.sin(t * 1.7) + Math.sin(t * 7.3) > 1.35 ? 0.25 : 1; dying.color.setHex(0xc0d8cc).multiplyScalar(blink);
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 1 ? 0.7 + 0.3 * blink : 1) * (1 - 0.2 * dread);
    },
    dispose: () => { sleepers.dispose(); tube.dispose(); dying.dispose(); soft?.dispose(); fumeM.dispose(); exit?.dispose(); plate?.dispose(); b.dispose(); },
  };
}
