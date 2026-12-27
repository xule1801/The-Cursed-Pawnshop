export type ThemeName = 'tiem' | 'nha-ta-dao' | 'lang-hoang' | 'biet-thu' | 'dau-phap' | 'im-lang';

export const SFX_NAMES = [
  'buoc-chan', 'danh', 'bua', 'nep', 'nen', 'trung-don', 'bao-vuot', 'bao-keo', 'bao-khoc', 'goi-sau-lung',
  'manh-moi', 'khoa-bong', 'thu-phuc', 'menu', 'hien-hinh', 'tu-choi', 'trung-dich', 'thoat-bong', 'bi-lo', 'nhai',
  'xi-ran', 'ga-gay', 'ga-mo', 'meo', 'can-luoi',
] as const;
export type SfxName = (typeof SFX_NAMES)[number];

/** Những tiếng làm giật mình, giảm một nửa khi bật tùy chọn giảm hù dọa. */
export const SCARY = new Set<SfxName>(['bao-khoc', 'goi-sau-lung', 'hien-hinh', 'trung-don']);

export const tensionFor = (distance: number): number => Math.min(1, Math.max(0, (12 - distance) / 10));

export interface Theme { notes: number[]; type: OscillatorType; cutoff: number; drone: number; wind: number; events: [ThemeEvent, number][] }
export type ThemeEvent = 'chuong-gio' | 'go-keu' | 'lach-tach' | 'khoc-xa' | 'thi-tham' | 'trong' | 'cho-tru' | 'de-keu' | 'dong-ho' | 'mo-ca';

/** events: [loại, số giây trung bình giữa hai lần]. */
export const THEMES: Record<ThemeName, Theme> = {
  tiem: { notes: [73.4, 110, 146.8], type: 'triangle', cutoff: 420, drone: 0.05, wind: 0.012, events: [['chuong-gio', 9], ['go-keu', 14], ['lach-tach', 1.3]] },
  'nha-ta-dao': { notes: [49, 51.9, 73.4], type: 'sawtooth', cutoff: 170, drone: 0.075, wind: 0.045, events: [['khoc-xa', 13], ['thi-tham', 8], ['go-keu', 11]] },
  'lang-hoang': { notes: [43.7, 46.2, 65.4], type: 'sawtooth', cutoff: 150, drone: 0.06, wind: 0.09, events: [['go-keu', 6], ['thi-tham', 15], ['cho-tru', 17], ['de-keu', 1.6]] },
  'biet-thu': { notes: [51.9, 77.8, 82.4], type: 'triangle', cutoff: 240, drone: 0.07, wind: 0.02, events: [['dong-ho', 1], ['mo-ca', 7], ['thi-tham', 13], ['go-keu', 17]] },
  'dau-phap': { notes: [41.2, 43.7, 61.7], type: 'sawtooth', cutoff: 260, drone: 0.1, wind: 0.05, events: [['trong', 0.75], ['thi-tham', 5]] },
  'im-lang': { notes: [], type: 'sine', cutoff: 100, drone: 0, wind: 0, events: [] },
};
