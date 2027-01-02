import type { SfxName } from '../audio/themes';
import type { ActCue, ActKind } from '../core/acts';
import type { RiteKind } from '../core/rites';

export interface ActLine { sfx?: SfxName; label?: string; toast?: string }
/** Tiếng và chữ của từng chiêu riêng từ vụ 63, theo từng nhịp của chiêu. */
export const ACT_SAY: Record<ActKind, Partial<Record<ActCue, ActLine>>> = {
  wail: {
    on: { sfx: 'khoc-vong', toast: 'Tiếng khóc lan ra từng vòng! Vòng nào cũng hở một khe xanh, chạy tới đúng hướng ấy.' },
    tick: { sfx: 'khoc-vong' }, good: { sfx: 'nin-khoc', label: 'Lọt khe!' }, bad: { sfx: 'trung-don' },
  },
  mimic: {
    on: { sfx: 'giay', toast: 'Người giấy bắt chước mình, luôn đứng phía đối diện! Dắt nó giẫm vào chậu than.' },
    good: { sfx: 'than-chay', label: 'Cháy giấy!' }, bad: { sfx: 'giay' },
  },
  hairs: {
    on: { sfx: 'toc-bay', toast: 'Nó nhổ ba sợi tóc của mình! Chạy theo quất đứt trước khi tóc bay tới tay nó.' },
    good: { sfx: 'keo-cat', label: 'Đứt tóc!' }, bad: { sfx: 'toc-bay' },
  },
  tails: {
    on: { sfx: 'heo-tho', toast: 'Ba cái đuôi giơ lên! Bước ra khỏi vòng đỏ, rồi quất cái đuôi cắm dưới đất.' },
    tick: { sfx: 'duoi-quat' }, good: { sfx: 'trung-dich', label: 'Trúng đuôi!' }, bad: { sfx: 'duoi-quat' },
  },
  orb: {
    on: { sfx: 'da-nghien', toast: 'Nó tát quả cầu đá tới! Đợi cầu vào tầm roi, vòng đổi xanh thì quất trả.' },
    tick: { sfx: 'da-nghien' }, good: { sfx: 'chan-da', label: 'Bật lại!' }, bad: { sfx: 'chan-da' },
  },
  measure: {
    on: { sfx: 'ran-khi', toast: 'Nó rướn lên đo người! Chạy tới đứng sát cột đá có đỉnh sáng xanh.' },
    tick: { sfx: 'ran-khi' }, good: { sfx: 'da-nhac', label: 'Cao hơn nó!' }, bad: { sfx: 'can-duoi' },
  },
  palm: {
    on: { sfx: 'chuong-thi', toast: 'Bóng bàn tay phủ nửa sân! Chạy băng qua đường vàng trước khi nó giáng xuống.' },
    tick: { sfx: 'chuong-thi' }, good: { sfx: 'sap-vo', label: 'Thoát!' }, bad: { sfx: 'sap-vo' },
  },
  shells: {
    on: { sfx: 'chen-cua', toast: 'Nhìn kỹ vỏ nào ngậm ngọc! Tráo xong thì tới quất đúng vỏ đó.' },
    tick: { sfx: 'chen-cua' }, good: { sfx: 'kinh-vo', label: 'Trúng ngọc!' }, bad: { sfx: 'can-duoi' },
  },
  strokes: {
    on: { sfx: 'gay-tro', toast: 'Ba nét chữ tro sắp bốc cháy! Bước ngang khỏi vệt đỏ, rồi quất gãy cây gậy có vòng vàng.' },
    tick: { sfx: 'gay-tro' }, good: { sfx: 'sung-gay', label: 'Gãy gậy!' }, bad: { sfx: 'than-chay' },
  },
  burrow: {
    on: { sfx: 'cat-ui', toast: 'Trùng con ủi cát đuổi theo! Nấp sau phiến đá cho nó đâm đầu vào, rồi quất.' },
    tick: { sfx: 'dam-da' }, good: { sfx: 'trung-dich', label: 'Trúng trùng con!' }, bad: { sfx: 'cat-ui' },
  },
  caravan: {
    on: { sfx: 'luc-lac', toast: 'Đoàn lạc đà sắp băng qua! Chạy vào làn sáng xanh không có dấu móng.' },
    tick: { sfx: 'vo-mong' }, good: { sfx: 'luc-lac', label: 'Thoát!' }, bad: { sfx: 'trung-don' },
  },
  stars: {
    on: { sfx: 'sao-sang', toast: 'Chín ngôi sao, bảy ngôi sẽ nổ! Tới đứng ở ngôi không sáng.' },
    tick: { sfx: 'sao-sang' }, good: { sfx: 'sao-no', label: 'Đúng sao!' }, bad: { sfx: 'sao-no' },
  },
  gravel: {
    on: { sfx: 'phun-soi', toast: 'Nó hít đầy một hơi cát! Chạy vào dải xanh sau lưng hình nhân cát.' },
    tick: { sfx: 'cat-ui' }, good: { sfx: 'phun-soi', label: 'Chắn được!' }, bad: { sfx: 'phun-soi' },
  },
  behind: {
    on: { sfx: 'bong-chim', toast: 'Nó chìm vào bóng tối! Lát nữa nó trồi lên sau lưng, quay lại quất ngay.' },
    tick: { sfx: 'bong-chim' }, good: { sfx: 'trung-dich', label: 'Trúng bóng!' }, bad: { sfx: 'dao-anh' },
  },
  hands: {
    on: { sfx: 'kim-quay', toast: 'Hai cây kim quét quanh sân! Chạy cùng chiều mũi tên, kim đổi chiều thì quay lại.' },
    tick: { sfx: 'kim-quay' }, good: { sfx: 'tra-gio', label: 'Thoát kim!' }, bad: { sfx: 'kim-quay' },
  },
  whisper: {
    on: { sfx: 'loa-re', toast: 'Ba thùng loa phồng cùng nhịp, một thùng lệch! Tới quất đúng thùng lệch.' },
    tick: { sfx: 'loa-re' }, good: { sfx: 'keo-luoi', label: 'Đúng loa!' }, bad: { sfx: 'loa-re' },
  },
  mud: {
    on: { sfx: 'bun-sui', toast: 'Búp bê bùn trồi lên quanh chân! Quay lại quất từng con trước khi nó ném.' },
    tick: { sfx: 'bun-sui' }, good: { sfx: 'trung-dich', label: 'Tan bùn!' }, bad: { sfx: 'bun-nem' },
  },
  tilt: {
    on: { sfx: 'thuyen-ket', toast: 'Xác ôm một bên mạn, thuyền sắp lật! Chạy sang bên kia đứng cho cân.' },
    tick: { sfx: 'thuyen-ket' }, good: { sfx: 'tan-huong', label: 'Giữ được thuyền!' }, bad: { sfx: 'bun-nem' },
  },
  breath: {
    on: { sfx: 'muc-loang', toast: 'Khí xác nhuộm đen cả nước! Chạy tới từng bong bóng khí mà hớp.' },
    tick: { sfx: 'bong-khi' }, good: { sfx: 'bong-khi', label: 'Hớp được hơi!' }, bad: { sfx: 'muc-loang' },
  },
  freeze: {
    on: { sfx: 'muc-loang', toast: 'Mực loang dưới chân thì bước ra. Mắt nó mở to thì ĐỨNG IM!' },
    tick: { sfx: 'mat-mo' }, good: { sfx: 'bong-khi', label: 'Không thấy mình!' }, bad: { sfx: 'dao-anh' },
  },
  veils: {
    on: { sfx: 'lua-roi', toast: 'Khăn voan rơi theo chân mình rồi nằm lại! Chạy vòng quanh sân, đừng dừng.' },
    tick: { sfx: 'lua-roi' }, good: { sfx: 'keo-cat', label: 'Thoát khăn!' }, bad: { sfx: 'lua-roi' },
  },
  seal: {
    on: { sfx: 'mat-mo', toast: 'Bóng ấn đuổi theo! Nó đỏ lên thì nhảy ra, ấn lún xuống thì quất.' },
    tick: { sfx: 'an-dap' }, good: { sfx: 'an-nut', label: 'Nứt ấn!' }, bad: { sfx: 'an-dap' },
  },
  thread: {
    on: { sfx: 'lua-roi', toast: 'Tơ hồng buộc mình với chú rể giấy! Chạy sao cho sợi dây vắt qua ngọn nến.' },
    tick: { sfx: 'lua-roi' }, good: { sfx: 'to-chay', label: 'Đứt tơ!' }, bad: { sfx: 'trung-don' },
  },
  chorus: {
    on: { sfx: 've-keu', toast: 'Ba hũ ve kêu lần lượt! Nhớ thứ tự, im rồi thì quất lại đúng như vậy.' },
    tick: { sfx: 've-keu' }, good: { sfx: 'trung-dich', label: 'Đúng hũ!' }, bad: { sfx: 've-keu' },
  },
  steps: {
    on: { sfx: 'giay-go', toast: 'Đôi giày gõ nhịp! Đứng lên dấu giày đang sáng trước khi vòng khép.' },
    tick: { sfx: 'giay-go' }, good: { sfx: 'trung-dich', label: 'Đúng nhịp!' }, bad: { sfx: 'trung-don' },
  },
  drop: {
    on: { sfx: 'ao-khoac', toast: 'Đồ trên mái rơi xuống! Tránh bóng tròn dưới sàn, bóng lăn tới thì quất trả.' },
    tick: { sfx: 'an-dap' }, good: { sfx: 'trung-dich', label: 'Trả bóng!' }, bad: { sfx: 'trung-don' },
  },
  finger: {
    on: { sfx: 'xuong-chi', toast: 'Ngón tay xương chỉ vào mình! Vệt sáng đổi đỏ thì bước ngang.' },
    tick: { sfx: 'xuong-chi' }, good: { sfx: 'trung-dich', label: 'Trượt rồi!' }, bad: { sfx: 'trung-don' },
  },
  steam: {
    on: { sfx: 'banh-xe-mi', toast: 'Xe mì lao ra từ làn hơi! Né ngang rồi quất vào xe.' },
    tick: { sfx: 'banh-xe-mi' }, good: { sfx: 'trung-dich', label: 'Đổ nồi!' }, bad: { sfx: 'trung-don' },
  },
  pounce: {
    on: { sfx: 'ngay-ngu', toast: 'Nó nhấp nhổm vờ lao! Mắt vàng thì nhịn, mắt đỏ mới quất.' },
    tick: { sfx: 'gam-da' }, good: { sfx: 'trung-dich', label: 'Trúng mõm!' }, bad: { sfx: 'trung-don' },
  },
  roots: {
    on: { sfx: 'lo-nut', toast: 'Rễ mọc quanh chân! Tìm gốc rễ sáng đỏ mà quất.' },
    tick: { sfx: 'bun-sui' }, good: { sfx: 'trung-dich', label: 'Đứt rễ cái!' }, bad: { sfx: 'trung-don' },
  },
  walls: {
    on: { sfx: 'bun-sui', toast: 'Tường bùn trườn tới! Chạy vào khe sáng.' },
    tick: { sfx: 'bun-sui' }, good: { sfx: 'trung-dich', label: 'Lọt khe!' }, bad: { sfx: 'bun-nem' },
  },
  coffin: {
    on: { sfx: 'am-hoa', toast: 'Quan tài hỉ bám theo sau lưng! Quay lại nhìn thẳng vào nó.' },
    tick: { sfx: 'thuyen-ket' }, good: { sfx: 'trung-dich', label: 'Nó lui rồi!' }, bad: { sfx: 'trung-don' },
  },
  imps: {
    on: { sfx: 'quy-cuoi', toast: 'Năm con quỷ xoay vòng! Chỉ quất con đang cười.' },
    tick: { sfx: 'quy-cuoi' }, good: { sfx: 'trung-dich', label: 'Đúng con thật!' }, bad: { sfx: 'quy-cuoi' },
  },
  rings: {
    on: { sfx: 'but-quet', toast: 'Bút vẽ vòng sinh tử! Vàng thì vào, đỏ thì ra.' },
    tick: { sfx: 'but-quet' }, good: { sfx: 'trung-dich', label: 'Thoát nét bút!' }, bad: { sfx: 'trung-don' },
  },
  bulls: {
    on: { sfx: 'gam-da', toast: 'Bò điên cào đất! Né ngang đường lao, nó cắm sừng thì quất.' },
    tick: { sfx: 'dat-rung' }, good: { sfx: 'trung-dich', label: 'Trúng hông!' }, bad: { sfx: 'trung-don' },
  },
  tiles: {
    on: { sfx: 'quan-bai', toast: 'Sáu quân bài lật ra! Giẫm đủ ba quân giống nhau.' },
    tick: { sfx: 'quan-bai' }, good: { sfx: 'trung-dich', label: 'Đủ bộ ba!' }, bad: { sfx: 'danh-bai' },
  },
  quills: {
    on: { sfx: 'vo-canh', toast: 'Lông xương rơi xuống! Né vòng đỏ, rồi né đường lông bay về.' },
    tick: { sfx: 'long-xuong' }, good: { sfx: 'trung-dich', label: 'Né được!' }, bad: { sfx: 'long-xuong' },
  },
  web: {
    on: { sfx: 'to-dut', toast: 'Lưới tơ giăng kín sân! Vừa chạy vừa quất đứt bốn nút tơ sáng.' },
    tick: { sfx: 'doc-ro' }, good: { sfx: 'trung-dich', label: 'Đứt nút!' }, bad: { sfx: 'doc-ro' },
  },
};
/** Dáng của tà vật theo chiêu đang ra (từ vụ 63). */
export const MOVE_MODE: Record<string, string> = { 'khoc-vong': 'khoc', 'bat-chuoc': 'guong', 'ken-dua-tang': 'ken', 'nho-toc': 'toc', 'khoi-phan': 'khoi', 'ba-duoi': 'duoi', 'chuong-mau': 'chuong', 'cau-da': 'cau', 'gam-loc': 'gam', 'do-nguoi': 'do', 'phun-doc': 'phun', 'ban-tay-phat': 'tay', 'sap-nong': 'sap', 'trao-ngoc': 'ngoc', 'song-mau': 'song',
  'viet-tro': 'viet', 'bat-nap-quan': 'nap', 'tha-trung-con': 'goi', 'phun-nhot': 'phun', 'goi-doan-lac-da': 'goi', 'hat-ai-oan': 'hat', 'bay-cuu-tinh': 'tran', 'dam-giao': 'dao', 'phun-soi': 'phun', 'hu-dai': 'hu', 'sau-lung': 'lan', 'kim-den': 'kim', 'hai-kim-quet': 'quet', 'chuong-dong-ho': 'chuong', 'loa-noi-xau': 'noi', 'hu-loa': 'hu',
  'goi-bup-be-bun': 'goi', 'la-lieu-bay': 'phun', 'om-man-thuyen': 'om', 'phun-nuoc-song': 'phun', 'tha-khi-xac': 'khi', 'nhay-chom': 'chom', 'tron-mat': 'mat', 'nem-dao-bep': 'nem', 'tung-khan-voan': 'tung', 'khoc-kieu': 'khoc', 'dap-an': 'an', 'ganh-quan-uy': 'quat', 'buoc-to-hong': 'buoc', 'rao-hon-thu': 'rao', 've-keu-ba-tieng': 've', 'rung-canh-vang': 'rung',
  'go-nhip': 'mua', 'xoay-tren-mui': 'xoay', 'xo-do-tren-mai': 'xo', 'quat-ten': 'quat', 'chi-toi': 'chi', 'dam-dat-xuong': 'giam', 'day-xe-trong-hoi': 'day', 'hat-nuoc-leo': 'hat', 'vo-lao': 'vo', 'tru-giong-nguoi': 'tru', 'goi-re': 're', 'nem-qua-do': 'nem', 'dung-tuong-bun': 'dung', 'phun-bun': 'phun', 'ruoc-quan-tai': 'ruoc', 'rai-tien-giay': 'rai', 'tha-ngu-quy': 'tha', 'nem-bua-vang': 'nem', 've-vong-sinh-tu': 've', 'phong-nam-giac': 'phong', 'cao-dat-lao': 'lao', 'giam-chuong': 'giam', 'up-sau-quan': 'up', 'xep-thanh-tuong': 'xo', 'ru-long-xuong': 'ru', 'vo-canh-xuong': 'vo', 'giang-thien-la': 'giang', 'phun-noc': 'phun' };
/** Câu báo lúc nghi thức bắt đầu. */
export const RITE_START: Record<RiteKind, string> = {
  tears: 'Nó ngồi sụp xuống mà khóc. Bưng bát hứng nước mắt! Lúc nó nín khóc thì đứng lại bịt tai.',
  sew: 'Linh đường rách toạc! Cầm kim khâu từng mũi theo số, canh chừng hình nhân cầm kéo.',
  eyes: 'Nó trốn vào sáu khuôn mặt trống! Mắt nào mở ra thì chạy tới quất ngay.',
  quarrel: 'Hai con cáo say khướt tìm mình! Đứng chỗ trống làm mồi, đợi chúng rạp người rồi bước ngang.',
  mice: 'Hai con sư tử về bệ! Nhặt chuột đất, dắt tới sát chân chúng cho chuột gặm.',
  turtle: 'Ổ rắn vỡ tung! Dắt rùa đá tới từng miệng hang, rắn con bám theo thì quất.',
  statues: 'Nó lẫn vào đám tượng sáp! Vòng ra sau lưng, pho nào thò đuôi khỉ thì quất.',
  dome: 'Cầm búa đập vòm kính! Máu sôi lên thì chạy vào vũng trăng mà đứng.',
  flame: 'Nến tắt hết rồi! Bưng nến chân ngôn đi thắp lại từng cây, gió nổi thì đứng che lửa.',
  heart: 'Nó nuốt chửng mình! Trái tim treo giữa hang, quất đúng lúc nó co lại.',
  dowse: 'Sương trắng phủ kín! Lắc lục lạc đồng dò tìm năm cái chuông chôn dưới cát.',
  nine: 'Chín cỗ quan đóng sập! Đếm đốm sáng trên nắp đã mở để tìm cỗ giấu chìa.',
  pegs: 'Nó tan ra rồi tụ lại! Dụ nó chạy sát cọc gỗ sét đánh rồi quất cọc.',
  drive: 'Nó vỡ thành ba cái bóng! Giơ đèn lùa từng cái xuống giếng.',
  hours: 'Đồng hồ nhả ra từng giờ! Đem trả đúng chỗ ba người, tránh cây kim đang quét.',
  tug: 'Trùng con thò ra khỏi miệng ba người! Lỏng thì kéo, nó gồng thì buông.',
  arrows: 'Ba mệnh môn của cây liễu hiện ra! Giữ để kéo cung, kim vào vạch xanh thì thả.',
  ashes: 'Tay thò lên khắp mép thuyền! Chạy một vòng rắc tàn hương cho kín.',
  capstan: 'Móc trúng rồi! Đứng sau thanh tời mà đẩy, xích rung thì buông tay.',
  sneak: 'Nó quay đi tìm gia vị! Trùm áo rong, đưa từng bọc vải ra cửa.',
  knots: 'Cô ấy ngồi yên lại! Cắt bảy dải lụa, dải nằm trên cùng cắt trước.',
  wine: 'Nó đòi uống rượu! Múc rượu, rót đúng vạch, nó liếc thì dừng tay.',
  knock: 'Cả hành lang cùng gõ cửa! Người gõ ba, quỷ gõ bốn, dán bùa cho đúng.',
  swarm: 'Bầy ve vàng ngửi thấy mùi nước mắt! Dụ chúng bay ngang chậu lửa.',
  mirrors: 'Gương sáng lên khắp phòng! Chỉ soi tấm có bóng quay mặt ra.',
  cage: 'Lồng sắt còn năm then! Áo khoác lặng thì kéo, nổi khí đen thì buông.',
  elements: 'Trận ngũ hành mở rồi! Cầm phù trên bệ, đặt vào giữa theo vòng tương sinh.',
  alley: 'Bà cụ đẩy xe đi trước! Theo sau vài bước, xe dừng thì mình dừng.',
  sleeper: 'Nó ngủ rồi! Dìu Lương Ca ra cửa, tiếng ngáy ngừng thì đứng im.',
  furnace: 'Lò nứt rồi! Đâm kim thêu vào vết nứt đang sáng, tránh lưỡi lửa quay.',
  carve: 'Nhà bùn phập phồng! Chỗ nào phồng lên thì chạy tới quất xẹp.',
  douse: 'Âm hỏa bén khắp hành lang! Múc nước âm, hắt tắt từng ngọn.',
  charms: 'Năm lá bùa lộ ra! Giẫm nát lá nào không có quỷ canh.',
  ink: 'Mực bò về bốn ngọn nến! Chạy tới đầu vệt mực mà lau.',
  blades: 'Chín cán dao lộ ra dưới nền! Dao nguội thì nhổ, dao đỏ thì đợi.',
  table: 'Bài gọi cửa nào thì chạy tới ghế đó mà đánh! Thấy phát đỏ thì rời bàn.',
  net: 'Con chim đi đậu chỗ khác! Lại gần thật nhẹ rồi chụp lưới.',
  silk: 'Tám sợi tơ hiện ra! Đốt một sợi, chạy ngay sang sợi đối diện.',
};
