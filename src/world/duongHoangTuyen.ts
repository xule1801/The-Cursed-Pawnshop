import * as THREE from 'three';
import type { Vec2 } from '../core/types';
import { GUST_WARN, type WindRitual } from '../core/windRitual';
import { createRooster } from './animals';
import { loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';

const ROAD: Vec2[] = [{ x: -3.8, z: -0.7 }, { x: 3.4, z: -2.8 }, { x: -3.4, z: -5.8 }, { x: 2.6, z: -8.0 }, { x: 0, z: -9.1 }];
const STELE: Vec2 = { x: 5.75, z: -5.2 };

const earth = () => tex.canvasTexture(1024, 1024, (g, w, h, rnd) => { g.fillStyle = '#4a4238'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1100; i++) { const x = rnd() * w; const y = rnd() * h; const r = 3 + rnd() ** 2 * 54; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, ['rgba(24,20,18,.4)', 'rgba(110,96,74,.32)', 'rgba(70,40,34,.28)'][Math.floor(rnd() * 3)]!); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); } });
/** Dải đường đất uốn theo các điểm. */
function ribbon(points: Vec2[], half: number): THREE.BufferGeometry {
  const c = new THREE.CatmullRomCurve3(points.map((p) => v3(p.x, 0, p.z)), false, 'catmullrom', 0.12); const n = 90; const pos: number[] = []; const uv: number[] = []; const idx: number[] = [];
  for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n); const t = c.getTangent(i / n); const k = half * (1 + 0.1 * Math.sin(i * 0.9)); pos.push(p.x + t.z * k, 0, p.z - t.x * k, p.x - t.z * k, 0, p.z + t.x * k); uv.push(0, i / 6, 1, i / 6); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); return g;
}
/** Vong hồn: áo choàng rũ, đầu cúi, không rõ mặt. */
const shade = (tall = 1): THREE.BufferGeometry => { const body = loft([[0.02, 0.05, 0.05], [0.12, 0.2, 0.17], [0.6, 0.2, 0.16], [1.0, 0.18, 0.13], [1.28, 0.2, 0.12], [1.38, 0.13, 0.09], [1.44, 0.055, 0.055], [1.5, 0.075, 0.085, 0.02], [1.6, 0.092, 0.108, 0.035], [1.7, 0.07, 0.085, 0.03], [1.73, 0.005, 0.005, 0.03]], { rows: 60, seg: 36, fold: (q, y) => 0.016 * Math.max(0, 1.2 - y) * Math.sin(q * 8 + y * 3) }); body.scale(1, tall, 1); return body; };
/** Ô giấy tám nan, tán hướng +y, cán xuống dưới. */
export function paperUmbrella(paper: THREE.Material, wood: THREE.Material): THREE.Group {
  const o = new THREE.Group(); const top = new THREE.ConeGeometry(0.82, 0.3, 8, 3, true); top.translate(0, 0.55, 0); const a = new THREE.Mesh(top, paper); a.castShadow = true; o.add(a);
  const b = new THREE.Mesh(merged([new THREE.CylinderGeometry(0.014, 0.016, 1.15, 8), ...Array.from({ length: 8 }, (_, i) => taperTube([v3(0, 0.69, 0), v3(Math.sin(i * 0.785) * 0.41, 0.54, Math.cos(i * 0.785) * 0.41), v3(Math.sin(i * 0.785) * 0.82, 0.395, Math.cos(i * 0.785) * 0.82)], () => 0.0085, 6, 5))].map((g) => (g.index ? g.toNonIndexed() : g))), wood); o.add(b); return o;
}

/** Đường Hoàng Tuyền đêm rằm: hai bên là đất hoang mọc hoa đỏ không lá; phía trước đống vàng mã Hổ Tử đốt vừa hiện ra; cuối đường là cửa quan. */
export function createDuongHoangTuyen(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x1c1a1e); scene.fog = new THREE.FogExp2(0x2c2a2c, 0.04);
  { const m = earth(); if (m) { b.mats.dirt.map?.dispose(); b.mats.dirt.map = m; b.mats.dirt.color.setHex(0xffffff); } } b.mats.leaf.color.setHex(0x2a2c20);
  b.block('dirt', 0, -0.12, -2, 46, 0.12, 48, { solid: false, tile: 8 });
  const trackMap = tex.ground('#8a785c', '#52442f'); const track = new THREE.MeshStandardMaterial({ color: trackMap ? 0xffffff : 0x8a785c, roughness: 1, ...(trackMap ? { map: trackMap } : {}) });
  { const m = new THREE.Mesh(ribbon([{ x: 0.4, z: 8.5 }, { x: 0.4, z: 5 }, { x: -0.6, z: 2 }, ...ROAD, { x: 0, z: -13 }], 0.95), track); m.position.y = 0.012; m.receiveShadow = true; scene.add(m); }
  // Cây khô, gò mả, đá mốc hai bên
  for (let i = 0; i < 24; i++) { const back = i < 8; const s = i % 2 ? 1 : -1; const x = back ? s * (3.6 + i * 1.3) : s * (7.6 + (i % 5) * 1.2); const z = back ? -12.4 - (i % 3) * 1.5 : -10 + Math.floor((i - 8) / 2) * 2.4; const tall = 3.4 + (i % 4) * 0.8; const top = v3(x + s * 0.5, tall, z + 0.2); b.add('bark', taperTube([v3(x, -0.1, z), v3(x - s * 0.15, tall * 0.45, z), top], (k) => 0.17 * (1 - k * 0.8), 16, 9)); for (let k = 0; k < 6; k++) { const a = k * 2.2 + i; const y = tall * (0.45 + k * 0.09); b.add('bark', taperTube([v3(x + s * 0.05, y, z), v3(x + Math.sin(a) * 0.6, y + 0.35, z + Math.cos(a) * 0.5), v3(x + Math.sin(a + 0.4) * 1.25, y + 0.45 + (k % 2) * 0.35, z + Math.cos(a + 0.4) * 0.95)], (q) => 0.045 * (1 - q * 0.88), 14, 6)); } }
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1; const g = new THREE.SphereGeometry(0.9 + (i % 3) * 0.3, 22, 12); g.scale(1.25, 0.55, 1); g.translate(s * (8 + (i % 4) * 0.9), 0, -9 + i * 1.5); b.add('dirt', g); }
  // Bờ đất thấp chặn hai mép
  for (const s of [-1, 1]) { for (let i = 0; i < 30; i++) { const g = new THREE.DodecahedronGeometry(0.26 + (i % 4) * 0.06, 1); g.scale(1, 0.8, 1.3); g.rotateY(i * 1.7); g.translate(s * (6.55 + (i % 3) * 0.1), 0.12, -10.8 + i * 0.64); b.add('rock', g); } b.walls.push({ minX: s * 6.6 - 0.25, maxX: s * 6.6 + 0.25, minZ: -11, maxZ: 8, low: true }); }
  for (let i = 0; i < 22; i++) { const x = -6.4 + i * 0.61; const g = new THREE.DodecahedronGeometry(0.24 + (i % 4) * 0.05, 1); g.rotateY(i); g.translate(x, 0.1, 7.9); b.add('rock', g); if (Math.abs(x) > 1.6) { const q = g.clone(); q.translate(0, 0, -18.8); b.add('rock', q); } }
  b.walls.push({ minX: -6.8, maxX: 6.8, minZ: -11.2, maxZ: -10.7, low: true }, { minX: -6.8, maxX: 6.8, minZ: 7.7, maxZ: 8.1, low: true });
  for (const s of [-1, 1]) { for (let i = 0; i < 22; i++) { const g = new THREE.DodecahedronGeometry(0.2 + (i % 4) * 0.05, 1); g.scale(1.2, 0.85, 1); g.rotateY(i); g.translate(s * (1.55 + (i % 11) * 0.46), i < 11 ? 0.13 : 0.4, 0.86 + (i % 3) * 0.05); b.add('rock', g); } b.walls.push({ minX: s > 0 ? 1.2 : -6.5, maxX: s > 0 ? 6.5 : -1.2, minZ: 0.62, maxZ: 1.1, low: true }); }
  // Bỉ ngạn: cọng trần, cánh cong ngược, nhụy dài
  { const petals: THREE.BufferGeometry[] = []; const stems: THREE.BufferGeometry[] = []; const bloom = merged(Array.from({ length: 7 }, (_, k) => { const a = k * 0.898; return taperTube([v3(0, 0, 0), v3(Math.sin(a) * 0.06, 0.06, Math.cos(a) * 0.06), v3(Math.sin(a) * 0.12, 0.02, Math.cos(a) * 0.12)], (q) => 0.012 * (1 - q * 0.7), 5, 4); })); for (let i = 0; i < 110; i++) { const s = i % 2 ? 1 : -1; const x = s * (5.35 + ((i * 7) % 13) * 0.075); const z = -10.2 + ((i * 5) % 37) * 0.47; if (Math.abs(z - 0.85) < 0.4 || (s > 0 && Math.abs(z - STELE.z) < 1)) continue; const h = 0.28 + (i % 4) * 0.05; const g = bloom.clone(); g.rotateY(i); g.translate(x, h, z); petals.push(g); const q = new THREE.CylinderGeometry(0.005, 0.007, h, 4); q.translate(x, h / 2, z); stems.push(q); } bloom.dispose(); const red = new THREE.Mesh(merged(petals), new THREE.MeshStandardMaterial({ color: 0xa81814, roughness: 0.6, emissive: 0x380404 })); scene.add(red); for (const g of stems) b.add('leaf', g); }
  // Cửa quan: hai trụ đá, xà ngang, mái cong, sương sáng bên trong
  for (const s of [-1, 1]) { b.block('stone', s * 1.75, 0, -11.9, 0.75, 3.9, 0.9, { solid: false }); b.block('stone', s * 1.75, 0, -11.9, 1.0, 0.45, 1.15, { solid: false }); for (let i = 0; i < 3; i++) { const g = new THREE.SphereGeometry(0.2 - i * 0.04, 16, 12); g.translate(s * 1.75, 0.65 + i * 0.27, -11.3); b.add('rock', g); } b.add('darkWood', taperTube([v3(0, 4.55, -11.9), v3(s * 1.6, 4.5, -11.9), v3(s * 2.9, 4.72, -11.9), v3(s * 3.3, 5.15, -11.9)], (k) => 0.17 * (1 - k * 0.5), 26, 10)); }
  b.block('stone', 0, 3.75, -11.9, 5.0, 0.55, 0.8, { solid: false }); { const m = tex.sign('CỬA QUAN', '#1c1412', '#b8a070'); b.plane(m, 0, 4.02, -11.47, 1.7, 0.42, { ...(m ? {} : { color: 0x3a2c20 }) }); }
  const soft = tex.glow(); const veil = new THREE.MeshBasicMaterial({ color: 0x86b0a4, transparent: true, opacity: soft ? 0.5 : 0.15, depthWrite: false, ...(soft ? { map: soft } : {}) }); { const m = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 6.2), veil); m.position.set(0, 1.9, -12.1); scene.add(m); }
  // Bia đá ở mép đường
  { const g = loft([[0, 0.34, 0.13], [1.15, 0.31, 0.11], [1.4, 0.24, 0.1], [1.5, 0.1, 0.06]], { rows: 30, seg: 40, square: 5, fold: (q, y) => 0.008 * Math.sin(y * 40 + q * 7) }); g.rotateY(-Math.PI / 2 + 0.25); g.translate(STELE.x, 0, STELE.z); b.add('rock', g); b.walls.push({ minX: STELE.x - 0.22, maxX: 6.6, minZ: STELE.z - 0.36, maxZ: STELE.z + 0.36, low: true }); const links = Array.from({ length: 26 }, (_, i) => { const a = i * 0.24; const q = new THREE.TorusGeometry(0.05, 0.014, 6, 14); q.rotateX(Math.PI / 2); if (i % 2) q.rotateZ(0.9); q.translate(STELE.x - 0.35 - Math.sin(a) * 0.35, 0.03, STELE.z - 0.75 + i * 0.055); return q; }); for (const q of links) b.add('steel', q); }

  // ----- Phía trước: đống vàng mã, bàn nến, đoàn vong hồn, người ôm ô rách -----
  { const p = { x: -4.4, z: 3.0 }; for (let i = 0; i < 16; i++) b.block(i % 3 ? 'paper' : 'redCloth', p.x + Math.sin(i * 2.4) * 0.34, 0.02 + (i % 5) * 0.09, p.z + Math.cos(i * 2.4) * 0.3, 0.34, 0.09, 0.2, { solid: false, rotY: i * 0.9 }); for (let i = 0; i < 9; i++) { const g = new THREE.SphereGeometry(0.08, 12, 8); g.scale(1.4, 0.7, 0.8); g.rotateY(i); g.translate(p.x + Math.sin(i * 1.9) * 0.45, 0.07 + (i % 3) * 0.13, p.z + Math.cos(i * 1.9) * 0.42); b.add('brass', g); } b.walls.push({ minX: p.x - 0.55, maxX: p.x + 0.55, minZ: p.z - 0.5, maxZ: p.z + 0.5, low: true }); }
  b.block('redWood', 4.2, 0.62, 4.6, 1.0, 0.06, 0.6); for (const [x, z] of [[-0.42, -0.22], [0.42, -0.22], [-0.42, 0.22], [0.42, 0.22]] as const) b.block('redWood', 4.2 + x, 0, 4.6 + z, 0.06, 0.62, 0.06, { solid: false });
  const paper = new THREE.MeshStandardMaterial({ color: 0x1a181c, roughness: 0.8, side: THREE.DoubleSide, emissive: 0x060608 }); const bamboo = new THREE.MeshStandardMaterial({ color: 0x9a7c4a, roughness: 0.7 });
  const spare = paperUmbrella(paper, bamboo); spare.position.set(-4.0, 0.5, 3.75); spare.rotation.set(1.35, 0.6, 0.3); scene.add(spare);
  const ghostly = new THREE.MeshStandardMaterial({ color: 0x9aaaa4, roughness: 0.9, transparent: true, opacity: 0.42, depthWrite: false, emissive: 0x1a2622 });
  const queue = new THREE.Mesh(merged([...Array.from({ length: 7 }, (_, i) => { const g = shade(0.9 + (i % 3) * 0.07); g.rotateY(0.3 * Math.sin(i * 2) + 2.9); g.translate(4.6 + 0.4 * Math.sin(i * 1.7), 0, 1.6 + i * 0.05 - (i > 0 ? 0 : 0)); g.translate(-0.62 * (i % 4) + 0.6, 0, Math.floor(i / 4) * 0.75); return g; })]), ghostly); scene.add(queue); b.walls.push({ minX: 3.0, maxX: 5.7, minZ: 1.4, maxZ: 2.75, low: true });
  { const g = shade(0.62); g.translate(-4.9, 0, 5.6); const m = new THREE.Mesh(g, ghostly); scene.add(m); b.walls.push({ minX: -5.2, maxX: -4.6, minZ: 5.3, maxZ: 5.9, low: true }); const ribs = merged(Array.from({ length: 8 }, (_, i) => taperTube([v3(0, 0.4, 0), v3(Math.sin(i * 0.785) * 0.35, 0.32, Math.cos(i * 0.785) * 0.35), v3(Math.sin(i * 0.785) * 0.68, 0.12, Math.cos(i * 0.785) * 0.68)], () => 0.009, 6, 5))); const o = new THREE.Mesh(ribs, bamboo); o.position.set(-4.35, 0.25, 5.35); o.rotation.z = -0.7; scene.add(o); }
  // Đèn lồng giấy trôi dọc đường
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xe8a860 }); const lanterns = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(loft([[-0.14, 0.05, 0.05], [-0.08, 0.1, 0.1], [0, 0.12, 0.12], [0.08, 0.1, 0.1], [0.14, 0.05, 0.05]], { rows: 14, seg: 18 }), lampMat); scene.add(m); return m; });

  // ----- Nghi thức: gà trống, ngọn nến, ma đói, ô của mình -----
  const rooster = createRooster(); rooster.object.scale.setScalar(1.35); scene.add(rooster.object);
  const wick = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.3, 14), b.mats.white); wick.add(c); } const strings = [0, 1, 2].map((i) => { const g = new THREE.TorusGeometry(0.036, 0.008, 6, 22); g.rotateX(Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xd01a14, emissive: 0x600806 })); m.position.y = -0.08 + i * 0.08; wick.add(m); return m; }); const flame = new THREE.Mesh((() => { const g = new THREE.SphereGeometry(0.03, 12, 10); g.scale(1, 2.2, 1); return g; })(), b.mats.flame); flame.position.y = 0.22; wick.add(flame); const soul = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xffd8a0, transparent: true, opacity: soft ? 0.75 : 0.2, depthWrite: false, ...(soft ? { map: soft } : {}) })); soul.scale.set(0.8, 0.8, 1); soul.position.y = 0.25; wick.add(soul); scene.add(wick);
  const mine = paperUmbrella(paper, bamboo); mine.visible = false; scene.add(mine);
  const beggar = new THREE.Mesh(shade(0.95), new THREE.MeshStandardMaterial({ color: 0x8a9a90, roughness: 0.9, transparent: true, opacity: 0.75, emissive: 0x20302a })); beggar.visible = false; scene.add(beggar); const ask = mark(scene, new THREE.RingGeometry(0.55, 0.65, 44), 0xffd070, ROAD[0]!);
  const shape = new THREE.Shape(); shape.moveTo(-0.22, 0); shape.lineTo(0, 0.38); shape.lineTo(0.22, 0); shape.lineTo(0.08, 0.03); shape.lineTo(0.08, -0.5); shape.lineTo(-0.08, -0.5); shape.lineTo(-0.08, 0.03); shape.closePath();
  const vane = new THREE.Group(); scene.add(vane); const vanes = [0, 1, 2].map((i) => { const m = mark(vane, new THREE.ShapeGeometry(shape), 0xd8ffe8, { x: 0, z: -2.5 + i * 0.75 }, 0.05); m.rotation.z = Math.PI; return m; }); const stand = mark(scene, new THREE.CircleGeometry(0.5, 40), 0x70ff90, ROAD[0]!, 0.045);
  const crumbs = mark(scene, new THREE.RingGeometry(0.36, 0.42, 40), 0xffc870, ROAD[0]!, 0.04);

  const gate = new THREE.Mesh(merged(Array.from({ length: 9 }, (_, i) => taperTube([v3(-1.2 + i * 0.3, 0, 0), v3(-1.15 + i * 0.3 + Math.sin(i * 2) * 0.2, 0.7, 0.06), v3(-1.2 + i * 0.3 + Math.sin(i) * 0.25, 1.5 + (i % 3) * 0.2, 0)], (k) => 0.036 * (1 - k * 0.75), 16, 6))), b.mats.bark); gate.position.set(0, 0, 0.85); gate.visible = false; scene.add(gate);
  const mist = new THREE.SpriteMaterial({ color: 0x8c9890, transparent: true, opacity: soft ? 0.17 : 0.03, depthWrite: false, ...(soft ? { map: soft } : {}) }); const puffs = Array.from({ length: 16 }, (_, i) => { const g = new THREE.Sprite(mist); g.scale.set(4.6 + (i % 3) * 1.2, 1.2 + (i % 2) * 0.4, 1); scene.add(g); return g; });
  scene.add(new THREE.HemisphereLight(0xc8c0c0, 0x3a2c28, 1.9)); const moon = new THREE.DirectionalLight(0xe0d0c0, 1.3); moon.position.set(4, 12, 2); scene.add(moon);
  const lights = [b.light(0xa8d8c8, 20, 13, 0, 2.6, -9.8), b.light(0xe8b080, 14, 12, 0, 3.4, -4.2), b.light(0xff9a50, 15, 9, -3.8, 1.5, 3.4), b.light(0xffc890, 14, 10, 2.4, 2.6, 4.2)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'den-cay', pos: { x: 4.2, z: 5.35 }, radius: 0.65, label: 'Cây nến ba sợi chỉ' },
    { id: 'ga-dan', pos: { x: -1.7, z: 2.3 }, radius: 0.65, label: 'Con gà trống đi trước' },
    { id: 'o-rach', pos: { x: -4.0, z: 5.9 }, radius: 0.65, label: 'Cái ô rách của người đi trước' },
    { id: 'vong-hon', pos: { x: 3.6, z: 3.3 }, radius: 0.7, label: 'Đoàn vong hồn' },
    { id: 'dong-vang-ma', pos: { x: -3.5, z: 3.0 }, radius: 0.6, label: 'Đống vàng mã Hổ Tử đốt' },
    { id: 'dau-xich', pos: { x: 4.6, z: -6.4 }, radius: 0.85, label: 'Vệt xích trên đất', needsAmNhan: true },
    { id: 'bia-duong', pos: { x: 4.9, z: -4.6 }, radius: 0.65, label: 'Bước qua cái bia đá' },
    { id: 'gia-ban-tien', pos: { x: 1.4, z: 5.4 }, radius: 0.6, label: 'Nói chuyện với Giả bán tiên' },
    { id: 'cua-ra', pos: { x: 0.2, z: 7.0 }, radius: 0.6, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let r: WindRitual | null = null; let me: Vec2 = { x: 0, z: 0 }; let face = 0; let done = false; let fighting = false; let taken = false; const was = v3(0, 0, 0);
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.3, z: 5.6 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -6.2, maxX: 6.2, minZ: -10.5, maxZ: 0.6 },
    door: { minX: -1.25, maxX: 1.25, minZ: 0.62, maxZ: 1.05 }, lair: { x: 4.6, z: -9.6 },
    enemySpawn: { x: 0, z: -8.6 }, fightStart: { x: 0, z: -1.0 },
    wind: { road: ROAD },
    patrols: [],
    people: [{ id: 'gia-ban-tien', outfit: 'gia-ban-tien', pos: { x: 2.0, z: 5.7 }, yaw: -1.7 }],
    theme: 'hoang-tuyen', dust: 0xd0c0a8, warm: 0.15,
    intro: 'Đi qua ngã tư thứ ba thì tiếng xe cộ tắt hẳn. Dưới chân là đường đất, hai bên nở đầy hoa đỏ không có lá. Phía trước có rất nhiều người đang đi, không ai có tiếng chân.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; if (closed) fighting = true; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'dong-vang-ma') { spare.visible = false; taken = true; } },
    setDread(v) { dread = v; },
    setWind(q, at, yaw) { r = q; me = at; face = yaw; },
    setBroken() { r = null; done = true; },
    update(dt) {
      t += dt; eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6); void taken;
      const at = r ? r.at : done ? { x: 0, z: -9.6 } : fighting ? { x: -5.3, z: -0.2 } : { x: -2.3, z: 1.7 }; const o = rooster.object; const step = Math.hypot(at.x - was.x, at.z - was.z) / Math.max(dt, 1e-3); was.set(at.x, 0, at.z); o.position.set(at.x, 0, at.z);
      const g = r?.gust; const want = g ? g.yaw + Math.PI : r ? r.yaw : done ? Math.PI : 0.6 + 0.3 * Math.sin(t * 0.4); o.rotation.y += Math.atan2(Math.sin(want - o.rotation.y), Math.cos(want - o.rotation.y)) * Math.min(1, dt * 5); rooster.animate(dt, 'idle', r && step < 4 ? step : 0);
      const s = Math.sin(o.rotation.y); const c = Math.cos(o.rotation.y); if (r || done) wick.position.set(at.x + s * 0.36, 0.62, at.z + c * 0.36); else wick.position.set(4.2, 0.84, 4.6); const lean = g?.blowing && !r!.shades(me) ? 0.9 : 0; flame.rotation.z = lean * Math.sin(g?.yaw ?? 0) * -1; flame.scale.setScalar(0.9 + 0.15 * Math.sin(t * 13) - lean * 0.4); soul.material.opacity = (soft ? 0.6 : 0.2) + 0.15 * Math.sin(t * 3) - lean * 0.35; strings.forEach((m, i) => { m.visible = !r || i < r.threads; });
      mine.visible = !!r && (r.open || !!g); if (mine.visible) { const open = r!.open; mine.position.set(me.x + Math.sin(face) * 0.42, open ? 1.15 : 0.95, me.z + Math.cos(face) * 0.42); mine.rotation.set(0, 0, 0); mine.rotation.order = 'YXZ'; const into = g ? g.yaw + Math.PI : face; mine.rotation.y = into; mine.rotation.x = open ? 1.15 + (g?.blowing ? 0.05 * Math.sin(t * 40) : 0) : 0.25; mine.scale.set(open ? 1.2 : 0.22, 1, open ? 1.2 : 0.22); }
      beggar.visible = !!r?.beggar; ask.material.opacity = r?.beggar ? 0.7 : 0; if (r?.beggar) { const q = r.beggar.at; beggar.position.set(q.x, 0.04 * Math.sin(t * 2), q.z); beggar.rotation.y = Math.atan2(me.x - q.x, me.z - q.z); beggar.rotation.x = 0; ask.position.set(q.x, 0.04, q.z); }
      vane.visible = !!g; if (g) { vane.position.set(at.x, 0, at.z); vane.rotation.y = g.yaw; vanes.forEach((m, i) => { m.material.opacity = g.blowing ? 0.85 : 0.35 + 0.5 * Math.max(0, Math.sin(t * 9 - i)) * Math.min(1, 1.4 - g.left / GUST_WARN); }); const q = r!.lee!; const ok = r!.shades(me); stand.position.set(q.x, 0.045, q.z); stand.material.opacity = ok ? 0.55 : 0.3 + 0.2 * Math.sin(t * 8); stand.material.color.setHex(ok ? 0x70ff90 : 0xffc850); } else stand.material.opacity = 0; crumbs.material.opacity = r ? 0.3 : 0; crumbs.position.set(at.x, 0.04, at.z);
      queue.position.x = 0.05 * Math.sin(t * 0.6); queue.position.y = 0.03 * Math.sin(t * 1.3); ghostly.opacity = 0.42 + eye * 0.35;
      lanterns.forEach((m, i) => { const k = (t * 0.02 + i / 9) % 1; const z = 6 - k * 17; m.position.set((i % 2 ? 1 : -1) * (5.6 + 0.3 * Math.sin(i * 3)), 2.3 + 0.3 * Math.sin(t * 0.7 + i), z); });
      puffs.forEach((p, i) => { const a = i * 2.4 + t * 0.04; const d = 2 + (i % 5) * 1.3; p.position.set(Math.sin(a) * d, 0.25 + 0.1 * Math.sin(t * 0.5 + i), -4 + Math.cos(a) * d); }); veil.opacity = (soft ? 0.45 : 0.15) + 0.08 * Math.sin(t * 0.8) + (done ? 0.3 : 0);
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 2 ? 0.88 + 0.12 * Math.sin(t * 9) : 1) * (1 - 0.18 * dread);
    },
    dispose: () => { rooster.dispose(); track.map?.dispose(); track.dispose(); paper.dispose(); bamboo.dispose(); soft?.dispose(); mist.dispose(); b.dispose(); },
  };
}
