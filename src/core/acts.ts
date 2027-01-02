import { ACTS2 } from './acts2';
import { ACTS3 } from './acts3';
import { ACTS4 } from './acts4';
import { ACTS5 } from './acts5';
import { dist, type AttackDef, type Vec2 } from './types';

/** Chiêu riêng của các vụ từ 63 trở đi. Mỗi chiêu tự giữ trạng thái; trận đánh chỉ bước nó và nghe nó báo. */
export type ActKind = 'wail' | 'mimic' | 'hairs' | 'tails' | 'orb' | 'measure' | 'palm' | 'shells'
  | 'strokes' | 'burrow' | 'caravan' | 'stars' | 'gravel' | 'behind' | 'hands' | 'whisper'
  | 'mud' | 'tilt' | 'breath' | 'freeze' | 'veils' | 'seal' | 'thread' | 'chorus'
  | 'steps' | 'drop' | 'finger' | 'steam' | 'pounce' | 'roots' | 'walls'
  | 'coffin' | 'imps' | 'rings' | 'bulls' | 'tiles' | 'quills' | 'web';
/** on: vừa bắt đầu; tick: báo nhịp; good: người chơi làm đúng một lượt; bad: lỡ một lượt; held: phá được cả chiêu; out: hết chiêu. */
export type ActCue = 'on' | 'tick' | 'good' | 'bad' | 'held' | 'out';
export interface Arena4 { minX: number; maxX: number; minZ: number; maxZ: number }
export interface ActWorld {
  player: Vec2; foe: Vec2; arena: Arena4; rng: () => number; dodging: boolean;
  /** Vừa vung roi ở bước này. */
  swing: boolean;
  /** Thứ nằm trong tầm roi, gần hướng mặt nhất; -1 là không có. */
  aim(list: Vec2[], reach: number): number;
  hit(): void; cue(cue: ActCue, at?: Vec2): void;
}
export interface Act {
  readonly kind: ActKind; readonly def: AttackDef;
  /** Phá được thì nó hở sườn bao lâu. */
  readonly daze: number;
  /** Trả về true khi xong: won là người chơi phá được chiêu. */
  step(dt: number, w: ActWorld): boolean; won: boolean;
  /** Mục tiêu roi nên ngắm vào thay cho con tà vật; null thì ngắm nó, false thì không ngắm hộ. */
  prey(p: Vec2): Vec2 | null | false;
}

const yawTo = (a: Vec2, b: Vec2) => Math.atan2(b.x - a.x, b.z - a.z);
const off = (a: Vec2, yaw: number, r: number): Vec2 => ({ x: a.x + Math.sin(yaw) * r, z: a.z + Math.cos(yaw) * r });
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const inside = (a: Arena4, p: Vec2, m = 0) => p.x >= a.minX + m && p.x <= a.maxX - m && p.z >= a.minZ + m && p.z <= a.maxZ - m;
const clamp = (a: Arena4, p: Vec2, m = 0): Vec2 => ({ x: Math.min(a.maxX - m, Math.max(a.minX + m, p.x)), z: Math.min(a.maxZ - m, Math.max(a.minZ + m, p.z)) });
const step = (a: Vec2, b: Vec2, d: number) => { const l = dist(a, b); if (l < 1e-6) return; const k = Math.min(1, d / l); a.x += (b.x - a.x) * k; a.z += (b.z - a.z) * k; };
export const WHIP = 2.2;

export const WAIL = { rings: 3, need: 2, every: 2.5, hold: 1.05, speed: 3.3, from: 1.1, gap: 0.42, far: 15 };
export interface WailRing { gap: number; r: number; hold: number; passed: boolean }
/** Quỷ mẹ gào khóc: ba vòng lan ra, mỗi vòng hở một khe. Đứng đúng khe lúc vòng đi qua thì không bị cuốn theo. */
export class WailAct implements Act {
  readonly kind = 'wail'; readonly daze = 3.4; won = false; at: Vec2; rings: WailRing[] = [];
  private sent = 0; private wait = 0; private good = 0;
  constructor(readonly def: AttackDef, w: ActWorld) { this.at = { ...w.foe }; }
  prey(): null { return null; }
  /** Hướng cái khe của vòng sắp tới chỗ này. */
  next(p: Vec2): number | undefined { const d = dist(this.at, p); return this.rings.filter((q) => !q.passed && q.r < d).sort((a, b) => b.r - a.r)[0]?.gap; }
  step(dt: number, w: ActWorld): boolean {
    if (this.sent < WAIL.rings && (this.wait -= dt) <= 0) {
      const yaw = yawTo(this.at, w.player); const r = Math.max(2, dist(this.at, w.player)); let gap = yaw;
      for (let i = 0; i < 24; i++) { const q = yaw + (w.rng() < 0.5 ? -1 : 1) * (0.55 + 0.6 * w.rng()); if (inside(w.arena, off(this.at, q, r), 0.3)) { gap = q; break; } }
      if (gap === yaw) gap = yawTo(this.at, { x: (w.arena.minX + w.arena.maxX) / 2, z: (w.arena.minZ + w.arena.maxZ) / 2 });
      this.rings.push({ gap, r: WAIL.from, hold: WAIL.hold, passed: false }); this.sent++; this.wait = WAIL.every; w.cue('tick', this.at);
    }
    const d = dist(this.at, w.player);
    for (const q of this.rings) {
      if (q.hold > 0) { q.hold -= dt; continue; }
      q.r += WAIL.speed * dt;
      if (q.passed || q.r < d) continue;
      q.passed = true;
      if (Math.abs(turn(yawTo(this.at, w.player) - q.gap)) <= WAIL.gap + 0.25 / Math.max(1, d)) { this.good++; w.cue('good', w.player); }
      else if (!w.dodging) { w.hit(); w.cue('bad', w.player); }
    }
    this.rings = this.rings.filter((q) => q.r < WAIL.far && !(q.passed && q.r > d + 5));
    if (this.sent < WAIL.rings || this.rings.some((q) => !q.passed)) return false;
    this.won = this.good >= WAIL.need; return true;
  }
}

export const MIMIC = { last: 13, need: 2, speed: 6, burn: 0.75, back: 1.6 };
/** Người giấy bắt chước: đứng đối xứng với người chơi qua giữa sân. Dẫn nó bước vào hai chậu than. */
export class MimicAct implements Act {
  readonly kind = 'mimic'; readonly daze = 3.8; won = false; left = MIMIC.last; twin: Vec2; pan: Vec2; burnt = 0; private mid: Vec2;
  constructor(readonly def: AttackDef, w: ActWorld) {
    this.mid = { x: (w.arena.minX + w.arena.maxX) / 2, z: (w.arena.minZ + w.arena.maxZ) / 2 }; this.twin = { ...w.foe }; this.pan = this.place(w);
  }
  prey(): null { return null; }
  private flip(p: Vec2): Vec2 { return { x: 2 * this.mid.x - p.x, z: 2 * this.mid.z - p.z }; }
  /** Chỗ người chơi phải đứng để bóng giấy giẫm vào chậu than. */
  lead(): Vec2 { return this.flip(this.pan); }
  private place(w: ActWorld): Vec2 {
    let best = this.mid; let most = -1;
    for (let i = 0; i < 30; i++) {
      const q = { x: w.arena.minX + 0.8 + w.rng() * (w.arena.maxX - w.arena.minX - 1.6), z: w.arena.minZ + 0.8 + w.rng() * (w.arena.maxZ - w.arena.minZ - 1.6) };
      const s = this.flip(q); const fit = Math.min(dist(q, this.twin), 3) + Math.min(dist(s, w.foe), 2) + Math.min(dist(q, s), 2.4) - (dist(s, w.player) > 7 ? 3 : 0); if (fit > most) { most = fit; best = q; }
    }
    return best;
  }
  step(dt: number, w: ActWorld): boolean {
    step(this.twin, this.flip(w.player), MIMIC.speed * dt);
    if (dist(this.twin, this.pan) <= MIMIC.burn) { this.burnt++; w.cue('good', this.pan); if (this.burnt >= MIMIC.need) { this.won = true; return true; } this.pan = this.place(w); }
    if ((this.left -= dt) > 0) return false;
    if (!w.dodging) w.hit(); w.cue('bad', w.player); return true;
  }
}

export const HAIRS = { count: 3, need: 2, speed: 1.35, from: 4.6, home: 0.5 };
/** Ba sợi tóc bị nhổ bay về phía nó. Sợi nào tới nơi là nó vẽ thêm được một nét mặt mình. */
export class HairsAct implements Act {
  readonly kind = 'hairs'; readonly daze = 3.6; won = false; to: Vec2; hairs: { at: Vec2; id: number }[] = []; private cut = 0;
  constructor(readonly def: AttackDef, w: ActWorld) {
    this.to = { ...w.foe }; const base = w.rng() * Math.PI * 2;
    const spots = Array.from({ length: 24 }, (_, i) => clamp(w.arena, off(this.to, base + (i / 24) * Math.PI * 2, HAIRS.from + (i % 3) * 0.9), 0.3)).filter((q) => dist(q, this.to) > 3.2);
    for (let id = 0; id < HAIRS.count; id++) {
      const q = spots.map((s) => ({ s, f: Math.min(3, ...this.hairs.map((h) => dist(h.at, s))) - 0.35 * dist(s, w.player) + 0.5 * dist(s, this.to) * id })).sort((a, b) => b.f - a.f)[0]; this.hairs.push({ at: { ...(q?.s ?? w.player) }, id });
    }
  }
  prey(p: Vec2): Vec2 | null { return this.hairs.map((h) => h.at).filter((h) => dist(h, p) <= WHIP + 0.3).sort((a, b) => dist(a, p) - dist(b, p))[0] ?? null; }
  step(dt: number, w: ActWorld): boolean {
    if (w.swing) { const i = w.aim(this.hairs.map((h) => h.at), WHIP); if (i >= 0) { const [h] = this.hairs.splice(i, 1); this.cut++; w.cue('good', h!.at); } }
    for (const h of [...this.hairs]) { step(h.at, this.to, HAIRS.speed * dt); if (dist(h.at, this.to) <= HAIRS.home) { this.hairs.splice(this.hairs.indexOf(h), 1); w.hit(); w.cue('bad', h.at); } }
    if (this.hairs.length) return false;
    this.won = this.cut >= HAIRS.need; return true;
  }
}

export const TAILS = { count: 3, need: 2, warn: 0.95, wide: 1.35, stuck: 2.3, gap: 0.55 };
/** Ba cái đuôi quật xuống từng cái một chỗ người đứng. Quật hụt thì đuôi cắm vào đất, quất được. */
export class TailsAct implements Act {
  readonly kind = 'tails'; readonly daze = 3.5; won = false; fall: { at: Vec2; left: number } | null = null; stuck: { at: Vec2; left: number }[] = []; private sent = 0; private wait = 0; private struck = 0;
  constructor(readonly def: AttackDef) {}
  prey(p: Vec2): Vec2 | null { return this.stuck.map((h) => h.at).filter((h) => dist(h, p) <= WHIP + 0.3).sort((a, b) => dist(a, p) - dist(b, p))[0] ?? null; }
  step(dt: number, w: ActWorld): boolean {
    if (w.swing) { const i = w.aim(this.stuck.map((h) => h.at), WHIP); if (i >= 0) { const [h] = this.stuck.splice(i, 1); this.struck++; w.cue('good', h!.at); } }
    this.stuck = this.stuck.filter((h) => (h.left -= dt) > 0);
    if (this.fall) {
      if ((this.fall.left -= dt) <= 0) { const at = this.fall.at; this.fall = null; this.wait = TAILS.gap; if (dist(at, w.player) <= TAILS.wide && !w.dodging) { w.hit(); w.cue('bad', at); } else { this.stuck.push({ at, left: TAILS.stuck }); w.cue('tick', at); } }
    } else if (this.sent < TAILS.count && (this.wait -= dt) <= 0) { this.sent++; this.fall = { at: { ...w.player }, left: TAILS.warn }; }
    if (this.sent < TAILS.count || this.fall || this.stuck.length) return false;
    this.won = this.struck >= TAILS.need; return true;
  }
}

export const ORB = { speed: 4.4, more: 1.3, need: 3, hit: 0.6, last: 22 };
/** Quả cầu đá sư tử: nó tát cầu tới, mình quất trả lại. Mỗi lượt cầu lăn nhanh hơn. */
export class OrbAct implements Act {
  readonly kind = 'orb'; readonly daze = 3.8; won = false; at: Vec2; /** Cầu đang lăn về phía người chơi. */ home = true; back = 0; private left = ORB.last;
  constructor(readonly def: AttackDef, w: ActWorld) { const y = yawTo(w.foe, w.player); this.at = clamp(w.arena, off(w.foe, y, 0.8)); }
  get speed(): number { return ORB.speed + this.back * ORB.more; }
  prey(p: Vec2): Vec2 | null { return this.home && dist(this.at, p) <= 4 ? this.at : null; }
  step(dt: number, w: ActWorld): boolean {
    if ((this.left -= dt) <= 0) return true;
    if (this.home) {
      step(this.at, w.player, this.speed * dt);
      if (w.swing && w.aim([this.at], WHIP) >= 0) { this.home = false; this.back++; w.cue('good', this.at); return false; }
      if (dist(this.at, w.player) > ORB.hit) return false;
      if (!w.dodging) { w.hit(); w.cue('bad', w.player); } return true;
    }
    step(this.at, w.foe, (this.speed + 2) * dt);
    if (dist(this.at, w.foe) > 0.9) return false;
    if (this.back >= ORB.need) { this.won = true; return true; }
    this.home = true; w.cue('tick', this.at); return false;
  }
}

export const MEASURE = { rounds: 2, warn: 3, near: 1.15, gap: 0.5, posts: 4 };
/** Rắn rướn lên đo người: đứng cạnh cột đá cao hơn nó thì nó thua, đứng chỗ thấp thì nó đớp. */
export class MeasureAct implements Act {
  readonly kind = 'measure'; readonly daze = 3.6; won = false; posts: { at: Vec2; tall: boolean }[] = []; left = MEASURE.warn; round = 0; private good = 0; private rest = 0;
  constructor(readonly def: AttackDef, w: ActWorld) { this.raise(w); }
  prey(_p: Vec2): null { return null; }
  private raise(w: ActWorld): void {
    this.posts = []; const a = w.arena;
    for (let k = 0; k < 200 && this.posts.length < MEASURE.posts; k++) { const loose = k > 120; const q = { x: a.minX + 0.9 + w.rng() * (a.maxX - a.minX - 1.8), z: a.minZ + 0.9 + w.rng() * (a.maxZ - a.minZ - 1.8) }; const d = dist(q, w.player); if (d < 2 || d > 6.5 || dist(q, w.foe) < (loose ? 1.2 : 2) || this.posts.some((x) => dist(x.at, q) < (loose ? 1.5 : 2.6))) continue; this.posts.push({ at: q, tall: false }); }
    if (!this.posts.length) this.posts.push({ at: clamp(a, { x: w.player.x + 2, z: w.player.z }, 0.5), tall: false });
    this.posts[Math.floor(w.rng() * this.posts.length) % this.posts.length]!.tall = true; this.left = MEASURE.warn; this.round++;
  }
  step(dt: number, w: ActWorld): boolean {
    if (this.rest > 0) { if ((this.rest -= dt) <= 0) { this.raise(w); w.cue('tick', w.foe); } return false; }
    if ((this.left -= dt) > 0) return false;
    const q = this.posts.find((x) => x.tall)!;
    if (dist(q.at, w.player) <= MEASURE.near) { this.good++; w.cue('good', q.at); } else if (!w.dodging) { w.hit(); w.cue('bad', w.player); }
    if (this.round >= MEASURE.rounds) { this.won = this.good >= MEASURE.rounds; return true; }
    this.rest = MEASURE.gap; return false;
  }
}

export const PALM = { rounds: 3, need: 2, warn: 1.55, line: 1.9, rest: 0.75 };
/** Bàn tay Phật giả: bóng bàn tay phủ nửa sân chỗ người đứng. Chạy qua nửa bên kia trước khi tay giáng xuống. */
export class PalmAct implements Act {
  readonly kind = 'palm'; readonly daze = 3.7; won = false; /** on: một điểm trên ranh giới; yaw: hướng sang nửa an toàn. */ palm: { on: Vec2; yaw: number; left: number } | null = null; private sent = 0; private good = 0; private rest = 0.1;
  constructor(readonly def: AttackDef) {}
  prey(): null { return null; }
  private side(p: Vec2): number { const q = this.palm; return q ? (p.x - q.on.x) * Math.sin(q.yaw) + (p.z - q.on.z) * Math.cos(q.yaw) : 1; }
  under(p: Vec2): boolean { return this.side(p) < 0; }
  /** Chỗ gần nhất ở nửa an toàn. */
  safe(p: Vec2): Vec2 | null { return this.palm && this.side(p) < 0.4 ? off(p, this.palm.yaw, 0.45 - this.side(p)) : null; }
  step(dt: number, w: ActWorld): boolean {
    if (!this.palm) {
      if ((this.rest -= dt) > 0) return false; if (this.sent >= PALM.rounds) { this.won = this.good >= PALM.need; return true; }
      const mid = { x: (w.arena.minX + w.arena.maxX) / 2, z: (w.arena.minZ + w.arena.maxZ) / 2 }; let yaw = dist(mid, w.player) > 0.3 ? yawTo(w.player, mid) : 0;
      for (let i = 0; i < 20; i++) { const y = w.rng() * Math.PI * 2; if (inside(w.arena, off(w.player, y, PALM.line + 1.1), 0.3)) { yaw = y; break; } }
      this.palm = { on: off(w.player, yaw, PALM.line), yaw, left: PALM.warn }; this.sent++; w.cue('tick', w.player); return false;
    }
    if ((this.palm.left -= dt) > 0) return false;
    if (!this.under(w.player)) { this.good++; w.cue('good', w.player); } else if (!w.dodging) { w.hit(); w.cue('bad', w.player); }
    this.palm = null; this.rest = PALM.rest; return false;
  }
}

export const SHELLS = { show: 1.3, swaps: 5, swap: 0.72, pick: 6, apart: 2.3, /** Hàng vỏ cách thân nó ít nhất chừng này. */ clear: 2.5 };
/** Ba vỏ trai tráo chỗ: một vỏ ngậm ngọc. Nhìn theo vỏ đó mà quất, quất nhầm là bị kẹp. */
export class ShellsAct implements Act {
  readonly kind = 'shells'; readonly daze = 4; won = false; phase: 'show' | 'swap' | 'pick' = 'show'; left = SHELLS.show; shells: { at: Vec2; pearl: boolean }[]; private spots: Vec2[]; private order = [0, 1, 2]; private done = 0; private pair: [number, number] = [0, 1];
  constructor(readonly def: AttackDef, w: ActWorld) {
    const mid = { x: (w.arena.minX + w.arena.maxX) / 2, z: (w.arena.minZ + w.arena.maxZ) / 2 }; let z = mid.z; if (Math.abs(w.foe.z - z) < SHELLS.clear) { const s = w.player.z >= w.foe.z ? 1 : -1; const room = (k: number) => w.foe.z + k * SHELLS.clear > w.arena.minZ + 0.8 && w.foe.z + k * SHELLS.clear < w.arena.maxZ - 0.8; z = w.foe.z + (room(s) ? s : -s) * SHELLS.clear; }
    this.spots = [-1, 0, 1].map((k) => ({ x: mid.x + k * SHELLS.apart, z })); const i = Math.floor(w.rng() * 3) % 3; this.shells = this.spots.map((at, k) => ({ at: { ...at }, pearl: k === i }));
  }
  prey(_p: Vec2): null | false { return this.phase === 'pick' ? false : null; }
  step(dt: number, w: ActWorld): boolean {
    this.left -= dt;
    if (this.phase === 'swap') { const k = 1 - Math.max(0, this.left) / SHELLS.swap; const u = k * k * (3 - 2 * k); this.pair.forEach((s, n) => { const a = this.spots[this.order[s]!]!; const b = this.spots[this.order[this.pair[1 - n]!]!]!; const q = this.shells[s]!.at; q.x = a.x + (b.x - a.x) * u; q.z = a.z + (n ? -1 : 1) * 0.95 * Math.sin(u * Math.PI); }); }
    if (this.phase === 'pick' && w.swing) { const i = w.aim(this.shells.map((s) => s.at), WHIP); if (i >= 0) { const s = this.shells[i]!; if (s.pearl) { this.won = true; w.cue('good', s.at); } else { w.hit(); w.cue('bad', s.at); } return true; } }
    if (this.left > 0) return false;
    if (this.phase === 'pick') { w.hit(); w.cue('bad', w.player); return true; }
    if (this.phase === 'swap') { const [a, b] = this.pair; [this.order[a], this.order[b]] = [this.order[b]!, this.order[a]!]; for (const s of this.pair) this.shells[s]!.at = { ...this.spots[this.order[s]!]! }; this.done++; }
    if (this.done >= SHELLS.swaps) { this.phase = 'pick'; this.left = SHELLS.pick; w.cue('tick', this.shells[1]!.at); return false; }
    this.phase = 'swap'; this.left = SHELLS.swap; const o = Math.floor(w.rng() * 3) % 3; this.pair = [(o + 1) % 3, (o + 2) % 3]; return false;
  }
}

export const ACTS: Record<ActKind, new (def: AttackDef, w: ActWorld) => Act> = { wail: WailAct, mimic: MimicAct, hairs: HairsAct, tails: TailsAct, orb: OrbAct, measure: MeasureAct, palm: PalmAct, shells: ShellsAct, ...ACTS2, ...ACTS3, ...ACTS4, ...ACTS5 };
