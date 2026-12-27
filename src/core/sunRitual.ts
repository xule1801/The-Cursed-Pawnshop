import { dist, type Vec2 } from './types';

export type SunEvent =
  | { type: 'handWarn'; at: Vec2 } | { type: 'handHit' } | { type: 'handMissed'; at: Vec2 } | { type: 'success' } | { type: 'fail' };

export const SUN_TIME = 40;
export const SUN_NEED = 13;
export const SUN_RADIUS = 1.3;
export const HAND_RADIUS = 1.05;
export const HAND_WARN = 1.1;
const HAND_EVERY = 3.4;
export const HAND_COST = 2;

/** Nghi thức phơi nắng: bưng đất mộ chôn đồng tiền, đứng trong vệt nắng đang trôi, né những bàn tay đói. */
export class SunRitual {
  timeLeft = SUN_TIME;
  progress = 0;
  sun: Vec2;
  inSun = false;
  hand: { at: Vec2; left: number } | null = null;
  private next = HAND_EVERY;
  private t = 0;
  private done = false;

  constructor(private center: Vec2, private spread: Vec2) { this.sun = { ...center }; }

  step(dt: number, player: Vec2): SunEvent[] {
    if (this.done) return [];
    const out: SunEvent[] = [];
    this.t += dt;
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.sun = {
      x: this.center.x + this.spread.x * Math.sin(this.t * 0.42),
      z: this.center.z + this.spread.z * Math.sin(this.t * 0.31),
    };
    this.inSun = dist(player, this.sun) <= SUN_RADIUS;
    if (this.inSun) this.progress = Math.min(SUN_NEED, this.progress + dt);
    if (this.hand) {
      this.hand.left -= dt;
      if (this.hand.left <= 0) {
        const { at } = this.hand;
        this.hand = null;
        this.next = HAND_EVERY;
        if (dist(player, at) <= HAND_RADIUS) {
          this.progress = Math.max(0, this.progress - HAND_COST);
          out.push({ type: 'handHit' });
        } else out.push({ type: 'handMissed', at });
      }
    } else if ((this.next -= dt) <= 0) {
      this.hand = { at: { ...player }, left: HAND_WARN };
      out.push({ type: 'handWarn', at: this.hand.at });
    }
    if (this.progress >= SUN_NEED) { this.done = true; out.push({ type: 'success' }); }
    else if (this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }
}
