import { dist, type Vec2 } from './types';

export type AshEvent =
  | { type: 'ashOut' } | { type: 'ashFull' } | { type: 'ringShut'; count: number } | { type: 'ringEmpty' } | { type: 'lungeWarn'; at: Vec2 } | { type: 'lungeLand'; at: Vec2 }
  | { type: 'lungeHeld'; at: Vec2 } | { type: 'crawlHit'; left: number } | { type: 'success' } | { type: 'fail' };

export const ASH_TIME = 90;
export const RINGS_NEED = 3;
/** Một túi rải được từng này mét. */
export const ASH_MAX = 28;
export const URN_REACH = 1.3;
export const LUNGE_WARN = 1.2;
export const LUNGE_RADIUS = 0.9;
/** Vệt tro cũ còn chắn được bấy lâu. */
export const LINE_LIFE = 9;
const GAP = 0.25;
const CLOSE = 0.6;
const LOOP_MIN = 4;
const WALL = 0.4;
const SPEED = 1.1;
const HASTE = 0.15;
const LUNGE_FAR = 3.2;
const LUNGE_REST = [4.4, 6.4] as const;
const LIVES = 4;
const FINE = 3;
const DAZE = 1.8;

export interface AshArea { minX: number; maxX: number; minZ: number; maxZ: number }
const inside = (q: Vec2, poly: Vec2[]): boolean => {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!; const b = poly[j]!;
    if (a.z > q.z !== b.z > q.z && q.x < ((b.x - a.x) * (q.z - a.z)) / (b.z - a.z) + a.x) hit = !hit;
  }
  return hit;
};

/** Nữ quỷ bò trên sàn, không qua được tro nhang trộn kim dương thủy. Vừa đi vừa rải cho khép kín một vòng quanh nó, đủ ba vòng thì sợi dây chuyền rơi ra. */
export class AshRitual {
  timeLeft = ASH_TIME;
  pos: Vec2;
  yaw = 0;
  ash = ASH_MAX;
  /** Vệt đang rải dở. */
  line: Vec2[] = [];
  /** Vệt cũ còn chắn đường. */
  old: { at: Vec2; left: number }[] = [];
  rings = 0;
  lives = LIVES;
  daze = 1.2;
  lunge: { at: Vec2; from: Vec2; left: number } | null = null;
  private goal: Vec2;
  private turnIn = 0;
  private lungeIn = 5;
  private done = false;

  constructor(from: Vec2, private box: AshArea, private urn: Vec2, private rng: () => number) { this.pos = { ...from }; this.goal = { ...from }; }

  /** Đặt sẵn một vệt thẳng qua các điểm này. */
  lay(points: Vec2[]): void {
    points.slice(1).forEach((b, i) => { const a = points[i]!; const n = Math.ceil(dist(a, b) / GAP); for (let k = 0; k <= n; k++) this.old.push({ at: { x: a.x + ((b.x - a.x) * k) / n, z: a.z + ((b.z - a.z) * k) / n }, left: LINE_LIFE }); });
  }

  step(dt: number, { player, interact }: { player: Vec2; interact: boolean }): AshEvent[] {
    if (this.done) return [];
    const out: AshEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.old = this.old.filter((q) => (q.left -= dt) > 0);
    if (this.ash < ASH_MAX && dist(player, this.urn) <= URN_REACH) { this.ash = ASH_MAX; out.push({ type: 'ashFull' }); }
    this.pour(player, interact, out);
    this.crawl(dt, player, out);
    if (this.rings >= RINGS_NEED) { this.done = true; out.push({ type: 'success' }); } else if (this.lives <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private drop(): void { this.old.push(...this.line.map((at) => ({ at, left: LINE_LIFE }))); this.line = []; }

  private pour(p: Vec2, on: boolean, out: AshEvent[]): void {
    if (!on || this.ash <= 0) { if (this.line.length) this.drop(); return; }
    const last = this.line.at(-1);
    if (last && dist(last, p) < GAP) return;
    if (last) this.ash = Math.max(0, this.ash - dist(last, p));
    this.line.push({ ...p });
    if (this.ash <= 0) out.push({ type: 'ashOut' });
    // Khép vòng khi chạm lại chỗ đã rải từ đủ lâu trước
    let far = 0;
    for (let i = this.line.length - 2; i >= 0; i--) {
      far += dist(this.line[i]!, this.line[i + 1]!);
      if (far < LOOP_MIN || dist(this.line[i]!, p) > CLOSE) continue;
      const poly = this.line.slice(i);
      if (inside(this.pos, poly)) { out.push({ type: 'ringShut', count: ++this.rings }); this.daze = DAZE; this.lunge = null; this.lungeIn = LUNGE_REST[0]; this.old = []; } else out.push({ type: 'ringEmpty' });
      this.line = [];
      return;
    }
  }

  private blocked(q: Vec2): boolean { const hit = (a: Vec2) => dist(a, q) < WALL && dist(a, q) < dist(a, this.pos); return this.old.some((o) => hit(o.at)) || this.line.some(hit); }

  private crawl(dt: number, p: Vec2, out: AshEvent[]): void {
    if (this.daze > 0) { this.daze = Math.max(0, this.daze - dt); return; }
    if (this.lunge) {
      if ((this.lunge.left -= dt) > 0) return;
      const { at } = this.lunge;
      this.lunge = null;
      this.lungeIn = LUNGE_REST[0] + (LUNGE_REST[1] - LUNGE_REST[0]) * this.rng();
      const n = Math.max(1, Math.ceil(dist(this.pos, at) / 0.15)); const from = this.pos;
      for (let i = 1; i <= n; i++) {
        const q = { x: from.x + ((at.x - from.x) * i) / n, z: from.z + ((at.z - from.z) * i) / n };
        if (this.blocked(q)) { this.daze = DAZE; out.push({ type: 'lungeHeld', at: { ...this.pos } }); return; }
        this.pos = q;
      }
      out.push({ type: 'lungeLand', at });
      if (dist(at, p) > LUNGE_RADIUS) return;
      this.lives--;
      this.timeLeft = Math.max(0, this.timeLeft - FINE);
      this.line = [];
      this.daze = DAZE;
      out.push({ type: 'crawlHit', left: this.lives });
      return;
    }
    if ((this.lungeIn -= dt) <= 0) {
      const d = dist(p, this.pos) || 1; const k = Math.min(1, LUNGE_FAR / d);
      const at = { x: this.pos.x + (p.x - this.pos.x) * k, z: this.pos.z + (p.z - this.pos.z) * k };
      this.lunge = { at, from: { ...this.pos }, left: LUNGE_WARN };
      this.yaw = Math.atan2(at.x - this.pos.x, at.z - this.pos.z);
      out.push({ type: 'lungeWarn', at });
      return;
    }
    if ((this.turnIn -= dt) <= 0 || dist(this.pos, this.goal) < 0.3) this.wander(p);
    const d = dist(this.pos, this.goal);
    if (d < 0.05) return;
    const m = Math.min(d, (SPEED + HASTE * this.rings) * dt); const q = { x: this.pos.x + ((this.goal.x - this.pos.x) / d) * m, z: this.pos.z + ((this.goal.z - this.pos.z) / d) * m };
    if (this.blocked(q)) { this.wander(p); return; }
    this.yaw = Math.atan2(q.x - this.pos.x, q.z - this.pos.z);
    this.pos = q;
  }
  private wander(p: Vec2): void {
    const b = this.box; let best = this.goal; let score = -1;
    for (let i = 0; i < 3; i++) { const q = { x: b.minX + (b.maxX - b.minX) * this.rng(), z: b.minZ + (b.maxZ - b.minZ) * this.rng() }; const s = dist(q, p); if (s > score) { best = q; score = s; } }
    this.goal = best;
    this.turnIn = 2.6;
  }
}
