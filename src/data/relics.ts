import type { RelicDef, RelicId } from '../core/types';

// Giá là giá TẠM, chờ đối chiếu với truyện.
export const BUYBACK_RATE = 1.3;

export const RELICS: Record<RelicId, RelicDef> = {
  'day-chuyen-xuong': {
    id: 'day-chuyen-xuong', name: 'Dây chuyền xương người',
    desc: 'Chuỗi hạt mài từ xương, từng hạt giữ một cái bóng.',
    skill: 'Gọi ba bóng ma níu chân địch 4 giây.',
    price: 3000, refine: 30, mana: 20, root: 4, cooldown: 12, backlash: 25, bite: 0, heal: 0,
  },
  'tien-quy-doi': {
    id: 'tien-quy-doi', name: 'Tiền quỷ đói',
    desc: 'Đồng tiền áp miệng một người chết đói, trăm năm chưa no.',
    skill: 'Ngoạm 70 sát khí của địch, trả cho mình 20 dương khí.',
    price: 5000, refine: 40, mana: 25, root: 0, cooldown: 15, backlash: 30, bite: 70, heal: 20,
  },
  'da-ran-me': {
    id: 'da-ran-me', name: 'Da rắn mẹ',
    desc: 'Tấm da lột xám trắng, cuộn trong tượng Phật mẫu. Sờ vào thấy còn ấm.',
    skill: 'Lột một lớp thương tích: hồi 40 dương khí, da quấn chân địch 2 giây.',
    price: 9900, refine: 50, mana: 30, root: 2, cooldown: 20, backlash: 30, bite: 0, heal: 40,
  },
  'da-ran-con': {
    id: 'da-ran-con', name: 'Da rắn con',
    desc: 'Tấm da mỏng cỡ một mét, nằm lọt trong da rắn mẹ. Chim chóc thấy là bay mất.',
    skill: 'Da quấn quanh người, đỡ một đòn trong 12 giây.',
    price: 8000, refine: 50, mana: 20, root: 0, cooldown: 18, backlash: 25, bite: 0, heal: 0, shield: 12,
  },
  'hu-am-tram': {
    id: 'hu-am-tram', name: 'Hũ gỗ âm trầm',
    desc: 'Gỗ chìm đáy sông trăm năm, đẽo thành hũ nuôi hồn. Áp tai vào nghe tiếng thở dài.',
    skill: 'Mở nắp hũ: hồi 30 tâm trí, hơi lạnh giữ chân địch 2,5 giây.',
    price: 7000, refine: 60, mana: 25, root: 2.5, cooldown: 18, backlash: 30, bite: 0, heal: 0, mind: 30,
  },
  'long-quy-nha': {
    id: 'long-quy-nha', name: 'Lông quỷ nha',
    desc: 'Ba cọng lông đen rơi lại đêm đó. Để trong tối vẫn thấy ánh xanh.',
    skill: 'Lông bay ra như dao, chém mất 100 sát khí.',
    price: 10000, refine: 60, mana: 30, root: 0, cooldown: 16, backlash: 35, bite: 100, heal: 0,
  },
  'quy-dau-dao': {
    id: 'quy-dau-dao', name: 'Quỷ đầu đao',
    desc: 'Đao hành hình nặng ba mươi cân, chuôi chạm đầu quỷ có sừng. Đã chém đủ một trăm người.',
    skill: 'Bổ một nhát mất 130 sát khí, địch khựng lại 1 giây.',
    price: 30000, refine: 80, mana: 40, root: 1, cooldown: 22, backlash: 45, bite: 130, heal: 0,
  },
  'tram-phuong': {
    id: 'tram-phuong', name: 'Trâm phượng cháy xém',
    desc: 'Nằm lại trong chậu tro sau khi cô dâu nhảy vào lửa. Nửa đêm nghe tiếng ngọc va nhau.',
    skill: 'Người giấy vây lấy địch 4 giây, mình hồi 25 tâm trí.',
    price: 18000, refine: 70, mana: 30, root: 4, cooldown: 20, backlash: 30, bite: 0, heal: 0, mind: 25,
  },
  'thi-dau': {
    id: 'thi-dau', name: 'Lọ thi dầu',
    desc: 'Lọ thủy tinh cao một gang, thứ dầu vàng thơm lạ. Lưu Phú Quý nhặt về, Lục Phi cấm bán.',
    skill: 'Hất dầu: địch ngẩn ra, hở sườn 5 giây.',
    price: 15000, refine: 70, mana: 30, root: 0, cooldown: 20, backlash: 35, bite: 0, heal: 0, expose: 5,
  },
  'tieu-quan-tai': {
    id: 'tieu-quan-tai', name: 'Tiểu quan tài',
    desc: 'Dài một gang rưỡi, lớp sơn đỏ đã phai. Ai cầm thì lên chức phát tài, miễn đừng ăn bẩn.',
    skill: 'Nắp quan tài sập xuống: nhốt địch 4,5 giây, rút 60 sát khí.',
    price: 24000, refine: 80, mana: 35, root: 4.5, cooldown: 21, backlash: 35, bite: 60, heal: 0,
  },
  'thach-cam-duong': {
    id: 'thach-cam-duong', name: 'Thạch cảm đương',
    desc: 'Khối đá trấn tạc hình thú, mẻ một góc vì ngâm nước máu. Đặt đâu thì nền chỗ đó vững.',
    skill: 'Dựng đá chắn: đỡ một đòn trong 8 giây, hồi 20 tâm trí.',
    price: 20000, refine: 75, mana: 30, root: 0, cooldown: 18, backlash: 25, bite: 0, heal: 0, shield: 8, mind: 20,
  },
  'yeu-dan': {
    id: 'yeu-dan', name: 'Yêu đan lươn',
    desc: 'Viên đen cỡ hạt đậu nành, rạch từ bụng lươn mặt người. Để trong nước thì nước tự xoáy.',
    skill: 'Ngậm viên đan: hồi 40 dương khí, chất nhờn bắn ra làm địch hở sườn 3 giây.',
    price: 28000, refine: 90, mana: 40, root: 0, cooldown: 22, backlash: 45, bite: 0, heal: 40, expose: 3,
  },
  'dien-thoai-am': {
    id: 'dien-thoai-am', name: 'Điện thoại nhiễm âm',
    desc: 'Màn hình nứt, pin đã tháo từ lâu mà nửa đêm vẫn sáng. Trong máy còn đúng một số được lưu: Mẹ.',
    skill: 'Đổ chuông: địch quay lại nghe, đứng yên 3 giây, mình hồi 25 tâm trí.',
    price: 22000, refine: 75, mana: 30, root: 3, cooldown: 18, backlash: 30, bite: 0, heal: 0, mind: 25,
  },
  'dao-lot-da': {
    id: 'dao-lot-da', name: 'Dao hình cổ',
    desc: 'Lưỡi cong dài một gang, đã rỉ và mất bao. Không còn tà khí, nhưng để cạnh quỷ đầu đao thì cả hai cùng rung.',
    skill: 'Rạch một đường: mất 70 sát khí, địch hở sườn 3 giây.',
    price: 26000, refine: 85, mana: 40, root: 0, cooldown: 22, backlash: 40, bite: 70, heal: 0, expose: 3,
  },
  'hac-tan': {
    id: 'hac-tan', name: 'Hắc Tán',
    desc: 'Ô giấy dầu đen, mặt trong nở hoa đỏ. Nhìn kỹ thì cánh hoa kết từ những chữ bùa nhỏ như con kiến.',
    skill: 'Mở ô: đỡ một đòn trong 8 giây, hút 50 sát khí, hồi 20 tâm trí.',
    price: 40000, refine: 95, mana: 40, root: 0, cooldown: 22, backlash: 40, bite: 50, heal: 0, shield: 8, mind: 20,
  },
  'hop-nhan': {
    id: 'hop-nhan', name: 'Hộp nhẫn một đời một kiếp',
    desc: 'Hộp nhung cũ, trong nắp khắc bốn chữ. Nhẫn đã có người đeo, hộp rỗng mà cầm vẫn thấy ấm.',
    skill: 'Mở nắp hộp: địch đứng yên 3 giây, mình hồi 25 dương khí và 25 tâm trí.',
    price: 30000, refine: 95, mana: 40, root: 3, cooldown: 24, backlash: 30, bite: 0, heal: 25, mind: 25,
  },
  'xuc-xac-xuong': {
    id: 'xuc-xac-xuong', name: 'Tà vận linh cốt xúc xắc',
    desc: 'Mài từ xương một con bạc tới chết còn đòi gỡ. Giả Bán Tiên dặn: dùng vào việc gì cũng được, trừ đánh bạc.',
    skill: 'Đổ một hạt: mất 95 sát khí, địch hở sườn 2 giây. Phản phệ nặng.',
    price: 36000, refine: 100, mana: 40, root: 0, cooldown: 22, backlash: 60, bite: 95, heal: 0, expose: 2,
  },
  'ngu-kinh-thach': {
    id: 'ngu-kinh-thach', name: 'Ngư kinh thạch',
    desc: 'Viên đá trắng đục nằm trong đầu ngư yêu. Người già hay xin một mẩu, đeo cho trẻ con khỏi giật mình.',
    skill: 'Đá sáng lên: đỡ một đòn trong 10 giây, hồi 45 tâm trí.',
    price: 42000, refine: 100, mana: 35, root: 0, cooldown: 22, backlash: 25, bite: 0, heal: 0, shield: 10, mind: 45,
  },
  'nguyen-luc-thach': {
    id: 'nguyen-luc-thach', name: 'Nguyện lực thạch',
    desc: 'Viên đá hình trái tim rơi từ ngực tượng, còn thơm mùi nhang. Ai xin gì nó cũng cho gấp bội, vận may hay vận rủi đều thế.',
    skill: 'Nhận nguyện lực: hồi 45 dương khí và 30 tâm trí. Phản phệ nặng.',
    price: 46000, refine: 100, mana: 45, root: 0, cooldown: 26, backlash: 55, bite: 0, heal: 45, mind: 30,
  },
  'chu-hy-chay': {
    id: 'chu-hy-chay', name: 'Chữ hỉ cháy dở',
    desc: 'Mảnh giấy đỏ cắt chữ song hỉ, mép cháy trắng. Lật mặt sau là chữ điện của nhà tang. Không ai dán nó lên tường được.',
    skill: 'Dán chữ hỉ: mất 90 sát khí, địch đứng yên 2 giây, hở sườn 3 giây.',
    price: 60000, refine: 100, mana: 45, root: 2, cooldown: 24, backlash: 55, bite: 90, heal: 0, expose: 3,
  },
  'tim-linh-chi': {
    id: 'tim-linh-chi', name: 'Tim linh chi khô',
    desc: 'Quả tim bằng nắm tay, rắc bột trắng xong thì khô lại như miếng nấm. Thả vào nước nó còn đập ba nhịp. Đừng ăn.',
    skill: 'Cho tim đập: hồi 60 dương khí. Phản phệ nặng.',
    price: 52000, refine: 100, mana: 45, root: 0, cooldown: 28, backlash: 60, bite: 0, heal: 60,
  },
  'giay-uyen-uong': {
    id: 'giay-uyen-uong', name: 'Giày uyên ương',
    desc: 'Vải đỏ, thêu một đôi uyên ương, gót đã cắt rời. Trái cho nam, phải cho nữ. Mang vào rồi thì cả đời không ai bỏ được ai.',
    skill: 'Đặt giày trước mặt nó: địch đứng yên 5 giây, hở sườn 2 giây.',
    price: 80000, refine: 100, mana: 45, root: 5, cooldown: 26, backlash: 45, bite: 0, heal: 0, expose: 2,
  },
  'lo-phong-hon': {
    id: 'lo-phong-hon', name: 'Lọ phong hồn',
    desc: 'Lọ sành bằng bàn tay, miệng trát chu sa. Người ở trong đã được thả, cái lọ thì vẫn thèm có thứ gì chui vào.',
    skill: 'Mở nắp lọ: hút 80 sát khí, đỡ một đòn trong 8 giây.',
    price: 58000, refine: 100, mana: 45, root: 0, cooldown: 24, backlash: 50, bite: 80, heal: 0, shield: 8,
  },
  'sung-giao': {
    id: 'sung-giao', name: 'Sừng hắc giao',
    desc: 'Chiếc sừng gãy, đen như than, sờ vào nghe tiếng nước chảy. Nó còn nhớ mình suýt nữa thành rồng, nên không chịu nằm chung kệ với ai.',
    skill: 'Húc thẳng: mất 95 sát khí, hở sườn 3 giây. Phản phệ nặng.',
    price: 66000, refine: 100, mana: 50, root: 0, cooldown: 26, backlash: 60, bite: 95, heal: 0, expose: 3,
  },
  'da-ngu-quy': {
    id: 'da-ngu-quy', name: 'Bức ngũ quỷ khiêng quan',
    desc: 'Hình xăm đã rời khỏi lưng người, giờ nằm trên tờ giấy bản. Đêm nào năm con quỷ cũng đổi chỗ cho nhau, con đi sau cùng luôn nhìn ra ngoài.',
    skill: 'Quỷ gánh hộ: đỡ một đòn trong 10 giây, hồi 35 dương khí.',
    price: 62000, refine: 100, mana: 45, root: 0, cooldown: 26, backlash: 50, bite: 0, heal: 35, shield: 10,
  },
  'chuong-meo': {
    id: 'chuong-meo', name: 'Chuông cổ Đại Hoa',
    desc: 'Cái chuông đồng nhỏ bà cụ đeo cho con mèo tam thể. Lắc lên thì trong nhà có tiếng chân rất khẽ, đi tới rồi nằm xuống cạnh giường.',
    skill: 'Lắc chuông: hồi 50 tâm trí, địch đứng yên 3 giây.',
    price: 48000, refine: 100, mana: 40, root: 3, cooldown: 22, backlash: 40, bite: 0, heal: 0, mind: 50,
  },
  'binh-hoa-nut': {
    id: 'binh-hoa-nut', name: 'Bình hoa nứt của Thủy Tiên',
    desc: 'Cái bình sứ có ba vết nứt, cắm hoa gì cũng tươi được một tháng. Tối tối trong bình có tiếng hát rất khẽ, ngừng ngay khi có người lại gần.',
    skill: 'Tiếng hát trong bình: địch ngẩn ra, hở sườn 5 giây, hồi 20 tâm trí.',
    price: 52000, refine: 100, mana: 45, root: 0, cooldown: 24, backlash: 45, bite: 0, heal: 0, expose: 5, mind: 20,
  },
  'to-vang': {
    id: 'to-vang', name: 'Cuộn tơ vàng',
    desc: 'Tơ của con nhện tám mắt, dao không đứt, lửa không cháy. Để cạnh món đồ sứt mẻ nào thì sáng ra vết sứt tự liền.',
    skill: 'Tơ vàng trói: địch đứng yên 5 giây, mất 60 sát khí.',
    price: 66000, refine: 100, mana: 45, root: 5, cooldown: 25, backlash: 50, bite: 60, heal: 0,
  },
  'tien-kim-thiem': {
    id: 'tien-kim-thiem', name: 'Đồng tiền kim thiềm',
    desc: 'Đồng tiền có hình con cóc ba chân. Tung lên, cóc ngửa là lời thật, cóc sấp là lời dối. Chưa ai thấy nó đứng.',
    skill: 'Tiền kêu một tiếng: đỡ một đòn trong 10 giây, địch hở sườn 4 giây.',
    price: 70000, refine: 100, mana: 45, root: 0, cooldown: 25, backlash: 50, bite: 0, heal: 0, shield: 10, expose: 4,
  },
  'thuoc-lo-ban': {
    id: 'thuoc-lo-ban', name: 'Thước Lỗ Ban nứt',
    desc: 'Tám cung đỏ đen, cung nào cũng có chữ. Đồ giả làm khéo, nhưng đã gõ vỡ được yếm thắng thật thì từ nay nó là đồ thật.',
    skill: 'Gõ cung đỏ: mất 110 sát khí, hở sườn 3 giây.',
    price: 60000, refine: 100, mana: 50, root: 0, cooldown: 26, backlash: 50, bite: 110, heal: 0, expose: 3,
  },
};
