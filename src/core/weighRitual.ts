import { dist, type Vec2 } from './types';

export type WeighEvent =
  | { type: 'pigFed' } | { type: 'sniffed'; lid: number; real: boolean } | { type: 'markWiped'; count: number; lid: number } | { type: 'markWrong'; left: number; lid: number }
  | { type: 'weightWarn'; at: Vec2 } | { type: 'weightFell'; at: Vec2 } | { type: 'weightHit' }
  | { type: 'success' } | { type: 'fail' };

export const WEIGH_TIME = 80;
export const LIDS_NEED = 3;
export const LID_WRONGS = 3;
export const PIG_REACH = 1.4;
export const LID_REACH2 = 1.3;
/** Giữ phím lau từng này giây mới sạch dấu cân. */
export const WIPE_NEED = 2;
export const WEIGHT_RADIUS = 1.1;
export const WEIGHT_WARN = 1.1;
const WEIGHT_REST = [0.9, 1.5] as const;
const WEIGHT_FINE = 5;
const PIG_SPEED = 3.6;
const SNIFF = 0.75;
/** Mỗi lượt Hoa Tỷ ngửi từng này nắp. */
const VISITS = 3;

/** Năm nắp quan tài đều có dấu quả cân, một dấu là thật. Cho Hoa Tỷ quả táo, nó ngửi ra cái nào thật thì giậm chân; tới đó lau dấu. */
export class WeighRitual {
  timeLeft = WEIGH_TIME;
  state: 'feed' | 'sniff' | 'wipe' = 'feed';
  real: number;
  wiped = 0;
  wrongs = LID_WRONGS;
  /** Mỗi nắp đã lau được mấy giây. */
  rub: number[];
  pigAt: Vec2;
  /** Hoa Tỷ đang dừng lại ngửi: nắp nào, có phải nắp thật không. */
  sniffing: { lid: number; left: number; real: boolean } | null = null;
  drop: { at: Vec2; left: number } | null = null;
  private route: number[] = [];
  private dropIn = 1.4;
  private done = false;

  constructor(readonly pig: Vec2, readonly lids: Vec2[], private rng: () => number) {
    this.pigAt = { ...pig };
    this.rub = lids.map(() => 0);
    this.real = this.pick(-1);
  }

  private pick(not: number): number {
    const n = Math.floor(this.rng() * this.lids.length) % this.lids.length;
    return n === not ? (n + 1) % this.lids.length : n;
  }

  /** Nắp đang đứng cạnh, hoặc -1. */
  lid(p: Vec2): number { return this.lids.findIndex((q) => dist(q, p) <= LID_REACH2); }

  step(dt: number, { player, interact }: { player: Vec2; interact: boolean }): WeighEvent[] {
    if (this.done) return [];
    const out: WeighEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.state === 'feed') {
      const home = this.trot(dt, this.pig);
      if (interact && home && dist(player, this.pigAt) <= PIG_REACH) this.feed(out);
    } else if (this.state === 'sniff') this.sniff(dt, out);
    else {
      this.trot(dt, this.pig);
      this.fall(dt, player, out);
      const n = this.lid(player);
      if (interact && n >= 0 && (this.rub[n]! += dt) >= WIPE_NEED) this.wipe(n, out);
    }
    if (this.wiped >= LIDS_NEED) { this.done = true; out.push({ type: 'success' }); } else if (this.wrongs <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private feed(out: WeighEvent[]): void {
    this.state = 'sniff';
    const others = this.lids.map((_, i) => i).filter((i) => i !== this.real);
    const first = others.splice(Math.floor(this.rng() * others.length) % others.length, 1)[0]!;
    const second = others[Math.floor(this.rng() * others.length) % others.length]!;
    this.route = [first, second];
    this.route.splice(Math.floor(this.rng() * VISITS) % VISITS, 0, this.real);
    out.push({ type: 'pigFed' });
  }

  private sniff(dt: number, out: WeighEvent[]): void {
    if (this.sniffing) {
      if ((this.sniffing.left -= dt) > 0) return;
      this.sniffing = null;
      this.route.shift();
      if (!this.route.length) { this.state = 'wipe'; this.dropIn = 1.4; }
      return;
    }
    const lid = this.route[0]!; const q = this.lids[lid]!;
    if (!this.trot(dt, { x: q.x * 0.86, z: q.z + 0.5 })) return;
    const real = lid === this.real;
    this.sniffing = { lid, left: SNIFF, real };
    out.push({ type: 'sniffed', lid, real });
  }

  private wipe(n: number, out: WeighEvent[]): void {
    if (n === this.real) out.push({ type: 'markWiped', count: ++this.wiped, lid: n });
    else out.push({ type: 'markWrong', left: --this.wrongs, lid: n });
    this.rub = this.lids.map(() => 0);
    this.drop = null;
    this.state = 'feed';
    this.real = this.pick(this.real);
  }

  private fall(dt: number, player: Vec2, out: WeighEvent[]): void {
    if (!this.drop) {
      if ((this.dropIn -= dt) > 0) return;
      this.drop = { at: { ...player }, left: WEIGHT_WARN };
      out.push({ type: 'weightWarn', at: { ...player } });
      return;
    }
    if ((this.drop.left -= dt) > 0) return;
    const { at } = this.drop;
    this.drop = null;
    this.dropIn = WEIGHT_REST[0] + (WEIGHT_REST[1] - WEIGHT_REST[0]) * this.rng();
    out.push({ type: 'weightFell', at });
    if (dist(at, player) > WEIGHT_RADIUS) return;
    this.timeLeft = Math.max(0, this.timeLeft - WEIGHT_FINE);
    out.push({ type: 'weightHit' });
  }

  /** Hoa Tỷ chạy tới đó; tới nơi thì trả về true. */
  private trot(dt: number, to: Vec2): boolean {
    const d = dist(this.pigAt, to); const move = PIG_SPEED * dt;
    if (d <= move) { this.pigAt = { ...to }; return true; }
    this.pigAt = { x: this.pigAt.x + ((to.x - this.pigAt.x) / d) * move, z: this.pigAt.z + ((to.z - this.pigAt.z) / d) * move };
    return false;
  }
}
