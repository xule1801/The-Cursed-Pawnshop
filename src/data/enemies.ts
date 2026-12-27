import type { EnemyDef, EnemyId } from '../core/types';

export const QUY_DA_ANH: EnemyDef = {
  id: 'quy-da-anh', name: 'Quỷ Đa Ảnh', he: 'oan-hon', satKhi: 600, speed: 2.2,
  attacks: [
    { id: 'vuot-bong', name: 'Vuốt bóng', telegraph: 0.6, range: 2, duongKhi: 8, tamTri: 0, cooldown: 2 },
    { id: 'keo-chan', name: 'Kéo chân', telegraph: 1.0, range: 3, duongKhi: 15, tamTri: 0, cooldown: 6 },
    { id: 'tieng-khoc', name: 'Tiếng khóc', telegraph: 1.2, range: 8, duongKhi: 0, tamTri: 15, cooldown: 10 },
  ],
};

/** Sát của người chết đói. Cắn trúng thì hồi sức, nên phải né hoặc trấn nó lại. */
export const NGA_QUY: EnemyDef = {
  id: 'nga-quy', name: 'Ngạ Quỷ Sát', he: 'sat', satKhi: 760, speed: 2.5,
  attacks: [
    { id: 'can-xe', name: 'Cắn xé', telegraph: 0.7, range: 2.1, duongKhi: 9, tamTri: 0, cooldown: 2.2, feed: 30 },
    { id: 'non-bun', name: 'Nôn bùn đen', telegraph: 1.1, range: 3.4, duongKhi: 15, tamTri: 0, cooldown: 7 },
    { id: 'con-doi', name: 'Cơn đói', telegraph: 1.3, range: 8, duongKhi: 0, tamTri: 14, cooldown: 11 },
  ],
};

/** Rắn thành tinh mượn tượng Phật. Đòn mê thần không đau, nhưng để lâu thì mất trí. */
export const XA_MAU: EnemyDef = {
  id: 'xa-mau', name: 'Phật Mẫu Ôm Tài', he: 'trung-co', satKhi: 680, speed: 2.4,
  attacks: [
    { id: 'quat-duoi', name: 'Quất đuôi', telegraph: 0.75, range: 2.5, duongKhi: 10, tamTri: 0, cooldown: 2.4 },
    { id: 'phun-noc', name: 'Phun nọc', telegraph: 1.1, range: 3.6, duongKhi: 16, tamTri: 0, cooldown: 7 },
    { id: 'me-than', name: 'Mê thần', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 4, cooldown: 12, charm: 5 },
  ],
};

export const ENEMIES: Record<EnemyId, EnemyDef> = { 'quy-da-anh': QUY_DA_ANH, 'nga-quy': NGA_QUY, 'xa-mau': XA_MAU };
