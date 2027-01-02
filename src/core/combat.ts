import { ACTS, type Act, type ActCue, type ActKind, type ActWorld } from './acts';
import { ITEMS } from '../data/items';
import { RELICS } from '../data/relics';
import { TALISMANS } from '../data/talismans';
import { ROI_LIEU } from '../data/weapons';
import { affinity } from './affinity';
import { BITE_COST } from './lure';
import { payMana } from './stats';
import {
  dist, type AttackDef, type Difficulty, type Dong, type EnemyDef, type ItemId, type RelicId,
  type Stats, type TalismanId, type Vec2,
} from './types';

export interface CombatConfig {
  stats: Stats; max: Stats; enemy: EnemyDef; enemyPos: Vec2; difficulty: Difficulty; angry: boolean;
  count: (id: ItemId | TalismanId) => number; rng: () => number; relicCooldownScale?: number;
  /** Giữ chỗ tà vật hiện ra nằm trong phòng đấu. */
  place?: (p: Vec2) => Vec2;
  /** Các cột đá nấp được khi nó gào. */
  cover?: Vec2[];
  /** Các vại nước ngải rửa được chỗ ngứa. */
  wash?: Vec2[];
  /** Các miệng cống nó chui lên. */
  drains?: Vec2[];
  /** Cọc gai làm ruột phi đầu vướng lại; hoặc các ngọn đèn xua cái nhìn đầu heo. */
  posts?: Vec2[];
  /** Bốn vách của chỗ đấu, để heo húc dội lại. */
  arena?: Arena;
  /** Miệng giếng giữa sân: tà vật phải đi vòng qua. */
  curb?: { at: Vec2; r: number };
}
export interface Arena { minX: number; maxX: number; minZ: number; maxZ: number }
/** facing: góc yaw, hướng nhìn = (sin, cos) trên mặt phẳng x, z. */
export interface CombatInput {
  playerPos: Vec2; facing: number; attack: boolean; dodge: boolean;
  talisman?: TalismanId; item?: ItemId; relic?: RelicId;
  /** Cắn đầu lưỡi cho tỉnh khi đang bị mê. */
  bite?: boolean;
}
export type CombatEvent =
  | { type: 'telegraph'; attack: string; seconds: number; range: number }
  | { type: 'swing' }
  | { type: 'playerHit'; attack: string } | { type: 'blocked' } | { type: 'dodged' } | { type: 'missed' }
  | { type: 'enemyHit'; amount: number; source: string; factor: number }
  | { type: 'itemUsed'; id: ItemId } | { type: 'talismanUsed'; id: TalismanId } | { type: 'relicUsed'; id: RelicId }
  | { type: 'castStart'; seconds: number } | { type: 'interrupted' } | { type: 'refused'; reason: string }
  | { type: 'charmed'; seconds: number } | { type: 'bitten' } | { type: 'charmEnd' }
  | { type: 'vanished' } | { type: 'appeared' } | { type: 'latched'; seconds: number } | { type: 'tug'; left: number } | { type: 'shaken' }
  | { type: 'opened'; seconds: number } | { type: 'talismanSlid'; id: TalismanId }
  | { type: 'burdened'; level: number } | { type: 'unburdened'; level: number }
  | { type: 'plateBroken'; left: number } | { type: 'platesGrown' } | { type: 'webLaid'; at: Vec2 } | { type: 'websBurnt' }
  | { type: 'yanked'; to: Vec2 } | { type: 'spikeWarn'; at: Vec2 } | { type: 'spike'; at: Vec2 }
  | { type: 'broodOut'; count: number } | { type: 'broodBite'; at: Vec2 } | { type: 'broodCrushed'; at: Vec2 } | { type: 'broodsFled' }
  | { type: 'charge' } | { type: 'crashed'; at: Vec2 } | { type: 'tossed'; to: Vec2 }
  | { type: 'split'; spots: Vec2[] } | { type: 'unmasked' } | { type: 'fakeBurnt'; at: Vec2 } | { type: 'ringFire' }
  | { type: 'shrunk'; seconds: number } | { type: 'grown' }
  | { type: 'coverHeld'; at: Vec2 } | { type: 'coverBroken'; at: Vec2; index: number } | { type: 'quake'; at: Vec2 }
  | { type: 'snipped'; seconds: number } | { type: 'lockTug'; left: number } | { type: 'lockBack' } | { type: 'shaved' }
  | { type: 'goldOut'; count: number } | { type: 'goldTaken'; debt: number; at: Vec2 } | { type: 'goldBroken'; at: Vec2 } | { type: 'debtPaid'; debt: number } | { type: 'noDebt' }
  | { type: 'heard'; at: Vec2 } | { type: 'treadOn'; at: Vec2 } | { type: 'treadStep'; at: Vec2; yaw: number } | { type: 'treadGone' } | { type: 'backfired'; at: Vec2 }
  | { type: 'knelt' } | { type: 'averted' } | { type: 'itching'; seconds: number } | { type: 'scratched' } | { type: 'washed'; at: Vec2 } | { type: 'itchGone' }
  | { type: 'galeOn'; yaw: number } | { type: 'galeHeld' } | { type: 'caged'; seconds: number } | { type: 'cageCrack'; left: number } | { type: 'cageBroken' }
  | { type: 'pipeIn'; index: number; at: Vec2 } | { type: 'pipeOut'; at: Vec2 } | { type: 'pipeBlocked'; at: Vec2 }
  | { type: 'stoned' } | { type: 'stoneShed'; left: number } | { type: 'petrified'; seconds: number }
  | { type: 'coilOn' } | { type: 'coilShut' } | { type: 'coilMissed' } | { type: 'scorched' }
  | { type: 'wheelOn'; dir: number } | { type: 'wheelHeld' } | { type: 'kindled'; seconds: number } | { type: 'kindleHit'; left: number } | { type: 'kindleOut' } | { type: 'blaze' }
  | { type: 'plagueOn' } | { type: 'plagueHeld' } | { type: 'threadTied'; seconds: number } | { type: 'threadPull' } | { type: 'threadLoose' } | { type: 'threadShut' }
  | { type: 'drumOn' } | { type: 'drumBeat'; hit: boolean } | { type: 'drumBurst'; at: Vec2; hit: boolean } | { type: 'drumHeld' } | { type: 'snagOn' } | { type: 'snagged'; at: Vec2 } | { type: 'snagLost' }
  | { type: 'bounceOn' } | { type: 'bounceWall'; at: Vec2 } | { type: 'bounceDazed' } | { type: 'hexed'; seconds: number } | { type: 'hexCured'; index: number } | { type: 'hexShut' }
  | { type: 'twinOn' } | { type: 'twinDash'; at: Vec2 } | { type: 'twinBit'; at: Vec2 } | { type: 'twinBack' } | { type: 'tarOn' } | { type: 'tarHeld' }
  | { type: 'wrapOn' } | { type: 'wrapHop'; at: Vec2 } | { type: 'wrapBound' } | { type: 'wrapLost' } | { type: 'bloomShow'; quad: number } | { type: 'bloomBurst'; quad: number; hit: boolean } | { type: 'bloomHeld' }
  | { type: 'pillOn' } | { type: 'pillBack'; at: Vec2 } | { type: 'pillBurst'; at: Vec2; hit: boolean } | { type: 'pillHeld' }
  | { type: 'viperOn' } | { type: 'viperBite' } | { type: 'viperBit'; at: Vec2 } | { type: 'viperGone' }
  | { type: 'driftOn' } | { type: 'driftPop'; at: Vec2 } | { type: 'driftReal'; at: Vec2 } | { type: 'driftGone' }
  | { type: 'act'; kind: ActKind; cue: ActCue; at?: Vec2 }
  | { type: 'diveOn' } | { type: 'diveRise'; at: Vec2 } | { type: 'diveParry'; at: Vec2 } | { type: 'diveEarly' } | { type: 'diveHeld' } | { type: 'diveOut' }
  | { type: 'mending' } | { type: 'pinched'; seconds: number }
  | { type: 'guarded' } | { type: 'fed'; amount: number }
  | { type: 'phase'; index: number } | { type: 'kept' } | { type: 'scentLost'; seconds: number } | { type: 'scentFound' }
  | { type: 'backlashStart' } | { type: 'backlashEnd' } | { type: 'playerDown' };

const DAMAGE_TAKEN: Record<Difficulty, number> = { de: 0.7, thuong: 1, kho: 1.3 };
const TELEGRAPH: Record<Difficulty, number> = { de: 1.3, thuong: 1, kho: 0.85 };
const ANGRY = 1.25;
/** Món khắc hệ mở sườn tà vật từng này giây; trong lúc đó roi đánh gấp bội. */
const EXPOSE = { seconds: 4, whip: 2 };
export const DODGE = { iframe: 0.3, cooldown: 1 };
const BACKLASH = { decay: 2, decayDelay: 3, duration: 5, dps: 4 };
const MADNESS_DPS = 2;
const CHARM_DPS = 3;
const LATCH_DPS = 3;
const TUGS = 3;
/** Yếu tới mức này thì không còn sức mà lẩn. */
const TOO_WEAK = 0.2;
const BEHIND = 2;
const ENEMY_STOP = 1.3;
const ENEMY_RECOVER = 0.6;
/** Đổi giai đoạn xong nó đứng từng này giây rồi mới ra đòn. */
const PHASE_PAUSE = 1.5;
/** Nhích chậm hơn từng này mét mỗi giây thì coi như đứng yên. */
const STILL_SPEED = 0.25;
/** Mỗi bậc nặng vai: roi chậm thêm, né lâu hồi thêm. */
const BURDEN = { max: 3, whip: 0.22, dodge: 0.5 };
/** Rơi hụt thì hở sườn từng này giây. */
const POUNCE_DAZE = 2.3;
/** Tơ dính lại trên nền bấy lâu. */
export const WEB_LIFE = 12;
/** Mỗi đợt móng báo trước từng này giây, mọc rộng từng này mét; xong thì tay nó kẹt lại một lúc. */
export const SPIKE_WARN = 0.8;
export const SPIKE_RADIUS = 1;
const SPIKE_DAZE = 2.4;
/** Bị lưỡi kéo tới cách nó chừng này. */
const YANK_TO = 1.7;
/** Đàn nhỏ bò theo chân: chậm hơn người đi bộ, sống bấy lâu, mỗi miếng cắn mất từng này dương khí. */
export const BROOD_LIFE = 9;
export const BROOD_REACH = 2;
const BROOD_SPEED = 1.9;
const BROOD_BITE = 5;
const BROOD_TOUCH = 0.45;
/** Lao đâm vào tường thì choáng từng này giây; húc trúng ai thì hất sang bên. */
const CRASH_DAZE = 3;
const TOSS = 1.7;
/** Bị thu nhỏ thì roi còn từng này phần. */
const SMALL_WHIP = 0.5;
/** Mỗi cột đá đỡ được từng này tiếng gào; phải đứng sát sau lưng cột. */
export const COVER_HITS = 2;
const COVER = { behind: 2.4, side: 0.65 };
const WAVE_DAZE = 2.6;
/** Nện xong thì nó lún xuống từng này giây. */
const QUAKE_DAZE = 2.4;
/** Giành lại lọn tóc phải trúng từng này roi; mất hẳn thì tụt từng này tâm trí. */
export const LOCK_HITS = 2;
const SHAVED = 26;
const LOCK_DAZE = 3.2;
/** Vàng giả nằm lại bấy lâu; giẫm vào thì được chút dương khí, mắc một phần nợ. */
export const GOLD_LIFE = 9;
export const DEBT_MAX = 5;
const GOLD = { touch: 0.55, ring: 1.7, heal: 5, pay: 0.5 };
const HUNGRY = 3.2;
/** Nhanh hơn từng này mét mỗi giây là nó nghe thấy; lao hụt thì tai nó ù. */
const LOUD = 4;
const DEAF_DAZE = 2.7;
/** Dấu chân máu đi sau người chơi từng này giây; giẫm trúng chủ thì chủ hở sườn. */
export const TREAD_LAG = 1.3;
const TREAD = { gap: 0.5, heel: 0.45, master: 1.5, daze: 3.5 };
const GRIN_DAZE = 2.8;
/** Quay lệch khỏi mặt nó tới mức này (cos góc) thì coi như không nhìn. */
const AVERT = 0.2;
/** Mỗi lần gãi mất từng này dương khí, ngứa lâu thêm chừng này giây, roi còn từng này phần. */
const ITCH = { hurt: 5, more: 1.2, max: 12, whip: 0.6, reach: 1.15, rest: 9 };
/** Quay lệch quá 60 độ khỏi hướng gió là hở; cứ mỗi beat giây hở là trúng một lần. */
const GALE = { face: 0.5, beat: 0.55, push: 1.5, daze: 3 };
/** Vách bùn rộng từng này mét, quất chừng này roi thì vỡ. */
export const CAGE_RADIUS = 1.35;
export const CAGE_HITS = 4;
const CAGE_DAZE = 3.4;
/** Đứng trong từng này mét là giẫm kín miệng cống; đứng gần mà không giẫm thì ăn cột nước. */
export const DRAIN_REACH = 0.95;
const SPLASH = { far: 3, hurt: 13 };
/** Da hóa đá lan từng này phần mỗi giây, một cú né giũ được chừng này. */
const STONE = { spread: 0.1, shed: 0.42, hurt: 14, hold: 2 };
/** Vòng lửa: bán kính, bề dày, mỗi lần chạm mất từng này. */
export const COIL_RADIUS = 2.7;
const COIL = { band: 0.32, burn: 7, again: 0.6, daze: 3.3 };
/** Ba nan gai, mỗi giây quay chừng này radian; người đi bộ vòng quanh ở cự ly quất roi là theo kịp. */
export const WHEEL_SPOKES = 3;
/** Bốn tiếng trống: vang lúc nào thì phải đứng im lúc đó; vang xong tiếng dội nổ ngay chỗ vừa đứng. */
export const DRUM_BEATS = 4;
export const DRUM_BURST = 1.15;
const DRUM = { first: 1.1, gap: 1.75, echo: 0.8, still: 0.12, pace: 0.6, daze: 3.4 };
/** Phi đầu đuổi: nhanh hơn người đi bộ, chậm hơn người chạy. */
export const SNAG_POST = 0.8;
const SNAG = { speed: 4.3, bite: 0.95, daze: 3.6, /** Lùi lấy đà bao lâu, nhanh chậm ra sao. */ rear: 0.65, back: 2.6 };
/** Heo húc: nửa bề ngang, tốc độ, chừa vách. */
export const BOUNCE_HALF = 0.9;
const BOUNCE = { speed: 11, wall: 0.7, last: 6, again: 0.8, daze: 3.4 };
/** Quầng đèn xua được cái nhìn; đèn dùng xong tối từng này giây. */
export const HEX_LIGHT = 1.4;
const HEX = { dark: 14, daze: 3.2 };
/** Chó điên đồng sinh: nửa bề ngang vệt vồ, tầm vồ; khóa hướng trước khi phóng chừng này giây. */
export const TWIN_HALF = 0.75;
export const TWIN_LENGTH = 9;
const TWIN = { aim: 1.45, lock: 0.45, speed: 11, side: 1.9, clear: 1, nurse: 0.85, daze: 3.6 };
/** Đảo khô giữa nhựa đen: rộng lúc đầu, rộng lúc cuối, trôi nhanh chậm. */
export const TAR_ISLE = { big: 2.3, small: 1.35 };
const TAR = { drift: 1.15, reach: 3, edge: 1.1, sting: 0.9, daze: 3.6 };
/** Dây mực: xa quá thì chùng, vòng đủ thì siết; mỗi cú nhảy của cương thi. */
export const WRAP_FAR = 4.6;
export const WRAP_TURN = Math.PI * 1.9;
const WRAP = { rest: 0.8, air: 0.34, hop: 2, land: 0.9, slack: 0.5, daze: 4, /** Chừa chừng này tới tường để người còn lối chạy vòng. */ room: 2.2 };
/** Bốn góc sân: 0 trái trong, 1 phải trong, 2 trái ngoài, 3 phải ngoài. */
export const BLOOM_BEDS = 4;
const BLOOM = { show: 0.7, hush: 0.9, burst: 1.25, daze: 3.6 };
/** Hỏa liệt đan: rơi xuống rồi còn xì khói chừng này giây; nổ rộng bao nhiêu; quất tới đâu. */
export const PILL_FUSE = 1.5;
export const PILL_BLAST = 1.35;
const PILL = { fly: 0.55, gap: 0.5, whip: 1.95, burn: 14, need: 2, daze: 3.6 };
/** Rắn tai khí: mình dài tối đa; chậm hơn người chạy, quay đầu có hạn. */
export const VIPER_LENGTH = 10;
const VIPER = { speed: 3.2, turn: 2.8, seg: 0.25, neck: 7, self: 0.5, bite: 0.6, again: 1.3, daze: 3.8 };
/** Bóng bay: vây quanh từ xa rồi khép lại, vừa khép vừa xoay. */
export const DRIFT_FROM = 4.3;
const DRIFT = { speed: 0.72, spin: 0.22, touch: 0.6, whip: 2, last: 8, daze: 3.6 };
/** Lặn rồi vồ: khoảng mặt nó trồi lên mà quất thì đỡ được. */
export const DIVE_WINDOW = 0.6;
const DIVE = { least: 0.95, more: 0.85, ring: 2.1, spin: 1.5, reach: 2.9, need: 2, daze: 3.6 };
const BOX: Arena = { minX: -7, maxX: 7, minZ: -7, maxZ: 7 };
export const quadOf = (a: Arena, p: Vec2): number => (p.x > (a.minX + a.maxX) / 2 ? 1 : 0) + (p.z > (a.minZ + a.maxZ) / 2 ? 2 : 0);
export const WHEEL_REACH = 7;
const WHEEL = { turn: 1.25, half: 0.3, inner: 0.5, again: 0.75, daze: 3.2 };
export const KINDLE_HITS = 4;
const KINDLE_DAZE = 3.4;
/** Luồng bệnh khí: nửa góc, tầm xa, tốc độ quay, nhịp trúng. */
export const PLAGUE_HALF = 0.5;
export const PLAGUE_REACH = 7;
const PLAGUE = { turn: 0.85, beat: 0.45, daze: 3.2 };
/** Chỉ đỏ: nó lùi ra cách người từng này mét; chỉ dãn được slack thì thắt. */
const THREAD = { out: 4.6, slack: 0.45, again: 0.8, hurt: 6, daze: 3.4 };
/** Lệch hướng nó nhìn tới mức nào thì tính là trước mặt, sau lưng (cos góc). */
const SIDE = 0.25;
const EPS = 1e-9;
const LOST = 'Nó đang lẩn mất. Chờ nó hiện ra';

export class CombatSim {
  stats: Stats;
  readonly enemyPos: Vec2;
  satKhi: number;
  satKhiMax: number;
  backlash = 0;
  shield = 0;
  casting: { id: ItemId; left: number; total: number } | null = null;
  telegraph: { def: AttackDef; left: number; total: number } | null = null;
  stun = 0;
  root = 0;
  /** Số giây tà vật còn hở sườn. */
  exposed = 0;
  /** Nhân viên đang chắn trước mặt tà vật: nó chỉ nhắm vào người này. */
  guard: { pos: Vec2; left: number } | null = null;

  /** Số giây còn bị mê: không đánh, không né, chân tự bước về phía nó. */
  charm = 0;
  /** Số giây tà vật còn lẩn mất: không thấy, không đánh trúng. */
  hidden = 0;
  /** Số giây nó còn bám trên người, và số lần phải giật nữa mới ra. */
  latched = 0;
  tugs = 0;
  /** Giai đoạn đang đánh, tính từ 0. */
  phase = 0;
  /** Số giây nó còn mất dấu, đứng ngửi quanh. */
  lost = 0;

  /** Số giây chân còn nặng, bước chậm. */
  pinched = 0;
  /** Bậc nặng vai, 0 tới 3. */
  burden = 0;
  /** Hướng nó đang nhìn, chỉ dùng với loài có mặt trước và lưng. */
  enemyFacing: number;
  /** Chỗ nó sắp rơi xuống; null là nó đang ở dưới đất. */
  mark: Vec2 | null = null;

  /** Số khúc xương còn che thân. */
  plates: number;
  /** Chỗ nó sắp nhổ tơ vào. */
  spit: Vec2 | null = null;
  /** Các đám tơ còn dính trên nền. */
  webs: { at: Vec2; radius: number; left: number }[] = [];
  /** Đường lưỡi sắp phóng. */
  lane: { from: Vec2; yaw: number; length: number; half: number } | null = null;
  /** Đợt móng sắp mọc, và còn mấy đợt nữa sau nó. */
  spike: { at: Vec2; left: number; rest: number; def: AttackDef } | null = null;

  /** Các đàn nhỏ đang bò theo người chơi. */
  broods: { at: Vec2; left: number; id: number }[] = [];
  /** Nó đang lao dọc một đường. */
  rush: { yaw: number; left: number; hit: boolean; def: AttackDef } | null = null;
  /** Vòng bóng giống hệt nhau; real là bóng thật, đứng đúng chỗ enemyPos. */
  ring: { spots: { at: Vec2; gone: boolean }[]; real: number; left: number } | null = null;
  /** Số giây còn bị thu nhỏ. */
  small = 0;

  /** Các cột còn đứng, đỡ được mấy lần nữa. */
  covers: { at: Vec2; left: number }[];
  /** Vòng chấn động đang lan. */
  ripple: { at: Vec2; r: number; def: AttackDef } | null = null;
  /** Nó đang cầm lọn tóc của mình mà chạy. */
  lock: { left: number; hits: number } | null = null;
  /** Vàng giả trên nền, và đang nợ mấy thỏi. */
  coins: { at: Vec2; left: number; id: number }[] = [];
  debt = 0;

  /** Chỗ nó nghe thấy tiếng động lần cuối, lúc đang rình nghe. */
  heard: Vec2 | null = null;
  /** Dấu chân máu đang đi lại đường người chơi vừa đi. */
  tread: { at: Vec2; left: number; age: number; path: { t: number; at: Vec2 }[]; step: Vec2 | null; def: AttackDef } | null = null;
  /** Số giây còn ngứa, và các vại nước ngải còn phải chờ bao lâu. */
  itch = 0;
  basins: { at: Vec2; rest: number }[];
  /** Gió phệ hồn: yaw là hướng gió thổi tới; blowing là đang thổi. */
  gale: { yaw: number; left: number; blowing: boolean; bare: number; hits: number; def: AttackDef } | null = null;
  /** Bốn vách bùn đang khép. */
  cage: { at: Vec2; left: number; total: number; hits: number; def: AttackDef } | null = null;
  /** Nó đang bò trong ống, sắp trồi lên ở miệng cống số index. */
  pipe: { index: number; left: number; total: number } | null = null;
  /** Da đã hóa đá mấy phần, và còn cứng đờ mấy giây. */
  stone = 0;
  petrified = 0;
  /** Hồng Long đang chạy vòng: from là góc bắt đầu, swept là đã đi được bao nhiêu radian theo chiều dir. */
  coil: { at: Vec2; from: number; dir: 1 | -1; swept: number; total: number; def: AttackDef } | null = null;
  /** Trống đang đánh: next là bao lâu nữa vang; echo là chỗ tiếng dội sắp nổ. */
  drum: { left: number; next: number; beating: boolean; hits: number; echo: { at: Vec2; left: number } | null; def: AttackDef } | null = null;
  /** Đứng im được bao lâu rồi. */
  private calm = 0;
  /** Phi đầu đang đuổi theo. */
  snag: { left: number; total: number; def: AttackDef } | null = null;
  /** Đường húc gập qua các vách; leg là đang ở đoạn nào. */
  bounce: { path: Vec2[]; leg: number; running: boolean; cd: number; hits: number; def: AttackDef } | null = null;
  /** Mặt đang mọc mũi heo, còn bao lâu để tới đèn. */
  hex: { left: number; total: number; def: AttackDef } | null = null;
  /** Chó điên đang rời chủ: aim là còn bao lâu thì phóng, run là còn chạy bao xa. */
  twin: { at: Vec2; yaw: number; aim: number; locked: boolean; run: number; hit: boolean; left: number; def: AttackDef } | null = null;
  /** Đảo khô giữa nhựa đen; rising là nhựa đã ngập. */
  tar: { at: Vec2; r: number; yaw: number; left: number; total: number; rising: boolean; cd: number; hits: number; def: AttackDef } | null = null;
  /** Dây mực đang kéo quanh nó: turn là đã quấn được bao nhiêu, có dấu theo chiều. */
  wrap: { left: number; total: number; turn: number; bearing: number; rest: number; air: number; from: Vec2; to: Vec2; def: AttackDef } | null = null;
  /** Thứ tự hoa nở; show là đang nở cho xem, burst là đang nổ. */
  /** Mấy viên hỏa liệt đan: còn bay bao lâu, còn xì khói bao lâu. */
  pills: { list: { at: Vec2; fly: number; fuse: number }[]; toss: number; next: number; back: number; def: AttackDef } | null = null;
  /** Rắn tai khí: đầu, hướng, các đốt mình (gần đầu trước). */
  viper: { at: Vec2; yaw: number; trail: Vec2[]; left: number; cd: number; def: AttackDef } | null = null;
  /** Đám bóng bay mặt cười, đúng một quả khóc. */
  drift: { list: { at: Vec2; sad: boolean }[]; left: number; def: AttackDef } | null = null;
  /** Nó đang lặn hay đang trồi lên, ở đâu. */
  dive: { phase: 'prowl' | 'rise'; at: Vec2; yaw: number; next: number; round: number; early: boolean; parried: number; def: AttackDef } | null = null;
  bloom: { order: number[]; step: number; phase: 'wait' | 'show' | 'burst'; next: number; hits: number; def: AttackDef } | null = null;
  /** Mỗi ngọn đèn còn tối bao lâu. */
  dark: number[];
  /** Nan gai đang xoay: yaw là góc của nan đầu tiên. */
  wheel: { yaw: number; dir: 1 | -1; left: number; spinning: boolean; cd: number; hits: number; def: AttackDef } | null = null;
  /** Nó đang tự đốt mình, còn phải quất mấy roi. */
  kindle: { left: number; total: number; hits: number; def: AttackDef } | null = null;
  /** Luồng bệnh khí, yaw là hướng thở. */
  plague: { yaw: number; left: number; blowing: boolean; bare: number; hits: number; def: AttackDef } | null = null;
  /** Chỉ đỏ đang buộc chân; len là độ dài sợi chỉ còn lại. */
  thread: { left: number; total: number; len: number; cd: number; def: AttackDef } | null = null;
  private burnCd = 0;
  private nextPipe: number;
  private prior: Vec2 | null = null;
  private gaze = 0;

  private nextSplit: number;
  private bred = 0;
  private bare = 0;
  private unhurt = 0;
  private angry: boolean;
  private attackCd = 0;
  private dodgeCd = 0;
  private iframe = 0;
  private recover = 1;
  private backlashLeft = 0;
  private sinceRelic = Infinity;
  private relicCd = new Map<RelicId, number>();
  private enemyCd = new Map<string, number>();
  /** Nhát chém thứ hai đang tới. */
  private follow = false;
  private down = false;
  /** Đã lên tiếng trong lúc nó đang hỏi. */
  private spoke = false;
  private still = 0;
  private breathCd = 0;
  private lastPos: Vec2 | null = null;
  private nextVanish: number;
  private out: CombatEvent[] = [];

  constructor(private cfg: CombatConfig) {
    this.stats = { ...cfg.stats };
    this.enemyPos = { ...cfg.enemyPos };
    this.dark = (cfg.posts ?? []).map(() => 0);
    this.angry = cfg.angry;
    this.satKhiMax = cfg.enemy.satKhi * (cfg.angry ? ANGRY : 1);
    this.satKhi = this.satKhiMax;
    this.nextVanish = cfg.enemy.vanish?.every ?? Infinity;
    this.nextSplit = cfg.enemy.decoy?.every ?? Infinity;
    this.nextPipe = cfg.enemy.pipes?.every ?? Infinity;
    this.enemyFacing = Number.NaN;
    this.plates = cfg.enemy.shell?.plates ?? 0;
    this.covers = (cfg.cover ?? []).map((at) => ({ at: { ...at }, left: COVER_HITS }));
    this.basins = (cfg.wash ?? []).map((at) => ({ at: { ...at }, rest: 0 }));
  }

  /** Bộ đòn và tốc độ của giai đoạn hiện tại. */
  private get form(): { speed: number; attacks: AttackDef[] } { return this.cfg.enemy.phases?.[this.phase - 1] ?? this.cfg.enemy; }

  /** Đang bị hút về phía nó bao nhiêu mét mỗi giây. */
  get pull(): number { return this.telegraph?.def.pull ?? 0; }
  /** Gió đang đẩy người chơi, mét mỗi giây. */
  get wind(): Vec2 | null { const g = this.gale; return g?.blowing ? { x: Math.sin(g.yaw) * GALE.push, z: Math.cos(g.yaw) * GALE.push } : null; }
  get dodging(): boolean { return this.iframe > EPS; }
  get backlashing(): boolean { return this.backlashLeft > 0; }
  relicCooldown(id: RelicId): number { return this.relicCd.get(id) ?? 0; }

  setAngry(v: boolean): void {
    if (v === this.angry) return;
    const ratio = this.satKhi / this.satKhiMax;
    this.angry = v;
    this.satKhiMax = this.cfg.enemy.satKhi * (v ? ANGRY : 1);
    this.satKhi = Math.max(1, ratio * this.satKhiMax);
  }

  restoreSatKhi(ratio: number): void {
    this.satKhi = Math.min(this.satKhiMax, this.satKhi + ratio * this.satKhiMax);
  }

  step(dt: number, input: CombatInput): CombatEvent[] {
    if (this.down) return [];
    this.out = [];
    if (Number.isNaN(this.enemyFacing)) this.enemyFacing = Math.atan2(input.playerPos.x - this.enemyPos.x, input.playerPos.z - this.enemyPos.z);
    this.tick(dt);
    this.player(dt, input);
    this.skirt(dt, input.playerPos);
    if (this.telegraph && this.out.some((e) => e.type === 'swing' || e.type === 'talismanUsed' || e.type === 'relicUsed' || e.type === 'castStart')) this.spoke = true;
    this.sniff(dt, input.playerPos);
    if (this.guard && (this.guard.left -= dt) <= 0) this.guard = null;
    this.heal(dt);
    this.regrow(dt);
    this.webs = this.webs.filter((w) => (w.left -= dt) > 0);
    this.turn(dt, this.guard?.pos ?? input.playerPos);
    this.crawl(dt, input.playerPos);
    this.spread(dt, input.playerPos);
    this.glitter(dt, input.playerPos);
    this.rinse(dt, input.playerPos);
    this.gaze = input.facing;
    this.harden(dt);
    this.blow(dt);
    this.squeeze(dt);
    this.circle(dt, input.playerPos);
    this.spin(dt, input.playerPos);
    this.burnUp(dt);
    this.cough(dt, input.playerPos);
    this.tug(dt, input.playerPos);
    this.pound(dt, input.playerPos);
    this.chase(dt, input.playerPos);
    this.carom(dt, input.playerPos);
    this.swine(dt, input.playerPos);
    this.hound(dt, input.playerPos);
    this.ooze(dt, input.playerPos);
    this.lasso(dt, input.playerPos);
    this.garden(dt, input.playerPos);
    this.juggle(dt, input.playerPos);
    this.slither(dt, input.playerPos);
    this.float(dt, input.playerPos);
    this.lunge(dt, input.playerPos);
    this.perform(dt, input.playerPos);
    if (this.telegraph?.def.hark && this.noisy(dt, input.playerPos)) this.heard = { ...input.playerPos };
    this.prior = { ...input.playerPos };
    this.stalk(dt, input.playerPos);
    if (!this.lurk(dt, input) && !this.plumb(dt, input.playerPos) && !this.masks(dt, input.playerPos)) this.enemy(dt, this.guard?.pos ?? input.playerPos);
    if (!this.telegraph) { this.mark = this.spit = this.lane = this.heard = null; if (this.gale && !this.gale.blowing) this.gale = null; if (this.wheel && !this.wheel.spinning) this.wheel = null; if (this.plague && !this.plague.blowing) this.plague = null; if (this.drum && !this.drum.beating) this.drum = null; if (this.bounce && !this.bounce.running) this.bounce = null; if (this.tar && !this.tar.rising) this.tar = null; if (this.bloom?.phase === 'wait') this.bloom = null; }
    if (this.stats.duongKhi <= 0) {
      this.stats.duongKhi = 0;
      this.down = true;
      this.out.push({ type: 'playerDown' });
    }
    return this.out;
  }

  /** Chân đang dính tơ. */
  webbed(p: Vec2): boolean { return this.webs.some((w) => dist(w.at, p) <= w.radius); }
  /** Dọn mọi thứ đang nằm trên nền khi sang nghi thức. */
  sweep(): void { this.mark = this.spit = this.lane = this.spike = null; this.webs = []; this.broods = []; this.rush = this.ring = this.ripple = this.lock = null; this.small = 0; this.coins = []; this.debt = 0; this.heard = this.tread = null; this.itch = 0; this.gale = this.cage = this.pipe = this.coil = this.wheel = this.kindle = this.plague = this.thread = this.drum = this.snag = this.bounce = this.hex = this.twin = this.tar = this.wrap = this.bloom = this.pills = this.viper = this.drift = this.dive = this.act = null; this.stone = this.petrified = 0; }

  /** Chạy, vung roi, dùng bùa hay đồ đều thành tiếng động. */
  private noisy(dt: number, p: Vec2): boolean {
    return (!!this.prior && dist(this.prior, p) > LOUD * dt) || this.out.some((e) => e.type === 'swing' || e.type === 'talismanUsed' || e.type === 'relicUsed' || e.type === 'castStart');
  }

  /** Dấu chân máu đi lại từng bước người chơi đã đi. */
  private stalk(dt: number, p: Vec2): void {
    const w = this.tread;
    if (!w) return;
    w.age += dt;
    w.path.push({ t: w.age, at: { ...p } });
    while (w.path.length > 1 && w.path[1]!.t <= w.age - TREAD_LAG) w.path.shift();
    if ((w.left -= dt) <= 0 || this.stun > EPS) { this.tread = null; this.out.push({ type: 'treadGone' }); return; }
    if (w.age < TREAD_LAG) return;
    w.at = { ...w.path[0]!.at };
    if (!w.step || dist(w.step, w.at) >= TREAD.gap) {
      this.out.push({ type: 'treadStep', at: { ...w.at }, yaw: w.step ? Math.atan2(w.at.x - w.step.x, w.at.z - w.step.z) : 0 });
      w.step = { ...w.at };
    }
    if (dist(w.at, p) <= TREAD.heel) {
      if (this.dodging) return;
      this.tread = null;
      this.land(w.def);
    } else if (dist(w.at, this.enemyPos) <= TREAD.master) {
      this.tread = null;
      this.recover = ENEMY_RECOVER;
      this.exposed = Math.max(this.exposed, TREAD.daze);
      this.out.push({ type: 'backfired', at: { ...this.enemyPos } }, { type: 'opened', seconds: TREAD.daze });
    }
  }

  /** Cơn ngứa lui dần; tới vại nước ngải thì rửa sạch ngay. */
  private rinse(dt: number, p: Vec2): void {
    for (const b of this.basins) b.rest = Math.max(0, b.rest - dt);
    if (this.itch <= 0) return;
    const b = this.basins.find((q) => q.rest <= 0 && dist(q.at, p) <= ITCH.reach);
    if (b) { this.itch = 0; b.rest = ITCH.rest; this.out.push({ type: 'washed', at: { ...b.at } }); return; }
    if ((this.itch = Math.max(0, this.itch - dt)) <= EPS) { this.itch = 0; this.out.push({ type: 'itchGone' }); }
  }

  /** Đá lan trên da; lan kín thì cứng đờ một lúc. */
  private harden(dt: number): void {
    this.petrified = Math.max(0, this.petrified - dt);
    if (this.stone <= 0) return;
    if ((this.stone += STONE.spread * dt) < 1) return;
    this.stone = 0;
    this.petrified = STONE.hold;
    this.stats.duongKhi -= STONE.hurt * DAMAGE_TAKEN[this.cfg.difficulty];
    if (this.casting) { this.casting = null; this.out.push({ type: 'interrupted' }); }
    this.out.push({ type: 'petrified', seconds: STONE.hold });
  }

  /** Cơn gió đang thổi: quay mặt vào gió thì ô che được, quay đi thì hồn bị cuốn. */
  private blow(dt: number): void {
    const g = this.gale;
    if (!g?.blowing) return;
    if (this.stun > EPS) { this.gale = null; return; }
    const face = -(Math.sin(this.gaze) * Math.sin(g.yaw) + Math.cos(this.gaze) * Math.cos(g.yaw));
    if (face < GALE.face && !this.dodging && (g.bare += dt) >= GALE.beat) { g.bare = 0; g.hits++; this.land(g.def); }
    if ((g.left -= dt) > EPS) return;
    this.gale = null;
    this.recover = ENEMY_RECOVER;
    if (g.hits) return;
    this.exposed = Math.max(this.exposed, GALE.daze);
    this.out.push({ type: 'galeHeld' }, { type: 'opened', seconds: GALE.daze });
  }

  /** Vách bùn khép dần. */
  private squeeze(dt: number): void {
    const c = this.cage;
    if (!c) return;
    if (this.stun > EPS) { this.cage = null; return; }
    if ((c.left -= dt) > EPS) return;
    this.cage = null;
    this.recover = ENEMY_RECOVER;
    this.land(c.def);
  }

  /** Chạy vòng quanh, lửa cháy theo sau đuôi. */
  private circle(dt: number, p: Vec2): void {
    this.burnCd = Math.max(0, this.burnCd - dt);
    const c = this.coil;
    if (!c) return;
    if (this.stun > EPS) { this.coil = null; return; }
    c.swept = Math.min(Math.PI * 2, c.swept + ((Math.PI * 2) / c.total) * dt);
    const a = c.from + c.dir * c.swept;
    const q = { x: c.at.x + Math.sin(a) * COIL_RADIUS, z: c.at.z + Math.cos(a) * COIL_RADIUS };
    Object.assign(this.enemyPos, this.cfg.place?.(q) ?? q);
    const d = dist(p, c.at);
    const turned = (((Math.atan2(p.x - c.at.x, p.z - c.at.z) - c.from) * c.dir) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    if (Math.abs(d - COIL_RADIUS) <= COIL.band && turned <= c.swept && this.burnCd <= 0 && this.hurt(COIL.burn)) { this.burnCd = COIL.again; this.out.push({ type: 'scorched' }); }
    if (c.swept < Math.PI * 2 - EPS) return;
    this.coil = null;
    this.recover = ENEMY_RECOVER;
    if (d < COIL_RADIUS) { this.out.push({ type: 'coilShut' }); if (this.dodging) this.out.push({ type: 'dodged' }); else this.land(c.def); return; }
    this.exposed = Math.max(this.exposed, COIL.daze);
    this.out.push({ type: 'coilMissed' }, { type: 'opened', seconds: COIL.daze });
  }

  private open(seconds: number, type: 'wheelHeld' | 'kindleOut' | 'plagueHeld' | 'threadLoose' | 'drumHeld' | 'bounceDazed' | 'tarHeld' | 'wrapBound' | 'bloomHeld' | 'pillHeld' | 'viperBit' | 'driftReal' | 'diveHeld', at?: Vec2): void {
    this.recover = ENEMY_RECOVER;
    this.exposed = Math.max(this.exposed, seconds);
    this.out.push((at ? { type, at: { ...at } } : { type }) as CombatEvent, { type: 'opened', seconds });
  }

  /** Chiêu đang diễn ra của các vụ từ 63. */
  act: Act | null = null;
  private stage(def: AttackDef, player: Vec2): ActWorld {
    const kind = def.act!;
    return { player, foe: this.enemyPos, arena: this.cfg.arena ?? BOX, rng: this.cfg.rng, dodging: this.dodging, swing: this.swung, aim: (list, reach) => this.aimed(list, player, reach), hit: () => { this.land(def); }, cue: (cue, at) => { this.out.push({ type: 'act', kind, cue, ...(at ? { at: { ...at } } : {}) }); } };
  }
  private perform(dt: number, p: Vec2): void {
    const a = this.act;
    if (!a) return;
    if (this.stun > EPS) { this.act = null; return; }
    if (!a.step(dt, this.stage(a.def, p))) return;
    this.act = null; this.recover = ENEMY_RECOVER;
    if (!a.won) { this.out.push({ type: 'act', kind: a.kind, cue: 'out' }); return; }
    this.exposed = Math.max(this.exposed, a.daze);
    this.out.push({ type: 'act', kind: a.kind, cue: 'held' }, { type: 'opened', seconds: a.daze });
  }

  /** Vừa vung roi ở bước này. */
  private get swung(): boolean { return this.out.some((e) => e.type === 'swing'); }

  /** Thứ nằm trong tầm roi, gần hướng mặt nhất. -1 là không có. */
  private aimed(list: Vec2[], p: Vec2, reach: number): number {
    let best = -1; let most = Math.cos(ROI_LIEU.halfAngle);
    list.forEach((q, i) => { const d = dist(q, p); if (d > reach) return; const c = d < 0.3 ? 1 : ((q.x - p.x) * Math.sin(this.gaze) + (q.z - p.z) * Math.cos(this.gaze)) / d; if (c >= most) { best = i; most = c; } });
    return best;
  }

  /** Hỏa liệt đan: quăng từng viên tới chỗ người đứng. Quất lúc nó còn xì khói thì bật ngược về phía lão. */
  private juggle(dt: number, p: Vec2): void {
    const s = this.pills;
    if (!s) return;
    if (this.stun > EPS) { this.pills = null; return; }
    if (s.toss > 0 && (s.next -= dt) <= 0) {
      s.toss--; s.next = PILL.gap; const a = this.cfg.arena ?? BOX; const turn = this.cfg.rng() * Math.PI * 2; const off = 0.5;
      s.list.push({ at: { x: Math.min(a.maxX, Math.max(a.minX, p.x + Math.sin(turn) * off)), z: Math.min(a.maxZ, Math.max(a.minZ, p.z + Math.cos(turn) * off)) }, fly: PILL.fly, fuse: PILL_FUSE });
    }
    const lying = s.list.filter((q) => q.fly <= 0);
    if (this.swung) { const i = this.aimed(lying.map((q) => q.at), p, PILL.whip); if (i >= 0) { const q = lying[i]!; s.list = s.list.filter((x) => x !== q); s.back++; this.out.push({ type: 'pillBack', at: { ...q.at } }); this.satKhi = Math.max(1, this.satKhi - PILL.burn); } }
    s.list = s.list.filter((q) => {
      if (q.fly > 0) { q.fly -= dt; return true; }
      if ((q.fuse -= dt) > 0) return true;
      const hit = dist(q.at, p) <= PILL_BLAST && !this.dodging;
      this.out.push({ type: 'pillBurst', at: { ...q.at }, hit }); if (hit) this.land(s.def);
      return false;
    });
    if (s.toss || s.list.length) return;
    this.pills = null; this.recover = ENEMY_RECOVER;
    if (s.back >= PILL.need) this.open(PILL.daze, 'pillHeld');
  }

  /** Rắn tai khí bám theo người, mình dài dần. Đầu nó đâm vào mình nó thì nó tự cắn. */
  private slither(dt: number, p: Vec2): void {
    const s = this.viper;
    if (!s) return;
    if (this.stun > EPS || (s.left -= dt) <= 0) { this.viper = null; this.recover = ENEMY_RECOVER; this.out.push({ type: 'viperGone' }); return; }
    s.cd = Math.max(0, s.cd - dt);
    const want = Math.atan2(p.x - s.at.x, p.z - s.at.z); const d = Math.atan2(Math.sin(want - s.yaw), Math.cos(want - s.yaw));
    s.yaw += Math.max(-VIPER.turn * dt, Math.min(VIPER.turn * dt, d));
    const a = this.cfg.arena ?? BOX; const go = VIPER.speed * dt * (s.cd > 0 ? 0.55 : 1);
    s.at = { x: Math.min(a.maxX, Math.max(a.minX, s.at.x + Math.sin(s.yaw) * go)), z: Math.min(a.maxZ, Math.max(a.minZ, s.at.z + Math.cos(s.yaw) * go)) };
    if (!s.trail.length || dist(s.trail[0]!, s.at) >= VIPER.seg) { s.trail.unshift({ ...s.at }); s.trail.length = Math.min(s.trail.length, Math.round(VIPER_LENGTH / VIPER.seg)); }
    if (s.trail.some((q, i) => i > VIPER.neck && dist(q, s.at) <= VIPER.self)) { this.viper = null; this.open(VIPER.daze, 'viperBit', s.at); return; }
    if (s.cd <= 0 && dist(s.at, p) <= VIPER.bite && !this.dodging) { s.cd = VIPER.again; s.trail = []; this.out.push({ type: 'viperBite' }); this.land(s.def); }
  }

  /** Bóng bay khép vòng. Quất vỡ quả khóc thì cả đám vỡ theo; quất nhầm hoặc để chạm thì dính. */
  private float(dt: number, p: Vec2): void {
    const s = this.drift;
    if (!s) return;
    const end = () => { this.drift = null; this.recover = ENEMY_RECOVER; this.out.push({ type: 'driftGone' }); };
    if (this.stun > EPS || (s.left -= dt) <= 0) return end();
    if (this.swung) {
      const i = this.aimed(s.list.map((q) => q.at), p, DRIFT.whip); const q = s.list[i];
      if (q?.sad) { this.drift = null; this.open(DRIFT.daze, 'driftReal', q.at); return; }
      if (q) { s.list.splice(i, 1); this.out.push({ type: 'driftPop', at: { ...q.at } }); this.land(s.def); }
    }
    for (const q of [...s.list]) {
      const d = dist(q.at, p);
      if (d <= DRIFT.touch) { s.list.splice(s.list.indexOf(q), 1); this.out.push({ type: 'driftPop', at: { ...q.at } }); if (!this.dodging) this.land(s.def); if (q.sad) return end(); continue; }
      const a = Math.atan2(q.at.x - p.x, q.at.z - p.z) + DRIFT.spin * dt; const r = Math.max(0, d - DRIFT.speed * dt);
      q.at = { x: p.x + Math.sin(a) * r, z: p.z + Math.cos(a) * r };
    }
  }

  /** Lặn vòng quanh dưới nước rồi trồi mặt lên vồ. Quất đúng lúc trồi lên thì đỡ được; quất sớm thì hụt nhịp. */
  private lunge(dt: number, p: Vec2): void {
    const s = this.dive;
    if (!s) return;
    if (this.stun > EPS) { this.dive = null; return; }
    if (s.phase === 'prowl') {
      s.yaw += DIVE.spin * dt; const a = this.cfg.arena ?? BOX;
      s.at = { x: Math.min(a.maxX, Math.max(a.minX, p.x + Math.sin(s.yaw) * DIVE.ring)), z: Math.min(a.maxZ, Math.max(a.minZ, p.z + Math.cos(s.yaw) * DIVE.ring)) };
      Object.assign(this.enemyPos, s.at);
      if (this.swung && !s.early) { s.early = true; this.out.push({ type: 'diveEarly' }); }
      if ((s.next -= dt) <= 0) { s.phase = 'rise'; s.next = DIVE_WINDOW; this.enemyFacing = Math.atan2(p.x - s.at.x, p.z - s.at.z); this.out.push({ type: 'diveRise', at: { ...s.at } }); }
      return;
    }
    s.next -= dt;
    const parry = !s.early && this.swung && this.aimed([s.at], p, DIVE.reach) >= 0;
    if (!parry && s.next > 0) return;
    if (parry) { s.parried++; this.out.push({ type: 'diveParry', at: { ...s.at } }); } else if (!this.dodging && dist(s.at, p) <= DIVE.reach) this.land(s.def);
    if (++s.round < s.def.dive!) { s.phase = 'prowl'; s.early = false; s.next = this.lull(); return; }
    this.dive = null; this.recover = ENEMY_RECOVER;
    if (s.parried >= DIVE.need) this.open(DIVE.daze, 'diveHeld'); else this.out.push({ type: 'diveOut' });
  }
  private lull(): number { return DIVE.least + DIVE.more * this.cfg.rng(); }

  /** Trống vang thì ai còn nhúc nhích là trúng tim; vang xong, tiếng dội nổ dưới đất chỗ người vừa đứng. */
  private pound(dt: number, p: Vec2): void {
    const speed = this.prior && dt > 0 ? dist(p, this.prior) / dt : 0;
    this.calm = speed > DRUM.pace ? 0 : this.calm + dt;
    const d = this.drum;
    if (!d?.beating) return;
    if (this.stun > EPS) { this.drum = null; return; }
    if (d.echo && (d.echo.left -= dt) <= 0) {
      const hit = dist(p, d.echo.at) <= DRUM_BURST && !this.dodging;
      this.out.push({ type: 'drumBurst', at: d.echo.at, hit });
      d.echo = null;
      if (hit) { d.hits++; this.land(d.def); }
    }
    d.next -= dt;
    if (d.left > 0 && d.next <= EPS) {
      const hit = this.calm < DRUM.still;
      d.left--; d.next = DRUM.gap;
      d.echo = { at: { ...p }, left: DRUM.echo };
      this.out.push({ type: 'drumBeat', hit });
      if (hit) { d.hits++; this.land(d.def); }
    }
    if (d.left > 0 || d.echo) return;
    this.drum = null;
    this.recover = ENEMY_RECOVER;
    if (!d.hits) this.open(DRUM.daze, 'drumHeld');
  }

  /** Lách quanh miệng giếng về phía người chơi, không bước vào lòng giếng. */
  private skirt(dt: number, p: Vec2): void {
    const w = this.cfg.curb; if (!w || dist(this.enemyPos, w.at) >= w.r) return;
    const a = Math.atan2(this.enemyPos.x - w.at.x, this.enemyPos.z - w.at.z); const d = Math.atan2(p.x - w.at.x, p.z - w.at.z) - a; const to = Math.atan2(Math.sin(d), Math.cos(d));
    const b = a + Math.sign(to) * Math.min(Math.abs(to), (this.cfg.enemy.speed * dt) / w.r); this.enemyPos.x = w.at.x + w.r * Math.sin(b); this.enemyPos.z = w.at.z + w.r * Math.cos(b);
  }

  /** Phi đầu lao theo người, ruột kéo lê phía sau: đi sát cọc gai là vướng. */
  private chase(dt: number, p: Vec2): void {
    const s = this.snag;
    if (!s) return;
    if (this.stun > EPS) { this.snag = null; return; }
    const d = dist(p, this.enemyPos);
    if (s.total - s.left < SNAG.rear) {
      s.left -= dt;
      if (d <= EPS) return;
      const a = this.cfg.arena; const x = this.enemyPos.x + ((this.enemyPos.x - p.x) / d) * SNAG.back * dt; const z = this.enemyPos.z + ((this.enemyPos.z - p.z) / d) * SNAG.back * dt;
      this.enemyPos.x = a ? Math.min(a.maxX - 0.4, Math.max(a.minX + 0.4, x)) : x; this.enemyPos.z = a ? Math.min(a.maxZ - 0.4, Math.max(a.minZ + 0.4, z)) : z; this.enemyFacing = Math.atan2(p.x - this.enemyPos.x, p.z - this.enemyPos.z);
      return;
    }
    const move = Math.min(Math.max(0, d - 0.3), SNAG.speed * dt);
    if (d > EPS) { this.enemyPos.x += ((p.x - this.enemyPos.x) / d) * move; this.enemyPos.z += ((p.z - this.enemyPos.z) / d) * move; this.enemyFacing = Math.atan2(p.x - this.enemyPos.x, p.z - this.enemyPos.z); }
    const post = this.cfg.posts?.find((q) => dist(q, this.enemyPos) <= SNAG_POST);
    if (post) {
      this.snag = null; this.recover = ENEMY_RECOVER; this.exposed = Math.max(this.exposed, SNAG.daze);
      this.out.push({ type: 'snagged', at: { ...post } }, { type: 'opened', seconds: SNAG.daze });
      return;
    }
    if (dist(p, this.enemyPos) <= SNAG.bite && !this.dodging) { this.snag = null; this.recover = ENEMY_RECOVER; if (this.guard) this.out.push({ type: 'guarded' }); else this.land(s.def); return; }
    if ((s.left -= dt) > EPS) return;
    this.snag = null;
    this.recover = ENEMY_RECOVER;
    this.out.push({ type: 'snagLost' });
  }

  /** Bốc thứ tự góc nở, hai góc liền nhau không trùng. */
  private beds(n: number): number[] {
    const order = [Math.floor(this.cfg.rng() * 4) % 4];
    while (order.length < n) order.push((order.at(-1)! + 1 + (Math.floor(this.cfg.rng() * 3) % 3)) % 4);
    return order;
  }

  /** Đường húc tính sẵn: thẳng tới người, gặp vách thì dội như hòn bi. */
  private plan(from: Vec2, to: Vec2, walls: number): Vec2[] {
    const a = this.cfg.arena ?? { minX: -7, maxX: 7, minZ: -7, maxZ: 7 }; const m = BOUNCE.wall;
    const box = { x0: a.minX + m, x1: a.maxX - m, z0: a.minZ + m, z1: a.maxZ - m };
    const at = { x: Math.min(box.x1, Math.max(box.x0, from.x)), z: Math.min(box.z1, Math.max(box.z0, from.z)) };
    const d = dist(from, to) || 1; let vx = (to.x - from.x) / d; let vz = (to.z - from.z) / d;
    // Húc vuông góc với vách thì chỉ chạy tới chạy lui một đường, nên lệch đi một chút
    if (Math.abs(vx) < 0.18) vx = vx < 0 ? -0.18 : 0.18; if (Math.abs(vz) < 0.18) vz = vz < 0 ? -0.18 : 0.18;
    const n = Math.hypot(vx, vz); vx /= n; vz /= n;
    const path = [{ ...at }];
    for (let i = 0; i <= walls; i++) {
      const tx = (vx > 0 ? box.x1 - at.x : box.x0 - at.x) / vx; const tz = (vz > 0 ? box.z1 - at.z : box.z0 - at.z) / vz;
      const t = i === walls ? Math.min(BOUNCE.last, tx, tz) : Math.min(tx, tz);
      at.x += vx * t; at.z += vz * t; path.push({ ...at });
      if (tx <= tz) vx = -vx; else vz = -vz;
    }
    return path;
  }

  private carom(dt: number, p: Vec2): void {
    const b = this.bounce;
    if (!b?.running) return;
    if (this.stun > EPS) { this.bounce = null; return; }
    b.cd = Math.max(0, b.cd - dt);
    let move = BOUNCE.speed * dt;
    while (move > EPS && b.leg < b.path.length - 1) {
      const next = b.path[b.leg + 1]!; const d = dist(this.enemyPos, next); const go = Math.min(d, move);
      if (d > EPS) { this.enemyFacing = Math.atan2(next.x - this.enemyPos.x, next.z - this.enemyPos.z); this.enemyPos.x += ((next.x - this.enemyPos.x) / d) * go; this.enemyPos.z += ((next.z - this.enemyPos.z) / d) * go; }
      move -= go;
      if (d - go <= EPS) { b.leg++; if (b.leg < b.path.length - 1) this.out.push({ type: 'bounceWall', at: { ...next } }); }
    }
    if (b.cd <= 0 && dist(p, this.enemyPos) <= BOUNCE_HALF + 0.15) {
      b.cd = BOUNCE.again;
      if (this.guard) this.out.push({ type: 'guarded' }); else if (this.dodging) this.out.push({ type: 'dodged' }); else { b.hits++; this.land(b.def); }
    }
    if (b.leg < b.path.length - 1) return;
    this.bounce = null;
    this.recover = ENEMY_RECOVER;
    if (!b.hits) this.open(BOUNCE.daze, 'bounceDazed');
  }

  /** Chó điên nhắm, khóa hướng, rồi phóng thẳng. Chủ đứng chắn trên đường thì nó cắn nhầm chủ. */
  private hound(dt: number, p: Vec2): void {
    const w = this.twin;
    if (!w) return;
    if (this.stun > EPS) { this.twin = null; return; }
    if (w.run <= 0) {
      w.aim -= dt;
      if (w.aim > TWIN.lock) w.yaw = Math.atan2(p.x - w.at.x, p.z - w.at.z); else w.locked = true;
      if (w.aim <= EPS) { w.run = TWIN_LENGTH; w.hit = false; w.left--; this.out.push({ type: 'twinDash', at: { ...w.at } }); }
      return;
    }
    const a = this.cfg.arena ?? BOX;
    const go = Math.min(w.run, TWIN.speed * dt); const gone = TWIN_LENGTH - w.run;
    w.run -= go; w.at.x += Math.sin(w.yaw) * go; w.at.z += Math.cos(w.yaw) * go;
    if (gone > TWIN.clear && dist(w.at, this.enemyPos) <= TWIN.nurse) {
      this.twin = null; this.recover = ENEMY_RECOVER; this.exposed = Math.max(this.exposed, TWIN.daze);
      this.out.push({ type: 'twinBit', at: { ...this.enemyPos } }, { type: 'opened', seconds: TWIN.daze });
      return;
    }
    if (!w.hit && dist(w.at, p) <= TWIN_HALF) {
      w.hit = true;
      if (this.guard) this.out.push({ type: 'guarded' }); else if (this.dodging) this.out.push({ type: 'dodged' }); else this.land(w.def);
    }
    const x = Math.min(a.maxX - 0.4, Math.max(a.minX + 0.4, w.at.x)); const z = Math.min(a.maxZ - 0.4, Math.max(a.minZ + 0.4, w.at.z));
    if (x !== w.at.x || z !== w.at.z) { w.at = { x, z }; w.run = 0; }
    if (w.run > EPS) return;
    w.run = 0; w.locked = false; w.aim = TWIN.aim;
    if (w.left > 0) return;
    this.twin = null; this.recover = ENEMY_RECOVER;
    this.out.push({ type: 'twinBack' });
  }

  /** Đảo khô chọn sẵn từ lúc báo: cách người chừng ba mét, về phía giữa sân. */
  private isle(p: Vec2, def: AttackDef): NonNullable<CombatSim['tar']> {
    const a = this.cfg.arena ?? BOX; const c = { x: (a.minX + a.maxX) / 2, z: (a.minZ + a.maxZ) / 2 };
    const yaw = Math.atan2(c.x - p.x, c.z - p.z) + (this.cfg.rng() - 0.5) * 1.6; const m = TAR.edge;
    const at = { x: Math.min(a.maxX - m, Math.max(a.minX + m, p.x + Math.sin(yaw) * TAR.reach)), z: Math.min(a.maxZ - m, Math.max(a.minZ + m, p.z + Math.cos(yaw) * TAR.reach)) };
    return { at, r: TAR_ISLE.big, yaw: this.cfg.rng() * Math.PI * 2, left: def.tar!, total: def.tar!, rising: false, cd: 0, hits: 0, def };
  }

  private ooze(dt: number, p: Vec2): void {
    const t = this.tar;
    if (!t?.rising) return;
    if (this.stun > EPS) { this.tar = null; return; }
    const a = this.cfg.arena ?? BOX; const m = TAR.edge;
    t.left -= dt; t.cd = Math.max(0, t.cd - dt);
    t.r = TAR_ISLE.small + (TAR_ISLE.big - TAR_ISLE.small) * Math.max(0, t.left / t.total);
    let vx = Math.sin(t.yaw); let vz = Math.cos(t.yaw);
    t.at.x += vx * TAR.drift * dt; t.at.z += vz * TAR.drift * dt;
    if (t.at.x < a.minX + m || t.at.x > a.maxX - m) { t.at.x = Math.min(a.maxX - m, Math.max(a.minX + m, t.at.x)); vx = -vx; }
    if (t.at.z < a.minZ + m || t.at.z > a.maxZ - m) { t.at.z = Math.min(a.maxZ - m, Math.max(a.minZ + m, t.at.z)); vz = -vz; }
    t.yaw = Math.atan2(vx, vz);
    if (t.cd <= 0 && !this.dodging && dist(p, t.at) > t.r) { t.cd = TAR.sting; t.hits++; this.land(t.def); }
    if (t.left > EPS) return;
    this.tar = null; this.recover = ENEMY_RECOVER;
    if (!t.hits) this.open(TAR.daze, 'tarHeld');
  }

  /** Cương thi nhảy từng bước tới người; người kéo dây mực vòng quanh nó cho đủ vòng. */
  private lasso(dt: number, p: Vec2): void {
    const w = this.wrap;
    if (!w) return;
    if (this.stun > EPS) { this.wrap = null; return; }
    w.left -= dt;
    if (w.air > 0) {
      w.air = Math.max(0, w.air - dt); const k = 1 - w.air / WRAP.air;
      this.enemyPos.x = w.from.x + (w.to.x - w.from.x) * k; this.enemyPos.z = w.from.z + (w.to.z - w.from.z) * k;
      if (w.air <= 0) {
        w.rest = WRAP.rest; this.out.push({ type: 'wrapHop', at: { ...this.enemyPos } });
        if (dist(p, this.enemyPos) <= WRAP.land) { if (this.guard) this.out.push({ type: 'guarded' }); else if (this.dodging) this.out.push({ type: 'dodged' }); else { w.turn *= WRAP.slack; this.land(w.def); } }
      }
    } else if ((w.rest -= dt) <= 0) {
      const d = dist(p, this.enemyPos); const go = Math.min(WRAP.hop, Math.max(0, d - 0.3)); const a = this.cfg.arena ?? BOX;
      w.from = { ...this.enemyPos }; w.air = WRAP.air;
      const x = this.enemyPos.x + (d > EPS ? ((p.x - this.enemyPos.x) / d) * go : 0); const z = this.enemyPos.z + (d > EPS ? ((p.z - this.enemyPos.z) / d) * go : 0);
      const mx = Math.min(WRAP.room, (a.maxX - a.minX) / 2); const mz = Math.min(WRAP.room, (a.maxZ - a.minZ) / 2);
      w.to = { x: Math.min(a.maxX - mx, Math.max(a.minX + mx, x)), z: Math.min(a.maxZ - mz, Math.max(a.minZ + mz, z)) };
      this.enemyFacing = Math.atan2(p.x - this.enemyPos.x, p.z - this.enemyPos.z);
    }
    const now = Math.atan2(p.x - this.enemyPos.x, p.z - this.enemyPos.z); let turn = now - w.bearing;
    if (turn > Math.PI) turn -= Math.PI * 2; if (turn < -Math.PI) turn += Math.PI * 2;
    w.bearing = now;
    if (dist(p, this.enemyPos) <= WRAP_FAR && dist(p, this.enemyPos) > 0.4) w.turn += turn;
    if (Math.abs(w.turn) >= WRAP_TURN) { this.wrap = null; this.open(WRAP.daze, 'wrapBound'); return; }
    if (w.left > EPS || w.air > 0) return;
    this.wrap = null; this.recover = ENEMY_RECOVER;
    this.out.push({ type: 'wrapLost' });
  }

  /** Hoa nở cho xem từng góc một, im một nhịp, rồi nổ lại đúng thứ tự. */
  private garden(dt: number, p: Vec2): void {
    const b = this.bloom;
    if (!b || b.phase === 'wait') return;
    if (this.stun > EPS) { this.bloom = null; return; }
    if ((b.next -= dt) > 0) return;
    if (b.phase === 'show') {
      if (++b.step < b.order.length) { b.next = BLOOM.show; this.out.push({ type: 'bloomShow', quad: b.order[b.step]! }); return; }
      b.phase = 'burst'; b.step = 0; b.next = BLOOM.hush;
      return;
    }
    const quad = b.order[b.step]!; const hit = quadOf(this.cfg.arena ?? BOX, p) === quad && !this.dodging;
    this.out.push({ type: 'bloomBurst', quad, hit });
    if (hit) { b.hits++; if (this.guard) this.out.push({ type: 'guarded' }); else this.land(b.def); }
    b.next = BLOOM.burst;
    if (++b.step < b.order.length) return;
    this.bloom = null; this.recover = ENEMY_RECOVER;
    if (!b.hits) this.open(BLOOM.daze, 'bloomHeld');
  }

  /** Mũi heo đang mọc ra: vào được quầng đèn còn sáng thì tan. */
  private swine(dt: number, p: Vec2): void {
    this.dark = this.dark.map((x) => Math.max(0, x - dt));
    const h = this.hex;
    if (!h) return;
    const index = this.cfg.posts?.findIndex((q, i) => this.dark[i]! <= 0 && dist(q, p) <= HEX_LIGHT) ?? -1;
    if (index >= 0) {
      this.hex = null; this.dark[index] = HEX.dark; this.telegraph = null; this.recover = ENEMY_RECOVER; this.exposed = Math.max(this.exposed, HEX.daze);
      this.out.push({ type: 'hexCured', index }, { type: 'opened', seconds: HEX.daze });
      return;
    }
    if ((h.left -= dt) > EPS) return;
    this.hex = null;
    this.out.push({ type: 'hexShut' });
    this.land(h.def);
  }

  /** Nan gai xoay: ai để gai đuổi kịp thì bị quét. */
  private spin(dt: number, p: Vec2): void {
    const w = this.wheel;
    if (!w?.spinning) return;
    if (this.stun > EPS) { this.wheel = null; return; }
    w.yaw += w.dir * WHEEL.turn * dt;
    w.cd = Math.max(0, w.cd - dt);
    const dx = p.x - this.enemyPos.x; const dz = p.z - this.enemyPos.z; const d = Math.hypot(dx, dz);
    const step = (Math.PI * 2) / WHEEL_SPOKES;
    const off = Math.atan2(dx, dz) - w.yaw; const near = off - Math.round(off / step) * step;
    if (w.cd <= 0 && d > WHEEL.inner && d <= WHEEL_REACH && Math.abs(near) * d <= WHEEL.half && !this.dodging) { w.cd = WHEEL.again; w.hits++; this.land(w.def); }
    if ((w.left -= dt) > EPS) return;
    this.wheel = null;
    this.recover = ENEMY_RECOVER;
    if (!w.hits) this.open(WHEEL.daze, 'wheelHeld');
  }

  /** Lửa trên tay nó lớn dần. */
  private burnUp(dt: number): void {
    const k = this.kindle;
    if (!k) return;
    if (this.stun > EPS) { this.kindle = null; return; }
    if ((k.left -= dt) > EPS) return;
    this.kindle = null;
    this.recover = ENEMY_RECOVER;
    this.out.push({ type: 'blaze' });
    if (this.guard) this.out.push({ type: 'guarded' }); else if (this.dodging) this.out.push({ type: 'dodged' }); else this.land(k.def);
  }

  /** Luồng bệnh khí quay theo người, nhưng quay chậm. */
  private cough(dt: number, p: Vec2): void {
    const g = this.plague;
    if (!g?.blowing) return;
    if (this.stun > EPS) { this.plague = null; return; }
    const dx = p.x - this.enemyPos.x; const dz = p.z - this.enemyPos.z; const to = Math.atan2(dx, dz) - g.yaw;
    const off = Math.atan2(Math.sin(to), Math.cos(to));
    g.yaw += Math.sign(off) * Math.min(Math.abs(off), PLAGUE.turn * dt);
    this.enemyFacing = g.yaw;
    if (Math.abs(off) <= PLAGUE_HALF && Math.hypot(dx, dz) <= PLAGUE_REACH && !this.dodging && (g.bare += dt) >= PLAGUE.beat) { g.bare = 0; g.hits++; this.land(g.def); }
    if ((g.left -= dt) > EPS) return;
    this.plague = null;
    this.recover = ENEMY_RECOVER;
    if (!g.hits) this.open(PLAGUE.daze, 'plagueHeld');
  }

  /** Sợi chỉ buộc chân chỉ có ngắn lại, không dài ra. */
  private tug(dt: number, p: Vec2): void {
    const t = this.thread;
    if (!t) return;
    if (this.stun > EPS) { this.thread = null; return; }
    t.cd = Math.max(0, t.cd - dt);
    const d = dist(p, this.enemyPos);
    t.len = Math.min(t.len, d);
    if (d > t.len + THREAD.slack && t.cd <= 0 && this.hurt(THREAD.hurt)) { t.cd = THREAD.again; t.len = d; this.out.push({ type: 'threadPull' }); }
    if ((t.left -= dt) > EPS) return;
    this.thread = null;
    this.recover = ENEMY_RECOVER;
    this.out.push({ type: 'threadShut' });
    this.land(t.def);
  }

  /** Chui cống. Trả về true khi đang ở dưới ống. */
  private plumb(dt: number, p: Vec2): boolean {
    const v = this.cfg.enemy.pipes; const drains = this.cfg.drains;
    if (!v || !drains?.length) return false;
    if (this.pipe) {
      this.hidden = Math.max(0, this.pipe.left -= dt);
      if (this.pipe.left > EPS) return true;
      const at = drains[this.pipe.index]!;
      Object.assign(this.enemyPos, at);
      this.surface();
      const d = dist(p, at);
      if (d <= DRAIN_REACH) {
        this.exposed = Math.max(this.exposed, v.daze);
        this.out.push({ type: 'pipeBlocked', at: { ...at } }, { type: 'opened', seconds: v.daze });
      } else {
        this.out.push({ type: 'pipeOut', at: { ...at } });
        if (d <= SPLASH.far && this.hurt(SPLASH.hurt)) this.out.push({ type: 'playerHit', attack: 'cot-nuoc' });
      }
      return false;
    }
    this.nextPipe -= dt;
    const busy = this.stun > EPS || this.root > EPS || this.exposed > EPS || this.telegraph || this.casting || this.charm > 0 || this.guard;
    if (this.nextPipe > 0 || busy || this.satKhi < this.satKhiMax * TOO_WEAK) return false;
    const far = drains.map((at, i) => ({ i, d: dist(at, p) })).filter((q) => q.d > 2.2);
    const pick = far[Math.floor(this.cfg.rng() * far.length) % Math.max(1, far.length)] ?? { i: 0 };
    this.pipe = { index: pick.i, left: v.gone, total: v.gone };
    this.hidden = v.gone;
    this.out.push({ type: 'pipeIn', index: pick.i, at: { ...drains[pick.i]! } });
    return true;
  }
  private surface(): void { this.pipe = null; this.hidden = 0; this.nextPipe = this.cfg.enemy.pipes!.every; this.recover = Math.max(this.recover, ENEMY_RECOVER); }

  /** Đứng khuất sau cột nào, hoặc -1. */
  sheltered(p: Vec2): number {
    return this.covers.findIndex(({ at, left }) => {
      if (left <= 0) return false;
      const dx = at.x - this.enemyPos.x; const dz = at.z - this.enemyPos.z; const d = Math.hypot(dx, dz);
      if (d < 0.2) return false;
      const px = p.x - at.x; const pz = p.z - at.z;
      const along = (px * dx + pz * dz) / d;
      return along > 0.2 && along <= COVER.behind && Math.abs(px * dz - pz * dx) / d <= COVER.side;
    });
  }

  /** Vòng chấn động lan ra; chạm chân đúng một lần. */
  private spread(dt: number, p: Vec2): void {
    const w = this.ripple;
    if (!w) return;
    const was = w.r;
    w.r += w.def.ripple! * dt;
    const d = dist(p, w.at);
    if (d > was && d <= w.r) {
      if (this.dodging) this.out.push({ type: 'dodged' });
      else this.land(w.def);
    }
    if (w.r >= w.def.range) this.ripple = null;
  }

  /** Vàng giả: chạm vào thì nhận, để lâu thì tan. */
  private glitter(dt: number, p: Vec2): void {
    this.coins = this.coins.filter((c) => {
      if (dist(c.at, p) <= GOLD.touch && !this.dodging) {
        this.debt = Math.min(DEBT_MAX, this.debt + 1);
        this.stats.duongKhi = Math.min(this.cfg.max.duongKhi, this.stats.duongKhi + GOLD.heal);
        this.out.push({ type: 'goldTaken', debt: this.debt, at: { ...c.at } });
        return false;
      }
      return (c.left -= dt) > 0;
    });
  }

  /** Cầm lọn tóc chạy, chọn hướng nào xa người chơi nhất. */
  private flee(dt: number, p: Vec2): void {
    const l = this.lock!;
    if ((l.left -= dt) <= EPS) {
      this.lock = null;
      this.recover = ENEMY_RECOVER;
      if (this.shield > 0) { this.shield = 0; this.out.push({ type: 'blocked' }); return; }
      this.stats.tamTri = Math.max(0, this.stats.tamTri - SHAVED * DAMAGE_TAKEN[this.cfg.difficulty]);
      this.out.push({ type: 'shaved' });
      return;
    }
    if (this.root > EPS) return;
    const move = this.form.speed * 1.25 * dt;
    const away = Math.atan2(this.enemyPos.x - p.x, this.enemyPos.z - p.z);
    let best: Vec2 | null = null; let far = -1;
    for (const turn of [0, 0.6, -0.6, 1.2, -1.2, 1.7, -1.7]) {
      const q = { x: this.enemyPos.x + Math.sin(away + turn) * move, z: this.enemyPos.z + Math.cos(away + turn) * move };
      const at = this.cfg.place?.(q) ?? q;
      const score = dist(at, p) - (dist(at, q) > 0.01 ? 1 : 0);
      if (score > far + 1e-6 || !best) { best = at; far = score; }
    }
    Object.assign(this.enemyPos, best);
  }

  /** Đàn nhỏ bò theo, tới chân thì cắn một miếng rồi tan. */
  private crawl(dt: number, p: Vec2): void {
    this.broods = this.broods.filter((b) => {
      const d = dist(b.at, p);
      if (d <= BROOD_TOUCH) { if (this.hurt(BROOD_BITE)) this.out.push({ type: 'broodBite', at: { ...b.at } }); return false; }
      const k = Math.min(1, (BROOD_SPEED * dt) / d);
      b.at = { x: b.at.x + (p.x - b.at.x) * k, z: b.at.z + (p.z - b.at.z) * k };
      return (b.left -= dt) > 0;
    });
  }

  /** Tách thành nhiều bóng quanh người chơi. Trả về true khi vòng bóng đang vây. */
  private masks(dt: number, p: Vec2): boolean {
    const d = this.cfg.enemy.decoy;
    if (!d) return false;
    if (this.ring) {
      if ((this.ring.left -= dt) > EPS) return true;
      const near = this.ring.spots.some((s) => !s.gone && dist(s.at, p) <= d.radius * 1.7);
      this.ring = null;
      this.recover = ENEMY_RECOVER;
      this.out.push({ type: 'ringFire' });
      if (near) this.hurt(d.burn * 1.6);
      return true;
    }
    if (this.stun > EPS || this.root > EPS || this.exposed > EPS || this.telegraph || this.guard) return false;
    if ((this.nextSplit -= dt) > 0) return false;
    this.nextSplit = d.every;
    const turn = this.cfg.rng() * Math.PI * 2;
    const spots = Array.from({ length: d.count }, (_, i) => {
      const a = turn + (i / d.count) * Math.PI * 2;
      const at = { x: p.x + Math.sin(a) * d.radius, z: p.z + Math.cos(a) * d.radius };
      return { at: { ...(this.cfg.place?.(at) ?? at) }, gone: false };
    });
    const real = Math.floor(this.cfg.rng() * d.count) % d.count;
    this.ring = { spots, real, left: d.hold };
    Object.assign(this.enemyPos, spots[real]!.at);
    this.out.push({ type: 'split', spots: spots.map((s) => ({ ...s.at })) });
    return true;
  }
  /** Bóng gần hướng roi nhất, hoặc -1. */
  private spotIn(input: CombatInput): number {
    let best = -1; let c = Math.cos(ROI_LIEU.halfAngle);
    this.ring!.spots.forEach((s, i) => {
      const dx = s.at.x - input.playerPos.x; const dz = s.at.z - input.playerPos.z; const d = Math.hypot(dx, dz);
      const k = d < 0.2 ? 1 : (dx * Math.sin(input.facing) + dz * Math.cos(input.facing)) / d;
      if (!s.gone && d <= ROI_LIEU.range && k >= c) { best = i; c = k; }
    });
    return best;
  }
  private unmask(): void {
    if (!this.ring) return;
    const { open } = this.cfg.enemy.decoy!;
    this.ring = null;
    this.exposed = Math.max(this.exposed, open);
    this.out.push({ type: 'unmasked' }, { type: 'opened', seconds: open });
  }

  private regrow(dt: number): void {
    const s = this.cfg.enemy.shell;
    if (!s || this.plates >= s.plates) { this.bare = 0; return; }
    if (this.exposed > EPS && this.plates > 0) return;
    if ((this.bare += dt) < s.regrow || this.exposed > EPS) return;
    this.plates = s.plates;
    this.bare = 0;
    this.out.push({ type: 'platesGrown' });
  }

  private turn(dt: number, p: Vec2): void {
    const f = this.cfg.enemy.flank;
    if (!f || this.telegraph || this.stun > EPS || this.root > EPS) return;
    const off = Math.atan2(p.x - this.enemyPos.x, p.z - this.enemyPos.z) - this.enemyFacing;
    const d = Math.atan2(Math.sin(off), Math.cos(off));
    this.enemyFacing += Math.sign(d) * Math.min(Math.abs(d), f.turn * dt);
  }
  /** Roi đánh vào mặt nào của nó thì ăn mấy phần. */
  flank(from: Vec2): number {
    const f = this.cfg.enemy.flank;
    if (!f) return 1;
    const dx = from.x - this.enemyPos.x;
    const dz = from.z - this.enemyPos.z;
    const c = (dx * Math.sin(this.enemyFacing) + dz * Math.cos(this.enemyFacing)) / (Math.hypot(dx, dz) || 1);
    return c < -SIDE ? f.back : c > SIDE && this.exposed <= EPS ? f.front : 1;
  }

  /** Vết thương của nó đang khép lại. */
  get mending(): boolean { const m = this.cfg.enemy.mend; return !!m && this.unhurt >= m.after; }
  /** Vết thương tự khép khi để yên nó quá lâu. */
  private heal(dt: number): void {
    const m = this.cfg.enemy.mend;
    if (!m) return;
    if (this.stun > EPS || this.exposed > EPS || this.satKhi >= this.satKhiMax || this.satKhi < this.satKhiMax * TOO_WEAK || this.out.some((e) => e.type === 'enemyHit')) { this.unhurt = 0; return; }
    const was = this.unhurt;
    this.unhurt += dt;
    if (this.unhurt < m.after) return;
    if (was < m.after) this.out.push({ type: 'mending' });
    this.satKhi = Math.min(this.satKhiMax, this.satKhi + m.rate * dt);
  }

  /** Cương thi mù, chỉ lần theo hơi thở: đứng yên đủ lâu thì nó mất dấu. */
  private sniff(dt: number, p: Vec2): void {
    const b = this.cfg.enemy.breath;
    if (!b) return;
    const loud = this.casting || this.out.some((e) => e.type === 'swing' || e.type === 'talismanUsed' || e.type === 'relicUsed');
    const moved = this.lastPos ? dist(this.lastPos, p) > STILL_SPEED * dt : true;
    this.lastPos = { ...p };
    if (this.lost > 0) {
      this.lost = Math.max(0, this.lost - dt);
      if (this.lost > 0 && !moved && !loud) return;
      this.lost = 0;
      this.breathCd = b.rest;
      this.still = 0;
      this.recover = Math.max(this.recover, ENEMY_RECOVER);
      this.out.push({ type: 'scentFound' });
      return;
    }
    this.breathCd = Math.max(0, this.breathCd - dt);
    this.still = moved || loud ? 0 : this.still + dt;
    if (this.still < b.still || this.breathCd > 0 || this.telegraph || this.exposed > EPS || this.stun > EPS || this.guard) return;
    this.lost = b.hold;
    this.out.push({ type: 'scentLost', seconds: b.hold });
  }

  /** Lẩn mất rồi hiện ra sau lưng. Trả về true khi đang không thấy nó đâu. */
  private lurk(dt: number, { playerPos: p, facing }: CombatInput): boolean {
    const v = this.cfg.enemy.vanish;
    if (!v) return false;
    if (this.hidden > 0) {
      this.hidden = Math.max(0, this.hidden - dt);
      if (this.hidden > 0) return true;
      const at = { x: p.x - Math.sin(facing) * BEHIND, z: p.z - Math.cos(facing) * BEHIND };
      Object.assign(this.enemyPos, this.cfg.place?.(at) ?? at);
      this.appear();
      return false;
    }
    this.nextVanish -= dt;
    const busy = this.stun > EPS || this.root > EPS || this.exposed > EPS || this.telegraph || this.casting || this.charm > 0 || this.latched > 0 || this.guard;
    if (this.nextVanish > 0 || busy || this.satKhi < this.satKhiMax * TOO_WEAK) return false;
    this.hidden = v.gone;
    this.out.push({ type: 'vanished' });
    return true;
  }

  private appear(): void {
    this.hidden = 0;
    this.nextVanish = this.cfg.enemy.vanish!.every;
    this.recover = Math.max(this.recover, ENEMY_RECOVER);
    this.out.push({ type: 'appeared' });
  }

  /** Tiếng sủa: đang lẩn cũng phải hiện ra, rồi hở sườn. */
  bark(seconds: number): void {
    if (this.pipe) this.surface();
    else if (this.hidden > 0) this.appear();
    this.telegraph = null;
    this.exposed = Math.max(this.exposed, seconds);
  }

  private tick(dt: number): void {
    const dec = (v: number) => Math.max(0, v - dt);
    this.attackCd = dec(this.attackCd);
    this.dodgeCd = dec(this.dodgeCd);
    this.iframe = dec(this.iframe);
    this.shield = dec(this.shield);
    this.stun = dec(this.stun);
    this.root = dec(this.root);
    this.exposed = dec(this.exposed);
    this.pinched = dec(this.pinched);
    this.recover = dec(this.recover);
    if (this.small > 0 && (this.small = dec(this.small)) <= EPS) this.grow();
    for (const [k, v] of this.relicCd) this.relicCd.set(k, dec(v));
    for (const [k, v] of this.enemyCd) this.enemyCd.set(k, dec(v));

    if (this.stats.tamTri <= 0) this.stats.duongKhi -= MADNESS_DPS * dt;
    this.sinceRelic += dt;
    if (this.backlashLeft > 0) {
      this.stats.duongKhi -= BACKLASH.dps * Math.min(dt, this.backlashLeft);
      this.backlashLeft = dec(this.backlashLeft);
      if (this.backlashLeft <= EPS) {
        this.backlashLeft = 0;
        this.backlash = 0;
        this.out.push({ type: 'backlashEnd' });
      }
    } else if (this.sinceRelic > BACKLASH.decayDelay) {
      this.backlash = Math.max(0, this.backlash - BACKLASH.decay * dt);
    }
  }

  private grow(): void { this.small = 0; this.out.push({ type: 'grown' }); }

  private player(dt: number, input: CombatInput): void {
    if (this.petrified > 0) return;
    if (this.latched > 0) {
      this.stats.duongKhi -= LATCH_DPS * dt;
      if (input.bite && --this.tugs <= 0) {
        // Giật được nó ra, quật xuống đất
        this.latched = 0;
        this.exposed = Math.max(this.exposed, EXPOSE.seconds);
        this.out.push({ type: 'shaken' });
        return;
      }
      if (input.bite) this.out.push({ type: 'tug', left: this.tugs });
      this.latched = Math.max(0, this.latched - dt);
      return;
    }
    if (this.charm > 0) {
      if (input.bite) {
        this.charm = 0;
        this.stats.duongKhi = Math.max(1, this.stats.duongKhi - BITE_COST);
        // Máu đầu lưỡi phun trúng nó: hở sườn như trúng món khắc hệ
        this.exposed = Math.max(this.exposed, EXPOSE.seconds);
        this.out.push({ type: 'bitten' });
        return;
      }
      this.stats.tamTri = Math.max(0, this.stats.tamTri - CHARM_DPS * dt);
      this.charm = Math.max(0, this.charm - dt);
      if (this.charm <= 0) this.out.push({ type: 'charmEnd' });
      return;
    }
    if (input.dodge && this.dodgeCd <= EPS) {
      this.iframe = DODGE.iframe;
      this.dodgeCd = DODGE.cooldown + BURDEN.dodge * this.burden;
      if (this.stone > 0) { this.stone = Math.max(0, this.stone - STONE.shed); this.out.push({ type: 'stoneShed', left: this.stone }); }
      if (this.casting) { this.casting = null; this.out.push({ type: 'interrupted' }); }
    }
    if (this.casting) {
      this.casting.left -= dt;
      if (this.casting.left <= EPS) {
        const { id } = this.casting;
        this.casting = null;
        this.finishItem(id);
      }
      return;
    }
    if (input.talisman) this.castTalisman(input.talisman, input.playerPos);
    if (input.relic) this.useRelic(input.relic);
    if (input.item) this.startItem(input.item);
    if (input.attack && !this.casting && this.attackCd <= EPS) {
      this.attackCd = ROI_LIEU.interval * (1 + BURDEN.whip * this.burden);
      this.out.push({ type: 'swing' });
      if (this.cage) {
        if (--this.cage.hits > 0) { this.out.push({ type: 'cageCrack', left: this.cage.hits }); return; }
        this.cage = null;
        this.recover = ENEMY_RECOVER;
        this.exposed = Math.max(this.exposed, CAGE_DAZE);
        this.out.push({ type: 'cageBroken' }, { type: 'opened', seconds: CAGE_DAZE });
        return;
      }
      const itchy = this.itch > 0;
      if (itchy) {
        this.stats.duongKhi -= ITCH.hurt * DAMAGE_TAKEN[this.cfg.difficulty];
        this.itch = Math.min(ITCH.max, this.itch + ITCH.more);
        this.out.push({ type: 'scratched' });
      }
      this.broods = this.broods.filter((b) => {
        const d = dist(b.at, input.playerPos);
        const crushed = d <= BROOD_REACH && (d < 0.5 || ((b.at.x - input.playerPos.x) * Math.sin(input.facing) + (b.at.z - input.playerPos.z) * Math.cos(input.facing)) / d >= Math.cos(ROI_LIEU.halfAngle));
        if (crushed) this.out.push({ type: 'broodCrushed', at: { ...b.at } });
        return !crushed;
      });
      this.coins = this.coins.filter((c) => {
        const d = dist(c.at, input.playerPos);
        const broken = d <= BROOD_REACH && ((c.at.x - input.playerPos.x) * Math.sin(input.facing) + (c.at.z - input.playerPos.z) * Math.cos(input.facing)) / (d || 1) >= Math.cos(ROI_LIEU.halfAngle);
        if (broken) this.out.push({ type: 'goldBroken', at: { ...c.at } });
        return !broken;
      });
      const spot = this.ring ? this.spotIn(input) : -1;
      if (this.ring && spot !== this.ring.real) {
        if (spot < 0) return;
        const fake = this.ring.spots[spot]!;
        fake.gone = true;
        this.out.push({ type: 'fakeBurnt', at: { ...fake.at } });
        this.hurt(this.cfg.enemy.decoy!.burn);
        return;
      }
      if (this.ring || this.inCone(input)) {
        if (this.burden > 0 && this.exposed > EPS) this.out.push({ type: 'unburdened', level: --this.burden });
        const owing = this.debt > 0;
        if (owing) this.debt--;
        if (this.lock) this.regain();
        if (this.kindle) { if (--this.kindle.hits > 0) this.out.push({ type: 'kindleHit', left: this.kindle.hits }); else { this.kindle = null; this.open(KINDLE_DAZE, 'kindleOut'); } }
        if (this.thread) { this.thread = null; this.open(THREAD.daze, 'threadLoose'); }
        this.damage(ROI_LIEU.damage * (owing ? GOLD.pay : 1) * (itchy ? ITCH.whip : 1) * (this.small > 0 ? SMALL_WHIP : 1) * (this.exposed > EPS ? EXPOSE.whip : 1), ROI_LIEU.dong, ROI_LIEU.id, this.flank(input.playerPos));
      }
    }
  }

  /** Quất trúng lúc nó cầm lọn tóc: đủ số roi thì nó buông. */
  private regain(): void {
    const l = this.lock!;
    if (--l.hits > 0) { this.out.push({ type: 'lockTug', left: l.hits }); return; }
    this.lock = null;
    this.exposed = Math.max(this.exposed, LOCK_DAZE);
    this.recover = ENEMY_RECOVER;
    this.out.push({ type: 'lockBack' }, { type: 'opened', seconds: LOCK_DAZE });
  }

  private inCone({ playerPos, facing }: CombatInput): boolean {
    if (this.hidden > 0 || this.dive || (this.mark && !this.telegraph?.def.slam)) return false;
    const dx = this.enemyPos.x - playerPos.x;
    const dz = this.enemyPos.z - playerPos.z;
    const d = Math.hypot(dx, dz);
    const girth = this.cfg.enemy.girth ?? 0;
    if (d > ROI_LIEU.range + girth) return false;
    if (d < 0.2 + girth) return true;
    return (dx * Math.sin(facing) + dz * Math.cos(facing)) / d >= Math.cos(ROI_LIEU.halfAngle);
  }

  /** Bị người khác làm đau, ngoài đòn của tà vật. */
  hurt(amount: number): boolean {
    if (this.dodging) return false;
    if (this.shield > 0) { this.shield = 0; this.out.push({ type: 'blocked' }); return false; }
    this.stats.duongKhi -= amount * DAMAGE_TAKEN[this.cfg.difficulty];
    if (this.casting) this.casting = null;
    return true;
  }

  private refuse(reason: string): void { this.out.push({ type: 'refused', reason }); }

  private castTalisman(id: TalismanId, from: Vec2): void {
    const t = TALISMANS[id];
    if (t.locked) return this.refuse('Chưa học được bùa này');
    if (t.guide) return this.refuse('Bùa dẫn lộ không dùng khi đấu pháp');
    if (this.cfg.count(id) < 1) return this.refuse(`Hết bùa ${t.name.toLowerCase()}`);
    if (t.range && this.hidden > 0) return this.refuse(LOST);
    if (t.range && dist(from, this.enemyPos) > t.range) return this.refuse('Tà vật ở quá xa');
    const paid = payMana(this.stats, t.mana);
    if (!paid) return this.refuse('Không đủ pháp lực, dương khí quá thấp');
    this.stats = paid;
    this.out.push({ type: 'talismanUsed', id });
    if (this.cfg.enemy.bareSkin && (t.stun || t.damage)) { this.out.push({ type: 'talismanSlid', id }); return; }
    if (t.stun) { this.stun = t.stun; this.exposed = Math.max(this.exposed, t.stun); this.telegraph = null; this.unmask(); }
    if (t.shield) this.shield = t.shield;
    if (t.damage) this.damage(t.damage, t.dong, id);
  }

  private useRelic(id: RelicId): void {
    const r = RELICS[id];
    if (this.backlashLeft > 0) return this.refuse('Tà vật đang phản phệ');
    if (this.relicCooldown(id) > EPS) return this.refuse('Tà vật chưa hồi');
    if (this.hidden > 0 && (r.root || r.bite || r.expose)) return this.refuse(LOST);
    const paid = payMana(this.stats, r.mana);
    if (!paid) return this.refuse('Không đủ pháp lực, dương khí quá thấp');
    this.stats = paid;
    this.relicCd.set(id, r.cooldown * (this.cfg.relicCooldownScale ?? 1));
    this.root = Math.max(this.root, r.root);
    this.sinceRelic = 0;
    this.out.push({ type: 'relicUsed', id });
    if (r.bite) this.damage(r.bite, null, id);
    if (r.expose) { this.exposed = Math.max(this.exposed, r.expose); this.telegraph = null; }
    if (r.shield) this.shield = Math.max(this.shield, r.shield);
    if (r.mind) this.stats.tamTri = Math.min(this.cfg.max.tamTri, this.stats.tamTri + r.mind);
    if (r.heal) this.stats.duongKhi = Math.min(this.cfg.max.duongKhi, this.stats.duongKhi + r.heal);
    this.backlash = Math.min(100, this.backlash + r.backlash);
    if (this.backlash >= 100) {
      this.backlashLeft = BACKLASH.duration;
      this.out.push({ type: 'backlashStart' });
    }
  }

  private startItem(id: ItemId): void {
    const it = ITEMS[id];
    if (!it.usable) return this.refuse('Món này không dùng trong trận');
    if (this.cfg.count(id) < 1) return this.refuse(`Hết ${it.name.toLowerCase()}`);
    if (it.damage && this.hidden > 0) return this.refuse(LOST);
    this.casting = { id, left: it.castTime, total: it.castTime };
    this.out.push({ type: 'castStart', seconds: it.castTime });
  }

  private finishItem(id: ItemId): void {
    const it = ITEMS[id];
    this.out.push({ type: 'itemUsed', id });
    if (it.mana) this.stats.phapLuc = Math.min(this.cfg.max.phapLuc, this.stats.phapLuc + it.mana);
    if (it.damage) this.damage(it.damage, it.dong, id);
  }

  private damage(base: number, dong: Dong | null, source: string, side = 1): void {
    const factor = affinity(dong, this.cfg.enemy.he);
    const hard = source === ROI_LIEU.id && this.exposed <= EPS ? this.cfg.enemy.armor ?? 1 : 1;
    const shell = source === ROI_LIEU.id && this.exposed <= EPS && this.plates > 0 ? this.cfg.enemy.shell! : null;
    const amount = base * factor * hard * side * (shell?.guard ?? 1);
    if (factor > 1 && source !== ROI_LIEU.id) this.exposed = Math.max(this.exposed, EXPOSE.seconds);
    const next = this.cfg.enemy.phases?.[this.phase];
    const floor = Math.min(this.satKhi, next ? next.below * this.satKhiMax : 1);
    this.satKhi = Math.max(floor, this.satKhi - amount);
    this.out.push({ type: 'enemyHit', amount, source, factor: shell ? shell.guard : hard < 1 ? hard : side !== 1 ? side : factor });
    this.unmask();
    if (dong === 'loi' && this.small > 0) this.grow();
    if (this.broods.length && source !== ROI_LIEU.id && (dong === 'tran' || factor > 1)) { this.broods = []; this.out.push({ type: 'broodsFled' }); }
    if (dong === 'duong-hoa' && this.webs.length) { this.webs = []; this.out.push({ type: 'websBurnt' }); }
    if (shell) {
      this.bare = 0;
      this.out.push({ type: 'plateBroken', left: --this.plates });
      if (!this.plates) { this.exposed = shell.open; this.out.push({ type: 'opened', seconds: shell.open }); }
    }
    if (this.lost > 0 && this.cfg.enemy.breath) {
      // Đánh trúng lúc nó còn ngơ ngác
      const { open, rest } = this.cfg.enemy.breath;
      this.lost = 0;
      this.breathCd = rest;
      this.still = 0;
      this.exposed = Math.max(this.exposed, open);
      this.out.push({ type: 'opened', seconds: open });
    }
    if (next && this.satKhi <= floor) {
      this.phase++;
      this.telegraph = null;
      this.follow = false;
      this.exposed = this.stun = this.root = 0;
      this.recover = PHASE_PAUSE;
      this.enemyCd.clear();
      this.out.push({ type: 'phase', index: this.phase });
    }
  }

  private enemy(dt: number, player: Vec2): void {
    if (this.stun > EPS || this.lost > 0) { this.spike = this.rush = null; return; }
    if (this.rush) return this.dash(dt, player);
    if (this.tread || this.gale?.blowing || this.cage || this.coil || this.wheel?.spinning || this.kindle || this.plague?.blowing || this.thread || this.drum?.beating || this.snag || this.bounce?.running || this.twin || this.tar?.rising || this.wrap || (this.bloom && this.bloom.phase !== 'wait') || this.pills || this.viper || this.drift || this.dive || this.act) return;
    if (this.spike) return this.sprout(dt, player);
    if (this.lock) return this.flee(dt, player);
    if (this.latched > 0) {
      const d = dist(player, this.enemyPos);
      if (d > 1.2) {
        this.enemyPos.x = player.x + ((this.enemyPos.x - player.x) / d) * 1.2;
        this.enemyPos.z = player.z + ((this.enemyPos.z - player.z) / d) * 1.2;
      }
      return;
    }
    if (this.telegraph) {
      this.telegraph.left -= dt;
      if (this.telegraph.left <= EPS) {
        const { def } = this.telegraph;
        this.telegraph = null;
        this.recover = ENEMY_RECOVER;
        this.strike(def, player);
        this.follow = !!def.again && !this.follow;
        if (this.follow && !this.latched && this.charm <= 0) {
          this.telegraph = { def, left: def.again!, total: def.again! };
          this.out.push({ type: 'telegraph', attack: def.id, seconds: def.again!, range: def.range });
        }
      }
      return;
    }
    const d = dist(player, this.enemyPos);
    if (this.recover <= EPS) {
      const ready = this.form.attacks.filter((a) => d <= a.range && !(a.web && this.webbed(player)) && !(a.brood && this.broods.length) && !(a.gild && this.coins.length) && !(a.shrink && this.small > 0) && !(a.hex && this.hex) && (this.enemyCd.get(a.id) ?? 0) <= EPS);
      const pick = ready.sort((a, b) => b.cooldown - a.cooldown)[0];
      if (pick) {
        const seconds = pick.telegraph * TELEGRAPH[this.cfg.difficulty];
        this.telegraph = { def: pick, left: seconds, total: seconds };
        this.spoke = false;
        this.heard = pick.hark ? { ...player } : null;
        this.gale = pick.gale ? { yaw: this.cfg.rng() * Math.PI * 2, left: pick.gale, blowing: false, bare: 0, hits: 0, def: pick } : null;
        const toward = Math.atan2(player.x - this.enemyPos.x, player.z - this.enemyPos.z);
        this.wheel = pick.wheel ? { yaw: toward + Math.PI / WHEEL_SPOKES, dir: this.cfg.rng() < 0.5 ? -1 : 1, left: pick.wheel, spinning: false, cd: 0, hits: 0, def: pick } : null;
        this.drum = pick.drum ? { left: pick.drum, next: DRUM.first, beating: false, hits: 0, echo: null, def: pick } : null;
        this.bounce = pick.bounce ? { path: this.plan(this.enemyPos, player, pick.bounce), leg: 0, running: false, cd: 0, hits: 0, def: pick } : null;
        this.tar = pick.tar ? this.isle(player, pick) : null;
        this.bloom = pick.bloom ? { order: this.beds(pick.bloom), step: -1, phase: 'wait', next: 0, hits: 0, def: pick } : null;
        this.plague = pick.plague ? { yaw: toward, left: pick.plague, blowing: false, bare: 0, hits: 0, def: pick } : null;
        this.mark = pick.pounce ? { ...(this.cfg.place?.(player) ?? player) } : null;
        this.spit = pick.web ? { ...player } : null;
        this.lane = pick.lane ? { from: { ...this.enemyPos }, yaw: Math.atan2(player.x - this.enemyPos.x, player.z - this.enemyPos.z), length: pick.range, half: pick.lane } : null;
        // Thời gian chờ lệch ±15% để nhịp đòn không đều như máy.
        this.enemyCd.set(pick.id, seconds + pick.cooldown * (0.85 + 0.3 * this.cfg.rng()));
        this.out.push({ type: 'telegraph', attack: pick.id, seconds, range: pick.pounce ?? pick.web ?? pick.hark ?? pick.range });
        return;
      }
    }
    const stop = ENEMY_STOP + (this.cfg.enemy.girth ?? 0);
    if (this.root <= EPS && d > stop) {
      const move = Math.min(this.form.speed * dt, d - stop);
      this.enemyPos.x += ((player.x - this.enemyPos.x) / d) * move;
      this.enemyPos.z += ((player.z - this.enemyPos.z) / d) * move;
    }
  }

  /** Lao dọc vệt: húc ai đứng trên đường, gặp tường thì đâm sầm vào rồi choáng. */
  private dash(dt: number, player: Vec2): void {
    const r = this.rush!;
    const move = Math.min(r.left, r.def.ram! * dt);
    const next = { x: this.enemyPos.x + Math.sin(r.yaw) * move, z: this.enemyPos.z + Math.cos(r.yaw) * move };
    const wall = !!this.cfg.place && dist(this.cfg.place(next), next) > 0.02;
    if (!wall) Object.assign(this.enemyPos, next);
    r.left -= move;
    if (!r.hit && dist(player, this.enemyPos) <= r.def.lane! + 0.3) {
      r.hit = true;
      if (this.guard) this.out.push({ type: 'guarded' });
      else if (this.dodging) this.out.push({ type: 'dodged' });
      else if (this.land(r.def)) {
        const side = (player.x - this.enemyPos.x) * Math.cos(r.yaw) - (player.z - this.enemyPos.z) * Math.sin(r.yaw) < 0 ? -1 : 1;
        this.out.push({ type: 'tossed', to: { x: player.x + Math.cos(r.yaw) * TOSS * side, z: player.z - Math.sin(r.yaw) * TOSS * side } });
      }
    }
    if (!wall && r.left > EPS) return;
    this.rush = null;
    this.recover = ENEMY_RECOVER;
    const seconds = wall ? CRASH_DAZE : CRASH_DAZE / 2;
    this.exposed = Math.max(this.exposed, seconds);
    this.out.push(wall ? { type: 'crashed', at: { ...this.enemyPos } } : { type: 'missed' }, { type: 'opened', seconds });
  }

  /** Móng mọc lần lượt dưới chân người chơi; hết đợt thì tay nó kẹt dưới nền. */
  private sprout(dt: number, player: Vec2): void {
    const s = this.spike!;
    if ((s.left -= dt) > EPS) return;
    this.out.push({ type: 'spike', at: { ...s.at } });
    if (dist(player, s.at) <= SPIKE_RADIUS) {
      if (this.guard) this.out.push({ type: 'guarded' });
      else if (this.dodging) this.out.push({ type: 'dodged' });
      else this.land(s.def);
    }
    if (s.rest > 0) { this.dig(s.def, player, s.rest - 1); return; }
    this.spike = null;
    this.recover = ENEMY_RECOVER;
    this.exposed = Math.max(this.exposed, SPIKE_DAZE);
    this.out.push({ type: 'opened', seconds: SPIKE_DAZE });
  }
  private dig(def: AttackDef, player: Vec2, rest: number): void {
    this.spike = { at: { ...player }, left: SPIKE_WARN * TELEGRAPH[this.cfg.difficulty], rest, def };
    this.out.push({ type: 'spikeWarn', at: { ...player } });
  }
  private inLane(p: Vec2): boolean {
    const l = this.lane!;
    const dx = p.x - l.from.x; const dz = p.z - l.from.z;
    const along = dx * Math.sin(l.yaw) + dz * Math.cos(l.yaw);
    return along >= -0.3 && along <= l.length && Math.abs(dx * Math.cos(l.yaw) - dz * Math.sin(l.yaw)) <= l.half;
  }

  private strike(def: AttackDef, player: Vec2): void {
    if (def.volley) return this.dig(def, player, def.volley - 1);
    if (def.ram && this.lane) {
      this.rush = { yaw: this.lane.yaw, left: this.lane.length, hit: false, def };
      this.enemyFacing = this.lane.yaw;
      this.out.push({ type: 'charge' });
      return;
    }
    if (def.wave) return this.howl(def, player);
    if (def.gale && this.gale) { this.gale.blowing = true; this.out.push({ type: 'galeOn', yaw: this.gale.yaw }); return; }
    if (def.wheel && this.wheel) { this.wheel.spinning = true; this.out.push({ type: 'wheelOn', dir: this.wheel.dir }); return; }
    if (def.drum && this.drum) { this.drum.beating = true; this.out.push({ type: 'drumOn' }); return; }
    if (def.bounce && this.bounce) { this.bounce.running = true; Object.assign(this.enemyPos, this.bounce.path[0]); this.out.push({ type: 'bounceOn' }); return; }
    if (def.snag) { this.snag = { left: def.snag, total: def.snag, def }; this.out.push({ type: 'snagOn' }); return; }
    if (def.twin) {
      const yaw = Math.atan2(player.x - this.enemyPos.x, player.z - this.enemyPos.z) + (this.cfg.rng() < 0.5 ? -1 : 1) * Math.PI / 2; const a = this.cfg.arena ?? BOX;
      const at = { x: Math.min(a.maxX - 0.5, Math.max(a.minX + 0.5, this.enemyPos.x + Math.sin(yaw) * TWIN.side)), z: Math.min(a.maxZ - 0.5, Math.max(a.minZ + 0.5, this.enemyPos.z + Math.cos(yaw) * TWIN.side)) };
      this.twin = { at, yaw, aim: TWIN.aim, locked: false, run: 0, hit: false, left: def.twin, def };
      this.out.push({ type: 'twinOn' });
      return;
    }
    if (def.tar && this.tar) { this.tar.rising = true; this.out.push({ type: 'tarOn' }); return; }
    if (def.wrap) {
      this.wrap = { left: def.wrap, total: def.wrap, turn: 0, bearing: Math.atan2(player.x - this.enemyPos.x, player.z - this.enemyPos.z), rest: WRAP.rest, air: 0, from: { ...this.enemyPos }, to: { ...this.enemyPos }, def };
      this.out.push({ type: 'wrapOn' });
      return;
    }
    if (def.pills) { this.pills = { list: [], toss: def.pills, next: 0, back: 0, def }; this.out.push({ type: 'pillOn' }); return; }
    if (def.viper) { const yaw = Math.atan2(player.x - this.enemyPos.x, player.z - this.enemyPos.z); this.viper = { at: { x: this.enemyPos.x + Math.sin(yaw) * 0.6, z: this.enemyPos.z + Math.cos(yaw) * 0.6 }, yaw, trail: [], left: def.viper, cd: 0, def }; this.out.push({ type: 'viperOn' }); return; }
    if (def.balloons) {
      const n = def.balloons; const sad = Math.min(n - 1, Math.floor(this.cfg.rng() * n)); const turn = this.cfg.rng() * Math.PI * 2;
      this.drift = { left: DRIFT.last, def, list: Array.from({ length: n }, (_, i) => { const q = turn + (i / n) * Math.PI * 2; return { sad: i === sad, at: { x: player.x + Math.sin(q) * DRIFT_FROM, z: player.z + Math.cos(q) * DRIFT_FROM } }; }) };
      this.out.push({ type: 'driftOn' }); return;
    }
    if (def.act) { this.act = new ACTS[def.act](def, this.stage(def, player)); this.out.push({ type: 'act', kind: def.act, cue: 'on', at: { ...this.enemyPos } }); return; }
    if (def.dive) { const yaw = Math.atan2(this.enemyPos.x - player.x, this.enemyPos.z - player.z); this.dive = { phase: 'prowl', at: { ...this.enemyPos }, yaw, next: this.lull(), round: 0, early: false, parried: 0, def }; this.out.push({ type: 'diveOn' }); return; }
    if (def.bloom && this.bloom) { this.bloom.phase = 'show'; return; }
    if (def.hex) {
      if (this.guard) this.out.push({ type: 'guarded' }); else if (this.dodging) this.out.push({ type: 'dodged' });
      else if (dist(player, this.enemyPos) > def.range) this.out.push({ type: 'missed' });
      else if (!this.hex) { this.hex = { left: def.hex, total: def.hex, def }; this.out.push({ type: 'hexed', seconds: def.hex }); }
      return;
    }
    if (def.plague && this.plague) { this.plague.blowing = true; this.out.push({ type: 'plagueOn' }); return; }
    if (def.kindle) { this.kindle = { left: def.kindle, total: def.kindle, hits: KINDLE_HITS, def }; this.out.push({ type: 'kindled', seconds: def.kindle }); return; }
    if (def.thread) {
      if (this.guard) { this.out.push({ type: 'guarded' }); return; }
      if (this.dodging) { this.out.push({ type: 'dodged' }); return; }
      const d = dist(player, this.enemyPos) || 1; const far = Math.max(d, THREAD.out);
      const to = { x: player.x + ((this.enemyPos.x - player.x) / d) * far, z: player.z + ((this.enemyPos.z - player.z) / d) * far };
      Object.assign(this.enemyPos, this.cfg.place?.(to) ?? to);
      this.thread = { left: def.thread, total: def.thread, len: dist(player, this.enemyPos), cd: 0, def };
      this.out.push({ type: 'threadTied', seconds: def.thread });
      return;
    }
    if (def.cage) {
      if (this.guard) this.out.push({ type: 'guarded' });
      else if (this.dodging) this.out.push({ type: 'dodged' });
      else { this.cage = { at: { ...player }, left: def.cage, total: def.cage, hits: CAGE_HITS, def }; this.out.push({ type: 'caged', seconds: def.cage }); }
      return;
    }
    if (def.coil) {
      this.coil = { at: { ...player }, from: Math.atan2(this.enemyPos.x - player.x, this.enemyPos.z - player.z), dir: this.cfg.rng() < 0.5 ? -1 : 1, swept: 0, total: def.coil, def };
      this.out.push({ type: 'coilOn' });
      return;
    }
    if (def.hark && this.heard) return this.pursue(def, player);
    if (def.trace) {
      this.tread = { at: { ...player }, left: def.trace, age: 0, path: [], step: null, def };
      this.out.push({ type: 'treadOn', at: { ...player } });
      return;
    }
    if (def.stare) {
      if (this.guard) this.out.push({ type: 'guarded' });
      else {
        const dx = this.enemyPos.x - player.x; const dz = this.enemyPos.z - player.z;
        if ((dx * Math.sin(this.gaze) + dz * Math.cos(this.gaze)) / (Math.hypot(dx, dz) || 1) > AVERT) { if (this.land(def)) this.out.push({ type: 'knelt' }); return; }
        this.out.push({ type: 'averted' });
      }
      this.exposed = Math.max(this.exposed, GRIN_DAZE);
      this.out.push({ type: 'opened', seconds: GRIN_DAZE });
      return;
    }
    if (def.ripple) {
      this.ripple = { at: { ...this.enemyPos }, r: 0.3, def };
      this.exposed = Math.max(this.exposed, QUAKE_DAZE);
      this.out.push({ type: 'quake', at: { ...this.enemyPos } }, { type: 'opened', seconds: QUAKE_DAZE });
      return;
    }
    if (def.gild) {
      const turn = this.cfg.rng() * Math.PI * 2;
      for (let i = 0; i < def.gild; i++) {
        const a = turn + (i / def.gild) * Math.PI * 2;
        const q = { x: player.x + Math.sin(a) * GOLD.ring, z: player.z + Math.cos(a) * GOLD.ring };
        this.coins.push({ at: { ...(this.cfg.place?.(q) ?? q) }, left: GOLD_LIFE, id: this.bred++ });
      }
      this.coins = this.coins.filter((c) => dist(c.at, player) > GOLD.touch + 0.2);
      this.out.push({ type: 'goldOut', count: this.coins.length });
      return;
    }
    if (def.collect) return this.claim(def);
    if (def.brood) {
      for (let i = 0; i < def.brood; i++) {
        const a = (i / def.brood) * Math.PI * 2 + this.cfg.rng();
        this.broods.push({ at: { x: this.enemyPos.x + Math.sin(a) * 0.8, z: this.enemyPos.z + Math.cos(a) * 0.8 }, left: BROOD_LIFE, id: this.bred++ });
      }
      this.out.push({ type: 'broodOut', count: def.brood });
      return;
    }
    const palm = def.slam && this.mark ? { ...this.mark } : null;
    if (this.mark && !palm) Object.assign(this.enemyPos, this.mark);
    this.mark = null;
    const open = (type: 'missed' | 'guarded' | 'dodged') => {
      this.out.push({ type });
      const seconds = def.pounce ? POUNCE_DAZE : this.cfg.enemy.whiff;
      if (!seconds) return;
      this.exposed = Math.max(this.exposed, seconds);
      this.out.push({ type: 'opened', seconds });
    };
    if (def.hush && !this.spoke) { this.out.push({ type: 'kept' }); return; }
    if (def.web && this.spit) { this.webs.push({ at: { ...this.spit }, radius: def.web, left: WEB_LIFE }); this.out.push({ type: 'webLaid', at: { ...this.spit } }); }
    if (!def.hush) {
      if (def.lane ? !this.inLane(player) : def.web ? dist(player, this.spit!) > def.web : dist(player, palm ?? this.enemyPos) > (def.pounce ?? def.range)) return open('missed');
      if (this.guard) return open('guarded');
      if (this.dodging) return open('dodged');
    }
    if (this.land(def) && def.snip) { this.lock = { left: def.snip, hits: LOCK_HITS }; this.out.push({ type: 'snipped', seconds: def.snip }); }
    else if (this.lane && def.lane && this.out.some((e) => e.type === 'playerHit')) {
      const { yaw } = this.lane!;
      this.out.push({ type: 'yanked', to: { x: this.enemyPos.x + Math.sin(yaw) * YANK_TO, z: this.enemyPos.z + Math.cos(yaw) * YANK_TO } });
    }
  }

  /** Lao tới chỗ có tiếng động cuối cùng; chỗ ấy trống thì tai nó ù đi. */
  private pursue(def: AttackDef, player: Vec2): void {
    const to = this.heard!;
    const d = dist(this.enemyPos, to);
    if (d > 1.2) {
      const q = { x: to.x + ((this.enemyPos.x - to.x) / d) * 1.2, z: to.z + ((this.enemyPos.z - to.z) / d) * 1.2 };
      Object.assign(this.enemyPos, this.cfg.place?.(q) ?? q);
    }
    this.out.push({ type: 'heard', at: { ...to } });
    if (dist(player, to) <= def.hark!) {
      if (!this.guard && !this.dodging) { this.land(def); return; }
      this.out.push({ type: this.guard ? 'guarded' : 'dodged' });
    } else this.out.push({ type: 'missed' });
    this.exposed = Math.max(this.exposed, DEAF_DAZE);
    this.out.push({ type: 'opened', seconds: DEAF_DAZE });
  }

  /** Gào khắp phòng. */
  private howl(def: AttackDef, player: Vec2): void {
    const n = this.sheltered(player);
    if (n >= 0) {
      const c = this.covers[n]!;
      this.out.push({ type: 'coverHeld', at: { ...c.at } });
      if (--c.left <= 0) this.out.push({ type: 'coverBroken', at: { ...c.at }, index: n });
    } else if (this.guard) this.out.push({ type: 'guarded' });
    else if (this.dodging) this.out.push({ type: 'dodged' });
    else { this.land(def); return; }
    this.exposed = Math.max(this.exposed, WAVE_DAZE);
    this.out.push({ type: 'opened', seconds: WAVE_DAZE });
  }

  /** Đòi nợ: nhận bao nhiêu trả gấp bấy nhiêu, không nợ thì nó đói lả. */
  private claim(def: AttackDef): void {
    if (this.debt <= 0) {
      this.exposed = Math.max(this.exposed, HUNGRY);
      this.out.push({ type: 'noDebt' }, { type: 'opened', seconds: HUNGRY });
      return;
    }
    const debt = this.debt;
    this.debt = 0;
    this.out.push({ type: 'debtPaid', debt });
    this.land({ ...def, duongKhi: def.collect! * debt });
  }

  /** Đòn trúng người. Trả về false khi có thứ đỡ hộ. */
  private land(def: AttackDef): boolean {
    if (this.shield > 0) { this.shield = 0; this.out.push({ type: 'blocked' }); return false; }
    const k = DAMAGE_TAKEN[this.cfg.difficulty] * (this.angry ? ANGRY : 1);
    this.stats.duongKhi -= def.duongKhi * k;
    this.stats.tamTri = Math.max(0, this.stats.tamTri - def.tamTri * k);
    this.out.push({ type: 'playerHit', attack: def.id });
    if (def.charm) { this.charm = def.charm; this.out.push({ type: 'charmed', seconds: def.charm }); }
    if (def.latch) { this.latched = def.latch; this.tugs = TUGS; this.out.push({ type: 'latched', seconds: def.latch }); }
    if (def.shrink) { this.small = def.shrink; this.out.push({ type: 'shrunk', seconds: def.shrink }); }
    if (def.stone) { this.stone = Math.min(0.95, this.stone + def.stone); this.out.push({ type: 'stoned' }); }
    if (def.itch) { this.itch = Math.min(ITCH.max, Math.max(this.itch, def.itch)); this.out.push({ type: 'itching', seconds: this.itch }); }
    if (def.pinch) { this.pinched = def.pinch; this.out.push({ type: 'pinched', seconds: def.pinch }); }
    if (def.burden && this.burden < BURDEN.max) this.out.push({ type: 'burdened', level: ++this.burden });
    if (def.feed) {
      this.satKhi = Math.min(this.satKhiMax, this.satKhi + def.feed);
      this.out.push({ type: 'fed', amount: def.feed });
    }
    if (this.casting) { this.casting = null; this.out.push({ type: 'interrupted' }); }
    return true;
  }
}
