import { dist, type Vec2 } from './types';

export type HeadEvent =
  | { type: 'headAim'; exit: number } | { type: 'headDash' } | { type: 'headSwatted'; at: Vec2 } | { type: 'swatMissed' } | { type: 'bricked'; at: Vec2 } | { type: 'headOut'; exit: number }
  | { type: 'headLashed'; at: Vec2; smoke: number } | { type: 'headUp' } | { type: 'skullLeft'; at: Vec2 } | { type: 'success' } | { type: 'fail' };

export const HEAD_TIME = 65;
export const AIM_TIME = 1.35;
export const SWAT_RANGE = 1.9;
export const LASH_RANGE = 2.1;
export const SEAL_RANGE = 1.9;
const DOWN_TIME = 3;
const SWAT_CD = 0.8;
const LASHES = 9;
const LASH_EVERY = 0.5;
const OUT_COST = 9;
const HOVER_SPEED = 3.2;
const DASH_SPEED = 6.8;

/** Đầu lìa khỏi xác, tìm đường chạy. Chặn ở lối nó nhắm, quật cho rơi, quất tan khói đen rồi dán bùa lên đầu lâu. */
export class HeadRitual {
  timeLeft = HEAD_TIME;
  state: 'hover' | 'aim' | 'dash' | 'down' | 'skull' = 'hover';
  pos: Vec2;
  /** Lối đang nhắm tới. */
  exit = 0;
  aim = 0;
  /** Khói đen đã tan bao nhiêu phần. */
  smoke = 0;
  private wait = 1.8;
  private down = 0;
  private lash = 0;
  private swatCd = 0;
  private goal: Vec2;
  private helped = false;
  private held = true;
  private done = false;

  constructor(readonly exits: Vec2[], private box: { minX: number; maxX: number; minZ: number; maxZ: number }, private rng: () => number) {
    this.pos = { x: (box.minX + box.maxX) / 2, z: (box.minZ + box.maxZ) / 2 };
    this.goal = this.spot();
  }

  private spot(): Vec2 {
    const b = this.box;
    return { x: b.minX + (b.maxX - b.minX) * (0.2 + 0.6 * this.rng()), z: b.minZ + (b.maxZ - b.minZ) * (0.2 + 0.6 * this.rng()) };
  }

  /** Bay tới đích; true khi tới nơi. */
  private fly(to: Vec2, speed: number, dt: number): boolean {
    const d = dist(this.pos, to);
    const go = speed * dt;
    if (d <= go) { this.pos = { ...to }; return true; }
    this.pos = { x: this.pos.x + ((to.x - this.pos.x) * go) / d, z: this.pos.z + ((to.z - this.pos.z) * go) / d };
    return false;
  }

  private hover(): void { this.state = 'hover'; this.wait = 1.3 + this.rng() * 1.1; this.goal = this.spot(); }

  private fall(): void {
    const b = this.box;
    this.pos = { x: Math.min(b.maxX, Math.max(b.minX, this.pos.x)), z: Math.min(b.maxZ, Math.max(b.minZ, this.pos.z)) };
    this.state = 'down';
    this.down = DOWN_TIME;
    this.lash = 0.25;
  }

  step(dt: number, i: { player: Vec2; attack: boolean; capture: boolean; interact: boolean }): HeadEvent[] {
    if (this.done) return [];
    const out: HeadEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.swatCd = Math.max(0, this.swatCd - dt);
    this.lash = Math.max(0, this.lash - dt);
    const near = dist(i.player, this.pos);
    const tap = i.attack && !this.held;
    this.held = i.attack;
    if (this.state === 'hover') {
      if (this.fly(this.goal, HOVER_SPEED, dt)) this.goal = this.spot();
      if ((this.wait -= dt) <= 0) {
        this.state = 'aim';
        this.aim = AIM_TIME;
        this.exit = Math.min(this.exits.length - 1, Math.floor(this.rng() * this.exits.length));
        out.push({ type: 'headAim', exit: this.exit });
      }
    } else if (this.state === 'aim') {
      if ((this.aim -= dt) <= 0) { this.state = 'dash'; out.push({ type: 'headDash' }); }
    } else if (this.state === 'dash') {
      const gone = this.fly(this.exits[this.exit]!, DASH_SPEED, dt);
      if (tap && this.swatCd <= 0) {
        this.swatCd = SWAT_CD;
        if (near <= SWAT_RANGE) { out.push({ type: 'headSwatted', at: { ...this.pos } }); this.fall(); return this.clock(out); }
        out.push({ type: 'swatMissed' });
      }
      if (gone && !this.helped) { this.helped = true; out.push({ type: 'bricked', at: { ...this.pos } }); this.fall(); }
      else if (gone) {
        this.timeLeft = Math.max(0, this.timeLeft - OUT_COST);
        out.push({ type: 'headOut', exit: this.exit });
        this.hover();
      }
    } else if (this.state === 'down') {
      if (i.attack && this.lash <= 0 && near <= LASH_RANGE) {
        this.lash = LASH_EVERY;
        this.smoke = Math.min(1, this.smoke + 1 / LASHES);
        out.push({ type: 'headLashed', at: { ...this.pos }, smoke: this.smoke });
        if (this.smoke > 0.999) { this.state = 'skull'; out.push({ type: 'skullLeft', at: { ...this.pos } }); return this.clock(out); }
      }
      if ((this.down -= dt) <= 0) { out.push({ type: 'headUp' }); this.hover(); }
    } else if ((i.capture || i.interact) && near <= SEAL_RANGE) {
      this.done = true;
      out.push({ type: 'success' });
      return out;
    }
    return this.clock(out);
  }

  private clock(out: HeadEvent[]): HeadEvent[] {
    if (this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }
}
