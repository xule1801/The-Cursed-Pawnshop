import { dist, type Vec2 } from './types';

export type FogEvent =
  | { type: 'glassClear'; chair: number; blank: boolean } | { type: 'faceCaught'; count: number; chair: number } | { type: 'customerHit'; left: number; chair: number }
  | { type: 'seatSwap' }
  | { type: 'success' } | { type: 'fail' };

export const FOG_TIME = 75;
/** Số lần phải bắt đúng, số lần được quất nhầm khách. */
export const CATCHES = 3;
export const HITS_WRONG = 3;
export const CHAIR_REACH = 1.3;
/** Lau từng này giây thì gương trong. */
export const WIPE_GLASS = 0.7;
/** Cô ta ngồi yên một ghế từng này giây; đã lộ thì còn nán lại thêm một chút. */
export const SEAT_STAY = 12;
export const SEEN_STAY = 3;
const SWING_CD = 0.5;

/** Năm người khách ngồi trước năm tấm gương mờ sương hồng, một người là cô ta. Lau gương: ai trong gương không có mặt thì quất. */
export class FogRitual {
  timeLeft = FOG_TIME;
  real: number;
  /** Mỗi tấm gương còn trong bao nhiêu giây, và đã lau được bao nhiêu. */
  clear: number[];
  rub: number[];
  caught = 0;
  wrongs = HITS_WRONG;
  stay = SEAT_STAY;
  private cd = 0;
  private done = false;

  constructor(readonly chairs: Vec2[], private rng: () => number) {
    this.clear = chairs.map(() => 0);
    this.rub = chairs.map(() => 0);
    this.real = Math.floor(rng() * chairs.length) % chairs.length;
  }

  /** Ghế gần nhất trong tầm tay, hoặc -1. */
  chair(p: Vec2): number {
    let best = -1; let d = CHAIR_REACH;
    this.chairs.forEach((c, i) => { const q = dist(c, p); if (q <= d) { best = i; d = q; } });
    return best;
  }

  step(dt: number, { player, interact, attack }: { player: Vec2; interact: boolean; attack: boolean }): FogEvent[] {
    if (this.done) return [];
    const out: FogEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.cd = Math.max(0, this.cd - dt);
    this.clear = this.clear.map((c) => Math.max(0, c - dt));
    const n = this.chair(player);
    if (attack && n >= 0 && this.cd <= 0) this.strike(n, out);
    else if (interact && n >= 0 && this.clear[n]! <= 0 && (this.rub[n]! += dt) >= WIPE_GLASS) {
      this.rub[n] = 0;
      this.clear[n] = this.stay + 1;
      const blank = n === this.real;
      if (blank) this.stay = Math.max(this.stay, SEEN_STAY);
      out.push({ type: 'glassClear', chair: n, blank });
    }
    if ((this.stay -= dt) <= 0) { this.swap(); out.push({ type: 'seatSwap' }); }
    if (this.caught >= CATCHES) { this.done = true; out.push({ type: 'success' }); } else if (this.wrongs <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private strike(n: number, out: FogEvent[]): void {
    this.cd = SWING_CD;
    if (n !== this.real) { out.push({ type: 'customerHit', left: --this.wrongs, chair: n }); return; }
    out.push({ type: 'faceCaught', count: ++this.caught, chair: n });
    this.swap();
  }

  /** Cô ta đổi ghế, sương phủ lại hết gương. */
  private swap(): void {
    this.real = (this.real + 1 + (Math.floor(this.rng() * (this.chairs.length - 1)) % (this.chairs.length - 1))) % this.chairs.length;
    this.clear = this.chairs.map(() => 0);
    this.rub = this.chairs.map(() => 0);
    this.stay = SEAT_STAY;
  }
}
