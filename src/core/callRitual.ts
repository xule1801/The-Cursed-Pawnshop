import { dist, type Vec2 } from './types';

export type CallEvent =
  | { type: 'beep'; index: number; long: boolean } | { type: 'called'; index: number } | { type: 'spiritStruck'; index: number; count: number } | { type: 'wrongDevice'; index: number }
  | { type: 'atDoor' } | { type: 'knock'; long: boolean } | { type: 'doorGhost' } | { type: 'success' } | { type: 'fail' };

export const CALL_TIME = 85;
export const STRIKES = 3;
export const DEVICE_RANGE = 1.5;
export const DOOR_RANGE = 1.7;
/** Tiếng phím bíp chỉ nghe được khi đứng gần máy. */
export const HEAR_RANGE = 3;
/** 0 là ngắn, 1 là dài. Niệm linh luôn gõ hai ngắn một dài. */
export const TRUE_RHYTHM: readonly number[] = [0, 0, 1];
export const HUMAN_KNOCK: readonly number[] = [0, 0, 0];
const DECOYS: readonly (readonly number[])[] = [[1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 0], [1, 0, 1]];
const BEAT = [0.2, 0.7] as const;
const GAP = 0.22;
const REST = 0.9;
const JUMP = 1.1;
const RING = 14;
const CALLED_COST = 5;
const WRONG_COST = 5;
const OPEN_COST = 6;
const HUMAN = 0.35;
const GHOSTS = 2;

const span = (r: readonly number[]) => r.reduce((a, b) => a + BEAT[b as 0 | 1] + GAP, 0);
/** Đang ở nhịp thứ mấy và nhịp đó có đang kêu không. */
function beat(r: readonly number[], t: number): { n: number; on: boolean } {
  for (let n = 0; n < r.length; n++) {
    const d = BEAT[r[n] as 0 | 1];
    if (t < d) return { n, on: true };
    if (t < d + GAP) return { n, on: false };
    t -= d + GAP;
  }
  return { n: r.length, on: false };
}

/** Niệm linh không có xác, nhảy từ máy này sang máy khác. Đọc nhịp chớp để tìm đúng máy, rồi nghe tiếng gõ cửa mà chọn lúc mở. */
export class CallRitual {
  timeLeft = CALL_TIME;
  state: 'jump' | 'listen' | 'door' = 'jump';
  hits = 0;
  rhythms: (readonly number[])[] = [];
  /** Số giây trước khi nó gọi thẳng vào đầu mình. */
  ring = RING;
  /** Tiếng gõ đang vang ngoài cửa và số tiếng đã nghe. */
  knock: readonly number[] = [];
  heard = 0;
  private real = -1;
  private wait = 0.8;
  private t = 0;
  private ghosts = 0;
  private held = true;
  private done = false;

  constructor(readonly devices: Vec2[], readonly door: Vec2, private rng: () => number) { this.rhythms = devices.map(() => []); }

  lit(i: number): boolean {
    const r = this.rhythms[i];
    return this.state === 'listen' && !!r && beat(r, this.t % (span(r) + REST)).on;
  }
  /** Cửa đang bị gõ. */
  get pounding(): boolean { return this.state === 'door' && this.t >= 0 && beat(this.knock, this.t).on; }

  step(dt: number, i: { player: Vec2; attack: boolean; interact: boolean }): CallEvent[] {
    if (this.done) return [];
    const out: CallEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    const tap = i.attack && !this.held;
    this.held = i.attack;
    if (this.state === 'jump') { if ((this.wait -= dt) <= 0) this.settle(); }
    else if (this.state === 'listen') this.listen(dt, i.player, tap, out);
    else this.atDoor(dt, i.player, i.interact, out);
    if (!this.done && this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private settle(): void {
    const n = this.devices.length;
    let at = Math.min(n - 1, Math.floor(this.rng() * n));
    if (at === this.real) at = (at + 1) % n;
    this.real = at;
    const pool = [...DECOYS];
    this.rhythms = this.devices.map((_, k) => (k === at ? TRUE_RHYTHM : pool.splice(Math.min(pool.length - 1, Math.floor(this.rng() * pool.length)), 1)[0]!));
    this.state = 'listen';
    this.t = 0;
    this.ring = RING;
  }

  private jump(): void { this.state = 'jump'; this.wait = JUMP; }

  private listen(dt: number, player: Vec2, tap: boolean, out: CallEvent[]): void {
    const near = this.devices.map((p, k) => ({ k, d: dist(p, player) })).sort((a, b) => a.d - b.d)[0]!;
    const r = this.rhythms[near.k]!;
    const loop = span(r) + REST;
    const before = beat(r, this.t % loop);
    this.t += dt;
    const now = beat(r, this.t % loop);
    if (now.on && near.d <= HEAR_RANGE && (!before.on || before.n !== now.n)) out.push({ type: 'beep', index: near.k, long: r[now.n] === 1 });
    if (tap && near.d <= DEVICE_RANGE) {
      if (near.k === this.real) {
        this.hits++;
        out.push({ type: 'spiritStruck', index: near.k, count: this.hits });
        if (this.hits >= STRIKES) { this.state = 'door'; this.ghosts = 0; this.newKnock(true); out.push({ type: 'atDoor' }); return; }
      } else {
        this.hits = Math.max(0, this.hits - 1);
        this.timeLeft = Math.max(0, this.timeLeft - WRONG_COST);
        // Nó thấy mình đứng đâu, không dại chui vào máy đó
        this.real = near.k;
        out.push({ type: 'wrongDevice', index: near.k });
      }
      this.jump();
      return;
    }
    if ((this.ring -= dt) <= 0) {
      this.timeLeft = Math.max(0, this.timeLeft - CALLED_COST);
      out.push({ type: 'called', index: this.real });
      this.jump();
    }
  }

  private newKnock(first = false): void {
    const human = !first && (this.ghosts >= GHOSTS || this.rng() < HUMAN);
    this.ghosts = human ? 0 : this.ghosts + 1;
    this.knock = human ? HUMAN_KNOCK : TRUE_RHYTHM;
    this.heard = 0;
    this.t = first ? -1.6 : -0.5;
  }

  private atDoor(dt: number, player: Vec2, interact: boolean, out: CallEvent[]): void {
    const before = this.t < 0 ? { n: -1, on: false } : beat(this.knock, this.t);
    this.t += dt;
    if (this.t < 0) return;
    const now = beat(this.knock, this.t);
    if (now.on && (!before.on || before.n !== now.n)) out.push({ type: 'knock', long: this.knock[now.n] === 1 });
    this.heard = Math.max(this.heard, Math.min(3, now.on ? now.n : now.n + (now.n < 3 ? 1 : 0)));
    if (interact && dist(player, this.door) <= DOOR_RANGE) {
      if (this.knock === HUMAN_KNOCK) { this.done = true; out.push({ type: 'success' }); return; }
      this.hits = STRIKES - 1;
      this.timeLeft = Math.max(0, this.timeLeft - OPEN_COST);
      out.push({ type: 'doorGhost' });
      this.jump();
      return;
    }
    if (this.t > span(this.knock) + REST + 0.7) this.newKnock();
  }
}
