import * as THREE from 'three';
import type { DrumRitual } from '../core/drumRitual';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { mark, merged, quiet, taperTube, v3 } from './props';
import * as tex from './textures';

const DRUM: Vec2 = { x: 0, z: -9.1 };
const WELL: Vec2 = { x: 4.3, z: -3.0 };

const moss = () => tex.canvasTexture(1024, 1024, (g, w, h, rnd) => {
  g.fillStyle = '#3a3c2c'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) { const x = rnd() * w; const y = rnd() * h; const r = 4 + rnd() ** 2 * 46; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, ['rgba(18,18,12,.4)', 'rgba(84,100,50,.3)', 'rgba(110,92,58,.25)'][Math.floor(rnd() * 3)]!); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 900; i++) { g.save(); g.translate(rnd() * w, rnd() * h); g.rotate(rnd() * 7); g.fillStyle = ['#6a5228', '#4c3a1c', '#7a4a20', '#55602c'][Math.floor(rnd() * 4)]!; g.beginPath(); g.ellipse(0, 0, 9 + rnd() * 6, 3.5, 0, 0, 7); g.fill(); g.restore(); }
});

/** Cây già: gốc xòe rễ, cành chẻ đôi hai lần, tán là những chùm lá mỏng. Trả về chỗ các chùm lá để gom chung một lưới. */
export function oldTree(b: WorldBuilder, x: number, z: number, h: number, seed: number, spread = 1): THREE.Vector3[] {
  const tips: THREE.Vector3[] = []; const top = v3(x + 0.18 * Math.sin(seed), h * 0.55, z + 0.18 * Math.cos(seed));
  b.add('bark', taperTube([v3(x, -0.1, z), v3(x + 0.1 * Math.sin(seed * 2), h * 0.28, z), top], (k) => (0.3 - 0.13 * k + 0.12 * Math.exp(-k * 9)) * spread + 0.012 * Math.sin(k * 30 + seed), 44, 16));
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + seed; b.add('bark', taperTube([v3(x + Math.sin(a) * 0.16, 0.3, z + Math.cos(a) * 0.16), v3(x + Math.sin(a) * 0.4 * spread, 0.05, z + Math.cos(a) * 0.4 * spread), v3(x + Math.sin(a) * 0.78 * spread, -0.06, z + Math.cos(a) * 0.78 * spread)], (k) => 0.11 * (1 - k * 0.7) * spread, 16, 8)); }
  for (let i = 0; i < 4; i++) {
    const a = i * 1.571 + seed * 1.7; const r = (1.2 + 0.4 * Math.sin(seed + i)) * spread; const mid = v3(x + Math.sin(a) * r * 0.55, h * 0.74, z + Math.cos(a) * r * 0.55); const end = v3(x + Math.sin(a) * r, h * (0.88 + 0.06 * (i % 3)), z + Math.cos(a) * r);
    b.add('bark', taperTube([top, mid, end], (k) => 0.13 * (1 - k * 0.75) * spread, 22, 9)); tips.push(end);
    for (const d of [-0.7, 0.7]) { const e = v3(end.x + Math.sin(a + d) * 0.8 * spread, end.y + 0.28, end.z + Math.cos(a + d) * 0.8 * spread); b.add('bark', taperTube([mid, end.clone().lerp(e, 0.35), e], (k) => 0.05 * (1 - k * 0.7) * spread, 16, 6)); tips.push(e); }
  }
  return tips;
}

/** Tán lá cho nhiều cây cùng lúc: một lưới duy nhất, mỗi lá là một phiến gấp đôi. */
export function canopy(scene: THREE.Object3D, tips: THREE.Vector3[], color: number, per = 46, size = 1): { mesh: THREE.InstancedMesh; dispose(): void } {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.05, 0.02, 0.09, 0, 0, 0.2, -0.05, 0.02, 0.09], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); g.scale(size, size, size);
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.9, side: THREE.DoubleSide }); const mesh = new THREE.InstancedMesh(g, m, tips.length * per); const o = new THREE.Object3D(); let n = 0;
  tips.forEach((p, k) => { for (let i = 0; i < per; i++) { const a = i * 2.4 + k; const r = 0.75 * Math.sqrt(((i * 7 + k) % per) / per); o.position.set(p.x + Math.sin(a) * r, p.y + 0.42 * Math.sin(i * 1.7 + k), p.z + Math.cos(a) * r); o.rotation.set(Math.sin(i * 3.1) * 0.9, a, Math.cos(i * 2.3) * 0.7); o.scale.setScalar(0.9 + (i % 5) * 0.14); o.updateMatrix(); mesh.setMatrixAt(n, o.matrix); mesh.setColorAt(n++, new THREE.Color().setScalar(0.7 + ((i * 13 + k * 5) % 10) * 0.06)); } });
  mesh.castShadow = true; scene.add(mesh);
  return { mesh, dispose: () => { g.dispose(); m.dispose(); mesh.dispose(); } };
}

/** Trống chân voi: thân thon dài sơn đỏ, đáy loe như bàn chân, mặt da căng dây chéo. Đáy ở y = 0. */
export function elephantDrum(): { object: THREE.Group; skin: THREE.MeshStandardMaterial; dispose(): void } {
  const object = new THREE.Group(); const red = new THREE.MeshStandardMaterial({ color: 0x8a1814, roughness: 0.35, emissive: 0x180403 }); const gold = new THREE.MeshStandardMaterial({ color: 0xc89a3c, metalness: 0.7, roughness: 0.35 }); const skin = new THREE.MeshStandardMaterial({ color: 0xc8ac84, roughness: 0.7, emissive: 0x201008 }); const cord = new THREE.MeshStandardMaterial({ color: 0xd8c8a0, roughness: 0.9 });
  const add = (g: THREE.BufferGeometry, m: THREE.Material) => { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; object.add(q); };
  const lathe = (p: number[][], seg = 48) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r!, y!)), seg);
  add(lathe([[0.0, 0.0], [0.24, 0], [0.25, 0.04], [0.19, 0.12], [0.12, 0.26], [0.09, 0.42], [0.1, 0.56], [0.17, 0.72], [0.235, 0.88], [0.25, 1.02], [0.235, 1.12]]), red);
  for (const [r, y] of [[0.245, 0.05], [0.125, 0.25], [0.094, 0.42], [0.12, 0.6], [0.248, 1.0]] as const) { const g = new THREE.TorusGeometry(r, 0.012, 8, 44); g.rotateX(Math.PI / 2); g.translate(0, y, 0); add(g, gold); }
  add(lathe([[0.24, 1.08], [0.246, 1.13], [0.23, 1.15], [0.12, 1.158], [0, 1.16]]), skin);
  add(merged(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; const q = a + 0.2 * (i % 2 ? 1 : -1); return taperTube([v3(Math.sin(a) * 0.246, 1.09, Math.cos(a) * 0.246), v3(Math.sin(q) * 0.243, 0.9, Math.cos(q) * 0.243), v3(Math.sin(q) * 0.155, 0.7, Math.cos(q) * 0.155)], () => 0.006, 12, 5); })), cord);
  return { object, skin, dispose: () => { for (const m of [red, gold, skin, cord]) m.dispose(); } };
}

/** Công viên Tây Sơn bỏ hoang: cổng rêu, vòng quay gỉ, cái giếng cạn bò đầy sâu róm, ngôi đình cuối lối đặt cái trống đỏ. */
export function createCongVienTaySon(): CaseWorld {
  const b = new WorldBuilder(); const { scene } = b;
  scene.background = new THREE.Color(0x10181c); scene.fog = new THREE.FogExp2(0x162226, 0.034);
  { const m = moss(); if (m) { b.mats.dirt.map?.dispose(); b.mats.dirt.map = m; b.mats.dirt.color.setHex(0xffffff); } } b.mats.leaf.color.setHex(0x4a6234); b.mats.leaf.side = THREE.DoubleSide; b.mats.bark.color.setHex(0xb8a890);
  b.block('dirt', 0, -0.12, -1, 46, 0.12, 48, { solid: false, tile: 5 });
  for (let i = 0; i < 26; i++) { const z = 7.6 - i * 0.58; b.block('stone', 0.16 * Math.sin(i * 1.9), 0, z, 1.35 + 0.2 * Math.sin(i), 0.035, 0.5, { solid: false, rotY: 0.06 * Math.sin(i * 2.7) }); }
  for (const s of [-1, 1]) b.walls.push({ minX: s * 6.75 - 0.3, maxX: s * 6.75 + 0.3, minZ: -11.4, maxZ: 8.2 }, { minX: s > 0 ? 1.15 : -6.6, maxX: s > 0 ? 6.6 : -1.15, minZ: 0.66, maxZ: 1.06, low: true }); b.walls.push({ minX: -6.9, maxX: 6.9, minZ: -11.4, maxZ: -10.65 }, { minX: -6.9, maxX: 6.9, minZ: 7.7, maxZ: 8.1, low: true });
  // Tường đá thấp chắn trước khu đình
  for (const s of [-1, 1]) { b.block('stone', s * 3.9, 0, 0.86, 5.4, 0.75, 0.32, { solid: false }); b.block('stone', s * 3.9, 0.75, 0.86, 5.5, 0.09, 0.44, { solid: false }); b.block('stone', s * 1.32, 0, 0.86, 0.36, 1.5, 0.4, { solid: false }); { const g = new THREE.SphereGeometry(0.17, 18, 14); g.translate(s * 1.32, 1.66, 0.86); b.add('stone', g); } for (let i = 0; i < 9; i++) { const x = s * (1.7 + i * 0.55); b.add('leaf', taperTube([v3(x, 0.86, 1.05), v3(x + 0.1 * Math.sin(i * 2), 0.5, 1.1), v3(x + 0.16 * Math.sin(i), 0.08 + (i % 3) * 0.1, 1.09)], (k) => 0.018 * (1 - k * 0.5), 12, 5)); } }
  // Cổng công viên
  for (const s of [-1, 1]) { b.block('rock', s * 1.75, 0, 7.75, 0.6, 3.1, 0.55, { solid: false }); b.block('stone', s * 1.75, 3.1, 7.75, 0.8, 0.12, 0.75, { solid: false }); b.block('rock', s * 4.4, 0, 7.8, 4.7, 1.5, 0.3, { solid: false }); } b.block('rock', 0, 2.65, 7.75, 3.2, 0.55, 0.42, { solid: false });
  b.plane(tex.sign('CÔNG VIÊN TÂY SƠN', '#3c4438', '#c8b880', 1024, 160), 0, 2.93, 7.52, 2.9, 0.45, { rotY: Math.PI });

  // ----- Cây quanh công viên -----
  const tips: THREE.Vector3[] = [];
  for (let i = 0; i < 15; i++) { const s = i % 2 ? 1 : -1; const back = i > 9; tips.push(...oldTree(b, back ? (i - 12) * 3 : s * (7.9 + (i % 3) * 0.9), back ? -12.8 - (i % 2) : -9.6 + Math.floor(i / 2) * 3.7, 5 + (i % 4) * 0.6, i * 1.37)); }
  const leaves = canopy(scene, tips, 0x4c6a38, 40, 1.5);
  for (let i = 0; i < 170; i++) { const s = i % 2 ? 1 : -1; const x = s * (5.5 + ((i * 37) % 90) / 90); const z = -10.3 + ((i * 53) % 178) / 10; const h = 0.16 + (i % 6) * 0.06; const g = new THREE.ConeGeometry(0.013, h, 4); g.rotateZ(((i % 7) - 3) * 0.1); g.translate(x, h / 2, z); b.add('leaf', g); }
  // Vòng quay gỉ xa xa và con ngựa gỗ gãy
  { const c = v3(-9.5, 4.2, -15.5); for (const r of [3.6, 3.2]) { const g = new THREE.TorusGeometry(r, 0.07, 8, 60); g.translate(c.x, c.y, c.z); b.add('steel', g); } for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; b.add('steel', taperTube([c, v3(c.x + Math.cos(a) * 3.6, c.y + Math.sin(a) * 3.6, c.z)], () => 0.035, 3, 6)); if (i % 2) b.block('redCloth', c.x + Math.cos(a) * 3.7, c.y + Math.sin(a) * 3.7 - 0.6, c.z, 0.8, 0.55, 0.6, { solid: false, rotY: 0.2 * i }); } for (const s of [-1, 1]) b.add('steel', taperTube([c, v3(c.x + s * 2, 0, c.z)], () => 0.1, 3, 8)); }

  // ----- Ngôi đình: nền, sáu cột, mái cong ngói -----
  const cx = 0; const cz = -9.2; b.block('stone', cx, 0, cz, 4.7, 0.09, 2.9, { solid: false });
  for (const [x, z] of [[-2.1, -8.0], [2.1, -8.0], [-2.1, -10.4], [2.1, -10.4]] as const) { b.cylinder('redWood', x, 0.05, z, 0.11, 0.12, 2.75, false, 20); b.cylinder('stone', x, 0.04, z, 0.18, 0.2, 0.18, false, 20); b.walls.push({ minX: x - 0.16, maxX: x + 0.16, minZ: z - 0.16, maxZ: z + 0.16 }); }
  for (const z of [-8.0, -10.4]) b.block('redWood', cx, 2.7, z, 4.8, 0.2, 0.16, { solid: false }); for (const x of [-2.1, 2.1]) b.block('redWood', x, 2.7, cz, 0.16, 0.2, 2.8, { solid: false });
  { const g = new THREE.PlaneGeometry(2, 2, 32, 32); const p = g.attributes.position!; for (let i = 0; i < p.count; i++) { const u = p.getX(i); const v = p.getY(i); const e = Math.max(Math.abs(u), Math.abs(v)); const corner = Math.abs(u * v) ** 1.6; p.setXYZ(i, u * 3.2, 2.82 + 1.15 * (1 - e) ** 0.8 + 0.42 * corner - 0.02 * Math.cos(Math.abs(u) > Math.abs(v) ? v * 80 : u * 100), v * 2.15); } g.computeVertexNormals(); g.translate(cx, 0, cz); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x5a6058, roughness: 0.75, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; scene.add(m); b.cylinder('brass', cx, 3.9, cz, 0.02, 0.09, 0.45); }
  // Bệ đá đặt trống
  b.block('stone', DRUM.x, 0.08, DRUM.z, 0.8, 0.36, 0.8, { solid: false }); b.walls.push({ minX: -0.42, maxX: 0.42, minZ: DRUM.z - 0.42, maxZ: DRUM.z + 0.42, low: true });
  const drum = elephantDrum(); drum.object.position.set(DRUM.x, 0.44, DRUM.z); scene.add(drum.object); const silkM = new THREE.MeshStandardMaterial({ color: 0xffd24a, emissive: 0xa06a08, roughness: 0.3, metalness: 0.5 }); const silk = new THREE.Mesh(taperTube([v3(0.2, 1.45, DRUM.z), v3(1.4, 1.9, DRUM.z - 0.8), v3(3.6, 3.2, -11.6), v3(7, 5.6, -14)], () => 0.007, 50, 5), silkM); silk.visible = false; scene.add(silk);

  // ----- Giếng và sâu róm -----
  { const n = 14; for (let k = 0; k < 4; k++) for (let i = 0; i < n; i++) { const a = ((i + (k % 2) * 0.5) / n) * Math.PI * 2; const g = new THREE.BoxGeometry(0.34, 0.19, 0.2); g.rotateY(a); g.translate(WELL.x + Math.sin(a) * 0.76, 0.1 + k * 0.19, WELL.z + Math.cos(a) * 0.76); b.add('rock', g); } const hole = new THREE.CircleGeometry(0.68, 40); hole.rotateX(-Math.PI / 2); hole.translate(WELL.x, 0.3, WELL.z); b.add('black', hole); b.walls.push({ minX: WELL.x - 0.82, maxX: WELL.x + 0.82, minZ: WELL.z - 0.82, maxZ: WELL.z + 0.82, low: true }); for (const s of [-1, 1]) b.cylinder('darkWood', WELL.x + s * 0.8, 0, WELL.z, 0.05, 0.06, 1.9); { const g = new THREE.CylinderGeometry(0.06, 0.06, 1.8, 12); g.rotateZ(Math.PI / 2); g.translate(WELL.x, 1.72, WELL.z); b.add('darkWood', g); } b.add('thatch', taperTube([v3(WELL.x, 1.72, WELL.z), v3(WELL.x + 0.02, 1.1, WELL.z), v3(WELL.x, 0.4, WELL.z)], () => 0.016, 12, 6)); }
  const furry = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, vertexColors: true, emissive: 0x140a04 }); const grub = (() => { const parts: THREE.BufferGeometry[] = []; const paint = (g: THREE.BufferGeometry, c: number) => { const q = new THREE.Color(c); const a = new Float32Array(g.attributes.position!.count * 3); for (let i = 0; i < a.length; i += 3) q.toArray(a, i); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }; for (let i = 0; i < 7; i++) { const g = new THREE.SphereGeometry(0.03, 9, 7); g.translate(0, 0.03, (i - 3) * 0.036); parts.push(paint(g, [0xe04818, 0x18181c, 0xf0c020][i % 3]!)); for (let k = 0; k < 6; k++) { const h = new THREE.ConeGeometry(0.0028, 0.075, 3); h.translate(0, 0.06, 0); h.rotateZ((k - 2.5) * 0.5); h.translate(0, 0.03, (i - 3) * 0.036); parts.push(paint(h, 0xf0e8c0)); } } return merged(parts); })();
  const worms = new THREE.InstancedMesh(grub, furry, 34); worms.frustumCulled = false; scene.add(worms);

  // ----- Lối vào: ghế đá, túi vải, giấy chép -----
  b.block('stone', -4.4, 0.42, 5.2, 1.7, 0.1, 0.5); for (const d of [-0.6, 0.6]) b.block('stone', -4.4 + d, 0, 5.2, 0.16, 0.42, 0.44, { solid: false }); b.add('ceramic', (() => { const g = new THREE.CylinderGeometry(0.075, 0.075, 0.03, 26); g.rotateX(0.5); g.translate(-3.35, 0.03, 4.75); return g; })()); b.add('pink', (() => { const g = new THREE.CircleGeometry(0.32, 30); g.rotateX(-Math.PI / 2); g.translate(-3.3, 0.008, 4.7); return g; })());
  b.block('floorWood', 3.9, 0.72, 4.5, 1.2, 0.05, 0.7); for (const [x, z] of [[-0.5, -0.27], [0.5, -0.27], [-0.5, 0.27], [0.5, 0.27]] as const) b.block('floorWood', 3.9 + x, 0, 4.5 + z, 0.05, 0.72, 0.05, { solid: false });
  b.plane(tex.canvasTexture(512, 340, (g, w, h) => { g.fillStyle = '#d8caa0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a1812'; g.lineWidth = 9; [1, 0, 1, 1, 0, 1, 0, 0].forEach((t, i) => { const x = 62 + (i % 4) * 128; const y = 90 + Math.floor(i / 4) * 130; g.beginPath(); if (t) g.arc(x, y, 34, 0, 7); else { g.moveTo(x - 26, y + 28); g.lineTo(x + 26, y - 28); } g.stroke(); }); g.fillStyle = '#2a1a10'; g.font = '34px serif'; g.fillText('gỡ thì gõ ngược', 130, 316); }, false), 3.9, 0.78, 4.5, 0.62, 0.42, { rotX: -Math.PI / 2, rotY: 0.2 });
  const bag = new THREE.Group(); bag.position.set(1.42, 1.3, 7.32); scene.add(bag); { const m = new THREE.Mesh(loft([[-0.24, 0.07, 0.03], [-0.2, 0.14, 0.055], [-0.05, 0.13, 0.05], [0.06, 0.1, 0.03]], { rows: 20, seg: 30, fold: (q, y) => 0.006 * Math.sin(q * 6 + y * 20) }), b.mats.cloth); bag.add(m); for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(0.014, 0.018, 0.42, 12); g.rotateZ(s * 0.16); g.translate(s * 0.03, 0.09, 0); bag.add(new THREE.Mesh(g, b.mats.floorWood)); const k = new THREE.SphereGeometry(0.03, 14, 10); k.translate(s * -0.005, 0.3, 0); bag.add(new THREE.Mesh(k, b.mats.redCloth)); } }
  for (const [x, z] of [[-5.7, 1.9], [5.7, 2.2]] as const) { b.cylinder('steel', x, 0, z, 0.05, 0.08, 3.1, true); const g = new THREE.SphereGeometry(0.16, 20, 14); g.translate(x, 3.2, z); b.add('white', g); }

  // ----- Dấu câu trống: treo trên mặt trống, ai cũng nhìn thấy -----
  const board = new THREE.Group(); board.position.set(DRUM.x, 2.35, DRUM.z + 1.35); scene.add(board); board.visible = false;
  const notes = Array.from({ length: 5 }, () => { const o = new THREE.Group(); const big = new THREE.Mesh(merged([new THREE.RingGeometry(0.17, 0.225, 44), new THREE.CircleGeometry(0.11, 36)]), new THREE.MeshBasicMaterial({ color: 0xff4028, transparent: true, side: THREE.DoubleSide })); const small = new THREE.Mesh(new THREE.RingGeometry(0.065, 0.11, 34), new THREE.MeshBasicMaterial({ color: 0xfff4d8, transparent: true, side: THREE.DoubleSide })); o.add(big, small); board.add(o); return { o, big, small }; });
  const caret = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 4), new THREE.MeshBasicMaterial({ color: 0xffe080 })); caret.rotation.x = Math.PI; board.add(caret); const wave = mark(scene, new THREE.RingGeometry(0.92, 1, 70), 0xff5030, DRUM);

  const gate = new THREE.Group(); { const m = new THREE.Mesh(merged(Array.from({ length: 12 }, (_, i) => { const x = -1.1 + i * 0.2; return taperTube([v3(x, 0, 0.05 * Math.sin(i * 3)), v3(x + 0.15 * Math.sin(i * 2), 0.8, 0), v3(x - 0.1 * Math.cos(i), 1.6, 0.05)], () => 0.035, 16, 7); })), b.mats.bark); gate.add(m); gate.position.set(0, 0, 0.86); gate.visible = false; scene.add(gate); }
  const soft = tex.glow(); const batM = new THREE.MeshBasicMaterial({ color: 0x08080a, side: THREE.DoubleSide }); const batG = new THREE.BufferGeometry(); batG.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.08, 0, 0, -0.08, 0.32, 0.1, -0.05, 0, 0, 0.08, 0, 0, -0.08, -0.32, 0.1, -0.05], 3)); const bats = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(batG, batM); scene.add(m); return m; });
  scene.add(new THREE.HemisphereLight(0x9cb8c8, 0x2c3828, 1.35)); const moon = new THREE.DirectionalLight(0xc0d8f0, 1.35); moon.position.set(-5, 10, 5); scene.add(moon);
  const lights = [b.light(0xff8050, 15, 11, 0, 2.5, -8.4), b.light(0xa0d0c0, 9, 9, 4.2, 2.2, -2.6), b.light(0xffd8a0, 18, 11, 5.2, 3.0, 2.6), b.light(0xffd8a0, 18, 11, -5.2, 3.0, 2.4)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'tui-dui', pos: { x: 1.4, z: 6.9 }, radius: 0.6, label: 'Cái túi vải treo ở cổng' },
    { id: 'thiet-kieu-son', pos: { x: -2.6, z: 5.7 }, radius: 0.6, label: 'Hỏi chuyện hai cha con họ Thiết' },
    { id: 'hop-phan', pos: { x: -3.1, z: 4.1 }, radius: 0.55, label: 'Hộp phấn vỡ dưới ghế đá' },
    { id: 'cau-trong', pos: { x: 3.6, z: 3.6 }, radius: 0.6, label: 'Mảnh giấy Kinh Kiếm chép' },
    { id: 'sau-gieng', pos: { x: 3.0, z: -2.4 }, radius: 0.65, label: 'Vòng sâu róm quanh giếng' },
    { id: 'da-trong', pos: { x: -1.2, z: -8.4 }, radius: 0.55, label: 'Mặt trống đang phập phồng', needsAmNhan: true },
    { id: 'cai-trong', pos: { x: 0.4, z: -8.0 }, radius: 0.55, label: 'Chạm vào cái trống đỏ' },
    { id: 'cua-ra', pos: { x: -0.4, z: 6.95 }, radius: 0.6, label: 'Ra cổng công viên, về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let r: DrumRitual | null = null; let torn = false; let ring = 1; let heard = 0; const me = { x: 0, z: 0 }; const o3 = new THREE.Object3D();
  return {
    ...quiet, scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0, z: 6.0 }, spawnYaw: Math.PI, lamps: [], arena: { minX: -6.2, maxX: 6.2, minZ: -10.4, maxZ: 0.6 },
    door: { minX: -1.2, maxX: 1.2, minZ: 0.62, maxZ: 1.05 }, lair: DRUM, enemySpawn: { x: 0, z: -7.2 }, fightStart: { x: 0, z: -1.2 },
    drum: true, patrols: [],
    people: [
      { id: 'thiet-kieu-son', outfit: 'thiet-kieu-son', pos: { x: -3.2, z: 6.3 }, yaw: 2.3 },
      { id: 'thinh-lan', outfit: 'thiet-thinh-lan', pos: { x: -4.4, z: 5.9 }, yaw: 2.6, extra: true, awake: true },
      { id: 'kinh-kiem', outfit: 'kinh-kiem', pos: { x: 4.9, z: 4.0 }, yaw: -1.9, extra: true, awake: true },
    ],
    theme: 'cong-vien', dust: 0xb8d0a0, warm: 0.15,
    intro: 'Công viên đóng cửa đã lâu, vòng quay gỉ đứng im trên ngọn cây. Từ phía ngôi đình có tiếng trống vọng ra, thong thả như ai gõ cho vui. Mỗi tiếng, cô gái ngồi trên ghế đá lại ôm bụng.',
    setAmNhan(on) { eyeOn = on; }, setDoor(closed) { gate.visible = closed; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'tui-dui') bag.visible = false; },
    setDread(v) { dread = v; },
    setDrum(q, at) { if (q && q.heard !== heard && q.heard > 0) ring = 0; heard = q?.heard ?? 0; r = q; me.x = at.x; me.z = at.z; },
    setBroken() { r = null; torn = true; silk.visible = false; },
    update(dt) {
      t += dt; eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6); ring = Math.min(1, ring + dt * 1.6);
      drum.object.scale.set(1, torn ? 0.96 : 1 + 0.02 * eye * Math.sin(t * 5) + 0.04 * (1 - ring), 1); drum.skin.emissive.setHex(torn ? 0x080402 : 0x201008).multiplyScalar(1 + eye * (2 + Math.sin(t * 5)) + (1 - ring) * 3); silk.visible = eye > 0.3 && !torn; wave.scale.setScalar(0.5 + ring * 7); wave.material.opacity = ring < 1 ? 0.6 * (1 - ring) : 0;
      board.visible = !!r; if (r) { board.rotation.y = Math.atan2(me.x - board.position.x, me.z - board.position.z) * 0.6; const n = r.phrase.length; notes.forEach((q, i) => { const shown = i < r!.heard; q.o.visible = shown; q.o.position.set((i - (n - 1) / 2) * 0.62, 0, 0); if (!shown) return; const low = r!.phrase[i] === 'tung'; q.big.visible = low; q.small.visible = !low; const past = r!.state === 'answer' && i >= n - r!.done; (low ? q.big : q.small).material.opacity = past ? 0.16 : 0.95; q.o.scale.setScalar(r!.state === 'hear' && i === r!.heard - 1 ? 1 + 0.5 * (1 - ring) : 1); }); const next = n - 1 - r.done; caret.visible = r.state === 'answer' && next >= 0; caret.position.set((next - (n - 1) / 2) * 0.62, 0.42 + 0.04 * Math.sin(t * 7), 0); }
      for (let i = 0; i < 34; i++) { const a = (i / 34) * Math.PI * 2 + t * 0.03 * (dread > 0.6 ? 3 : 1); const q = 1.12 + 0.13 * (i % 3) + 0.02 * Math.sin(t * 3 + i); o3.position.set(WELL.x + Math.sin(a) * q, 0.005, WELL.z + Math.cos(a) * q); o3.rotation.y = a + Math.PI / 2; o3.scale.set(1.2, 1.2 + 0.25 * Math.sin(t * 6 + i), 1.25 + 0.14 * Math.sin(t * 6 + i)); o3.updateMatrix(); worms.setMatrixAt(i, o3.matrix); } worms.instanceMatrix.needsUpdate = true;
      bats.forEach((m, i) => { const a = t * (0.35 + i * 0.02) + i * 0.7; m.position.set(Math.sin(a) * (3.5 + i * 0.4), 4.6 + 0.6 * Math.sin(t * 1.3 + i), -8 + Math.cos(a) * 3); m.rotation.set(0, a + Math.PI / 2, 0.5 * Math.sin(t * 14 + i)); m.scale.y = 1 + 2.2 * Math.sin(t * 14 + i); });
      leaves.mesh.rotation.z = 0.002 * Math.sin(t * 0.9); for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 0 ? 0.85 + 0.12 * Math.sin(t * 3) + (1 - ring) * 0.8 : i === 3 && Math.sin(t * 9) > 0.93 ? 0.3 : 1) * (1 - 0.15 * dread);
    },
    dispose: () => { leaves.dispose(); drum.dispose(); silkM.dispose(); furry.dispose(); worms.dispose(); batM.dispose(); batG.dispose(); soft?.dispose(); b.dispose(); },
  };
}
