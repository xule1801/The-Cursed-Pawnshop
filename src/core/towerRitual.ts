import { dist, type Vec2 } from './types';

export type TowerEvent =
  | { type: 'stoneUp'; index: number } | { type: 'floorSet'; count: number } | { type: 'floorWrong' } | { type: 'loachHit' } | { type: 'loachBite'; left: number }
  | { type: 'success' } | { type: 'fail' };

export const TOWER_TIME = 95;
export const FLOORS = 5;
export const STONE_REACH = 1;
export const BASE_REACH = 1.3;
export const LOACH_REACH = 1.9;
/** Bê đá thì bước chậm thế này, chậm hơn con chạch. */
export const CARRY_WALK = 1.9;
const SPEED = 2.2;
const HASTE = 0.1;
const TOUCH = 0.55;
const DAZE = { hit: 4.2, bite: 2.4 };
const LIVES = 4;
const FINE = 2;

/** Con chạch bùn bơi dưới sàn đuổi theo người. Quất cho nó choáng rồi bê từng tầng đá về giữa nhà, tầng to xếp trước, đủ năm tầng thì tháp trấn xuống. */
export class TowerRitual {
  timeLeft = TOWER_TIME;
  /** Xếp theo cỡ, số 0 là tầng to nhất. */
  stones: { at: Vec2; home: Vec2; set: boolean }[];
  /** Tầng đang bê, hoặc -1. */
  carry = -1;
  pos: Vec2;
  daze = 1.6;
  lives = LIVES;
  private done = false;

  constructor(stones: Vec2[], readonly base: Vec2, from: Vec2, private rng: () => number) {
    this.stones = stones.map((at) => ({ at: { ...at }, home: { ...at }, set: false }));
    this.pos = { ...from };
  }

  get count(): number { return this.stones.filter((s) => s.set).length; }
  /** Tầng đá với tới được, hoặc -1. */
  stone(p: Vec2): number {
    let best = -1; let near = STONE_REACH;
    this.stones.forEach((s, i) => { const d = dist(s.at, p); if (!s.set && i !== this.carry && d <= near) { best = i; near = d; } });
    return best;
  }

  step(dt: number, { player, interact, attack }: { player: Vec2; interact: boolean; attack: boolean }): TowerEvent[] {
    if (this.done) return [];
    const out: TowerEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (interact) this.lift(player, out);
    if (this.carry >= 0) this.stones[this.carry]!.at = { ...player };
    this.swim(dt, player, attack && this.carry < 0, out);
    if (this.count >= FLOORS) { this.done = true; out.push({ type: 'success' }); } else if (this.lives <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private lift(p: Vec2, out: TowerEvent[]): void {
    if (this.carry < 0) {
      const n = this.stone(p);
      if (n >= 0) { this.carry = n; out.push({ type: 'stoneUp', index: n }); }
      return;
    }
    if (dist(p, this.base) > BASE_REACH) return;
    const s = this.stones[this.carry]!;
    if (this.carry === this.count) { s.set = true; s.at = { ...this.base }; out.push({ type: 'floorSet', count: this.count }); } else { s.at = { ...s.home }; this.timeLeft = Math.max(0, this.timeLeft - FINE); out.push({ type: 'floorWrong' }); }
    this.carry = -1;
  }

  private swim(dt: number, p: Vec2, whip: boolean, out: TowerEvent[]): void {
    const d = dist(p, this.pos);
    if (whip && this.daze <= 0 && d <= LOACH_REACH) { this.daze = DAZE.hit; this.shove(p, 1.2); out.push({ type: 'loachHit' }); return; }
    if (this.daze > 0) { this.daze = Math.max(0, this.daze - dt); return; }
    if (d > TOUCH) {
      const k = Math.min(1, ((SPEED + HASTE * this.count) * dt) / d);
      this.pos = { x: this.pos.x + (p.x - this.pos.x) * k, z: this.pos.z + (p.z - this.pos.z) * k };
      return;
    }
    this.lives--;
    this.timeLeft = Math.max(0, this.timeLeft - FINE);
    this.daze = DAZE.bite;
    if (this.carry >= 0) { const a = this.rng() * Math.PI * 2; this.stones[this.carry]!.at = { x: p.x + Math.sin(a) * 0.4, z: p.z + Math.cos(a) * 0.4 }; this.carry = -1; }
    this.shove(p, 1.6);
    out.push({ type: 'loachBite', left: this.lives });
  }
  /** Dạt ra xa người, nhưng không ra khỏi gian nhà. */
  private shove(p: Vec2, by: number): void {
    const d = dist(p, this.pos) || 1; const at = { x: this.pos.x + ((this.pos.x - p.x) / d) * by, z: this.pos.z + ((this.pos.z - p.z) / d) * by };
    if (Math.abs(at.x - this.base.x) < 5 && Math.abs(at.z - this.base.z) < 4.6) this.pos = at;
  }
}
