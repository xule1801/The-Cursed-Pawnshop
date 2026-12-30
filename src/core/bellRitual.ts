import { dist, type Vec2 } from './types';

export type BellEvent =
  | { type: 'rung'; heard: number } | { type: 'offbeat' } | { type: 'bodyIn'; index: number; count: number } | { type: 'coughWarn'; at: Vec2 } | { type: 'coughHit'; left: number }
  | { type: 'success' } | { type: 'fail' };

export const BELL_TIME = 95;
export const BODIES = 6;
/** Rung nhanh hơn từng này giây thì loạn nhịp, phải đợi lại từ đầu. */
export const BELL_GAP = 0.85;
export const BELL_HEAR = 4.5;
const HOP = { far: 0.95, stop: 0.75, speed: 3.4 };
const CALM = 2.6;
const SLOT = 1.15;
const COUGH = { first: 4.5, again: 4, warn: 1.1, radius: 1.5 };
const LIVES = 4;

export interface Corpse { at: Vec2; /** Còn nhảy bao xa, theo hướng nào. */ hop: number; yaw: number; calm: number; tickle: number; stored: boolean }

/** Chuông cản thi: đi trước rung đều tay, xác nhảy theo sau, dẫn từng cái về ngăn tủ còn trống. Bỏ quên cái nào thì nó ho. */
export class BellRitual {
  timeLeft = BELL_TIME;
  bodies: Corpse[];
  drawers: { at: Vec2; full: boolean }[];
  clouds: { at: Vec2; radius: number; left: number; total: number }[] = [];
  /** Còn bao lâu nữa mới tới nhịp. */
  wait = 0;
  lives = LIVES;
  private done = false;

  constructor(bodies: Vec2[], drawers: Vec2[], private rng: () => number) {
    this.bodies = bodies.map((at) => ({ at: { ...at }, hop: 0, yaw: Math.atan2(-at.x, 0.01 - at.z), calm: 0, tickle: COUGH.first + 5 * rng(), stored: false }));
    this.drawers = drawers.map((at) => ({ at: { ...at }, full: false }));
  }

  get count(): number { return this.bodies.filter((b) => b.stored).length; }

  step(dt: number, { player, interact }: { player: Vec2; interact: boolean }): BellEvent[] {
    if (this.done) return [];
    const out: BellEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (interact) this.ring(player, out);
    this.wait = Math.max(0, this.wait - dt);
    this.bodies.forEach((b, i) => { if (!b.stored) this.carry(dt, b, i, out); });
    this.breathe(dt, player, out);
    if (this.count >= this.bodies.length) { this.done = true; out.push({ type: 'success' }); } else if (this.lives <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private ring(p: Vec2, out: BellEvent[]): void {
    if (this.wait > 0) { this.wait = BELL_GAP; out.push({ type: 'offbeat' }); return; }
    this.wait = BELL_GAP;
    let heard = 0;
    for (const b of this.bodies) {
      const d = dist(b.at, p);
      if (b.stored || d > BELL_HEAR) continue;
      heard++;
      b.calm = CALM;
      b.yaw = Math.atan2(p.x - b.at.x, p.z - b.at.z);
      b.hop = Math.max(0, Math.min(HOP.far, d - HOP.stop));
    }
    out.push({ type: 'rung', heard });
  }

  private carry(dt: number, b: Corpse, index: number, out: BellEvent[]): void {
    if (b.hop > 0) {
      const move = Math.min(b.hop, HOP.speed * dt);
      b.hop -= move;
      b.at = { x: b.at.x + Math.sin(b.yaw) * move, z: b.at.z + Math.cos(b.yaw) * move };
    }
    const slot = this.drawers.find((d) => !d.full && dist(d.at, b.at) <= SLOT);
    if (slot) { slot.full = b.stored = true; b.hop = 0; b.at = { ...slot.at }; out.push({ type: 'bodyIn', index, count: this.count }); return; }
    if (b.calm > 0) { b.calm = Math.max(0, b.calm - dt); b.tickle = Math.max(b.tickle, COUGH.again * 0.6); return; }
    if ((b.tickle -= dt) > 0) return;
    b.tickle = COUGH.again * (1 + this.rng());
    this.clouds.push({ at: { ...b.at }, radius: COUGH.radius, left: COUGH.warn, total: COUGH.warn });
    out.push({ type: 'coughWarn', at: { ...b.at } });
  }

  private breathe(dt: number, p: Vec2, out: BellEvent[]): void {
    for (const c of this.clouds) if ((c.left -= dt) <= 0 && dist(p, c.at) <= c.radius) out.push({ type: 'coughHit', left: --this.lives });
    this.clouds = this.clouds.filter((c) => c.left > 0);
  }
}
