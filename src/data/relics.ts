import type { RelicDef, RelicId } from '../core/types';

// Giá là giá TẠM, chờ đối chiếu với truyện.
export const BUYBACK_RATE = 1.3;

export const RELICS: Record<RelicId, RelicDef> = {
  'day-chuyen-xuong': {
    id: 'day-chuyen-xuong', name: 'Dây chuyền xương người',
    desc: 'Chuỗi hạt mài từ xương, từng hạt giữ một cái bóng.',
    skill: 'Gọi ba bóng ma níu chân địch 4 giây.',
    price: 3000, refine: 30, mana: 20, root: 4, cooldown: 12, backlash: 25, bite: 0, heal: 0,
  },
  'tien-quy-doi': {
    id: 'tien-quy-doi', name: 'Tiền quỷ đói',
    desc: 'Đồng tiền áp miệng một người chết đói, trăm năm chưa no.',
    skill: 'Ngoạm 70 sát khí của địch, trả cho mình 20 dương khí.',
    price: 5000, refine: 40, mana: 25, root: 0, cooldown: 15, backlash: 30, bite: 70, heal: 20,
  },
  'da-ran-me': {
    id: 'da-ran-me', name: 'Da rắn mẹ',
    desc: 'Tấm da lột xám trắng, cuộn trong tượng Phật mẫu. Sờ vào thấy còn ấm.',
    skill: 'Lột một lớp thương tích: hồi 40 dương khí, da quấn chân địch 2 giây.',
    price: 9900, refine: 50, mana: 30, root: 2, cooldown: 20, backlash: 30, bite: 0, heal: 40,
  },
};
