import { ROI_LIEU } from '../data/weapons';
import { dist, type Vec2 } from './types';

export interface Thrall { pos: Vec2; home: Vec2; yaw: number; awake: boolean; moving: boolean; grab: number }
export const GRAB_TIME = 0.9;
export const GRAB_DAMAGE = 5;
const REACH = 0.95;
const SPEED = 1.45;

/** Người bị Phật mẫu mê: lao vào ôm chặt người chơi. Quất một roi là tỉnh. */
export class Thralls {
  readonly list: Thrall[];
  constructor(at: Vec2[], private move: (from: Vec2, d: Vec2) => Vec2) {
    this.list = at.map((p) => ({ pos: { ...p }, home: { ...p }, yaw: 0, awake: false, moving: false, grab: 0 }));
  }

  /** Trả về chỉ số những người vừa ôm trúng. */
  step(dt: number, player: Vec2): number[] {
    const hit: number[] = [];
    this.list.forEach((t, i) => {
      const to = t.awake ? t.home : player;
      const d = dist(t.pos, to);
      const stop = t.awake ? 0.15 : REACH * 0.8;
      t.moving = d > stop;
      if (d > 0.05) t.yaw = Math.atan2(to.x - t.pos.x, to.z - t.pos.z);
      if (t.moving) {
        const k = Math.min(SPEED * dt, d - stop) / d;
        t.pos = this.move(t.pos, { x: (to.x - t.pos.x) * k, z: (to.z - t.pos.z) * k });
      }
      if (t.awake || d > REACH) { t.grab = 0; return; }
      t.grab += dt;
      if (t.grab >= GRAB_TIME) { t.grab = 0; hit.push(i); }
    });
    return hit;
  }

  /** Quất roi: ai nằm trong tầm và trước mặt thì tỉnh. */
  strike(from: Vec2, facing: number): number[] {
    const woken: number[] = [];
    this.list.forEach((t, i) => {
      const d = dist(from, t.pos);
      if (t.awake || d > ROI_LIEU.range) return;
      const cos = d < 0.2 ? 1 : ((t.pos.x - from.x) * Math.sin(facing) + (t.pos.z - from.z) * Math.cos(facing)) / d;
      if (cos < Math.cos(ROI_LIEU.halfAngle)) return;
      t.awake = true;
      t.grab = 0;
      woken.push(i);
    });
    return woken;
  }

  enchant(): void { for (const t of this.list) t.awake = false; }
}
