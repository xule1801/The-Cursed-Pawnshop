import { dist, type Vec2 } from './types';

export type CandleEvent =
  | { type: 'soulOut'; index: number } | { type: 'soulFollows' } | { type: 'soulLost' } | { type: 'soulHome'; index: number }
  | { type: 'candleFlicker'; index: number } | { type: 'candleKept'; index: number } | { type: 'candleOut'; index: number } | { type: 'candleLit'; index: number }
  | { type: 'snatchWarn' } | { type: 'snatchCut'; at: Vec2 } | { type: 'soulSnatched' } | { type: 'success' } | { type: 'fail' };

export const CANDLE_TIME = 85;
export const CANDLE_RANGE = 1.6;
export const LEAD_RANGE = 1.5;
export const SNATCH_WARN = 1.1;
export const CUT_RANGE = 2.8;
const LOSE_RANGE = 4.2;
/** Hồn đi sau người dẫn 0,8 m: đứng sát nến là nó tới nơi. */
const HOME = 1.3;
const FLICKER = 2.6;
const LEAD_SPEED = 2.2;
const DRIFT = 0.8;

type Box = { minX: number; maxX: number; minZ: number; maxZ: number };

/** Khói cành du kéo từng hồn ra khỏi tranh. Lại gần thì hồn đi theo; dẫn về đúng cây nến còn sáng của nó. */
export class CandleRitual {
  timeLeft = CANDLE_TIME;
  home = 0;
  readonly candles: { at: Vec2; lit: boolean; flicker: number | null }[];
  soul: { pos: Vec2; state: 'lost' | 'follow'; candle: number };
  /** Số giây tới lúc tân nương giật hồn lại. */
  snatch: number | null = null;
  private nextSnatch = 0.7;
  private nextWind = 5;
  private goal: Vec2;
  private held = true;
  private done = false;

  constructor(readonly gate: Vec2, candles: Vec2[], private box: Box, private rng: () => number) {
    this.candles = candles.map((at) => ({ at, lit: true, flicker: null }));
    this.soul = { pos: { ...gate }, state: 'lost', candle: 0 };
    this.goal = this.wander();
  }

  private wander(): Vec2 {
    const b = this.box;
    return { x: b.minX + (b.maxX - b.minX) * this.rng(), z: b.minZ + (b.maxZ - b.minZ) * (0.1 + 0.6 * this.rng()) };
  }

  /** Cây nến cần tới tay, trong tầm với. */
  reach(p: Vec2): number {
    let best = -1;
    let near = CANDLE_RANGE;
    this.candles.forEach((c, i) => { const d = dist(c.at, p); if ((!c.lit || c.flicker !== null) && d <= near) { near = d; best = i; } });
    return best;
  }

  step(dt: number, i: { player: Vec2; interact: boolean; attack: boolean }): CandleEvent[] {
    if (this.done) return [];
    const out: CandleEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    const tap = i.attack && !this.held;
    this.held = i.attack;
    this.tend(dt, i, out);
    this.lead(dt, i.player, out);
    this.grab(dt, i.player, tap, out);
    const own = this.candles[this.soul.candle]!;
    if (this.soul.state === 'follow' && own.lit && dist(this.soul.pos, own.at) <= HOME) {
      out.push({ type: 'soulHome', index: this.soul.candle });
      own.flicker = null;
      this.snatch = null;
      this.home++;
      if (this.home >= this.candles.length) { this.done = true; out.push({ type: 'success' }); return out; }
      this.soul = { pos: { ...this.gate }, state: 'lost', candle: this.home };
      this.goal = this.wander();
      this.nextSnatch = 0.7;
      out.push({ type: 'soulOut', index: this.home });
    }
    if (this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  /** Gió thổi nến của những hồn chưa về; che tay thì giữ được, tắt rồi thì thắp lại. */
  private tend(dt: number, i: { player: Vec2; interact: boolean }, out: CandleEvent[]): void {
    const at = i.interact ? this.reach(i.player) : -1;
    if (at >= 0) {
      const c = this.candles[at]!;
      out.push({ type: c.lit ? 'candleKept' : 'candleLit', index: at });
      c.lit = true;
      c.flicker = null;
    }
    this.candles.forEach((c, index) => {
      if (c.flicker === null || (c.flicker -= dt) > 0) return;
      c.flicker = null;
      c.lit = false;
      out.push({ type: 'candleOut', index });
    });
    if ((this.nextWind -= dt) > 0) return;
    const open = this.candles.map((c, k) => ({ c, k })).filter(({ c, k }) => k >= this.home && c.lit && c.flicker === null);
    const pick = open[Math.min(open.length - 1, Math.floor(this.rng() * open.length))];
    if (pick) { pick.c.flicker = FLICKER; out.push({ type: 'candleFlicker', index: pick.k }); }
    this.nextWind = 6.5 + this.rng() * 2;
  }

  private lead(dt: number, player: Vec2, out: CandleEvent[]): void {
    const s = this.soul;
    const d = dist(s.pos, player);
    if (s.state === 'lost' && d <= LEAD_RANGE) { s.state = 'follow'; out.push({ type: 'soulFollows' }); }
    else if (s.state === 'follow' && d > LOSE_RANGE) { s.state = 'lost'; this.goal = this.wander(); out.push({ type: 'soulLost' }); }
    const to = s.state === 'follow' ? player : this.goal;
    const stop = s.state === 'follow' ? 0.8 : 0.1;
    const far = dist(s.pos, to);
    if (far <= stop) { if (s.state === 'lost') this.goal = this.wander(); return; }
    const k = Math.min((s.state === 'follow' ? LEAD_SPEED : DRIFT) * dt, far - stop) / far;
    s.pos = { x: s.pos.x + (to.x - s.pos.x) * k, z: s.pos.z + (to.z - s.pos.z) * k };
  }

  /** Tân nương thò tay giật hồn đang theo mình; quất đúng lúc thì gạt được. */
  private grab(dt: number, player: Vec2, tap: boolean, out: CandleEvent[]): void {
    const s = this.soul;
    if (this.snatch === null) {
      if (s.state !== 'follow' || (this.nextSnatch -= dt) > 0) return;
      this.snatch = SNATCH_WARN;
      out.push({ type: 'snatchWarn' });
      return;
    }
    if (tap && dist(player, s.pos) <= CUT_RANGE) {
      this.snatch = null;
      this.nextSnatch = 5 + this.rng() * 2;
      out.push({ type: 'snatchCut', at: { ...s.pos } });
      return;
    }
    if ((this.snatch -= dt) > 0) return;
    this.snatch = null;
    this.nextSnatch = 4;
    s.pos = { ...this.gate };
    s.state = 'lost';
    this.goal = this.wander();
    out.push({ type: 'soulSnatched' });
  }
}
