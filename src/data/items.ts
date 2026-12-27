import type { ItemDef, ItemId } from '../core/types';

// Giá là giá TẠM, chờ đối chiếu với truyện.
export const ITEMS: Record<ItemId, ItemDef> = {
  'gao-nep': {
    id: 'gao-nep', name: 'Gạo nếp', price: 50, dong: 'gao-nep', damage: 40, castTime: 0.5, mana: 0, usable: true,
    desc: 'Rắc để cản tà, khóa bóng ma khi thu phục.',
  },
  'nen-trang': {
    id: 'nen-trang', name: 'Nến trắng', price: 80, dong: 'duong-hoa', damage: 35, castTime: 0.8, mana: 0, usable: true,
    desc: 'Lửa dương, khắc oán hồn và trùng cổ.',
  },
  'giay-chu-sa': {
    id: 'giay-chu-sa', name: 'Giấy vàng, chu sa', price: 100, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Một bộ vẽ được 3 lá bùa ở bàn vẽ.',
  },
  'hoi-khi-dan': {
    id: 'hoi-khi-dan', name: 'Hồi Khí Đan', price: 500, dong: null, damage: 0, castTime: 1, mana: 50, usable: true,
    desc: 'Hồi 50 pháp lực.',
  },
  'long-ga': {
    id: 'long-ga', name: 'Lông gà trống', price: 120, dong: 'tran', damage: 40, castTime: 0.5, mana: 0, usable: true,
    desc: 'Ba sợi lông đuôi đen của gà trống. Ghim vào thì trấn được sát khí.',
  },
  'dau-an': {
    id: 'dau-an', name: 'Dầu ăn', price: 60, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Tưới lên đất mộ rồi phơi nắng để hóa giải sát khí.',
  },
  'ga-trong': {
    id: 'ga-trong', name: 'Gà trống đỏ', price: 400, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Nuôi trên năm năm, mào đỏ như máu. Thấy sâu bọ, rắn rết là mổ.',
  },
};
