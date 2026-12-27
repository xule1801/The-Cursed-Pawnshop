import { expect, test } from 'vitest';
import { fightHint, treatment, type HintView } from '../src/core/guide';
import { addClue, guess } from '../src/core/investigation';
import { newGame, type GameState } from '../src/core/state';

const key = (a: string) => `<${a}>`;
const known = (): GameState =>
  guess(['bong-thua', 'dau-got', 'hop-trang-suc'].reduce((s, c) => addClue(s, 1, c), newGame()), 1, 'oan-hon').state;
const view = (o: Partial<HintView> = {}): HintView => ({ ratio: 1, exposed: false, ritual: null, ...o });

test('chưa nhận diện thì không lộ cách trị', () => {
  expect(treatment(newGame(), 1)).toEqual([]);
});
test('nhận diện xong: nêu nến trắng, bùa trấn quỷ, roi liễu và cách thu phục', () => {
  const t = treatment(known(), 1);
  const all = t.map((x) => x.text).join('\n');
  for (const w of ['nến trắng', 'trấn quỷ', 'roi liễu', '20%', 'gạo nếp']) expect(all.toLowerCase()).toContain(w);
  expect(t.find((x) => x.text.toLowerCase().includes('nến trắng'))!.have).toBe('Đang có 2');
});
test('hết đồ thì báo thiếu và chỉ chỗ mua', () => {
  const s = known();
  const t = treatment({ ...s, items: { ...s.items, 'nen-trang': 0, 'gao-nep': 1 } }, 1);
  const short = t.filter((x) => x.short).map((x) => x.have);
  expect(short).toEqual(['Hết. Mua ở quầy', 'Mới có 1. Lấy ở bếp hoặc mua ở quầy']);
});
test('lời nhắc trong trận đi theo từng bước, đúng phím đang gán', () => {
  const s = known();
  expect(fightHint(newGame(), 1, view(), key)).toContain('Chưa nhận diện');
  expect(fightHint(s, 1, view(), key)).toMatch(/nến trắng \(<item2>\).*trấn quỷ \(<nextTalisman>.*<talisman>\)/i);
  expect(fightHint(s, 1, view({ exposed: true }), key)).toContain('<attack>');
  expect(fightHint(s, 1, view({ ratio: 0.19 }), key)).toContain('<capture>');
  expect(fightHint(s, 1, view({ ritual: 'light' }), key)).toContain('<interact>');
  expect(fightHint(s, 1, view({ ritual: 'throw' }), key)).toContain('<capture>');
});
test('hết cả nến lẫn bùa thì chỉ còn nhắc roi liễu', () => {
  const s = known();
  const h = fightHint({ ...s, items: { ...s.items, 'nen-trang': 0 }, talismans: { ...s.talismans, 'tran-quy': 0 } }, 1, view(), key);
  expect(h).toContain('roi liễu');
  expect(h).not.toMatch(/nến|trấn/);
});
