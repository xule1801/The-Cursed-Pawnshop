import type { EnemyDef } from '../core/types';

export const QUY_DA_ANH: EnemyDef = {
  id: 'quy-da-anh', name: 'Quỷ Đa Ảnh', he: 'oan-hon', satKhi: 600, speed: 2.2,
  attacks: [
    { id: 'vuot-bong', name: 'Vuốt bóng', telegraph: 0.6, range: 2, duongKhi: 8, tamTri: 0, cooldown: 2 },
    { id: 'keo-chan', name: 'Kéo chân', telegraph: 1.0, range: 3, duongKhi: 15, tamTri: 0, cooldown: 6 },
    { id: 'tieng-khoc', name: 'Tiếng khóc', telegraph: 1.2, range: 8, duongKhi: 0, tamTri: 15, cooldown: 10 },
  ],
};
