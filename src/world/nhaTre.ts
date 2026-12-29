import * as THREE from 'three';
import type { MarbleRitual } from '../core/marbleRitual';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';

const BUCKETS: Vec2[] = [{ x: -3.3, z: -3.2 }, { x: 3.3, z: -4.8 }, { x: -1.2, z: -8 }];
const FROM: Vec2 = { x: 0, z: -5.6 };
const HANG = 2.15;

/** Cửa sổ nhìn ra mặt trăng đỏ và cái xích đu ngoài sân. */
const moonPane = (k: number, red = true) => tex.canvasTexture(256, 256, (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, red ? '#2a060a' : '#0e1626'); s.addColorStop(1, red ? '#5a1410' : '#2a3a54'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  if (k === 1) { const c = g.createRadialGradient(128, 96, 10, 128, 96, 130); c.addColorStop(0, red ? 'rgba(255,90,50,.8)' : 'rgba(210,225,255,.7)'); c.addColorStop(1, red ? 'rgba(255,40,20,0)' : 'rgba(160,190,255,0)'); g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = red ? '#e8542c' : '#e8ecf0'; g.beginPath(); g.arc(128, 96, 52, 0, 7); g.fill(); g.fillStyle = red ? 'rgba(120,20,12,.35)' : 'rgba(120,130,150,.35)'; for (const [x, y, r] of [[112, 84, 12], [142, 108, 16], [130, 74, 7]] as const) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
  g.strokeStyle = '#0c0406'; g.lineWidth = 5; if (k === 0) { g.beginPath(); g.moveTo(40, 256); g.lineTo(80, 110); g.lineTo(200, 110); g.lineTo(236, 256); g.stroke(); g.lineWidth = 2; for (const x of [110, 134]) { g.beginPath(); g.moveTo(x, 110); g.lineTo(x + 16, 200); g.stroke(); } g.fillStyle = '#0c0406'; g.fillRect(122, 198, 34, 6); } else { g.lineWidth = 6; let x = k * 60 + 20; g.beginPath(); g.moveTo(x, 256); for (let i = 0; i < 6; i++) { x += i % 2 ? 26 : -12; g.lineTo(x, 256 - (i + 1) * 30); } g.stroke(); }
  g.strokeStyle = '#7a7468'; g.lineWidth = 13; g.strokeRect(0, 0, w, h); g.lineWidth = 8; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, h); g.moveTo(0, 128); g.lineTo(w, 128); g.stroke();
}, false);
/** Tranh trẻ con dán tường: nhà, mặt trời, một người lớn tô đen tai to. */
const kidDrawing = (k: number) => tex.canvasTexture(256, 192, (g, w, h) => {
  g.fillStyle = ['#d8d0b8', '#c8d0c8', '#d8c8b8'][k % 3]!; g.fillRect(0, 0, w, h); g.lineWidth = 5; g.lineCap = 'round'; const man = (x: number, y: number, r: number, c: string, ear = 0) => { g.strokeStyle = c; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, y + r); g.lineTo(x, y + r * 3.4); g.moveTo(x - r * 1.3, y + r * 2); g.lineTo(x + r * 1.3, y + r * 2); g.moveTo(x - r, y + r * 5); g.lineTo(x, y + r * 3.4); g.lineTo(x + r, y + r * 5); g.stroke(); if (ear) for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * r * 1.7, y, r * 0.8, r * 1.4, 0, 0, 7); g.fill(); } };
  if (k % 3 === 0) { g.strokeStyle = '#a83a2a'; g.strokeRect(80, 90, 90, 70); g.beginPath(); g.moveTo(70, 90); g.lineTo(125, 45); g.lineTo(180, 90); g.stroke(); g.fillStyle = '#d89a2a'; g.beginPath(); g.arc(215, 38, 18, 0, 7); g.fill(); man(40, 95, 11, '#2a5a8a'); } else if (k % 3 === 1) { man(176, 40, 19, '#141014', 1); g.strokeStyle = '#7a4a2a'; g.lineWidth = 7; g.beginPath(); g.moveTo(152, 82); g.lineTo(104, 160); g.stroke(); man(44, 108, 10, '#a82a2a'); man(76, 108, 10, '#a82a2a'); } else { for (let i = 0; i < 5; i++) man(36 + i * 44, 80, 11, ['#2a6a4a', '#a83a2a', '#2a4a8a', '#8a5a1a', '#6a2a6a'][i]!); }
}, false);
const lino = () => tex.canvasTexture(512, 512, (g, w, h, rnd) => { const c = ['#5c7470', '#8a8468', '#7a5c54', '#5c6478']; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = c[(x + y * 2) % 4]!; g.fillRect(x * 128, y * 128, 128, 128); g.strokeStyle = 'rgba(20,16,14,.5)'; g.lineWidth = 3; g.strokeRect(x * 128, y * 128, 128, 128); } for (let i = 0; i < 90; i++) { const x = rnd() * w; const y = rnd() * h; const r = 10 + rnd() * 70; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(34,26,20,.35)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } });

/** Búp bê vải mắt khuy; s: -1 bé gái mặc váy, 1 bé trai mặc quần. */
function clothDoll(s: number, red: THREE.Material, skin: THREE.Material, dark: THREE.Material): THREE.Group {
  const o = new THREE.Group(); const add = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; o.add(q); return q; };
  add(loft(s < 0 ? [[0.12, 0.115, 0.095], [0.24, 0.07, 0.055], [0.34, 0.058, 0.045], [0.37, 0.03, 0.03]] : [[0.18, 0.065, 0.05], [0.28, 0.066, 0.05], [0.35, 0.06, 0.045], [0.37, 0.03, 0.03]], { rows: 16, seg: 30, fold: (q, y) => (y < 0.2 ? 0.006 * Math.sin(q * 9) : 0) }), red);
  add(new THREE.SphereGeometry(0.095, 24, 18), skin, 0, 0.46, 0).scale.set(1.05, 1, 0.9); add(new THREE.SphereGeometry(0.1, 24, 14, 0, 7, 0, 1.35), dark, 0, 0.47, -0.012).rotation.x = -0.35; for (const k of [-1, 1]) { add(new THREE.CylinderGeometry(0.017, 0.017, 0.008, 16), dark, k * 0.036, 0.468, 0.083).rotation.x = Math.PI / 2; add(new THREE.CapsuleGeometry(0.021, 0.12, 4, 10), s < 0 ? skin : red, k * 0.036, 0.09, 0); add(new THREE.CapsuleGeometry(0.018, 0.13, 4, 10), red, k * 0.095, 0.27, 0.02).rotation.z = k * 0.55; if (s < 0) { const b = add(new THREE.SphereGeometry(0.036, 14, 10), dark, k * 0.105, 0.47, -0.02); b.scale.y = 1.5; add(new THREE.TorusGeometry(0.018, 0.008, 6, 14), red, k * 0.1, 0.505, -0.01); } }
  add(taperTube([v3(-0.03, 0.428, 0.079), v3(0, 0.418, 0.086), v3(0.03, 0.428, 0.079)], () => 0.0035, 10, 5), red); return o;
}

/** Nhà trẻ bỏ hoang: phòng sinh hoạt và góc bếp phía trước; phòng ngủ trưa rộng phía sau, giường nhỏ sát tường, ba xô thép treo trên trần, cửa sổ toàn trăng đỏ. */
export function createNhaTre(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x140608); scene.fog = new THREE.FogExp2(0x2a1214, 0.022);
  { const m = lino(); if (m) { b.mats.tile.map?.dispose(); b.mats.tile.map = m; } } b.mats.wallCold.color.setHex(0xc8d4b8); b.mats.wallWarm.color.setHex(0xd8c8a0);
  b.block('stone', 0, -0.13, 3, 30, 0.12, 30, { solid: false, tile: 3 }); b.block('tile', 0, -0.02, -1.0, 12, 0.03, 18, { solid: false, tile: 4 });
  b.wall('wallCold', 'x', -9.9, -5.95, 5.95); for (const s of [-1, 1]) b.wall('wallCold', 'z', s * 5.95, -9.9, 7.4); b.wall('wallWarm', 'x', 0.75, -5.95, 5.95, [[0, 1.9]]); b.wall('wallWarm', 'x', 7.4, -5.95, 5.95, [[0.4, 1.5]]);
  b.walls.push({ minX: -0.5, maxX: 1.3, minZ: 7.4, maxZ: 7.9, low: false }); b.block('ceiling', 0, 3.0, -1.2, 12, 0.12, 17.4, { solid: false });
  // Chân tường sơn hai màu của trường học cũ
  for (const s of [-1, 1]) b.block('ceramic', s * 5.84, 0, -4.6, 0.03, 1.05, 10.3, { solid: false }); b.block('ceramic', 0, 0, -9.79, 11.6, 1.05, 0.03, { solid: false });

  // ----- Cửa sổ trăng đỏ, tranh dán tường, dây cờ giấy -----
  const panes = [-4.1, -1.4, 1.4, 4.1].map((x, i) => b.plane(moonPane(i), x, 1.95, -9.77, 1.5, 1.4, { unlit: true, color: 0xc8c0c0 }));
  for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1; b.plane(kidDrawing(i), s * 5.835, 1.45 + (i % 3) * 0.12, -1.2 - Math.floor(i / 2) * 1.9, 0.62, 0.46, { rotY: -s * Math.PI / 2 }); } for (let i = 0; i < 4; i++) b.plane(kidDrawing(i + 1), -4.6 + i * 0.85, 1.5, 0.86, 0.62, 0.46, {});
  { const flags: THREE.BufferGeometry[][] = [[], [], []]; for (let r = 0; r < 4; r++) { const z = -1.6 - r * 2.3; const at = (k: number) => v3(-5.8 + k * 11.6, 2.85 - Math.sin(k * Math.PI) * (0.32 + (r % 2) * 0.12), z + (r % 2 ? 0.7 : -0.5) * (k - 0.5)); b.add('black', taperTube([0, 0.25, 0.5, 0.75, 1].map(at), () => 0.004, 30, 4)); for (let i = 1; i < 26; i++) { if ((i * 7 + r) % 9 === 0) continue; const p = at(i / 26); const g = new THREE.ConeGeometry(0.085, 0.2, 3, 1); g.scale(1, 1, 0.06); g.rotateX(Math.PI); g.rotateZ(Math.sin(i * 3) * 0.14); g.translate(p.x, p.y - 0.1, p.z); flags[i % 3]!.push(g); } } (['redCloth', 'paper', 'ceramic'] as const).forEach((m, i) => flags[i]!.forEach((g) => b.add(m, g))); }

  // ----- Giường nhỏ sát hai vách, chăn nhàu -----
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = -1.5 - i * 1.75; b.block('paper', s * 5.5, 0.22, z, 0.62, 0.07, 1.25, { solid: false }); for (const [dx, dz] of [[-0.28, -0.6], [0.28, -0.6], [-0.28, 0.6], [0.28, 0.6]] as const) b.cylinder('steel', s * 5.5 + dx, 0, z + dz, 0.016, 0.016, dz < 0 ? 0.62 : 0.42, false, 8); b.block('white', s * 5.5, 0.29, z, 0.58, 0.08, 1.2, { solid: false }); { const g = loft([[-0.42, 0.3, 0.05], [0, 0.31, 0.075], [0.36, 0.29, 0.05]], { rows: 26, seg: 40, square: 3, fold: (q, y) => 0.013 * Math.sin(q * 5 + y * 17 + i) }); g.rotateX(Math.PI / 2); g.translate(s * 5.5, 0.39, z + 0.16); b.add(i % 2 ? 'pink' : 'ceramic', g); } b.block('cloth', s * 5.5, 0.37, z - 0.45, 0.4, 0.07, 0.24, { solid: false }); b.walls.push({ minX: s * 5.5 - 0.32, maxX: s * 5.5 + 0.32, minZ: z - 0.64, maxZ: z + 0.64, low: true }); }

  // ----- Ba xô thép, dây kéo, vòng dưới sàn -----
  const steel = new THREE.MeshStandardMaterial({ color: 0xc0c8cc, metalness: 0.75, roughness: 0.28, side: THREE.DoubleSide, emissive: 0x101214 });
  const pail = new THREE.LatheGeometry([[0, 0.72], [0.3, 0.72], [0.31, 0.7], [0.4, 0.06], [0.42, 0.03], [0.425, 0], [0.4, 0.0], [0.385, 0.05], [0.29, 0.68], [0, 0.69]].map(([x, y]) => new THREE.Vector2(x, y)), 48);
  const buckets = BUCKETS.map((p) => { const o = new THREE.Group(); const m = new THREE.Mesh(pail, steel); m.castShadow = true; o.add(m); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.012, 8, 40), steel); rim.rotation.x = Math.PI / 2; rim.position.y = 0.52; o.add(rim); o.position.set(p.x, HANG, p.z); scene.add(o); const line = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 1, 6), b.mats.cloth); scene.add(line); const pulley = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.022, 8, 22), b.mats.steel); pulley.position.set(p.x, 2.94, p.z); scene.add(pulley); const ring = mark(scene, new THREE.RingGeometry(0.82, 0.93, 56), 0xffc868, p); const disc = mark(scene, new THREE.CircleGeometry(0.82, 48), 0x60e080, p, 0.03); return { o, line, ring, disc, y: HANG, v: 0 }; });
  const marble = new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 14), new THREE.MeshStandardMaterial({ color: 0x3a9ad8, roughness: 0.06, emissive: 0x1a5a8a, emissiveIntensity: 0.9 })); marble.visible = false; scene.add(marble); const ping = mark(scene, new THREE.RingGeometry(0.92, 1, 48), 0x80d0ff);

  // ----- Chuông vào lớp bên vách phải, tay vịn thấp -----
  { const g = new THREE.LatheGeometry([[0, 0.2], [0.05, 0.19], [0.075, 0.12], [0.09, 0.05], [0.12, 0], [0.11, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 30); g.translate(5.62, 1.75, -0.35); b.add('brass', g); b.block('darkWood', 5.8, 1.98, -0.35, 0.36, 0.05, 0.08, { solid: false }); b.add('redCloth', taperTube([v3(5.62, 1.77, -0.35), v3(5.6, 1.4, -0.34), v3(5.62, 1.02, -0.35)], () => 0.009, 14, 6)); }

  // ----- Phòng sinh hoạt: kệ đồ chơi, bàn cô giáo, cầu trượt nhựa, góc bếp -----
  for (const y of [0.05, 0.45, 0.85]) b.block('paper', -5.55, y, 3.1, 0.5, 0.05, 2.4, { solid: false }); for (const z of [1.92, 3.1, 4.28]) b.block('paper', -5.55, 0, z, 0.5, 0.9, 0.05, { solid: false }); b.walls.push({ minX: -5.85, maxX: -5.28, minZ: 1.88, maxZ: 4.32, low: true }); for (let i = 0; i < 16; i++) { const z = 2.05 + (i % 8) * 0.28; const y = i < 8 ? 0.1 : 0.5; const m = (['redCloth', 'brass', 'ceramic', 'pink'] as const)[i % 4]!; if (i % 3) b.block(m, -5.5, y, z, 0.13, 0.13, 0.13, { solid: false, rotY: i }); else { const g = new THREE.SphereGeometry(0.09, 18, 14); g.translate(-5.5, y + 0.09, z); b.add(m, g); } }
  const bag = new THREE.Group(); bag.position.set(-5.5, 0.9, 3.5); scene.add(bag); { const m = new THREE.Mesh(loft([[0, 0.07, 0.07], [0.05, 0.11, 0.1], [0.12, 0.09, 0.085], [0.17, 0.035, 0.035], [0.22, 0.065, 0.06]], { rows: 26, seg: 34, fold: (q, y) => 0.006 * Math.sin(q * 9) * (y > 0.1 ? 1.6 : 0.4) }), b.mats.redCloth); m.castShadow = true; bag.add(m); [0x3a9ad8, 0x4ab060, 0xe0a030, 0xc04a40].forEach((c, i) => { const q = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), new THREE.MeshStandardMaterial({ color: c, roughness: 0.06, emissive: c, emissiveIntensity: 0.25 })); q.position.set(0.15 + (i % 2) * 0.05, 0.03, -0.1 + i * 0.07); bag.add(q); }); }
  b.block('darkWood', 4.7, 0.68, 2.0, 1.5, 0.05, 0.7, { solid: false }); for (const [x, z] of [[4.05, 1.72], [5.35, 1.72], [4.05, 2.28], [5.35, 2.28]] as const) b.block('darkWood', x, 0, z, 0.06, 0.68, 0.06, { solid: false }); b.walls.push({ minX: 3.95, maxX: 5.45, minZ: 1.65, maxZ: 2.35, low: true }); { const g = new THREE.BoxGeometry(0.34, 0.03, 0.46); g.rotateY(0.2); g.translate(4.5, 0.745, 2.02); b.add('paper', g); const r = new THREE.BoxGeometry(0.36, 0.012, 0.48); r.rotateY(0.2); r.translate(4.5, 0.735, 2.02); b.add('redCloth', r); }
  { // Tủ thép và bếp
    b.block('steel', 5.45, 0, 5.4, 0.8, 1.7, 1.3, { solid: true }); b.block('steel', 5.45, 0, 6.72, 0.8, 0.85, 1.1, { solid: true, low: true }); b.block('black', 5.04, 0.12, 5.12, 0.02, 1.45, 0.58, { solid: false }); b.block('brass', 5.02, 0.8, 5.7, 0.03, 0.2, 0.03, { solid: false }); { const g = loft([[-0.24, 0.12, 0.09], [0, 0.17, 0.13], [0.24, 0.12, 0.09]], { rows: 24, seg: 30, fold: (q, y) => 0.01 * Math.sin(q * 6 + y * 24) }); g.rotateX(Math.PI / 2); g.translate(5.05, 0.27, 5.12); b.add('cloth', g); } const pot = new THREE.CylinderGeometry(0.24, 0.22, 0.26, 26); pot.translate(5.45, 0.98, 6.75); b.add('steel', pot);
  }
  { const g = taperTube([v3(-3.0, 1.15, 6.65), v3(-2.5, 0.95, 6.6), v3(-1.9, 0.42, 6.55), v3(-1.45, 0.16, 6.5)], () => 0.17, 40, 14); g.scale(1, 1, 1); b.add('redCloth', g); for (const x of [-3.2, -2.85]) for (const z of [6.4, 6.9]) b.cylinder('brass', x, 0, z, 0.03, 0.03, 1.55, false, 10); b.block('ceramic', -3.02, 1.08, 6.65, 0.5, 0.05, 0.62, { solid: false }); b.walls.push({ minX: -3.35, maxX: -1.4, minZ: 6.3, maxZ: 7.0, low: true }); }
  // Dấu giày da và vệt thước kéo dài ra tới cửa phòng ngủ
  { const list: THREE.BufferGeometry[] = []; for (let i = 0; i < 9; i++) { const g = new THREE.CircleGeometry(0.05, 14); g.scale(0.8, 2, 1); g.rotateX(-Math.PI / 2); g.translate(0.9 + (i % 2 ? 0.1 : -0.1) + i * 0.12, 0.014, 1.5 + i * 0.36); list.push(g); } const m = new THREE.Mesh(merged(list), new THREE.MeshBasicMaterial({ color: 0x1a1210, transparent: true, opacity: 0.7, depthWrite: false })); scene.add(m); const l = new THREE.PlaneGeometry(0.04, 3.1); l.rotateX(-Math.PI / 2); l.rotateY(0.32); l.translate(1.78, 0.013, 2.95); scene.add(new THREE.Mesh(l, new THREE.MeshBasicMaterial({ color: 0x7a3a1a, transparent: true, opacity: 0.7, depthWrite: false }))); }

  // ----- Đôi búp bê, bóng trẻ sau giường -----
  const dskin = new THREE.MeshStandardMaterial({ color: 0xd8c0a4, roughness: 1 }); const dolls = [-1, 1].map((s) => { const o = clothDoll(s, b.mats.redCloth, dskin, b.mats.black); scene.add(o); return o; }); const SPOTS = [[-2.9, 1.35, 0.2], [2.55, 5.95, -2.3], [-4.7, 5.1, 1.9]] as const; let spot = 0;
  const shade = new THREE.MeshBasicMaterial({ color: 0xc8e8ff, transparent: true, opacity: 0, depthWrite: false }); const kids = Array.from({ length: 6 }, (_, i) => { const s = i % 2 ? 1 : -1; const o = new THREE.Group(); const h = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 14), shade); h.position.y = 0.62; const q = new THREE.Mesh(loft([[0.1, 0.12, 0.1], [0.35, 0.1, 0.08], [0.5, 0.06, 0.05]], { rows: 10, seg: 18 }), shade); o.add(h, q); o.position.set(s * 5.05, 0, -2.35 - Math.floor(i / 2) * 1.75 * (i > 3 ? 1.5 : 1)); scene.add(o); return o; });

  const gate = new THREE.Mesh(merged([-0.5, 0.5].map((x) => { const g = new THREE.BoxGeometry(0.93, 2.2, 0.06); g.translate(x, 1.1, 0); return g; })), b.mats.ceramic); gate.position.set(0, 0, 0.75); gate.castShadow = true; gate.visible = false; scene.add(gate);
  scene.add(new THREE.HemisphereLight(0xd8b0a8, 0x3a2824, 1.5)); const moon = new THREE.DirectionalLight(0xff7a58, 1.1); moon.position.set(-2, 8, -9); scene.add(moon);
  const lights = [b.light(0xff6a48, 18, 13, -1.4, 2.2, -8.2), b.light(0xffd0a0, 15, 12, 0, 2.6, -3.2), b.light(0xffc890, 15, 10, -2.6, 2.4, 3.4), b.light(0xc8dcd0, 12, 8, 3.8, 2.3, 4.4)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'bup-be-vai', pos: { x: -2.9, z: 2.0 }, radius: 0.75, label: 'Đôi búp bê nắm tay' },
    { id: 'so-diem-danh', pos: { x: 4.4, z: 2.9 }, radius: 0.65, label: 'Sổ điểm danh trên bàn' },
    { id: 'giay-da', pos: { x: 1.6, z: 3.5 }, radius: 0.6, label: 'Dấu giày da và vệt kéo dài' },
    { id: 'tu-bep', pos: { x: 4.5, z: 5.2 }, radius: 0.65, label: 'Tủ thép trong bếp' },
    { id: 'ke-do-choi', pos: { x: -4.8, z: 3.5 }, radius: 0.6, label: 'Túi bi ve trên kệ' },
    { id: 'tieng-dem', pos: { x: -4.5, z: -4.6 }, radius: 0.9, label: 'Tiếng đếm giữa phòng ngủ trưa', needsAmNhan: true },
    { id: 'chuong-lop', pos: { x: 5.1, z: -0.4 }, radius: 0.65, label: 'Giật chuông vào lớp' },
    { id: 'quach-ngoc', pos: { x: 3.0, z: 5.0 }, radius: 0.55, label: 'Nói chuyện với Quách Ngọc' },
    { id: 'di-luong', pos: { x: -3.6, z: 5.3 }, radius: 0.6, label: 'Nói chuyện với dì Lương' },
    { id: 'kinh-kiem', pos: { x: -1.3, z: 4.6 }, radius: 0.6, label: 'Nói chuyện với Kinh Kiếm' },
    { id: 'ho-tu', pos: { x: -1.2, z: 2.1 }, radius: 0.55, label: 'Nói chuyện với Hổ Tử' },
    { id: 'cua-ra', pos: { x: 0.4, z: 6.7 }, radius: 0.65, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let r: MarbleRitual | null = null; let me: Vec2 = { x: 0, z: 0 }; let broken = false; let fighting = false; let wait = 9; const all = [marble.material as THREE.Material, steel, dskin, shade];
  const place = () => { const [x, z, yaw] = SPOTS[spot]!; dolls.forEach((d, i) => { d.position.set(x + (i - 0.5) * 0.24 * Math.cos(yaw), 0, z - (i - 0.5) * 0.24 * Math.sin(yaw)); d.rotation.y = yaw; }); }; place();
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.4, z: 5.6 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -5.75, maxX: 5.75, minZ: -9.7, maxZ: 0.6 },
    door: { minX: -1.0, maxX: 1.0, minZ: 0.62, maxZ: 0.9 }, lair: { x: 0, z: -7.5 },
    enemySpawn: { x: 0, z: -7.4 }, fightStart: { x: 0, z: -1.0 },
    marbles: { buckets: BUCKETS, from: FROM, box: { minX: -4.6, maxX: 4.6, minZ: -9.2, maxZ: 0 } },
    patrols: [],
    people: [
      { id: 'quach-ngoc', outfit: 'quach-ngoc', pos: { x: 3.2, z: 5.6 }, yaw: -2.6 },
      { id: 'di-luong', outfit: 'di-luong', pos: { x: -4.3, z: 5.6 }, yaw: 1.9 },
      { id: 'kinh-kiem', outfit: 'kinh-kiem', pos: { x: -1.7, z: 5.2 }, yaw: 2.4 },
      { id: 'ho-tu', outfit: 'ho-tu', pos: { x: -1.6, z: 1.55 }, yaw: 0.6 },
    ],
    theme: 'nha-tre', dust: 0xe0a890, warm: 0.55,
    intro: 'Ngoài cổng trăng trắng, bước qua cổng trăng đỏ. Cờ giấy còn giăng từ lễ khai giảng sáu năm trước. Trên trần phòng ngủ trưa treo ba cái xô thép, không ai nhớ treo để làm gì.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; if (closed) fighting = true; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'ke-do-choi') bag.visible = false; },
    setDread(v) { dread = v; },
    setMarbles(q, at) { r = q; me = at; },
    setBroken() { r = null; broken = true; panes.forEach((p, i) => { const m = p.material as THREE.MeshBasicMaterial; const white = moonPane(i, false); if (!white) return; m.map?.dispose(); m.map = white; m.needsUpdate = true; }); },
    update(dt) {
      t += dt; eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      // Búp bê đổi chỗ khi không ai để ý
      if (!fighting && (wait -= dt) <= 0) { wait = 11; spot = (spot + 1) % SPOTS.length; place(); } dolls.forEach((d, i) => { d.rotation.z = Math.sin(t * 1.3 + i) * 0.05; if (r || broken) { const s = i ? 1 : -1; d.position.set(s * 0.14, 0, 0.3); d.rotation.y = Math.PI; d.position.y = broken ? Math.abs(Math.sin(t * 5)) * 0.08 : 0; } });
      shade.opacity = (broken ? 0.4 : r ? 0.12 : eye * 0.38) * (0.8 + 0.2 * Math.sin(t * 2)); kids.forEach((k, i) => { k.visible = shade.opacity > 0.01; k.position.y = broken ? 0.12 + 0.1 * Math.sin(t * 2.4 + i) : -0.12 + 0.05 * Math.sin(t * 1.5 + i); });
      const near = r ? r.near(me) : -1;
      buckets.forEach((k, i) => {
        const q = r?.buckets[i]; const p = BUCKETS[i]!; const onHead = !!q && q.used && r!.daze > 0 && Math.hypot(r!.pos.x - p.x, r!.pos.z - p.z) < 1; const want = !q ? (broken ? 0 : HANG) : q.up ? HANG : onHead ? 1.42 : 0;
        if (k.y > want + 0.01 && !(q?.up)) { k.v += 22 * dt; k.y = Math.max(want, k.y - k.v * dt); } else { k.v = 0; k.y += (want - k.y) * Math.min(1, dt * 3); }
        const tipped = (q?.used && !onHead) || (broken && !q); k.o.position.set(onHead ? r!.pos.x : p.x + (tipped ? 0.5 : 0), k.y + (tipped ? 0.4 : 0), onHead ? r!.pos.z : p.z); k.o.rotation.z = tipped ? 1.62 : onHead ? Math.sin(t * 30) * 0.08 : Math.sin(t * 1.1 + i * 2) * 0.035; k.o.rotation.y = tipped ? i * 2 : 0;
        const top = k.y + 0.72; k.line.visible = !tipped; k.line.scale.y = Math.max(0.01, 2.94 - top); k.line.position.set(p.x, (2.94 + top) / 2, p.z);
        const under = !!q?.up && Math.hypot(r!.pos.x - p.x, r!.pos.z - p.z) <= 0.95; k.ring.material.color.setHex(under ? 0x60ff80 : i === near ? 0xffd880 : 0x9a8a70); k.ring.material.opacity = q?.up ? (under ? 0.95 : i === near ? 0.7 : 0.35) : 0; k.disc.material.opacity = under ? 0.3 + 0.12 * Math.sin(t * 12) : 0;
      });
      const m = r?.marble; marble.visible = !!m; ping.material.opacity = 0; if (m) { const k = Math.min(1, (2.6 - m.left) / 0.55); const e = 1 - (1 - k) ** 2; marble.position.set(m.from.x + (m.at.x - m.from.x) * e, 0.055 + Math.sin(k * Math.PI) * 0.7 * (1 - k), m.from.z + (m.at.z - m.from.z) * e); marble.rotation.x = t * 9; const w = (t * 1.3) % 1; ping.position.set(m.at.x, 0.05, m.at.z); ping.scale.setScalar(0.15 + w * 0.8); ping.material.opacity = k >= 1 ? 0.6 * (1 - w) : 0; }
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 1 ? 0.85 + 0.15 * Math.sin(t * 21) * Math.sin(t * 3.7) : 1) * (1 - 0.18 * dread); if (broken) lights[0]!.l.color.lerp(new THREE.Color(0xc8d8ff), dt * 1.5);
    },
    dispose: () => { for (const m of all) m.dispose(); b.dispose(); },
  };
}
