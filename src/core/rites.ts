import { dist, type Vec2 } from './types';
import type { SfxName } from '../audio/themes';

export type RiteKind = 'tears' | 'sew' | 'eyes' | 'quarrel' | 'mice' | 'turtle' | 'statues' | 'dome'
  | 'flame' | 'heart' | 'dowse' | 'nine' | 'pegs' | 'drive' | 'hours' | 'tug'
  | 'arrows' | 'ashes' | 'capstan' | 'sneak' | 'knots' | 'wine' | 'knock' | 'swarm'
  | 'mirrors' | 'cage' | 'elements' | 'alley' | 'sleeper' | 'furnace' | 'carve'
  | 'douse' | 'charms' | 'ink' | 'blades' | 'table' | 'net' | 'silk';
export type RiteCue = 'good' | 'bad' | 'tick' | 'slip';
export type RiteEvent = { type: 'rite'; cue: RiteCue; sfx: SfxName; at?: Vec2; /** Chữ bay trên đầu. */ label?: string; /** Dòng báo giữa màn hình. */ text?: string } | { type: 'success' } | { type: 'fail' };
export interface RiteInput { player: Vec2; facing: number; interact: boolean; attack: boolean }
export interface RitePrompt { key?: 'attack' | 'interact'; text: string }
export interface Box4 { minX: number; maxX: number; minZ: number; maxZ: number }
/** Nghi thức của các vụ từ 63 trở đi: cùng một khuôn để trò chơi bước, vẽ và ghi chữ mà không cần biết bên trong. */
export interface Rite {
  readonly kind: RiteKind; readonly total: number; timeLeft: number; lives: number;
  step(dt: number, i: RiteInput): RiteEvent[];
  /** Việc nên làm lúc này, hiện ở giữa màn hình và góc gợi ý. */
  prompt(p: Vec2): RitePrompt;
  /** Dòng tiến độ ở bảng nghi thức. */
  status(): string;
  /** Thứ nên quất gần đó, để roi tự ngắm. */
  prey(p: Vec2): Vec2 | null;
  /** Chỗ con tà vật đứng; null là giấu đi, undefined là đứng ở chỗ của nó. */
  body(): Vec2 | null | undefined;
}

const TOUCH = 2.2;
const off = (a: Vec2, yaw: number, r: number): Vec2 => ({ x: a.x + Math.sin(yaw) * r, z: a.z + Math.cos(yaw) * r });
const yawTo = (a: Vec2, b: Vec2) => Math.atan2(b.x - a.x, b.z - a.z);
const go = (a: Vec2, b: Vec2, d: number) => { const l = dist(a, b); if (l < 1e-6) return; const k = Math.min(1, d / l); a.x += (b.x - a.x) * k; a.z += (b.z - a.z) * k; };
const inBox = (b: Box4, p: Vec2) => p.x >= b.minX && p.x <= b.maxX && p.z >= b.minZ && p.z <= b.maxZ;
const roll = (b: Box4, rng: () => number): Vec2 => ({ x: b.minX + rng() * (b.maxX - b.minX), z: b.minZ + rng() * (b.maxZ - b.minZ) });

/** Phần chung: đồng hồ, lượt sai, và chỗ báo thắng thua. */
export abstract class Base {
  timeLeft: number; lives = 3; protected out: RiteEvent[] = []; private over = false;
  constructor(readonly total: number) { this.timeLeft = total; }
  protected say(cue: RiteCue, sfx: SfxName, more: { at?: Vec2; label?: string; text?: string } = {}): void { this.out.push({ type: 'rite', cue, sfx, ...more }); }
  protected lose(sfx: SfxName, text: string, last: string, at?: Vec2): void { this.lives--; this.say('bad', sfx, { text: this.lives > 0 ? `${text} Còn chịu được ${this.lives} lần.` : last, ...(at ? { at: { ...at } } : {}) }); }
  protected abstract run(dt: number, i: RiteInput): void;
  protected abstract get done4(): boolean;
  step(dt: number, i: RiteInput): RiteEvent[] {
    if (this.over) return [];
    this.out = []; this.timeLeft = Math.max(0, this.timeLeft - dt); this.run(dt, i);
    if (this.done4) { this.over = true; this.out.push({ type: 'success' }); } else if (this.lives <= 0 || this.timeLeft <= 0) { this.over = true; this.out.push({ type: 'fail' }); }
    return this.out;
  }
}

export const TEARS_NEED = 12;
const TEARS = { time: 75, fall: 1.9, every: 1.7, catch: 0.8, near: 3.4, calm: 6, warn: 1.3, laugh: 1.8 };
/** Bưng bát hứng nước mắt quỷ mẹ. Nghe nó đổi sang cười thì đứng bịt tai. */
export class TearsRite extends Base implements Rite {
  readonly kind = 'tears'; drops: { at: Vec2; left: number; id: number }[] = []; got = 0; laugh: 'none' | 'warn' | 'laugh' = 'none'; ears = false; private next = 0.6; private clock = TEARS.calm; private id = 0; private heard = false;
  constructor(private box: Box4, private rng: () => number) { super(TEARS.time); }
  protected get done4(): boolean { return this.got >= TEARS_NEED; }
  protected run(dt: number, { player, interact }: RiteInput): void {
    this.ears = interact && this.laugh !== 'none';
    for (const q of [...this.drops]) if ((q.left -= dt) <= 0) {
      this.drops.splice(this.drops.indexOf(q), 1);
      if (dist(q.at, player) <= TEARS.catch && !this.ears) { this.got++; this.say('good', 'giot-le', { at: q.at, label: `Hứng ${Math.min(this.got, TEARS_NEED)}/${TEARS_NEED}` }); } else this.say('slip', 'giot-le', { at: q.at });
    }
    if ((this.next -= dt) <= 0 && this.laugh === 'none') { this.next = TEARS.every; let at = roll(this.box, this.rng); for (let k = 0; k < 20 && (dist(at, player) > TEARS.near || dist(at, player) < 0.9); k++) at = roll(this.box, this.rng); this.drops.push({ at, left: TEARS.fall, id: this.id++ }); }
    if ((this.clock -= dt) > 0) { if (this.laugh === 'laugh' && !interact && !this.heard) { this.heard = true; this.lose('cuoi-lanh', 'Nghe phải tiếng quỷ cười! Lần sau nó ngừng khóc là giữ phím bịt tai ngay.', 'Tiếng cười lọt hết vào tai rồi!'); } return; }
    if (this.laugh === 'none') { this.laugh = 'warn'; this.clock = TEARS.warn; this.say('tick', 'nin-khoc', { text: 'Nó nín khóc… sắp cười đấy! Bịt tai lại!' }); }
    else if (this.laugh === 'warn') { this.laugh = 'laugh'; this.clock = TEARS.laugh; this.heard = false; this.say('tick', 'cuoi-nhe'); } else { this.laugh = 'none'; this.clock = TEARS.calm; this.next = 0.3; }
  }
  prompt(p: Vec2): RitePrompt {
    if (this.laugh !== 'none') return { key: 'interact', text: this.ears ? 'Bịt chặt tai, đợi nó khóc lại' : 'GIỮ để bịt tai, nó sắp cười' };
    const q = this.drops[0]; return { text: q ? (dist(q.at, p) <= TEARS.catch ? 'Đứng yên, giơ bát hứng' : 'Chạy tới vòng sáng, hứng giọt sắp rơi') : 'Giơ bát lên, đợi giọt tiếp theo' };
  }
  status(): string { return `Nước mắt trong bát ${this.got}/${TEARS_NEED}`; }
  prey(): null { return null; }
  body(): undefined { return undefined; }
}

const SEW = { time: 80, touch: 0.6, speed: 1.15, more: 0.12, cut: 0.7, back: 2.6, daze: 1.3 };
/** Cầm kim vàng chạy qua từng mũi theo thứ tự. Hình nhân cầm kéo đuổi theo mũi kim vừa khâu để cắt. */
export class SewRite extends Base implements Rite {
  readonly kind = 'sew'; done = 0; snip: { at: Vec2; yaw: number; daze: number };
  constructor(readonly path: Vec2[], rng: () => number) { super(SEW.time); const a = rng() * Math.PI * 2; this.snip = { at: off({ x: 0, z: 0 }, a, 0), yaw: a, daze: 2.2 }; const c = path.reduce((s, q) => ({ x: s.x + q.x / path.length, z: s.z + q.z / path.length }), { x: 0, z: 0 }); this.snip.at = c; }
  protected get done4(): boolean { return this.done >= this.path.length; }
  /** Cái kéo còn cách mũi chỉ cuối bao xa. */
  get threat(): number { const q = this.path[this.done - 1]; return q ? dist(this.snip.at, q) : 99; }
  protected run(dt: number, { player, attack }: RiteInput): void {
    const s = this.snip; const q = this.path[this.done];
    if (q && dist(q, player) <= SEW.touch) { this.done++; this.say('good', 'mui-kim', { at: q, label: `Mũi ${this.done}/${this.path.length}` }); }
    if (attack && dist(s.at, player) <= TOUCH && s.daze <= 0) { const y = yawTo(player, s.at); s.at = off(s.at, y, SEW.back); s.daze = SEW.daze; this.say('tick', 'keo-cat', { at: s.at }); }
    if (s.daze > 0) { s.daze -= dt; return; }
    const last = this.path[this.done - 1]; if (!last || this.done >= this.path.length) return;
    s.yaw = yawTo(s.at, last); go(s.at, last, (SEW.speed + SEW.more * this.done) * dt);
    if (dist(s.at, last) <= SEW.cut) { this.done--; s.daze = SEW.daze; this.lose('keo-cat', 'Kéo cắt đứt một mũi chỉ! Nó tới gần thì quay lại quất.', 'Chỉ vàng đứt hết rồi!', last); }
  }
  prompt(p: Vec2): RitePrompt { if (this.snip.daze <= 0 && dist(this.snip.at, p) <= TOUCH) return { key: 'attack', text: 'QUẤT cho hình nhân cầm kéo văng ra' }; return { text: this.threat < 2.4 ? 'Cái kéo sắp cắt tới chỉ! Quay lại đuổi nó' : `Chạy tới mũi kim số ${this.done + 1}` }; }
  status(): string { return `Đã khâu ${this.done}/${this.path.length} mũi`; }
  prey(p: Vec2): Vec2 | null { return this.snip.daze <= 0 && dist(this.snip.at, p) <= TOUCH + 0.5 ? this.snip.at : null; }
  body(): undefined { return undefined; }
}

export const EYES_NEED = 8;
export const EYE_OPEN = 2.5;
const EYES = { time: 75, reach: 1.75, gap: 0.9, first: 1.2 };
/** Mắt hồ ly mọc trên sáu khuôn mặt trống. Mở ra thì chạy tới quất, để nó nhìn đủ lâu là nó nhận ra mình. */
export class EyesRite extends Base implements Rite {
  readonly kind = 'eyes'; count = 0; eyes: { at: Vec2; /** Còn mở bao lâu. */ open: number }[]; private wait = EYES.first; private last = -1;
  constructor(spots: Vec2[], private rng: () => number) { super(EYES.time); this.lives = 4; this.eyes = spots.map((at) => ({ at: { ...at }, open: 0 })); }
  protected get done4(): boolean { return this.count >= EYES_NEED; }
  near(p: Vec2): number { let b = -1; this.eyes.forEach((e, i) => { const d = dist(e.at, p); if (d <= EYES.reach && (b < 0 || d < dist(this.eyes[b]!.at, p))) b = i; }); return b; }
  protected run(dt: number, { player, attack }: RiteInput): void {
    if (attack) { const i = this.near(player); const e = this.eyes[i]; if (e && e.open > 0) { e.open = 0; this.count++; this.wait = EYES.gap; this.say('good', 'mat-nham', { at: e.at, label: `Nhắm ${this.count}/${EYES_NEED}` }); } else if (e) this.lose('cuoi-nhe', 'Mắt đang nhắm thì đừng đánh, nó giật mình mở ra đấy.', 'Mắt mở khắp phòng rồi!', e.at); }
    let shown = false;
    for (const e of this.eyes) if (e.open > 0) { shown = true; if ((e.open -= dt) <= 0) { e.open = 0; this.wait = EYES.gap; this.lose('cuoi-lanh', 'Nó nhìn thấy mình rồi! Mắt vừa mở là phải chạy tới.', 'Nó thuộc mặt mình rồi!', e.at); } }
    if (!shown && (this.wait -= dt) <= 0) { let i = Math.floor(this.rng() * this.eyes.length) % this.eyes.length; if (i === this.last) i = (i + 1) % this.eyes.length; this.last = i; this.eyes[i]!.open = EYE_OPEN; this.say('tick', 'mat-mo', { at: this.eyes[i]!.at }); }
  }
  prompt(p: Vec2): RitePrompt { const i = this.eyes.findIndex((e) => e.open > 0); if (i < 0) return { text: 'Đứng giữa phòng, đợi con mắt tiếp theo mở ra' }; return this.near(p) === i ? { key: 'attack', text: 'QUẤT cho nó nhắm lại' } : { text: 'Mắt mở rồi! Chạy tới trước khi nó nhìn rõ mình' }; }
  status(): string { return `Mắt đã nhắm ${this.count}/${EYES_NEED}`; }
  prey(p: Vec2): Vec2 | null { const i = this.near(p); return i >= 0 && this.eyes[i]!.open > 0 ? this.eyes[i]!.at : null; }
  body(): null { return null; }
}

export const QUARREL_NEED = 5;
const QUARREL = { time: 75, ring: 3.1, prowl: 4.2, still: 0.5, lock: 0.75, dash: 8.5, wide: 0.95, rest: 1.5, calm: 0.9 };
/** Hai chị em cáo kẹp hai bên. Đứng yên làm mồi, chúng lao vào thì bước ngang ra cho chúng đâm nhau. */
export class QuarrelRite extends Base implements Rite {
  readonly kind = 'quarrel'; count = 0; phase: 'prowl' | 'lock' | 'dash' | 'rest' = 'prowl'; foxes: [{ at: Vec2; yaw: number }, { at: Vec2; yaw: number }]; meet: Vec2 = { x: 0, z: 0 }; private clock = 0; private still = 0; private was: Vec2 | null = null; private yaw = 0;
  constructor(box: Box4, private rng: () => number) { super(QUARREL.time); const z = (box.minZ + box.maxZ) / 2; this.foxes = [{ at: { x: box.minX, z }, yaw: 0 }, { at: { x: box.maxX, z }, yaw: 0 }]; this.yaw = rng() * Math.PI * 2; }
  protected get done4(): boolean { return this.count >= QUARREL_NEED; }
  protected run(dt: number, { player }: RiteInput): void {
    const moved = this.was ? dist(this.was, player) / dt : 0; this.was = { ...player }; this.still = moved < 0.6 ? this.still + dt : 0;
    const [a, b] = this.foxes; const look = (t: Vec2) => this.foxes.forEach((f) => { if (dist(f.at, t) > 0.1) f.yaw = yawTo(f.at, t); });
    if (this.phase === 'prowl') {
      this.clock += dt; const ta = off(player, this.yaw, QUARREL.ring); const tb = off(player, this.yaw + Math.PI, QUARREL.ring); go(a.at, ta, QUARREL.prowl * dt); go(b.at, tb, QUARREL.prowl * dt); look(player);
      if (this.still >= QUARREL.still && this.clock >= QUARREL.calm && dist(a.at, ta) < 0.4 && dist(b.at, tb) < 0.4) { this.phase = 'lock'; this.clock = QUARREL.lock; this.meet = { ...player }; this.say('tick', 'heo-tho', { text: '' }); }
    } else if (this.phase === 'lock') { look(this.meet); if ((this.clock -= dt) <= 0) { this.phase = 'dash'; this.say('tick', 'bao-vuot'); } }
    else if (this.phase === 'dash') {
      for (const f of this.foxes) go(f.at, this.meet, QUARREL.dash * dt);
      if (dist(a.at, this.meet) > 0.45 || dist(b.at, this.meet) > 0.45) return;
      this.phase = 'rest'; this.clock = QUARREL.rest; this.yaw = this.rng() * Math.PI * 2;
      if (dist(player, this.meet) <= QUARREL.wide) this.lose('trung-don', 'Bị kẹp giữa hai con cáo! Chúng rạp người xuống là bước ngang ra.', 'Hai con cùng vồ trúng rồi!', this.meet);
      else { this.count++; this.say('good', 'cao-cong', { at: this.meet, label: `CỘC! ${this.count}/${QUARREL_NEED}` }); }
    } else if ((this.clock -= dt) <= 0) { this.phase = 'prowl'; this.clock = 0; }
  }
  prompt(): RitePrompt { return { text: this.phase === 'lock' ? 'BƯỚC NGANG RA NGAY!' : this.phase === 'dash' ? 'Tránh khỏi đường lao!' : this.phase === 'rest' ? 'Chúng đang cãi nhau, tìm chỗ trống mà đứng' : 'Đứng yên giữa hai con làm mồi' }; }
  status(): string { return `Chúng đâm nhau ${this.count}/${QUARREL_NEED} lần`; }
  prey(): null { return null; }
  body(): Vec2 { return this.foxes[0].at; }
}
export const MICE_NEED = 8;
const MICE = { time: 85, touch: 0.9, hold: 2, feed: 1.75, shake: 3, every: 2.2, near: 3.6, warn: 0.95, wide: 1.2 };
export interface Mouse { at: Vec2; state: 'lost' | 'follow' | 'gnaw'; lion: number }
/** Tám con chuột nặn bằng đất: nhặt dắt theo sau, đưa tới chân sư tử cho chúng gặm. */
export class MiceRite extends Base implements Rite {
  readonly kind = 'mice'; mice: Mouse[] = []; gnawed: [number, number] = [0, 0]; /** Sư tử đang rùng mình, chưa đưa chuột thêm được. */ shake: [number, number] = [0, 0]; /** Chân sư tử sắp tát xuống. */ paw: { at: Vec2; left: number; lion: number } | null = null; private wait = MICE.every; private trail: Vec2[] = [];
  constructor(private box: Box4, readonly lions: [Vec2, Vec2], private rng: () => number) { super(MICE.time); for (let i = 0; i < MICE_NEED; i++) this.mice.push({ at: this.spot(), state: 'lost', lion: -1 }); }
  static readonly warn = MICE.warn;
  static readonly wide = MICE.wide;
  protected get done4(): boolean { return this.gnawed[0] + this.gnawed[1] >= MICE_NEED; }
  private spot(): Vec2 { let at = roll(this.box, this.rng); for (let k = 0; k < 30 && (this.mice.some((m) => dist(m.at, at) < 1.5) || this.lions.some((l) => dist(l, at) < 2.6)); k++) at = roll(this.box, this.rng); return at; }
  /** Sư tử đang ở gần và còn chưa vỡ; -1 là không có. */
  near(p: Vec2, r: number): number { let b = -1; this.lions.forEach((l, i) => { if (this.gnawed[i as 0] < MICE_NEED / 2 && dist(l, p) <= r && (b < 0 || dist(l, p) < dist(this.lions[b as 0], p))) b = i; }); return b; }
  protected run(dt: number, { player }: RiteInput): void {
    if (!this.trail.length || dist(this.trail[0]!, player) > 0.12) { this.trail.unshift({ ...player }); this.trail.length = Math.min(this.trail.length, 40); }
    const held = this.mice.filter((m) => m.state === 'follow');
    for (const m of this.mice) if (m.state === 'lost' && held.length < MICE.hold && dist(m.at, player) <= MICE.touch) { m.state = 'follow'; held.push(m); this.say('tick', 'chuot-rit', { at: m.at, label: `Dắt ${held.length}/${MICE.hold}` }); }
    held.forEach((m, i) => { const q = this.trail[Math.min(this.trail.length - 1, 5 + i * 5)]!; go(m.at, q, 7 * dt); });
    for (const i of [0, 1] as const) this.shake[i] = Math.max(0, this.shake[i] - dt);
    const l = this.near(player, MICE.feed + 0.6); const before = this.gnawed[0] + this.gnawed[1]; if (l >= 0 && this.shake[l as 0] <= 0) for (const m of held) if (this.gnawed[l as 0] < MICE_NEED / 2 && dist(this.lions[l as 0], player) <= MICE.feed) { m.state = 'gnaw'; m.lion = l; const a = this.gnawed[l as 0] * 1.57 + 0.5; m.at = off(this.lions[l as 0], a, 0.75); this.gnawed[l as 0]++; this.say('good', 'gam-da', { at: m.at, label: this.gnawed[l as 0] >= MICE_NEED / 2 ? 'NỨT RỒI!' : `Gặm ${this.gnawed[0] + this.gnawed[1]}/${MICE_NEED}` }); }
    if (l >= 0 && this.gnawed[0] + this.gnawed[1] > before) this.shake[l as 0] = MICE.shake;
    if (this.paw) {
      if ((this.paw.left -= dt) > 0) return; const at = this.paw.at; this.paw = null; this.wait = MICE.every;
      if (dist(at, player) > MICE.wide) { this.say('tick', 'chan-da', { at }); return; }
      for (const m of this.mice) if (m.state === 'follow') { m.state = 'lost'; m.at = this.spot(); }
      this.lose('chan-da', 'Sư tử tát trúng, chuột chạy tán loạn! Thấy vòng đỏ dưới chân thì bước ra.', 'Chuột đất vỡ hết rồi!', at);
    } else { const k = this.near(player, MICE.near); if (k >= 0 && (this.wait -= dt) <= 0) { this.paw = { at: { ...player }, left: MICE.warn, lion: k }; this.say('tick', 'da-nghien', { at: this.lions[k as 0] }); } }
  }
  prompt(p: Vec2): RitePrompt { const n = this.mice.filter((m) => m.state === 'follow').length; const l = this.near(p, 2.6); if (n > 0 && l >= 0 && this.shake[l as 0] > 0 && !this.paw) return { text: 'Nó đang rùng mình, đợi nó yên rồi đưa tiếp' }; if (this.paw && dist(this.paw.at, p) <= MICE.wide) return { text: 'Chân sư tử giáng xuống! Bước ra khỏi vòng đỏ' }; return { text: n >= MICE.hold || (n > 0 && !this.mice.some((m) => m.state === 'lost')) ? 'Dắt đàn chuột tới sát chân sư tử' : n > 0 ? 'Nhặt thêm chuột, hoặc đưa tới chân sư tử' : 'Chạy tới nhặt chuột đất' }; }
  status(): string { return `Sư tử trái nứt ${this.gnawed[0]}/4   Sư tử phải nứt ${this.gnawed[1]}/4`; }
  prey(): null { return null; }
  body(): Vec2 { return this.lions[0]; }
}

export const TURTLE_NEED = 4;
const TURTLE = { time: 90, speed: 2.1, far: 5.5, stop: 1.1, plug: 0.5, hold: 2.4, every: 2.9, snake: 1.45, bite: 0.5, hide: 2.2, most: 3 };
/** Dắt con rùa đá đi bịt bốn miệng hang rắn. Rắn con bám theo cắn rùa thì quất. */
export class TurtleRite extends Base implements Rite {
  readonly kind = 'turtle'; turtle: Vec2; yaw = 0; /** Rụt đầu vì bị cắn. */ tucked = 0; plugging = 0; shut: boolean[]; snakes: { at: Vec2; yaw: number; id: number }[] = []; private wait = 1.6; private id = 0;
  /** nest: ổ rắn, con rắn hai đầu nằm canh ở đó suốt nghi thức. */
  constructor(readonly holes: Vec2[], start: Vec2, private rng: () => number, private nest?: Vec2) { super(TURTLE.time); this.turtle = { ...start }; this.shut = holes.map(() => false); }
  protected get done4(): boolean { return this.shut.every(Boolean); }
  protected run(dt: number, { player, attack }: RiteInput): void {
    if (attack) { const s = this.snakes.filter((q) => dist(q.at, player) <= TOUCH).sort((a, b) => dist(a.at, player) - dist(b.at, player))[0]; if (s) { this.snakes.splice(this.snakes.indexOf(s), 1); this.say('tick', 'trung-dich', { at: s.at, label: 'Rắn lủi!' }); } }
    const open = this.holes.map((_, i) => i).filter((i) => !this.shut[i]);
    if ((this.wait -= dt) <= 0 && this.snakes.length < TURTLE.most) { this.wait = TURTLE.every; const far = open.filter((i) => dist(this.holes[i]!, this.turtle) > 1.8); const i = far[Math.floor(this.rng() * far.length) % Math.max(1, far.length)]; if (i !== undefined) { this.snakes.push({ at: { ...this.holes[i]! }, yaw: 0, id: this.id++ }); this.say('tick', 'ran-khi', { at: this.holes[i]! }); } }
    for (const s of [...this.snakes]) { s.yaw = yawTo(s.at, this.turtle); go(s.at, this.turtle, TURTLE.snake * dt); if (dist(s.at, this.turtle) <= TURTLE.bite) { this.snakes.splice(this.snakes.indexOf(s), 1); this.tucked = TURTLE.hide; this.plugging = 0; this.lose('can-duoi', 'Rắn cắn rùa! Rắn tới gần rùa thì quất cho nó lủi.', 'Rùa rụt đầu, không chịu đi nữa!', this.turtle); } }
    if (this.tucked > 0) { this.tucked -= dt; return; }
    const h = open.find((i) => dist(this.holes[i]!, this.turtle) <= TURTLE.plug);
    if (h !== undefined) { go(this.turtle, this.holes[h]!, dt); if ((this.plugging += dt) >= TURTLE.hold) { this.shut[h] = true; this.plugging = 0; this.say('good', 'rua-da', { at: this.holes[h]!, label: `Bịt ${this.shut.filter(Boolean).length}/${TURTLE_NEED}` }); } return; }
    this.plugging = 0; const d = dist(this.turtle, player); const near = open.map((i) => this.holes[i]!).find((q) => dist(q, player) <= 1 && dist(q, this.turtle) <= TURTLE.stop + 1);
    if (d > TURTLE.far || (d <= TURTLE.stop && !near)) return; const to = near ?? player; this.yaw = yawTo(this.turtle, to); go(this.turtle, to, TURTLE.speed * dt);
  }
  prompt(p: Vec2): RitePrompt { const s = this.snakes.some((q) => dist(q.at, p) <= TOUCH); if (s) return { key: 'attack', text: 'QUẤT con rắn bám theo rùa' }; if (this.tucked > 0) return { text: 'Rùa rụt đầu, đứng canh cho nó' }; if (this.plugging > 0) return { text: 'Rùa đang ngồi bịt hang, canh rắn!' }; return { text: dist(this.turtle, p) > TURTLE.far ? 'Đi xa quá! Quay lại đón rùa' : 'Đi tới miệng hang, rùa bò theo sau' }; }
  status(): string { return `Đã bịt ${this.shut.filter(Boolean).length}/${TURTLE_NEED} miệng hang`; }
  prey(p: Vec2): Vec2 | null { return this.snakes.map((q) => q.at).filter((q) => dist(q, p) <= TOUCH + 0.5).sort((a, b) => dist(a, p) - dist(b, p))[0] ?? null; }
  body(): Vec2 | undefined { return this.nest; }
}

export const STATUES_NEED = 3;
const STATUES = { time: 80, reach: 1.7, calm: 1.1 };
/** Tám pho tượng sáp giống hệt nhau. Vòng ra sau lưng xem pho nào thò cái đuôi khỉ. */
export class StatuesRite extends Base implements Rite {
  readonly kind = 'statues'; count = 0; real: number; statues: { at: Vec2; yaw: number }[]; /** Khói vừa xáo tượng, chưa quất được. */ calm = STATUES.calm;
  constructor(spots: Vec2[], private rng: () => number) { super(STATUES.time); this.statues = spots.map((at) => ({ at: { ...at }, yaw: 0 })); this.real = -1; this.real = this.pick(); this.spin(); }
  protected get done4(): boolean { return this.count >= STATUES_NEED; }
  private pick(): number { let i = Math.floor(this.rng() * this.statues.length) % this.statues.length; if (i === this.real) i = (i + 3) % this.statues.length; return i; }
  private spin(): void { for (const s of this.statues) s.yaw = this.rng() * Math.PI * 2; }
  near(p: Vec2): number { let b = -1; this.statues.forEach((s, i) => { const d = dist(s.at, p); if (d <= STATUES.reach && (b < 0 || d < dist(this.statues[b]!.at, p))) b = i; }); return b; }
  protected run(dt: number, { player, attack }: RiteInput): void {
    if (this.calm > 0) { this.calm -= dt; return; } if (!attack) return; const i = this.near(player); if (i < 0) return; const at = this.statues[i]!.at;
    if (i === this.real) { this.count++; this.say('good', 'khi-keu', { at, label: `Lòi đuôi ${this.count}/${STATUES_NEED}` }); this.real = this.pick(); this.spin(); this.calm = STATUES.calm; }
    else this.lose('sap-vo', 'Pho này chỉ là sáp, có người còn kẹt bên trong! Nhìn kỹ sau lưng rồi hãy quất.', 'Nó cười phá lên trong khói nến!', at);
  }
  prompt(p: Vec2): RitePrompt { if (this.calm > 0) return { text: 'Khói nến mịt mù, nó vừa đổi chỗ' }; return this.near(p) >= 0 ? { key: 'attack', text: 'Có đuôi khỉ sau lưng thì QUẤT' } : { text: 'Vòng ra sau lưng từng pho, tìm cái đuôi khỉ' }; }
  status(): string { return `Lòi đuôi ${this.count}/${STATUES_NEED} lần`; }
  prey(p: Vec2): Vec2 | null { const i = this.near(p); return i >= 0 ? this.statues[i]!.at : null; }
  body(): null { return null; }
}

export const DOME_NEED = 6;
const DOME = { time: 95, reach: 0.95, hold: 2.2, pool: 1.25, low: 6.5, warn: 2.3, high: 1.5 };
/** Đập từng ô kính trên vòm cho trăng rọi xuống. Máu dâng thì phải đứng trong vũng trăng. */
export class DomeRite extends Base implements Rite {
  readonly kind = 'dome'; broken: boolean[]; work: number[]; at = -1; tide: 'low' | 'warn' | 'high' = 'low'; /** Còn bao lâu tới nhịp sau. */ clock = DOME.low; private soaked = false;
  /** home: ô kính vỡ sẵn từ đầu. */
  constructor(readonly panes: Vec2[], readonly home: Vec2) { super(DOME.time); this.broken = panes.map(() => false); this.work = panes.map(() => 0); }
  static readonly pool = DOME.pool;
  static readonly warn = DOME.warn;
  protected get done4(): boolean { return this.broken.every(Boolean); }
  lit(p: Vec2): boolean { return dist(p, this.home) <= DOME.pool || this.panes.some((q, i) => this.broken[i] && dist(p, q) <= DOME.pool); }
  protected run(dt: number, { player, interact }: RiteInput): void {
    this.at = this.panes.findIndex((q, i) => !this.broken[i] && dist(q, player) <= DOME.reach); const i = this.at;
    if (i >= 0 && interact && this.tide !== 'high') { const was = Math.floor(this.work[i]! / 0.5); this.work[i]! += dt; if (this.work[i]! >= DOME.hold) { this.broken[i] = true; this.say('good', 'kinh-vo', { at: this.panes[i]!, label: `Vỡ ${this.broken.filter(Boolean).length}/${DOME_NEED}` }); } else if (Math.floor(this.work[i]! / 0.5) > was) this.say('tick', 'kinh-nut', { at: player }); }
    if (this.tide === 'high' && !this.soaked && !this.lit(player)) { this.soaked = true; this.lose('mau-dang', 'Máu cuốn ngang người! Nghe nó sôi là chạy vào vũng trăng.', 'Hồ máu nuốt mất rồi!', player); }
    if ((this.clock -= dt) > 0) return;
    if (this.tide === 'low') { this.tide = 'warn'; this.clock = DOME.warn; this.say('tick', 'mau-soi', { text: 'Hồ máu sôi lên! Chạy vào vũng trăng!' }); } else if (this.tide === 'warn') { this.tide = 'high'; this.clock = DOME.high; this.soaked = false; this.say('tick', 'mau-dang'); } else { this.tide = 'low'; this.clock = DOME.low; }
  }
  prompt(p: Vec2): RitePrompt { if (this.tide !== 'low') return { text: this.lit(p) ? 'Đứng yên trong ánh trăng' : 'MÁU DÂNG! Chạy vào vũng trăng' }; return this.at >= 0 ? { key: 'interact', text: 'GIỮ để đập vỡ ô kính trên đầu' } : { text: 'Tới dưới một ô kính còn nguyên' }; }
  status(): string { return `Kính đã vỡ ${this.broken.filter(Boolean).length}/${DOME_NEED} ô`; }
  prey(): null { return null; }
  body(): undefined { return undefined; }
}
export { inBox, off as offset, yawTo };
