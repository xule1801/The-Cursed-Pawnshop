import { ROI_LIEU } from '../data/weapons';
import { dist, type Vec2 } from './types';

export type RoosterEvent =
  | { type: 'swing' } | { type: 'roosterPlaced' } | { type: 'roosterTaken' } | { type: 'roosterFell' }
  | { type: 'venomWarn' } | { type: 'venomSpray' } | { type: 'venomHit' }
  | { type: 'catCame' } | { type: 'snakeOut' } | { type: 'snakeKilled'; at: Vec2 } | { type: 'success' } | { type: 'fail' };

export const ROOSTER_TIME = 60;
export const CAT_AT = 16;
/** Gà mổ một mình thì từng này giây mới vỡ tượng; có mèo cào cùng thì nhanh gấp đôi. */
export const PECK_TIME = 32;
export const PLACE_RANGE = 1.6;
export const PICK_RANGE = 1.2;
export const VENOM_RADIUS = 1.9;
export const VENOM_WARN = 1.3;
const VENOM_EVERY = 6;
export const VENOM_COST = 3;
const SNAKE_EVERY = 5;
const SNAKE_SPEED = 1.1;
const SNAKE_MAX = 3;

/** Rồng hổ tranh hùng: thả gà trống lên tượng cho nó mổ, bế gà ra trước khi nọc phun, quất rắn con bò tới. */
export class RoosterRitual {
  timeLeft = ROOSTER_TIME;
  /** Tượng nứt được bao nhiêu, 0–1. */
  crack = 0;
  rooster: 'carried' | 'pecking' | 'down' = 'carried';
  roosterAt: Vec2;
  cat = false;
  venom: number | null = null;
  snakes: { pos: Vec2; yaw: number }[] = [];
  private nextVenom = VENOM_EVERY;
  private nextSnake = SNAKE_EVERY;
  private whipCd = 0;
  private done = false;

  /** front: chỗ đứng trước bệ tượng. spread: nửa kích thước vùng gà có thể rơi và rắn bò ra. */
  constructor(readonly front: Vec2, private spread: Vec2, private rng: () => number) { this.roosterAt = { ...front }; }

  get left(): number { return Math.max(0, 1 - this.crack); }

  step(dt: number, i: { player: Vec2; facing: number; interact: boolean; attack: boolean }): RoosterEvent[] {
    if (this.done) return [];
    const out: RoosterEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (!this.cat && this.timeLeft <= ROOSTER_TIME - CAT_AT) { this.cat = true; out.push({ type: 'catCame' }); }
    if (i.interact) this.handle(i.player, out);
    if (this.rooster === 'carried') this.roosterAt = { ...i.player };
    if (this.rooster === 'pecking') this.crack += (dt / PECK_TIME) * (this.cat ? 2 : 1);
    this.spray(dt, i.player, out);
    this.crawl(dt, i, out);
    if (this.crack >= 1) { this.crack = 1; this.done = true; out.push({ type: 'success' }); }
    else if (this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private handle(p: Vec2, out: RoosterEvent[]): void {
    if (this.rooster === 'down') {
      if (dist(p, this.roosterAt) <= PICK_RANGE) { this.rooster = 'carried'; out.push({ type: 'roosterTaken' }); }
    } else if (dist(p, this.front) <= PLACE_RANGE) {
      const place = this.rooster === 'carried';
      this.rooster = place ? 'pecking' : 'carried';
      if (place) this.roosterAt = { ...this.front };
      out.push({ type: place ? 'roosterPlaced' : 'roosterTaken' });
    }
  }

  private fall(out: RoosterEvent[]): void {
    this.rooster = 'down';
    this.roosterAt = {
      x: this.front.x + (this.rng() * 2 - 1) * this.spread.x,
      z: this.front.z + (0.45 + this.rng() * 0.55) * this.spread.z,
    };
    out.push({ type: 'roosterFell' });
  }

  private spray(dt: number, p: Vec2, out: RoosterEvent[]): void {
    if (this.venom === null) {
      if ((this.nextVenom -= dt) <= 0) { this.venom = VENOM_WARN; out.push({ type: 'venomWarn' }); }
      return;
    }
    if ((this.venom -= dt) > 0) return;
    this.venom = null;
    this.nextVenom = VENOM_EVERY;
    out.push({ type: 'venomSpray' });
    const hit = dist(p, this.front) <= VENOM_RADIUS;
    if (hit) { this.timeLeft = Math.max(0, this.timeLeft - VENOM_COST); out.push({ type: 'venomHit' }); }
    if (this.rooster === 'pecking' || (hit && this.rooster === 'carried')) this.fall(out);
  }

  private crawl(dt: number, i: { player: Vec2; facing: number; attack: boolean }, out: RoosterEvent[]): void {
    if ((this.nextSnake -= dt) <= 0) {
      this.nextSnake = SNAKE_EVERY;
      if (this.snakes.length < SNAKE_MAX) {
        const side = this.rng() < 0.5 ? -1 : 1;
        this.snakes.push({ pos: { x: this.front.x + side * this.spread.x, z: this.front.z + this.rng() * this.spread.z }, yaw: 0 });
        out.push({ type: 'snakeOut' });
      }
    }
    this.whipCd = Math.max(0, this.whipCd - dt);
    if (i.attack && this.whipCd <= 0) {
      this.whipCd = ROI_LIEU.interval;
      out.push({ type: 'swing' });
      this.snakes = this.snakes.filter((s) => {
        const d = dist(i.player, s.pos);
        const cos = d < 0.7 ? 1 : ((s.pos.x - i.player.x) * Math.sin(i.facing) + (s.pos.z - i.player.z) * Math.cos(i.facing)) / d;
        if (d > ROI_LIEU.range || cos < Math.cos(ROI_LIEU.halfAngle)) return true;
        out.push({ type: 'snakeKilled', at: s.pos });
        return false;
      });
    }
    // Rắn con chỉ nhắm vào gà; gà đang được bế thì chúng bò theo người.
    const to = this.roosterAt;
    this.snakes = this.snakes.filter((s) => {
      const d = dist(s.pos, to);
      s.yaw = Math.atan2(to.x - s.pos.x, to.z - s.pos.z);
      if (d > 0.45) {
        const k = Math.min(SNAKE_SPEED * dt, d) / d;
        s.pos.x += (to.x - s.pos.x) * k;
        s.pos.z += (to.z - s.pos.z) * k;
        return true;
      }
      if (this.rooster !== 'pecking') return true;
      this.fall(out);
      return false;
    });
  }
}
