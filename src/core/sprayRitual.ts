import { dist, type Vec2 } from './types';

export type SprayEvent =
  | { type: 'wormPeek'; hole: number } | { type: 'wormGone'; hole: number } | { type: 'wormDead'; hole: number; count: number } | { type: 'pumped' } | { type: 'sprayDry' }
  | { type: 'palmWarn' } | { type: 'palmDown'; at: Vec2; hit: boolean } | { type: 'success' } | { type: 'fail' };

export const SPRAY_TIME = 90;
export const KILLS_NEED = 7;
export const HOLE_REACH = 1.5;
export const PALM_RADIUS = 1.35;
const PEEK = 5.4;
const SOAK = 1.1;
const AIR = { start: 0.5, use: 0.42, pump: 0.2, gap: 0.2 };
const PALM = { every: 4.8, warn: 1.25 };
const LIVES = 3;
const AT_ONCE = 2;

/** Phun thuốc trừ sâu vào gốc cây: bơm tay cho căng hơi, tìm hốc nào có sâu ló ra mà phun, thấy bóng bàn tay gỗ thì tránh. */
export class SprayRitual {
  timeLeft = SPRAY_TIME;
  pressure = AIR.start;
  worms: { hole: number; left: number; soak: number }[] = [];
  kills = 0;
  lives = LIVES;
  palm: { at: Vec2; left: number; total: number } | null = null;
  /** Đang phun trúng hốc số mấy, hoặc -1. */
  aim = -1;
  private pumpCd = 0;
  private nextPalm = PALM.every * 0.8;
  private last = -1;
  private dry = false;
  private done = false;

  constructor(readonly holes: Vec2[], readonly trunk: Vec2, private rng: () => number) {}

  /** Hốc có sâu gần nhất trong tầm vòi, hoặc -1. */
  near(p: Vec2): number {
    let best = -1; let d0 = HOLE_REACH;
    for (const w of this.worms) { const d = dist(this.holes[w.hole]!, p); if (d <= d0) { best = w.hole; d0 = d; } }
    return best;
  }

  step(dt: number, { player, interact, attack }: { player: Vec2; interact: boolean; attack: boolean }): SprayEvent[] {
    if (this.done) return [];
    const out: SprayEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.pumpCd = Math.max(0, this.pumpCd - dt);
    if (attack && this.pumpCd <= 0 && this.pressure < 1) { this.pumpCd = AIR.gap; this.pressure = Math.min(1, this.pressure + AIR.pump); this.dry = false; out.push({ type: 'pumped' }); }
    this.crawl(dt, out);
    this.douse(dt, player, interact, out);
    this.slam(dt, player, out);
    if (this.kills >= KILLS_NEED) { this.done = true; out.push({ type: 'success' }); } else if (this.lives <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private crawl(dt: number, out: SprayEvent[]): void {
    for (const w of this.worms) if (w.hole !== this.aim) w.left -= dt;
    for (const w of this.worms) if (w.left <= 0) out.push({ type: 'wormGone', hole: w.hole });
    this.worms = this.worms.filter((w) => w.left > 0);
    while (this.worms.length < Math.min(AT_ONCE, this.holes.length - 1)) {
      const free = this.holes.map((_, i) => i).filter((i) => i !== this.last && !this.worms.some((w) => w.hole === i));
      const hole = free[Math.floor(this.rng() * free.length) % free.length]!;
      this.last = hole;
      this.worms.push({ hole, left: PEEK * (0.9 + 0.3 * this.rng()), soak: 0 });
      out.push({ type: 'wormPeek', hole });
    }
  }

  private douse(dt: number, p: Vec2, hold: boolean, out: SprayEvent[]): void {
    this.aim = -1;
    if (!hold) return;
    if (this.pressure <= 0) { if (!this.dry) { this.dry = true; out.push({ type: 'sprayDry' }); } return; }
    this.pressure = Math.max(0, this.pressure - AIR.use * dt);
    const hole = this.near(p);
    const w = this.worms.find((x) => x.hole === hole);
    if (!w) return;
    this.aim = hole;
    if ((w.soak += dt) < SOAK) return;
    this.aim = -1;
    this.worms = this.worms.filter((x) => x !== w);
    out.push({ type: 'wormDead', hole, count: ++this.kills });
  }

  private slam(dt: number, p: Vec2, out: SprayEvent[]): void {
    if (!this.palm) {
      if ((this.nextPalm -= dt) > 0) return;
      this.palm = { at: { ...p }, left: PALM.warn, total: PALM.warn };
      out.push({ type: 'palmWarn' });
      return;
    }
    if ((this.palm.left -= dt) > 0) return;
    const { at } = this.palm;
    const hit = dist(p, at) <= PALM_RADIUS;
    this.palm = null;
    this.nextPalm = PALM.every * (0.85 + 0.3 * this.rng());
    if (hit) this.lives--;
    out.push({ type: 'palmDown', at, hit });
  }
}
