import type { CaseDef, He } from '../core/types';

const later = (id: number, name: string, place: string, he: He, level: number, need: string): CaseDef => ({
  id, name, place, he, level, need, playable: false, clues: [],
  key: null, enemy: null, summon: { spot: '', note: '' }, client: '',
  reward: { tuVi: 100, money: 0, replayMoney: 0, relic: null },
});

export const CASES: CaseDef[] = [
  {
    id: 1, name: 'Dây chuyền xương người', place: 'Nhà Tạ Dao', he: 'oan-hon', level: 1, need: '3 gạo nếp', playable: true,
    key: { item: 'gao-nep', qty: 3, spot: 'hu-gao', where: 'Lấy ở bếp' }, enemy: 'quy-da-anh',
    summon: { spot: 'guong-lon', note: 'Tới gương lớn trong phòng ngủ để gọi nó ra' }, client: 'Tạ Dao',
    reward: { tuVi: 100, money: 1000, replayMoney: 300, relic: 'day-chuyen-xuong' },
    clues: [
      { id: 'bong-thua', title: 'Bóng thừa', text: 'Dưới đèn, chân ghế trống mà có hơn mười cái bóng người.' },
      { id: 'dau-got', title: 'Dấu chân kiễng', text: 'Dấu chân trên bụi chỉ in mũi bàn chân. Ai đó đi mà gót không chạm đất.' },
      { id: 'hop-trang-suc', title: 'Hộp trang sức', text: 'Hộp lót nhung có vết lõm hình chuỗi hạt. Lót hộp lạnh như đá.' },
      { id: 'bang-bien-nhan', title: 'Biên nhận mua hàng', text: "Biên nhận mua dây chuyền 'ngà cổ'. Chữ 'ngà' bị tẩy đi viết lại." },
      { id: 'guong-phu-vai', title: 'Tấm gương phủ vải', text: 'Trong gương, từng bóng người xếp hàng sau lưng mình, miệng gọi tên người đã chết.' },
    ],
  },
  {
    id: 2, name: 'Tiền ngậm miệng người chết', place: 'Thôn Hoàng Giác, âm trạch', he: 'sat', level: 1, need: '1 dầu ăn', playable: true,
    key: { item: 'dau-an', qty: 1, spot: 'vai-dau', where: 'Lấy ở hiên nhà bên phải đường làng' }, enemy: 'nga-quy',
    summon: { spot: 'mo-da', note: 'Vào âm trạch cuối thôn, bốc đất ở ngôi mộ đá để gọi nó ra' }, client: 'Hổ Tử',
    reward: { tuVi: 100, money: 300, replayMoney: 300, relic: 'tien-quy-doi', staff: 'ho-tu' },
    clues: [
      { id: 'cay-chet', title: 'Cây phong thủy chết đứng', text: 'Cổ thụ giữ làng đã khô, thớ gỗ ngấm đen từ gốc lên. Đất dưới này bị khí dữ ngâm cả trăm năm.' },
      { id: 'dong-tien', title: 'Đồng tiền tự lăn', text: 'Buộc chỉ đỏ thả xuống, đồng tiền tự đứng dậy lăn về căn nhà không cửa sổ ở cuối thôn. Mộ của nó nằm trong đó.' },
      { id: 'cua-so', title: 'Bữa tối nhà trưởng thôn', text: 'Hai vợ chồng già bốc thịt sống trong chậu mà nhai. Người gầy trơ xương, bụng căng phồng. Cả làng cùng một chứng.' },
      { id: 'mo-gia', title: 'Ngôi mộ mới đắp', text: 'Mộ ghi tên Triệu Lập Căn, mà Âm Nhãn không thấy chút tử khí nào. Bên dưới trống không.' },
      { id: 'trieu-lao', title: 'Lời khai của lão Triệu', text: 'Trăm năm trước cả thôn chôn sống một người, ép đồng tiền vào miệng. Người ấy tan hồn từ lâu. Chỉ còn cơn đói đọng lại trong đất, năm nào cũng đòi một mạng.' },
    ],
  },
  {
    id: 3, name: 'Bão Tài Phật Mẫu', place: 'Biệt thự họ Tô, Phật đường', he: 'trung-co', level: 2, need: '1 gà trống đỏ', playable: true,
    key: { item: 'ga-trong', qty: 1, spot: 'long-ga-trong', where: 'Lấy trong lồng ở bếp biệt thự' }, enemy: 'xa-mau',
    summon: { spot: 'keo-khan', note: 'Vào Phật đường, giật tấm vải đỏ trùm tượng để bắt nó hiện hình' }, client: 'Tô Lập Quốc',
    reward: { tuVi: 100, money: 2000, replayMoney: 400, relic: 'da-ran-me' },
    clues: [
      { id: 'hop-dong', title: 'Bốn bản hợp đồng', text: 'Bốn mối làm ăn lớn tự tìm tới, bản nào cũng cách bản trước đúng bảy ngày. Hôm nay lại là ngày thứ bảy.' },
      { id: 'benh-an', title: 'Bốn bệnh án', text: 'Mẹ hỏng tim, anh cả hỏng gan, chị dâu dập lá lách, vợ hỏng phổi. Ngày phát bệnh trùng ngày ký hợp đồng. Còn thiếu thận là đủ ngũ tạng.' },
      { id: 'duoi-vai-do', title: 'Cái đuôi dưới vải đỏ', text: 'Vải lay một cái, bên dưới thò ra khúc đuôi đen rồi rụt vào. Thần Phật nào lại có đuôi, lại tỏa ra khí lạnh?' },
      { id: 'lo-sau-tuong', title: 'Cái lỗ sau lưng tượng', text: 'Tượng rỗng ruột, lỗ bằng nắm tay. Bên trong cuộn thứ gì xám trắng, tanh như bùn sau mưa. Rắn rết, người xưa vẫn xếp vào loài trùng.' },
      { id: 'con-giap', title: 'Ảnh cả nhà và con giáp', text: 'Người đổ bệnh tuổi Ngọ, Thân, Mùi, Mão. Nó chừa người tuổi Dần. Mèo hổ thì vờn rắn, gà thì ăn sâu bọ: nó sợ hai loài này.' },
    ],
  },
  {
    id: 4, name: 'Tử Mẫu Xà Thuế', place: 'Biệt thự họ Tô, lầu trên', he: 'yeu', level: 3, need: '1 tro nhang', playable: true,
    key: { item: 'tro-nhang', qty: 1, spot: 'lu-huong', where: 'Lấy ở lư hương trên bàn thờ tổ, đầu hành lang' }, enemy: 'ran-con',
    summon: { spot: 'goi-minh-hien', note: 'Vào phòng Tô Minh Hiên, gọi tên cậu ta để lôi thứ đứng sau lưng ra' }, client: 'Tô Lập Quốc',
    reward: { tuVi: 100, money: 3000, replayMoney: 500, relic: 'da-ran-con', staff: 'hac-tu' },
    clues: [
      { id: 'meo-ga', title: 'Mèo và gà không ngủ', text: 'Gà xù lông đập cánh, mèo đen nhìn chằm chằm vào cửa phòng cuối hành lang. Con lớn đã chết rồi, chúng còn sợ thứ gì?' },
      { id: 'vay-goi', title: 'Vảy trên gối', text: 'Trong nếp gối có mấy mảnh vảy đen, nhỏ bằng móng tay út. Vảy của con lớn to bằng đồng xu.' },
      { id: 'vet-truon', title: 'Vệt trườn lên tường', text: 'Dưới Âm Nhãn, một vệt ướt uốn từ cửa sổ, vòng qua gầm giường rồi lên tận đầu giường. Đêm nào cũng đi một đường ấy.' },
      { id: 'nhat-ky', title: 'Cuốn nhật ký', text: 'Từ tuần trước, đêm nào cũng có một cô gái lạ gõ cửa sổ phòng cậu ta, cười rất khẽ. Tô Minh Hiên tuổi Tỵ. Thứ này biết chọn người.' },
      { id: 'mat-xanh', title: 'Con ngươi dọc', text: 'Mắt Tô Minh Hiên xanh lè, con ngươi dựng thành một vạch. Con mẹ do người ta nuôi bằng nội tạng. Con này không ai nuôi, tự tu thành tinh, tự học làm người.' },
    ],
    after: 'Tô Minh Hiên tỉnh lại, còn yếu nhưng sống. Ông Tô giận lắm; Lục Phi khuyên hai cha con đừng trách nhau, rắn chọn người chứ người có chọn rắn đâu.\nHai tấm da mẹ con giờ nằm cạnh nhau trên kệ. Một con chó mực gầy cứ chạy theo xe về tới tận cửa tiệm.',
  },
  {
    id: 5, name: 'Âm bài chuyển vận', place: 'Chung cư, tầng 14', he: 'oan-hon', level: 4, need: '1 bù nhìn rơm', playable: true,
    key: { item: 'bu-nhin', qty: 1, spot: 'tui-rom', where: 'Hổ Tử để sẵn trong túi ở bếp' }, enemy: 'ty-ty-bai',
    summon: { spot: 'ban-tho-bai', note: 'Vào phòng livestream, dựng bù nhìn trước bàn thờ để nhử nó ra khỏi người Lộ Lộ' }, client: 'Lộ Lộ',
    reward: { tuVi: 100, money: 2000, replayMoney: 600, relic: 'hu-am-tram' },
    clues: [
      { id: 'nuoc-hoa', title: 'Nước hoa và mùi thối', text: 'Hơn chục chai nước hoa đã cạn. Bên dưới mùi thơm là mùi thịt ôi. Lưng Lộ Lộ đang rữa ra, dù cô vẫn thở.' },
      { id: 'am-bai', title: 'Tấm âm bài', text: 'Mặt dây chuyền nhựa lồng ảnh đen trắng một cô gái đã khuất. Cô bị ép cười. Người bán dặn gọi là tỷ tỷ, xin gì được nấy.' },
      { id: 'hoa-don-hu', title: 'Hóa đơn 66.000', text: 'Một cái hũ gỗ đen, nuôi bằng máu của chính mình bảy ngày. Người bán hỏi rất kỹ ngày giờ sinh của Lộ Lộ: trùng khít với cô gái trong ảnh.' },
      { id: 'tin-nhan', title: 'Tin nhắn cũ', text: 'Tiểu Cầm, bạn thân của Lộ Lộ, bị bôi nhọ trên mạng rồi bị dụ vào một phòng khám dỏm. Tin cuối cùng: "Mình có làm gì cậu đâu?". Không ai trả lời.' },
      { id: 'dau-tay-tran', title: 'Dấu tay trên trần', text: 'Phòng tắm đầy hơi nước. Trên trần in từng dấu tay phụ nữ, bò từ cửa vào tới gương. Trong gương có ai viết: ta có đẹp không?' },
    ],
    after: 'Vừa đậy nắp thì một bầy quạ mắt xanh lao vào cướp cái hũ. Lần theo sợi tóc và ngọn nến trắng, Lục Phi tìm ra Trương Sơn, người yêu cũ của Tiểu Cầm: chính anh ta nuôi hồn cô để đòi mạng Lộ Lộ.\nTiểu Cầm không muốn thế. Cô chọn tan đi trong vạt nắng cuối ngày. Lộ Lộ bảo mình chẳng quen ai tên đó. Mấy vết rách trên mặt cô không lành lại nữa.',
  },
  {
    id: 6, name: 'Tiểu quỷ da xanh', place: 'Tà Tự Hào, nửa đêm', he: 'oan-hon', level: 5, need: '3 kim bạc', playable: true,
    key: { item: 'kim-bac', qty: 3, spot: 'hop-kim', where: 'Lấy trong hộp kim của ông, ở quầy' }, enemy: 'tieu-quy',
    summon: { spot: 'cua-kho', note: 'Ra sân sau, tựa lưng vào cửa kho rồi giả vờ hớ hênh để nhử nó' }, client: 'Tà Tự Hào',
    reward: { tuVi: 100, money: 0, replayMoney: 700, relic: 'long-quy-nha' },
    clues: [
      { id: 'danh-thiep', title: 'Tấm thiệp đen', text: 'Lão áo đen để lại trên quầy: "Mười nghìn không bán thì mất cả vốn". Trên giấy có mùi sữa chua lẫn mùi đất mộ.' },
      { id: 'dau-tay-den', title: 'Dấu tay cháy trên cửa kho', text: 'Bùa trên cửa kho vừa cháy một góc. In lại là bàn tay đen, nhỏ hơn bao diêm, đủ năm ngón.' },
      { id: 'vet-bo-tuong', title: 'Vết bò trên tường', text: 'Dưới Âm Nhãn, vết tay chân tí xíu chạy ngang vách, thẳng đứng, không cần chỗ bám. Trẻ chưa đầy tháng đã biết bò sao?' },
      { id: 'long-qua', title: 'Lông quạ trên mái', text: 'Lông đen ánh xanh, gốc lông đỏ như máu. Loài quạ này chỉ theo người nuôi quỷ. Có kẻ đang ngồi đâu đó mà nhìn.' },
      { id: 'binh-sua', title: 'Bình sữa trong bụi cây', text: 'Trong bình là máu gà trộn sữa. Đứa bé chưa kịp chào đời đã chết, bị người ta giữ lại sai khiến. Nó khóc vì chưa từng được ai bế.' },
    ],
    after: 'Mũi kim thứ ba cắm xuống, dưới phố có tiếng ho sặc. Lão áo đen ôm ngực, máu đen trào ra tay, rồi khuất sau gốc hòe cùng bầy quỷ nha.\nLưu Phú Quý bảo lão là khách quen của Quỷ Thị. Ba tháng họp một lần, đúng đêm trăng tròn, không dùng tiền, chỉ đổi đồ lấy đồ. Bảy ngày nữa là tới.',
  },
  later(7, 'Đao của đao phủ', 'Pháp trường cổ', 'khi-linh', 6, 'Ngũ Đế Tiền'),
  later(8, 'Tân nương trong tranh', 'Nhà đấu giá', 'oan-hon', 7, 'Nến trắng'),
  later(9, 'Nữ nhân buộc chỉ ở cổ', 'Dinh thự cũ', 'thi', 8, 'Tà Đao'),
  later(10, 'Cọc đánh hồn', 'Công trường', 'khi-linh', 9, 'Gỗ táo sét đánh'),
  later(11, 'Lươn vọng nguyệt và cóc vàng', 'Rừng đêm trăng', 'yeu', 10, 'Gương đồng'),
  later(12, 'Tam Vị Trà Lâu', 'Trà lâu, hầm nước', 'thuy-tuy', 11, 'Khăn tẩm giấm'),
  later(13, 'Quỷ lâu đại học', 'Ký túc xá', 'oan-hon', 12, 'Điện thoại nhiễm âm'),
  later(14, 'Quỷ da người', 'Phim trường', 'thi', 13, 'Dao lột da'),
  later(15, 'Âm khuyển', 'Làng quê', 'yeu', 14, 'Hắc Tán'),
  later(16, 'Tòa nhà nhảy lầu', 'Cao ốc bỏ hoang', 'sat', 15, 'Máy ảnh'),
  later(17, 'Mộ quỷ cờ bạc', 'Loạn táng cương', 'khi-linh', 16, 'Ngọc Tỳ Hưu'),
  later(18, 'Hồ người chết', 'Hồ câu', 'thuy-tuy', 17, 'Bùa lôi'),
  later(19, 'Bái Âm Miếu', 'Núi sâu, miếu cổ', 'ta-than', 18, 'Gỗ táo sét đánh'),
  later(20, 'Hồng Bạch Sát', 'Lạc Long Địa', 'sat', 20, 'Nến trắng, 4 nhân viên'),
];

export const caseById = (id: number): CaseDef => {
  const c = CASES.find((x) => x.id === id);
  if (!c) throw new Error(`Không có vụ ${id}`);
  return c;
};
