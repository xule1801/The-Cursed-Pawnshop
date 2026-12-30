export type ThemeName = 'tiem' | 'nha-ta-dao' | 'lang-hoang' | 'biet-thu' | 'lau-dem' | 'chung-cu' | 'tiem-dem' | 'da-bao-hien' | 'thien-long' | 'tieu-my' | 'cong-truong' | 'ho-mau' | 'son-trang' | 'can-ho-khai' | 'duong-vang' | 'trai-cho' | 'ky-tuc-xa' | 'bai-tha-ma' | 'ho-phu-tien' | 'bai-am-mieu' | 'hong-ngoc' | 'linh-van-quan' | 'hoang-mieu' | 'tay-son' | 'lac-long' | 'tiem-xam' | 'thon-han' | 'khu-tap-the' | 'xuong-may' | 'hang-vang' | 'nha-ho-lam' | 'can-ho-quan' | 'bai-xe' | 'lo-gach' | 'phu-chuot' | 'hang-doi' | 'doi-mo' | 'tiem-cat-toc' | 'lang-gom' | 'nha-tre' | 'san-thuong' | 'nha-ho-lieu' | 'ruong-dua' | 'hoang-tuyen' | 'day-song' | 'khach-san' | 'nha-mieu' | 'thanh-giang' | 'mao-nhi-son' | 'nha-xac' | 'rung-chuoi' | 'dau-phap' | 'im-lang';

export const SFX_NAMES = [
  'buoc-chan', 'danh', 'bua', 'nep', 'nen', 'trung-don', 'bao-vuot', 'bao-keo', 'bao-khoc', 'goi-sau-lung',
  'manh-moi', 'khoa-bong', 'thu-phuc', 'menu', 'hien-hinh', 'tu-choi', 'trung-dich', 'thoat-bong', 'bi-lo', 'nhai',
  'xi-ran', 'ga-gay', 'ga-mo', 'meo', 'can-luoi',
  'qua-keu', 'tre-khoc', 'guong', 'cho-sua', 'cuoi-lanh', 'gio-am',
  'dao-ngan', 'chem', 'ken-cuoi', 'giay', 'dau-lan',
  'gach-roi', 'nho-dinh', 'rot-nuoc', 'song-nuoc', 'da-tran', 'muoi', 'cuu-keu',
  'bip-ngan', 'bip-dai', 'go-cua', 'go-cua-dai', 'chuong-may', 'radio', 'da-cang', 'da-rach', 'coi-sat', 'gu', 'cho-kieu', 'mo-long',
  'chup-anh', 'toc-sot', 'cat-toc', 'bat-up', 'bat-truot', 'xuc-xac', 'tien-keu', 'day-cau', 'day-dut', 'ca-quay',
  'mo-go', 'chuong-xa-le', 'mong-cao-da', 'lua-bung', 'mo-o', 'ngui',
  'xeo-thit', 'thit-khep', 'tim-dap', 'than-hong', 'hat-ru', 'giay-go', 'keo-cat', 'da-nut', 'vet-keu', 'nem-toi', 'day-ken', 'gieng-hut',
  'nuoc-xoay', 'bit-da', 'sung-gay', 'but-muc', 'muc-nhoe', 'cua-quan', 'nap-quan', 'may-xam', 'mong-xa', 'meo-gao', 'tat-nuoc', 'muc-nuoc',
  'xuong-roi', 'sanh-nut', 'hat-binh', 'nho-to', 'to-chay', 'day-gai', 'coc-keu', 'coc-hai', 'luoi-coc', 'hang-sang', 'thuoc-go', 'moc-vo', 'mong-dam', 'gai-ngua',
  'gian-bo', 'gian-nat', 'go-vach', 'vach-vo', 'up-lo', 'rit-may', 'xe-dam', 'coi-xe', 'khoi-tan', 'mich-hat', 'giay-chay', 'that-nut', 'go-nut', 'roi-chi', 'thu-nho', 'lon-lai', 'chuot-rit', 'dat-rung', 'hang-sap',
  'doi-gao', 'guong-nut', 'doi-tan', 'canh-doi', 'can-nen', 'chan-dong', 'heo-ut', 'lau-nap', 'keo-cat', 'cao-am', 'lau-guong', 'vang-roi', 'vang-vo', 'doi-no', 'lo-chay', 'chau-run', 'cui-do',
  'chuong-lop', 'bi-lan', 'xo-roi', 'xo-up', 'xo-keo', 'thuoc-keo', 'goi-ten', 'chan-mau', 'chi-cang', 'nhan-vo', 'nap-dong', 'mat-cuoi', 'khuyu-goi', 'nap-ruong', 'khoa-ruong', 'nhay-ruong', 'up-mat', 'nem-dua', 'gai-ngua-dua', 'rua-ngai', 're-len', 'dua-khoc', 'cho-vo', 'liem-gat',
  'gio-hon', 'ga-xu', 'o-bung', 'tien-giay', 'xich-le', 'chi-dut', 'vach-bun', 'bun-vo', 'da-nhac', 'da-dat', 'chach-can', 'ong-sui', 'cong-ket', 'tro-rai', 'vong-tro', 'toc-phong', 'bo-da', 'hoa-da', 'vong-lua', 'vai-lan', 'vai-nut', 'co-vao', 'ret-phong',
  'gai-bia', 'bung-doi', 'thoc-xuc', 'thoc-do', 'an-com', 'tay-dat', 'quet-lua', 'xit', 'bom-hoi', 'sau-rit', 'sau-chet', 'tay-go', 'chuong-thi', 'chuong-loan', 'ngan-tu', 'ho-xac', 'khoi-benh', 'chi-keo', 'chi-tuot', 'chuoi-la', 'cuoi-nhe',
] as const;
export type SfxName = (typeof SFX_NAMES)[number];

/** Những tiếng làm giật mình, giảm một nửa khi bật tùy chọn giảm hù dọa. */
export const SCARY = new Set<SfxName>(['bao-khoc', 'goi-sau-lung', 'hien-hinh', 'trung-don', 'tre-khoc', 'cuoi-lanh', 'dao-ngan']);

export const tensionFor = (distance: number): number => Math.min(1, Math.max(0, (12 - distance) / 10));

export interface Theme { notes: number[]; type: OscillatorType; cutoff: number; drone: number; wind: number; events: [ThemeEvent, number][] }
export type ThemeEvent = 'chuong-gio' | 'go-keu' | 'lach-tach' | 'khoc-xa' | 'thi-tham' | 'trong' | 'cho-tru' | 'de-keu' | 'dong-ho' | 'mo-ca' | 'nho-giot' | 'tu-lanh' | 'qua-xa' | 'cuoi-khe' | 'trong-xa' | 'tieng-nuoc' | 'coc-go' | 'ung-uc' | 'cuu-xa' | 'bip-xa' | 're-song' | 'cho-sua-xa' | 'rong-ngay' | 'kim-xam' | 'mong-meo' | 'hat-xa' | 'may-khau' | 'coc-xa' | 'gai-xa' | 'gian-bo-xa' | 'may-xe' | 'dai-xe' | 'lua-reo' | 'ken-xa' | 'chuot-xa' | 'doi-xa' | 'keo-xa' | 'tre-cuoi' | 'thuoc-xa' | 'mau-sui' | 'ngan-nga' | 'dua-ren' | 'gio-ma' | 'bot-nuoc' | 'ong-nuoc-xa' | 'co-gam' | 'nhai-xa' | 'chim-se' | 'sau-duc' | 'ho-xa' | 'den-nhap' | 'la-chuoi';

/** events: [loại, số giây trung bình giữa hai lần]. */
export const THEMES: Record<ThemeName, Theme> = {
  tiem: { notes: [73.4, 110, 146.8], type: 'triangle', cutoff: 420, drone: 0.05, wind: 0.012, events: [['chuong-gio', 9], ['go-keu', 14], ['lach-tach', 1.3]] },
  'nha-ta-dao': { notes: [49, 51.9, 73.4], type: 'sawtooth', cutoff: 170, drone: 0.075, wind: 0.045, events: [['khoc-xa', 13], ['thi-tham', 8], ['go-keu', 11]] },
  'lang-hoang': { notes: [43.7, 46.2, 65.4], type: 'sawtooth', cutoff: 150, drone: 0.06, wind: 0.09, events: [['go-keu', 6], ['thi-tham', 15], ['cho-tru', 17], ['de-keu', 1.6]] },
  'biet-thu': { notes: [51.9, 77.8, 82.4], type: 'triangle', cutoff: 240, drone: 0.07, wind: 0.02, events: [['dong-ho', 1], ['mo-ca', 7], ['thi-tham', 13], ['go-keu', 17]] },
  'lau-dem': { notes: [46.2, 69.3, 73.4], type: 'triangle', cutoff: 200, drone: 0.07, wind: 0.05, events: [['dong-ho', 1], ['cuoi-khe', 16], ['go-keu', 9], ['de-keu', 3]] },
  'chung-cu': { notes: [55, 58.3, 116.5], type: 'sine', cutoff: 300, drone: 0.075, wind: 0.03, events: [['nho-giot', 2.6], ['tu-lanh', 12], ['thi-tham', 9], ['khoc-xa', 19]] },
  'tiem-dem': { notes: [41.2, 61.7, 65.4], type: 'triangle', cutoff: 230, drone: 0.065, wind: 0.05, events: [['de-keu', 1.8], ['qua-xa', 11], ['go-keu', 12], ['chuong-gio', 15]] },
  'da-bao-hien': { notes: [38.9, 58.3, 61.7], type: 'sawtooth', cutoff: 160, drone: 0.07, wind: 0.06, events: [['trong-xa', 9], ['khoc-xa', 15], ['chuong-gio', 12], ['go-keu', 8]] },
  'thien-long': { notes: [49, 73.4, 77.8], type: 'triangle', cutoff: 220, drone: 0.07, wind: 0.025, events: [['trong-xa', 11], ['thi-tham', 8], ['cuoi-khe', 17], ['dong-ho', 1]] },
  'tieu-my': { notes: [51.9, 55, 103.8], type: 'sine', cutoff: 280, drone: 0.075, wind: 0.03, events: [['tieng-nuoc', 5], ['tu-lanh', 12], ['nho-giot', 2.2], ['thi-tham', 14]] },
  'cong-truong': { notes: [36.7, 55, 58.3], type: 'sawtooth', cutoff: 150, drone: 0.065, wind: 0.08, events: [['coc-go', 6], ['khoc-xa', 14], ['go-keu', 10], ['thi-tham', 12]] },
  'ho-mau': { notes: [38.9, 41.2, 77.8], type: 'triangle', cutoff: 210, drone: 0.08, wind: 0.045, events: [['ung-uc', 2.4], ['nho-giot', 3.5], ['khoc-xa', 16], ['thi-tham', 11]] },
  'son-trang': { notes: [46.2, 58.3, 92.5], type: 'triangle', cutoff: 230, drone: 0.065, wind: 0.035, events: [['de-keu', 2], ['cuu-xa', 9], ['nho-giot', 4], ['khoc-xa', 15]] },
  'can-ho-khai': { notes: [51.9, 55, 103.8], type: 'sine', cutoff: 280, drone: 0.06, wind: 0.015, events: [['bip-xa', 6], ['re-song', 7], ['dong-ho', 1], ['thi-tham', 13]] },
  'duong-vang': { notes: [43.7, 46.2, 87.3], type: 'triangle', cutoff: 220, drone: 0.07, wind: 0.06, events: [['de-keu', 2.2], ['re-song', 5], ['khoc-xa', 14], ['tieng-nuoc', 8]] },
  'trai-cho': { notes: [41.2, 49, 61.7], type: 'triangle', cutoff: 230, drone: 0.07, wind: 0.04, events: [['cho-sua-xa', 4], ['cho-tru', 13], ['go-keu', 8], ['de-keu', 3]] },
  'ky-tuc-xa': { notes: [36.7, 38.9, 73.4], type: 'sine', cutoff: 240, drone: 0.075, wind: 0.03, events: [['thi-tham', 7], ['khoc-xa', 13], ['nho-giot', 4], ['go-keu', 8], ['trong', 5]] },
  'bai-tha-ma': { notes: [41.2, 46.2, 82.4], type: 'triangle', cutoff: 230, drone: 0.065, wind: 0.07, events: [['de-keu', 2.4], ['qua-xa', 9], ['cuoi-khe', 11], ['thi-tham', 8]] },
  'ho-phu-tien': { notes: [34.6, 41.2, 69.3], type: 'triangle', cutoff: 220, drone: 0.08, wind: 0.09, events: [['tieng-nuoc', 2.6], ['trong-xa', 9], ['khoc-xa', 15], ['nho-giot', 3]] },
  'bai-am-mieu': { notes: [32.7, 49, 51.9], type: 'triangle', cutoff: 200, drone: 0.08, wind: 0.08, events: [['nho-giot', 2.2], ['mo-ca', 9], ['thi-tham', 11], ['go-keu', 7], ['trong-xa', 16]] },
  'hong-ngoc': { notes: [38.9, 55, 58.3], type: 'sawtooth', cutoff: 170, drone: 0.075, wind: 0.04, events: [['trong-xa', 8], ['khoc-xa', 11], ['cuoi-khe', 13], ['lach-tach', 1.4], ['thi-tham', 9]] },
  'linh-van-quan': { notes: [36.7, 43.7, 55], type: 'triangle', cutoff: 210, drone: 0.075, wind: 0.06, events: [['ung-uc', 3.4], ['nho-giot', 2.8], ['chuong-gio', 8], ['trong-xa', 14], ['thi-tham', 11]] },
  'hoang-mieu': { notes: [38.9, 46.2, 77.8], type: 'triangle', cutoff: 230, drone: 0.065, wind: 0.07, events: [['de-keu', 2.6], ['go-keu', 6], ['khoc-xa', 13], ['thi-tham', 9], ['cho-sua-xa', 12]] },
  'lac-long': { notes: [32.7, 49, 58.3], type: 'sine', cutoff: 200, drone: 0.09, wind: 0.05, events: [['rong-ngay', 6.5], ['nho-giot', 2.4], ['thi-tham', 13], ['tieng-nuoc', 9]] },
  'tiem-xam': { notes: [41.2, 43.7, 61.7], type: 'triangle', cutoff: 250, drone: 0.06, wind: 0.03, events: [['kim-xam', 7], ['qua-xa', 8], ['go-keu', 5], ['khoc-xa', 17], ['thi-tham', 10]] },
  'thon-han': { notes: [36.7, 55, 73.4], type: 'triangle', cutoff: 240, drone: 0.06, wind: 0.1, events: [['mong-meo', 4.6], ['de-keu', 3.5], ['go-keu', 6], ['cho-tru', 16], ['cho-sua-xa', 13]] },
  'tay-son': { notes: [32.7, 41.2, 69.3], type: 'sine', cutoff: 230, drone: 0.08, wind: 0.09, events: [['go-keu', 3.2], ['qua-xa', 9], ['nho-giot', 4], ['cuoi-khe', 15], ['chuong-gio', 10]] },
  'khu-tap-the': { notes: [46.2, 55, 87.3], type: 'sine', cutoff: 270, drone: 0.065, wind: 0.02, events: [['nho-giot', 1.9], ['hat-xa', 9], ['tu-lanh', 13], ['tieng-nuoc', 7], ['go-keu', 15]] },
  'xuong-may': { notes: [38.9, 41.2, 82.4], type: 'triangle', cutoff: 220, drone: 0.07, wind: 0.04, events: [['may-khau', 6], ['thi-tham', 9], ['go-keu', 7], ['khoc-xa', 16], ['nho-giot', 8]] },
  'hang-vang': { notes: [49, 65.4, 98], type: 'sine', cutoff: 330, drone: 0.07, wind: 0.03, events: [['coc-xa', 4.5], ['nho-giot', 2.2], ['tieng-nuoc', 5], ['chuong-gio', 12]] },
  'nha-ho-lam': { notes: [43.7, 46.2, 92.5], type: 'triangle', cutoff: 230, drone: 0.07, wind: 0.025, events: [['dong-ho', 1], ['gai-xa', 5.5], ['go-keu', 9], ['thi-tham', 12]] },
  'can-ho-quan': { notes: [36.7, 38.9, 73.4], type: 'triangle', cutoff: 210, drone: 0.07, wind: 0.02, events: [['gian-bo-xa', 3.5], ['nho-giot', 3], ['khoc-xa', 17], ['go-keu', 9]] },
  'bai-xe': { notes: [41.2, 49, 82.4], type: 'sawtooth', cutoff: 190, drone: 0.06, wind: 0.08, events: [['may-xe', 6], ['hat-xa', 11], ['dai-xe', 14], ['cho-sua-xa', 19]] },
  'lo-gach': { notes: [38.9, 46.2, 77.8], type: 'triangle', cutoff: 240, drone: 0.08, wind: 0.07, events: [['lua-reo', 2.6], ['ken-xa', 13], ['thi-tham', 8], ['go-keu', 10]] },
  'phu-chuot': { notes: [43.7, 51.9, 87.3], type: 'triangle', cutoff: 260, drone: 0.07, wind: 0.05, events: [['chuot-xa', 3.8], ['ken-xa', 9], ['trong', 5.5], ['go-keu', 12]] },
  'hang-doi': { notes: [32.7, 38.9, 65.4], type: 'triangle', cutoff: 200, drone: 0.08, wind: 0.05, events: [['doi-xa', 4], ['nho-giot', 3], ['thi-tham', 11], ['go-keu', 15]] },
  'doi-mo': { notes: [41.2, 46.2, 82.4], type: 'triangle', cutoff: 280, drone: 0.05, wind: 0.13, events: [['de-keu', 3], ['qua-xa', 9], ['go-keu', 8], ['chuong-gio', 15]] },
  'tiem-cat-toc': { notes: [46.2, 49, 92.5], type: 'triangle', cutoff: 300, drone: 0.06, wind: 0.02, events: [['keo-xa', 4.5], ['dong-ho', 1], ['thi-tham', 9], ['cuoi-khe', 16]] },
  'lang-gom': { notes: [36.7, 43.7, 73.4], type: 'sawtooth', cutoff: 190, drone: 0.07, wind: 0.09, events: [['lua-reo', 3], ['khoc-xa', 13], ['thi-tham', 6], ['go-keu', 11]] },
  'nha-tre': { notes: [43.7, 46.2, 87.3], type: 'triangle', cutoff: 270, drone: 0.06, wind: 0.05, events: [['thuoc-xa', 6], ['tre-cuoi', 11], ['go-keu', 7], ['dong-ho', 1]] },
  'san-thuong': { notes: [34.6, 41.2, 69.3], type: 'sawtooth', cutoff: 180, drone: 0.08, wind: 0.14, events: [['mau-sui', 2.4], ['thi-tham', 8], ['chuong-gio', 13], ['go-keu', 12]] },
  'nha-ho-lieu': { notes: [38.9, 41.2, 77.8], type: 'triangle', cutoff: 290, drone: 0.06, wind: 0.03, events: [['ngan-nga', 9], ['go-keu', 4], ['cuoi-khe', 13], ['trong', 17]] },
  'ruong-dua': { notes: [36.7, 49, 73.4], type: 'triangle', cutoff: 230, drone: 0.06, wind: 0.12, events: [['dua-ren', 6], ['nho-giot', 5], ['go-keu', 10], ['thi-tham', 14]] },
  'hoang-tuyen': { notes: [36.7, 41.2, 55], type: 'triangle', cutoff: 220, drone: 0.07, wind: 0.16, events: [['gio-ma', 6], ['chuong-gio', 9], ['thi-tham', 7], ['trong-xa', 15]] },
  'day-song': { notes: [32.7, 38.9, 65.4], type: 'sine', cutoff: 170, drone: 0.1, wind: 0.02, events: [['bot-nuoc', 2.2], ['go-keu', 9], ['thi-tham', 11], ['tieng-nuoc', 6]] },
  'khach-san': { notes: [41.2, 43.7, 82.4], type: 'triangle', cutoff: 260, drone: 0.06, wind: 0.03, events: [['ong-nuoc-xa', 5], ['nho-giot', 2.6], ['tu-lanh', 9], ['khoc-xa', 17]] },
  'thanh-giang': { notes: [34.6, 41.2, 51.9], type: 'triangle', cutoff: 230, drone: 0.07, wind: 0.13, events: [['nhai-xa', 6], ['gio-ma', 9], ['go-keu', 10], ['qua-xa', 16]] },
  'mao-nhi-son': { notes: [49, 58.3, 73.4], type: 'triangle', cutoff: 340, drone: 0.045, wind: 0.08, events: [['chim-se', 5], ['sau-duc', 3.6], ['go-keu', 8], ['tieng-nuoc', 7]] },
  'nha-xac': { notes: [38.9, 41.2, 77.8], type: 'sine', cutoff: 210, drone: 0.075, wind: 0.02, events: [['den-nhap', 4], ['ho-xa', 7], ['tu-lanh', 9], ['nho-giot', 3.4]] },
  'rung-chuoi': { notes: [43.7, 51.9, 65.4], type: 'triangle', cutoff: 280, drone: 0.05, wind: 0.09, events: [['chuong-gio', 4.5], ['la-chuoi', 3.8], ['de-keu', 5], ['ngan-nga', 17]] },
  'nha-mieu': { notes: [43.7, 49, 87.3], type: 'triangle', cutoff: 310, drone: 0.05, wind: 0.07, events: [['co-gam', 3.4], ['lua-reo', 5], ['go-keu', 9], ['chuong-gio', 14]] },
  'dau-phap': { notes: [41.2, 43.7, 61.7], type: 'sawtooth', cutoff: 260, drone: 0.1, wind: 0.05, events: [['trong', 0.75], ['thi-tham', 5]] },
  'im-lang': { notes: [], type: 'sine', cutoff: 100, drone: 0, wind: 0, events: [] },
};
