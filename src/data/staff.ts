import type { StaffDef, StaffId } from '../core/types';

export const STAFF: Record<StaffId, StaffDef> = {
  'ho-tu': {
    id: 'ho-tu', name: 'Hổ Tử', skill: 'Lao ra chắn trước mặt tà vật 5 giây.',
    cost: 25, seconds: 5, cooldown: 25,
  },
};
export const STAFF_IDS = Object.keys(STAFF) as StaffId[];
