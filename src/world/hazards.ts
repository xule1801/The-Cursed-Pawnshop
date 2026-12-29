import * as THREE from 'three';
import { CAGE_HITS, CAGE_RADIUS, COIL_RADIUS } from '../core/combat';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { disposeTree } from './kit';
import { merged } from './props';
import * as tex from './textures';

/** Hình của các đòn chiếm chỗ quanh người chơi: gió phệ hồn, vách bùn, vòng lửa. */
export class Hazards {
  readonly object = new THREE.Group();
  private streaks: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[];
  private arrows: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[];
  private walls = new THREE.Group();
  private cracks: THREE.Mesh[] = [];
  private flames: THREE.InstancedMesh;
  private gap: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private wind = new THREE.Group();
  private t = 0;
  private shake = 0;

  constructor(scene: THREE.Scene) {
    const flat = (color: number, opacity: number) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
    // Vệt gió: dải mờ kéo dài theo +z
    const soft = tex.glow();
    const smoke = new THREE.MeshBasicMaterial({ color: 0xa8c8b8, transparent: true, opacity: soft ? 0.34 : 0.06, depthWrite: false, side: THREE.DoubleSide, ...(soft ? { map: soft } : {}) });
    this.streaks = Array.from({ length: 24 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16 + (i % 3) * 0.07, 2.6 + (i % 4) * 0.5), smoke); m.geometry.rotateX(-Math.PI / 2); m.geometry.rotateZ(i % 2 ? 0 : Math.PI / 2); this.wind.add(m); return m; });
    const shape = new THREE.Shape(); shape.moveTo(-0.3, 0); shape.lineTo(0, 0.45); shape.lineTo(0.3, 0); shape.lineTo(0.13, 0.02); shape.lineTo(0, 0.2); shape.lineTo(-0.13, 0.02); shape.closePath();
    const arrow = new THREE.ShapeGeometry(shape); arrow.rotateX(Math.PI / 2);
    this.arrows = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(arrow, flat(0xd8ffe8, 0.8)); m.renderOrder = 4; this.wind.add(m); return m; });
    const mud = new THREE.MeshStandardMaterial({ color: 0x5a4c38, roughness: 0.4, emissive: 0x120d08, side: THREE.DoubleSide });
    for (let i = 0; i < 4; i++) {
      const g = loft([[0, 0.95, 0.16], [0.3, 0.86, 0.12], [0.8, 0.8, 0.1], [1.15, 0.7, 0.085], [1.35, 0.5, 0.05], [1.42, 0.05, 0.02]], { rows: 40, seg: 60, square: 4, fold: (q, y) => 0.035 * Math.sin(q * 5 + y * 9 + i) + 0.02 * Math.sin(q * 11 - y * 21) });
      const w = new THREE.Mesh(g, mud); w.castShadow = true; w.receiveShadow = true; const o = new THREE.Group(); o.rotation.y = i * Math.PI / 2; w.position.z = 1; o.add(w); this.walls.add(o);
    }
    for (let i = 0; i < CAGE_HITS; i++) { const m = new THREE.Mesh(merged(Array.from({ length: 4 }, (_, k) => { const g = new THREE.PlaneGeometry(0.035, 0.6 + (k % 2) * 0.25); g.rotateZ((k - 1.5) * 0.7 + i); g.translate(Math.sin(i * 2 + k) * 0.35, 0.72 + Math.cos(i + k) * 0.25, -0.86); g.rotateY(k * Math.PI / 2); return g; })), flat(0xffb050, 0.9)); this.cracks.push(m); this.walls.add(m); }
    const cone = new THREE.LatheGeometry([[0.03, 0], [0.12, 0.08], [0.15, 0.2], [0.115, 0.38], [0.06, 0.56], [0.02, 0.72], [0, 0.82]].map(([r, y]) => new THREE.Vector2(r, y)), 12);
    { const p = cone.attributes.position!; const col: number[] = []; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 0.82; p.setX(i, p.getX(i) + 0.09 * Math.sin(y * 4.4) * y); const c = new THREE.Color(0xffd890).lerp(new THREE.Color(0xff5a10), Math.min(1, y * 1.8)).multiplyScalar(1 - y * 0.75); col.push(c.r, c.g, c.b); } cone.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); }
    this.flames = new THREE.InstancedMesh(cone, new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }), 128); this.flames.frustumCulled = false; this.flames.visible = false; this.object.add(this.flames);
    for (let i = 0; i < 128; i++) this.flames.setColorAt(i, new THREE.Color(i % 3 ? 0xffb088 : 0xffffff));
    this.gap = new THREE.Mesh(new THREE.BufferGeometry(), flat(0x80ffb0, 0.4)); this.gap.rotation.x = -Math.PI / 2; this.gap.renderOrder = 3; this.object.add(this.gap);
    this.wind.visible = this.walls.visible = this.gap.visible = false;
    this.object.add(this.wind, this.walls); scene.add(this.object);
  }

  /** yaw: hướng gió thổi tới; blowing: đang thổi. */
  gale(at: Vec2, g: { yaw: number; blowing: boolean } | null): void {
    this.wind.visible = !!g;
    if (!g) return;
    this.wind.position.set(at.x, 0, at.z); this.wind.rotation.y = g.yaw;
    const v = g.blowing ? 13 : 3.2;
    this.streaks.forEach((m, i) => { const k = ((this.t * v) / 9 + i * 0.618) % 1; m.position.set(Math.sin(i * 2.4) * 3.6, 0.12 + ((i * 7) % 11) * 0.17, -4.5 + k * 9); m.visible = g.blowing || i % 3 === 0; });
    this.arrows.forEach((m, i) => { m.position.set(0, 0.07, -2.6 + i * 0.55 + (this.t * (g.blowing ? 2 : 1)) % 0.55); m.material.opacity = g.blowing ? 0.9 : 0.55 + 0.3 * Math.sin(this.t * 12); });
  }

  /** k: vách đã khép tới đâu, 0 tới 1; left: còn mấy roi nữa thì vỡ. */
  cage(c: { at: Vec2; k: number; left: number } | null): void {
    this.walls.visible = !!c;
    if (!c) return;
    this.walls.position.set(c.at.x, -1.5 * Math.max(0, 1 - c.k * 9), c.at.z);
    const r = CAGE_RADIUS - 0.62 * c.k; this.walls.children.slice(0, 4).forEach((o, i) => { const w = (o as THREE.Group).children[0]!; w.position.z = r + Math.sin(this.t * 26 + i) * 0.03 * Math.max(this.shake, c.k * 0.4); w.scale.setScalar(0.92); });
    this.cracks.forEach((m, i) => { m.visible = i >= c.left; const k = (r - 0.05) / 0.86; m.scale.set(k, 1, k); });
  }
  crack(): void { this.shake = 1; }

  coil(c: { at: Vec2; from: number; dir: 1 | -1; swept: number } | null): void {
    this.gap.visible = !!c;
    this.flames.visible = !!c;
    if (!c) return;
    const m = new THREE.Matrix4(); const lit = Math.min(128, Math.ceil((c.swept / (Math.PI * 2)) * 128)); this.flames.count = lit;
    for (let i = 0; i < lit; i++) { const q = c.from + c.dir * (i / 128) * Math.PI * 2; const r = COIL_RADIUS + 0.09 * Math.sin(i * 2.7); const k = 0.8 + 0.35 * Math.sin(i * 4.1); m.makeRotationY(i * 2.4 + Math.sin(this.t * 6 + i)).scale(new THREE.Vector3(k, k * (0.95 + 0.3 * Math.sin(this.t * 13 + i * 1.9)), k)); m.setPosition(c.at.x + Math.sin(q) * r, 0, c.at.z + Math.cos(q) * r); this.flames.setMatrixAt(i, m); }
    this.flames.instanceMatrix.needsUpdate = true;
    // Cung xanh: phía còn trống để chạy ra
    const free = Math.max(0.05, Math.PI * 2 - c.swept); this.gap.geometry.dispose();
    const mid = c.from + c.dir * (c.swept + free / 2); this.gap.geometry = new THREE.RingGeometry(COIL_RADIUS - 0.14, COIL_RADIUS + 0.14, 48, 1, -Math.PI / 2 + mid - free / 2, free);
    this.gap.position.set(c.at.x, 0.06, c.at.z);
  }

  update(dt: number): void { this.t += dt; this.shake = Math.max(0, this.shake - dt * 3); }
  dispose(): void { this.object.removeFromParent(); disposeTree(this.object); }
}
