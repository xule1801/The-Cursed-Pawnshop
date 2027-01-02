import * as THREE from 'three';
import { TWIN_HALF, TWIN_LENGTH, WRAP_FAR, WRAP_TURN, BOUNCE_HALF, DRUM_BURST, CAGE_HITS, CAGE_RADIUS, COIL_RADIUS, PLAGUE_HALF, PLAGUE_REACH, WHEEL_REACH, WHEEL_SPOKES } from '../core/combat';
import type { Vec2 } from '../core/types';
import { loft } from './body';
import { DreamFx } from './dreamFx';
import { ActFx } from './actFx';
import { disposeTree } from './kit';
import { createHound, trumpetParts, type Hound } from './wardFiends';
import { merged, taperTube, v3 } from './props';
import * as tex from './textures';

/** Hình của các đòn chiếm chỗ quanh người chơi: gió phệ hồn, vách bùn, vòng lửa, nan gai xoay, hơi bệnh, sợi chỉ, lửa tự đốt. */
export class Hazards {
  readonly object = new THREE.Group();
  /** Đan, rắn khí, bóng bay, gợn nước của màn 59–62. */
  readonly extra = new DreamFx();
  readonly acts = new ActFx();
  private streaks: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[];
  private arrows: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[];
  private walls = new THREE.Group();
  private cracks: THREE.Mesh[] = [];
  private flames: THREE.InstancedMesh;
  private gap: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private wind = new THREE.Group();
  private spokes = new THREE.Group();
  private turns: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[];
  private breath = new THREE.Group();
  private fan: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private puffs: THREE.Sprite[];
  private rope: THREE.Mesh;
  private pyre: THREE.InstancedMesh;
  private hound: Hound | null = null; private lane!: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private pool!: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>; private shore!: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private inked!: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; private turned!: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; private leash!: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private beds: { floor: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; plants: THREE.Group; k: number; burst: boolean }[] = []; private petals: THREE.Material[] = [];
  private toll: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private burst: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private legs: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[];
  private curse = new THREE.Group();
  private halo: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private guide: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private t = 0;
  private shake = 0;

  constructor(scene: THREE.Scene) {
    this.object.add(this.extra.object, this.acts.object);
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
    // Ba nan gai bò sát đất, giữa hai nan có mũi tên chỉ chiều chạy
    const thorn = new THREE.MeshStandardMaterial({ color: 0x1a1518, roughness: 0.5, emissive: 0x3a0c10 });
    for (let s = 0; s < WHEEL_SPOKES; s++) {
      const parts = [0, 1].map((k) => taperTube(Array.from({ length: 12 }, (_, i) => v3(0.16 * Math.sin(i * 1.5 + k * 3), 0.2 + 0.13 * Math.cos(i * 1.5 + k * 3), 0.7 + (i / 11) * (WHEEL_REACH - 0.7))), (q) => 0.1 * (1 - q * 0.6), 60, 7));
      for (let i = 0; i < 44; i++) { const g = new THREE.ConeGeometry(0.028, 0.34 + (i % 3) * 0.1, 5); g.translate(0, 0.17, 0); g.rotateZ(((i % 5) - 2) * 0.55); g.rotateX(((i % 3) - 1) * 0.4); g.translate(0, 0.2, 0.8 + (i / 44) * (WHEEL_REACH - 0.9)); parts.push(g); }
      const m = new THREE.Mesh(merged(parts), thorn); m.castShadow = true; m.rotation.y = (s / WHEEL_SPOKES) * Math.PI * 2; this.spokes.add(m);
    }
    this.turns = Array.from({ length: WHEEL_SPOKES * 2 }, () => { const m = new THREE.Mesh(arrow, flat(0xffe080, 0.8)); m.renderOrder = 4; m.scale.setScalar(1.3); this.spokes.add(m); return m; });
    // Quạt hơi bệnh
    { const g = new THREE.RingGeometry(0.5, PLAGUE_REACH, 40, 1, -Math.PI / 2 - PLAGUE_HALF, PLAGUE_HALF * 2); g.rotateX(-Math.PI / 2); this.fan = new THREE.Mesh(g, flat(0x3ad070, 0.2)); this.fan.position.y = 0.05; this.fan.renderOrder = 3; this.breath.add(this.fan); }
    const fume = new THREE.SpriteMaterial({ color: 0x2c8a50, transparent: true, opacity: soft ? 0.5 : 0.08, depthWrite: false, ...(soft ? { map: soft } : {}) });
    this.puffs = Array.from({ length: 22 }, () => { const p = new THREE.Sprite(fume); this.breath.add(p); return p; });
    this.rope = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: 0xd8202a, roughness: 0.5, emissive: 0x8a0c10 })); this.rope.frustumCulled = false;
    this.pyre = new THREE.InstancedMesh(cone, this.flames.material as THREE.Material, 34); this.pyre.frustumCulled = false; for (let i = 0; i < 34; i++) this.pyre.setColorAt(i, new THREE.Color(i % 3 ? 0xffb088 : 0xffffff));
    this.spokes.visible = this.breath.visible = this.rope.visible = this.pyre.visible = false; this.object.add(this.spokes, this.breath, this.rope, this.pyre);
    // Vòng nhịp trống co về chân, vòng tiếng dội; vệt heo húc gập khúc; mũi heo và mũi tên chỉ đèn
    const lay = (g: THREE.BufferGeometry, c: number, y: number) => { g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, flat(c, 0.6)); m.position.y = y; m.renderOrder = 4; m.visible = false; this.object.add(m); return m; };
    this.toll = lay(new THREE.RingGeometry(0.92, 1, 64), 0xffe0a0, 0.07); this.burst = lay(new THREE.CircleGeometry(DRUM_BURST, 50), 0xff3820, 0.05); this.legs = Array.from({ length: 4 }, () => lay(new THREE.PlaneGeometry(BOUNCE_HALF * 2, 1), 0xff3020, 0.045));
    // Chó điên và làn chạy; nhựa đen chừa đảo khô; dây mực; bốn luống hoa
    this.lane = lay(new THREE.PlaneGeometry(TWIN_HALF * 2, TWIN_LENGTH), 0xff3020, 0.045); this.shore = lay(new THREE.RingGeometry(0.93, 1, 70), 0x90ffd0, 0.09); this.leash = lay(new THREE.RingGeometry(WRAP_FAR - 0.06, WRAP_FAR, 80), 0xffe0a0, 0.05); this.turned = lay(new THREE.RingGeometry(1.2, 1.45, 8), 0x60ff90, 0.06); this.inked = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x100808 })); this.inked.visible = false; this.object.add(this.inked);
    { const g = new THREE.RingGeometry(1, 11, 90, 22); g.rotateX(-Math.PI / 2); const p = g.attributes.position!; for (let i = 0; i < p.count; i++) { const x = p.getX(i); const z = p.getZ(i); const r = Math.hypot(x, z); p.setY(i, 0.05 * Math.min(1, (r - 1) * 3) * (1 + 0.5 * Math.sin(x * 4 + z * 2.3) * Math.cos(z * 3.6 - x))); } g.computeVertexNormals(); this.pool = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x060708, roughness: 0.12, metalness: 0.4, transparent: true, side: THREE.DoubleSide })); this.pool.visible = false; this.object.add(this.pool); }
    const snout = new THREE.MeshStandardMaterial({ color: 0xc88078, roughness: 0.45, emissive: 0x3a1410 }); { const g = loft([[-0.012, 0.03, 0.026], [0.012, 0.034, 0.03], [0.02, 0.025, 0.021], [0.021, 0.001, 0.001]], { rows: 10, seg: 24 }); g.rotateX(Math.PI / 2); const q = new THREE.Mesh(g, snout); q.scale.setScalar(4); q.position.y = 2.35; this.curse.add(q); const d = new THREE.MeshBasicMaterial({ color: 0x1a0806 }); for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 9), d); o.scale.z = 0.4; o.position.set(s * 0.05, 2.35, 0.085); this.curse.add(o); } }
    this.curse.visible = false; this.object.add(this.curse); this.halo = lay(new THREE.RingGeometry(0.5, 0.62, 50), 0xff90a0, 0.06); this.guide = new THREE.Mesh(arrow, flat(0xffe080, 0.95)); this.guide.scale.setScalar(1.7); this.guide.renderOrder = 4; this.guide.visible = false; this.object.add(this.guide);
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

  /** at: chỗ tấm bia; yaw: góc nan thứ nhất; dir: chiều xoay. */
  wheel(at: Vec2, w: { yaw: number; dir: 1 | -1; spinning: boolean } | null): void {
    this.spokes.visible = !!w;
    if (!w) return;
    this.spokes.position.set(at.x, w.spinning ? 0 : -0.24, at.z); this.spokes.rotation.y = w.yaw;
    this.turns.forEach((m, i) => { const a = ((Math.floor(i / 2) + 0.5) / WHEEL_SPOKES) * Math.PI * 2 + w.dir * (((this.t * 0.9) % 0.5) - 0.25); const r = i % 2 ? 4.2 : 2.3; m.position.set(Math.sin(a) * r, 0.06 - this.spokes.position.y, Math.cos(a) * r); m.rotation.y = a + w.dir * (Math.PI / 2); m.material.opacity = 0.6 + 0.35 * Math.sin(this.t * 9); });
  }

  plague(at: Vec2, g: { yaw: number; blowing: boolean } | null): void {
    this.breath.visible = !!g;
    if (!g) return;
    this.breath.position.set(at.x, 0, at.z); this.breath.rotation.y = g.yaw; this.fan.material.opacity = g.blowing ? 0.26 : 0.12 + 0.1 * Math.sin(this.t * 12);
    this.puffs.forEach((p, i) => { p.visible = g.blowing; const k = (this.t * 0.95 + i / 22) % 1; const a = Math.sin(i * 2.4) * PLAGUE_HALF * 0.9; const r = 0.5 + k * (PLAGUE_REACH - 0.7); p.position.set(Math.sin(a) * r, 1.35 - 0.55 * k + 0.2 * Math.sin(i * 1.7 + this.t * 3), Math.cos(a) * r); p.scale.setScalar(0.4 + k * 2); });
  }

  /** taut: chỉ căng tới đâu, 0 còn chùng, 1 sắp bị kéo. */
  thread(l: { from: Vec2; to: Vec2; taut: number } | null): void {
    this.rope.visible = !!l;
    if (!l) return;
    const a = v3(l.from.x, 1.15, l.from.z); const b = v3(l.to.x, 0.12, l.to.z); const mid = a.clone().lerp(b, 0.55); mid.y = Math.max(0.06, mid.y - 0.45 * (1 - l.taut)); mid.x += 0.03 * l.taut * Math.sin(this.t * 60);
    this.rope.geometry.dispose(); this.rope.geometry = taperTube([a, mid, b], () => 0.013, 22, 6);
  }

  /** wait: bao lâu nữa trống vang, null là hết tiếng; echo: chỗ tiếng dội sắp nổ. */
  drum(d: { me: Vec2; wait: number | null; echo: { at: Vec2; left: number } | null } | null): void {
    this.toll.visible = !!d && d.wait !== null; this.burst.visible = !!d?.echo;
    if (d && d.wait !== null) { this.toll.position.set(d.me.x, 0.07, d.me.z); const near = d.wait < 0.45; this.toll.scale.setScalar(0.4 + Math.min(1.75, d.wait) * 1.5); this.toll.material.color.setHex(near ? 0xff3020 : 0xffe0a0); this.toll.material.opacity = near ? 0.95 : 0.55; }
    if (d?.echo) { this.burst.position.set(d.echo.at.x, 0.05, d.echo.at.z); this.burst.material.opacity = 0.3 + 0.25 * Math.sin(this.t * 24); }
  }

  /** leg: đang chạy đoạn nào, đoạn đã qua thì tắt; k: báo trước tới đâu. */
  bounce(b: { path: readonly Vec2[]; leg: number; k: number } | null): void {
    this.legs.forEach((m, i) => { const a = b?.path[i]; const c = b?.path[i + 1]; m.visible = !!a && !!c && i >= (b?.leg ?? 0); if (!a || !c || !b) return; const l = Math.hypot(c.x - a.x, c.z - a.z); m.scale.set(1, 1, l); m.position.set((a.x + c.x) / 2, 0.045 + i * 0.003, (a.z + c.z) / 2); m.rotation.y = Math.atan2(c.x - a.x, c.z - a.z); m.material.opacity = (0.2 + 0.24 * b.k) * (0.85 + 0.15 * Math.sin(this.t * 14 - i)); });
  }

  /** k: còn bao nhiêu phần thời gian; to: ngọn đèn gần nhất còn sáng. */
  hex(x: { me: Vec2; k: number; to: Vec2 | null } | null): void {
    this.curse.visible = this.halo.visible = !!x; this.guide.visible = !!x?.to;
    if (!x) return;
    this.curse.position.set(x.me.x, 0.04 * Math.sin(this.t * 5), x.me.z); this.curse.scale.setScalar(1); this.curse.rotation.y = this.t * 1.4; this.halo.position.set(x.me.x, 0.06, x.me.z); this.halo.scale.setScalar(0.7 + x.k * 1.4); this.halo.material.opacity = 0.6 + 0.35 * Math.sin(this.t * (8 + 16 * (1 - x.k)));
    if (x.to) { const a = Math.atan2(x.to.x - x.me.x, x.to.z - x.me.z); const r = 1.55 + 0.15 * Math.sin(this.t * 8); this.guide.position.set(x.me.x + Math.sin(a) * r, 0.08, x.me.z + Math.cos(a) * r); this.guide.rotation.y = a; }
  }

  /** k: lửa đã lan tới đâu, 0 tới 1. */
  kindle(at: Vec2, k: number | null): void {
    this.pyre.visible = k !== null;
    if (k === null) return;
    const m = new THREE.Matrix4(); const s = new THREE.Vector3();
    for (let i = 0; i < 34; i++) { const a = i * 2.4; const r = 0.62 + (i % 4) * 0.13; const h = (0.35 + 1.5 * k) * (0.75 + 0.35 * Math.sin(i * 4.1 + this.t * 11)); m.makeRotationY(i * 1.9 + this.t).scale(s.set(0.8 + k * 0.7, h, 0.8 + k * 0.7)); m.setPosition(at.x + Math.sin(a) * r, i % 3 ? 0 : 0.5 * k, at.z + Math.cos(a) * r); this.pyre.setMatrixAt(i, m); }
    this.pyre.instanceMatrix.needsUpdate = true;
  }

  /** Con chó điên tách khỏi lưng y tá: run > 0 là đang phóng. */
  twin(w: { at: Vec2; yaw: number; run: number; locked: boolean } | null, dt: number): void {
    if (w && !this.hound) { this.hound = createHound(); this.object.add(this.hound.object); }
    this.lane.visible = !!w && w.run <= 0; if (this.hound) this.hound.object.visible = !!w;
    if (!w || !this.hound) return;
    const o = this.hound.object; o.position.set(w.at.x, 0, w.at.z); o.rotation.y = w.yaw; this.hound.animate(dt, w.run > 0 ? 9 : 0, w.run > 0 ? 0 : w.locked ? 1 : 0.55);
    this.lane.position.set(w.at.x + Math.sin(w.yaw) * TWIN_LENGTH / 2, 0.045, w.at.z + Math.cos(w.yaw) * TWIN_LENGTH / 2); this.lane.rotation.y = w.yaw; this.lane.material.color.setHex(w.locked ? 0xff2818 : 0xffa040); this.lane.material.opacity = w.locked ? 0.42 + 0.12 * Math.sin(this.t * 30) : 0.2;
  }

  /** k: nhựa đã dâng tới đâu, 0 tới 1. */
  tar(q: { at: Vec2; r: number; k: number } | null): void {
    this.pool.visible = this.shore.visible = !!q; if (!q) return;
    this.pool.position.set(q.at.x, 0.015 + 0.05 * q.k, q.at.z); this.pool.scale.set(q.r, 0.4 + q.k * 1.4, q.r); this.pool.rotation.y = this.t * 0.12; this.pool.material.opacity = 0.25 + 0.7 * q.k; this.shore.position.set(q.at.x, 0.12, q.at.z); this.shore.scale.setScalar(q.r); this.shore.material.opacity = 0.75 + 0.25 * Math.sin(this.t * 9);
  }

  /** Sợi dây mực từ tay người tới cổ cương thi và vòng cung đã kéo được. */
  wrap(w: { me: Vec2; at: Vec2; turn: number; bearing: number } | null): void {
    this.inked.visible = this.leash.visible = this.turned.visible = !!w; if (!w) return;
    const far = Math.hypot(w.me.x - w.at.x, w.me.z - w.at.z) > WRAP_FAR; this.inked.geometry.dispose(); const sag = far ? 0.75 : 0.12; this.inked.geometry = taperTube([v3(w.me.x, 1.1, w.me.z), v3((w.me.x + w.at.x) / 2, 1.2 - sag, (w.me.z + w.at.z) / 2), v3(w.at.x, 1.35, w.at.z)], () => 0.014, 20, 6); this.leash.position.set(w.at.x, 0.05, w.at.z); this.leash.material.color.setHex(far ? 0xff4030 : 0xffe0a0); this.leash.material.opacity = far ? 0.8 : 0.35;
    const k = Math.min(1, Math.abs(w.turn) / WRAP_TURN); this.turned.geometry.dispose(); const g = new THREE.RingGeometry(1.15, 1.45, 60, 1, 0, Math.max(0.02, k * Math.PI * 2)); g.rotateX(-Math.PI / 2); this.turned.geometry = g; this.turned.position.set(w.at.x, 0.06, w.at.z); this.turned.rotation.y = w.turn > 0 ? w.bearing - w.turn - Math.PI / 2 : w.bearing - Math.PI / 2; this.turned.material.opacity = 0.85;
  }

  /** Góc vừa nở (xem trước) hoặc vừa nổ. */
  bed(quad: number, burst: boolean): void { const b = this.beds[quad]; if (b) { b.k = 1; b.burst = burst; } }
  /** a: sân đấu đang có luống hoa; null là cất đi. */
  bloom(a: { minX: number; maxX: number; minZ: number; maxZ: number } | null, dt: number): void {
    if (a && !this.beds.length) { const parts = trumpetParts(); const white = new THREE.MeshStandardMaterial({ color: 0xf4f0e4, roughness: 0.6, side: THREE.DoubleSide, emissive: 0x4a463c }); const rim = new THREE.MeshStandardMaterial({ color: 0xd82018, roughness: 0.5, side: THREE.DoubleSide, emissive: 0x7a0a08 }); this.petals = [white, rim]; const w = (a.maxX - a.minX) / 2; const d = (a.maxZ - a.minZ) / 2;
      for (let q = 0; q < 4; q++) { const x = a.minX + w * (q % 2 ? 1.5 : 0.5); const z = a.minZ + d * (q > 1 ? 1.5 : 0.5); const g = new THREE.PlaneGeometry(w - 0.12, d - 0.12); g.rotateX(-Math.PI / 2); const floor = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffe8c0, transparent: true, opacity: 0, depthWrite: false })); floor.position.set(x, 0.045, z); floor.renderOrder = 3; const plants = new THREE.Group(); plants.position.set(x, 0, z); for (let i = 0; i < 9; i++) { const o = new THREE.Group(); o.add(new THREE.Mesh(parts.white, white), new THREE.Mesh(parts.rim, rim)); o.position.set(((i % 3) - 1) * w * 0.3 + 0.2 * Math.sin(i * 2), 0, (Math.floor(i / 3) - 1) * d * 0.3 + 0.2 * Math.cos(i * 3)); o.rotation.set(0.25 * Math.sin(i), i * 1.3, 0.25 * Math.cos(i * 2)); plants.add(o); } this.object.add(floor, plants); this.beds.push({ floor, plants, k: 0, burst: false }); } }
    for (const b of this.beds) { b.k = a ? Math.max(0, b.k - dt * (b.burst ? 1.7 : 1.35)) : 0; const s = b.k <= 0 ? 0.001 : b.burst ? 0.6 + 1.1 * (1 - b.k) : 0.75 * Math.sin(Math.min(1, b.k) * Math.PI * 0.5 + 0.4); b.floor.visible = b.plants.visible = b.k > 0; b.floor.material.color.setHex(b.burst ? 0xff3018 : 0xffe8b0); b.floor.material.opacity = b.k * (b.burst ? 0.75 : 0.5); b.plants.children.forEach((o) => o.scale.setScalar(Math.max(0.001, s))); }
  }

  update(dt: number): void { this.t += dt; this.shake = Math.max(0, this.shake - dt * 3); }
  dispose(): void { this.extra.dispose(); this.acts.dispose(); this.hound?.dispose(); this.petals.forEach((m) => m.dispose()); this.object.removeFromParent(); disposeTree(this.object); }
}
