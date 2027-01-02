import * as THREE from 'three';
import { lit, solid } from './actFx';
import { loft } from './body';
import type { WorldBuilder } from './kit';
import { merged, taperTube, v3 } from './props';
import * as tex from './textures';

/** Mặt cát gợn sóng theo gió. */
export const sandTexture = (base = '#a8875a'): THREE.CanvasTexture | null => tex.canvasTexture(512, 512, (g, w, h, rnd) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 34; i++) { const y = (i * h) / 34; for (const [c, d] of [['rgba(60,38,20,.2)', 0], ['rgba(255,232,190,.17)', 5]] as const) { g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); for (let x = 0; x <= w; x += 8) { const q = y + d + 7 * Math.sin((x / w) * 12.566 + i * 0.5) + 4 * Math.sin((x / w) * 25.13 + i); if (x) g.lineTo(x, q); else g.moveTo(x, q); } g.stroke(); } } for (let i = 0; i < 5000; i++) { g.fillStyle = i % 2 ? 'rgba(50,32,18,.16)' : 'rgba(255,240,210,.14)'; g.fillRect(rnd() * w, rnd() * h, 2, 2); } });
/** Nền sa mạc: bằng ở chỗ đi được, dâng thành đụn ở xa. Trả về vật liệu cát để dùng lại. */
export function desert(b: WorldBuilder, o: { sky: number; fog: number; thick?: number; sand?: number; base?: string; rise?: number }): THREE.MeshStandardMaterial {
  const { scene } = b; scene.background = new THREE.Color(o.sky); scene.fog = new THREE.FogExp2(o.fog, o.thick ?? 0.032); const map = sandTexture(o.base); const sand = lit(o.sand ?? 0xc8b898, 0.98, map ? { map } : { color: 0x9a7c50 }); const g = new THREE.PlaneGeometry(84, 84, 130, 130).rotateX(-Math.PI / 2); const p = g.attributes.position!; const uv = g.attributes.uv!;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); const z = p.getZ(i); const d = Math.max(0, Math.hypot(Math.max(0, Math.abs(x) - 7.2), z < 0 ? Math.max(0, -11 - z) : Math.max(0, z - 10.5))); const k = Math.min(1, d / 13); p.setY(i, -0.02 + (o.rise ?? 1) * k * k * (3 - 2 * k) * (2.6 + 1.5 * Math.sin(x * 0.21 + z * 0.11) + 1.1 * Math.sin(z * 0.33 - x * 0.17))); uv.setXY(i, x * 0.27, z * 0.27); } g.computeVertexNormals(); const m = new THREE.Mesh(g, sand); m.receiveShadow = true; scene.add(m); return sand;
}
/** Sao đêm trên vòm trời. */
export function starry(scene: THREE.Scene, n = 420, color = 0xd8e4ff): THREE.Points { const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = i * 2.39996; const e = 0.12 + 1.35 * ((i * 0.618034) % 1); const r = 46; pos.set([r * Math.cos(e) * Math.sin(a), r * Math.sin(e), r * Math.cos(e) * Math.cos(a) - 2], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const q = new THREE.Points(g, new THREE.PointsMaterial({ color, size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0.75, fog: false })); scene.add(q); return q; }
export function moonDisc(scene: THREE.Scene, x: number, y: number, z: number, r: number, color = 0xd8d4c0): THREE.Mesh { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ color, fog: false })); m.position.set(x, y, z); m.lookAt(0, 1, 4); scene.add(m); return m; }
/** Tường đất nện đổ nát chạy từ (x0,z0) tới (x1,z1), đỉnh lởm chởm. */
export function ruinWall(x0: number, z0: number, x1: number, z1: number, h: number, seed = 0, thick = 0.5): THREE.BufferGeometry {
  const len = Math.hypot(x1 - x0, z1 - z0); const n = Math.max(8, Math.round(len * 7)); const top = (u: number) => h * (0.78 + 0.16 * Math.sin(u * 2.1 + seed) + 0.1 * Math.sin(u * 5.3 + seed * 2)) + 0.07 * Math.sign(Math.sin(u * 9 + seed)); const g = new THREE.BoxGeometry(len, 1, thick, n, 12, 3); const p = g.attributes.position!; const uv = g.attributes.uv!;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); const y = p.getY(i) + 0.5; const z = p.getZ(i); const H = top(x); const yy = y * H; p.setXYZ(i, x + 0.04 * Math.sin(yy * 5 + z * 9 + seed), yy, z * (1.25 - 0.35 * y) + 0.035 * Math.sin(x * 6 + yy * 4 + seed) + 0.02 * Math.sin(x * 15 - yy * 11)); uv.setXY(i, x * 0.4, yy * 0.4 + z * 0.4); } g.computeVertexNormals(); g.rotateY(-Math.atan2(z1 - z0, x1 - x0)); return g.translate((x0 + x1) / 2, -0.05, (z0 + z1) / 2);
}
/** Dải sương đứng, tan dần ra hai đầu và lên trên nên không lộ mép phẳng. */
export function mistBand(w: number, h: number, color: number, opacity: number): THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> {
  const g = new THREE.PlaneGeometry(w, h, 40, 8).translate(0, h / 2, 0); const p = g.attributes.position!; const c = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) { const u = Math.abs(p.getX(i)) / (w / 2); const v = p.getY(i) / h; c.set([1, 1, 1, Math.max(0, 1 - u * u) ** 1.5 * Math.max(0, 1 - v) ** 1.6 * (0.8 + 0.2 * Math.sin(p.getX(i) * 1.7))], i * 4); } g.setAttribute('color', new THREE.BufferAttribute(c, 4));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, vertexColors: true })); m.renderOrder = 3; return m;
}
/** Tảng đá sa thạch bị gió bào. */
export const windRock = (x: number, z: number, r: number, h: number, k = 0): THREE.BufferGeometry => { const g = new THREE.SphereGeometry(1, 30, 22); const p = g.attributes.position!; for (let i = 0; i < p.count; i++) { const a = p.getX(i); const c = p.getY(i); const d = p.getZ(i); const q = 1 + 0.12 * Math.sin(a * 3 + k) * Math.cos(d * 2.6 + k * 2) + 0.05 * Math.sin(c * 15 + k); p.setXYZ(i, a * r * q, c * h * q, d * r * q); } g.computeVertexNormals(); return g.rotateY(k).translate(x, h * 0.35, z); };
/** Vành đá và tường đổ quanh bãi đấu, chừa lối vào phía trước. */
export function ruinRing(b: WorldBuilder, mat: THREE.Material, h = 2.4): void {
  b.scene.add(solid(merged([ruinWall(-6.9, -10.8, -6.9, -4.6, h, 1), ruinWall(-6.9, -3.6, -6.9, 1.2, h * 0.7, 3), ruinWall(6.9, -10.8, 6.9, -7, h * 0.8, 5), ruinWall(6.9, -6, 6.9, 1.2, h, 7), ruinWall(-6.9, -11.2, -1.6, -11.2, h * 1.1, 2), ruinWall(1.4, -11.2, 6.9, -11.2, h * 0.8, 4), ruinWall(-6.9, 0.9, -1.45, 0.9, h * 0.5, 6, 0.36), ruinWall(1.45, 0.9, 6.9, 0.9, h * 0.52, 8, 0.36)]), mat));
}
/** Gai cát trồi lên bịt lối khi vào trận. */
export function sandSpikes(b: WorldBuilder, mat: THREE.Material): THREE.Group { const o = new THREE.Group(); o.add(solid(merged(Array.from({ length: 11 }, (_, i) => new THREE.ConeGeometry(0.17, 1.1 + 0.45 * Math.abs(Math.sin(i * 2.2)), 9).rotateZ(0.2 * Math.sin(i * 3)).translate(-1.15 + i * 0.23, 0.55, 0.86 + 0.08 * Math.sin(i * 2)))), mat)); o.visible = false; b.scene.add(o); return o; }
export const rise = (o: THREE.Object3D, k: number): void => { o.visible = k > 0.05; o.scale.y = Math.max(0.03, k); };
/** Đống lửa trại: củi bắt chéo, vòng đá. Trả về ngọn lửa để lay. */
export function campFire(b: WorldBuilder, x: number, z: number): THREE.Group {
  b.add('rock', merged(Array.from({ length: 9 }, (_, i) => new THREE.DodecahedronGeometry(0.12 + 0.02 * (i % 3), 0).translate(x + 0.42 * Math.sin(i * 0.7), 0.06, z + 0.42 * Math.cos(i * 0.7))))); b.add('bark', merged([0, 1, 2, 3, 4].map((i) => { const a = i * 1.257; return taperTube([v3(x + 0.34 * Math.sin(a), 0.04, z + 0.34 * Math.cos(a)), v3(x + 0.1 * Math.sin(a), 0.2, z + 0.1 * Math.cos(a)), v3(x - 0.08 * Math.sin(a), 0.36, z - 0.08 * Math.cos(a))], () => 0.045, 12, 9); })));
  const o = new THREE.Group(); o.position.set(x, 0.1, z); for (const [c, s, n] of [[0xe86018, 1, 5], [0xffa830, 0.72, 4], [0xffe090, 0.42, 3]] as const) o.add(new THREE.Mesh(merged(Array.from({ length: n }, (_, i) => { const a = i * (6.283 / n) + s; return loft([[0, 0.05, 0.05], [0.12, 0.1, 0.1], [0.34, 0.06, 0.06], [0.55 + 0.1 * Math.sin(i * 2), 0.002, 0.002]], { rows: 14, seg: 12 }).scale(s, s, s).translate(0.1 * s * Math.sin(a), 0, 0.1 * s * Math.cos(a)); })), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85 }))); b.scene.add(o); b.walls.push({ minX: x - 0.45, maxX: x + 0.45, minZ: z - 0.45, maxZ: z + 0.45, low: true }); return o;
}
export const flicker = (o: THREE.Object3D, t: number): void => { o.children.forEach((c, i) => { c.scale.set(1, 0.9 + 0.16 * Math.sin(t * (9 + i * 3) + i), 1); c.rotation.y = t * (i % 2 ? -0.7 : 0.6); }); };
/** Gói hành lý bọc vải, buộc dây. */
export const bundle = (x: number, z: number, r: number, yaw = 0, y = 0): THREE.BufferGeometry => loft([[0, r * 0.9, r * 0.6], [r * 0.25, r * 1.1, r * 0.75], [r * 0.9, r * 1.05, r * 0.72], [r * 1.2, r * 0.7, r * 0.45], [r * 1.25, 0.01, 0.01]], { rows: 26, seg: 34, square: 2.7, fold: (q, h) => 0.02 * Math.sin(q * 4 + h * 15) }).rotateY(yaw).translate(x, y, z);
