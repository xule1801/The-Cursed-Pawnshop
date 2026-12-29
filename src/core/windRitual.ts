import { dist, type Vec2 } from './types';

export type WindEvent =
  | { type: 'soulGust'; yaw: number } | { type: 'gustBlow'; yaw: number } | { type: 'gustHeld' } | { type: 'threadBurnt'; left: number }
  | { type: 'roadBlocked'; at: Vec2 } | { type: 'beggarPaid'; count: number } | { type: 'success' } | { type: 'fail' };

export const WIND_TIME = 90;
export const THREADS = 3;
export const SHADE_REACH = 1.6;
export const PAY_REACH = 1.8;
export const GUST_WARN = 1.7;
export const GUST_BLOW = 1.8;
const ROAD_SPEED = 0.75;
const GUST_REST = [3.6, 5.4] as const;
/** Lộ ra gió quá từng này giây thì một sợi chỉ trên nến cháy đứt. */
const BARE = 0.45;
/** Đứng lệch về phía đầu gió ít nhất chừng này (cos góc). */
const WINDWARD = 0.35;
const STOPS = [0.26, 0.54, 0.8];

/** Gà trống ngậm nến dắt hồn đứa bé đi tới Quỷ Môn Quan. Gió phệ hồn nổi thì đứng phía đầu gió mà mở ô che, có ma đói chặn đường thì rải tiền giấy. */
export class WindRitual {
  timeLeft = WIND_TIME;
  at: Vec2;
  yaw = 0;
  threads = THREADS;
  gust: { yaw: number; left: number; blowing: boolean; bare: number } | null = null;
  beggar: { at: Vec2 } | null = null;
  paid = 0;
  /** Đang mở ô. */
  open = false;
  private gone = 0;
  private gustIn = 3;
  private done = false;
  private readonly length: number;

  constructor(readonly road: Vec2[], private rng: () => number) {
    this.at = { ...road[0]! };
    this.length = road.slice(1).reduce((n, p, i) => n + dist(p, road[i]!), 0);
    this.yaw = this.point(0.1).yaw;
  }

  get progress(): number { return this.gone / this.length; }
  /** Chỗ đứng che đúng nhất lúc này. */
  get lee(): Vec2 | null { return this.gust ? { x: this.at.x - Math.sin(this.gust.yaw), z: this.at.z - Math.cos(this.gust.yaw) } : null; }
  shades(p: Vec2): boolean {
    if (!this.gust) return false;
    const d = dist(p, this.at);
    return d > 0.2 && d <= SHADE_REACH && -((p.x - this.at.x) * Math.sin(this.gust.yaw) + (p.z - this.at.z) * Math.cos(this.gust.yaw)) / d >= WINDWARD;
  }
  private point(s: number): { at: Vec2; yaw: number } {
    let left = s;
    for (let i = 1; i < this.road.length; i++) {
      const a = this.road[i - 1]!; const b = this.road[i]!; const d = dist(a, b);
      if (left <= d || i === this.road.length - 1) { const k = Math.min(1, left / d); return { at: { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k }, yaw: Math.atan2(b.x - a.x, b.z - a.z) }; }
      left -= d;
    }
    return { at: { ...this.road[0]! }, yaw: 0 };
  }

  step(dt: number, { player, interact, attack }: { player: Vec2; interact: boolean; attack: boolean }): WindEvent[] {
    if (this.done) return [];
    const out: WindEvent[] = [];
    this.open = interact;
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.beggar && attack && dist(player, this.beggar.at) <= PAY_REACH) { this.beggar = null; out.push({ type: 'beggarPaid', count: ++this.paid }); }
    if (this.gust) this.blow(dt, interact && this.shades(player), out);
    else if ((this.gustIn -= dt) <= 0) {
      this.gust = { yaw: this.rng() * Math.PI * 2, left: GUST_WARN, blowing: false, bare: 0 };
      out.push({ type: 'soulGust', yaw: this.gust.yaw });
    }
    if (!this.gust?.blowing && !this.beggar) this.walk(dt, out);
    if (this.gone >= this.length) { this.done = true; out.push({ type: 'success' }); } else if (this.threads <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private blow(dt: number, shaded: boolean, out: WindEvent[]): void {
    const g = this.gust!;
    if (g.blowing && !shaded) {
      const was = g.bare;
      g.bare += dt;
      if (was < BARE && g.bare >= BARE) out.push({ type: 'threadBurnt', left: --this.threads });
    }
    if ((g.left -= dt) > 0) return;
    if (!g.blowing) { g.blowing = true; g.left = GUST_BLOW; out.push({ type: 'gustBlow', yaw: g.yaw }); return; }
    if (g.bare < BARE) out.push({ type: 'gustHeld' });
    this.gust = null;
    this.gustIn = GUST_REST[0] + (GUST_REST[1] - GUST_REST[0]) * this.rng();
  }

  private walk(dt: number, out: WindEvent[]): void {
    this.gone += ROAD_SPEED * dt;
    const q = this.point(this.gone);
    this.at = q.at;
    this.yaw = q.yaw;
    const stop = STOPS[this.paid];
    if (stop === undefined || this.progress < stop) return;
    this.beggar = { at: this.point(this.gone + 1.2).at };
    out.push({ type: 'roadBlocked', at: { ...this.beggar.at } });
  }
}
