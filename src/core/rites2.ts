import { type Box, clampTo, go, off, pickOne, roll, shuffled, toLine, turn, yawTo } from './geo';
import { Base, type Rite, type RiteInput, type RitePrompt } from './rites';
import { dist, type Vec2 } from './types';

/** Nghi thức của các vụ 71–78. Cùng khuôn với rites.ts. */

export const FLAME_NEED = 8;
const FLAME = { time: 90, reach: 1.0, take: 1.3, hold: 0.65, calm: 5.2, warn: 1.35, blow: 0.9 };
/** Bưng ngọn lửa chân ngôn đi thắp hai hàng nến. Hơi lạnh từ quan tài thổi ra thì đứng lại lấy tay che. */
export class FlameRite extends Base implements Rite {
  readonly kind = 'flame'; lit: boolean[]; /** Đang cầm lửa. */ fire = true; wind: 'calm' | 'warn' | 'blow' = 'calm'; clock = FLAME.calm; cup = false; at = -1; work = 0; private blown = false;
  constructor(readonly wicks: Vec2[], readonly altar: Vec2) { super(FLAME.time); this.lit = wicks.map(() => false); }
  protected get done4(): boolean { return this.lit.every(Boolean); }
  protected run(dt: number, { player, interact }: RiteInput): void {
    this.cup = interact && this.wind !== 'calm' && this.fire;
    if (!this.fire && dist(player, this.altar) <= FLAME.take) { this.fire = true; this.say('tick', 'lua-phut', { at: this.altar, label: 'Lấy lại lửa' }); }
    const i = this.fire ? this.wicks.findIndex((q, k) => !this.lit[k] && dist(q, player) <= FLAME.reach) : -1;
    if (i !== this.at) { this.at = i; this.work = 0; }
    if (i >= 0 && interact && this.wind === 'calm' && (this.work += dt) >= FLAME.hold) { this.lit[i] = true; this.work = 0; this.at = -1; this.say('good', 'lua-phut', { at: this.wicks[i]!, label: `Thắp ${this.lit.filter(Boolean).length}/${FLAME_NEED}` }); }
    if (this.wind === 'blow' && this.fire && !interact && !this.blown) { this.fire = false; this.blown = true; this.lose('gio-tat', 'Gió âm thổi tắt ngọn lửa! Về vòng xanh trước linh quan lấy lại, nghe gió rít là đứng che.', 'Cả căn phòng tối sầm!', player); }
    if ((this.clock -= dt) > 0) return;
    if (this.wind === 'calm') { this.wind = 'warn'; this.clock = FLAME.warn; this.say('tick', 'gio-tat', { text: 'Nắp quan hé ra, gió sắp thổi! Che lửa lại!' }); } else if (this.wind === 'warn') { this.wind = 'blow'; this.blown = false; this.clock = FLAME.blow; } else { this.wind = 'calm'; this.clock = FLAME.calm; }
  }
  prompt(_p: Vec2): RitePrompt {
    if (!this.fire) return { text: 'Lửa tắt rồi, chạy về vòng xanh trước linh quan lấy lại' };
    if (this.wind !== 'calm') return { key: 'interact', text: this.cup ? 'Che chặt ngọn lửa, đợi gió qua' : 'GIỮ để che lửa, gió sắp thổi' };
    return this.at >= 0 ? { key: 'interact', text: 'GIỮ để thắp cây nến này' } : { text: 'Bưng lửa tới cây nến chưa cháy' };
  }
  status(): string { return `Nến đã cháy ${this.lit.filter(Boolean).length}/${FLAME_NEED}`; }
  prey(): null { return null; }
  body(): undefined { return undefined; }
}

export const HEART_NEED = 10;
const HEART = { time: 80, slow: 1.7, quick: 1.25, window: 0.24, reach: 2.4, every: 4.4, warn: 1.2, pool: 1.05, fade: 2.2, numb: 0.9 };
/** Trong bụng sa trùng mẫu: quất trái tim đúng lúc nó co lại. Dịch chua nhỏ xuống chỗ đứng thì bước ra. */
export class HeartRite extends Base implements Rite {
  readonly kind = 'heart'; count = 0; /** Chạy từ 0 tới 1 trong một nhịp; tim co đúng lúc 0. */ phase = 0.3; numb = 0; drip: { at: Vec2; left: number } | null = null; pools: { at: Vec2; left: number }[] = []; private wait = 2.6; private used = false;
  constructor(readonly heart: Vec2) { super(HEART.time); this.lives = 4; }
  static readonly warn = HEART.warn; static readonly pool = HEART.pool; static readonly fade = HEART.fade;
  protected get done4(): boolean { return this.count >= HEART_NEED; }
  get period(): number { return HEART.slow + (HEART.quick - HEART.slow) * (this.count / HEART_NEED); }
  /** Còn cách nhịp co gần nhất bao nhiêu giây. */
  get gap(): number { return Math.min(this.phase, 1 - this.phase) * this.period; }
  protected run(dt: number, { player, attack }: RiteInput): void {
    const was = this.phase; this.phase = (this.phase + dt / this.period) % 1; if (this.phase < was) this.say('tick', 'tim-dap', { at: this.heart }); if (was < 0.5 && this.phase >= 0.5) this.used = false;
    this.numb = Math.max(0, this.numb - dt);
    if (attack && this.numb <= 0 && dist(player, this.heart) <= HEART.reach) {
      if (this.gap <= HEART.window && this.used) return; if (this.gap <= HEART.window) { this.used = true; this.count++; this.say('good', 'trung-dich', { at: this.heart, label: `Đúng nhịp ${this.count}/${HEART_NEED}` }); }
      else { this.numb = HEART.numb; if (this.count > 0) this.count--; this.say('slip', 'soi-tru', { at: this.heart, label: 'Lệch nhịp' }); }
    }
    for (const q of [...this.pools]) if ((q.left -= dt) <= 0) this.pools.splice(this.pools.indexOf(q), 1);
    if (this.drip) { if ((this.drip.left -= dt) > 0) return; const at = this.drip.at; this.drip = null; this.wait = HEART.every; this.pools.push({ at, left: HEART.fade }); if (dist(at, player) <= HEART.pool) this.lose('axit', 'Dịch chua nhỏ trúng vai! Thấy vòng xanh dưới chân thì bước ra.', 'Không thở nổi nữa!', at); else this.say('tick', 'axit', { at }); }
    else if ((this.wait -= dt) <= 0) this.drip = { at: { ...player }, left: HEART.warn };
  }
  prompt(p: Vec2): RitePrompt { if (this.drip && dist(this.drip.at, p) <= HEART.pool) return { text: 'Dịch chua sắp nhỏ xuống! Bước ra khỏi vòng xanh' }; if (dist(p, this.heart) > HEART.reach) return { text: 'Lại gần trái tim' }; return this.numb > 0 ? { text: 'Nó giật mình, đợi đập lại đều đã' } : { key: 'attack', text: this.gap <= HEART.window ? 'QUẤT NGAY' : 'Vòng sáng khép tới vạch thì QUẤT' }; }
  status(): string { return `Quất đúng nhịp ${this.count}/${HEART_NEED}`; }
  prey(p: Vec2): Vec2 | null { return dist(p, this.heart) <= HEART.reach + 0.5 ? this.heart : null; }
  body(): null { return null; }
}

export const DOWSE_NEED = 5;
const DOWSE = { time: 95, reach: 0.95, hold: 1.1, far: 13, apart: 3.4 };
/** Năm cái lục lạc chôn dưới cát. Chuông trong tay lắc càng dồn là càng gần; đào sai chỗ thì chạm phải tay người chết. */
export class DowseRite extends Base implements Rite {
  readonly kind = 'dowse'; found: Vec2[] = []; bell: Vec2; work = 0; /** Vừa đào nhầm. */ hands = 0; holes: Vec2[] = []; private tock = 0; private me: Vec2 = { x: 0, z: 0 }; private spent = false;
  constructor(private box: Box, private rng: () => number, from: Vec2) { super(DOWSE.time); this.me = { ...from }; this.bell = this.bury(); }
  protected get done4(): boolean { return this.found.length >= DOWSE_NEED; }
  private bury(): Vec2 { let q = roll(this.box, this.rng, 0.4); for (let k = 0; k < 40 && (dist(q, this.me) < DOWSE.apart || this.found.some((f) => dist(f, q) < 1.6)); k++) q = roll(this.box, this.rng, 0.4); return q; }
  /** 0 là xa tít, 1 là ngay dưới chân. */
  warmth(p: Vec2): number { return Math.max(0, 1 - Math.max(0, dist(p, this.bell) - 0.5) / DOWSE.far); }
  protected run(dt: number, { player, interact }: RiteInput): void {
    this.me = { ...player }; const k = this.warmth(player); this.hands = Math.max(0, this.hands - dt);
    if ((this.tock -= dt) <= 0) { this.tock = 1.15 - k; this.say('tick', 'luc-lac', { at: player }); }
    if (!interact) { this.work = 0; this.spent = false; return; } if (this.spent || this.hands > 0) return;
    if ((this.work += dt) < DOWSE.hold) return; this.work = 0; this.spent = true;
    if (dist(player, this.bell) <= DOWSE.reach) { const at = this.bell; this.found.push(at); this.say('good', 'luc-lac', { at, label: `Lục lạc ${this.found.length}/${DOWSE_NEED}` }); this.bell = this.bury(); }
    else { this.hands = 1.2; this.holes.push({ ...player }); this.lose('cat-ui', 'Dưới cát là bàn tay người chết! Chuông rung dồn dập mới đào.', 'Cát kéo tuột mình xuống!', player); }
  }
  prompt(p: Vec2): RitePrompt { const k = this.warmth(p); if (this.work > 0) return { key: 'interact', text: 'Đang đào, giữ tiếp' }; if (dist(p, this.bell) <= DOWSE.reach) return { key: 'interact', text: 'Chuông rung bần bật! GIỮ để đào' }; return { text: k > 0.84 ? 'Chuông lắc dồn, gần lắm rồi' : k > 0.6 ? 'Chuông lắc mạnh hơn, đi tiếp hướng này' : 'Chuông lắc rời rạc, còn xa' }; }
  status(): string { return `Lục lạc đã đào ${this.found.length}/${DOWSE_NEED}`; }
  prey(): null { return null; }
  body(): undefined { return undefined; }
}

export const NINE_NEED = 3;
const NINE = { time: 100, reach: 1.45, hold: 0.85, calm: 1.3 };
/** Chín cỗ quan xếp ba hàng. Cỗ nào đã mở thì số đốm sáng trên nắp là số bước tới cỗ có chìa khóa. */
export class NineRite extends Base implements Rite {
  readonly kind = 'nine'; count = 0; key = 0; open: boolean[] = []; work = 0; at = -1; calm = 0; private spent = false;
  constructor(readonly spots: Vec2[], private rng: () => number) { super(NINE.time); this.deal(); }
  protected get done4(): boolean { return this.count >= NINE_NEED; }
  /** Đi ngang đi dọc mấy bước từ cỗ i tới cỗ có chìa. */
  steps(i: number, to = this.key): number { return Math.abs((i % 3) - (to % 3)) + Math.abs(Math.floor(i / 3) - Math.floor(to / 3)); }
  /** Những cỗ còn đóng mà khớp với mọi con số đang thấy. */
  suspects(): number[] { const seen = this.open.flatMap((o, i) => (o ? [i] : [])); return this.spots.map((_, i) => i).filter((i) => !this.open[i] && seen.every((s) => this.steps(s, i) === this.steps(s))); }
  private deal(): void {
    const last = this.key; do this.key = pickOne(9, this.rng); while (this.key === last && this.count > 0);
    const others = shuffled([0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => i !== this.key), this.rng); this.open = this.spots.map(() => false); this.open[others[0]!] = true;
    for (const i of others.slice(1)) { const was = this.suspects().length; if (was <= 1) break; this.open[i] = true; if (this.suspects().length >= was - (was > 2 ? 1 : 0)) this.open[i] = false; }
    for (const i of others) { const was = this.suspects(); if (was.length <= 1) break; if (!this.open[i] && was.includes(i)) this.open[i] = true; }
  }
  near(p: Vec2): number { let b = -1; this.spots.forEach((s, i) => { const d = dist(s, p); if (d <= NINE.reach && (b < 0 || d < dist(this.spots[b]!, p))) b = i; }); return b; }
  protected run(dt: number, { player, interact }: RiteInput): void {
    if (this.calm > 0) { if ((this.calm -= dt) <= 0 && !this.done4) this.deal(); return; }
    const i = this.near(player); if (i !== this.at) { this.at = i; this.work = 0; }
    if (!interact) { this.work = 0; this.spent = false; return; } if (this.spent || i < 0 || this.open[i]) return;
    if ((this.work += dt) < NINE.hold) return; this.work = 0; this.spent = true; this.open[i] = true;
    if (i === this.key) { this.count++; this.calm = NINE.calm; this.say('good', 'nap-quan', { at: this.spots[i]!, label: `Chìa khóa ${this.count}/${NINE_NEED}` }); } else this.lose('cat-ui', 'Cỗ này chỉ có cát và tay người! Đếm lại số đốm sáng trên các nắp đã mở.', 'Chín cỗ cùng bật nắp!', this.spots[i]!);
  }
  prompt(p: Vec2): RitePrompt { if (this.calm > 0) return { text: 'Cát đang xóa dấu, chúng đổi chỗ chìa khóa' }; const i = this.near(p); if (i < 0) return { text: 'Đốm sáng trên nắp mở là số bước tới chìa khóa' }; return this.open[i] ? { text: `Cỗ này cách chìa khóa ${this.steps(i)} bước, đi ngang đi dọc` } : { key: 'interact', text: 'Chắc là cỗ này thì GIỮ để cạy nắp' }; }
  status(): string { return `Chìa khóa đã lấy ${this.count}/${NINE_NEED}`; }
  prey(): null { return null; }
  body(): undefined { return undefined; }
}

export const PEGS_NEED = 5;
const PEGS = { time: 85, reach: 1.9, arc: 1.7, charge: 4.5, speed: 3.3, more: 0.18, bite: 0.8, daze: 2, back: 4.2 };
/** Sói cát chém bao nhiêu cũng tụ lại. Dụ nó chạy sát cọc gỗ sét đánh rồi quất cọc, cát gặp sét hóa thủy tinh. */
export class PegsRite extends Base implements Rite {
  readonly kind = 'pegs'; count = 0; wolf: { at: Vec2; yaw: number; daze: number }; /** 0 là đầy điện, lớn hơn 0 là đang nạp. */ cool: number[]; bolt: { peg: number; left: number; hit: boolean } | null = null;
  constructor(readonly pegs: Vec2[], start: Vec2, private box: Box) { super(PEGS.time); this.cool = pegs.map(() => 0); this.wolf = { at: { ...start }, yaw: 0, daze: 1.2 }; }
  static readonly arc = PEGS.arc; static readonly charge = PEGS.charge;
  protected get done4(): boolean { return this.count >= PEGS_NEED; }
  near(p: Vec2): number { let b = -1; this.pegs.forEach((s, i) => { const d = dist(s, p); if (d <= PEGS.reach && (b < 0 || d < dist(this.pegs[b]!, p))) b = i; }); return b; }
  protected run(dt: number, { player, attack }: RiteInput): void {
    this.cool = this.cool.map((c) => Math.max(0, c - dt)); if (this.bolt && (this.bolt.left -= dt) <= 0) this.bolt = null; const w = this.wolf; const i = this.near(player);
    if (attack && i >= 0 && this.cool[i]! <= 0) {
      const hit = w.daze <= 0 && dist(this.pegs[i]!, w.at) <= PEGS.arc; this.cool[i] = PEGS.charge; this.bolt = { peg: i, left: 0.35, hit };
      if (hit) { this.count++; this.say('good', 'coc-loi', { at: { ...w.at }, label: `Hóa thủy tinh ${this.count}/${PEGS_NEED}` }); this.fling(player, PEGS.daze); } else this.say('slip', 'coc-loi', { at: this.pegs[i]!, label: 'Nó còn xa cọc' });
    }
    if (w.daze > 0) { w.daze -= dt; return; }
    w.yaw = yawTo(w.at, player); go(w.at, player, (PEGS.speed + PEGS.more * this.count) * dt);
    if (dist(w.at, player) <= PEGS.bite) { this.lose('can-duoi', 'Nó vồ trúng! Đứng sau cọc, đợi nó chạy sát cọc rồi quất.', 'Cát lấp kín cửa hầm!', player); this.fling(player, 1.6); }
  }
  private fling(p: Vec2, daze: number): void { const w = this.wolf; w.daze = daze; w.at = clampTo(this.box, off(w.at, yawTo(p, w.at), PEGS.back), 0.3); if (dist(w.at, p) < 2.5) { const far = [{ x: this.box.minX + 0.5, z: this.box.minZ + 0.5 }, { x: this.box.maxX - 0.5, z: this.box.minZ + 0.5 }, { x: this.box.minX + 0.5, z: this.box.maxZ - 0.5 }, { x: this.box.maxX - 0.5, z: this.box.maxZ - 0.5 }].sort((a, b) => dist(b, p) - dist(a, p))[0]!; w.at = far; } }
  prompt(p: Vec2): RitePrompt { const i = this.near(p); if (i < 0) return { text: 'Chạy tới cọc gỗ đang lóe điện' }; if (this.cool[i]! > 0) return { text: 'Cọc này hết điện rồi, sang cọc khác' }; return { key: 'attack', text: this.wolf.daze <= 0 && dist(this.pegs[i]!, this.wolf.at) <= PEGS.arc ? 'NÓ SÁT CỌC RỒI, QUẤT' : 'Đợi nó chạy sát cọc rồi quất cọc' }; }
  status(): string { return `Sói cát hóa thủy tinh ${this.count}/${PEGS_NEED}`; }
  prey(p: Vec2): Vec2 | null { const i = this.near(p); return i >= 0 && this.cool[i]! <= 0 ? this.pegs[i]! : null; }
  body(): Vec2 { return this.wolf.at; }
}

export const DRIVE_NEED = 3;
const DRIVE = { time: 90, see: 2.9, stab: 0.95, flee: 3.1, more: 0.45, drift: 0.9, hole: 1.05, hop: 3.2, calm: 1.1 };
/** Ba cái bóng chạy trốn ánh đèn. Giơ đèn lùa từng cái xuống giếng, đừng lại gần quá kẻo nó đâm. */
export class DriveRite extends Base implements Rite {
  readonly kind = 'drive'; count = 0; shade: Vec2; yaw = 0; calm = DRIVE.calm; scared = false; private aim: Vec2;
  constructor(readonly well: Vec2, private box: Box, private rng: () => number) { super(DRIVE.time); this.shade = this.spot(); this.aim = this.spot(); }
  static readonly see = DRIVE.see; static readonly hole = DRIVE.hole;
  protected get done4(): boolean { return this.count >= DRIVE_NEED; }
  private spot(): Vec2 { let q = roll(this.box, this.rng, 1.5); for (let k = 0; k < 30 && dist(q, this.well) < 2.6; k++) q = roll(this.box, this.rng, 1.5); return q; }
  protected run(dt: number, { player }: RiteInput): void {
    if (this.calm > 0) { this.calm -= dt; return; } const s = this.shade; const d = dist(s, player); this.scared = d < DRIVE.see;
    if (d <= DRIVE.stab) { this.lose('dao-anh', 'Lại gần quá, nó đâm lại! Đứng cách vài bước mà lùa.', 'Lưỡi đao kề cổ rồi!', player); this.shade = clampTo(this.box, off(s, yawTo(player, s), DRIVE.hop), 0.3); if (dist(this.shade, player) < 1.8) this.shade = this.spot(); this.calm = 0.8; return; }
    const was = { ...s };
    if (this.scared) { const y = yawTo(player, s); let to = clampTo(this.box, off(s, y, 1), 0.25); if (dist(to, s) < 0.5) { const side = [y + 1.3, y - 1.3].map((a) => clampTo(this.box, off(s, a, 1), 0.25)).sort((a, b) => dist(a, this.well) - dist(b, this.well)); to = side[0]!; } go(s, to, (DRIVE.flee + DRIVE.more * this.count) * dt); }
    else { if (dist(s, this.aim) < 0.3) this.aim = this.spot(); go(s, this.aim, DRIVE.drift * dt); }
    if (dist(was, s) > 1e-4) this.yaw = yawTo(was, s);
    if (dist(s, this.well) > DRIVE.hole) return; this.count++; this.say('good', 'gieng-roi', { at: this.well, label: `Rơi xuống giếng ${this.count}/${DRIVE_NEED}` }); this.shade = this.spot(); this.aim = this.spot(); this.calm = DRIVE.calm;
  }
  prompt(): RitePrompt { return { text: this.calm > 0 ? 'Cái bóng khác đang trườn ra' : this.scared ? 'Nó chạy ngược phía đèn, lái nó về miệng giếng' : 'Vòng ra sau lưng nó, để nó nằm giữa mình và cái giếng' }; }
  status(): string { return `Bóng đã rơi xuống giếng ${this.count}/${DRIVE_NEED}`; }
  prey(): null { return null; }
  body(): null { return null; }
}

export const HOURS_NEED = 6;
const HOURS = { time: 90, take: 1.15, give: 1.2, arm: 5.4, half: 0.3, speed: 0.62, more: 0.03, grace: 1.5 };
/** Trả những giờ đã vay về đúng chỗ ba người nhà họ Bao, tránh cây kim dài đang quét quanh nhà. */
export class HoursRite extends Base implements Rite {
  readonly kind = 'hours'; /** Đang cầm giờ của ai; -1 là tay không. */ held = -1; given = [0, 0, 0]; arm: number; grace = 0; private next: number[];
  constructor(readonly hub: Vec2, readonly chest: Vec2, readonly seats: [Vec2, Vec2, Vec2], rng: () => number) { super(HOURS.time); this.next = shuffled([0, 1, 2, 0, 1, 2], rng); this.arm = yawTo(hub, chest) + Math.PI * (0.7 + 0.6 * rng()); }
  static readonly reach = HOURS.arm;
  protected get done4(): boolean { return this.given[0]! + this.given[1]! + this.given[2]! >= HOURS_NEED; }
  get count(): number { return this.given[0]! + this.given[1]! + this.given[2]!; }
  /** Giờ sắp lấy là của ai. */
  get coming(): number { return this.next[0] ?? -1; }
  /** Kim còn cách chỗ này mấy radian nữa thì quét tới. */
  ahead(p: Vec2): number { const d = turn(yawTo(this.hub, p) - this.arm); return d < 0 ? d + Math.PI * 2 : d; }
  protected run(dt: number, { player }: RiteInput): void {
    this.grace = Math.max(0, this.grace - dt); this.arm = turn(this.arm + (HOURS.speed + HOURS.more * this.count) * dt);
    if (this.grace <= 0 && toLine(player, this.hub, off(this.hub, this.arm, HOURS.arm)) <= HOURS.half) { this.grace = HOURS.grace; if (this.held >= 0) { this.next.unshift(this.held); this.held = -1; } this.lose('kim-quay', 'Kim quét trúng, già đi mấy tuổi! Chạy cùng chiều với kim, đừng để nó đuổi kịp.', 'Quả lắc dừng hẳn!', player); return; }
    if (this.held < 0 && this.next.length && dist(player, this.chest) <= HOURS.take) { this.held = this.next.shift()!; this.say('tick', 'kim-quay', { at: this.chest, label: `Giờ của ${['mẹ', 'chị', 'cha'][this.held]}` }); return; }
    if (this.held >= 0 && dist(player, this.seats[this.held as 0]) <= HOURS.give) { const i = this.held; this.held = -1; this.given[i]!++; this.say('good', 'tra-gio', { at: this.seats[i as 0], label: `Trả giờ ${this.count}/${HOURS_NEED}` }); }
  }
  prompt(p: Vec2): RitePrompt { if (this.ahead(p) < 0.5 && dist(p, this.hub) < HOURS.arm + 0.4) return { text: 'KIM SẮP QUÉT TỚI! Chạy cùng chiều với nó' }; return { text: this.held < 0 ? 'Tới chiếc đồng hồ lấy một giờ' : ['Đem giờ cho người mẹ, chỗ ngọn đèn vàng', 'Đem giờ cho người chị, chỗ ngọn đèn hồng', 'Đem giờ cho người cha, chỗ ngọn đèn xanh'][this.held]! }; }
  status(): string { return `Đã trả ${this.count}/${HOURS_NEED} giờ`; }
  prey(): null { return null; }
  body(): undefined { return undefined; }
}

export const TUG_NEED = 3;
const TUG = { time: 95, reach: 1.5, pull: 4, slack: 1.6, more: 1.1, warn: 0.6, taut: 1.15, grace: 0.25, leak: 0.03 };
/** Kéo ba con trùng ra khỏi lưỡi. Nó lỏng thì kéo, nó gồng thì buông, giằng co là rách lưỡi người ta. */
export class TugRite extends Base implements Rite {
  readonly kind = 'tug'; freed: boolean[]; done = [0, 0, 0]; at = -1; pulling = false; mood: 'slack' | 'warn' | 'taut' = 'slack'; clock = 1.8; private tense = 0;
  constructor(readonly folk: Vec2[], private rng: () => number) { super(TUG.time); this.freed = folk.map(() => false); this.done = folk.map(() => 0); }
  protected get done4(): boolean { return this.freed.every(Boolean); }
  protected run(dt: number, { player, interact }: RiteInput): void {
    let at = -1; this.folk.forEach((q, i) => { if (!this.freed[i] && dist(q, player) <= TUG.reach && (at < 0 || dist(q, player) < dist(this.folk[at]!, player))) at = i; }); this.at = at; this.pulling = at >= 0 && interact;
    if ((this.clock -= dt) <= 0) { if (this.mood === 'slack') { this.mood = 'warn'; this.clock = TUG.warn; this.say('tick', 'soi-tru', at >= 0 ? { at: this.folk[at]! } : {}); } else if (this.mood === 'warn') { this.mood = 'taut'; this.clock = TUG.taut; this.tense = 0; } else { this.mood = 'slack'; this.clock = TUG.slack + TUG.more * this.rng(); } }
    this.done = this.done.map((d, i) => (this.freed[i] || (i === at && this.pulling) ? d : Math.max(0, d - TUG.leak * dt)));
    if (!this.pulling) return;
    if (this.mood === 'taut') { if ((this.tense += dt) >= TUG.grace) { this.tense = -9; this.done[at]! *= 0.5; this.lose('dut-luoi', 'Nó gồng mà mình còn kéo! Chỉ đỏ lên là buông tay ngay.', 'Con trùng chui ngược vào họng rồi!', this.folk[at]!); } return; }
    this.done[at]! += dt / TUG.pull; if (this.done[at]! < 1) return; this.freed[at] = true; this.say('good', 'keo-luoi', { at: this.folk[at]!, label: `Kéo ra ${this.freed.filter(Boolean).length}/${TUG_NEED}` });
  }
  prompt(_p: Vec2): RitePrompt { if (this.at < 0) return { text: 'Tới chỗ người còn con trùng trong miệng' }; return this.mood === 'slack' ? { key: 'interact', text: 'Sợi chỉ chùng, GIỮ để kéo' } : { text: this.mood === 'warn' ? 'Nó sắp gồng! BUÔNG TAY' : 'Nó đang gồng, đừng kéo' }; }
  status(): string { return `Trùng đã kéo ra ${this.freed.filter(Boolean).length}/${TUG_NEED}`; }
  prey(): null { return null; }
  body(): undefined { return undefined; }
}
