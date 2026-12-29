import { dist, type Vec2 } from './types';

export type RollEvent =
  | { type: 'guIn'; index: number; count: number } | { type: 'guFull' } | { type: 'guBite' } | { type: 'jarCrack'; left: number; by: 'wall' | 'rong' }
  | { type: 'rushWarn' } | { type: 'rushGo' } | { type: 'rushHit' } | { type: 'success' } | { type: 'fail' };

export const ROLL_TIME = 100;
export const GU_NEED = 7;
export const JAR_R = 0.42;
export const GOAL_REACH = 1.05;
export const RUSH_WARN = 1.6;
export const RUSH_HALF = 0.7;
/** Hồng Long phóng hết đường trong từng này giây. */
export const RUSH_TIME = 0.7;
const BODY = 0.35;
const DRAG = 1.1;
const SWALLOW = 0.8;
/** Va mạnh hơn từng này mét mỗi giây thì vại nứt. */
const HARD = 3.6;
const CRACKS = 3;
const GU_TOUCH = 0.45;
const FINE = 3;
const RUSH_REST = [6.5, 9] as const;

export interface RollArea { minX: number; maxX: number; minZ: number; maxZ: number }

/** Bỏ trứng luộc vào đấu cổ vại làm mồi, đẩy cái vại lăn khắp sân cho nó nuốt đủ bảy con cổ, rồi lăn về chân Tố Tố. Đẩy mạnh quá mà sầm vào tường, hay để Hồng Long húc, là vại nứt. */
export class RollRitual {
  timeLeft = ROLL_TIME;
  jar: Vec2;
  speed: Vec2 = { x: 0, z: 0 };
  gu: { at: Vec2; home: Vec2; taken: boolean; rest: number }[];
  state: 'catch' | 'home' = 'catch';
  cracks = CRACKS;
  /** warn > 0: đang báo đường; sau đó là đang phóng, far đi từ 0 tới 1. */
  rush: { from: Vec2; yaw: number; warn: number; far: number; length: number; hit: boolean; bumped: boolean } | null = null;
  private t = 0;
  private rushIn = 7;
  private last: Vec2 | null = null;
  private done = false;

  constructor(jar: Vec2, gu: Vec2[], readonly goal: Vec2, private box: RollArea, private rng: () => number) {
    this.jar = { ...jar };
    this.gu = gu.map((at) => ({ at: { ...at }, home: { ...at }, taken: false, rest: 0 }));
  }

  get count(): number { return this.gu.filter((g) => g.taken).length; }
  /** Điểm này nằm trong đường Hồng Long sắp phóng. */
  inRush(p: Vec2, pad = 0): boolean { const r = this.rush; return !!r && Math.abs((p.x - r.from.x) * Math.cos(r.yaw) - (p.z - r.from.z) * Math.sin(r.yaw)) <= RUSH_HALF + pad; }

  step(dt: number, { player }: { player: Vec2 }): RollEvent[] {
    if (this.done) return [];
    const out: RollEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.t += dt;
    this.push(dt, player, out);
    this.hop(dt, player, out);
    this.charge(dt, player, out);
    this.last = { ...player };
    if (this.state === 'catch' && this.count >= GU_NEED) { this.state = 'home'; out.push({ type: 'guFull' }); }
    if (this.state === 'home' && dist(this.jar, this.goal) <= GOAL_REACH) { this.done = true; out.push({ type: 'success' }); } else if (this.cracks <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private push(dt: number, p: Vec2, out: RollEvent[]): void {
    const d = dist(p, this.jar);
    if (d < JAR_R + BODY && d > 1e-6) {
      const nx = (this.jar.x - p.x) / d; const nz = (this.jar.z - p.z) / d;
      this.jar = { x: p.x + nx * (JAR_R + BODY), z: p.z + nz * (JAR_R + BODY) };
      const shove = this.last ? Math.max(0, ((p.x - this.last.x) * nx + (p.z - this.last.z) * nz) / dt) : 0;
      const now = this.speed.x * nx + this.speed.z * nz; const want = Math.max(now, Math.min(6, shove * 1.05));
      this.speed.x += (want - now) * nx; this.speed.z += (want - now) * nz;
    }
    const slow = Math.exp(-DRAG * dt);
    this.speed = { x: this.speed.x * slow, z: this.speed.z * slow };
    this.jar = { x: this.jar.x + this.speed.x * dt, z: this.jar.z + this.speed.z * dt };
    for (const [k, lo, hi] of [['x', this.box.minX, this.box.maxX], ['z', this.box.minZ, this.box.maxZ]] as const) {
      if (this.jar[k] >= lo && this.jar[k] <= hi) continue;
      const v = Math.abs(this.speed[k]);
      this.jar[k] = Math.min(hi, Math.max(lo, this.jar[k]));
      this.speed[k] *= -0.5;
      if (v > HARD) out.push({ type: 'jarCrack', left: --this.cracks, by: 'wall' });
    }
  }

  private hop(dt: number, p: Vec2, out: RollEvent[]): void {
    this.gu.forEach((g, i) => {
      if (g.taken) return;
      const a = this.t * 0.7 + i * 1.9;
      g.at = { x: g.home.x + Math.sin(a) * 0.45, z: g.home.z + Math.cos(a * 1.3) * 0.45 };
      g.rest = Math.max(0, g.rest - dt);
      if (dist(g.at, this.jar) <= SWALLOW) { g.taken = true; out.push({ type: 'guIn', index: i, count: this.count }); return; }
      if (g.rest > 0 || dist(g.at, p) > GU_TOUCH) return;
      g.rest = 4;
      this.timeLeft = Math.max(0, this.timeLeft - FINE);
      out.push({ type: 'guBite' });
    });
  }

  private charge(dt: number, p: Vec2, out: RollEvent[]): void {
    const r = this.rush;
    if (!r) {
      if ((this.rushIn -= dt) > 0) return;
      // Phóng ngang sân, nhắm vào cái vại
      const side = this.rng() < 0.5 ? -1 : 1; const from = { x: side * 7, z: (this.box.minZ + this.box.maxZ) / 2 + (this.rng() - 0.5) * 6 };
      this.rush = { from, yaw: Math.atan2(this.jar.x - from.x, this.jar.z - from.z), warn: RUSH_WARN, far: 0, length: 14, hit: false, bumped: false };
      out.push({ type: 'rushWarn' });
      return;
    }
    if (r.warn > 0) { if ((r.warn -= dt) <= 0) out.push({ type: 'rushGo' }); return; }
    r.far = Math.min(1, r.far + dt / RUSH_TIME);
    const passed = (q: Vec2) => (q.x - r.from.x) * Math.sin(r.yaw) + (q.z - r.from.z) * Math.cos(r.yaw) <= r.far * r.length;
    if (!r.bumped && this.inRush(this.jar) && passed(this.jar)) { r.bumped = true; this.speed = { x: Math.sin(r.yaw) * 3, z: Math.cos(r.yaw) * 3 }; out.push({ type: 'jarCrack', left: --this.cracks, by: 'rong' }); }
    if (!r.hit && this.inRush(p, -0.1) && passed(p)) { r.hit = true; this.timeLeft = Math.max(0, this.timeLeft - FINE); out.push({ type: 'rushHit' }); }
    if (r.far < 1) return;
    this.rush = null;
    this.rushIn = RUSH_REST[0] + (RUSH_REST[1] - RUSH_REST[0]) * this.rng();
  }
}
