import { Plane, Vector3 } from 'three';
import type { Vec2 } from '../core/types';
import type { Box } from './collision';

const OFF = 1e4;
/** Cắt lấn vào phòng một chút để mất mặt tường và nẹp cửa, nhưng không lẹm vào người đứng sát tường. */
const INSET = 0.1;

/** Luôn đủ bốn mặt phẳng: đổi số lượng sẽ khiến mọi shader phải biên dịch lại giữa trận. */
export const cutPlanes = (): Plane[] => [
  new Plane(new Vector3(1, 0, 0), OFF), new Plane(new Vector3(-1, 0, 0), OFF),
  new Plane(new Vector3(0, 0, 1), OFF), new Plane(new Vector3(0, 0, -1), OFF),
];

/** Camera lùi ra ngoài bức tường nào của phòng thì cắt bức tường đó khỏi hình. */
export function updateCut(planes: Plane[], cam: Vec2, room: Box | null): void {
  const set = (i: number, cut: boolean, constant: number) => { planes[i]!.constant = cut ? constant : OFF; };
  set(0, !!room && cam.x < room.minX + INSET, room ? -room.minX - INSET : 0);
  set(1, !!room && cam.x > room.maxX - INSET, room ? room.maxX - INSET : 0);
  set(2, !!room && cam.z < room.minZ + INSET, room ? -room.minZ - INSET : 0);
  set(3, !!room && cam.z > room.maxZ - INSET, room ? room.maxZ - INSET : 0);
}