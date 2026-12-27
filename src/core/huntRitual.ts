import { dist, type Vec2 } from './types';

export type HuntEvent =
  | { type: 'snakeMoved' } | { type: 'snakeHid' } | { type: 'ashWasted' } | { type: 'ashThrown' } | { type: 'snakeCaught' } | { type: 'snakeStabbed'; at: Vec2 }
  | { type: 'strikeWarn' } | { type: 'strikeHit' } | { type: 'strikeMissed'; at: Vec2 } | { type: 'success' } | { type: 'fail' };

export const HUNT_TIME = 60;
export const STABS = 3;
export const ASH_RANGE = 1.5;
export const STAB_RANGE = 1.9;
export const CAUGHT_TIME = 3;
export const STRIKE_WARN = 1;
export const STRIKE_RADIUS = 1.3;
const HIDE_TIME = 6;
const SPEED = [3.6, 4.3, 5];
const ASH_CD = 0.8;
const WASTE_COST = 2;
const STRIKE_COST = 4;

/** Săn rắn con: nó trườn từ chỗ nấp này sang chỗ nấp khác. Rắc tro nhang đúng chỗ thì nó lộ ra, đâm đủ ba nhát là xong. */
export class HuntRitual {
  timeLeft = HUNT_TIME;
  stabs = 0;
  state: 'move' | 'hide' | 'caught' = 'move';
  /** Chỗ nấp nó đang ở hoặc đang bò tới. */
  at: number;
  pos: Vec2;
  yaw = 0;
  /** Chỗ nó sắp phóng tới, và số giây còn lại. */
  strikeAt: Vec2 | null = null;
  strikeLeft = 0;
  left = 0;
  private ashCd = 0;
  private done = false;

  constructor(readonly spots: Vec2[], private rng: () => number) {
    this.at = Math.min(spots.length - 1, Math.floor(rng() * spots.length));
    this.pos = { ...spots[this.at]! };
    this.at = this.next();
  }

  /** Chỗ nấp kế tiếp: bỏ chỗ gần nhất, để người chơi không đứng yên mà bắt được. */
  private next(): number {
    const far = this.spots.map((s, n) => ({ n, d: dist(s, this.pos) })).filter((x) => x.n !== this.at).sort((a, b) => a.d - b.d).slice(this.spots.length > 3 ? 1 : 0);
    return far[Math.min(far.length - 1, Math.floor(this.rng() * far.length))]!.n;
  }
  private flee(out: HuntEvent[]): void { this.state = 'move'; this.at = this.next(); this.strikeAt = null; out.push({ type: 'snakeMoved' }); }

  step(dt: number, i: { player: Vec2; interact: boolean; attack: boolean; capture: boolean }): HuntEvent[] {
    if (this.done) return [];
    const out: HuntEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.ashCd = Math.max(0, this.ashCd - dt);
    if (this.state === 'move') this.crawl(dt, out);
    else if (this.state === 'hide') this.lurk(dt, i, out);
    else {
      this.left -= dt;
      if ((i.attack || i.capture) && dist(i.player, this.pos) <= STAB_RANGE) {
        this.stabs++;
        out.push({ type: 'snakeStabbed', at: { ...this.pos } });
        if (this.stabs >= STABS) { this.done = true; out.push({ type: 'success' }); return out; }
        this.flee(out);
      } else if (this.left <= 0) this.flee(out);
    }
    if (this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private crawl(dt: number, out: HuntEvent[]): void {
    const to = this.spots[this.at]!;
    const d = dist(this.pos, to);
    const go = SPEED[this.stabs]! * dt;
    if (d > go) {
      this.yaw = Math.atan2(to.x - this.pos.x, to.z - this.pos.z);
      this.pos = { x: this.pos.x + ((to.x - this.pos.x) * go) / d, z: this.pos.z + ((to.z - this.pos.z) * go) / d };
      return;
    }
    this.pos = { ...to };
    this.state = 'hide';
    this.left = HIDE_TIME;
    out.push({ type: 'snakeHid' });
  }

  private lurk(dt: number, i: { player: Vec2; interact: boolean }, out: HuntEvent[]): void {
    if (i.interact && this.ashCd <= 0) {
      const near = this.spots.map((s, n) => ({ n, d: dist(s, i.player) })).filter((x) => x.d <= ASH_RANGE).sort((a, b) => a.d - b.d)[0];
      if (near) {
        this.ashCd = ASH_CD;
        out.push({ type: 'ashThrown' });
        if (near.n === this.at) {
          this.state = 'caught';
          this.left = CAUGHT_TIME;
          this.strikeAt = null;
          out.push({ type: 'snakeCaught' });
          return;
        }
        this.timeLeft = Math.max(0, this.timeLeft - WASTE_COST);
        out.push({ type: 'ashWasted' });
      }
    }
    if (this.strikeAt) {
      if ((this.strikeLeft -= dt) > 0) return;
      const at = this.strikeAt;
      if (dist(i.player, at) <= STRIKE_RADIUS) { this.timeLeft = Math.max(0, this.timeLeft - STRIKE_COST); out.push({ type: 'strikeHit' }); }
      else out.push({ type: 'strikeMissed', at });
      this.pos = { ...at };
      this.flee(out);
      return;
    }
    if ((this.left -= dt) > 0) return;
    this.strikeAt = { ...i.player };
    this.strikeLeft = STRIKE_WARN;
    out.push({ type: 'strikeWarn' });
  }
}
