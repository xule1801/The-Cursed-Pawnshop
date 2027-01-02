import { caseById } from '../data/cases';
import { ITEMS } from '../data/items';
import { BUYBACK_RATE, RELICS } from '../data/relics';
import { TALISMANS } from '../data/talismans';
import type { ItemId, RelicId, StaffId, TalismanId } from './types';

export interface CaseProgress {
  clues: string[]; identified: boolean; wrong: boolean; cluesAtLastGuess: number; cleared: boolean;
}
export interface GameState {
  version: 1; money: number; tuVi: number; night: number;
  items: Record<ItemId, number>; talismans: Record<TalismanId, number>;
  relics: RelicId[]; soldRelics: RelicId[];
  loadout: { relics: (RelicId | null)[]; items: (ItemId | null)[] };
  cases: Record<number, CaseProgress>;
  /** Thể lực còn lại của từng nhân viên đã gia nhập. */
  staff: Partial<Record<StaffId, number>>;
  /** Những cảnh dẫn chuyện đã xem. */
  seen: string[];
}
export type Result = { ok: true; state: GameState } | { ok: false; reason: string };

const ok = (state: GameState): Result => ({ ok: true, state });
const no = (reason: string): Result => ({ ok: false, reason });
export const vnd = (n: number): string => n.toLocaleString('vi-VN');

export function newGame(): GameState {
  return {
    version: 1, money: 5000, tuVi: 0, night: 0,
    items: { 'gao-nep': 5, 'nen-trang': 2, 'giay-chu-sa': 0, 'hoi-khi-dan': 0, 'long-ga': 0, 'dau-an': 0, 'ga-trong': 0, 'phi-dao': 0, 'tro-nhang': 0, 'bu-nhin': 0, 'kim-bac': 0, 'mau-dao-phu': 0, 'canh-du': 0, 'bua-khac-quy': 0, 'go-tao': 0, 'nuoc-bua': 0, 'album-anh': 0, muoi: 0, 'phieu-cam': 0, 'hop-dao': 0, 'bot-tieu': 0, 'may-anh': 0, 'xuc-xac-vo': 0, 'moc-cau': 0, 'dui-go-tao': 0, 'tien-giay': 0, 'bot-xuong': 0, 'keo-cu': 0, toi: 0, 'bat-me': 0, 'muc-chu-sa': 0, 'gao-dua': 0, 'kiem-go-dao': 0, 'day-thong-long': 0, 'ngoc-boi': 0, 'tui-thom': 0, 'lo-thuy-tinh': 0, 'huong-dan': 0, 'khoa-am': 0, 'vo-dau-me': 0, 'guong-dong': 0, 'gio-tao': 0, 'den-dau': 0, 'cui-kho': 0, 'tui-bi': 0, 'tinh-tam-lien': 0, 'xau-khoa': 0, 'nuoc-ngai': 0, 'o-giay': 0, 'thap-da': 0, 'tro-kim': 0, 'trung-luoc': 0, 'ganh-thoc': 0, 'binh-phun': 0, 'chuong-thi': 0, 'rom-the-than': 0, 'dui-trong': 0, 'gai-bo-ket': 0, 'bua-dinh-than': 0, 'den-cong-duc': 0, 'ao-blouse': 0, 'bua-tran-cua': 0, 'dinh-go-dao': 0, 'ao-liem': 0, 'luoi-bac': 0, 'tinh-ue-huong': 0, 'cuon-chi-do': 0, 'dao-dich-dung': 0, 'bat-hung-le': 0, 'kim-vang': 0, 'guong-cot': 0, 'bui-xui': 0, 'binh-dau-me': 0, 'rua-da': 0, 'den-tim-sen': 0, 'bua-thoat-hiem': 0, 'nen-chan-ngon': 0, 'giap-da-rong': 0, 'luc-lac-dong': 0, 'gang-tay-ong-noi': 0, 'day-dong': 0, 'den-don-bong': 0, 'qua-can-chi-do': 0, 'thuoc-dan-co': 0, 'ten-chu-sa': 0, 'tro-huong': 0, 'moc-vo-tinh': 0, 'ao-rong': 0, 'keo-tinh-cot': 0, 'vo-ruou-nep': 0, 'bua-giu-cua': 0, 'nuoc-mat-ve': 0, 'den-soi-bong': 0, 'cong-sat-cu': 0, 'ngu-hanh-phu': 0, 'den-bao': 0, 'day-dai-diu': 0, 'kim-theu-cu': 0, 'dao-tre-got': 0, 'gao-nuoc-am': 0, 'giay-de-dong': 0, 'khan-lau-muc': 0, 'gang-da-trau': 0, 'quan-bach-ban': 0, 'luoi-bat-am': 0, 'am-hoa-phu': 0 },
    talismans: { 'tru-ta': 5, 'tran-quy': 2, 'ho-than': 0, 'dan-lo': 0, loi: 0 },
    relics: [], soldRelics: [],
    loadout: { relics: [null, null, null], items: ['gao-nep', 'nen-trang', 'hoi-khi-dan'] },
    cases: {}, staff: {}, seen: [],
  };
}

export const progressOf = (s: GameState, caseId: number): CaseProgress =>
  s.cases[caseId] ?? { clues: [], identified: false, wrong: false, cluesAtLastGuess: 0, cleared: false };

export const buyBackPrice = (id: RelicId): number => Math.round(RELICS[id].price * BUYBACK_RATE);

export function buyItem(s: GameState, id: ItemId, qty: number): Result {
  if (!Number.isInteger(qty) || qty < 1) return no('Số lượng không hợp lệ');
  const cost = ITEMS[id].price * qty;
  if (cost > s.money) return no(`Thiếu ${vnd(cost - s.money)}`);
  return ok({ ...s, money: s.money - cost, items: { ...s.items, [id]: s.items[id] + qty } });
}

export function drawTalismans(s: GameState, id: TalismanId): Result {
  if (TALISMANS[id].locked) return no('Chưa học được bùa này');
  if (s.items['giay-chu-sa'] < 1) return no('Hết giấy vàng, chu sa');
  return ok({
    ...consume(s, 'item', 'giay-chu-sa'),
    talismans: { ...s.talismans, [id]: s.talismans[id] + 3 },
  });
}

function dropRelic(s: GameState, id: RelicId): GameState {
  return {
    ...s,
    relics: s.relics.filter((r) => r !== id),
    loadout: { ...s.loadout, relics: s.loadout.relics.map((r) => (r === id ? null : r)) },
  };
}

export function sellRelic(s: GameState, id: RelicId): Result {
  if (!s.relics.includes(id)) return no('Không có món này');
  return ok({ ...dropRelic(s, id), money: s.money + RELICS[id].price, soldRelics: [...s.soldRelics, id] });
}

export function buyBackRelic(s: GameState, id: RelicId): Result {
  if (!s.soldRelics.includes(id)) return no('Món này không còn ở chỗ người mua');
  const cost = buyBackPrice(id);
  if (cost > s.money) return no(`Thiếu ${vnd(cost - s.money)}`);
  return ok({
    ...s, money: s.money - cost, relics: [...s.relics, id], soldRelics: s.soldRelics.filter((r) => r !== id),
  });
}

export function refineRelic(s: GameState, id: RelicId): Result {
  if (!s.relics.includes(id)) return no('Không có món này');
  return ok({ ...dropRelic(s, id), tuVi: s.tuVi + RELICS[id].refine });
}

/** Đặt một món vào ô mang theo; id null để bỏ trống. Món đã ở ô khác thì rời ô cũ. */
export function equip(s: GameState, kind: 'relic' | 'item', slot: number, id: string | null): Result {
  if (slot < 0 || slot > 2) return no('Ô không hợp lệ');
  if (kind === 'relic') {
    if (id && !s.relics.includes(id as RelicId)) return no('Không có món này');
    const relics = s.loadout.relics.map((r, i) => (i === slot ? (id as RelicId | null) : r === id ? null : r));
    return ok({ ...s, loadout: { ...s.loadout, relics } });
  }
  if (id && !ITEMS[id as ItemId]?.usable) return no('Món này không dùng trong trận');
  const items = s.loadout.items.map((r, i) => (i === slot ? (id as ItemId | null) : r === id ? null : r));
  return ok({ ...s, loadout: { ...s.loadout, items } });
}

export function consume(s: GameState, kind: 'item' | 'talisman', id: string): GameState {
  if (kind === 'item') {
    const k = id as ItemId;
    return { ...s, items: { ...s.items, [k]: Math.max(0, s.items[k] - 1) } };
  }
  const k = id as TalismanId;
  return { ...s, talismans: { ...s.talismans, [k]: Math.max(0, s.talismans[k] - 1) } };
}

export function clearCase(s: GameState, caseId: number): { state: GameState; firstTime: boolean } {
  const { reward } = caseById(caseId);
  const p = progressOf(s, caseId);
  if (p.cleared) return { firstTime: false, state: { ...s, money: s.money + reward.replayMoney } };
  return {
    firstTime: true,
    state: {
      ...s, money: s.money + reward.money, tuVi: s.tuVi + reward.tuVi,
      relics: reward.relic ? [...s.relics, reward.relic] : s.relics,
      staff: reward.staff ? { ...s.staff, [reward.staff]: 100 } : s.staff,
      cases: { ...s.cases, [caseId]: { ...p, cleared: true } },
    },
  };
}
