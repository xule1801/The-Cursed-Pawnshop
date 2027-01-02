import type { Act, ActWorld } from './acts';
import { clampTo, inside, middle, off, pickOne, roll, shuffled, toLine, turn, yawTo } from './geo';
import { dist, type AttackDef, type Vec2 } from './types';

/** Chiêu riêng của các vụ 71–78. Cùng khuôn với acts.ts. */
const REACH = 2.2;

export const STROKES = { count: 3, warn: 1.15, half: 0.55, gap: 0.3, reach: 5.5, plant: 2.8 };
export interface Stroke { a: Vec2; b: Vec2; left: number }
/** Gậy phù kê viết ba nét chữ xuyên qua chỗ người đứng, nét nào viết xong là bùng cháy. Viết xong gậy cắm lại, quất gãy được. */
export class StrokesAct implements Act {
  readonly kind = 'strokes'; readonly daze = 3.6; won = false; lines: Stroke[] = []; stick: { at: Vec2; left: number } | null = null; private wait = 0; private burnt = 0;
  constructor(readonly def: AttackDef) {}
  prey(): Vec2 | null { return this.stick?.at ?? null; }
  /** Nét đang viết, chưa cháy. */
  get wet(): Stroke | null { const q = this.lines.at(-1); return q && q.left > 0 ? q : null; }
  step(dt: number, w: ActWorld): boolean {
    if (this.stick) {
      if (w.swing && w.aim([this.stick.at], REACH) >= 0) { w.cue('good', this.stick.at); this.won = this.burnt < 2; return true; }
      return (this.stick.left -= dt) <= 0;
    }
    const q = this.wet;
    if (q) {
      if ((q.left -= dt) > 0) return false; this.wait = STROKES.gap;
      if (toLine(w.player, q.a, q.b) <= STROKES.half && !w.dodging) { this.burnt++; w.hit(); w.cue('bad', w.player); }
      if (this.lines.length < STROKES.count) return false;
      const ends = [0.15, 0.3, 0.5, 0.7, 0.85].map((k) => ({ x: q.a.x + (q.b.x - q.a.x) * k, z: q.a.z + (q.b.z - q.a.z) * k })); const fit = (p: Vec2) => Math.abs(dist(p, w.player) - 2.6) + (dist(p, w.foe) < 1.8 ? 4 : 0) + (inside(w.arena, p, 0.6) ? 0 : 9);
      this.stick = { at: clampTo(w.arena, ends.sort((u, v) => fit(u) - fit(v))[0]!, 0.6), left: STROKES.plant }; w.cue('tick', this.stick.at); return false;
    }
    if ((this.wait -= dt) > 0) return false;
    const yaw = w.rng() * Math.PI; this.lines.push({ a: clampTo(w.arena, off(w.player, yaw, -STROKES.reach)), b: clampTo(w.arena, off(w.player, yaw, STROKES.reach)), left: STROKES.warn }); w.cue('tick', w.player); return false;
  }
}

export const BURROW = { last: 17, need: 2, speed: 4.1, turn: 1.9, slabs: 3, slab: 0.62, touch: 0.6, daze: 2.4 };
/** Trùng con ủi cát đuổi theo. Nó lao nhanh nhưng bẻ lái chậm: nấp sau vách đá cho nó đâm đầu vào rồi quất. */
export class BurrowAct implements Act {
  readonly kind = 'burrow'; readonly daze = 3.8; won = false; left = BURROW.last; at: Vec2; yaw: number; slabs: Vec2[] = []; /** Choáng còn bao lâu, lúc này quất được. */ stun = 0; struck = 0; private shy = 0;
  constructor(readonly def: AttackDef, w: ActWorld) {
    this.at = { ...w.foe }; this.yaw = yawTo(w.foe, w.player); if (dist(w.foe, w.player) < 3) this.back(w);
    for (let k = 0; k < 90 && this.slabs.length < BURROW.slabs; k++) { const q = roll(w.arena, w.rng, 1.9); if (this.slabs.every((s) => dist(s, q) > (k < 60 ? 3.4 : 2.2)) && dist(q, w.foe) > 2 && dist(q, w.player) > 0.9) this.slabs.push(q); }
    if (!this.slabs.length) this.slabs.push(middle(w.arena));
  }
  prey(p: Vec2): Vec2 | null { return this.stun > 0 && dist(this.at, p) <= 4 ? this.at : null; }
  /** Chỗ nấp: bên kia vách đá gần nhất, tính từ con trùng. */
  hide(p: Vec2): Vec2 { const s = [...this.slabs].sort((a, b) => dist(a, p) - dist(b, p))[0]!; return off(s, yawTo(this.at, s), 1.5); }
  step(dt: number, w: ActWorld): boolean {
    if ((this.left -= dt) <= 0) { if (!w.dodging) w.hit(); w.cue('bad', w.player); return true; }
    if (this.stun > 0) {
      if (w.swing && w.aim([this.at], REACH) >= 0) { this.struck++; w.cue('good', this.at); if (this.struck >= BURROW.need) { this.won = true; return true; } this.stun = 0; this.back(w); return false; }
      if ((this.stun -= dt) <= 0) this.back(w); return false;
    }
    if (this.shy > 0) { this.shy -= dt; return false; }
    const d = turn(yawTo(this.at, w.player) - this.yaw); this.yaw += Math.sign(d) * Math.min(Math.abs(d), BURROW.turn * dt); this.at = clampTo(w.arena, off(this.at, this.yaw, BURROW.speed * dt), 0.2);
    const s = this.slabs.find((q) => dist(q, this.at) <= BURROW.slab); if (s) { this.at = off(s, yawTo(s, this.at), BURROW.slab + 0.25); this.stun = BURROW.daze; w.cue('tick', this.at); return false; }
    if (dist(this.at, w.player) > BURROW.touch) return false;
    if (!w.dodging) { w.hit(); w.cue('bad', w.player); this.back(w); } return false;
  }
  private back(w: ActWorld): void { const a = w.arena; this.stun = 0; this.at = [a.minX, a.maxX].flatMap((x) => [a.minZ, a.maxZ].map((z) => clampTo(a, { x, z }, 0.9))).sort((u, v) => dist(v, w.player) - dist(u, w.player))[0]!; this.yaw = yawTo(this.at, w.player); this.shy = 1.4; }
}

export const CARAVAN = { waves: 3, need: 2, lanes: 4, warn: 1.9, speed: 17, rest: 0.55 };
/** Đoàn lạc đà sương băng ngang sân theo bốn làn, lượt nào cũng chừa một làn không có dấu móng. */
export class CaravanAct implements Act {
  readonly kind = 'caravan'; readonly daze = 3.7; won = false; wave: { free: number; dir: 1 | -1; warn: number; x: number } | null = null; private sent = 0; private good = 0; private rest = 0; private hurt = false;
  constructor(readonly def: AttackDef, private first: ActWorld) {}
  prey(): null { return null; }
  lane(p: Vec2): number { const a = this.first.arena; return Math.min(CARAVAN.lanes - 1, Math.max(0, Math.floor(((p.z - a.minZ) / (a.maxZ - a.minZ)) * CARAVAN.lanes))); }
  mid(i: number): number { const a = this.first.arena; return a.minZ + ((i + 0.5) / CARAVAN.lanes) * (a.maxZ - a.minZ); }
  step(dt: number, w: ActWorld): boolean {
    const q = this.wave; const a = w.arena;
    if (!q) {
      if ((this.rest -= dt) > 0) return false; if (this.sent >= CARAVAN.waves) { this.won = this.good >= CARAVAN.need; return true; }
      const at = this.lane(w.player); const near = [0, 1, 2, 3].filter((i) => i !== at && Math.abs(i - at) <= 2); const dir = this.sent % 2 ? -1 : 1;
      this.wave = { free: near[pickOne(near.length, w.rng)]!, dir, warn: CARAVAN.warn, x: dir > 0 ? a.minX - 1.5 : a.maxX + 1.5 }; this.sent++; this.hurt = false; w.cue('tick', w.player); return false;
    }
    if (q.warn > 0) { q.warn -= dt; return false; }
    const was = q.x; q.x += q.dir * CARAVAN.speed * dt;
    if ((was - w.player.x) * (q.x - w.player.x) <= 0 && !this.hurt && this.lane(w.player) !== q.free && !w.dodging) { this.hurt = true; w.hit(); w.cue('bad', w.player); }
    if (q.dir > 0 ? q.x < a.maxX + 1.5 : q.x > a.minX - 1.5) return false;
    if (!this.hurt) { this.good++; w.cue('good', w.player); } this.wave = null; this.rest = CARAVAN.rest; return false;
  }
}

export const STARS = { rounds: 2, each: 0.26, fuse: 1.15, safe: 1.3, dark: 2, rest: 0.5 };
/** Cửu tinh: bảy ngôi sao sáng dần rồi cùng nổ, hai ngôi còn tối là chỗ đứng được. */
export class StarsAct implements Act {
  readonly kind = 'stars'; readonly daze = 3.8; won = false; spots: Vec2[]; order: number[] = []; /** Đã sáng mấy ngôi. */ lit = 0; fuse: number = STARS.fuse; round = 0; private clock = 0; private good = 0; private rest = 0;
  constructor(readonly def: AttackDef, w: ActWorld) { const m = middle(w.arena); const sx = (w.arena.maxX - w.arena.minX) * 0.32; const sz = (w.arena.maxZ - w.arena.minZ) * 0.32; this.spots = Array.from({ length: 9 }, (_, i) => ({ x: m.x + ((i % 3) - 1) * sx, z: m.z + (Math.floor(i / 3) - 1) * sz })); this.deal(w); }
  prey(): null { return null; }
  isLit(i: number): boolean { return this.order.slice(0, this.lit).includes(i); }
  /** Những ngôi sẽ không sáng. */
  get dark(): number[] { return this.spots.map((_, i) => i).filter((i) => !this.order.includes(i)); }
  get done(): boolean { return this.lit >= this.order.length; }
  private deal(w: ActWorld): void {
    const all = this.spots.map((_, i) => i); const far = all.filter((i) => { const d = dist(this.spots[i]!, w.player); return d > 1.6 && d < 6; }); const a = far[pickOne(far.length, w.rng)] ?? 4; const b = shuffled(all.filter((i) => i !== a), w.rng)[0]!;
    this.order = shuffled(all.filter((i) => i !== a && i !== b), w.rng); this.lit = 0; this.clock = STARS.each; this.fuse = STARS.fuse; this.round++;
  }
  step(dt: number, w: ActWorld): boolean {
    if (this.rest > 0) { if ((this.rest -= dt) <= 0) this.deal(w); return false; }
    if (!this.done) { if ((this.clock -= dt) <= 0) { this.clock += STARS.each; this.lit++; w.cue('tick', this.spots[this.order[this.lit - 1]!]!); } return false; }
    if ((this.fuse -= dt) > 0) return false;
    if (this.dark.some((i) => dist(this.spots[i]!, w.player) <= STARS.safe)) { this.good++; w.cue('good', w.player); } else if (!w.dodging) { w.hit(); w.cue('bad', w.player); }
    if (this.round >= STARS.rounds) { this.won = this.good >= STARS.rounds; return true; }
    this.rest = STARS.rest; return false;
  }
}

export const GRAVEL = { blasts: 3, need: 2, warn: 1.75, rest: 0.7, wide: 0.62, near: 2.6 };
/** Lang vương phun sỏi khắp phòng. Núp sau hình nhân cát, mỗi hình nhân chỉ chắn được một lượt. */
export class GravelAct implements Act {
  readonly kind = 'gravel'; readonly daze = 3.7; won = false; from: Vec2; men: { at: Vec2; up: boolean }[] = []; warn = 0; blow = 0; private sent = 0; private good = 0; private rest = 0.4;
  constructor(readonly def: AttackDef, w: ActWorld) {
    this.from = { ...w.foe }; const room = (k: number) => k < 90 ? 2.3 : 1.4;
    for (let k = 0; k < 160 && this.men.length < GRAVEL.blasts + 1; k++) { const q = roll(w.arena, w.rng, 1.5); const d = dist(q, this.from); if (d < 2.3 || (d > 5.6 && k < 90)) continue; if (!inside(w.arena, off(q, yawTo(this.from, q), 1.2), 0.1)) continue; if (this.men.every((m) => dist(m.at, q) > room(k))) this.men.push({ at: q, up: true }); }
    if (!this.men.length) this.men.push({ at: off(this.from, yawTo(this.from, middle(w.arena)), 2.4), up: true });
  }
  prey(): null { return null; }
  cover(p: Vec2): number { return this.men.findIndex((m) => m.up && dist(m.at, p) <= GRAVEL.near && dist(this.from, m.at) < dist(this.from, p) && toLine(m.at, this.from, p) <= GRAVEL.wide); }
  /** Chỗ nấp gần nhất. */
  hide(p: Vec2): Vec2 | null { return this.men.filter((m) => m.up).map((m) => off(m.at, yawTo(this.from, m.at), 1.05)).sort((a, b) => dist(a, p) - dist(b, p))[0] ?? null; }
  step(dt: number, w: ActWorld): boolean {
    this.blow = Math.max(0, this.blow - dt);
    if (this.warn <= 0) { if ((this.rest -= dt) > 0) return false; if (this.sent >= GRAVEL.blasts) { this.won = this.good >= GRAVEL.need; return true; } this.sent++; this.warn = GRAVEL.warn; w.cue('tick', this.from); return false; }
    if ((this.warn -= dt) > 0) return false;
    this.warn = 0; this.rest = GRAVEL.rest; this.blow = 0.45; const i = this.cover(w.player);
    if (i >= 0) { this.men[i]!.up = false; this.good++; w.cue('good', this.men[i]!.at); } else if (!w.dodging) { w.hit(); w.cue('bad', w.player); }
    return false;
  }
}

export const BEHIND = { times: 3, need: 2, hide: 1.05, show: 1.2, near: 1.55 };
/** Ảnh sát chìm vào bóng tối, lần nào cũng trồi lên ngay sau lưng. Quay lại quất trước khi lưỡi đao tới. */
export class BehindAct implements Act {
  readonly kind = 'behind'; readonly daze = 3.6; won = false; at: Vec2 | null = null; /** Còn bao lâu tới nhịp sau. */ left: number = BEHIND.hide; private sent = 0; private good = 0; private was: Vec2; private head: number;
  constructor(readonly def: AttackDef, w: ActWorld) { this.was = { ...w.player }; this.head = yawTo(w.player, w.foe); }
  prey(): Vec2 | null { return this.at; }
  step(dt: number, w: ActWorld): boolean {
    if (dist(this.was, w.player) > 0.02) { this.head = yawTo(this.was, w.player); this.was = { ...w.player }; }
    if (this.at) {
      if (w.swing && w.aim([this.at], REACH + 0.4) >= 0) { this.good++; w.cue('good', this.at); this.next(); return this.over(); }
      if ((this.left -= dt) > 0) return false;
      if (!w.dodging) { w.hit(); w.cue('bad', w.player); } this.next(); return this.over();
    }
    if ((this.left -= dt) > 0) return false;
    const yaws = [Math.PI, Math.PI - 0.7, Math.PI + 0.7, Math.PI - 1.4, Math.PI + 1.4, 0].map((d) => off(w.player, this.head + d, BEHIND.near)); this.at = yaws.find((q) => inside(w.arena, q, 0.1)) ?? clampTo(w.arena, yaws[0]!, 0.1); this.left = BEHIND.show; this.sent++; w.cue('tick', this.at); return false;
  }
  private next(): void { this.at = null; this.left = BEHIND.hide; }
  private over(): boolean { if (this.sent < BEHIND.times) return false; this.won = this.good >= BEHIND.need; return true; }
}

export const HANDS = { last: 10.5, long: 6.6, short: 3.1, fast: 1, slow: -0.62, half: 0.26, grace: 1.3, from: 2.2 };
/** Hai kim đồng hồ quét quanh giữa sân: kim dài đuổi theo, kim ngắn chạy ngược. Tới năm giờ mười hai thì đổi chiều. */
export class HandsAct implements Act {
  readonly kind = 'hands'; readonly daze = 3.9; won = false; left = HANDS.last; mid: Vec2; long: number; short: number; /** 1 hoặc -1: chiều quay của kim dài. */ way: 1 | -1; touched = 0; private grace = 0; private turned = false;
  constructor(readonly def: AttackDef, w: ActWorld) { this.mid = middle(w.arena); this.way = w.rng() < 0.5 ? 1 : -1; const y = yawTo(this.mid, w.player); this.long = y - this.way * HANDS.from; this.short = y + Math.PI; }
  prey(): null { return null; }
  on(p: Vec2): boolean { return toLine(p, this.mid, off(this.mid, this.long, HANDS.long)) <= HANDS.half || toLine(p, this.mid, off(this.mid, this.short, HANDS.short)) <= HANDS.half; }
  step(dt: number, w: ActWorld): boolean {
    this.long += this.way * HANDS.fast * dt; this.short += this.way * HANDS.slow * dt; this.grace = Math.max(0, this.grace - dt);
    if (!this.turned && this.left <= HANDS.last / 2) { this.turned = true; this.way = this.way > 0 ? -1 : 1; w.cue('tick', this.mid); }
    if (this.grace <= 0 && !w.dodging && this.on(w.player)) { this.touched++; this.grace = HANDS.grace; w.hit(); w.cue('bad', w.player); }
    if ((this.left -= dt) > 0) return false;
    this.won = this.touched <= 1; if (this.won) w.cue('good', this.mid); return true;
  }
}

export const WHISPER = { rounds: 3, need: 2, pick: 5, beat: 0.9, rest: 0.55, spread: 3.3 };
/** Bốn thùng loa cùng nói. Ba thùng đập chung một nhịp, thùng có con trùng thì lệch nửa nhịp. */
export class WhisperAct implements Act {
  readonly kind = 'whisper'; readonly daze = 3.9; won = false; loud: Vec2[]; liar = 0; left: number = WHISPER.pick; t = 0; round = 1; rest = 0; private good = 0;
  constructor(readonly def: AttackDef, w: ActWorld) { const m = middle(w.arena); const s = WHISPER.spread; this.loud = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => ({ x: m.x + x! * s, z: m.z + z! * s })); this.liar = pickOne(4, w.rng); }
  prey(): null | false { return this.rest > 0 ? null : false; }
  /** Màng loa phồng bao nhiêu lúc này, 0–1. */
  swell(i: number): number { const k = (this.t / WHISPER.beat + (i === this.liar ? 0.5 : 0)) % 1; return Math.max(0, 1 - k * 2.6); }
  step(dt: number, w: ActWorld): boolean {
    this.t += dt;
    if (this.rest > 0) { if ((this.rest -= dt) <= 0) { this.round++; this.liar = (this.liar + 1 + pickOne(3, w.rng)) % 4; this.left = WHISPER.pick; w.cue('tick', w.player); } return false; }
    const i = w.swing ? w.aim(this.loud, REACH) : -1;
    if (i === this.liar) { this.good++; w.cue('good', this.loud[i]!); } else if (i >= 0 || (this.left -= dt) <= 0) { w.hit(); w.cue('bad', w.player); } else return false;
    if (this.round >= WHISPER.rounds) { this.won = this.good >= WHISPER.need; return true; }
    this.rest = WHISPER.rest; return false;
  }
}

export const ACTS2 = { strokes: StrokesAct, burrow: BurrowAct, caravan: CaravanAct, stars: StarsAct, gravel: GravelAct, behind: BehindAct, hands: HandsAct, whisper: WhisperAct };
