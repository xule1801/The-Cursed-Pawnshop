import * as THREE from 'three';
import type { MatName, WorldBuilder } from './kit';
import { taperTube, v3 } from './props';
import * as tex from './textures';

/** Vỏ phòng đấu chung của bốn vụ 55–58: phòng trong từ z = -10,75 tới 0,86, có một cửa; phía trước là khoảng ngoài tới z = 7,7. */
export function shell(b: WorldBuilder, o: { wall: MatName; frame: MatName; height: number; roof?: MatName }): void {
  const H = o.height; for (const s of [-1, 1]) { b.block(o.wall, s * 6.55, 0, -4.95, 0.2, H, 11.8, { solid: false }); b.block(o.wall, s * 3.9, 0, 0.86, 5.4, H, 0.2, { solid: false }); b.block(o.frame, s * 1.2, 0, 0.86, 0.13, 2.4, 0.28, { solid: false }); }
  b.block(o.wall, 0, 0, -10.85, 13.3, H, 0.2, { solid: false }); b.block(o.wall, 0, 2.4, 0.86, 2.6, H - 2.4, 0.2, { solid: false }); b.block(o.frame, 0, 2.36, 0.86, 2.5, 0.12, 0.28, { solid: false });
  if (o.roof) b.block(o.roof, 0, H, -4.95, 13.3, 0.12, 12, { solid: false, tile: 3 });
}
/** Tường chặn đường đi quanh hai khoảng. */
export function bounds(b: WorldBuilder, front = 6.75): void {
  for (const s of [-1, 1]) b.walls.push({ minX: s * 6.75 - 0.35, maxX: s * 6.75 + 0.35, minZ: -11.4, maxZ: 1 }, { minX: s * front - 0.35, maxX: s * front + 0.35, minZ: 0.8, maxZ: 8.2 }, { minX: s > 0 ? 1.15 : -6.6, maxX: s > 0 ? 6.6 : -1.15, minZ: 0.66, maxZ: 1.06 });
  b.walls.push({ minX: -6.9, maxX: 6.9, minZ: -11.4, maxZ: -10.65 }, { minX: -6.9, maxX: 6.9, minZ: 7.7, maxZ: 8.1, low: true });
}

/** Cánh cửa đôi đóng sập khi vào trận. */
export function doubleDoor(b: WorldBuilder, m: THREE.Material, trim: THREE.Material): THREE.Group {
  const o = new THREE.Group(); o.position.set(0, 0, 0.86); o.visible = false; b.scene.add(o);
  for (const s of [-1, 1]) { const q = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.34, 0.07), m); q.position.set(s * 0.565, 1.17, 0); q.castShadow = true; o.add(q); const h = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.013, 8, 26), trim); h.position.set(s * 0.12, 1.1, -0.06); o.add(h); for (const y of [0.35, 1.9]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.09, 0.02), trim); p.position.set(s * 0.565, y, -0.045); o.add(p); } }
  return o;
}

/** Giường sắt bệnh viện, nằm dọc trục z; đầu giường ở phía -z. */
export function wardBed(b: WorldBuilder, x: number, z: number, straps = false): void {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cylinder('steel', x + sx * 0.44, 0, z + sz * 0.98, 0.022, 0.022, sz < 0 ? 1.12 : 0.86, false, 12);
  for (const [sz, h] of [[-1, 1.1], [1, 0.84]] as const) { b.add('steel', taperTube([v3(x - 0.44, h, z + sz * 0.98), v3(x, h + 0.05, z + sz * 0.98), v3(x + 0.44, h, z + sz * 0.98)], () => 0.02, 14, 9)); for (let i = -2; i <= 2; i++) b.cylinder('steel', x + i * 0.15, 0.46, z + sz * 0.98, 0.009, 0.009, h - 0.44, false, 8); }
  b.block('steel', x, 0.42, z, 0.86, 0.05, 1.94, { solid: false }); { const g = new THREE.BoxGeometry(0.84, 0.15, 1.88, 14, 3, 30); const p = g.attributes.position!; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) + 0.012 * Math.sin(p.getX(i) * 14 + p.getZ(i) * 5)); g.computeVertexNormals(); g.translate(x, 0.545, z); b.add('white', g); } { const g = new THREE.SphereGeometry(0.2, 22, 14); g.scale(1.6, 0.42, 0.95); g.translate(x, 0.66, z - 0.7); b.add('white', g); }
  if (straps) for (const k of [-0.35, 0.2, 0.7]) b.block('bark', x, 0.41, z + k, 0.9, 0.225, 0.07, { solid: false });
  b.walls.push({ minX: x - 0.48, maxX: x + 0.48, minZ: z - 1.02, maxZ: z + 1.02, low: true });
}

/** Dãy ghế chờ bằng nhựa, dọc trục x, mặt quay về +z. */
export function waitingChairs(b: WorldBuilder, x: number, z: number, n: number): void {
  b.block('steel', x, 0.3, z, n * 0.56, 0.05, 0.05, { solid: false }); for (const s of [-1, 1]) b.block('steel', x + s * (n * 0.28 - 0.2), 0, z, 0.05, 0.32, 0.42, { solid: false });
  for (let i = 0; i < n; i++) { const cx = x + (i - (n - 1) / 2) * 0.56; const g = new THREE.BoxGeometry(0.5, 0.035, 0.46, 10, 1, 10); const p = g.attributes.position!; for (let k = 0; k < p.count; k++) p.setY(k, p.getY(k) + p.getX(k) ** 2 * 0.5); g.computeVertexNormals(); g.translate(cx, 0.4, z); b.add('ceramic', g); const q = new THREE.BoxGeometry(0.5, 0.42, 0.03, 10, 6, 1); const r = q.attributes.position!; for (let k = 0; k < r.count; k++) r.setZ(k, r.getZ(k) + r.getX(k) ** 2 * 0.5); q.computeVertexNormals(); q.rotateX(-0.16); q.translate(cx, 0.66, z - 0.25); b.add('ceramic', q); }
  b.walls.push({ minX: x - n * 0.28, maxX: x + n * 0.28, minZ: z - 0.32, maxZ: z + 0.26, low: true });
}

export const poster = (title: string, lines: string[], ink = '#30404a', paper = '#c9c2a4') => tex.canvasTexture(384, 512, (g, w, h, rnd) => {
  g.fillStyle = paper; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(90,60,24,${0.04 + rnd() * 0.1})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 14 + rnd() * 60, 0, 7); g.fill(); }
  g.fillStyle = ink; g.textAlign = 'center'; g.font = 'bold 40px serif'; g.fillText(title, w / 2, 66); g.fillRect(40, 86, w - 80, 4); g.font = '25px serif'; g.textAlign = 'left'; lines.forEach((l, i) => g.fillText(l, 38, 136 + i * 40));
});
