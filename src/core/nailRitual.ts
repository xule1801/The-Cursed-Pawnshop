import { dist, type Vec2 } from './types';

export type NailEvent =
  | { type: 'nailPulled'; index: number } | { type: 'nailSealed'; index: number } | { type: 'nailBack'; index: number } | { type: 'nailDriven'; index: number }
  | { type: 'brickWarn' } | { type: 'brickHit' } | { type: 'brickMissed'; at: Vec2 }
  | { type: 'dollRush'; from: Vec2 } | { type: 'dollSwatted'; at: Vec2 } | { type: 'success' } | { type: 'fail' };

export const NAIL_TIME = 75;
export const NAIL_RANGE = 1.9;
export const PULL_TIME = 2;
export const POUR_TIME = 2.4;
export const BRICK_WARN = 0.95;
export const BRICK_RADIUS = 1.1;
export const DOLL_REACH = 1.9;
const NAILS = 3;
const BRICK_EVERY = 1.6;
const DAZE = 1.2;
const HIT_COST = 3;
const DOLL_SPEED = 3.6;
const DOLL_REST = 0.4;
const SWAT_CD = 0.5;

/** Ba khóa hồn đinh đóng trên cỗ quan tài nhỏ: giữ phím nhổ từng cây, rót nước bùa vào lỗ, vừa làm vừa né gạch và chặn búp bê bùn. */
export class NailRitual {
  timeLeft = NAIL_TIME;
  nails: ('in' | 'open' | 'sealed')[] = Array.from({ length: NAILS }, () => 'in');
  /** Cây đang nhổ đã lên bao nhiêu phần. */
  pull = 0;
  /** Số giây còn lại để rót nước vào lỗ đinh vừa nhổ. */
  pour: number | null = null;
  brick: { at: Vec2; left: number } | null = null;
  /** Búp bê đang chạy tới quan tài. */
  doll: { pos: Vec2 } | null = null;
  /** Choáng vì gạch, không làm được gì. */
  daze = 0;
  private nextBrick = 0.9;
  private rest: number | null = null;
  private swatCd = 0;
  private held = true;
  private done = false;

  constructor(readonly coffin: Vec2, private posts: Vec2[], private rng: () => number) {}

  /** Cây đinh đang tới lượt. */
  get index(): number { return this.nails.findIndex((n) => n !== 'sealed'); }
  get sealed(): number { return this.nails.filter((n) => n === 'sealed').length; }

  step(dt: number, i: { player: Vec2; attack: boolean; interact: boolean }): NailEvent[] {
    if (this.done) return [];
    const out: NailEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.daze = Math.max(0, this.daze - dt);
    this.swatCd = Math.max(0, this.swatCd - dt);
    const tap = i.attack && !this.held;
    this.held = i.attack;
    this.stepBrick(dt, i.player, out);
    if (this.stepDoll(dt, i.player, tap, out)) return this.clock(out);
    this.stepNail(dt, i, out);
    return this.done ? out : this.clock(out);
  }

  private stepBrick(dt: number, player: Vec2, out: NailEvent[]): void {
    if (!this.brick) {
      if ((this.nextBrick -= dt) > 0 || dist(player, this.coffin) > 6) return;
      this.brick = { at: { ...player }, left: BRICK_WARN };
      out.push({ type: 'brickWarn' });
      return;
    }
    if ((this.brick.left -= dt) > 0) return;
    const { at } = this.brick;
    this.brick = null;
    this.nextBrick = BRICK_EVERY * (0.7 + 0.6 * this.rng());
    if (dist(player, at) > BRICK_RADIUS) { out.push({ type: 'brickMissed', at }); return; }
    this.daze = DAZE;
    this.pull = 0;
    this.timeLeft = Math.max(0, this.timeLeft - HIT_COST);
    out.push({ type: 'brickHit' });
  }

  /** Trả về true nếu lần nhấn này đã dùng để quật búp bê. */
  private stepDoll(dt: number, player: Vec2, tap: boolean, out: NailEvent[]): boolean {
    if (this.rest !== null && (this.rest -= dt) <= 0) {
      this.rest = null;
      this.doll = { pos: { ...this.posts[Math.min(this.posts.length - 1, Math.floor(this.rng() * this.posts.length))]! } };
      out.push({ type: 'dollRush', from: { ...this.doll.pos } });
    }
    if (!this.doll) return false;
    const { pos } = this.doll;
    if (tap && this.swatCd <= 0 && this.daze <= 0) {
      this.swatCd = SWAT_CD;
      if (dist(player, pos) <= DOLL_REACH) { this.doll = null; out.push({ type: 'dollSwatted', at: { ...pos } }); return true; }
    }
    const d = dist(pos, this.coffin);
    const go = DOLL_SPEED * dt;
    if (d > 0.45 + go) {
      pos.x += ((this.coffin.x - pos.x) * go) / d;
      pos.z += ((this.coffin.z - pos.z) * go) / d;
      return false;
    }
    // Chạm được quan tài: đóng lại cây đinh vừa nhổ
    this.doll = null;
    const last = this.nails.lastIndexOf('sealed');
    if (last < 0) return false;
    if (this.pour !== null) { this.nails[this.index] = 'in'; this.pour = null; }
    this.nails[last] = 'in';
    this.pull = 0;
    out.push({ type: 'nailDriven', index: last });
    return false;
  }

  private stepNail(dt: number, i: { player: Vec2; attack: boolean; interact: boolean }, out: NailEvent[]): void {
    const n = this.index;
    const near = dist(i.player, this.coffin) <= NAIL_RANGE;
    if (this.pour !== null) {
      if (i.interact && near && this.daze <= 0) {
        this.pour = null;
        this.nails[n] = 'sealed';
        out.push({ type: 'nailSealed', index: n });
        if (this.sealed === NAILS) { this.done = true; out.push({ type: 'success' }); return; }
        this.rest = DOLL_REST;
      } else if ((this.pour -= dt) <= 0) {
        this.pour = null;
        this.nails[n] = 'in';
        out.push({ type: 'nailBack', index: n });
      }
      return;
    }
    if (this.daze > 0 || !near || !i.attack) { this.pull = Math.max(0, this.pull - dt * 0.5); return; }
    this.pull = Math.min(1, this.pull + dt / PULL_TIME);
    if (this.pull < 1) return;
    this.pull = 0;
    this.pour = POUR_TIME;
    this.nails[n] = 'open';
    out.push({ type: 'nailPulled', index: n });
  }

  private clock(out: NailEvent[]): NailEvent[] {
    if (this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }
}
