import { dist, type Vec2 } from './types';

export type BindEvent =
  | { type: 'loop'; count: number } | { type: 'spitWarn'; at: Vec2 } | { type: 'spat'; at: Vec2; hit: boolean }
  | { type: 'jerkWarn' } | { type: 'braced' } | { type: 'jerked'; loops: number } | { type: 'bound' } | { type: 'success' } | { type: 'fail' };

export const BIND_TIME = 75;
export const BIND_NEED = 3;
/** Đứng trong khoảng này thì dây mới căng mà quấn. */
export const NEAR_ROPE = 1.5;
export const FAR_ROPE = 4.6;
export const SPIT_WARN = 1.1;
export const SPIT_RADIUS = 0.7;
export const JERK_WARN = 1.1;
export const SOUL_REACH = 1.5;
const SPIT_LOSS = 0.5;
const JERK_LOSS = 1.25;
const SLACK_LOSS = 0.15;
const NEXT_SPIT = [2.6, 3.8] as const;
const NEXT_JERK = [7, 8.6] as const;
const TAU = Math.PI * 2;

/** Cầm đầu dây thòng lọng của A Hương chạy vòng quanh con nhện cho tới khi nó bị trói, rồi thả hồn về xác. */
export class BindRitual {
  timeLeft = BIND_TIME;
  state: 'wind' | 'soul' = 'wind';
  /** Góc đã quấn, dấu là chiều. */
  turn = 0;
  blob: { at: Vec2; left: number } | null = null;
  jerk: { left: number } | null = null;
  private angle: number | null = null;
  private rate = 0;
  private told = 0;
  private spitIn: number;
  private jerkIn: number;
  private done = false;

  constructor(readonly center: Vec2, private rng: () => number) {
    this.spitIn = this.between(NEXT_SPIT);
    this.jerkIn = this.between(NEXT_JERK);
  }

  private between([a, b]: readonly [number, number]): number { return a + (b - a) * this.rng(); }
  get loops(): number { return Math.abs(this.turn) / TAU; }
  taut(p: Vec2): boolean { const d = dist(p, this.center); return d >= NEAR_ROPE && d <= FAR_ROPE; }
  private unwind(loops: number): void {
    this.turn = Math.sign(this.turn) * Math.max(0, Math.abs(this.turn) - loops * TAU);
    this.told = Math.min(this.told, Math.floor(this.loops));
  }

  step(dt: number, { player, interact }: { player: Vec2; interact: boolean }): BindEvent[] {
    if (this.done) return [];
    const out: BindEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.state === 'soul') {
      if (interact && dist(player, this.center) <= SOUL_REACH) { this.done = true; out.push({ type: 'success' }); return out; }
    } else {
      this.wind(dt, player);
      this.spider(dt, player, interact, out);
      const n = Math.floor(this.loops + 1e-9);
      if (n > this.told) { this.told = n; out.push({ type: 'loop', count: n }); }
      if (n >= BIND_NEED) { this.state = 'soul'; this.blob = null; this.jerk = null; out.push({ type: 'bound' }); }
    }
    if (this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private wind(dt: number, p: Vec2): void {
    const a = Math.atan2(p.x - this.center.x, p.z - this.center.z);
    const d = this.angle === null ? 0 : Math.atan2(Math.sin(a - this.angle), Math.cos(a - this.angle));
    this.angle = a;
    this.rate += (d / dt - this.rate) * Math.min(1, dt * 6);
    if (this.taut(p)) this.turn += d;
    else this.unwind(SLACK_LOSS * dt);
    this.told = Math.min(this.told, Math.ceil(this.loops));
  }

  private spider(dt: number, p: Vec2, interact: boolean, out: BindEvent[]): void {
    if (this.blob && (this.blob.left -= dt) <= 0) {
      const { at } = this.blob;
      const hit = dist(at, p) <= SPIT_RADIUS;
      this.blob = null;
      if (hit) this.unwind(SPIT_LOSS);
      out.push({ type: 'spat', at, hit });
    }
    if (!this.blob && (this.spitIn -= dt) <= 0) {
      this.spitIn = this.between(NEXT_SPIT);
      // Nhổ đón đầu: chỗ người chạy sẽ tới, giữ nguyên khoảng cách
      const r = dist(p, this.center);
      const a = this.angle! + this.rate * SPIT_WARN;
      const at = { x: this.center.x + Math.sin(a) * r, z: this.center.z + Math.cos(a) * r };
      this.blob = { at, left: SPIT_WARN };
      out.push({ type: 'spitWarn', at });
    }
    if (this.jerk) {
      if (interact) { this.jerk = null; out.push({ type: 'braced' }); }
      else if ((this.jerk.left -= dt) <= 0) { this.jerk = null; this.unwind(JERK_LOSS); out.push({ type: 'jerked', loops: this.loops }); }
    } else if ((this.jerkIn -= dt) <= 0) {
      this.jerkIn = this.between(NEXT_JERK);
      this.jerk = { left: JERK_WARN };
      out.push({ type: 'jerkWarn' });
    }
  }
}
