import { caseById } from '../data/cases';
import { ITEMS } from '../data/items';
import { ROI_LIEU } from '../data/weapons';
import { affinity } from './affinity';
import { CAPTURE_RATIO, hasKey } from './investigation';
import type { Action } from '../engine/input';
import { progressOf, type GameState } from './state';
import type { ItemDef } from './types';

export interface GuideStep { title: string; text: string; have?: string; short?: boolean }
export interface HintView { ratio: number; exposed: boolean; ritual: 'light' | 'throw' | 'sun' | 'inSun' | null }

const strongItems = (caseId: number): ItemDef[] =>
  Object.values(ITEMS).filter((i) => i.usable && i.damage > 0 && affinity(i.dong, caseById(caseId).he) > 1);
const VERB: Partial<Record<ItemDef['id'], string>> = { 'nen-trang': 'Đốt', 'long-ga': 'Ghim' };
const RITUAL: Record<number, string> = {
  1: 'Thắp từng cây đèn để tách bóng, rồi ném gạo nếp vào bóng. Khóa đủ ba bóng là xong.',
  2: 'Chôn đồng tiền vào đất mộ, tưới dầu ăn, rồi bưng ra vệt nắng sớm mà phơi. Nắng trôi tới đâu thì theo tới đó, né những bàn tay thò lên từ đất.',
};
const stock = (n: number, where: string) => (n > 0 ? { have: `Đang có ${n}` } : { have: `Hết. ${where}`, short: true });

/** Cách trị, chỉ lộ sau khi đã nhận diện đúng. */
export function treatment(s: GameState, caseId: number): GuideStep[] {
  if (!progressOf(s, caseId).identified) return [];
  const { key } = caseById(caseId);
  if (!key) return [];
  const have = s.items[key.item];
  const name = ITEMS[key.item].name.toLowerCase();
  const slotless = (id: ItemDef['id']) => (s.loadout.items.includes(id) ? '' : ' Nhớ xếp vào ô mang theo ở kệ tà vật.');
  return [
    ...strongItems(caseId).map((i): GuideStep => ({
      title: `Cách 1: ${i.name} + ${ROI_LIEU.name}`,
      text: `${VERB[i.id] ?? 'Dùng'} ${i.name.toLowerCase()} cho nó hở sườn 4 giây, rồi áp sát quất roi liễu. Lúc này roi đánh gấp đôi.${slotless(i.id)}`,
      ...stock(s.items[i.id], 'Mua ở quầy'),
    })),
    {
      title: `Cách 2: Bùa trấn quỷ + ${ROI_LIEU.name}`,
      text: 'Dán bùa trấn quỷ, nó đứng yên 3 giây. Quất roi liễu liên tục, không sợ bị đánh trả.',
      ...stock(s.talismans['tran-quy'], 'Vẽ ở bàn vẽ bùa'),
    },
    {
      title: 'Thu phục',
      text: `Sát khí xuống dưới ${CAPTURE_RATIO * 100}% thì bắt đầu nghi thức. ${RITUAL[caseId] ?? ''}`,
      have: hasKey(s, caseId) ? `Đang có ${have} ${name}` : `${have ? `Mới có ${have}` : `Hết ${name}`}. ${key.where} hoặc mua ở quầy`,
      ...(hasKey(s, caseId) ? {} : { short: true }),
    },
  ];
}

/** Một dòng nhắc việc nên làm ngay lúc này trong trận. */
export function fightHint(s: GameState, caseId: number, v: HintView, key: (a: Action) => string): string {
  if (v.ritual === 'light') return `Tới gần đèn chưa thắp, nhấn ${key('interact')} để tách bóng`;
  if (v.ritual === 'throw') return `Ném gạo nếp vào bóng: ${key('capture')}`;
  if (v.ritual === 'sun') return 'Bưng đất mộ vào vệt nắng';
  if (v.ritual === 'inSun') return 'Giữ yên trong nắng. Vòng đỏ hiện dưới chân thì bước ra ngay';
  if (!progressOf(s, caseId).identified) return 'Chưa nhận diện: đánh được nhưng không thu phục được';
  if (v.ratio < CAPTURE_RATIO) return `Nó đã yếu. Nhấn ${key('capture')} để thu phục`;
  if (v.exposed) return `Nó đang hở sườn! Quất roi liễu: giữ ${key('attack')}`;
  const ways: string[] = [];
  for (const i of strongItems(caseId)) {
    const slot = s.loadout.items.indexOf(i.id);
    if (slot >= 0 && s.items[i.id] > 0) ways.push(`${(VERB[i.id] ?? 'dùng').toLowerCase()} ${i.name.toLowerCase()} (${key(`item${slot + 1}` as Action)})`);
  }
  if (s.talismans['tran-quy'] > 0) ways.push(`dán bùa trấn quỷ (${key('nextTalisman')} đổi bùa, dán bằng ${key('talisman')})`);
  if (!ways.length) return `Áp sát quất roi liễu (${key('attack')}), né khi vòng đỏ đầy`;
  const text = `${ways.join(' hoặc ')}, rồi quất roi liễu (${key('attack')})`;
  return text[0]!.toUpperCase() + text.slice(1);
}
