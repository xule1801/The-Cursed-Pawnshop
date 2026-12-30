import { dist, type Vec2 } from './types';

export type GrainEvent =
  | { type: 'incensed'; index: number } | { type: 'grainUp' } | { type: 'grainSpill'; left: number } | { type: 'grainChoke'; index: number }
  | { type: 'ghostFed'; index: number; count: number } | { type: 'handsWarn' } | { type: 'handsGrab' } | { type: 'success' } | { type: 'fail' };

export const GRAIN_TIME = 95;
export const GHOSTS = 6;
export const GHOST_REACH = 1.3;
export const CART_REACH = 1.4;
export const HANDS_RADIUS = 0.95;
const HOLD = { incense: 1.1, load: 0.6, feed: 0.55 };
/** Một gánh đủ cho hai con ma. */
export const LOAD = 2;
/** Gánh chòng chành khi đổi vận tốc, khi chạy; đi đều thì lặng dần. */
const SWAY = { jerk: 0.62, run: 1.1, calm: 0.34, limit: 3.5, grab: 1 };
const HANDS = { every: 4.6, warn: 1.15 };
const LIVES = 4;
const FINE = 2;

export interface StarvedGhost { at: Vec2; state: 'hungry' | 'calm' | 'fed'; hold: number }

/** Gánh thóc trả cho làng Thanh Giang: thắp hương cho bụng ma đói xẹp xuống, rồi gánh thóc đi cho đều chân, đừng để đổ. */
export class GrainRitual {
  timeLeft = GRAIN_TIME;
  ghosts: StarvedGhost[];
  /** Số phần thóc còn trên gánh. */
  load = 0;
  loading = 0;
  /** Gánh nghiêng tới đâu, đủ 1 là đổ. */
  sway = 0;
  lives = LIVES;
  /** Đám tay sắp thò lên khỏi đất. */
  hands: { at: Vec2; left: number; total: number } | null = null;
  private nextHands = HANDS.every;
  private prior: Vec2 | null = null;
  private vel: Vec2 = { x: 0, z: 0 };
  private choke = 0;
  private done = false;

  constructor(ghosts: Vec2[], readonly cart: Vec2, private rng: () => number) {
    this.ghosts = ghosts.map((at) => ({ at: { ...at }, state: 'hungry', hold: 0 }));
  }

  get count(): number { return this.ghosts.filter((g) => g.state === 'fed').length; }
  /** Con ma còn đói gần nhất trong tầm với, hoặc -1. */
  near(p: Vec2): number {
    let best = -1; let d0 = GHOST_REACH;
    this.ghosts.forEach((g, i) => { const d = dist(g.at, p); if (g.state !== 'fed' && d <= d0) { best = i; d0 = d; } });
    return best;
  }

  step(dt: number, { player, interact }: { player: Vec2; interact: boolean }): GrainEvent[] {
    if (this.done) return [];
    const out: GrainEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.choke = Math.max(0, this.choke - dt);
    this.balance(dt, player);
    this.reach(dt, player, out);
    if (this.load > 0 && this.sway >= 1) this.spill(out);
    this.tend(dt, player, interact, out);
    if (this.count >= this.ghosts.length) { this.done = true; out.push({ type: 'success' }); } else if (this.lives <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private balance(dt: number, p: Vec2): void {
    const raw = this.prior ? { x: (p.x - this.prior.x) / dt, z: (p.z - this.prior.z) / dt } : { x: 0, z: 0 };
    this.prior = { ...p };
    const gap = Math.hypot(raw.x - this.vel.x, raw.z - this.vel.z);
    const k = Math.min(1, dt * 7);
    this.vel = { x: this.vel.x + (raw.x - this.vel.x) * k, z: this.vel.z + (raw.z - this.vel.z) * k };
    if (!this.load) { this.sway = 0; return; }
    const speed = Math.hypot(this.vel.x, this.vel.z);
    this.sway = Math.max(0, this.sway + (gap * SWAY.jerk + (speed > SWAY.limit ? SWAY.run : 0) - SWAY.calm) * dt);
  }

  private reach(dt: number, p: Vec2, out: GrainEvent[]): void {
    if (!this.hands) {
      if ((this.nextHands -= dt) > 0) return;
      this.hands = { at: { ...p }, left: HANDS.warn, total: HANDS.warn };
      this.nextHands = HANDS.every * (0.85 + 0.3 * this.rng());
      out.push({ type: 'handsWarn' });
      return;
    }
    if ((this.hands.left -= dt) > 0) return;
    const hit = dist(p, this.hands.at) <= HANDS_RADIUS;
    this.hands = null;
    if (!hit) return;
    out.push({ type: 'handsGrab' });
    if (this.load) this.sway += SWAY.grab;
    this.timeLeft = Math.max(0, this.timeLeft - FINE);
  }

  private spill(out: GrainEvent[]): void {
    this.load = 0;
    this.sway = 0;
    out.push({ type: 'grainSpill', left: --this.lives });
  }

  private tend(dt: number, p: Vec2, hold: boolean, out: GrainEvent[]): void {
    const n = this.near(p);
    this.ghosts.forEach((g, i) => { if (i !== n || !hold) g.hold = Math.max(0, g.hold - dt); });
    const atCart = hold && !this.load && dist(p, this.cart) <= CART_REACH;
    this.loading = atCart ? this.loading + dt : 0;
    if (atCart) {
      if (this.loading < HOLD.load) return;
      this.loading = 0; this.load = LOAD; this.sway = 0;
      out.push({ type: 'grainUp' });
      return;
    }
    if (!hold || n < 0) return;
    const g = this.ghosts[n]!;
    if (g.state === 'hungry') {
      if (this.load && !g.hold && this.choke <= 0) { this.choke = 3; out.push({ type: 'grainChoke', index: n }); }
      if ((g.hold += dt) < HOLD.incense) return;
      g.state = 'calm'; g.hold = 0;
      out.push({ type: 'incensed', index: n });
      return;
    }
    if (!this.load || (g.hold += dt) < HOLD.feed) return;
    g.state = 'fed'; g.hold = 0; this.load--;
    out.push({ type: 'ghostFed', index: n, count: this.count });
  }
}
