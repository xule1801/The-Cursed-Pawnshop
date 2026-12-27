import { dist, type Vec2 } from './types';

export type SaltEvent =
  | { type: 'eelRise'; index: number } | { type: 'feint'; index: number } | { type: 'salted'; at: Vec2; count: number } | { type: 'saltWasted' }
  | { type: 'cageRammed'; index: number; left: number } | { type: 'skinDry'; at: Vec2 } | { type: 'eelLashed'; at: Vec2 } | { type: 'skinWet' } | { type: 'success' } | { type: 'fail' };

export const SALT_TIME = 75;
export const SALT_RANGE = 2.1;
export const SALT_NEED = 5;
export const CAGES_LOST = 3;
export const RISE_TIME = 1.6;
const RISE_LAST = 1.15;
const THROW_CD = 1.1;
const CREEP = 3;
const FEINT = 0.35;
const PAUSE = 0.4;
const DRY_TIME = 3.6;
const LASHES = 4;
const LASH_EVERY = 0.3;

/** Lươn mặt người bò dưới nền tới từng lồng cừu. Theo vệt nhớt mà chạy, nó ngóc đầu lên thì rắc muối; da khô thì quất. */
export class SaltRitual {
  timeLeft = SALT_TIME;
  state: 'creep' | 'pause' | 'rise' | 'dry' = 'creep';
  /** Lồng nó đang nhắm. */
  at: number;
  pos: Vec2;
  rise = 0;
  salts = 0;
  /** Số roi đã quất trúng lúc da khô. */
  lashes = 0;
  broken = 0;
  /** Chờ bốc nắm muối khác. */
  handful = 0;
  /** Chỗ vừa bò qua, để vẽ vệt nhớt. */
  trail: Vec2[] = [];
  private pause = 0;
  private fake = false;
  private faked = true;
  private dry = 0;
  private lash = 0;
  private held = true;
  private done = false;

  constructor(readonly spots: Vec2[], private rng: () => number) {
    this.at = 0;
    this.pos = { x: spots.reduce((a, s) => a + s.x, 0) / spots.length, z: spots.reduce((a, s) => a + s.z, 0) / spots.length };
    this.next(-1);
  }

  get riseTotal(): number { return RISE_TIME + ((RISE_LAST - RISE_TIME) * Math.min(this.salts, SALT_NEED - 1)) / (SALT_NEED - 1); }

  private next(from: number): void {
    const n = this.spots.length;
    const i = Math.min(n - 1, Math.floor(this.rng() * n));
    this.at = i === from ? (i + 1) % n : i;
    this.state = 'creep';
    // Không giả vờ hai lần liền
    this.fake = !this.faked && this.rng() < FEINT;
    this.faked = this.fake;
  }

  step(dt: number, i: { player: Vec2; attack: boolean }): SaltEvent[] {
    if (this.done) return [];
    const out: SaltEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.handful = Math.max(0, this.handful - dt);
    this.lash = Math.max(0, this.lash - dt);
    const tap = i.attack && !this.held;
    this.held = i.attack;
    const near = dist(i.player, this.pos) <= SALT_RANGE;
    if (this.state === 'dry') {
      if (tap && near && this.lash <= 0) {
        this.lash = LASH_EVERY;
        this.lashes++;
        out.push({ type: 'eelLashed', at: { ...this.pos } });
        if (this.lashes >= LASHES) { this.done = true; out.push({ type: 'success' }); return out; }
      }
      if ((this.dry -= dt) <= 0) { this.salts = SALT_NEED - 1; this.lashes = 0; out.push({ type: 'skinWet' }); this.next(this.at); }
      return this.clock(out);
    }
    if (tap && this.handful <= 0) {
      this.handful = THROW_CD;
      if (this.state === 'rise' && near) {
        this.salts++;
        out.push({ type: 'salted', at: { ...this.pos }, count: this.salts });
        if (this.salts >= SALT_NEED) { this.state = 'dry'; this.dry = DRY_TIME; this.lashes = 0; this.lash = 0.25; out.push({ type: 'skinDry', at: { ...this.pos } }); }
        else this.next(this.at);
        return this.clock(out);
      }
      out.push({ type: 'saltWasted' });
    }
    if (this.state === 'creep') this.creep(dt);
    else if (this.state === 'pause') {
      if ((this.pause -= dt) > 0) return this.clock(out);
      if (this.fake) { out.push({ type: 'feint', index: this.at }); this.next(this.at); }
      else { this.state = 'rise'; this.rise = this.riseTotal; out.push({ type: 'eelRise', index: this.at }); }
    } else if ((this.rise -= dt) <= 0) {
      this.broken++;
      out.push({ type: 'cageRammed', index: this.at, left: CAGES_LOST - this.broken });
      if (this.broken >= CAGES_LOST) { this.done = true; out.push({ type: 'fail' }); return out; }
      this.next(this.at);
    }
    return this.clock(out);
  }

  private creep(dt: number): void {
    const to = this.spots[this.at]!;
    const d = dist(this.pos, to);
    const go = (CREEP + this.salts * 0.15) * dt;
    const last = this.trail.at(-1);
    if (!last || dist(last, this.pos) > 0.3) { this.trail.push({ ...this.pos }); if (this.trail.length > 14) this.trail.shift(); }
    if (d <= go) { this.pos = { ...to }; this.state = 'pause'; this.pause = PAUSE; return; }
    this.pos = { x: this.pos.x + ((to.x - this.pos.x) * go) / d, z: this.pos.z + ((to.z - this.pos.z) * go) / d };
  }

  private clock(out: SaltEvent[]): SaltEvent[] {
    if (this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }
}
