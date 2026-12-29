import { dist, type Vec2 } from './types';

export type RootEvent =
  | { type: 'rootGrip'; index: number } | { type: 'rootSlip'; index: number } | { type: 'melonCry'; index: number; left: number } | { type: 'rootOut'; index: number; count: number }
  | { type: 'dogWarn'; at: Vec2 } | { type: 'dogLand'; at: Vec2 } | { type: 'dogBite' } | { type: 'success' } | { type: 'fail' };

export const ROOT_TIME = 95;
export const ROOTS_NEED = 3;
/** Rễ dài từng này mét mới lên hết. */
export const ROOT_LEN = 2.4;
export const ROOT_REACH = 1.05;
/** Dây căng trong khoảng này thì rễ chịu lên; quá SNAP là dưa khóc. */
export const TAUT = { low: 0.25, high: 1.15 } as const;
export const DOG_RADIUS = 1;
export const DOG_WARN = 1.25;
/** Tay nắm dây thì chỉ lùi được chậm thế này. */
export const DRAG_WALK = 1.5;
const RATE = 0.6;
const SLIP = 0.3;
const CRIES = 4;
const BITE_FINE = 4;
const DOG_REST = [3.4, 5.6] as const;

/** Nắm gốc dây dưa mà lùi: vừa đủ căng thì rễ lên êm, giật mạnh thì dưa khóc gọi chó. Đủ ba rễ là xong. */
export class RootRitual {
  timeLeft = ROOT_TIME;
  out: number[];
  done: boolean[];
  /** Gốc đang nắm, hoặc -1. */
  grip = -1;
  tension = 0;
  cries = CRIES;
  dogAt: Vec2;
  leap: { at: Vec2; from: Vec2; left: number } | null = null;
  private dogIn = 3;
  private over = false;

  constructor(readonly plants: Vec2[], dog: Vec2, private rng: () => number) {
    this.out = plants.map(() => 0);
    this.done = plants.map(() => false);
    this.dogAt = { ...dog };
  }

  get count(): number { return this.done.filter(Boolean).length; }
  /** Gốc còn rễ đang đứng cạnh, hoặc -1. */
  plant(p: Vec2): number { return this.plants.findIndex((q, i) => !this.done[i] && dist(q, p) <= ROOT_REACH); }

  step(dt: number, { player, interact }: { player: Vec2; interact: boolean }): RootEvent[] {
    if (this.over) return [];
    const out: RootEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.haul(dt, player, interact, out);
    this.prowl(dt, player, out);
    if (this.count >= ROOTS_NEED) { this.over = true; out.push({ type: 'success' }); } else if (this.cries <= 0 || this.timeLeft <= 0) { this.over = true; out.push({ type: 'fail' }); }
    return out;
  }

  private haul(dt: number, p: Vec2, interact: boolean, out: RootEvent[]): void {
    this.out = this.out.map((v, i) => (i === this.grip || this.done[i] ? v : Math.max(0, v - SLIP * dt)));
    if (!interact) { if (this.grip >= 0) { out.push({ type: 'rootSlip', index: this.grip }); this.grip = -1; } this.tension = 0; return; }
    if (this.grip < 0) {
      const n = this.plant(p);
      if (n < 0) return;
      this.grip = n;
      out.push({ type: 'rootGrip', index: n });
    }
    const n = this.grip;
    this.tension = Math.max(0, dist(p, this.plants[n]!) - ROOT_REACH - this.out[n]!);
    if (this.tension > TAUT.high) {
      this.out[n] = this.out[n]! * 0.3;
      this.grip = -1;
      this.tension = 0;
      this.dogIn = 0;
      out.push({ type: 'melonCry', index: n, left: --this.cries });
      return;
    }
    if (this.tension < TAUT.low) return;
    if ((this.out[n]! += RATE * dt) < ROOT_LEN) return;
    this.done[n] = true;
    this.grip = -1;
    this.tension = 0;
    out.push({ type: 'rootOut', index: n, count: this.count });
  }

  private prowl(dt: number, p: Vec2, out: RootEvent[]): void {
    if (!this.leap) {
      if ((this.dogIn -= dt) > 0) return;
      this.leap = { at: { ...p }, from: { ...this.dogAt }, left: DOG_WARN };
      out.push({ type: 'dogWarn', at: { ...p } });
      return;
    }
    if ((this.leap.left -= dt) > 0) return;
    const { at } = this.leap;
    this.leap = null;
    this.dogAt = { ...at };
    this.dogIn = DOG_REST[0] + (DOG_REST[1] - DOG_REST[0]) * this.rng();
    out.push({ type: 'dogLand', at });
    if (dist(at, p) > DOG_RADIUS) return;
    this.timeLeft = Math.max(0, this.timeLeft - BITE_FINE);
    if (this.grip >= 0) { out.push({ type: 'rootSlip', index: this.grip }); this.grip = -1; this.tension = 0; }
    out.push({ type: 'dogBite' });
  }
}
