import * as THREE from 'three';
import type { Vec2 } from '../core/types';
import { taperTube, v3 } from './animals';
import { loft } from './body';
import { joined, type WorldBuilder } from './kit';

export const merged = (list: THREE.BufferGeometry[]): THREE.BufferGeometry => joined(list);

/** Hình phẳng phát sáng nằm trên nền: vòng nhắc chỗ đứng, vệt cảnh báo. */
export function mark(scene: THREE.Object3D, g: THREE.BufferGeometry, color: number, at: Vec2 = { x: 0, z: 0 }, y = 0.035): THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> {
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(at.x, y, at.z);
  scene.add(m);
  return m;
}

export function candle(b: WorldBuilder, x: number, y: number, z: number, h = 0.16): void {
  b.cylinder('white', x, y, z, 0.022, 0.025, h, false, 12);
  const g = new THREE.SphereGeometry(0.017, 10, 8); g.scale(1, 2, 1); g.translate(x, y + h + 0.035, z); b.add('flame', g);
}

/** Một khúc xương: thân thon, hai đầu mấu. */
export function boneGeometry(len: number, r: number): THREE.BufferGeometry {
  const knob = (x: number, y: number) => { const g = new THREE.SphereGeometry(r * 1.5, 14, 10); g.translate(x, y, 0); return g; };
  const h = len / 2;
  return merged([loft([[-h, r * 1.35, r * 1.2], [-h * 0.7, r * 0.85, r * 0.8], [0, r * 0.7, r * 0.7], [h * 0.7, r * 0.85, r * 0.8], [h, r * 1.35, r * 1.2]], { rows: 18, seg: 16 }), knob(-r, -h), knob(r, -h), knob(-r, h), knob(r, h)].map((g) => { for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k); return g; }));
}

/** Bộ xương ngồi xếp chân, mặt hướng +z, tay phải nắm cây giáo dựng. */
export function sittingBones(): THREE.BufferGeometry {
  const list: THREE.BufferGeometry[] = [];
  const bone = (a: THREE.Vector3, b: THREE.Vector3, r: number) => { const d = b.clone().sub(a); const g = boneGeometry(d.length(), r); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); list.push(g); };
  const clean = (g: THREE.BufferGeometry) => { list.push(g); };
  const skull = new THREE.SphereGeometry(0.098, 24, 18); skull.scale(0.88, 1, 1.08); skull.translate(0, 0.86, 0.02); clean(skull);
  const jaw = new THREE.SphereGeometry(0.058, 18, 12); jaw.scale(0.95, 0.75, 1); jaw.translate(0, 0.775, 0.065); clean(jaw);
  for (let i = 0; i < 9; i++) { const g = new THREE.SphereGeometry(0.026, 10, 8); g.scale(1, 0.75, 1); g.translate(0, 0.16 + i * 0.066, -0.035 + Math.sin(i * 0.4) * 0.02); clean(g); }
  for (let i = 0; i < 6; i++) { const g = new THREE.TorusGeometry(0.105 + Math.sin(i * 0.55) * 0.03, 0.009, 6, 26, Math.PI * 1.72); g.rotateZ(Math.PI * 0.64); g.rotateX(Math.PI / 2 - 0.2); g.translate(0, 0.4 + i * 0.05, 0.035); clean(g); }
  const hip = new THREE.TorusGeometry(0.09, 0.03, 8, 22); hip.rotateX(1.2); hip.translate(0, 0.13, 0); clean(hip);
  for (const s of [-1, 1]) {
    bone(v3(0, 0.67, -0.01), v3(s * 0.17, 0.66, 0), 0.012); bone(v3(s * 0.17, 0.65, 0), v3(s * 0.23, 0.4, 0.06), 0.016); bone(v3(s * 0.23, 0.4, 0.06), v3(s * 0.2, s < 0 ? 0.46 : 0.17, 0.27), 0.013);
    bone(v3(s * 0.09, 0.12, 0), v3(s * 0.33, 0.12, 0.2), 0.02); bone(v3(s * 0.33, 0.12, 0.2), v3(-s * 0.04, 0.05, 0.3), 0.017);
  }
  return merged(list.map((g) => { for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k); return g; }));
}

/** Rối gỗ một gang rưỡi, khớp tròn, miệng ngậm lưỡi dao. Mặt hướng +z. */
export function woodPuppet(wood: THREE.Material, dark: THREE.Material, steel: THREE.Material): { object: THREE.Group; walk(t: number): void } {
  const object = new THREE.Group();
  const add = (p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; p.add(q); return q; };
  add(object, loft([[0.2, 0.05, 0.042], [0.27, 0.066, 0.05], [0.36, 0.078, 0.052], [0.41, 0.03, 0.03]], { rows: 18, seg: 24 }), wood);
  const head = new THREE.Group(); head.position.y = 0.49; object.add(head);
  add(head, new THREE.SphereGeometry(0.075, 26, 20), wood).scale.set(0.92, 1.12, 0.95);
  for (const s of [-1, 1]) { add(head, new THREE.SphereGeometry(0.013, 10, 8), dark, s * 0.028, 0.012, 0.064); add(head, new THREE.BoxGeometry(0.028, 0.005, 0.008), dark, s * 0.028, 0.036, 0.067).rotation.z = -s * 0.4; }
  add(head, new THREE.BoxGeometry(0.05, 0.007, 0.012), dark, 0, -0.036, 0.062);
  const blade = add(head, new THREE.ConeGeometry(0.016, 0.21, 4), steel, 0.09, -0.036, 0.085); blade.rotation.z = -Math.PI / 2; blade.scale.z = 0.25;
  add(head, new THREE.CylinderGeometry(0.009, 0.009, 0.08, 8), dark, -0.045, -0.036, 0.085).rotation.z = Math.PI / 2;
  const limbs = [[-0.035, 0.2, 0.19], [0.035, 0.2, 0.19], [-0.092, 0.38, 0.17], [0.092, 0.38, 0.17]].map(([x, y, l]) => {
    const p = new THREE.Group(); p.position.set(x!, y!, 0); object.add(p);
    add(p, new THREE.SphereGeometry(0.02, 12, 8), dark); add(p, new THREE.CylinderGeometry(0.018, 0.014, l! * 0.48, 10), wood, 0, -l! * 0.27); add(p, new THREE.SphereGeometry(0.016, 10, 8), dark, 0, -l! * 0.52); add(p, new THREE.CylinderGeometry(0.014, 0.018, l! * 0.44, 10), wood, 0, -l! * 0.77);
    return p;
  });
  return { object, walk(t) { limbs.forEach((l, i) => { l.rotation.x = Math.sin(t * 15 + (i === 1 || i === 2 ? Math.PI : 0)) * (i < 2 ? 0.75 : 0.95); }); head.rotation.z = Math.sin(t * 15) * 0.16; object.position.y = Math.abs(Math.sin(t * 15)) * 0.025; } };
}

/** Sợi dây võng giữa hai điểm, dựng lại hình mỗi khi gọi. */
export function rope(scene: THREE.Object3D, mat: THREE.Material, r = 0.016): { set(points: THREE.Vector3[] | null): void } {
  const m = new THREE.Mesh(new THREE.BufferGeometry(), mat); m.castShadow = true; m.frustumCulled = false; m.visible = false; scene.add(m);
  return { set(points) { m.visible = !!points; if (!points) return; m.geometry.dispose(); m.geometry = taperTube(points, () => r, Math.min(90, points.length * 5), 7); } };
}
export { taperTube, v3 };
/** Những thứ vụ này không dùng tới. */
export const quiet = { setSun() { /* không phơi nắng */ }, setLamp() { /* không dùng đèn */ }, setFound() { /* manh mối vẫn nằm nguyên chỗ */ } };
