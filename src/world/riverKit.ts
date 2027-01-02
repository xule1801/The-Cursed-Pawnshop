import * as THREE from 'three';
import { lit, solid } from './actFx';
import { mistBand, windRock } from './duneKit';
import type { WorldBuilder } from './kit';
import { merged, taperTube, v3 } from './props';
import { bubbles, caustics, shoal, weedGeometry } from './riverProps';

const both = [1, -1] as const;
/** Nền đất gợn sóng: bằng phẳng quanh chỗ đứng, nhô dần ra xa. */
export function bed(b: WorldBuilder, o: { mat: 'dirt' | 'mud' | 'rock'; rise?: number; tile?: number; cut?: number; size?: number }): void {
  const n = o.size ?? 54; const g = new THREE.PlaneGeometry(n, n, 90, 90).rotateX(-Math.PI / 2); const p = g.attributes.position!; const uv = g.attributes.uv!; for (let i = 0; i < p.count; i++) { const x = p.getX(i); const z = p.getZ(i); const far = Math.max(0, Math.max(Math.abs(x) - 6.9, z - 8, -z - 11)); let y = -0.012 + Math.min(far, 9) * (o.rise ?? 0.1) * (1 + 0.5 * Math.sin(x * 0.6) * Math.cos(z * 0.5)); if (o.cut !== undefined && z < o.cut) y = -0.012 - (o.cut - z) * 0.45; p.setY(i, y); uv.setXY(i, x / (o.tile ?? 3), z / (o.tile ?? 3)); } g.computeVertexNormals(); b.add(o.mat, g);
}
/** Dãy đá thấp vây quanh hai khoảng, chừa lối đi ở giữa. */
export function boulders(b: WorldBuilder, mat: 'rock' | 'stone' | 'dirt', h = 1.1, back = true): void {
  const list: THREE.BufferGeometry[] = []; for (const s of both) { for (let i = 0; i < 9; i++) list.push(windRock(s * (1.75 + i * 0.62), 0.9, 0.42, h * (0.62 + 0.28 * Math.sin(i * 2.3 + s)), i * 3 + s)); for (let i = 0; i < 17; i++) list.push(windRock(s * (6.95 + 0.25 * Math.sin(i * 2.1)), -11 + i * 1.14, 0.7, h * (1 + 0.5 * Math.sin(i * 1.7 + s)), i * 2 + s)); } if (back) for (let i = 0; i < 13; i++) list.push(windRock(-6.6 + i * 1.1, -11.3 - 0.2 * Math.sin(i * 2), 0.75, h * (1.05 + 0.5 * Math.sin(i * 2.7)), i)); for (const g of list) b.add(mat, g);
}
/** Không khí dưới nước: sương xanh, ánh nước múa, đàn cá, bọt, rong hai bên. */
export function underwater(b: WorldBuilder, o: { back: number; fog: number; thick: number; fish?: number; weeds?: number; light?: number; glow?: number }): { tick(t: number): void } {
  const { scene } = b; scene.background = new THREE.Color(o.back); scene.fog = new THREE.FogExp2(o.fog, o.thick); const c = caustics(26, 30, 0x78c0c0, o.light ?? 0.1); c.mesh.position.z = -2; scene.add(c.mesh); const fish = shoal(o.fish ?? 14, [0, -3, 7.5, 9], 0x5c7880, 0.75); scene.add(fish.object); const air = bubbles(26, (i) => [both[i % 2]! * (5.9 + 0.3 * (i % 3)), -10 + ((i * 3.7) % 17)]); scene.add(air.object);
  const green = lit(0x2c5038, 0.8, { side: THREE.DoubleSide, emissive: 0x040c08 }); const clumps = Array.from({ length: o.weeds ?? 12 }, (_, i) => { const q = solid(weedGeometry(9, 1.5 + 0.7 * ((i * 0.37) % 1), i), green); q.castShadow = false; const s = both[i % 2]!; q.position.set(s * (6.55 + 0.35 * (i % 3)), 0, -10.4 + Math.floor(i / 2) * (17.5 / Math.max(1, (o.weeds ?? 12) / 2))); scene.add(q); return q; }); const haze = [-9.8, -1.4, 6.4].map((z) => { const m = mistBand(17, 2.2, o.fog, 0.3); m.position.set(0, 0, z); scene.add(m); return m; });
  return { tick(t) { c.drift(t); fish.swim(t); air.rise(t); clumps.forEach((q, i) => { q.rotation.x = 0.09 * Math.sin(t * 0.9 + i); q.rotation.z = 0.1 * Math.sin(t * 0.7 + i * 1.7); }); haze.forEach((m, i) => { m.position.x = 0.8 * Math.sin(t * 0.14 + i * 2); }); } };
}
/** Sườn cong của tàu gỗ đắm. */
export const shipRibs = (x: number, z0: number, n: number, gap: number, h: number, lean = 0.9): THREE.BufferGeometry => merged(Array.from({ length: n }, (_, i) => { const z = z0 + i * gap; const s = Math.sign(x) || 1; const k = 1 - 0.14 * Math.abs(Math.sin(i * 1.9)); return taperTube([v3(x, -0.1, z), v3(x + s * 0.35 * lean, h * 0.35 * k, z), v3(x + s * 0.3 * lean, h * 0.72 * k, z), v3(x - s * 0.35 * lean, h * k, z)], (q) => 0.15 - 0.06 * q, 22, 8); }));
/** Đèn lồng sứa: chuông trong mờ, tua dài, sáng nhẹ. */
export function jellyLamp(color: number): { object: THREE.Group; pulse(t: number): void } {
  const o = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(0.62), transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false }); const bell = new THREE.Mesh(new THREE.SphereGeometry(0.24, 30, 16, 0, Math.PI * 2, 0, 1.75).scale(1, 0.8, 1), m); const legs = new THREE.Mesh(merged(Array.from({ length: 9 }, (_, i) => { const a = i * 0.698; return taperTube([v3(Math.sin(a) * 0.17, 0, Math.cos(a) * 0.17), v3(Math.sin(a) * 0.2, -0.2, Math.cos(a) * 0.17), v3(Math.sin(a) * 0.12, -0.42 - 0.1 * (i % 3), Math.cos(a) * 0.13)], (k) => 0.014 * (1 - k * 0.8), 14, 5); })), m); o.add(bell, legs);
  return { object: o, pulse(t) { const k = Math.sin(t * 1.7); bell.scale.set(1 + 0.07 * k, 1 - 0.08 * k, 1 + 0.07 * k); legs.scale.y = 1 + 0.12 * Math.sin(t * 1.7 + 1); legs.rotation.y = 0.2 * Math.sin(t * 0.6); } };
}
/** Lưới sắt hay rễ cây chắn lối khi vào trận: các thanh mọc từ dưới lên. */
export function risingBars(b: WorldBuilder, m: THREE.Material, wild: boolean): THREE.Group {
  const o = new THREE.Group(); o.position.set(0, 0, 0.86); o.visible = false; o.add(solid(merged(Array.from({ length: 9 }, (_, i) => { const x = -1.1 + i * 0.275; const w = wild ? 0.14 * Math.sin(i * 2.3) : 0; return taperTube([v3(x, -0.1, 0), v3(x + w, 0.8, 0.08 * Math.sin(i)), v3(x - w, 1.6, -0.06 * Math.cos(i * 2)), v3(x + w * 1.6, 2.2 + (wild ? 0.25 * Math.sin(i * 3) : 0), 0)], (k) => (wild ? 0.075 - 0.05 * k : 0.035), 26, 8); }).concat(wild ? [] : [0.5, 1.3, 2.0].map((y) => new THREE.BoxGeometry(2.3, 0.07, 0.05).translate(0, y, 0)))), m)); b.scene.add(o); return o;
}
