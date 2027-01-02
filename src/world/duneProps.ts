import * as THREE from 'three';
import { flat, lit, solid, spark } from './actFx';
import { loft } from './body';
import { merged, taperTube, v3 } from './props';

const lathe = (pts: [number, number][], seg = 36) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

/** Hình lạc đà một bướu, đầu hướng +z, cao chừng hai mét rưỡi. step đổi dáng chân. */
export function camelGeometry(step = 0): THREE.BufferGeometry {
  const body = loft([[-0.85, 0.05, 0.08], [-0.7, 0.27, 0.34], [-0.2, 0.34, 0.42], [0.3, 0.33, 0.44], [0.68, 0.22, 0.34], [0.84, 0.06, 0.12]], { rows: 30, seg: 26 }).rotateX(Math.PI / 2).translate(0, 1.38, 0);
  const hump = new THREE.SphereGeometry(0.36, 24, 16).scale(0.72, 1.12, 1.05).translate(0, 1.82, -0.08); const neck = taperTube([v3(0, 1.38, 0.66), v3(0, 1.24, 1.02), v3(0, 1.52, 1.32), v3(0, 2.02, 1.42)], (k) => 0.19 - 0.09 * k, 30, 16);
  const head = loft([[-0.16, 0.05, 0.06], [-0.05, 0.11, 0.13], [0.1, 0.09, 0.1], [0.28, 0.075, 0.085], [0.37, 0.03, 0.04]], { rows: 20, seg: 20 }).rotateX(Math.PI / 2 + 0.12).translate(0, 2.12, 1.5); const ears = [-1, 1].map((s) => new THREE.ConeGeometry(0.03, 0.12, 8).rotateZ(-s * 0.6).translate(s * 0.1, 2.25, 1.4));
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z], i) => { const s = (i === 0 || i === 3 ? 1 : -1) * step; return taperTube([v3(x! * 0.19, 1.3, z! * 0.5), v3(x! * 0.2, 0.72, z! * 0.5 + s * 0.22 + 0.04), v3(x! * 0.19, 0.3, z! * 0.5 + s * 0.3), v3(x! * 0.19, 0.03, z! * 0.5 + s * 0.42)], (k) => (k < 0.12 ? 0.15 : 0.1 - 0.05 * Math.sin(Math.min(1, k * 1.15) * Math.PI * 0.8)) + (k > 0.93 ? 0.05 : 0), 26, 12); });
  return merged([body, hump, neck, head, ...ears, ...legs, taperTube([v3(0, 1.5, -0.8), v3(0, 1.2, -0.98), v3(0, 0.9, -0.96)], (k) => 0.035 - 0.015 * k, 14, 8)]);
}

/** Hình nhân đắp bằng cát: dáng người quỳ hoặc đứng, mặt chỉ còn hõm mắt. Cao 1,7 mét. */
export function sandManGeometry(seed = 0): THREE.BufferGeometry {
  const rough = (q: number, y: number) => 0.012 * Math.sin(q * 5 + y * 23 + seed) + 0.008 * Math.sin(q * 11 - y * 37 + seed * 2); const lean = 0.05 * Math.sin(seed * 3);
  const robe = loft([[0, 0.42, 0.36], [0.1, 0.33, 0.27], [0.5, 0.25, 0.19], [0.95, 0.19, 0.15], [1.22, 0.24, 0.16], [1.38, 0.17, 0.12], [1.44, 0.065, 0.065], [1.5, 0.062, 0.064]], { rows: 60, seg: 40, fold: rough });
  const head = new THREE.SphereGeometry(0.125, 26, 20).scale(0.86, 1.14, 0.95); const p = head.attributes.position!; for (let i = 0; i < p.count; i++) { const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i); const eye = Math.min(Math.hypot(Math.abs(x) - 0.044, y - 0.02), 1); const mouth = Math.hypot(x * 0.8, y + 0.065); if (z > 0.04) p.setZ(i, z - 0.05 * Math.exp(-((eye / 0.024) ** 2)) - 0.03 * Math.exp(-((mouth / 0.022) ** 2)) + 0.022 * Math.exp(-((x / 0.014) ** 2 + ((y + 0.015) / 0.035) ** 2))); } head.computeVertexNormals(); head.rotateZ(lean * 2).translate(0, 1.6, 0.02);
  const arm = (s: number) => taperTube([v3(s * 0.2, 1.3, 0), v3(s * 0.3, 1.08, 0.02 + 0.05 * Math.sin(seed + s)), v3(s * (0.2 + 0.08 * Math.sin(seed * 2)), 0.9, 0.17), v3(s * 0.07, 0.98, 0.24)], (k) => 0.068 - 0.022 * k, 24, 12); return merged([robe, head, arm(-1), arm(1)]);
}
export const sandMat = (color = 0x9a7648): THREE.MeshStandardMaterial => lit(color, 0.98);

/** Phiến đá tàn tích dựng nghiêng, mặt khắc chữ mờ. */
export function ruinSlab(seed = 0): THREE.Group {
  const o = new THREE.Group(); const stone = lit(0x7a6a50, 0.95); const cut = lit(0x40362a, 1); const body = loft([[-0.15, 0.56, 0.24], [0.2, 0.52, 0.22], [1.0, 0.47, 0.19], [1.7, 0.4 + 0.05 * Math.sin(seed), 0.16], [1.95, 0.22, 0.1], [2.0, 0.02, 0.02]], { rows: 50, seg: 40, square: 4, fold: (q, y) => 0.014 * Math.sin(q * 4 + y * 13 + seed) + 0.008 * Math.sin(q * 9 - y * 31) });
  o.add(solid(body, stone)); o.add(new THREE.Mesh(merged(Array.from({ length: 12 }, (_, i) => new THREE.BoxGeometry(i % 3 ? 0.13 : 0.24, 0.022, 0.03).rotateZ(i % 2 ? 1.57 : 0.1).translate(((i % 3) - 1) * 0.19, 0.55 + Math.floor(i / 3) * 0.28, 0.2 - 0.013 * Math.floor(i / 3)))), cut)); o.add(solid(merged([0, 1, 2, 3].map((i) => new THREE.DodecahedronGeometry(0.12 + 0.04 * (i % 2), 0).translate(0.55 * Math.sin(i * 1.7 + seed), 0.05, 0.38 * Math.cos(i * 1.7 + seed)))), stone)); o.rotation.z = 0.05 * Math.sin(seed * 5); return o;
}

/** Đầu sa trùng con: thân đốt, miệng tròn ba vòng răng, ngóc thẳng lên khỏi cát. */
export function wormHead(scale = 1, color = 0x8a6242): { object: THREE.Group; gape(k: number, t: number): void } {
  const o = new THREE.Group(); const hide = lit(color, 0.62, { side: THREE.DoubleSide }); const meat = lit(0x6a2220, 0.5, { side: THREE.DoubleSide, emissive: 0x200604 }); const tooth = lit(0xd8ccaa, 0.5); const neck = new THREE.Group(); o.add(neck);
  const rows: [number, number, number][] = Array.from({ length: 29 }, (_, i) => { const y = -0.3 + i * 0.06; const r = (0.3 - 0.03 * (i / 28)) * (1 + 0.075 * Math.cos(i * Math.PI)); return [y, r, r]; }); neck.add(solid(loft(rows, { rows: 120, seg: 40 }), hide)); const jaw = new THREE.Group(); jaw.position.y = 1.4; neck.add(jaw);
  const lips = Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2; const q = new THREE.Group(); q.rotation.y = a; const lid = new THREE.Group(); lid.position.z = 0.24; q.add(lid); lid.add(solid(loft([[0, 0.17, 0.06], [0.14, 0.17, 0.065], [0.28, 0.1, 0.045], [0.38, 0.01, 0.01]], { rows: 20, seg: 22 }), hide)); lid.add(solid(merged([0.06, 0.15, 0.24].flatMap((y) => [-1, 0, 1].map((x) => new THREE.ConeGeometry(0.016, 0.085, 8).rotateX(-1.9).translate(x * (0.1 - y * 0.2), y, -0.07)))), tooth)); jaw.add(q); return lid; });
  const throat = new THREE.Mesh(lathe([[0.235, 0.02], [0.2, -0.05], [0.12, -0.25], [0.02, -0.4]]), meat); jaw.add(throat); jaw.add(new THREE.Mesh(merged([0, 1].flatMap((r) => Array.from({ length: 16 }, (_, i) => new THREE.ConeGeometry(0.014, 0.08, 7).rotateZ(1.5).translate(-0.17 + r * 0.05, -0.05 - r * 0.1, 0).rotateY((i / 16) * 6.283 + r * 0.2)))), tooth)); o.scale.setScalar(scale);
  return { object: o, gape(k, t) { lips.forEach((l, i) => { l.rotation.x = -0.35 + 1.25 * k + 0.07 * Math.sin(t * 9 + i * 1.3); }); neck.rotation.set(0.1 * Math.sin(t * 3.1), 0, 0.12 * Math.sin(t * 2.3)); } };
}

/** Cái bóng mang hình người: không có mặt, chỉ có viền và lưỡi đao ngắn. */
export function shadeMan(): { object: THREE.Group; raise(k: number, t: number): void; flat: THREE.Mesh } {
  const o = new THREE.Group(); const dark = new THREE.MeshStandardMaterial({ color: 0x07070b, roughness: 0.95, transparent: true, opacity: 0.94, emissive: 0x0a0c18 }); const steel = lit(0x8a929c, 0.34, { metalness: 0.7, emissive: 0x101820 }); const q = new THREE.Group(); o.add(q);
  q.add(solid(loft([[0, 0.3, 0.26], [0.15, 0.2, 0.17], [0.6, 0.16, 0.13], [0.95, 0.15, 0.11], [1.25, 0.22, 0.13], [1.42, 0.16, 0.1], [1.48, 0.06, 0.06]], { rows: 44, seg: 34, fold: (a, y) => 0.02 * Math.max(0, 1 - y) * Math.sin(a * 7 + y * 9) }), dark)); q.add(solid(loft([[1.46, 0.06, 0.06], [1.52, 0.1, 0.11], [1.64, 0.125, 0.135], [1.76, 0.1, 0.11], [1.84, 0.01, 0.02]], { rows: 24, seg: 30 }), dark));
  const eyes = [-1, 1].map((s) => { const e = spark(0xa8c8ff, 0.09, 0.9); e.position.set(s * 0.045, 1.65, 0.14); q.add(e); return e; }); void eyes; const arm = new THREE.Group(); arm.position.set(-0.2, 1.34, 0); q.add(arm); arm.add(solid(taperTube([v3(0, 0, 0), v3(-0.07, -0.25, 0.08), v3(0, -0.42, 0.28)], (k) => 0.055 - 0.02 * k, 18, 12), dark)); const blade = new THREE.Mesh(loft([[0, 0.02, 0.007], [0.05, 0.03, 0.007], [0.3, 0.02, 0.005], [0.4, 0.001, 0.001]], { rows: 16, seg: 12 }).rotateX(1.35).translate(0, -0.42, 0.3), steel); arm.add(blade); q.add(solid(taperTube([v3(0.2, 1.34, 0), v3(0.28, 1.1, 0.02), v3(0.2, 0.86, 0.1)], (k) => 0.055 - 0.02 * k, 16, 12), dark));
  const shape = new THREE.Shape(); shape.absellipse(0, 1.52, 0.17, 0.21, 0, Math.PI * 2, false, 0); const body = new THREE.Shape(); body.moveTo(-0.3, -0.1); body.quadraticCurveTo(-0.16, 0.7, -0.33, 1.2); body.quadraticCurveTo(0, 1.46, 0.33, 1.2); body.quadraticCurveTo(0.16, 0.7, 0.3, -0.1); const arms = new THREE.Shape(); arms.moveTo(-0.3, 1.24); arms.lineTo(-0.62, 0.72); arms.lineTo(-0.82, 1.02); arms.lineTo(-0.57, 0.6); arms.lineTo(-0.2, 1.0);
  const sil = flat(new THREE.ShapeGeometry([shape, body, arms], 20).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(0, 0, -0.5), 0x000004, 0.85);
  return { object: o, flat: sil, raise(k, t) { q.scale.set(1, Math.max(0.02, k), 1); arm.rotation.x = -2.1 * k + 0.1 * Math.sin(t * 9); q.rotation.z = 0.03 * Math.sin(t * 5); } };
}

/** Thùng loa kéo của ban nhạc đám cưới: hai màng loa, tay xách, đèn báo. */
export function speakerBox(): { object: THREE.Group; cones: THREE.Mesh[]; lamp: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> } {
  const o = new THREE.Group(); const box = lit(0x1c1c20, 0.8); const rim = lit(0x5a5c62, 0.45, { metalness: 0.5 }); const paper = lit(0x38383e, 0.9, { side: THREE.DoubleSide }); o.add(solid(new THREE.BoxGeometry(0.72, 1.24, 0.5).translate(0, 0.66, 0), box)); o.add(solid(merged([-1, 1].flatMap((x) => [0.06, 1.26].map((y) => new THREE.BoxGeometry(0.1, 0.08, 0.54).translate(x * 0.33, y, 0)))), rim)); o.add(solid(new THREE.TorusGeometry(0.13, 0.018, 8, 24, Math.PI).translate(0, 1.28, 0), rim));
  const cones = [[0.43, 0.27], [0.97, 0.17]].map(([y, r]) => { o.add(solid(new THREE.TorusGeometry(r!, 0.022, 10, 44).translate(0, y!, 0.255), rim)); const c = new THREE.Mesh(merged([lathe([[r!, 0.0], [r! * 0.8, -0.03], [r! * 0.32, -0.1], [0.001, -0.06]]).rotateX(Math.PI / 2), new THREE.SphereGeometry(r! * 0.34, 20, 12).scale(1, 1, 0.5).translate(0, 0, -0.07)]), paper); c.position.set(0, y!, 0.27); o.add(c); return c; });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8).translate(0.28, 1.2, 0.26), new THREE.MeshBasicMaterial({ color: 0xff4030 })); o.add(lamp); return { object: o, cones, lamp };
}

/** Kim đồng hồ bằng sắt chạm, gốc ở 0, chỉ về +z. */
export function clockHand(len: number, mat: THREE.Material): THREE.Group {
  const o = new THREE.Group(); o.add(solid(loft([[-0.5, 0.03, 0.02], [-0.3, 0.09, 0.03], [0, 0.11, 0.035], [len * 0.55, 0.055, 0.028], [len * 0.7, 0.06, 0.028], [len * 0.8, 0.17, 0.03], [len * 0.9, 0.08, 0.025], [len, 0.006, 0.006]], { rows: 70, seg: 18, square: 3 }).rotateX(Math.PI / 2), mat)); o.add(solid(new THREE.TorusGeometry(0.15, 0.03, 10, 30).rotateX(Math.PI / 2).translate(0, 0, len * 0.66), mat)); return o;
}
