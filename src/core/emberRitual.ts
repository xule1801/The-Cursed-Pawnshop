import { dist, type Vec2 } from './types';

export type EmberEvent =
  | { type: 'bladeHot' } | { type: 'cut'; layers: number; at: Vec2 } | { type: 'coldBlade'; at: Vec2 } | { type: 'heartOpen'; at: Vec2 }
  | { type: 'heartHit'; count: number; at: Vec2 } | { type: 'heartShut' } | { type: 'soaked' }
  | { type: 'mistCome'; seconds: number } | { type: 'misted' } | { type: 'success' } | { type: 'fail' };

export const EMBER_TIME = 60;
export const HEARTS = 3;
export const LAYERS = 3;
/** Dao nóng từ mức này trở lên mới ăn thịt nó. */
export const HOT = 0.3;
export const FIRE_RANGE = 1.45;
export const CUT_REACH = 1.6;
export const MIST_RADIUS = 1.7;
const HEAT_UP = 1.4;
const COOL = 0.1;
const CUT_HEAT = 0.23;
const CUT_CD = 0.45;
const CREEP = 0.6;
const FLINCH = 0.5;
const OPEN = 2.8;
const MIST_EVERY = 5.5;
const MIST_LEAD = 1.15;
const COLD_COST = 0.8;
const MIST_COST = 3;
const AT_TUB = 0.8;

/** Khối thịt bò về bể nước. Hơ dao cho nóng mà cắt đủ ba lớp, tim lộ ra thì rắc bột xương vào ngay. */
export class EmberRitual {
  timeLeft = EMBER_TIME;
  state: 'crawl' | 'heart' = 'crawl';
  pos: Vec2;
  layers = LAYERS;
  count = 0;
  /** Độ nóng của lưỡi dao, 0 tới 1. */
  heat = 0;
  heating = false;
  /** Sương máu sắp phun quanh nó. */
  mist: { left: number; total: number } | null = null;
  /** Số giây tim còn hở. */
  open = 0;
  private spot: number;
  private cd = 0;
  private flinch = 0;
  private nextMist = MIST_EVERY;
  private held = true;
  private done = false;

  constructor(readonly fire: Vec2, readonly tub: Vec2, readonly starts: Vec2[], private rng: () => number) {
    this.spot = Math.floor(rng() * starts.length) % starts.length;
    this.pos = { ...starts[this.spot]! };
  }

  get hot(): boolean { return this.heat >= HOT; }

  step(dt: number, { player, attack, interact }: { player: Vec2; attack: boolean; interact: boolean }): EmberEvent[] {
    if (this.done) return [];
    const out: EmberEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.cd = Math.max(0, this.cd - dt);
    this.flinch = Math.max(0, this.flinch - dt);
    const tap = interact && !this.held;
    this.held = interact;
    const near = dist(player, this.pos) <= CUT_REACH;

    this.heating = interact && dist(player, this.fire) <= FIRE_RANGE;
    const was = this.heat;
    this.heat = this.heating ? Math.min(1, this.heat + dt / HEAT_UP) : Math.max(0, this.heat - COOL * dt);
    if (was < 1 && this.heat >= 1) out.push({ type: 'bladeHot' });

    if (this.state === 'heart') {
      this.open -= dt;
      if (tap && near) {
        this.count++;
        out.push({ type: 'heartHit', count: this.count, at: { ...this.pos } });
        if (this.count >= HEARTS) { this.done = true; out.push({ type: 'success' }); return out; }
        this.regrow();
      } else if (this.open <= 0) {
        this.state = 'crawl';
        this.layers = 1;
        out.push({ type: 'heartShut' });
      }
    } else {
      this.crawl(dt, out);
      if (attack && this.cd <= 0 && near) this.slash(out);
      this.breathe(dt, player, out);
    }
    if (this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  /** Rơi ra chỗ khác, liền lại như mới. */
  private regrow(): void {
    this.state = 'crawl';
    this.layers = LAYERS;
    this.mist = null;
    this.nextMist = MIST_EVERY;
    const n = this.starts.length;
    if (n > 1) this.spot = (this.spot + 1 + Math.floor(this.rng() * (n - 1))) % n;
    this.pos = { ...this.starts[this.spot]! };
  }

  private crawl(dt: number, out: EmberEvent[]): void {
    if (this.flinch > 0) return;
    const d = dist(this.pos, this.tub);
    if (d <= AT_TUB) { out.push({ type: 'soaked' }); this.regrow(); return; }
    const k = Math.min(1, (CREEP * dt) / d);
    this.pos = { x: this.pos.x + (this.tub.x - this.pos.x) * k, z: this.pos.z + (this.tub.z - this.pos.z) * k };
  }

  private slash(out: EmberEvent[]): void {
    this.cd = CUT_CD;
    const at = { ...this.pos };
    if (!this.hot) {
      this.timeLeft = Math.max(0, this.timeLeft - COLD_COST);
      out.push({ type: 'coldBlade', at });
      return;
    }
    this.heat = Math.max(0, this.heat - CUT_HEAT);
    this.flinch = FLINCH;
    this.layers--;
    out.push({ type: 'cut', layers: this.layers, at });
    if (this.layers > 0) return;
    this.state = 'heart';
    this.open = OPEN;
    this.mist = null;
    this.nextMist = MIST_EVERY;
    out.push({ type: 'heartOpen', at });
  }

  private breathe(dt: number, player: Vec2, out: EmberEvent[]): void {
    if (this.state !== 'crawl') return;
    if (this.mist) {
      this.mist.left -= dt;
      if (this.mist.left > 0) return;
      this.mist = null;
      this.nextMist = MIST_EVERY;
      if (dist(player, this.pos) > MIST_RADIUS) return;
      this.heat = 0;
      this.timeLeft = Math.max(0, this.timeLeft - MIST_COST);
      out.push({ type: 'misted' });
      return;
    }
    this.nextMist -= dt;
    if (this.nextMist > 0) return;
    this.mist = { left: MIST_LEAD, total: MIST_LEAD };
    out.push({ type: 'mistCome', seconds: MIST_LEAD });
  }
}
