import type { Act, ActWorld } from './acts';
import { clampTo, go, inside, middle, off, pickOne, roll, shuffled, toLine, yawTo } from './geo';
import { dist, type AttackDef, type Vec2 } from './types';

/** Chiêu riêng của các vụ 79–86. Cùng khuôn với acts.ts. */
const REACH = 2.2;

export const MUD = { count: 7, need: 5, every: 1.65, stay: 2.15, near: 2, far: 3.4 };
export interface MudHead { at: Vec2; left: number }
/** Búp bê bùn trồi khỏi hố quanh chân, giơ cục bùn lên. Quất trúng thì nó tan, để lâu thì nó ném. */
export class MudAct implements Act {
  readonly kind = 'mud'; readonly daze = 3.6; won = false; heads: MudHead[] = []; private sent = 0; private good = 0; private wait = 0.15;
  constructor(readonly def: AttackDef) {}
  prey(p: Vec2): Vec2 | null { return [...this.heads].filter((h) => dist(h.at, p) <= REACH + 0.4).sort((a, b) => a.left - b.left)[0]?.at ?? null; }
  step(dt: number, w: ActWorld): boolean {
    if (w.swing && this.heads.length) { const i = w.aim(this.heads.map((h) => h.at), REACH); if (i >= 0) { const at = this.heads[i]!.at; this.heads.splice(i, 1); this.good++; w.cue('good', at); } }
    for (const h of [...this.heads]) if ((h.left -= dt) <= 0) { this.heads.splice(this.heads.indexOf(h), 1); if (!w.dodging) { w.hit(); w.cue('bad', w.player); } }
    if (this.sent >= MUD.count) { if (this.heads.length) return false; this.won = this.good >= MUD.need; return true; }
    if ((this.wait -= dt) > 0) return false;
    let at = clampTo(w.arena, off(w.player, yawTo(w.player, middle(w.arena)), MUD.near), 0.5);
    for (let k = 0; k < 40; k++) { const q = off(w.player, w.rng() * Math.PI * 2, MUD.near + w.rng() * (MUD.far - MUD.near)); if (inside(w.arena, q, 0.5) && dist(q, w.foe) > 1.2 && this.heads.every((h) => dist(h.at, q) > 1.2)) { at = q; break; } }
    this.heads.push({ at, left: MUD.stay }); this.sent++; this.wait = MUD.every; w.cue('tick', at); return false;
  }
}

export const TILT = { last: 12, pull: 0.42, weight: 0.78, calm: 0.3, slack: 0.45, flip: [2.1, 3.3] as const };
/** Xác ôm lấy một bên mạn thuyền. Chạy sang bên kia mà đứng cho thuyền khỏi lật, chúng đổi bên thì mình cũng đổi. */
export class TiltAct implements Act {
  readonly kind = 'tilt'; readonly daze = 3.7; won = false; left = TILT.last; /** Từ -1 tới 1, dương là nghiêng về +x. */ tilt = 0; /** Bên đang bị ôm. */ side: 1 | -1; spilled = 0; private next = 2.9; private mid: number; private half: number;
  constructor(readonly def: AttackDef, w: ActWorld) { this.side = w.player.x > 0 ? 1 : -1; this.mid = middle(w.arena).x; this.half = (w.arena.maxX - w.arena.minX) / 2; }
  prey(): null { return null; }
  /** Hoành độ nên đứng để thuyền về thăng bằng. */
  balance(): number { return this.mid - Math.max(-0.95, Math.min(0.95, (this.side * TILT.pull + this.tilt * 1.6) / TILT.weight)) * this.half; }
  step(dt: number, w: ActWorld): boolean {
    const weigh = (w.player.x - this.mid) / this.half; this.tilt += (this.side * TILT.pull + weigh * TILT.weight) * dt;
    if (Math.abs(this.tilt) >= 1) { this.spilled++; this.tilt = Math.sign(this.tilt) * TILT.slack; if (!w.dodging) w.hit(); w.cue('bad', w.player); }
    if ((this.next -= dt) <= 0 && this.left > 2) { this.side = this.side > 0 ? -1 : 1; this.next = TILT.flip[0] + w.rng() * (TILT.flip[1] - TILT.flip[0]); w.cue('tick', { x: this.mid + this.side * this.half, z: w.player.z }); }
    if ((this.left -= dt) > 0) return false;
    this.won = this.spilled === 0; if (this.won) w.cue('good', w.player); return true;
  }
}

export const BREATH = { need: 5, drain: 3.5, take: 0.85, back: 0.6, near: 3, far: 5.4, drift: 0.35, last: 20 };
/** Khí xác đen nhuộm cả đáy sông, hơi thở cạn dần. Chạy tới từng bong bóng khí mà hớp. */
export class BreathAct implements Act {
  readonly kind = 'breath'; readonly daze = 3.7; won = false; /** Hơi còn lại, 0 tới 1. */ air = 1; bubble: Vec2 | null = null; taken = 0; choked = 0; private left = BREATH.last; private yaw = 0;
  constructor(readonly def: AttackDef, w: ActWorld) { this.rise(w); }
  prey(): null { return null; }
  private rise(w: ActWorld): void { let at = middle(w.arena); let best = -1; for (let k = 0; k < 50; k++) { const q = roll(w.arena, w.rng, 0.9); const d = dist(q, w.player); const fit = (d >= BREATH.near && d <= BREATH.far ? 2 : 0) + (dist(q, w.foe) > 1.8 ? 1 : 0); if (fit > best) { best = fit; at = q; } if (fit === 3) break; } this.bubble = at; this.yaw = w.rng() * Math.PI * 2; }
  step(dt: number, w: ActWorld): boolean {
    const q = this.bubble!; this.bubble = clampTo(w.arena, off(q, this.yaw, BREATH.drift * dt), 0.7); this.air -= dt / BREATH.drain;
    if (dist(this.bubble, w.player) <= BREATH.take) { this.taken++; this.air = 1; w.cue('good', this.bubble); if (this.taken >= BREATH.need) { this.won = this.choked === 0; return true; } this.rise(w); w.cue('tick', this.bubble); return false; }
    if (this.air <= 0) { this.choked++; this.air = BREATH.back; if (!w.dodging) w.hit(); w.cue('bad', w.player); }
    return (this.left -= dt) <= 0;
  }
}

export const FREEZE = { rounds: 4, need: 3, ink: 1.5, eye: 1.35, r: 1.35, slack: 0.3, grace: 0.22, rest: 0.3 };
/** Ngư yêu mắt kém nhưng cái gì động là nó thấy. Mực loang dưới chân thì bước ra, nó trợn mắt thì đứng im. */
export class FreezeAct implements Act {
  readonly kind = 'freeze'; readonly daze = 3.6; won = false; phase: 'ink' | 'eye' | 'rest' = 'ink'; ink: Vec2; left: number = FREEZE.ink; round = 1; private good = 0; private was: Vec2; private moved = 0; private clean = true;
  constructor(readonly def: AttackDef, w: ActWorld) { this.ink = { ...w.player }; this.was = { ...w.player }; }
  prey(): false { return false; }
  step(dt: number, w: ActWorld): boolean {
    this.left -= dt; const step = dist(this.was, w.player); this.was = { ...w.player };
    if (this.phase === 'ink') { if (this.left > 0) return false; if (dist(this.ink, w.player) <= FREEZE.r) this.hurt(w); this.phase = 'eye'; this.left = FREEZE.eye; this.moved = 0; w.cue('tick', w.foe); return false; }
    if (this.phase === 'eye') {
      if (this.left < FREEZE.eye - FREEZE.grace) this.moved += step;
      if (this.moved > FREEZE.slack) this.hurt(w); else if (this.left > 0) return false;
      if (this.clean) { this.good++; w.cue('good', w.player); } this.phase = 'rest'; this.left = FREEZE.rest; return false;
    }
    if (this.left > 0) return false; if (this.round >= FREEZE.rounds) { this.won = this.good >= FREEZE.need; return true; }
    this.round++; this.clean = true; this.phase = 'ink'; this.left = FREEZE.ink; this.ink = { ...w.player }; return false;
  }
  private hurt(w: ActWorld): void { this.clean = false; if (!w.dodging) w.hit(); w.cue('bad', w.player); }
}

export const VEILS = { count: 8, every: 1, warn: 0.95, r: 1.05, lie: 4, grace: 1.2, slip: 1 };
export interface Veil { at: Vec2; warn: number; lie: number }
/** Khăn voan đỏ rơi xuống đúng chỗ người đứng rồi nằm lại đó. Chạy vòng quanh sân, đừng quay lại lối cũ. */
export class VeilsAct implements Act {
  readonly kind = 'veils'; readonly daze = 3.7; won = false; veils: Veil[] = []; touched = 0; private sent = 0; private wait = 0.1; private grace = 0;
  constructor(readonly def: AttackDef) {}
  prey(): null { return null; }
  step(dt: number, w: ActWorld): boolean {
    this.grace = Math.max(0, this.grace - dt);
    for (const v of [...this.veils]) { if (v.warn > 0) { if ((v.warn -= dt) <= 0) w.cue('tick', v.at); } else if ((v.lie -= dt) <= 0) this.veils.splice(this.veils.indexOf(v), 1); }
    if (this.grace <= 0 && !w.dodging && this.veils.some((v) => v.warn <= 0 && dist(v.at, w.player) <= VEILS.r)) { this.touched++; this.grace = VEILS.grace; w.hit(); w.cue('bad', w.player); }
    if (this.sent < VEILS.count) { if ((this.wait -= dt) <= 0) { this.veils.push({ at: { ...w.player }, warn: VEILS.warn, lie: VEILS.lie }); this.sent++; this.wait = VEILS.every; } return false; }
    if (this.veils.some((v) => v.warn > 0 || v.lie > VEILS.lie - 0.4)) return false;
    this.won = this.touched <= VEILS.slip; if (this.won) w.cue('good', w.player); return true;
  }
}

export const SEAL = { times: 4, need: 3, follow: 1.15, lock: 0.8, stuck: 1.7, r: 1.7, speed: 4.4 };
/** Ấn quan bằng đá theo bóng người rồi dập xuống. Nhảy khỏi bóng ấn, ấn còn lún dưới sàn thì quất cho nứt. */
export class SealAct implements Act {
  readonly kind = 'seal'; readonly daze = 3.8; won = false; at: Vec2; phase: 'follow' | 'lock' | 'stuck' = 'follow'; left: number = SEAL.follow; cracks = 0; private sent = 1;
  constructor(readonly def: AttackDef, w: ActWorld) { this.at = { ...w.foe }; }
  prey(): Vec2 | null { return this.phase === 'stuck' ? this.at : null; }
  step(dt: number, w: ActWorld): boolean {
    this.left -= dt;
    if (this.phase === 'follow') { go(this.at, w.player, SEAL.speed * dt); if (this.left <= 0) { this.phase = 'lock'; this.left = SEAL.lock; w.cue('tick', this.at); } return false; }
    if (this.phase === 'lock') { if (this.left > 0) return false; this.phase = 'stuck'; this.left = SEAL.stuck; if (dist(this.at, w.player) <= SEAL.r && !w.dodging) { w.hit(); w.cue('bad', w.player); } else w.cue('tick', this.at); return false; }
    if (w.swing && w.aim([this.at], REACH + 0.3) >= 0) { this.cracks++; w.cue('good', this.at); if (this.cracks >= SEAL.need) { this.won = true; return true; } } else if (this.left > 0) return false;
    if (this.sent >= SEAL.times) return true; this.sent++; this.phase = 'follow'; this.left = SEAL.follow; return false;
  }
}

export const THREAD = { need: 2, speed: 1.9, touch: 0.85, lick: 0.36, burn: 0.8, last: 19, candles: 3 };
/** Dây tơ hồng buộc mình với chú rể giấy, hắn cứ lần theo dây mà tới. Đứng sao cho sợi dây vắt qua ngọn nến. */
export class ThreadAct implements Act {
  readonly kind = 'thread'; readonly daze = 3.7; won = false; groom: Vec2; candles: Vec2[] = []; /** Nến đang liếm dây, -1 là không. */ lick = -1; burn = 0; cut = 0; private left = THREAD.last;
  constructor(readonly def: AttackDef, w: ActWorld) { this.groom = this.far(w); const m = middle(w.arena); const spin = w.rng() * 2.09; this.candles = [0, 1, 2].map((i) => off(m, spin + i * 2.094, 2.7)); this.clear(w); }
  prey(): null { return null; }
  private far(w: ActWorld): Vec2 { const a = w.arena; return [a.minX, a.maxX].flatMap((x) => [a.minZ, a.maxZ].map((z) => clampTo(a, { x, z }, 1))).sort((u, v) => dist(v, w.player) - dist(u, w.player))[0]!; }
  /** Xê các ngọn nến khỏi sợi dây vừa buộc, để dây không tự cháy. */
  private clear(w: ActWorld): void { this.candles = this.candles.map((c) => { if (toLine(c, w.player, this.groom) >= 0.95) return c; const y = yawTo(w.player, this.groom) + Math.PI / 2; return [1.1, -1.1, 1.7, -1.7, 2.3, -2.3].map((k) => off(c, y, k)).find((q) => inside(w.arena, q, 1) && toLine(q, w.player, this.groom) >= 0.95) ?? c; }); }
  step(dt: number, w: ActWorld): boolean {
    go(this.groom, w.player, THREAD.speed * dt); this.lick = this.candles.findIndex((c) => toLine(c, w.player, this.groom) <= THREAD.lick && dist(c, w.player) > 0.3);
    if (this.lick >= 0 && (this.burn += dt) >= THREAD.burn) { w.cue('good', this.candles[this.lick]!); this.cut++; if (this.cut >= THREAD.need) { this.won = true; return true; } this.tie(w); return false; }
    if (dist(this.groom, w.player) <= THREAD.touch) { if (!w.dodging) w.hit(); w.cue('bad', w.player); this.tie(w); }
    return (this.left -= dt) <= 0;
  }
  private tie(w: ActWorld): void { this.groom = this.far(w); this.burn = 0; this.lick = -1; this.clear(w); w.cue('tick', this.groom); }
}

export const CHORUS = { long: 3, beat: 0.72, answer: 8.4, tries: 2, rest: 0.6 };
/** Bốn hũ ve vàng kêu lần lượt ba tiếng. Nghe hết rồi quất lại đúng thứ tự ấy. */
export class ChorusAct implements Act {
  readonly kind = 'chorus'; readonly daze = 3.9; won = false; jars: Vec2[]; order: number[] = []; /** Hũ thứ mấy đang kêu, -1 là tới lượt mình. */ singing = 0; hit = 0; tries = 0; left: number = CHORUS.answer; private clock = 0;
  constructor(readonly def: AttackDef, w: ActWorld) { const m = middle(w.arena); this.jars = [[-3.2, -2.6], [3.2, -2.6], [3.2, 2.6], [-3.2, 2.6]].map(([x, z]) => clampTo(w.arena, { x: m.x + x!, z: m.z + z! }, 0.8)); this.deal(w); }
  get now(): number { return this.singing >= 0 && this.clock > 0 ? this.order[this.singing]! : -1; }
  prey(p: Vec2): Vec2 | null | false { if (this.singing >= 0) return null; return this.jars.find((j) => dist(j, p) <= REACH) ?? null; }
  private deal(w: ActWorld): void { this.order = shuffled([0, 1, 2, 3], w.rng).slice(0, CHORUS.long); if (pickOne(2, w.rng)) this.order.reverse(); this.singing = 0; this.hit = 0; this.tries++; this.clock = -CHORUS.rest; }
  step(dt: number, w: ActWorld): boolean {
    if (this.singing >= 0) {
      if (this.clock < 0) { if ((this.clock += dt) < 0) return false; this.clock = CHORUS.beat; w.cue('tick', this.jars[this.order[0]!]!); return false; }
      if ((this.clock -= dt) > 0) return false; this.singing++;
      if (this.singing >= CHORUS.long) { this.singing = -1; this.left = CHORUS.answer; return false; }
      this.clock = CHORUS.beat; w.cue('tick', this.jars[this.order[this.singing]!]!); return false;
    }
    if (w.swing) { const i = w.aim(this.jars, REACH); if (i >= 0) { if (i !== this.order[this.hit]) return this.miss(w); this.hit++; w.cue('good', this.jars[i]!); if (this.hit >= CHORUS.long) { this.won = true; return true; } } }
    return (this.left -= dt) <= 0 ? this.miss(w) : false;
  }
  private miss(w: ActWorld): boolean { if (!w.dodging) w.hit(); w.cue('bad', w.player); if (this.tries >= CHORUS.tries) return true; this.deal(w); return false; }
}

export const ACTS3 = { mud: MudAct, tilt: TiltAct, breath: BreathAct, freeze: FreezeAct, veils: VeilsAct, seal: SealAct, thread: ThreadAct, chorus: ChorusAct };
