import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { ThemeName } from '../audio/themes';
import type { Patrol } from '../core/stealth';
import type { BladeRitual } from '../core/bladeRitual';
import type { CandleRitual } from '../core/candleRitual';
import type { HeadRitual } from '../core/headRitual';
import type { PaperMan } from '../core/paperMen';
import type { NailRitual } from '../core/nailRitual';
import type { SaltRitual } from '../core/saltRitual';
import type { CallRitual } from '../core/callRitual';
import type { SkinRitual } from '../core/skinRitual';
import type { PackRitual } from '../core/packRitual';
import type { HairRitual } from '../core/hairRitual';
import type { DiceRitual } from '../core/diceRitual';
import type { FishRitual } from '../core/fishRitual';
import type { BowRitual } from '../core/bowRitual';
import type { VigilRitual } from '../core/vigilRitual';
import type { EmberRitual } from '../core/emberRitual';
import type { ShoeRitual } from '../core/shoeRitual';
import type { WellRitual } from '../core/wellRitual';
import type { WyrmRitual } from '../core/wyrmRitual';
import type { InkRitual } from '../core/inkRitual';
import type { WaterRitual } from '../core/waterRitual';
import type { FeedRitual } from '../core/feedRitual';
import type { BindRitual } from '../core/bindRitual';
import type { TradeRitual } from '../core/tradeRitual';
import type { RulerRitual } from '../core/rulerRitual';
import type { JarRitual } from '../core/jarRitual';
import type { SmokeRitual } from '../core/smokeRitual';
import type { KnotRitual } from '../core/knotRitual';
import type { HoleRitual } from '../core/holeRitual';
import type { GlassRitual } from '../core/glassRitual';
import type { WeighRitual } from '../core/weighRitual';
import type { FogRitual } from '../core/fogRitual';
import type { KilnRitual } from '../core/kilnRitual';
import type { MarbleRitual } from '../core/marbleRitual';
import type { TrailRitual } from '../core/trailRitual';
import type { TrunkRitual } from '../core/trunkRitual';
import type { RootRitual } from '../core/rootRitual';
import type { AshArea, AshRitual } from '../core/ashRitual';
import type { BellRitual } from '../core/bellRitual';
import type { GrainRitual } from '../core/grainRitual';
import type { SprayRitual } from '../core/sprayRitual';
import type { UnwindRitual } from '../core/unwindRitual';
import type { DrumRitual } from '../core/drumRitual';
import type { WardRitual } from '../core/wardRitual';
import type { PeekRitual } from '../core/peekRitual';
import type { KnockRitual } from '../core/knockRitual';
import type { PairRitual } from '../core/pairRitual';
import type { LiarRitual } from '../core/liarRitual';
import type { LidRitual } from '../core/lidRitual';
import type { MoonRitual } from '../core/moonRitual';
import type { Rite } from '../core/rites';
import type { SfxName } from '../audio/themes';
import type { SnareRitual } from '../core/snareRitual';
import type { FacesRitual } from '../core/facesRitual';
import type { TowRitual } from '../core/towRitual';
import type { LampRitual } from '../core/lampRitual';
import type { RollArea, RollRitual } from '../core/rollRitual';
import type { TowerRitual } from '../core/towerRitual';
import type { WindRitual } from '../core/windRitual';
import type { TideRitual } from '../core/tideRitual';
import type { HerdRitual } from '../core/herdRitual';
import type { HuntRitual } from '../core/huntRitual';
import type { MirrorRitual } from '../core/mirrorRitual';
import type { RoosterRitual } from '../core/roosterRitual';
import type { Vec2 } from '../core/types';
import type { Box } from '../engine/collision';
import type { ActorState, Outfit } from './actors';
import * as tex from './textures';

export interface Interactable { id: string; pos: Vec2; radius: number; label: string; needsAmNhan?: boolean; /** Tiếng kêu khi chạm vào. */ sfx?: SfxName }
export interface World {
  scene: THREE.Scene; walls: Box[]; spawn: Vec2; spawnYaw: number; interactables: Interactable[];
  update(dt: number): void; dispose(): void;
}

/** Cảnh của một vụ: thêm chỗ đấu, chỗ tà vật hiện ra và những thứ đổi theo điều tra. */
export interface CaseWorld extends World {
  theme: ThemeName; dust: number; warm: number; intro: string;
  arena: Box; door: Box;
  /** Nơi tà vật ẩn: càng gần càng căng. */
  lair: Vec2; enemySpawn: Vec2; fightStart: Vec2;
  lamps: Vec2[];
  sun?: { center: Vec2; spread: Vec2 };
  patrols: Patrol[];
  /** thrall: chỗ người này đứng trong phòng đấu khi bị tà vật mê. */
  people: { id: string; outfit: Outfit; pos: Vec2; yaw: number; tied?: boolean; thrall?: Vec2;
    /** Tư thế lúc điều tra, độ cao chỗ nằm; fight: vẫn ở trong phòng lúc đấu, với tư thế này. */
    pose?: ActorState; y?: number; fight?: ActorState;
    /** Chỉ có mặt, không nói chuyện được. */
    extra?: boolean; /** Người phụ còn tỉnh táo, mắt không trắng dã. */ awake?: boolean }[];
  /** Tượng của nghi thức thả gà: chỗ đứng trước bệ, tâm và mặt bệ. */
  statue?: { front: Vec2; spread: Vec2; at: Vec2; top: number };
  /** Phòng đấu tỏa hương mê khi chưa đấu. */
  lure?: boolean;
  setAmNhan(on: boolean): void;
  setFound(id: string): void;
  setDoor(closed: boolean): void;
  setLamp(i: number, state: 'off' | 'lit' | 'sealed'): void;
  setTaken(spot: string): void;
  setDread(v: number): void;
  /** Vệt nắng của nghi thức; null là tắt. */
  setSun(at: Vec2 | null, progress: number): void;
  /** Gà, mèo, rắn con của nghi thức; null là cất đi. */
  setRooster?(r: RoosterRitual | null, carrier: Vec2, yaw: number, dt: number): void;
  /** Các chỗ rắn con nấp. */
  hunt?: { spots: Vec2[]; names: string[] };
  /** Chỗ Lộ Lộ nằm và chỗ đặt hũ. */
  herd?: { body: Vec2; urn: Vec2; box: Box };
  /** Chân tường tiểu quỷ bò quanh. */
  mirror?: { box: Box };
  /** Chỗ cắm đao và bốn gương đồng. */
  blade?: { center: Vec2; mirrors: Vec2[] };
  /** Trước bức tranh, ba cây nến, vùng khói. */
  souls?: { gate: Vec2; candles: Vec2[]; box: Box };
  /** Chỗ người giấy bước ra, và từ giai đoạn nào của trận. */
  papers?: Vec2[]; papersFrom?: number;
  /** Chỗ lạy và chỗ bệ tượng. */
  bow?: { front: Vec2; statue: Vec2 };
  /** Chỗ đứng chắn bốn lối lửa, từ trái sang phải. */
  vigil?: { lanes: Vec2[] };
  /** Chỗ hơ dao, mép bể nước, những chỗ khối thịt rơi ra. */
  ember?: { fire: Vec2; tub: Vec2; starts: Vec2[] };
  /** Khoảng trống đôi giày nhảy, chỗ đứng đập tảng đá khóa. */
  shoes?: { box: Box; lock: Vec2 };
  /** Tâm giếng, bốn mốc và tên vẹt gọi. */
  well?: { center: Vec2; marks: Vec2[]; names: string[] };
  /** Khe long khí, cột đá để nấp, chỗ đứng đánh sừng. */
  wyrm?: { cracks: Vec2[]; pillars: Vec2[]; horn: Vec2 };
  /** Năm nét mực phải vẽ lại trên nền. */
  ink?: { strokes: Vec2[][] };
  /** Vòng xà nhà, các chum nước, chỗ lão Căn đứng. */
  ladle?: { track: Vec2[]; vats: Vec2[]; ward: Vec2 };
  /** Xô xương, chỗ đứng trước bể, chậu than. */
  feed?: { bucket: Vec2; tank: Vec2; fire: Vec2 };
  /** Chỗ con nhện bị trói. */
  bind?: { center: Vec2 };
  /** Chỗ đứng trước bệ đặt giá. */
  trade?: { plinth: Vec2 };
  /** Bốn chỗ rối chui ra, chỗ người bị trù đứng, chỗ đứng đập rối cái. */
  ruler?: { doors: Vec2[]; ward: Vec2; master: Vec2 };
  /** Chỗ đứng gõ từng mảng tường, các khe gián chui trốn, chỗ đứng trước lồng gà. */
  jar?: { panels: Vec2[]; cracks: Vec2[]; cage: Vec2 };
  /** Chỗ cắm hương trước đầu xe, các phía mặt khói trôi tới. */
  smoke?: { center: Vec2; gates: Vec2[] };
  /** Sáu cọc buộc chỉ đỏ. */
  knots?: { pegs: Vec2[] };
  /** Sáu miệng hang, chỗ đặt cây đèn, chỗ cái bóng bò ra. */
  holes?: { holes: Vec2[]; beg: Vec2; from: Vec2 };
  /** Các chỗ dơi yêu đậu; các cột đá nấp được khi nó gào. */
  /** Miệng giếng giữa sân, tà vật phải đi vòng. */
  curb?: { at: Vec2; r: number };
  glass?: { perches: Vec2[] }; cover?: Vec2[];
  /** Chỗ Hoa Tỷ đứng đợi táo, chỗ đứng cạnh năm nắp quan tài. */
  weigh?: { pig: Vec2; lids: Vec2[] };
  /** Chỗ đứng sau năm chiếc ghế cắt tóc. */
  fog?: { chairs: Vec2[] };
  /** Chỗ đứng trước ba cửa lò, chỗ lấy củi. */
  kiln?: { kilns: Vec2[]; wood: Vec2 };
  /** Ba xô thép treo, chỗ viện trưởng đứng, vùng bi lăn được. */
  marbles?: { buckets: Vec2[]; from: Vec2; box: Box };
  /** Năm trận nhãn trên sàn. */
  trail?: { eyes: Vec2[] };
  /** Bảy rương hí phục và giữa sảnh. */
  trunks?: { chests: Vec2[]; center: Vec2 };
  /** Ba gốc dưa, ổ chó; các vại nước ngải rửa được lúc đánh nhau. */
  roots?: { plants: Vec2[]; dog: Vec2 }; wash?: Vec2[];
  /** Đường gà trống dắt hồn. */
  wind?: { road: Vec2[] };
  /** Năm tầng tháp (to trước), nền tháp, chỗ con chạch chui ra. */
  tower?: { stones: Vec2[]; base: Vec2; from: Vec2 };
  /** Chỗ nữ quỷ bò ra, khoảng sàn nó bò, lư hương; các miệng cống nó chui lên lúc đánh nhau. */
  ash?: { from: Vec2; box: AshArea; urn: Vec2 }; drains?: Vec2[];
  /** Cái vại, bảy con cổ, chỗ Tố Tố, khoảng sân vại lăn được. */
  roll?: { jar: Vec2; gu: Vec2[]; goal: Vec2; box: RollArea };
  /** at, yaw: người chơi, để cầm ô. */
  setWind?(r: WindRitual | null, at: Vec2, yaw: number): void;
  /** at, yaw: người chơi, để bê đá. */
  setTower?(r: TowerRitual | null, at: Vec2, yaw: number): void;
  setAsh?(r: AshRitual | null): void;
  setRoll?(r: RollRitual | null): void;
  /** Sáu ma đói và chỗ thúng thóc; tám hốc quanh gốc cây; sáu xác và sáu ngăn tủ; năm thân chuối quấn chỉ. */
  grain?: { ghosts: Vec2[]; cart: Vec2 };
  spray?: { holes: Vec2[]; trunk: Vec2 };
  bell?: { bodies: Vec2[]; drawers: Vec2[] };
  unwind?: { trunks: Vec2[] };
  /** Có cái trống để đánh ngược; chỗ cái xác không đầu ngồi; chín con heo; ba cánh cửa. */
  drum?: boolean;
  ward?: { body: Vec2 };
  peek?: { pigs: Vec2[] };
  knock?: { doors: Vec2[] };
  /** Chỗ đôi quỷ bị kề đao; ba chỗ áo blouse đứng; tám cỗ quan tài; bốn gốc rễ quanh cây. */
  pair?: { body: Vec2 }; liar?: { spots: Vec2[] }; lid?: { coffins: Vec2[] }; moon?: { roots: Vec2[] };
  /** Chỗ lão đạo lao ra và bốn tấm lưới; chín giá mặt nạ; đường dắt anh họ ra chỗ sáng; vùng nước soi đèn. */
  snare?: { from: Vec2; nets: Vec2[] }; faces?: { stands: Vec2[] }; tow?: { path: Vec2[] }; lamp?: { box: Box };
  /** Cọc gai làm vướng phi đầu, hoặc đèn công đức xua cái nhìn đầu heo. */
  posts?: Vec2[];
  /** at, yaw: người chơi, để gánh thóc, cầm vòi, cầm chuông. */
  setGrain?(r: GrainRitual | null, at: Vec2, yaw: number): void;
  setSpray?(r: SprayRitual | null, at: Vec2, yaw: number): void;
  setBell?(r: BellRitual | null, at: Vec2, yaw: number): void;
  setUnwind?(r: UnwindRitual | null, at: Vec2, yaw: number): void;
  setDrum?(r: DrumRitual | null, at: Vec2, yaw: number): void;
  setWard?(r: WardRitual | null, at: Vec2, yaw: number): void;
  setPeek?(r: PeekRitual | null, at: Vec2, yaw: number): void;
  setKnock?(r: KnockRitual | null, at: Vec2, yaw: number): void;
  setPair?(r: PairRitual | null, at: Vec2, yaw: number): void;
  setLiar?(r: LiarRitual | null, at: Vec2, yaw: number): void;
  setLid?(r: LidRitual | null, at: Vec2, yaw: number): void;
  setMoon?(r: MoonRitual | null, at: Vec2, yaw: number): void;
  /** Nghi thức của các vụ từ 63: cảnh tự dựng và tự vẽ. */
  rite?: (rng: () => number, player: Vec2) => Rite;
  setRite?(r: Rite | null, at: Vec2, yaw: number, dt: number): void;
  setSnare?(r: SnareRitual | null, at: Vec2, yaw: number): void;
  setFaces?(r: FacesRitual | null, at: Vec2, yaw: number): void;
  setTow?(r: TowRitual | null, at: Vec2, yaw: number): void;
  setGlow?(r: LampRitual | null, at: Vec2, yaw: number): void;
  /** dark: mỗi ngọn còn tối bao lâu; on: đang cần tới chúng. */
  setPosts?(dark: number[], on: boolean): void;
  /** Miệng cống đang sủi; k từ 0 tới 1 là sắp trồi lên. */
  setPipe?(p: { index: number; k: number } | null): void;
  setMarbles?(r: MarbleRitual | null, at: Vec2): void;
  setTrail?(r: TrailRitual | null): void;
  setTrunks?(r: TrunkRitual | null): void;
  /** at: người chơi, để kéo dây. */
  setRoots?(r: RootRitual | null, at: Vec2): void;
  /** Vại nào đang phải chờ. */
  setWash?(list: readonly { at: Vec2; rest: number }[]): void;
  /** at, yaw: người chơi, để cầm gương. */
  setGlass?(r: GlassRitual | null, at: Vec2, yaw: number): void;
  /** Cột nào nứt, cột nào đã vỡ. */
  setCovers?(list: readonly { at: Vec2; left: number }[]): void;
  setWeigh?(r: WeighRitual | null): void;
  setFog?(r: FogRitual | null, at: Vec2, yaw: number): void;
  /** at, yaw: người chơi, để bưng chậu hay ôm củi. */
  setKiln?(r: KilnRitual | null, at: Vec2, yaw: number): void;
  /** at, yaw: người chơi, để cầm cái lọ. */
  setJar?(r: JarRitual | null, at: Vec2, yaw: number): void;
  setSmoke?(r: SmokeRitual | null, at: Vec2): void;
  setKnots?(r: KnotRitual | null): void;
  setHoles?(r: HoleRitual | null): void;
  /** at, yaw: người chơi, để cầm khúc xương hay thanh kiếm. */
  setFeed?(r: FeedRitual | null, at: Vec2, yaw: number): void;
  /** at: người chơi, để căng dây. */
  setBind?(r: BindRitual | null, at: Vec2): void;
  setTrade?(r: TradeRitual | null): void;
  /** at, yaw: người chơi, để cầm thước. */
  setRuler?(r: RulerRitual | null, at: Vec2, yaw: number): void;
  setWyrm?(r: WyrmRitual | null): void;
  setInk?(r: InkRitual | null): void;
  /** at, yaw: người chơi, để cầm gáo và ngắm. */
  setLadle?(r: WaterRitual | null, at: Vec2, yaw: number): void;
  /** at, yaw: người chơi, để cầm dao. */
  setEmber?(r: EmberRitual | null, at: Vec2, yaw: number): void;
  setShoes?(r: ShoeRitual | null): void;
  setWell?(r: WellRitual | null, at: Vec2): void;
  setBow?(r: BowRitual | null, at: Vec2): void;
  /** at, yaw: người chơi, để cầm ô. */
  setVigil?(r: VigilRitual | null, at: Vec2, yaw: number): void;
  /** Tay đá vươn khỏi nền ở chỗ này. */
  claw?(at: Vec2): void;
  /** Cảnh đổi theo giai đoạn của tà vật. */
  setPhase?(n: number): void;
  /** Lối thoát của cái đầu. */
  head?: { exits: Vec2[]; box: Box };
  /** Cỗ quan tài nhỏ trong lòng cọc, những chỗ búp bê chui ra. */
  nails?: { coffin: Vec2; posts: Vec2[] };
  /** Bốn khối đá trấn, vùng nước mặt quỷ trôi. */
  tide?: { stones: Vec2[]; box: Box };
  /** Chỗ lươn ngóc lên trước từng lồng cừu. */
  salt?: { spots: Vec2[] };
  /** Chỗ đứng trước bốn cái máy, chỗ đứng sau cửa. */
  calls?: { devices: Vec2[]; door: Vec2 };
  /** Chỗ Mã lão Tam ngồi, các gầm xe, mép sông. */
  skin?: { victim: Vec2; holes: Vec2[]; river: Vec2 };
  /** Chỗ đứng mở lồng, chỗ con đầu đàn đứng, vùng bầy chó lượn. */
  pack?: { cages: Vec2[]; center: Vec2; box: Box };
  /** Tám chùm tóc quanh phòng, chỗ đứng trước cái kén. */
  hair?: { strands: Vec2[]; center: Vec2 };
  /** Bàn bạc, chỗ nhà cái đứng và ba chiếc chiếu từ trái sang phải. */
  dice?: { table: Vec2; mats: Vec2[]; banker: Vec2 };
  /** Giữa bến câu và chỗ con cá bị kéo lên. */
  fish?: { shore: Vec2; landing: Vec2 };
  setNails?(r: NailRitual | null): void;
  setTide?(r: TideRitual | null): void;
  setSalt?(r: SaltRitual | null): void;
  setCalls?(r: CallRitual | null): void;
  setSkin?(r: SkinRitual | null): void;
  setPack?(r: PackRitual | null): void;
  /** at, yaw: người chơi, để thả lọn tóc xuống sau gáy. */
  setHair?(r: HairRitual | null, at: Vec2, yaw: number): void;
  setDice?(r: DiceRitual | null): void;
  setFish?(r: FishRitual | null, at: Vec2): void;
  setBlade?(r: BladeRitual | null): void;
  setSouls?(r: CandleRitual | null): void;
  setPapers?(list: readonly PaperMan[]): void;
  setHead?(r: HeadRitual | null): void;
  setHunt?(r: HuntRitual | null): void;
  setHerd?(r: HerdRitual | null): void;
  /** Gương cầm trên tay người chơi. */
  setMirror?(r: MirrorRitual | null, at: Vec2, yaw: number): void;
  /** Tượng đã vỡ hẳn. */
  setBroken?(): void;
}

const std = (map: THREE.Texture | null, o: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ roughness: 0.85, ...(map ? { map } : {}), ...o });

export function makeMaterials() {
  return {
    floorWood: std(tex.wood('#5a3b22', '#1f0f06', 5)),
    darkWood: std(tex.wood('#3a2114', '#120804', 3), { roughness: 0.6 }),
    redWood: std(tex.wood('#5c1d14', '#1d0603', 3), { roughness: 0.5 }),
    wallWarm: std(tex.plaster('#8d7452', '#3a2410')),
    wallCold: std(tex.plaster('#6d7470', '#1d2a26')),
    ceiling: std(tex.wood('#2a1a10', '#0c0502', 4)),
    tile: std(tex.tiles('#7c8a86', '#525f5c'), { roughness: 0.35 }),
    marble: std(tex.tiles('#a3967f', '#8b7e69'), { roughness: 0.25 }),
    stone: std(tex.tiles('#57534c', '#45413b')),
    rock: std(tex.plaster('#5b5850', '#1d1b17')),
    dirt: std(tex.ground('#3d3325', '#17150f'), { roughness: 1 }),
    mud: std(tex.plaster('#6b5638', '#1c140b')),
    thatch: std(tex.wood('#5b4c30', '#1b150b', 12), { roughness: 1 }),
    bark: std(tex.wood('#2b241d', '#050403', 2), { roughness: 0.95 }),
    leaf: std(null, { color: 0x141d14, roughness: 1 }),
    cloth: std(null, { color: 0x8c8374, roughness: 1 }),
    redCloth: std(null, { color: 0x7a1712, roughness: 1 }),
    paper: std(null, { color: 0xd9c79a }),
    brass: std(null, { color: 0xb08a3e, metalness: 0.7, roughness: 0.35 }),
    black: std(null, { color: 0x0d0a09, roughness: 0.6 }),
    white: std(null, { color: 0xb9b4aa, roughness: 0.55 }),
    pink: std(null, { color: 0x9a5a66, roughness: 0.9 }),
    steel: std(null, { color: 0x6d7378, metalness: 0.7, roughness: 0.35 }),
    ceramic: std(null, { color: 0x49625c, roughness: 0.3 }),
    flame: new THREE.MeshBasicMaterial({ color: 0xff8a2c }),
    coldFlame: new THREE.MeshBasicMaterial({ color: 0x8fd8c8 }),
  };
}
export type Mats = ReturnType<typeof makeMaterials>;
export type MatName = keyof Mats;

/** Ghép nhiều hình thành một; hình có và không có chỉ số trộn chung thì gỡ chỉ số hết cho khớp. */
export function joined(list: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const flat = list.some((g) => !g.index) && list.some((g) => g.index);
  const parts = flat ? list.map((g) => (g.index ? g.toNonIndexed() : g)) : list;
  const g = mergeGeometries(parts);
  for (const x of new Set([...list, ...parts])) x.dispose();
  return g;
}

interface BlockOpts { solid?: boolean; low?: boolean; rotY?: number; tile?: number }

export const WALL_H = 3;
const WALL_T = 0.2;

/** Gom khối tĩnh theo vật liệu rồi ghép thành một lưới mỗi loại, để số lần vẽ luôn thấp. */
export class WorldBuilder {
  readonly scene = new THREE.Scene();
  readonly walls: Box[] = [];
  readonly interactables: Interactable[] = [];
  readonly mats = makeMaterials();
  private buckets = new Map<MatName, THREE.BufferGeometry[]>();

  /** Khối hộp: x, z là tâm; y là đáy. */
  block(mat: MatName, x: number, y: number, z: number, w: number, h: number, d: number, o: BlockOpts = {}): void {
    const g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const t = o.tile ?? 1.6;
    const sizes = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]] as const;
    for (let i = 0; i < uv.count; i++) {
      const [su, sv] = sizes[Math.floor(i / 4)]!;
      uv.setXY(i, (uv.getX(i) * su) / t, (uv.getY(i) * sv) / t);
    }
    if (o.rotY) g.rotateY(o.rotY);
    g.translate(x, y + h / 2, z);
    this.add(mat, g);
    if (o.solid !== false) {
      const c = Math.abs(Math.cos(o.rotY ?? 0));
      const s = Math.abs(Math.sin(o.rotY ?? 0));
      const hw = (w * c + d * s) / 2;
      const hd = (w * s + d * c) / 2;
      this.walls.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd, low: o.low ?? h + y < 1.7 });
    }
  }

  cylinder(mat: MatName, x: number, y: number, z: number, rTop: number, rBot: number, h: number, solid = false, seg = 12): void {
    const g = new THREE.CylinderGeometry(rTop, rBot, h, seg);
    g.translate(x, y + h / 2, z);
    this.add(mat, g);
    const r = Math.max(rTop, rBot);
    if (solid) this.walls.push({ minX: x - r, maxX: x + r, minZ: z - r, maxZ: z + r, low: true });
  }

  /** Tường dọc trục x hoặc z tại tọa độ `at`, chừa các khoảng cửa [tâm, rộng]. */
  wall(mat: MatName, axis: 'x' | 'z', at: number, from: number, to: number, gaps: [number, number][] = []): void {
    const put = (a: number, b: number, y: number, h: number, solid: boolean) => {
      if (b - a < 0.01) return;
      const mid = (a + b) / 2;
      if (axis === 'x') this.block(mat, mid, y, at, b - a, h, WALL_T, { solid });
      else this.block(mat, at, y, mid, WALL_T, h, b - a, { solid });
    };
    let cur = from;
    for (const [c, w] of [...gaps].sort((p, q) => p[0] - q[0])) {
      put(cur, c - w / 2, 0, WALL_H, true);
      put(c - w / 2, c + w / 2, 2.25, WALL_H - 2.25, false);
      // Khung cửa gỗ
      for (const s of [-1, 1]) {
        const e = c + (s * w) / 2;
        if (axis === 'x') this.block('darkWood', e, 0, at, 0.1, 2.3, WALL_T + 0.08, { solid: false });
        else this.block('darkWood', at, 0, e, WALL_T + 0.08, 2.3, 0.1, { solid: false });
      }
      cur = c + w / 2;
    }
    put(cur, to, 0, WALL_H, true);
  }

  /** Mặt phẳng có họa tiết riêng: tranh, biển, thảm, vết trên sàn. */
  plane(map: THREE.Texture | null, x: number, y: number, z: number, w: number, h: number,
    o: { rotX?: number; rotY?: number; transparent?: boolean; opacity?: number; unlit?: boolean; color?: number } = {}): THREE.Mesh {
    const p = { ...(map ? { map } : {}), color: o.color ?? 0xffffff, transparent: !!o.transparent, opacity: o.opacity ?? 1, depthWrite: !o.transparent };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      o.unlit ? new THREE.MeshBasicMaterial(p) : new THREE.MeshStandardMaterial({ ...p, roughness: 0.9 }));
    m.rotation.order = 'YXZ';
    m.rotation.set(o.rotX ?? 0, o.rotY ?? 0, 0);
    m.position.set(x, y, z);
    m.receiveShadow = !o.unlit;
    this.scene.add(m);
    return m;
  }

  light(color: number, power: number, range: number, x: number, y: number, z: number): THREE.PointLight {
    const l = new THREE.PointLight(color, power, range, 1.7);
    l.position.set(x, y, z);
    this.scene.add(l);
    return l;
  }

  finish(): void {
    for (const [name, list] of this.buckets) {
      const m = new THREE.Mesh(joined(list), this.mats[name]);
      const glowing = name === 'flame' || name === 'coldFlame';
      m.castShadow = !glowing && name !== 'ceiling';
      m.receiveShadow = !glowing;
      this.scene.add(m);
    }
    this.buckets.clear();
  }

  dispose(): void {
    disposeTree(this.scene);
    Object.values(this.mats).forEach(disposeMaterial);
  }

  /** Khối hình tự dựng. */
  add(mat: MatName, g: THREE.BufferGeometry): void {
    const l = this.buckets.get(mat);
    if (l) l.push(g);
    else this.buckets.set(mat, [g]);
  }
}

function disposeMaterial(m: THREE.Material): void {
  (m as THREE.MeshStandardMaterial).map?.dispose();
  m.dispose();
}

export function disposeTree(root: THREE.Object3D): void {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach(disposeMaterial);
    if (o instanceof THREE.Light) o.dispose();
    if (o instanceof THREE.InstancedMesh) o.dispose();
    if (o instanceof THREE.SkinnedMesh) o.skeleton.dispose();
  });
}
