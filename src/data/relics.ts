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
  'da-ran-con': {
    id: 'da-ran-con', name: 'Da rắn con',
    desc: 'Tấm da mỏng cỡ một mét, nằm lọt trong da rắn mẹ. Chim chóc thấy là bay mất.',
    skill: 'Da quấn quanh người, đỡ một đòn trong 12 giây.',
    price: 8000, refine: 50, mana: 20, root: 0, cooldown: 18, backlash: 25, bite: 0, heal: 0, shield: 12,
  },
  'hu-am-tram': {
    id: 'hu-am-tram', name: 'Hũ gỗ âm trầm',
    desc: 'Gỗ chìm đáy sông trăm năm, đẽo thành hũ nuôi hồn. Áp tai vào nghe tiếng thở dài.',
    skill: 'Mở nắp hũ: hồi 30 tâm trí, hơi lạnh giữ chân địch 2,5 giây.',
    price: 7000, refine: 60, mana: 25, root: 2.5, cooldown: 18, backlash: 30, bite: 0, heal: 0, mind: 30,
  },
  'long-quy-nha': {
    id: 'long-quy-nha', name: 'Lông quỷ nha',
    desc: 'Ba cọng lông đen rơi lại đêm đó. Để trong tối vẫn thấy ánh xanh.',
    skill: 'Lông bay ra như dao, chém mất 100 sát khí.',
    price: 10000, refine: 60, mana: 30, root: 0, cooldown: 16, backlash: 35, bite: 100, heal: 0,
  },
};
