import { dist, type Vec2 } from './types';

export type WaterEvent =
  | { type: 'scooped' } | { type: 'ladleEmpty' } | { type: 'toss'; at: Vec2 } | { type: 'splashMiss'; at: Vec2 } | { type: 'soakedCat'; count: number; at: Vec2 }
  | { type: 'catTurn'; at: Vec2 } | { type: 'diveWarn'; at: Vec2 } | { type: 'dive'; at: Vec2 } | { type: 'wardBitten'; left: number } | { type: 'success' } | { type: 'fail' };

export const LADLE_TIME = 70;
export const WET_NEED = 7;
export const BITES = 3;
/** Nước rơi cách người từng này mét, sau từng này giây. */
export const THROW_RANGE = 3;
export const FLIGHT = 0.45;
export const SPLASH = 1;
export const VAT_REACH = 1.2;
export const TOSSES = 2;
const TOSS_CD = 0.55;
const RUN = 2.8;
const DIVE = 3;
const HOME = 4.2;
const DIVE_WARN = 1.3;
const DAZE = 1.1;
const TURN = [2.4, 4.4] as const;
const NEXT_DIVE = [12, 14] as const;

/** Mèo dữ chạy vòng trên xà nhà. Nước là thứ duy nhất nó sợ, nhưng nước bay mất gần nửa giây nên phải tạt đón đầu. */
export class WaterRitual {
  timeLeft = LADLE_TIME;
  water = 0;
  wet = 0;
  bites = BITES;
  mode: 'run' | 'warn' | 'dive' | 'daze' | 'home' = 'run';
  cat: Vec2;
  /** Hướng nó đang nhìn. */
  yaw = 0;
  splash: { at: Vec2; left: number } | null = null;
  /** Số giây còn lại của lúc rình hoặc lúc choáng. */
  left = 0;
  private along = 0;
  private dir = 1;
  private readonly total: number;
  private turnIn: number;
  private diveIn: number;
  private cd = 0;
  private dry = false;
  private done = false;

  constructor(readonly track: Vec2[], readonly vats: Vec2[], readonly ward: Vec2, private rng: () => number) {
    this.total = track.reduce((a, p, i) => a + dist(p, track[(i + 1) % track.length]!), 0);
    this.turnIn = this.between(TURN);
    this.diveIn = this.between(NEXT_DIVE);
    this.cat = this.on(0);
  }

  private between([a, b]: readonly [number, number]): number { return a + (b - a) * this.rng(); }
  get hittable(): boolean { return this.mode !== 'daze' && this.mode !== 'home'; }
  /** Điểm nước sẽ rơi nếu tạt ngay bây giờ. */
  aim(p: Vec2, facing: number): Vec2 { return { x: p.x + Math.sin(facing) * THROW_RANGE, z: p.z + Math.cos(facing) * THROW_RANGE }; }
  /** Chỗ mèo sẽ tới lúc nước rơi, nếu nó cứ chạy thẳng. */
  get lead(): Vec2 {
    const m = (this.mode === 'run' ? RUN : this.mode === 'dive' ? DIVE : 0) * FLIGHT;
    return { x: this.cat.x + Math.sin(this.yaw) * m, z: this.cat.z + Math.cos(this.yaw) * m };
  }
  vat(p: Vec2): boolean { return this.vats.some((v) => dist(v, p) <= VAT_REACH); }

  private on(m: number): Vec2 {
    let left = ((m % this.total) + this.total) % this.total;
    for (let i = 0; i < this.track.length; i++) {
      const a = this.track[i]!;
      const b = this.track[(i + 1) % this.track.length]!;
      const d = dist(a, b);
      if (left <= d) return { x: a.x + ((b.x - a.x) * left) / d, z: a.z + ((b.z - a.z) * left) / d };
      left -= d;
    }
    return { ...this.track[0]! };
  }

  step(dt: number, { player, facing, interact, attack }: { player: Vec2; facing: number; interact: boolean; attack: boolean }): WaterEvent[] {
    if (this.done) return [];
    const out: WaterEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.cd = Math.max(0, this.cd - dt);
    this.prowl(dt, out);
    if (this.splash && (this.splash.left -= dt) <= 0) {
      const { at } = this.splash;
      this.splash = null;
      if (this.hittable && dist(at, this.cat) <= SPLASH) {
        out.push({ type: 'soakedCat', count: ++this.wet, at: { ...this.cat } });
        this.mode = 'daze';
        this.left = DAZE;
        this.diveIn = this.between(NEXT_DIVE);
        if (this.wet >= WET_NEED) { this.done = true; out.push({ type: 'success' }); return out; }
      } else out.push({ type: 'splashMiss', at });
    }
    if (interact && this.water < TOSSES && this.vat(player)) { this.water = TOSSES; this.dry = false; out.push({ type: 'scooped' }); }
    if (attack && this.cd <= 0) {
      if (this.water > 0) {
        this.water--;
        this.cd = TOSS_CD;
        const at = this.aim(player, facing);
        this.splash = { at, left: FLIGHT };
        out.push({ type: 'toss', at });
      } else if (!this.dry) { this.dry = true; out.push({ type: 'ladleEmpty' }); }
    }
    if (this.bites <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private go(to: Vec2, speed: number, dt: number): boolean {
    const d = dist(this.cat, to);
    if (d > 1e-6) this.yaw = Math.atan2(to.x - this.cat.x, to.z - this.cat.z);
    if (d <= speed * dt) { this.cat = { ...to }; return true; }
    this.cat = { x: this.cat.x + ((to.x - this.cat.x) / d) * speed * dt, z: this.cat.z + ((to.z - this.cat.z) / d) * speed * dt };
    return false;
  }

  private prowl(dt: number, out: WaterEvent[]): void {
    if (this.mode === 'daze') { if ((this.left -= dt) <= 0) this.mode = 'home'; return; }
    if (this.mode === 'home') { if (this.go(this.on(this.along), HOME, dt)) this.mode = 'run'; return; }
    if (this.mode === 'warn') {
      this.yaw = Math.atan2(this.ward.x - this.cat.x, this.ward.z - this.cat.z);
      if ((this.left -= dt) <= 0) { this.mode = 'dive'; out.push({ type: 'dive', at: { ...this.cat } }); }
      return;
    }
    if (this.mode === 'dive') {
      if (!this.go(this.ward, DIVE, dt)) return;
      this.bites--;
      this.mode = 'home';
      this.diveIn = this.between(NEXT_DIVE);
      out.push({ type: 'wardBitten', left: this.bites });
      return;
    }
    if ((this.turnIn -= dt) <= 0) {
      this.turnIn = this.between(TURN);
      if (this.rng() < 0.5) { this.dir = -this.dir; out.push({ type: 'catTurn', at: { ...this.cat } }); }
    }
    this.along += this.dir * RUN * dt;
    this.go(this.on(this.along), RUN * 1.5, dt);
    if ((this.diveIn -= dt) <= 0) { this.mode = 'warn'; this.left = DIVE_WARN; out.push({ type: 'diveWarn', at: { ...this.cat } }); }
  }
}
