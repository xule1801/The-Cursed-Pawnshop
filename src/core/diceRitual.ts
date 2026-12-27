import { dist, type Vec2 } from './types';

export type DiceEvent =
  | { type: 'roundStart' } | { type: 'bowlsDown' } | { type: 'bowlSwap'; a: number; b: number } | { type: 'betOpen' } | { type: 'noBet' }
  | { type: 'betPlaced'; index: number } | { type: 'sleeve'; from: number; to: number } | { type: 'cheatCaught' } | { type: 'swapped' } | { type: 'falseCall' }
  | { type: 'betWon'; chips: number } | { type: 'betLost'; chips: number } | { type: 'success' } | { type: 'fail' };

export const DICE_TIME = 85;
export const CHIPS = 8;
export const MAT_RANGE = 0.75;
export const CALL_REACH = 3.6;
export const SLEEVE_TIME = 0.95;
const SHOW = 1.3;
const BET = 6;
const LIFT = 1.35;
const REVEAL = 1.1;
const CHEAT = 0.7;
const FALSE_COST = 5;
const LOST_COST = 8;
const IDLE_COST = 3;

/** Ba cái bát úp, một hạt xúc xắc. Nhìn theo tay nó tráo, đứng vào chiếu mà đặt; đặt trúng thì nó thò tay thứ ba ra gian, quất ngay lúc ấy. */
export class DiceRitual {
  timeLeft = DICE_TIME;
  state: 'show' | 'shuffle' | 'bet' | 'lift' | 'reveal' = 'show';
  left = SHOW;
  /** Hạt xúc xắc đang nằm ở ô nào. */
  die: number;
  bet: number | null = null;
  chips = 0;
  round = 1;
  swap: { a: number; b: number; k: number; time: number } | null = null;
  sleeve: { from: number; to: number; left: number } | null = null;
  private moves = 0;
  private plan = false;
  private lash = 0;
  private held = true;
  private done = false;

  constructor(readonly table: Vec2, readonly mats: Vec2[], private rng: () => number) { this.die = this.pick(3); }

  private pick(n: number): number { return Math.min(n - 1, Math.floor(this.rng() * n)); }
  reach(p: Vec2): number { return this.mats.findIndex((m) => dist(m, p) <= MAT_RANGE); }

  step(dt: number, i: { player: Vec2; attack: boolean; interact: boolean }): DiceEvent[] {
    if (this.done) return [];
    const out: DiceEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.lash = Math.max(0, this.lash - dt);
    const tap = i.attack && !this.held;
    this.held = i.attack;
    if (tap && this.lash <= 0) this.call(i.player, out);
    this.left -= dt;
    if (this.state === 'show' && this.left <= 0) {
      this.state = 'shuffle';
      this.moves = Math.min(7, 2 + this.round);
      out.push({ type: 'bowlsDown' });
      this.nextSwap(out);
    } else if (this.state === 'shuffle') this.shuffle(dt, out);
    else if (this.state === 'bet') {
      const k = i.interact ? this.reach(i.player) : -1;
      if (k >= 0) {
        this.bet = k;
        this.state = 'lift';
        this.left = LIFT;
        this.plan = k === this.die && this.rng() < CHEAT;
        out.push({ type: 'betPlaced', index: k });
      } else if (this.left <= 0) { this.pay(IDLE_COST); out.push({ type: 'noBet' }); this.next(out); }
    } else if (this.state === 'lift') this.lift(dt, out);
    else if (this.state === 'reveal' && this.left <= 0) this.next(out);
    if (!this.done && this.chips >= CHIPS) { this.done = true; out.push({ type: 'success' }); }
    if (!this.done && this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private pay(cost: number): void { this.timeLeft = Math.max(0, this.timeLeft - cost); }

  private call(p: Vec2, out: DiceEvent[]): void {
    this.lash = 0.5;
    if (this.sleeve && dist(p, this.table) <= CALL_REACH) {
      this.sleeve = null;
      this.chips++;
      out.push({ type: 'cheatCaught' });
    } else if (!this.sleeve && this.state !== 'reveal') { this.pay(FALSE_COST); out.push({ type: 'falseCall' }); }
  }

  private nextSwap(out: DiceEvent[]): void {
    this.moves--;
    const a = this.pick(3);
    const b = (a + 1 + this.pick(2)) % 3;
    this.swap = { a, b, k: 0, time: Math.max(0.4, 0.68 - this.round * 0.06) };
    out.push({ type: 'bowlSwap', a, b });
  }
  private shuffle(dt: number, out: DiceEvent[]): void {
    const s = this.swap!;
    s.k += dt / s.time;
    if (s.k < 1) return;
    if (this.die === s.a) this.die = s.b;
    else if (this.die === s.b) this.die = s.a;
    if (this.moves > 0) { this.nextSwap(out); return; }
    this.swap = null;
    this.state = 'bet';
    this.left = BET;
    out.push({ type: 'betOpen' });
  }

  private lift(dt: number, out: DiceEvent[]): void {
    if (this.plan && this.left < LIFT - 0.3) {
      this.plan = false;
      this.sleeve = { from: this.die, to: (this.die + 1 + this.pick(2)) % 3, left: SLEEVE_TIME };
      out.push({ type: 'sleeve', from: this.sleeve.from, to: this.sleeve.to });
    }
    const s = this.sleeve;
    if (s && (s.left -= dt) <= 0) { this.die = s.to; this.sleeve = null; out.push({ type: 'swapped' }); }
    if (this.left > 0 || this.sleeve) return;
    this.state = 'reveal';
    this.left = REVEAL;
    if (this.bet === this.die) { this.chips++; out.push({ type: 'betWon', chips: this.chips }); }
    else { this.chips = Math.max(0, this.chips - 1); this.pay(LOST_COST); out.push({ type: 'betLost', chips: this.chips }); }
  }

  private next(out: DiceEvent[]): void {
    this.round++;
    this.state = 'show';
    this.left = SHOW;
    this.bet = null;
    this.die = this.pick(3);
    out.push({ type: 'roundStart' });
  }
}
