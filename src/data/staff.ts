import type { StaffDef, StaffId } from '../core/types';

export const STAFF: Record<StaffId, StaffDef> = {
  'ho-tu': {
    id: 'ho-tu', name: 'Hổ Tử', skill: 'Lao ra chắn trước mặt tà vật 5 giây.',
    cost: 25, seconds: 5, cooldown: 25,
  },
  'hac-tu': {
    id: 'hac-tu', name: 'Hắc Tử', skill: 'Chó mực sủa một tràng: tà vật đang lẩn phải hiện ra, hở sườn 4 giây.',
    cost: 20, seconds: 0, cooldown: 25, bark: 4,
  },
};
export const STAFF_IDS = Object.keys(STAFF) as StaffId[];
