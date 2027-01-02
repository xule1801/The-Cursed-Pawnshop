import * as THREE from 'three';
import type { Box } from '../core/geo';
import { flat, lit, solid } from './actFx';
import { taperTube, v3 } from './animals';
import { loft } from './body';
import { WorldBuilder, type MatName } from './kit';
import { ghostly } from './nghiaTrangLongMon';
import { merged } from './props';
import * as tex from './textures';
import { bounds, shell } from './wardKit';

export const both = [1, -1] as const;
export const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
export const rod = (r: number, l: number, x = 0, y = 0, z = 0, seg = 12) => new THREE.CylinderGeometry(r, r, l, seg).translate(x, y, z);
/** Trời và sương. */
export function begin(back: number, fog: number, thick: number): WorldBuilder { const b = new WorldBuilder(); b.scene.background = new THREE.Color(back); b.scene.fog = new THREE.FogExp2(fog, thick); return b; }
/** Nền, tường chặn, vách của một cảnh trong nhà: phòng đấu phía trong, gian chờ phía ngoài. */
export function indoor(b: WorldBuilder, o: { floor: MatName; tile?: number; out?: MatName; wall: MatName; frame: MatName; height: number; roof?: MatName; side?: MatName }): void {
  b.block(o.floor, 0, -0.08, -4.95, 13.3, 0.08, 11.8, { solid: false, tile: o.tile ?? 2.2 }); b.block(o.out ?? o.floor, 0, -0.09, 5.2, 14.2, 0.08, 8.6, { solid: false, tile: 2.3 }); b.block('black', 0, -0.3, 0, 60, 0.08, 60, { solid: false }); bounds(b); shell(b, { wall: o.wall, frame: o.frame, height: o.height, ...(o.roof ? { roof: o.roof } : {}) }); const s = o.side ?? o.wall; for (const k of both) b.block(s, k * 7.0, 0, 4.7, 0.2, 3.3, 7.6, { solid: false, tile: 3 }); b.block(s, 0, 0, 8.6, 14.2, 3.3, 0.2, { solid: false, tile: 3 });
}
/** Ánh trời và một nguồn sáng xiên. */
export function sky(b: WorldBuilder, top: number, low: number, power: number, sun: number, k: number, at: [number, number, number] = [-5, 12, 4]): void { b.scene.add(new THREE.HemisphereLight(top, low, power)); const d = new THREE.DirectionalLight(sun, k); d.position.set(...at); b.scene.add(d); }
/** Bóng chỉ thấy bằng Âm Nhãn. */
export const shadeOf = (color: number, list: THREE.BufferGeometry[]): THREE.Group => { const o = new THREE.Group(); o.add(new THREE.Mesh(merged(list), new THREE.MeshBasicMaterial({ color }))); return ghostly(o); };
/** Dáng người đứng đơn giản, cao chừng 1,7 nhân k, dùng cho bóng mờ. */
export const figure = (k = 1, skirt = false): THREE.BufferGeometry => merged([loft([[0, skirt ? 0.34 : 0.17, skirt ? 0.3 : 0.14], [0.8, 0.18, 0.14], [1.05, 0.17, 0.13], [1.34, 0.23, 0.14], [1.43, 0.1, 0.08], [1.5, 0.07, 0.07], [1.56, 0.11, 0.11], [1.7, 0.105, 0.115], [1.79, 0.01, 0.01]], { rows: 60, seg: 36 }), ...both.map((s) => taperTube([v3(s * 0.21, 1.34, 0), v3(s * 0.3, 1.05, 0.04), v3(s * 0.26, 0.78, 0.14)], (q) => 0.048 - 0.018 * q, 20, 9))]).scale(k, k, k);
/** Vật chắn lúc có lúc không, gọi mỗi khung hình. */
export function toggle(b: WorldBuilder, w: Box & { low?: boolean }): (on: boolean) => void { return (on) => { const i = b.walls.indexOf(w); if (on && i < 0) b.walls.push(w); else if (!on && i >= 0) b.walls.splice(i, 1); }; }
/** Bàn bốn chân đặt giữa (x, z), chặn đường đi. */
export function desk(b: WorldBuilder, mat: MatName, x: number, z: number, w: number, d: number, h = 0.8, block = true): void { b.block(mat, x, h - 0.06, z, w, 0.06, d, { solid: false }); for (const s of both) for (const q of both) b.block(mat, x + s * (w / 2 - 0.06), 0, z + q * (d / 2 - 0.06), 0.07, h - 0.06, 0.07, { solid: false }); b.block(mat, x, h - 0.17, z, w - 0.1, 0.1, d - 0.1, { solid: false }); if (block) b.walls.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, low: true }); }
/** Chặn một ô thấp. */
export const block = (b: WorldBuilder, minX: number, maxX: number, minZ: number, maxZ: number, low = true): void => { b.walls.push({ minX, maxX, minZ, maxZ, low }); };
/** Tờ giấy, trang sổ: vài dòng chữ trên nền cũ. */
export const page = (lines: string[], paper = '#c0b490', ink = '#2c2420', size = 26) => tex.canvasTexture(256, 320, (g, w, h) => { g.fillStyle = paper; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(90,60,30,.16)'; g.fillRect(0, h * 0.72, w, h * 0.28); g.fillStyle = ink; g.font = `italic ${size}px Georgia`; lines.forEach((s, i) => g.fillText(s, 18, 44 + i * (size + 12))); }, false);
/** Cửa sập hai cánh: gọi mỗi khung hình. */
export const slam = (gate: THREE.Group, shut: number): void => { gate.visible = shut > 0.05; gate.position.y = 2.5 * (1 - shut); };
/** Đèn treo: dây, chụp nón, bóng sáng. Gốc ở trần. */
export function shadeLamp(color: number, glow: number, drop = 0.7, k = 1): THREE.Group { const o = new THREE.Group(); o.add(solid(merged([rod(0.008, drop, 0, -drop / 2, 0, 6), loft([[-0.17, 0.3, 0.3], [-0.03, 0.1, 0.1], [0, 0.03, 0.03]], { rows: 14, seg: 38 }).scale(k, k, k).translate(0, -drop, 0)]), lit(color, 0.6, { side: THREE.DoubleSide }))); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055 * k, 16, 12).translate(0, -drop - 0.13 * k, 0), new THREE.MeshBasicMaterial({ color: glow })); o.add(bulb); return o; }
/** Xương rải: n khúc quanh điểm do hàm cho. */
export const bones = (n: number, at: (i: number) => [number, number], r = 0.03): THREE.BufferGeometry => merged(Array.from({ length: n }, (_, i) => { const [x, z] = at(i); const l = 0.28 + 0.16 * Math.abs(Math.sin(i * 1.7)); return loft([[-l / 2, r * 0.8, r * 0.8], [-l * 0.44, r * 1.35, r * 1.2], [-l * 0.3, r * 0.7, r * 0.7], [l * 0.3, r * 0.7, r * 0.7], [l * 0.44, r * 1.3, r * 1.2], [l / 2, r * 0.8, r * 0.8]], { rows: 14, seg: 10 }).rotateX(Math.PI / 2 - 0.2 * Math.sin(i * 3)).rotateY(i * 2.4).translate(x, 0.03, z); }));
/** Vệt phẳng trên sàn. */
export function stain(b: WorldBuilder, g: THREE.BufferGeometry, color: number, o: number, x: number, z: number, y = 0.016): THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> { const m = flat(g, color, o); m.position.set(x, y, z); b.scene.add(m); return m; }
/** Mái ngói dốc về phía trước: n hàng ngói cong chạy dọc trục x từ x0, mép dưới ở (y, z), dốc lên theo -z·dir. */
export const tileRoof = (x0: number, n: number, y: number, z: number, dir = 1, rows = 3): THREE.BufferGeometry => merged(Array.from({ length: n * rows }, (_, i) => { const k = i % rows; return new THREE.CylinderGeometry(0.1, 0.1, 0.5, 9, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).rotateX(0.42 * dir).translate(x0 + Math.floor(i / rows) * 0.2, y + k * 0.19, z - dir * k * 0.42); }));
/** Khỉ nước ngồi xổm, lông bết bùn. Mặt hướng +z, cao chừng 0,75. */
export function waterMonkey(): { object: THREE.Group; fidget(t: number): void } {
  const o = new THREE.Group(); const fur = lit(0x4c4434, 0.7); const skin = lit(0x7c6454, 0.6); const dark = lit(0x0c0a08, 0.4); const fold = (q: number, y: number) => 0.006 * Math.sin(q * 15 + y * 60); o.add(solid(merged([loft([[0, 0.14, 0.13], [0.15, 0.17, 0.16], [0.32, 0.13, 0.12], [0.42, 0.07, 0.07]], { rows: 34, seg: 40, fold }), ...both.flatMap((s) => [taperTube([v3(s * 0.1, 0.1, 0.05), v3(s * 0.2, 0.24, 0.16), v3(s * 0.15, 0.03, 0.2)], () => 0.05, 20, 10)]), taperTube([v3(0, 0.05, -0.12), v3(0.1, 0.03, -0.3), v3(0.24, 0.16, -0.34)], (k) => 0.025 * (1 - k * 0.6), 20, 8)]), fur)); const head = new THREE.Group(); head.position.y = 0.5; o.add(head); head.add(solid(merged([new THREE.SphereGeometry(0.12, 24, 18), ...both.map((s) => new THREE.SphereGeometry(0.04, 14, 10).scale(0.4, 1, 1).translate(s * 0.12, 0.01, 0))]), fur), solid(merged([new THREE.SphereGeometry(0.085, 22, 16).scale(1, 0.95, 0.6).translate(0, 0, 0.07), new THREE.SphereGeometry(0.05, 18, 12).scale(1.1, 0.75, 0.9).translate(0, -0.045, 0.1)]), skin), solid(merged([...both.map((s) => new THREE.SphereGeometry(0.014, 12, 8).translate(s * 0.034, 0.02, 0.118)), new THREE.BoxGeometry(0.05, 0.005, 0.01).translate(0, -0.055, 0.142)]), dark)); const arms = both.map((s) => { const a = new THREE.Group(); a.position.set(s * 0.12, 0.36, 0.02); a.add(solid(merged([taperTube([v3(0, 0, 0), v3(s * 0.08, -0.1, 0.12), v3(-s * 0.02, -0.02, 0.24)], () => 0.033, 18, 9), new THREE.SphereGeometry(0.036, 12, 8).translate(-s * 0.02, -0.01, 0.25)]), fur)); o.add(a); return a; }); return { object: o, fidget(t) { head.rotation.y = 0.5 * Math.sin(t * 0.9); head.rotation.z = 0.12 * Math.sin(t * 1.6); arms.forEach((a, i) => { a.rotation.x = -0.35 * Math.max(0, Math.sin(t * 0.7 + i)) * (i ? 1 : 1.9); }); } };
}
/** Dê con trắng đứng, tai cụp, sừng nhú. Đầu hướng +z. */
export function kidGoat(): { object: THREE.Group; fidget(t: number): void } {
  const o = new THREE.Group(); const wool = lit(0xa8a296, 0.9); const dark = lit(0x1c1814, 0.5); const fold = (q: number, y: number) => 0.007 * Math.sin(q * 13 + y * 50); o.add(solid(merged([loft([[-0.3, 0.05, 0.06, -0.46], [-0.24, 0.12, 0.14, -0.46], [0, 0.125, 0.15, -0.44], [0.22, 0.11, 0.14, -0.47], [0.3, 0.07, 0.1, -0.52]], { rows: 40, seg: 40, fold }).rotateX(Math.PI / 2), ...both.flatMap((s) => both.map((q) => loft([[0.06, 0.022, 0.024], [0.25, 0.026, 0.03], [0.4, 0.05, 0.06]], { rows: 12, seg: 14 }).translate(s * 0.07, 0, q * 0.2))), new THREE.ConeGeometry(0.03, 0.1, 10).rotateX(-0.9).translate(0, 0.56, -0.32)]), wool), solid(merged(both.flatMap((s) => both.map((q) => rod(0.025, 0.06, s * 0.07, 0.03, q * 0.2)))), dark)); const neck = new THREE.Group(); neck.position.set(0, 0.52, 0.24); o.add(neck); neck.add(solid(merged([taperTube([v3(0, -0.04, 0), v3(0, 0.1, 0.06), v3(0, 0.2, 0.1)], () => 0.062, 12, 12), loft([[-0.08, 0.06, 0.07], [0.02, 0.066, 0.07], [0.13, 0.04, 0.042], [0.17, 0.02, 0.02]], { rows: 20, seg: 24 }).rotateX(Math.PI / 2 + 0.3).translate(0, 0.24, 0.13), ...both.map((s) => new THREE.SphereGeometry(0.06, 14, 10).scale(1.3, 0.28, 0.6).rotateZ(-s * 0.5).translate(s * 0.1, 0.25, 0.07))]), wool), solid(merged([...both.map((s) => new THREE.SphereGeometry(0.012, 10, 8).translate(s * 0.06, 0.265, 0.16)), ...both.map((s) => new THREE.ConeGeometry(0.014, 0.06, 8).rotateX(-0.4).translate(s * 0.028, 0.335, 0.06)), new THREE.SphereGeometry(0.014, 10, 8).scale(1.4, 0.7, 0.6).translate(0, 0.2, 0.3)]), dark)); return { object: o, fidget(t) { neck.rotation.x = 0.16 * Math.sin(t * 1.3); neck.rotation.y = 0.5 * Math.sin(t * 0.6); } };
}
