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
  {
    id: 7, name: 'Quỷ đầu đao', place: 'Đa Bảo Hiên, giữa trưa', he: 'khi-linh', level: 6, need: '1 máu hậu duệ đao phủ', playable: true,
    key: { item: 'mau-dao-phu', qty: 1, spot: 'chen-mau', where: 'Lấy ở chén sành trên bàn đá, cạnh lão nông' }, enemy: 'quy-dau-dao',
    summon: { spot: 'boc-vai-den', note: 'Ra sân sau, mở bọc vải đen trên tấm vải vàng để gọi nó ra' }, client: 'Bà chủ Đa Bảo Hiên',
    reward: { tuVi: 100, money: 0, replayMoney: 800, relic: 'quy-dau-dao' },
    clues: [
      { id: 'so-nhap', title: 'Sổ nhập hàng', text: 'Dòng cuối: một thanh đao hành hình, mua rẻ như cho. Người bán dặn đừng mang nó ra khỏi nhà. Bên lề có số điện thoại một khách lạ, trả giá cao gấp trăm.' },
      { id: 'vet-chem', title: 'Vết chém trên cột', text: 'Vết nào cũng sắc ngọt, còn dính mùn thớt: dao phay trong bếp. Lưỡi đao cổ thì cùn và gỉ. Đao không tự chém ai. Nó khiến người cầm dao tưởng mình là đao phủ.' },
      { id: 'phong-cuong', title: 'Phòng của Cường Cường', text: 'Con ngựa gỗ tự lắc. Bên cạnh là một nhúm sáng nhỏ ngồi ôm gối, khóc không ra tiếng. Thằng bé chờ mẹ. Nó không hại ai.' },
      { id: 'ket-sat', title: 'Két sắt trong hốc tường', text: 'Cửa két mở toang. Ba lá bùa vàng héo quắt như lá khô. Ông chủ nói đêm nào cũng nghe trong két có tiếng người, bảo rằng đau, bảo chém đi.' },
      { id: 'lao-nong', title: 'Lời khai của lão nông', text: 'Tổ tiên lão làm đao phủ. Nghề có hai điều cấm: chỉ chém giờ Ngọ, không chém quá trăm người. Cụ phạm cả hai, lại dùng đao cùn. Oán khí ở lại trong đao, đao thành có ý riêng, chỉ nghe máu nhà họ.' },
    ],
    after: 'Bôi ba giọt máu, dìm bốn vầng nắng, thanh đao câm hẳn. Tối đó hai người quay lại Đa Bảo Hiên đốt giấy tiền. Người đàn bà không đầu đứng ở cửa, dắt theo một đứa bé, cúi mình rồi tan đi.\nCó người đeo kính đen tới trả một tấm séc rất dài để mua đao. Lục Phi trả lại. Từ nay nó đứng sau quầy, giữ tiệm.',
  },
  {
    id: 8, name: 'Tân nương trong tranh', place: 'Nhà đấu giá Thiên Long, nửa đêm', he: 'oan-hon', level: 7, need: '1 cành du tươi', playable: true,
    key: { item: 'canh-du', qty: 1, spot: 'xo-canh-du', where: 'Lấy trong xô nước ở hành lang' }, enemy: 'tan-nuong',
    summon: { spot: 'chau-dong', note: 'Vào phòng họp, nhóm chậu đồng trước bức tranh để khói kéo nó ra' }, client: 'Vạn Xuân Huy',
    reward: { tuVi: 100, money: 10000, replayMoney: 900, relic: 'tram-phuong' },
    clues: [
      { id: 'ho-so-tranh', title: 'Hồ sơ ký gửi', text: 'Tranh cuộn cổ, không rõ tác giả. Bản xét nghiệm kẹp phía sau ghi: màu đỏ trên áo cưới không phải chu sa. Là máu người, của một người con gái.' },
      { id: 'an-phai', title: 'Dấu ấn phai', text: 'Góc tranh có một dấu triện đỏ bị nước đánh lem mất nửa. Đó là pháp ấn trấn hồn. Nhân viên làm đổ cốc nước đúng cái hôm người đầu tiên phát điên.' },
      { id: 'cong-quan-tai', title: 'Cái cổng trong ảnh chụp', text: 'Ảnh phóng to bức tranh. Cổng nhà trai trên hẹp dưới rộng, hai cánh khép kín: hình cỗ quan tài dựng đứng. Cả đoàn rước không ai có mặt, trừ mấy người vừa mất hồn.' },
      { id: 'mat-tren-tuong', title: 'Khuôn mặt trên tường', text: 'Dưới Âm Nhãn, vách kho hiện ra hàng chục khuôn mặt đàn bà, vẽ đi vẽ lại một người. Người bảo vệ vẽ khi mắt đã mù. Cô ấy muốn có người nhớ mặt mình.' },
      { id: 'linh-linh', title: 'Lời nói mớ của Linh Linh', text: 'Cô nhân viên mặc áo cưới, nói bằng giọng người khác: người ta nâng tôi lên kiệu, chú rể nằm sẵn dưới huyệt. Tôi gõ nắp suốt ba ngày.' },
    ],
    after: 'Cô dâu rạn ra như đồ sứ. Lục Phi nói lỗi không phải ở cô, cô đi được rồi. Cô nhìn anh rất lâu, rồi bước vào chậu lửa. Ba người trong phòng cùng thở hắt ra một hơi.\nThù lao là một tấm ảnh: bản đồ da dê mà ông nội từng tới đây hỏi. Chữ trên đó chưa ai đọc được. Vạn Xuân Huy dặn đừng cho người ngoài biết, có nhiều kẻ đang tìm nó.',
  },
  {
    id: 9, name: 'Người phụ nữ quàng khăn', place: 'Chung cư ngoại ô, nhà số bốn', he: 'thi', level: 8, need: '1 bùa khắc quỷ', playable: true,
    key: { item: 'bua-khac-quy', qty: 1, spot: 'ao-khoac', where: 'Lấy trong túi áo khoác Lưu Phú Quý, ở móc cạnh cửa' }, enemy: 'tieu-my',
    summon: { spot: 'cua-tam', note: 'Gõ cửa phòng tắm, gọi Tiểu Mỹ ra' }, client: 'Lưu Phú Quý',
    reward: { tuVi: 100, money: 500, replayMoney: 1000, relic: 'thi-dau' },
    clues: [
      { id: 'lo-dau', title: 'Lọ dầu xoa bóp', text: 'Dầu vàng sánh, thơm ngọt tới choáng đầu. Lục Phi vận pháp lực mới tỉnh lại được. Thứ này nấu từ mỡ người chết, xức vào thì mê, gọi là tới.' },
      { id: 'khan-lua', title: 'Ngăn kéo khăn lụa', text: 'Bốn chiếc khăn Lưu Phú Quý tặng còn nguyên mác. Cô ta chỉ quàng đúng một chiếc đen hoa đỏ, ngủ cũng không tháo. Lại gần mới thấy hoa đỏ là vết máu khô.' },
      { id: 'bong-kinh', title: 'Bóng sau cửa kính mờ', text: 'Nước chảy ào ào. Cái bóng sau kính nhấc đầu mình ra khỏi vai, đặt dưới vòi mà gội. Hai tay vẫn gãi rất đều.' },
      { id: 'tu-lanh', title: 'Tủ lạnh trống', text: 'Không có gì ăn được, chỉ toàn đá khô. Trong ngăn cửa là thẻ nhân viên của một cô gái khác, mất tích hai tháng. Cùng vết bớt trên cổ tay. Thân này là đi mượn.' },
      { id: 'vay-do', title: 'Vệt đen trên giường', text: 'Dưới Âm Nhãn, tấm nệm in rõ dáng người nằm, đen và ướt, bốc mùi đất. Người sống không để lại vết như vậy. Xác thì có.' },
    ],
    after: 'Trước khi tan, cái đầu gào lên gọi chủ nhân. Trên đường về, một bàn tay xám đập vào kính xe, rồi hai, rồi cả đoạn đường đầy người chết. Hổ Tử đạp hết ga. Xe về tới phố đồ cổ thì chỉ còn cái khung.\nLưu Phú Quý lúi húi móc trong áo ra một lọ dầu: "Tôi thấy nó hay hay nên cầm về". Có kẻ nuôi xác vừa mất một món đồ. Hắn biết tên tiệm của Lưu Phú Quý.',
  },
  {
    id: 10, name: 'Cọc đánh hồn', place: 'Hố móng thương xá cũ', he: 'khi-linh', level: 9, need: '1 bình nước bùa', playable: true,
    key: { item: 'nuoc-bua', qty: 1, spot: 'ba-lo', where: 'Lấy trong ba lô của Lục Phi ở nhà tạm' }, enemy: 'bup-be-bun',
    summon: { spot: 'coc-thu-hai', note: 'Dán bùa lên cây cọc thứ hai để dụ nó tới' }, client: 'Trần Kim Phát',
    reward: { tuVi: 100, money: 800, replayMoney: 1200, relic: 'tieu-quan-tai' },
    clues: [
      { id: 'quan-tai-do', title: 'Quan tài đỏ nửa mét', text: 'Thợ đập cọc bê tông thì nó rơi ra. Nắp còn ba lỗ đinh, mép lỗ cháy đen. Thứ nằm bên trong đã bị đập nát rồi vứt đi, và từ hôm đó không cây cọc nào đóng xuống được nữa.' },
      { id: 'manh-dat-set', title: 'Mảnh đất sét', text: 'Vụn của một con búp bê bùn. Trong đất có trộn móng tay với tóc trẻ con. Đây là vật thế thân, người ta nặn nó để thay cho một mạng sống.' },
      { id: 'coc-cu', title: 'Hai cây cọc giữ lại', text: 'Móng cũ còn đúng hai cây cọc không bị phá, gõ vào nghe rỗng. Một cây đã vỡ. Cây kia vẫn nguyên, áp tai vào có tiếng gì cào bên trong.' },
      { id: 'goc-nhon', title: 'Góc nhọn bốn phía', text: 'Đứng giữa hố nhìn lên, tòa nhà nào cũng chĩa một góc nhọn vào đây. Chỗ đất bị cả khu phố đâm vào như vậy thì phải có thứ gì chôn bên dưới để đỡ.' },
      { id: 'hai-dua-nho', title: 'Hai bóng nhỏ', text: 'Dưới Âm Nhãn có hai đứa bé, mỗi đứa đứng dính vào một cây cọc, tay với về phía nhau mà không tới. Không phải người bị chôn sống. Chỉ có hồn bị đóng đinh ở đây để giữ móng.' },
    ],
    after: 'Ba lỗ đinh đầy nước, cỗ quan tài rung thêm một lúc rồi im. Lớp sơn đỏ nhạt dần như bị rửa. Hổ Tử lấy vải gói con búp bê, mai tìm chỗ đất cao mà chôn.\nTrần Kim Phát mua lại quan tài nhỏ với giá đúng một đồng lẻ, rồi cầm luôn cho tiệm: giữ thứ thăng quan phát tài thì hên, mà để ở nhà thì ông không dám. Ra tới cổng, ai cũng nghe dưới hố có tiếng nước sôi ùng ục. Đêm đó cả bốn người cùng mơ thấy mình chìm xuống nước lạnh.',
  },
  {
    id: 11, name: 'Huyết thủy quỷ', place: 'Hố móng ngập nước máu', he: 'thuy-tuy', level: 10, need: '1 album ảnh nhà họ Lưu', playable: true,
    key: { item: 'album-anh', qty: 1, spot: 'hop-di-vat', where: 'Lấy trong hộp di vật ở nhà tạm' }, enemy: 'huyet-thuy-quy',
    summon: { spot: 'vang-ma', note: 'Đốt vàng mã bên miệng hố, khấn mời bà ấy lên' }, client: 'Trần Kim Phát',
    reward: { tuVi: 100, money: 900, replayMoney: 1300, relic: 'thach-cam-duong' },
    clues: [
      { id: 'mat-nuoc', title: 'Nước máu', text: 'Sau một đêm, hố móng ngập thứ nước đỏ đặc. Nước cứ dâng rồi rút theo nhịp, y như có ai nằm dưới đáy đang thở.' },
      { id: 'long-ngong', title: 'Mấy cọng lông ngỗng', text: 'A Long thả thử một con ngỗng xuống. Chỉ còn lông nổi lên. Cây gậy gỗ thọc xuống thì không sao. Nước này chỉ ăn thứ còn hơi thở.' },
      { id: 'cuong-tu', title: 'Lời khai của Cường Tử', text: 'Khu này trước là chung cư cũ. Bà lão ở căn cuối nhất định không dời đi, nói phải chờ chồng con về. Rồi một hôm bà không còn ở đó nữa. Không ai hỏi, vì ai cũng đoán được.' },
      { id: 'to-tim-con', title: 'Tờ giấy tìm con', text: 'Lưu Cốc Anh tìm con trai đi lạc, tờ giấy đã hai mươi năm. Chồng bà đi tìm con rồi chết ở dọc đường. Bà ở lại giữ nhà, sợ đứa bé về mà không thấy ai.' },
      { id: 'bong-ba-lao', title: 'Người đứng chờ', text: 'Dưới Âm Nhãn, một bà cụ người ướt đẫm đứng ở góc hố, mặt quay ra cổng. Dưới chân bà là lớp xi măng tròn như miệng vại.' },
    ],
    after: 'Dòng máu rút hết về một góc hố. Đào xuống hai mét thì gặp cái vại nước bịt kín bằng xi măng. Lục Phi không mở, chỉ gọi cảnh sát.\nBa hôm sau có kẻ ra đầu thú, đêm nào hắn cũng thấy nước dâng dưới gầm giường. Bà Lưu được chôn trên đồi cùng cuốn album, hai con búp bê bùn nằm cạnh bà. Trần Kim Phát lo hết tiền mộ, còn đặt thêm một cái ghế đá trông ra đường lớn, để bà ngồi chờ cho đỡ mỏi.',
  },
  {
    id: 12, name: 'Lươn mặt người', place: 'Vọng Nguyệt Sơn Trang', he: 'yeu', level: 11, need: '3 gói muối hột', playable: true,
    key: { item: 'muoi', qty: 3, spot: 'hu-muoi', where: 'Lấy trong bếp sơn trang' }, enemy: 'luon-mat-nguoi',
    summon: { spot: 'nuoc-ngai', note: 'Rưới nước ngải cứu trước dãy lồng, nó sẽ mò ra' }, client: 'Vu Trấn Sinh',
    reward: { tuVi: 100, money: 1000, replayMoney: 1500, relic: 'yeu-dan' },
    clues: [
      { id: 'lu-huong', title: 'Lư hương phòng khách', text: 'Khói ngọt, ngửi hai hơi đã nặng mí mắt. Khách ở lại đêm nào cũng ngủ say như chết, nên không ai nghe tiếng trẻ khóc ngoài kho.' },
      { id: 'to-tim-nguoi', title: 'Tờ tìm người', text: 'Bé Đông Đông, sáu tuổi, lạc ở chợ hồi tháng trước. Người ta vò tờ giấy nhét xuống đáy thùng rác, bên dưới còn sáu tờ khác. Đứa nào cũng dưới mười tuổi.' },
      { id: 'be-luon', title: 'Bể lươn vọng nguyệt', text: 'Lươn bóng mỡ, đêm trăng thì cả bể ngóc đầu nhìn lên. Mùi thơm này Lục Phi từng ngửi rồi: hương thi. Chúng được nuôi bằng thứ không ai dám hỏi.' },
      { id: 'huy-hieu', title: 'Huy hiệu trường mầm non', text: 'Kẹt ở khe cửa kho, dính một nhúm lông cừu còn ấm. Lưu Phú Quý thề là hôm trước chú thấy trong rừng một con vật bốn chân có mặt trẻ con.' },
      { id: 'cuu-non', title: 'Mắt cừu non', text: 'Dưới Âm Nhãn, trong mỗi con cừu có một đứa bé ngồi co ro. Thuật tạo súc: khoác da thú lên người sống. Bọn trẻ vẫn còn sống cả, rửa được bùa thì chúng trở lại.' },
    ],
    after: 'Con lươn chết, cả hai bể lươn ngoài hiên phơi bụng theo. Hổ Tử bê từng thau nước ngải cứu vào kho. Lớp lông cừu bong ra như áo cũ, bọn trẻ dụi mắt hỏi sao trời tối thế.\nCảnh sát chở về mười một đứa, đứa nào cũng đi được bằng chân mình. Cha mẹ Đông Đông ôm con ngồi bệt giữa sân, khóc rồi cười. Hai vợ chồng chủ trang không khai lấy một lời. Trên xe áp giải, chúng cắn vỡ thứ gì trong răng và tắt thở. Sau lưng chúng còn có người khác.',
  },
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
