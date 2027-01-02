import type { Act, ActWorld } from './acts';
import { clampTo, go, inside, middle, off, pickOne, shuffled, toLine, yawTo } from './geo';
import { dist, type AttackDef, type Vec2 } from './types';

/** Chiêu riêng của các vụ 94–100. Cùng khuôn với acts.ts. */
const REACH = 2.2;

export const COFFIN = { need: 3, last: 17, speed: 2.5, stare: 0.95, touch: 1, far: 5, tries: 4 };
/** Cỗ quan tài chữ Hỉ: hễ không nhìn là nó trượt lại gần. Quay mặt nhìn thẳng vào nó cho tới khi nó phải lui. */
export class CoffinAct implements Act {
  readonly kind = 'coffin'; readonly daze = 3.8; won = false; at: Vec2; /** Đã nhìn nó được bao lâu. */ stare = 0; seen = false; sent = 0; private left = COFFIN.last; private hits = 0;
  constructor(readonly def: AttackDef, w: ActWorld) { this.at = this.place(w); }
  prey(): Vec2 | null { return this.at; }
  /** Hiện ra ở chỗ xa mà mình đang không nhìn tới. */
  private place(w: ActWorld): Vec2 { const spots = Array.from({ length: 10 }, (_, i) => clampTo(w.arena, off(w.player, (i * Math.PI) / 5 + w.rng() * 0.3, COFFIN.far), 0.6)).filter((q) => dist(q, w.player) > 2.8); const blind = spots.filter((q) => w.aim([q], 99) < 0); const l = blind.length ? blind : spots; return l[pickOne(l.length, w.rng)] ?? { ...w.foe }; }
  step(dt: number, w: ActWorld): boolean {
    this.seen = w.aim([this.at], 99) >= 0;
    if (this.seen) { if ((this.stare += dt) >= COFFIN.stare) { this.sent++; w.cue('good', this.at); if (this.sent >= COFFIN.need) { this.won = true; return true; } this.stare = 0; this.at = this.place(w); w.cue('tick', this.at); } }
    else { this.stare = Math.max(0, this.stare - dt * 0.5); go(this.at, w.player, COFFIN.speed * dt); if (dist(this.at, w.player) <= COFFIN.touch) { if (!w.dodging) w.hit(); w.cue('bad', w.player); if (++this.hits >= COFFIN.tries) return true; this.stare = 0; this.at = this.place(w); } }
    return (this.left -= dt) <= 0;
  }
}

export const IMPS = { count: 5, rounds: 4, need: 3, r: 1.9, spin: 1.05, think: 3.1, rest: 0.6, show: 0.5 };
/** Năm con quỷ xoay vòng quanh mình, bốn con chỉ là bóng. Con thật là con đang cười, quất đúng nó. */
export class ImpsAct implements Act {
  readonly kind = 'imps'; readonly daze = 3.7; won = false; imps: Vec2[] = []; real = 0; left: number = IMPS.think; round = 1; private yaw: number; private good = 0; private rest = 0;
  constructor(readonly def: AttackDef, w: ActWorld) { this.yaw = w.rng() * Math.PI * 2; this.real = pickOne(IMPS.count, w.rng); this.ring(w); }
  /** Phải tự nhìn mà chọn, game không ngắm hộ kẻo lộ con thật. */
  prey(): null | false { return this.imps.length ? false : null; }
  /** Nó đang há miệng cười hay không: cười từng đợt, lúc đầu thì chưa. */
  get laughing(): boolean { const t = IMPS.think - this.left; return t > IMPS.show && Math.sin(t * 9) > -0.35; }
  private ring(w: ActWorld): void { this.imps = Array.from({ length: IMPS.count }, (_, i) => off(w.player, this.yaw + (i * Math.PI * 2) / IMPS.count, IMPS.r)); }
  private end(): boolean { this.imps = []; if (this.round >= IMPS.rounds || this.good >= IMPS.need) { this.won = this.good >= IMPS.need; return true; } this.rest = IMPS.rest; return false; }
  step(dt: number, w: ActWorld): boolean {
    if (this.rest > 0) { if ((this.rest -= dt) > 0) return false; this.round++; this.left = IMPS.think; this.real = pickOne(IMPS.count, w.rng); this.ring(w); w.cue('tick', this.imps[this.real]!); return false; }
    this.yaw += IMPS.spin * dt * (this.round % 2 ? 1 : -1); this.ring(w);
    if (w.swing) { const i = w.aim(this.imps, REACH); if (i === this.real) { this.good++; w.cue('good', this.imps[i]!); return this.end(); } if (i >= 0) { if (!w.dodging) w.hit(); w.cue('bad', w.player); return this.end(); } }
    if ((this.left -= dt) > 0) return false; if (!w.dodging) w.hit(); w.cue('bad', w.player); return this.end();
  }
}

export const RINGS = { count: 7, need: 6, time: 1.55, r: 1.5, away: 2.5 };
/** Cây bút lông vẽ vòng trên sàn. Vòng vàng thì nhảy vào, vòng đỏ thì nhảy ra, mực khô là biết sống chết. */
export class RingsAct implements Act {
  readonly kind = 'rings'; readonly daze = 3.8; won = false; at: Vec2 = { x: 0, z: 0 }; gold = false; left: number = RINGS.time; sent = 0; private good = 0;
  constructor(readonly def: AttackDef, w: ActWorld) { this.draw(w); }
  prey(): null { return null; }
  private draw(w: ActWorld): void { this.sent++; this.left = RINGS.time; this.gold = w.rng() < 0.5; if (!this.gold) { this.at = { ...w.player }; return; } this.at = off(w.player, yawTo(w.player, middle(w.arena)), RINGS.away); for (let k = 0; k < 30; k++) { const q = off(w.player, w.rng() * Math.PI * 2, RINGS.away); if (inside(w.arena, q, 0.8)) { this.at = q; break; } } }
  step(dt: number, w: ActWorld): boolean {
    if ((this.left -= dt) > 0) return false; const on = dist(w.player, this.at) <= RINGS.r;
    if (on === this.gold) { this.good++; w.cue('good', this.at); } else { if (!w.dodging) w.hit(); w.cue('bad', w.player); }
    if (this.sent >= RINGS.count) { this.won = this.good >= RINGS.need; return true; } this.draw(w); w.cue('tick', this.at); return false;
  }
}

export const BULLS = { rounds: 5, need: 3, aim: 0.55, lock: 0.5, speed: 8.5, trot: 8.5, stuck: 1.6, half: 0.85, past: 2.6 };
export interface Bull { at: Vec2; yaw: number; phase: 'aim' | 'lock' | 'run' | 'stuck'; left: number; to: Vec2; hurt: boolean }
/** Con bò điên cào đất rồi lao thẳng. Né ngang cho nó húc cắm sừng xuống đất, rồi quất vào hông. */
export class BullsAct implements Act {
  readonly kind = 'bulls'; readonly daze = 3.8; won = false; bull: Bull; base: Vec2 = { x: 0, z: 0 }; round = 1; private good = 0;
  constructor(readonly def: AttackDef, w: ActWorld) { this.bull = this.call(w); }
  prey(): Vec2 | null { return this.bull.phase === 'stuck' ? this.bull.at : null; }
  /** Chính tà vật lùi ra một góc xa người chơi rồi mới lao, góc nào gần nó thì chọn. */
  private call(w: ActWorld): Bull { const a = w.arena; const from = [[a.minX, a.minZ], [a.maxX, a.minZ], [a.minX, a.maxZ], [a.maxX, a.maxZ]].map(([x, z]) => clampTo(a, { x: x!, z: z! }, 0.7)).filter((q) => dist(q, w.player) > 4); const from4 = from.sort((p, q) => dist(p, w.foe) - dist(q, w.foe)); this.base = from4[pickOne(Math.min(2, from4.length), w.rng)] ?? { ...w.foe }; return { at: { ...w.foe }, yaw: yawTo(w.foe, this.base), phase: 'aim', left: BULLS.aim, to: { ...w.player }, hurt: false }; }
  step(dt: number, w: ActWorld): boolean { const end = this.turn(dt, w); Object.assign(w.foe, this.bull.at); return end; }
  private turn(dt: number, w: ActWorld): boolean {
    const b = this.bull;
    if (b.phase === 'aim' && dist(b.at, this.base) > 0.05) { b.yaw = yawTo(b.at, this.base); go(b.at, this.base, BULLS.trot * dt); return false; }
    b.left -= dt;
    if (b.phase === 'aim') { b.yaw = yawTo(b.at, w.player); if (b.left <= 0) { b.phase = 'lock'; b.left = BULLS.lock; b.to = clampTo(w.arena, off(w.player, b.yaw, BULLS.past), 0.6); w.cue('tick', b.at); } return false; }
    if (b.phase === 'lock') { if (b.left <= 0) b.phase = 'run'; return false; }
    if (b.phase === 'run') { go(b.at, b.to, BULLS.speed * dt); if (!b.hurt && dist(b.at, w.player) <= BULLS.half) { b.hurt = true; if (!w.dodging) w.hit(); w.cue('bad', w.player); } if (dist(b.at, b.to) < 0.05) { b.phase = 'stuck'; b.left = BULLS.stuck; } return false; }
    if (w.swing && w.aim([b.at], REACH + 0.3) >= 0) { if (!b.hurt) this.good++; w.cue('good', b.at); } else if (b.left > 0) return false;
    if (this.round >= BULLS.rounds || this.good >= BULLS.need) { this.won = this.good >= BULLS.need; return true; } this.round++; this.bull = this.call(w); w.cue('tick', this.bull.at); return false;
  }
}

export const TILES = { kinds: 3, rounds: 2, tries: 3, time: 6.8, r: 3, on: 0.72, dwell: 0.22, rest: 0.6 };
/** Sáu quân bài úp mặt lên trời: chỉ một loại đủ ba quân giống nhau. Giẫm đủ ba quân ấy, đừng đụng quân lẻ. */
export class TilesAct implements Act {
  readonly kind = 'tiles'; readonly daze = 3.8; won = false; spots: Vec2[] = []; face: number[] = []; done: boolean[] = []; triple = 0; left: number = TILES.time; round = 0; private tries = 0; private stay = 0; private at = -1; private rest = 0;
  constructor(readonly def: AttackDef, w: ActWorld) { this.deal(w); }
  prey(): null { return null; }
  private deal(w: ActWorld): void { const m = middle(w.arena); const [a, b, c] = shuffled([0, 1, 2], w.rng) as [number, number, number]; this.triple = a; this.face = shuffled([a, a, a, b, b, c], w.rng); this.done = this.face.map(() => false); /* Xoay vòng bài để tà vật đứng lọt giữa hai quân, không đè lên quân nào. */ const y = dist(w.foe, m) > 0.5 ? yawTo(m, w.foe) + Math.PI / 6 : Math.PI / 6; this.spots = this.face.map((_, i) => off(m, y + (i * Math.PI) / 3, TILES.r)); this.left = TILES.time; this.at = -1; this.stay = 0; this.tries++; }
  private end(w: ActWorld, good: boolean): boolean { if (good) { this.round++; w.cue('good', w.player); } else { if (!w.dodging) w.hit(); w.cue('bad', w.player); } if (this.round >= TILES.rounds) { this.won = true; return true; } if (this.tries >= TILES.tries) return true; this.rest = TILES.rest; return false; }
  step(dt: number, w: ActWorld): boolean {
    if (this.rest > 0) { if ((this.rest -= dt) <= 0) { this.deal(w); w.cue('tick'); } return false; }
    const i = this.spots.findIndex((q, k) => !this.done[k] && dist(q, w.player) <= TILES.on); if (i !== this.at) { this.at = i; this.stay = 0; }
    if (i >= 0 && (this.stay += dt) >= TILES.dwell) { if (this.face[i] !== this.triple) return this.end(w, false); this.done[i] = true; this.at = -1; w.cue('tick', this.spots[i]!); if (this.face.every((f, k) => f !== this.triple || this.done[k])) return this.end(w, true); }
    return (this.left -= dt) <= 0 ? this.end(w, false) : false;
  }
}

export const QUILLS = { volleys: 3, each: 5, warn: 1.15, hang: 1.2, back: 0.3, r: 0.85, half: 0.42, need: 5 };
/** Chim sẻ xương rũ lông, lông cắm xuống đất rồi bị gọi về. Né chỗ lông rơi, rồi né cả đường lông bay về. */
export class QuillsAct implements Act {
  readonly kind = 'quills'; readonly daze = 3.8; won = false; phase: 'fall' | 'hang' | 'back' = 'fall'; left: number = QUILLS.warn; quills: Vec2[] = []; /** Chỗ chim đứng gọi lông về. */ nest: Vec2; volley = 1; private good = 0;
  constructor(readonly def: AttackDef, w: ActWorld) { this.nest = { ...w.foe }; this.shed(w); }
  prey(): null { return null; }
  private shed(w: ActWorld): void { const q = [{ ...w.player }]; for (let k = 0; k < 60 && q.length < QUILLS.each; k++) { const s = off(w.player, w.rng() * Math.PI * 2, 1.9 + w.rng() * 2.6); if (inside(w.arena, s, 0.3) && q.every((o) => dist(o, s) > 1.7)) q.push(s); } this.quills = q; this.phase = 'fall'; this.left = QUILLS.warn; }
  safe(p: Vec2): boolean { return this.phase === 'fall' ? this.quills.every((q) => dist(q, p) > QUILLS.r) : this.quills.every((q) => toLine(p, q, this.nest) > QUILLS.half); }
  step(dt: number, w: ActWorld): boolean {
    if ((this.left -= dt) > 0) return false;
    if (this.phase === 'back') { if (this.volley >= QUILLS.volleys) { this.won = this.good >= QUILLS.need; return true; } this.volley++; this.shed(w); w.cue('tick'); return false; }
    const ok = this.safe(w.player); if (ok) { this.good++; w.cue('good', w.player); } else { if (!w.dodging) w.hit(); w.cue('bad', w.player); }
    if (this.phase === 'fall') { this.nest = { ...w.foe }; this.phase = 'hang'; this.left = QUILLS.hang; w.cue('tick', this.nest); } else { this.phase = 'back'; this.left = QUILLS.back; } return false;
  }
}

export const WEB = { nodes: 4, last: 15, every: 1.35, warn: 1.05, r: 1.1, ring: 3.3 };
/** Lưới tơ giăng kín sân, độc từ trên rỏ xuống đúng chỗ mình. Vừa chạy vừa quất đứt bốn nút tơ thì lưới sập. */
export class WebAct implements Act {
  readonly kind = 'web'; readonly daze = 4; won = false; nodes: Vec2[]; cut: boolean[]; drips: { at: Vec2; left: number }[] = []; left = WEB.last; private wait = 0.5;
  constructor(readonly def: AttackDef, w: ActWorld) { const m = middle(w.arena); const y = w.rng() * 1.5; this.nodes = Array.from({ length: WEB.nodes }, (_, i) => off(m, y + (i * Math.PI) / 2, WEB.ring)); this.cut = this.nodes.map(() => false); }
  prey(p: Vec2): Vec2 | null { return this.nodes.filter((_, i) => !this.cut[i]).sort((a, b) => dist(a, p) - dist(b, p)).find((q) => dist(q, p) < REACH + 0.5) ?? null; }
  step(dt: number, w: ActWorld): boolean {
    for (const d of [...this.drips]) if ((d.left -= dt) <= 0) { this.drips.splice(this.drips.indexOf(d), 1); if (dist(d.at, w.player) <= WEB.r && !w.dodging) { w.hit(); w.cue('bad', w.player); } }
    if ((this.wait -= dt) <= 0) { this.wait = WEB.every; this.drips.push({ at: { ...w.player }, left: WEB.warn }); w.cue('tick', w.player); }
    if (w.swing) { const open = this.nodes.map((_, i) => i).filter((i) => !this.cut[i]); const k = w.aim(open.map((i) => this.nodes[i]!), REACH); if (k >= 0) { this.cut[open[k]!] = true; w.cue('good', this.nodes[open[k]!]!); if (this.cut.every(Boolean)) { this.won = true; return true; } } }
    return (this.left -= dt) <= 0;
  }
}

export const ACTS5 = { coffin: CoffinAct, imps: ImpsAct, rings: RingsAct, bulls: BullsAct, tiles: TilesAct, quills: QuillsAct, web: WebAct };
