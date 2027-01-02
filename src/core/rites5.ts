import { clampTo, off, pickOne, shuffled, type Box } from './geo';
import { Base, type Rite, type RiteInput, type RitePrompt } from './rites';
import { dist, type Vec2 } from './types';

/** Nghi thức của các vụ 94–100. Cùng khuôn với rites.ts. */
const closest = (p: Vec2, l: readonly Vec2[], r: number): number => { let best = -1; let d = r; l.forEach((q, i) => { const k = dist(p, q); if (k <= d) { d = k; best = i; } }); return best; };

export const DOUSE_NEED = 8;
const DOUSE = { time: 90, dip: 0.5, near: 1.2, pour: 0.3, every: 3.9, warn: 1.2, r: 1.15 };
/** Hắt nước âm dập tám ngọn âm hỏa dọc hành lang. Mỗi gáo một ngọn, lửa dưới chân phụt lên thì gáo đổ hết. */
export class DouseRite extends Base implements Rite {
  readonly kind = 'douse'; out4: boolean[]; full = false; work = 0; burst: { at: Vec2; left: number } | null = null; private wait = 3;
  static readonly r = DOUSE.r; static readonly warn = DOUSE.warn;
  constructor(readonly fires: Vec2[], readonly jars: Vec2[]) { super(DOUSE.time); this.out4 = fires.map(() => false); }
  get count(): number { return this.out4.filter(Boolean).length; }
  protected get done4(): boolean { return this.count >= this.fires.length; }
  near(p: Vec2): number { const l = this.fires.map((q, i) => (this.out4[i] ? { x: 99, z: 99 } : q)); return closest(p, l, DOUSE.near); }
  protected run(dt: number, { player, interact }: RiteInput): void {
    if (!this.full && closest(player, this.jars, DOUSE.near) >= 0 && interact) { if ((this.work += dt) >= DOUSE.dip) { this.full = true; this.work = 0; this.say('tick', 'muc-nuoc', { at: player }); } }
    else if (this.full && interact && this.near(player) >= 0) { if ((this.work += dt) >= DOUSE.pour) { const i = this.near(player); this.out4[i] = true; this.full = false; this.work = 0; this.say('good', 'tat-lua', { at: this.fires[i]!, label: `Âm hỏa tắt ${this.count}/${this.fires.length}` }); } } else this.work = 0;
    if (this.burst) { if ((this.burst.left -= dt) > 0) return; const at = this.burst.at; this.burst = null; this.wait = DOUSE.every; if (dist(at, player) <= DOUSE.r) { this.full = false; this.lose('am-hoa', 'Âm hỏa phụt dưới chân, gáo nước đổ hết! Thấy vòng xanh thì bước ra.', 'Cả hành lang hóa thành lò thiêu!', at); } }
    else if ((this.wait -= dt) <= 0) { this.burst = { at: { ...player }, left: DOUSE.warn }; this.say('tick', 'am-hoa', { at: player }); }
  }
  prompt(p: Vec2): RitePrompt { if (this.burst && dist(this.burst.at, p) <= DOUSE.r) return { text: 'Lửa sắp phụt lên đây! Bước ra' }; if (!this.full) return closest(p, this.jars, DOUSE.near) >= 0 ? { key: 'interact', text: 'GIỮ để múc nước âm' } : { text: 'Tới lu nước âm múc một gáo' }; return this.near(p) >= 0 ? { key: 'interact', text: 'GIỮ để hắt nước' } : { text: 'Bưng nước tới ngọn lửa còn cháy' }; }
  status(): string { return `Âm hỏa đã tắt ${this.count}/${this.fires.length}`; }
  prey(): null { return null; }
  body(): undefined { return undefined; }
}

export const CHARMS_NEED = 5;
const CHARMS = { time: 85, hold: 1.05, near: 1.05, stay: 2.7, warn: 0.9, grace: 1.5 };
/** Năm lá bùa, hai con quỷ thay phiên nhảy tới canh. Giẫm nát lá nào không có quỷ, nó sắp nhảy tới thì bỏ chạy. */
export class CharmsRite extends Base implements Rite {
  readonly kind = 'charms'; torn: boolean[]; /** Lá mà từng con đang canh và sắp nhảy tới. */ guard: number[]; next: number[]; left = CHARMS.stay; work = 0; at = -1; private safe = 0;
  static readonly warn = CHARMS.warn; static readonly hold = CHARMS.hold;
  constructor(readonly charms: Vec2[], private rng: () => number) { super(CHARMS.time); this.torn = charms.map(() => false); this.guard = [0, 2]; this.next = this.plan(); }
  get count(): number { return this.torn.filter(Boolean).length; }
  get jumping(): boolean { return this.left <= CHARMS.warn; }
  protected get done4(): boolean { return this.count >= this.charms.length; }
  /** Luôn chừa ít nhất một lá còn nguyên không con nào canh. */
  private plan(): number[] { const whole = this.charms.map((_, i) => i).filter((i) => !this.torn[i]); const gone = this.charms.map((_, i) => i).filter((i) => this.torn[i]); const pool = shuffled(whole, this.rng); const go = pool.slice(0, Math.min(2, Math.max(0, whole.length - 1))); while (go.length < 2) go.push(gone[pickOne(gone.length, this.rng)] ?? 0); return go; }
  protected run(dt: number, { player, interact }: RiteInput): void {
    this.safe -= dt; const i = closest(player, this.charms, CHARMS.near); if (i !== this.at || !interact) { this.at = i; this.work = 0; }
    if ((this.left -= dt) <= 0) { this.guard = this.next; this.left = CHARMS.stay; this.next = this.plan(); this.say('tick', 'quy-cuoi', { at: this.charms[this.guard[0]!]! }); }
    if (i < 0) return; if (this.guard.includes(i) && !this.torn[i]) { if (this.safe <= 0) { this.safe = CHARMS.grace; this.work = 0; this.lose('quy-cuoi', 'Con quỷ canh lá bùa cào trúng! Lá nào có quỷ thì tránh xa.', 'Năm con quỷ xúm lại một chỗ!', this.charms[i]!); } return; }
    if (interact && !this.torn[i] && (this.work += dt) >= CHARMS.hold) { this.work = 0; this.torn[i] = true; this.say('good', 'bua-rach', { at: this.charms[i]!, label: `Lá bùa ${this.count}/${this.charms.length}` }); if (this.next.includes(i)) this.next = this.plan(); }
  }
  prompt(p: Vec2): RitePrompt { const i = closest(p, this.charms, CHARMS.near); if (i >= 0 && !this.torn[i]) { if (this.guard.includes(i)) return { text: 'Có quỷ canh, tránh ra' }; if (this.jumping && this.next.includes(i)) return { text: 'Nó sắp nhảy tới đây! Chạy đi' }; return { key: 'interact', text: 'GIỮ để giẫm nát lá bùa' }; } return { text: 'Tới lá bùa không có quỷ canh' }; }
  status(): string { return `Lá bùa đã rách ${this.count}/${this.charms.length}`; }
  prey(): null { return null; }
  body(): undefined { return undefined; }
}

export const INK_NEED = 11;
const INK = { time: 85, grow: 0.105, more: 0.003, wipe: 1.1, near: 1.1, from: 0.12, again: 0.8 };
/** Mực từ bàn vẽ bò về bốn ngọn nến mệnh. Chạy tới đầu vệt mực mà lau, vệt nào chạm nến thì nến tắt. */
export class InkRite extends Base implements Rite {
  readonly kind = 'ink'; /** Mỗi vệt đã bò được bao nhiêu phần đường. */ run4: number[]; count = 0; private rest: number[]; private wiping = -1;
  constructor(readonly hub: Vec2, readonly candles: Vec2[], private rng: () => number) { super(INK.time); this.run4 = candles.map(() => INK.from); this.rest = candles.map((_, i) => i * 1.5); }
  protected get done4(): boolean { return this.count >= INK_NEED; }
  tip(i: number): Vec2 { const q = this.candles[i]!; const k = this.run4[i]!; return { x: this.hub.x + (q.x - this.hub.x) * k, z: this.hub.z + (q.z - this.hub.z) * k }; }
  /** Vệt đang bò gần tới nến nhất. */
  worst(): number { let best = 0; this.run4.forEach((v, i) => { if (v > this.run4[best]!) best = i; }); return best; }
  near(p: Vec2): number { return closest(p, this.candles.map((_, i) => (this.rest[i]! > 0 ? { x: 99, z: 99 } : this.tip(i))), INK.near); }
  get wiped(): number { return this.wiping; }
  protected run(dt: number, { player, interact }: RiteInput): void {
    this.wiping = interact ? this.near(player) : -1;
    this.run4 = this.run4.map((v, i) => { if (this.rest[i]! > 0) { this.rest[i]! -= dt; return v; } if (i === this.wiping) return Math.max(0, v - INK.wipe * dt); return v + (INK.grow + INK.more * this.count) * dt; });
    this.run4.forEach((v, i) => {
      if (i === this.wiping && v <= INK.from) { this.count++; this.run4[i] = INK.from; this.rest[i] = INK.again + this.rng() * 1.2; this.say('good', 'xoa-muc', { at: this.tip(i), label: `Lau ${this.count}/${INK_NEED}` }); }
      else if (v >= 1) { this.run4[i] = INK.from; this.rest[i] = 1.5; this.lose('but-quet', 'Mực chạm chân nến, một ngọn mệnh tắt phụt! Lau vệt nào gần nến nhất trước.', 'Nến mệnh tắt hết!', this.candles[i]!); }
    });
  }
  prompt(p: Vec2): RitePrompt { return this.near(p) >= 0 ? { key: 'interact', text: 'GIỮ để lau vệt mực' } : { text: 'Chạy tới đầu vệt mực gần nến nhất' }; }
  status(): string { return `Vệt mực đã lau ${this.count}/${INK_NEED}`; }
  prey(): null { return null; }
  body(): Vec2 { return this.hub; }
}

export const BLADES_NEED = 9;
const BLADES = { time: 90, hold: 0.9, near: 0.95, cycle: 5, cool: 3.1, grace: 0.22 };
/** Nhổ chín con dao cắm dưới nền chuồng. Dao đỏ rực thì bỏng tay, đợi nó nguội mà nhổ cho dứt. */
export class BladesRite extends Base implements Rite {
  readonly kind = 'blades'; out4: boolean[]; work = 0; at = -1; clock = 0; private burn = 0; private phase: number[];
  static readonly hold = BLADES.hold;
  constructor(readonly blades: Vec2[], rng: () => number) { super(BLADES.time); this.out4 = blades.map(() => false); this.phase = blades.map(() => rng() * BLADES.cycle); }
  get count(): number { return this.out4.filter(Boolean).length; }
  protected get done4(): boolean { return this.count >= this.blades.length; }
  /** Còn nguội được bao lâu, 0 là đang nóng. */
  coolFor(i: number): number { const t = (this.clock + this.phase[i]!) % BLADES.cycle; return Math.max(0, BLADES.cool - t); }
  near(p: Vec2): number { return closest(p, this.blades.map((q, i) => (this.out4[i] ? { x: 99, z: 99 } : q)), BLADES.near); }
  protected run(dt: number, { player, interact }: RiteInput): void {
    this.clock += dt; const i = this.near(player); if (i !== this.at || !interact) { this.at = i; this.work = 0; this.burn = 0; } if (i < 0 || !interact) return;
    if (this.coolFor(i) <= 0) { this.work = 0; if ((this.burn += dt) >= BLADES.grace) { this.burn = -3; this.lose('nho-dao', 'Cán dao nóng bỏng! Lưỡi đang đỏ thì đợi nó nguội.', 'Cả núi dao rực đỏ dưới chân!', this.blades[i]!); } return; }
    if ((this.work += dt) >= BLADES.hold) { this.work = 0; this.out4[i] = true; this.at = -1; this.say('good', 'nho-dao', { at: this.blades[i]!, label: `Dao ${this.count}/${this.blades.length}` }); }
  }
  prompt(p: Vec2): RitePrompt { const i = this.near(p); if (i < 0) return { text: 'Tới con dao còn cắm' }; return this.coolFor(i) > 0 ? { key: 'interact', text: 'GIỮ để nhổ dao' } : { text: 'Lưỡi đang đỏ, đợi nguội đã' }; }
  status(): string { return `Dao đã nhổ ${this.count}/${this.blades.length}`; }
  prey(): null { return null; }
  body(): undefined { return undefined; }
}

export const CUA = ['Đông', 'Nam', 'Tây', 'Bắc'] as const;
export const TABLE_NEED = 9;
const TABLE = { time: 85, span: 3.6, least: 2.7, hold: 0.35, near: 1.15, rest: 0.55, red: 0.28 };
/** Ba thiếu một: bài gọi cửa nào thì ngồi vào cửa ấy mà đánh. Quân phát đỏ lật lên thì rời khỏi bàn. */
export class TableRite extends Base implements Rite {
  readonly kind = 'table'; call = -1; /** Quân phát đỏ: ai còn ngồi là mất lượt. */ red = false; left = 0; work = 0; count = 0; private wait = 1; private last = -1; private calm = 2;
  constructor(readonly seats: Vec2[], private rng: () => number) { super(TABLE.time); }
  protected get done4(): boolean { return this.count >= TABLE_NEED; }
  get span(): number { return TABLE.span - ((TABLE.span - TABLE.least) * this.count) / TABLE_NEED; }
  seat(p: Vec2): number { return closest(p, this.seats, TABLE.near); }
  private end(): void { this.call = -1; this.red = false; this.wait = TABLE.rest; this.work = 0; }
  protected run(dt: number, { player, interact }: RiteInput): void {
    if (this.call < 0) { if ((this.wait -= dt) > 0) return; this.red = this.calm <= 0 && this.rng() < TABLE.red; this.calm = this.red ? 2 : this.calm - 1; let k = pickOne(4, this.rng); if (k === this.last) k = (k + 1 + pickOne(3, this.rng)) % 4; this.call = this.last = k; this.left = this.red ? 2.2 : this.span; this.say('tick', 'quan-bai', { at: this.seats[k]! }); return; }
    const s = this.seat(player); this.left -= dt;
    if (this.red) { if (this.left > 0) return; if (s >= 0) this.lose('danh-bai', 'Quân phát đỏ chui vào áo! Thấy nó lật lên thì rời khỏi bàn.', 'Mình thành người thứ tư của chiếu bạc!', player); else { this.say('slip', 'danh-bai', {}); } this.end(); return; }
    if (s === this.call && interact) { if ((this.work += dt) >= TABLE.hold) { this.count++; this.say('good', 'danh-bai', { at: this.seats[s]!, label: `Ván ${this.count}/${TABLE_NEED}` }); this.end(); return; } } else this.work = 0;
    if (this.left <= 0) { const k = this.call; this.end(); this.lose('quan-bai', `Trễ lượt cửa ${CUA[k]!}! Nghe gọi cửa nào thì chạy tới cửa ấy.`, 'Chủ nợ tới gom cả người lẫn bài!', this.seats[k]!); }
  }
  prompt(p: Vec2): RitePrompt { if (this.call < 0) return { text: 'Chờ quân bài tiếp theo' }; if (this.red) return { text: this.seat(p) >= 0 ? 'PHÁT ĐỎ! Rời khỏi bàn ngay' : 'Phát đỏ, đứng xa cái bàn' }; return this.seat(p) === this.call ? { key: 'interact', text: 'GIỮ để đánh quân bài' } : { text: `Gọi cửa ${CUA[this.call]!}, chạy tới đó` }; }
  status(): string { return `Ván đã đánh ${this.count}/${TABLE_NEED}`; }
  prey(): null { return null; }
  body(): undefined { return undefined; }
}

export const NET_NEED = 5;
const NET = { time: 90, stay: 6.2, fly: 0.9, hear: 3.3, loud: 3.9, near: 1.35, hold: 0.3, peck: 9 };
/** Chụp chim sẻ xương bằng lưới bắt âm. Nó đậu thì đi thật nhẹ lại gần, chạy là nó vụt bay. Để nó đậu yên lâu quá thì nó mổ. */
export class NetRite extends Base implements Rite {
  readonly kind = 'net'; at: number; flying = 0; from: Vec2; left: number = NET.stay; count = 0; work = 0; /** Nó đang giật mình tới đâu, đầy là bay. */ fright = 0; private was: Vec2 | null = null; private idle = 0;
  static readonly hear = NET.hear; static readonly fly = NET.fly;
  constructor(readonly perches: Vec2[], private rng: () => number) { super(NET.time); this.at = pickOne(perches.length, rng); this.from = { ...perches[this.at]! }; }
  protected get done4(): boolean { return this.count >= NET_NEED; }
  get bird(): Vec2 { const q = this.perches[this.at]!; const k = this.flying / NET.fly; return { x: q.x + (this.from.x - q.x) * k, z: q.z + (this.from.z - q.z) * k }; }
  private hop(p: Vec2): void { this.from = { ...this.perches[this.at]! }; const far = this.perches.map((_, i) => i).filter((i) => i !== this.at && dist(this.perches[i]!, p) > 3.4); this.at = far[pickOne(far.length, this.rng)] ?? (this.at + 1) % this.perches.length; this.flying = NET.fly; this.left = NET.stay; this.work = 0; this.fright = 0; }
  protected run(dt: number, { player, interact }: RiteInput): void {
    const v = this.was ? dist(player, this.was) / dt : 0; this.was = { ...player }; if (this.flying > 0) { this.flying = Math.max(0, this.flying - dt); return; }
    const d = dist(player, this.bird); this.idle += dt; this.fright = d <= NET.hear && v > NET.loud ? this.fright + dt : Math.max(0, this.fright - dt);
    if (this.fright >= 0.14) { this.say('slip', 'vo-canh', { at: this.bird, label: 'Nó giật mình' }); this.hop(player); return; }
    if (interact && d <= NET.near) { if ((this.work += dt) >= NET.hold) { this.count++; this.idle = 0; this.say('good', 'luoi-chup', { at: this.bird, label: `Chụp ${this.count}/${NET_NEED}` }); this.hop(player); return; } } else this.work = 0;
    if (this.idle >= NET.peck * 1.6) { this.idle = 0; this.lose('long-xuong', 'Nó lao xuống mổ một nhát! Đừng để nó đậu yên lâu quá.', 'Chim sẻ tha mất ngón tay cái!', player); this.hop(player); return; }
    if ((this.left -= dt) <= 0) this.hop(player);
  }
  prompt(p: Vec2): RitePrompt { const d = dist(p, this.bird); if (this.flying > 0) return { text: 'Xem nó đậu xuống chỗ nào' }; if (d <= NET.near) return { key: 'interact', text: 'GIỮ để chụp lưới' }; return { text: d <= NET.hear + 0.8 ? 'Đừng chạy! Đi thật nhẹ lại gần' : 'Lại gần chỗ nó đậu' }; }
  status(): string { return `Lần chụp trúng ${this.count}/${NET_NEED}`; }
  prey(): null { return null; }
  body(): null { return null; }
}

export const SILK_NEED = 4;
const SILK = { time: 90, hold: 0.45, near: 1, burn: 3.3, every: 3.8, warn: 1.1, r: 1.1 };
/** Tám sợi tơ mắc theo tám cung bát quái. Đốt một sợi rồi chạy ngay sang sợi đối diện, cả cặp cháy thì mới đứt. */
export class SilkRite extends Base implements Rite {
  readonly kind = 'silk'; readonly ends: Vec2[]; gone: boolean[]; /** Sợi đang cháy chờ cặp. */ lit = -1; left = 0; work = 0; at = -1; drip: { at: Vec2; left: number } | null = null; private wait = 2.8;
  static readonly r = SILK.r; static readonly warn = SILK.warn; static readonly burn = SILK.burn;
  constructor(readonly hub: Vec2, ring: number, box: Box) { super(SILK.time); this.ends = Array.from({ length: 8 }, (_, i) => clampTo(box, off(hub, (i * Math.PI) / 4, ring), 0)); this.gone = this.ends.map(() => false); }
  get count(): number { return this.gone.filter(Boolean).length / 2; }
  protected get done4(): boolean { return this.count >= SILK_NEED; }
  near(p: Vec2): number { return closest(p, this.ends.map((q, i) => (this.gone[i] || i === this.lit ? { x: 99, z: 99 } : q)), SILK.near); }
  protected run(dt: number, { player, interact }: RiteInput): void {
    const i = this.near(player); if (i !== this.at || !interact) { this.at = i; this.work = 0; }
    if (this.lit >= 0 && (this.left -= dt) <= 0) { this.say('slip', 'to-dut', { at: this.ends[this.lit]!, label: 'Sợi tơ liền lại' }); this.lit = -1; }
    if (i >= 0 && interact && (this.work += dt) >= SILK.hold) {
      this.work = 0; this.at = -1;
      if (this.lit < 0) { this.lit = i; this.left = SILK.burn; this.say('tick', 'am-hoa', { at: this.ends[i]! }); }
      else if ((this.lit + 4) % 8 === i) { this.gone[i] = this.gone[this.lit] = true; this.lit = -1; this.say('good', 'to-dut', { at: this.ends[i]!, label: `Cặp tơ ${this.count}/${SILK_NEED}` }); }
      else { this.lit = -1; this.lose('to-dut', 'Đốt lệch cặp, tơ quất ngược lại! Sợi thứ hai phải nằm đối diện.', 'Lưới khép lại kín mít!', this.ends[i]!); }
    }
    if (this.drip) { if ((this.drip.left -= dt) > 0) return; const q = this.drip.at; this.drip = null; this.wait = SILK.every; if (dist(q, player) <= SILK.r) this.lose('doc-ro', 'Nọc rỏ trúng vai! Thấy vòng tím dưới chân thì bước ra.', 'Nọc nhện ngấm vào tới tim!', q); }
    else if ((this.wait -= dt) <= 0) { this.drip = { at: { ...player }, left: SILK.warn }; this.say('tick', 'doc-ro', { at: player }); }
  }
  /** Sợi nên đốt tiếp. */
  next(p: Vec2): number { if (this.lit >= 0) return (this.lit + 4) % 8; let best = -1; let d = 99; this.ends.forEach((q, i) => { const k = dist(q, p); if (!this.gone[i] && k < d) { d = k; best = i; } }); return best; }
  prompt(p: Vec2): RitePrompt { if (this.drip && dist(this.drip.at, p) <= SILK.r) return { text: 'Nọc sắp rỏ xuống đây! Bước ra' }; const i = this.near(p); if (this.lit >= 0) return i === (this.lit + 4) % 8 ? { key: 'interact', text: 'GIỮ để búng lửa' } : { text: 'Chạy ngay sang sợi tơ đối diện' }; return i >= 0 ? { key: 'interact', text: 'GIỮ để búng âm hỏa vào sợi tơ' } : { text: 'Tới một đầu sợi tơ' }; }
  status(): string { return `Cặp tơ đã đứt ${this.count}/${SILK_NEED}`; }
  prey(): null { return null; }
  body(): undefined { return undefined; }
}
