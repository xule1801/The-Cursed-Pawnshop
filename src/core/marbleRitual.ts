import { dist, type Vec2 } from './types';

export type MarbleEvent =
  | { type: 'marbleThrown'; at: Vec2 } | { type: 'marbleHeard'; at: Vec2 } | { type: 'loudStep' }
  | { type: 'bucketHit'; index: number; count: number } | { type: 'bucketMiss'; index: number } | { type: 'bucketUp'; index: number }
  | { type: 'rulerHit'; left: number } | { type: 'success' } | { type: 'fail' };

export const MARBLE_TIME = 80;
export const BUCKETS_NEED = 3;
/** Nó phải đứng gần tâm xô chừng này thì xô mới úp trúng đầu. */
export const BUCKET_R = 0.95;
/** Đứng trong tầm này mới với được dây thả xô. */
export const ROPE_REACH = 5.5;
/** Nhanh hơn từng này mét mỗi giây là thành tiếng chân. */
export const LOUD = 4;
const THROW = { reach: 7.5, short: 3.5, cone: Math.cos(0.5), cooldown: 1 };
const HUNT = { speed: 2.6, drift: 0.9, listen: 1.4, touch: 0.95 };
const HURTS = 3;
const FINE = 4;
const REHANG = 3.5;
const DAZE = 1.6;
type Area = { minX: number; maxX: number; minZ: number; maxZ: number };

/** Viện trưởng mù lần theo tiếng động. Ném bi cho lăn tới dưới xô thép, chờ nó tới nghe rồi thả xô úp xuống. */
export class MarbleRitual {
  timeLeft = MARBLE_TIME;
  pos: Vec2;
  buckets: { at: Vec2; up: boolean; used: boolean; left: number }[];
  /** Viên bi vừa ném, còn lăn bấy lâu. */
  marble: { at: Vec2; from: Vec2; left: number } | null = null;
  /** Chỗ nó đang lần tới. */
  heard: Vec2 | null = null;
  hits = 0;
  hurts = HURTS;
  /** Mới vào nghi thức nó còn ngơ một nhịp, cho người chơi kịp bước ra. */
  daze = DAZE;
  listening = 0;
  private reload = 0;
  private was: Vec2 | null = null;
  private done = false;

  constructor(buckets: Vec2[], private from: Vec2, private box: Area, private rng: () => number) {
    this.pos = { ...from };
    this.buckets = buckets.map((at) => ({ at: { ...at }, up: true, used: false, left: 0 }));
  }

  /** Xô còn treo gần nó nhất mà người chơi với tới dây. */
  near(p: Vec2): number {
    let best = -1;
    this.buckets.forEach((b, i) => { if (b.up && dist(b.at, p) <= ROPE_REACH && (best < 0 || dist(b.at, this.pos) < dist(this.buckets[best]!.at, this.pos))) best = i; });
    return best;
  }
  /** Nó đang đứng ngay dưới xô với tới được. */
  under(p: Vec2): boolean { const n = this.near(p); return n >= 0 && dist(this.buckets[n]!.at, this.pos) <= BUCKET_R; }

  step(dt: number, { player, facing, interact, attack }: { player: Vec2; facing: number; interact: boolean; attack: boolean }): MarbleEvent[] {
    if (this.done) return [];
    const out: MarbleEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.reload = Math.max(0, this.reload - dt);
    const loud = !!this.was && dist(this.was, player) > LOUD * dt;
    this.was = { ...player };
    this.buckets.forEach((b, index) => { if (!b.up && !b.used && (b.left -= dt) <= 0) { b.up = true; out.push({ type: 'bucketUp', index }); } });
    if (this.marble && (this.marble.left -= dt) <= 0) this.marble = null;
    if (interact && this.reload <= 0) this.toss(player, facing, out);
    if (attack) this.drop(player, out);
    this.hunt(dt, player, loud, out);
    if (this.hits >= BUCKETS_NEED) { this.done = true; out.push({ type: 'success' }); } else if (this.hurts <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private toss(p: Vec2, facing: number, out: MarbleEvent[]): void {
    this.reload = THROW.cooldown;
    const aim = this.buckets.filter((b) => b.up && dist(b.at, p) <= THROW.reach && ((b.at.x - p.x) * Math.sin(facing) + (b.at.z - p.z) * Math.cos(facing)) / (dist(b.at, p) || 1) >= THROW.cone).sort((a, b) => dist(a.at, p) - dist(b.at, p))[0];
    const { minX, maxX, minZ, maxZ } = this.box;
    const at = aim ? { ...aim.at } : { x: Math.min(maxX, Math.max(minX, p.x + Math.sin(facing) * THROW.short)), z: Math.min(maxZ, Math.max(minZ, p.z + Math.cos(facing) * THROW.short)) };
    this.marble = { at, from: { ...p }, left: 2.6 };
    this.hear(at);
    out.push({ type: 'marbleThrown', at });
  }
  private hear(at: Vec2): void { this.heard = { ...at }; this.listening = HUNT.listen; }

  private drop(p: Vec2, out: MarbleEvent[]): void {
    const index = this.near(p);
    if (index < 0) return;
    const b = this.buckets[index]!;
    b.up = false;
    if (dist(b.at, this.pos) <= BUCKET_R) {
      b.used = true;
      this.daze = DAZE;
      this.heard = this.marble = null;
      out.push({ type: 'bucketHit', index, count: ++this.hits });
      return;
    }
    // Xô rơi xuống sàn trống: tiếng loảng xoảng gọi nó tới
    b.left = REHANG;
    this.hear(b.at);
    out.push({ type: 'bucketMiss', index });
  }

  private hunt(dt: number, p: Vec2, loud: boolean, out: MarbleEvent[]): void {
    if ((this.daze = Math.max(0, this.daze - dt)) > 0) return;
    if (loud && !this.marble) { if (!this.heard) out.push({ type: 'loudStep' }); this.hear(p); }
    const to = this.heard ?? p;
    const d = dist(this.pos, to); const move = (this.heard ? HUNT.speed : HUNT.drift) * dt;
    if (d > move) this.pos = { x: this.pos.x + ((to.x - this.pos.x) / d) * move, z: this.pos.z + ((to.z - this.pos.z) / d) * move };
    else if (this.heard) {
      this.pos = { ...to };
      if (this.listening === HUNT.listen) out.push({ type: 'marbleHeard', at: { ...to } });
      if ((this.listening -= dt) <= 0) this.heard = null;
    }
    if (dist(this.pos, p) > HUNT.touch) return;
    this.hurts--;
    this.timeLeft = Math.max(0, this.timeLeft - FINE);
    this.heard = this.marble = null;
    // Đánh xong nó lùi về giữa phòng, nghiêng tai nghe lại từ đầu
    this.pos = { x: this.from.x + (this.rng() - 0.5) * 2, z: this.from.z };
    if (dist(this.pos, p) < 2.5) this.pos = { x: this.from.x, z: p.z > this.from.z ? this.from.z - 2.5 : this.from.z + 2.5 };
    this.daze = DAZE;
    out.push({ type: 'rulerHit', left: this.hurts });
  }
}
