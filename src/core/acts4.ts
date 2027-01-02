import type { Act, ActWorld } from './acts';
import { clampTo, go, inside, middle, off, pickOne, roll, toLine, turn, yawTo } from './geo';
import { dist, type AttackDef, type Vec2 } from './types';

/** Chiêu riêng của các vụ 87–93. Cùng khuôn với acts.ts. */
const REACH = 2.2;

export const STEPS = { count: 8, need: 6, beat: 1.4, first: 1.7, r: 0.85, near: 1.9, far: 3 };
/** Đôi giày múa gõ nhịp, dấu giày sáng lên từng chỗ. Tới tiếng gõ thì phải đang đứng trên dấu ấy. */
export class StepsAct implements Act {
  readonly kind = 'steps'; readonly daze = 3.7; won = false; mark: Vec2; left: number = STEPS.first; span: number = STEPS.first; sent = 1; good = 0; /** Các dấu đã qua, để vẽ vệt. */ past: Vec2[] = [];
  constructor(readonly def: AttackDef, w: ActWorld) { this.mark = this.next(w); }
  prey(): null { return null; }
  private next(w: ActWorld): Vec2 { for (let k = 0; k < 50; k++) { const q = off(w.player, w.rng() * Math.PI * 2, STEPS.near + w.rng() * (STEPS.far - STEPS.near)); if (inside(w.arena, q, 0.7) && dist(q, w.foe) > 1.3) return q; } return off(w.player, yawTo(w.player, middle(w.arena)), STEPS.near); }
  step(dt: number, w: ActWorld): boolean {
    if ((this.left -= dt) > 0) return false;
    if (dist(w.player, this.mark) <= STEPS.r) { this.good++; w.cue('good', this.mark); } else { if (!w.dodging) w.hit(); w.cue('bad', w.player); }
    if (this.sent >= STEPS.count) { this.won = this.good >= STEPS.need; return true; }
    this.past = [...this.past.slice(-3), this.mark]; this.mark = this.next(w); this.sent++; this.left = this.span = STEPS.beat; w.cue('tick', this.mark); return false;
  }
}

export const DROP = { count: 8, every: 0.95, fall: 1.15, r: 1.15, roll: 4.2, touch: 0.6, last: 6 };
export interface Falling { at: Vec2; left: number }
/** Tạ đĩa, ghế băng rơi từ trên mái nhà thi đấu xuống đúng chỗ mình. Món cuối là quả bóng, nó lăn lại thì quất trả. */
export class DropAct implements Act {
  readonly kind = 'drop'; readonly daze = 3.8; won = false; falls: Falling[] = []; ball: Vec2 | null = null; private sent = 0; private wait = 0.2; private life = DROP.last; private ate = 0;
  constructor(readonly def: AttackDef, _w: ActWorld) {}
  prey(): Vec2 | null { return this.ball; }
  step(dt: number, w: ActWorld): boolean {
    for (const f of [...this.falls]) if ((f.left -= dt) <= 0) { this.falls.splice(this.falls.indexOf(f), 1); if (dist(f.at, w.player) <= DROP.r && !w.dodging) { this.ate++; w.hit(); w.cue('bad', w.player); } else w.cue('tick', f.at); }
    if (this.ball) {
      if (w.swing && w.aim([this.ball], REACH) >= 0) { w.cue('good', this.ball); this.won = this.ate < DROP.count / 2; return true; }
      go(this.ball, w.player, DROP.roll * dt); if (dist(this.ball, w.player) <= DROP.touch) { if (!w.dodging) w.hit(); w.cue('bad', w.player); return true; }
      return (this.life -= dt) <= 0;
    }
    if (this.sent >= DROP.count) { if (!this.falls.length) { const a = w.arena; this.ball = [a.minX, a.maxX].map((x) => clampTo(a, { x, z: w.foe.z }, 0.8)).sort((u, v) => dist(v, w.player) - dist(u, w.player))[0]!; w.cue('tick', this.ball); } return false; }
    if ((this.wait -= dt) <= 0) { this.sent++; this.wait = DROP.every; this.falls.push({ at: { ...w.player }, left: DROP.fall }); if (this.sent % 2 === 0) this.falls.push({ at: roll(w.arena, w.rng, 0.8), left: DROP.fall }); }
    return false;
  }
}

export const FINGER = { shots: 5, need: 4, aim: 1.15, lock: 0.62, rest: 0.5, half: 0.62, long: 16, turn: 2.6 };
/** Ngón tay xương chỉ theo mình. Nó khựng lại là đường ngắm đã khóa: bước ngang khỏi vạch. */
export class FingerAct implements Act {
  readonly kind = 'finger'; readonly daze = 3.8; won = false; phase: 'aim' | 'lock' | 'rest' = 'aim'; left: number = FINGER.aim; yaw: number; from: Vec2; shots = 0; private good = 0;
  constructor(readonly def: AttackDef, w: ActWorld) { this.from = { ...w.foe }; this.yaw = yawTo(w.foe, w.player); }
  prey(): null { return null; }
  get tip(): Vec2 { return off(this.from, this.yaw, FINGER.long); }
  step(dt: number, w: ActWorld): boolean {
    this.left -= dt;
    if (this.phase === 'aim') { this.from = { ...w.foe }; const d = turn(yawTo(w.foe, w.player) - this.yaw); this.yaw += Math.sign(d) * Math.min(Math.abs(d), FINGER.turn * dt); if (this.left <= 0) { this.phase = 'lock'; this.left = FINGER.lock; w.cue('tick', w.player); } return false; }
    if (this.left > 0) return false;
    if (this.phase === 'rest') { this.phase = 'aim'; this.left = FINGER.aim; return false; }
    this.shots++; if (toLine(w.player, this.from, this.tip) <= FINGER.half && !w.dodging) { w.hit(); w.cue('bad', w.player); } else { this.good++; w.cue('good', w.player); }
    if (this.shots >= FINGER.shots) { this.won = this.good >= FINGER.need; return true; }
    this.phase = 'rest'; this.left = FINGER.rest; return false;
  }
}

export const STEAM = { runs: 5, need: 3, warn: 1.25, speed: 7.2, half: 0.8, gap: 0.55 };
/** Xe mì lao ra từ làn hơi nước. Nghe bánh xe kẽo kẹt bên nào thì né ngang, xe lướt qua thì quất cho đổ nồi. */
export class SteamAct implements Act {
  readonly kind = 'steam'; readonly daze = 3.7; won = false; phase: 'warn' | 'run' | 'gap' = 'warn'; left: number = STEAM.warn; cart: Vec2; to: Vec2; runs = 1; private good = 0; private hurt = false; private whipped = false;
  constructor(readonly def: AttackDef, w: ActWorld) { [this.cart, this.to] = this.line(w); }
  prey(p: Vec2): Vec2 | null { return this.phase === 'run' && dist(p, this.cart) < 3.4 ? this.cart : null; }
  private line(w: ActWorld): [Vec2, Vec2] { const a = w.arena; const m = middle(a); const far = Math.max(a.maxX - m.x, a.maxZ - m.z); let y = 0; for (let k = 0; k < 12; k++) { y = w.rng() * Math.PI * 2; if (dist(clampTo(a, off(w.player, y, far), 0), w.player) > 3.6) break; } const from = clampTo(a, off(w.player, y, far), 0); return [from, off(w.player, yawTo(from, w.player), 6)]; }
  step(dt: number, w: ActWorld): boolean {
    this.left -= dt;
    if (this.phase === 'warn') { const y = yawTo(this.cart, w.player); this.to = off(w.player, y, 6); if (this.left <= 0) { this.phase = 'run'; w.cue('tick', this.cart); } return false; }
    if (this.phase === 'gap') { if (this.left > 0) return false; [this.cart, this.to] = this.line(w); this.runs++; this.phase = 'warn'; this.left = STEAM.warn; w.cue('tick', this.cart); return false; }
    go(this.cart, this.to, STEAM.speed * dt);
    if (!this.whipped && !this.hurt && w.swing && w.aim([this.cart], REACH + 0.3) >= 0) { this.whipped = true; this.good++; w.cue('good', this.cart); }
    if (!this.hurt && !this.whipped && dist(this.cart, w.player) <= STEAM.half) { this.hurt = true; if (!w.dodging) w.hit(); w.cue('bad', w.player); }
    if (!this.whipped && dist(this.cart, this.to) > 0.05) return false;
    if (this.runs >= STEAM.runs || this.good >= STEAM.need) { this.won = this.good >= STEAM.need; return true; }
    this.hurt = this.whipped = false; this.phase = 'gap'; this.left = STEAM.gap; return false;
  }
}

export const POUNCE = { rounds: 5, need: 3, stalk: 0.95, feint: 0.62, real: 0.62, early: 0.3, back: 3.1 };
/** Con chó mặt người nhấp nhổm vờ lao mấy lần. Mắt nó đỏ lên mới là lao thật: lúc ấy hãy quất. */
export class PounceAct implements Act {
  readonly kind = 'pounce'; readonly daze = 3.7; won = false; phase: 'stalk' | 'feint' | 'real' = 'stalk'; left: number = POUNCE.stalk; at: Vec2; round = 1; private feints: number; private good = 0;
  constructor(readonly def: AttackDef, w: ActWorld) { this.at = { ...w.foe }; this.feints = pickOne(3, w.rng); }
  prey(): Vec2 | null { return this.at; }
  private end(w: ActWorld): boolean { if (this.round >= POUNCE.rounds || this.good >= POUNCE.need) { this.won = this.good >= POUNCE.need; return true; } this.round++; this.phase = 'stalk'; this.left = POUNCE.stalk; this.feints = pickOne(3, w.rng); return false; }
  step(dt: number, w: ActWorld): boolean {
    this.left -= dt; const spot = clampTo(w.arena, off(w.player, yawTo(w.player, this.at), this.phase === 'real' ? 1.3 : POUNCE.back), 0.3); go(this.at, spot, (this.phase === 'real' ? 6 : 4) * dt); Object.assign(w.foe, this.at);
    if (this.phase === 'real') { if (w.swing && w.aim([this.at], REACH + 1) >= 0) { this.good++; w.cue('good', this.at); return this.end(w); } if (this.left > 0) return false; if (!w.dodging) w.hit(); w.cue('bad', w.player); return this.end(w); }
    if (this.phase === 'feint' && w.swing && this.left > 0 && this.left < POUNCE.feint - 0.05) { if (!w.dodging) w.hit(); w.cue('bad', w.player); return this.end(w); }
    if (this.left > 0) return false;
    if (this.feints > 0 && this.phase === 'stalk') { this.feints--; this.phase = 'feint'; this.left = POUNCE.feint; w.cue('tick', this.at); return false; }
    if (this.phase === 'feint') { this.phase = 'stalk'; this.left = POUNCE.early + w.rng() * 0.5; return false; }
    this.phase = 'real'; this.left = POUNCE.real; w.cue('tick', this.at); return false;
  }
}

export const ROOTS = { rings: 4, need: 3, stems: 6, r: 2.7, hold: 3.4, rest: 0.7 };
/** Rễ cây mọc thành vòng quanh chân rồi khép lại. Chỉ một gốc rễ sáng màu máu là rễ cái, quất đứt nó thì cả vòng héo. */
export class RootsAct implements Act {
  readonly kind = 'roots'; readonly daze = 3.8; won = false; stems: Vec2[] = []; heart = 0; left: number = ROOTS.hold; rings = 1; private good = 0; private rest = 0; center: Vec2 = { x: 0, z: 0 };
  constructor(readonly def: AttackDef, w: ActWorld) { this.grow(w); }
  prey(): Vec2 | null { return this.stems[this.heart] ?? null; }
  private grow(w: ActWorld): void { this.center = clampTo(w.arena, w.player, 1.6); const y = w.rng() * Math.PI * 2; this.stems = Array.from({ length: ROOTS.stems }, (_, i) => clampTo(w.arena, off(this.center, y + (i * Math.PI * 2) / ROOTS.stems, ROOTS.r), 0.2)); this.heart = pickOne(ROOTS.stems, w.rng); this.left = ROOTS.hold; }
  private end(): boolean { this.stems = []; if (this.rings >= ROOTS.rings || this.good >= ROOTS.need) { this.won = this.good >= ROOTS.need; return true; } this.rest = ROOTS.rest; return false; }
  step(dt: number, w: ActWorld): boolean {
    if (this.rest > 0) { if ((this.rest -= dt) > 0) return false; this.rings++; this.grow(w); w.cue('tick', this.center); return false; }
    if (w.swing && w.aim(this.stems, REACH) === this.heart) { this.good++; w.cue('good', this.stems[this.heart]!); return this.end(); }
    if ((this.left -= dt) > 0) return false;
    if (!w.dodging) w.hit(); w.cue('bad', w.player); return this.end();
  }
}

export const WALLS = { count: 4, need: 3, warn: 0.9, speed: 4.2, half: 1.05, reach: 4.2, thick: 0.35 };
/** Tường bùn dựng lên một đầu sân rồi trườn qua đầu kia, chừa đúng một khe. Chạy lọt qua khe. */
export class WallsAct implements Act {
  readonly kind = 'walls'; readonly daze = 3.8; won = false; /** Trục tường trườn theo. */ axis: 'x' | 'z' = 'z'; dir: 1 | -1 = 1; at = 0; gap = 0; warn: number = WALLS.warn; sent = 0; private good = 0; private past = false;
  constructor(readonly def: AttackDef, w: ActWorld) { this.raise(w); }
  prey(): null { return null; }
  private raise(w: ActWorld): void {
    const a = w.arena; this.axis = this.sent % 2 ? 'x' : 'z'; const [lo, hi, mine] = this.axis === 'z' ? [a.minZ, a.maxZ, w.player.z] : [a.minX, a.maxX, w.player.x]; this.dir = mine - lo > hi - mine ? 1 : -1; this.at = this.dir > 0 ? lo : hi;
    const [l, h, me] = this.axis === 'z' ? [a.minX, a.maxX, w.player.x] : [a.minZ, a.maxZ, w.player.z]; const side = w.rng() < 0.5 ? -1 : 1; const d = 2 + w.rng() * (WALLS.reach - 2); const fits = (v: number) => v >= l + 1.1 && v <= h - 1.1; this.gap = fits(me + side * d) ? me + side * d : fits(me - side * d) ? me - side * d : (l + h) / 2; this.warn = WALLS.warn; this.past = false; this.sent++;
  }
  step(dt: number, w: ActWorld): boolean {
    if (this.warn > 0) { if ((this.warn -= dt) <= 0) w.cue('tick'); return false; }
    const before = this.at; this.at += this.dir * WALLS.speed * dt; const [mine, across, lo, hi] = this.axis === 'z' ? [w.player.z, w.player.x, w.arena.minZ, w.arena.maxZ] : [w.player.x, w.player.z, w.arena.minX, w.arena.maxX];
    if (!this.past && (before - mine) * this.dir <= 0 && (this.at - mine) * this.dir >= 0) { this.past = true; if (Math.abs(across - this.gap) <= WALLS.half) { this.good++; w.cue('good', w.player); } else { if (!w.dodging) w.hit(); w.cue('bad', w.player); } }
    if (this.at > lo - 0.1 && this.at < hi + 0.1) return false;
    if (this.sent >= WALLS.count) { this.won = this.good >= WALLS.need; return true; } this.raise(w); return false;
  }
}

export const ACTS4 = { steps: StepsAct, drop: DropAct, finger: FingerAct, steam: SteamAct, pounce: PounceAct, roots: RootsAct, walls: WallsAct };
