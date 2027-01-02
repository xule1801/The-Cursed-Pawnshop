import type { ItemDef, ItemId } from '../core/types';

// Giá là giá TẠM, chờ đối chiếu với truyện.
export const ITEMS: Record<ItemId, ItemDef> = {
  'gao-nep': {
    id: 'gao-nep', name: 'Gạo nếp', price: 50, dong: 'gao-nep', damage: 40, castTime: 0.5, mana: 0, usable: true,
    desc: 'Rắc để cản tà, khóa bóng ma khi thu phục.',
  },
  'nen-trang': {
    id: 'nen-trang', name: 'Nến trắng', price: 80, dong: 'duong-hoa', damage: 35, castTime: 0.8, mana: 0, usable: true,
    desc: 'Lửa dương, khắc oán hồn và trùng cổ.',
  },
  'giay-chu-sa': {
    id: 'giay-chu-sa', name: 'Giấy vàng, chu sa', price: 100, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Một bộ vẽ được 3 lá bùa ở bàn vẽ.',
  },
  'hoi-khi-dan': {
    id: 'hoi-khi-dan', name: 'Hồi Khí Đan', price: 500, dong: null, damage: 0, castTime: 1, mana: 50, usable: true,
    desc: 'Hồi 50 pháp lực.',
  },
  'long-ga': {
    id: 'long-ga', name: 'Lông gà trống', price: 120, dong: 'tran', damage: 40, castTime: 0.5, mana: 0, usable: true,
    desc: 'Ba sợi lông đuôi đen của gà trống. Ghim vào thì trấn được sát khí.',
  },
  'dau-an': {
    id: 'dau-an', name: 'Dầu ăn', price: 60, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Tưới lên đất mộ rồi phơi nắng để hóa giải sát khí.',
  },
  'ga-trong': {
    id: 'ga-trong', name: 'Gà trống đỏ', price: 400, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Nuôi trên năm năm, mào đỏ như máu. Thấy sâu bọ, rắn rết là mổ.',
  },
  'phi-dao': {
    id: 'phi-dao', name: 'Phi đao răng chó', price: 150, dong: 'sat-khi', damage: 45, castTime: 0.7, mana: 0, usable: true, from: 4,
    desc: 'Lưỡi mài từ răng chó mực, bôi máu ngón giữa rồi phóng. Khắc yêu và oán hồn.',
  },
  'tro-nhang': {
    id: 'tro-nhang', name: 'Tro nhang', price: 90, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Một túi tro trong lư hương thờ tổ. Rắc trúng thì thứ đang nấp phải lộ ra.',
  },
  'bu-nhin': {
    id: 'bu-nhin', name: 'Bù nhìn rơm', price: 300, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Viết bát tự, thổi một hơi vào thì hồn ma tưởng là người.',
  },
  'kim-bac': {
    id: 'kim-bac', name: 'Kim bạc', price: 120, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Cắm ba cây vào trán tiểu quỷ thì nó tan.',
  },
  'mau-dao-phu': {
    id: 'mau-dao-phu', name: 'Máu hậu duệ đao phủ', price: 600, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Ba giọt máu ngón giữa của con cháu người từng cầm đao. Bôi lên lưỡi thì đao phải nghe lời.',
  },
  'canh-du': {
    id: 'canh-du', name: 'Cành du tươi', price: 250, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Đốt cho ra khói chứ không ra lửa. Khói kéo được hồn bị nhốt trong tranh.',
  },
  'bua-khac-quy': {
    id: 'bua-khac-quy', name: 'Bùa khắc quỷ', price: 450, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Chu sa hòa máu mào gà trống sáu năm. Dán lên thứ đã hết khói thì nó không dậy nữa.',
  },
  'go-tao': {
    id: 'go-tao', name: 'Gỗ táo sét đánh', price: 90, dong: 'loi', damage: 62, castTime: 0.7, mana: 0, usable: true, from: 10,
    desc: 'Dăm gỗ của cây táo bị sét đánh, đổi được ở chợ quỷ. Vung lên có tiếng nổ lách tách. Khắc thủy túy, yêu quái, sát khí.',
  },
  'nuoc-bua': {
    id: 'nuoc-bua', name: 'Bình nước bùa', price: 500, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Nước giếng hòa tro bùa. Rót vào lỗ khóa hồn đinh thì đinh không tụt lại được.',
  },
  'album-anh': {
    id: 'album-anh', name: 'Album ảnh nhà họ Lưu', price: 400, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Ảnh ba người chụp trước cổng khu nhà cũ. Hàng xóm cất giúp hai mươi năm nay.',
  },
  muoi: {
    id: 'muoi', name: 'Gói muối hột', price: 120, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Muối bếp thôi, nhưng da lươn gặp muối thì chất nhờn đông lại rồi bong ra.',
  },
  'phieu-cam': {
    id: 'phieu-cam', name: 'Phiếu cầm một ngày', price: 500, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Giấy vàng, dấu son của tiệm. Cha mẹ người mất ký vào thì niệm linh trong máy thuộc về tiệm đúng một ngày.',
  },
  'hop-dao': {
    id: 'hop-dao', name: 'Hộp gỗ dán bùa', price: 600, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Hộp đựng con dao cũ, Lục Phi lót thêm bùa khắc quỷ dưới đáy. Thứ gì úp vào thì không chui ra được.',
  },
  'bot-tieu': {
    id: 'bot-tieu', name: 'Lọ bột tiêu', price: 200, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Loại rắc nồi lẩu. Mũi chó thính gấp vạn lần mũi người, hít một nhúm là hắt hơi văng cả hồn ra ngoài.',
  },
  'may-anh': {
    id: 'may-anh', name: 'Máy ảnh quay đêm', price: 700, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Máy của Tô Ngưng Tuyết. Mắt người không phân biệt được sợi tóc nào đang sống, ống kính hồng ngoại thì thấy.',
  },
  'xuc-xac-vo': {
    id: 'xuc-xac-vo', name: 'Xúc xắc vỏ cây', price: 300, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Lục Phi đẽo vội từ vỏ cây chết, sáu mặt chấm chu sa. Ma cờ bạc nghe tiếng lăn là không đi nổi.',
  },
  'moc-cau': {
    id: 'moc-cau', name: 'Móc câu buộc thế thân', price: 600, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Móc sắt to bằng bàn tay, buộc vào áo khoác của Kinh Kiếm có viết bát tự, trong túi nhét tro nhang.',
  },
  'dui-go-tao': {
    id: 'dui-go-tao', name: 'Dùi gỗ táo sét đánh', price: 700, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Lõi cây táo trúng sét, cháy đen một đầu. Đóng vào cổ tượng thì đá cũng phải nhả tay.',
  },
  'tien-giay': {
    id: 'tien-giay', name: 'Xấp tiền giấy còn nguyên', price: 700, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Mười tám năm trong chậu than mà không cháy. Bà cụ giữ lại để trả lối cho đám tang của con mình.',
  },
  'bot-xuong': {
    id: 'bot-xuong', name: 'Lọ gia vị trắng', price: 800, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Tiểu Lục bảo sư phụ cấm đụng vào. Không phải muối, không phải bột nấm. Đưa lại gần bể nước thì mặt nước lặng ngắt.',
  },
  'keo-cu': {
    id: 'keo-cu', name: 'Kéo cắt may cũ', price: 800, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Của người thợ may khéo nhất thôn, dùng bốn mươi năm, rỉ mà vẫn ngọt. Giày thêu sợ nhất là kéo của người biết may.',
  },
  toi: {
    id: 'toi', name: 'Túi tỏi', price: 300, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Tỏi khô tám nghìn một túi. Người sống ăn được, người chết mà còn đi lại thì không.',
  },
  'bat-me': {
    id: 'bat-me', name: 'Bát mẻ của ông Vu', price: 900, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Bát đá, mẻ một miếng ở miệng. Vết mẻ khớp với vết lõm trên Trấn Long Thạch, rót nước vào thì nước không cạn.',
  },
  'muc-chu-sa': {
    id: 'muc-chu-sa', name: 'Nghiên mực chu sa', price: 850, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Chu sa mài với tro nhang. Nét nào vẽ bằng thứ mực này thì quỷ không bước qua được.',
  },
  'gao-dua': {
    id: 'gao-dua', name: 'Gáo dừa của bà cụ', price: 400, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Cán tre vá hai lần. Bà cụ vẫn dùng nó đổ nước cho mèo uống. Tạt nước bằng gáo này thì nó nhận ra.',
  },
  'kiem-go-dao': {
    id: 'kiem-go-dao', name: 'Kiếm gỗ đào của Mặc đại sư', price: 950, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Gỗ đào bị sét đánh, chuốt suốt một mùa đông. Đâm vào sành sứ thì sành sứ nứt, đâm vào người thường thì chỉ đau.',
  },
  'day-thong-long': {
    id: 'day-thong-long', name: 'Sợi dây của A Hương', price: 500, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Dây gai cũ, một đầu còn thắt nút. Hồn cô gái ở lại trong sợi dây chứ không ở lại trong xác.',
  },
  'ngoc-boi': {
    id: 'ngoc-boi', name: 'Đôi ngọc bội nhà họ Lại', price: 1100, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Hai nửa một con cá, vợ chồng đeo mười mấy năm. Thứ quý nhất trong nhà thì mới đem ra trả giá được.',
  },
  'tui-thom': {
    id: 'tui-thom', name: 'Túi thơm của Lâm Hàn', price: 450, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Thêu tên Lâm Hàn bằng chỉ xanh. Bên trong chỉ có lá ngải và một lời tỏ tình không dám nói, không có thứ gì hại người.',
  },
  'lo-thuy-tinh': {
    id: 'lo-thuy-tinh', name: 'Lọ thủy tinh nắp kín', price: 460, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Lọ dưa muối rửa sạch, nắp vặn kín. Gián sống bỏ vào thì bò quanh thành lọ, không tìm được đường ra.',
  },
  'huong-dan': {
    id: 'huong-dan', name: 'Nén hương dẫn hồn', price: 470, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Hương trộn bột cành du. Khói đứng thẳng khi hồn còn muốn về, cong đi khi có kẻ kéo hồn lại.',
  },
  'khoa-am': {
    id: 'khoa-am', name: 'Chìa khóa vàng khắc chữ âm', price: 480, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Một nửa của ổ khóa âm dương đồng tâm. Khóa cài lên ai thì người ấy bị giữ lại, chìa này là để mở.',
  },
  'vo-dau-me': {
    id: 'vo-dau-me', name: 'Vò dầu mè', price: 490, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Dầu mè rang thơm cả làng. Chuột ngửi thấy là quên hết phép tắc. Rưới lên rơm thì cháy rất đượm khói.',
  },
  'guong-dong': {
    id: 'guong-dong', name: 'Gương đồng năm con dơi', price: 500, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Mặt gương mờ xỉn, sau lưng đúc năm con dơi ôm chữ thọ. Soi người thì không thấy gì, soi yêu thì thấy mặt cũ của nó.',
  },
  'gio-tao': {
    id: 'gio-tao', name: 'Giỏ táo giòn', price: 510, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Táo vừa hái, cắn nghe rõ tiếng. Có một vị ở làng chỉ chịu làm việc khi được mời đúng loại táo này.',
  },
  'den-dau': {
    id: 'den-dau', name: 'Đèn dầu thợ cạo', price: 520, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Đèn dầu tim bông, chụp ám khói. Sương hồng gặp lửa này thì tan, gương mờ hơ lên thì trong.',
  },
  'cui-kho': {
    id: 'cui-kho', name: 'Bó củi thông khô', price: 530, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Củi thông chẻ nhỏ, đượm nhựa. Muốn nung lại đồ gốm thì phải đúng lò cũ và đúng thứ củi cũ.',
  },
  'tui-bi': {
    id: 'tui-bi', name: 'Túi bi ve', price: 540, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Túi vải đựng bi thủy tinh của lũ trẻ. Ném xuống sàn gạch thì nghe rõ từng tiếng lăn.',
  },
  'tinh-tam-lien': {
    id: 'tinh-tam-lien', name: 'Tịnh Tâm Liên', price: 550, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Đóa sen gỗ bạc màu. Gần chỗ dữ thì cánh sen thâm lại. Cầm trong tay thì chân bước đều, lòng không cuống.',
  },
  'xau-khoa': {
    id: 'xau-khoa', name: 'Xâu khóa đồng', price: 560, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Sáu ổ khóa đồng xâu chung một sợi dây đỏ, vốn để khóa rương hí phục. Có bảy rương mà chỉ có sáu ổ.',
  },
  'nuoc-ngai': {
    id: 'nuoc-ngai', name: 'Bầu nước ngải cứu', price: 570, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Ngải cứu sắc đặc, đắng ngắt. Rửa vào chỗ ngứa thì dịu, tưới xuống gốc dưa âm thì đất tơi ra.',
  },
  'o-giay': {
    id: 'o-giay', name: 'Ô giấy đen', price: 580, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Ô vàng mã, nan tre phết giấy đen. Người sống cầm thì nhẹ như không, gió âm thổi vào thì nặng trĩu. Rách chỗ nào vá tiền giấy chỗ ấy.',
  },
  'thap-da': {
    id: 'thap-da', name: 'Tháp đá Thái Sơn', price: 590, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Năm tầng đá xám rời nhau, to nhỏ khác cỡ. Xếp đúng thứ tự thì đè được thứ không có hình dạng nhất định.',
  },
  'tro-kim': {
    id: 'tro-kim', name: 'Tro nhang trộn kim dương thủy', price: 600, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Tro nhang trên bàn thờ tổ nghề hòa với nước phơi nắng bảy ngày. Đắp lên vết đen thì lành, rải thành vệt thì ma nước không bò qua được.',
  },
  'trung-luoc': {
    id: 'trung-luoc', name: 'Rổ trứng gà luộc', price: 610, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Bảy quả trứng gà ta còn nóng, bóc sẵn vỏ. Cổ trùng thèm hơi ấm, để gần là chúng tự bò ra.',
  },
  'ganh-thoc': {
    id: 'ganh-thoc', name: 'Gánh thóc', price: 620, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Đôi quang gánh đầy thóc mới. Món nợ của một làng, muộn chín mươi năm. Đi đều chân thì nhẹ, chạy là đổ.',
  },
  'binh-phun': {
    id: 'binh-phun', name: 'Bình phun thuốc', price: 630, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Bình phun đeo vai của người trồng cây, có cần bơm tay. Thuốc pha loãng, sâu chết mà cây không sao.',
  },
  'chuong-thi': {
    id: 'chuong-thi', name: 'Chuông cản thi', price: 640, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Chuông đồng cũ của người đuổi xác Đại Âm Sơn. Rung một tiếng, người chết bước một bước.',
  },
  'rom-the-than': {
    id: 'rom-the-than', name: 'Hình nhân rơm', price: 650, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Bó rơm tết hình người, ghim ngày sinh và một giọt máu ngón tay. Chú bám vào người thì chuyển sang nó.',
  },
  'dui-trong': {
    id: 'dui-trong', name: 'Đôi dùi trống', price: 660, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Dùi gỗ mít bọc vải đỏ, Trương Mặc Lân mượn của gánh hát cũ. Đánh ngược câu trống thì gỡ được câu chú.',
  },
  'gai-bo-ket': {
    id: 'gai-bo-ket', name: 'Bó gai bồ kết', price: 670, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Cành bồ kết phơi khô, gai dài bằng ngón tay, nhúng tro hương trộn máu chó đen. Thứ bay lê ruột rất sợ.',
  },
  'bua-dinh-than': {
    id: 'bua-dinh-than', name: 'Xấp bùa định thân', price: 680, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Mười lá bùa vàng, dán trúng gáy thì đứng yên. Dán nhầm con lành thì nó hoảng.',
  },
  'den-cong-duc': {
    id: 'den-cong-duc', name: 'Đèn công đức', price: 690, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Đèn dầu trong miếu, dầu do trăm nhà góp mỗi nhà một muỗng. Gió lùa không tắt.',
  },
  'ao-blouse': {
    id: 'ao-blouse', name: 'Áo blouse của Cố Chi Viễn', price: 700, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Áo dính máu khô, túi còn cài thẻ bác sĩ. Người bệnh trong Thanh Sơn chỉ nhận áo chứ không nhận mặt.',
  },
  'bua-tran-cua': {
    id: 'bua-tran-cua', name: 'Xấp bùa trấn cửa', price: 710, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Gỡ sau tấm ván bịt cửa. Người dán bùa sợ thứ bên trong chui ra, chứ không sợ kẻ bên ngoài chui vào.',
  },
  'dinh-go-dao': {
    id: 'dinh-go-dao', name: 'Bao đinh gỗ đào', price: 720, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Hai mươi bốn cây đinh Khổ Đăng vót cả buổi chiều. Nắp có kín thì đinh mới ăn.',
  },
  'ao-liem': {
    id: 'ao-liem', name: 'Bộ áo liệm', price: 730, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Vải lạnh ngắt, mặc vào thì mặt trắng bệch, hơi người tắt hẳn. Rách một đường là mất linh.',
  },
  'luoi-bac': {
    id: 'luoi-bac', name: 'Tấm lưới bạc', price: 740, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Lưới của lão đạo, đan bằng tóc bạc và chỉ gai. Lão định bẫy cái cây, cuối cùng lại bẫy chính mình.',
  },
  'tinh-ue-huong': {
    id: 'tinh-ue-huong', name: 'Bó Tịnh Uế Hương', price: 750, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Đốt lên có mùi xà phòng mới giặt. Dịch Dung Sư dùng để gột mùi của khuôn mặt cũ, tai khí cũng gột được.',
  },
  'cuon-chi-do': {
    id: 'cuon-chi-do', name: 'Cuộn chỉ đỏ', price: 760, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Buộc một đầu vào ngón út người ngủ mê, đầu kia cầm chắc. Trong mộng cái gì cũng giả, chỉ sợi chỉ là thật.',
  },
  'dao-dich-dung': {
    id: 'dao-dich-dung', name: 'Dao mổ của Dịch Dung Sư', price: 770, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Lưỡi mỏng như lá lúa, chuôi quấn da. Cắt được thứ mà dao thường chỉ làm nhăn.',
  },
  'bat-hung-le': {
    id: 'bat-hung-le', name: 'Cái bát sứ trắng', price: 780, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Bát ăn cơm của cô dâu nhà họ Mã, chưa dùng được mấy bữa. Nước mắt rơi vào bát này thì không tan.',
  },
  'kim-vang': {
    id: 'kim-vang', name: 'Kim vàng của nương nương', price: 790, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Ngắn bằng đốt ngón tay, xâu sẵn sợi tóc vàng. Kim Châm nương nương cho mượn, khâu giấy thì giấy liền, khâu người thì người tỉnh.',
  },
  'guong-cot': {
    id: 'guong-cot', name: 'Gương đồng soi cốt', price: 800, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Bằng lòng bàn tay, mặt gương mờ. Người soi thấy người, yêu soi chỉ thấy xương.',
  },
  'bui-xui': {
    id: 'bui-xui', name: 'Gói bụi đá xúi quẩy', price: 810, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Mài từ hòn đá ai nhặt cũng gặp vận đen. Rắc một nhúm vào chén, người uống đi đâu cũng vấp.',
  },
  'binh-dau-me': {
    id: 'binh-dau-me', name: 'Bình dầu mè', price: 820, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Dầu mè nguyên chất, ép từ sáng. Chuột nào ngửi cũng mê, chuột nặn bằng đất cũng vậy.',
  },
  'rua-da': {
    id: 'rua-da', name: 'Con rùa đá con', price: 830, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Bằng cái bát, mai đá rêu xanh, biết bò. Nó ôm chân người nào là nhận người đó làm mẹ.',
  },
  'den-tim-sen': {
    id: 'den-tim-sen', name: 'Đèn tim sen', price: 840, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Đèn công đức bằng đồng, tim bấc hình nụ sen. Ánh sáng mát, soi vào sáp thì sáp thôi chảy.',
  },
  'bua-thoat-hiem': {
    id: 'bua-thoat-hiem', name: 'Búa thoát hiểm', price: 850, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Búa đỏ trong hộp kính, chữ khắc trên cán: chỉ dùng khi cần thoát ra. Trong này ai cũng cần.',
  },
  'nen-chan-ngon': {
    id: 'nen-chan-ngon', name: 'Nến chân ngôn', price: 860, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Nến ép từ sáp ong già, tim bện tóc người ngay thẳng. Đứng trước lửa này không ai nói dối được, kể cả người chết.',
  },
  'giap-da-rong': {
    id: 'giap-da-rong', name: 'Giáp vá trời', price: 870, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Áo giáp của thợ vá trời, khâu từ da gì không ai dám hỏi. Axit nhỏ vào thì chảy đi, mùi thì vẫn vào.',
  },
  'luc-lac-dong': {
    id: 'luc-lac-dong', name: 'Lục lạc đồng', price: 880, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Chuông dẫn đường của đoàn buôn. Gặp đồng loại của nó ở gần thì tự rung, càng gần càng dồn.',
  },
  'gang-tay-ong-noi': {
    id: 'gang-tay-ong-noi', name: 'Găng tay của ông nội', price: 890, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Da đã sờn, ngón trỏ vá chỉ vàng. Đeo vào thì đặt tay lên đồ trấn yểm không bị cắn.',
  },
  'day-dong': {
    id: 'day-dong', name: 'Cuộn dây đồng dẫn sét', price: 900, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Dây đồng đỏ quấn quanh lõi gỗ táo. Nối vào cọc gỗ thì cọc biết gọi sét.',
  },
  'den-don-bong': {
    id: 'den-don-bong', name: 'Đèn dồn bóng', price: 910, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Đèn lồng sắt, ba mặt bịt kín, chỉ hở một phía. Ánh sáng đi tới đâu, bóng tối phải lùi tới đó.',
  },
  'qua-can-chi-do': {
    id: 'qua-can-chi-do', name: 'Quả cân buộc chỉ đỏ', price: 920, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Quả cân đồng của người bán thuốc ngay thẳng nhất làng. Buộc vào kim thì giờ nào ra giờ nấy.',
  },
  'thuoc-dan-co': {
    id: 'thuoc-dan-co', name: 'Gói thuốc dẫn cổ', price: 930, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Miêu Tô Tô gói trong lá chuối khô. Mùi này cổ trùng ngửi là thò đầu ra, nhưng kéo mạnh thì nó cắn.',
  },
  'ten-chu-sa': {
    id: 'ten-chu-sa', name: 'Bó tên chu sa', price: 940, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Sáu mũi tên sắt nhúng chu sa, đuôi buộc lông gà. Kim khắc mộc: cây cỏ thành tinh gặp nó thì khô nhựa.',
  },
  'tro-huong': {
    id: 'tro-huong', name: 'Hũ tàn hương', price: 950, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Tàn nhang gom từ ba ngôi miếu ven sông. Rắc thành vòng kín thì người dưới nước không với qua được.',
  },
  'moc-vo-tinh': {
    id: 'moc-vo-tinh', name: 'Bộ móc vô tình', price: 960, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Bốn cái móc sắt sáu ngạnh, nối xích dài. Nghề vớt xác gọi vậy vì móc trúng rồi thì không được nghĩ ngợi.',
  },
  'ao-rong': {
    id: 'ao-rong', name: 'Tấm áo rong', price: 970, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Rong sông bện thành áo choàng, mặc vào là thành một đám rong biết đi. Nhớ đừng đi.',
  },
  'keo-tinh-cot': {
    id: 'keo-tinh-cot', name: 'Cây kéo bạc', price: 980, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Kéo của người khuân xác để lại, lưỡi bạc đã xỉn. Cắt được thứ buộc người chết, không cắt được giấy.',
  },
  'vo-ruou-nep': {
    id: 'vo-ruou-nep', name: 'Vò rượu nếp cái', price: 990, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Rượu nấu ba lần, thả thêm một viên thuốc ngủ của Miêu Tô Tô. Cá uống còn say.',
  },
  'bua-giu-cua': {
    id: 'bua-giu-cua', name: 'Xấp bùa giữ cửa', price: 1000, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Bùa vàng khổ nhỏ vừa mắt mèo. Dán lên cửa có quỷ thì yên, dán nhầm cửa người thì mất lòng hàng xóm.',
  },
  'nuoc-mat-ve': {
    id: 'nuoc-mat-ve', name: 'Lọ nước mắt ve', price: 1010, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Mỗi con ve chỉ rơi một giọt lúc lột xác. Bôi lên cổ tay thì cả bầy ve tìm tới, chạy cho nhanh.',
  },
  'den-soi-bong': {
    id: 'den-soi-bong', name: 'Đèn soi bóng', price: 1020, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Đèn pin cũ, mặt kính dán một lá bùa khoét tròn. Rọi vào gương thì bóng nào mượn mặt người khác phải quay đi.',
  },
  'cong-sat-cu': {
    id: 'cong-sat-cu', name: 'Còng sắt cũ', price: 1030, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Cái còng của người cai ngục họ Phương, gỉ xanh. Kẹp vào then nóng thì giữ được tay khỏi bỏng.',
  },
  'ngu-hanh-phu': {
    id: 'ngu-hanh-phu', name: 'Bộ ngũ hành phù', price: 1040, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Năm tấm phù kim, thủy, mộc, hỏa, thổ. Đặt đúng vòng tương sinh thì trận tự quay, sai một tấm là tan.',
  },
  'den-bao': {
    id: 'den-bao', name: 'Đèn bão', price: 1050, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Đèn dầu có chụp kính, gió không tắt. Trong ngõ không đèn, xe mì chỉ chịu dẫn đường cho người có lửa.',
  },
  'day-dai-diu': {
    id: 'day-dai-diu', name: 'Dây đai dìu người', price: 1060, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Dây vải bố bản rộng, hai đầu có quai. Phu khiêng dùng để dìu người nặng mà không phát ra tiếng động.',
  },
  'kim-theu-cu': {
    id: 'kim-theu-cu', name: 'Cây kim thêu cũ', price: 1070, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Kim của một người mẹ, thêu dở chữ bình an. Lò luyện bằng lòng tham thì sợ nhất thứ này.',
  },
  'dao-tre-got': {
    id: 'dao-tre-got', name: 'Dao tre gọt bùn', price: 1080, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Dao thợ gốm, lưỡi tre hun khói. Buộc vào đầu roi thì quất tới đâu bùn bong tới đó.',
  },
  'gao-nuoc-am': {
    id: 'gao-nuoc-am', name: 'Gáo nước âm', price: 1090, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Gáo dừa từng múc nước giếng nghĩa trang. Âm hỏa không sợ nước thường, chỉ sợ nước này.',
  },
  'giay-de-dong': {
    id: 'giay-de-dong', name: 'Giày đế đồng', price: 1100, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Đế đóng bảy đinh đồng theo hình Bắc Đẩu. Giẫm lên bùa sai quỷ thì bùa rách, chân không bị kéo.',
  },
  'khan-lau-muc': {
    id: 'khan-lau-muc', name: 'Khăn lau mực', price: 1110, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Vải gai ngâm nước vo gạo bảy đêm. Mực nào viết bằng sát khí, lau một đường là bay.',
  },
  'gang-da-trau': {
    id: 'gang-da-trau', name: 'Găng da trâu', price: 1120, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Găng thợ rèn, da dày hai lớp. Cầm cán dao đang nóng được một lúc, không được lâu.',
  },
  'quan-bach-ban': {
    id: 'quan-bach-ban', name: 'Quân bạch bản', price: 1130, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Quân bài trắng trơn, không chữ không hình. Ngồi vào chiếu bạc với nó thì bài không đọc được lòng mình.',
  },
  'luoi-bat-am': {
    id: 'luoi-bat-am', name: 'Lưới bắt âm', price: 1140, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Lưới đan bằng tóc và chỉ bạc, mắt lưới nhỏ hơn hạt gạo. Chim không có thịt cũng không lọt.',
  },
  'am-hoa-phu': {
    id: 'am-hoa-phu', name: 'Âm hỏa phù', price: 1150, dong: null, damage: 0, castTime: 0, mana: 0, usable: false,
    desc: 'Lá bùa giữ một đốm lửa lạnh, búng tay là cháy. Tơ của thứ sống trăm năm chỉ sợ lửa này.',
  },
};
