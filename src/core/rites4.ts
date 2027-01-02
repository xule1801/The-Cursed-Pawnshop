import { clampTo, go, off, pickOne, shuffled, turn, yawTo, type Box } from './geo';
import { Base, type Rite, type RiteInput, type RitePrompt } from './rites';
import { dist, type Vec2 } from './types';

/** Nghi thức của các vụ 87–93. Cùng khuôn với rites.ts. */

export const MIRRORS_NEED = 5;
const MIRRORS = { time: 85, hold: 0.8, near: 1.25, shoe: 1.9, touch: 0.6, flee: 2.6 };
/** Gương nào cũng có một bóng người múa, chỉ một bóng quay mặt ra. Soi đèn vào đúng gương ấy, đừng để đôi giày đuổi kịp. */
export class MirrorsRite extends Base implements Rite {
  readonly kind = 'mirrors'; count = 0; real: number; work = 0; at = -1; shoes: Vec2; /** Đôi giày lùi ra bao lâu nữa mới đuổi tiếp. */ flee = 1.5;
  static readonly hold = MIRRORS.hold;
  constructor(readonly mirrors: Vec2[], start: Vec2, private box: Box, private rng: () => number) { super(MIRRORS.time); this.real = pickOne(mirrors.length, rng); this.shoes = { ...start }; }
  protected get done4(): boolean { return this.count >= MIRRORS_NEED; }
  near(p: Vec2): number { let best = -1; let d: number = MIRRORS.near; this.mirrors.forEach((q, i) => { const k = dist(p, q); if (k <= d) { d = k; best = i; } }); return best; }
  private move(): void { this.real = (this.real + 1 + pickOne(this.mirrors.length - 1, this.rng)) % this.mirrors.length; }
  protected run(dt: number, { player, interact }: RiteInput): void {
    const i = this.near(player); if (i !== this.at || !interact) { this.at = i; this.work = 0; }
    if (i >= 0 && interact && (this.work += dt) >= MIRRORS.hold) { this.work = 0; if (i === this.real) { this.count++; this.say('good', 'guong-soi', { at: this.mirrors[i]!, label: `Bóng thật ${this.count}/${MIRRORS_NEED}` }); this.flee = 1.6; } else this.lose('guong-soi', 'Cái bóng quay lưng kia chộp lấy tay! Chỉ soi gương có bóng quay mặt ra.', 'Gương kéo mình vào trong!', this.mirrors[i]!); this.move(); }
    if (this.flee > 0) { this.flee -= dt; this.shoes = clampTo(this.box, off(this.shoes, yawTo(player, this.shoes), 2 * dt), 0); return; }
    go(this.shoes, player, MIRRORS.shoe * dt); if (dist(this.shoes, player) <= MIRRORS.touch) { this.flee = MIRRORS.flee; this.work = 0; this.lose('giay-go', 'Đôi giày giẫm lên bóng mình! Nghe tiếng gõ tới gần thì đổi chỗ.', 'Đôi giày đã xỏ vào chân mình!', player); }
  }
  prompt(p: Vec2): RitePrompt { if (this.flee <= 0 && dist(p, this.shoes) < 1.5) return { text: 'Đôi giày sát gót rồi, chạy vòng đi' }; const i = this.near(p); return i >= 0 ? { key: 'interact', text: i === this.real ? 'GIỮ để soi đèn vào gương' : 'Bóng này quay lưng, tìm gương khác' } : { text: 'Tìm tấm gương có bóng quay mặt ra' }; }
  status(): string { return `Bóng thật đã soi ${this.count}/${MIRRORS_NEED}`; }
  prey(): null { return null; }
  body(): null { return null; }
}

export const CAGE_NEED = 5;
const CAGE = { time: 85, pull: 1.5, near: 1.2, open: 2.1, warn: 0.6, shut: 1.7, grace: 0.25 };
/** Năm cái then của lồng sắt. Áo khoác nhả khí thì then nóng như lửa, khí lặng mới kéo được. */
export class CageRite extends Base implements Rite {
  readonly kind = 'cage'; pulled: number[]; phase: 'open' | 'warn' | 'shut' = 'open'; clock = CAGE.open; private burn = 0;
  static readonly pull = CAGE.pull;
  constructor(readonly bolts: Vec2[]) { super(CAGE.time); this.pulled = bolts.map(() => 0); }
  get count(): number { return this.pulled.filter((v) => v >= 1).length; }
  protected get done4(): boolean { return this.count >= this.bolts.length; }
  near(p: Vec2): number { let best = -1; let d: number = CAGE.near; this.bolts.forEach((q, i) => { const k = dist(p, q); if (this.pulled[i]! < 1 && k <= d) { d = k; best = i; } }); return best; }
  protected run(dt: number, { player, interact }: RiteInput): void {
    if ((this.clock -= dt) <= 0) { this.phase = this.phase === 'open' ? 'warn' : this.phase === 'warn' ? 'shut' : 'open'; this.clock = CAGE[this.phase]; this.burn = 0; if (this.phase === 'warn') this.say('tick', 'ao-khoac', {}); }
    const i = this.near(player); if (i < 0 || !interact) { this.burn = 0; return; }
    if (this.phase === 'shut') { if ((this.burn += dt) >= CAGE.grace) { this.burn = -9; this.lose('then-sat', 'Then nóng bỏng, tuột tay! Áo khoác nổi khí đen thì buông ra.', 'Khí đen trùm kín cả cái lồng!', this.bolts[i]!); } return; }
    const was = this.pulled[i]!; this.pulled[i] = Math.min(1, was + dt / CAGE.pull); if (this.pulled[i]! >= 1) this.say('good', 'then-sat', { at: this.bolts[i]!, label: `Then ${this.count}/${this.bolts.length}` });
  }
  prompt(p: Vec2): RitePrompt { if (this.phase !== 'open') return { text: 'Áo khoác nổi khí đen! Buông then ra' }; return this.near(p) >= 0 ? { key: 'interact', text: 'GIỮ để kéo then' } : { text: 'Tới cái then còn cài' }; }
  status(): string { return `Then đã kéo ${this.count}/${this.bolts.length}`; }
  prey(): null { return null; }
  body(): Vec2 { const n = this.bolts.length; return { x: this.bolts.reduce((s, q) => s + q.x, 0) / n, z: this.bolts.reduce((s, q) => s + q.z, 0) / n }; }
}

/** Thứ tự tương sinh: kim sinh thủy, thủy sinh mộc, mộc sinh hỏa, hỏa sinh thổ, thổ sinh kim. */
export const HANH = ['Kim', 'Thủy', 'Mộc', 'Hỏa', 'Thổ'] as const;
export const ELEMENTS_NEED = 5;
const ELEMENTS = { time: 90, take: 0.9, put: 1.2, every: 4.2, warn: 1.15, r: 1.15 };
/** Ngũ hành hóa sát trận: món đang cần phải do món vừa đặt sinh ra. Ngón tay xương thì cứ nhằm vào chỗ mình đứng. */
export class ElementsRite extends Base implements Rite {
  readonly kind = 'elements'; /** Hành nằm trên từng bệ. */ readonly lie: number[]; want: number; held = -1; placed: number[] = []; bolt: { at: Vec2; left: number } | null = null; private wait = 3.2; private clear = true;
  static readonly r = ELEMENTS.r; static readonly warn = ELEMENTS.warn;
  constructor(readonly stands: Vec2[], readonly ring: Vec2, rng: () => number) { super(ELEMENTS.time); this.lie = shuffled([0, 1, 2, 3, 4], rng); this.want = pickOne(5, rng); }
  protected get done4(): boolean { return this.placed.length >= ELEMENTS_NEED; }
  protected run(dt: number, { player, interact }: RiteInput): void {
    const i = this.stands.findIndex((q) => dist(q, player) <= ELEMENTS.take); if (i < 0) this.clear = true;
    if (i >= 0 && interact && this.clear && !this.placed.includes(this.lie[i]!)) { this.clear = false; if (this.held !== this.lie[i]) { this.held = this.lie[i]!; this.say('tick', 'ngu-hanh', { at: this.stands[i]! }); } }
    if (this.held >= 0 && dist(player, this.ring) <= ELEMENTS.put) {
      if (this.held === this.want) { this.placed.push(this.held); this.want = (this.held + 1) % 5; this.say('good', 'ngu-hanh', { at: this.ring, label: `${HANH[this.held]} vào trận ${this.placed.length}/${ELEMENTS_NEED}` }); } else this.lose('xuong-chi', `Sai thứ tự! Trận đang cần hành ${HANH[this.want]}.`, 'Trận vỡ, xương tự ráp lại!', this.ring);
      this.held = -1;
    }
    if (this.bolt) { if ((this.bolt.left -= dt) > 0) return; const at = this.bolt.at; this.bolt = null; this.wait = ELEMENTS.every; if (dist(at, player) <= ELEMENTS.r) { this.held = -1; this.lose('xuong-chi', 'Ngón tay bắn trúng! Thấy vòng dưới chân thì bước ra.', 'Một ngón tay là đủ!', at); } }
    else if ((this.wait -= dt) <= 0) { this.bolt = { at: { ...player }, left: ELEMENTS.warn }; this.say('tick', 'xuong-chi', { at: player }); }
  }
  prompt(p: Vec2): RitePrompt { if (this.bolt && dist(this.bolt.at, p) <= ELEMENTS.r) return { text: 'Nó đang chỉ vào đây! Bước ra khỏi vòng' }; if (this.held >= 0) return { text: `Mang ${HANH[this.held]} vào giữa trận` }; const i = this.stands.findIndex((q) => dist(q, p) <= ELEMENTS.take); return i >= 0 && !this.placed.includes(this.lie[i]!) ? { key: 'interact', text: `Cầm ${HANH[this.lie[i]!]}` } : { text: `Trận đang cần hành ${HANH[this.want]}` }; }
  status(): string { return `Ngũ hành đã vào trận ${this.placed.length}/${ELEMENTS_NEED}, đang cần ${HANH[this.want]}`; }
  prey(): null { return null; }
  body(): undefined { return undefined; }
}

export const ALLEY_NEED = 7;
const ALLEY = { time: 80, speed: 2.5, near: 1, lo: 1.1, hi: 3.3, far: 4.4, lamp: 3, lost: 1.5, halt: 1.5, every: 4.6 };
/** Theo xe mì qua ngõ không đèn. Bám sau tiếng bánh xe: gần quá bà quay lại, xa quá thì lạc. */
export class AlleyRite extends Base implements Rite {
  readonly kind = 'alley'; cart: Vec2; leg = 1; /** Đã theo được bao nhiêu giây. */ kept = 0; halt = 0; astray = 0; private next = ALLEY.every; private told = 0;
  static readonly lo = ALLEY.lo; static readonly hi = ALLEY.hi;
  constructor(readonly path: Vec2[]) { super(ALLEY.time); this.cart = { ...path[0]! }; }
  get count(): number { return Math.min(ALLEY_NEED, Math.floor(this.kept / ALLEY.lamp + 1e-6)); }
  protected get done4(): boolean { return this.count >= ALLEY_NEED; }
  follows(p: Vec2): boolean { const d = dist(p, this.cart); return d >= ALLEY.lo && d <= ALLEY.hi; }
  protected run(dt: number, { player }: RiteInput): void {
    if (this.halt > 0) this.halt -= dt; else { go(this.cart, this.path[this.leg]!, ALLEY.speed * dt); if (dist(this.cart, this.path[this.leg]!) < 0.05) this.leg = (this.leg + 1) % this.path.length; if ((this.next -= dt) <= 0) { this.next = ALLEY.every; this.halt = ALLEY.halt; this.say('tick', 'banh-xe-mi', { at: this.cart }); } }
    const d = dist(player, this.cart); const was = this.count; if (this.follows(player)) { this.kept += dt; this.astray = 0; if (this.count > was) this.say('good', 'banh-xe-mi', { at: this.cart, label: `Qua ngọn đèn ${this.count}/${ALLEY_NEED}` }); return; }
    if (d < ALLEY.near && this.told <= 0) { this.told = 2.4; this.lose('banh-xe-mi', 'Bà quay phắt lại! Xe dừng thì mình cũng dừng, đừng áp sát.', 'Bà múc mình vào tô!', this.cart); } this.told -= dt;
    if (d > ALLEY.far && (this.astray += dt) >= ALLEY.lost) { this.astray = -2; this.lose('banh-xe-mi', 'Mất tiếng bánh xe rồi! Chạy lại phía có tiếng kẽo kẹt.', 'Ngõ tối nuốt mất lối ra!', player); }
  }
  prompt(p: Vec2): RitePrompt { const d = dist(p, this.cart); if (d < ALLEY.lo) return { text: 'Gần quá, lùi lại' }; if (d > ALLEY.hi) return { text: 'Bám theo tiếng bánh xe' }; return { text: this.halt > 0 ? 'Xe dừng, đứng lại' : 'Giữ khoảng cách mà theo' }; }
  status(): string { return `Ngọn đèn đã qua ${this.count}/${ALLEY_NEED}`; }
  prey(): null { return null; }
  body(): Vec2 { return this.cart; }
}

export const SLEEPER_NEED = 6;
const SLEEPER = { time: 85, pace: 1.75, lead: 2.6, snore: 3.1, warn: 0.75, wake: 1.5, still: 0.9, tug: 0.9 };
/** Dìu Lương Ca phồng to ra cửa. Con chó ngáy thì đi, tiếng ngáy ngừng là nó hé mắt: đứng im. */
export class SleeperRite extends Base implements Rite {
  readonly kind = 'sleeper'; friend: Vec2; leg = 1; phase: 'snore' | 'warn' | 'wake' = 'snore'; clock = SLEEPER.snore; private was: Vec2 | null = null; private caught = false; private walked = 0; readonly long: number;
  constructor(readonly path: Vec2[], readonly dog: Vec2, private rng: () => number) { super(SLEEPER.time); this.friend = { ...path[0]! }; this.long = path.slice(1).reduce((s, q, i) => s + dist(q, path[i]!), 0); }
  get count(): number { return this.done4 ? SLEEPER_NEED : Math.min(SLEEPER_NEED, Math.floor((this.walked / this.long) * SLEEPER_NEED + 1e-6)); }
  protected get done4(): boolean { return this.leg >= this.path.length; }
  protected run(dt: number, { player, interact }: RiteInput): void {
    const moved = this.was ? dist(player, this.was) / dt : 0; this.was = { ...player };
    if ((this.clock -= dt) <= 0) { this.phase = this.phase === 'snore' ? 'warn' : this.phase === 'warn' ? 'wake' : 'snore'; this.clock = this.phase === 'snore' ? SLEEPER.snore * (0.75 + this.rng() * 0.5) : SLEEPER[this.phase]; this.caught = false; if (this.phase === 'warn') this.say('tick', 'ngay-ngu', { at: this.dog }); }
    const led = interact && dist(player, this.friend) <= SLEEPER.lead;
    if (this.phase === 'wake' && !this.caught && (moved > SLEEPER.still || led)) { this.caught = true; this.lose('cho-gu', 'Nó hé mắt nhìn! Tiếng ngáy ngừng thì buông tay, đứng im.', 'Con chó tỉnh hẳn rồi!', this.dog); return; }
    if (!led || this.phase === 'wake') return;
    const c = this.count; const to = this.path[this.leg]!; const d = Math.min(dist(this.friend, to), SLEEPER.pace * dt); go(this.friend, to, d); this.walked += d; if (dist(this.friend, to) < 0.03) this.leg++;
    if (this.count > c) this.say('good', 'buoc-nang', { at: this.friend, label: `Quãng đường ${this.count}/${SLEEPER_NEED}` });
  }
  prompt(p: Vec2): RitePrompt { if (this.phase !== 'snore') return { text: 'Tiếng ngáy ngừng! Buông tay, đứng im' }; return dist(p, this.friend) <= SLEEPER.lead ? { key: 'interact', text: 'GIỮ để dìu Lương Ca đi' } : { text: 'Lại gần Lương Ca' }; }
  status(): string { return `Quãng đường ra cửa ${this.count}/${SLEEPER_NEED}`; }
  prey(): null { return null; }
  body(): Vec2 { return this.dog; }
}

export const FURNACE_NEED = 6;
const FURNACE = { time: 110, hold: 0.65, near: 1, glow: 5.2, arc: 0.42, jets: 2, spin: 0.62, out: 4.2, in: 1, grace: 1.6, ring: 2.3 };
/** Lò vãng sinh nứt từng chỗ. Cầm kim thêu đâm vào vết nứt đang sáng, tránh hai lưỡi lửa quay quanh lò. */
export class FurnaceRite extends Base implements Rite {
  readonly kind = 'furnace'; readonly cracks: Vec2[]; lit: number; left: number = FURNACE.glow; work = 0; count = 0; fire: number; private safe = 1;
  static readonly arc = FURNACE.arc; static readonly out = FURNACE.out; static readonly hold = FURNACE.hold;
  constructor(readonly hub: Vec2, private rng: () => number) { super(FURNACE.time); this.cracks = Array.from({ length: 6 }, (_, i) => off(hub, (i * Math.PI) / 3, FURNACE.ring)); this.lit = pickOne(6, rng); this.fire = rng() * 3; }
  protected get done4(): boolean { return this.count >= FURNACE_NEED; }
  /** Lưỡi lửa gần nhất còn cách mình bao nhiêu góc, dương là nó đang quay tới. */
  gap(p: Vec2): number { const y = yawTo(this.hub, p); let best = 9; for (let i = 0; i < FURNACE.jets; i++) { const g = turn(y - this.fire - (i * Math.PI * 2) / FURNACE.jets); if (Math.abs(g) < Math.abs(best)) best = g; } return best; }
  private move(): void { this.lit = (this.lit + 1 + pickOne(5, this.rng)) % 6; this.left = FURNACE.glow; this.work = 0; }
  protected run(dt: number, { player, interact }: RiteInput): void {
    this.fire += FURNACE.spin * dt; this.safe -= dt; if ((this.left -= dt) <= 0) this.move();
    const q = this.cracks[this.lit]!; if (interact && dist(player, q) <= FURNACE.near) { if ((this.work += dt) >= FURNACE.hold) { this.count++; this.say('good', 'lo-nut', { at: q, label: `Vết nứt ${this.count}/${FURNACE_NEED}` }); this.move(); } } else this.work = 0;
    const d = dist(player, this.hub); if (this.safe <= 0 && d >= FURNACE.in && d <= FURNACE.out && Math.abs(this.gap(player)) <= FURNACE.arc * 0.7) { this.safe = FURNACE.grace; this.work = 0; this.lose('lua-lo', 'Lưỡi lửa quét trúng! Đi vòng cùng chiều với nó.', 'Lửa lò trùm lên cả người!', player); }
  }
  prompt(p: Vec2): RitePrompt { const g = this.gap(p); if (g > 0 && g < 0.95 && dist(p, this.hub) <= FURNACE.out) return { text: 'Lửa quay tới rồi, tránh đi' }; return dist(p, this.cracks[this.lit]!) <= FURNACE.near ? { key: 'interact', text: 'GIỮ để đâm kim vào vết nứt' } : { text: 'Chạy tới vết nứt đang sáng' }; }
  status(): string { return `Vết nứt đã đâm ${this.count}/${FURNACE_NEED}`; }
  prey(): null { return null; }
  body(): undefined { return undefined; }
}

export const CARVE_NEED = 8;
const CARVE = { time: 80, near: 1.5, swell: 3.5, rest: 0.5, ring: 2.1 };
/** Gọt nhà bùn: chỗ nào phồng lên là nó sắp phun, quất xẹp trước. */
export class CarveRite extends Base implements Rite {
  readonly kind = 'carve'; readonly sides: Vec2[]; swell = -1; left = 0; count = 0; private wait = 0.8; private last = -1;
  static readonly span = CARVE.swell;
  constructor(readonly hub: Vec2, private rng: () => number) { super(CARVE.time); this.sides = Array.from({ length: 6 }, (_, i) => off(hub, (i * Math.PI) / 3 + 0.5, CARVE.ring)); }
  protected get done4(): boolean { return this.count >= CARVE_NEED; }
  protected run(dt: number, { player, attack }: RiteInput): void {
    if (this.swell < 0) { if ((this.wait -= dt) <= 0) { let k = pickOne(6, this.rng); if (k === this.last) k = (k + 2) % 6; this.swell = this.last = k; this.left = CARVE.swell; this.say('tick', 'bun-sui', { at: this.sides[k]! }); } return; }
    const q = this.sides[this.swell]!; if (attack && dist(player, q) <= CARVE.near) { this.count++; this.swell = -1; this.wait = CARVE.rest; this.say('good', 'bun-got', { at: q, label: `Gọt ${this.count}/${CARVE_NEED}` }); return; }
    if ((this.left -= dt) <= 0) { this.swell = -1; this.wait = CARVE.rest; this.lose('bun-nem', 'Cục bùn vỡ tung vào mặt! Chỗ nào phồng lên thì chạy tới quất ngay.', 'Nhà bùn nuốt mình vào vách!', q); }
  }
  prompt(p: Vec2): RitePrompt { if (this.swell < 0) return { text: 'Canh xem vách nào phồng lên' }; return dist(p, this.sides[this.swell]!) <= CARVE.near ? { key: 'attack', text: 'Quất vào chỗ bùn phồng' } : { text: 'Chạy tới chỗ bùn đang phồng' }; }
  status(): string { return `Lớp bùn đã gọt ${this.count}/${CARVE_NEED}`; }
  prey(p: Vec2): Vec2 | null { const q = this.sides[this.swell]; return q && dist(p, q) <= CARVE.near ? q : null; }
  body(): null { return null; }
}
