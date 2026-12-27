export type He =
  | 'oan-hon' | 'thi' | 'sat' | 'yeu' | 'trung-co' | 'khi-linh' | 'ta-than' | 'thuy-tuy';
export type Dong = 'gao-nep' | 'duong-hoa' | 'loi' | 'tran' | 'sat-khi' | 'doc' | 'duong-moc';
export type ItemId = 'gao-nep' | 'nen-trang' | 'giay-chu-sa' | 'hoi-khi-dan' | 'long-ga' | 'dau-an' | 'ga-trong';
export type TalismanId = 'tru-ta' | 'tran-quy' | 'ho-than' | 'dan-lo' | 'loi';
export type RelicId = 'day-chuyen-xuong' | 'tien-quy-doi' | 'da-ran-me';
export type StaffId = 'ho-tu';
export type EnemyId = 'quy-da-anh' | 'nga-quy' | 'xa-mau';
export type Difficulty = 'de' | 'thuong' | 'kho';

export interface Vec2 { x: number; z: number }
export interface Stats { duongKhi: number; phapLuc: number; tamTri: number }

export interface ItemDef {
  id: ItemId; name: string; desc: string; price: number;
  dong: Dong | null; damage: number; castTime: number; mana: number; usable: boolean;
}
export interface TalismanDef {
  id: TalismanId; name: string; desc: string; mana: number; dong: Dong | null;
  damage: number; range: number; stun: number; shield: number; guide: number; locked: boolean;
}
export interface RelicDef {
  id: RelicId; name: string; desc: string; skill: string;
  price: number; refine: number; mana: number; root: number; cooldown: number; backlash: number;
  /** Sát khí ngoạm được và dương khí hồi lại cho mình. */
  bite: number; heal: number;
}
export interface StaffDef { id: StaffId; name: string; skill: string; cost: number; seconds: number; cooldown: number }
export interface AttackDef {
  id: string; name: string; telegraph: number; range: number;
  duongKhi: number; tamTri: number; cooldown: number;
  /** Trúng đòn này thì nó lấy lại từng này sát khí. */
  feed?: number;
  /** Trúng đòn này thì bị mê từng này giây, phải cắn đầu lưỡi mới tỉnh. */
  charm?: number;
}
export interface EnemyDef {
  id: EnemyId; name: string; he: He; satKhi: number; speed: number; attacks: AttackDef[];
}
export interface ClueDef { id: string; title: string; text: string }
export interface CaseDef {
  id: number; name: string; place: string; he: He; level: number; need: string; playable: boolean;
  /** Món mấu chốt để thu phục và chỗ nhặt được trong màn. */
  key: { item: ItemId; qty: number; spot: string; where: string } | null;
  enemy: EnemyId | null;
  /** Điểm gọi tà vật ra và lời nhắc đi tới đó. */
  summon: { spot: string; note: string };
  client: string;
  clues: ClueDef[]; reward: { tuVi: number; money: number; replayMoney: number; relic: RelicId | null; staff?: StaffId };
}

export const dist = (a: Vec2, b: Vec2): number => Math.hypot(a.x - b.x, a.z - b.z);
