import { clampTo, go, off, pickOne, shuffled, toLine, turn, yawTo, type Box } from './geo';
import { Base, type Rite, type RiteInput, type RitePrompt } from './rites';
import { dist, type Vec2 } from './types';

/** Nghi thức của các vụ 79–86. Cùng khuôn với rites.ts. */

export const ARROWS_NEED = 6;
const ARROWS = { time: 85, draw: 1, near: 2.6, far: 7.6, ok: 0.3, slow: 1.9, quick: 2.9, every: 4.8, warn: 1.25, r: 1.15 };
/** Ba tên chu sa ghim ba mệnh môn của cây liễu, mỗi chỗ hai mũi. Giữ để kéo cung, kim ngắm vào giữa thì thả. */
export class ArrowsRite extends Base implements Rite {
  readonly kind = 'arrows'; count = 0; /** Dây cung đã kéo, 0 tới 1. */ drawn = 0; clock = 0; root: { at: Vec2; left: number } | null = null; /** Mũi tên vừa bắn: đúng hay trượt, còn bay bao lâu. */ shot: { from: Vec2; good: boolean; left: number; slot: number } | null = null; private wait = 3.4;
  static readonly r = ARROWS.r; static readonly warn = ARROWS.warn; static readonly ok = ARROWS.ok;
  constructor(readonly tree: Vec2) { super(ARROWS.time); }
  protected get done4(): boolean { return this.count >= ARROWS_NEED; }
  /** Mệnh môn đang phải bắn: 0 gốc, 1 thân, 2 chạc. */
  get slot(): number { return Math.min(2, Math.floor(this.count / 2)); }
  get needle(): number { return Math.sin(this.clock); }
  inRange(p: Vec2): boolean { const d = dist(p, this.tree); return d >= ARROWS.near && d <= ARROWS.far; }
  protected run(dt: number, { player, interact }: RiteInput): void {
    this.clock += dt * (ARROWS.slow + ((ARROWS.quick - ARROWS.slow) * this.count) / ARROWS_NEED); if (this.shot && (this.shot.left -= dt) <= 0) this.shot = null;
    if (interact && this.inRange(player)) this.drawn = Math.min(1, this.drawn + dt / ARROWS.draw);
    else {
      if (this.drawn >= 1 && !interact) { const good = Math.abs(this.needle) <= ARROWS.ok; this.shot = { from: { ...player }, good, left: 0.35, slot: this.slot }; if (good) { this.count++; this.say('good', 'cung-bat', { at: this.tree, label: `Trúng mệnh môn ${this.count}/${ARROWS_NEED}` }); } else this.say('slip', 'cung-bat', { at: this.tree, label: 'Trượt' }); }
      this.drawn = 0;
    }
    if (this.root) { if ((this.root.left -= dt) > 0) return; const at = this.root.at; this.root = null; this.wait = ARROWS.every; if (dist(at, player) <= ARROWS.r) { this.drawn = 0; this.lose('bun-sui', 'Rễ liễu quấn lấy chân! Thấy vòng đỏ dưới chân thì bước ra.', 'Rễ liễu kéo cả người xuống bùn!', at); } else this.say('tick', 'bun-sui', { at }); }
    else if ((this.wait -= dt) <= 0) this.root = { at: { ...player }, left: ARROWS.warn };
  }
  prompt(p: Vec2): RitePrompt { if (this.root && dist(this.root.at, p) <= ARROWS.r) return { text: 'Rễ liễu sắp trồi lên! Bước ra khỏi vòng đỏ' }; const d = dist(p, this.tree); if (d < ARROWS.near) return { text: 'Gần quá, lùi lại để giương cung' }; if (d > ARROWS.far) return { text: 'Tới gần cây liễu hơn' }; if (this.drawn < 1) return { key: 'interact', text: 'GIỮ để kéo cung' }; return { key: 'interact', text: Math.abs(this.needle) <= ARROWS.ok ? 'THẢ NGAY' : 'Giữ dây, đợi kim ngắm vào vạch xanh' }; }
  status(): string { return `Tên trúng mệnh môn ${this.count}/${ARROWS_NEED}`; }
  prey(): null { return null; }
  body(): undefined { return undefined; }
}

export const ASHES_NEED = 12;
const ASHES = { time: 85, hold: 0.45, near: 1, life: 19, every: 5.2, warn: 1.9, grab: 1.2 };
/** Rắc tàn hương kín mép thuyền: mười hai chỗ phải cùng còn tàn một lúc, sóng rửa trôi dần. */
export class AshesRite extends Base implements Rite {
  readonly kind = 'ashes'; left: number[]; work = 0; at = -1; hand: { spot: number; left: number } | null = null; private wait = 2.6;
  static readonly life = ASHES.life; static readonly warn = ASHES.warn;
  constructor(readonly spots: Vec2[], private rng: () => number) { super(ASHES.time); this.left = spots.map(() => 0); }
  get kept(): number { return this.left.filter((l) => l > 0).length; }
  protected get done4(): boolean { return this.kept >= this.spots.length; }
  near(p: Vec2): number { let best = -1; let d: number = ASHES.near; this.spots.forEach((q, i) => { const k = dist(q, p); if (k <= d) { d = k; best = i; } }); return best; }
  /** Chỗ nên tới tiếp: đi vòng quanh, từ chỗ gần nhất chưa có tàn. */
  next(p: Vec2): Vec2 { const bare = this.spots.filter((_, i) => this.left[i]! <= 0); return [...(bare.length ? bare : this.spots)].sort((a, b) => dist(a, p) - dist(b, p))[0]!; }
  protected run(dt: number, { player, interact }: RiteInput): void {
    this.left = this.left.map((l) => Math.max(0, l - dt)); const i = this.near(player); if (i !== this.at) { this.at = i; this.work = 0; }
    if (i >= 0 && interact && (this.work += dt) >= ASHES.hold) { this.work = 0; if (this.left[i]! < ASHES.life - 1) { this.left[i] = ASHES.life; if (this.hand?.spot === i) { this.hand = null; this.wait = ASHES.every; this.say('good', 'tan-huong', { at: this.spots[i]!, label: 'Nó rụt tay lại' }); } else this.say('good', 'tan-huong', { at: this.spots[i]!, label: `Tàn hương ${this.kept}/${this.spots.length}` }); } }
    if (this.hand) { if ((this.hand.left -= dt) > 0) return; const q = this.spots[this.hand.spot]!; this.hand = null; this.wait = ASHES.every; if (dist(q, player) <= ASHES.grab) this.lose('thuyen-ket', 'Bàn tay dưới nước túm lấy cổ chân! Thấy tay thò lên thì rắc tàn hoặc tránh xa mép.', 'Nó kéo mình qua mạn thuyền!', q); }
    else if ((this.wait -= dt) <= 0) { const bare = this.spots.map((_, k) => k).filter((k) => this.left[k]! <= 0); if (!bare.length) return; const close = [...bare].sort((a, b) => dist(this.spots[a]!, player) - dist(this.spots[b]!, player)); const spot = close[pickOne(Math.min(2, close.length), this.rng)]!; this.hand = { spot, left: ASHES.warn }; this.say('tick', 'thuyen-ket', { at: this.spots[spot]! }); }
  }
  prompt(p: Vec2): RitePrompt { const i = this.near(p); if (i >= 0 && this.left[i]! < ASHES.life - 4) return { key: 'interact', text: this.hand?.spot === i ? 'GIỮ để rắc tàn lên tay nó' : 'GIỮ để rắc tàn hương' }; return { text: 'Chạy men theo mép thuyền, tới chỗ chưa có tàn' }; }
  status(): string { return `Chỗ còn tàn hương ${this.kept}/${this.spots.length}`; }
  prey(): null { return null; }
  body(): null { return null; }
}

export const CAPSTAN_NEED = 6;
const CAPSTAN = { time: 90, in: 1.1, out: 2.8, lo: 0.06, hi: 0.85, rate: 0.95, steady: 4.6, warn: 1.1, kick: 0.6, back: 0.9 };
/** Đẩy tời kéo Lục Mao Cương lên: nấp sau thanh đẩy mà đi vòng. Xích giật thì buông tay. */
export class CapstanRite extends Base implements Rite {
  readonly kind = 'capstan'; angle = 0; turned = 0; mood: 'steady' | 'warn' | 'kick' = 'steady'; clock = CAPSTAN.steady; pushing = false; private hurt = false; private said = 0;
  static readonly bars = 4; static readonly full = Math.PI;
  constructor(readonly hub: Vec2) { super(CAPSTAN.time); }
  /** Nửa vòng là một nấc. */
  get count(): number { return Math.min(CAPSTAN_NEED, Math.floor(this.turned / CapstanRite.full)); }
  protected get done4(): boolean { return this.turned >= CAPSTAN_NEED * CapstanRite.full; }
  /** Thanh đẩy ngay trước mặt đang cách mình bao nhiêu góc. */
  private gap(p: Vec2): number { const y = yawTo(this.hub, p); let best = 9; for (let i = 0; i < CapstanRite.bars; i++) { const g = ((this.angle + (i * Math.PI) / 2 - y) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2); best = Math.min(best, g); } return best; }
  gripped(p: Vec2): boolean { const d = dist(p, this.hub); const g = this.gap(p); return d >= CAPSTAN.in && d <= CAPSTAN.out && g >= CAPSTAN.lo && g <= CAPSTAN.hi; }
  /** Góc nên đứng: ngay sau thanh đẩy gần nhất. */
  behind(p: Vec2): number { const y = yawTo(this.hub, p); return y + this.gap(p) - 0.4; }
  protected run(dt: number, { player, interact }: RiteInput): void {
    this.pushing = interact && this.gripped(player);
    if (this.mood === 'steady' && this.pushing) { this.angle += CAPSTAN.rate * dt; this.turned += CAPSTAN.rate * dt; if (this.count > this.said) { this.said = this.count; this.say('good', 'toi-quay', { at: this.hub, label: `Xích lên nấc ${this.count}/${CAPSTAN_NEED}` }); } }
    if (this.mood === 'kick') { const k = (CAPSTAN.back / CAPSTAN.kick) * dt; this.angle -= k; this.turned = Math.max(this.said * CapstanRite.full, this.turned - k); if (interact && !this.hurt && dist(player, this.hub) <= CAPSTAN.out) { this.hurt = true; this.lose('xich-giat', 'Thanh tời văng ngược vào ngực! Xích rung thì buông tay ra.', 'Xích tuột hết, nó chìm lại xuống đáy!', player); } }
    if ((this.clock -= dt) > 0) return;
    if (this.mood === 'steady') { this.mood = 'warn'; this.clock = CAPSTAN.warn; this.say('tick', 'xich-giat', { at: this.hub, text: 'Xích rung bần bật, nó sắp giật! Buông tay!' }); } else if (this.mood === 'warn') { this.mood = 'kick'; this.clock = CAPSTAN.kick; this.hurt = false; } else { this.mood = 'steady'; this.clock = CAPSTAN.steady; }
  }
  prompt(p: Vec2): RitePrompt { if (this.mood !== 'steady') return { text: 'BUÔNG TAY, đợi xích thôi giật' }; if (this.gripped(p)) return { key: 'interact', text: 'GIỮ và đi theo thanh đẩy' }; return { text: dist(p, this.hub) > CAPSTAN.out ? 'Lại gần bàn tời' : 'Đứng sau thanh đẩy, theo chiều mũi tên' }; }
  status(): string { return `Xích đã lên ${this.count}/${CAPSTAN_NEED} nấc`; }
  prey(): null { return null; }
  body(): null { return null; }
}

export const SNEAK_NEED = 4;
const SNEAK = { time: 100, take: 1.05, give: 1.3, view: 5, half: 0.5, notice: 0.45, grace: 2.6, speed: 1.5, rest: 1 };
export interface Guard { at: Vec2; yaw: number; path: Vec2[]; to: number; wait: number }
/** Trùm áo rong đưa bốn bọc vải về cửa khoang. Ánh mắt lính cá quét tới thì đứng im giả làm rong. */
export class SneakRite extends Base implements Rite {
  readonly kind = 'sneak'; saved: boolean[]; held = -1; guards: Guard[]; /** Đang giả làm rong. */ hid = false; /** Nó nghi tới đâu, 0 tới 1. */ doubt = 0; private grace = 0; private was: Vec2 | null = null;
  static readonly view = SNEAK.view; static readonly half = SNEAK.half;
  constructor(readonly packs: Vec2[], readonly door: Vec2, box: Box) {
    super(SNEAK.time); this.saved = packs.map(() => false); const c = { x: (box.minX + box.maxX) / 2, z: (box.minZ + box.maxZ) / 2 }; const w = (box.maxX - box.minX) / 2 - 1.6; const h = (box.maxZ - box.minZ) / 2 - 0.9;
    const loop = (k: number, d: number) => { const l = [{ x: -w, z: -h }, { x: w, z: -h }, { x: w, z: h * 0.55 }, { x: -w, z: h * 0.55 }].map((q) => ({ x: c.x + q.x * k, z: c.z + q.z * k })); return d > 0 ? l : l.reverse(); };
    this.guards = [loop(1, 1), loop(0.5, -1)].map((path, i) => ({ at: { ...path[i * 2]! }, yaw: 0, path, to: (i * 2 + 1) % 4, wait: 0 })); for (const g of this.guards) g.yaw = yawTo(g.at, g.path[g.to]!);
  }
  get count(): number { return this.saved.filter(Boolean).length; }
  protected get done4(): boolean { return this.count >= SNEAK_NEED; }
  sees(g: Guard, p: Vec2, more = 0): boolean { const d = dist(g.at, p); return d <= SNEAK.view + more && (d < 0.9 + more * 0.5 || Math.abs(turn(yawTo(g.at, p) - g.yaw)) <= SNEAK.half + more * 0.3); }
  /** Sắp bị soi tới, nên đứng lại giả rong. */
  risk(p: Vec2): boolean { return this.grace <= 0 && this.guards.some((g) => this.sees(g, p, 0.5)); }
  protected run(dt: number, { player, interact }: RiteInput): void {
    const still = !this.was || dist(this.was, player) < 0.35 * dt + 1e-6; this.was = { ...player }; this.hid = interact && still; this.grace = Math.max(0, this.grace - dt);
    for (const g of this.guards) { const to = g.path[g.to]!; const want = yawTo(g.at, to); if (g.wait > 0) { g.wait -= dt; const d = turn(want - g.yaw); g.yaw += Math.sign(d) * Math.min(Math.abs(d), 2 * dt); continue; } go(g.at, to, SNEAK.speed * dt); if (dist(g.at, to) < 0.02) { g.to = (g.to + 1) % g.path.length; g.wait = SNEAK.rest; } else g.yaw = want; }
    const eye = this.grace <= 0 && !this.hid && this.guards.some((g) => this.sees(g, player)); this.doubt = Math.max(0, Math.min(1, this.doubt + (eye ? dt / SNEAK.notice : -dt * 1.4)));
    if (this.doubt >= 1) { this.doubt = 0; this.grace = SNEAK.grace; this.held = -1; this.lose('mat-mo', 'Nó thấy đám rong biết đi! Ánh mắt quét tới thì GIỮ tương tác, đứng im.', 'Cả thuyền ngư yêu ùa tới!', player); return; }
    if (this.held < 0) { const i = this.packs.findIndex((q, k) => !this.saved[k] && dist(q, player) <= SNEAK.take); if (i >= 0) { this.held = i; this.say('tick', 'muc-loang', { at: this.packs[i]!, label: 'Đã ôm một bọc' }); } }
    else if (dist(player, this.door) <= SNEAK.give) { this.saved[this.held] = true; this.held = -1; this.say('good', 'bong-khi', { at: this.door, label: `Đưa ra ngoài ${this.count}/${SNEAK_NEED}` }); }
  }
  prompt(p: Vec2): RitePrompt { if (this.risk(p)) return { key: 'interact', text: this.hid ? 'Giữ nguyên, nó đang nhìn' : 'GIỮ và đứng im, giả làm rong' }; return { text: this.held >= 0 ? 'Ôm bọc vải về vòng xanh ở cửa khoang' : 'Tới ôm một bọc vải buộc dây' }; }
  status(): string { return `Người đã đưa ra ${this.count}/${SNEAK_NEED}`; }
  prey(): null { return null; }
  body(): Vec2 { return this.guards[0]!.at; }
}

export const KNOTS_NEED = 7;
const KNOTS = { time: 80, hold: 0.85, near: 0.6, x: 4.9, z0: -8.9, z1: -1.3 };
export interface Tie { a: Vec2; b: Vec2; /** Dải cao hơn đè lên dải thấp. */ rank: number; cut: boolean }
/** Bảy dải lụa trói cô dâu chồng chéo lên nhau. Chỉ cắt được dải không bị dải nào khác đè lên. */
export class KnotsRite extends Base implements Rite {
  readonly kind = 'knots'; ties: Tie[]; at = -1; work = 0; private used = false;
  constructor(rng: () => number) {
    super(KNOTS.time); const n = KNOTS_NEED; const row = (i: number) => KNOTS.z0 + ((i + 0.5) * (KNOTS.z1 - KNOTS.z0)) / n; let to = shuffled([...Array(n).keys()], rng); for (let k = 0; k < 30 && to.reduce((s, v, i) => s + to.slice(i + 1).filter((u) => u < v).length, 0) < 7; k++) to = shuffled(to, rng);
    const rank = shuffled([...Array(n).keys()], rng); this.ties = to.map((t, i) => ({ a: { x: -KNOTS.x, z: row(i) }, b: { x: KNOTS.x, z: row(t) }, rank: rank[i]!, cut: false }));
  }
  get count(): number { return this.ties.filter((t) => t.cut).length; }
  protected get done4(): boolean { return this.count >= KNOTS_NEED; }
  crosses(i: number, j: number): boolean { const p = this.ties[i]!; const q = this.ties[j]!; return (p.a.z - q.a.z) * (p.b.z - q.b.z) < 0; }
  above(i: number): number[] { return this.ties.map((_, j) => j).filter((j) => j !== i && !this.ties[j]!.cut && this.crosses(i, j) && this.ties[j]!.rank > this.ties[i]!.rank); }
  free(): number[] { return this.ties.map((_, i) => i).filter((i) => !this.ties[i]!.cut && !this.above(i).length); }
  /** Chỗ đứng cắt dải i mà không với nhầm dải khác. */
  stand(i: number): Vec2 { const t = this.ties[i]!; let best = { ...t.a }; let far = -1; for (let k = 2; k <= 38; k++) { const q = { x: t.a.x + ((t.b.x - t.a.x) * k) / 40, z: t.a.z + ((t.b.z - t.a.z) * k) / 40 }; const d = Math.min(9, ...this.ties.map((u, j) => (j === i || u.cut ? 9 : toLine(q, u.a, u.b)))); if (d > far) { far = d; best = q; } } return best; }
  reach(p: Vec2): number { let best = -1; let d: number = KNOTS.near; this.ties.forEach((t, i) => { if (t.cut) return; const k = toLine(p, t.a, t.b); if (k < d) { d = k; best = i; } }); return best; }
  protected run(dt: number, { player, interact }: RiteInput): void {
    const i = this.reach(player); if (i !== this.at) { this.at = i; this.work = 0; } if (!interact) { this.used = false; this.work = 0; return; } if (this.used || i < 0) return;
    if ((this.work += dt) < KNOTS.hold) return; this.work = 0; this.used = true; const t = this.ties[i]!; const at = { ...player };
    if (this.above(i).length) { this.lose('lua-roi', 'Dải này còn bị dải khác đè, lụa siết chặt lại! Tìm dải nằm trên cùng.', 'Lụa đỏ quấn kín cả kiệu!', at); return; }
    t.cut = true; this.say('good', 'keo-cat', { at, label: `Cắt được ${this.count}/${KNOTS_NEED}` });
  }
  prompt(p: Vec2): RitePrompt { return this.reach(p) >= 0 ? { key: 'interact', text: 'GIỮ để cắt dải đang sáng vàng' } : { text: 'Tìm dải lụa nằm trên cùng, không bị dải nào đè' }; }
  status(): string { return `Dải lụa đã cắt ${this.count}/${KNOTS_NEED}`; }
  prey(): null { return null; }
  body(): undefined { return undefined; }
}

export const WINE_NEED = 6;
const WINE = { time: 95, take: 1.2, pour: 1.7, band: 0.09, calm: 3.6, warn: 0.9, look: 1.1 };
/** Chuốc rượu Hà Bá giả: múc ở vò, rót đúng vạch trên chén. Rót tràn hay rót lúc nó liếc sang là lộ. */
export class WineRite extends Base implements Rite {
  readonly kind = 'wine'; count = 0; full = false; level = 0; mark = 0.7; rate = 0.5; pouring = false; gaze: 'away' | 'warn' | 'look' = 'away'; private clock = WINE.calm; private caught = false;
  static readonly band = WINE.band;
  constructor(readonly jar: Vec2, readonly table: Vec2, private rng: () => number) { super(WINE.time); this.set(); }
  protected get done4(): boolean { return this.count >= WINE_NEED; }
  private set(): void { this.level = 0; this.mark = 0.55 + this.rng() * 0.3; this.rate = 0.4 + this.rng() * 0.3; }
  protected run(dt: number, { player, interact }: RiteInput): void {
    if (!this.full && dist(player, this.jar) <= WINE.take) { this.full = true; this.say('tick', 'rot-ruou', { at: this.jar, label: 'Múc đầy gáo' }); }
    const was = this.pouring; this.pouring = this.full && interact && dist(player, this.table) <= WINE.pour;
    if (this.pouring) {
      if (this.gaze === 'look' && !this.caught) { this.caught = true; this.spill('Nó liếc thấy tay mình run! Mắt nó đỏ lên thì dừng rót.', player); return; }
      this.level += this.rate * dt; if (this.level > this.mark + WINE.band) { this.spill('Rượu tràn chén, nó cau mày! Tới vạch thì thả tay ra.', player); return; }
    } else if (was && this.level >= this.mark - WINE.band) { this.count++; this.full = false; this.set(); this.say('good', 'rot-ruou', { at: this.table, label: `Nó uống cạn ${this.count}/${WINE_NEED}` }); }
    if ((this.clock -= dt) > 0) return;
    if (this.gaze === 'away') { this.gaze = 'warn'; this.clock = WINE.warn; this.say('tick', 'mat-mo', { at: this.table }); } else if (this.gaze === 'warn') { this.gaze = 'look'; this.clock = WINE.look; this.caught = false; } else { this.gaze = 'away'; this.clock = WINE.calm; }
  }
  private spill(text: string, at: Vec2): void { this.full = false; this.pouring = false; this.set(); this.lose('an-dap', text, 'Nó hất đổ cả bàn tiệc!', at); }
  prompt(p: Vec2): RitePrompt { if (!this.full) return { text: 'Tới vò rượu múc đầy gáo' }; if (dist(p, this.table) > WINE.pour) return { text: 'Bưng rượu tới chén trên bàn tiệc' }; if (this.gaze !== 'away') return { text: 'DỪNG RÓT, nó đang liếc sang' }; return { key: 'interact', text: this.level >= this.mark - WINE.band ? 'THẢ NGAY' : 'GIỮ để rót, tới vạch xanh thì thả' }; }
  status(): string { return `Chén đã uống ${this.count}/${WINE_NEED}`; }
  prey(): null { return null; }
  body(): undefined { return undefined; }
}

export const KNOCK_NEED = 6;
const KNOCK = { time: 110, beat: 0.42, lull: 1.3, near: 1.3, hold: 0.55, ghost: 8.6, human: 4.6, rest: 0.9 };
export interface Call { door: number; ghost: boolean; count: number; /** Đã gõ mấy tiếng trong lượt này. */ heard: number; left: number; clock: number }
/** Năm cánh cửa hành lang. Người sống gõ ba tiếng, quỷ gõ bốn tiếng. Chỉ dán bùa lên cửa có quỷ. */
export class KnockRite extends Base implements Rite {
  readonly kind = 'knock'; sealed = 0; call: Call | null = null; /** Cửa nào có tiếng gõ vừa vang lên, còn rung bao lâu. */ shake = 0; work = 0; private wait = 1; private last = -1; private men = 0;
  constructor(readonly doors: Vec2[], private rng: () => number) { super(KNOCK.time); }
  protected get done4(): boolean { return this.sealed >= KNOCK_NEED; }
  protected run(dt: number, { player, interact }: RiteInput): void {
    this.shake = Math.max(0, this.shake - dt); const c = this.call;
    if (!c) { if ((this.wait -= dt) > 0) return; const all = this.doors.map((_, i) => i).filter((i) => i !== this.last); const door = all[pickOne(all.length, this.rng)]!; const ghost = this.men >= 2 || this.rng() < 0.58; this.men = ghost ? 0 : this.men + 1; this.last = door; this.call = { door, ghost, count: ghost ? 4 : 3, heard: 0, left: ghost ? KNOCK.ghost : KNOCK.human, clock: 0 }; this.work = 0; return; }
    if ((c.clock -= dt) <= 0) { if (c.heard >= c.count) c.heard = 0; c.heard++; c.clock = c.heard >= c.count ? KNOCK.lull : KNOCK.beat; this.shake = 0.2; this.say('tick', 'go-cua', { at: this.doors[c.door]! }); }
    if (dist(player, this.doors[c.door]!) <= KNOCK.near && interact) { if ((this.work += dt) >= KNOCK.hold) { if (c.ghost) { this.sealed++; this.say('good', 'dan-bua', { at: this.doors[c.door]!, label: `Giữ được cửa ${this.sealed}/${KNOCK_NEED}` }); } else this.lose('dan-bua', 'Ngoài cửa là người sống, họ hoảng quá bỏ chạy! Ba tiếng là người, bốn tiếng mới là quỷ.', 'Bùa dán hết rồi mà cửa vẫn còn gõ!', player); this.end(); return; } } else this.work = 0;
    if ((c.left -= dt) > 0) return; if (c.ghost) this.lose('go-cua', 'Không ai giữ cửa, tay giấy thò vào! Nghe bốn tiếng thì chạy tới dán bùa.', 'Cửa nào cũng bật tung!', this.doors[c.door]); this.end();
  }
  private end(): void { this.call = null; this.wait = KNOCK.rest; this.work = 0; }
  prompt(p: Vec2): RitePrompt { const c = this.call; if (!c) return { text: 'Đứng giữa hành lang mà nghe' }; if (dist(p, this.doors[c.door]!) <= KNOCK.near) return { key: 'interact', text: 'Bốn tiếng thì GIỮ để dán bùa, ba tiếng thì thôi' }; return { text: 'Có tiếng gõ! Tới cánh cửa đang rung, đếm số tiếng' }; }
  status(): string { return `Cửa đã giữ ${this.sealed}/${KNOCK_NEED}`; }
  prey(): null { return null; }
  body(): null { return null; }
}

export const SWARM_NEED = 7;
const SWARM = { time: 90, speed: 3.9, steer: 3.4, fire: 0.95, cool: 5.5, sting: 0.62, flee: 1.5, singe: 1.15 };
/** Bầy ve vàng ngửi mùi nước mắt ve mà đuổi theo. Chạy vòng ra sau chậu lửa cho chúng bay ngang ngọn lửa. */
export class SwarmRite extends Base implements Rite {
  readonly kind = 'swarm'; at: Vec2; yaw = 0; burnt = 0; /** Chậu đang tắt, còn bao lâu. */ cool: number[]; /** Vừa bay qua lửa, còn tán loạn bao lâu. */ singe = 0; private flee = 1;
  static readonly cool = SWARM.cool; static readonly fire = SWARM.fire;
  constructor(readonly pots: Vec2[], private nest: Vec2, private box: Box) { super(SWARM.time); this.at = { ...nest }; this.cool = pots.map(() => 0); }
  protected get done4(): boolean { return this.burnt >= SWARM_NEED; }
  get calm(): boolean { return this.flee > 0; }
  protected run(dt: number, { player }: RiteInput): void {
    this.cool = this.cool.map((c) => Math.max(0, c - dt)); if (this.flee > 0) { this.flee -= dt; go(this.at, this.nest, 5 * dt); this.yaw = yawTo(this.at, player); return; }
    if (this.singe > 0) { this.singe -= dt; return; }
    const d = turn(yawTo(this.at, player) - this.yaw); this.yaw += Math.sign(d) * Math.min(Math.abs(d), SWARM.steer * dt); this.at = clampTo(this.box, off(this.at, this.yaw, SWARM.speed * dt), -0.8);
    const i = this.pots.findIndex((q, k) => this.cool[k]! <= 0 && dist(q, this.at) <= SWARM.fire); if (i >= 0) { this.cool[i] = SWARM.cool; this.singe = SWARM.singe; this.burnt++; this.say('good', 've-chay', { at: this.pots[i]!, label: `Ve cháy ${this.burnt}/${SWARM_NEED}` }); }
    if (dist(this.at, player) > SWARM.sting) return; this.flee = SWARM.flee; this.lose('ve-keu', 'Một con chui vào tai! Giữ chậu lửa ở giữa mình và bầy ve.', 'Trong đầu chỉ còn tiếng ve!', player);
  }
  prompt(p: Vec2): RitePrompt { const hot = this.pots.filter((_, i) => this.cool[i]! <= 0); if (!hot.length) return { text: 'Chậu nào cũng tàn, chạy vòng đợi lửa bén lại' }; return { text: dist(p, this.at) < 2 ? 'Chúng tới sát rồi, vòng ra sau chậu lửa' : 'Để chậu lửa nằm giữa mình và bầy ve' }; }
  status(): string { return `Lượt ve cháy ${this.burnt}/${SWARM_NEED}`; }
  prey(): null { return null; }
  body(): undefined { return undefined; }
}
