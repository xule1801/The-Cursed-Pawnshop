import { dist, type Vec2 } from './types';

export type UnwindEvent =
  | { type: 'turned'; index: number } | { type: 'woundMore'; index: number } | { type: 'trunkFree'; index: number; count: number }
  | { type: 'girlHug'; left: number } | { type: 'girlGone' } | { type: 'success' } | { type: 'fail' };

export const UNWIND_TIME = 95;
export const TRUNKS = 5;
export const WIND_REACH = 2.5;
export const GIRL_REACH = 1.9;
const GIRLS = { count: 2, speed: 2.1, touch: 0.6, away: 6.5, hug: 4, out: 5.5 };
const LIVES = 4;
const HALF = Math.PI;

export interface WoundTrunk { at: Vec2; /** Phải đi theo chiều này để gỡ: 1 là góc tăng dần. */ dir: 1 | -1; /** Còn quấn bao nhiêu radian. */ left: number; total: number; free: boolean }

/** Gỡ chỉ đỏ: mỗi thân chuối quấn một đoạn, đi vòng quanh đúng chiều thì chỉ tuột ra, ngược chiều thì quấn thêm. */
export class UnwindRitual {
  timeLeft = UNWIND_TIME;
  trunks: WoundTrunk[];
  /** Bóng cô gái; away là còn bao lâu mới hiện lại. */
  girls: { at: Vec2; away: number }[];
  lives = LIVES;
  /** Đang đứng quanh thân số mấy, hoặc -1. */
  active = -1;
  private angle = 0;
  private mile = 0;
  private done = false;

  constructor(trunks: Vec2[], private rng: () => number) {
    this.trunks = trunks.map((at) => { const total = (1.9 + 0.9 * rng()) * Math.PI * 2; return { at: { ...at }, dir: rng() < 0.5 ? -1 : 1, left: total, total, free: false }; });
    this.girls = Array.from({ length: GIRLS.count }, (_, i) => ({ at: { x: 0, z: -5 }, away: 3 + i * 3 }));
  }

  /** Đang đi ngược chiều, chỉ quấn thêm. */
  get tangled(): boolean { return this.active >= 0 && this.mile < -0.12; }
  get count(): number { return this.trunks.filter((t) => t.free).length; }

  step(dt: number, { player, facing, attack }: { player: Vec2; facing: number; attack: boolean }): UnwindEvent[] {
    if (this.done) return [];
    const out: UnwindEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.wind(player, out);
    this.haunt(dt, player, facing, attack, out);
    if (this.count >= this.trunks.length) { this.done = true; out.push({ type: 'success' }); } else if (this.lives <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private wind(p: Vec2, out: UnwindEvent[]): void {
    let best = -1; let d0 = WIND_REACH;
    this.trunks.forEach((t, i) => { const d = dist(t.at, p); if (!t.free && d <= d0 && d > 0.1) { best = i; d0 = d; } });
    if (best < 0) { this.active = -1; return; }
    const t = this.trunks[best]!;
    const a = Math.atan2(p.x - t.at.x, p.z - t.at.z);
    if (best !== this.active) { this.active = best; this.angle = a; this.mile = 0; return; }
    const turn = Math.atan2(Math.sin(a - this.angle), Math.cos(a - this.angle)) * t.dir;
    this.angle = a;
    const was = t.left;
    t.left = Math.min(t.total + HALF, t.left - turn);
    this.mile += was - t.left;
    if (t.left <= 0) { t.left = 0; t.free = true; this.active = -1; out.push({ type: 'trunkFree', index: best, count: this.count }); return; }
    if (this.mile >= HALF) { this.mile = 0; out.push({ type: 'turned', index: best }); }
    if (this.mile <= -HALF / 2) { this.mile = 0; out.push({ type: 'woundMore', index: best }); }
  }

  private haunt(dt: number, p: Vec2, facing: number, whip: boolean, out: UnwindEvent[]): void {
    for (const g of this.girls) {
      if (g.away > 0) {
        if ((g.away -= dt) > 0) continue;
        const a = this.rng() * Math.PI * 2;
        g.away = 0;
        g.at = { x: p.x + Math.sin(a) * GIRLS.out, z: p.z + Math.cos(a) * GIRLS.out };
      }
      const dx = g.at.x - p.x; const dz = g.at.z - p.z; const d = Math.hypot(dx, dz) || 1e-6;
      if (whip && d <= GIRL_REACH && (d < 0.5 || (dx * Math.sin(facing) + dz * Math.cos(facing)) / d > 0.5)) { g.away = GIRLS.away; out.push({ type: 'girlGone' }); continue; }
      if (d <= GIRLS.touch) { g.away = GIRLS.hug; out.push({ type: 'girlHug', left: --this.lives }); continue; }
      const k = Math.min(1, (GIRLS.speed * dt) / d);
      g.at = { x: g.at.x - dx * k, z: g.at.z - dz * k };
    }
  }
}
