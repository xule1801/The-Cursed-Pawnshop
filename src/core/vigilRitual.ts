import { dist, type Vec2 } from './types';

/** hy: lửa đỏ của đám cưới. tang: lửa trắng của đám ma. */
export type FireKind = 'hy' | 'tang';
export interface Fire { lane: number; kind: FireKind; left: number; total: number }
export type VigilEvent =
  | { type: 'fireCome'; lane: number; kind: FireKind } | { type: 'fireHeld'; lane: number } | { type: 'firePaid'; lane: number }
  | { type: 'fireHit'; lane: number; kind: FireKind; left: number } | { type: 'umbrellaJam' } | { type: 'umbrellaReady' } | { type: 'paperWasted'; at: Vec2 }
  | { type: 'success' } | { type: 'fail' };

/** Từng này giây nữa thì mặt trời mọc. */
export const DAWN = 48;
/** Bốn người giữ cửa; lửa lọt một lần thì một người gục. */
export const GUARDS = 4;
export const FIRE_REACH = 0.95;
const FIRST = 1.6;
const GAP = [2.7, 1.75] as const;
const TRAVEL = [3.0, 2.3] as const;
const HEAT = 0.34;
const COOL = 0.45;
const JAM = 2.6;
const FLARE = 0.6;
const PAPER_CD = 0.9;
/** Luồng sau không cách luồng trước quá hai lối, để chạy còn kịp. */
const MAX_HOP = 2;

/** Giữ cửa tới sáng: lửa đỏ thì mở ô đen che, lửa trắng thì rải tiền giấy trả nợ cho người chết. */
export class VigilRitual {
  timeLeft = DAWN;
  guards = GUARDS;
  waves: Fire[] = [];
  /** Nan ô nóng tới đâu; đầy thì ô tự sập. */
  heat = 0;
  jam = 0;
  open = false;
  private next = FIRST;
  private last = 1;
  private streak = 0;
  private kind: FireKind = 'tang';
  private paperCd = 0;
  private held = true;
  private done = false;

  constructor(readonly lanes: Vec2[], private rng: () => number) {}

  /** Lối đang đứng chắn; -1 là không chắn lối nào. */
  reach(p: Vec2): number { return this.lanes.findIndex((l) => dist(l, p) <= FIRE_REACH); }
  /** Luồng lửa sắp tới cửa nhất. */
  get nearest(): Fire | null { return this.waves.reduce<Fire | null>((a, b) => (a && a.left <= b.left ? a : b), null); }

  step(dt: number, { player, attack, interact }: { player: Vec2; attack: boolean; interact: boolean }): VigilEvent[] {
    if (this.done) return [];
    const out: VigilEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.paperCd = Math.max(0, this.paperCd - dt);
    const tap = interact && !this.held;
    this.held = interact;
    this.umbrella(dt, attack, out);
    const at = this.reach(player);
    if (tap && this.paperCd <= 0) this.pay(at, player, out);
    for (const w of this.waves) w.left -= dt;
    for (const w of this.waves.filter((x) => x.left <= 0)) {
      if (w.kind === 'hy' && this.open && at === w.lane) { out.push({ type: 'fireHeld', lane: w.lane }); continue; }
      this.guards--;
      out.push({ type: 'fireHit', lane: w.lane, kind: w.kind, left: this.guards });
    }
    this.waves = this.waves.filter((x) => x.left > 0);
    if (this.guards <= 0) { this.done = true; out.push({ type: 'fail' }); return out; }
    if (this.timeLeft <= 0) { this.done = true; out.push({ type: 'success' }); return out; }
    if ((this.next -= dt) <= 0) this.come(out);
    return out;
  }

  private umbrella(dt: number, want: boolean, out: VigilEvent[]): void {
    if (this.jam > 0) {
      this.jam = Math.max(0, this.jam - dt);
      if (this.jam <= 0) { this.heat = 0; out.push({ type: 'umbrellaReady' }); }
      this.open = false;
      return;
    }
    this.open = want;
    this.heat = Math.max(0, this.heat + (want ? HEAT : -COOL) * dt);
    if (this.heat >= 1) this.shut(out);
  }

  private shut(out: VigilEvent[]): void {
    this.heat = 1;
    this.jam = JAM;
    this.open = false;
    out.push({ type: 'umbrellaJam' });
  }

  private pay(at: number, player: Vec2, out: VigilEvent[]): void {
    this.paperCd = PAPER_CD;
    const here = this.waves.filter((w) => w.lane === at);
    const white = here.find((w) => w.kind === 'tang');
    if (white) {
      this.waves = this.waves.filter((w) => w !== white);
      out.push({ type: 'firePaid', lane: at });
      return;
    }
    // Tiền giấy gặp lửa hỷ thì chỉ thêm củi
    for (const w of here) w.left -= FLARE;
    out.push({ type: 'paperWasted', at: { ...player } });
  }

  private come(out: VigilEvent[]): void {
    const k = 1 - this.timeLeft / DAWN;
    const mix = (r: readonly [number, number]) => r[0] + (r[1] - r[0]) * k;
    this.next = mix(GAP);
    const total = mix(TRAVEL);
    if (this.timeLeft < total * 0.6) return;
    const near = this.lanes.map((_, i) => i).filter((i) => i !== this.last && Math.abs(i - this.last) <= MAX_HOP);
    const lane = near[Math.min(near.length - 1, Math.floor(this.rng() * near.length))]!;
    // Không ra quá hai luồng cùng màu liền nhau
    const kind: FireKind = this.streak >= 2 ? (this.kind === 'hy' ? 'tang' : 'hy') : this.rng() < 0.5 ? 'hy' : 'tang';
    this.streak = kind === this.kind ? this.streak + 1 : 1;
    this.kind = kind;
    this.last = lane;
    this.waves.push({ lane, kind, left: total, total });
    out.push({ type: 'fireCome', lane, kind });
  }
}
