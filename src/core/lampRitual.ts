import { dist, type Vec2 } from './types';

export type LampEvent = { type: 'lampStab'; count: number; at: Vec2 } | { type: 'lampMiss'; left: number } | { type: 'lampNear' } | { type: 'success' } | { type: 'fail' };
export interface LampArea { minX: number; maxX: number; minZ: number; maxZ: number }

export const LAMP_TIME = 75;
export const LAMP_NEED = 5;
export const LAMP_REACH = 1.2;
const LAMP = { far: 7.5, drift: 0.35, turn: 1.6, away: 4, tap: 0.5 };
const LIVES = 3;

/** Tấm da quấn quanh con dao, trườn dưới làn nước đen, mắt thường không thấy. Đèn công đức gần nó thì lửa vươn cao; sát bên thì lửa hóa xanh, lúc ấy mới đâm. */
export class LampRitual {
  timeLeft = LAMP_TIME;
  count = 0;
  lives = LIVES;
  hide: Vec2;
  private yaw = 0;
  private turn = 0;
  private tap = 0;
  private close = false;
  private over = false;

  constructor(readonly box: LampArea, private rng: () => number, from: Vec2 = { x: (box.minX + box.maxX) / 2, z: (box.minZ + box.maxZ) / 2 }) { this.hide = this.pick(from); }

  /** Lửa đèn vươn tới đâu khi đứng ở p: 0 là leo lét, 1 là ngay trên nó. */
  heat(p: Vec2): number { return Math.max(0, 1 - Math.max(0, dist(p, this.hide) - LAMP_REACH) / LAMP.far); }
  on(p: Vec2): boolean { return dist(p, this.hide) <= LAMP_REACH; }

  step(dt: number, { player, attack }: { player: Vec2; attack: boolean }): LampEvent[] {
    if (this.over) return [];
    const out: LampEvent[] = []; const b = this.box;
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.tap = Math.max(0, this.tap - dt);
    if ((this.turn -= dt) <= 0) { this.turn = LAMP.turn; this.yaw = this.rng() * Math.PI * 2; }
    this.hide = { x: Math.min(b.maxX, Math.max(b.minX, this.hide.x + Math.sin(this.yaw) * LAMP.drift * dt)), z: Math.min(b.maxZ, Math.max(b.minZ, this.hide.z + Math.cos(this.yaw) * LAMP.drift * dt)) };
    const on = this.on(player); if (on && !this.close) out.push({ type: 'lampNear' }); this.close = on;
    if (attack && this.tap <= 0) {
      this.tap = LAMP.tap;
      if (on) { out.push({ type: 'lampStab', count: ++this.count, at: { ...this.hide } }); this.hide = this.pick(player); this.close = false; }
      else out.push({ type: 'lampMiss', left: --this.lives });
    }
    if (this.count >= LAMP_NEED) { this.over = true; out.push({ type: 'success' }); } else if (this.lives <= 0 || this.timeLeft <= 0) { this.over = true; out.push({ type: 'fail' }); }
    return out;
  }

  /** Chỗ trốn mới luôn cách người một quãng. */
  private pick(p: Vec2): Vec2 {
    const b = this.box; let best = { x: b.minX, z: b.minZ };
    for (let i = 0; i < 12; i++) { const q = { x: b.minX + (b.maxX - b.minX) * this.rng(), z: b.minZ + (b.maxZ - b.minZ) * this.rng() }; if (dist(q, p) >= LAMP.away) return q; if (dist(q, p) > dist(best, p)) best = q; }
    for (const q of [{ x: b.maxX, z: b.minZ }, { x: b.minX, z: b.maxZ }, { x: b.maxX, z: b.maxZ }]) if (dist(q, p) > dist(best, p)) best = q;
    return best;
  }
}
