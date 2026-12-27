import { CombatSim, type CombatEvent, type CombatInput } from '../core/combat';
import { captureBlockers, type Blocker } from '../core/investigation';
import { ShadowRitual, type RitualEvent } from '../core/ritual';
import { canCall, tire } from '../core/staff';
import { consume, progressOf, type GameState } from '../core/state';
import { SunRitual, type SunEvent } from '../core/sunRitual';
import { levelOf, statsAt } from '../core/stats';
import type { Difficulty, ItemId, StaffId, Stats, TalismanId, Vec2 } from '../core/types';
import { caseById } from '../data/cases';
import { ENEMIES } from '../data/enemies';
import { STAFF } from '../data/staff';

export type FightPhase = 'combat' | 'ritual' | 'won' | 'lost';
export interface FightOptions {
  caseId: number; stats: Stats; difficulty: Difficulty; lamps: Vec2[];
  /** Vùng vệt nắng trôi qua; có thì nghi thức là phơi nắng thay cho tách bóng. */
  sun?: { center: Vec2; spread: Vec2 };
  enemyPos: Vec2; rng: () => number;
}
export type FightInput = CombatInput & { capture: boolean; interact: boolean };
export type FightEvent =
  | CombatEvent | RitualEvent | SunEvent | { type: 'staffCalled'; id: StaffId } | { type: 'captureRefused'; blockers: Blocker[] } | { type: 'ritualStart' };

/** Một trận: đấu pháp, rồi nghi thức thu phục riêng của từng vụ. */
export class CaseFight {
  phase: FightPhase = 'combat';
  ritual: ShadowRitual | null = null;
  sun: SunRitual | null = null;
  private staffCd = new Map<StaffId, number>();
  readonly combat: CombatSim;

  constructor(
    private getState: () => GameState,
    private commit: (s: GameState) => void,
    private opts: FightOptions,
  ) {
    const s = getState();
    this.combat = new CombatSim({
      stats: opts.stats, max: statsAt(levelOf(s.tuVi)), enemy: ENEMIES[caseById(opts.caseId).enemy!], enemyPos: opts.enemyPos,
      difficulty: opts.difficulty, angry: progressOf(s, opts.caseId).wrong, rng: opts.rng,
      count: (id) => {
        const st = getState();
        return id in st.items ? st.items[id as ItemId] : st.talismans[id as TalismanId];
      },
    });
  }

  step(dt: number, input: FightInput): FightEvent[] {
    if (this.phase === 'won' || this.phase === 'lost') return [];
    for (const [k, v] of this.staffCd) this.staffCd.set(k, Math.max(0, v - dt));
    return this.phase === 'ritual' ? this.stepRitual(dt, input) : this.stepCombat(dt, input);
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
    this.combat.guard = { pos: { ...at }, left: STAFF[id].seconds };
    return { type: 'staffCalled', id };
  }

  private stepCombat(dt: number, input: FightInput): FightEvent[] {
    const { caseId } = this.opts;
    this.combat.setAngry(progressOf(this.getState(), caseId).wrong);
    const out: FightEvent[] = [...this.combat.step(dt, input)];
    for (const e of out) {
      if (e.type === 'itemUsed') this.commit(consume(this.getState(), 'item', e.id));
      if (e.type === 'talismanUsed') this.commit(consume(this.getState(), 'talisman', e.id));
      if (e.type === 'playerDown') { this.phase = 'lost'; return out; }
    }
    if (input.capture) {
      const blockers = captureBlockers(this.getState(), caseId, this.combat.satKhi / this.combat.satKhiMax);
      if (blockers.length) out.push({ type: 'captureRefused', blockers });
      else {
        this.phase = 'ritual';
        this.combat.casting = null;
        this.combat.telegraph = null;
        this.combat.guard = null;
        if (this.opts.sun) this.sun = new SunRitual(this.opts.sun.center, this.opts.sun.spread);
        else this.ritual = new ShadowRitual(this.opts.lamps);
        out.push({ type: 'ritualStart' });
      }
    }
    return out;
  }

  private stepRitual(dt: number, input: FightInput): FightEvent[] {
    if (this.sun) {
      const es = this.sun.step(dt, input.playerPos);
      for (const e of es) {
        if (e.type === 'success') {
          this.commit(consume(this.getState(), 'item', caseById(this.opts.caseId).key!.item));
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
    this.combat.restoreSatKhi(0.4);
  }
}
