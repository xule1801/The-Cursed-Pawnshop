import type { RelicDef, RelicId } from '../core/types';

// Giá là giá TẠM, chờ đối chiếu với truyện.
export const BUYBACK_RATE = 1.3;

export const RELICS: Record<RelicId, RelicDef> = {
  'day-chuyen-xuong': {
    id: 'day-chuyen-xuong', name: 'Dây chuyền xương người',
    desc: 'Chuỗi hạt mài từ xương, từng hạt giữ một cái bóng.',
    skill: 'Gọi ba bóng ma níu chân địch 4 giây.',
    price: 3000, refine: 30, mana: 20, root: 4, cooldown: 12, backlash: 25,
  },
};
