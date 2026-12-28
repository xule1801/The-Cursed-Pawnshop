import { dist, type Vec2 } from './types';

export type WyrmEvent =
  | { type: 'inhaleWarn'; seconds: number } | { type: 'inhale' } | { type: 'sheltered' } | { type: 'swept'; burst: number[] }
  | { type: 'crackShut'; index: number; count: number } | { type: 'fakeGold'; index: number }
  | { type: 'hornBare' } | { type: 'hornHit'; count: number; at: Vec2 } | { type: 'success' } | { type: 'fail' };

export const WYRM_TIME = 75;
export const SEAL_NEED = 3;
export const HORN_HITS = 4;
export const CRACK_REACH = 1.2;
export const PILLAR_REACH = 1.3;
export const HORN_REACH = 2;
export const BREATH_WARN = 1.8;
/** Giữ phím từng này giây thì bịt kín một khe. */
const SEAL_SECONDS = 2.7;
const CALM = [4.4, 5.6] as const;
const SUCK = 1.5;
const SWEEP_COST = 6;
const FAKE_COST = 4;
const FAKE_DAZE = 0.8;
const HIT_CD = 0.45;

/** Hắc giao quấn trên Trấn Long Thạch, hút long khí qua các khe đá. Lúc nó thở ra thì bịt khe, lúc nó hít vào thì nấp sau cột. Một khe là vàng giả nó bày ra. */
export class WyrmRitual {
  timeLeft = WYRM_TIME;
  state: 'seal' | 'horn' = 'seal';
  readonly shut: boolean[];
  readonly work: number[];
  /** Khe giả nó bày ra để nhử. */
  fake: number;
  breath: 'calm' | 'warn' | 'suck' = 'calm';
  breathLeft: number;
  /** Đang bị cuốn về phía nó. */
  dragged = false;
  /** Khe đang bịt dở; -1 là không bịt khe nào. */
  sealing = -1;
  hits = 0;
  private daze = 0;
  private cd = 0;
  private done = false;

  constructor(readonly cracks: Vec2[], readonly pillars: Vec2[], readonly horn: Vec2, private rng: () => number) {
    this.shut = cracks.map(() => false);
    this.work = cracks.map(() => 0);
    this.fake = Math.floor(rng() * cracks.length) % cracks.length;
    this.breathLeft = this.calm();
  }

  get count(): number { return this.shut.filter(Boolean).length; }
  covered(p: Vec2): boolean { return this.pillars.some((q) => dist(q, p) <= PILLAR_REACH); }
  /** Khe chưa bịt trong tầm tay; -1 là không có. */
  reach(p: Vec2): number { return this.cracks.findIndex((c, i) => !this.shut[i] && dist(c, p) <= CRACK_REACH); }
  private calm(): number { return CALM[0] + (CALM[1] - CALM[0]) * this.rng(); }

  step(dt: number, { player, interact, attack }: { player: Vec2; interact: boolean; attack: boolean }): WyrmEvent[] {
    if (this.done) return [];
    const out: WyrmEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.cd = Math.max(0, this.cd - dt);
    this.daze = Math.max(0, this.daze - dt);
    this.sealing = -1;
    if (this.state === 'horn') {
      if (attack && this.cd <= 0 && dist(player, this.horn) <= HORN_REACH) {
        this.cd = HIT_CD;
        out.push({ type: 'hornHit', count: ++this.hits, at: { ...this.horn } });
        if (this.hits >= HORN_HITS) { this.done = true; out.push({ type: 'success' }); return out; }
      }
    } else {
      this.breathe(dt, player, out);
      if (interact && this.breath !== 'suck' && this.daze <= 0) this.seal(dt, this.reach(player), out);
    }
    if (this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private breathe(dt: number, p: Vec2, out: WyrmEvent[]): void {
    this.breathLeft -= dt;
    if (this.breath === 'suck' && !this.dragged && !this.covered(p)) this.sweep(out);
    if (this.breathLeft > 0) return;
    if (this.breath === 'calm') {
      this.breath = 'warn';
      this.breathLeft = BREATH_WARN;
      out.push({ type: 'inhaleWarn', seconds: BREATH_WARN });
    } else if (this.breath === 'warn') {
      this.breath = 'suck';
      this.breathLeft = SUCK;
      out.push({ type: 'inhale' });
      if (!this.covered(p)) this.sweep(out);
    } else {
      if (!this.dragged) out.push({ type: 'sheltered' });
      this.breath = 'calm';
      this.breathLeft = this.calm();
      this.dragged = false;
    }
  }

  /** Bị cuốn đi: mất giờ, khe bịt dở hỏng cả, những khe đã kín cũng bung ra. */
  private sweep(out: WyrmEvent[]): void {
    this.dragged = true;
    this.timeLeft = Math.max(0, this.timeLeft - SWEEP_COST);
    this.work.fill(0);
    const burst = this.shut.flatMap((s, i) => (s ? [i] : []));
    this.shut.fill(false);
    out.push({ type: 'swept', burst });
  }

  private seal(dt: number, i: number, out: WyrmEvent[]): void {
    if (i < 0) return;
    if (i === this.fake) {
      this.daze = FAKE_DAZE;
      this.timeLeft = Math.max(0, this.timeLeft - FAKE_COST);
      out.push({ type: 'fakeGold', index: i });
      this.lure();
      return;
    }
    this.sealing = i;
    this.work[i] = this.work[i]! + dt / SEAL_SECONDS;
    if (this.work[i]! < 1) return;
    this.work[i] = 0;
    this.shut[i] = true;
    out.push({ type: 'crackShut', index: i, count: this.count });
    if (this.count >= SEAL_NEED) { this.state = 'horn'; this.breath = 'calm'; this.dragged = false; out.push({ type: 'hornBare' }); } else this.lure();
  }

  /** Dời chỗ vàng giả sang một khe khác còn hở. */
  private lure(): void {
    const open = this.cracks.map((_, i) => i).filter((i) => !this.shut[i] && i !== this.fake && this.work[i] === 0);
    if (open.length) this.fake = open[Math.floor(this.rng() * open.length) % open.length]!;
  }
}
