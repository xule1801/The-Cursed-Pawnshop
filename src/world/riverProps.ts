import * as THREE from 'three';
import { flat, lit, solid } from './actFx';
import { loft } from './body';
import { merged, taperTube, v3 } from './props';
import * as tex from './textures';

/** Đồ dùng chung của các vụ 79–86: búp bê bùn, khăn voan, ấn quan, ve vàng, cá, rong, thuyền. */
const both = [1, -1] as const;

/** Búp bê bùn: thân tròn như con rối, hai bím tóc, mặt khoét ba lỗ, hai tay giơ lên được. */
export function mudDoll(): { object: THREE.Group; raise(k: number, t: number): void } {
  const o = new THREE.Group(); const mud = lit(0x604a32, 0.5); const hole = lit(0x0c0806, 0.9); const rag = lit(0x7a2420, 0.9, { side: THREE.DoubleSide });
  o.add(solid(merged([loft([[0, 0.24, 0.2], [0.14, 0.26, 0.22], [0.36, 0.17, 0.15], [0.44, 0.07, 0.07], [0.5, 0.09, 0.08], [0.56, 0.17, 0.155], [0.7, 0.2, 0.18], [0.84, 0.13, 0.12], [0.89, 0.005, 0.005]], { rows: 50, seg: 46, fold: (q, y) => 0.008 * Math.sin(q * 5 + y * 22) + 0.004 * Math.sin(q * 11 - y * 40) }), ...both.flatMap((s) => [new THREE.SphereGeometry(0.065, 16, 12).translate(s * 0.19, 0.82, -0.02), new THREE.SphereGeometry(0.045, 14, 10).translate(s * 0.235, 0.74, -0.01)]), new THREE.ConeGeometry(0.025, 0.06, 10).rotateX(1.5).translate(0, 0.69, 0.2)]), mud));
  o.add(solid(merged([...both.map((s) => new THREE.SphereGeometry(0.036, 16, 12).scale(1, 1.25, 0.5).translate(s * 0.075, 0.73, 0.172)), new THREE.SphereGeometry(0.042, 16, 12).scale(1.5, 0.75, 0.5).translate(0, 0.62, 0.168)]), hole), solid(loft([[0.1, 0.275, 0.235], [0.34, 0.19, 0.165], [0.42, 0.1, 0.095]], { rows: 16, seg: 50, fold: (q, y) => 0.012 * Math.sin(q * 9 + y * 10) }), rag));
  const arms = both.map((s) => { const a = new THREE.Group(); a.position.set(s * 0.15, 0.38, 0); a.add(solid(merged([taperTube([v3(0, 0, 0), v3(s * 0.05, 0.2, 0.03), v3(-s * 0.02, 0.44, 0.06)], (k) => 0.05 - 0.018 * k, 18, 10), new THREE.SphereGeometry(0.046, 14, 10).translate(-s * 0.02, 0.46, 0.06)]), mud)); o.add(a); return a; });
  return { object: o, raise(k, t) { arms.forEach((a, i) => { const s = i ? -1 : 1; a.rotation.z = -s * (1.9 - 1.9 * Math.min(1, k * 1.5)); a.rotation.x = 0.1 * Math.sin(t * 9 + i); }); o.rotation.z = 0.06 * Math.sin(t * 7); } };
}

/** Khăn voan đỏ trải dưới sàn: vải nhàu, viền tua vàng. */
export function redVeil(r: number): THREE.Group {
  const o = new THREE.Group(); const pos: number[] = []; const n = 14; const m = 64; const idx: number[] = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const q = (j / m) * Math.PI * 2; const k = i / n; const rr = r * 0.95 * k * (1 + 0.04 * Math.sin(q * 5)); pos.push(Math.sin(q) * rr, 0.035 + 0.05 * k * Math.max(0, Math.sin(q * 9 + k * 4)) + 0.03 * Math.sin(k * 9 + q * 2), Math.cos(q) * rr); if (i < n && j < m) { const a = i * (m + 1) + j; idx.push(a, a + m + 1, a + 1, a + 1, a + m + 1, a + m + 2); } } const c = new THREE.BufferGeometry(); c.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); c.setIndex(idx); c.computeVertexNormals();
  o.add(solid(c, lit(0x8a1418, 0.7, { side: THREE.DoubleSide, emissive: 0x200204 }))); o.add(solid(merged(Array.from({ length: 40 }, (_, i) => { const q = (i / 40) * Math.PI * 2; return new THREE.CapsuleGeometry(0.012, 0.09, 3, 6).rotateX(Math.PI / 2).rotateY(q).translate(Math.sin(q) * r * 1.0, 0.04, Math.cos(q) * r * 1.0); })), lit(0xa87c30, 0.5, { metalness: 0.4 }))); return o;
}

/** Ấn quan bằng đá xanh, núm hình cá chép, đáy khắc chữ, nứt dần ba bậc. */
export function officialSeal(size = 1): { object: THREE.Group; crack(n: number): void } {
  const o = new THREE.Group(); const stone = lit(0x4c5c54, 0.5); const gold = lit(0x9a7428, 0.45, { metalness: 0.5 }); const fire = new THREE.MeshBasicMaterial({ color: 0xffa040 }); const w = 2.0 * size;
  const s = new THREE.Shape(); const h = w / 2; s.moveTo(-h + 0.1, -h); s.lineTo(h - 0.1, -h); s.lineTo(h, -h + 0.1); s.lineTo(h, h - 0.1); s.lineTo(h - 0.1, h); s.lineTo(-h + 0.1, h); s.lineTo(-h, h - 0.1); s.lineTo(-h, -h + 0.1); s.closePath(); o.add(solid(new THREE.ExtrudeGeometry(s, { depth: 0.62 * size, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }).rotateX(-Math.PI / 2).translate(0, 0.05, 0), stone)); o.add(solid(merged([0.14, 0.58].map((y) => new THREE.TorusGeometry(h * 1.42, 0.035, 8, 4).rotateX(Math.PI / 2).rotateY(Math.PI / 4).translate(0, y * size, 0))), gold));
  const fish = solid(merged([loft([[-0.6, 0.02, 0.06], [-0.4, 0.1, 0.16], [0, 0.2, 0.27], [0.34, 0.17, 0.22], [0.52, 0.07, 0.1], [0.56, 0.004, 0.004]], { rows: 34, seg: 34 }).rotateX(Math.PI / 2).translate(0, 0.27, 0), new THREE.ConeGeometry(0.24, 0.42, 4).scale(0.25, 1, 1).rotateX(Math.PI / 2).translate(0, 0.34, -0.72), new THREE.ConeGeometry(0.16, 0.3, 4).scale(0.2, 1, 1.6).translate(0, 0.55, -0.05)]), stone); fish.position.y = 0.66 * size; fish.scale.setScalar(size); o.add(fish);
  const cracks = [0, 1, 2].map((k) => { const q = solid(merged(both.map((z) => taperTube([v3(-0.6 + k * 0.55, 0.06, z * (h + 0.06)), v3(-0.45 + k * 0.55, 0.28, z * (h + 0.065)), v3(-0.62 + k * 0.6, 0.42, z * (h + 0.065)), v3(-0.5 + k * 0.5, 0.7, z * (h + 0.03))], () => 0.02, 16, 6))), fire); q.castShadow = false; o.add(q); return q; });
  return { object: o, crack(n) { cracks.forEach((c, i) => { c.visible = i < n; }); } };
}

/** Một con ve vàng: thân đốt, hai cặp cánh gân. Nằm dọc theo trục z, đầu hướng +z. */
export const cicadaGeometry = (k = 1): THREE.BufferGeometry => merged([loft([[-0.07, 0.004, 0.004], [-0.055, 0.014, 0.012], [-0.02, 0.022, 0.019], [0.03, 0.026, 0.022], [0.055, 0.025, 0.019], [0.07, 0.014, 0.011], [0.074, 0.002, 0.002]], { rows: 30, seg: 18, fold: (_q, y) => 0.0018 * Math.sin(y * 260) }).rotateX(Math.PI / 2), ...both.map((s) => new THREE.SphereGeometry(0.0095, 10, 8).translate(s * 0.024, 0.006, 0.055)), ...both.flatMap((s) => [new THREE.SphereGeometry(1, 16, 8).scale(0.021, 0.0016, 0.062).rotateZ(-s * 0.45).rotateY(-s * 0.32).translate(s * 0.032, 0.017, -0.035), new THREE.SphereGeometry(1, 14, 8).scale(0.016, 0.0014, 0.038).rotateZ(-s * 0.5).rotateY(-s * 0.7).translate(s * 0.032, 0.012, -0.012)]), ...both.flatMap((s) => [0, 1, 2].map((i) => taperTube([v3(s * 0.016, -0.008, 0.03 - i * 0.02), v3(s * 0.042, -0.002, 0.036 - i * 0.024), v3(s * 0.05, -0.022, 0.04 - i * 0.03)], () => 0.0024, 6, 5)))]).scale(k, k, k);

/** Cá nhỏ bơi lượn. Đầu hướng +z. */
export const fishGeometry = (k = 1): THREE.BufferGeometry => merged([loft([[-0.11, 0.004, 0.02], [-0.06, 0.012, 0.03], [0.02, 0.022, 0.045], [0.08, 0.016, 0.03], [0.115, 0.003, 0.006]], { rows: 20, seg: 16 }).rotateX(Math.PI / 2), new THREE.ConeGeometry(0.05, 0.08, 4).scale(0.16, 1, 1).rotateX(Math.PI / 2).translate(0, 0, -0.14), new THREE.ConeGeometry(0.025, 0.05, 4).scale(0.2, 1, 1.5).translate(0, 0.055, 0)]).scale(k, k, k);
export function shoal(n: number, box: [number, number, number, number], color = 0x7c98a0, size = 1): { object: THREE.Group; swim(t: number): void } {
  const o = new THREE.Group(); const m = lit(color, 0.45, { emissive: 0x0c181c }); const g = fishGeometry(size); const list = Array.from({ length: n }, () => { const q = solid(g, m); q.castShadow = false; o.add(q); return q; }); const [cx, cz, rx, rz] = box;
  return { object: o, swim(t) { list.forEach((q, i) => { const w = 0.16 + 0.05 * (i % 4); const k = t * w + i * 2.4; const r = 0.8 + 0.2 * ((i * 0.618) % 1); q.position.set(cx + Math.sin(k) * rx * r, 2.3 + 0.9 * ((i * 0.37) % 1) + 0.15 * Math.sin(t * 0.7 + i), cz + Math.cos(k) * rz * r); q.rotation.y = Math.atan2(Math.cos(k) * rx, -Math.sin(k) * rz) + 0.14 * Math.sin(t * 9 + i); }); } };
}

/** Cụm rong nước cao, dùng chung một hình để lay động cả cụm. */
export const weedGeometry = (n: number, h: number, seed = 0): THREE.BufferGeometry => merged(Array.from({ length: n }, (_, i) => { const a = i * 2.4 + seed; const r = 0.05 + 0.2 * ((i * 0.618) % 1); const x = Math.sin(a) * r; const z = Math.cos(a) * r; const hh = h * (0.55 + 0.45 * ((i * 0.37 + seed) % 1)); return loft([[0, 0.028, 0.006], [hh * 0.5, 0.036, 0.007], [hh * 0.9, 0.018, 0.005], [hh, 0.001, 0.001]], { rows: 18, seg: 8 }).applyMatrix4(new THREE.Matrix4().makeRotationY(a * 1.7)).translate(x, 0, z); }).map((g, i) => { const p = g.attributes.position!; for (let k = 0; k < p.count; k++) { const y = p.getY(k); p.setX(k, p.getX(k) + 0.1 * Math.sin(y * 2.4 + i) * y * 0.5); p.setZ(k, p.getZ(k) + 0.08 * Math.cos(y * 2.1 + i * 2) * y * 0.5); } g.computeVertexNormals(); return g; }));
/** Cột bong bóng li ti nổi lên. */
export function bubbles(n: number, at: (i: number) => [number, number], top = 3.6): { object: THREE.Group; rise(t: number): void } {
  const o = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0xa8d0d8, roughness: 0.34, transparent: true, opacity: 0.4, emissive: 0x18343c, depthWrite: false }); const g = new THREE.SphereGeometry(0.03, 10, 8); const list = Array.from({ length: n }, (_, i) => { const q = new THREE.Mesh(g, m); q.scale.setScalar(0.5 + 1.1 * ((i * 0.618) % 1)); o.add(q); return q; });
  return { object: o, rise(t) { list.forEach((q, i) => { const [x, z] = at(i); const k = (t * (0.16 + 0.05 * (i % 3)) + i * 0.37) % 1; q.position.set(x + 0.08 * Math.sin(t * 2 + i * 3), k * top, z + 0.06 * Math.cos(t * 1.7 + i)); }); } };
}
/** Vệt sáng nhảy múa dưới đáy nước. */
export function caustics(w: number, d: number, color = 0x80c8c8, opacity = 0.1): { mesh: THREE.Mesh; drift(t: number): void } {
  const map = tex.canvasTexture(512, 512, (g, W, H, rnd) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 46; i++) { const x = rnd() * W; const y = rnd() * H; const r = 22 + rnd() * 46; for (const ox of [-W, 0, W]) for (const oy of [-H, 0, H]) { g.lineWidth = 1 + (i % 4); g.beginPath(); for (let k = 0; k <= 12; k++) { const q = (k / 12) * Math.PI * 2; const rr = r * (0.72 + 0.28 * Math.sin(q * 3 + i)); const px = x + ox + Math.cos(q) * rr; const py = y + oy + Math.sin(q) * rr; if (k) g.lineTo(px, py); else g.moveTo(px, py); } g.stroke(); } } });
  if (map) { map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(w / 5, d / 5); } const mesh = flat(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), color, map ? opacity : 0); mesh.material.blending = THREE.AdditiveBlending; if (map) mesh.material.map = map; mesh.position.y = 0.03; mesh.renderOrder = 1;
  return { mesh, drift(t) { map?.offset.set(0.03 * t, 0.02 * Math.sin(t * 0.3)); mesh.material.opacity = (map ? opacity : 0) * (0.8 + 0.2 * Math.sin(t * 1.3)); } };
}

/** Thuyền gỗ nhỏ: mũi +z, dài l, lòng rỗng có ván ngồi. */
export function rowBoat(l: number, w: number, color = 0x4a3422): THREE.Group {
  const o = new THREE.Group(); const wood = lit(color, 0.75, { side: THREE.DoubleSide }); const n = 24; const pos: number[] = []; const idx: number[] = []; const m = 14; for (let i = 0; i <= n; i++) { const k = (i / n) * 2 - 1; const half = (w / 2) * Math.pow(1 - Math.pow(Math.abs(k), 2.6), 0.6) + 0.02; const lift = 0.3 * k * k; for (let j = 0; j <= m; j++) { const a = (j / m) * Math.PI - Math.PI / 2; pos.push(Math.sin(a) * half, 0.5 + lift - Math.cos(a) * (0.5 + lift * 0.4) * (half > 0.1 ? 1 : 0.6), (k * l) / 2); if (i < n && j < m) { const q = i * (m + 1) + j; idx.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); o.add(solid(g, wood));
  o.add(solid(merged([...both.map((s) => taperTube(Array.from({ length: 13 }, (_, i) => { const k = (i / 12) * 2 - 1; return v3(s * ((w / 2) * Math.pow(1 - Math.pow(Math.abs(k), 2.6), 0.6) + 0.02), 0.5 + 0.3 * k * k, (k * l) / 2); }), () => 0.03, 50, 8)), ...[-0.25, 0.25].map((k) => new THREE.BoxGeometry(w * 0.9, 0.04, 0.24).translate(0, 0.36, k * l))]), lit(0x34241a, 0.8))); return o;
}
