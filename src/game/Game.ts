import * as THREE from 'three';
import { AudioEngine } from '../audio/engine';
import { tensionFor, type SfxName } from '../audio/themes';
import { addClue, canGuess, CAPTURE_RATIO, type Blocker } from '../core/investigation';
import { LIGHT_RANGE, THROW_RANGE } from '../core/ritual';
import { loadGame, saveGame, type KeyValueStore } from '../core/save';
import { loadSettings, saveSettings, type Settings } from '../core/settings';
import { BITE_COST, Lure } from '../core/lure';
import { PICK_RANGE, PLACE_RANGE, VENOM_RADIUS, VENOM_WARN } from '../core/roosterRitual';
import { rest } from '../core/staff';
import { HALF_ANGLE, SIGHT, Watch } from '../core/stealth';
import { HAND_RADIUS, HAND_WARN, SUN_NEED } from '../core/sunRitual';
import { consume, newGame, progressOf, type GameState } from '../core/state';
import { levelOf, payMana, statsAt } from '../core/stats';
import { dist, type ItemId, type StaffId, type Stats, type TalismanId, type Vec2 } from '../core/types';
import { HE_LIST } from '../core/affinity';
import { caseById } from '../data/cases';
import { ENEMIES } from '../data/enemies';
import { ITEMS } from '../data/items';
import { RELICS } from '../data/relics';
import { STAFF, STAFF_IDS } from '../data/staff';
import { TALISMANS, TALISMAN_IDS } from '../data/talismans';
import { ROI_LIEU } from '../data/weapons';
import { fightHint } from '../core/guide';
import { FollowCamera, wrapAngle } from '../engine/camera';
import { inBox, moveCircle, type Box } from '../engine/collision';
import { Input, keyName } from '../engine/input';
import { FixedLoop } from '../engine/loop';
import { View } from '../engine/view';
import { Hud, type HudView, type Slot } from '../ui/hud';
import * as screens from '../ui/screens';
import type { Screen } from '../ui/screens';
import { createGhost, createHuman, createHungryGhost, type Actor, type ActorState, type Ghost, type Outfit } from '../world/actors';
import { createShadowFan, Effects } from '../world/effects';
import { createHoangGiac } from '../world/hoangGiac';
import type { CaseWorld, Interactable, World } from '../world/kit';
import { createSerpentBuddha } from '../world/serpent';
import { createShop, type Shop } from '../world/shop';
import { createTaDaoHouse } from '../world/taDaoHouse';
import { createToGia } from '../world/toGia';
import { CaseFight, type FightEvent } from './caseFight';
import { resolveFight } from './flow';

export type Mode = 'title' | 'shop' | 'case' | 'result';
const RADIUS = 0.35;
const WALK = 3;
const RUN = 5.5;
const DASH = 7;
const OUTRO = 3.6;
const KEY_POWER = 46;

const BLOCKER_TEXT: Record<Blocker, string> = {
  'chua-nhan-dien': 'Chưa biết nó là gì. Mở sổ tay (Tab).',
  // Cửa phòng ngủ đã đóng, nên lời nhắc phải chỉ đúng đường ra.
  'thieu-cap': 'Tu vi chưa đủ. Cần cấp {n}.',
  'thieu-mon': 'Còn thiếu {need}. Rút lui (Esc). {where} hoặc mua ở quầy.',
  'sat-khi-con-cao': 'Sát khí còn mạnh. Đánh tiếp.',
};

/** Mỗi vụ một cảnh. */
const WORLDS: Record<number, () => CaseWorld> = { 1: createTaDaoHouse, 2: createHoangGiac, 3: createToGia };

/** Khách tìm tới tiệm sau mỗi vụ, mỗi người một lần. */
const VISITS: { after: number; seen: string; who: Outfit; lines: { who: string; say: string }[]; hint: string }[] = [
  { after: 1, seen: 'khach-ho-tu', who: 'ho-tu', lines: screens.INTRO_HO_TU, hint: 'Vụ 2 ở tranh cuộn. Mua lông gà trống ở quầy nếu muốn chắc tay.' },
  { after: 2, seen: 'khach-luu-phu-quy', who: 'luu-phu-quy', lines: screens.INTRO_LUU, hint: 'Vụ 3 ở tranh cuộn. Nến trắng khắc sâu bọ rắn rết, mua thêm ở quầy.' },
];

interface Npc { id: string; actor: Actor; pos: Vec2; yaw: number; state: ActorState; cone: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> | null; casters: THREE.Object3D[]; cast: boolean }
interface Player { actor: Actor; pos: Vec2; yaw: number; state: ActorState; hold: number; dash: Vec2; dashLeft: number; dashCd: number; step: number; light: THREE.PointLight; key: THREE.SpotLight }

const LAMP_STATE = { off: 'chưa thắp', lit: 'ném gạo!', sealed: 'đã khóa' } as const;
const lampText = (lamps: { state: keyof typeof LAMP_STATE; window: number }[], time: number): string =>
  `Nghi thức tách bóng: ${Math.ceil(time)} giây\n${lamps.map((l, i) => `Đèn ${i + 1}: ${LAMP_STATE[l.state]}${l.state === 'lit' ? ` ${Math.ceil(l.window)}` : ''}`).join('   ')}`;

export class Game {
  mode: Mode = 'title';
  state: GameState;
  settings: Settings;
  hasSave: boolean;
  readonly input: Input;
  readonly audio = new AudioEngine();
  readonly hud = new Hud();
  readonly view: View;
  readonly loop: FixedLoop;

  private stack: Screen[] = [];
  private screenBox = document.createElement('div');
  private world!: World;
  private shop: Shop | null = null;
  private house: CaseWorld | null = null;
  private player!: Player;
  private fx!: Effects;
  private cam: FollowCamera;
  /** Người đang nói trong hội thoại; máy quay cận mặt người này. */
  speaker: string | null = null;
  private guest: { actor: Actor; fan: ReturnType<typeof createShadowFan> | null; leaving: boolean } | null = null;

  private npcs: Npc[] = [];
  private lure: Lure | null = null;
  private watch: Watch | null = null;
  private warned = false;
  /** Hổ Tử lúc lao ra chắn trong trận. */
  private helper: Actor | null = null;

  private caseId = 1;
  private stats: Stats = statsAt(1);
  private fight: CaseFight | null = null;
  private ghost: Ghost | null = null;
  private lockOn = true;
  private amNhan = false;
  private talisman: TalismanId = 'tru-ta';
  private whisper = { next: 25, left: 0, yaw: 0 };
  private outro = -1;
  private presence = 0;
  private outcome: { firstTime: boolean; levels: [number, number] } | null = null;
  private time = 0;
  private saveWarned = false;

  constructor(root: HTMLElement, private store: KeyValueStore) {
    this.settings = loadSettings(store);
    const loaded = loadGame(store);
    this.state = loaded.state;
    this.hasSave = loaded.status === 'ok';
    this.input = new Input(this.settings.bindings);
    this.input.attach(window);
    this.view = new View(root, this.settings.quality);
    this.cam = new FollowCamera(this.view.camera);
    this.screenBox.className = 'screens';
    root.append(this.hud.root, this.screenBox);
    this.applySettings();
    this.loop = new FixedLoop((dt) => this.step(dt), () => this.render());
    addEventListener('blur', () => this.autoPause());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.autoPause(); });
    this.startTitle(false);
    if (loaded.status === 'corrupt') this.open(screens.message(this, 'Bản lưu bị hỏng', 'Đã cất bản cũ và bắt đầu lại.'));
    if (loaded.status === 'unavailable') { this.saveWarned = true; this.open(screens.message(this, 'Không lưu được', 'Trình duyệt không cho lưu. Tiến trình sẽ mất khi đóng trang.')); }
  }

  get paused(): boolean { return this.stack.some((s) => s.pauses !== false); }

  /* ---------- Màn hình phủ ---------- */

  open(s: Screen): void { this.stack.push(s); this.syncScreens(); }
  close(): void { this.stack.pop(); this.syncScreens(); }
  replace(s: Screen): void { this.stack.pop(); this.open(s); }
  private clearScreens(): void { this.stack = []; this.syncScreens(); }
  private syncScreens(): void {
    const top = this.stack.at(-1);
    this.screenBox.replaceChildren(...(top ? [top.root] : []));
  }

  private autoPause(): void {
    if ((this.mode === 'shop' || this.mode === 'case') && !this.paused && this.outro < 0) this.open(screens.pauseMenu(this));
    this.audio.setPaused(this.paused);
  }

  commit(s: GameState): void {
    this.state = s;
    this.hasSave = true;
    if (!saveGame(this.store, s) && !this.saveWarned) {
      this.saveWarned = true;
      this.hud.toast('Không lưu được. Tiến trình sẽ mất khi đóng trang.', 'bad');
    }
  }

  setSettings(s: Settings): void {
    const quality = s.quality !== this.settings.quality;
    this.settings = s;
    saveSettings(this.store, s);
    this.applySettings();
    if (quality && this.player) this.player.key.castShadow = s.quality === 'cao';
  }
  private applySettings(): void {
    const s = this.settings;
    this.input.setBindings(s.bindings);
    this.audio.setVolume(s.volume);
    this.audio.setReduceScare(s.reduceJumpScare);
    this.view.reduceFlash = s.reduceFlash;
    this.view.setQuality(s.quality);
  }

  /* ---------- Chuyển cảnh ---------- */

  startTitle(skipGate: boolean): void {
    this.enterWorld(createShop());
    this.mode = 'title';
    this.clearScreens();
    this.open(skipGate ? screens.mainMenu(this) : screens.titleGate(this));
    this.audio.setTheme('tiem');
  }

  startNew(): void {
    this.commit(newGame());
    this.startShop();
    this.player.pos = { x: -1.5, z: 0.9 };
    this.receive('ta-dao', screens.INTRO, () => this.hud.toast('Mua đồ ở quầy, rồi chọn vụ ở tranh cuộn bên trái.', 'good'));
    this.open(screens.message(this, 'Thư ông nội', screens.LETTER));
  }

  /** Khách bước vào tiệm, kể chuyện rồi ra về. */
  private receive(who: Outfit, lines: { who: string; say: string }[], then: () => void): void {
    const actor = createHuman(who);
    const fan = who === 'ta-dao' ? createShadowFan(12) : null;
    const { x, z } = this.shop!.taDaoSpot;
    actor.object.position.set(x, 0, z);
    fan?.object.position.set(x, 0, z);
    actor.object.rotation.y = Math.atan2(this.player.pos.x - x, this.player.pos.z - z);
    this.player.yaw = actor.object.rotation.y + Math.PI;
    this.cam.snap(this.player.yaw + 0.45);
    this.world.scene.add(actor.object);
    if (fan) this.world.scene.add(fan.object);
    this.guest = { actor, fan, leaving: false };
    this.open(screens.dialogue(this, lines, () => { if (this.guest) this.guest.leaving = true; then(); }));
  }

  startShop(): void {
    this.shop = createShop();
    this.enterWorld(this.shop);
    this.mode = 'shop';
    this.clearScreens();
    this.refreshShop();
    this.audio.setTheme('tiem');
    const v = VISITS.find((x) => progressOf(this.state, x.after).cleared && !progressOf(this.state, x.after + 1).cleared && !this.state.seen.includes(x.seen));
    if (v) {
      this.player.pos = { x: -1.5, z: 0.9 };
      this.receive(v.who, v.lines, () => {
        this.commit({ ...this.state, seen: [...this.state.seen, v.seen] });
        this.hud.toast(v.hint, 'good');
      });
    }
  }
  refreshShop(): void { this.shop?.setRelicShown(this.state.relics.length > 0); }

  startCase(caseId: number): void {
    this.caseId = caseId;
    this.commit({ ...rest(this.state), night: this.state.night + 1 });
    this.house = (WORLDS[caseId] ?? createTaDaoHouse)();
    this.enterWorld(this.house);
    this.mode = 'case';
    this.clearScreens();
    this.stats = statsAt(levelOf(this.state.tuVi));
    this.lockOn = true;
    this.whisper = { next: 25, left: 0, yaw: 0 };
    this.outro = -1;
    this.outcome = null;
    for (const c of progressOf(this.state, caseId).clues) this.house.setFound(c);
    this.audio.setTheme(this.house.theme);
    this.hud.toast(this.house.intro);
    this.settle(this.house);
  }

  leaveCase(msg: string): void {
    this.startShop();
    this.hud.toast(msg);
  }

  /** Đưa dân làng và người quen vào cảnh. */
  private settle(h: CaseWorld): void {
    const add = (id: string, outfit: Outfit, pos: Vec2, yaw: number, state: ActorState, cone: Npc['cone']) => {
      const actor = createHuman(outfit);
      h.scene.add(actor.object);
      if (cone) h.scene.add(cone);
      const casters: THREE.Object3D[] = [];
      actor.object.traverse((o) => { if (o.castShadow) casters.push(o); });
      this.npcs.push({ id, actor, pos, yaw, state, cone, casters, cast: true });
    };
    for (const p of h.people) add(p.id, p.outfit, p.pos, p.yaw, p.tied ? 'tied' : 'idle', null);
    if (h.lure) this.lure = new Lure(h.lair, h.arena);
    if (!h.patrols.length) return;
    const tall = h.walls.filter((b) => !b.low);
    this.watch = new Watch(h.patrols, (a, b) => {
      const n = Math.ceil(dist(a, b) / 0.2);
      for (let i = 1; i < n; i++) if (tall.some((t) => inBox({ x: a.x + ((b.x - a.x) * i) / n, z: a.z + ((b.z - a.z) * i) / n }, t))) return true;
      return false;
    });
    this.watch.people.forEach((w, i) => {
      const g = new THREE.CircleGeometry(SIGHT, 22, -Math.PI / 2 - HALF_ANGLE, HALF_ANGLE * 2);
      g.rotateX(-Math.PI / 2);
      const cone = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffb04a, transparent: true, opacity: 0.1, depthWrite: false }));
      cone.position.y = 0.045;
      add(`tuan-${i}`, 'dan-lang', w.pos, w.yaw, 'walk', cone);
    });
  }

  private stepNpcs(dt: number, active: boolean): void {
    const w = this.watch;
    const p = this.player;
    if (w && active && !this.fight) {
      const running = p.state === 'run' || p.dashLeft > 0;
      if (w.step(dt, p.pos, running)) { this.caught(); return; }
      if (w.alert > 0.2 && !this.warned) { this.warned = true; this.audio.sfx('bi-lo'); }
      if (w.alert <= 0) this.warned = false;
    }
    const thralls = this.fight?.phase === 'combat' ? this.fight.thralls : null;
    const bound = this.house!.people.filter((x) => x.thrall);
    for (const n of this.npcs) {
      const th = thralls?.list[bound.findIndex((x) => x.id === n.id)];
      if (th) { n.pos = th.pos; n.yaw = th.yaw; }
      n.actor.setCharmed?.(!!th && !th.awake);
      const i = n.cone ? Number(n.id.slice(5)) : -1;
      const v = i >= 0 ? w!.people[i]! : null;
      if (v) {
        n.yaw = v.yaw;
        n.cone!.position.set(v.pos.x, 0.045, v.pos.z);
        n.cone!.rotation.y = v.yaw;
        n.cone!.material.color.setHex(v.alert > 0 ? 0xff3a1c : 0xffb04a);
        n.cone!.material.opacity = 0.09 + v.alert * 0.25;
      }
      const o = n.actor.object;
      const away = dist(n.pos, p.pos);
      const near = this.fight ? !!th : away < 22;
      // Đèn chỉ rọi quanh người chơi: ai đứng xa thì bóng không thấy được, khỏi vẽ
      if ((away < 6) !== n.cast) { n.cast = away < 6; for (const c of n.casters) c.castShadow = n.cast; }
      o.visible = near;
      if (n.cone) n.cone.visible = near;
      if (!near) continue;
      o.position.set(n.pos.x, 0, n.pos.z);
      o.rotation.y = n.yaw;
      if (th) { n.actor.animate(dt, { speed: th.moving ? 1.4 : 0, state: th.awake ? (th.moving ? 'walk' : 'idle') : 'guard' }); continue; }
      const moving = !!v?.moving;
      n.actor.animate(dt, { speed: moving ? 1 : 0, state: v ? (moving ? 'walk' : 'idle') : n.state });
      if (this.speaker && this.talkTo === n.id) this.faceShot(n.pos, n.state === 'tied' ? 0.8 : 1.6);
    }
  }
  private talkTo = '';

  private caught(): void {
    this.player.pos = { ...this.house!.spawn };
    this.player.yaw = this.house!.spawnYaw;
    this.cam.snap(this.house!.spawnYaw);
    this.view.blackNow();
    this.stats.tamTri = Math.max(1, this.stats.tamTri - 10);
    this.audio.sfx('goi-sau-lung');
    this.warned = false;
    if (this.amNhan) this.setEye(false);
    this.guide = null;
    this.hud.toast('Dân làng lôi bạn ra cổng. Tâm trí -10. Nấp sau tường khi họ quay mặt lại.', 'bad');
  }

  private enterWorld(w: World): void {
    this.leaveWorld();
    this.world = w;
    this.view.setScene(w.scene);
    this.view.blackNow();
    this.view.fadeTo = 0;
    this.view.warm = this.house === w ? this.house.warm : 1;
    const actor = createHuman('luc-phi');
    const light = new THREE.PointLight(0xffa552, 3.6, 7.5, 1.5);
    const key = new THREE.SpotLight(0xffc18a, KEY_POWER, 13, 0.6, 0.8, 1.5);
    key.castShadow = this.settings.quality === 'cao';
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0015;
    key.shadow.normalBias = 0.03;
    key.shadow.camera.near = 3.5; // bỏ qua xà trần và đà cửa nằm giữa đèn và nhân vật
    w.scene.add(actor.object, light, key, key.target);
    this.player = { actor, pos: { ...w.spawn }, yaw: w.spawnYaw, state: 'idle', hold: 0, dash: { x: 0, z: 0 }, dashLeft: 0, dashCd: 0, step: 0, light, key };
    this.fx = new Effects(w.scene, this.settings.quality, this.house === w ? this.house.dust : 0xb08850);
    this.cam.snap(w.spawnYaw);
  }

  private leaveWorld(): void {
    if (!this.world) return;
    this.fx.dispose();
    this.guest?.actor.dispose();
    this.guest?.fan?.dispose();
    this.guest = null;
    this.npcs.forEach((n) => n.actor.dispose());
    this.npcs = [];
    this.watch = null;
    this.lure = null;
    this.helper?.dispose();
    this.helper = null;
    this.guide = null;
    this.speaker = null;
    this.ghost?.dispose();
    this.ghost = null;
    this.fight = null;
    this.player.actor.dispose();
    this.player.key.dispose();
    this.player.light.dispose();
    this.world.dispose();
    if (this.world === this.house) this.house = null;
    if (this.world === this.shop) this.shop = null;
    this.amNhan = false;
    this.view.room = null;
    this.view.mad = 0;
    this.view.eye = 0;
  }

  /* ---------- Vòng mô phỏng ---------- */

  private step(dt: number): void {
    this.time += dt;
    const top = this.stack.at(-1);
    const wasPaused = this.paused;
    if (top) top.handle(this.input, dt);
    if (!wasPaused && !this.paused) {
      if (this.mode === 'shop') this.stepShop(dt, !top);
      else if (this.mode === 'case') this.stepCase(dt, !top);
    } else if (this.mode === 'title') this.stepTitle(dt);
    this.audio.setPaused(this.paused && this.mode !== 'title');
    this.view.update(dt);
    this.hud.tick(dt);
    this.input.endFrame();
  }

  private stepTitle(dt: number): void {
    this.world.update(dt);
    this.fx.update(dt, { x: 0, z: 1 });
    this.player.actor.object.visible = false;
    this.player.key.position.set(1, 2.8, 2);
    this.player.key.target.position.set(1.5, 0, -2);
    this.player.light.position.set(2.5, 1.6, 0.5);
    const a = Math.sin(this.time * 0.1) * 0.22;
    this.view.camera.position.set(-1.2 + a * 3, 1.75, 3.9);
    this.view.camera.lookAt(0.6 + a, 1.45, -2);
  }

  private stepShop(dt: number, active: boolean): void {
    this.world.update(dt);
    this.movePlayer(dt, active, WALK, null);
    const near = this.nearest();
    if (active) {
      if (this.input.pressed('pause')) this.open(screens.pauseMenu(this));
      else if (this.input.pressed('map')) this.open(screens.worldMap(this));
      else if (this.input.pressed('interact') && near) {
        this.audio.sfx('menu');
        this.open({ quay: screens.counter, ke: screens.shelf, 'ban-bua': screens.desk, 'ban-do': screens.worldMap }[near.id]!(this));
      }
    }
    if (this.guest) this.stepGuest(dt);
  }

  private stepGuest(dt: number): void {
    const { actor, fan, leaving } = this.guest!;
    const p = actor.object.position;
    if (leaving) {
      const to = p.z < 2.6 && Math.abs(p.x) > 0.1 ? { x: 0, z: 2.8 } : { x: 0, z: 8 };
      const d = Math.hypot(to.x - p.x, to.z - p.z) || 1;
      p.x += ((to.x - p.x) / d) * 1.7 * dt;
      p.z += ((to.z - p.z) / d) * 1.7 * dt;
      actor.object.rotation.y = Math.atan2(to.x - p.x, to.z - p.z);
      if (p.z > 7) {
        this.world.scene.remove(actor.object);
        if (fan) this.world.scene.remove(fan.object);
        actor.dispose();
        fan?.dispose();
        this.guest = null;
        return;
      }
    }
    actor.animate(dt, { speed: leaving ? 1.7 : 0, state: leaving ? 'walk' : 'idle' });
    if (fan) {
      fan.object.position.set(p.x, 0, p.z);
      fan.object.rotation.y = actor.object.rotation.y;
      fan.update(this.time);
    }
    if (this.speaker) this.faceShot(p, fan ? 1.49 : 1.6);
  }

  /** Máy cận mặt người nói, qua vai người nghe. */
  private faceShot(guest: Vec2, height: number): void {
    const me = this.player.pos;
    const own = this.speaker === 'Lục Phi';
    const [at, from] = own ? [me, guest] : [guest, me];
    const d = dist(at, from) || 1;
    const f = { x: (from.x - at.x) / d, z: (from.z - at.z) / d };
    const s = own ? -0.42 : 0.42;
    const y = own ? 1.58 : height;
    this.view.camera.position.set(at.x + f.x * 0.8 - f.z * s * 0.75, y, at.z + f.z * 0.8 + f.x * s * 0.75);
    this.view.camera.lookAt(at.x, y - 0.1, at.z);
    // Đèn chân dung: một nguồn dịu, chếch trên cao, để khối mặt nổi rõ
    const { key, light } = this.player;
    key.position.set(at.x + f.x * 1.3 + f.z * s * 2.4, y + 0.75, at.z + f.z * 1.3 - f.x * s * 2.4);
    key.target.position.set(at.x, y - 0.05, at.z);
    key.intensity = 3.4;
    light.intensity = 0.25;
  }

  private stepCase(dt: number, active: boolean): void {
    const house = this.house!;
    house.update(dt);
    if (this.outro >= 0) { this.stepOutro(dt); return; }
    const p = this.player;
    const i = this.input;
    if (active && i.pressed('pause')) { this.open(screens.pauseMenu(this)); return; }
    if (active && i.pressed('bag')) { this.open(screens.notebook(this, this.caseId, !!this.fight)); return; }
    if (active && i.pressed('nextTalisman')) this.cycleTalisman();
    if (active && i.pressed('amNhan')) this.toggleEye();
    if (active) ([0, 1, 2] as const).forEach((k) => { if (i.pressed(`staff${k + 1}` as 'staff1')) this.callStaff(k); });
    this.stepEye(dt);
    if (this.fight) this.stepFight(dt, active);
    else this.stepExplore(dt, active);
    if (this.mode !== 'case' || !this.house) return;
    this.stepNpcs(dt, active);
    this.stepMind(dt);
    const enemyAt = this.ghost ? this.ghost.object.position : house.lair;
    const d = dist(p.pos, enemyAt);
    this.audio.setTension(tensionFor(d));
    house.setDread(this.settings.reduceFlash ? 0 : this.fight ? 0.8 : tensionFor(d) * 0.35);
  }

  private stepExplore(dt: number, active: boolean): void {
    const house = this.house!;
    const i = this.input;
    if (this.stepLure(dt, active)) return;
    const max = statsAt(levelOf(this.state.tuVi));
    if (!this.amNhan) this.stats.phapLuc = Math.min(max.phapLuc, this.stats.phapLuc + dt);
    if (!active) return;
    const near = this.nearest();
    if (i.pressed('interact') && near) this.useSpot(near);
    if (!this.house || this.fight) return;
    if (i.pressed('capture')) this.refuse('Chưa thấy nó đâu. Tìm cách gọi nó ra.');
    if (i.pressed('talisman')) this.exploreTalisman(house);
    ([0, 1, 2] as const).forEach((k) => {
      if (i.pressed(`relic${k + 1}` as 'relic1')) this.refuse('Tà vật chỉ dùng khi đấu pháp.');
      if (!i.pressed(`item${k + 1}` as 'item1')) return;
      const id = this.state.loadout.items[k];
      if (!id) return;
      if (!ITEMS[id].mana) this.refuse(`${ITEMS[id].name} chỉ dùng khi đấu pháp.`);
      else if (this.state.items[id] < 1) this.refuse(`Hết ${ITEMS[id].name}`);
      else if (this.stats.phapLuc >= max.phapLuc) this.refuse('Pháp lực đang đầy.');
      else {
        this.commit(consume(this.state, 'item', id));
        this.stats.phapLuc = Math.min(max.phapLuc, this.stats.phapLuc + ITEMS[id].mana);
        this.audio.sfx('manh-moi');
      }
    });
  }

  /** Hương mê trong Phật đường. Trả về true khi đang mất hồn, không làm gì khác được. */
  private stepLure(dt: number, active: boolean): boolean {
    const l = this.lure;
    const ev = l && active ? l.step(dt, this.player.pos) : null;
    this.movePlayer(dt, active, WALK, null, l && l.charmed > 0 ? l.center : null);
    if (!l) return false;
    if (ev === 'charmed') { this.audio.sfx('goi-sau-lung'); this.view.hurtPulse(0.4); this.hud.toast('Mùi hương ngọt lịm. Chân bạn tự bước về phía tượng.', 'bad'); }
    if (ev === 'taken') { this.taken(); return true; }
    if (!l.charmed) return false;
    if (active && this.input.pressed('capture') && l.bite()) this.spitBlood();
    return true;
  }

  private spitBlood(): void {
    if (!this.fight) this.stats.duongKhi = Math.max(1, this.stats.duongKhi - BITE_COST);
    this.audio.sfx('can-luoi');
    this.view.hurtPulse(0.6);
    const p = this.player;
    this.fx.play('mau-luoi', { x: p.pos.x + Math.sin(p.yaw) * 0.4, z: p.pos.z + Math.cos(p.yaw) * 0.4 });
    this.hud.toast(this.fight ? 'Máu đầu lưỡi phun trúng nó. Nó hở sườn rồi!' : 'Đau điếng, nhưng tỉnh rồi. Còn yên được một lúc.', 'good');
  }

  /** Bị mê tới cùng: quỳ lạy trước tượng tới khi quản gia lôi ra. */
  private taken(): void {
    this.player.pos = { x: 0, z: 1.2 };
    this.player.yaw = 0;
    this.cam.snap(0);
    this.view.blackNow();
    this.stats.tamTri = Math.max(1, this.stats.tamTri - 15);
    if (this.amNhan) this.setEye(false);
    this.hud.toast('Quản gia lôi bạn ra ngoài. Bạn đã quỳ lạy từ lúc nào. Tâm trí -15.', 'bad');
  }

  private crew(): StaffId[] { return STAFF_IDS.filter((id) => id in this.state.staff); }

  private callStaff(slot: number): void {
    const id = this.crew()[slot];
    if (!id) return this.refuse(slot || this.crew().length ? 'Ô nhân viên này còn trống.' : 'Tiệm chưa có nhân viên. Người đầu tiên theo về sau vụ 2.');
    if (!this.fight) return this.refuse(`${STAFF[id].name} chỉ ra tay khi đấu pháp.`);
    const e = this.fight.combat.enemyPos;
    const p = this.player.pos;
    const d = dist(e, p) || 1;
    this.showFight([this.fight.callStaff(id, { x: e.x + ((p.x - e.x) / d) * 1.25, z: e.z + ((p.z - e.z) / d) * 1.25 })]);
  }

  private exploreTalisman(house: CaseWorld): void {
    const t = TALISMANS[this.talisman];
    if (!t.guide) return this.refuse(`Bùa ${t.name.toLowerCase()} chỉ dùng khi đấu pháp.`);
    if (this.state.talismans[this.talisman] < 1) return this.refuse('Hết bùa dẫn lộ');
    const found = progressOf(this.state, this.caseId).clues;
    const left = house.interactables.filter((x) => caseById(this.caseId).clues.some((c) => c.id === x.id) && !found.includes(x.id));
    const to = left.sort((a, b) => dist(a.pos, this.player.pos) - dist(b.pos, this.player.pos))[0];
    if (!to) return this.refuse('Không còn manh mối nào để tìm.');
    const paid = payMana(this.stats, t.mana);
    if (!paid) return this.refuse('Không đủ pháp lực');
    this.stats = paid;
    this.commit(consume(this.state, 'talisman', this.talisman));
    this.guide = { to: to.pos, left: t.guide, tick: 0 };
    this.pose('cast', 0.4);
    this.audio.sfx('bua');
    if (to.needsAmNhan) this.hud.toast('Vệt sáng dẫn tới chỗ phải nhìn bằng Âm Nhãn (Q).');
  }
  private guide: { to: Vec2; left: number; tick: number } | null = null;

  private useSpot(s: Interactable): void {
    const house = this.house!;
    if (s.id === 'cua-ra') { this.open(screens.confirm(this, 'Rút lui về tiệm?', 'Giữ nguyên manh mối. Chỉ mất vật phẩm đã dùng.', 'Rút lui', () => this.leaveCase('Bạn đã rút lui. Manh mối vẫn còn trong sổ tay.'))); return; }
    const def = caseById(this.caseId);
    if (s.id === def.key?.spot) {
      const { item, qty } = def.key;
      this.give(item, qty);
      house.setTaken(s.id);
      this.audio.sfx('nep');
      this.hud.toast(`Lấy được ${qty} ${ITEMS[item].name.toLowerCase()}.`, 'good');
      return;
    }
    if (s.id === def.summon.spot) { this.startFight(); return; }
    if (s.id === 'ho-tu') { this.talkHoTu(house); return; }
    const talk = screens.TO_GIA[s.id];
    if (talk) {
      const n = this.npcs.find((x) => x.id === s.id)!;
      const { yaw } = n;
      const p = this.player.pos;
      n.yaw = Math.atan2(p.x - n.pos.x, p.z - n.pos.z);
      this.talkTo = s.id;
      this.open(screens.dialogue(this, talk, () => { this.talkTo = ''; n.yaw = yaw; }));
      return;
    }
    const clue = caseById(this.caseId).clues.find((c) => c.id === s.id)!;
    if (progressOf(this.state, this.caseId).clues.includes(s.id)) { this.hud.toast(clue.text); return; }
    if (s.needsAmNhan && !this.amNhan) { this.refuse('Lạnh gáy, nhưng không thấy gì. Thử Âm Nhãn (Q).'); return; }
    if (s.id === 'trieu-lao' && this.talkTo !== s.id) {
      this.talkTo = s.id;
      this.open(screens.dialogue(this, screens.TRIEU, () => { this.useSpot(s); this.talkTo = ''; }));
      return;
    }
    this.commit(addClue(this.state, this.caseId, s.id));
    house.setFound(s.id);
    this.audio.sfx('manh-moi');
    if (s.id === 'guong-phu-vai') { this.stats.tamTri = Math.max(1, this.stats.tamTri - 10); this.audio.sfx('goi-sau-lung'); this.view.hurtPulse(0.4); }
    if (s.id === 'cua-so') { this.stats.tamTri = Math.max(1, this.stats.tamTri - 6); this.audio.sfx('nhai'); this.view.hurtPulse(0.3); }
    if (s.id === 'dong-tien') this.guide = { to: { x: house.door.minX + 0.8, z: house.door.maxZ }, left: 14, tick: 0 };
    this.hud.toast(`${clue.title}: ${clue.text}`, 'good');
    if (progressOf(this.state, this.caseId).clues.length === 3) this.hud.toast('Đủ để đoán rồi. Mở sổ tay (Tab).');
  }

  private give(item: ItemId, qty: number): void {
    this.commit({ ...this.state, items: { ...this.state.items, [item]: this.state.items[item] + qty } });
  }

  private talkHoTu(house: CaseWorld): void {
    this.talkTo = 'ho-tu';
    this.open(screens.dialogue(this, progressOf(this.state, 2).cleared ? screens.HO_TU_QUAY_LAI : screens.HO_TU_CONG, () => {
      this.talkTo = '';
      house.setTaken('ho-tu');
      this.give('long-ga', 3);
      // Tự xếp vào ô trống, hết ô thì thay ô đầu, để vào trận là dùng được ngay
      if (!this.state.loadout.items.includes('long-ga')) {
        const items = [...this.state.loadout.items];
        const at = Math.max(0, items.indexOf(null));
        items[at] = 'long-ga';
        this.commit({ ...this.state, loadout: { ...this.state.loadout, items } });
      }
      const slot = this.state.loadout.items.indexOf('long-ga');
      this.hud.toast(`Nhận 3 lông gà trống, phím ${keyName(this.input.codeOf(`item${slot + 1}` as 'item1'))} khi đấu pháp.`, 'good');
    }));
  }

  private startFight(): void {
    const house = this.house!;
    this.fight = new CaseFight(() => this.state, (s) => this.commit(s), {
      caseId: this.caseId, stats: this.stats, difficulty: this.settings.difficulty,
      lamps: house.lamps, enemyPos: house.enemySpawn, rng: Math.random, ...(house.sun ? { sun: house.sun } : {}),
      ...(house.statue ? { statue: house.statue } : {}),
      thralls: { at: house.people.flatMap((p) => p.thrall ?? []), move: (from, d) => moveCircle(from, d, RADIUS, this.world.walls as Box[]) },
    });
    this.stats = this.fight.combat.stats;
    house.walls.push(house.door);
    house.setDoor(true);
    this.view.room = house.arena;
    this.guide = null;
    const enemy = caseById(this.caseId).enemy;
    this.ghost = enemy === 'xa-mau' ? createSerpentBuddha() : enemy === 'nga-quy' ? createHungryGhost() : createGhost();
    if (this.crew().includes('ho-tu')) {
      this.helper = createHuman('ho-tu');
      this.helper.object.visible = false;
      this.world.scene.add(this.helper.object);
    }
    this.presence = 0;
    this.world.scene.add(this.ghost.object);
    this.fx.play('hien-hinh', house.enemySpawn);
    this.audio.sfx('hien-hinh');
    this.audio.setTheme('dau-phap');
    this.view.flashPulse(0.35);
    if (!this.settings.reduceJumpScare) this.cam.addShake(0.2);
    // Đẩy người chơi lùi ra để không bị đánh ngay.
    this.player.pos = { x: house.fightStart.x, z: Math.max(this.player.pos.z, house.fightStart.z) };
  }

  private stepFight(dt: number, active: boolean): void {
    const f = this.fight!;
    const i = this.input;
    const p = this.player;
    const enemy = f.combat.enemyPos;
    const ritual = f.phase === 'ritual';
    if (active && i.pressed('target')) this.lockOn = !this.lockOn;
    const dashReady = !f.combat.dodging;
    const charmed = f.combat.charm > 0;
    const attack = active && (!ritual || !!f.rooster) && !charmed && (i.held('attack') || i.pressed('attack'));
    if (attack) {
      // Tự quay về mục tiêu gần nhất: tà vật, người bị mê đang ôm tới, hoặc rắn con
      const near = [...(ritual ? [] : [enemy]), ...(ritual ? [] : f.thralls?.list.filter((t) => !t.awake && dist(t.pos, p.pos) < 1.7).map((t) => t.pos) ?? []), ...(f.rooster?.snakes.map((s) => s.pos) ?? [])]
        .filter((q) => dist(p.pos, q) < 3.6).sort((a, b) => dist(a, p.pos) - dist(b, p.pos))[0];
      if (near) p.yaw = Math.atan2(near.x - p.pos.x, near.z - p.pos.z);
    }
    const k = active ? ([0, 1, 2] as const) : [];
    const item = k.map((n) => (i.pressed(`item${n + 1}` as 'item1') ? this.state.loadout.items[n] : null)).find(Boolean) ?? undefined;
    const relic = k.map((n) => (i.pressed(`relic${n + 1}` as 'relic1') ? this.state.loadout.relics[n] : null)).find(Boolean) ?? undefined;
    const events = f.step(dt, {
      playerPos: p.pos, facing: p.yaw, attack, dodge: active && !ritual && i.pressed('dodge'), item, relic,
      talisman: active && i.pressed('talisman') ? this.talisman : undefined,
      capture: active && i.pressed('capture'), interact: active && i.pressed('interact'),
    });
    this.stats = f.combat.stats;
    if (dashReady && f.combat.dodging) this.startDash();
    this.movePlayer(dt, active, f.combat.casting ? 1.4 : WALK, this.lockOn && !ritual ? enemy : null, charmed && f.phase === 'combat' ? enemy : null);
    // Không cho hai bên đứng xuyên vào nhau, nếu không camera chỉ thấy áo của nó.
    const gap = dist(p.pos, enemy);
    if (!ritual && gap < 1.15 && gap > 1e-4) {
      const k = (1.15 - gap) / gap;
      p.pos = moveCircle(p.pos, { x: (p.pos.x - enemy.x) * k, z: (p.pos.z - enemy.z) * k }, RADIUS, this.world.walls as Box[]);
    }
    this.showFight(events);
    if (f.phase === 'won' || f.phase === 'lost') this.finishFight(f.phase);
    else this.animateGhost(dt);
  }

  private animateGhost(dt: number): void {
    const f = this.fight!;
    const g = this.ghost!;
    const c = f.combat;
    this.presence = Math.min(1, this.presence + dt / (this.settings.reduceJumpScare ? 2.2 : 0.7));
    g.setPresence(this.presence);
    g.object.position.set(c.enemyPos.x, 0, c.enemyPos.z);
    g.object.rotation.y = Math.atan2(this.player.pos.x - c.enemyPos.x, this.player.pos.z - c.enemyPos.z);
    const r = f.rooster;
    const st = this.house!.statue;
    g.object.scale.setScalar(r ? 0.84 : 1);
    if (r && st) { g.object.position.set(st.at.x, st.top, st.at.z); g.object.rotation.y = 0; }
    g.setStone?.(r ? r.crack : null);
    g.setGuise?.(c.charm > 0 ? 1 : 0);
    this.house!.setRooster?.(r, this.player.pos, this.player.yaw, dt);
    const tg = c.telegraph;
    const wind = tg ? 1 - tg.left / tg.total : 0;
    g.setMood({ rooted: c.root > 0, stunned: c.stun > 0 || f.phase === 'ritual', angry: c.satKhiMax > ENEMIES[caseById(this.caseId).enemy!].satKhi, windup: wind });
    g.setShadows(f.ritual ? f.ritual.lamps.filter((l) => l.state !== 'sealed').length / 3 : 1);
    g.animate(dt, { speed: 0, state: 'idle' });
    const sun = f.sun;
    if (sun?.hand) this.fx.telegraph(sun.hand.at, HAND_RADIUS, 1 - sun.hand.left / HAND_WARN);
    else if (r) this.fx.telegraph(r.venom !== null ? r.front : null, VENOM_RADIUS, 1 - (r.venom ?? 0) / VENOM_WARN);
    else this.fx.telegraph(tg ? c.enemyPos : null, tg?.def.range, wind);
    this.house!.setSun(sun ? sun.sun : null, sun ? sun.progress / SUN_NEED : 0);
    const h = this.helper;
    if (h) {
      h.object.visible = !!c.guard;
      if (c.guard) {
        h.object.position.set(c.guard.pos.x, 0, c.guard.pos.z);
        h.object.rotation.y = Math.atan2(c.enemyPos.x - c.guard.pos.x, c.enemyPos.z - c.guard.pos.z);
        h.animate(dt, { speed: 0, state: 'guard' });
      }
    }
    this.fx.shield(c.shield > 0 ? this.player.pos : null);
    if (f.ritual) f.ritual.lamps.forEach((l, n) => this.house!.setLamp(n, l.state));
  }

  private showFight(events: FightEvent[]): void {
    const f = this.fight!;
    const enemy = f.combat.enemyPos;
    const p = this.player.pos;
    const pan = this.panTo(enemy);
    const def = caseById(this.caseId);
    const sfx = (n: SfxName) => this.audio.sfx(n, pan);
    for (const e of events) {
      switch (e.type) {
        case 'swing': this.pose('attack', 0.32); this.audio.sfx('danh'); break;
        case 'enemyHit': {
          const show = () => {
            if (!this.ghost) return;
            const kind = e.factor > 1 ? 'strong' : e.factor < 1 ? 'weak' : 'normal';
            this.hud.number(`${Math.round(e.amount * 10) / 10}`, kind, () => this.project({ ...enemy }, 1.9));
            if (!this.settings.reduceFlash) this.ghost.flash();
            this.fx.play(e.source === 'gao-nep' ? 'nep-vang' : e.source === 'nen-trang' ? 'lua-nen' : e.source === 'tru-ta' ? 'bua-chay' : 'trung-don', { ...enemy });
            sfx(e.source === 'gao-nep' ? 'nep' : e.source === 'nen-trang' ? 'nen' : 'trung-dich');
          };
          if (e.source === 'tru-ta') this.fx.throwPaper(p, { ...enemy }, show);
          else show();
          break;
        }
        case 'talismanUsed':
          this.pose('cast', 0.35);
          this.audio.sfx('bua');
          if (e.id === 'ho-than') this.fx.play('lo-ho-than', p);
          if (e.id === 'tran-quy') this.fx.throwPaper(p, { ...enemy }, () => this.fx.play('bua-chay', { ...enemy }));
          break;
        case 'relicUsed': this.pose('cast', 0.5); this.audio.sfx('goi-sau-lung'); this.fx.play('xiem-xich', { ...enemy }); break;
        case 'staffCalled': this.hud.toast(`${STAFF[e.id].name} lao ra chắn. Đánh đi!`, 'good'); this.audio.sfx('khoa-bong'); this.fx.play('lo-ho-than', f.combat.guard!.pos); break;
        case 'guarded': this.hud.number('Hổ Tử đỡ', 'miss', () => this.project(f.combat.guard?.pos ?? enemy, 2)); this.audio.sfx('trung-dich'); break;
        case 'fed': this.hud.number(`+${e.amount}`, 'weak', () => this.project({ ...enemy }, 2.2)); break;
        case 'charmed': this.audio.sfx('goi-sau-lung'); this.hud.toast(`Bạn bị mê! Nhấn ${keyName(this.input.codeOf('capture'))} cắn đầu lưỡi.`, 'bad'); break;
        case 'charmEnd': this.hud.toast('Bạn tự tỉnh lại, đầu nặng như chì.', 'bad'); break;
        case 'bitten': this.spitBlood(); this.fx.play('mau-luoi', { ...enemy }); break;
        case 'thrallGrab': this.audio.sfx('trung-don'); this.view.hurtPulse(0.5); this.cam.addShake(0.08); break;
        case 'thrallWoken': this.audio.sfx('trung-dich'); this.hud.number('Tỉnh lại', 'normal', () => this.project(f.thralls!.list[e.index]!.pos, 2)); break;
        case 'roosterPlaced': this.audio.sfx('ga-gay'); break;
        case 'roosterTaken': this.audio.sfx('danh'); break;
        case 'roosterFell': this.audio.sfx('ga-gay'); this.hud.toast('Gà trúng đòn, rơi xuống đất. Bế nó lên.', 'bad'); break;
        case 'venomWarn': sfx('xi-ran'); break;
        case 'venomSpray': this.fx.play('phun-noc', f.rooster?.front ?? enemy); this.audio.sfx('trung-don'); break;
        case 'venomHit': this.view.hurtPulse(0.8); this.cam.addShake(0.14); this.hud.toast('Nọc bắn trúng, mất 3 giây.', 'bad'); break;
        case 'catCame': this.audio.sfx('meo'); this.hud.toast('Mèo đen lao vào! Gà mổ, mèo cào, tượng nứt nhanh gấp đôi.', 'good'); break;
        case 'snakeOut': sfx('xi-ran'); break;
        case 'snakeKilled': this.audio.sfx('trung-dich'); this.fx.play('phun-noc', e.at); break;
        case 'handWarn': sfx('bao-keo'); break;
        case 'handHit': this.audio.sfx('trung-don'); this.view.hurtPulse(0.7); this.cam.addShake(0.14); this.hud.toast('Bàn tay đói chụp trúng, đất mộ đổ mất một phần.', 'bad'); break;
        case 'handMissed': this.fx.play('xiem-xich', e.at); break;
        case 'castStart': this.pose('cast', e.seconds); break;
        case 'interrupted': this.hud.toast('Bị ngắt giữa chừng', 'bad'); break;
        case 'refused': this.refuse(e.reason); break;
        case 'telegraph': sfx(({ 'vuot-bong': 'bao-vuot', 'keo-chan': 'bao-keo', 'tieng-khoc': 'bao-khoc', 'can-xe': 'nhai', 'non-bun': 'bao-keo', 'con-doi': 'bao-khoc', 'quat-duoi': 'bao-vuot', 'phun-noc': 'xi-ran', 'me-than': 'bao-khoc' } as Record<string, SfxName>)[e.attack] ?? 'bao-vuot'); break;
        case 'playerHit': if (e.attack === 'phun-noc') this.fx.play('phun-noc', p); this.audio.sfx('trung-don'); this.view.hurtPulse(e.attack === 'tieng-khoc' || e.attack === 'con-doi' ? 0.45 : 0.9); this.cam.addShake(0.16); break;
        case 'dodged': this.hud.number('Né', 'miss', () => this.project(p, 2)); break;
        case 'blocked': this.hud.number('Chặn', 'miss', () => this.project(p, 2)); this.audio.sfx('khoa-bong'); this.fx.play('lo-ho-than', p); break;
        case 'backlashStart': this.hud.toast('Tà vật phản phệ! Dương khí đang bị rút.', 'bad'); this.view.hurtPulse(1); this.audio.sfx('goi-sau-lung'); break;
        case 'backlashEnd': this.hud.toast('Phản phệ đã lắng.'); break;
        case 'captureRefused':
          if (e.blockers[0] === 'chua-nhan-dien' && !canGuess(this.state, this.caseId).ok) {
            this.refuse('Chưa biết nó là gì và chưa đủ manh mối. Rút lui (Esc) để tìm thêm.');
          } else this.refuse(BLOCKER_TEXT[e.blockers[0]!].replace('{n}', String(def.level)).replace('{need}', def.need).replace('{where}', def.key?.where ?? '')); break;
        case 'ritualStart':
          this.audio.sfx('khoa-bong');
          this.view.flashPulse(0.25);
          this.hud.toast(f.rooster ? 'Nó chui về tượng! Bế gà tới trước bệ, thả cho nó mổ.' : f.sun ? 'Mái sập, trời hửng. Bưng đất mộ theo vệt nắng, né bàn tay từ dưới đất.' : 'Thắp đèn bằng E để tách bóng, rồi ném gạo nếp bằng F để khóa.', 'good');
          break;
        case 'lampLit': this.audio.sfx('nen'); this.fx.play('lua-nen', this.house!.lamps[e.index]!); break;
        case 'shadowSealed': this.pose('attack', 0.32); this.audio.sfx('khoa-bong'); this.audio.sfx('nep'); this.fx.play('khoa-bong', this.house!.lamps[e.index]!); this.fx.play('nep-vang', this.house!.lamps[e.index]!); break;
        case 'shadowEscaped': this.audio.sfx('thoat-bong'); this.hud.toast(`Bóng ở đèn ${e.index + 1} thoát rồi. Thắp lại.`, 'bad'); break;
        case 'fail':
          this.house!.lamps.forEach((_, n) => this.house!.setLamp(n, 'off'));
          this.audio.sfx('hien-hinh');
          this.hud.toast('Nghi thức vỡ. Nó lấy lại sát khí.', 'bad');
          break;
        case 'playerDown': case 'success': case 'missed': case 'itemUsed': break;
      }
    }
  }

  private finishFight(phase: 'won' | 'lost'): void {
    const before = levelOf(this.state.tuVi);
    const r = resolveFight(this.state, this.caseId, phase);
    this.commit(r.state); // lưu thưởng trước khi trình bày
    this.outcome = phase === 'won' ? { firstTime: r.firstTime, levels: [before, levelOf(r.state.tuVi)] } : null;
    this.outro = 0;
    this.stack = [];
    this.syncScreens();
    this.fx.telegraph(null);
    this.fx.shield(null);
    this.amNhan = false;
    this.house!.setAmNhan(false);
    this.view.eye = 0;
    this.audio.setTheme('im-lang');
    if (phase === 'won') {
      this.fight!.combat.enemyPos.x = this.ghost!.object.position.x;
      this.house!.lamps.forEach((_, n) => this.house!.setLamp(n, 'sealed'));
      if (this.fight!.rooster) {
        this.ghost!.setStone?.(1);
        this.house!.setBroken?.();
        this.fx.play('manh-vo', this.house!.lair);
      }
      this.audio.sfx('thu-phuc');
      this.fx.play('thu-phuc', this.ghost!.object.position);
      this.view.flashPulse(0.5);
      this.view.warm = 1;
      this.house!.setDread(0);
    } else this.view.hurtPulse(1);
  }

  private stepOutro(dt: number): void {
    this.outro += dt;
    const won = !!this.outcome;
    const g = this.ghost!;
    if (won) {
      const k = Math.max(0, 1 - this.outro / 2.2);
      g.setPresence(k);
      g.setShadows(k * 0.99);
      g.object.scale.setScalar(0.3 + 0.7 * k);
      g.setMood({ rooted: false, stunned: false, angry: false, windup: 1 });
    }
    g.animate(dt, { speed: 0, state: 'idle' });
    const p = this.player;
    p.actor.animate(dt, { speed: 0, state: won ? 'cast' : 'down' });
    this.fx.update(dt, p.pos);
    this.cam.update(dt, p.pos, won ? { x: g.object.position.x, z: g.object.position.z } : null, 0, []);
    this.view.fadeTo = this.outro > OUTRO - 0.8 ? 1 : 0;
    if (this.outro < OUTRO) return;
    this.outro = -1;
    if (!won) {
      this.startShop();
      this.open(screens.message(this, 'Bạn tỉnh lại ở tiệm', 'Sổ tay vẫn còn. Vật phẩm đã dùng thì mất.'));
      return;
    }
    const { firstTime, levels } = this.outcome!;
    this.startShop();
    this.mode = 'result';
    this.open(screens.resultScreen(this, firstTime, this.caseId, levels, () => {
      this.close();
      this.mode = 'shop';
      if (firstTime) this.hud.toast('Tà vật mới đã nằm trên kệ, bên phải.', 'good');
    }));
  }

  /* ---------- Phần nhỏ dùng chung ---------- */

  private refuse(msg: string): void { this.hud.toast(msg, 'bad'); this.audio.sfx('tu-choi'); }

  private pose(state: ActorState, hold: number): void { this.player.state = state; this.player.hold = hold; }

  private startDash(): void {
    const p = this.player;
    const d = this.wish();
    const l = Math.hypot(d.x, d.z);
    p.dash = l > 0 ? { x: d.x / l, z: d.z / l } : { x: -Math.sin(p.yaw), z: -Math.cos(p.yaw) };
    p.dashLeft = 0.3;
    this.pose('dodge', 0.3);
    this.audio.sfx('danh');
  }

  /** Hướng muốn đi theo camera. */
  private wish(): Vec2 {
    const i = this.input;
    const f = Number(i.held('up')) - Number(i.held('down'));
    const r = Number(i.held('right')) - Number(i.held('left'));
    const s = Math.sin(this.cam.yaw);
    const c = Math.cos(this.cam.yaw);
    return { x: s * f - c * r, z: c * f + s * r };
  }

  private movePlayer(dt: number, active: boolean, walk: number, lookAt: Vec2 | null, pull: Vec2 | null = null): void {
    const p = this.player;
    const i = this.input;
    const w = pull ? { x: pull.x - p.pos.x, z: pull.z - p.pos.z } : active ? this.wish() : { x: 0, z: 0 };
    if (pull) p.dashLeft = 0;
    const l = Math.hypot(w.x, w.z);
    p.dashCd = Math.max(0, p.dashCd - dt);
    if (active && !this.fight && !pull && i.pressed('dodge') && p.dashCd <= 0) { this.startDash(); p.dashCd = 1; }
    let speed = 0;
    let dir = w;
    if (p.dashLeft > 0) { p.dashLeft -= dt; dir = p.dash; speed = DASH; }
    else if (l > 0) {
      speed = pull ? 0.8 : i.held('run') && walk === WALK ? RUN : walk;
      dir = { x: w.x / l, z: w.z / l };
      if (p.state !== 'attack') p.yaw = wrapAngle(p.yaw + wrapAngle(Math.atan2(dir.x, dir.z) - p.yaw) * Math.min(1, dt * 13));
    }
    if (speed > 0) p.pos = moveCircle(p.pos, { x: dir.x * speed * dt, z: dir.z * speed * dt }, RADIUS, this.world.walls as Box[]);
    p.hold = Math.max(0, p.hold - dt);
    if (p.hold <= 0) p.state = speed > 4 ? 'run' : speed > 0 ? 'walk' : 'idle';
    if (speed > 0 && p.dashLeft <= 0) {
      p.step += speed * dt;
      if (p.step > (speed > 4 ? 1.5 : 1.05)) { p.step = 0; this.audio.sfx('buoc-chan'); }
    }
    const o = p.actor.object;
    o.visible = true;
    o.position.set(p.pos.x, 0, p.pos.z);
    o.rotation.y = p.yaw;
    p.actor.animate(dt, { speed, state: p.state });
    p.light.position.set(p.pos.x + Math.sin(p.yaw + 0.5) * 0.45, 1.15, p.pos.z + Math.cos(p.yaw + 0.5) * 0.45);
    p.key.intensity = KEY_POWER;
    p.light.intensity = 3.6 + Math.sin(this.time * 9) * Math.sin(this.time * 4.3) * 0.5;
    const s = Math.sin(this.cam.yaw);
    const c = Math.cos(this.cam.yaw);
    p.key.position.set(p.pos.x - s * 1.2 + c * 0.9, 5.6, p.pos.z - c * 1.2 - s * 0.9);
    p.key.target.position.set(p.pos.x + s * 1.3, 0.4, p.pos.z + c * 1.3);
    const turn = active ? Number(i.held('camLeft')) - Number(i.held('camRight')) : 0;
    this.cam.update(dt, p.pos, lookAt, turn, this.fight ? [] : this.world.walls);
    if (this.guide) {
      this.guide.left -= dt;
      this.guide.tick -= dt;
      if (this.guide.tick <= 0) { this.guide.tick = 0.35; this.fx.play('vet-dan-lo', p.pos, this.guide.to); }
      if (this.guide.left <= 0) this.guide = null;
    }
    this.fx.update(dt, p.pos);
  }

  private nearest(): Interactable | null {
    const p = this.player.pos;
    return this.world.interactables
      .filter((s) => dist(s.pos, p) <= s.radius)
      .sort((a, b) => dist(a.pos, p) - dist(b.pos, p))[0] ?? null;
  }

  private toggleEye(): void {
    if (!this.amNhan && this.stats.phapLuc < 5) return this.refuse('Không đủ pháp lực để mở Âm Nhãn.');
    this.setEye(!this.amNhan);
  }
  private setEye(on: boolean): void {
    this.amNhan = on;
    this.house!.setAmNhan(on);
    this.view.eye = on ? 1 : 0;
    this.audio.sfx(on ? 'thoat-bong' : 'menu');
  }
  private stepEye(dt: number): void {
    if (!this.amNhan) return;
    this.stats.phapLuc = Math.max(0, this.stats.phapLuc - 2 * dt);
    if (this.stats.phapLuc <= 0) { this.setEye(false); this.hud.toast('Cạn pháp lực, Âm Nhãn khép lại.', 'bad'); }
  }

  private stepMind(dt: number): void {
    const max = statsAt(levelOf(this.state.tuVi)).tamTri;
    const r = this.stats.tamTri / max;
    const haze = this.fight ? (this.fight.combat.charm > 0 ? 0.75 : 0) : this.lure ? (this.lure.charmed > 0 ? 0.9 : this.lure.level * 0.55) : 0;
    this.view.mad = Math.max(haze, r < 0.4 ? 0.35 + (0.4 - r) * 1.6 : 0);
    const w = this.whisper;
    if (w.left > 0) {
      w.left -= dt;
      if (Math.abs(wrapAngle(this.cam.yaw - w.yaw)) > (Math.PI * 2) / 3) {
        w.left = 0;
        this.stats.tamTri = Math.max(0, this.stats.tamTri - 5);
        this.view.hurtPulse(0.5);
        this.hud.toast('Đừng quay đầu lại khi nghe gọi tên.', 'bad');
      }
      return;
    }
    if (r >= 0.4) return;
    w.next -= dt;
    if (w.next <= 0) {
      w.next = 20 + Math.random() * 20;
      w.left = 2;
      w.yaw = this.cam.yaw;
      this.audio.sfx('goi-sau-lung', Math.random() > 0.5 ? 0.8 : -0.8);
      this.hud.toast('Có tiếng gọi tên bạn sau lưng...');
    }
  }

  private cycleTalisman(): void {
    const ids = TALISMAN_IDS.filter((t) => !TALISMANS[t].locked);
    this.talisman = ids[(ids.indexOf(this.talisman) + 1) % ids.length]!;
    this.audio.sfx('menu');
  }

  private panTo(at: Vec2): number {
    const a = Math.atan2(at.x - this.player.pos.x, at.z - this.player.pos.z) - this.cam.yaw;
    return -Math.sin(a) * 0.8;
  }

  private project(at: Vec2, y: number): { x: number; y: number } | null {
    const v = new THREE.Vector3(at.x, y, at.z).project(this.view.camera);
    return v.z > 1 ? null : { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight };
  }

  /* ---------- Hiển thị ---------- */

  private render(): void {
    const play = this.mode === 'shop' || this.mode === 'case';
    this.hud.root.classList.toggle('bare', !play || this.outro >= 0 || (this.stack.length > 0 && !this.fight));
    this.hud.update(this.hudView(play));
    this.view.render();
  }

  private hudView(play: boolean): HudView {
    const s = this.state;
    const inCase = this.mode === 'case' && this.outro < 0;
    const max = statsAt(levelOf(s.tuVi));
    const cur = this.mode === 'case' ? this.stats : max;
    const f = this.fight;
    const c = f?.combat;
    const prog = progressOf(s, this.caseId);
    const def = caseById(this.caseId);
    const k = (a: Parameters<Input['codeOf']>[0]) => keyName(this.input.codeOf(a));
    const near = play && !this.stack.length && this.outro < 0 && !f ? this.nearest() : null;
    let prompt = near ? `${k('interact')}  ${near.label}` : '';
    if (f?.ritual) {
      if (f.ritual.nearest(this.player.pos, 'lit', THROW_RANGE) >= 0) prompt = `${k('capture')}  Ném gạo nếp`;
      else if (f.ritual.nearest(this.player.pos, 'off', LIGHT_RANGE) >= 0) prompt = `${k('interact')}  Thắp đèn`;
    } else if (f?.rooster) {
      const r = f.rooster;
      if (r.rooster === 'down' ? dist(this.player.pos, r.roosterAt) <= PICK_RANGE : dist(this.player.pos, r.front) <= PLACE_RANGE) prompt = `${k('interact')}  ${r.rooster === 'carried' ? 'Thả gà lên tượng' : 'Bế gà'}`;
    } else if ((c?.charm ?? 0) > 0 || (this.lure?.charmed ?? 0) > 0) prompt = `${k('capture')}  Cắn đầu lưỡi`;
    else if (c && this.fight!.phase === 'combat' && c.satKhi / c.satKhiMax < CAPTURE_RATIO && !this.stack.length && this.outro < 0) prompt = `${k('capture')}  Thu phục`;
    const none = (key: string): Slot => ({ key, name: 'Trống', empty: true });
    let note = '';
    if (this.mode === 'shop') note = s.night === 0 ? 'Chuẩn bị rồi chọn vụ ở tranh cuộn' : `Tiền ${s.money.toLocaleString('vi-VN')} · cấp ${levelOf(s.tuVi)}`;
    else if (inCase && !f) note = (this.lure?.charmed ?? 0) > 0 ? `Đang bị mê! Nhấn ${k('capture')} cắn đầu lưỡi cho tỉnh` : (this.lure?.level ?? 0) > 0.45 ? 'Mùi hương làm bạn choáng. Lui ra khỏi Phật đường' : (this.watch?.alert ?? 0) > 0 ? 'Có người để ý! Ra khỏi tầm đèn, nấp sau tường' : prog.identified ? def.summon.note : prog.clues.length >= 3 ? 'Mở sổ tay (Tab) để nhận diện' : 'Tìm ít nhất 3 manh mối';
    else if (inCase && f && c && f.phase !== 'won') {
      const ro = f.rooster;
      const ritual = ro ? (ro.rooster === 'down' ? 'pick' as const : ro.venom !== null && (ro.rooster === 'pecking' || dist(this.player.pos, ro.front) < VENOM_RADIUS) ? 'take' as const : ro.rooster === 'carried' ? 'place' as const : 'guard' as const) : f.sun ? (f.sun.inSun ? 'inSun' as const : 'sun' as const) : f.ritual ? (f.ritual.nearest(this.player.pos, 'lit', THROW_RANGE) >= 0 ? 'throw' as const : 'light' as const) : null;
      note = fightHint(s, this.caseId, { ratio: c.satKhi / c.satKhiMax, exposed: c.exposed > 0, charmed: c.charm > 0, ritual }, k);
    }
    return {
      weapon: { key: k('attack'), name: ROI_LIEU.name },
      hp: [cur.duongKhi, max.duongKhi], mana: [cur.phapLuc, max.phapLuc], mind: [cur.tamTri, max.tamTri],
      enemy: c && inCase ? { name: ENEMIES[def.enemy!].name, he: prog.identified ? HE_LIST.find((h) => h.id === def.he)!.name : 'chưa nhận diện', ratio: c.satKhi / c.satKhiMax, mark: CAPTURE_RATIO, exposed: c.exposed > 0 } : null,
      clues: inCase ? `Manh mối ${prog.clues.length}/${def.clues.length}` : '',
      prompt, note,
      relics: s.loadout.relics.map((id, n) => (id ? { key: k(`relic${n + 1}` as 'relic1'), name: RELICS[id].name.split(' ').slice(0, 2).join(' '), cooldown: (c?.relicCooldown(id) ?? 0) / RELICS[id].cooldown } : none(k(`relic${n + 1}` as 'relic1')))),
      items: s.loadout.items.map((id, n) => (id ? { key: k(`item${n + 1}` as 'item1'), name: ITEMS[id].name, count: s.items[id] } : none(k(`item${n + 1}` as 'item1')))),
      staff: (['staff1', 'staff2', 'staff3'] as const).map((a, n) => {
        const id = this.crew()[n];
        return id ? { key: k(a), name: STAFF[id].name, count: s.staff[id]!, cooldown: (f?.staffCooldown(id) ?? 0) / STAFF[id].cooldown } : none(k(a));
      }),
      talisman: { key: k('talisman'), name: `Bùa ${TALISMANS[this.talisman].name.toLowerCase()}`, count: s.talismans[this.talisman] },
      casting: c?.casting ? 1 - c.casting.left / c.casting.total : !f && inCase ? (this.watch?.alert || this.lure?.level || null) : null,
      ritual: this.outro >= 0 ? null : f?.rooster ? `Nghi thức thả gà: còn ${Math.ceil(f.rooster.timeLeft)} giây\nTượng nứt ${Math.round(f.rooster.crack * 100)}%${f.rooster.cat ? '   Mèo đen đã tới' : ''}` : f?.sun ? `Nghi thức phơi nắng: còn ${Math.ceil(f.sun.timeLeft)} giây\nĐất mộ khô ${Math.round((f.sun.progress / SUN_NEED) * 100)}%` : f?.ritual ? lampText(f.ritual.lamps, f.ritual.timeLeft) : null,
      backlash: c?.backlash ?? 0,
    };
  }
}
