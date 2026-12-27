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
  later(4, 'Tử Mẫu Xà Thuế', 'Biệt thự', 'yeu', 3, 'Hùng hoàng'),
  later(5, 'Âm bài chuyển vận', 'Chung cư', 'oan-hon', 4, 'Âm Trầm Mộc'),
  later(6, 'Quỷ Thị', 'Chợ ma', 'oan-hon', 5, 'Ngũ Đế Tiền'),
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
