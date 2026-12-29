import * as THREE from 'three';
import { ASH_MAX, type AshRitual } from '../core/ashRitual';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';

/** Bốn miệng cống thoát sàn, chung một đường ống. */
const DRAINS: Vec2[] = [{ x: -4.2, z: -1.9 }, { x: 4.2, z: -1.9 }, { x: -4.2, z: -7.6 }, { x: 4.2, z: -7.6 }];
const URN: Vec2 = { x: -5.75, z: -4.8 };
const TUB: Vec2 = { x: 0, z: -9.95 };

/** Giấy dán tường sọc hoa cũ, ố nước từ trên xuống. */
const paperWall = () => tex.canvasTexture(512, 512, (g, w, h, rnd) => {
  g.fillStyle = '#6a5548'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(38,26,24,.34)'; g.fillRect(x, 0, 30, h); g.fillStyle = 'rgba(190,150,100,.22)'; g.fillRect(x + 31, 0, 2, h); for (let y = 20 + (x % 128) / 2; y < h; y += 64) { g.beginPath(); for (let k = 0; k < 6; k++) g.ellipse(x + 48 + Math.sin(k * 1.05) * 6, y + Math.cos(k * 1.05) * 6, 4, 2.4, k, 0, 7); g.fill(); } }
  for (let i = 0; i < 26; i++) { const x = rnd() * w; const l = 60 + rnd() * 300; const q = g.createLinearGradient(0, 0, 0, l); q.addColorStop(0, 'rgba(18,16,14,.42)'); q.addColorStop(1, 'rgba(18,16,14,0)'); g.fillStyle = q; g.fillRect(x, 0, 5 + rnd() * 26, l); }
});
const carpet = () => tex.canvasTexture(512, 512, (g, w, h, rnd) => {
  g.fillStyle = '#4a1c1e'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(176,130,70,.5)'; g.lineWidth = 5;
  for (let x = 0; x <= w; x += 128) for (let y = 0; y <= h; y += 128) { g.beginPath(); g.moveTo(x, y - 56); g.lineTo(x + 56, y); g.lineTo(x, y + 56); g.lineTo(x - 56, y); g.closePath(); g.stroke(); g.beginPath(); g.arc(x, y, 14, 0, 7); g.stroke(); }
  for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,.16)' : 'rgba(255,220,190,.05)'; g.fillRect(rnd() * w, rnd() * h, 2, 3); }
});

/** Tầng hai khách sạn: phía trước là hành lang đoàn phim bày máy quay, đèn, bàn cúng tổ; phía sau là căn phòng cuối dựng làm trường quay phòng tắm. */
export function createKhachSan(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x0d0f10); scene.fog = new THREE.FogExp2(0x15191a, 0.032);
  { const m = paperWall(); if (m) { b.mats.wallWarm.map?.dispose(); b.mats.wallWarm.map = m; b.mats.wallWarm.color.setHex(0xffffff); } } b.mats.tile.color.setHex(0xc4ccc8); b.mats.white.color.setHex(0xa8a69e);
  { const m = carpet(); if (m) { b.mats.cloth.map = m; b.mats.cloth.color.setHex(0xffffff); } }
  b.block('cloth', 0, -0.1, 4.3, 13.2, 0.1, 7.2, { solid: false, tile: 3 }); b.block('tile', 0, -0.1, -5.0, 13.2, 0.1, 11.6, { solid: false, tile: 2.4 });
  // Tường, trần
  for (const s of [-1, 1]) { b.block('wallWarm', s * 6.7, 0, 4.3, 0.3, 3.1, 7.2, { solid: false, tile: 2 }); b.block('tile', s * 6.7, 0, -5.0, 0.3, 1.5, 11.6, { solid: false, tile: 2 }); b.block('wallCold', s * 6.7, 1.5, -5.0, 0.3, 1.6, 11.6, { solid: false, tile: 2 }); b.block('brass', s * 6.53, 1.48, -5.0, 0.04, 0.05, 11.4, { solid: false }); b.walls.push({ minX: s * 6.6 - 0.25, maxX: s * 6.6 + 0.25, minZ: -11, maxZ: 8 }); }
  b.block('tile', 0, 0, -10.95, 13.4, 1.5, 0.3, { solid: false, tile: 2 }); b.block('wallCold', 0, 1.5, -10.95, 13.4, 1.6, 0.3, { solid: false, tile: 2 }); b.block('wallWarm', 0, 0, 7.95, 13.4, 3.1, 0.3, { solid: false, tile: 2 }); b.walls.push({ minX: -6.8, maxX: 6.8, minZ: -11.2, maxZ: -10.7 }, { minX: -6.8, maxX: 6.8, minZ: 7.7, maxZ: 8.1 });
  for (const s of [-1, 1]) { b.block('wallWarm', s * 3.95, 0, 0.94, 5.4, 3.1, 0.14, { solid: false, tile: 2 }); b.block('tile', s * 3.95, 0, 0.8, 5.4, 1.5, 0.14, { solid: false, tile: 2 }); b.block('wallCold', s * 3.95, 1.5, 0.8, 5.4, 1.6, 0.14, { solid: false, tile: 2 }); b.block('darkWood', s * 1.25, 0, 0.87, 0.12, 2.4, 0.34, { solid: false }); b.walls.push({ minX: s > 0 ? 1.25 : -6.6, maxX: s > 0 ? 6.6 : -1.25, minZ: 0.64, maxZ: 1.05 }); }
  b.block('darkWood', 0, 2.36, 0.87, 2.6, 0.12, 0.34, { solid: false }); b.block('wallWarm', 0, 2.48, 0.9, 2.6, 0.62, 0.2, { solid: false });
  b.block('ceiling', 0, 3.1, 4.4, 13.4, 0.1, 7.2, { solid: false }); b.block('wallCold', 0, 3.1, -5.0, 13.4, 0.1, 11.9, { solid: false, tile: 4 });
  // Cửa phòng hai bên hành lang, đèn tường
  for (const s of [-1, 1]) for (const [i, z] of [2.4, 5.6].entries()) { b.block('redWood', s * 6.51, 0, z, 0.07, 2.2, 1.0, { solid: false }); for (const d of [-0.55, 0.55]) b.block('darkWood', s * 6.5, 0, z + d, 0.1, 2.25, 0.1, { solid: false }); b.block('darkWood', s * 6.5, 2.2, z, 0.1, 0.1, 1.2, { solid: false }); const g = new THREE.SphereGeometry(0.035, 12, 10); g.translate(s * 6.44, 1.0, z - s * 0.38); b.add('brass', g); b.plane(tex.sign(`20${i * 2 + (s > 0 ? 2 : 1)}`, '#2a1a10', '#d0a860', 128, 64), s * 6.46, 1.62, z, 0.24, 0.12, { rotY: -s * Math.PI / 2 }); }
  b.plane(tex.sign('PHÒNG 209', '#2a1a10', '#d0a860', 256, 64), 0, 2.72, 1.02, 0.9, 0.22, {});
  const glass = new THREE.MeshBasicMaterial({ color: 0xffd8a0 }); const lamps = merged([-1, 1].flatMap((s) => [1.5, 4.0, 7.0].map((z) => { const g = loft([[-0.12, 0.05, 0.05], [0, 0.09, 0.09], [0.12, 0.06, 0.06]], { rows: 10, seg: 18 }); g.translate(s * 6.4, 2.05, z); return g; }))); scene.add(new THREE.Mesh(lamps, glass));

  // ----- Phía trước: máy quay, ray, đèn trường quay, ghế đạo diễn, bàn trang điểm, bàn cúng tổ -----
  { const x = 1.9; const z = 2.4; for (const a of [0, 2.1, 4.2]) b.add('steel', taperTube([v3(x, 1.15, z), v3(x + Math.sin(a) * 0.42, 0, z + Math.cos(a) * 0.42)], () => 0.018, 6, 6)); b.block('black', x, 1.16, z, 0.24, 0.26, 0.46, { solid: false }); b.block('black', x + 0.02, 1.43, z + 0.05, 0.08, 0.2, 0.32, { solid: false }); const g = new THREE.CylinderGeometry(0.075, 0.09, 0.22, 20); g.rotateX(Math.PI / 2); g.translate(x, 1.29, z - 0.32); b.add('steel', g); b.walls.push({ minX: x - 0.35, maxX: x + 0.35, minZ: z - 0.4, maxZ: z + 0.35, low: true }); }
  const beam = new THREE.MeshBasicMaterial({ color: 0xfff0d0 }); for (const [x, z, r] of [[-2.4, 1.6, 0.5], [5.6, 1.7, -0.7]] as const) { for (const a of [0.3, 2.4, 4.5]) b.add('steel', taperTube([v3(x, 0.7, z), v3(x + Math.sin(a) * 0.36, 0, z + Math.cos(a) * 0.36)], () => 0.014, 6, 6)); b.cylinder('steel', x, 0.6, z, 0.016, 0.016, 1.6); b.block('black', x, 2.05, z, 0.5, 0.36, 0.2, { solid: false, rotY: r }); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28), beam); p.position.set(x - Math.sin(r) * 0.11, 2.23, z - Math.cos(r) * 0.11); p.rotation.y = r + Math.PI; scene.add(p); b.walls.push({ minX: x - 0.25, maxX: x + 0.25, minZ: z - 0.25, maxZ: z + 0.25, low: true }); }
  for (const dx of [-0.35, 0.35]) b.block('steel', 0.1 + dx, 0, 3.7, 0.05, 0.03, 4.2, { solid: false }); for (let i = 0; i < 8; i++) b.block('darkWood', 0.1, 0, 1.9 + i * 0.52, 0.9, 0.015, 0.1, { solid: false });
  b.block('redWood', -5.7, 0.72, 4.1, 0.8, 0.06, 1.5); for (const dz of [-0.65, 0.65]) for (const dx of [-0.3, 0.3]) b.block('redWood', -5.7 + dx, 0, 4.1 + dz, 0.06, 0.72, 0.06, { solid: false }); { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.9), new THREE.MeshStandardMaterial({ color: 0x5a686c, roughness: 0.12, metalness: 0.75 })); m.position.set(-6.45, 1.55, 4.1); m.rotation.y = Math.PI / 2; scene.add(m); const bulbs = Array.from({ length: 10 }, (_, i) => { const g = new THREE.SphereGeometry(0.035, 10, 8); g.translate(-6.42, 1.1 + (i % 5) * 0.22, i < 5 ? 3.42 : 4.78); return g; }); scene.add(new THREE.Mesh(merged(bulbs), glass)); for (let i = 0; i < 9; i++) b.cylinder(i % 2 ? 'pink' : 'brass', -5.85 + (i % 3) * 0.13, 0.78, 3.6 + i * 0.12, 0.022, 0.026, 0.1 + (i % 3) * 0.04); }
  b.block('paper', 3.55, 0.47, 5.75, 0.32, 0.04, 0.24, { solid: false, rotY: 0.3 }); { const x = 3.55; const z = 5.75; b.block('black', x, 0.42, z, 0.55, 0.04, 0.5, { solid: false }); b.block('black', x, 0.62, z + 0.26, 0.55, 0.34, 0.03, { solid: false }); for (const s of [-1, 1]) { b.add('darkWood', taperTube([v3(x + s * 0.28, 0, z - 0.22), v3(x + s * 0.28, 0.95, z + 0.28)], () => 0.018, 4, 6)); b.add('darkWood', taperTube([v3(x + s * 0.28, 0, z + 0.22), v3(x + s * 0.28, 0.66, z - 0.24)], () => 0.018, 4, 6)); } b.walls.push({ minX: x - 0.32, maxX: x + 0.32, minZ: z - 0.28, maxZ: z + 0.32, low: true }); }
  b.block('redCloth', 5.7, 0.0, 4.0, 0.9, 0.82, 1.5); b.block('redWood', 5.7, 0.82, 4.0, 0.96, 0.05, 1.56, { solid: false }); { const g = loft([[0, 0.08, 0.08], [0.05, 0.13, 0.13], [0.15, 0.14, 0.14], [0.18, 0.12, 0.12]], { rows: 16, seg: 30 }); g.translate(5.75, 0.87, 4.0); b.add('brass', g); } const sticks = merged([-1, 0, 1].map((i) => { const g = new THREE.CylinderGeometry(0.004, 0.004, 0.24, 5); g.translate(5.75 + i * 0.03, 1.13, 4.0); return g; })); scene.add(new THREE.Mesh(sticks, b.mats.redWood)); const jarAsh = new THREE.Mesh(loft([[0, 0.09, 0.09], [0.1, 0.12, 0.12], [0.18, 0.08, 0.08], [0.21, 0.1, 0.1], [0.27, 0.02, 0.02]], { rows: 20, seg: 30 }), new THREE.MeshStandardMaterial({ color: 0xa8752c, roughness: 0.4, emissive: 0x1c1004 })); jarAsh.position.set(5.5, 0.87, 3.5); scene.add(jarAsh); for (let i = 0; i < 4; i++) { const g = new THREE.SphereGeometry(0.055, 14, 10); g.translate(5.6 + (i % 2) * 0.12, 0.92, 4.45 + Math.floor(i / 2) * 0.12); b.add('redCloth', g); }
  // Sơ đồ đường ống treo cạnh cửa
  { const m = tex.canvasTexture(512, 384, (g, w, h) => { g.fillStyle = '#c8c0a4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a3a50'; g.lineWidth = 7; g.strokeRect(24, 24, w - 48, h - 48); g.beginPath(); g.moveTo(110, 100); g.lineTo(110, 290); g.lineTo(400, 290); g.lineTo(400, 100); g.lineTo(110, 100); g.moveTo(256, 100); g.lineTo(256, 50); g.stroke(); for (const [x, y] of [[110, 100], [400, 100], [110, 290], [400, 290]] as const) { g.beginPath(); g.fillStyle = '#c8c0a4'; g.arc(x, y, 24, 0, 7); g.fill(); g.stroke(); } g.fillStyle = '#7a1c14'; g.font = 'bold 30px serif'; g.fillText('ỐNG THOÁT TẦNG 2', 118, 210); }, false); b.plane(m, -4.6, 1.6, 1.03, 1.2, 0.85, { ...(m ? {} : { color: 0xa09880 }) }); }

  // ----- Phía sau: phòng tắm trường quay -----
  { // Thành bồn đi lên phía ngoài, gập ở vành rồi đi xuống lòng bồn
    const g = new THREE.LatheGeometry([[0.02, 0.16], [0.62, 0.17], [0.82, 0.26], [0.92, 0.48], [0.97, 0.64], [1.0, 0.68], [1.0, 0.71], [0.96, 0.73], [0.91, 0.7], [0.87, 0.5], [0.74, 0.32], [0.02, 0.28]].map(([r, y]) => new THREE.Vector2(r, y)), 90); g.scale(1.1, 1, 0.54); g.translate(TUB.x, 0, TUB.z); b.add('white', g); for (const [x, z] of [[-0.75, -0.3], [0.75, -0.3], [-0.75, 0.3], [0.75, 0.3]] as const) b.add('brass', taperTube([v3(TUB.x + x, 0.26, TUB.z + z * 0.8), v3(TUB.x + x * 1.1, 0.12, TUB.z + z * 1.15), v3(TUB.x + x * 1.05, 0, TUB.z + z * 1.25)], (k) => 0.045 * (1 - k * 0.3), 10, 8)); b.add('brass', taperTube([v3(0.0, 0.3, -10.65), v3(0.0, 1.15, -10.62), v3(0.0, 1.22, -10.35), v3(0.0, 1.1, -10.2)], () => 0.026, 24, 9)); for (const s of [-1, 1]) { const q = new THREE.TorusGeometry(0.05, 0.013, 7, 18); q.translate(s * 0.14, 1.0, -10.58); b.add('brass', q); } b.walls.push({ minX: -1.1, maxX: 1.1, minZ: -10.5, maxZ: -9.42, low: true }); }
  const dark = new THREE.MeshStandardMaterial({ color: 0x0a1012, roughness: 0.04, metalness: 0.3 }); const pool = new THREE.Mesh((() => { const g = new THREE.CircleGeometry(1, 50); g.scale(0.97, 0.43, 1); return g; })(), dark); pool.rotation.x = -Math.PI / 2; pool.position.set(TUB.x, 0.58, TUB.z); scene.add(pool);
  // Rèm tắm hai bên bồn
  const drape = new THREE.MeshStandardMaterial({ color: 0x7e8a86, roughness: 0.7, side: THREE.DoubleSide, transparent: true, opacity: 0.88 }); const curtains = [-1, 1].map((s) => { const g = new THREE.PlaneGeometry(0.9, 2.2, 40, 12); const p = g.attributes.position!; for (let i = 0; i < p.count; i++) p.setZ(i, 0.06 * Math.sin(p.getX(i) * 42) * (1.1 - p.getY(i) * 0.2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, drape); m.position.set(s * 1.75, 1.35, -9.9); m.rotation.y = s * 0.5; scene.add(m); return m; }); b.add('steel', taperTube([v3(-2.3, 2.5, -9.95), v3(0, 2.5, -9.6), v3(2.3, 2.5, -9.95)], () => 0.016, 24, 7));
  // Bồn rửa, gương nứt, giá khăn sát vách
  b.block('white', 5.95, 0.72, -4.6, 0.7, 0.14, 1.5, { solid: false }); b.block('darkWood', 6.05, 0, -4.6, 0.5, 0.72, 1.3, { solid: false }); b.walls.push({ minX: 5.6, maxX: 6.5, minZ: -5.35, maxZ: -3.85, low: true }); { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), new THREE.MeshStandardMaterial({ color: 0x4e5e62, roughness: 0.1, metalness: 0.8 })); m.position.set(6.52, 1.75, -4.6); m.rotation.y = -Math.PI / 2; scene.add(m); for (let i = 0; i < 7; i++) { const a = i * 0.9; b.add('black', taperTube([v3(6.5, 1.85, -4.4), v3(6.5, 1.85 + Math.sin(a) * 0.3, -4.4 + Math.cos(a) * 0.3), v3(6.5, 1.85 + Math.sin(a + 0.2) * 0.5, -4.4 + Math.cos(a + 0.2) * 0.55)], () => 0.004, 5, 4)); } }
  // Hương án có lư tro đặt sát vách trái
  b.block('redWood', URN.x - 0.4, 0, URN.z, 0.5, 0.75, 1.1); { const g = loft([[0, 0.12, 0.12], [0.06, 0.2, 0.2], [0.2, 0.22, 0.22], [0.25, 0.19, 0.19], [0.27, 0.21, 0.21]], { rows: 20, seg: 36 }); g.translate(URN.x - 0.4, 0.75, URN.z); b.add('brass', g); }
  const heap = new THREE.Mesh((() => { const g = new THREE.SphereGeometry(0.18, 20, 12); g.scale(1, 0.4, 1); return g; })(), new THREE.MeshStandardMaterial({ color: 0xa89a7a, roughness: 1, emissive: 0x2a1c06 })); heap.position.set(URN.x - 0.4, 1.0, URN.z); scene.add(heap);
  // Ống nước chạy dọc trần, cống sàn
  for (const x of [-6.2, 6.2]) { b.add('steel', taperTube([v3(x, 2.85, 0.4), v3(x, 2.85, -10.6)], () => 0.05, 6, 10)); b.add('steel', taperTube([v3(x, 2.85, -10.4), v3(x, 0.05, -10.4)], () => 0.05, 6, 10)); }
  const grate = merged(DRAINS.flatMap((p) => [new THREE.TorusGeometry(0.3, 0.035, 8, 34), ...Array.from({ length: 5 }, (_, i) => new THREE.BoxGeometry(2 * Math.sqrt(0.09 - ((i - 2) * 0.1) ** 2), 0.03, 0.02).translate(0, (i - 2) * 0.1, 0))].map((g) => { g.rotateX(-Math.PI / 2); g.translate(p.x, 0.02, p.z); return g; }))); scene.add(new THREE.Mesh(grate, b.mats.steel)); for (const p of DRAINS) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.29, 30), b.mats.black); m.rotation.x = -Math.PI / 2; m.position.set(p.x, 0.012, p.z); scene.add(m); }
  // Vệt nước đen từ bồn ra cống
  const inkMat = new THREE.MeshStandardMaterial({ color: 0x0c1012, roughness: 0.08, transparent: true, opacity: 0.6 }); for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.12 + (i % 4) * 0.09, 20), inkMat); m.rotation.x = -Math.PI / 2; const k = i / 13; m.position.set(1.1 + k * 2.9 + 0.15 * Math.sin(i * 3), 0.008 + i * 0.0003, -9.2 + k * 1.5 + 0.12 * Math.cos(i * 2)); scene.add(m); }

  // ----- Nghi thức: vệt tro, sợi dây chuyền -----
  const N = 520; const ashGeo = new THREE.PlaneGeometry(0.62, 0.62); ashGeo.rotateX(-Math.PI / 2);
  // Nhúm tro: bụi mịn dày ở giữa, vụn lấm tấm tan dần ra mép
  const dustMap = tex.canvasTexture(256, 256, (g, w, h, rnd) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const a = rnd() * 6.283; const d = (rnd() + rnd() + rnd()) / 3 * w * 0.62; const q = 0.6 + rnd() ** 3 * 5; const v = Math.floor(120 + rnd() * 110); g.fillStyle = `rgba(${v},${v - 6},${v - 18},${0.2 + rnd() * 0.5})`; g.beginPath(); g.arc(w / 2 + Math.cos(a) * d * 0.72, h / 2 + Math.sin(a) * d * 0.72, q, 0, 7); g.fill(); } });
  const ashes = new THREE.InstancedMesh(ashGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, ...(dustMap ? { map: dustMap } : {}) }), N); ashes.frustumCulled = false; ashes.count = 0; for (let i = 0; i < N; i++) ashes.setColorAt(i, new THREE.Color(0xb8a880)); scene.add(ashes); const M = new THREE.Matrix4(); const FRESH = new THREE.Color(0xe0c480); const STALE = new THREE.Color(0x8a8070); const tint = new THREE.Color();
  const start = mark(scene, new THREE.RingGeometry(0.42, 0.5, 40), 0x80ffc0); const refill = mark(scene, new THREE.RingGeometry(0.9, 1.0, 50), 0xffd070, { x: URN.x + 0.35, z: URN.z });
  const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshStandardMaterial({ color: 0x3c4e52, roughness: 0.05, emissive: 0x0c1416, transparent: true, opacity: 0.85 }), 16); bubbles.frustumCulled = false; bubbles.count = 0; scene.add(bubbles); const boil = mark(scene, new THREE.RingGeometry(0.42, 0.52, 44), 0xffb050);
  const locket = new THREE.Group(); { const chain = new THREE.TorusGeometry(0.11, 0.007, 6, 36); const m = new THREE.Mesh(chain, b.mats.brass); locket.add(m); const v = new THREE.Mesh(loft([[-0.06, 0.016, 0.016], [0, 0.02, 0.02], [0.03, 0.009, 0.009]], { rows: 10, seg: 14 }), new THREE.MeshStandardMaterial({ color: 0x9a1c2c, roughness: 0.1, emissive: 0x3a040a })); v.position.y = -0.14; locket.add(v); } locket.visible = false; scene.add(locket);

  const gate = new THREE.Group(); { const m = new THREE.Mesh(new THREE.BoxGeometry(2.36, 2.32, 0.08), b.mats.redWood); m.position.y = 1.16; m.castShadow = true; gate.add(m); const k = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), b.mats.brass); k.position.set(0.9, 1.05, -0.07); gate.add(k); } gate.position.set(0, 0, 0.87); gate.visible = false; scene.add(gate);
  const soft = tex.glow(); const steam = new THREE.SpriteMaterial({ color: 0x8a9c9c, transparent: true, opacity: soft ? 0.14 : 0.03, depthWrite: false, ...(soft ? { map: soft } : {}) }); const puffs = Array.from({ length: 10 }, (_, i) => { const p = new THREE.Sprite(steam); p.scale.set(3 + (i % 3), 1.1 + (i % 2) * 0.4, 1); scene.add(p); return p; });
  scene.add(new THREE.HemisphereLight(0xb8c4c4, 0x3a302c, 1.5)); const key = new THREE.DirectionalLight(0xd0dcdc, 0.8); key.position.set(3, 11, 4); scene.add(key);
  const lights = [b.light(0xa8d0cc, 20, 13, 0, 2.7, -7.6), b.light(0xc0dcd8, 18, 13, 0, 2.7, -2.8), b.light(0xffd090, 16, 10, -3.8, 2.5, 4.4), b.light(0xffe0b0, 16, 10, 3.2, 2.5, 3.8)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'vet-den', pos: { x: -4.7, z: 4.0 }, radius: 0.6, label: 'Hỏi chuyện Sở Mộng Ly' },
    { id: 'kich-ban', pos: { x: 3.0, z: 5.2 }, radius: 0.55, label: 'Kịch bản trên ghế đạo diễn' },
    { id: 'quan-ly', pos: { x: -2.6, z: 5.9 }, radius: 0.6, label: 'Hỏi chuyện quản lý khách sạn' },
    { id: 'ong-nuoc', pos: { x: -4.2, z: 1.7 }, radius: 0.65, label: 'Sơ đồ đường ống' },
    { id: 'ban-to', pos: { x: 4.8, z: 3.7 }, radius: 0.6, label: 'Bàn cúng tổ nghề' },
    { id: 'day-chuyen', pos: { x: 3.9, z: -7.0 }, radius: 0.8, label: 'Ánh lấp lánh dưới lỗ thoát', needsAmNhan: true },
    { id: 'bon-tam', pos: { x: 0, z: -8.85 }, radius: 0.65, label: 'Mở vòi nước bồn tắm' },
    { id: 'dao-dien-truong', pos: { x: 1.9, z: 3.6 }, radius: 0.55, label: 'Nói chuyện với đạo diễn Trương' },
    { id: 'cua-ra', pos: { x: 0.4, z: 6.95 }, radius: 0.6, label: 'Xuống lầu, về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let r: AshRitual | null = null; let pipe: { index: number; k: number } | null = null; let done = false; let flood = 0;
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.3, z: 5.8 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -6.2, maxX: 6.2, minZ: -10.5, maxZ: 0.6 },
    door: { minX: -1.25, maxX: 1.25, minZ: 0.62, maxZ: 1.05 }, lair: { x: 0, z: -9.0 },
    enemySpawn: { x: 0, z: -8.0 }, fightStart: { x: 0, z: -1.0 },
    ash: { from: { x: 0, z: -7.0 }, box: { minX: -3.6, maxX: 4.0, minZ: -7.6, maxZ: -1.8 }, urn: URN }, drains: DRAINS,
    patrols: [],
    people: [
      { id: 'vet-den', outfit: 'so-mong-ly', pos: { x: -5.0, z: 3.3 }, yaw: 0.5 },
      { id: 'quan-ly', outfit: 'quan-ly', pos: { x: -3.2, z: 6.2 }, yaw: 1.9 },
      { id: 'dao-dien-truong', outfit: 'dao-dien-truong', pos: { x: 2.4, z: 3.9 }, yaw: -2.0 },
    ],
    theme: 'khach-san', dust: 0xc8d0c8, warm: 0.2,
    intro: 'Hành lang tầng hai kê kín máy quay với đèn. Ai cũng nói nhỏ, ai cũng tránh nhìn cánh cửa cuối cùng. Sau cánh cửa ấy, nước chảy đều đều, dù chẳng ai mở vòi.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'ban-to') jarAsh.visible = false; },
    setDread(v) { dread = v; },
    setAsh(q) { r = q; },
    setPipe(p) { pipe = p; },
    setBroken() { r = null; done = true; },
    update(dt) {
      t += dt; eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6); flood += ((r || pipe ? 1 : 0) - flood) * Math.min(1, dt);
      let n = 0; if (r) { for (const q of r.old) { if (n >= N) break; M.makeRotationY(q.at.x * 37 + q.at.z * 53); M.setPosition(q.at.x, 0.02, q.at.z); ashes.setMatrixAt(n, M); ashes.setColorAt(n++, tint.copy(STALE).lerp(FRESH, Math.min(0.5, q.left / 14))); } for (const q of r.line) { if (n >= N) break; M.makeRotationY(q.x * 37 + q.z * 53); M.setPosition(q.x, 0.024, q.z); ashes.setMatrixAt(n, M); ashes.setColorAt(n++, FRESH); } ashes.instanceMatrix.needsUpdate = true; if (ashes.instanceColor) ashes.instanceColor.needsUpdate = true; } ashes.count = n;
      const s = r?.line[0]; start.material.opacity = s && r!.line.length > 8 ? 0.65 + 0.3 * Math.sin(t * 7) : 0; if (s) start.position.set(s.x, 0.05, s.z); refill.material.opacity = r && r.ash < ASH_MAX * 0.35 ? 0.55 + 0.35 * Math.sin(t * 6) : 0; heap.scale.y = 1 + 0.03 * Math.sin(t);
      const d = pipe ? DRAINS[pipe.index] : undefined; bubbles.count = d ? 16 : 0; boil.material.opacity = d ? 0.45 + 0.4 * Math.sin(t * (8 + 12 * pipe!.k)) : 0; if (d) { boil.position.set(d.x, 0.045, d.z); for (let i = 0; i < 16; i++) { const k = (t * (0.9 + pipe!.k) + i * 0.618) % 1; const a = i * 2.4; const z = (0.6 + pipe!.k) * Math.sin(k * Math.PI); M.makeScale(z, z, z); M.setPosition(d.x + Math.sin(a) * 0.22 * k, 0.03 + k * (0.15 + 0.35 * pipe!.k), d.z + Math.cos(a) * 0.22 * k); bubbles.setMatrixAt(i, M); } bubbles.instanceMatrix.needsUpdate = true; }
      locket.visible = done || eye > 0.3; if (done) locket.position.set(0, 1.35 + 0.05 * Math.sin(t * 1.5), -9.0); else locket.position.set(4.2, 0.24, -7.6); locket.rotation.y = t * 0.8;
      pool.position.y = 0.58 + 0.015 * Math.sin(t * 2.1); curtains.forEach((m, i) => { m.rotation.z = 0.02 * Math.sin(t * 0.9 + i); }); puffs.forEach((p, i) => { const a = i * 2.4 + t * 0.05; const q = 1 + (i % 4) * 1.4; p.position.set(Math.sin(a) * q, 0.4 + (i % 3) * 0.3, -6.5 + Math.cos(a) * q * 0.8); });
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i < 2 ? (Math.sin(t * 17 + i * 4) * Math.sin(t * 2.3 + i) > 0.93 ? 0.35 : 1) : 1) * (1 - 0.2 * dread) * (1 - 0.1 * flood);
    },
    dispose: () => { glass.dispose(); beam.dispose(); dark.dispose(); drape.dispose(); inkMat.dispose(); soft?.dispose(); steam.dispose(); b.dispose(); },
  };
}
