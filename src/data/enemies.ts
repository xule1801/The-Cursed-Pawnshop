import type { EnemyDef, EnemyId } from '../core/types';

export const QUY_DA_ANH: EnemyDef = {
  id: 'quy-da-anh', name: 'Quỷ Đa Ảnh', he: 'oan-hon', satKhi: 600, speed: 2.2,
  attacks: [
    { id: 'vuot-bong', name: 'Vuốt bóng', telegraph: 0.6, range: 2, duongKhi: 8, tamTri: 0, cooldown: 2 },
    { id: 'keo-chan', name: 'Kéo chân', telegraph: 1.0, range: 3, duongKhi: 15, tamTri: 0, cooldown: 6 },
    { id: 'tieng-khoc', name: 'Tiếng khóc', telegraph: 1.2, range: 8, duongKhi: 0, tamTri: 15, cooldown: 10 },
  ],
};

/** Sát của người chết đói. Cắn trúng thì hồi sức, nên phải né hoặc trấn nó lại. */
export const NGA_QUY: EnemyDef = {
  id: 'nga-quy', name: 'Ngạ Quỷ Sát', he: 'sat', satKhi: 760, speed: 2.5,
  attacks: [
    { id: 'can-xe', name: 'Cắn xé', telegraph: 0.7, range: 2.1, duongKhi: 9, tamTri: 0, cooldown: 2.2, feed: 30 },
    { id: 'non-bun', name: 'Nôn bùn đen', telegraph: 1.1, range: 3.4, duongKhi: 15, tamTri: 0, cooldown: 7 },
    { id: 'con-doi', name: 'Cơn đói', telegraph: 1.3, range: 8, duongKhi: 0, tamTri: 14, cooldown: 11 },
  ],
};

/** Rắn thành tinh mượn tượng Phật. Đòn mê thần không đau, nhưng để lâu thì mất trí. */
export const XA_MAU: EnemyDef = {
  id: 'xa-mau', name: 'Phật Mẫu Ôm Tài', he: 'trung-co', satKhi: 680, speed: 2.4,
  attacks: [
    { id: 'quat-duoi', name: 'Quất đuôi', telegraph: 0.75, range: 2.5, duongKhi: 10, tamTri: 0, cooldown: 2.4 },
    { id: 'phun-noc', name: 'Phun nọc', telegraph: 1.1, range: 3.6, duongKhi: 16, tamTri: 0, cooldown: 7 },
    { id: 'me-than', name: 'Mê thần', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 4, cooldown: 12, charm: 5 },
  ],
};

/** Rắn con trả thù cho mẹ. Hay lẩn xuống gầm rồi trồi lên sau lưng; tiếng cười làm người ta mụ đi. */
export const RAN_CON: EnemyDef = {
  id: 'ran-con', name: 'Rắn Con Đội Lốt', he: 'yeu', satKhi: 700, speed: 2.8, vanish: { every: 9, gone: 1.3 },
  attacks: [
    { id: 'mo-can', name: 'Mổ cắn', telegraph: 0.65, range: 2.3, duongKhi: 10, tamTri: 0, cooldown: 2.2 },
    { id: 'quan-siet', name: 'Quấn siết', telegraph: 1.05, range: 3.2, duongKhi: 17, tamTri: 0, cooldown: 7 },
    { id: 'cuoi-lanh', name: 'Tiếng cười lạnh', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 5, cooldown: 13, charm: 4 },
  ],
};

/** Hồn người bị ép vào âm bài. Bám trần nhà, thả tóc xuống. */
export const TY_TY_BAI: EnemyDef = {
  id: 'ty-ty-bai', name: 'Tỷ Tỷ Bài', he: 'oan-hon', satKhi: 780, speed: 2.5, vanish: { every: 11, gone: 1.7 },
  attacks: [
    { id: 'mong-tay', name: 'Móng tay', telegraph: 0.65, range: 2.2, duongKhi: 11, tamTri: 0, cooldown: 2.2 },
    { id: 'gio-am', name: 'Gió âm', telegraph: 1.15, range: 4.2, duongKhi: 17, tamTri: 4, cooldown: 7 },
    { id: 'co-dep-khong', name: 'Ta có đẹp không', telegraph: 1.3, range: 8, duongKhi: 0, tamTri: 17, cooldown: 11 },
  ],
};

/** Thai nhi chưa thành hình bị người ta nuôi. Nhỏ, nhanh, cắn là không nhả. */
export const TIEU_QUY: EnemyDef = {
  id: 'tieu-quy', name: 'Tiểu Quỷ Da Xanh', he: 'oan-hon', satKhi: 760, speed: 3.3,
  attacks: [
    { id: 'cao-chan', name: 'Cào cổ chân', telegraph: 0.6, range: 1.9, duongKhi: 10, tamTri: 0, cooldown: 1.9 },
    { id: 'vo-bam', name: 'Vồ bám', telegraph: 0.95, range: 3.6, duongKhi: 9, tamTri: 0, cooldown: 7, latch: 5 },
    { id: 'khoc-oa', name: 'Tiếng khóc oa oa', telegraph: 1.25, range: 8, duongKhi: 0, tamTri: 17, cooldown: 11 },
  ],
};

/** Đao cùn chém không dứt: nhát đầu trượt thì còn nhát sau. Tiếng oán hồn trong đao làm người ta thấy mình cũng đang cầm đao. */
export const QUY_DAU_DAO: EnemyDef = {
  id: 'quy-dau-dao', name: 'Quỷ Đầu Đao', he: 'khi-linh', satKhi: 640, speed: 2.4,
  attacks: [
    { id: 'chem-ngang', name: 'Chém ngang', telegraph: 0.75, range: 2.4, duongKhi: 11, tamTri: 0, cooldown: 2.4 },
    { id: 'chem-hai-nhat', name: 'Chém hai nhát', telegraph: 1.1, range: 3.3, duongKhi: 14, tamTri: 0, cooldown: 7.5, again: 0.55 },
    { id: 'dau-qua', name: 'Tiếng kêu đau', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 6, cooldown: 13, charm: 4.5 },
  ],
};

/** Cô dâu bị chôn sống cùng người chết. Đoàn rước dâu bằng giấy đi theo hầu. */
export const TAN_NUONG: EnemyDef = {
  id: 'tan-nuong', name: 'Quỷ Tân Nương', he: 'oan-hon', satKhi: 860, speed: 2.5, vanish: { every: 13, gone: 1.5 },
  attacks: [
    { id: 'tay-ao', name: 'Quất tay áo', telegraph: 0.7, range: 2.6, duongKhi: 12, tamTri: 0, cooldown: 2.3 },
    { id: 'khan-voan', name: 'Khăn voan trùm mặt', telegraph: 1.15, range: 3.8, duongKhi: 18, tamTri: 5, cooldown: 7.5 },
    { id: 'ken-cuoi', name: 'Kèn đám cưới', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 19, cooldown: 12 },
  ],
};

/** Cái đầu sống trên xác người khác. Da cứng như sắt, chỉ sợ bị đánh vào cổ. */
export const TIEU_MY: EnemyDef = {
  id: 'tieu-my', name: 'Tiểu Mỹ Quàng Khăn', he: 'thi', satKhi: 780, speed: 2.9, armor: 0.2, whiff: 2.2, bareSkin: true,
  attacks: [
    { id: 'vo-tay', name: 'Vồ', telegraph: 0.7, range: 2.2, duongKhi: 13, tamTri: 0, cooldown: 2.4 },
    { id: 'hat-vang', name: 'Hất văng', telegraph: 1.1, range: 3.3, duongKhi: 20, tamTri: 0, cooldown: 7 },
    { id: 'huong-thi', name: 'Hương thi', telegraph: 1.4, range: 7, duongKhi: 0, tamTri: 6, cooldown: 13, charm: 5 },
  ],
};

/** Vật thế thân nặn bằng đất sét lẫn móng tay và tóc. Nhỏ, nhanh, chui vào tường rồi trồi ra chỗ khác, mượn gạch ngói mà ném. */
export const BUP_BE_BUN: EnemyDef = {
  id: 'bup-be-bun', name: 'Búp Bê Bùn', he: 'khi-linh', satKhi: 760, speed: 3.4, vanish: { every: 9, gone: 1.4 },
  attacks: [
    { id: 'xo-lung', name: 'Xô sau lưng', telegraph: 0.65, range: 2, duongKhi: 12, tamTri: 0, cooldown: 2.2 },
    { id: 'nem-gach', name: 'Gạch rơi', telegraph: 1.15, range: 4.2, duongKhi: 19, tamTri: 0, cooldown: 6.5 },
    { id: 'khoc-du', name: 'Tiếng trẻ khóc trong cọc', telegraph: 1.35, range: 8, duongKhi: 0, tamTri: 20, cooldown: 12 },
  ],
};

/** Người chết đuối trong oán hận tan thành nước máu. Quấn chân ai thì kéo người đó chìm theo. */
export const HUYET_THUY_QUY: EnemyDef = {
  id: 'huyet-thuy-quy', name: 'Huyết Thủy Quỷ', he: 'thuy-tuy', satKhi: 900, speed: 2.3,
  attacks: [
    { id: 'quat-nuoc', name: 'Roi nước', telegraph: 0.75, range: 2.7, duongKhi: 13, tamTri: 0, cooldown: 2.4 },
    { id: 'keo-chim', name: 'Nước quấn chân', telegraph: 1.1, range: 3.8, duongKhi: 10, tamTri: 4, cooldown: 8, latch: 5 },
    { id: 'goi-con', name: 'Tiếng gọi con', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 20, cooldown: 12 },
  ],
};

/** Lươn già ăn thịt người mà mọc ra mặt người. Da phủ chất nhờn, roi quất trượt đi. */
export const LUON_MAT_NGUOI: EnemyDef = {
  id: 'luon-mat-nguoi', name: 'Lươn Mặt Người', he: 'yeu', satKhi: 820, speed: 2.8, armor: 0.25,
  attacks: [
    { id: 'can-tay', name: 'Cắn', telegraph: 0.7, range: 2.3, duongKhi: 14, tamTri: 0, cooldown: 2.4 },
    { id: 'quang-duoi', name: 'Quăng đuôi', telegraph: 1.1, range: 3.6, duongKhi: 21, tamTri: 0, cooldown: 7 },
    { id: 'huong-me', name: 'Hương mê', telegraph: 1.4, range: 7, duongKhi: 0, tamTri: 6, cooldown: 13, charm: 5 },
  ],
};

/** Niệm linh: nỗi nhớ và oán của người chết đọng trong điện thoại. Không có xác, nhảy từ màn hình này sang màn hình khác. */
export const NIEM_LINH: EnemyDef = {
  id: 'niem-linh', name: 'Niệm Linh', he: 'oan-hon', satKhi: 860, speed: 2.7, vanish: { every: 8, gone: 1.3 },
  attacks: [
    { id: 'tay-may', name: 'Tay thò khỏi màn hình', telegraph: 0.7, range: 2.5, duongKhi: 14, tamTri: 0, cooldown: 2.3 },
    { id: 'nhieu-song', name: 'Nhiễu sóng', telegraph: 1.1, range: 3.9, duongKhi: 18, tamTri: 6, cooldown: 7 },
    { id: 'cuoc-goi', name: 'Cuộc gọi lúc nửa đêm', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 21, cooldown: 12 },
  ],
};

/** Bóng đen cầm dao cong. Kẻ giết người thật là cái bao da bọc chuôi dao. */
export const QUY_DA_NGUOI: EnemyDef = {
  id: 'quy-da-nguoi', name: 'Quỷ Da Người', he: 'thi', satKhi: 920, speed: 2.8, vanish: { every: 14, gone: 1.4 },
  attacks: [
    { id: 'lia-dao', name: 'Lia dao', telegraph: 0.7, range: 2.4, duongKhi: 14, tamTri: 0, cooldown: 2.4, again: 0.5 },
    { id: 'tay-da', name: 'Tay da quấn cổ', telegraph: 1.1, range: 3.6, duongKhi: 11, tamTri: 4, cooldown: 8, latch: 5 },
    { id: 'tieng-ren', name: 'Tiếng rên trong radio', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 20, cooldown: 12 },
  ],
};

/** Con đầu đàn: hồn chó luyện bằng cách cho cả bầy cắn nhau tới con cuối cùng. Thù ai thì theo tới chết. */
export const AM_KHUYEN: EnemyDef = {
  id: 'am-khuyen', name: 'Âm Khuyển', he: 'yeu', satKhi: 960, speed: 3.3,
  attacks: [
    { id: 'can-co', name: 'Cắn', telegraph: 0.65, range: 2.3, duongKhi: 15, tamTri: 0, cooldown: 2.3 },
    { id: 'vo-moi', name: 'Vồ mồi', telegraph: 1.1, range: 4, duongKhi: 21, tamTri: 0, cooldown: 6.5 },
    { id: 'tru-dai', name: 'Tru dài', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 20, cooldown: 12 },
  ],
};

/** Âm thai trong tường phòng 404, nuôi bằng tóc của người mẹ bị giấu ở đó. Hình người chỉ là lớp tóc nó bện ra. */
export const TO_MAU_AM_THAI: EnemyDef = {
  id: 'to-mau-am-thai', name: 'Tử Mẫu Âm Thai', he: 'sat', satKhi: 1000, speed: 2.7, vanish: { every: 9, gone: 1.4 },
  attacks: [
    { id: 'quat-toc', name: 'Bím tóc quất ngang', telegraph: 0.7, range: 2.7, duongKhi: 15, tamTri: 0, cooldown: 2.3 },
    { id: 'toc-tran', name: 'Tóc tràn khỏi tường', telegraph: 1.1, range: 4, duongKhi: 12, tamTri: 5, cooldown: 8, latch: 5 },
    { id: 'quy-che-mat', name: 'Quỷ che mắt', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 22, cooldown: 12 },
  ],
};

/** Hạt xúc xắc bằng xương có ý thức riêng, kéo hồn mấy con bạc quanh nó thành một nhà cái ba tay. */
export const QUY_CO_BAC: EnemyDef = {
  id: 'quy-co-bac', name: 'Quỷ Cờ Bạc', he: 'khi-linh', satKhi: 700, speed: 2.8, vanish: { every: 12, gone: 1.3 },
  attacks: [
    { id: 'vo-tien', name: 'Vơ tiền', telegraph: 0.7, range: 2.5, duongKhi: 15, tamTri: 0, cooldown: 3.8, again: 1.05 },
    { id: 'nem-bat', name: 'Hất cả chiếu bạc', telegraph: 1.1, range: 4, duongKhi: 21, tamTri: 0, cooldown: 7 },
    { id: 'ru-choi', name: 'Rủ thêm ván nữa', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 22, cooldown: 12 },
  ],
};

/** Cá trê thành tinh ở Hồ Phủ Tiên, lên cạn thì mượn hình một người đàn bà váy đen. */
export const NGU_YEU: EnemyDef = {
  id: 'ngu-yeu', name: 'Ngư Yêu', he: 'yeu', satKhi: 1090, speed: 2.7,
  attacks: [
    { id: 'quat-rong', name: 'Rong quất', telegraph: 0.7, range: 2.6, duongKhi: 16, tamTri: 0, cooldown: 2.3 },
    { id: 'rong-quan', name: 'Rong quấn cổ', telegraph: 1.1, range: 3.8, duongKhi: 13, tamTri: 4, cooldown: 8, latch: 5 },
    { id: 'tra-con', name: 'Trả con cho ta', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 22, cooldown: 12 },
  ],
};

/** Xác quan võ canh miếu, mọc lông trắng. Tự nó không có ý muốn, khói hương trong tượng giật dây nó. Mù, chỉ lần theo hơi thở. */
export const BACH_MAO_CUONG: EnemyDef = {
  id: 'bach-mao-cuong', name: 'Bạch Mao Cương', he: 'ta-than', satKhi: 1080, speed: 2.9, breath: { still: 0.65, hold: 3.2, rest: 7, open: 3 },
  attacks: [
    { id: 'mong-den', name: 'Móng đen', telegraph: 0.7, range: 2.5, duongKhi: 17, tamTri: 0, cooldown: 2.4 },
    { id: 'nhay-vo', name: 'Nhảy vồ', telegraph: 1.1, range: 4.2, duongKhi: 23, tamTri: 0, cooldown: 6.5 },
    { id: 'thi-khi', name: 'Phun thi khí', telegraph: 1.3, range: 5, duongKhi: 9, tamTri: 20, cooldown: 11 },
  ],
};

/** Đám cưới tầng bốn, đám tang tầng mười bốn, một trận lửa. Khí hỷ và khí tang quyện nhau suốt mười tám năm. */
export const HONG_BACH_SAT: EnemyDef = {
  id: 'hong-bach-sat', name: 'Hồng Bạch Sát', he: 'sat', satKhi: 1140, speed: 2.7, whiff: 1.8,
  attacks: [
    { id: 'tay-ao-do', name: 'Tay áo cưới', telegraph: 0.75, range: 2.7, duongKhi: 15, tamTri: 0, cooldown: 2.4 },
    { id: 'hoi-chu-re', name: 'Có thấy chú rể của ta không?', telegraph: 1.7, range: 9, duongKhi: 16, tamTri: 14, cooldown: 9, hush: true },
    { id: 'lua-hy', name: 'Lửa hỷ', telegraph: 1.15, range: 4, duongKhi: 20, tamTri: 0, cooldown: 7 },
  ],
  phases: [
    { below: 0.68, speed: 2.4, attacks: [
      { id: 'keo-quan-tai', name: 'Vung quan tài', telegraph: 1.0, range: 3.6, duongKhi: 20, tamTri: 0, cooldown: 4.2, again: 1.1 },
      { id: 'khoc-tang', name: 'Khóc tang', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 20, cooldown: 11 },
      { id: 'khan-trang', name: 'Khăn tang quất', telegraph: 0.75, range: 2.7, duongKhi: 15, tamTri: 0, cooldown: 2.6 },
    ] },
    { below: 0.4, speed: 3.1, attacks: [
      { id: 'hai-mat', name: 'Hai mặt cùng chém', telegraph: 0.8, range: 2.8, duongKhi: 15, tamTri: 0, cooldown: 3.8, again: 1.05 },
      { id: 'hoi-chu-re', name: 'Ở lại với ta không?', telegraph: 1.6, range: 9, duongKhi: 18, tamTri: 16, cooldown: 9, hush: true },
      { id: 'hong-bach-hoa', name: 'Lửa hồng bạch', telegraph: 1.15, range: 4.2, duongKhi: 22, tamTri: 4, cooldown: 6.5 },
    ] },
  ],
};

/** Khối thịt đỏ nuôi trong bể nước, mượn bộ mặt trẻ của quán chủ. Người và thịt là một, cắt bên này thì bên kia rỉ máu. */
export const LINH_CHI: EnemyDef = {
  id: 'linh-chi', name: 'Huyết Nhục Linh Chi', he: 'yeu', satKhi: 1180, speed: 2.7, mend: { after: 3.2, rate: 26 },
  attacks: [
    { id: 'tay-thit', name: 'Tay áo thịt', telegraph: 0.7, range: 2.8, duongKhi: 17, tamTri: 0, cooldown: 2.4 },
    { id: 're-mau', name: 'Rễ máu quấn', telegraph: 1.1, range: 4, duongKhi: 14, tamTri: 4, cooldown: 8.5, latch: 5 },
    { id: 'suong-mau', name: 'Sương máu', telegraph: 1.3, range: 5, duongKhi: 12, tamTri: 20, cooldown: 11 },
  ],
};

/** Đôi giày đỏ trói hai người chết oan dưới tảng đá khóa. Bóng áo đỏ chỉ là chỗ cho đôi giày có người mà mang. */
export const UYEN_UONG: EnemyDef = {
  id: 'uyen-uong', name: 'Hồn Giày Uyên Ương', he: 'oan-hon', satKhi: 1210, speed: 2.8, vanish: { every: 11, gone: 1.3 },
  attacks: [
    { id: 'quat-tay-ao', name: 'Tay áo múa', telegraph: 0.7, range: 2.6, duongKhi: 17, tamTri: 0, cooldown: 2.4 },
    { id: 'siet-chan', name: 'Giày siết chân', telegraph: 1.1, range: 4.2, duongKhi: 12, tamTri: 6, cooldown: 8, pinch: 3.5 },
    { id: 'hat-ru', name: 'Hát gọi người về', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 24, cooldown: 12 },
  ],
  phases: [
    { below: 0.55, speed: 3, attacks: [
      { id: 'hai-chiec', name: 'Hai chiếc cùng giẫm', telegraph: 0.85, range: 2.9, duongKhi: 16, tamTri: 0, cooldown: 3.6, again: 1.05 },
      { id: 'siet-chan', name: 'Giày siết chân', telegraph: 1.05, range: 4.2, duongKhi: 13, tamTri: 6, cooldown: 7.5, pinch: 3.5 },
      { id: 'hat-doi', name: 'Hát đối', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 25, cooldown: 11 },
    ] },
  ],
};

/** Khí dữ dồn dưới đáy giếng khô, quanh một cái lọ dán chu sa. Nó không có hình, mượn nước đen và gạch thành giếng mà đứng lên. */
export const TINH_SAT: EnemyDef = {
  id: 'tinh-sat', name: 'Tỉnh Sát', he: 'sat', satKhi: 1250, speed: 2.5,
  attacks: [
    { id: 'tay-nuoc-den', name: 'Tay nước đen', telegraph: 0.7, range: 2.8, duongKhi: 17, tamTri: 0, cooldown: 2.4 },
    { id: 'hut-xuong', name: 'Giếng hút', telegraph: 1.5, range: 6, duongKhi: 26, tamTri: 0, cooldown: 7.5, pull: 1.9 },
    { id: 'ao-anh', name: 'Người quen đẩy lưng', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 25, cooldown: 12 },
  ],
};

/** Con giao đen bị đá đè hai nghìn năm, tự xưng Long Thần. Đầu và ngực phủ vảy sắt, chỗ yếu nằm sau lưng. */
export const HAC_GIAO: EnemyDef = {
  id: 'hac-giao', name: 'Hắc Giao', he: 'yeu', satKhi: 1290, speed: 2.4, flank: { front: 0.5, back: 1.6, turn: 1.05 },
  attacks: [
    { id: 'can-giao', name: 'Bổ đầu cắn', telegraph: 0.85, range: 3, duongKhi: 18, tamTri: 0, cooldown: 2.6 },
    { id: 'quat-duoi-giao', name: 'Quật đuôi hai lượt', telegraph: 1.05, range: 4.2, duongKhi: 17, tamTri: 0, cooldown: 7.5, again: 1.05 },
    { id: 'xoay-nuoc', name: 'Xoáy nước', telegraph: 1.5, range: 6, duongKhi: 26, tamTri: 4, cooldown: 11, pull: 1.8 },
  ],
};

/** Năm con quỷ mực khiêng cỗ quan tài, bước ra từ hình xăm sau lưng người. Chúng không giết, chúng bắt người ta khiêng thay. */
export const NGU_QUY: EnemyDef = {
  id: 'ngu-quy', name: 'Ngũ Quỷ Khiêng Quan', he: 'oan-hon', satKhi: 1330, speed: 2.6, whiff: 1.8,
  attacks: [
    { id: 'tay-muc', name: 'Tay mực', telegraph: 0.7, range: 2.8, duongKhi: 16, tamTri: 0, cooldown: 2.5 },
    { id: 'dat-quan', name: 'Đặt quan tài lên vai', telegraph: 1.1, range: 4, duongKhi: 15, tamTri: 4, cooldown: 6, burden: true },
    { id: 'mo-nap', name: 'Hé nắp quan', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 25, cooldown: 12 },
  ],
  phases: [
    { below: 0.5, speed: 2.9, attacks: [
      { id: 'tay-muc', name: 'Tay mực', telegraph: 0.7, range: 2.8, duongKhi: 16, tamTri: 0, cooldown: 2.8, burden: true },
      { id: 'dat-quan', name: 'Đặt quan tài lên vai', telegraph: 1.05, range: 4.2, duongKhi: 17, tamTri: 4, cooldown: 5.5, burden: true },
      { id: 'mo-nap', name: 'Hé nắp quan', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 25, cooldown: 11 },
    ] },
  ],
};

/** Hồn con mèo tam thể trung thành, mượn xác mà đòi nợ cho chủ. Nó ở trên xà nhiều hơn dưới đất. */
export const MIEU_SAT: EnemyDef = {
  id: 'mieu-sat', name: 'Miêu Sát', he: 'thi', satKhi: 1370, speed: 3.1,
  attacks: [
    { id: 'cao-meo', name: 'Cào hai nhát', telegraph: 0.8, range: 2.6, duongKhi: 13, tamTri: 0, cooldown: 3.6, again: 1.0 },
    { id: 'roi-xa', name: 'Rơi từ xà nhà', telegraph: 1.35, range: 9, duongKhi: 25, tamTri: 0, cooldown: 6.5, pounce: 1.7 },
    { id: 'gao-dem', name: 'Tiếng gào đêm', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 25, cooldown: 12.5 },
  ],
};

/** Người con gái chỉ còn cái đầu trên miệng bình. Nàng đòi lại tay chân từng khúc một. */
export const BINH_NU: EnemyDef = {
  id: 'binh-nu', name: 'Bình Nữ Thủy Tiên', he: 'thuy-tuy', satKhi: 1240, speed: 2.3, shell: { plates: 4, guard: 0.35, open: 4, regrow: 7 },
  attacks: [
    { id: 'xuong-bay', name: 'Xương quật', telegraph: 0.8, range: 3, duongKhi: 17, tamTri: 0, cooldown: 2.7 },
    { id: 'nuoc-binh', name: 'Nước trào khỏi bình', telegraph: 1.15, range: 4.4, duongKhi: 20, tamTri: 0, cooldown: 7.5 },
    { id: 'hat-binh', name: 'Giọng hát trong bình', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 22, cooldown: 13, charm: 3 },
  ],
};

/** Xác A Hương hóa nhện tóc trắng tám mắt. Hồn cô còn trong sợi dây, vẫn nhớ mình tên gì. */
export const BACH_PHAT_QUY: EnemyDef = {
  id: 'bach-phat-quy', name: 'Bạch Phát Quỷ A Hương', he: 'trung-co', satKhi: 780, speed: 2.6, whiff: 2,
  attacks: [
    { id: 'chan-nhen', name: 'Chân nhện bổ xuống', telegraph: 0.9, range: 3, duongKhi: 17, tamTri: 0, cooldown: 3.2 },
    { id: 'nho-to', name: 'Nhổ tơ', telegraph: 1.05, range: 8, duongKhi: 14, tamTri: 0, cooldown: 6, web: 1.3 },
    { id: 'vo-toc', name: 'Rơi từ dây tơ', telegraph: 1.35, range: 9, duongKhi: 24, tamTri: 3, cooldown: 10, pounce: 1.7 },
  ],
};

/** Cóc vàng ba chân giữ kho dưới đầm. Nó không ác, chỉ là chưa từng chịu lỗ. */
export const KIM_THIEM: EnemyDef = {
  id: 'kim-thiem', name: 'Tam Túc Kim Thiềm', he: 'yeu', satKhi: 1500, speed: 2, whiff: 2,
  attacks: [
    { id: 'dam-chan', name: 'Giậm chân đá', telegraph: 0.9, range: 3.1, duongKhi: 18, tamTri: 0, cooldown: 3 },
    { id: 'luoi-coc', name: 'Phóng lưỡi', telegraph: 1, range: 8.5, duongKhi: 20, tamTri: 0, cooldown: 5.5, lane: 0.75 },
    { id: 'nhay-coc', name: 'Nhảy đè', telegraph: 1.35, range: 9.5, duongKhi: 26, tamTri: 0, cooldown: 9, pounce: 1.9 },
    { id: 'tieng-coc', name: 'Tiếng cóc vọng hang', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 24, cooldown: 15 },
  ],
};

/** Người chết vì yếm thắng, khắp mình mọc đầy móng tay. Càng gãi càng mọc. */
export const MONG_TAY_QUY: EnemyDef = {
  id: 'mong-tay-quy', name: 'Người Mọc Đầy Móng Tay', he: 'oan-hon', satKhi: 1540, speed: 2.7,
  attacks: [
    { id: 'cao-mong', name: 'Cào hai lượt', telegraph: 0.8, range: 2.8, duongKhi: 14, tamTri: 0, cooldown: 3.4, again: 1 },
    { id: 'mong-moc', name: 'Móng mọc dưới chân', telegraph: 0.9, range: 9, duongKhi: 15, tamTri: 0, cooldown: 9, volley: 4 },
    { id: 'gai-ngua', name: 'Tiếng gãi', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 25, cooldown: 13 },
  ],
};

/** Bọc vải gai, tiền giấy, tro nhang và gián sống chôn trong tường, đắp thành một cái đám ma không có người chết. */
export const TANG_SAT: EnemyDef = {
  id: 'tang-sat', name: 'Khoác Gai Phúng Sát', he: 'sat', satKhi: 1240, speed: 2.2,
  attacks: [
    { id: 'quat-gai', name: 'Quất vải gai', telegraph: 0.9, range: 3, duongKhi: 17, tamTri: 0, cooldown: 3 },
    { id: 'tha-gian', name: 'Thả gián', telegraph: 1, range: 10, duongKhi: 0, tamTri: 0, cooldown: 11, brood: 4 },
    { id: 'tay-gam', name: 'Tay dưới gầm giường', telegraph: 1.1, range: 5.5, duongKhi: 14, tamTri: 0, cooldown: 8, pinch: 2.5 },
    { id: 'khoc-muon', name: 'Khóc mướn', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 24, cooldown: 14 },
  ],
};

/** Xe cũ bị giấu bùa chuyển vận dưới gầm. Đầu xe là sắt, đuôi xe móp sẵn. */
export const XE_MA: EnemyDef = {
  id: 'xe-ma', name: 'Chiếc Xe Chuyển Vận', he: 'oan-hon', satKhi: 1150, speed: 2.4, girth: 0.9, flank: { front: 0.5, back: 1.4, turn: 0.95 },
  attacks: [
    { id: 'huc-can', name: 'Chồm lên húc', telegraph: 0.9, range: 3.5, duongKhi: 17, tamTri: 0, cooldown: 3.6 },
    { id: 'dam-thang', name: 'Rú ga đâm thẳng', telegraph: 1.25, range: 13, duongKhi: 26, tamTri: 0, cooldown: 9, lane: 1.1, ram: 12 },
    { id: 'coi-xe', name: 'Còi rú', telegraph: 1.4, range: 9, duongKhi: 0, tamTri: 24, cooldown: 14 },
  ],
};

/** Bà mối áo đỏ chuyên làm mai người sống cho người chết. Có bốn bà, chỉ một bà là thật. */
export const PHUNG_BA: EnemyDef = {
  id: 'phung-ba', name: 'Phùng Nhị Bà', he: 'ta-than', satKhi: 700, speed: 2.5,
  decoy: { every: 9, count: 4, radius: 2.2, hold: 5.5, open: 3.5, burn: 9 },
  attacks: [
    { id: 'gay-mai', name: 'Vụt gậy', telegraph: 0.85, range: 2.8, duongKhi: 17, tamTri: 0, cooldown: 3 },
    { id: 'tien-chay', name: 'Tiền giấy cháy', telegraph: 1.15, range: 8, duongKhi: 15, tamTri: 0, cooldown: 7 },
    { id: 'lam-mai', name: 'Lời làm mai', telegraph: 1.4, range: 8, duongKhi: 0, tamTri: 14, cooldown: 15, charm: 2.5 },
  ],
};

/** Chuột trăm tuổi ở phủ hoang, mê dầu mè, mê vàng, mê cưới vợ. */
export const LAO_CHUOT: EnemyDef = {
  id: 'lao-chuot', name: 'Lão Chuột', he: 'yeu', satKhi: 1300, speed: 2.9,
  attacks: [
    { id: 'gam-xe', name: 'Gặm', telegraph: 0.8, range: 2.7, duongKhi: 15, tamTri: 0, cooldown: 3 },
    { id: 'thu-nho', name: 'Bùa thu nhỏ', telegraph: 1.3, range: 7, duongKhi: 5, tamTri: 8, cooldown: 14, shrink: 5 },
    { id: 'goi-chau', name: 'Gọi đàn cháu', telegraph: 1, range: 9, duongKhi: 0, tamTri: 0, cooldown: 10, brood: 3 },
    { id: 'vo-chuot', name: 'Nhảy vồ', telegraph: 1.35, range: 9, duongKhi: 23, tamTri: 0, cooldown: 9, pounce: 1.8 },
  ],
};

/** Đạo sĩ thi giải hỏng, hồn nhập vào con dơi già, sống bằng tuổi thọ người khác dâng. */
export const DOI_YEU: EnemyDef = {
  id: 'doi-yeu', name: 'Dơi Yêu Mượn Thọ', he: 'yeu', satKhi: 1250, speed: 2.8,
  attacks: [
    { id: 'quat-canh', name: 'Quạt cánh', telegraph: 0.85, range: 3, duongKhi: 17, tamTri: 0, cooldown: 3 },
    { id: 'gao-hang', name: 'Gào vỡ đá', telegraph: 1.9, range: 16, duongKhi: 25, tamTri: 10, cooldown: 11, wave: true },
    { id: 'bo-nhao', name: 'Bổ nhào', telegraph: 1.35, range: 9, duongKhi: 22, tamTri: 0, cooldown: 9, pounce: 1.8 },
    { id: 'hut-tho', name: 'Hút thọ', telegraph: 1.2, range: 4.5, duongKhi: 14, tamTri: 6, cooldown: 13, feed: 45 },
  ],
};

/** Quả cân sắt nung bằng oán khí, đè lên nắp quan tài thì tám người khiêng không nổi. */
export const CAN_QUY: EnemyDef = {
  id: 'can-quy', name: 'Quả Cân Đè Quỷ', he: 'khi-linh', satKhi: 740, speed: 1.9, armor: 0.75, girth: 0.3,
  attacks: [
    { id: 'vung-can', name: 'Vung quả cân', telegraph: 0.95, range: 3.3, duongKhi: 19, tamTri: 0, cooldown: 3.4 },
    { id: 'nen-dat', name: 'Nện đất', telegraph: 1.3, range: 9, duongKhi: 23, tamTri: 0, cooldown: 9, ripple: 6 },
    { id: 'de-vai', name: 'Đè vai', telegraph: 1.2, range: 5, duongKhi: 12, tamTri: 8, cooldown: 12, burden: true },
  ],
};

/** Yêu nữ mượn mặt người, con nuôi của ông thợ cạo âm đầu. */
export const THIEN_DIEN: EnemyDef = {
  id: 'thien-dien', name: 'Yêu Nữ Ngàn Mặt', he: 'thi', satKhi: 1180, speed: 2.7,
  attacks: [
    { id: 'keo-lia', name: 'Kéo lia ngang', telegraph: 0.8, range: 2.8, duongKhi: 17, tamTri: 0, cooldown: 3 },
    { id: 'cat-toc', name: 'Cắt trộm tóc', telegraph: 1.15, range: 4.2, duongKhi: 6, tamTri: 4, cooldown: 15, snip: 6 },
    { id: 'suong-hong', name: 'Sương hồng', telegraph: 1.4, range: 7, duongKhi: 0, tamTri: 12, cooldown: 16, charm: 2.2 },
    { id: 'phi-dao-cao', name: 'Phóng dao cạo', telegraph: 1.05, range: 9, duongKhi: 18, tamTri: 0, cooldown: 8 },
  ],
};

/** Chậu sứ xương nung từ tro hố vạn người. Cho một trả hai, rồi đòi lại gấp bội. */
export const CHAU_AM: EnemyDef = {
  id: 'chau-am', name: 'Tụ Âm Bồn', he: 'oan-hon', satKhi: 1240, speed: 2.1,
  attacks: [
    { id: 'tay-tro', name: 'Tay tro', telegraph: 0.95, range: 3.2, duongKhi: 17, tamTri: 0, cooldown: 3.2 },
    { id: 'vai-vang', name: 'Vãi vàng', telegraph: 1.1, range: 9, duongKhi: 0, tamTri: 0, cooldown: 9, gild: 5 },
    { id: 'doi-no', name: 'Đòi nợ', telegraph: 1.5, range: 12, duongKhi: 11, tamTri: 5, cooldown: 12, collect: 11 },
    { id: 'chau-hut', name: 'Miệng chậu hút', telegraph: 1.6, range: 5.5, duongKhi: 24, tamTri: 4, cooldown: 10, pull: 1.9 },
  ],
};

/** Viện trưởng nhà trẻ, mù mắt, tai to như quạt, kéo thước sắt đi tìm tiếng động. */
export const VIEN_TRUONG: EnemyDef = {
  id: 'vien-truong', name: 'Viện Trưởng Trăng Đỏ', he: 'oan-hon', satKhi: 1250, speed: 2.3,
  attacks: [
    { id: 'thuoc-quat', name: 'Thước sắt', telegraph: 0.9, range: 3.3, duongKhi: 18, tamTri: 0, cooldown: 3.2 },
    { id: 'nghe-tieng', name: 'Nghe tiếng chân', telegraph: 1.4, range: 12, duongKhi: 24, tamTri: 4, cooldown: 9, hark: 1.7 },
    { id: 'diem-danh', name: 'Điểm danh', telegraph: 2, range: 14, duongKhi: 18, tamTri: 12, cooldown: 17, hush: true },
  ],
};

/** Trưởng lão áo đen luyện Huyết Trì trên sân thượng tòa nhà bỏ dở. */
export const HUYEN_AM: EnemyDef = {
  id: 'huyen-am', name: 'Huyền Âm Tử', he: 'sat', satKhi: 1120, speed: 2.4,
  attacks: [
    { id: 'huyet-chuong', name: 'Huyết chưởng', telegraph: 0.85, range: 3.1, duongKhi: 18, tamTri: 0, cooldown: 3 },
    { id: 'chi-do', name: 'Chỉ đỏ cắt ngang', telegraph: 1.15, range: 9, duongKhi: 21, tamTri: 0, cooldown: 8, lane: 0.7 },
    { id: 'dau-chan', name: 'Dấu chân máu', telegraph: 1.2, range: 12, duongKhi: 20, tamTri: 8, cooldown: 15, trace: 6, pinch: 1.6 },
    { id: 'ao-mau', name: 'Vũng máu', telegraph: 1.15, range: 8, duongKhi: 12, tamTri: 4, cooldown: 11, web: 1.5 },
  ],
};

/** Đại sư huynh hỉ thần: cái đầu búp bê khổng lồ biết cười, cả gánh hát thờ mà không ai dám nhìn. */
export const HI_THAN: EnemyDef = {
  id: 'hi-than', name: 'Đại Sư Huynh Hỉ Thần', he: 'ta-than', satKhi: 940, speed: 2.4, girth: 0.25,
  attacks: [
    { id: 'huc-dau', name: 'Húc đầu', telegraph: 0.95, range: 3.2, duongKhi: 19, tamTri: 0, cooldown: 3.2 },
    { id: 'mat-hi', name: 'Mặt cười', telegraph: 1.7, range: 14, duongKhi: 12, tamTri: 16, cooldown: 14, stare: true, pinch: 2.4 },
    { id: 'nhun-nhay', name: 'Nhún nhảy', telegraph: 1.3, range: 9, duongKhi: 23, tamTri: 0, cooldown: 9, pounce: 1.8 },
    { id: 'cuoi-lay', name: 'Cười lây', telegraph: 1.1, range: 10, duongKhi: 0, tamTri: 0, cooldown: 16, brood: 3 },
  ],
};

/** Lão gù câm giữ ruộng dưa âm, đi cà nhắc mà chớp mắt đã tới nơi. */
export const LAO_GU: EnemyDef = {
  id: 'lao-gu', name: 'Lão Gù Ruộng Dưa', he: 'yeu', satKhi: 1210, speed: 2.7, vanish: { every: 15, gone: 1.3 },
  attacks: [
    { id: 'liem-gat', name: 'Liềm xương', telegraph: 0.85, range: 3, duongKhi: 18, tamTri: 0, cooldown: 3.2 },
    { id: 'nem-dua', name: 'Ném dưa âm', telegraph: 1.2, range: 9, duongKhi: 8, tamTri: 6, cooldown: 11, web: 1.6, itch: 8 },
    { id: 'gat-ngang', name: 'Gặt ngang ruộng', telegraph: 1.35, range: 5, duongKhi: 24, tamTri: 0, cooldown: 9 },
  ],
};

/** Ác quỷ chặn đường Hoàng Tuyền trấn lột vong hồn, mượn được gió phệ hồn. */
export const AC_QUY: EnemyDef = {
  id: 'ac-quy', name: 'Ác Quỷ Chặn Đường', he: 'sat', satKhi: 1160, speed: 2.5, girth: 0.15,
  attacks: [
    { id: 'chuy-xich', name: 'Vung xích', telegraph: 0.9, range: 3.2, duongKhi: 19, tamTri: 0, cooldown: 3.1 },
    { id: 'gio-phe-hon', name: 'Gió phệ hồn', telegraph: 1.5, range: 14, duongKhi: 6, tamTri: 7, cooldown: 13, gale: 2.2 },
    { id: 'goi-ma-doi', name: 'Gọi ma đói', telegraph: 1.1, range: 10, duongKhi: 0, tamTri: 0, cooldown: 15, brood: 3 },
    { id: 'giam-dat', name: 'Nhảy giẫm', telegraph: 1.35, range: 9, duongKhi: 23, tamTri: 0, cooldown: 10, pounce: 1.8 },
  ],
};

/** Bùn Phược Linh dưới đáy sông Hồ Lô: căn nhà, đồ đạc, người trong nhà đều là nó. */
export const BUN_LINH: EnemyDef = {
  id: 'bun-linh', name: 'Bùn Phược Linh', he: 'khi-linh', satKhi: 760, speed: 2.1, girth: 0.35,
  attacks: [
    { id: 'dam-bun', name: 'Nắm đấm bùn', telegraph: 0.95, range: 3.3, duongKhi: 19, tamTri: 0, cooldown: 3.2 },
    { id: 'nha-khep', name: 'Vách nhà khép lại', telegraph: 1.2, range: 10, duongKhi: 26, tamTri: 5, cooldown: 13, cage: 3.8, pinch: 1.5 },
    { id: 'nem-bun', name: 'Ném bùn', telegraph: 1.15, range: 9, duongKhi: 11, tamTri: 3, cooldown: 10, web: 1.6 },
  ],
};

/** Nữ quỷ bồn tắm, đi lại giữa các phòng bằng đường ống nước. */
export const QUY_BON: EnemyDef = {
  id: 'quy-bon', name: 'Nữ Quỷ Bồn Tắm', he: 'oan-hon', satKhi: 1240, speed: 2.7, pipes: { every: 13, gone: 3, daze: 3.4 },
  attacks: [
    { id: 'mong-uot', name: 'Vuốt ướt', telegraph: 0.85, range: 3.1, duongKhi: 18, tamTri: 3, cooldown: 3 },
    { id: 'toc-phong', name: 'Phóng tóc', telegraph: 1.15, range: 9, duongKhi: 21, tamTri: 4, cooldown: 8, lane: 0.75 },
    { id: 'nuoc-den', name: 'Nước đen trào', telegraph: 1.2, range: 8, duongKhi: 11, tamTri: 5, cooldown: 12, web: 1.5 },
  ],
};

/** Hồng Long, con rết lửa bản mệnh của Miêu Quế Hoa, đi cùng đàn bọ đá. */
export const HONG_LONG: EnemyDef = {
  id: 'hong-long', name: 'Hồng Long, cổ của Miêu Quế Hoa', he: 'trung-co', satKhi: 780, speed: 2.8, girth: 0.3,
  attacks: [
    { id: 'cang-ret', name: 'Càng rết', telegraph: 0.9, range: 3.2, duongKhi: 18, tamTri: 0, cooldown: 3.1 },
    { id: 'bo-da', name: 'Bọ đá', telegraph: 1.1, range: 7, duongKhi: 6, tamTri: 0, cooldown: 10, stone: 0.45 },
    { id: 'vong-lua', name: 'Vòng lửa', telegraph: 1.1, range: 9, duongKhi: 26, tamTri: 0, cooldown: 14, coil: 2.8 },
  ],
};

/** Tấm bia trong hố trước mộ Trương Thuận Đức: nghe chín mươi năm oán thán mà mọc gai. */
export const BIA_GAI: EnemyDef = {
  id: 'bia-gai', name: 'Bia Gai Đen', he: 'khi-linh', satKhi: 820, speed: 2, girth: 0.35,
  attacks: [
    { id: 'dap-bia', name: 'Đập bia', telegraph: 0.95, range: 3.3, duongKhi: 19, tamTri: 0, cooldown: 3.2 },
    { id: 'gai-xoay', name: 'Gai đen xoay', telegraph: 1.4, range: 7, duongKhi: 13, tamTri: 2, cooldown: 14, wheel: 5 },
    { id: 'goi-ma-lang', name: 'Gọi ma đói', telegraph: 1.1, range: 11, duongKhi: 0, tamTri: 0, cooldown: 16, brood: 3 },
  ],
};

/** Cây âm dương bị sâu đục cho phát điên: một thân, hai cái đầu, một nam một nữ. */
export const THU_TINH: EnemyDef = {
  id: 'thu-tinh', name: 'Cây Âm Dương', he: 'yeu', satKhi: 1200, speed: 1.9, girth: 0.6,
  attacks: [
    { id: 'quat-canh', name: 'Quật cành', telegraph: 1, range: 3.8, duongKhi: 20, tamTri: 0, cooldown: 3.3 },
    { id: 'tu-dot', name: 'Tự châm lửa', telegraph: 1.1, range: 9, duongKhi: 28, tamTri: 0, cooldown: 14, kindle: 5.2 },
    { id: 'tay-go', name: 'Bàn tay gỗ', telegraph: 1.4, range: 9, duongKhi: 22, tamTri: 0, cooldown: 10, pounce: 1.8, slam: true },
    { id: 'trung-vo', name: 'Trứng vỡ', telegraph: 1.15, range: 8, duongKhi: 9, tamTri: 6, cooldown: 12, web: 1.5 },
  ],
};

/** Bệnh quỷ xổng ngục, già còng, còn đeo nguyên xích. */
export const BENH_QUY: EnemyDef = {
  id: 'benh-quy', name: 'Bệnh Quỷ', he: 'sat', satKhi: 1180, speed: 2.1, girth: 0.1,
  attacks: [
    { id: 'quat-xich', name: 'Quật xích', telegraph: 0.95, range: 3.2, duongKhi: 19, tamTri: 0, cooldown: 3.1 },
    { id: 'benh-khi', name: 'Bệnh khí', telegraph: 1.4, range: 7, duongKhi: 8, tamTri: 3, cooldown: 12, plague: 3.2 },
    { id: 'keo-xich', name: 'Phóng xích', telegraph: 1.2, range: 9, duongKhi: 21, tamTri: 0, cooldown: 9, lane: 0.7 },
  ],
};

/** Cô gái trong bông hoa chuối, buộc chỉ đỏ vào chân người ta mà tưởng là duyên. */
export const HOA_MY_NHAN: EnemyDef = {
  id: 'hoa-my-nhan', name: 'Hoa Mỹ Nhân', he: 'oan-hon', satKhi: 1280, speed: 2.6,
  attacks: [
    { id: 'canh-hoa', name: 'Quật cánh hoa', telegraph: 0.9, range: 3.1, duongKhi: 18, tamTri: 3, cooldown: 3 },
    { id: 'chi-do', name: 'Buộc chỉ đỏ', telegraph: 1.15, range: 8, duongKhi: 24, tamTri: 8, cooldown: 12, thread: 4.5 },
    { id: 'loi-ngot', name: 'Lời ngọt', telegraph: 1.4, range: 6, duongKhi: 0, tamTri: 9, cooldown: 13, charm: 4.5 },
  ],
};

/** Người đàn bà tóc vàng đeo trống chân voi: mỗi tiếng trống là một lần cổ trùng trong bụng người ta cựa. */
export const GIANG_DAU: EnemyDef = {
  id: 'giang-dau', name: 'Sa La', he: 'trung-co', satKhi: 720, speed: 2.7,
  attacks: [
    { id: 'quat-khan', name: 'Quật khăn độc', telegraph: 0.9, range: 3.1, duongKhi: 18, tamTri: 3, cooldown: 3 },
    { id: 'trong-goi', name: 'Trống chân voi', telegraph: 1.2, range: 10, duongKhi: 10, tamTri: 3, cooldown: 17, drum: 4 },
    { id: 'sau-rom', name: 'Rải sâu róm', telegraph: 1.1, range: 8, duongKhi: 9, tamTri: 4, cooldown: 11, web: 1.5 },
  ],
};

/** Phi đầu của Tụng Mạt, bùa còn non nên phải quay về xác trước khi trời sáng. */
export const PHI_DAU: EnemyDef = {
  id: 'phi-dau', name: 'Phi Đầu Tụng Mạt', he: 'ta-than', satKhi: 960, speed: 3,
  attacks: [
    { id: 'can-xe', name: 'Cắn xé', telegraph: 0.85, range: 3, duongKhi: 19, tamTri: 2, cooldown: 2.9 },
    { id: 'duoi-theo', name: 'Đuổi theo', telegraph: 1.1, range: 11, duongKhi: 24, tamTri: 4, cooldown: 12, snag: 5 },
    { id: 'dan-doi', name: 'Gọi bầy dơi', telegraph: 1.2, range: 9, duongKhi: 20, tamTri: 0, cooldown: 10, lane: 0.8 },
  ],
};

/** Heo nái khai trí, biết đứng hai chân, biết chờ người quay lưng. */
export const HEO_NAI: EnemyDef = {
  id: 'heo-nai', name: 'Heo Nái Nhìn Trộm', he: 'yeu', satKhi: 1060, speed: 2.5, girth: 0.45,
  attacks: [
    { id: 'hat-mom', name: 'Hất mõm', telegraph: 0.95, range: 3.3, duongKhi: 20, tamTri: 0, cooldown: 3.1 },
    { id: 'huc-vach', name: 'Húc dội vách', telegraph: 1.5, range: 12, duongKhi: 20, tamTri: 0, cooldown: 12, bounce: 3 },
    { id: 'eng-ec', name: 'Rống che mắt', telegraph: 1.3, range: 5.5, duongKhi: 0, tamTri: 11, cooldown: 13, charm: 3 },
  ],
};

/** Oán của cả bầy heo rừng, mượn thân người đội đầu heo mà đứng ngoài cửa sổ. */
export const HEO_DAU_NGUOI: EnemyDef = {
  id: 'heo-dau-nguoi', name: 'Người Đầu Heo', he: 'oan-hon', satKhi: 1280, speed: 2.4,
  attacks: [
    { id: 'chem-dao', name: 'Chém dao bầu', telegraph: 1, range: 3.2, duongKhi: 21, tamTri: 0, cooldown: 3.1 },
    { id: 'nhin-chong', name: 'Nhìn chòng chọc', telegraph: 1.3, range: 11, duongKhi: 28, tamTri: 8, cooldown: 14, hex: 6 },
    { id: 'phong-dao', name: 'Phóng dao', telegraph: 1.15, range: 9, duongKhi: 20, tamTri: 0, cooldown: 9, lane: 0.7 },
  ],
};

/** Y tá phòng khám Thanh Sơn, sau lưng mọc ra một người bệnh tưởng mình là chó. Giết một thì một sống lại. */
export const Y_TA_DAM_MAU: EnemyDef = {
  id: 'y-ta-dam-mau', name: 'Y Tá Đẫm Máu', he: 'oan-hon', satKhi: 1280, speed: 2.5,
  attacks: [
    { id: 'kim-tiem', name: 'Đâm kim tiêm', telegraph: 0.9, range: 3.1, duongKhi: 20, tamTri: 3, cooldown: 3 },
    { id: 'cho-dien', name: 'Thả chó điên', telegraph: 1.2, range: 10, duongKhi: 21, tamTri: 2, cooldown: 14, twin: 3 },
    { id: 'xe-day', name: 'Phóng xe đẩy', telegraph: 1.15, range: 9, duongKhi: 19, tamTri: 0, cooldown: 9, lane: 0.8 },
  ],
};

/** Bệnh nhân số chín, tự xưng thiên tài. Sát khí của hắn phủ kín cả bệnh viện. */
export const SO_CHIN: EnemyDef = {
  id: 'so-chin', name: 'Bệnh Nhân Số Chín', he: 'sat', satKhi: 1100, speed: 2.5,
  attacks: [
    { id: 'dao-mo', name: 'Rạch dao mổ', telegraph: 0.85, range: 3.1, duongKhi: 21, tamTri: 3, cooldown: 2.9 },
    { id: 'nhua-den', name: 'Nhựa đen ngập sàn', telegraph: 1.4, range: 12, duongKhi: 12, tamTri: 4, cooldown: 17, tar: 7 },
    { id: 'tieng-cuoi', name: 'Mặt cười trên tường', telegraph: 1.3, range: 5.5, duongKhi: 0, tamTri: 13, cooldown: 12 },
  ],
};

/** Cương thi trắng xanh trong linh đường Thái Hà, móng dài, nghe tiếng tụng kinh là cựa. */
export const CUONG_THI_XANH: EnemyDef = {
  id: 'cuong-thi-xanh', name: 'Cương Thi Trắng Xanh', he: 'thi', satKhi: 1300, speed: 2.4,
  attacks: [
    { id: 'quet-mong', name: 'Quét móng', telegraph: 1, range: 3.2, duongKhi: 22, tamTri: 0, cooldown: 3.1 },
    { id: 'nhay-vo', name: 'Nhảy vồ', telegraph: 1.2, range: 10, duongKhi: 20, tamTri: 0, cooldown: 14, wrap: 7 },
    { id: 'thi-khi', name: 'Phun thi khí', telegraph: 1.1, range: 8, duongKhi: 10, tamTri: 3, cooldown: 11, web: 1.5 },
  ],
};

/** Cây hoa giữa làng hoang uống trăng, dùng rễ đỏ dắt cái xác xanh đi thay mình. */
export const HOA_BAI_NGUYET: EnemyDef = {
  id: 'hoa-bai-nguyet', name: 'Hoa Bái Nguyệt', he: 'yeu', satKhi: 1180, speed: 2.5,
  attacks: [
    { id: 'quat-re', name: 'Quất rễ đỏ', telegraph: 0.95, range: 3.4, duongKhi: 22, tamTri: 0, cooldown: 3 },
    { id: 'hoa-no', name: 'Hoa nở theo trăng', telegraph: 1.1, range: 12, duongKhi: 22, tamTri: 4, cooldown: 17, bloom: 4 },
    { id: 're-dam', name: 'Phóng rễ', telegraph: 1.15, range: 9, duongKhi: 20, tamTri: 0, cooldown: 9, lane: 0.75 },
  ],
};

/** Lão đạo sĩ ăn quả Mạn Đà La để mọc lại tay. Tay mọc rồi, người thì không còn. */
export const DAO_SI_DA_LA: EnemyDef = {
  id: 'dao-si-da-la', name: 'Đạo Sĩ Đà La', he: 'yeu', satKhi: 1280, speed: 2.5,
  attacks: [
    { id: 'tay-gai', name: 'Quật tay gai', telegraph: 0.95, range: 3.3, duongKhi: 22, tamTri: 0, cooldown: 3 },
    { id: 'hoa-liet-dan', name: 'Quăng hỏa liệt đan', telegraph: 1.1, range: 11, duongKhi: 19, tamTri: 0, cooldown: 14, pills: 3 },
    { id: 'phat-tran', name: 'Phất trần phun lửa', telegraph: 1.15, range: 8.5, duongKhi: 21, tamTri: 0, cooldown: 9, lane: 0.85 },
  ],
};
/** Mặt nạ vàng đào từ mộ cổ, giữ hơi thở cuối cùng của người chết. Ai nhìn nó mà cười theo là gặp tai ương. */
export const MAT_NA_CUOI: EnemyDef = {
  id: 'mat-na-cuoi', name: 'Mặt Nạ Cười', he: 'khi-linh', satKhi: 880, speed: 2.4,
  attacks: [
    { id: 'tat-mat', name: 'Tát nghiêng mặt', telegraph: 0.9, range: 3.1, duongKhi: 21, tamTri: 3, cooldown: 3 },
    { id: 'tai-khi', name: 'Thả tai khí', telegraph: 1.2, range: 11, duongKhi: 17, tamTri: 5, cooldown: 17, viper: 9 },
    { id: 'cuoi-vang', name: 'Cười lây', telegraph: 1.3, range: 5.5, duongKhi: 0, tamTri: 14, cooldown: 11 },
  ],
};
/** Gối sứ vẽ hoa bướm, trong mộng khoác hình người vợ. */
export const YEU_GOI: EnemyDef = {
  id: 'yeu-goi', name: 'Yêu Gối', he: 'yeu', satKhi: 940, speed: 2.5,
  attacks: [
    { id: 'canh-buom', name: 'Quạt cánh bướm', telegraph: 0.95, range: 3.3, duongKhi: 21, tamTri: 4, cooldown: 3 },
    { id: 'bong-bay-cuoi', name: 'Bóng bay mặt cười', telegraph: 1.2, range: 11, duongKhi: 13, tamTri: 5, cooldown: 14, balloons: 7 },
    { id: 'ho-san', name: 'Sàn mộng sụp', telegraph: 1.2, range: 8, duongKhi: 10, tamTri: 4, cooldown: 14, web: 1.5 },
  ],
};
/** Quỷ Da Người mặc xác một người chết đuối, đi đâu cũng kéo theo cả khúc sông. */
export const DO_TE_DEM_MUA: EnemyDef = {
  id: 'do-te-dem-mua', name: 'Đồ Tể Đêm Mưa', he: 'thuy-tuy', satKhi: 1160, speed: 2.6,
  attacks: [
    { id: 'dao-mua', name: 'Rạch dao trong mưa', telegraph: 0.9, range: 3.2, duongKhi: 23, tamTri: 0, cooldown: 3 },
    { id: 'lan-vo', name: 'Lặn xuống nước', telegraph: 1.1, range: 11, duongKhi: 21, tamTri: 2, cooldown: 15, dive: 3 },
    { id: 'dong-nuoc', name: 'Dòng nước xiết', telegraph: 1.15, range: 9, duongKhi: 20, tamTri: 0, cooldown: 9, lane: 0.85 },
  ],
};
/** Cô con dâu nhà họ Mã, mất cùng đứa con chưa kịp đặt tên. Đêm nào cũng bế cái tã trống ra mộ mà khóc. */
export const QUY_ME_KHOC: EnemyDef = {
  id: 'quy-me-khoc', name: 'Quỷ Mẹ Khóc Đêm', he: 'oan-hon', satKhi: 1160, speed: 2.4,
  attacks: [
    { id: 'tay-tang', name: 'Quật tay áo tang', telegraph: 0.95, range: 3.3, duongKhi: 22, tamTri: 2, cooldown: 3 },
    { id: 'khoc-vong', name: 'Gào khóc lan vòng', telegraph: 1.1, range: 13, duongKhi: 18, tamTri: 5, cooldown: 16, act: 'wail' },
    { id: 'gio-mo', name: 'Gió lạnh từ mả', telegraph: 1.15, range: 8.5, duongKhi: 20, tamTri: 0, cooldown: 9, lane: 0.85 },
  ],
};
/** Ông thợ hàng mã chân thọt, thổi kèn đưa tang cho chính những người mình định bắt. Cả đời chỉ còn một đứa cháu gái. */
export const TRUONG_NGUOI_GIAY: EnemyDef = {
  id: 'truong-nguoi-giay', name: 'Trương Người Giấy', he: 'khi-linh', satKhi: 660, speed: 2.3,
  attacks: [
    { id: 'ken-dong', name: 'Quật kèn đồng', telegraph: 0.95, range: 3.2, duongKhi: 22, tamTri: 0, cooldown: 3 },
    { id: 'bat-chuoc', name: 'Người giấy bắt chước', telegraph: 1.2, range: 14, duongKhi: 22, tamTri: 3, cooldown: 18, act: 'mimic' },
    { id: 'ken-dua-tang', name: 'Thổi kèn đưa tang', telegraph: 1.3, range: 5.5, duongKhi: 4, tamTri: 14, cooldown: 11 },
  ],
};
/** Con yêu già đã hết da mặt của mình, phải vẽ từng khuôn mặt lên xương mà dùng. Ai khen đẹp là nó lấy luôn người đó. */
export const NGOC_DIEN: EnemyDef = {
  id: 'ngoc-dien', name: 'Ngọc Diện Tiên Cô', he: 'yeu', satKhi: 1200, speed: 2.6,
  attacks: [
    { id: 'mong-ve', name: 'Vuốt móng sơn đỏ', telegraph: 0.9, range: 3.2, duongKhi: 23, tamTri: 0, cooldown: 3 },
    { id: 'nho-toc', name: 'Nhổ ba sợi tóc', telegraph: 1.15, range: 13, duongKhi: 15, tamTri: 6, cooldown: 15, act: 'hairs' },
    { id: 'khoi-phan', name: 'Phả khói phấn hồng', telegraph: 1.3, range: 5.5, duongKhi: 0, tamTri: 15, cooldown: 11 },
  ],
};
/** Nhị tỷ trong nhà cáo, to béo, ham ăn, nóng tính. Chuyên đứng sau rèm thu lễ của đám yêu nhỏ. */
export const HO_LY_BA_DUOI: EnemyDef = {
  id: 'ho-ly-ba-duoi', name: 'Hồ Ly Ba Đuôi', he: 'yeu', satKhi: 1240, speed: 2.5,
  attacks: [
    { id: 'vo-cao', name: 'Vồ bằng hai tay', telegraph: 0.95, range: 3.4, duongKhi: 23, tamTri: 0, cooldown: 3 },
    { id: 'ba-duoi', name: 'Quật ba cái đuôi', telegraph: 1.05, range: 12, duongKhi: 21, tamTri: 0, cooldown: 14, act: 'tails' },
    { id: 'chuong-mau', name: 'Rung chuông đỏ', telegraph: 1.15, range: 8.5, duongKhi: 20, tamTri: 3, cooldown: 9, lane: 0.9 },
  ],
};
/** Một đôi sư tử đá há miệng ra đường. Người đi qua mất một chút lộc, mỗi đêm một chút, tới lúc cả phố không còn ai cười. */
export const SU_TU_NUOT_LOC: EnemyDef = {
  id: 'su-tu-nuot-loc', name: 'Sư Tử Đá Nuốt Lộc', he: 'khi-linh', satKhi: 920, speed: 2.3,
  attacks: [
    { id: 'vuot-da', name: 'Tát bằng chân đá', telegraph: 1, range: 3.4, duongKhi: 24, tamTri: 0, cooldown: 3 },
    { id: 'cau-da', name: 'Tát quả cầu đá', telegraph: 1.15, range: 14, duongKhi: 22, tamTri: 0, cooldown: 15, act: 'orb' },
    { id: 'gam-loc', name: 'Gầm nuốt lộc', telegraph: 1.3, range: 5.5, duongKhi: 5, tamTri: 15, cooldown: 11 },
  ],
};
/** Một mình hai đầu. Đầu đen thì dữ, đầu đỏ thì dỗ ngọt. Đầu này ngủ thì đầu kia thức canh ổ trứng. */
export const SONG_DAU_XA: EnemyDef = {
  id: 'song-dau-xa', name: 'Song Đầu Xà', he: 'yeu', satKhi: 1000, speed: 2.5,
  attacks: [
    { id: 'hai-dau-mo', name: 'Hai đầu cùng mổ', telegraph: 0.95, range: 3.5, duongKhi: 24, tamTri: 0, cooldown: 3 },
    { id: 'do-nguoi', name: 'Rướn lên đo người', telegraph: 1.1, range: 13, duongKhi: 24, tamTri: 4, cooldown: 16, act: 'measure' },
    { id: 'phun-doc', name: 'Phun nọc', telegraph: 1.15, range: 8.5, duongKhi: 20, tamTri: 3, cooldown: 9, lane: 0.85 },
  ],
};
/** Khoác cà sa, tụng kinh, cho người ta điều ước. Dưới lớp da người là một con khỉ già, mỗi điều ước là một cây nến cháy bằng mạng người. */
export const LAO_KHI_NEN: EnemyDef = {
  id: 'lao-khi-nen', name: 'Lão Tăng Nến', he: 'ta-than', satKhi: 720, speed: 2.5,
  attacks: [
    { id: 'gay-sap', name: 'Quét gậy sáp', telegraph: 0.95, range: 3.4, duongKhi: 24, tamTri: 0, cooldown: 3 },
    { id: 'ban-tay-phat', name: 'Giáng bàn tay Phật', telegraph: 1.15, range: 14, duongKhi: 19, tamTri: 3, cooldown: 20, act: 'palm' },
    { id: 'sap-nong', name: 'Hắt sáp nóng', telegraph: 1.15, range: 8.5, duongKhi: 20, tamTri: 3, cooldown: 9, lane: 0.9 },
  ],
};
/** Con trai già nằm dưới đáy hồ máu, nuôi viên ngọc bằng oan hồn bị nhốt dưới vòm kính. Ngọc càng sáng, người chết càng quên đường về. */
export const TRAI_TINH: EnemyDef = {
  id: 'trai-tinh', name: 'Trai Tinh Ao Máu', he: 'thuy-tuy', satKhi: 1290, speed: 2.2,
  attacks: [
    { id: 'vo-kep', name: 'Kẹp bằng hai mảnh vỏ', telegraph: 1, range: 3.5, duongKhi: 25, tamTri: 0, cooldown: 3 },
    { id: 'trao-ngoc', name: 'Tráo vỏ giấu ngọc', telegraph: 1.15, range: 14, duongKhi: 24, tamTri: 4, cooldown: 18, act: 'shells' },
    { id: 'song-mau', name: 'Sóng máu dâng', telegraph: 1.3, range: 5.5, duongKhi: 16, tamTri: 8, cooldown: 11 },
  ],
};
/** Ông cụ mặc áo thọ ngồi trong linh quan, mượn tay người đồng cốt viết chữ lên tro để mặc cả với người sống. */
export const LINH_QUAN_QUY: EnemyDef = {
  id: 'linh-quan-quy', name: 'Ông Cụ Trong Linh Quan', he: 'oan-hon', satKhi: 1300, speed: 2.3,
  attacks: [
    { id: 'gay-go', name: 'Quét gậy phù kê', telegraph: 0.95, range: 3.4, duongKhi: 24, tamTri: 0, cooldown: 3 },
    { id: 'viet-tro', name: 'Viết chữ tro cháy', telegraph: 1.1, range: 14, duongKhi: 21, tamTri: 4, cooldown: 17, act: 'strokes' },
    { id: 'bat-nap-quan', name: 'Bật nắp linh quan', telegraph: 1.3, range: 5.5, duongKhi: 10, tamTri: 14, cooldown: 11 },
  ],
};
/** Con trùng mẹ nằm cuộn dưới cả một tàn tích. Trùng con đi săn, trùng mẹ chỉ há miệng chờ. */
export const SA_TRUNG_MAU: EnemyDef = {
  id: 'sa-trung-mau', name: 'Sa Trùng Mẫu', he: 'trung-co', satKhi: 580, speed: 1.9,
  attacks: [
    { id: 'ngoam-cat', name: 'Chụp miệng xuống', telegraph: 1.05, range: 3.6, duongKhi: 25, tamTri: 0, cooldown: 3 },
    { id: 'tha-trung-con', name: 'Thả trùng con ủi cát', telegraph: 1.1, range: 14, duongKhi: 22, tamTri: 3, cooldown: 23, act: 'burrow' },
    { id: 'phun-nhot', name: 'Phun nhớt chua', telegraph: 1.15, range: 8.5, duongKhi: 20, tamTri: 3, cooldown: 9, lane: 0.88 },
  ],
};
/** Cô ca nữ theo đoàn buôn lạc đường. Ngày thứ chín cô vẫn hát cho cả đoàn ngủ, rồi cứ thế hát mãi. */
export const CA_NU_SA_MAC: EnemyDef = {
  id: 'ca-nu-sa-mac', name: 'Ca Nữ Sương Trắng', he: 'oan-hon', satKhi: 1200, speed: 2.5,
  attacks: [
    { id: 'tay-ao-dai', name: 'Vung tay áo dài', telegraph: 0.95, range: 3.5, duongKhi: 23, tamTri: 2, cooldown: 3 },
    { id: 'goi-doan-lac-da', name: 'Gọi đoàn lạc đà', telegraph: 1.15, range: 14, duongKhi: 22, tamTri: 4, cooldown: 18, act: 'caravan' },
    { id: 'hat-ai-oan', name: 'Hát khúc ai oán', telegraph: 1.3, range: 5.5, duongKhi: 4, tamTri: 17, cooldown: 11 },
  ],
};
/** Viên tướng chết khô canh chín cỗ quan. Ông ta không đuổi theo kẻ trộm, chỉ bắt kẻ trộm phải đếm cho đúng. */
export const THI_TUONG_CUU_TINH: EnemyDef = {
  id: 'thi-tuong-cuu-tinh', name: 'Thi Tướng Cửu Tinh', he: 'thi', satKhi: 1120, speed: 2.2,
  attacks: [
    { id: 'dai-dao', name: 'Chém đại đao gỉ', telegraph: 1, range: 3.6, duongKhi: 26, tamTri: 0, cooldown: 3 },
    { id: 'bay-cuu-tinh', name: 'Bày trận cửu tinh', telegraph: 1.1, range: 14, duongKhi: 23, tamTri: 4, cooldown: 18, act: 'stars' },
    { id: 'dam-giao', name: 'Phóng khí đao', telegraph: 1.15, range: 8.5, duongKhi: 21, tamTri: 2, cooldown: 9, lane: 0.88 },
  ],
};
/** Con sói già nằm trong mật thất, lông là cát chảy. Ai bị nó thở vào người thì đứng lại đó mãi, thành một hình nhân. */
export const LANG_VUONG_CAT: EnemyDef = {
  id: 'lang-vuong-cat', name: 'Lang Vương Cát', he: 'yeu', satKhi: 1000, speed: 2.7,
  attacks: [
    { id: 'vuot-cat', name: 'Vả móng cát', telegraph: 0.9, range: 3.4, duongKhi: 24, tamTri: 0, cooldown: 3 },
    { id: 'phun-soi', name: 'Phun sỏi khắp phòng', telegraph: 1.1, range: 14, duongKhi: 22, tamTri: 2, cooldown: 18, act: 'gravel' },
    { id: 'hu-dai', name: 'Hú gọi cát dâng', telegraph: 1.3, range: 5.5, duongKhi: 14, tamTri: 10, cooldown: 11 },
  ],
};
/** Sát khí của trăm mạng người bị ép lại thành cái bóng biết cầm đao. Ai trả tiền thì nó đứng sau lưng người đó chỉ. */
export const ANH_SAT: EnemyDef = {
  id: 'anh-sat', name: 'Ảnh Sát', he: 'sat', satKhi: 880, speed: 2.8,
  attacks: [
    { id: 'dao-ngan', name: 'Đâm đao ngắn', telegraph: 0.85, range: 3.3, duongKhi: 24, tamTri: 0, cooldown: 3 },
    { id: 'sau-lung', name: 'Trồi lên sau lưng', telegraph: 1.05, range: 14, duongKhi: 22, tamTri: 3, cooldown: 16, act: 'behind' },
    { id: 'kim-den', name: 'Phóng kim đen', telegraph: 1.1, range: 8.5, duongKhi: 19, tamTri: 3, cooldown: 9, lane: 0.88 },
  ],
};
/** Chiếc đồng hồ dừng lúc năm giờ mười hai, giờ cả nhà họ Bao mất. Mỗi vòng kim quay là một năm tuổi của kẻ mang nợ. */
export const DONG_HO_DOI_NO: EnemyDef = {
  id: 'dong-ho-doi-no', name: 'Đồng Hồ Đòi Nợ', he: 'khi-linh', satKhi: 660, speed: 2.1,
  attacks: [
    { id: 'qua-lac', name: 'Văng quả lắc', telegraph: 1, range: 3.5, duongKhi: 24, tamTri: 0, cooldown: 3 },
    { id: 'hai-kim-quet', name: 'Hai kim quét sân', telegraph: 1.1, range: 14, duongKhi: 22, tamTri: 4, cooldown: 23, act: 'hands' },
    { id: 'chuong-dong-ho', name: 'Đổ chuông đòi nợ', telegraph: 1.3, range: 5.5, duongKhi: 6, tamTri: 16, cooldown: 11 },
  ],
};
/** Cổ trùng nuôi bằng lời nói xấu. Con nhỏ nằm dưới lưỡi người ta mà học nói, con mẹ nằm trong dàn loa mà nghe. */
export const CO_LUOI_DAI: EnemyDef = {
  id: 'co-luoi-dai', name: 'Cổ Lưỡi Dài', he: 'trung-co', satKhi: 700, speed: 2.4,
  attacks: [
    { id: 'quat-luoi', name: 'Quật lưỡi', telegraph: 0.95, range: 3.6, duongKhi: 24, tamTri: 0, cooldown: 3 },
    { id: 'loa-noi-xau', name: 'Cho loa nói xấu', telegraph: 1.1, range: 14, duongKhi: 21, tamTri: 5, cooldown: 23, act: 'whisper' },
    { id: 'hu-loa', name: 'Hú chói loa', telegraph: 1.3, range: 5.5, duongKhi: 5, tamTri: 16, cooldown: 11 },
  ],
};
/** Cây liễu già bên khúc sông chết. Nó nặn bùn thành búp bê cho đỡ buồn, rồi đếm người đi qua cho vui. */
export const AM_LIEU_BA: EnemyDef = {
  id: 'am-lieu-ba', name: 'Âm Liễu Bà', he: 'yeu', satKhi: 1000, speed: 2.1,
  attacks: [
    { id: 'quat-canh-lieu', name: 'Quật cành liễu', telegraph: 0.95, range: 3.7, duongKhi: 24, tamTri: 0, cooldown: 3 },
    { id: 'goi-bup-be-bun', name: 'Gọi búp bê bùn', telegraph: 1.1, range: 14, duongKhi: 20, tamTri: 3, cooldown: 18, act: 'mud' },
    { id: 'la-lieu-bay', name: 'Phóng lá liễu', telegraph: 1.15, range: 8.5, duongKhi: 20, tamTri: 2, cooldown: 9, lane: 0.88 },
  ],
};
/** Ba người chết đuối cùng một đêm, dính vào nhau mà trôi. Ôm được cái thuyền nào là tưởng mình sắp về tới nhà. */
export const XAC_OM_THUYEN: EnemyDef = {
  id: 'xac-om-thuyen', name: 'Trôi Nước Ôm Thuyền', he: 'thi', satKhi: 860, speed: 2,
  attacks: [
    { id: 'vo-tay-xac', name: 'Vồ bằng bốn tay', telegraph: 1, range: 3.5, duongKhi: 24, tamTri: 0, cooldown: 3 },
    { id: 'om-man-thuyen', name: 'Ôm ghì mạn thuyền', telegraph: 1.1, range: 14, duongKhi: 21, tamTri: 3, cooldown: 19, act: 'tilt' },
    { id: 'phun-nuoc-song', name: 'Ọc nước sông', telegraph: 1.15, range: 8.5, duongKhi: 20, tamTri: 2, cooldown: 9, lane: 0.88 },
  ],
};
/** Cái xác chôn nhầm đất nước, trăm năm không rữa mà mọc lông xanh. Dưới đáy sông này nó là kẻ canh cửa. */
export const LUC_MAO_CUONG: EnemyDef = {
  id: 'luc-mao-cuong', name: 'Lục Mao Cương', he: 'thi', satKhi: 1100, speed: 2.5,
  attacks: [
    { id: 'vuot-xanh', name: 'Cào móng xanh', telegraph: 0.9, range: 3.4, duongKhi: 26, tamTri: 0, cooldown: 3 },
    { id: 'tha-khi-xac', name: 'Thả khí xác đen', telegraph: 1.1, range: 14, duongKhi: 22, tamTri: 3, cooldown: 19, act: 'breath' },
    { id: 'nhay-chom', name: 'Nhảy chồm', telegraph: 1.25, range: 5.2, duongKhi: 24, tamTri: 2, cooldown: 11 },
  ],
};
/** Đầu bếp của phủ Hà Bá, mắt lác, tay dao rất khéo. Nó chỉ ghét đúng một thứ: nguyên liệu biết cử động. */
export const NGU_YEU_DAU_BEP: EnemyDef = {
  id: 'ngu-yeu-dau-bep', name: 'Ngư Yêu Đầu Bếp', he: 'yeu', satKhi: 840, speed: 2.4,
  attacks: [
    { id: 'chem-dao-bep', name: 'Chém dao bếp', telegraph: 0.95, range: 3.5, duongKhi: 25, tamTri: 0, cooldown: 3 },
    { id: 'tron-mat', name: 'Trợn mắt soi bếp', telegraph: 1.1, range: 14, duongKhi: 21, tamTri: 4, cooldown: 17, act: 'freeze' },
    { id: 'nem-dao-bep', name: 'Ném dao bếp', telegraph: 1.1, range: 8.5, duongKhi: 21, tamTri: 2, cooldown: 9, lane: 0.88 },
  ],
};
/** Con gái nhà họ Thẩm, được dâng chung một dòng với trâu, heo và dê. Cô ngồi trong kiệu đợi một người biết chữ đọc lại dòng đó. */
export const TAN_NUONG_KIEU_DO: EnemyDef = {
  id: 'tan-nuong-kieu-do', name: 'Tân Nương Kiệu Đỏ', he: 'oan-hon', satKhi: 1220, speed: 2.5,
  attacks: [
    { id: 'tay-ao-hi', name: 'Vung tay áo hỉ', telegraph: 0.95, range: 3.5, duongKhi: 23, tamTri: 2, cooldown: 3 },
    { id: 'tung-khan-voan', name: 'Tung khăn voan đỏ', telegraph: 1.1, range: 14, duongKhi: 21, tamTri: 4, cooldown: 18, act: 'veils' },
    { id: 'khoc-kieu', name: 'Khóc trong kiệu', telegraph: 1.3, range: 5.5, duongKhi: 5, tamTri: 16, cooldown: 11 },
  ],
};
/** Con cá trê tu lâu năm nhặt được mũ quan, từ đó tự phong làm thần sông. Dân dâng gì nó cũng ăn, rồi chê ít. */
export const HA_BA_GIA: EnemyDef = {
  id: 'ha-ba-gia', name: 'Hà Bá Giả', he: 'yeu', satKhi: 1180, speed: 1.9,
  attacks: [
    { id: 'quat-duoi-beo', name: 'Quật đuôi', telegraph: 1.05, range: 3.8, duongKhi: 26, tamTri: 0, cooldown: 3 },
    { id: 'dap-an', name: 'Dập ấn quan', telegraph: 1.1, range: 14, duongKhi: 24, tamTri: 3, cooldown: 18, act: 'seal' },
    { id: 'ganh-quan-uy', name: 'Quát quan uy', telegraph: 1.3, range: 5.5, duongKhi: 10, tamTri: 13, cooldown: 11 },
  ],
};
/** Sống làm mai cho người, chết làm mai cho ma. Cả đời bà chưa từng hỏi cô dâu nào một câu: có ưng không. */
export const AM_BA_MOI: EnemyDef = {
  id: 'am-ba-moi', name: 'Bà Mối Âm', he: 'oan-hon', satKhi: 1300, speed: 2.3,
  attacks: [
    { id: 'khay-sinh-le', name: 'Phang khay sính lễ', telegraph: 0.95, range: 3.4, duongKhi: 23, tamTri: 1, cooldown: 3 },
    { id: 'buoc-to-hong', name: 'Buộc dây tơ hồng', telegraph: 1.1, range: 14, duongKhi: 34, tamTri: 6, cooldown: 14, act: 'thread' },
    { id: 'rao-hon-thu', name: 'Ném hôn thư', telegraph: 1.1, range: 8.5, duongKhi: 18, tamTri: 4, cooldown: 9, lane: 0.88 },
  ],
};
/** Cái vỏ hình người của một cổ sư, bên trong là con ve vàng lớn. Chủ nó trốn mất rồi, nó vẫn đứng đó mà kêu. */
export const KIM_THIEN_CO: EnemyDef = {
  id: 'kim-thien-co', name: 'Kim Thiền Cổ', he: 'trung-co', satKhi: 740, speed: 2.6,
  attacks: [
    { id: 'canh-dao', name: 'Chém cánh vàng', telegraph: 0.9, range: 3.4, duongKhi: 24, tamTri: 0, cooldown: 3 },
    { id: 've-keu-ba-tieng', name: 'Cho ve kêu ba tiếng', telegraph: 1.1, range: 14, duongKhi: 46, tamTri: 8, cooldown: 11, act: 'chorus' },
    { id: 'rung-canh-vang', name: 'Rung cánh chói tai', telegraph: 1.3, range: 5.5, duongKhi: 6, tamTri: 15, cooldown: 11 },
  ],
};
/** Đôi giày của người múa giỏi nhất khóa. Chủ nó ngã từ cầu thang xuống đúng đêm trước buổi diễn, giày thì vẫn muốn lên sân khấu. */
export const GIAY_MUA_MAU: EnemyDef = {
  id: 'giay-mua-mau', name: 'Giày Múa Máu', he: 'khi-linh', satKhi: 640, speed: 2.6,
  attacks: [
    { id: 'da-mui-giay', name: 'Đá mũi giày', telegraph: 0.9, range: 3.4, duongKhi: 24, tamTri: 1, cooldown: 3 },
    { id: 'go-nhip', name: 'Gõ nhịp múa', telegraph: 1.1, range: 14, duongKhi: 20, tamTri: 4, cooldown: 25, act: 'steps' },
    { id: 'xoay-tren-mui', name: 'Xoay trên mũi giày', telegraph: 1.25, range: 5.2, duongKhi: 20, tamTri: 5, cooldown: 11 },
  ],
};
/** Cái áo khoác đồng phục đứng dậy mà không có người mặc. Cô bé ngày xưa bị nhốt trong nhà thi đấu qua một kỳ nghỉ, đến nay vẫn đi tìm mấy người đã khóa cửa. */
export const CHI_DAI_AO_KHOAC: EnemyDef = {
  id: 'chi-dai-ao-khoac', name: 'Chị Đại Áo Khoác', he: 'oan-hon', satKhi: 1120, speed: 2.4,
  attacks: [
    { id: 'quat-tay-ao', name: 'Quật tay áo', telegraph: 0.95, range: 3.5, duongKhi: 24, tamTri: 2, cooldown: 3 },
    { id: 'xo-do-tren-mai', name: 'Xô đồ trên mái xuống', telegraph: 1.1, range: 14, duongKhi: 22, tamTri: 2, cooldown: 19, act: 'drop' },
    { id: 'quat-ten', name: 'Quát tên từng người', telegraph: 1.3, range: 5.5, duongKhi: 6, tamTri: 14, cooldown: 11 },
  ],
};
/** Xương của trăm kẻ tử tù chôn chung một hố, đạo sĩ Thiên Nguyên ghép lại thành một người. Nó chỉ vào ai thì người đó nhận tội. */
export const CUC_AC_CHI_COT: EnemyDef = {
  id: 'cuc-ac-chi-cot', name: 'Cực Ác Chi Cốt', he: 'thi', satKhi: 1040, speed: 2.1,
  attacks: [
    { id: 'chem-tay-xuong', name: 'Chém tay xương', telegraph: 1, range: 3.7, duongKhi: 26, tamTri: 0, cooldown: 3 },
    { id: 'chi-toi', name: 'Chỉ tội', telegraph: 1.1, range: 14, duongKhi: 23, tamTri: 4, cooldown: 18, act: 'finger' },
    { id: 'dam-dat-xuong', name: 'Giậm nứt nền', telegraph: 1.3, range: 5.4, duongKhi: 24, tamTri: 2, cooldown: 11 },
  ],
};
/** Bà đẩy xe mì qua ngõ này ba mươi năm, đợi đứa con đi làm ca đêm. Ngõ đổi tên, đèn tháo hết, xe vẫn đúng giờ kẽo kẹt đi ra. */
export const BA_BAN_MI_CA: EnemyDef = {
  id: 'ba-ban-mi-ca', name: 'Bà Bán Mì Cá', he: 'oan-hon', satKhi: 1300, speed: 2.3,
  attacks: [
    { id: 'vut-vot-mi', name: 'Vụt vợt mì', telegraph: 0.95, range: 3.5, duongKhi: 27, tamTri: 2, cooldown: 2.5 },
    { id: 'day-xe-trong-hoi', name: 'Đẩy xe trong hơi nước', telegraph: 1.1, range: 14, duongKhi: 30, tamTri: 3, cooldown: 15, act: 'steam' },
    { id: 'hat-nuoc-leo', name: 'Hắt nước lèo', telegraph: 1.1, range: 8.5, duongKhi: 26, tamTri: 2, cooldown: 7, lane: 0.88 },
  ],
};
/** Con chó giữ cửa nuốt nhiều tiếng kêu cứu quá, mặt dần giống người. Nó cười khi đói và khóc khi no. */
export const CHO_MAT_NGUOI: EnemyDef = {
  id: 'cho-mat-nguoi', name: 'Chó Mặt Người', he: 'yeu', satKhi: 1100, speed: 2.9,
  attacks: [
    { id: 'ngoam', name: 'Ngoạm', telegraph: 0.85, range: 3.3, duongKhi: 26, tamTri: 0, cooldown: 3 },
    { id: 'vo-lao', name: 'Nhấp nhổm vờ lao', telegraph: 1.1, range: 14, duongKhi: 24, tamTri: 3, cooldown: 18, act: 'pounce' },
    { id: 'tru-giong-nguoi', name: 'Tru giọng người', telegraph: 1.3, range: 5.5, duongKhi: 5, tamTri: 15, cooldown: 11 },
  ],
};
/** Một ông già nhỏ bằng đứa trẻ, da nhăn như vỏ cây. Nó ăn quả Trường Sinh để khỏi già, và quên mất mình từng là gì. */
export const TIEU_LAO_NHAN: EnemyDef = {
  id: 'tieu-lao-nhan', name: 'Tiểu Lão Nhân', he: 'yeu', satKhi: 1080, speed: 2.5,
  attacks: [
    { id: 'gay-re-cay', name: 'Phang gậy rễ cây', telegraph: 0.9, range: 3.4, duongKhi: 24, tamTri: 1, cooldown: 3 },
    { id: 'goi-re', name: 'Gọi rễ Trường Sinh', telegraph: 1.1, range: 14, duongKhi: 22, tamTri: 3, cooldown: 19, act: 'roots' },
    { id: 'nem-qua-do', name: 'Ném quả đỏ', telegraph: 1.1, range: 8.5, duongKhi: 21, tamTri: 3, cooldown: 9, lane: 0.88 },
  ],
};
/** Người thợ gốm chìm xuống đáy hồ cùng lò nung. Nó lấy bùn đắp nhà, ai ghé chơi thì đắp luôn vào vách cho khỏi về. */
export const NE_PHUOC_LINH: EnemyDef = {
  id: 'ne-phuoc-linh', name: 'Nê Phược Linh', he: 'thuy-tuy', satKhi: 740, speed: 2,
  attacks: [
    { id: 'tat-bun', name: 'Tát tay bùn', telegraph: 1.05, range: 3.8, duongKhi: 25, tamTri: 0, cooldown: 3 },
    { id: 'dung-tuong-bun', name: 'Dựng tường bùn', telegraph: 1.1, range: 14, duongKhi: 23, tamTri: 2, cooldown: 27, act: 'walls' },
    { id: 'phun-bun', name: 'Phun bùn đặc', telegraph: 1.15, range: 8.5, duongKhi: 21, tamTri: 2, cooldown: 9, lane: 0.88 },
  ],
};
/** Chữ Hỉ dán lên nắp một cỗ quan tài cho người chết cưới vợ. Đám cưới tan từ đời nào, chữ thì cứ đi dán mình lên cửa nhà khác. */
export const CHU_HI_DO: EnemyDef = {
  id: 'chu-hi-do', name: 'Chữ Hỉ Đỏ', he: 'khi-linh', satKhi: 740, speed: 2.2,
  attacks: [
    { id: 'nap-quan-do', name: 'Quật nắp quan tài', telegraph: 1, range: 3.7, duongKhi: 25, tamTri: 1, cooldown: 3 },
    { id: 'ruoc-quan-tai', name: 'Rước quan tài hỉ', telegraph: 1.1, range: 14, duongKhi: 23, tamTri: 5, cooldown: 19, act: 'coffin' },
    { id: 'rai-tien-giay', name: 'Rải tiền giấy cháy', telegraph: 1.1, range: 8.5, duongKhi: 20, tamTri: 3, cooldown: 9, lane: 0.88 },
  ],
};
/** Tà sư mặc áo dài xám, nuôi năm con quỷ làm đầy tớ. Hắn không tự tay làm gì, chỉ cười và chỉ. */
export const ON_THUONG: EnemyDef = {
  id: 'on-thuong', name: 'Ôn Thượng', he: 'oan-hon', satKhi: 1300, speed: 2.2,
  attacks: [
    { id: 'quat-phat-tran', name: 'Quất phất trần', telegraph: 0.95, range: 3.5, duongKhi: 27, tamTri: 2, cooldown: 2.5 },
    { id: 'tha-ngu-quy', name: 'Thả ngũ quỷ', telegraph: 1.1, range: 14, duongKhi: 30, tamTri: 5, cooldown: 15, act: 'imps' },
    { id: 'nem-bua-vang', name: 'Ném bùa vàng', telegraph: 1.1, range: 8.5, duongKhi: 26, tamTri: 3, cooldown: 7, lane: 0.88 },
  ],
};
/** Ông chủ nhà họ Chu đổi năm giác quan lấy năm phép thần thông. Giờ ông ta nghe được cả phố, mà không nghe được mình đang khóc. */
export const CHU_THU_LE: EnemyDef = {
  id: 'chu-thu-le', name: 'Chu Thủ Lễ', he: 'sat', satKhi: 800, speed: 2.3,
  attacks: [
    { id: 'quet-but-long', name: 'Quét bút lông', telegraph: 0.95, range: 3.6, duongKhi: 24, tamTri: 2, cooldown: 3 },
    { id: 've-vong-sinh-tu', name: 'Vẽ vòng sinh tử', telegraph: 1.1, range: 14, duongKhi: 23, tamTri: 4, cooldown: 18, act: 'rings' },
    { id: 'phong-nam-giac', name: 'Phong tỏa giác quan', telegraph: 1.3, range: 5.5, duongKhi: 6, tamTri: 15, cooldown: 11 },
  ],
};
/** Con bò đầu đàn nằm đúng trên chín mũi dao chôn dưới nền chuồng. Nó không ác, nó đau. */
export const BO_DIEN: EnemyDef = {
  id: 'bo-dien', name: 'Bò Điên', he: 'yeu', satKhi: 1020, speed: 2.4,
  attacks: [
    { id: 'hat-sung', name: 'Hất sừng', telegraph: 0.95, range: 3.6, duongKhi: 26, tamTri: 0, cooldown: 3 },
    { id: 'cao-dat-lao', name: 'Cào đất lao thẳng', telegraph: 1.1, range: 14, duongKhi: 26, tamTri: 2, cooldown: 18, act: 'bulls' },
    { id: 'giam-chuong', name: 'Giậm sập nền chuồng', telegraph: 1.3, range: 5.5, duongKhi: 24, tamTri: 2, cooldown: 11 },
  ],
};
/** Bộ bài làm bằng vàng của một người thua hết cả nhà. Nó thiếu bảy quân, nên đi tìm bảy người thế chỗ. */
export const BAY_QUAN_VANG: EnemyDef = {
  id: 'bay-quan-vang', name: 'Bảy Quân Vàng', he: 'khi-linh', satKhi: 540, speed: 2.5,
  attacks: [
    { id: 'vut-quan-bai', name: 'Vụt quân bài', telegraph: 0.9, range: 3.4, duongKhi: 23, tamTri: 2, cooldown: 3 },
    { id: 'up-sau-quan', name: 'Úp sáu quân bài', telegraph: 1.1, range: 14, duongKhi: 22, tamTri: 4, cooldown: 20, act: 'tiles' },
    { id: 'xep-thanh-tuong', name: 'Xô trường thành', telegraph: 1.1, range: 8.5, duongKhi: 22, tamTri: 2, cooldown: 9, lane: 0.88 },
  ],
};
/** Con chim tạc từ xương ngón tay cái của người gian lận. Ai trong sòng chơi xấu, đêm đó nó đậu lên vai. */
export const TUOC_XUONG: EnemyDef = {
  id: 'tuoc-xuong', name: 'Tước Xương', he: 'khi-linh', satKhi: 680, speed: 2.9,
  attacks: [
    { id: 'mo-xuong', name: 'Mổ', telegraph: 0.85, range: 3.3, duongKhi: 24, tamTri: 1, cooldown: 3 },
    { id: 'ru-long-xuong', name: 'Rũ lông xương', telegraph: 1.1, range: 14, duongKhi: 23, tamTri: 2, cooldown: 19, act: 'quills' },
    { id: 'vo-canh-xuong', name: 'Vỗ cánh xương', telegraph: 1.25, range: 5.3, duongKhi: 16, tamTri: 7, cooldown: 11 },
  ],
};
/** Nhện đá già ngồi giữa trận bát quái, tám chân giữ tám cửa. Tà Đạo Nhân dựng trận, nó chỉ trông nhà. */
export const UU_NHEN: EnemyDef = {
  id: 'uu-nhen', name: 'Ưu Nhện', he: 'yeu', satKhi: 1300, speed: 2.5,
  attacks: [
    { id: 'dam-chan-nhen', name: 'Đâm chân nhện', telegraph: 0.9, range: 3.7, duongKhi: 27, tamTri: 0, cooldown: 3 },
    { id: 'giang-thien-la', name: 'Giăng thiên la', telegraph: 1.1, range: 14, duongKhi: 24, tamTri: 4, cooldown: 20, act: 'web' },
    { id: 'phun-noc', name: 'Phun nọc', telegraph: 1.1, range: 8.5, duongKhi: 22, tamTri: 3, cooldown: 9, lane: 0.88 },
  ],
};
export const ENEMIES: Record<EnemyId, EnemyDef> = { 'quy-da-anh': QUY_DA_ANH, 'nga-quy': NGA_QUY, 'xa-mau': XA_MAU,
  'ran-con': RAN_CON, 'ty-ty-bai': TY_TY_BAI, 'tieu-quy': TIEU_QUY,
  'quy-dau-dao': QUY_DAU_DAO, 'tan-nuong': TAN_NUONG, 'tieu-my': TIEU_MY,
  'bup-be-bun': BUP_BE_BUN, 'huyet-thuy-quy': HUYET_THUY_QUY, 'luon-mat-nguoi': LUON_MAT_NGUOI,
  'to-mau-am-thai': TO_MAU_AM_THAI, 'quy-co-bac': QUY_CO_BAC, 'ngu-yeu': NGU_YEU,
  'bach-mao-cuong': BACH_MAO_CUONG, 'hong-bach-sat': HONG_BACH_SAT,
  'linh-chi': LINH_CHI, 'uyen-uong': UYEN_UONG, 'tinh-sat': TINH_SAT,
  'hac-giao': HAC_GIAO, 'ngu-quy': NGU_QUY, 'mieu-sat': MIEU_SAT,
  'binh-nu': BINH_NU, 'bach-phat-quy': BACH_PHAT_QUY, 'kim-thiem': KIM_THIEM, 'mong-tay-quy': MONG_TAY_QUY,
  'tang-sat': TANG_SAT, 'xe-ma': XE_MA, 'phung-ba': PHUNG_BA, 'lao-chuot': LAO_CHUOT,
  'doi-yeu': DOI_YEU, 'can-quy': CAN_QUY, 'thien-dien': THIEN_DIEN, 'chau-am': CHAU_AM,
  'vien-truong': VIEN_TRUONG, 'huyen-am': HUYEN_AM, 'hi-than': HI_THAN, 'lao-gu': LAO_GU,
  'ac-quy': AC_QUY, 'bun-linh': BUN_LINH, 'quy-bon': QUY_BON, 'hong-long': HONG_LONG,
  'bia-gai': BIA_GAI, 'thu-tinh': THU_TINH, 'benh-quy': BENH_QUY, 'hoa-my-nhan': HOA_MY_NHAN,
  'giang-dau': GIANG_DAU, 'phi-dau': PHI_DAU, 'heo-nai': HEO_NAI, 'heo-dau-nguoi': HEO_DAU_NGUOI,
  'y-ta-dam-mau': Y_TA_DAM_MAU, 'so-chin': SO_CHIN, 'cuong-thi-xanh': CUONG_THI_XANH, 'hoa-bai-nguyet': HOA_BAI_NGUYET, 'dao-si-da-la': DAO_SI_DA_LA, 'mat-na-cuoi': MAT_NA_CUOI, 'yeu-goi': YEU_GOI, 'do-te-dem-mua': DO_TE_DEM_MUA,
  'quy-me-khoc': QUY_ME_KHOC, 'truong-nguoi-giay': TRUONG_NGUOI_GIAY, 'ngoc-dien': NGOC_DIEN, 'ho-ly-ba-duoi': HO_LY_BA_DUOI,
  'su-tu-nuot-loc': SU_TU_NUOT_LOC, 'song-dau-xa': SONG_DAU_XA, 'lao-khi-nen': LAO_KHI_NEN, 'trai-tinh': TRAI_TINH,
  'linh-quan-quy': LINH_QUAN_QUY, 'sa-trung-mau': SA_TRUNG_MAU, 'ca-nu-sa-mac': CA_NU_SA_MAC, 'thi-tuong-cuu-tinh': THI_TUONG_CUU_TINH, 'lang-vuong-cat': LANG_VUONG_CAT, 'anh-sat': ANH_SAT, 'dong-ho-doi-no': DONG_HO_DOI_NO, 'co-luoi-dai': CO_LUOI_DAI,
  'am-lieu-ba': AM_LIEU_BA, 'xac-om-thuyen': XAC_OM_THUYEN, 'luc-mao-cuong': LUC_MAO_CUONG, 'ngu-yeu-dau-bep': NGU_YEU_DAU_BEP, 'tan-nuong-kieu-do': TAN_NUONG_KIEU_DO, 'ha-ba-gia': HA_BA_GIA, 'am-ba-moi': AM_BA_MOI, 'kim-thien-co': KIM_THIEN_CO,
  'giay-mua-mau': GIAY_MUA_MAU, 'chi-dai-ao-khoac': CHI_DAI_AO_KHOAC, 'cuc-ac-chi-cot': CUC_AC_CHI_COT, 'ba-ban-mi-ca': BA_BAN_MI_CA, 'cho-mat-nguoi': CHO_MAT_NGUOI, 'tieu-lao-nhan': TIEU_LAO_NHAN, 'ne-phuoc-linh': NE_PHUOC_LINH, 'chu-hi-do': CHU_HI_DO, 'on-thuong': ON_THUONG, 'chu-thu-le': CHU_THU_LE, 'bo-dien': BO_DIEN, 'bay-quan-vang': BAY_QUAN_VANG, 'tuoc-xuong': TUOC_XUONG, 'uu-nhen': UU_NHEN,
  'niem-linh': NIEM_LINH, 'quy-da-nguoi': QUY_DA_NGUOI, 'am-khuyen': AM_KHUYEN,
};
