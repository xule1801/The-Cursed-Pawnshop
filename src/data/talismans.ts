import type { TalismanDef, TalismanId } from '../core/types';

const base = { dong: null, damage: 0, range: 0, stun: 0, shield: 0, guide: 0, locked: false };

export const TALISMANS: Record<TalismanId, TalismanDef> = {
  'tru-ta': { ...base, id: 'tru-ta', name: 'Trừ tà', mana: 10, damage: 30, range: 10, desc: 'Đánh xa, 30 sát thương.' },
  'tran-quy': { ...base, id: 'tran-quy', name: 'Trấn quỷ', mana: 20, range: 10, stun: 3, desc: 'Địch đứng yên 3 giây.' },
  'ho-than': { ...base, id: 'ho-than', name: 'Hộ thân', mana: 25, shield: 20, desc: 'Chặn một đòn trong 20 giây.' },
  'dan-lo': { ...base, id: 'dan-lo', name: 'Dẫn lộ', mana: 15, guide: 8, desc: 'Chỉ đường tới manh mối gần nhất.' },
  loi: { ...base, id: 'loi', name: 'Lôi', mana: 40, dong: 'loi', damage: 90, range: 8, locked: true, desc: 'Sét đánh diện rộng. Chưa học được.' },
};
export const TALISMAN_IDS = Object.keys(TALISMANS) as TalismanId[];
