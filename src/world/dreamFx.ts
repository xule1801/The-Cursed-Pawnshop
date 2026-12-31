import * as THREE from 'three';
import { PILL_BLAST, PILL_FUSE, VIPER_LENGTH, type CombatSim } from '../core/combat';
import type { AttackDef, Vec2 } from '../core/types';
import { balloon } from './dreamFiends';
import { taperTube, v3 } from './props';
import * as tex from './textures';

const COLORS = [0xd84050, 0xe0a030, 0xd870a0, 0x58a868, 0x6088d0];
/** Đường viền vòng tròn sát đất. */
const ringGeo = (r: number, w: number) => { const g = new THREE.RingGeometry(r - w, r, 56); g.rotateX(-Math.PI / 2); return g; };

/** Hình của bốn chiêu vụ 59–62: hỏa đan có ngòi, rắn tai khí, bóng bay mặt cười, gợn nước chỗ nó lặn. */
export class DreamFx {
  readonly object = new THREE.Group();
  private pills: { o: THREE.Group; ring: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; fill: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; spark: THREE.Sprite }[] = [];
  private ember = new THREE.MeshStandardMaterial({ color: 0xc83010, roughness: 0.4, emissive: 0xd03008 });
  private snake: THREE.InstancedMesh | null = null;
  private skull = new THREE.Group();
  private bag: ReturnType<typeof balloon>[] = [];
  private bagRing: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  private wake: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  private slot = new THREE.Object3D();
  private t = 0;
  private burst = 0;

  /** me: chỗ người đứng, để bóng bay quay mặt lại. */
  show(c: CombatSim | null, me: Vec2, dt: number): void {
    this.t += dt; this.pill(c?.pills?.list ?? []); this.viper(c?.viper ?? null); this.drift(c?.drift?.list ?? [], me); this.dive(c?.dive ?? null, dt);
  }

  /** Dựng sẵn hình của các chiêu này rồi giấu đi, để bước vẽ thử lúc vào màn biên dịch trước, lần đầu ra chiêu khỏi khựng. */
  prime(attacks: readonly AttackDef[]): void {
    const at = { x: 0, z: 0 }; const has = (k: 'pills' | 'viper' | 'balloons' | 'dive') => attacks.some((a) => a[k]);
    if (has('pills')) { this.pill([0, 1, 2].map(() => ({ at, fly: 0, fuse: 1 }))); this.pill([]); }
    if (has('viper')) { this.viper({ at, yaw: 0, trail: [at, at] }); this.viper(null); }
    if (has('balloons')) { this.drift([{ at, sad: true }], at); this.drift([], at); }
    if (has('dive')) { this.dive({ phase: 'prowl', at, next: 1, early: false }, 0); this.dive(null, 0); }
  }

  private flat(g: THREE.BufferGeometry, color: number): THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 3; m.visible = false; this.object.add(m); return m; }

  private pill(list: readonly { at: Vec2; fly: number; fuse: number }[]): void {
    while (this.pills.length < list.length) {
      const o = new THREE.Group(); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.13, 26, 18), this.ember); cap.castShadow = true; o.add(cap); const wick = new THREE.Mesh(taperTube([v3(0, 0.11, 0), v3(0.03, 0.2, 0.01), v3(-0.02, 0.28, 0)], () => 0.012, 10, 6), this.ember); o.add(wick);
      const map = tex.glow(); const spark = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xffb040, transparent: true, opacity: map ? 1 : 0.15, depthWrite: false, blending: THREE.AdditiveBlending, ...(map ? { map } : {}) })); spark.position.y = 0.3; o.add(spark); this.object.add(o);
      const disc = new THREE.CircleGeometry(PILL_BLAST, 48); disc.rotateX(-Math.PI / 2); this.pills.push({ o, spark, ring: this.flat(ringGeo(PILL_BLAST, 0.07), 0xff4020), fill: this.flat(disc, 0xff5020) });
    }
    this.pills.forEach((p, i) => {
      const q = list[i]; p.o.visible = p.ring.visible = p.fill.visible = !!q; if (!q) return;
      const air = Math.max(0, q.fly) / 0.55; const k = Math.min(1, 1 - q.fuse / PILL_FUSE); p.o.position.set(q.at.x, 0.14 + 4 * air * (1 - air) * 1.2 + air * 0.8, q.at.z); p.o.rotation.set(this.t * 5 * air, i, 0.2); p.o.scale.setScalar(1.25 * (1 + 0.12 * k * Math.sin(this.t * 40))); p.spark.scale.setScalar(0.3 + 0.25 * Math.abs(Math.sin(this.t * 23 + i)) + 0.4 * k);
      p.ring.position.set(q.at.x, 0.055, q.at.z); p.fill.position.set(q.at.x, 0.045, q.at.z); p.ring.material.opacity = 0.4 + 0.5 * k; p.fill.scale.setScalar(Math.max(0.02, k)); p.fill.material.opacity = 0.32;
    });
    this.ember.emissive.setHex(0xd03008).multiplyScalar(0.7 + 0.5 * Math.abs(Math.sin(this.t * 14)));
  }

  private viper(s: { at: Vec2; yaw: number; trail: Vec2[] } | null): void {
    if (s && !this.snake) {
      const g = new THREE.SphereGeometry(1, 16, 12); const n = Math.round(VIPER_LENGTH / 0.25) * 2; const m = new THREE.MeshStandardMaterial({ color: 0x120e18, roughness: 0.3, metalness: 0.2, emissive: 0x1a0820 }); this.snake = new THREE.InstancedMesh(g, m, n); this.snake.frustumCulled = false; this.snake.castShadow = true; this.object.add(this.snake, this.skull);
      const h = new THREE.SphereGeometry(0.2, 26, 18); h.scale(0.85, 0.6, 1.25); const head = new THREE.Mesh(h, m); head.castShadow = true; this.skull.add(head); const lit = new THREE.MeshBasicMaterial({ color: 0xffc030 }); for (const x of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 9), lit); e.position.set(x * 0.1, 0.06, 0.14); this.skull.add(e); }
      const grin = new THREE.Mesh(taperTube([v3(-0.13, 0.02, 0.13), v3(-0.07, -0.04, 0.22), v3(0, -0.055, 0.245), v3(0.07, -0.04, 0.22), v3(0.13, 0.02, 0.13)], () => 0.014, 20, 7), lit); this.skull.add(grin);
    }
    if (!this.snake) return;
    this.snake.visible = this.skull.visible = !!s; if (!s) return;
    this.skull.position.set(s.at.x, 0.24 + 0.03 * Math.sin(this.t * 8), s.at.z); this.skull.rotation.y = s.yaw;
    const path = [s.at, ...s.trail]; const n = this.snake.count; for (let i = 0; i < n; i++) { const a = path[i >> 1]; const c = path[(i >> 1) + 1]; const k = (i % 2) / 2; const on = !!a && !!c; const r = 0.17 * (1 - 0.72 * (i / n)) * (1 + 0.05 * Math.sin(i * 1.7)); const o = this.slot; o.position.set(on ? a.x + (c.x - a.x) * k : 0, on ? r * 0.8 : -5, on ? a.z + (c.z - a.z) * k : 0); o.rotation.set(0, 0, 0); o.scale.set(r, r * 0.85, r); o.updateMatrix(); this.snake.setMatrixAt(i, o.matrix); } this.snake.instanceMatrix.needsUpdate = true;
  }

  private drift(list: readonly { at: Vec2; sad: boolean }[], me: Vec2): void {
    if (list.length && !this.bag.length) for (let i = 0; i < 8; i++) { const b = balloon(i === 0, COLORS[i % 5]); this.object.add(b.object); this.bag.push(b); this.bagRing.push(this.flat(ringGeo(0.6, 0.06), 0xff9080)); }
    this.bag.forEach((b) => { b.object.visible = false; }); this.bagRing.forEach((r) => { r.visible = false; }); let k = 1;
    for (const q of list) { const i = q.sad ? 0 : k++; const b = this.bag[i]; const r = this.bagRing[i]; if (!b || !r) continue; b.object.visible = r.visible = true; b.object.position.set(q.at.x, 1.55 + 0.08 * Math.sin(this.t * 2.1 + i * 1.7), q.at.z); b.object.rotation.set(0.06 * Math.sin(this.t * 1.6 + i), Math.atan2(me.x - q.at.x, me.z - q.at.z), 0.08 * Math.sin(this.t * 1.9 + i * 2)); b.object.scale.setScalar(1.15); b.tail.rotation.x = 0.25 * Math.sin(this.t * 3 + i); r.position.set(q.at.x, 0.05, q.at.z); r.material.opacity = 0.3; }
  }

  private dive(d: { phase: 'prowl' | 'rise'; at: Vec2; next: number; early: boolean } | null, dt: number): void {
    if (d && !this.wake.length) this.wake = [0, 1, 2, 3].map(() => this.flat(ringGeo(1, 0.09), 0xa8d8e0));
    this.burst = d?.phase === 'rise' ? Math.min(1, this.burst + dt * 6) : 0;
    this.wake.forEach((m, i) => { m.visible = !!d; if (!d) return; const k = (this.t * (d.phase === 'rise' ? 1.6 : 0.8) + i / 4) % 1; m.position.set(d.at.x, 0.06, d.at.z); m.scale.setScalar(0.2 + k * (d.phase === 'rise' ? 1.5 : 0.95)); m.material.color.setHex(d.phase === 'rise' ? (d.early ? 0xff5040 : 0xfff0a0) : 0xa8d8e0); m.material.opacity = (1 - k) * (d.phase === 'rise' ? 1 : 0.7); });
  }

  dispose(): void { this.object.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.Sprite) { if (o instanceof THREE.Mesh) o.geometry.dispose(); for (const m of [o.material].flat()) { (m as THREE.MeshBasicMaterial).map?.dispose(); (m as THREE.Material).dispose(); } } }); this.snake?.dispose(); this.ember.dispose(); }
}
