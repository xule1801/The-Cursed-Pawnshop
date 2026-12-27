import type { Dong, He } from './types';

type Factor = 0.5 | 1 | 1.5;

export const HE_LIST: { id: He; name: string; hint: string }[] = [
  { id: 'oan-hon', name: 'Oán hồn', hint: 'Hồn người chết còn vướng mắc, nhiều bóng, gọi tên người.' },
  { id: 'thi', name: 'Thi', hint: 'Xác không chịu nằm yên, nặng nề, có mùi.' },
  { id: 'sat', name: 'Sát', hint: 'Khí dữ tích tụ ở một nơi, không có hình hài.' },
  { id: 'yeu', name: 'Yêu', hint: 'Thú hay cây cỏ thành tinh, để lại lông, vảy, nhựa.' },
  { id: 'trung-co', name: 'Trùng cổ', hint: 'Sâu bọ, rắn rết được nuôi thành tinh, thích ẩm và máu.' },
  { id: 'khi-linh', name: 'Khí linh', hint: 'Đồ vật tự sinh ý thức, chỉ quanh quẩn bên vật chủ.' },
  { id: 'ta-than', name: 'Tà thần', hint: 'Thứ được cúng bái, đòi lễ vật.' },
  { id: 'thuy-tuy', name: 'Thủy túy', hint: 'Bám theo nước, để lại vệt ướt.' },
];

const row = (...f: Factor[]) =>
  Object.fromEntries(HE_LIST.map((h, i) => [h.id, f[i]])) as Record<He, Factor>;

// Thứ tự cột: oán hồn, thi, sát, yêu, trùng cổ, khí linh, tà thần, thủy túy.
const TABLE: Record<Dong, Record<He, Factor>> = {
  'gao-nep': row(1, 1.5, 1, 0.5, 1, 0.5, 0.5, 1),
  'duong-hoa': row(1.5, 1, 1, 1, 1.5, 0.5, 1, 0.5),
  loi: row(1, 1, 1.5, 1.5, 1, 1, 1.5, 1.5),
  tran: row(1, 1, 1.5, 0.5, 0.5, 1.5, 1, 1),
  'sat-khi': row(1.5, 1.5, 0.5, 1.5, 1, 1, 0.5, 1),
  doc: row(0.5, 0.5, 1, 1.5, 1.5, 0.5, 1, 1),
  'duong-moc': row(1.5, 1, 1, 1, 0.5, 0.5, 0.5, 1),
};

export function affinity(dong: Dong | null, he: He): Factor {
  return dong ? TABLE[dong][he] : 1;
}
