import { CombatSim, type CombatEvent, type CombatInput } from '../core/combat';
import { captureBlockers, type Blocker } from '../core/investigation';
import { ShadowRitual, type RitualEvent } from '../core/ritual';
import { consume, progressOf, type GameState } from '../core/state';
import { levelOf, statsAt } from '../core/stats';
import type { Difficulty, ItemId, Stats, TalismanId, Vec2 } from '../core/types';
import { QUY_DA_ANH } from '../data/enemies';

export type FightPhase = 'combat' | 'ritual' | 'won' | 'lost';
export interface FightOptions {
  caseId: number; stats: Stats; difficulty: Difficulty; lamps: Vec2[]; enemyPos: Vec2; rng: () => number;
}
export type FightInput = CombatInput & { capture: boolean; interact: boolean };
export type FightEvent =
  | CombatEvent | RitualEvent | { type: 'captureRefused'; blockers: Blocker[] } | { type: 'ritualStart' };

/** Một trận ở màn 1: đấu pháp, rồi nghi thức tách bóng. */
export class CaseFight {
  phase: FightPhase = 'combat';
  ritual: ShadowRitual | null = null;
  readonly combat: CombatSim;

  constructor(
    private getState: () => GameState,
    private commit: (s: GameState) => void,
    private opts: FightOptions,
  ) {
    const s = getState();
    this.combat = new CombatSim({
      stats: opts.stats, max: statsAt(levelOf(s.tuVi)), enemy: QUY_DA_ANH, enemyPos: opts.enemyPos,
      difficulty: opts.difficulty, angry: progressOf(s, opts.caseId).wrong, rng: opts.rng,
      count: (id) => {
        const st = getState();
        return id in st.items ? st.items[id as ItemId] : st.talismans[id as TalismanId];
      },
    });
  }

  step(dt: number, input: FightInput): FightEvent[] {
    if (this.phase === 'won' || this.phase === 'lost') return [];
    return this.phase === 'ritual' ? this.stepRitual(dt, input) : this.stepCombat(dt, input);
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
        this.ritual = new ShadowRitual(this.opts.lamps);
        out.push({ type: 'ritualStart' });
      }
    }
    return out;
  }

  private stepRitual(dt: number, input: FightInput): FightEvent[] {
    const out = this.ritual!.step(dt, {
      playerPos: input.playerPos, light: input.interact,
      throwRice: input.capture || input.item === 'gao-nep', rice: this.getState().items['gao-nep'],
    });
    for (const e of out) {
      if (e.type === 'shadowSealed') this.commit(consume(this.getState(), 'item', 'gao-nep'));
      if (e.type === 'success') this.phase = 'won';
      if (e.type === 'fail') {
        this.phase = 'combat';
        this.ritual = null;
        this.combat.restoreSatKhi(0.4);
      }
    }
    return out;
  }
}
