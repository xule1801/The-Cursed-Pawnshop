import { describe, expect, test } from 'vitest';
import { BAG_GROUPS, bagList, moveCursor, pinRelic } from '../src/core/bag';
import { exportSave, importSave } from '../src/core/save';
import { DEFAULT_SETTINGS, loadSettings, rebind } from '../src/core/settings';
import { newGame, type GameState } from '../src/core/state';
import type { RelicId } from '../src/core/types';
import { RELICS } from '../src/data/relics';
import { DEFAULT_BINDINGS } from '../src/engine/input';

const ALL = Object.keys(RELICS) as RelicId[];
const full = (slots: (RelicId | null)[] = [null, null, null]): GameState => ({ ...newGame(), relics: ALL, loadout: { ...newGame().loadout, relics: slots } });
const ok = (r: ReturnType<typeof pinRelic>): GameState => { if (!r.ok) throw new Error(r.reason); return r.state; };

describe('gắn tà vật vào phím 1 2 3', () => {
  const [a, b, c, d] = ALL as [RelicId, RelicId, RelicId, RelicId];
  test('gắn vào phím trống, rồi đè món khác lên thì món cũ về túi chứ không mất', () => {
    const s = ok(pinRelic(full(), 1, a));
    expect(s.loadout.relics).toEqual([null, a, null]);
    const t = ok(pinRelic(s, 1, b));
    expect(t.loadout.relics).toEqual([null, b, null]);
    expect(t.relics).toEqual(ALL);
  });
  test('chuyển sang phím đang có món khác thì hai món đổi chỗ', () => {
    expect(ok(pinRelic(full([a, b, c]), 2, a)).loadout.relics).toEqual([c, b, a]);
  });
  test('nhấn lại đúng phím của nó thì gỡ ra', () => {
    expect(ok(pinRelic(full([a, b, c]), 0, a)).loadout.relics).toEqual([null, b, c]);
  });
  test('món không có trong túi hay phím ngoài 1–3 thì không gắn được', () => {
    expect(pinRelic({ ...full(), relics: [a] }, 0, d).ok).toBe(false);
    expect(pinRelic(full(), 3, a).ok).toBe(false);
  });
  test('món đã gắn còn nguyên sau khi lưu và mở lại', () => {
    const s = ok(pinRelic(full(), 2, d));
    expect(importSave(exportSave(s))!.loadout.relics).toEqual([null, null, d]);
  });
});

describe('danh sách trong túi', () => {
  test('mọi món đang giữ đều có mặt, món gắn phím đứng đầu theo thứ tự phím, rồi tới món mới nhận', () => {
    const [a, b, c, d] = ALL as [RelicId, RelicId, RelicId, RelicId];
    expect(bagList({ ...full([null, c, a]), relics: [a, b, c, d] }, 'tat-ca')).toEqual([c, a, d, b]);
    expect(new Set(bagList(full(), 'tat-ca'))).toEqual(new Set(ALL));
  });
  test('món nào cũng nằm trong ít nhất một nhóm công dụng, nhóm nào cũng có món', () => {
    const groups = BAG_GROUPS.filter((g) => g.id !== 'tat-ca');
    for (const id of ALL) expect(groups.some((g) => bagList(full(), g.id).includes(id)), id).toBe(true);
    for (const g of groups) expect(bagList(full(), g.id).length, g.name).toBeGreaterThan(0);
  });
  test('lọc hở sườn chỉ ra món làm hở sườn', () => {
    expect(bagList(full(), 'ho-suon').every((id) => !!RELICS[id].expose)).toBe(true);
  });
});

describe('di chuyển ô chọn', () => {
  test('sang trái phải vòng đầu cuối', () => {
    expect(moveCursor(0, 'left', 12, 5)).toBe(11);
    expect(moveCursor(11, 'right', 12, 5)).toBe(0);
  });
  test('xuống hàng thiếu ô thì dừng ở ô cuối; quá hàng cuối thì về hàng đầu cùng cột', () => {
    expect(moveCursor(9, 'down', 12, 5)).toBe(11);
    expect(moveCursor(11, 'down', 12, 5)).toBe(1);
    expect(moveCursor(4, 'up', 12, 5)).toBe(11);
    expect(moveCursor(1, 'up', 12, 5)).toBe(11);
    expect(moveCursor(7, 'up', 12, 5)).toBe(2);
  });
  test('túi rỗng hay một món vẫn không ra ngoài', () => {
    for (const d of ['up', 'down', 'left', 'right'] as const) { expect(moveCursor(0, d, 0, 5)).toBe(0); expect(moveCursor(0, d, 1, 5)).toBe(0); }
  });
});

describe('phím mở túi', () => {
  const store = (v: unknown) => ({ getItem: () => JSON.stringify(v), setItem: () => {} });
  test('mặc định là B và không trùng phím nào', () => {
    expect(DEFAULT_BINDINGS.relicBag).toBe('KeyB');
    expect(new Set(Object.values(DEFAULT_BINDINGS)).size).toBe(Object.values(DEFAULT_BINDINGS).length);
  });
  test('người đã đổi việc khác sang B từ trước vẫn giữ nguyên phím của mình, túi nhận phím khác', () => {
    const s = loadSettings(store({ ...DEFAULT_SETTINGS, bindings: { attack: 'KeyB', dodge: 'KeyG' } }));
    expect(s.bindings).toMatchObject({ attack: 'KeyB', dodge: 'KeyG' });
    const all = Object.values({ ...DEFAULT_BINDINGS, ...s.bindings });
    expect(new Set(all).size).toBe(all.length);
  });
  test('đổi được sang phím khác', () => {
    const r = rebind(DEFAULT_SETTINGS, 'relicBag', 'KeyG');
    expect(r.ok && r.settings.bindings.relicBag).toBe('KeyG');
  });
});
