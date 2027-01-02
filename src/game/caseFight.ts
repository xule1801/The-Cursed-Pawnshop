import { type Arena, CombatSim, type CombatEvent, type CombatInput } from '../core/combat';
import { captureBlockers, type Blocker } from '../core/investigation';
import { BladeRitual, type BladeEvent } from '../core/bladeRitual';
import { CandleRitual, type CandleEvent } from '../core/candleRitual';
import { HeadRitual, type HeadEvent } from '../core/headRitual';
import { PAPER_DAMAGE, PaperMen, WRONG_HEAL, WRONG_MIND } from '../core/paperMen';
import { HerdRitual, type HerdEvent } from '../core/herdRitual';
import { HuntRitual, type HuntEvent } from '../core/huntRitual';
import { MirrorRitual, type MirrorEvent } from '../core/mirrorRitual';
import { NailRitual, type NailEvent } from '../core/nailRitual';
import { CallRitual, type CallEvent } from '../core/callRitual';
import { BowRitual, type BowEvent } from '../core/bowRitual';
import { VigilRitual, type VigilEvent } from '../core/vigilRitual';
import { EmberRitual, type EmberEvent } from '../core/emberRitual';
import { ShoeRitual, type ShoeEvent } from '../core/shoeRitual';
import { WellRitual, type WellEvent } from '../core/wellRitual';
import { WyrmRitual, type WyrmEvent } from '../core/wyrmRitual';
import { InkRitual, type InkEvent } from '../core/inkRitual';
import { WaterRitual, type WaterEvent } from '../core/waterRitual';
import { DiceRitual, type DiceEvent } from '../core/diceRitual';
import { FishRitual, type FishEvent } from '../core/fishRitual';
import { HairRitual, type HairEvent } from '../core/hairRitual';
import { PackRitual, type PackEvent } from '../core/packRitual';
import { SkinRitual, type SkinEvent } from '../core/skinRitual';
import { SaltRitual, type SaltEvent } from '../core/saltRitual';
import { TideRitual, type TideEvent } from '../core/tideRitual';
import { FeedRitual, type FeedEvent } from '../core/feedRitual';
import { BindRitual, type BindEvent } from '../core/bindRitual';
import { TradeRitual, type TradeEvent } from '../core/tradeRitual';
import { RulerRitual, type RulerEvent } from '../core/rulerRitual';
import { JarRitual, type JarEvent } from '../core/jarRitual';
import { SmokeRitual, type SmokeEvent } from '../core/smokeRitual';
import { KnotRitual, type KnotEvent } from '../core/knotRitual';
import { HoleRitual, type HoleEvent } from '../core/holeRitual';
import { GlassRitual, type GlassEvent } from '../core/glassRitual';
import { WeighRitual, type WeighEvent } from '../core/weighRitual';
import { FogRitual, type FogEvent } from '../core/fogRitual';
import { KilnRitual, type KilnEvent } from '../core/kilnRitual';
import { MarbleRitual, type MarbleEvent } from '../core/marbleRitual';
import { TrailRitual, type TrailEvent } from '../core/trailRitual';
import { TrunkRitual, type TrunkEvent } from '../core/trunkRitual';
import { RootRitual, type RootEvent } from '../core/rootRitual';
import { AshRitual, type AshArea, type AshEvent } from '../core/ashRitual';
import { RollRitual, type RollArea, type RollEvent } from '../core/rollRitual';
import { GrainRitual, type GrainEvent } from '../core/grainRitual';
import { SprayRitual, type SprayEvent } from '../core/sprayRitual';
import { BellRitual, type BellEvent } from '../core/bellRitual';
import { UnwindRitual, type UnwindEvent } from '../core/unwindRitual';
import { DrumRitual, type DrumEvent } from '../core/drumRitual';
import { WardRitual, type WardEvent } from '../core/wardRitual';
import { PeekRitual, type PeekEvent } from '../core/peekRitual';
import { KnockRitual, type KnockEvent } from '../core/knockRitual';
import { PairRitual, type PairEvent } from '../core/pairRitual';
import { LiarRitual, type LiarEvent } from '../core/liarRitual';
import { LidRitual, type LidEvent } from '../core/lidRitual';
import { MoonRitual, type MoonEvent } from '../core/moonRitual';
import { SnareRitual, type SnareEvent } from '../core/snareRitual';
import { FacesRitual, type FacesEvent } from '../core/facesRitual';
import { TowRitual, type TowEvent } from '../core/towRitual';
import type { Rite, RiteEvent } from '../core/rites';
import { LampRitual, type LampArea, type LampEvent } from '../core/lampRitual';
import { TowerRitual, type TowerEvent } from '../core/towerRitual';
import { WindRitual, type WindEvent } from '../core/windRitual';
import { easeAt, eased } from '../core/ramp';
import { ShadowRitual, type RitualEvent } from '../core/ritual';
import { RoosterRitual, type RoosterEvent } from '../core/roosterRitual';
import { GRAB_DAMAGE, Thralls } from '../core/thralls';
import { canCall, tire } from '../core/staff';
import { consume, progressOf, type GameState } from '../core/state';
import { SunRitual, type SunEvent } from '../core/sunRitual';
import { levelOf, statsAt } from '../core/stats';
import type { Difficulty, ItemId, StaffId, Stats, TalismanId, Vec2 } from '../core/types';
import { caseById } from '../data/cases';
import { ENEMIES } from '../data/enemies';
import { STAFF } from '../data/staff';

export type FightPhase = 'combat' | 'ritual' | 'won' | 'lost';
type Area = { minX: number; maxX: number; minZ: number; maxZ: number };
export interface FightOptions {
  caseId: number; stats: Stats; difficulty: Difficulty; lamps: Vec2[];
  /** Vùng vệt nắng trôi qua; có thì nghi thức là phơi nắng thay cho tách bóng. */
  sun?: { center: Vec2; spread: Vec2 };
  /** Chỗ đứng trước tượng: có thì nghi thức là thả gà mổ tượng. */
  statue?: { front: Vec2; spread: Vec2 };
  /** Các chỗ rắn con nấp. */
  hunt?: { spots: Vec2[] };
  /** Chỗ Lộ Lộ nằm, chỗ đặt hũ và vùng hồn trôi. */
  herd?: { body: Vec2; urn: Vec2; box: Area };
  /** Chân tường tiểu quỷ bò quanh. */
  mirror?: { box: Area };
  /** Đao cắm giữa vòng tro, bốn gương quanh nó. */
  blade?: { center: Vec2; mirrors: Vec2[] };
  /** Bức tranh, ba cây nến và vùng khói. */
  souls?: { gate: Vec2; candles: Vec2[]; box: Area };
  /** Những lối cái đầu có thể thoát. */
  head?: { exits: Vec2[]; box: Area };
  /** Cỗ quan tài nhỏ, những chỗ búp bê chui ra. */
  nails?: { coffin: Vec2; posts: Vec2[] };
  /** Bốn khối đá trấn và mặt nước. */
  tide?: { stones: Vec2[]; box: Area };
  /** Chỗ lươn ngóc lên trước từng lồng. */
  salt?: { spots: Vec2[] };
  /** Bốn cái máy niệm linh nhảy qua lại và chỗ đứng trước cửa. */
  calls?: { devices: Vec2[]; door: Vec2 };
  /** Người bị nhắm, các gầm xe, bờ sông. */
  skin?: { victim: Vec2; holes: Vec2[]; river: Vec2 };
  /** Chỗ đứng mở lồng, chỗ con đầu đàn, vùng bầy chó lượn. */
  pack?: { cages: Vec2[]; center: Vec2; box: Area };
  /** Tám chùm tóc quanh tường và chỗ cái kén. */
  hair?: { strands: Vec2[]; center: Vec2 };
  /** Bàn bạc và ba chiếc chiếu trước ba cái bát. */
  dice?: { table: Vec2; mats: Vec2[] };
  /** Giữa bến câu và chỗ con cá bị kéo lên. */
  fish?: { shore: Vec2; landing: Vec2 };
  /** Chỗ lạy trước tượng và chỗ bệ tượng. */
  bow?: { front: Vec2; statue: Vec2 };
  /** Bốn lối lửa tràn ra cửa. */
  vigil?: { lanes: Vec2[] };
  /** Bếp than, bể nước và những chỗ khối thịt rơi ra. */
  ember?: { fire: Vec2; tub: Vec2; starts: Vec2[] };
  /** Khoảng phòng đôi giày nhảy và tảng đá khóa trên mộ. */
  shoes?: { box: Area; lock: Vec2 };
  /** Giếng và bốn mốc kẻ quét rác mò tới. */
  well?: { center: Vec2; marks: Vec2[] };
  /** Năm khe long khí, các cột đá để nấp, chỗ đứng đánh sừng. */
  wyrm?: { cracks: Vec2[]; pillars: Vec2[]; horn: Vec2 };
  /** Năm nét mực trên nền, vẽ từ điểm đầu tới điểm cuối. */
  ink?: { strokes: Vec2[][] };
  /** Vòng xà nhà mèo chạy, chỗ múc nước, chỗ lão Căn ngồi. */
  ladle?: { track: Vec2[]; vats: Vec2[]; ward: Vec2 };
  /** Xô xương, bể kính, chậu than. */
  feed?: { bucket: Vec2; tank: Vec2; fire: Vec2 };
  /** Chỗ con nhện bị trói. */
  bind?: { center: Vec2 };
  /** Bệ đá đặt giá. */
  trade?: { plinth: Vec2 };
  /** Chỗ rối chui ra, chỗ người bị trù, chỗ rối cái. */
  ruler?: { doors: Vec2[]; ward: Vec2; master: Vec2 };
  /** Các mảng tường để gõ, khe gián chui trốn, lồng gà. */
  jar?: { panels: Vec2[]; cracks: Vec2[]; cage: Vec2 };
  /** Chỗ cắm hương trước đầu xe, các phía khói tràn tới. */
  smoke?: { center: Vec2; gates: Vec2[] };
  /** Các cọc buộc chỉ đỏ. */
  knots?: { pegs: Vec2[] };
  /** Sáu miệng hang, chỗ lão chuột dâng đèn, chỗ cái bóng bò ra. */
  holes?: { holes: Vec2[]; beg: Vec2; from: Vec2 };
  /** Các chỗ dơi yêu đậu; chỗ Hoa Tỷ đứng và năm nắp quan tài; năm ghế cắt tóc; ba lò và đống củi. */
  glass?: { perches: Vec2[] };
  weigh?: { pig: Vec2; lids: Vec2[] };
  fog?: { chairs: Vec2[] };
  kiln?: { kilns: Vec2[]; wood: Vec2 };
  /** Ba xô thép treo và chỗ viện trưởng đứng; năm trận nhãn; bảy rương và giữa sảnh; ba gốc dưa và ổ chó. */
  marbles?: { buckets: Vec2[]; from: Vec2; box: Area };
  trail?: { eyes: Vec2[] };
  trunks?: { chests: Vec2[]; center: Vec2 };
  roots?: { plants: Vec2[]; dog: Vec2 };
  /** Đường gà trống dắt hồn đi. */
  wind?: { road: Vec2[] };
  /** Chỗ để năm tầng tháp (to trước), nền tháp, và chỗ con chạch chui ra. */
  tower?: { stones: Vec2[]; base: Vec2; from: Vec2 };
  /** Chỗ nữ quỷ bò ra, khoảng sàn nó bò được, và lư hương lấy tro. */
  ash?: { from: Vec2; box: AshArea; urn: Vec2 };
  /** Cái vại, bảy con cổ, chỗ Tố Tố đứng, và khoảng sân vại lăn được. */
  roll?: { jar: Vec2; gu: Vec2[]; goal: Vec2; box: RollArea };
  grain?: { ghosts: Vec2[]; cart: Vec2 };
  spray?: { holes: Vec2[]; trunk: Vec2 };
  bell?: { bodies: Vec2[]; drawers: Vec2[] };
  unwind?: { trunks: Vec2[] };
  drum?: boolean;
  ward?: { body: Vec2 };
  peek?: { pigs: Vec2[] };
  knock?: { doors: Vec2[] };
  pair?: { body: Vec2 };
  liar?: { spots: Vec2[] };
  lid?: { coffins: Vec2[] };
  moon?: { roots: Vec2[] };
  snare?: { from: Vec2; nets: Vec2[] };
  faces?: { stands: Vec2[] };
  tow?: { path: Vec2[] };
  lamp?: { box: LampArea };
  /** Nghi thức của các vụ từ 63: cảnh tự dựng, trận chỉ việc bước. */
  rite?: (rng: () => number, player: Vec2) => Rite;
  posts?: Vec2[];
  arena?: Arena;
  /** Các miệng cống nữ quỷ chui lên. */
  drains?: Vec2[];
  /** Vại nước ngải rửa được chỗ ngứa lúc đánh nhau. */
  wash?: Vec2[];
  /** Cột đá nấp được lúc đánh nhau. */
  cover?: Vec2[];
  /** Đoàn người giấy bước ra từ đâu, từ giai đoạn nào. */
  papers?: { doors: Vec2[]; move: (from: Vec2, d: Vec2) => Vec2; from?: number };
  /** Giữ chỗ tà vật hiện ra nằm trong phòng. */
  place?: (p: Vec2) => Vec2;
  /** Người trong nhà bị mê, đứng sẵn ở đâu lúc vào trận. */
  thralls?: { at: Vec2[]; move: (from: Vec2, d: Vec2) => Vec2 };
  enemyPos: Vec2; rng: () => number;
}
export type FightInput = CombatInput & { capture: boolean; interact: boolean };
export type FightEvent =
  | MarbleEvent | TrailEvent | TrunkEvent | RootEvent | WindEvent | TowerEvent | AshEvent | RollEvent | GrainEvent | SprayEvent | BellEvent | UnwindEvent | DrumEvent | WardEvent | PeekEvent | KnockEvent | PairEvent | LiarEvent | LidEvent | MoonEvent | RiteEvent | SnareEvent | FacesEvent | TowEvent | LampEvent | GlassEvent | WeighEvent | FogEvent | KilnEvent | JarEvent | SmokeEvent | KnotEvent | HoleEvent | FeedEvent | BindEvent | TradeEvent | RulerEvent | WyrmEvent | InkEvent | WaterEvent | BowEvent | VigilEvent | EmberEvent | ShoeEvent | WellEvent
  | NailEvent | TideEvent | SaltEvent | CallEvent | SkinEvent | PackEvent | HairEvent | DiceEvent | FishEvent
  | BladeEvent | CandleEvent | HeadEvent | { type: 'paperGrab'; index: number } | { type: 'paperTorn'; index: number } | { type: 'soulCut'; index: number }
  | HuntEvent | HerdEvent | MirrorEvent | CombatEvent | RitualEvent | SunEvent | RoosterEvent | { type: 'thrallGrab'; index: number } | { type: 'thrallWoken'; index: number } | { type: 'staffCalled'; id: StaffId } | { type: 'captureRefused'; blockers: Blocker[] } | { type: 'ritualStart' };

/** Một trận: đấu pháp, rồi nghi thức thu phục riêng của từng vụ. */
export class CaseFight {
  phase: FightPhase = 'combat';
  ritual: ShadowRitual | null = null;
  sun: SunRitual | null = null;
  rooster: RoosterRitual | null = null;
  hunt: HuntRitual | null = null;
  herd: HerdRitual | null = null;
  mirror: MirrorRitual | null = null;
  blade: BladeRitual | null = null;
  souls: CandleRitual | null = null;
  head: HeadRitual | null = null;
  nails: NailRitual | null = null;
  tide: TideRitual | null = null;
  salt: SaltRitual | null = null;
  calls: CallRitual | null = null;
  skin: SkinRitual | null = null;
  pack: PackRitual | null = null;
  hair: HairRitual | null = null;
  dice: DiceRitual | null = null;
  fish: FishRitual | null = null;
  bow: BowRitual | null = null;
  vigil: VigilRitual | null = null;
  ember: EmberRitual | null = null;
  shoes: ShoeRitual | null = null;
  well: WellRitual | null = null;
  wyrm: WyrmRitual | null = null;
  ink: InkRitual | null = null;
  ladle: WaterRitual | null = null;
  feed: FeedRitual | null = null;
  bind: BindRitual | null = null;
  trade: TradeRitual | null = null;
  ruler: RulerRitual | null = null;
  jar: JarRitual | null = null;
  smoke: SmokeRitual | null = null;
  knots: KnotRitual | null = null;
  holes: HoleRitual | null = null;
  glass: GlassRitual | null = null;
  weigh: WeighRitual | null = null;
  fog: FogRitual | null = null;
  kiln: KilnRitual | null = null;
  marbles: MarbleRitual | null = null;
  trail: TrailRitual | null = null;
  trunks: TrunkRitual | null = null;
  roots: RootRitual | null = null;
  wind: WindRitual | null = null;
  tower: TowerRitual | null = null;
  ash: AshRitual | null = null;
  roll: RollRitual | null = null;
  grain: GrainRitual | null = null;
  spray: SprayRitual | null = null;
  bell: BellRitual | null = null;
  unwind: UnwindRitual | null = null;
  drum: DrumRitual | null = null;
  ward: WardRitual | null = null;
  peek: PeekRitual | null = null;
  knock: KnockRitual | null = null;
  pair: PairRitual | null = null;
  liar: LiarRitual | null = null;
  lid: LidRitual | null = null;
  moon: MoonRitual | null = null;
  snare: SnareRitual | null = null;
  faces: FacesRitual | null = null;
  tow: TowRitual | null = null;
  lamp: LampRitual | null = null;
  rite: Rite | null = null;
  readonly papers: PaperMen | null;
  readonly thralls: Thralls | null;
  private staffCd = new Map<StaffId, number>();
  readonly combat: CombatSim;

  constructor(
    private getState: () => GameState,
    private commit: (s: GameState) => void,
    private opts: FightOptions,
  ) {
    const s = getState();
    this.thralls = opts.thralls ? new Thralls(opts.thralls.at, opts.thralls.move) : null;
    this.papers = opts.papers ? new PaperMen(opts.papers.doors, opts.papers.move, opts.rng) : null;
    this.combat = new CombatSim({
      stats: opts.stats, max: statsAt(levelOf(s.tuVi)), enemy: eased(ENEMIES[caseById(opts.caseId).enemy!], opts.caseId), enemyPos: opts.enemyPos,
      difficulty: opts.difficulty, angry: progressOf(s, opts.caseId).wrong, rng: opts.rng,
      ...(opts.place ? { place: opts.place } : {}), ...(opts.cover ? { cover: opts.cover } : {}), ...(opts.wash ? { wash: opts.wash } : {}), ...(opts.drains ? { drains: opts.drains } : {}), ...(opts.posts ? { posts: opts.posts } : {}), ...(opts.arena ? { arena: opts.arena } : {}),
      count: (id) => {
        const st = getState();
        return id in st.items ? st.items[id as ItemId] : st.talismans[id as TalismanId];
      },
    });
  }

  step(dt: number, input: FightInput): FightEvent[] {
    if (this.phase === 'won' || this.phase === 'lost') return [];
    for (const [k, v] of this.staffCd) this.staffCd.set(k, Math.max(0, v - dt));
    return this.phase === 'ritual' ? this.stepRitual(dt * easeAt(this.opts.caseId).ritual, input) : this.stepCombat(dt, input);
  }

  staffCooldown(id: StaffId): number { return this.staffCd.get(id) ?? 0; }

  /** Gọi nhân viên ra chắn. Trả về lý do nếu không gọi được. */
  callStaff(id: StaffId, at: Vec2): FightEvent {
    const no = (reason: string): FightEvent => ({ type: 'refused', reason });
    if (this.phase !== 'combat') return no('Nghi thức này phải tự tay làm.');
    if (this.staffCooldown(id) > 0) return no(`${STAFF[id].name} đang lấy lại sức`);
    if (!canCall(this.getState(), id)) return no(`${STAFF[id].name} kiệt sức rồi, để qua đêm sau`);
    this.commit(tire(this.getState(), id));
    this.staffCd.set(id, STAFF[id].cooldown);
    const { bark } = STAFF[id];
    if (bark) this.combat.bark(bark);
    else this.combat.guard = { pos: { ...at }, left: STAFF[id].seconds };
    return { type: 'staffCalled', id };
  }

  private stepCombat(dt: number, input: FightInput): FightEvent[] {
    const { caseId } = this.opts;
    this.combat.setAngry(progressOf(this.getState(), caseId).wrong);
    const charmed = this.combat.charm > 0 || this.combat.latched > 0;
    const out: FightEvent[] = [...this.combat.step(dt, { ...input, bite: input.capture })];
    const th = this.thralls;
    if (th) {
      for (const index of th.step(dt, input.playerPos)) if (this.combat.hurt(GRAB_DAMAGE)) out.push({ type: 'thrallGrab', index });
    }
    const pm = this.combat.phase >= (this.opts.papers?.from ?? 0) ? this.papers : null;
    if (pm) for (const index of pm.step(dt, input.playerPos)) if (this.combat.hurt(PAPER_DAMAGE)) out.push({ type: 'paperGrab', index });
    for (const e of [...out]) {
      const cut = pm && e.type === 'swing' ? pm.strike(input.playerPos, input.facing) : null;
      if (cut) {
        out.push({ type: cut.real ? 'soulCut' : 'paperTorn', index: cut.index });
        if (cut.real) {
          this.combat.stats.tamTri = Math.max(0, this.combat.stats.tamTri - WRONG_MIND);
          this.combat.satKhi = Math.min(this.combat.satKhiMax, this.combat.satKhi + WRONG_HEAL);
        }
      }
      if (th && e.type === 'swing') for (const index of th.strike(input.playerPos, input.facing)) out.push({ type: 'thrallWoken', index });
      if (th && e.type === 'charmed') th.enchant();
      if (e.type === 'itemUsed') this.commit(consume(this.getState(), 'item', e.id));
      if (e.type === 'talismanUsed') this.commit(consume(this.getState(), 'talisman', e.id));
      if (e.type === 'playerDown') { this.phase = 'lost'; return out; }
    }
    if (input.capture && !charmed) {
      const blockers = captureBlockers(this.getState(), caseId, this.combat.satKhi / this.combat.satKhiMax);
      if (blockers.length) out.push({ type: 'captureRefused', blockers });
      else {
        this.phase = 'ritual';
        this.combat.casting = null;
        this.combat.telegraph = null;
        this.combat.guard = null;
        this.combat.charm = 0;
        this.combat.pinched = 0;
        this.combat.burden = 0;
        this.combat.sweep();
        this.combat.hidden = 0;
        this.papers?.clear();
        const { hunt, herd, mirror, blade, souls, head, nails, tide, salt, calls, skin, pack, hair, dice, fish, bow, vigil, ember, shoes, well, wyrm, ink, ladle, feed, bind, trade, ruler, jar, smoke, knots, holes, glass, weigh, fog, kiln, marbles, trail, trunks, roots, wind, tower, ash, roll, grain, spray, bell, unwind, drum, ward, peek, knock, pair, liar, lid, moon, snare, faces, tow, lamp } = this.opts;
        if (nails) this.nails = new NailRitual(nails.coffin, nails.posts, this.opts.rng);
        else if (tide) this.tide = new TideRitual(tide.stones, tide.box, this.opts.rng);
        else if (salt) this.salt = new SaltRitual(salt.spots, this.opts.rng);
        else if (calls) this.calls = new CallRitual(calls.devices, calls.door, this.opts.rng);
        else if (skin) this.skin = new SkinRitual(skin.victim, skin.holes, skin.river, this.opts.rng);
        else if (pack) this.pack = new PackRitual(pack.cages, pack.center, pack.box, this.opts.rng);
        else if (hair) this.hair = new HairRitual(hair.strands, hair.center, this.opts.rng);
        else if (dice) this.dice = new DiceRitual(dice.table, dice.mats, this.opts.rng);
        else if (fish) this.fish = new FishRitual(fish.shore, fish.landing, this.opts.rng);
        else if (bow) this.bow = new BowRitual(bow.front, bow.statue, this.opts.rng);
        else if (vigil) this.vigil = new VigilRitual(vigil.lanes, this.opts.rng);
        else if (ember) this.ember = new EmberRitual(ember.fire, ember.tub, ember.starts, this.opts.rng);
        else if (shoes) this.shoes = new ShoeRitual(shoes.box, shoes.lock, this.opts.rng);
        else if (well) this.well = new WellRitual(well.center, well.marks, this.opts.rng);
        else if (wyrm) this.wyrm = new WyrmRitual(wyrm.cracks, wyrm.pillars, wyrm.horn, this.opts.rng);
        else if (ink) this.ink = new InkRitual(ink.strokes, this.opts.rng);
        else if (ladle) this.ladle = new WaterRitual(ladle.track, ladle.vats, ladle.ward, this.opts.rng);
        else if (feed) this.feed = new FeedRitual(feed.bucket, feed.tank, feed.fire, this.opts.rng);
        else if (bind) this.bind = new BindRitual(bind.center, this.opts.rng);
        else if (trade) this.trade = new TradeRitual(trade.plinth, this.opts.rng);
        else if (ruler) this.ruler = new RulerRitual(ruler.doors, ruler.ward, ruler.master, this.opts.rng);
        else if (jar) this.jar = new JarRitual(jar.panels, jar.cracks, jar.cage, this.opts.rng);
        else if (smoke) this.smoke = new SmokeRitual(smoke.center, smoke.gates, this.opts.rng);
        else if (knots) this.knots = new KnotRitual(knots.pegs, this.opts.rng);
        else if (holes) this.holes = new HoleRitual(holes.holes, holes.beg, holes.from, this.opts.rng);
        else if (glass) this.glass = new GlassRitual(glass.perches, this.opts.rng);
        else if (weigh) this.weigh = new WeighRitual(weigh.pig, weigh.lids, this.opts.rng);
        else if (fog) this.fog = new FogRitual(fog.chairs, this.opts.rng);
        else if (kiln) this.kiln = new KilnRitual(kiln.kilns, kiln.wood, this.opts.rng);
        else if (marbles) this.marbles = new MarbleRitual(marbles.buckets, marbles.from, marbles.box, this.opts.rng);
        else if (trail) this.trail = new TrailRitual(trail.eyes, this.opts.rng);
        else if (trunks) this.trunks = new TrunkRitual(trunks.chests, trunks.center, this.opts.rng);
        else if (roots) this.roots = new RootRitual(roots.plants, roots.dog, this.opts.rng);
        else if (wind) this.wind = new WindRitual(wind.road, this.opts.rng);
        else if (tower) this.tower = new TowerRitual(tower.stones, tower.base, tower.from, this.opts.rng);
        else if (ash) this.ash = new AshRitual(ash.from, ash.box, ash.urn, this.opts.rng);
        else if (roll) this.roll = new RollRitual(roll.jar, roll.gu, roll.goal, roll.box, this.opts.rng);
        else if (grain) this.grain = new GrainRitual(grain.ghosts, grain.cart, this.opts.rng);
        else if (spray) this.spray = new SprayRitual(spray.holes, spray.trunk, this.opts.rng);
        else if (bell) this.bell = new BellRitual(bell.bodies, bell.drawers, this.opts.rng);
        else if (unwind) this.unwind = new UnwindRitual(unwind.trunks, this.opts.rng);
        else if (drum) this.drum = new DrumRitual(this.opts.rng);
        else if (ward) this.ward = new WardRitual(ward.body, this.opts.rng);
        else if (peek) this.peek = new PeekRitual(peek.pigs, this.opts.rng);
        else if (knock) this.knock = new KnockRitual(knock.doors, this.opts.rng);
        else if (pair) this.pair = new PairRitual(pair.body, this.opts.rng);
        else if (liar) this.liar = new LiarRitual(liar.spots, this.opts.rng);
        else if (lid) this.lid = new LidRitual(lid.coffins, this.opts.rng);
        else if (moon) this.moon = new MoonRitual(moon.roots, this.opts.rng);
        else if (snare) this.snare = new SnareRitual(snare.from, snare.nets);
        else if (faces) this.faces = new FacesRitual(faces.stands, this.opts.rng);
        else if (tow) this.tow = new TowRitual(tow.path, this.opts.rng);
        else if (this.opts.rite) this.rite = this.opts.rite(this.opts.rng, { ...input.playerPos });
        else if (lamp) this.lamp = new LampRitual(lamp.box, this.opts.rng, input.playerPos);
        else if (blade) this.blade = new BladeRitual(blade.center, blade.mirrors, this.opts.rng);
        else if (souls) this.souls = new CandleRitual(souls.gate, souls.candles, souls.box, this.opts.rng);
        else if (head) this.head = new HeadRitual(head.exits, head.box, this.opts.rng);
        else if (hunt) this.hunt = new HuntRitual(hunt.spots, this.opts.rng);
        else if (herd) this.herd = new HerdRitual(herd.body, herd.urn, herd.box);
        else if (mirror) this.mirror = new MirrorRitual(mirror.box, this.opts.rng);
        else if (this.opts.statue) this.rooster = new RoosterRitual(this.opts.statue.front, this.opts.statue.spread, this.opts.rng);
        else if (this.opts.sun) this.sun = new SunRitual(this.opts.sun.center, this.opts.sun.spread);
        else this.ritual = new ShadowRitual(this.opts.lamps);
        out.push({ type: 'ritualStart' });
      }
    }
    return out;
  }

  private stepRitual(dt: number, input: FightInput): FightEvent[] {
    const own = this.rooster ?? this.hunt ?? this.herd ?? this.mirror ?? this.blade ?? this.souls ?? this.head ?? this.nails ?? this.tide ?? this.salt ?? this.calls ?? this.skin ?? this.pack ?? this.hair ?? this.dice ?? this.fish ?? this.bow ?? this.vigil ?? this.ember ?? this.shoes ?? this.well ?? this.wyrm ?? this.ink ?? this.ladle ?? this.feed ?? this.bind ?? this.trade ?? this.ruler ?? this.jar ?? this.smoke ?? this.knots ?? this.holes ?? this.glass ?? this.weigh ?? this.fog ?? this.kiln ?? this.marbles ?? this.trail ?? this.trunks ?? this.roots ?? this.wind ?? this.tower ?? this.ash ?? this.roll ?? this.grain ?? this.spray ?? this.bell ?? this.unwind ?? this.drum ?? this.ward ?? this.peek ?? this.knock ?? this.pair ?? this.liar ?? this.lid ?? this.moon ?? this.snare ?? this.faces ?? this.tow ?? this.lamp ?? this.rite;
    if (own || this.sun) {
      const es: FightEvent[] = own
        ? own.step(dt, { player: input.playerPos, facing: input.facing, interact: input.interact, attack: input.attack, capture: input.capture })
        : this.sun!.step(dt, input.playerPos);
      for (const e of es) {
        if (e.type === 'success') {
          const { item, qty } = caseById(this.opts.caseId).key!;
          for (let i = 0; i < qty; i++) this.commit(consume(this.getState(), 'item', item));
          this.phase = 'won';
        }
        if (e.type === 'fail') this.breakRitual();
      }
      return es;
    }
    const out = this.ritual!.step(dt, {
      playerPos: input.playerPos, light: input.interact,
      throwRice: input.capture || input.item === 'gao-nep', rice: this.getState().items['gao-nep'],
    });
    for (const e of out) {
      if (e.type === 'shadowSealed') this.commit(consume(this.getState(), 'item', 'gao-nep'));
      if (e.type === 'success') this.phase = 'won';
      if (e.type === 'fail') this.breakRitual();
    }
    return out;
  }

  private breakRitual(): void {
    this.phase = 'combat';
    this.ritual = null;
    this.sun = null;
    this.rooster = this.hunt = this.herd = this.mirror = this.blade = this.souls = this.head = this.nails = this.tide = this.salt = this.calls = this.skin = this.pack = this.hair = this.dice = this.fish = this.bow = this.vigil = this.ember = this.shoes = this.well = this.wyrm = this.ink = this.ladle = this.feed = this.bind = this.trade = this.ruler = this.jar = this.smoke = this.knots = this.holes = this.glass = this.weigh = this.fog = this.kiln = this.marbles = this.trail = this.trunks = this.roots = this.wind = this.tower = this.ash = this.roll = this.grain = this.spray = this.bell = this.unwind = this.drum = this.ward = this.peek = this.knock = this.pair = this.liar = this.lid = this.moon = this.snare = this.faces = this.tow = this.lamp = this.rite = null;
    this.combat.restoreSatKhi(0.4);
  }
}
