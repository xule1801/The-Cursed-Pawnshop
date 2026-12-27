import { ROI_LIEU } from '../data/weapons';
import { dist, type Vec2 } from './types';

export type HerdEvent =
  | { type: 'swing' } | { type: 'soulHit'; at: Vec2 } | { type: 'soulIn' } | { type: 'soulBack' }
  | { type: 'gustWarn' } | { type: 'gust' } | { type: 'gustHit' } | { type: 'success' } | { type: 'fail' };

export const HERD_TIME = 75;
export const SOULS = 3;
export const URN_RANGE = 0.75;
export const GUST_RADIUS = 2.4;
export const GUST_WARN = 1.2;
const BODY_RANGE = 0.6;
const GUST_EVERY = 7;
const GUST_COST = 3;
const BACK_COST = 6;
const DRIFT = [0.55, 0.65, 0.75];
/** Mỗi roi đẩy hồn đi chừng này mét. */
const PUSH = 0.95;
const PUSH_TIME = 0.35;

/** Khâu hồn vào hũ: hồn bị nhử ra bù nhìn cứ trôi về xác. Đứng phía xác mà quất nó về phía hũ, đủ ba hồn thì đậy nắp. */
export class HerdRitual {
  timeLeft = HERD_TIME;
  caught = 0;
  soul: Vec2;
  /** Số giây tới lúc gió âm bung ra; null là đang lặng. */
  gust: number | null = null;
  private nextGust = GUST_EVERY;
  private push: { x: number; z: number; left: number } | null = null;
  private whipCd = 0;
  private t = 0;
  private done = false;

  constructor(readonly body: Vec2, readonly urn: Vec2, private box: { minX: number; maxX: number; minZ: number; maxZ: number }) { this.soul = this.start(); }

  private start(): Vec2 {
    const d = dist(this.body, this.urn) || 1;
    return { x: this.body.x + ((this.urn.x - this.body.x) / d) * 1.8, z: this.body.z + ((this.urn.z - this.body.z) / d) * 1.8 };
  }

  step(dt: number, i: { player: Vec2; facing: number; attack: boolean }): HerdEvent[] {
    if (this.done) return [];
    const out: HerdEvent[] = [];
    this.t += dt;
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.whipCd = Math.max(0, this.whipCd - dt);
    if (i.attack && this.whipCd <= 0) this.whip(i, out);
    this.drift(dt);
    this.blow(dt, i.player, out);
    if (dist(this.soul, this.urn) <= URN_RANGE) {
      this.caught++;
      out.push({ type: 'soulIn' });
      if (this.caught >= SOULS) { this.done = true; out.push({ type: 'success' }); return out; }
      this.reset();
    } else if (dist(this.soul, this.body) <= BODY_RANGE) {
      this.timeLeft = Math.max(0, this.timeLeft - BACK_COST);
      out.push({ type: 'soulBack' });
      this.reset();
    }
    if (this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private reset(): void { this.soul = this.start(); this.push = null; }

  private whip(i: { player: Vec2; facing: number }, out: HerdEvent[]): void {
    this.whipCd = ROI_LIEU.interval;
    out.push({ type: 'swing' });
    const dx = this.soul.x - i.player.x;
    const dz = this.soul.z - i.player.z;
    const d = Math.hypot(dx, dz);
    if (d > ROI_LIEU.range || d < 1e-3) return;
    if ((dx * Math.sin(i.facing) + dz * Math.cos(i.facing)) / d < Math.cos(ROI_LIEU.halfAngle)) return;
    this.push = { x: dx / d, z: dz / d, left: PUSH_TIME };
    out.push({ type: 'soulHit', at: { ...this.soul } });
  }

  private drift(dt: number): void {
    const p = this.push;
    let vx: number;
    let vz: number;
    if (p) {
      vx = (p.x * PUSH) / PUSH_TIME;
      vz = (p.z * PUSH) / PUSH_TIME;
      if ((p.left -= dt) <= 0) this.push = null;
    } else {
      // Trôi về xác, vừa trôi vừa lảng sang hai bên
      const d = dist(this.soul, this.body) || 1;
      const [x, z] = [(this.body.x - this.soul.x) / d, (this.body.z - this.soul.z) / d];
      const v = DRIFT[this.caught]!;
      const side = Math.sin(this.t * 1.1) * v * 0.8;
      vx = x * v - z * side;
      vz = z * v + x * side;
    }
    const b = this.box;
    this.soul = {
      x: Math.min(b.maxX, Math.max(b.minX, this.soul.x + vx * dt)),
      z: Math.min(b.maxZ, Math.max(b.minZ, this.soul.z + vz * dt)),
    };
  }

  private blow(dt: number, player: Vec2, out: HerdEvent[]): void {
    if (this.gust === null) {
      if ((this.nextGust -= dt) <= 0) { this.gust = GUST_WARN; out.push({ type: 'gustWarn' }); }
      return;
    }
    if ((this.gust -= dt) > 0) return;
    this.gust = null;
    this.nextGust = GUST_EVERY;
    out.push({ type: 'gust' });
    if (dist(player, this.soul) <= GUST_RADIUS) { this.timeLeft = Math.max(0, this.timeLeft - GUST_COST); out.push({ type: 'gustHit' }); }
  }
}
