import * as THREE from 'three';
import type { Rite } from '../core/rites';
import type { SfxName, ThemeName } from '../audio/themes';
import type { Vec2 } from '../core/types';
import type { CaseWorld, WorldBuilder } from './kit';
import { quiet } from './props';
import { RiteFx } from './riteFx';

export interface SceneState { t: number; /** Âm Nhãn mở dần 0–1. */ eye: number; /** Cửa đóng dần 0–1. */ shut: number; dread: number; /** Đã vào trận. */ fought: boolean; /** Nghi thức xong. */ done: boolean; rite: Rite | null; me: Vec2; yaw: number }
export interface SceneSpec {
  theme: ThemeName; dust: number; warm: number; intro: string; people: CaseWorld['people'];
  /** Các điểm xem được: mã, x, z, tên, tiếng kêu. Mã nào nằm trong `amNhan` thì chỉ thấy khi mở Âm Nhãn. */
  spots: [string, number, number, string, SfxName?][]; amNhan: string[];
  /** Món mấu chốt: lấy xong thì giấu đi. */
  prop: { spot: string; object: THREE.Object3D };
  rite: (rng: () => number, player: Vec2) => Rite;
  lights: THREE.PointLight[]; tick(dt: number, s: SceneState): void; spawn?: Vec2; lair?: Vec2; enemySpawn?: Vec2; fightStart?: Vec2; curb?: CaseWorld['curb']; dispose?(): void;
}
/** Ráp một cảnh của các vụ từ 63: phòng đấu phía trong từ z = -10,4 tới 0,6, sân phía ngoài tới z = 7,4. */
export function stageCase(b: WorldBuilder, o: SceneSpec): CaseWorld {
  const fx = new RiteFx(o.rite(() => 0.37, { x: 0, z: -4 })); b.scene.add(fx.object);
  for (const [id, x, z, label, sfx] of o.spots) b.interactables.push({ id, pos: { x, z }, radius: 0.68, label, ...(sfx ? { sfx } : {}), ...(o.amNhan.includes(id) ? { needsAmNhan: true } : {}) });
  b.finish(); const s: SceneState = { t: 0, eye: 0, shut: 0, dread: 0, fought: false, done: false, rite: null, me: { x: 0, z: 0 }, yaw: 0 }; let eyeOn = false; const power = o.lights.map((l) => l.intensity);
  return {
    ...quiet, ...(o.curb ? { curb: o.curb } : {}), scene: b.scene, walls: b.walls, interactables: b.interactables, spawn: o.spawn ?? { x: 0.2, z: 6.0 }, spawnYaw: Math.PI, lamps: [], arena: { minX: -6.2, maxX: 6.2, minZ: -10.4, maxZ: 0.6 }, door: { minX: -1.2, maxX: 1.2, minZ: 0.62, maxZ: 1.05 },
    lair: o.lair ?? { x: 0, z: -8.9 }, enemySpawn: o.enemySpawn ?? { x: 0, z: -6.8 }, fightStart: o.fightStart ?? { x: 0, z: -1.2 }, patrols: [], people: o.people, theme: o.theme, dust: o.dust, warm: o.warm, intro: o.intro, rite: o.rite,
    setAmNhan(on) { eyeOn = on; }, setDoor(closed) { s.fought = closed; }, setDread(v) { s.dread = v; }, setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === o.prop.spot) o.prop.object.visible = false; },
    setRite(r, at, yaw, dt) { s.rite = r; s.me.x = at.x; s.me.z = at.z; s.yaw = yaw; fx.show(r, at, yaw, dt); }, setBroken() { s.rite = null; s.done = true; fx.show(null, s.me, 0, 0); },
    update(dt) { s.t += dt; s.eye += ((eyeOn ? 1 : 0) - s.eye) * Math.min(1, dt * 6); s.shut += ((s.fought ? 1 : 0) - s.shut) * Math.min(1, dt * 6); o.lights.forEach((l, i) => { l.intensity = power[i]! * (1 - 0.16 * s.dread); }); o.tick(dt, s); },
    dispose: () => { o.dispose?.(); fx.dispose(); b.dispose(); },
  };
}
/** Cỏ dại: n bụi, mỗi bụi vài lá cong, rải theo hàm vị trí. */
export const tufts = (n: number, at: (i: number) => [number, number], h = 0.3): THREE.BufferGeometry => { const pos: number[] = []; for (let i = 0; i < n; i++) { const [x, z] = at(i); for (let k = 0; k < 6; k++) { const a = i * 2.4 + k * 1.05; const l = h * (0.6 + 0.5 * Math.abs(Math.sin(i * 1.3 + k * 2))); const w = 0.018; const dx = Math.cos(a) * w; const dz = -Math.sin(a) * w; const bx = x + Math.sin(a) * 0.04; const bz = z + Math.cos(a) * 0.04; const mx = bx + Math.sin(a) * l * 0.22; const mz = bz + Math.cos(a) * l * 0.22; const tx = bx + Math.sin(a) * l * 0.6; const tz = bz + Math.cos(a) * l * 0.6; pos.push(bx - dx, 0, bz - dz, bx + dx, 0, bz + dz, mx + dx * 0.7, l * 0.6, mz + dz * 0.7, bx - dx, 0, bz - dz, mx + dx * 0.7, l * 0.6, mz + dz * 0.7, mx - dx * 0.7, l * 0.6, mz - dz * 0.7, mx - dx * 0.7, l * 0.6, mz - dz * 0.7, mx + dx * 0.7, l * 0.6, mz + dz * 0.7, tx, l, tz); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); g.computeVertexNormals(); return g; };
/** Lồng đèn giấy treo: thân bầu, hai vành, tua. Gốc ở đỉnh. */
export function paperLantern(paper: THREE.Material, rim: THREE.Material, size = 1): THREE.Group { const o = new THREE.Group(); const g = new THREE.SphereGeometry(0.2, 28, 18); const p = g.attributes.position!; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)); const k = 1 + 0.03 * Math.cos(a * 14); p.setXYZ(i, p.getX(i) * k, p.getY(i) * 1.15, p.getZ(i) * k); } g.translate(0, -0.38, 0); o.add(new THREE.Mesh(g, paper)); for (const y of [-0.17, -0.6]) o.add(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 22).translate(0, y, 0), rim)); o.add(new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.17, 6).translate(0, -0.08, 0), rim)); o.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 0.22, 10).translate(0, -0.73, 0), rim)); o.scale.setScalar(size); return o; }
