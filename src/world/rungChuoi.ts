import * as THREE from 'three';
import { WIND_REACH, type UnwindRitual } from '../core/unwindRitual';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { createDrifters } from './graveFiends';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';

const STEMS: Vec2[] = [{ x: -3.9, z: -8.0 }, { x: 3.9, z: -7.8 }, { x: -3.9, z: -2.7 }, { x: 3.9, z: -2.7 }, { x: 0, z: -5.4 }];
const FLOWER: Vec2 = { x: 0, z: -9.6 };
const WINDOW = v3(1.9, 5.0, -13.35);

const soil = () => tex.canvasTexture(1024, 1024, (g, w, h, rnd) => { g.fillStyle = '#3c3828'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1200; i++) { const x = rnd() * w; const y = rnd() * h; const r = 3 + rnd() ** 2 * 50; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, ['rgba(16,14,10,.45)', 'rgba(92,100,52,.32)', 'rgba(104,82,50,.3)'][Math.floor(rnd() * 3)]!); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); } for (let i = 0; i < 46; i++) { g.save(); g.translate(rnd() * w, rnd() * h); g.rotate(rnd() * 6); g.globalAlpha = 0.5; g.fillStyle = ['#5a4a28', '#463a20', '#665a34'][i % 3]!; g.beginPath(); g.ellipse(0, 0, 40 + rnd() * 34, 8 + rnd() * 6, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(30,22,10,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-50, 0); g.lineTo(50, 0); g.stroke(); g.restore(); } });
const block = () => tex.canvasTexture(1024, 1024, (g, w, h, rnd) => { g.fillStyle = '#4e4a48'; g.fillRect(0, 0, w, h); for (let i = 0; i < 50; i++) { const x = rnd() * w; const l = 80 + rnd() * 400; const c = g.createLinearGradient(0, 0, 0, l); c.addColorStop(0, 'rgba(16,16,18,.4)'); c.addColorStop(1, 'rgba(16,16,18,0)'); g.fillStyle = c; g.fillRect(x, rnd() * h * 0.5, 8 + rnd() * 26, l); } for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) { const px = 34 + x * 124; const py = 40 + y * 196; const lit = (x * 7 + y * 5) % 9 < 2; g.fillStyle = '#26262a'; g.fillRect(px - 6, py - 6, 84, 116); g.fillStyle = lit ? ['#e8b868', '#c8d0b0'][(x + y) % 2]! : '#12161c'; g.fillRect(px, py, 72, 104); if (lit) { g.fillStyle = 'rgba(80,40,20,.45)'; g.fillRect(px, py, 18, 104); g.fillRect(px + 56, py, 16, 104); } g.strokeStyle = '#1c1c20'; g.lineWidth = 5; g.strokeRect(px, py, 72, 104); g.beginPath(); g.moveTo(px + 36, py); g.lineTo(px + 36, py + 104); g.stroke(); g.fillStyle = '#5a5654'; g.fillRect(px - 10, py + 112, 92, 10); } }, false);

/** Vườn chuối bỏ hoang sau khu nhà giáo viên: đêm, tàu lá to như mái nhà, năm thân quấn chỉ đỏ, bông hoa chuối cuối vườn có sợi chỉ kéo lên ô cửa sổ treo chuông gió. */
export function createRungChuoi(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x141622); scene.fog = new THREE.FogExp2(0x1a1e2a, 0.032);
  { const m = soil(); if (m) { b.mats.dirt.map?.dispose(); b.mats.dirt.map = m; b.mats.dirt.color.setHex(0xffffff); } } b.mats.leaf.color.setHex(0x5a8a40); b.mats.leaf.side = THREE.DoubleSide; b.mats.thatch.color.setHex(0x9a8860); b.mats.pink.color.setHex(0x5e5028); b.mats.pink.side = THREE.DoubleSide;
  b.block('dirt', 0, -0.12, -1, 46, 0.12, 48, { solid: false, tile: 5 });
  for (const s of [-1, 1]) b.walls.push({ minX: s * 6.75 - 0.3, maxX: s * 6.75 + 0.3, minZ: -11.4, maxZ: 8 }, { minX: s > 0 ? 1.15 : -6.6, maxX: s > 0 ? 6.6 : -1.15, minZ: 0.66, maxZ: 1.06, low: true }); b.walls.push({ minX: -6.9, maxX: 6.9, minZ: -11.4, maxZ: -10.65 }, { minX: -6.9, maxX: 6.9, minZ: 7.7, maxZ: 8.1, low: true });
  // Khu nhà sáu tầng phía sau, ô cửa sổ của Tử Thông
  { const m = block(); const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 19), new THREE.MeshBasicMaterial(m ? { map: m, color: 0xb0b0b8 } : { color: 0x3a3a40 })); wall.position.set(0, 8.3, -13.8); scene.add(wall); } b.block('wallCold', 0, 0, -13.72, 30, 1.2, 0.2, { solid: false });
  const pane = new THREE.MeshBasicMaterial({ color: 0xffd488 }); { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.7), pane); m.position.set(WINDOW.x, WINDOW.y, -13.66); scene.add(m); b.block('darkWood', WINDOW.x, WINDOW.y - 0.95, -13.6, 1.8, 0.12, 0.3, { solid: false }); b.block('darkWood', WINDOW.x, WINDOW.y + 0.84, -13.6, 1.7, 0.08, 0.14, { solid: false }); for (const x of [-0.8, 0, 0.8]) b.block('darkWood', WINDOW.x + x, WINDOW.y - 0.86, -13.6, 0.07, 1.72, 0.1, { solid: false }); const shade = new THREE.Mesh(merged([(() => { const g = new THREE.CircleGeometry(0.17, 26); g.translate(-0.3, 0.12, 0); return g; })(), (() => { const g = new THREE.CircleGeometry(0.34, 26, 0, Math.PI); g.translate(-0.3, -0.42, 0); return g; })()]), new THREE.MeshBasicMaterial({ color: 0x3a2414 })); shade.position.set(WINDOW.x, WINDOW.y - 0.42, -13.63); scene.add(shade); }
  const chime = new THREE.Group(); chime.position.set(WINDOW.x + 0.55, WINDOW.y + 0.72, -13.3); scene.add(chime); const pipes = Array.from({ length: 6 }, (_, i) => { const o = new THREE.Group(); const a = i * 1.05; o.position.set(Math.sin(a) * 0.09, 0, Math.cos(a) * 0.09); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42 + i * 0.035, 9), b.mats.brass); m.position.y = -0.38; o.add(m); chime.add(o); return o; }); { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 20), b.mats.darkWood); d.position.y = -0.08; chime.add(d); }

  // ----- Chuối: thân bẹ chồng, tàu lá cong rách mép -----
  const frond = (len: number, wide: number, droop: number, torn: number): THREE.BufferGeometry => { const g = new THREE.PlaneGeometry(1, 1, 4, 22); const p = g.attributes.position!; for (let i = 0; i < p.count; i++) { const v = p.getY(i) + 0.5; const u = p.getX(i) * 2; const w = wide * Math.sin(Math.min(1, v * 1.25 + 0.06) * Math.PI * 0.86) ** 0.7 * (1 - (Math.abs(u) > 0.9 && Math.floor(v * 22 + torn) % 3 === 0 ? 0.3 : 0)); p.setXYZ(i, u * w, len * (0.85 * v - 0.24 * droop * v * v) + 0.05 * Math.abs(u), len * droop * v * v * 0.9 - Math.abs(u) * w * 0.38); } g.computeVertexNormals(); return g; };
  const banana = (x: number, z: number, h: number, seed: number, n = 8) => { b.add('thatch', taperTube([v3(x, -0.05, z), v3(x + 0.04 * Math.sin(seed), h * 0.5, z), v3(x + 0.1 * Math.sin(seed), h, z + 0.05)], (k) => 0.21 - 0.09 * k + 0.012 * Math.sin(k * 26 + seed), 40, 16)); for (let i = 0; i < 4; i++) { const a = i * 1.9 + seed; b.add(i % 2 ? 'leaf' : 'pink', taperTube([v3(x + Math.sin(a) * 0.14, 0, z + Math.cos(a) * 0.14), v3(x + Math.sin(a + 0.4) * 0.16, h * 0.4, z + Math.cos(a + 0.4) * 0.16), v3(x + Math.sin(a + 0.9) * 0.12, h * 0.86, z + Math.cos(a + 0.9) * 0.12)], (k) => 0.075 * (1 - k * 0.6), 20, 8)); } for (let i = 0; i < n; i++) { const a = i * 2.4 + seed; const old = i === n - 1 && n !== 7; const g = frond(1.9 + (i % 3) * 0.35, 0.4 + (i % 2) * 0.07, old ? 1.5 : 0.65 + (i % 3) * 0.22, i + seed * 3); if (old) g.rotateX(0.7); g.rotateY(a); g.translate(x + 0.1 * Math.sin(seed), h - 0.08, z + 0.05); b.add(old ? 'pink' : 'leaf', g); const rib = 1.9 + (i % 3) * 0.35; const d = old ? 1.5 : 0.65 + (i % 3) * 0.22; if (!old) b.add('thatch', taperTube([0, 0.33, 0.66, 0.96].map((v) => { const y = rib * (0.85 * v - 0.24 * d * v * v) - 0.012; const q = rib * d * v * v * 0.9; return v3(x + 0.1 * Math.sin(seed) + Math.sin(a) * q, h - 0.08 + y, z + 0.05 + Math.cos(a) * q); }), (k) => 0.026 * (1 - k * 0.8), 14, 6)); } };
  STEMS.forEach((p, i) => { banana(p.x, p.z, 2.95 + (i % 3) * 0.2, i * 1.7 + 0.4, 7); b.walls.push({ minX: p.x - 0.2, maxX: p.x + 0.2, minZ: p.z - 0.2, maxZ: p.z + 0.2 }); });
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; const back = i >= 18; const x = back ? (i - 21.5) * 1.7 : s * (7.3 + (i % 3) * 1.2); const z = back ? -11.6 - (i % 2) * 0.7 : -10.2 + ((i * 7) % 18) * 0.95; if (back && Math.abs(x - 1.9) < 1.2) continue; banana(x, z, 2.2 + (i % 4) * 0.4, i * 1.13, 6); }
  for (let i = 0; i < 160; i++) { const s = i % 2 ? 1 : -1; const x = s * (5.7 + ((i * 37) % 90) / 95); const z = -10.2 + ((i * 53) % 178) / 10; const h = 0.14 + (i % 6) * 0.05; const g = new THREE.ConeGeometry(0.012, h, 4); g.rotateZ(((i % 7) - 3) * 0.1); g.translate(x, h / 2, z); b.add('leaf', g); }
  // Hàng rào tre trước vườn
  for (const s of [-1, 1]) { for (let i = 0; i < 18; i++) b.cylinder('thatch', s * (1.3 + i * 0.3), 0, 0.86, 0.022, 0.027, 1.0 + (i % 3) * 0.1); for (const y of [0.35, 0.8]) { const g = new THREE.CylinderGeometry(0.02, 0.02, 5.2, 7); g.rotateZ(Math.PI / 2); g.translate(s * 3.85, y, 0.9); b.add('thatch', g); } }

  // ----- Bông hoa chuối và sợi chỉ -----
  const petal = new THREE.MeshStandardMaterial({ color: 0x7a2450, roughness: 0.45, side: THREE.DoubleSide, emissive: 0x18040e }); const inner = new THREE.MeshStandardMaterial({ color: 0xe0b050, roughness: 0.7, emissive: 0x2a1a06 }); banana(FLOWER.x, FLOWER.z - 0.6, 2.9, 5.1, 7); b.walls.push({ minX: -0.25, maxX: 0.25, minZ: FLOWER.z - 0.85, maxZ: FLOWER.z - 0.35 });
  const bloom = new THREE.Group(); bloom.position.set(FLOWER.x, 1.62, FLOWER.z + 0.1); scene.add(bloom); b.add('leaf', taperTube([v3(FLOWER.x, 2.85, FLOWER.z - 0.55), v3(FLOWER.x, 3.05, FLOWER.z - 0.1), v3(FLOWER.x, 2.5, FLOWER.z + 0.12), v3(FLOWER.x, 1.9, FLOWER.z + 0.1)], () => 0.035, 26, 9)); bloom.add(new THREE.Mesh(loft([[-0.34, 0.01, 0.01], [-0.25, 0.07, 0.07], [-0.05, 0.13, 0.13], [0.15, 0.115, 0.115], [0.3, 0.05, 0.05]], { rows: 34, seg: 40, fold: (q, y) => 0.004 * Math.sin(q * 9 + y * 20) }), petal)); const flaps = Array.from({ length: 5 }, (_, i) => { const o = new THREE.Group(); o.rotation.y = i * 1.257; o.position.y = 0.2; const f = new THREE.Group(); f.position.z = 0.08; const g = loft([[-0.42, 0.01, 0.006, 0.05], [-0.3, 0.09, 0.008, 0.06], [-0.12, 0.115, 0.01, 0.035], [0, 0.06, 0.01, 0]], { rows: 20, seg: 22 }); f.add(new THREE.Mesh(g, petal)); o.add(f); bloom.add(o); return f; }); bloom.add(new THREE.Mesh(merged(Array.from({ length: 16 }, (_, i) => { const a = i * 0.39; const g = new THREE.SphereGeometry(0.016, 8, 6); g.scale(1, 1.9, 1); g.translate(Math.sin(a) * 0.135, 0.17 + (i % 2) * 0.03, Math.cos(a) * 0.135); return g; })), inner));
  const red = new THREE.MeshStandardMaterial({ color: 0xd01c22, roughness: 0.5, emissive: 0x7a0a0c }); const long = new THREE.Mesh(taperTube([v3(FLOWER.x, 1.4, FLOWER.z + 0.15), v3(FLOWER.x + 0.5, 1.05, FLOWER.z - 0.6), v3(1.5, 2.6, -12.2), v3(WINDOW.x, WINDOW.y - 0.8, -13.4)], () => 0.0085, 60, 6), red); scene.add(long);
  // Chỉ quấn quanh từng thân
  const coils = STEMS.map((p) => { const turns = 9; const pts = Array.from({ length: 150 }, (_, k) => { const a = (k / 149) * turns * Math.PI * 2; return v3(p.x + Math.sin(a) * (0.232 - k * 0.0002), 0.55 + (k / 149) * 1.15 + 0.03 * Math.sin(k * 0.7), p.z + Math.cos(a) * (0.232 - k * 0.0002)); }); const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 420, 0.0105, 6); const m = new THREE.Mesh(g, red); scene.add(m); const ring = mark(scene, new THREE.RingGeometry(WIND_REACH - 0.07, WIND_REACH, 80), 0xff7a80, p); const arrows = Array.from({ length: 5 }, () => { const s = new THREE.Shape(); s.moveTo(-0.17, -0.1); s.lineTo(0, 0.24); s.lineTo(0.17, -0.1); s.lineTo(0, -0.01); s.closePath(); const a = mark(scene, new THREE.ShapeGeometry(s), 0xffe080, p, 0.045); return a; }); return { m, full: g.index!.count, ring, arrows }; });
  const tail = new THREE.Mesh(new THREE.BufferGeometry(), red); scene.add(tail); tail.visible = false; tail.frustumCulled = false;

  // ----- Lối vào: ghế đá, bàn thư, giỏ đồ cúng, cột đèn -----
  b.block('stone', -3.6, 0.4, 5.0, 1.5, 0.1, 0.45); for (const d of [-0.55, 0.55]) b.block('stone', -3.6 + d, 0, 5.0, 0.14, 0.4, 0.4, { solid: false });
  b.block('floorWood', 3.4, 0.7, 4.8, 1.1, 0.05, 0.65); for (const [dx, dz] of [[-0.48, -0.26], [0.48, -0.26], [-0.48, 0.26], [0.48, 0.26]] as const) b.block('floorWood', 3.4 + dx, 0, 4.8 + dz, 0.05, 0.7, 0.05, { solid: false }); for (let i = 0; i < 11; i++) { b.block('paper', 3.05 + (i % 4) * 0.21, 0.75 + i * 0.004, 4.68 + (i % 3) * 0.12, 0.2, 0.004, 0.13, { solid: false, rotY: i * 0.5 }); } b.block('redCloth', 3.78, 0.75, 4.62, 0.09, 0.01, 0.09, { solid: false, rotY: 0.6 });
  const straw = new THREE.Group(); straw.position.set(-1.75, 0.18, 1.75); scene.add(straw); { const doll = merged([taperTube([v3(0, 0, 0), v3(0, 0.17, 0), v3(0, 0.3, 0)], (k) => 0.05 - 0.018 * Math.sin(k * Math.PI), 18, 12), (() => { const g = new THREE.SphereGeometry(0.045, 16, 12); g.translate(0, 0.35, 0); return g; })(), taperTube([v3(-0.16, 0.24, 0), v3(0, 0.26, 0), v3(0.16, 0.24, 0)], () => 0.02, 14, 8), ...[-1, 1].map((s) => taperTube([v3(s * 0.02, 0.02, 0), v3(s * 0.05, -0.14, 0)], () => 0.024, 8, 8)), ...Array.from({ length: 18 }, (_, i) => taperTube([v3(Math.sin(i) * 0.03, 0.37, Math.cos(i) * 0.03), v3(Math.sin(i) * 0.06, 0.43 + (i % 3) * 0.02, Math.cos(i) * 0.06)], () => 0.004, 4, 4))]); const m = new THREE.Mesh(doll, b.mats.thatch); m.rotation.x = -0.9; straw.add(m); const p = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 0.005), b.mats.paper); p.position.set(0, 0.14, 0.12); p.rotation.x = -0.9; straw.add(p); } { const g = new THREE.LatheGeometry([[0.2, 0], [0.26, 0.12], [0.29, 0.26], [0.27, 0.26], [0.22, 0.05]].map(([r, y]) => new THREE.Vector2(r!, y!)), 30); g.translate(-1.75, 0, 1.75); b.mats.thatch.side = THREE.DoubleSide; b.add('thatch', g); b.add('thatch', taperTube([v3(-2.02, 0.25, 1.75), v3(-1.95, 0.52, 1.75), v3(-1.75, 0.62, 1.75), v3(-1.55, 0.52, 1.75), v3(-1.48, 0.25, 1.75)], () => 0.013, 26, 7)); b.walls.push({ minX: -2.02, maxX: -1.48, minZ: 1.48, maxZ: 2.02, low: true }); }
  { const x = 5.6; const z = 2.2; b.cylinder('steel', x, 0, z, 0.05, 0.07, 3.7); b.add('steel', taperTube([v3(x, 3.65, z), v3(x - 0.3, 3.9, z), v3(x - 0.8, 3.85, z)], () => 0.03, 14, 8)); const g = new THREE.SphereGeometry(0.17, 18, 12); g.scale(1.4, 0.6, 1); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffe0a0 })); m.position.set(x - 0.85, 3.8, z); scene.add(m); b.walls.push({ minX: x - 0.12, maxX: x + 0.12, minZ: z - 0.12, maxZ: z + 0.12 }); }

  // ----- Nghi thức -----
  const girls = createDrifters(2); scene.add(girls.object); const stand = new THREE.Group(); stand.visible = false; scene.add(stand); { const m = new THREE.Mesh((straw.children[0] as THREE.Mesh).geometry, b.mats.thatch); m.scale.setScalar(2.2); m.position.y = 0.42; stand.add(m); stand.position.set(0, 0, -7.6); const f = new THREE.Mesh(merged(Array.from({ length: 9 }, (_, i) => { const g = new THREE.ConeGeometry(0.09, 0.5 + (i % 3) * 0.2, 8); g.translate(Math.sin(i * 0.7) * 0.17, 0.3, Math.cos(i * 0.7) * 0.17); return g; })), new THREE.MeshBasicMaterial({ color: 0xff8a30, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false })); f.name = 'lua'; stand.add(f); }
  const gate = new THREE.Group(); { const g = merged(Array.from({ length: 10 }, (_, i) => { const a = -1.05 + i * 0.235; return taperTube([v3(a, 0, 0), v3(a + 0.06 * Math.sin(i * 2), 0.8, 0.04), v3(a - 0.06, 1.65, 0)], () => 0.03, 14, 7); })); gate.add(new THREE.Mesh(g, b.mats.thatch)); for (const y of [0.5, 1.1]) { const m = new THREE.Mesh(taperTube([v3(-1.2, y, 0.05), v3(0, y + 0.05, 0.08), v3(1.2, y - 0.03, 0.05)], () => 0.013, 20, 6), red); gate.add(m); } } gate.position.set(0, 0, 0.86); gate.visible = false; scene.add(gate);
  const soft = tex.glow(); const flyM = new THREE.SpriteMaterial({ color: 0xc8ff80, transparent: true, opacity: 0.8, depthWrite: false, ...(soft ? { map: soft } : {}) }); const flies = Array.from({ length: 16 }, () => { const p = new THREE.Sprite(flyM); p.scale.setScalar(0.07); scene.add(p); return p; });
  scene.add(new THREE.HemisphereLight(0xa8b8d8, 0x34382c, 1.4)); const moon = new THREE.DirectionalLight(0xc8d4ff, 1.45); moon.position.set(-4, 10, 5); scene.add(moon);
  const lights = [b.light(0xffc070, 16, 13, 1.9, 4.6, -11.6), b.light(0xd890b8, 12, 11, 0, 3.0, -6.4), b.light(0xffd890, 17, 12, 4.6, 3.4, 2.4), b.light(0xffd0a0, 11, 9, -2.4, 2.6, 4.6)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'chi-chan', pos: { x: -2.9, z: 4.1 }, radius: 0.6, label: 'Hỏi chuyện Uông Tử Thông' },
    { id: 'thu-tinh-tap', pos: { x: 3.4, z: 4.0 }, radius: 0.6, label: 'Tập thư trên bàn' },
    { id: 'gio-do-cung', pos: { x: -1.3, z: 2.4 }, radius: 0.55, label: 'Cái giỏ Hổ Tử để ở lối vào' },
    { id: 'than-chuoi', pos: { x: 3.2, z: -2.0 }, radius: 0.7, label: 'Thân chuối quấn chỉ đỏ' },
    { id: 'cua-so-chuong', pos: { x: 2.4, z: -9.7 }, radius: 0.7, label: 'Nhìn lên ô cửa sổ treo chuông gió' },
    { id: 'mat-guong', pos: { x: -1.4, z: -8.9 }, radius: 0.6, label: 'Soi gương vào bông hoa', needsAmNhan: true },
    { id: 'hoa-chuoi', pos: { x: 0.3, z: -8.5 }, radius: 0.55, label: 'Chạm vào bông hoa chuối' },
    { id: 'cua-ra', pos: { x: 0.2, z: 6.95 }, radius: 0.6, label: 'Ra cổng khu nhà, về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let r: UnwindRitual | null = null; let freed = false; let out = false; let spin = 0; const me = { x: 0, z: 0 };
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.2, z: 6.0 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -6.2, maxX: 6.2, minZ: -10.4, maxZ: 0.6 },
    door: { minX: -1.2, maxX: 1.2, minZ: 0.62, maxZ: 1.05 }, lair: FLOWER,
    enemySpawn: { x: 0, z: -7.8 }, fightStart: { x: 0, z: -1.2 },
    unwind: { trunks: STEMS },
    patrols: [],
    people: [
      { id: 'chi-chan', outfit: 'uong-tu-thong', pos: { x: -3.7, z: 4.0 }, yaw: 2.0 },
      { id: 'thay-uong', outfit: 'thay-uong', pos: { x: -4.6, z: 4.5 }, yaw: 1.6, extra: true, awake: true },
      { id: 'phu-quy', outfit: 'luu-phu-quy', pos: { x: 2.2, z: 5.6 }, yaw: -2.5, extra: true, awake: true },
    ],
    theme: 'rung-chuoi', dust: 0xc8b8d8, warm: 0.15,
    intro: 'Phía sau khu nhà giáo viên có bụi chuối không ai trồng. Không có gió mà chuông trên cửa sổ tầng hai cứ kêu. Cậu con trai cười với khoảng tối dưới vườn, giọng dịu dàng như đang nói với người yêu.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; out = closed; bloom.visible = long.visible = !closed && !freed; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'gio-do-cung') straw.visible = false; },
    setDread(v) { dread = v; },
    setUnwind(q, at) { r = q; me.x = at.x; me.z = at.z; },
    setBroken() { r = null; freed = true; stand.visible = true; for (const c of coils) c.m.visible = false; },
    update(dt) {
      t += dt; eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6); spin += dt;
      coils.forEach((c, i) => { const w = r?.trunks[i]; const p = STEMS[i]!; const k = w ? w.left / w.total : 1; c.m.visible = !freed && k > 0.005; c.m.geometry.setDrawRange(0, Math.floor(c.full * Math.min(1, k * 0.92) / 3) * 3); const live = !!w && !w.free; const on = live && r!.active === i; c.ring.material.opacity = live ? (on ? 0.55 : 0.2 + 0.1 * Math.sin(t * 4 + i)) : 0; c.arrows.forEach((m, j) => { m.material.opacity = live ? (on ? 0.95 : 0.5) : 0; if (!live) return; const a = (j / 5) * Math.PI * 2 + w!.dir * spin * 1.1; m.position.set(p.x + Math.sin(a) * 1.45, 0.045, p.z + Math.cos(a) * 1.45); m.rotation.set(-Math.PI / 2, 0, w!.dir > 0 ? a - Math.PI / 2 : a + Math.PI / 2); }); });
      const act = r && r.active >= 0 ? STEMS[r.active]! : null; tail.visible = !!act; if (act) { const a = Math.atan2(me.x - act.x, me.z - act.z); tail.geometry.dispose(); const from = v3(act.x + Math.sin(a) * 0.23, 0.95, act.z + Math.cos(a) * 0.23); const to = v3(me.x, 0.95, me.z); tail.geometry = taperTube([from, from.clone().lerp(to, 0.5).add(v3(0, -0.12 + 0.03 * Math.sin(t * 5), 0)), to], () => 0.009, 14, 5); }
      [0, 1].forEach((i) => { const g = r?.girls[i]; girls.set(i, g && g.away <= 0 ? g.at : null, me); }); girls.animate(dt);
      flaps.forEach((f, i) => { f.rotation.x = -0.12 - 0.5 * eye - 0.06 * Math.sin(t * 1.3 + i); }); bloom.rotation.z = Math.sin(t * 0.8) * 0.06; bloom.rotation.y = t * 0.1; petal.emissive.setHex(0x18040e).multiplyScalar(1 + eye * 2.4 + 0.3 * Math.sin(t * 2));
      pipes.forEach((o, i) => { o.rotation.x = 0.16 * Math.sin(t * 2.2 + i * 1.1); o.rotation.z = 0.16 * Math.cos(t * 1.9 + i); }); flies.forEach((p, i) => { p.position.set(Math.sin(t * 0.21 + i * 2.1) * 5.6, 0.8 + 0.7 * Math.sin(t * 0.5 + i), -5 + Math.cos(t * 0.17 + i * 1.7) * 5.4); p.visible = Math.sin(t * 1.6 + i * 2.3) > -0.2; });
      const f = stand.getObjectByName('lua'); if (f) { f.scale.set(1, 0.8 + 0.3 * Math.sin(t * 13), 1); f.rotation.y = t; }
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 1 ? (out ? 1.15 : 0.85) + 0.1 * Math.sin(t * 1.6) : 1) * (1 - 0.18 * dread);
    },
    dispose: () => { girls.dispose(); petal.dispose(); inner.dispose(); red.dispose(); pane.dispose(); soft?.dispose(); flyM.dispose(); b.dispose(); },
  };
}
