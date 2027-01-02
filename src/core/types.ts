import type { ActKind } from './acts';
export type He =
  | 'oan-hon' | 'thi' | 'sat' | 'yeu' | 'trung-co' | 'khi-linh' | 'ta-than' | 'thuy-tuy';
export type Dong = 'gao-nep' | 'duong-hoa' | 'loi' | 'tran' | 'sat-khi' | 'doc' | 'duong-moc';
export type ItemId = 'gao-nep' | 'nen-trang' | 'giay-chu-sa' | 'hoi-khi-dan' | 'long-ga' | 'dau-an' | 'ga-trong'
  | 'phi-dao' | 'tro-nhang' | 'bu-nhin' | 'kim-bac'
  | 'mau-dao-phu' | 'canh-du' | 'bua-khac-quy'
  | 'go-tao' | 'nuoc-bua' | 'album-anh' | 'muoi'
  | 'phieu-cam' | 'hop-dao' | 'bot-tieu'
  | 'may-anh' | 'xuc-xac-vo' | 'moc-cau'
  | 'dui-go-tao' | 'tien-giay'
  | 'bot-xuong' | 'keo-cu' | 'toi'
  | 'bat-me' | 'muc-chu-sa' | 'gao-dua'
  | 'kiem-go-dao' | 'day-thong-long' | 'ngoc-boi' | 'tui-thom'
  | 'lo-thuy-tinh' | 'huong-dan' | 'khoa-am' | 'vo-dau-me'
  | 'guong-dong' | 'gio-tao' | 'den-dau' | 'cui-kho'
  | 'tui-bi' | 'tinh-tam-lien' | 'xau-khoa' | 'nuoc-ngai'
  | 'o-giay' | 'thap-da' | 'tro-kim' | 'trung-luoc'
  | 'ganh-thoc' | 'binh-phun' | 'chuong-thi' | 'rom-the-than'
  | 'ao-blouse' | 'bua-tran-cua' | 'dinh-go-dao' | 'ao-liem' | 'luoi-bac' | 'tinh-ue-huong' | 'cuon-chi-do' | 'dao-dich-dung'
  | 'bat-hung-le' | 'kim-vang' | 'guong-cot' | 'bui-xui'
  | 'binh-dau-me' | 'rua-da' | 'den-tim-sen' | 'bua-thoat-hiem'
  | 'nen-chan-ngon' | 'giap-da-rong' | 'luc-lac-dong' | 'gang-tay-ong-noi' | 'day-dong' | 'den-don-bong' | 'qua-can-chi-do' | 'thuoc-dan-co'
  | 'ten-chu-sa' | 'tro-huong' | 'moc-vo-tinh' | 'ao-rong' | 'keo-tinh-cot' | 'vo-ruou-nep' | 'bua-giu-cua' | 'nuoc-mat-ve'
  | 'den-soi-bong' | 'cong-sat-cu' | 'ngu-hanh-phu' | 'den-bao' | 'day-dai-diu' | 'kim-theu-cu' | 'dao-tre-got'
  | 'gao-nuoc-am' | 'giay-de-dong' | 'khan-lau-muc' | 'gang-da-trau' | 'quan-bach-ban' | 'luoi-bat-am' | 'am-hoa-phu'
  | 'dui-trong' | 'gai-bo-ket' | 'bua-dinh-than' | 'den-cong-duc';
export type TalismanId = 'tru-ta' | 'tran-quy' | 'ho-than' | 'dan-lo' | 'loi';
export type RelicId = 'day-chuyen-xuong' | 'tien-quy-doi' | 'da-ran-me' | 'da-ran-con' | 'hu-am-tram' | 'long-quy-nha'
  | 'quy-dau-dao' | 'tram-phuong' | 'thi-dau'
  | 'tieu-quan-tai' | 'thach-cam-duong' | 'yeu-dan'
  | 'dien-thoai-am' | 'dao-lot-da' | 'hac-tan'
  | 'hop-nhan' | 'xuc-xac-xuong' | 'ngu-kinh-thach'
  | 'nguyen-luc-thach' | 'chu-hy-chay'
  | 'tim-linh-chi' | 'giay-uyen-uong' | 'lo-phong-hon'
  | 'sung-giao' | 'da-ngu-quy' | 'chuong-meo'
  | 'binh-hoa-nut' | 'to-vang' | 'tien-kim-thiem' | 'thuoc-lo-ban'
  | 'goi-tang' | 'chia-khoa-xe' | 'dong-tam-toa' | 'den-cong-duc'
  | 'luan-hoi-kinh' | 'qua-can' | 'dao-cao' | 'tu-am-bon'
  | 'thuoc-phat' | 'diem-vuong-thiep' | 'hi-phuc' | 'liem-xuong'
  | 'den-ba-chi' | 've-xe-44' | 'cuon-phim' | 'dau-co-vai'
  | 'hac-van-thach' | 'trung-sau-do' | 'giay-di-am' | 'hoa-chuoi-kho'
  | 'trong-chan-voi' | 'hong-ngoc-tim' | 'da-heo-tinh' | 'dao-mo-heo'
  | 'dong-phuc-y-ta' | 'hat-sen-do' | 'chay-go' | 'hoa-loa-ken' | 'hoa-phach' | 'mat-na-vang' | 'goi-gom' | 'mau-da-chi-duong'
  | 'nam-quy-khoc' | 'nguoi-giay-the-mang' | 'hop-phan-ngoc-dung' | 'duoi-ho-ly'
  | 'su-tu-chan-giay' | 'vay-hai-mau' | 'nen-tim-quy' | 'am-linh-chau'
  | 'gay-phu-ke' | 'rang-sa-trung' | 'khan-voan-ca-nu' | 'la-ban-cuu-tinh' | 'nanh-thuy-tinh' | 'dao-ngan-khong-bong' | 'kim-phut-gi' | 'hu-co-cam'
  | 'canh-lieu-am' | 'day-cho-den' | 'nanh-luc-mao' | 'dao-bep-vay-ca' | 'khan-hi-phai' | 'an-ha-ba' | 'cuon-to-hong' | 've-ngoc-cam'
  | 'giay-mua-lua' | 'ao-khoac-dong-phuc' | 'ngon-tay-phan-quan' | 'vot-mi-tre' | 'vong-co-cho' | 'hat-truong-sinh' | 'bao-thap-bun'
  | 'chu-hi-cat-giay' | 'co-ngu-quy' | 'but-long-chu' | 'am-nguu-hoang' | 'quan-vang-thu-bay' | 'long-tuoc-xuong' | 'ho-lo-ta-dao';
export type StaffId = 'ho-tu' | 'hac-tu';
export type EnemyId = 'quy-da-anh' | 'nga-quy' | 'xa-mau' | 'ran-con' | 'ty-ty-bai' | 'tieu-quy'
  | 'quy-dau-dao' | 'tan-nuong' | 'tieu-my'
  | 'bup-be-bun' | 'huyet-thuy-quy' | 'luon-mat-nguoi'
  | 'niem-linh' | 'quy-da-nguoi' | 'am-khuyen'
  | 'to-mau-am-thai' | 'quy-co-bac' | 'ngu-yeu'
  | 'bach-mao-cuong' | 'hong-bach-sat'
  | 'linh-chi' | 'uyen-uong' | 'tinh-sat'
  | 'hac-giao' | 'ngu-quy' | 'mieu-sat'
  | 'binh-nu' | 'bach-phat-quy' | 'kim-thiem' | 'mong-tay-quy'
  | 'tang-sat' | 'xe-ma' | 'phung-ba' | 'lao-chuot'
  | 'doi-yeu' | 'can-quy' | 'thien-dien' | 'chau-am'
  | 'vien-truong' | 'huyen-am' | 'hi-than' | 'lao-gu'
  | 'ac-quy' | 'bun-linh' | 'quy-bon' | 'hong-long'
  | 'bia-gai' | 'thu-tinh' | 'benh-quy' | 'hoa-my-nhan'
  | 'giang-dau' | 'phi-dau' | 'heo-nai' | 'heo-dau-nguoi'
  | 'y-ta-dam-mau' | 'so-chin' | 'cuong-thi-xanh' | 'hoa-bai-nguyet' | 'dao-si-da-la' | 'mat-na-cuoi' | 'yeu-goi' | 'do-te-dem-mua'
  | 'quy-me-khoc' | 'truong-nguoi-giay' | 'ngoc-dien' | 'ho-ly-ba-duoi'
  | 'su-tu-nuot-loc' | 'song-dau-xa' | 'lao-khi-nen' | 'trai-tinh'
  | 'linh-quan-quy' | 'sa-trung-mau' | 'ca-nu-sa-mac' | 'thi-tuong-cuu-tinh' | 'lang-vuong-cat' | 'anh-sat' | 'dong-ho-doi-no' | 'co-luoi-dai'
  | 'am-lieu-ba' | 'xac-om-thuyen' | 'luc-mao-cuong' | 'ngu-yeu-dau-bep' | 'tan-nuong-kieu-do' | 'ha-ba-gia' | 'am-ba-moi' | 'kim-thien-co'
  | 'giay-mua-mau' | 'chi-dai-ao-khoac' | 'cuc-ac-chi-cot' | 'ba-ban-mi-ca' | 'cho-mat-nguoi' | 'tieu-lao-nhan' | 'ne-phuoc-linh'
  | 'chu-hi-do' | 'on-thuong' | 'chu-thu-le' | 'bo-dien' | 'bay-quan-vang' | 'tuoc-xuong' | 'uu-nhen';
export type Difficulty = 'de' | 'thuong' | 'kho';

export interface Vec2 { x: number; z: number }
export interface Stats { duongKhi: number; phapLuc: number; tamTri: number }

export interface ItemDef {
  id: ItemId; name: string; desc: string; price: number;
  dong: Dong | null; damage: number; castTime: number; mana: number; usable: boolean;
  /** Món này chỉ được nhắc tới trong cách trị từ vụ này trở đi. */
  from?: number;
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
  /** Đỡ một đòn trong từng này giây; tâm trí hồi lại. */
  shield?: number; mind?: number;
  /** Địch ngẩn ra, hở sườn từng này giây. */
  expose?: number;
}
export interface StaffDef { id: StaffId; name: string; skill: string; cost: number; seconds: number; cooldown: number;
  /** Không ra chắn mà lôi tà vật đang lẩn ra, làm nó hở sườn từng này giây. */
  bark?: number;
}
export interface AttackDef {
  id: string; name: string; telegraph: number; range: number;
  duongKhi: number; tamTri: number; cooldown: number;
  /** Trúng đòn này thì nó lấy lại từng này sát khí. */
  feed?: number;
  /** Trúng đòn này thì bị mê từng này giây, phải cắn đầu lưỡi mới tỉnh. */
  charm?: number;
  /** Trúng đòn này thì nó bám chặt vào người từng này giây, phải giật ra. */
  latch?: number;
  /** Chém thêm một nhát liền sau, chỉ báo trước từng này giây. */
  again?: number;
  /** Câu hỏi: ai đánh trả hay dùng đồ trong lúc nó hỏi thì trúng đòn, im lặng thì thoát. */
  hush?: boolean;
  /** Trúng đòn này thì chân nặng, bước chậm từng này giây. */
  pinch?: number;
  /** Lúc vòng đỏ đang đầy thì hút người chơi về phía nó, mét mỗi giây. */
  pull?: number;
  /** Trúng đòn này thì vai nặng thêm một bậc: roi chậm, né lâu hồi. */
  burden?: boolean;
  /** Nhảy lên cao rồi rơi xuống đúng chỗ người chơi đứng lúc báo, trúng ai trong từng này mét. Rơi hụt thì hở sườn. */
  pounce?: number;
  /** Đi cùng pounce: chỉ cánh tay vươn tới vả xuống, thân vẫn đứng nguyên chỗ và vẫn quất trúng được. */
  slam?: boolean;
  /** Nhổ tơ vào chỗ người chơi đứng lúc báo, trúng ai trong từng này mét; tơ dính lại đó làm chậm chân. */
  web?: number;
  /** Phóng thẳng một đường khóa hướng từ lúc báo, rộng từng này mét về mỗi bên; trúng thì bị kéo về phía nó. */
  lane?: number;
  /** Cắm tay xuống nền: từng này đợt móng mọc lên lần lượt ngay dưới chân người chơi. */
  volley?: number;
  /** Đi cùng lane: chính nó lao dọc vệt, mét mỗi giây. Đâm vào tường thì choáng. */
  ram?: number;
  /** Thả ra từng này đàn nhỏ bò theo chân người chơi. */
  brood?: number;
  /** Trúng đòn này thì bị thu nhỏ từng này giây: roi còn nửa sức, bước chậm. */
  shrink?: number;
  /** Gào khắp phòng: chỉ nấp sau cột mới thoát, cột đỡ được ít lần rồi vỡ. Gào hụt thì nó hụt hơi. */
  wave?: boolean;
  /** Nện xuống đất: vòng chấn động lan ra từng này mét mỗi giây, tới chân mới đau. */
  ripple?: number;
  /** Cắt trộm lọn tóc rồi bỏ chạy: không giành lại trong từng này giây thì bị cạo âm đầu. */
  snip?: number;
  /** Vãi từng này thỏi vàng giả quanh người chơi; giẫm vào là mắc nợ. */
  gild?: number;
  /** Đòi nợ: mỗi thỏi vàng đã nhận mất từng này dương khí, né không được. */
  collect?: number;
  /** Nghe tiếng động mà lao tới: đánh vào chỗ người chơi gây ồn lần cuối, trúng ai trong từng này mét. Chạy, vung roi, dùng đồ là ồn; đi bộ thì không. */
  hark?: number;
  /** Thả dấu chân máu đi lại đúng đường người chơi vừa đi trong từng này giây; đứng lại là bị đạp trúng gót, dắt nó giẫm lên chủ thì chủ hở sườn. */
  trace?: number;
  /** Mặt cười: đang quay mặt về phía nó thì khuỵu gối, quay lưng thì thoát. Né không được. */
  stare?: boolean;
  /** Trúng đòn này thì ngứa từng này giây: vung roi là gãi, mất dương khí và ngứa lâu thêm. */
  itch?: number;
  /** Gọi gió phệ hồn thổi trong từng này giây: phải quay mặt vào gió, quay lưng là hồn bị cuốn. Chịu được hết cơn thì nó hở sườn. */
  gale?: number;
  /** Dựng vách bùn vây quanh người: không quất vỡ vách trong từng này giây thì bị ép. */
  cage?: number;
  /** Trúng đòn này thì da hóa đá thêm từng này phần, cứ để là lan dần; né người thì giũ bớt. */
  stone?: number;
  /** Chạy một vòng quanh người chơi trong từng này giây, để lại lửa; vòng khép mà còn ở trong thì cháy. */
  coil?: number;
  /** Ba nan gai đen xoay quanh nó trong từng này giây: chạy cùng chiều để gai khỏi quét trúng. */
  wheel?: number;
  /** Tự châm lửa vào mình: không quất đủ roi cho tắt trong từng này giây thì lửa bùng. */
  kindle?: number;
  /** Thở bệnh khí thành luồng trong từng này giây, quay theo người: phải vòng ra sau lưng. */
  plague?: number;
  /** Buộc chỉ đỏ vào chân trong từng này giây: chạy ra thì chỉ thắt, đi thẳng tới quất thì nó thả. */
  thread?: number;
  /** Đánh từng này tiếng trống: trống vang thì đứng im, vang xong thì rời chỗ. */
  drum?: number;
  /** Đuổi theo người trong từng này giây: dụ cho nó lao qua cọc gai thì vướng. */
  snag?: number;
  /** Húc thẳng rồi dội vách từng này lần theo vệt báo trước. */
  bounce?: number;
  /** Nhìn cho người mọc mũi heo: từng này giây phải vào được quầng đèn. */
  hex?: number;
  /** Thả con quỷ đồng sinh vồ từng này lần theo đường thẳng: dụ nó vồ trúng chính chủ. */
  twin?: number;
  /** Nhựa đen ngập sân trong từng này giây, chỉ còn một đảo khô trôi chậm và nhỏ dần. */
  tar?: number;
  /** Nhảy theo người trong từng này giây: kéo dây mực chạy đủ một vòng quanh nó thì trói được. */
  wrap?: number;
  /** Từng này luống hoa nở lần lượt ở bốn góc sân, rồi nổ lại đúng thứ tự ấy. */
  bloom?: number;
  /** Quăng từng này viên hỏa đan có ngòi: quất cho bật ngược về phía kẻ quăng. */
  pills?: number;
  /** Rắn tai khí bám theo người trong từng này giây: dụ nó tự cắn vào mình nó. */
  viper?: number;
  /** Từng này quả bóng bay mặt cười khép vòng, chỉ một quả khóc là thật. */
  balloons?: number;
  /** Chiêu riêng của các vụ từ 63, nằm trong acts.ts. */
  act?: ActKind;
  /** Lặn dưới nước rồi trồi lên vồ từng này lần: quất đúng lúc nó trồi. */
  dive?: number;
}
export interface EnemyDef {
  id: EnemyId; name: string; he: He; satKhi: number; speed: number; attacks: AttackDef[];
  /** Cứ every giây lại lẩn mất gone giây rồi hiện ra sau lưng người chơi. */
  vanish?: { every: number; gone: number };
  /** Da cứng: roi liễu chỉ còn từng này phần khi nó chưa hở. */
  armor?: number;
  /** Đánh hụt hoặc bị ôm lại thì hở từng này giây. */
  whiff?: number;
  /** Bùa dán lên người nó thì trượt xuống. */
  bareSkin?: boolean;
  /** Săn theo hơi thở: đứng yên `still` giây thì nó mất dấu `hold` giây, quất lúc ấy thì nó hở `open` giây. `rest` giây sau mới lừa được nữa. */
  breath?: { still: number; hold: number; rest: number; open: number };
  /** Không trúng đòn nào trong after giây thì vết thương tự khép, mỗi giây lại rate sát khí. */
  mend?: { after: number; rate: number };
  /** Trước mặt là vảy cứng, sau lưng là chỗ mềm: hệ số của roi liễu. Nó quay người tối đa turn rad mỗi giây, lúc sắp ra đòn thì đứng im hướng. */
  flank?: { front: number; back: number; turn: number };
  /** Vòng xương che thân: còn khúc nào thì roi chỉ ăn guard phần, mỗi roi rụng một khúc. Rụng hết thì hở open giây, để yên regrow giây thì mọc lại đủ. */
  shell?: { plates: number; guard: number; open: number; regrow: number };
  /** Thân to: roi với tới từ xa hơn từng này mét, nó cũng dừng xa hơn. */
  girth?: number;
  /** Cứ every giây lại tách thành count bóng giống hệt quanh người chơi trong hold giây. Trúng bóng thật thì hở open giây, trúng bóng giả thì bị lửa táp burn dương khí. */
  decoy?: { every: number; count: number; radius: number; hold: number; open: number; burn: number };
  /** Sát khí xuống dưới từng mốc thì đổi bộ đòn và tốc độ. */
  phases?: { below: number; speed: number; attacks: AttackDef[] }[];
  /** Cứ every giây lại chui xuống cống gone giây rồi trồi lên ở miệng cống đang sủi. Giẫm lên miệng ấy thì nó kẹt, hở sườn daze giây. */
  pipes?: { every: number; gone: number; daze: number };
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
  /** Chuyện sau khi xong vụ, kể ở màn hình kết quả lần đầu. */
  after?: string;
}

export const dist = (a: Vec2, b: Vec2): number => Math.hypot(a.x - b.x, a.z - b.z);
