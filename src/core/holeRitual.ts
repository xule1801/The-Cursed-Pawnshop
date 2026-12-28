import { dist, type Vec2 } from './types';

export type HoleEvent =
  | { type: 'stirred'; hole: number; old: boolean } | { type: 'peeked'; hole: number; old: boolean } | { type: 'caved'; hole: number; count: number }
  | { type: 'gotAway'; left: number } | { type: 'kidHit'; left: number; hole: number } | { type: 'lampOffered' } | { type: 'shadeHit'; left: number; at: Vec2 }
  | { type: 'shadeCut'; at: Vec2 } | { type: 'tricked'; left: number } | { type: 'lampStolen' }
  | { type: 'success' } | { type: 'fail' };

export const HOLE_TIME = 70;
/** Số hang phải đánh sập. */
export const CAVES = 4;
/** Để lão chạy thoát hay đánh nhầm chuột con từng này lần là khói tan hết. */
export const SLIPS = 4;
export const HOLE_REACH = 1.4;
export const LAMP_REACH = 1.3;
export const SHADE_REACH = 1.5;
/** Đất rung báo trước, rồi ló đầu lên một lúc. */
export const STIR = 2.2;
export const PEEK = 1.35;
const REST = 1;
const SHADE_HITS = 3;
const SHADE_SPEED = 0.62;
const TRICKS = 2;
const TRICK_COST = 10;
const SWING_CD = 0.45;
const CONE = 0.1;

/** Hun khói sáu hang chuột: đón đúng hang có ánh đèn vàng, đánh sập bốn hang. Cuối cùng lão dâng đèn: đừng cầm, đánh cái bóng đang bò tới. */
export class HoleRitual {
  timeLeft = HOLE_TIME;
  state: 'smoke' | 'offer' = 'smoke';
  /** Hang đang động: old là lão chuột, còn lại là chuột con. */
  stirs: { hole: number; old: boolean; up: boolean; left: number }[] = [];
  readonly caved = new Set<number>();
  slips = SLIPS;
  /** Cái bóng còng đang bò tới cây đèn. */
  shade: Vec2 | null = null;
  shadeHits = SHADE_HITS;
  tricks = TRICKS;
  private wait = 1;
  private last = -1;
  private cd = 0;
  private pressCd = 0;
  private done = false;

  constructor(readonly holes: Vec2[], readonly beg: Vec2, readonly from: Vec2, private rng: () => number) {}

  step(dt: number, { player, facing, interact, attack }: { player: Vec2; facing: number; interact: boolean; attack: boolean }): HoleEvent[] {
    if (this.done) return [];
    const out: HoleEvent[] = [];
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.cd = Math.max(0, this.cd - dt);
    this.pressCd = Math.max(0, this.pressCd - dt);
    const near = (q: Vec2, reach: number) => { const d = dist(player, q); return d <= reach && (d < 0.4 || ((q.x - player.x) * Math.sin(facing) + (q.z - player.z) * Math.cos(facing)) / d > CONE); };
    if (this.state === 'smoke') this.smoke(dt, attack, near, out);
    else {
      const s = this.shade!;
      const d = dist(s, this.beg);
      if (d <= 0.35) { this.done = true; out.push({ type: 'lampStolen' }, { type: 'fail' }); return out; }
      const k = Math.min(1, (SHADE_SPEED * dt) / d);
      this.shade = { x: s.x + (this.beg.x - s.x) * k, z: s.z + (this.beg.z - s.z) * k };
      if (attack && this.cd <= 0 && near(this.shade, SHADE_REACH)) {
        this.cd = SWING_CD;
        out.push({ type: 'shadeHit', left: --this.shadeHits, at: { ...this.shade } });
        if (this.shadeHits <= 0) { this.done = true; out.push({ type: 'shadeCut', at: { ...this.shade } }, { type: 'success' }); return out; }
      } else if (interact && this.pressCd <= 0 && dist(player, this.beg) <= LAMP_REACH) {
        this.pressCd = 1.2;
        this.timeLeft = Math.max(0, this.timeLeft - TRICK_COST);
        out.push({ type: 'tricked', left: --this.tricks });
      }
    }
    if (this.slips <= 0 || this.tricks <= 0 || this.timeLeft <= 0) { this.done = true; out.push({ type: 'fail' }); }
    return out;
  }

  private smoke(dt: number, attack: boolean, near: (q: Vec2, reach: number) => boolean, out: HoleEvent[]): void {
    if (!this.stirs.length) {
      if ((this.wait -= dt) > 0) return;
      const pool = this.holes.map((_, i) => i).filter((i) => !this.caved.has(i));
      const pick = (not: number[]) => { const p = pool.filter((i) => !not.includes(i)); return p[Math.floor(this.rng() * p.length) % p.length]!; };
      const old = pick([this.last]);
      this.last = old;
      this.stirs = [{ hole: old, old: true, up: false, left: STIR }, { hole: pick([old]), old: false, up: false, left: STIR }];
      for (const s of this.stirs) out.push({ type: 'stirred', hole: s.hole, old: s.old });
      return;
    }
    for (const s of this.stirs) {
      if ((s.left -= dt) > 0) continue;
      if (!s.up) { s.up = true; s.left = PEEK; out.push({ type: 'peeked', hole: s.hole, old: s.old }); continue; }
      if (s.old) out.push({ type: 'gotAway', left: --this.slips });
      this.rest();
      return;
    }
    if (!attack || this.cd > 0) return;
    const hit = this.stirs.find((s) => s.up && near(this.holes[s.hole]!, HOLE_REACH));
    if (!hit) return;
    this.cd = SWING_CD;
    if (!hit.old) { out.push({ type: 'kidHit', left: --this.slips, hole: hit.hole }); this.rest(); return; }
    this.caved.add(hit.hole);
    out.push({ type: 'caved', hole: hit.hole, count: this.caved.size });
    this.rest();
    if (this.caved.size < CAVES) return;
    this.state = 'offer';
    this.shade = { ...this.from };
    out.push({ type: 'lampOffered' });
  }
  private rest(): void { this.stirs = []; this.wait = REST; }
}
