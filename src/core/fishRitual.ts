import { dist, type Vec2 } from './types';

export type FishEvent =
  | { type: 'fishTurnWarn' } | { type: 'fishTurn'; dir: 1 | -1 } | { type: 'lineSnap' } | { type: 'waveWarn'; at: Vec2 } | { type: 'waveHit' } | { type: 'waveMissed' }
  | { type: 'beached' } | { type: 'fishStruck'; count: number } | { type: 'fishSlip' } | { type: 'success' } | { type: 'fail' };

export const FISH_TIME = 85;
export const FISH_HITS = 6;
export const FISH_FAR = 10;
export const LEAN = 0.9;
export const WAVE_RADIUS = 1.25;
export const WAVE_WARN = 1.15;
export const FISH_REACH = 2;
export const TURN_WARN = 0.6;
const PER_LANDING = 3;
const START = 9;
const BACK = 6;
const REEL = 0.95;
const SNAP_COST = 6;
const WAVE_COST = 4;
const GROUND = 5.5;

/** Dây câu buộc thế thân, đầu kia là ngư yêu. Nó bơi hướng nào thì ghì về hướng ngược lại, dây căng thì nới, lên bờ thì đánh trước khi nó quẫy xuống. */
export class FishRitual {
  timeLeft = FISH_TIME;
  state: 'fight' | 'beached' = 'fight';
  /** Còn mấy mét dây ngoài nước. */
  far = START;
  tension = 0.2;
  /** Hướng nó đang bơi theo trục x, và đang lệch bao nhiêu so với bến. */
  dir: 1 | -1;
  drift = 0;
  turning = false;
  hits = 0;
  wave: { at: Vec2; left: number } | null = null;
  /** Nó còn nằm trên bờ bao lâu. */
  ground = 0;
  reeling = false;
  private turn = 2.6;
  private nextWave = 3.4;
  private struck = 0;
  private lash = 0;
  private held = true;
  private done = false;

  constructor(readonly shore: Vec2, readonly landing: Vec2, private rng: () => number) { this.dir = rng() < 0.5 ? 1 : -1; }

  /** Đang đứng lệch hẳn về phía ngược hướng bơi của nó. */
  leaning(p: Vec2): boolean { return (p.x - this.shore.x) * -this.dir >= LEAN; }
  get pos(): Vec2 { return this.state === 'beached' ? this.landing : { x: this.landing.x + this.drift, z: this.landing.z - 1.4 - this.far * 0.75 }; }

  step(dt: number, i: { player: Vec2; attack: boolean }): FishEvent[] {
    if (this.done) return [];
    const out: FishEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.lash = Math.max(0, this.lash - dt);
    const tap = i.attack && !this.held;
    this.held = i.attack;
    this.reeling = false;
    this.waves(dt, i.player, out);
    if (this.state === 'beached') this.beached(dt, i.player, tap, out);
    else this.fight(dt, i, out);
    if (!this.done && this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private waves(dt: number, player: Vec2, out: FishEvent[]): void {
    const w = this.wave;
    if (w) {
      if ((w.left -= dt) > 0) return;
      this.wave = null;
      if (dist(player, w.at) > WAVE_RADIUS) { out.push({ type: 'waveMissed' }); return; }
      this.timeLeft = Math.max(0, this.timeLeft - WAVE_COST);
      this.tension = Math.min(0.95, this.tension + 0.25);
      out.push({ type: 'waveHit' });
      return;
    }
    if (this.state === 'beached' || (this.nextWave -= dt) > 0) return;
    this.nextWave = 3.2 + this.rng() * 1.8;
    this.wave = { at: { ...player }, left: WAVE_WARN };
    out.push({ type: 'waveWarn', at: { ...player } });
  }

  private fight(dt: number, i: { player: Vec2; attack: boolean }, out: FishEvent[]): void {
    this.turn -= dt;
    if (!this.turning && this.turn <= TURN_WARN) { this.turning = true; out.push({ type: 'fishTurnWarn' }); }
    if (this.turn <= 0) {
      this.turning = false;
      this.dir = this.dir > 0 ? -1 : 1;
      this.turn = 2.8 + this.rng() * 1.8;
      out.push({ type: 'fishTurn', dir: this.dir });
    }
    this.drift = Math.max(-3.4, Math.min(3.4, this.drift + this.dir * 1.5 * dt));
    if (i.attack) {
      const good = this.leaning(i.player);
      this.reeling = good;
      this.far -= dt * (good ? REEL : 0.12);
      this.tension += dt * (good ? 0.16 : 0.75);
    } else {
      this.far = Math.min(FISH_FAR, this.far + dt * 0.3);
      this.tension = Math.max(0, this.tension - dt * 0.8);
    }
    if (this.tension >= 1) {
      this.tension = 0;
      this.far = Math.min(FISH_FAR, this.far + 3);
      this.timeLeft = Math.max(0, this.timeLeft - SNAP_COST);
      out.push({ type: 'lineSnap' });
    } else if (this.far <= 0) {
      this.state = 'beached';
      this.ground = GROUND;
      this.struck = 0;
      this.wave = null;
      out.push({ type: 'beached' });
    }
  }

  private beached(dt: number, player: Vec2, tap: boolean, out: FishEvent[]): void {
    if (tap && this.lash <= 0 && dist(player, this.landing) <= FISH_REACH) {
      this.lash = 0.45;
      this.hits++;
      this.struck++;
      out.push({ type: 'fishStruck', count: this.hits });
      if (this.hits >= FISH_HITS) { this.done = true; out.push({ type: 'success' }); return; }
    }
    if ((this.ground -= dt) > 0 && this.struck < PER_LANDING) return;
    this.state = 'fight';
    this.far = BACK;
    this.tension = 0.2;
    this.drift = 0;
    this.turning = false;
    this.turn = 2.4;
    this.nextWave = 2.4;
    out.push({ type: 'fishSlip' });
  }
}
