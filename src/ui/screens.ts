import { HE_LIST } from '../core/affinity';
import { treatment } from '../core/guide';
import { canGuess, guess } from '../core/investigation';
import { exportSave, importSave } from '../core/save';
import { DEFAULT_SETTINGS, FIXED_ACTIONS, rebind, type Settings } from '../core/settings';
import {
  buyBackPrice, buyBackRelic, buyItem, drawTalismans, equip, progressOf, sellRelic, vnd,
  type Result,
} from '../core/state';
import { levelOf } from '../core/stats';
import type { ItemId, RelicId } from '../core/types';
import { CASES, caseById } from '../data/cases';
import { ITEMS } from '../data/items';
import { STAFF } from '../data/staff';
import { RELICS } from '../data/relics';
import { TALISMANS, TALISMAN_IDS } from '../data/talismans';
import { ROI_LIEU } from '../data/weapons';
import { DEFAULT_BINDINGS, keyName, type Action, type Input } from '../engine/input';
import { hasNeed, lanternOf } from '../game/flow';
import type { Game } from '../game/Game';
import { bag } from './bagScreen';
import { el, MenuView, type MenuItem, type MenuOptions } from './menu';

export interface Screen {
  root: HTMLElement;
  handle(input: Input, dt: number): void;
  /** false: thế giới vẫn chạy phía sau (sổ tay khi đang đấu). */
  pauses?: boolean;
  /** Thế giới phía sau chạy chậm còn từng này phần. */
  slow?: number;
}

export function menu(g: Game, opt: MenuOptions, index = 0): Screen {
  return new MenuView({
    onBack: () => g.close(), onMove: () => g.audio.sfx('menu'), onChoose: () => g.audio.sfx('menu'),
    onDenied: () => g.audio.sfx('tu-choi'), ...opt,
  }, index);
}

export function confirm(g: Game, title: string, intro: string, yes: string, act: () => void): Screen {
  return menu(g, {
    title, intro,
    items: [{ label: 'Không, quay lại', action: () => g.close() }, { label: yes, action: () => { g.close(); act(); } }],
  });
}

export function message(g: Game, title: string, intro: string, then: () => void = () => {}): Screen {
  const done = () => { g.close(); then(); };
  return menu(g, { title, intro, items: [{ label: 'Tiếp tục', action: done }], onBack: done, foot: 'E tiếp tục' });
}

/* ---------- Tiêu đề ---------- */

export function titleGate(g: Game): Screen {
  const root = el('div', 'title');
  root.append(el('h1', '', 'Tiệm Cầm Đồ\nTà Vật'), el('p', '', 'Chỉ nhận hung vật. Không nhận vàng bạc.'), el('div', 'press', 'Nhấn phím bất kỳ'));
  (root.firstElementChild as HTMLElement).style.whiteSpace = 'pre-line';
  return {
    root,
    handle(input) {
      if (!input.anyPressed()) return;
      void g.audio.unlock();
      g.close();
      g.open(g.settings.seenWarning ? mainMenu(g) : warning(g));
    },
  };
}

function warning(g: Game): Screen {
  const go = (reduceFlash: boolean) => {
    g.setSettings({ ...g.settings, reduceFlash, reduceJumpScare: reduceFlash, seenWarning: true });
    g.close();
    g.open(mainMenu(g));
  };
  return menu(g, {
    title: 'Trước khi vào tiệm',
    intro: 'Game có ánh sáng nhấp nháy, tiếng động bất ngờ và cảnh kinh dị. Nên chơi bằng tai nghe.',
    items: [
      { label: 'Bật đủ hiệu ứng', action: () => go(false) },
      { label: 'Giảm nhấp nháy và hù dọa', action: () => go(true) },
    ],
    onBack: () => {}, foot: 'W S chọn · E xác nhận. Đổi lại được trong Cài đặt.',
  });
}

export function mainMenu(g: Game): Screen {
  const items: MenuItem[] = [];
  if (g.hasSave) items.push({ label: 'Chơi tiếp', note: `Cấp ${levelOf(g.state.tuVi)} · đêm ${g.state.night}`, action: () => g.startShop() });
  items.push(
    {
      label: 'Chơi mới',
      action: () => (g.hasSave
        ? g.open(confirm(g, 'Chơi lại từ đầu?', 'Bản lưu hiện tại sẽ mất. Muốn giữ thì xuất tệp lưu trong Cài đặt trước.', 'Chơi lại từ đầu', () => g.startNew()))
        : g.startNew()),
    },
    { label: 'Cài đặt', action: () => g.open(settingsMenu(g)) },
    { label: 'Phím điều khiển', action: () => g.open(controls(g)) },
  );
  return menu(g, { title: 'Tiệm Cầm Đồ Tà Vật', items, onBack: () => {}, className: 'side', foot: 'W S chọn · E xác nhận' });
}

/* ---------- Hội thoại ---------- */

export function dialogue(g: Game, lines: { who: string; say: string }[], then: () => void): Screen {
  const root = el('div', 'dialogue');
  const who = el('div', 'who');
  const say = el('div', 'say');
  root.append(who, say, el('p', 'foot', 'E đọc tiếp · giữ Esc để bỏ qua'));
  let i = 0;
  let hold = 0;
  const show = () => { who.textContent = lines[i]!.who; g.speaker = lines[i]!.who; say.textContent = lines[i]!.say; };
  show();
  return {
    root, pauses: false,
    handle(input, dt) {
      hold = input.held('pause') ? hold + dt : 0;
      const next = input.pressed('interact') || input.pressed('confirm');
      if (next) { i++; g.audio.sfx('menu'); }
      if (hold >= 1 || i >= lines.length) { g.speaker = null; g.close(); then(); } else if (next) show();
    },
  };
}

export const LETTER = 'Phi, ba năm nay con sống yên ổn, ông mừng.\nTiệm này nuôi cả họ ta, cũng lấy đi không ít người. Gom đủ ba món tà vật trong một tháng thì hãy mở cửa làm nghề. Không đủ thì đóng cửa, đi cho xa.\nCây roi liễu treo sau quầy, ông để lại cho con. Oán hồn sợ nó, đừng bao giờ rời tay.\nĐừng tìm ông.';

export const INTRO = [
  { who: 'Tạ Dao', say: 'Xin hỏi... đây là Tà Tự Hào phải không? Tôi muốn cầm một món đồ. Càng nhanh càng tốt.' },
  { who: 'Lục Phi', say: 'Cô ngồi đi. Tay cô lạnh quá. Mà dưới chân cô... sao nhiều bóng vậy?' },
  { who: 'Tạ Dao', say: 'Anh cũng thấy sao? Từ hôm đeo sợi dây chuyền ấy, mỗi đêm lại thêm một cái. Tôi đếm rồi. Mười hai.' },
  { who: 'Lục Phi', say: 'Món đồ đang ở đâu?' },
  { who: 'Tạ Dao', say: 'Ở nhà tôi. Tôi tháo nó ra, cất vào hộp trong phòng ngủ. Sáng ra hộp trống không. Nhưng nó vẫn còn trong nhà.' },
  { who: 'Lục Phi', say: 'Được, vụ này tôi nhận. Trước khi biết nó là thứ gì thì chưa động vào được. Cô đưa chìa khóa đây.' },
];

export const INTRO_HO_TU = [
  { who: 'Hổ Tử', say: 'Cậu là chủ tiệm này phải không? Cứu tôi với. Mười ngày trước tôi còn tám chục ký.' },
  { who: 'Lục Phi', say: 'Anh há miệng ra tôi xem... Trong đó mọc thêm hai hàng răng rồi. Anh nhặt phải thứ gì?' },
  { who: 'Hổ Tử', say: 'Một đồng tiền cổ, mua của ông già ở thôn Hoàng Giác. Từ đó ăn vào là nôn, không ăn thì chỉ muốn cắn người.' },
  { who: 'Lục Phi', say: 'Tiền này người ta đặt trong miệng người chết. Cúng một mâm là xong thì nó đã chịu đi. Nó đói quá, cúng bao nhiêu cũng không đủ.' },
  { who: 'Hổ Tử', say: 'Vậy tôi chết chắc à?' },
  { who: 'Lục Phi', say: 'Chưa. Tìm ra mộ của nó, lấy nắm đất về là gỡ được. Đồng tiền biết đường về nhà. Tối nay anh lái xe đưa tôi lên thôn.' },
];

export const INTRO_LUU = [
  { who: 'Lưu Phú Quý', say: 'Tiểu Lục trưởng quầy! Chú là Lưu Phú Quý, bán đồ cổ đầu phố. Mới thoáng thấy cháu, chú đã biết ngay là người làm nghiệp lớn.' },
  { who: 'Lục Phi', say: 'Chú khen vậy chắc là có chuyện khó. Chú nói thẳng đi.' },
  { who: 'Lưu Phú Quý', say: 'Nhà họ Tô ở Giang Thành. Họ thỉnh một pho Phật mẫu ôm vàng từ Nam Dương về, cứ bảy ngày lại có một mối làm ăn lớn. Mà cứ bảy ngày lại có một người ngã bệnh.' },
  { who: 'Lục Phi', say: 'Bốn người rồi? Vậy hôm nay là ngày mấy?' },
  { who: 'Lưu Phú Quý', say: 'Đúng ngày thứ bảy. Họ mời một đại sư tới, tượng trùm vải đỏ, dặn tuyệt đối đừng giở ra. Chú sợ lắm. Cháu đi với chú một chuyến nhé?' },
  { who: 'Lục Phi', say: 'Phật thật thì không đòi mạng. Đi, để tôi xem nó là thứ gì.' },
];

export const INTRO_DA_CON = [
  { who: 'Hổ Tử', say: 'Cậu chủ, tôi giũ tấm da rắn ra phơi, bên trong rơi ra một tấm nữa. Dài cỡ một mét, mỏng như giấy.' },
  { who: 'Lục Phi', say: 'Da lồng trong da... Con lớn không ở một mình. Nó có con.' },
  { who: 'Hổ Tử', say: 'Vậy con nhỏ đâu? Hôm đó trong nhà họ Tô mình chỉ thấy một con thôi mà.' },
  { who: 'Lục Phi', say: 'Cậu con trai nhà ấy vừa xuất viện về hôm nay. Rắn nhớ thù. Lấy con dao răng chó cho tôi, đi ngay.' },
];

export const INTRO_LO_LO = [
  { who: 'Lộ Lộ', say: 'Băng Băng chỉ tôi tới. Cậu tắt bớt đèn được không? Tôi... dạo này không chịu được sáng.' },
  { who: 'Lục Phi', say: 'Trời ba mươi mấy độ mà cô trùm kín từ đầu tới chân. Xịt bao nhiêu nước hoa cũng không át được mùi đâu.' },
  { who: 'Lộ Lộ', say: 'Tôi chỉ thỉnh một tấm bài để livestream đông người xem. Đông thật. Rồi hôm qua đang phát sóng, miệng tôi tự nói những câu tôi không hề nghĩ.' },
  { who: 'Lục Phi', say: 'Người ta bán cho cô có hỏi ngày giờ sinh không?' },
  { who: 'Lộ Lộ', say: 'Có. Hỏi kỹ lắm... Sao cậu biết?' },
  { who: 'Lục Phi', say: 'Nó không giúp cô nổi tiếng. Nó đang dọn chỗ để vào ở. Về nhà cô, để tôi mang theo một con bù nhìn.' },
];

export const INTRO_AO_DEN = [
  { who: 'Lão áo đen', say: 'Khúc gỗ âm trầm trong kho nhà cậu, ta trả mười nghìn.' },
  { who: 'Lục Phi', say: 'Mười triệu. Ông muốn lấy thì đặt tiền lên quầy.' },
  { who: 'Lão áo đen', say: 'Người trẻ hay nói đùa. Ông nội cậu biến mất cũng vì không chịu bán đúng lúc đấy.' },
  { who: 'Lục Phi', say: 'Ông biết ông nội tôi ở đâu?' },
  { who: 'Lão áo đen', say: 'Ta chỉ biết đêm nay kho nhà cậu sẽ mất đồ. Ngủ cho ngon.' },
];

export const INTRO_DAU_DAO = [
  { who: 'Hổ Tử', say: 'Cậu chủ... chuông gió reo mà không có gió. Nến ngoài cửa đổi sang xanh rồi. Có người đứng kia, mà người đó... không có đầu!' },
  { who: 'Lục Phi', say: 'Đứng yên. Bà ấy không hại ai đâu. Người chết oan mới phải tự đi tìm chỗ kêu cứu.' },
  { who: 'Hổ Tử', say: 'Bà ấy đang viết lên sàn. Đỏ lòm... "Đa Bảo Hiên. Cứu con tôi."' },
  { who: 'Lục Phi', say: 'Chú Lưu có nhắc tiệm này. Cuối phố, mới nhập một món hung khí, ba ngày nay đóng cửa im ỉm.' },
  { who: 'Lục Phi', say: 'Bà về trước đi. Trưa mai, đúng giờ Ngọ, tôi tới. Dương khí mạnh nhất vào lúc đó.' },
];

export const INTRO_TAN_NUONG = [
  { who: 'Vạn Xuân Huy', say: 'Lục trưởng quầy, tôi họ Vạn, coi nhà đấu giá Thiên Long. Ba người của tôi mất hồn vì một bức tranh cổ.' },
  { who: 'Lục Phi', say: 'Ông tả bức tranh cho tôi nghe.' },
  { who: 'Vạn Xuân Huy', say: 'Một đám rước dâu, người nào cũng không có mặt. Hôm sau nhìn lại thì có hai người đã có mặt. Đúng mặt hai cậu bảo vệ của tôi.' },
  { who: 'Lục Phi', say: 'Trong đám rước còn chỗ trống không?' },
  { who: 'Vạn Xuân Huy', say: 'Tối qua Linh Linh tự mặc áo cưới, ngồi trước tranh đợi kiệu. Cậu cứu được, tôi trả cậu một thứ ông nội cậu từng tới hỏi.' },
  { who: 'Lục Phi', say: 'Ông nội tôi? Đi. Hổ Tử, chặt cho tôi mấy cành du còn tươi.' },
];

export const INTRO_TIEU_MY = [
  { who: 'Lưu Phú Quý', say: 'Tiểu Lục à, chú sắp có vợ rồi! Tiểu Mỹ xinh lắm, lại đảm đang, đêm nào cũng xoa dầu thơm lên vai cho chú dễ ngủ.' },
  { who: 'Lục Phi', say: 'Chú gầy đi cả chục ký, mắt thâm như gấu trúc. Trên vai chú có hai dấu tay đen kìa.' },
  { who: 'Lưu Phú Quý', say: 'Chắc tại thiếu ngủ. Có điều... cô ấy ngủ mà không thở. Lúc nào cũng quàng khăn, chú đòi xem cổ là cô ấy giận.' },
  { who: 'Lục Phi', say: 'Chú tặng khăn mới, cô ấy có đổi không?' },
  { who: 'Lưu Phú Quý', say: 'Không. Vẫn cái khăn đen hoa đỏ ấy. Cháu hỏi làm chú nổi hết da gà.' },
  { who: 'Lục Phi', say: 'Tối nay chú cứ về như thường, rủ bọn tôi tới ăn cơm. Bỏ lá bùa này vào túi áo khoác, đừng để cô ấy thấy.' },
];

export const INTRO_TRAN_PHAT = [
  { who: 'Trần Kim Phát', say: 'Lục đại sư! Tôi họ Trần, làm bất động sản. Mới mua miếng đất vàng giữa phố, mà cọc đóng xuống tối nào thì sáng ra trồi lên hết.' },
  { who: 'Lục Phi', say: 'Trước lúc cọc trồi, thợ có đào trúng thứ gì không?' },
  { who: 'Trần Kim Phát', say: 'Có cái hộp đỏ dài chừng này, y như quan tài con nít. Bên trong là con búp bê đất. A Long xui quá nên đập nát rồi.' },
  { who: 'A Long', say: 'Từ hôm đó đêm nào cũng có đứa đẩy lưng tôi. Quay lại thì không có ai.' },
  { who: 'Lục Phi', say: 'Người ta chôn nó để đỡ cả tòa nhà, anh lại đập nó. Loại này sợ gỗ sét đánh. Hổ Tử, tối nay ra chợ quỷ một chuyến.' },
  { who: 'Hổ Tử', say: 'Đổi được cành táo sét đánh đây! Bà lão bán hàng chỉ lấy một lọn tóc của tôi. Cậu nói xem, có sao không?' },
];

export const INTRO_HO_MAU = [
  { who: 'Trần Kim Phát', say: 'Đại sư, lại là tôi. Đêm qua cậu có mơ thấy mình chìm dưới nước không?' },
  { who: 'Lục Phi', say: 'Có. Hổ Tử cũng mơ. Nước lạnh, và có người giữ chân tôi lại.' },
  { who: 'Trần Kim Phát', say: 'Sáng nay cái hố ngập rồi, nước đỏ lòm. A Long thả con ngỗng xuống, còn đúng mấy cọng lông. Tôi có làm gì nên tội đâu!' },
  { who: 'Lục Phi', say: 'Cặp búp bê không chỉ giữ móng nhà. Chúng còn đè một thứ khác nằm sâu hơn.' },
  { who: 'Lục Phi', say: 'Khu đất ấy trước có ai không chịu dời đi? Ông nhờ thám tử hỏi hàng xóm cũ, đồ đạc họ giữ giúp thì xin lại hết.' },
  { who: 'Hổ Tử', say: 'Tôi chẻ thêm mấy thanh gỗ táo cho cậu đây. Thứ dưới nước sợ sét lắm.' },
];

export const INTRO_LUON = [
  { who: 'Vu Trấn Sinh', say: 'Anh có thấy đứa bé này không? Con trai tôi, sáu tuổi, tên Đông Đông. Tôi dán giấy hết cả thành phố rồi.' },
  { who: 'Lục Phi', say: 'Áo sơ mi, huy hiệu trường mầm non... Hổ Tử, hôm ăn lươn ở Vọng Nguyệt Sơn Trang, chú Lưu nhặt được cái gì trong rừng?' },
  { who: 'Hổ Tử', say: 'Một cái huy hiệu y như vậy! Chú còn nói thấy con cừu có mặt trẻ con, tụi mình cười chú say.' },
  { who: 'Vu Trấn Sinh', say: 'Xin các cậu. Vợ tôi ba tuần nay chỉ ngồi ôm đôi giày của thằng bé.' },
  { who: 'Lục Phi', say: 'Nhà đó thắp hương mê, nên khách không nghe thấy gì. Tối nay chúng tôi quay lại. Anh gọi cảnh sát đợi sẵn dưới chân núi.' },
  { who: 'Hổ Tử', say: 'Còn ba thanh gỗ táo cuối cùng, cậu cầm hết đi. Tôi thấy trong bể nhà đó có con to hơn bắp đùi tôi.' },
];

export const INTRO_TRA_LAU = [
  { who: 'Hồng tỷ', say: 'Lục trưởng quầy, trà lâu của tôi bán ba vị: trà ngon, tin tốt và tin xấu. Cậu trả tôi hai mươi vạn để hỏi về một người.' },
  { who: 'Lục Phi', say: 'Giả bán tiên. Người cuối cùng gặp ông nội tôi.' },
  { who: 'Hồng tỷ', say: 'Tin tốt là ông ta còn sống. Tin xấu là ông ta trốn, vì đang có kẻ đi thu lại những món mà ông nội cậu từng nhận cầm.' },
  { who: 'Lục Phi', say: 'Hai vợ chồng nuôi lươn cắn thuốc độc trước khi kịp khai. Cùng một đám người?' },
  { who: 'Hồng tỷ', say: 'Câu đó giá khác. Cậu uống hết chén trà đi đã. Món kế tiếp chúng tìm, có khi đang nằm trên kệ nhà cậu.' },
];

export const INTRO_TIN_NHAN = [
  { who: 'Phan Lâm Khải', say: 'Phi, cậu nhớ Hải Đào không? Tuần rồi tụi mình vừa đưa tang nó. Đêm qua nó nhắn tin cho tớ.' },
  { who: 'Lục Phi', say: 'Nhắn gì?' },
  { who: 'Phan Lâm Khải', say: 'Ảnh. Cổng khu nhà tớ, cầu thang, tầng một, tầng hai... Mỗi đêm nó lên thêm một tầng. Tớ ở tầng bốn, Phi ơi.' },
  { who: 'Lục Phi', say: 'Mẹ Hải Đào vẫn giữ điện thoại của nó. Bác vừa ký với tôi một tờ phiếu cầm đúng một ngày. Đêm nay thứ trong máy thuộc về tiệm.' },
  { who: 'Hổ Tử', say: 'Tôi canh ngoài hành lang. Lỡ nó giả giọng tôi gọi cửa thì sao?' },
  { who: 'Lục Phi', say: 'Anh cứ gõ ba tiếng đều nhau. Nghe hai ngắn một dài thì tôi không mở.' },
];

export const INTRO_DAO_CU = [
  { who: 'Lương ca', say: 'Văn phòng thám tử Lương Tâm. Tiệm này mua dao cũ không? Tôi đang tìm một con, lưỡi cong, chuôi bọc da vàng.' },
  { who: 'Lục Phi', say: 'Ông tìm dao, hay tìm người cầm dao?' },
  { who: 'Lương ca', say: 'Cứ bảy năm có một người chết, cửa khóa trong, trên bàn có con dao đó. Năm nay tròn bảy năm. Người vừa mua nó tên Hứa Tư Hiền.' },
  { who: 'Hổ Tử', say: 'Người bán là Mã lão Tam ở phố đồ cổ! Lão từng bán tôi đồng tiền giả. Lão mà bán đồ thật thì mặt trời mọc đằng tây.' },
  { who: 'Lục Phi', say: 'Vậy Hứa Tư Hiền cầm con giả, còn con thật vẫn trong tay Mã lão Tam. Đêm nay lão chở nó đi giấu, ta theo xe lão.' },
];

export const INTRO_AM_KHUYEN = [
  { who: 'Tưởng Hào', say: 'Lục trưởng quầy, vợ tôi mỗi đêm đều bò xuống sàn, gầm như chó. Mặt trời lên thì cô ấy không nhớ gì. Con chúng tôi thì... không giữ được.' },
  { who: 'Lục Phi', say: 'Trước đó chị nhà có đụng tới ai không?' },
  { who: 'Tưởng Hào', say: 'Có gã buôn chó trộm. Tiểu Nhã đòi mua lại cả xe, gã nhìn bụng cô ấy rồi rủa một câu. Tôi cứ tưởng gã nói cho hả giận.' },
  { who: 'Kinh Kiếm', say: 'Âm khuyển. Tôi đuổi nó khỏi người Tiểu Nhã được một lần, nhưng còn gã kia thì nó còn quay lại. Lục Phi, anh chậm chân quá đấy.' },
  { who: 'Lục Phi', say: 'Chó mạnh nhất ở mũi thì cũng yếu nhất ở mũi. Hổ Tử, tối nay ăn lẩu. Nhớ lấy lọ tiêu.' },
];

export const INTRO_KHACH_DEM = [
  { who: 'Kinh Kiếm', say: 'Cái ô đen kia che được hồn người, anh lại đem ra che mưa cho chó. Tôi thật không hiểu nổi anh.' },
  { who: 'Lục Phi', say: 'Hoa đỏ trong ô là chữ bùa. Nét chữ giống hệt trên tấm bản đồ da dê ông nội để lại.' },
  { who: 'Kinh Kiếm', say: 'Vậy càng phải coi chừng. Kẻ luyện chó, kẻ nuôi lươn, kẻ đóng cọc, sau lưng đều có người dạy. Bao giờ rảnh thì tới Hồ Phủ Tiên với tôi, dưới đó có con cá ăn thịt người.' },
  { who: 'Hổ Tử', say: 'Cậu ơi, ngoài cửa có ai đứng nãy giờ. Trời mưa mà áo cậu ta khô rang.' },
  { who: 'Lục Phi', say: 'Mở cửa cho cậu ấy vào. Hải Đào, tôi đợi cậu lâu rồi.' },
];

/** Cường Tử kể chuyện khu nhà cũ. */
export const CUONG_TU = [
  { who: 'Cường Tử', say: 'Tôi chỉ là dân gác cổng thôi. Chuyện khu nhà cũ... ông chủ trước dặn đừng nhắc.' },
  { who: 'Lục Phi', say: 'Đêm nay thứ dưới hố lên tới đây thì nó không hỏi anh là ai đâu.' },
  { who: 'Cường Tử', say: 'Có bà lão họ Lưu ở căn cuối. Trả bao nhiêu tiền bà cũng không đi. Bà nói đi rồi thì con bà về biết tìm ai.' },
  { who: 'Lục Phi', say: 'Rồi sao nữa?' },
  { who: 'Cường Tử', say: 'Một tối có người bên giải tỏa vào nhà bà. Sáng hôm sau cửa mở toang, nồi cháo còn trên bếp. Mấy hôm sau thì họ đổ móng, đổ gấp lắm.' },
];

/** Hỏi lão nông mới ra lai lịch thanh đao. */
export const LAO_NONG = [
  { who: 'Lão nông', say: 'Tôi đã dặn rồi mà... Dặn ông chủ Lương mua về thì cất trong nhà, đừng đem ra ngoài. Ông ấy tham, đem ra khoe.' },
  { who: 'Lục Phi', say: 'Sao bác giữ nó bao nhiêu năm mà không sao?' },
  { who: 'Lão nông', say: 'Cụ tổ tôi dùng nó để sống. Chém đủ trăm người, trái giờ, đao lại cùn, người ta chết không nhắm mắt. Nó chỉ sợ máu nhà tôi thôi.' },
  { who: 'Lục Phi', say: 'Vậy bác cho tôi xin ba giọt. Máu ngón giữa.' },
  { who: 'Lão nông', say: 'Tôi trích sẵn trong chén rồi. Cậu cẩn thận. Đao cùn, nó chém một nhát không đứt thì chém tới khi đứt.' },
];

/** Linh Linh mặc áo cưới, ngồi trước nến. */
export const LINH_LINH = [
  { who: 'Linh Linh', say: 'Giờ lành tới rồi... Kiệu tới rồi... Sao còn chưa trùm khăn cho tôi?' },
  { who: 'Lục Phi', say: 'Cô không phải Linh Linh. Cô là người trong tranh. Ai gả cô đi?' },
  { who: 'Linh Linh', say: 'Cha mẹ nhận bạc rồi. Họ bảo nhà trai giàu lắm. Tôi xuống kiệu mới thấy chú rể nằm sẵn trong hòm, nắp đang chờ đóng.' },
  { who: 'Lục Phi', say: 'Người vẽ bức tranh này dùng máu của cô.' },
  { who: 'Linh Linh', say: 'Trong đó tối lắm. Đám cưới của tôi không có ai. Tôi chỉ muốn đông người một chút...' },
];

/** Người phải hỏi chuyện mới ra manh mối: Lộ Lộ ngồi trên nệm. */
export const LO_LO = [
  { who: 'Lộ Lộ', say: 'Đừng kéo rèm! Đừng nhìn mặt tôi... Cậu thấy tôi có đẹp không?' },
  { who: 'Lục Phi', say: 'Câu đó là cô hỏi, hay nó hỏi? Đưa tôi xem mặt dây chuyền.' },
  { who: 'Lộ Lộ', say: 'Tỷ tỷ bảo không được tháo. Mỗi đêm tôi cho tỷ tỷ một giọt máu, tỷ tỷ thương tôi lắm...' },
  { who: 'Lục Phi', say: 'Cô gái trong ảnh này cô có quen không?' },
  { who: 'Lộ Lộ', say: 'Không. Không quen. Chưa gặp bao giờ!' },
];

/** Người trong các cảnh, theo id của họ. */
export const TO_GIA: Record<string, { who: string; say: string }[]> = {
  'to-lap-quoc': [
    { who: 'Tô Lập Quốc', say: 'Mẹ tôi, anh chị tôi, rồi tới vợ tôi. Bác sĩ nói mỗi người hỏng một thứ trong bụng, không ai giống ai.' },
    { who: 'Lục Phi', say: 'Trước mỗi lần có người ngã bệnh, ông có ký được hợp đồng nào không?' },
    { who: 'Tô Lập Quốc', say: 'Có. Giấy tờ ở thư phòng, bệnh án trên bàn ăn. Con gái tôi tối nay về tới. Xin cậu nhanh cho.' },
  ],
  'luu-phu-quy': [
    { who: 'Lưu Phú Quý', say: 'Cháu cứ vào, chú đứng đây canh cửa cho. Ờ... chân chú tự dưng mềm quá.' },
    { who: 'Lục Phi', say: 'Trong kia có mùi ngọt. Chú ngửi thấy choáng thì cắn đầu lưỡi, máu đầu lưỡi là máu dương, tà khí sợ nó.' },
  ],
  'lao-truong': [
    { who: 'Quản gia Trương', say: 'Phật đường sau lưng tôi. Đồ cúng ngày nào cũng thay mà sáng ra đều héo. Ở trong đó lâu là đầu gối tự muốn quỳ.' },
    { who: 'Lục Phi', say: 'Nhà mình có nuôi gà trống không? Gà già, mào đỏ ấy.' },
    { who: 'Quản gia Trương', say: 'Có một con hơn năm năm, nhốt trong bếp. Mấy hôm nay nó cứ nhìn về phía Phật đường mà xù lông. Con mèo đen ngoài vườn cũng vậy.' },
  ],
  'duong-dai-su': [
    { who: 'Dương đại sư', say: 'Bần đạo đã trấn yêu xong rồi! Chỉ là... kiếm đồng tiền hơi mòn một chút.' },
    { who: 'Lục Phi', say: 'Kiếm của ông chảy mất nửa lưỡi, trên cổ còn hằn vết siết. Thứ siết ông to cỡ cổ tay, có vảy.' },
    { who: 'Dương đại sư', say: 'Cậu... cậu đừng nói lớn. Hùng hoàng ta rắc cả nắm mà nó có sợ đâu.' },
  ],
  'to-lap-quoc-lau': [
    { who: 'Tô Lập Quốc', say: 'Tôi nghe tiếng con gái cười trong phòng thằng Hiên. Mở cửa ra thì nó bóp cổ tôi. Mắt nó xanh lè, cậu ạ.' },
    { who: 'Lục Phi', say: 'Không phải con ông làm đâu. Có thứ đứng sau lưng cậu ấy. Ông đứng ngoài này, nghe gì cũng đừng vào.' },
    { who: 'Tô Lập Quốc', say: 'Nó tuổi Tỵ, từ nhỏ đã không sợ rắn... Cậu cứu nó giúp tôi.' },
  ],
  'lao-truong-lau': [
    { who: 'Quản gia Trương', say: 'Tôi bị cậu Hiên quăng vào tường, gãy mấy cái xương rồi. Kệ tôi, xem con mèo với con gà kìa.' },
    { who: 'Lục Phi', say: 'Chúng nhìn về cuối hành lang. Bác lấy giúp tôi tro nhang ở bàn thờ tổ được không?' },
    { who: 'Quản gia Trương', say: 'Cậu cứ xúc, ngay trong lư hương. Tro thờ mấy đời nhà họ Tô, tổ tiên không trách đâu.' },
  ],
  'ho-tu-cc': [
    { who: 'Hổ Tử', say: 'Bù nhìn tôi bện xong rồi, để trong túi trên bếp. Bát tự với chỉ đỏ cũng ở đó.' },
    { who: 'Lục Phi', say: 'Tốt. Nó tưởng bù nhìn là Lộ Lộ thì sẽ chui sang. Lúc đó tôi quất nó về phía cái hũ.' },
    { who: 'Hổ Tử', say: 'Còn tôi thì canh cửa. Mà nãy giờ... tóc ai cứ rơi xuống cổ tôi hoài vậy?' },
  ],
  'ho-tu-kho': [
    { who: 'Hổ Tử', say: 'Tôi nghe tiếng con nít khóc ngoài tường. Nửa đêm nửa hôm, con nít nhà ai?' },
    { who: 'Lục Phi', say: 'Không phải con nhà ai cả. Kim bạc ở hộp trên quầy, gương bát quái tôi cầm. Cậu coi chừng cổ chân.' },
    { who: 'Hổ Tử', say: 'Nó nhanh lắm, tôi vừa chớp mắt là mất. Cậu cứ đứng yên cho nó vồ, rồi giơ gương ra!' },
  ],
};

Object.assign(TO_GIA, {
  'ho-tu-dao': [
    { who: 'Hổ Tử', say: 'Bốn cái gương đồng tôi dựng quanh sân rồi. Mà trời thế này thì lấy đâu ra nắng?' },
    { who: 'Lục Phi', say: 'Trên kia vẫn là giữa trưa. Sát khí che thôi. Bôi máu xong nó phải đứng yên, lúc đó gương mới hắt nắng xuống được.' },
    { who: 'Hổ Tử', say: 'Còn cái tiếng cứ rên "đau quá" bên tai tôi thì sao? Tôi mà quay ra bổ củi là cậu chạy nhé.' },
  ],
  'van-xuan-huy': [
    { who: 'Vạn Xuân Huy', say: 'Tôi trả tiền gấp ba, chỉ xin đừng để chuyện này ra ngoài. Tuần sau có phiên đấu lớn.' },
    { who: 'Lục Phi', say: 'Trên tranh vốn có một dấu ấn trấn hồn. Ai làm đổ nước lên đó?' },
    { who: 'Vạn Xuân Huy', say: 'Cậu bảo vệ thứ nhất. Cậu ấy lau vội rồi giấu tôi. Hai hôm sau thì ngồi vẽ mặt người lên vách kho, vẽ tới lúc mù.' },
  ],
  'ho-tu-tranh': [
    { who: 'Hổ Tử', say: 'Ba cây nến trắng buộc chỉ đỏ vào tay từng người rồi. Nến tắt thì sao?' },
    { who: 'Lục Phi', say: 'Nến tắt thì hồn không thấy đường về. Nên tôi vừa dẫn hồn vừa phải canh nến. Anh đứng ngoài, đừng mở cửa kẻo gió lùa.' },
    { who: 'Hổ Tử', say: 'Trong tranh có người vừa quay đầu nhìn tôi. Thôi, tôi đứng ngoài thật đây.' },
  ],
  'luu-say': [
    { who: 'Lưu Phú Quý', say: 'Ưm... Tiểu Mỹ à... thơm quá...' },
    { who: 'Lục Phi', say: 'Chú Lưu! Dậy! Chú bị xức dầu mê rồi.' },
    { who: 'Lưu Phú Quý', say: 'Năm phút nữa... Có trộm thì chú lấy gạch phang nó cho...' },
  ],
  'ho-tu-can': [
    { who: 'Hổ Tử', say: 'Cô ta vào phòng tắm nửa tiếng rồi. Người gì gội đầu mà nghe tiếng nước vọng từ dưới thấp lên?' },
    { who: 'Lục Phi', say: 'Bùa dán lên người cô ta sẽ trượt xuống. Chỗ yếu là cái cổ. Anh ôm được cô ta thì khăn sẽ tuột.' },
    { who: 'Hổ Tử', say: 'Biết rồi. Mà cậu ơi, lúc nãy cô ta rót nước cho tôi, tay lạnh như cá đông.' },
  ],
});

Object.assign(TO_GIA, {
  'phat-ca': [
    { who: 'Trần Kim Phát', say: 'Đất này tôi mua rẻ nên mừng quá. Giờ mới hiểu sao nó rẻ. Mấy tòa kia cứ như lưỡi dao chĩa vào mặt mình.' },
    { who: 'Lục Phi', say: 'Chủ trước cũng biết, nên mới thuê người đóng hai cây cọc này. Ông còn giữ tên công ty xây cũ không?' },
    { who: 'Trần Kim Phát', say: 'Tập đoàn nhà họ Đường. Họ bán xong là đi luôn, gọi không ai nghe máy.' },
  ],
  'a-long': [
    { who: 'A Long', say: 'Tôi đánh nhau mười năm chưa biết sợ. Vậy mà bữa trước có bàn tay nhỏ xíu đẩy vào lưng, tôi suýt rơi xuống hố.' },
    { who: 'Lục Phi', say: 'Nó thù anh nhất vì anh đập anh em nó. Đừng rời ngọn đèn. Có tiếng chân trẻ con thì dựa lưng vào vách.' },
  ],
  'ho-tu-ho-mong': [
    { who: 'Hổ Tử', say: 'Tôi rắc tro nhang quanh hố rồi. Sáng ra tro vẫn còn nguyên, mà trong vòng thì đầy dấu chân.' },
    { who: 'Lục Phi', say: 'Vì nó đi trong tường. Nó chỉ quay về một chỗ thôi: cây cọc còn lại. Dán bùa lên đó thì nó phải ra.' },
    { who: 'Hổ Tử', say: 'Nước bùa ở trong ba lô, trên bàn nhà tạm. Lúc nào cần giữ chân nó thì cứ gọi tôi.' },
  ],
  'phat-ca-2': [
    { who: 'Trần Kim Phát', say: 'Hai mươi năm chờ một đứa con... Tôi cũng có mẹ già ở quê. Đại sư, xong việc này tiền mộ cứ để tôi lo.' },
    { who: 'Lục Phi', say: 'Nhớ lời ông vừa nói. Bà ấy nghe thấy đấy.' },
  ],
  'a-long-2': [
    { who: 'A Long', say: 'Bốn khối đá trấn tôi khiêng xuống bốn góc rồi. Nặng muốn gãy lưng. Mà nước dâng là nó đổ.' },
    { who: 'Lục Phi', say: 'Đổ thì tôi dựng lại. Bốn khối cùng đứng thì nước phải rút, lúc đó bà ấy mới ngoi lên.' },
  ],
  'ho-tu-ho': [
    { who: 'Hổ Tử', say: 'Nước này không ăn gỗ, tôi thử rồi. Cứ đi trên ván thì không sao. Vàng mã với chậu than tôi để giữa hố.' },
    { who: 'Lục Phi', say: 'Đốt xong anh lên ngay. Tôi cầm album, bà ấy sẽ lao vào tôi chứ không vào anh.' },
    { who: 'Hổ Tử', say: 'Bà cụ chỉ muốn xem ảnh con thôi mà. Cậu... đánh nhẹ tay nhé.' },
  ],
  'hoa-tong': [
    { who: 'Hoa tổng', say: 'Khò... thêm một bể nữa... trăng tròn thì ngon... khò...' },
    { who: 'Lục Phi', say: 'Bùa ngủ còn hiệu lực chừng một canh giờ. Ngủ mà vẫn cười. Ông mơ thấy tiền à?' },
  ],
  'ho-tu-trang': [
    { who: 'Hổ Tử', say: 'Bà vợ mặt bớt đen kia tôi đánh ngất, trói ngoài gốc cây rồi. Bà ta gọi con lươn mẹ là "Hắc Nương", nghe như gọi người nhà.' },
    { who: 'Lục Phi', say: 'Lươn sợ muối. Lấy ba gói trong bếp là đủ. Nó đói thì sẽ mò tới mấy cái lồng, tôi phải đứng đó trước nó.' },
    { who: 'Hổ Tử', say: 'Mấy con cừu cứ cọ đầu vào tay tôi. Cậu ơi, đừng để nó húc trúng lồng nào nhé.' },
  ],
});

export const INTRO_HOP_NHAN = [
  { who: 'Quách Hải Đào', say: 'Phi, tớ muốn cầm cái hộp này. Trong đó có chiếc nhẫn tớ chưa kịp đeo cho người ta.' },
  { who: 'Lục Phi', say: 'Cậu mất rồi, tiền tôi đưa cậu cũng không tiêu được. Nói đi, cậu cần gì?' },
  { who: 'Quách Hải Đào', say: 'Cô ấy ở phòng 404 ký túc xá cũ, bảy năm rồi không ra được. Có thứ gì đó lấy tóc cô ấy bện thành kén, nuôi cái bên trong bằng cả tòa nhà.' },
  { who: 'Hổ Tử', say: 'Ngưng Tuyết sốt ba hôm nay rồi, cũng từ cái phòng đó ra. Cô ấy dặn máy quay còn bỏ trên giường tầng.' },
  { who: 'Quách Hải Đào', say: 'Tóc thật tóc giả mắt cậu không phân biệt được đâu, máy quay thì được. Nghe sột soạt sau gáy thì đừng động đậy.' },
  { who: 'Lục Phi', say: 'Phiếu này tôi viết một đời một kiếp. Đi thôi, tôi đưa cậu tới gặp cô ấy.' },
];

export const INTRO_CO_BAC = [
  { who: 'Giả Bán Tiên', say: 'Cháu nội Lục Thanh Phong đấy à? Đứng xa ta ba bước, ai lại gần ta là xui cả tháng.' },
  { who: 'Hổ Tử', say: 'Ái chà! Tôi vừa bước vào đã vấp ngưỡng cửa.' },
  { who: 'Giả Bán Tiên', say: 'Thấy chưa. Ta biết ông nội cậu từng đi đâu, gặp ai. Muốn nghe thì đổi bằng một hạt xúc xắc xương ngoài bãi tha ma phía bắc.' },
  { who: 'Lục Phi', say: 'Hạt xúc xắc của ai?' },
  { who: 'Giả Bán Tiên', say: 'Của một con bạc cược luôn bộ xương mình. Nó có ý thức rồi, rủ cả bãi mộ ngồi chơi với nó. Nó tráo bát nhanh lắm, mà đếm cho kỹ, nhà cái ấy có tới ba tay.' },
  { who: 'Lục Phi', say: 'Tôi không biết đánh bạc. Nhưng bắt gian thì được.' },
];

export const INTRO_CAU_CA = [
  { who: 'Kinh Kiếm', say: 'Hồ Phủ Tiên vừa kéo lên hai đứa trẻ. Cứu được rồi. Chúng nói có em gái váy đỏ rủ xuống chơi.' },
  { who: 'Lục Phi', say: 'Em ấy là trành quỷ. Có thứ gì dưới hồ giữ chân, bắt em đi gọi người.' },
  { who: 'Kinh Kiếm', say: 'Ngư yêu. Đêm trước ta bắt được con nhỏ, lột da rồi. Đêm nay con lớn đang tìm tới đòi, mưa chỉ đổ xuống đúng cái hồ ấy.' },
  { who: 'Hổ Tử', say: 'Vậy là mình đi câu nó, hay nó câu mình?' },
  { who: 'Kinh Kiếm', say: 'Áo khoác của tôi, viết bát tự, nhét tro nhang vào túi. Nó ngửi thấy hơi người là cắn. Dây tôi buộc rồi, ai kéo khỏe thì cầm.' },
  { who: 'Lục Phi', say: 'Để tôi. Nó bơi hướng nào thì ghì ngược hướng đó. Hổ Tử mua giùm tôi một đôi giày đỏ, cỡ trẻ con.' },
];

export const INTRO_NAM_QUAN_TAI = [
  { who: 'Giả Bán Tiên', say: 'Cậu lấy được cả ngư kinh thạch à? Xem ra vận xui của ta không lây sang cậu.' },
  { who: 'Lục Phi', say: 'Côn Luân Thai ở đâu?' },
  { who: 'Giả Bán Tiên', say: 'Ta chỉ đọc được chữ, không đọc được đường. Muốn biết nữa thì chữa cho ta đôi chân này đã. Cần một cây nấm quan tài, mọc trên Đại Âm Sơn.' },
  { who: 'Hổ Tử', say: 'Đại Âm Sơn? Người làng tôi nói lên đó ban ngày còn lạc.' },
  { who: 'Lục Phi', say: 'Thì đi ban đêm. Đằng nào tiệm mình cũng chỉ mở ban đêm.' },
];

Object.assign(TO_GIA, {
  'kho-dang': [
    { who: 'Khổ Đăng', say: 'A di đà phật. Bần tăng tụng ba biến kinh, chưa siêu độ được ai mà chuỗi hạt đã đứt hai lần.' },
    { who: 'Lục Phi', say: 'Đại sư đừng tụng nữa, hồn trong này không tự chủ được. Có thứ khác giật dây.' },
    { who: 'Khổ Đăng', say: 'Vậy bần tăng giữ cầu thang. Hồ nước dưới kia cong như lưỡi liềm, thí chủ nhìn qua cửa sổ mà xem, nó chém thẳng vào phòng 404.' },
  ],
  'doan-linh-nguyet': [
    { who: 'Đoạn Linh Nguyệt', say: 'Năm lá cờ của tôi cắm xuống là gãy cán hết. Anh định vào đó với cái ô với cây roi thôi sao?' },
    { who: 'Lục Phi', say: 'Thêm một cái máy ảnh nữa. Cô đứng ngoài giữ hành lang, đừng để ai vào.' },
    { who: 'Đoạn Linh Nguyệt', say: 'Lúc tóc buông xuống sau lưng thì đứng yên. Nó mù, chỉ biết ai đang nhúc nhích. Tôi mất một bím tóc mới biết được đấy.' },
  ],
  'ho-tu-lau': [
    { who: 'Hổ Tử', say: 'Tôi đếm bốn lần rồi, tầng này có mười hai phòng. Sao đếm cửa lại ra mười ba?' },
    { who: 'Lục Phi', say: 'Đừng đếm nữa. Trò bốn góc cũng bắt đầu từ chỗ thừa một người.' },
    { who: 'Hổ Tử', say: 'Hải Đào đi cạnh cậu suốt nãy giờ phải không? Tôi không thấy cậu ấy, mà vai trái tôi lạnh.' },
  ],
  'gia-ban-tien': [
    { who: 'Giả Bán Tiên', say: 'Ta ngồi đây thôi. Ta mà bước vào bãi, cậu thua sạch ngay ván đầu.' },
    { who: 'Lục Phi', say: 'Hồi trước ông nội tôi có tới đây không?' },
    { who: 'Giả Bán Tiên', say: 'Tới một lần, không thèm chơi, chỉ ngồi nhìn. Lúc về ông ấy bảo ta: "Nó thua chỗ tay áo." Ta nghĩ mười năm mới hiểu.' },
    { who: 'Lục Phi', say: 'Đợi nó thò tay ra rồi mới quất.' },
    { who: 'Giả Bán Tiên', say: 'Quất sớm là nó kêu oan, cả bãi mộ hùa theo nó. Nhìn cho rõ hẵng ra tay.' },
  ],
  'ho-tu-mo': [
    { who: 'Hổ Tử', say: 'Tôi rắc tro nhang chặn đường rồi. Mấy dấu chân tới đó thì quay lại, không theo mình nữa.' },
    { who: 'Lục Phi', say: 'Anh có mang tiền không?' },
    { who: 'Hổ Tử', say: 'Còn đúng hai trăm. Cậu đừng nói là cậu tính chơi thật nha?' },
    { who: 'Lục Phi', say: 'Chơi thật nó mới chịu đem hạt xúc xắc ra. Tôi cược dương khí, không cược tiền.' },
  ],
  'cuu-ho': [
    { who: 'Người cứu hộ', say: 'Hôm nào cũng có người kêu cứu ngoài kia. Tôi bơi ra thì không có ai. Tôi bơi vào thì lại nghe.' },
    { who: 'Lục Phi', say: 'Anh có thấy một em gái váy đỏ không?' },
    { who: 'Người cứu hộ', say: 'Có. Em hay đứng ở bến lúc sẩm tối, chân đi có một chiếc giày. Tôi hỏi nhà ở đâu, em chỉ xuống hồ.' },
    { who: 'Lục Phi', say: 'Đêm nay anh đừng xuống nước, nghe ai gọi cũng đừng. Sáng mai em ấy sẽ không phải đứng đó nữa.' },
  ],
  'kinh-kiem-ho': [
    { who: 'Kinh Kiếm', say: 'Áo thế thân ở trong túi, cái móc tôi rèn từ hồi mười sáu tuổi. Làm mất thì anh đền.' },
    { who: 'Lục Phi', say: 'Con này mấy tuổi rồi?' },
    { who: 'Kinh Kiếm', say: 'Trăm năm có lẻ. Nó giả tiếng người giỏi lắm, nếu nó đòi con thì đừng trả lời. Lúc sóng dựng lên thì tránh, đừng tiếc sợi dây.' },
  ],
  'ho-tu-ho': [
    { who: 'Hổ Tử', say: 'Tôi mua giày rồi, đỏ, có nơ. Người bán hỏi con anh mấy tuổi, tôi không biết trả lời sao.' },
    { who: 'Lục Phi', say: 'Để trong túi cho khô. Xong việc rồi đặt cạnh mép nước.' },
    { who: 'Hổ Tử', say: 'Nãy giờ có mấy cái bong bóng cứ đi theo tôi dọc bờ. Cậu câu nhanh nhanh giùm.' },
  ],
});

Object.assign(TO_GIA, {
  'phan-lam-khai': [
    { who: 'Phan Lâm Khải', say: 'Đừng đứng xa tớ. Cậu... đúng là Lục Phi thật chứ? Lúc nãy ngoài cửa cũng có giọng cậu.' },
    { who: 'Lục Phi', say: 'Tôi vừa tát cậu một cái, đau không? Đau thì là người thật. Bốn đứa chơi trò bốn góc hôm ấy, cậu đứng góc nào?' },
    { who: 'Phan Lâm Khải', say: 'Góc cửa sổ. Phòng có bốn người, vậy mà vòng đó đi mãi không đứt. Từ hôm ấy Hải Đào cứ nói nó có bạn gái.' },
    { who: 'Lục Phi', say: 'Trong máy không phải hồn của nó. Là nỗi nhớ đọng lại, ai nghĩ tới nó nhiều thì nó tới. Cậu ngồi yên trên ghế, đừng trả lời tin nào nữa.' },
  ],
  'ho-tu-hanh-lang': [
    { who: 'Hổ Tử', say: 'Tôi đứng ngay đây, không nhúc nhích. Cần gì thì gọi, tôi gõ ba tiếng đều nhau rồi vào.' },
    { who: 'Lục Phi', say: 'Nó sẽ giả giọng anh. Hai ngắn một dài thì là nó.' },
    { who: 'Hổ Tử', say: 'Hai ngắn một dài, giống ba nén hương kia. Ma mà cũng có thói quen à?' },
  ],
  'ma-lao-tam': [
    { who: 'Mã lão Tam', say: 'Cứu tôi! Nó tự bay ra khỏi hộp, suýt thì lột luôn da đầu tôi! Con thật tôi không bán, tôi giữ lại định bán giá cao hơn...' },
    { who: 'Lục Phi', say: 'Người mua trước của ông chết cả rồi. Ông lấy nó từ đâu?' },
    { who: 'Mã lão Tam', say: 'Nhà người chết bán đồ, tôi mua cả lô, tám trăm. Tôi thề không biết cái chuôi bọc da gì!' },
    { who: 'Lục Phi', say: 'Ngồi yên đó. Chân ông bong gân rồi, có chạy cũng không kịp nó đâu.' },
  ],
  'luong-ca': [
    { who: 'Lương ca', say: 'Tôi theo vụ này hai mươi mốt năm, từ hồi còn mặc cảnh phục. Đổi việc vì nó, bỏ vợ cũng vì nó.' },
    { who: 'Lục Phi', say: 'Hung thủ không phải người, nên hồ sơ của ông không bao giờ khép được.' },
    { who: 'Lương ca', say: 'Tôi biết. Tôi chỉ muốn nhìn tận mắt một lần cho ngủ được. Bật lửa của tôi đâu rồi nhỉ?' },
  ],
  'ho-tu-duong': [
    { who: 'Hổ Tử', say: 'Tôi in cái bàn tay máu lên kính xe dọa lão Mã thôi mà. Ai dè radio nhà lão rên thật.' },
    { who: 'Lục Phi', say: 'Quỷ đầu đao vừa rung. Hai thứ này từng ngửi thấy nhau. Lấy cái hộp gỗ trong xe lão, lót bùa vào đáy cho tôi.' },
    { who: 'Hổ Tử', say: 'Đánh con dao thì tôi hiểu. Còn úp hộp là để bắt cái gì?' },
    { who: 'Lục Phi', say: 'Cái bao da. Dao gãy nó còn sống, bao rách thì nó hết chỗ trốn.' },
  ],
  'kinh-kiem': [
    { who: 'Kinh Kiếm', say: 'Ba con canh bên ngoài tôi xử rồi. Con đầu đàn thì để anh, tôi muốn xem người giữ tiệm Tà Vật có xứng với tiếng đồn không.' },
    { who: 'Lục Phi', say: 'Tiểu Nhã sao rồi?' },
    { who: 'Kinh Kiếm', say: 'Ngủ rồi. Hồn cô ấy suýt bị kéo đi, may có cái ô đen của anh che lại. Anh giữ một món như vậy mà không biết nó là gì à?' },
    { who: 'Lục Phi', say: 'Ông nội không kịp dặn. Lát nữa nghe tiếng còi, anh giữ cổng, đừng để con nào chạy ra đường.' },
  ],
  'ho-tu-trai': [
    { who: 'Hổ Tử', say: 'Ba gã coi trại đang ăn lẩu thì tôi trói hết rồi. Lẩu gì tôi không dám hỏi.' },
    { who: 'Lục Phi', say: 'Mở được lồng nào hay lồng đó. Chó sống bị nhốt càng nhiều thì oán khí nuôi con kia càng mạnh.' },
    { who: 'Hổ Tử', say: 'Con sói gầy trong góc cứ nhìn tôi. Nó không sủa, chỉ nhìn. Tôi chịu không nổi ánh mắt đó cậu ơi.' },
  ],
});

export const HO_TU_CONG = [
  { who: 'Hổ Tử', say: 'Tôi đứng đây canh xe. Đói hoa cả mắt, vào trong lỡ cắn cậu thì khổ.' },
  { who: 'Lục Phi', say: 'Mấy ông già cầm đèn kia đêm nào cũng đi tuần à?' },
  { who: 'Hổ Tử', say: 'Ừ, họ không ưa người lạ. Cậu đi khẽ, thấy đèn quay lại thì nấp sau tường. Cầm lấy, lông đuôi gà trống tôi mua dưới chân núi.' },
];

export const HO_TU_QUAY_LAI = [
  { who: 'Hổ Tử', say: 'Đất ở đây vẫn còn ngấm hơi đói. Tôi khỏe rồi, cậu gọi là tôi vào chắn. Lông gà đây, cầm theo.' },
];

export const TRIEU = [
  { who: 'Lão Triệu', say: 'Đừng la... Cởi trói cho tôi. Tới ngày giỗ là họ dâng tôi cho nó.' },
  { who: 'Lục Phi', say: 'Ông bán đồng tiền cho người ta, giờ người ta sắp chết đói. Nó ở đâu ra?' },
  { who: 'Lão Triệu', say: 'Trong miệng người nằm dưới mộ này. Năm mất mùa, có ông thầy bảo dâng một mạng thì trời tha. Cả thôn chọn một người, lấp mộ khi người ta còn thở.' },
  { who: 'Lục Phi', say: 'Người đó giờ còn oán các người không?' },
  { who: 'Lão Triệu', say: 'Còn ai đâu mà oán. Chẳng ai thấy bóng, chẳng ai nghe tiếng. Chỉ có cơn đói, cứ ngấm từ đất lên, nhà nào cũng dính.' },
];

/* ---------- Tiệm ---------- */

function apply(g: Game, r: Result, good: string): void {
  if (r.ok) { g.commit(r.state); g.hud.toast(good, 'good'); } else { g.hud.toast(r.reason, 'bad'); g.audio.sfx('tu-choi'); }
}

export function counter(g: Game, index = 0): Screen {
  const s = g.state;
  const again = (i: number) => g.replace(counter(g, i));
  const items: MenuItem[] = Object.values(ITEMS).map((it, i) => ({
    label: it.name,
    note: s.money < it.price ? undefined : `${vnd(it.price)} · đang có ${s.items[it.id]}`,
    disabled: s.money < it.price ? `Thiếu ${vnd(it.price - s.money)}` : undefined,
    detail: it.desc,
    action: () => { apply(g, buyItem(g.state, it.id, 1), `Đã mua ${it.name.toLowerCase()}`); again(i); },
  }));
  for (const id of s.relics) {
    const r = RELICS[id];
    items.push({
      label: `Bán: ${r.name}`, note: `+${vnd(r.price)}`, detail: `${r.desc}\nChuộc lại được với giá ${vnd(buyBackPrice(id))}.`,
      action: () => g.open(confirm(g, `Bán ${r.name}?`, `Nhận ${vnd(r.price)}. Mất kỹ năng: ${r.skill}\nMuốn lấy lại phải trả ${vnd(buyBackPrice(id))}.`, `Bán lấy ${vnd(r.price)}`,
        () => { apply(g, sellRelic(g.state, id), `Đã bán ${r.name}`); g.refreshShop(); again(0); })),
    });
  }
  for (const id of s.soldRelics) {
    const r = RELICS[id];
    const cost = buyBackPrice(id);
    const i = items.length;
    items.push({
      label: `Chuộc: ${r.name}`, note: vnd(cost), disabled: s.money < cost ? `Thiếu ${vnd(cost - s.money)}` : undefined, detail: r.skill,
      action: () => { apply(g, buyBackRelic(g.state, id), `Đã chuộc ${r.name}`); g.refreshShop(); again(i); },
    });
  }
  return menu(g, { title: 'Quầy', intro: `Tiền: ${vnd(s.money)}`, items }, index);
}

export function desk(g: Game, index = 0): Screen {
  const s = g.state;
  const none = s.items['giay-chu-sa'] < 1;
  return menu(g, {
    title: 'Bàn vẽ bùa', intro: `Giấy vàng, chu sa: ${s.items['giay-chu-sa']} bộ. Mỗi bộ vẽ được 3 lá.`,
    items: TALISMAN_IDS.map((id, i) => {
      const t = TALISMANS[id];
      return {
        label: `Bùa ${t.name.toLowerCase()}`, note: `đang có ${s.talismans[id]}`,
        disabled: t.locked ? 'Chưa học được' : none ? 'Hết giấy, mua ở quầy' : undefined,
        detail: `${t.desc} Tốn ${t.mana} pháp lực khi dùng.`,
        action: () => { apply(g, drawTalismans(g.state, id), `Vẽ xong 3 lá ${t.name.toLowerCase()}`); g.audio.sfx('bua'); g.replace(desk(g, i)); },
      };
    }),
  }, index);
}

export function shelf(g: Game, index = 0): Screen {
  const s = g.state;
  const again = (i: number) => g.replace(shelf(g, i));
  const items: MenuItem[] = [];
  items.push({ label: `Vũ khí: ${ROI_LIEU.name}`, note: `phím ${keyName(g.input.codeOf('attack'))}`, detail: ROI_LIEU.desc, action: () => g.hud.toast('Roi liễu của ông luôn mang theo người.') });
  items.push({
    label: 'Mở túi tà vật', note: `${s.relics.length} món · phím ${keyName(g.input.codeOf('relicBag'))}`,
    detail: 'Món nào trong túi cũng dùng được khi đấu. Chọn ba món hay dùng để gắn phím tắt, hoặc luyện hóa.',
    action: () => g.open(bag(g)),
  });
  s.loadout.items.forEach((cur, slot) => {
    const i = items.length;
    items.push({
      label: `Ô vật phẩm, phím ${slot + 4}`, note: cur ? `${ITEMS[cur].name} ×${s.items[cur]}` : 'Trống', detail: 'E để đổi món khác.',
      action: () => g.open(pickItem(g, slot, () => again(i))),
    });
  });
  return menu(g, { title: 'Kệ tà vật và hành trang', intro: `Cấp ${levelOf(s.tuVi)} · tu vi ${s.tuVi}`, items }, index);
}

function pickItem(g: Game, slot: number, done: () => void): Screen {
  const ids = (Object.keys(ITEMS) as ItemId[]).filter((id) => ITEMS[id].usable);
  const set = (id: ItemId | null) => { apply(g, equip(g.state, 'item', slot, id), 'Đã xếp lại hành trang'); g.close(); done(); };
  return menu(g, {
    title: `Ô vật phẩm, phím ${slot + 4}`,
    items: [
      ...ids.map((id) => ({ label: ITEMS[id].name, note: `đang có ${g.state.items[id]}`, detail: ITEMS[id].desc, action: () => set(id) })),
      { label: 'Để trống', action: () => set(null) },
    ],
  });
}

/* ---------- Bản đồ ---------- */

export function worldMap(g: Game): Screen {
  const root = el('div', 'map');
  const grid = el('div', 'grid');
  grid.append(el('h2', '', 'Bản đồ các vụ tà vật'));
  const side = el('aside');
  root.append(grid, side);
  const cells = CASES.map((c) => {
    const e = el('div', `lamp ${lanternOf(g.state, c)}`);
    e.append(el('i'), el('span', '', `${c.id}. ${c.name}`));
    grid.append(e);
    return e;
  });
  let i = 0;
  const show = () => {
    const c = CASES[i]!;
    cells.forEach((e, k) => e.classList.toggle('on', k === i));
    const lv = levelOf(g.state.tuVi) >= c.level;
    const need = hasNeed(g.state, c);
    const p = progressOf(g.state, c.id);
    side.replaceChildren(
      el('h3', '', c.name), el('p', '', c.place),
      el('p', lv ? 'ok' : 'bad', `Cấp cần: ${c.level} (đang có ${levelOf(g.state.tuVi)})`),
      el('p', need ? 'ok' : 'bad', `Cần mang: ${c.need} (${need ? 'đã có' : 'chưa có'})`),
    );
    if (c.playable) side.append(el('p', '', p.cleared ? 'Đã thu phục. Vào lại để kiếm thêm tiền.' : `Manh mối: ${p.clues.length}/${c.clues.length}`));
    else side.append(el('p', 'bad', 'Chưa mở trong bản này.'));
    side.append(el('p', 'foot', `${c.playable ? 'E vào màn · ' : ''}W A S D chọn · Esc quay lại`));
  };
  show();
  return {
    root,
    handle(input) {
      const go = (a: Action, arrow: string) => input.pressed(a) || input.pressedCode(arrow);
      const d = go('left', 'ArrowLeft') ? -1 : go('right', 'ArrowRight') ? 1 : go('up', 'ArrowUp') ? -5 : go('down', 'ArrowDown') ? 5 : 0;
      if (d) { i = (i + d + CASES.length) % CASES.length; g.audio.sfx('menu'); show(); }
      if (input.pressed('interact') || input.pressed('confirm')) {
        const c = CASES[i]!;
        if (!c.playable) { g.audio.sfx('tu-choi'); g.hud.toast('Vụ này chưa mở trong bản này.', 'bad'); return; }
        g.close();
        g.startCase(c.id);
      } else if (input.pressed('pause') || input.pressed('map')) g.close();
    },
  };
}

/* ---------- Trong màn ---------- */

export function notebook(g: Game, caseId: number, fighting: boolean): Screen {
  const root = el('div', 'panel wide');
  const body = el('div', 'book');
  const left = el('div');
  const right = el('div');
  body.append(left, right);
  root.append(el('h2', '', 'Sổ tay'), body);
  const foot = el('p', 'foot');
  root.append(foot);
  let list: MenuView | null = null;
  const showTreatment = () => {
    list = null;
    const he = HE_LIST.find((h) => h.id === caseById(caseId).he)!;
    const steps = treatment(g.state, caseId).map((s) => {
      const li = el('li');
      li.append(el('b', '', s.title), el('p', '', s.text));
      if (s.have) li.append(el('span', s.short ? 'bad' : 'good', s.have));
      return li;
    });
    const ul = el('ul', 'treat');
    ul.append(...steps);
    right.replaceChildren(el('h3', '', 'Cách trị'), el('p', 'intro', `Hệ: ${he.name}. ${he.hint}`), ul);
    foot.textContent = fighting ? 'Trận đấu KHÔNG dừng · Tab đóng' : 'Tab đóng';
  };
  const draw = (index = 0) => {
    const p = progressOf(g.state, caseId);
    const def = caseById(caseId);
    const ol = el('ol');
    for (const c of def.clues) {
      const li = el('li');
      if (p.clues.includes(c.id)) li.append(el('b', '', `${c.title}. `), document.createTextNode(c.text));
      else { li.className = 'none'; li.textContent = 'Chưa tìm thấy'; }
      ol.append(li);
    }
    left.replaceChildren(el('h3', '', `Manh mối ${p.clues.length}/${def.clues.length}`), ol);
    if (p.identified) { showTreatment(); return; }
    const can = canGuess(g.state, caseId);
    list = new MenuView({
      title: '', foot: '',
      // Dòng đầu chỉ là lời mời, để không hệ nào được chọn sẵn.
      items: [{ label: 'Chọn một hệ', disabled: 'W S để chọn' }, ...HE_LIST.map((h) => ({
        label: h.name, detail: h.hint, disabled: undefined,
        action: () => {
          const now = canGuess(g.state, caseId);
          if (!now.ok) { g.hud.toast(now.reason!, 'bad'); g.audio.sfx('tu-choi'); return; }
          const r = guess(g.state, caseId, h.id);
          g.commit(r.state);
          if (r.correct) { g.audio.sfx('khoa-bong'); g.hud.toast('Đúng rồi. Cách trị đã ghi trong sổ tay.', 'good'); }
          else { g.audio.sfx('hien-hinh'); g.hud.toast('Sai. Nó nổi giận, mạnh hơn trước.', 'bad'); }
          draw(list?.model.index);
        },
      }))],
    }, index);
    const why = el('p', 'intro', can.ok ? 'Nó thuộc hệ nào?' : can.reason!);
    right.replaceChildren(el('h3', '', 'Nhận diện'), why, ...[...list.root.children].slice(1, 3));
    foot.textContent = fighting ? 'Trận đấu KHÔNG dừng · W S chọn · E nhận diện · Tab đóng' : 'W S chọn · E nhận diện · Tab đóng';
  };
  draw();
  return {
    root, pauses: !fighting,
    handle(input) {
      if (input.pressed('bag') || input.pressed('pause')) { g.close(); return; }
      list?.handle(input);
    },
  };
}

export function pauseMenu(g: Game): Screen {
  const items: MenuItem[] = [{ label: 'Chơi tiếp', action: () => g.close() }];
  if (g.mode === 'case') {
    items.push({
      label: 'Rút lui về tiệm', detail: 'Giữ nguyên manh mối. Chỉ mất vật phẩm đã dùng.',
      action: () => g.leaveCase('Bạn đã rút lui. Manh mối vẫn còn trong sổ tay.'),
    });
  }
  items.push(
    { label: 'Phím điều khiển', action: () => g.open(controls(g)) },
    { label: 'Cài đặt', action: () => g.open(settingsMenu(g)) },
    { label: 'Về màn tiêu đề', detail: 'Tiến trình đã được lưu.', action: () => g.startTitle(true) },
  );
  return menu(g, { title: 'Tạm dừng', items });
}

export function resultScreen(g: Game, firstTime: boolean, caseId: number, levels: [number, number], then: () => void): Screen {
  const { reward } = caseById(caseId);
  const lines = firstTime
    ? [`Tà vật: ${RELICS[reward.relic as RelicId].name}`, `Tu vi +${reward.tuVi}`, ...(reward.money ? [`${caseById(caseId).client} trả công: +${vnd(reward.money)}`] : []),
      ...(reward.staff ? [`${STAFF[reward.staff].name} xin theo làm cho tiệm. ${STAFF[reward.staff].skill} Phím ${keyName(g.input.codeOf(Object.keys(STAFF).indexOf(reward.staff) ? 'staff2' : 'staff1'))} khi đấu pháp.`] : []),
      ...(levels[1] > levels[0] ? [`Lên cấp ${levels[1]}. Dương khí, pháp lực, tâm trí đều tăng.`] : []),
      ...(caseById(caseId).after ? ['', caseById(caseId).after!] : []), '',
      'Món này giờ là của tiệm. Nó nằm sẵn trong túi: dùng khi đấu, bán ở quầy, hoặc luyện hóa.']
    : [`Tàn dư đã tan. Tiền công: +${vnd(reward.replayMoney)}`];
  return menu(g, { title: 'Thu phục thành công', intro: lines.join('\n'), items: [{ label: 'Về tiệm', action: then }], onBack: then, foot: 'E về tiệm' });
}

/* ---------- Cài đặt ---------- */

const ACTION_NAMES: Record<Action, string> = {
  up: 'Tiến', down: 'Lùi', left: 'Sang trái', right: 'Sang phải', camLeft: 'Xoay camera trái', camRight: 'Xoay camera phải',
  run: 'Chạy', dodge: 'Né', interact: 'Tương tác', amNhan: 'Âm Nhãn', attack: 'Quất roi liễu', talisman: 'Dùng bùa',
  nextTalisman: 'Đổi bùa', capture: 'Thu phục', target: 'Khóa hoặc thả mục tiêu', relic1: 'Tà vật 1', relic2: 'Tà vật 2', relic3: 'Tà vật 3',
  item1: 'Vật phẩm 1', item2: 'Vật phẩm 2', item3: 'Vật phẩm 3', staff1: 'Nhân viên 1', staff2: 'Nhân viên 2', staff3: 'Nhân viên 3',
  bag: 'Sổ tay', relicBag: 'Túi tà vật', map: 'Bản đồ (ở tiệm)', pause: 'Tạm dừng', confirm: 'Xác nhận',
};

function controls(g: Game): Screen {
  const root = el('div', 'panel wide');
  const dl = el('div', 'keys');
  for (const a of Object.keys(ACTION_NAMES) as Action[]) {
    const row = el('div');
    row.append(el('span', '', ACTION_NAMES[a]), el('b', '', keyName(g.input.codeOf(a))));
    dl.append(row);
  }
  root.append(el('h2', '', 'Phím điều khiển'), dl, el('p', 'foot', 'E hoặc Esc quay lại'));
  return { root, handle(input) { if (['pause', 'interact', 'confirm'].some((a) => input.pressed(a as Action))) g.close(); } };
}

export function settingsMenu(g: Game, index = 0): Screen {
  const s = g.settings;
  const set = (i: number, p: Partial<Settings>) => { g.setSettings({ ...g.settings, ...p }); g.replace(settingsMenu(g, i)); };
  const onOff = (v: boolean) => (v ? 'Bật' : 'Tắt');
  const diff = { de: 'Dễ', thuong: 'Thường', kho: 'Khó' } as const;
  const next = { de: 'thuong', thuong: 'kho', kho: 'de' } as const;
  return menu(g, {
    title: 'Cài đặt',
    items: [
      { label: 'Độ khó', note: diff[s.difficulty], detail: 'Đổi sát thương nhận vào và thời gian báo đòn. Áp dụng từ trận sau.', action: () => set(0, { difficulty: next[s.difficulty] }) },
      { label: 'Hình ảnh', note: s.quality === 'cao' ? 'Cao' : 'Thấp', detail: 'Mức thấp tắt đổ bóng và quầng sáng, hợp máy card tích hợp.', action: () => set(1, { quality: s.quality === 'cao' ? 'thap' : 'cao' }) },
      { label: 'Âm lượng', note: `${Math.round(s.volume * 100)}%`, detail: 'Mỗi lần nhấn tăng 20%, quá 100% thì về 0.', action: () => set(2, { volume: s.volume >= 0.99 ? 0 : Math.min(1, Math.round((s.volume + 0.2) * 5) / 5) }) },
      { label: 'Giảm hù dọa', note: onOff(s.reduceJumpScare), detail: 'Tà vật hiện ra từ từ, tiếng giật mình nhỏ đi một nửa.', action: () => set(3, { reduceJumpScare: !s.reduceJumpScare }) },
      { label: 'Giảm nhấp nháy', note: onOff(s.reduceFlash), detail: 'Bỏ lóe sáng và đèn chập chờn.', action: () => set(4, { reduceFlash: !s.reduceFlash }) },
      { label: 'Đổi phím', action: () => g.open(bindingsMenu(g)) },
      { label: 'Xuất tệp lưu', detail: 'Tải bản lưu về máy để cất hoặc mang sang máy khác.', action: () => download(exportSave(g.state)) },
      { label: 'Nhập tệp lưu', detail: 'Thay bản lưu hiện tại bằng tệp đã xuất.', action: () => upload(g) },
    ],
  }, index);
}

function bindingsMenu(g: Game, index = 0): Screen {
  const acts = (Object.keys(DEFAULT_BINDINGS) as Action[]).filter((a) => !FIXED_ACTIONS.includes(a));
  const back = () => { g.input.onKey = null; g.close(); };
  return menu(g, {
    title: 'Đổi phím', onBack: back, foot: 'E rồi nhấn phím mới · Esc quay lại',
    items: [
      ...acts.map((a, i) => ({
        label: ACTION_NAMES[a], note: keyName(g.input.codeOf(a)),
        action: () => {
          g.hud.toast(`Nhấn phím mới cho: ${ACTION_NAMES[a]} (Esc để thôi)`);
          g.input.onKey = (code) => {
            g.input.onKey = null;
            if (code === 'Escape') { g.hud.toast('Giữ phím cũ'); return true; }
            const r = rebind(g.settings, a, code);
            if (r.ok) { g.setSettings(r.settings); g.hud.toast(`${ACTION_NAMES[a]}: phím ${keyName(code)}`, 'good'); g.replace(bindingsMenu(g, i)); }
            else g.hud.toast(r.conflict ? `Phím ${keyName(code)} đang dùng cho: ${ACTION_NAMES[r.conflict]}` : 'Phím này được giữ riêng cho menu', 'bad');
            return true;
          };
        },
      })),
      { label: 'Trả về mặc định', action: () => { g.setSettings({ ...g.settings, bindings: { ...DEFAULT_SETTINGS.bindings } }); g.replace(bindingsMenu(g, 0)); } },
    ],
  }, index);
}

function download(text: string): void {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = 'tiem-cam-do-ta-vat.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function upload(g: Game): void {
  const f = document.createElement('input');
  f.type = 'file';
  f.accept = 'application/json,.json';
  f.onchange = async () => {
    const file = f.files?.[0];
    if (!file) return;
    const s = importSave(await file.text());
    if (!s) { g.hud.toast('Tệp này không phải bản lưu của game.', 'bad'); return; }
    g.open(confirm(g, 'Dùng bản lưu này?', `Cấp ${levelOf(s.tuVi)}, tiền ${vnd(s.money)}, đêm ${s.night}. Bản lưu hiện tại sẽ bị thay.`, 'Thay bản lưu', () => { g.commit(s); g.startShop(); }));
  };
  f.click();
}

/* ---------- Vụ 19, 20 và đoạn kết ---------- */

export const INTRO_HONG_NGOC = [
  { who: 'Từ Bắc', say: 'Xin chào. Tôi là Từ Bắc, phó hội trưởng Linh Ẩn hiệp hội. Nghe nói tiệm này chỉ nhận hung vật, tôi mang tới một cái hơi lớn: mười sáu tầng.' },
  { who: 'Lục Phi', say: 'Hồng Ngọc đại hạ. Cháy năm nào ấy nhỉ?' },
  { who: 'Từ Bắc', say: 'Mười tám năm trước, đúng đêm mai. Tầng bốn đám cưới, tầng mười bốn đám tang. Hội tôi tuyển người, đề thi chỉ một câu: ở trong đó tới sáng.' },
  { who: 'Hổ Tử', say: 'Có lương không? Có cơm không?' },
  { who: 'Từ Bắc', say: 'Có. Ai về được thì có. Kinh Kiếm với sư Khổ Đăng cũng ghi tên rồi. Mời cậu ký vào đây.' },
];

export const KET_CHUYEN = [
  { who: 'Từ Bắc', say: 'Thẻ hội viên của mọi người. Từ hôm nay cậu tra được kho hồ sơ của hội, kể cả hồ sơ những người mất tích.' },
  { who: 'Lục Phi', say: 'Trong đó có ông nội tôi.' },
  { who: 'Từ Bắc', say: 'Có một trang. Trước khi mất tích, ông ấy tới Hồng Ngọc một lần, rồi hỏi đường đi Côn Luân Thai. Hội khuyên đừng đi. Ông ấy cảm ơn, rồi đi.' },
  { who: 'Lục Phi', say: 'Người khuyên ông là ai?' },
  { who: 'Từ Bắc', say: 'Hồ sơ không ghi. Muộn rồi, tôi về đây. Cậu ngủ sớm đi.' },
  { who: 'Hổ Tử', say: 'Người đâu mà tử tế. Ơ, sao cậu cứ nhìn tay anh ta thế?' },
  { who: 'Lục Phi', say: 'Trong sổ của ông có một dòng không phải chữ ông. Nét nào cũng ngả ngược. Người viết thuận tay trái.' },
];

export const INTRO_LINH_CHI = [
  { who: 'Đổng thần bà', say: 'Lão Giả đuổi tôi sang đây. Tôi xem gạo cho người ta ba mươi năm, đêm qua nắm gạo rơi xuống chiếu, hạt nào cũng đựng đứng.' },
  { who: 'Lục Phi', say: 'Bà hỏi gạo chuyện của ai?' },
  { who: 'Đổng thần bà', say: 'Con trai một nhà họ hàng, mới hai mươi. Đi chơi núi Vọng Vân về là khát, uống cạn cả lu mà môi vẫn nứt. Sáng qua người ta liệm nó, người nhẹ như bó rơm.' },
  { who: 'Hổ Tử', say: 'Nó ăn uống gì trên núi?' },
  { who: 'Đổng thần bà', say: 'Một lát thịt. Quán chủ Linh Vân quán mời, bảo ăn vào trẻ mãi. Tôi lên hỏi thì ông ta cười. Tôi nhớ mặt ông ta từ hồi tôi còn con gái, cậu ạ.' },
];

export const INTRO_UYEN_UONG = [
  { who: 'Hồ Tú Anh', say: 'Ở đây có nhận giày không? Chồng tôi xỏ thử một lần, giờ hai chân anh ấy co lại, không duỗi ra được nữa.' },
  { who: 'Lục Phi', say: 'Đôi giày đỏ, mỗi chiếc thêu một con chim. Ai đưa cho nhà cô?' },
  { who: 'Hồ Tú Anh', say: 'Chú tư bán, rẻ lắm. Đêm nó tự đi ra trường cũ của thôn, sáng lại nằm ngay ngắn trước giường. Tôi đốt ba lần rồi.' },
  { who: 'Hổ Tử', say: 'Giày nữ mà chồng cô cũng xỏ à?' },
  { who: 'Hồ Tú Anh', say: 'Một chiếc nhỏ, một chiếc to. Tôi cứ tưởng thợ đóng nhầm.' },
];

export const INTRO_TINH_SAT = [
  { who: 'Giả Bán Tiên', say: 'Cậu Lục, lần này không xem quẻ, tôi nhờ cậu thật. Con vẹt tôi mua về cứ gọi tôi là ông nội.' },
  { who: 'Hổ Tử', say: 'Thế là nó lễ phép đấy.' },
  { who: 'Giả Bán Tiên', say: 'Đêm nào nó cũng gọi, rồi bảo tôi chạy đi. Tôi hỏi người bán, bảo bắt được trong công viên Tây Sơn, chỗ đóng cửa năm năm nay.' },
  { who: 'Lương ca', say: 'Bảy tờ tìm người trong ngăn kéo cũ của tôi đều khoanh quanh công viên đó. Năm nào cũng một tờ, sau Thanh Minh.' },
  { who: 'Lục Phi', say: 'Xách cả lồng theo. Ở đó chỉ có con vẹt là từng thấy mặt nó.' },
];

export const INTRO_BAT_LONG = [
  { who: 'Hạ Vân Tùng', say: 'Tôi sưu tầm đồ cổ bốn mươi năm, giờ đi tìm một khúc gỗ. Người ta gọi là long tức tiếp cốt mộc, nối được xương đã lìa.' },
  { who: 'Lục Phi', say: 'Tay ông còn đủ cả hai.' },
  { who: 'Hạ Vân Tùng', say: 'Không phải cho tôi. Có người mất một cánh tay vì kéo tôi ra khỏi hang. Hai mươi năm rồi, tôi chưa dám nhìn cái ống tay áo ấy.' },
  { who: 'Kinh Kiếm', say: 'Núi đó tên Bát Long, sư phụ tôi dặn đừng lên. Dân dưới chân núi thờ Long Vương, mà lễ vật cứ sáng ra là mất đầu.' },
  { who: 'Lục Phi', say: 'Thờ thứ gì mà nó ăn đầu trước thì không phải rồng. Mang thêm nước uống, đừng dùng nước suối.' },
];

export const INTRO_NGU_QUY = [
  { who: 'Hoàng Mao', say: 'Anh Lục, anh xem hộ em cái lưng... à không, em kể thôi. Em xăm hình năm con quỷ khiêng quan tài, xăm xong là nhặt được tiền.' },
  { who: 'Hổ Tử', say: 'Có chuyện tốt thế à?' },
  { who: 'Hoàng Mao', say: 'Nhặt càng nhiều thì vai càng nặng. Chị em bắt đi xóa, máy vừa chạm vào thì trượt, cháy mất năm con nhỏ. Đêm đó em nghe tiếng nắp gỗ cọ ngay sau gáy.' },
  { who: 'Lục Phi', say: 'Người xăm hỏi giờ sinh của cậu trước hay hỏi kiểu hình trước?' },
  { who: 'Hoàng Mao', say: 'Giờ sinh. Em bảo rằm tháng bảy, ông ấy cười, xăm không lấy tiền.' },
];

export const INTRO_MIEU_SAT = [
  { who: 'Mẹ Hổ Tử', say: 'Hổ Tử! Bố mày sốt nằm trên trạm xá, mẹ cũng vừa dậy được. Nước giếng thôn uống vào ai cũng gục.' },
  { who: 'Hổ Tử', say: 'Mẹ ngồi xuống đã. Ba tháng không mưa thật à?' },
  { who: 'Mẹ Hổ Tử', say: 'Có ông đạo sĩ bảo tại mộ bà cụ nhà lão Căn, cả thôn kéo ra đào lên đốt. Đốt xong vẫn nắng. Giờ gà vịt chết hết, vợ lão ấy cũng mất tích.' },
  { who: 'Lục Phi', say: 'Trong thôn có nhà nào nuôi mèo không bác?' },
  { who: 'Mẹ Hổ Tử', say: 'Bà cụ ấy có một con tam thể, quấn chủ lắm. Hôm đốt mộ nó ngồi trên tường nhìn, không kêu tiếng nào. Hôm sau chẳng ai thấy nó nữa.' },
];

export const INTRO_SAU_MUA = [
  { who: 'Lão Căn', say: 'Mưa ba trận rồi cậu ạ. Tôi dựng lại mộ cho mẹ tôi, bên cạnh có thêm một nấm nhỏ. Tôi đặt hai cái bát.' },
  { who: 'Hổ Tử', say: 'Bát của mèo bác nhớ bỏ thêm ít cá.' },
  { who: 'Lão Căn', say: 'Có. Còn ông đạo sĩ chỉ mộ, tôi nhớ ra một chuyện. Ông ta viết bùa bằng tay trái.' },
  { who: 'Lục Phi', say: 'Lần thứ ba.' },
];

export const INTRO_BINH_NU = [
  { who: 'Mặc đại sư', say: 'Cậu là chủ tiệm này? Tôi làm đồ gỗ cho giới cậu bốn mươi năm, chưa từng phải đi cầm thứ gì. Hôm nay tôi tới nhờ.' },
  { who: 'Lục Phi', say: 'Đại sư ngồi xuống đã. Chuyện của ai?' },
  { who: 'Mặc đại sư', say: 'Thằng Xỏa nhà bên. Bốn mươi tuổi mà như trẻ lên sáu, bố mẹ nó gửi lại cho tôi. Tháng trước nó vớt ngoài sông về một cái bình sứ, từ đó đêm nào cũng dậy lau nhà nấu canh, sáng ra không nhớ gì.' },
  { who: 'Hổ Tử', say: 'Có người dọn nhà hộ thì sướng quá còn gì.' },
  { who: 'Mặc đại sư', say: 'Nó gầy mất mười cân. Còn trong bình, tôi nghe có người hát ru nó.' },
];

export const INTRO_BACH_PHAT = [
  { who: 'Trương Mặc Lân', say: 'Chào anh, tôi là Trương Mặc Lân, bên hiệp hội của anh Từ Bắc. Tiệm mình... có gì ăn được không ạ? Tôi đi bộ từ bến xe.' },
  { who: 'Hổ Tử', say: 'Còn nửa nồi cháo. Đạo sĩ gì mà nhìn tội thế.' },
  { who: 'Trương Mặc Lân', say: 'Có xưởng may ở thị trấn Thái Bình, hai anh em bảo vệ mất tích. Bố họ bán cả nhà mới góp đủ tiền công, anh Từ Bắc không lấy, bảo coi như làm phúc.' },
  { who: 'Lục Phi', say: 'Trong xưởng có gì lạ?' },
  { who: 'Trương Mặc Lân', say: 'Tơ. Tơ vàng, giăng từ mái xuống. Tôi lấy kéo cắt thử, gãy kéo.' },
];

export const INTRO_KIM_THIEM = [
  { who: 'Lại tiên sinh', say: 'Cậu chủ, tôi hỏi khó nói quá. Nhà tôi hai vợ chồng, cùng có bầu.' },
  { who: 'Hổ Tử', say: 'Cùng... ai với ai cơ?' },
  { who: 'Lại tiên sinh', say: 'Tôi với bà ấy. Bụng trương lên cùng một đêm, sau khi uống hết vò rượu cóc cầu con. Đặt tay lên thì nó kêu ộp.' },
  { who: 'Lục Phi', say: 'Trong đàn cóc có con nào khác những con kia không?' },
  { who: 'Lại tiên sinh', say: 'Con cuối. Da vàng ươm, bắt ở đầm sen dưới cầu treo kiếm. Người bán bảo nó trả giá với ông ta mất cả buổi, tôi cứ tưởng ông ta nói đùa.' },
];

export const INTRO_YEM_THANG = [
  { who: 'Lâm Hàn', say: 'Tiệm còn mở không? Tôi muốn cầm cái túi thơm này. Không cần nhiều, đủ mua thuốc bôi ngứa thôi.' },
  { who: 'Hổ Tử', say: 'Ba giờ sáng rồi anh ơi. Mà sao anh đeo găng tay?' },
  { who: 'Lâm Hàn', say: 'Tay tôi xấu lắm. Tôi về nhà mấy hôm nay, gọi mà không ai thưa. Thằng Thần thì cứ nhìn tôi rồi khóc.' },
  { who: 'Lục Phi', say: 'Anh nhớ lần cuối mình ăn cơm là hôm nào không?' },
  { who: 'Lâm Hàn', say: '... Không. Hình như trước hôm mọi người treo khăn trắng.' },
  { who: 'Lục Phi', say: 'Anh giữ lấy cái túi. Sáng mai tôi tới nhà anh.' },
];

export const INTRO_SO_GIO_SINH = [
  { who: 'Trương Sơn', say: 'Anh còn nhớ tôi không? Người rửa kim ở tiệm xăm. Tôi tìm được cái này dưới ngăn tủ của thầy tôi.' },
  { who: 'Lục Phi', say: 'Một cuốn sổ ghi giờ sinh.' },
  { who: 'Trương Sơn', say: 'Hơn trăm người, ai cũng sinh rằm tháng bảy. Có tên thằng Hoàng Mao. Có cô thợ may ở Thái Bình, có một anh họ Lâm.' },
  { who: 'Hổ Tử', say: 'Cậu chủ, trang cuối này... là tên cậu.' },
  { who: 'Lục Phi', say: 'Ừ. Chữ nghiêng về bên phải. Người viết thuận tay trái.' },
];

export const INTRO_PHUNG_TANG = [
  { who: 'Từ Bắc', say: 'Đây là bác Quan. Nhà bác có gián, thuê diệt bốn lần rồi, lần nào sáng ra cũng nhiều hơn tối.' },
  { who: 'Lão Quan', say: 'Gián thì tôi chịu được. Nhưng con dâu tôi ngủ ở phòng khách, đêm nào cũng nghe có người khóc mướn trong tường.' },
  { who: 'Hổ Tử', say: 'Khóc mướn là khóc sao bác?' },
  { who: 'Lão Quan', say: 'Khóc to, khóc đều, mà không có nước mắt. Tôi đi đưa đám nhiều, tôi nghe là biết.' },
  { who: 'Lục Phi', say: 'Nhà mua lại phải không? Bác nhớ xem mặt bằng nhà có chỗ nào không vuông.' },
  { who: 'Lão Quan', say: 'Sao cậu biết? Kê cái tủ vào vách đông thì vừa, kê vách tây thì thừa ra cả gang.' },
];

export const INTRO_XE_MA = [
  { who: 'Lão Dịch', say: 'Lục chưởng quỹ, tôi bán đồ cổ ba mươi năm, chưa cầu ai bao giờ. Hôm nay tôi cầu cậu.' },
  { who: 'Lục Phi', say: 'Bác ngồi đã. Món gì?' },
  { who: 'Lão Dịch', say: 'Không phải món đồ, là cái xe. Con rể tôi mua rẻ được một chiếc xe sang. Bảy hôm nay nó ngủ luôn ngoài xe, gọi về ăn cơm nó nhìn con gái tôi như người lạ.' },
  { who: 'Hổ Tử', say: 'Hay là anh ta mê xe thật?' },
  { who: 'Lão Dịch', say: 'Tối qua cái xe tự nổ máy, đuổi theo ông hàng xóm. Trên ghế lái, thằng Phong ngủ say.' },
  { who: 'Lục Phi', say: 'Đêm nay cháu tới. Bác dặn cả nhà đừng ai nói xấu cái xe.' },
];

export const INTRO_PHUNG_BA = [
  { who: 'Trương Mặc Lân', say: 'Tôi cần người. Dưới chân núi có nhà họ Tôn, cô con gái bảy hôm nay cứ xẩm tối là ngủ, cả nhà ngủ theo, đến gà cũng ngủ.' },
  { who: 'Lục Phi', say: 'Có ai mang lễ tới nhà cô ấy không?' },
  { who: 'Trương Mặc Lân', say: 'Một bà mối áo đỏ, họ Phùng. Bà ấy hỏi cưới, nhà gái từ chối. Hôm sau trước cửa có một tráp nữ trang.' },
  { who: 'Hổ Tử', say: 'Thằng Nhị Đản đầu xóm em cũng vừa nhặt được một tráp nữ trang đây này!' },
  { who: 'Lục Phi', say: 'Bảo nó đừng tiêu. Chú rể là người thế nào, anh hỏi chưa?' },
  { who: 'Trương Mặc Lân', say: 'Hỏi rồi. Mất năm ngoái.' },
];

export const INTRO_LAO_CHUOT = [
  { who: 'Tôn Mạch', say: 'Tiệm này nhận đồ tà vật đúng không? Tôi cầm cái này: thiệp cưới của tôi, tôi không gửi, tôi cũng không cưới.' },
  { who: 'Hổ Tử', say: 'Góc thiệp sao lởm chởm thế? Chuột gặm hả cô?' },
  { who: 'Tôn Mạch', say: 'Chú rể gặm. Nó bảo bà Phùng nợ nó một cô dâu, bà Phùng không còn thì nó tới đòi tôi. Trăng tròn này kiệu tới cửa.' },
  { who: 'Lục Phi', say: 'Cứ để kiệu tới. Trong kiệu ngồi ai thì mình chọn.' },
  { who: 'Tôn Mạch', say: 'Tôi đánh được, nhưng tôi không mặc váy.' },
  { who: 'Hổ Tử', say: 'Hai người nhìn tôi làm gì? Không. Không đời nào.' },
];

export const INTRO_MUI_THOI = [
  { who: 'Từ Bắc', say: 'Cậu Phi, tôi có thằng bạn mắc chứng lạ. Cả tháng nay nó mê mùi thối. Tất chưa giặt nó giữ như giữ vàng.' },
  { who: 'Hổ Tử', say: 'Hôm ở phủ chuột về, cả đoạn đường cũng thối kinh khủng. Lại còn có ai rải đinh.' },
  { who: 'Lục Phi', say: 'Mắt vàng, mùi hôi. Không phải họ nhà chuột, là họ nhà chồn. Chúng theo mình từ hôm đó.' },
  { who: 'Trương Mặc Lân', say: 'Sư phụ tôi nghe tên bà Phùng thì im cả buổi. Sau Ngũ Hành Quán có một ngôi miếu, từ nhỏ tôi đã bị cấm bén mảng.' },
  { who: 'Lục Phi', say: 'Người đặt hàng bà ấy cần một cây đèn, một chiếc xe, một bức tường. Từng món thì không ra gì. Ghép lại thì giống như đang chuẩn bị một đám cưới lớn.' },
];

export const INTRO_CON_TIEP = [
  { who: 'Giả Bán Tiên', say: 'Tôi đặt tên cho con vẹt rồi, gọi là Ồn. Nó hết bảo tôi chạy, giờ chỉ đòi kê.' },
  { who: 'Lục Phi', say: 'Cái lọ dưới giếng, đáy có dấu triện. Người quét rác ấy không tự làm ra được thứ này.' },
  { who: 'Giả Bán Tiên', say: 'Đưa tôi xem. Nét khắc ngả ngược thế này, người khắc thuận tay trái.' },
  { who: 'Lục Phi', say: 'Ừ. Lần thứ hai tôi thấy nét chữ đó.' },
];

export const HET_PHAN_MOT: [string, string] = ['Hết phần một', 'Hai mươi món hung vật đã nằm yên trên kệ. Tấm thẻ hội viên đặt cạnh cuốn sổ của ông nội, dưới cùng một ngọn đèn.\nLục Phi gập sổ lại, để dấu ở trang có dòng chữ lạ. Ngoài cửa trời gần sáng. Có người vừa đi ngang, dừng một lát trước tấm biển Tiệm Cầm Đồ Tà Vật, rồi đi tiếp.\n\nCảm ơn bạn đã giữ tiệm tới đêm này. Bạn vẫn có thể chọn lại vụ cũ ở tranh cuộn.'];

Object.assign(TO_GIA, {
  'trieu-phuong-xuan': [
    { who: 'Triệu Phượng Xuân', say: 'Nhà tôi giữ núi ba đời, chưa đời nào bước qua tấm bia này. Ban ngày bên kia chỉ toàn cây. Cây mà không có chim.' },
    { who: 'Lục Phi', say: 'Đêm nay có miếu. Thầy thuốc họ Hạ bị đánh ở chỗ nào?' },
    { who: 'Triệu Phượng Xuân', say: 'Ngay gốc cây treo áo. Cái áo là tôi treo, cho thứ kia vồ nhầm. Nó mù, chỉ nghe hơi thở. Gặp nó thì đứng yên mà nín, đừng có chạy.' },
    { who: 'Lục Phi', say: 'Còn cái củ vừa chạy ngang chân tôi?' },
    { who: 'Triệu Phượng Xuân', say: 'Nhân sâm đấy. Kệ nó, nó nhát hơn cậu.' },
  ],
  'duong-thi-nu': [
    { who: 'Dưỡng thi nữ', say: 'Miếu này không cho ra bằng lối đã vào. Muốn đi thì phải tạ lỗi với ngài. Chắp tay, lạy, rồi lùi một bước. Ta xướng, cậu làm theo.' },
    { who: 'Lục Phi', say: 'Em gái cô không lạy à?' },
    { who: 'Dưỡng thi nữ', say: 'Em ta không khỏe. Nó không nói được.' },
    { who: 'Lục Phi', say: 'Chiếu mòn hai vệt gót. Bao nhiêu người đã lùi theo lời cô, rồi lùi đi đâu?' },
    { who: 'Dưỡng thi nữ', say: 'Cậu nhìn nến cho kỹ, đừng nhìn ta.' },
  ],
  'ho-tu-mieu': [
    { who: 'Hổ Tử', say: 'Tôi khắc dấu trên cây ba lần, quay lại thì cây lành cả ba. Cây gì mà da đẹp hơn da tôi.' },
    { who: 'Lục Phi', say: 'Cây táo bên kia trúng sét, đẽo lấy cái dùi đi. Đồ gỗ ấy đóng được vào đá.' },
    { who: 'Hổ Tử', say: 'Còn nấm cho ông Giả thì mọc trên nắp quan tài. Tôi cạy hay cậu cạy?' },
    { who: 'Lục Phi', say: 'Tôi. Cậu đứng xa ra, thở nhỏ thôi.' },
  ],
  'tu-bac': [
    { who: 'Từ Bắc', say: 'Đề thi không đổi: còn người đứng trong sảnh lúc mặt trời lên là đạt. Tôi chờ ở đây ghi biên bản.' },
    { who: 'Lục Phi', say: 'Anh không vào à?' },
    { who: 'Từ Bắc', say: 'Tôi vào rồi, mười năm trước. Đừng trả lời khi nó hỏi. Người nào lên tiếng thì cháy trước.' },
    { who: 'Lục Phi', say: 'Bà cụ kia là ai?' },
    { who: 'Từ Bắc', say: 'Người nhà của đám tầng mười bốn. Bà ấy đốt tiền suốt, chỉ chừa lại một xấp. Xin tử tế thì bà ấy cho.' },
  ],
  'ho-tu-cua': [
    { who: 'Hổ Tử', say: 'Khách ngồi đầy hai bên mà không ai động đũa. Cỗ cưới gì buồn thế.' },
    { who: 'Lục Phi', say: 'Đừng ngồi vào bàn. Đừng ăn. Đừng đọc tên sau lưng họ.' },
    { who: 'Hổ Tử', say: 'Tôi đọc mất rồi. May là không biết chữ nào phức tạp.' },
  ],
  'kinh-kiem-cua': [
    { who: 'Kinh Kiếm', say: 'Cửa này là lối ra duy nhất. Lửa mà tràn qua thì cả tòa nhà cháy lại từ đầu, chúng ta cháy cùng.' },
    { who: 'Lục Phi', say: 'Bốn người giữ bốn lối. Lửa đỏ để tôi mở ô, lửa trắng thì trả tiền cho người ta đi.' },
    { who: 'Kinh Kiếm', say: 'Chiếc ô ấy là đồ âm, nan không chịu nóng lâu. Đừng mở sớm.' },
  ],
  'thiet-thinh-lan': [
    { who: 'Thiết Thịnh Lan', say: 'Thiết Thịnh Lan, dùng chùy. Ma tầng dưới tôi đập hết hai con, con thứ ba nó hai đầu, tính là hai điểm nhé.' },
    { who: 'Lục Phi', say: 'Con ở đây đập không chết. Chỉ cầm cự tới sáng.' },
    { who: 'Thiết Thịnh Lan', say: 'Cầm cự thì tôi giỏi. Tôi bán bánh bao ca đêm sáu năm.' },
  ],
  'kho-dang-cua': [
    { who: 'Khổ Đăng', say: 'A di đà phật. Bần tăng tụng kinh siêu độ cho đám tang, đám cưới bảo xúi quẩy. Tụng kinh chúc phúc thì đám tang khóc.' },
    { who: 'Lục Phi', say: 'Vậy đại sư giữ cửa thôi. Xong việc tụng cho cả hai.' },
  ],
});

Object.assign(TO_GIA, {
  'dong-than-ba': [
    { who: 'Đổng thần bà', say: 'Tôi không bước vào hậu điện đâu. Vừa tới cổng, gạo trong túi đã mốc hết.' },
    { who: 'Lục Phi', say: 'Quán chủ mời thịt thì bà nói sao?' },
    { who: 'Đổng thần bà', say: 'Tôi bảo tôi ăn chay. Ông ta nhìn cổ tôi mà nuốt nước bọt. Cậu nhớ, có khát mấy cũng đừng uống nước ở đây.' },
  ],
  'tieu-luc': [
    { who: 'Tiểu Lục', say: 'Khách ăn cơm chay ạ? Muối trắng ở trên bàn. Lọ nhỏ kia không phải muối đâu, đừng nêm vào canh.' },
    { who: 'Lục Phi', say: 'Vậy nó là gì?' },
    { who: 'Tiểu Lục', say: 'Là thầy của con. Thầy thật. Con tìm hai năm mới thấy.' },
    { who: 'Lục Phi', say: 'Con thịt kia sợ thứ này?' },
    { who: 'Tiểu Lục', say: 'Dao nguội cắt nó không đứt đâu, phải hơ cho đỏ. Con thấy ông ta làm vậy, đêm nào cũng làm.' },
  ],
  'quan-chu': [
    { who: 'Quán chủ', say: 'Đường núi xa, mời khách uống nước. Quán nhỏ chỉ có nước là quý.' },
    { who: 'Lục Phi', say: 'Ông trông trẻ hơn bức tranh kia.' },
    { who: 'Quán chủ', say: 'Tu hành thanh đạm, tâm không vướng bận thì người lâu già. Khách nếm một lát thịt nhé, loại này không phải sát sinh.' },
    { who: 'Lục Phi', say: 'Học trò của ông đâu hết rồi?' },
    { who: 'Quán chủ', say: 'Xuống núi cả rồi. Bọn trẻ bây giờ chẳng đứa nào chịu ở lâu.' },
  ],
  'ho-tu-anh': [
    { who: 'Hồ Tú Anh', say: 'Tôi mang rổ may ra đây, lỡ cần khâu cần cắt gì. Kéo của bà thợ già cho, bà bảo kéo cũ thì ma sợ.' },
    { who: 'Lục Phi', say: 'Trong thôn có ai kể về trường này không?' },
    { who: 'Hồ Tú Anh', say: 'Họ bảo có cô vợ nhà nọ trốn theo thầy giáo. Mà lạ, hỏi trốn đi đâu thì ai cũng nhìn ra ngôi mộ kia.' },
  ],
  'huu-lai': [
    { who: 'Hoàng Hữu Lai', say: 'Chân tôi không đau, chỉ co. Như có người ngồi trong đó, ngồi bó gối.' },
    { who: 'Lục Phi', say: 'Lúc xỏ giày anh nghe thấy gì?' },
    { who: 'Hoàng Hữu Lai', say: 'Tiếng phụ nữ hát, giọng vùng khác, tôi không hiểu lời. Hát hay lắm. Hát xong thì có người đàn ông hát theo.' },
  ],
  'hoang-lao-tu': [
    { who: 'Hoàng lão tứ', say: 'Tôi nhặt được! Giày nằm chềnh ềnh ra đấy, không ai lấy thì tôi lấy.' },
    { who: 'Lục Phi', say: 'Móng tay ông còn đất vàng. Đất ở đây màu đen, chỉ dưới mộ mới vàng.' },
    { who: 'Hoàng lão tứ', say: 'Thì... tảng đá nứt sẵn một góc. Tôi chỉ thò tay vào thôi.' },
    { who: 'Lục Phi', say: 'Ông thò tay vào đúng chỗ người ta bị nhốt. Đứng yên đây, đừng đi theo tiếng hát.' },
  ],
});
Object.assign(TO_GIA, {
  'ha-van-tung': [
    { who: 'Hạ Vân Tùng', say: 'Nhiều vàng thế kia mà tôi chẳng thấy mừng. Hồi trẻ tôi mà thấy, chắc tôi đã chạy vào rồi.' },
    { who: 'Lục Phi', say: 'Ông đứng yên ở cửa động. Thứ gì ông muốn nhất thì đó là thứ nó bày ra cho ông xem.' },
    { who: 'Hạ Vân Tùng', say: 'Vậy khúc gỗ tôi thấy sau tảng đá... cũng là xương à?' },
  ],
  'chu-tan': [
    { who: 'Lục Phi', say: 'Chú dẫn đường nhiều đoàn lên đây rồi, có đoàn nào xuống không?' },
    { who: 'Chú Tần', say: '...' },
    { who: 'Lục Phi', say: 'Mai rùa của chú rơi ở góc kia, mốc hai mươi năm rồi.' },
    { who: 'Chú Tần', say: 'Đừng nhìn vào mặt nó. Đánh sau lưng. Tôi chỉ nói được chừng này thôi.' },
  ],
  'hoang-mao': [
    { who: 'Hoàng Mao', say: 'Đứng trong này vai em nặng gấp đôi. Mấy tờ hình trên tường nó xoay đầu theo em, anh có thấy không?' },
    { who: 'Lục Phi', say: 'Lát nữa đứng sát chị cậu. Có ai gọi tên thì đừng quay lại.' },
    { who: 'Hoàng Mao', say: 'Vâng. Em trả lại tiền hết rồi, còn thiếu đúng một bát mì.' },
  ],
  'chi-hoang-mao': [
    { who: 'Chị Hoàng Mao', say: 'Bố mẹ mất sớm, tôi nuôi nó bằng gánh rau. Nó xăm hình ấy vì muốn tôi khỏi phải dậy từ ba giờ sáng.' },
    { who: 'Lục Phi', say: 'Hình đó không cho tiền ai cả. Nó cho vay.' },
    { who: 'Chị Hoàng Mao', say: 'Vậy bắt đòi tôi cũng được. Vai tôi quen gánh rồi.' },
  ],
  'tho-xam': [
    { who: 'Thợ xăm', say: 'Khách xem hình nào thì hình ấy chọn khách. Cậu sinh giờ nào? Tôi hỏi cho vui thôi.' },
    { who: 'Lục Phi', say: 'Hai tháng trước có người tới tiệm tôi lấy trộm một khúc gỗ. Người đó cũng nuôi quạ.' },
    { who: 'Thợ xăm', say: 'Quạ thì con nào chẳng đen. Mời cậu ra sau, ghế còn trống, chỗ khiêng thứ sáu cũng còn trống.' },
  ],
  'truong-son': [
    { who: 'Trương Sơn', say: 'Tôi chỉ học việc, rửa kim với quét nhà. Mực chu sa thầy cấm đụng vào, bảo thứ đó làm hỏng hình.' },
    { who: 'Lục Phi', say: 'Hỏng hình thế nào?' },
    { who: 'Trương Sơn', say: 'Đi lại một lần thì con quỷ trong hình không nhúc nhích được nữa. Tôi nói xong rồi đấy, anh coi như chưa gặp tôi.' },
  ],
  'lao-can': [
    { who: 'Lão Căn', say: 'Đêm nào nó cũng chạy trên đầu tôi. Có chum nước thì nó không xuống, tôi ngủ ngồi giữa hai cái chum bảy hôm nay.' },
    { who: 'Lục Phi', say: 'Mẹ bác ở chái bếp mấy năm?' },
    { who: 'Lão Căn', say: 'Sáu năm. Vợ tôi bảo thế, tôi thì... tôi không nói gì cả.' },
    { who: 'Lục Phi', say: 'Con mèo nó nhớ đúng chỗ bác không nói gì ấy. Lát nữa bác vào nhà với tôi, đừng trốn nữa.' },
  ],
  'me-ho-tu': [
    { who: 'Mẹ Hổ Tử', say: 'Cậu là cậu chủ của thằng Hổ à? Nó viết thư kể cậu gầy, hóa ra gầy thật. Xong việc ở lại ăn cơm.' },
    { who: 'Lục Phi', say: 'Bà cụ nhà bên ngày trước cho mèo uống nước bằng gì hả bác?' },
    { who: 'Mẹ Hổ Tử', say: 'Cái gáo dừa treo ở chái bếp. Bà gõ gáo vào chum hai tiếng là nó chạy về, dù đang ở đâu.' },
  ],
});
Object.assign(TO_GIA, {
  'dai-xoa': [
    { who: 'Đại Xỏa', say: 'Suỵt! Bạn tôi đang ngủ. Bạn tôi hát hay lắm, chỉ có điều bạn ấy không có chân.' },
    { who: 'Lục Phi', say: 'Bạn anh xin anh cái gì chưa?' },
    { who: 'Đại Xỏa', say: 'Xin cá. Tôi đi câu cho bạn ấy, cắn ngón tay một cái là cá bơi tới đầy. Bạn ấy bảo đủ cá rồi sẽ đứng dậy nhảy cho tôi xem.' },
    { who: 'Lục Phi', say: 'Lát nữa anh có buồn ngủ thì cứ ngủ. Đừng bưng gì cho ai nhé.' },
  ],
  'mac-dai-su': [
    { who: 'Mặc đại sư', say: 'Thanh kiếm gỗ đào trên bàn mộc, cậu cầm lấy. Gỗ cây trước sân nhà nó, tôi đẽo ba đêm.' },
    { who: 'Lục Phi', say: 'Ông gặp thứ này bao giờ chưa?' },
    { who: 'Mặc đại sư', say: 'Nghe kể thôi. Ngày xưa có gánh xiếc bỏ con bé vào bình từ lúc nhỏ, lớn lên chỉ thò được cái đầu ra hát cho người ta xem. Nó đi nhặt xương là để lắp lại chân tay.' },
    { who: 'Lục Phi', say: 'Nhìn vào mắt cô ấy thì sao?' },
    { who: 'Mặc đại sư', say: 'Thì cậu cũng muốn đi câu cá cho nó. Nó mở mắt là quay mặt đi ngay.' },
  ],
  'truong-mac-lan': [
    { who: 'Trương Mặc Lân', say: 'Anh có mang gì ăn không? À, tôi hỏi cho đỡ sợ thôi. Sư phụ bảo lúc sợ cứ nghĩ tới bánh bao.' },
    { who: 'Lục Phi', say: 'Con nhện này đánh thế nào?' },
    { who: 'Trương Mặc Lân', say: 'Tơ nó nhổ ra cứ nằm đó, giẫm vào là dính. Lửa nến thì cháy sạch. Còn muốn trói được nó thì phải là sợi dây của chính cô ấy, treo ở góc sân kia.' },
    { who: 'Lục Phi', say: 'Quấn mấy vòng?' },
    { who: 'Trương Mặc Lân', say: 'Ba. Chạy một chiều thôi, quay đầu lại là dây tuột hết.' },
  ],
  'lao-chu': [
    { who: 'Lão Chu', say: 'Đại Trụ với Tiểu Trụ nhà tôi gác cổng này. Đêm ấy chúng nó gọi về, bảo thấy cô Hương ngồi may trong kho.' },
    { who: 'Lục Phi', say: 'Cô Hương mất bao lâu rồi?' },
    { who: 'Lão Chu', say: 'Ông chủ bảo cô ấy bỏ về quê. Nhưng tôi quét kho, thấy sợi dây với chiếc giày. Tôi sợ mất việc, tôi không nói với ai.' },
    { who: 'Lão Chu', say: 'Giá mà tôi nói.' },
  ],
  'lai-tien-sinh': [
    { who: 'Lại tiên sinh', say: 'Tôi mua bán cả đời, chưa thấy ai ép giá ác như con cóc ấy. Nó kêu một tiếng, tôi mừng hụt ba bận.' },
    { who: 'Lục Phi', say: 'Lúc nào thì nó ưng thật?' },
    { who: 'Lại tiên sinh', say: 'Phải bỏ đi thì nó mới gọi lại. Ngoài chợ cũng thế thôi. Nó giả vờ gọi, tôi quay lại là hớ. Lúc ưng thật thì cả hang sáng lên như trưa.' },
    { who: 'Lục Phi', say: 'Đôi ngọc bội kia ông tiếc không?' },
    { who: 'Lại tiên sinh', say: 'Của hồi môn bà ấy đấy. Cậu cầm đi, đừng cho bà ấy thấy tôi lau mắt.' },
  ],
  'ba-lai': [
    { who: 'Bà Lại', say: 'Đêm nằm nó đạp, tôi vừa sợ vừa thương. Mười mấy năm nay chưa có gì đạp trong bụng tôi cả.' },
    { who: 'Lục Phi', say: 'Nó không phải con bác. Nó là con nhà người ta, đòi về.' },
    { who: 'Bà Lại', say: 'Tôi biết chứ. Cậu nói với mẹ nó giúp tôi, là chúng tôi không cố ý.' },
  ],
  'lam-than': [
    { who: 'Lâm Thần', say: 'Anh em vẫn ở trong nhà. Em nghe tiếng gãi. Em không sợ, em chỉ không biết gãi hộ anh kiểu gì.' },
    { who: 'Lục Phi', say: 'Đêm mẹ em cầm dao, em thấy gì?' },
    { who: 'Lâm Thần', say: 'Mẹ nhắm mắt. Có cái gì nhỏ nhỏ đi trước dắt tay mẹ, chân nó gõ xuống sàn cộc cộc.' },
    { who: 'Lục Phi', say: 'Lát nữa anh bảo đứng đâu thì đứng yên đó, được không?' },
  ],
  'ba-lam': [
    { who: 'Bà Lâm', say: 'Cậu cứ nghi tôi đi. Mẹ kế mà, cả phố nghi rồi. Tôi về nhà này lúc thằng Hàn mười tuổi, nó không gọi tôi là mẹ, nhưng sốt là nó gõ cửa phòng tôi.' },
    { who: 'Lục Phi', say: 'Trước khi anh ấy ốm, có ai mang đồ gỗ tới nhà không?' },
    { who: 'Bà Lâm', say: 'Thằng Kiệt. Nó bảo nhà nó làm nghề mộc, sửa lại nóc tủ giúp cho khỏi kêu.' },
  ],
  'luu-kiet': [
    { who: 'Lưu Kiệt', say: 'Tôi với Hàn chơi với nhau từ lớp một. Nó mất tôi đau lắm. Công ty giờ một mình tôi gánh.' },
    { who: 'Lục Phi', say: 'Móng tay anh sao đen thế?' },
    { who: 'Lưu Kiệt', say: 'Kẹt cửa. Cả mười ngón, xui thật. Cây thước này của ông tôi, anh thích thì cầm, đánh kiểu gì cũng được.' },
    { who: 'Lục Phi', say: 'Thước Lỗ Ban có cung đỏ cung đen. Đánh nhầm cung đen thì dội về người cầm. Anh quên dặn tôi câu đó.' },
  ],
});
// Hai người này đã có lời ở vụ 14 và 17, tới công viên thì nói chuyện khác
Object.assign(TO_GIA, {
  'lao-quan': [
    { who: 'Lão Quan', say: 'Tôi lát lại nền hai lần, sửa trần một lần. Thợ nào vào cũng bảo nhà đẹp, rồi về không quay lại lấy tiền công.' },
    { who: 'Lục Phi', say: 'Bác có nuôi gà không?' },
    { who: 'Lão Quan', say: 'Mượn được con gà trống của ông bạn, nhốt trong phòng khách ấy. Lạ lắm, có nó thì cả đêm trong tường im thin thít.' },
    { who: 'Lục Phi', say: 'Gián sợ gà. Lát nữa bắt được con nào, bác cứ để cháu cho nó ăn.' },
  ],
  'tieu-quan': [
    { who: 'Tiểu Quan', say: 'Vợ em về bên ngoại rồi. Cô ấy bảo hễ nằm ghế đó là có tay ai luồn từ gầm lên, nắm cổ chân.' },
    { who: 'Lục Phi', say: 'Cái móc điện thoại búp bê là của ai?' },
    { who: 'Tiểu Quan', say: 'Không của ai cả. Em vứt ba lần, sáng ra nó lại nằm dưới gầm ghế. Lần nào cũng ướt.' },
  ],
  'lao-dich': [
    { who: 'Lão Dịch', say: 'Tôi sờ đồ cổ cả đời, sờ vào cái nắp máy là rụt tay. Nó ấm. Xe tắt máy từ chiều mà ấm như người.' },
    { who: 'Lục Phi', say: 'Người bán xe dặn gì không bác?' },
    { who: 'Lão Dịch', say: 'Dặn đừng rửa gầm. Tôi tưởng ông ta sợ rỉ.' },
  ],
  'tieu-dich': [
    { who: 'Tiểu Dịch', say: 'Anh ấy trước giờ hiền lắm. Hôm qua em gõ cửa kính, anh ấy hạ kính xuống, nói bằng giọng con gái: đừng chạm vào.' },
    { who: 'Lục Phi', say: 'Cô có nghe nó hát không?' },
    { who: 'Tiểu Dịch', say: 'Có. Hát hay lắm. Em ghen được một hôm, hôm sau thì em thấy thương. Hát kiểu đó là đang gọi người.' },
  ],
  'vuong-phong': [
    { who: 'Vương Phong', say: 'Xe tôi. Ai cho anh đứng gần xe tôi?' },
    { who: 'Lục Phi', say: 'Dây an toàn ghế bên cài cho ai thế?' },
    { who: 'Vương Phong', say: '... Cho cô ấy. Cô ấy sợ lạnh. Cô ấy bảo dưới gầm lạnh lắm.' },
    { who: 'Lục Phi', say: 'Anh ra ngoài hàng rào ngủ một giấc. Tôi đưa cô ấy lên.' },
  ],
  'nhi-dan': [
    { who: 'Nhị Đản', say: 'Anh ơi cứu em! Vàng em nhặt được sáng ra thành vụn xương. Cổ em có cái vệt đỏ, mỗi hôm nó siết thêm một tí.' },
    { who: 'Hổ Tử', say: 'Mày nhặt hay mày trộm?' },
    { who: 'Nhị Đản', say: 'Em... nhặt trong nhà người ta. Bà già áo đỏ bảo cầm rồi thì là người nhà. Cái chìa khóa vàng em giấu lại trong hộp ở quầy nhang, em không dám giữ.' },
    { who: 'Lục Phi', say: 'Đứng yên đây. Bà ấy có gọi tên thì đừng thưa.' },
  ],
});

export const INTRO_DOI_YEU = [
  { who: 'La Hưng Phát', say: 'Cậu xem giùm con trai tôi. Nó năm tuổi, hôm qua cô giáo hỏi có phải bé nhuộm tóc không.' },
  { who: 'Hổ Tử', say: 'Bạc trắng luôn hả anh? Trông bé vẫn chạy ầm ầm kia mà.' },
  { who: 'La Hưng Phát', say: 'Bác sĩ bảo khỏe. Hướng đại sư thì bảo tuổi thọ của nó đang chảy đi chỗ khác, chảy về phía ngọn núi sau nhà thờ họ.' },
  { who: 'Lục Phi', say: 'Phải có người biết giờ sinh của bé mới mượn thọ được. Trong họ có ai dạo này trẻ ra không?' },
  { who: 'La Hưng Phát', say: '... Anh họ tôi. Cái bướu ở cổ anh ấy tự nhiên xẹp mất.' },
  { who: 'Lục Phi', say: 'Ta đi xem ngọn núi trước, xem ông anh sau.' },
];

export const INTRO_QUA_CAN = [
  { who: 'Cát Tuệ Vân', say: 'Tôi dời mộ cho cha về đất mới. Tám người khiêng, gãy ba cây đòn, quan tài không nhúc nhích.' },
  { who: 'Hổ Tử', say: 'Hay là cụ chưa muốn đi?' },
  { who: 'Cát Tuệ Vân', say: 'Cha tôi chọn chỗ đó từ lúc còn sống. Hạn xuống huyệt là đêm nay, quá giờ thì phải đợi ba năm.' },
  { who: 'Lục Phi', say: 'Không phải cụ nặng. Có thứ gì ngồi trên nắp. Đất ấy còn ai muốn nữa?' },
  { who: 'Cát Tuệ Vân', say: 'Mã Vĩnh Minh, người đang hỏi cưới tôi, cứ khuyên tôi bán.' },
  { who: 'Lục Phi', say: 'Gần đó có nhà ai nuôi heo lâu năm không? Tôi cần một cái mũi tốt.' },
];

export const INTRO_NGAN_MAT = [
  { who: 'Hồng tỷ', say: 'Tôi bán cậu một cái tin, không lấy tiền. Lôi tiên sinh gửi thiệp hẹn cậu, đúng không?' },
  { who: 'Lục Phi', say: 'Đúng. Ông ấy trả giá gấp ba.' },
  { who: 'Hồng tỷ', say: 'Lôi tiên sinh thật đang nằm viện từ tháng trước. Tôi vừa mang cháo vào.' },
  { who: 'Hổ Tử', say: 'Thế hôm qua ai ngồi uống trà với tụi mình?' },
  { who: 'Hồng tỷ', say: 'Một người mượn mặt. Chỗ hẹn là tiệm cắt tóc cũ. Cậu đi thì hứa với tôi một điều: ông thợ cạo ở đó, đừng làm khó ông ấy.' },
  { who: 'Lục Phi', say: 'Bà heo cũng dặn em coi chừng người có sẹo trên mặt.' },
];

export const INTRO_TU_BAO = [
  { who: 'Đại Trụ', say: 'Tôi đào được một cái chậu. Bỏ một thỏi vàng vào, sáng ra có hai. Tôi bán rồi, giờ tôi muốn chuộc về.' },
  { who: 'Hổ Tử', say: 'Chậu đẻ vàng mà anh đòi trả hả?' },
  { who: 'Đại Trụ', say: 'Cha tôi ốm đúng hôm tôi lấy thỏi đầu tiên. Người mua chậu là Viên tiên sư, mới một tuần mà tóc ông ta rụng sạch.' },
  { who: 'Lục Phi', say: 'Nó không đẻ, nó cho vay. Anh đào nó ở đâu?' },
  { who: 'Đại Trụ', say: 'Hố đất trắng cạnh làng gốm. Lão thợ gốm thấy tôi ôm chậu về thì đóng cửa, không ra nữa.' },
  { who: 'Lục Phi', say: 'Đồ nung ra từ lò nào thì phải về lò ấy. Đi.' },
];

export const INTRO_TRANG_DO = [
  { who: 'Kinh Kiếm', say: 'Tôi nhắn cậu cả đêm mà cậu không đọc. Ở nhà trẻ ngoại thành, trăng đỏ.' },
  { who: 'Hổ Tử', say: 'Nguyệt thực thôi mà anh.' },
  { who: 'Kinh Kiếm', say: 'Nguyệt thực thì cả thành phố thấy. Cái này đứng ngoài cổng thì trăng trắng, bước qua cổng thì trăng đỏ.' },
  { who: 'Lục Phi', say: 'Trong đó còn ai không?' },
  { who: 'Kinh Kiếm', say: 'Đóng cửa sáu năm rồi. Nhưng mười hai giờ đêm có chuông vào lớp.' },
  { who: 'Lục Phi', say: 'Để tôi chuẩn bị. Lần này đừng ai đi trước một mình.' },
];

export const INTRO_HUYET_TRI = [
  { who: 'Lâm Thi Thi', say: 'Nhà tôi nhận được một phong thư đen. Không ai nhớ nó tới bằng cách nào.' },
  { who: 'Hổ Tử', say: 'Chị mở ra xem chưa?' },
  { who: 'Lâm Thi Thi', say: 'Chưa. Bác hàng xóm ngày nào cũng sang hỏi, giục tôi mở đi cho biết. Bác ấy giục nhiều quá nên tôi thành ra sợ.' },
  { who: 'Lục Phi', say: 'Chị sợ đúng rồi. Diêm Vương thiếp, không mở thì chưa tính. Người muốn chị mở mới đáng lo.' },
  { who: 'Lâm Thi Thi', say: 'Tiểu Hắc xé được một mảnh tay áo của bác ấy. Trong túi có chìa khóa sân thượng tòa nhà bỏ dở đầu phố.' },
  { who: 'Lục Phi', say: 'Vậy đem trả thư tận nơi.' },
];

export const INTRO_HI_THAN = [
  { who: 'Liễu Sùng Minh', say: 'Áo hí của gánh hát tự múa trong tủ kính. Vương Tiểu Cường mặc thử, giờ cởi không ra. Áo ấy vốn ở nhà tôi.' },
  { who: 'Lục Phi', say: 'Nhà anh còn giữ những gì của gánh hát?' },
  { who: 'Liễu Sùng Minh', say: 'Bảy cái rương, và một cái đầu búp bê trùm vải đỏ ở tầng năm. Bà nội gọi nó là đại sư ca.' },
  { who: 'Hổ Tử', say: 'Búp bê mà cũng làm đại sư ca à?' },
  { who: 'Liễu Sùng Minh', say: 'Tháng nào nhà tôi cũng làm tiệc sinh nhật. Tiệc xong ai cũng rã rời, riêng cái mặt ấy hồng hào thêm.' },
  { who: 'Lục Phi', say: 'Anh lấy cho tôi chùm khóa của bảy cái rương. Đêm nay tôi lên.' },
];

export const INTRO_DUA_AM = [
  { who: 'Giả bán tiên', say: 'Cứu, cứu bần đạo với! Đang bổ dưa mời khách thì nó nổ cái bụp, giờ cả phố đứng gãi như khỉ.' },
  { who: 'Hổ Tử', say: 'Ông mua dưa ở đâu?' },
  { who: 'Giả bán tiên', say: 'Của Quách Nhị Thuận, rẻ bằng nửa chợ. Quả nào cũng to, vỏ thì lạnh như để trong hầm.' },
  { who: 'Lục Phi', say: 'Dưa trồng trên đất cực âm. Nước ngải cầm được hai ngày, muốn khỏi phải lấy nhựa rễ.' },
  { who: 'Giả bán tiên', say: 'Lấy rễ thì chắc dễ thôi, nhỉ?' },
  { who: 'Lục Phi', say: 'Ruộng nào cũng có người trông. Ông đi cùng, vừa gãi vừa chỉ đường.' },
];

export const INTRO_VE_XE = [
  { who: 'Lâm Thi Thi', say: 'Cậu Lục, sáng nay tôi thấy tờ này kẹp dưới cửa tiệm cậu. Ướt sũng, mà đêm qua có mưa đâu.' },
  { who: 'Hổ Tử', say: 'Vé xe buýt, tuyến 44. Ngày đi là rằm tháng bảy... hai hôm nữa.' },
  { who: 'Lục Phi', say: 'Tuyến 44 bỏ mười mấy năm rồi. Chuyến cuối có mười lăm người khách, không ai xuống bến.' },
  { who: 'Lâm Thi Thi', say: 'Mặt sau có chữ. Một ghế trống, mời ông chủ tiệm.' },
  { who: 'Lục Phi', say: 'Để đó. Hai hôm nữa tính.' },
];

export const INTRO_HOANG_TUYEN = [
  { who: 'Giả bán tiên', say: 'Đêm nay rằm tháng bảy. Con vẹt nhà tôi... cậu cũng biết rồi đấy, trong nó có thằng cháu tôi.' },
  { who: 'Lục Phi', say: 'Ông nghĩ kỹ chưa? Đi rồi thì con vẹt chỉ còn là con vẹt.' },
  { who: 'Giả bán tiên', say: 'Nó hỏi tôi bao giờ thì được lớn. Tôi trả lời không nổi.' },
  { who: 'Hổ Tử', say: 'Em ở nhà đốt vàng mã. Ô, tiền, kiếm, em gói đủ cả, đốt bên này thì bên kia hiện ra, đúng không anh?' },
  { who: 'Lục Phi', say: 'Đúng. Phải tới cửa quan trước khi gà gáy. Ông bế con gà trống đi, đừng để nó gáy sớm.' },
];

export const INTRO_TUYEN_44 = [
  { who: 'Hình Xuân Yến', say: 'Cha tôi vớt xác trên sông Hồ Lô, người ta gọi ông là Hình Tứ gia. Mấy đêm mưa vừa rồi ông thấy xe buýt chạy dưới đáy sông.' },
  { who: 'Hổ Tử', say: 'Dưới đáy? Xe chạy dưới nước?' },
  { who: 'Hình Xuân Yến', say: 'Đèn sáng, có người ngồi. Có anh khách mất vợ con trên chuyến ấy cứ xuống bờ gọi mãi. Cha tôi can không được, giờ ông cũng đổ bệnh.' },
  { who: 'Lục Phi', say: 'Vé để trên quầy tôi mấy hôm nay, càng để càng ướt. Họ mời thì mình đi.' },
  { who: 'Kinh Kiếm', say: 'Hai người lặn à? Tôi có vảy rồng của Lạc Long đàm, ngậm một cái là thở được. Tôi đi với.' },
];

export const INTRO_KHACH_SAN = [
  { who: 'Y Mi', say: 'Tôi là quản lý của Sở Mộng Ly. Chuyện này mong cậu giữ kín giúp, cô ấy đang quay dở phim.' },
  { who: 'Lục Phi', say: 'Phim gì?' },
  { who: 'Y Mi', say: 'Phim ma. Vai Lâm Nhược Nhược, chết trong bồn tắm. Quay xong cảnh ấy thì trên má cô ấy có một vết đen, phấn che không nổi. Đêm nào cũng nghe người bò ngoài hành lang.' },
  { who: 'Hổ Tử', say: 'Hay là đoàn phim dựng chuyện cho nổi tiếng?' },
  { who: 'Y Mi', say: 'Ban đầu đúng là thế. Đạo diễn bảo tôi tung tin. Rồi tới hôm thứ ba thì không ai dám tung nữa.' },
];

export const INTRO_CO_SU = [
  { who: 'Đạo diễn Trương', say: 'Cậu Lục, ông chủ Cao của tôi không chịu ra khỏi xe nữa. Rèm kéo kín, hé một chút nắng là ông ấy hét.' },
  { who: 'Lục Phi', say: 'Mắt ông ấy có tia đỏ không?' },
  { who: 'Đạo diễn Trương', say: 'Đỏ như lưới. Thầy thuốc họ Ôn châm cứu cho ông ấy hai hôm, bảo không phải bệnh, bảo đi tìm cậu.' },
  { who: 'Hổ Tử', say: 'Dạo này ông ấy có làm mất lòng ai không?' },
  { who: 'Đạo diễn Trương', say: 'Ông chủ Cao thì... ngày nào chẳng thế. À, tuần trước có vứt đống thùng giấy của bà lao công.' },
  { who: 'Lục Phi', say: 'Mua cho tôi một rổ trứng gà. Rồi chỉ đường tới nhà bà ấy.' },
];

export const INTRO_QUE_CU = [
  { who: 'Đạo diễn Trương', say: 'Cậu Lục, lần này là chuyện nhà tôi. Ông nội tôi mất năm bốn mươi hai, cha tôi bốn mươi mốt. Tháng sau tôi tròn bốn mươi.' },
  { who: 'Lục Phi', say: 'Ông cụ có để lại gì không?' },
  { who: 'Đạo diễn Trương', say: 'Một con ấn đồng với hai tấm thẻ gỗ, kèm một câu: đừng về quê. Mấy đêm nay có hai người không đầu đứng cuối giường, chìa tay đòi.' },
  { who: 'Lục Phi', say: 'Họ đòi thẻ. Thẻ có tên hai người.' },
  { who: 'Hổ Tử', say: 'Quê ông ở đâu, sao trên bản đồ em tìm không ra?' },
  { who: 'Đạo diễn Trương', say: 'Thôn Thanh Giang. Chín mươi năm rồi không ai ở. Tôi chở theo một xe thóc, trong mơ người ta cứ đòi ăn.' },
];

export const INTRO_TIEU_VAN = [
  { who: 'Tiểu Văn', say: 'Tam Thái Nãi bảo tôi xuống đây tìm anh. Rừng trên Mạo Nhi Sơn đang chết, mà không phải do người chặt.' },
  { who: 'Lục Phi', say: 'Bà cụ khỏe không?' },
  { who: 'Tiểu Văn', say: 'Bà mệt. Bà canh cái cây đôi ba đêm liền. Cây nghìn năm rồi, giờ nó tự quẹt cành vào đá cho tóe lửa.' },
  { who: 'Hổ Tử', say: 'Cây mà cũng tự thiêu à?' },
  { who: 'Tiểu Văn', say: 'Nó đau. Trong ruột nó có tiếng nhai. Võ đại ca gùi sẵn bình phun với thuốc của Tam Thái Nãi, chỉ thiếu người dám lại gần.' },
];

export const INTRO_NGO_HAC = [
  { who: 'Ngô Hắc', say: 'Anh là Lục chưởng quầy phải không? Em... em đi công chuyện. Em có lệnh bài đàng hoàng, anh đừng quất em.' },
  { who: 'Hổ Tử', say: 'Âm sai mà mập thế này à?' },
  { who: 'Ngô Hắc', say: 'Em mới tập sự. Em lỡ để sổng một con bệnh quỷ. Hai ngày nữa không bắt về thì em mất chức, còn người ở bệnh viện thì ốm hết.' },
  { who: 'Lục Phi', say: 'Nó đang ở đâu?' },
  { who: 'Ngô Hắc', say: 'Dưới tầng hầm. Mà lạ lắm, nó già lẩm cẩm rồi, tự nó không biết đường đi. Có ai dắt nó.' },
  { who: 'Lục Phi', say: 'Giả bán tiên vừa gửi sang đó một cái hộp. Đi, tới xem ông ấy cho mình mượn gì.' },
];

export const INTRO_HOA_MY_NHAN = [
  { who: 'Lưu Phú Quý', say: 'Ôi, sao cậu lại ngồi xe lăn? Thôi để hôm khác tôi quay lại...' },
  { who: 'Lục Phi', say: 'Tổn chút hồn, ngủ ba ngày là đứng được. Anh cứ nói.' },
  { who: 'Lưu Phú Quý', say: 'Con trai thầy Uông, bạn học cũ của tôi. Thằng bé nhát như thỏ, tự dưng nửa đêm ngồi bên cửa sổ nói chuyện yêu đương. Mà ngoài đó chỉ có bụi chuối.' },
  { who: 'Hổ Tử', say: 'Yêu cây chuối?' },
  { who: 'Lưu Phú Quý', say: 'Ngón chân nó buộc sợi chỉ đỏ. Thầy Uông định cắt, nó ngất luôn, phải buộc lại mới tỉnh.' },
  { who: 'Lục Phi', say: 'Đừng ai đụng kéo vào sợi chỉ. Hổ Tử, bện cho anh một hình nhân rơm.' },
];

export const INTRO_TOC_VANG = [
  { who: 'Hổ Tử', say: 'Anh Phi, cái xe trắng kia đậu trước ngõ từ sáng. Lúc mình ở khu nhà giáo viên về nó cũng ở sau lưng.' },
  { who: 'Người tóc vàng', say: 'Tiệm này nhận cầm đồ phải không? Tôi chỉ ghé xem, chưa mang gì theo.' },
  { who: 'Lục Phi', say: 'Cô xem gì cứ xem. Chỉ xin đừng chạm vào kệ sau lưng tôi.' },
  { who: 'Người tóc vàng', say: 'Năm mươi món. Nhiều hơn tôi nghe kể.' },
  { who: 'Hổ Tử', say: 'Cô ấy vừa ra khỏi cửa là gọi điện liền. Em nghe được đúng hai tiếng: sư phụ.' },
  { who: 'Lục Phi', say: 'Khóa cửa sớm đi. Tối nay kiểm lại sổ từng món một.' },
  { who: 'Trương Mặc Lân', say: 'Đừng khóa vội! Thịnh Lan bị một người tóc vàng va vai ngoài phố, tối về bụng căng lên như cái trống. Có tiếng trống thật, ở công viên Tây Sơn.' },
  { who: 'Lục Phi', say: 'Vừa ở đây ra xong. Cầm theo đôi dùi trống của cậu, mình đi ngay.' },
];

export const INTRO_PHI_DAU = [
  { who: 'Kinh Kiếm', say: 'Tôi lần theo sợi tơ vàng ở quai trống. Chủ của nó là một thầy bùa Nam Dương, tên Tụng Mạt. Hắn có một ngôi nhà kho, trong kho có một người ngồi, không có đầu.' },
  { who: 'Hổ Tử', say: 'Chết rồi à?' },
  { who: 'Kinh Kiếm', say: 'Còn ấm. Tôi quay ra gọi người, trở vào thì không thấy đâu nữa.' },
  { who: 'Lục Phi', say: 'Phi đầu. Đầu đi đêm, xác ngồi chờ. Hắn muốn đòi lại tơ vàng, chắc chắn sẽ tới tận hẻm này.' },
  { who: 'Hổ Tử', say: 'Tiểu Hắc từ chiều cứ nằm im, anh ạ. Con chó trắng bạn nó đêm qua không về.' },
  { who: 'Lục Phi', say: 'Báo cả hẻm cài cửa sổ. Em đi nhúng bó gai bồ kết vào tro hương với máu chó đen, càng nhiều gai càng tốt.' },
];

export const INTRO_TRAI_HEO = [
  { who: 'Chu Tú Quân', say: 'Anh rể tôi, Cao Tứ Hải, bảo tìm cậu. Trại heo nhà tôi có con nái... nó nhìn người.' },
  { who: 'Hổ Tử', say: 'Heo nào chẳng nhìn người?' },
  { who: 'Chu Tú Quân', say: 'Nó chỉ nhìn lúc mình quay lưng. Quay lại thì nó cúi ăn như không. Tối qua nó đứng bằng hai chân, tay vịn thành chuồng.' },
  { who: 'Lục Phi', say: 'Nó đẻ lứa nào chưa?' },
  { who: 'Chu Tú Quân', say: 'Ba lứa. Sáng ra không còn con nào, mà cũng không thấy dấu vết. Thợ nghỉ gần hết rồi, có người nghỉ mà bỏ lại cả lương.' },
  { who: 'Lục Phi', say: 'Heo khai trí. Thịt nó cứu được Tiểu Hắc. Gọi thêm một thợ mổ lâu năm, tôi đi với anh.' },
];

export const INTRO_THON_HEO = [
  { who: 'Đồ sư phụ', say: 'Cậu Lục, con chó khỏe rồi chứ? Tôi tới không phải để hỏi chó.' },
  { who: 'Lục Phi', say: 'Mặt bác xanh lắm. Ở quê có chuyện?' },
  { who: 'Đồ sư phụ', say: 'Vợ tôi trùm khăn kín đầu ba hôm nay, không cho tôi nhìn. Đêm nào ngoài cửa sổ cũng có người đứng. Thân người, mà cái đầu thì... tôi mổ heo cả đời, tôi không nhầm được.' },
  { who: 'Hổ Tử', say: 'Có phải tại mình mổ con nái không?' },
  { who: 'Đồ sư phụ', say: 'Không, chuyện này trước đó rồi. Bà cụ hàng xóm dặn: người gõ ba, quỷ gõ bốn. Đêm qua có người gõ cửa nhà tôi, đúng giọng cậu.' },
  { who: 'Lục Phi', say: 'Đêm qua tôi ở tiệm. Đi thôi, phải tới trước khi trời tối.' },
];

export const INTRO_CO_CHI_VIEN = [
  { who: 'Hổ Tử', say: 'Anh Phi, có bác sĩ đứng ngoài cửa. Gõ ba cái, nên em mở.' },
  { who: 'Lục Phi', say: 'Khoan. Nhìn dưới chân ông ấy đi.' },
  { who: 'Hổ Tử', say: '... Không có bóng.' },
  { who: 'Lục Phi', say: 'Ông ấy không nói được. Thẻ ghi Cố Chi Viễn, bệnh viện tâm thần Thanh Sơn. Mà trong áo blouse lại là áo bệnh nhân.' },
  { who: 'Hổ Tử', say: 'Vậy ông ấy là bác sĩ hay người bệnh?' },
  { who: 'Lục Phi', say: 'Để mai tới đó hỏi. Bác sĩ, mời ông ngồi. Tiệm này cũng nhận chuyện của người đã khuất.' },
];

export const INTRO_TAY_NAM = [
  { who: 'Kim Hoa bà bà', say: 'Cháu ta kể có người trẻ tuổi dắt gà qua cửa quan, lịch sự lắm. Ta ghé xem mặt.' },
  { who: 'Lục Phi', say: 'Cháu bà gác cửa một mình, hai người lính đâu rồi ạ?' },
  { who: 'Kim Hoa bà bà', say: 'Đi tìm một thứ bị sổng. Bệnh quỷ. Nó đi về phía tây nam, tới đâu người ta ốm tới đó.' },
  { who: 'Hổ Tử', say: 'Hình Tứ gia mới mất hôm kia. Xuân Yến bảo ông chỉ ho có hai ngày.' },
  { who: 'Kim Hoa bà bà', say: 'Thế thì nó tới gần rồi. Giữ cái cửa tiệm này cho ấm, cậu Lục. Có người sắp phải chạy tới đây trú.' },
];

Object.assign(TO_GIA, {
  'nguoi-chong': [
    { who: 'Người chồng', say: 'Tôi xuống đây mấy lần rồi. Lần nào cũng thấy cửa sổ sáng đèn, bơi mãi không tới.' },
    { who: 'Lục Phi', say: 'Vợ con anh ngồi hàng ghế nào?' },
    { who: 'Người chồng', say: 'Cạnh cửa sổ. Con bé thích hà hơi lên kính rồi vẽ mặt cười. Hôm đó tôi bận, bảo hai mẹ con đi trước.' },
    { who: 'Lục Phi', say: 'Anh đứng ở cửa xe đợi. Tháp trấn xuống thì họ sẽ ra lối này.' },
  ],
  'dao-dien-truong': [
    { who: 'Đạo diễn Trương', say: 'Cậu xem đoạn phim này đi. Chúng tôi chỉ có một diễn viên trong bồn, mà trên hình có hai cánh tay thừa.' },
    { who: 'Lục Phi', say: 'Ông vẫn cho quay tiếp?' },
    { who: 'Đạo diễn Trương', say: 'Tôi... tôi tưởng tổ hóa trang làm thêm, còn khen họ. Bàn cúng tổ kia, tro nhang tôi đã nhờ phơi nắng trộn nước như cậu dặn.' },
    { who: 'Lục Phi', say: 'Trong phòng cũng có một lư tro, tôi hết thì lấy ở đó. Ông tắt máy quay đi.' },
  ],
  'quach-ngoc': [
    { who: 'Quách Ngọc', say: 'Tôi đi giao hàng, để cháu ngồi chơi ở cổng có mười phút. Đồng Đồng ba tuổi, áo sọc.' },
    { who: 'Lục Phi', say: 'Ai chỉ chị tới đây?' },
    { who: 'Quách Ngọc', say: 'Có hai đứa nhỏ áo đỏ đứng sau hàng rào, vẫy tôi. Tôi chạy vào thì không thấy ai, chỉ thấy bi lăn đầy sàn.' },
    { who: 'Lục Phi', say: 'Chị thử tìm trong bếp xem. Chỗ nào ông ta không dám lại gần thì chỗ ấy an toàn.' },
  ],
  'di-luong': [
    { who: 'Dì Lương', say: 'Tôi trông trẻ ở đây tới ngày đóng cửa. Hồi đó tôi cứ tưởng cặp sinh đôi nghịch ngợm rải bi cho người ta ngã.' },
    { who: 'Lục Phi', say: 'Chúng chỉ rải trước cửa phòng viện trưởng.' },
    { who: 'Dì Lương', say: '... Tôi mắng chúng nó mãi. Ông Khang thì ngày nào cũng cười, ai cũng bảo ông hiền.' },
    { who: 'Dì Lương', say: 'Ông ấy mù từ sau một đêm xô thép rơi trúng đầu. Từ đó cứ nghe tiếng gì là vung thước tới chỗ đó. Cậu nhớ đi nhẹ.' },
  ],
  'lam-thi-thi': [
    { who: 'Lâm Thi Thi', say: 'Phong thư đây. Từ lúc lên tới sân thượng nó cứ ấm dần, như có ai cầm hộ.' },
    { who: 'Lục Phi', say: 'Chị đứng sau vạch đá kia, nghe gì cũng đừng đáp, thấy dấu chân thì đừng giẫm vào.' },
    { who: 'Lâm Thi Thi', say: 'Còn cậu?' },
    { who: 'Lục Phi', say: 'Tôi thì phải để nó đi theo.' },
  ],
  'lieu-sung-minh': [
    { who: 'Liễu Sùng Minh', say: 'Cha tôi không cho ai lên đây. Ông cầm gậy đứng chặn ở tầng hai, tôi phải nói dối là đi xem mái dột.' },
    { who: 'Lục Phi', say: 'Anh từng thấy nó cười chưa?' },
    { who: 'Liễu Sùng Minh', say: 'Hồi bé, một lần. Tỉnh ra thì tôi đang quỳ, hai đầu gối bầm tím. Nắp rương hé là quay mặt đi ngay, đừng tò mò.' },
    { who: 'Liễu Sùng Minh', say: 'Nó chỉ có một mặt thôi. Đằng sau là gỗ mộc, trống trơn.' },
  ],
  'lieu-nai-nai': [
    { who: 'Liễu nãi nãi', say: 'Cháu thấy ta bao nhiêu tuổi? Nói thật, ta không giận.' },
    { who: 'Lục Phi', say: 'Bà mượn của người ta chín mươi năm, đêm nay hết hạn.' },
    { who: 'Liễu nãi nãi', say: 'Năm ấy sư tỷ mất giọng, gánh hát chỉ trông vào ta. Ta hỏi xin một giọng hát, nó cho, nó còn cho sống lâu để hát. Có điều sư tỷ không nghe được nữa.' },
    { who: 'Liễu nãi nãi', say: 'Trả đi thôi. Khóa rương lại cho nó khỏi nhảy, rồi úp mặt nó xuống. Đừng lo cho ta.' },
  ],
  'la-hung-phat': [
    { who: 'La Hưng Phát', say: 'Lúc đào móng nhà thờ họ có đụng vào một cái hầm. Anh Hữu Lương xung phong xuống xem, rồi bảo lấp đi, không có gì.' },
    { who: 'Lục Phi', say: 'Anh ấy xuống bao lâu?' },
    { who: 'La Hưng Phát', say: 'Nửa ngày. Lên tới nơi thì xin giờ sinh của thằng bé, nói là để cúng.' },
    { who: 'Lục Phi', say: 'Cái gương trên bệ kia giữ sổ nợ đấy. Tuổi vay của ai, gương trả về cho người ấy.' },
  ],
  'huong-dai-su': [
    { who: 'Hướng đại sư', say: 'Bảy vị trong bảy cỗ quan tài đều đi êm. Vị thứ tám sốt ruột, uống đan trước một đêm.' },
    { who: 'Lục Phi', say: 'Rồi hồn nhập vào con dơi trên đầu.' },
    { who: 'Hướng đại sư', say: 'Nó nghe kinh trăm năm cũng thành tinh. Nó gào thì đá cũng nứt, thí chủ nấp sau cột mà nghe. Mỗi cột chỉ đỡ được hai tiếng.' },
  ],
  'cat-tue-van': [
    { who: 'Cát Tuệ Vân', say: 'Vĩnh Minh bảo cha tôi giận nên không chịu đi. Tôi suýt tin.' },
    { who: 'Lục Phi', say: 'Chiếc nhẫn anh ta tặng đâu rồi?' },
    { who: 'Cát Tuệ Vân', say: 'Con heo của Kim Hoa Thẩm dẫm bẹp. Lạ là từ lúc tháo nhẫn ra, tôi thấy đầu óc nhẹ hẳn.' },
  ],
  'kim-hoa-tham': [
    { who: 'Kim Hoa Thẩm', say: 'Ai đấy? Lại gần tí, bà chỉ thấy cái bóng thôi. À, Hoa Tỷ chịu cháu rồi, nó không ụt.' },
    { who: 'Lục Phi', say: 'Bà cho cháu mượn Hoa Tỷ một đêm được không?' },
    { who: 'Kim Hoa Thẩm', say: 'Nó có phải của bà đâu mà mượn. Bà ở nhờ nhà nó đấy chứ. Cháu mời nó táo, táo giòn ấy, xốp là nó giận.' },
    { who: 'Kim Hoa Thẩm', say: 'Nắp nào thật thì nó giậm chân, giả thì nó lắc đầu. Còn cậu Kinh Kiếm gì đó đâu? Nó hỏi suốt.' },
  ],
  'ma-vinh-minh': [
    { who: 'Mã Vĩnh Minh', say: 'Mê tín cả lũ. Quan tài nặng thì thuê cần cẩu. Khuya rồi, về đi.' },
    { who: 'Lục Phi', say: 'Quạt của Viên tiên sư anh cầm hộ à?' },
    { who: 'Mã Vĩnh Minh', say: 'Tôi không quen ông nào họ Viên.' },
    { who: 'Lục Phi', say: 'Lạ nhỉ. Tôi chưa nói đó là người.' },
  ],
  'tho-cao': [
    { who: 'Ông thợ cạo', say: 'Tiệm nghỉ rồi. Cậu muốn cắt tóc thì qua phố khác.' },
    { who: 'Lục Phi', say: 'Ba người trong ảnh là học trò của bác?' },
    { who: 'Ông thợ cạo', say: '... Đứa nào cũng khéo tay hơn tôi. Nghề này tôi dạy, giá thì chúng nó trả.' },
    { who: 'Lục Phi', say: 'Còn cô gái mượn mặt?' },
    { who: 'Ông thợ cạo', say: 'Con nuôi. Trên quầy có cây đèn dầu, hơ vào gương thì sương tan. Trong gương nó không giấu được mặt. Cậu... nhẹ tay.' },
  ],
  'dai-tru': [
    { who: 'Đại Trụ', say: 'Tôi chỉ định đổi tiền thuốc cho cha. Thỏi đầu trả viện phí, thỏi thứ hai thì cha tôi không nói được nữa.' },
    { who: 'Lục Phi', say: 'Anh còn giữ thỏi nào không?' },
    { who: 'Đại Trụ', say: 'Hai thỏi trên phiến đá kia, tôi không dám đụng. Vàng gì mà nhẹ như than.' },
    { who: 'Lục Phi', say: 'Lát nữa nó có vãi vàng ra chân thì đừng nhặt. Nhặt bao nhiêu nó đòi bấy nhiêu.' },
  ],
  'lao-gom': [
    { who: 'Lão thợ gốm', say: 'Lò sau nhà không nung được nữa. Các cậu về đi.' },
    { who: 'Lục Phi', say: 'Lò ấy từng nung một cái chậu trắng.' },
    { who: 'Lão thợ gốm', say: 'Ông nội tôi nung. Năm có dịch, đất hết, ông lấy đất ở hố trắng. Nung xong ông trát kín cửa, dặn con cháu đừng mở.' },
    { who: 'Lão thợ gốm', say: 'Muốn họ đi được thì phải nung lại, đúng lò, đúng củi thông. Lửa non thì họ không ra, lửa già thì chậu vỡ.' },
  ],
});

export const TALK_BY_CASE: Record<number, Record<string, { who: string; say: string }[]>> = {
  35: { 'ho-tu': [
    { who: 'Hổ Tử', say: 'Em đếm rồi, phân dơi ở đây xúc đầy hai bao. Thầy lang mua giá cao lắm.' },
    { who: 'Lục Phi', say: 'Đang ở trong mộ mà nghĩ chuyện đó.' },
    { who: 'Hổ Tử', say: 'Thì mấy ông xương kia có nói gì đâu. Mà anh để ý chưa, giáo của mấy ổng chĩa vào trong hết.' },
  ] },
  36: { 'ho-tu': [
    { who: 'Hổ Tử', say: 'Con heo lườm em. Em chỉ mới cầm thử một quả táo thôi mà.' },
    { who: 'Lục Phi', say: 'Bỏ lại đi.' },
    { who: 'Hổ Tử', say: 'Bỏ rồi. Nó vẫn lườm.' },
  ] },
  37: {
    'hong-ty': [
    { who: 'Hồng tỷ', say: 'Tôi quen ông ấy từ hồi ông ấy chưa có vết sẹo. Ba đứa học trò gọi tôi là thím.' },
    { who: 'Lục Phi', say: 'Chị vào cùng không?' },
    { who: 'Hồng tỷ', say: 'Thôi. Gương trong đó soi ra người ta trẻ hay già đều đau. Cậu nhớ lời hứa là được.' },
  ],
    'kinh-kiem': [
    { who: 'Kinh Kiếm', say: 'Tôi thấy năm người khách ngồi quay lưng, gọi không ai thưa. Tôi không dám vòng ra trước xem mặt.' },
    { who: 'Lục Phi', say: 'Đừng nhìn mặt, nhìn gương.' },
    { who: 'Kinh Kiếm', say: 'Còn nữa, cậu giữ tóc cho kỹ. Cô ta cắt được một lọn là chạy, chạy xa rồi thì cạo cái bóng của cậu.' },
  ],
    'ho-tu': [
    { who: 'Hổ Tử', say: 'Ngăn kéo cuối đề tên anh mà chưa có tóc. Hay em cạo đầu anh trước cho chắc?' },
    { who: 'Lục Phi', say: 'Đứng canh cửa.' },
  ],
  },
  39: {
    'kinh-kiem': [
    { who: 'Kinh Kiếm', say: 'Tôi đứng ngoài cổng thấy trăng trắng, thò tay vào thì tay đỏ. Rút ra lại trắng.' },
    { who: 'Lục Phi', say: 'Trong này đêm nào cũng là đêm đó. Bao giờ ông ta thôi điểm danh thì trăng mới lặn.' },
    { who: 'Kinh Kiếm', say: 'Nó mà gọi tên thì đừng thưa nhé. Tôi suýt thưa rồi.' },
  ],
    'ho-tu': [
    { who: 'Hổ Tử', say: 'Hồi mẫu giáo em cũng trốn ngủ trưa suốt. Cô bắt đứng góc lớp có mười phút.' },
    { who: 'Lục Phi', say: 'Ở đây có cả một cột ghi số thước.' },
    { who: 'Hổ Tử', say: '... Lát nữa anh ném bi thì cho em ném với.' },
  ],
  },
  40: {
    'tu-bac': [
    { who: 'Từ Bắc', say: 'Tôi giẫm thử rồi. Sàn này rỗng bên dưới, có rãnh dẫn từ năm chậu về ao giữa. Đập nắp thế nào cũng không sứt.' },
    { who: 'Lục Phi', say: 'Phải để dấu chân của chính nó giẫm.' },
    { who: 'Từ Bắc', say: 'Thế thì cậu cứ đi cho nó theo. Đi vòng vòng thôi, đừng cắt ngang vết cũ, máu ấy dính như keo.' },
  ],
    'ho-tu': [
    { who: 'Hổ Tử', say: 'Em quay lại ba lần, lần nào cũng thấy có thêm một dấu chân.' },
    { who: 'Lục Phi', say: 'Chân em đấy, đế giày dính xi măng.' },
    { who: 'Hổ Tử', say: '... Ờ nhỉ. Còn cái không đi giày kia?' },
  ],
  },
  41: { 'ho-tu': [
    { who: 'Hổ Tử', say: 'Sinh nhật ai mà bánh to thế anh?' },
    { who: 'Lục Phi', say: 'Đừng ăn. Người ta ăn bánh, nó ăn hơi thở.' },
    { who: 'Hổ Tử', say: 'Em có đụng đâu. Em đếm nến, có chín cây, thổi tắt cả rồi mà khói vẫn bay về phía cửa kia.' },
  ] },
  42: {
    'gia-ban-tien': [
    { who: 'Giả bán tiên', say: 'Bần đạo xem quẻ rồi, hướng bắc đại cát. À không, hướng bắc đại hung. Cái tay gãi nên cầm quẻ bị ngược.' },
    { who: 'Lục Phi', say: 'Ông ngâm tay vào vại nước ngải đi. Tôi để hai vại ở hai mép ruộng.' },
    { who: 'Giả bán tiên', say: 'Nhớ là kéo từ từ thôi nhé! Dưa mà khóc thì con chó kia không hỏi ai mua ai bán đâu.' },
  ],
    'ho-tu': [
    { who: 'Hổ Tử', say: 'Trên gò kia có nhà. Đèn sáng, hoa trồng đẹp lắm, mà không thấy đường đi lên.' },
    { who: 'Lục Phi', say: 'Không thấy đường tức là người ta không mời.' },
    { who: 'Hổ Tử', say: 'Vậy mình... chào một cái rồi thôi hả anh?' },
  ],
  },
  43: { 'gia-ban-tien': [
    { who: 'Giả bán tiên', say: 'Bần đạo đi xem quẻ cả đời, tới đây mới thấy mình toàn nói bừa. Dưới này đường thẳng tuột, chẳng cần quẻ.' },
    { who: 'Lục Phi', say: 'Ông đi sau con gà. Gió nổi thì ngồi thụp xuống, để tôi che.' },
    { who: 'Giả bán tiên', say: 'Nó hỏi tôi dưới ấy có ai dạy chữ không. Tôi bảo có. Cậu đừng nói gì nhé.' },
  ] },
  44: { 'kinh-kiem': [
    { who: 'Kinh Kiếm', say: 'Cái vảy này có vị như đồng xu. Nói được cơ à? Hay thật.' },
    { who: 'Lục Phi', say: 'Hòm của Mặc đại sư có một ngọn tháp đá năm tầng, tháo rời ra được. Tôi mà bê thì anh soi đèn.' },
    { who: 'Kinh Kiếm', say: 'Trong vách có con gì bơi. Nó mà thò lên thì quất trước, bê sau.' },
  ] },
  38: { 'ho-tu': [
    { who: 'Hổ Tử', say: 'Anh, em bỏ thử một đồng thôi được không? Một đồng!' },
    { who: 'Lục Phi', say: 'Rồi nó đòi lại hai đồng, lấy ở chỗ mẹ em.' },
    { who: 'Hổ Tử', say: '... Em cất ví rồi.' },
  ] },
  31: {
    'tu-bac': [
      { who: 'Từ Bắc', say: 'Tôi đo thử rồi. Vách bên này rộng hơn vách bên kia, trần lại thấp. Tôi học kiến trúc mà không dám nghĩ tiếp.' },
      { who: 'Lục Phi', say: 'Cậu nghĩ đúng rồi đấy. Đầu to đuôi nhỏ, đóng nắp lại là xong.' },
      { who: 'Từ Bắc', say: 'Gián chạy về cùng một mảng tường. Cậu nhìn con dẫn đường ấy, đừng gõ bừa. Gõ nhầm là cả tổ xổ ra.' },
    ],
  },
  32: {
    'ho-tu': [
      { who: 'Hổ Tử', say: 'Cậu chủ, em để thùng đồ cạnh chòi, hương dẫn hồn trong đó. Em đứng ngoài thanh chắn được không? Em có chê cái xe đâu mà cứ thấy nó nhìn em.' },
      { who: 'Lục Phi', say: 'Nó mà rú ga thì cậu đứng yên ngoài này.' },
      { who: 'Hổ Tử', say: 'Hai cái chân đèn trong bãi chắc lắm, đế bê tông. Cho nó húc vào đấy hay tường rào thì có mà bẹp mũi.' },
    ],
  },
  33: {
    'ho-tu': [
      { who: 'Hổ Tử', say: 'Gà nhà em mà đậu như thế thì em tưởng gà gỗ. Em chọc một con, nó không thèm mổ em.' },
      { who: 'Lục Phi', say: 'Trên cổ nó có chỉ đỏ. Đừng giật, lát nữa gỡ một lượt.' },
    ],
    'truong-mac-lan': [
      { who: 'Trương Mặc Lân', say: 'Tôi đuổi bà ta hai lần. Lần nào cũng chém trúng, lần nào cũng chỉ được một tờ giấy đỏ.' },
      { who: 'Lục Phi', say: 'Anh nhìn mặt mà chém à?' },
      { who: 'Trương Mặc Lân', say: 'Bốn người bốn khuôn mặt y hệt.' },
      { who: 'Lục Phi', say: 'Vậy nhìn chân. Ở quầy nhang có bốn bà, chỉ ba cái bóng.' },
    ],
  },
  34: {
    'ho-tu': [
      { who: 'Hổ Tử', say: 'Cậu cười đi. Cậu cứ cười đi. Phấn này ngứa kinh khủng, còn cái khăn thì toàn mùi băng phiến.' },
      { who: 'Lục Phi', say: 'Đẹp mà. Lão kia thích người khỏe.' },
      { who: 'Hổ Tử', say: 'Lão ngửi mùi dầu mè là quên hết. Em thấy trên bếp cỗ còn nguyên một vò. Lát em ngồi yên trong sân ngoài, cậu làm nhanh lên giùm em.' },
    ],
    'ton-mach': [
      { who: 'Tôn Mạch', say: 'Tôi hai mươi hai rồi, ai cưới ai gả là chuyện của tôi. Một bà già đòi gả tôi cho người chết, giờ tới con chuột.' },
      { who: 'Lục Phi', say: 'Cô đứng ngoài này giữ cửa. Khách khứa trong sân toàn là chuột con, đừng làm đau chúng.' },
      { who: 'Tôn Mạch', say: 'Biết rồi. Nhà tôi bẫy chuột, muốn đón đầu thì nhìn đất. Đất rung là nó sắp lên, có ánh đèn là con già.' },
    ],
    'truong-mac-lan': [
      { who: 'Trương Mặc Lân', say: 'Cây đèn lão cầm là đèn công đức của đạo quán tôi. Mất từ lúc nào sư phụ cũng không nói.' },
      { who: 'Lục Phi', say: 'Lão có dâng thì đừng ai cầm. Người muốn cây đèn không phải lão chuột.' },
      { who: 'Trương Mặc Lân', say: 'Bùa thu nhỏ của lão là phép vay. Gỗ táo sét đánh trúng lão một nhát là phép tan.' },
    ],
  },
  24: {
    'kinh-kiem': [
      { who: 'Kinh Kiếm', say: 'Dưới khe có một cô cổ rất dài cứ gọi tôi là chàng. Tôi niệm kinh cô ấy lại khen hay.' },
      { who: 'Lục Phi', say: 'Cô ấy có hại ai không?' },
      { who: 'Kinh Kiếm', say: 'Không, còn chỉ đường cho tôi. Cô ấy dặn lúc nước xoáy thì ôm lấy cột đá, người của cô ấy chết hết vì không ôm kịp.' },
    ],
    'doan-linh-nguyet': [
      { who: 'Đoạn Linh Nguyệt', say: 'Tám ngọn núi quây lại một chỗ trũng, khí tụ mà không thoát. Tảng đá kia là cái đinh, đóng ở đúng họng rồng.' },
      { who: 'Lục Phi', say: 'Vậy khí vàng ở các khe nứt là của ai?' },
      { who: 'Đoạn Linh Nguyệt', say: 'Của con rồng nằm bên dưới, sắp tắt rồi. Con đen kia sống nhờ hút trộm. Bịt khe lại là nó hết hơi. Khe nào sáng lên rồi tối đi mới là thật.' },
    ],
  },
  25: {
    'a-long': [
      { who: 'A Long', say: 'Thằng nhóc này bốc hàng ở kho nhà tôi. Tháng trước vác một bao còn kêu, tháng này đứng không mà sụm gối.' },
      { who: 'Lục Phi', say: 'Anh đứng chặn cửa trước. Lão thợ xăm mà ra thì giữ lại.' },
      { who: 'A Long', say: 'Lão ấy bé bằng nửa tôi. Nhưng mấy con quạ thì tôi không thích.' },
    ],
  },
  28: {
    'thiet-thinh-lan': [
      { who: 'Thiết Thịnh Lan', say: 'Tôi đập thử một chùy vào tơ, chùy dính luôn trên đó. Mất một tay rồi, còn một tay.' },
      { who: 'Lục Phi', say: 'Vậy chị canh cổng. Có gã người Nam Dương hay lảng vảng quanh đây, gã mà thổi còi thì chặn giúp tôi.' },
      { who: 'Thiết Thịnh Lan', say: 'Được. Con nhện nó nhổ tơ đón đầu đấy, thấy vòng đỏ thì chậm lại hay lách ra, đừng cắm đầu chạy vào.' },
    ],
  },
  30: {
    'kho-dang': [
      { who: 'Khổ Đăng', say: 'Bần tăng tụng bảy hôm, người chết không đi. Lần này không phải tụng nhầm bài, bần tăng xem lại ba lần rồi.' },
      { who: 'Lục Phi', say: 'Anh ấy bị đóng đinh lại trong nhà. Đại sư ra ngoài sân đợi, xong tôi gọi.' },
      { who: 'Khổ Đăng', say: 'Rối gỗ sợ thước thợ mộc. Cung đỏ là lành, cung đen là dữ, thí chủ nhìn cho kỹ hãy đánh.' },
    ],
  },
  26: {
    'kinh-kiem': [
      { who: 'Kinh Kiếm', say: 'Tôi xem mộ rồi, dưới hũ tro còn một cái xác nữa. Cái đó mới gây hạn. Bà cụ bị đốt oan.' },
      { who: 'Lục Phi', say: 'Nên nó mới giận tới vậy.' },
      { who: 'Kinh Kiếm', say: 'Nó sợ nước. Nhưng trên xà nó chạy nhanh lắm, cậu tạt vào chỗ nó đang đứng thì chỉ ướt cái xà. Tạt vào chỗ nó sắp tới.' },
    ],
  },
  23: {
    'gia-ban-tien': [
      { who: 'Giả Bán Tiên', say: 'Từ lúc qua cổng nó im thin thít. Nó mà im là tôi sợ hơn nó kêu.' },
      { who: 'Lục Phi', say: 'Ai tới gần giếng thì nó sẽ gọi tên chỗ đó. Ông xách lồng treo lên giá giếng giúp tôi.' },
      { who: 'Giả Bán Tiên', say: 'Thế con búp bê kia chỉ đường cho ai?' },
      { who: 'Lục Phi', say: 'Lúc thì chỉ cái lọ, lúc thì chỉ bậy. Nghe vẹt, đừng nhìn búp bê.' },
    ],
    'luong-ca': [
      { who: 'Lương ca', say: 'Người quét rác tên trong sổ lương cũ, nghỉ việc đúng ngày công viên đóng cửa. Không ai trả lương mà vẫn quét.' },
      { who: 'Lục Phi', say: 'Anh có ngửi thấy mùi không?' },
      { who: 'Lương ca', say: 'Có. Tôi làm nghề này hai mươi năm, mùi đó không phải của người sống. Cậu cứ làm việc của cậu, tôi canh cổng.' },
    ],
  },
};

/** Đạo diễn Trương, Bạch Tam Thái Nãi, Tiểu Văn, Ngô Hắc, Uông Tử Thông: nghe xong thì ra manh mối. */
export const NGUOI_GIU_AN = [
  { who: 'Đạo diễn Trương', say: 'Đây, ấn với thẻ đều ở trong va li. Từ lúc qua tấm biển đường cụt, hai tấm thẻ cứ ấm dần lên.' },
  { who: 'Lục Phi', say: 'Tên trên thẻ là hai người đi theo ông nội ông năm đó.' },
  { who: 'Đạo diễn Trương', say: 'Cha tôi chỉ kể ông nội làm ăn khá, lên phố mở hiệu. Không ai trong nhà hỏi vốn ở đâu ra.' },
  { who: 'Lục Phi', say: 'Người ở đây thì vẫn còn đợi câu trả lời.' },
];

export const THAI_NAI = [
  { who: 'Bạch Tam Thái Nãi', say: 'Chàng trai, cháu cầm roi liễu mà bước nhẹ, thế là người biết phép. Ta ở núi này lâu rồi, lo thuốc men cho bà con.' },
  { who: 'Lục Phi', say: 'Bà biết chuyện năm đại hạn ạ?' },
  { who: 'Bạch Tam Thái Nãi', say: 'Họ đói mà vẫn gom đủ tiền, giao cho người giữ ấn. Rồi ngồi đầu làng ngóng. Người cuối cùng chết lúc vẫn quay mặt ra đường.' },
  { who: 'Lục Phi', say: 'Vậy lời nguyền không ở trong ấn, mà ở tấm bia.' },
  { who: 'Bạch Tam Thái Nãi', say: 'Phải. Gai của nó xoay thì chạy theo, cùng chiều. Còn bà con thì đừng đánh, cho họ ăn một bữa đi cháu.' },
];

export const TIEU_VAN = [
  { who: 'Tiểu Văn', say: 'Con thỏ dẫn anh tới đúng không? Nó cũng dẫn tôi. Ba hôm nay thú trong rừng cứ đứng quanh cái cây.' },
  { who: 'Lục Phi', say: 'Hôm qua cháy chỗ nào?' },
  { who: 'Tiểu Văn', say: 'Cái hốc đen dưới gốc. Nó tự quẹt cành lấy lửa, tôi dập phồng cả tay. Nó mà quẹt nữa anh cứ đánh cho tắt, đừng nương.' },
  { who: 'Lục Phi', say: 'Còn mấy quả thơm kia?' },
  { who: 'Tiểu Văn', say: 'Không phải quả đâu. Đừng ngửi gần. Võ đại ca ngửi một cái, ngủ từ trưa tới tối.' },
];

export const NGO_HAC = [
  { who: 'Ngô Hắc', say: 'Đây, lệnh bài thật, anh sờ đi. Trong lệnh ghi nó già lắm, lưng còng, tay chân đeo xích.' },
  { who: 'Lục Phi', say: 'Em có mang theo gì để bắt nó không?' },
  { who: 'Ngô Hắc', say: 'Một lá bùa đen. Đúng một lá. Em sợ dán lệch lắm.' },
  { who: 'Lục Phi', say: 'Anh đánh cho nó đứng yên, em dán. Sáu cái xác nó sai đi thì để anh dùng chuông dắt về ngăn.' },
  { who: 'Ngô Hắc', say: 'Anh nhớ đừng đứng trước mặt nó lúc nó hít vào. Hít xong là nó thở ra đó.' },
];

export const TU_THONG = [
  { who: 'Uông Tử Thông', say: 'Suỵt, nói nhỏ thôi. Cô ấy hay thẹn. Anh thấy cô ấy cười chưa?' },
  { who: 'Lục Phi', say: 'Tôi thấy sợi chỉ ở chân cậu. Ai buộc?' },
  { who: 'Uông Tử Thông', say: 'Tôi tự buộc. Cô ấy đưa cho đầu chỉ, bảo buộc rồi thì không ai bỏ ai nữa. Trước giờ có ai nói với tôi câu đó đâu.' },
  { who: 'Lục Phi', say: 'Cậu gọi cô ấy tên gì?' },
  { who: 'Uông Tử Thông', say: 'Thì... Vi. À không. Lạ nhỉ, tôi chưa hỏi tên cô ấy bao giờ.' },
];

/** Sở Mộng Ly, quản lý khách sạn, Cao Tứ Hải, Ôn Như Ngọc: nghe xong thì ra manh mối. */
export const MONG_LY = [
    { who: 'Sở Mộng Ly', say: 'Cậu nhìn đi, không cần tránh. Phấn dày cỡ nào cũng loang ra được.' },
    { who: 'Lục Phi', say: 'Từ lúc nào?' },
    { who: 'Sở Mộng Ly', say: 'Cảnh bồn tắm. Nước đang trong thì đen lại, có một bàn tay sờ lên má tôi. Tôi vẫn diễn tới hết, đạo diễn khen thật quá.' },
    { who: 'Lục Phi', say: 'Để tôi đắp thử ít tro nhang. Xót đấy.' },
    { who: 'Sở Mộng Ly', say: '... Nó đang kêu. Không phải tôi kêu, là vết đen kêu.' },
  ];
export const QUAN_LY = [
    { who: 'Quản lý khách sạn', say: 'Cậu làm ơn nói lại với báo chí giúp tôi! Khách sạn này ba mươi năm, chưa ai chết ở đây hết, một người cũng không!' },
    { who: 'Lục Phi', say: 'Vậy tin đồn từ đâu?' },
    { who: 'Quản lý khách sạn', say: 'Đoàn phim. Họ thuê cả tầng, họ tự đồn. Giờ thì tối nào ống nước cũng kêu, thợ mở ra toàn thấy tóc.' },
    { who: 'Lục Phi', say: 'Không phải ma nhà ông. Có người mang tới.' },
  ];
export const TU_HAI = [
    { who: 'Cao Tứ Hải', say: 'Đứng chắn nắng cho tôi! ... Cậu là thầy Lục? Bao nhiêu tiền cũng được.' },
    { who: 'Lục Phi', say: 'Ông nhắm mắt lại, tôi lăn quả trứng này.' },
    { who: 'Cao Tứ Hải', say: 'Ấm... đỡ ngứa. Sao cậu im thế?' },
    { who: 'Lục Phi', say: 'Trong lòng trắng có sợi đen, đang ngọ nguậy. Ông vứt của ai thứ gì, mà người ta dành dụm lâu lắm?' },
    { who: 'Cao Tứ Hải', say: 'Tôi vứt nhiều thứ lắm, ai mà nhớ.' },
  ];
export const NHU_NGOC = [
    { who: 'Ôn Như Ngọc', say: 'Tôi châm hai mươi bốn kim, giữ cho trùng khỏi bò lên não. Được tới tối nay thôi.' },
    { who: 'Lục Phi', say: 'Thầy từng gặp cổ sư họ Miêu chưa?' },
    { who: 'Ôn Như Ngọc', say: 'Một lần. Bọ đá của họ cắn vào thì da cứng như đá cuội, lộn người liền hai vòng là văng ra. Đừng đứng nhìn.' },
    { who: 'Ôn Như Ngọc', say: 'Con rết đỏ thì nối mạng với chủ nó. Cậu đánh cho nó mệt là đủ. Bà ấy còn một đứa con gái phải nuôi.' },
  ];

/** Quách Nhị Thuận kể chuyện hái trộm dưa. */
export const NHI_THUAN = [
    { who: 'Quách Nhị Thuận', say: 'Đừng lại gần, tay tôi lở hết rồi. Tôi đem mấy quả lên trả mà không dám xuống ruộng.' },
    { who: 'Lục Phi', say: 'Anh hái dưa lúc nào?' },
    { who: 'Quách Nhị Thuận', say: 'Sáng sớm, sương dày. Tôi tưởng ruộng hoang. Lúc cắt cuống có tiếng khóc, tôi cứ nghĩ là cáo.' },
    { who: 'Lục Phi', say: 'Có ai đuổi theo không?' },
    { who: 'Quách Nhị Thuận', say: 'Một ông lão gù, chân thấp chân cao, đi tới bìa ruộng thì đứng lại. Ông ấy không nói gì, chỉ chỉ tay vào mấy quả dưa. Giờ nghĩ lại, chắc là bảo tôi đừng ăn.' },
  ];

/** Thiết Kiều Sơn, Miêu Quế Hoa, Chu Tú Quân, Đồ sư phụ, Đồ đại tẩu: nghe xong thì ra manh mối. */
export const THIET_KIEU_SON = [
  { who: 'Thiết Kiều Sơn', say: 'Tôi đánh nhau ba mươi năm, chưa thua ai. Vậy mà nó nằm trong bụng con gái tôi, đao nào với tới.' },
  { who: 'Thiết Thịnh Lan', say: 'Con không đau lắm. Chỉ lúc nào có tiếng trống thì nó... nó quay đầu lại.' },
  { who: 'Lục Phi', say: 'Đừng ai lại gần đình. Tôi với Hổ Tử không nghe theo câu chú ấy được, để tôi vào.' },
  { who: 'Thiết Kiều Sơn', say: 'Tôi để ý rồi. Trống vang mà mình đứng im thì nó không tìm thấy tim mình. Vang xong thì đất chỗ đó nổ, phải đi ngay.' },
];

export const QUE_HOA_GAC = [
  { who: 'Miêu Quế Hoa', say: 'Nửa đêm nửa hôm bắt người ta ra đứng gió. Con rồng của tôi canh đầu hẻm, bướm của Tố Tố canh cuối hẻm. Một canh giờ thôi đấy.' },
  { who: 'Lục Phi', say: 'Một canh giờ là đủ. Nó đuổi người có nhanh không chị?' },
  { who: 'Miêu Quế Hoa', say: 'Nhanh hơn cậu đi, chậm hơn cậu chạy. Nhưng nó kéo theo cả chùm lòng thòng phía sau, quẹo không gọn.' },
  { who: 'Miêu Tố Tố', say: 'Nó sợ gai. Lúc nãy bay ngang cái cọc, nó né hẳn sang một bên.' },
];

export const CHU_TU_QUAN = [
  { who: 'Chu Tú Quân', say: 'Camera cứ mười hai giờ là nhiễu. Tôi thử ngồi canh, quay ra châm điếu thuốc, thấy sau gáy lạnh toát.' },
  { who: 'Lục Phi', say: 'Người thợ nghỉ việc sau cùng tên gì?' },
  { who: 'Chu Tú Quân', say: 'Phùng Dũng. Mặt Rỗ đưa giấy xin nghỉ giúp. Mà lạ, dép nó còn ở kia, nửa tháng lương cũng chưa lấy.' },
  { who: 'Lục Phi', say: 'Anh Mặt Rỗ sao cứ đứng dựa tường thế?' },
  { who: 'Mặt Rỗ', say: 'Tôi... tôi quen vậy. Ở đây đừng có quay lưng ra ngoài.' },
];

export const DO_SU_PHU = [
  { who: 'Đồ sư phụ', say: 'Sư phụ tôi dặn ba con không được giết: heo quỳ, heo khóc, heo biết nhìn người. Con này phạm cái thứ ba.' },
  { who: 'Lục Phi', say: 'Vậy sao bác còn nhận lời?' },
  { who: 'Đồ sư phụ', say: 'Vì nó đã ăn người. Con như vậy thì phải giết, mà phải xin lỗi trước.' },
  { who: 'Đồ sư phụ', say: 'Nó húc thì đừng chạy trước mũi nó. Nó đâm vách rồi dội lại, chỗ an toàn là chỗ không nằm trên đường dội.' },
];

export const DO_DAI_TAU = [
  { who: 'Đồ đại tẩu', say: 'Đừng nhìn tôi. Cậu cứ đứng đó mà hỏi.' },
  { who: 'Lục Phi', say: 'Bác ngồi sát đèn thì thấy đỡ hơn không?' },
  { who: 'Đồ đại tẩu', say: 'Đỡ. Sáng ra tôi soi gương, mũi xẹp lại được một chút. Rời đèn là nó nặng xuống.' },
  { who: 'Lục Phi', say: 'Người đứng ngoài cửa sổ có nói gì không?' },
  { who: 'Đồ đại tẩu', say: 'Không nói. Chỉ nhìn. Mà nhìn như... như mình nợ nó cái gì.' },
];

/** Màn 55–58: khách ghé tiệm và người gặp trong vụ. */
export const INTRO_SO_BON = [
  { who: 'Bệnh nhân số bốn', say: 'Tôi... tôi trốn ra được. Cửa tiệm này thấp quá. Đợi chút, tôi thu nhỏ lại.' },
  { who: 'Hổ Tử', say: 'Anh Phi ơi, anh ta vừa cao tới xà nhà mà!' },
  { who: 'Lục Phi', say: 'Anh bình tĩnh. Ở đây không có y tá.' },
  { who: 'Bệnh nhân số bốn', say: 'Khu đặc biệt chỉ cho bác sĩ vào. Bác sĩ Lâm ở trong đó, nói chuyện dễ nghe lắm. Dễ nghe lắm, nên tôi mới sợ.' },
  { who: 'Lục Phi', say: 'Sợ một người nói dễ nghe?' },
  { who: 'Bệnh nhân số bốn', say: 'Phòng số chín kìa. Người trong đó cứ khóc, bảo mình mới là bác sĩ.' },
  { who: 'Lục Phi', say: 'Hổ Tử, giữ cái áo blouse hôm trước. Chuyến này mình đi làm bác sĩ.' },
];

export const INTRO_THAI_HA = [
  { who: 'Khổ Đăng đại sư', say: 'Bần tăng đi ngang, xin chén nước. Sẵn tiện hỏi cậu Lục: một thôn mà một ngày làm tám đám tang thì có lạ không?' },
  { who: 'Hổ Tử', say: 'Một ngày tám đám? Dịch bệnh hả đại sư?' },
  { who: 'Khổ Đăng đại sư', say: 'Người ta nói là mấy cụ già. Mà tiền công trả gấp ba, lại dặn đi dặn lại là đừng quay đầu nhìn quan tài.' },
  { who: 'Lục Phi', say: 'Trả gấp ba để đừng nhìn. Vậy thì phải nhìn.' },
  { who: 'Khổ Đăng đại sư', say: 'Sư đệ Tịnh Không của bần tăng cũng theo. Đệ ấy còn nhỏ người, nhưng cái đầu thì cứng lắm.' },
  { who: 'Lục Phi', say: 'Hổ Tử, lấy ống mực với bao gạo nếp. Đại sư ngồi uống hết chén trà đã.' },
];

export const INTRO_LANG_CUONG_THI = [
  { who: 'Hà Gia Vĩ', say: 'Cậu Lục... tôi tới tạ tội. Hôm trước tôi định để các cậu chết thay người nhà mình.' },
  { who: 'Hổ Tử', say: 'Ông còn dám vác mặt tới!' },
  { who: 'Lục Phi', say: 'Để ông ấy nói. Trán ông đen tới chân mày rồi.' },
  { who: 'Hà Gia Vĩ', say: 'Tám đứa nhỏ đi phượt sau núi, lạc vào một cái làng. Đứa nào về cũng bảo ở đó có cây hoa đẹp lắm, nở dưới trăng. Rồi đứa nào cũng...' },
  { who: 'Lục Phi', say: 'Bụi đỏ là phấn hoa. Ai chạm vào người chúng cũng dính. Muốn giải thì phải lấy hoa từ chính cái cây đó.' },
  { who: 'Hà Gia Vĩ', say: 'Đêm nay trăng tròn. Tôi không dám xin, nhưng cả thôn ai cũng đen trán rồi.' },
  { who: 'Lục Phi', say: 'Đường đi thế nào, ông vẽ ra đây.' },
];

export const INTRO_DUONG_MINH_DUC = [
  { who: 'Lương ca', say: 'Thẻ nhớ của Cố Chi Viễn đăng lên rồi, cả thành phố đang đọc. Tôi tra thêm người bỏ tiền xây Thanh Sơn.' },
  { who: 'Lục Phi', say: 'Ai?' },
  { who: 'Lương ca', say: 'Đường Minh Đức. Cô nhi viện Trăng Đỏ ngày trước cũng là tiền của ông ta. Trên giấy tờ thì sạch bong, nhà từ thiện có tiếng.' },
  { who: 'Hổ Tử', say: 'Sen đỏ dưới nền bệnh viện, trăng đỏ ở cô nhi viện... Lại còn cái cây kia nữa.' },
  { who: 'Lục Phi', say: 'Ba dấu giày trên núi cũng chưa biết là của ai. Có người đi trước mình một bước, mà lần nào cũng vậy.' },
  { who: 'Lương ca', say: 'Cậu định làm gì?' },
  { who: 'Lục Phi', say: 'Mở tiệm. Kiểu gì rồi họ cũng tới cầm một món.' },
];

export const SO_BON = [
  { who: 'Bệnh nhân số bốn', say: 'Suỵt! Ngồi xuống! Cô ấy ghét người cao. Ngồi xuống thì cô ấy tưởng mình là cái ghế.' },
  { who: 'Hổ Tử', say: 'Anh ta vừa mới đụng trần, giờ còn thấp hơn em.' },
  { who: 'Lục Phi', say: 'Trong lưng cô y tá có gì vậy anh?' },
  { who: 'Bệnh nhân số bốn', say: 'Có thằng Chó. Nó cứ tưởng nó là chó, chạy thẳng đuột, không biết quẹo. Cô ấy đứng trước mặt nó cũng cắn luôn!' },
  { who: 'Lục Phi', say: 'Vậy là tôi biết phải đứng chỗ nào rồi.' },
];

export const LAM_BAC_SI = [
  { who: 'Bác sĩ Lâm', say: 'Người ngoài à? May quá. Tôi họ Lâm, ở lại trông bệnh nhân. Các anh cứ đi sát tôi là an toàn.' },
  { who: 'Lục Phi', say: 'Bác sĩ có biết Cố Chi Viễn không?' },
  { who: 'Bác sĩ Lâm', say: 'Phòng số chín. Anh ta cứ tự nhận mình là bác sĩ. Triệu chứng điển hình. Anh ta nói gì cũng đừng tin.' },
  { who: 'Hổ Tử', say: 'Trên trán bác sĩ có sẹo kìa. Ba cái thẳng hàng.' },
  { who: 'Bác sĩ Lâm', say: 'Tai nạn nghề nghiệp thôi.' },
  { who: 'Lục Phi', say: '(nói nhỏ) Chân ông ta đi dép bệnh nhân. Hổ Tử, lùi lại gần cửa.' },
];

export const CO_CHI_VIEN_THAT = [
  { who: 'Cố Chi Viễn', say: 'Đừng... đừng gọi tôi là số chín. Hắn mới là số chín.' },
  { who: 'Lục Phi', say: 'Ông tới tiệm tôi rồi, ông nhớ không? Ông gõ cửa ba cái.' },
  { who: 'Cố Chi Viễn', say: 'Tôi với cậu bạn nhà báo vào đây tìm bằng chứng. Hắn thông minh, cái gì cũng đoán ra trước. Hắn đổi áo cho tôi.' },
  { who: 'Lục Phi', say: 'Hắn dâng nhựa đen lên thì chạy đâu?' },
  { who: 'Cố Chi Viễn', say: 'Có mấy chỗ khô, nó trôi. Đừng đứng yên. Còn khi hắn hóa ra ba người, nhớ là chỉ một câu thật. Hắn thích người ta phải suy luận.' },
];

export const HA_GIA_VI = [
  { who: 'Hà Gia Vĩ', say: 'Các thầy tới rồi. Cơm nước xong thì vào làm lễ, nhớ quay lưng lại quan tài. Nghe gì cũng đừng ngoái.' },
  { who: 'Hổ Tử', say: 'Sao trên bàn toàn cơm cắm đũa thế này?' },
  { who: 'Hà Gia Vĩ', say: 'Tục... tục ở đây nó vậy.' },
  { who: 'Lục Phi', say: 'Mấy cụ mất vì bệnh gì?' },
  { who: 'Hà Gia Vĩ', say: 'Già. Già rồi thì mất thôi. Cả tám cụ.' },
  { who: 'Lục Phi', say: 'Tám cụ già mà ngoài sân phơi toàn giày leo núi. Bác Hà, trán bác đen lắm rồi đấy.' },
];

export const KHO_DANG_LINH = [
  { who: 'Khổ Đăng đại sư', say: 'Cậu Lục, sau lưng bần tăng có tiếng cào. Bần tăng gõ mõ to hơn thì nó cào to hơn.' },
  { who: 'Lục Phi', say: 'Dây mực còn nguyên không đại sư?' },
  { who: 'Khổ Đăng đại sư', say: 'Đứt một sợi ở cỗ bị nứt. Con này nhảy thẳng thì nhanh, quay người thì chậm. Cầm dây chạy quanh nó một vòng là nó cứng đơ.' },
  { who: 'Tịnh Không', say: 'Sư huynh thử rồi. Chạy được nửa vòng thì sư huynh đòi ngồi nghỉ.' },
  { who: 'Khổ Đăng đại sư', say: 'A di đà Phật, chuyện đó không cần kể.' },
];

export const TINH_KHONG = [
  { who: 'Tịnh Không', say: 'Lục thí chủ, nói khẽ thôi. Đệ đếm rồi, cả làng có mười hai người đứng quanh cây.' },
  { who: 'Lục Phi', say: 'Họ có thấy chú không?' },
  { who: 'Tịnh Không', say: 'Lúc cúi lạy thì không. Lúc ngẩng lên, có con thỏ chạy ngang, cả làng cùng quay đầu một lượt. Con thỏ đứng im thì họ lại thôi.' },
  { who: 'Hổ Tử', say: 'Vậy cứ chơi trò đứng tượng là được.' },
  { who: 'Tịnh Không', say: 'Trước khi ngẩng lên người họ run run. Thí chủ thấy run là dừng tay ngay nhé.' },
];

export const INTRO_HUYET_DA_LA = [
  { who: 'Khổ Đăng đại sư', say: 'Cậu Lục, làng cương thi còn một chuyện chưa xong. Sau làng có con dốc, đi hết dốc là vách núi.' },
  { who: 'Lục Phi', say: 'Trên vách có gì?' },
  { who: 'Khổ Đăng đại sư', say: 'Một cây Mạn Đà La già, hoa đỏ như máu. Bần tăng thấy một lão đạo cụt tay ngồi canh dưới gốc, dắt theo hai đứa trẻ.' },
  { who: 'Hổ Tử', say: 'Cụt tay thì lên núi canh hoa làm gì?' },
  { who: 'Lục Phi', say: 'Quả của cây ấy ăn vào mọc lại được tay chân. Nhưng thứ mọc ra chưa chắc là của mình.' },
  { who: 'Khổ Đăng đại sư', say: 'Bần tăng lo cho hai đứa trẻ. Mình đi ngay đêm nay được không?' },
];

export const INTRO_MAT_NA = [
  { who: 'Hướng đại sư', say: 'Lục chưởng quỹ, tôi dẫn một người bạn tới. Ông Lê Hoài Dương, buôn đồ cổ, người thật thà.' },
  { who: 'Lục Phi', say: 'Ông cầm món gì?' },
  { who: 'Hướng đại sư', say: 'Không cầm. Có cái mặt nạ vàng, ai đeo cũng gặp họa, giờ nó biến mất rồi. Người cuối cùng giữ nó họ Dịch.' },
  { who: 'Hổ Tử', say: 'Dịch... Dịch Dung Sư? Ông già bán đạo cụ quay phim đó hả?' },
  { who: 'Hướng đại sư', say: 'Chúng tôi tìm được nhà hắn. Sau gương bàn phấn có một căn phòng. Tôi đứng ngoài cửa mà nghe trong đó có tiếng cười.' },
  { who: 'Lục Phi', say: 'Vào thì nhớ một điều: nó cười mặc nó, mình đừng cười theo.' },
];

export const INTRO_YEU_GOI = [
  { who: 'Kinh Kiếm', say: 'Lục Phi, anh họ tôi ngủ ba ngày rồi chưa dậy. Bệnh viện bảo mọi thứ bình thường.' },
  { who: 'Lục Phi', say: 'Trong lúc ngủ anh ấy có nói gì không?' },
  { who: 'Kinh Kiếm', say: 'Cười. Cười suốt. Gọi vợ, mà gọi sai tên. Chị dâu tôi ngồi ngay bên cạnh khóc cả đêm.' },
  { who: 'Hổ Tử', say: 'Mơ đẹp quá không chịu về đây mà.' },
  { who: 'Lục Phi', say: 'Thắp một cây nến, tôi vào mộng tìm anh ấy. Nến cháy hết mà chưa ra thì gọi tên tôi ba lần.' },
  { who: 'Kinh Kiếm', say: 'Tôi đi cùng. Lạ người thì anh ấy không theo đâu.' },
];

export const INTRO_DO_TE = [
  { who: 'Lương ca', say: 'Mưa ba đêm, ba người đi taxi mất tích. Xe thì tìm được cả, lần nào ghế lái cũng ướt sũng.' },
  { who: 'Lục Phi', say: 'Ghế sau thì sao?' },
  { who: 'Lương ca', say: 'Khô. Đêm qua cậu Tiểu Ninh đội tôi bám theo, suýt nữa không về. Cậu ấy bảo cái thứ đó tháo mặt ra vắt nước.' },
  { who: 'Hổ Tử', say: 'Tháo mặt... Quỷ Da Người! Em tưởng nó chết ở phim trường rồi chứ?' },
  { who: 'Lục Phi', say: 'Da còn một mảnh thì nó còn. Lần này nó mặc nhầm áo của người chết đuối, nên đi đâu cũng có nước.' },
  { who: 'Lương ca', say: 'Xe đang nằm ở ngõ trọ ven sông Lan Đình. Trời lại sắp mưa.' },
];

export const INTRO_NAM_QUY = [
  { who: 'Lê Hoài Dương', say: 'Lục chưởng quỹ, tôi lại tới làm phiền. Lần này không phải chuyện của tôi, là của giáo sư Đinh, bạn cũ.' },
  { who: 'Lục Phi', say: 'Giáo sư gặp chuyện gì?' },
  { who: 'Lê Hoài Dương', say: 'Ở thôn Long Môn có một ngôi mộ mọc nấm. Nấm trắng, mọc thành vòng, đêm nào cũng khóc như trẻ con.' },
  { who: 'Hổ Tử', say: 'Có ai hái ăn chưa?' },
  { who: 'Lê Hoài Dương', say: 'Có. Nên tôi mới tới đây.' },
  { who: 'Lục Phi', say: 'Hổ Tử, xếp đồ. Mang nhiều nến vào.' },
];

export const INTRO_NGUOI_GIAY = [
  { who: 'Lê Hoài Dương', say: 'Lục chưởng quỹ, tôi dậy ở ghế lái, giữa đường đèo. Ba người ngồi sau xe thì không thấy đâu.' },
  { who: 'Lục Phi', say: 'Xe có khóa cửa không?' },
  { who: 'Lê Hoài Dương', say: 'Khóa. Kính còn nguyên. Trên ghế Hổ Tử có một người giấy, mặc đúng cái áo cậu ấy mặc.' },
  { who: 'Lục Phi', say: 'Có nghe tiếng gì trước lúc ngủ không?' },
  { who: 'Lê Hoài Dương', say: 'Tiếng kèn đưa tang. Xa lắm. Tôi còn nghĩ nhà ai mà đưa đêm.' },
  { who: 'Lục Phi', say: 'Người giấy không đi một mình được. Phải có người thợ đứng sau. Ông ở lại xe, tôi đi theo vệt tiền giấy.' },
];

export const INTRO_NGOC_DIEN = [
  { who: 'Trần Kim Phát', say: 'Lục chưởng quỹ nhìn tôi xem, hôm nay tôi có đẹp không?' },
  { who: 'Hổ Tử', say: 'Anh Phát... cái má bên trái của anh đâu rồi?' },
  { who: 'Trần Kim Phát', say: 'Đừng đùa. Mới hôm qua có một cô khen da tôi mịn như ngọc.' },
  { who: 'Lục Phi', say: 'Cô ấy khen xong có đụng tay vào không?' },
  { who: 'Trần Kim Phát', say: 'Có vuốt một cái. Ở Ngọc Dung Cư, chỗ làm đẹp mới mở. Khách xếp hàng dài ra tới ngõ.' },
  { who: 'Lục Phi', say: 'Làm đẹp cho người khác mà lấy mặt làm tiền công. Hổ Tử, gọi A Long, tối nay mình đi làm khách.' },
];

export const INTRO_HO_LY = [
  { who: 'Hồng tỷ', say: 'Ngọc Diện chết rồi, nhưng thiệp mời của nó vẫn còn hạn. Đêm nay miếu hồ tiên mở tiệc.' },
  { who: 'Lục Phi', say: 'Mời nó hay mời ai cầm thiệp?' },
  { who: 'Hồng tỷ', say: 'Cáo nhận khách bằng mũi. Cậu quệt ít phấn của nó lên mặt, đi vào cửa chính.' },
  { who: 'Hổ Tử', say: 'Nhỡ trong tiệc có đứa nhận ra thì sao?' },
  { who: 'Hồng tỷ', say: 'Thì nhớ trong nhà đó có hai chị em không ưa nhau. Một con ba đuôi, một con cụt đuôi.' },
  { who: 'Lục Phi', say: 'Trong kho tiệm còn hòn đá xúi quẩy. Mài một gói mang theo là vừa.' },
];

export const INTRO_SU_TU = [
  { who: 'Hồng tỷ', say: 'Cuốn sổ cậu lấy về, tôi đọc ba đêm rồi. Có một cái tên quen: Chu Thủ Chính.' },
  { who: 'Lục Phi', say: 'Thầy phong thủy?' },
  { who: 'Hồng tỷ', say: 'Mới đặt cho hộp đêm Victoria một đôi sư tử đá. Từ hôm đó cả con phố ế khách, riêng nhà ấy đông nghịt.' },
  { who: 'Hổ Tử', say: 'Tiệm ngâm chân của anh Phát ở đối diện mà! Hèn gì than mãi.' },
  { who: 'Lục Phi', say: 'Sư tử há miệng ra đường là nuốt lộc của người đi đường. Để xem nó nuốt được bao nhiêu.' },
];

export const INTRO_DAO_RAN = [
  { who: 'Hồng tỷ', say: 'Kinh Kiếm gửi tin về từ bến sông. Có người dẫn đường kẹt trên đảo rắn, ba ngày rồi chưa ra.' },
  { who: 'Hổ Tử', say: 'Đảo rắn mà cũng có người ra chơi hả?' },
  { who: 'Hồng tỷ', say: 'Có nhà sưu tầm trả giá cao cho một quả trứng đá. Người lên lấy thì đông, người về thì ít.' },
  { who: 'Lục Phi', say: 'Người xưa dựng cột đá khắp đảo đó. Con rắn không hỏi tên tuổi ai, chỉ đo cao thấp.' },
  { who: 'Hồng tỷ', say: 'Phi đao mang theo đủ vào. Nghe nói con rắn đó có hai cái đầu, không biết đầu nào nói thật.' },
];

export const INTRO_NEN_QUY = [
  { who: 'Triệu Hương Cần', say: 'Cậu chủ ơi, chồng tôi lái taxi, hiền lắm. Tuần trước chở một nhà sư, người ta cho cây nến.' },
  { who: 'Lục Phi', say: 'Anh ấy đốt rồi?' },
  { who: 'Triệu Hương Cần', say: 'Ước có nhà. Sáng ra anh chỉ vào căn phòng trọ, khoe phòng khách rộng quá. Tôi chỉ thấy vách mốc.' },
  { who: 'Hổ Tử', say: 'Rồi giờ anh ấy ở đâu chị?' },
  { who: 'Triệu Hương Cần', say: 'Đi trả lễ. Một ngôi chùa trên đồi. Tôi hỏi khắp vùng, không ai biết đồi đó có chùa.' },
  { who: 'Lục Phi', say: 'Ngồi lên bệ Phật mà ăn lời cầu xin thì không phải sư. Chị dẫn đường.' },
];

export const INTRO_THUONG_XA = [
  { who: 'Lương ca', say: 'Cái thương xá Vải Thiều mới mở đó, đêm nào bảo vệ cũng xin nghỉ việc.' },
  { who: 'Lục Phi', say: 'Chỗ đó hồi trước là chợ vải.' },
  { who: 'Lương ca', say: 'Chợ cháy, chết nhiều người. Chủ mới xây đè lên, còn mời một đạo sĩ vẽ cho cái mái kính đẹp lắm.' },
  { who: 'Lục Phi', say: 'Mái kính úp lên đất có người chết cháy. Vậy là đậy nắp, không phải xây mái.' },
  { who: 'Lương ca', say: 'Có cậu thợ trang điểm cho người đã khuất đang chờ ở cửa sau. Cậu đó nói nhìn thấy bọn họ.' },
];

export const INTRO_PHU_KE = [
  { who: 'Lương ca', say: 'Cái màn hình số sáu trong phòng bảo vệ, tôi tua lại rồi. Không có căn phòng nào như vậy trong thương xá.' },
  { who: 'Lục Phi', say: 'Phòng xếp nến với một cỗ quan, có người ngủ gật mà tay vẫn viết chữ trên tro.' },
  { who: 'Lương ca', say: 'Ông ta viết đúng ba chữ, rồi mới tỉnh. Ba chữ đó là tên cậu.' },
  { who: 'Hổ Tử', say: 'Anh Phi, sáng nay có người đưa thiệp tới. Nhà Thượng Quan mời uống trà.' },
  { who: 'Lục Phi', say: 'Trùng hợp quá thì không phải trùng hợp. Cầm theo nến trắng, họ nói gì cũng đừng gật.' },
];

export const INTRO_SA_TRUNG = [
  { who: 'Lê Hoài Dương', say: 'Lục chưởng quỹ, tôi lấy bức ảnh Côn Luân ra xem lại. Ngón tay băng trong hộp cứ xoay về hướng tây bắc.' },
  { who: 'Lục Phi', say: 'Bên đó chỉ có sa mạc.' },
  { who: 'Kinh Kiếm', say: 'Ta đi cùng. Người nhà họ Lôi nhận dẫn đường, họ quen cát như ngươi quen sổ sách.' },
  { who: 'Hổ Tử', say: 'Em gói ba mươi cái bánh bao rồi. Sa mạc có chỗ hấp lại không anh?' },
  { who: 'Lục Phi', say: 'Có chỗ hấp em thì có. Mang nhiều nến trắng, thứ sống dưới cát sợ lửa.' },
];

export const INTRO_CA_NU = [
  { who: 'Lôi Đại', say: 'Tối nay dựng trại ở đây. Đốt lửa to, đừng để tắt trước nửa đêm.' },
  { who: 'Trương Thái Hư', say: 'Bần đạo nghe thấy tiếng lục lạc từ lúc mặt trời lặn. Mà lạc đà của ta đâu có đeo lục lạc.' },
  { who: 'Hổ Tử', say: 'Có người hát nữa. Hát hay lắm, buồn muốn khóc.' },
  { who: 'Lục Phi', say: 'Em nghe được lời không?' },
  { who: 'Hổ Tử', say: 'Được. Cô ấy hỏi mình sắp tới nhà chưa.' },
  { who: 'Lục Phi', say: 'Đừng trả lời. Tối nay anh canh lửa với em.' },
];

export const INTRO_CUU_TINH = [
  { who: 'Kinh Kiếm', say: 'Khe đá đi được. Bên kia là một tòa thành, nhà nào cũng bị cát lấp tới cửa sổ.' },
  { who: 'Lê Hoài Dương', say: 'Trời bên đó không sáng cũng không tối. Đồng hồ của tôi đứng rồi.' },
  { who: 'Kinh Kiếm', say: 'Trên đường bày chín cỗ quan sơn đỏ. Lôi Nhị lỡ chạm một cỗ, cánh tay đang chảy thành cát.' },
  { who: 'Lục Phi', say: 'Đừng ai chạm thêm. Trận này có chìa khóa, tìm đúng cỗ thì cứu được tay anh ấy.' },
  { who: 'Hổ Tử', say: 'Còn tìm sai thì sao anh?' },
  { who: 'Lục Phi', say: 'Thì mình nhẹ đi vài cân. Mang gạo nếp theo.' },
];

export const INTRO_LANG_VUONG = [
  { who: 'Lê Hoài Dương', say: 'Ba cái chìa vừa khít ổ khóa đá dưới chân thành. Nhưng trước cửa có rất nhiều tượng người bằng cát.' },
  { who: 'Lục Phi', say: 'Tượng kiểu gì?' },
  { who: 'Lê Hoài Dương', say: 'Kiểu đang chạy.' },
  { who: 'Chu Thủ Chính', say: 'Chỉ là đồ trang trí của người xưa thôi. Chưởng quỹ cứ vào trước, chúng tôi theo sau.' },
  { who: 'Lục Phi', say: 'Ông Chu đi cạnh tôi cho vui. Hổ Tử, đưa anh phi đao răng chó, nghe trong kia có tiếng thở.' },
];

export const INTRO_ANH_SAT = [
  { who: 'Hổ Tử', say: 'Anh Phi... dưới chân em thiếu cái gì đó.' },
  { who: 'Lục Phi', say: 'Giày còn đủ hai chiếc mà.' },
  { who: 'Hổ Tử', say: 'Cái bóng. Em mất cái bóng rồi.' },
  { who: 'Lê Hoài Dương', say: 'Lúc nãy có ai đâm tôi từ phía sau. Quay lại thì không có người, chỉ có bóng tôi trên tường.' },
  { who: 'Lục Phi', say: 'Có kẻ thuê sát thủ đi theo mình từ quán trọ. Gỗ táo sét đánh còn bao nhiêu lấy hết ra, tìm chỗ nào sáng mà đứng.' },
];

export const INTRO_DONG_HO = [
  { who: 'Phương Giai Hân', say: 'Ở đây có nhận xem đồng hồ không? Chồng tôi mua về một tháng, nó chạy lúc nhanh lúc chậm.' },
  { who: 'Lục Phi', say: 'Đồng hồ cũ thì hay vậy.' },
  { who: 'Phương Giai Hân', say: 'Nó chạy nhanh bao nhiêu thì chồng tôi già đi bấy nhiêu. Anh ấy mới ba mươi.' },
  { who: 'Hổ Tử', say: 'Cái ông chống gậy ngoài cửa... là chồng chị hả?' },
  { who: 'Lục Phi', say: 'Chị hỏi anh ấy nợ ai. Đồ cổ không tự dưng ghét người mua. Hổ Tử, lấy lông gà trống.' },
];

export const INTRO_CO_LUOI = [
  { who: 'Đại Đình', say: 'Chưởng quầy, anh có thu đồ nghe lén không? Trong phòng tập của tụi tôi chắc bị gài máy.' },
  { who: 'Lục Phi', say: 'Nghe thấy gì mà nghĩ vậy?' },
  { who: 'Đại Đình', say: 'Nghe Nhị Điều chửi tôi hát như vịt. Nó thề không nói. Nó thì nghe tôi chửi nó đàn như cưa gỗ.' },
  { who: 'Hổ Tử', say: 'Vậy rốt cuộc ai nói?' },
  { who: 'Đại Đình', say: 'Giọng của tụi tôi, mà miệng tụi tôi ngậm. Tuần sau thi rồi, giờ không ai nhìn mặt ai.' },
  { who: 'Lục Phi', say: 'Gọi Miêu Tô Tô. Chuyện cái lưỡi thì phải hỏi người nuôi cổ.' },
];

export const THUONG_QUAN = [
  { who: 'Thượng Quan Vô Lượng', say: 'Lục chưởng quỹ chịu tới là quý. Ở đây không có người ngoài, cứ nói chuyện làm ăn.' },
  { who: 'Lục Phi', say: 'Làm ăn mà mời vào phòng không cửa sổ?' },
  { who: 'Thượng Quan Vô Lượng', say: 'Vị tiền bối trong kia sợ sáng. Ông ấy biết đường vào Quỷ Môn, cậu có chìa khóa. Chia đôi.' },
  { who: 'Lục Phi', say: 'Ông ấy nói thật hay nói dối, sao tôi biết?' },
  { who: 'Thượng Quan Vô Lượng', say: 'Trên bàn thờ tổ có cây nến chân ngôn. Cậu cứ việc thắp, nhà Thượng Quan không có gì phải giấu.' },
];

export const DONG_COT = [
  { who: 'Lục Phi', say: 'Chú ơi. Chú có nghe tôi nói không?' },
  { who: 'Người đồng cốt', say: '...Trong kia lạnh lắm. Ông ta mượn tay tôi, mượn hoài không trả.' },
  { who: 'Lục Phi', say: 'Chú ngồi đây bao lâu rồi?' },
  { who: 'Người đồng cốt', say: 'Lúc ngồi xuống, con gái tôi học lớp một.' },
  { who: 'Lục Phi', say: 'Lát nữa chú nghe ba tiếng gõ thì buông gậy ra, chạy về phía có lửa.' },
];

export const LOI_DAI = [
  { who: 'Lôi Đại', say: 'Đừng giẫm chỗ cát mịn. Cát mịn là cát mới lật.' },
  { who: 'Lục Phi', say: 'Con gì lật?' },
  { who: 'Lôi Đại', say: 'Cha tôi gọi nó là mẹ của sa mạc. Con con thì chạy thẳng, không biết quẹo, cứ nấp sau đá là nó đâm đầu vào.' },
  { who: 'Lục Phi', say: 'Còn con mẹ?' },
  { who: 'Lôi Đại', say: 'Chưa ai gặp con mẹ rồi về kể. Trong kiện hàng đầu có bộ giáp vá trời, lỡ vào bụng nó thì mặc.' },
];

export const KINH_KIEM_SA_MAC = [
  { who: 'Kinh Kiếm', say: 'Nghe thấy không? Cứ mười hơi thở thì đập một cái.' },
  { who: 'Lục Phi', say: 'Tim nó nằm ở đâu?' },
  { who: 'Kinh Kiếm', say: 'Ngay dưới chân ngươi, sâu chừng ba tầng lầu. Ta có thể đâm, nhưng kiếm ta ngắn.' },
  { who: 'Lục Phi', say: 'Vậy để nó nuốt mình vào cho gần.' },
  { who: 'Kinh Kiếm', say: 'Ngươi luôn có những ý kiến rất tệ.' },
];

export const TRUONG_THAI_HU = [
  { who: 'Trương Thái Hư', say: 'Chưởng quỹ có nghe lục lạc không? Bần đạo đếm được năm cái, mà đều ở dưới đất.' },
  { who: 'Lục Phi', say: 'Đồ của đoàn buôn lạc đường?' },
  { who: 'Trương Thái Hư', say: 'Chôn theo người. Chuông không reo thì người không biết đã tới nơi, nên cứ đi mãi.' },
  { who: 'Lục Phi', say: 'Có cách nào tìm không?' },
  { who: 'Trương Thái Hư', say: 'Trên cọc buộc lạc đà còn một cái. Chuông cùng lò gọi nhau, lại gần thì nó tự rung.' },
];

export const HO_TU_CANH_LUA = [
  { who: 'Hổ Tử', say: 'Anh Phi, lửa em thổi hoài không lên. Gió ở đâu mà lạnh ngắt.' },
  { who: 'Lục Phi', say: 'Em thấy họ đi mấy hàng?' },
  { who: 'Hổ Tử', say: 'Bốn hàng. À không, ba. Lần nào cũng có một hàng trống, như chừa chỗ cho ai.' },
  { who: 'Lục Phi', say: 'Nhớ kỹ cái hàng trống đó. Lát nữa mình phải đứng vào.' },
];

export const LOI_NHI = [
  { who: 'Lôi Nhị', say: 'Chưởng quầy... tay tôi nhẹ hều. Anh tôi bảo đừng nhìn, mà tôi cứ thấy nó chảy.' },
  { who: 'Lục Phi', say: 'Anh chạm cỗ nào?' },
  { who: 'Lôi Nhị', say: 'Cỗ ngoài cùng. Nắp nó bật lên, hiện ba đốm sáng. Rồi cỗ bên cạnh hiện hai đốm.' },
  { who: 'Lục Phi', say: 'Ba, rồi hai... Nó đang chỉ đường đó.' },
  { who: 'Lôi Nhị', say: 'Chỉ tới đâu?' },
  { who: 'Lục Phi', say: 'Tới cái đáng lấy. Anh giữ chặt ống tay, đừng để gió thổi.' },
];

export const HO_TU_DEM_QUAN = [
  { who: 'Hổ Tử', say: 'Chín cỗ, em đếm kỹ rồi. Cỗ nào cũng có một ngọn đèn treo ở trên.' },
  { who: 'Lục Phi', say: 'Đèn sáng theo thứ tự gì không?' },
  { who: 'Hổ Tử', say: 'Loạn xạ. Nhưng lúc nào cũng có hai ngọn không chịu sáng. Con chim đậu dưới ngọn tối thì sống, con đậu dưới ngọn sáng thì thành nắm cát.' },
  { who: 'Lục Phi', say: 'Con chim đó thông minh hơn khối người.' },
];

export const KINH_KIEM_HAM = [
  { who: 'Kinh Kiếm', say: 'Ta chém nó bảy nhát. Nó đứng yên cho ta chém, xong thì liền lại.' },
  { who: 'Lục Phi', say: 'Cát mà. Anh chém sông được không?' },
  { who: 'Kinh Kiếm', say: 'Không. Vậy ngươi định làm gì?' },
  { who: 'Lục Phi', say: 'Cho nó hết làm cát. Trong phòng có bốn cái cọc gỗ bị sét đánh, chắc không phải để treo áo.' },
];

export const CHU_THU_CHINH = [
  { who: 'Chu Thủ Chính', say: 'Lục chưởng quỹ, nhóm mình đông quá, đi chậm. Hay để hai anh em họ Lôi mở đường?' },
  { who: 'Lục Phi', say: 'Một người đang mất tay, mở đường kiểu gì?' },
  { who: 'Chu Thủ Chính', say: 'Người làm việc lớn không nên kể chuyện nhỏ.' },
  { who: 'Lục Phi', say: 'Ông Chu từng vào đây rồi phải không? Ông né mấy pho tượng rất gọn.' },
  { who: 'Chu Thủ Chính', say: '...Chưởng quỹ nói đùa.' },
];

export const HO_TU_MAT_BONG = [
  { who: 'Hổ Tử', say: 'Anh xem, em nhảy lên nè, không có gì nhảy theo hết.' },
  { who: 'Lục Phi', say: 'Đau không?' },
  { who: 'Hổ Tử', say: 'Không đau. Chỉ thấy lưng trống trống, cứ như có ai đứng đó.' },
  { who: 'Lục Phi', say: 'Có đứng thật. Đứng sát lửa, cái bóng nào không khớp với người thì la lên.' },
  { who: 'Hổ Tử', say: 'Nó sợ đèn. Lúc nãy em rọi đèn pin, nó chạy về phía giếng.' },
];

export const LE_HOAI_DUONG_BI_THUONG = [
  { who: 'Lê Hoài Dương', say: 'Không sâu, tôi còn nói được.' },
  { who: 'Lục Phi', say: 'Ông nhớ lúc đó đứng đâu không?' },
  { who: 'Lê Hoài Dương', say: 'Đứng quay lưng vào giếng. Tôi nghe tiếng thở sau gáy rồi mới thấy đau. Quay lại sớm một chút thì đã đỡ được.' },
  { who: 'Lục Phi', say: 'Nghĩa là nó luôn ở sau lưng.' },
  { who: 'Lê Hoài Dương', say: 'Cậu cẩn thận người của mình. Kẻ thuê nó biết rất rõ chúng ta đi lối nào.' },
];

export const PHUONG_GIAI_HAN = [
  { who: 'Phương Giai Hân', say: 'Tới nơi rồi anh ấy lại không chịu vào nhà. Anh ấy nói căn này lạ, mà chìa khóa thì mở trúng ngay.' },
  { who: 'Lục Phi', say: 'Hai người bạn của anh ấy mất khi nào?' },
  { who: 'Phương Giai Hân', say: 'Tháng trước, cách nhau ba ngày. Khám nghiệm nói chết già. Họ bằng tuổi chồng tôi.' },
  { who: 'Lục Phi', say: 'Chị có muốn nghe hết sự thật không?' },
  { who: 'Phương Giai Hân', say: 'Tôi lái xe sáu tiếng về đây là để nghe.' },
];

export const BAO_TU_THAN = [
  { who: 'Bao Tử Thần', say: 'Cậu làm cho nó ngừng lại đi, bao nhiêu tiền cũng được.' },
  { who: 'Lục Phi', say: 'Nhà này là của ai?' },
  { who: 'Bao Tử Thần', say: 'Của... một người quen cũ. Cháy lâu rồi. Cháy do chập điện.' },
  { who: 'Lục Phi', say: 'Tôi chưa hỏi vì sao cháy.' },
  { who: 'Bao Tử Thần', say: '...Cậu nghe thấy không? Nó lại tích tắc.' },
];

export const DAI_DINH = [
  { who: 'Đại Đình', say: 'Anh ngồi đây nghe thử. Đợi tụi tôi im hết là nó bắt đầu.' },
  { who: 'Lục Phi', say: 'Nhị Điều với Tay Trống đâu?' },
  { who: 'Đại Đình', say: 'Ngồi kia, mỗi đứa một góc. Ba thằng đói chung mười năm, giờ không đứa nào thèm nhìn đứa nào.' },
  { who: 'Lục Phi', say: 'Giọng phát ra từ đâu?' },
  { who: 'Đại Đình', say: 'Từ loa. Mà loa chưa cắm điện.' },
];

export const MIEU_TO_TO_XUONG = [
  { who: 'Miêu Tô Tô', say: 'Tiểu Lục Tử, ba người này uống phải cổ học nói rồi. Loại rẻ tiền, người ta nuôi cho vui.' },
  { who: 'Lục Phi', say: 'Gỡ được không?' },
  { who: 'Miêu Tô Tô', say: 'Dùng thuốc dẫn nó ra, rồi kéo. Nó lỏng thì kéo, nó gồng thì buông. Kéo ẩu là đi luôn cái lưỡi.' },
  { who: 'Lục Phi', say: 'Cô không kéo à?' },
  { who: 'Miêu Tô Tô', say: 'Ta cầm vạc. Việc nặng để ngươi.' },
];

export const KIM_PHAT_E_KHACH = [
  { who: 'Trần Kim Phát', say: 'Lục chưởng quầy! Ngâm chân không? Giảm tám phần, à không, tặng luôn.' },
  { who: 'Lục Phi', say: 'Ế tới vậy rồi sao?' },
  { who: 'Trần Kim Phát', say: 'Khách tới mép cửa là run một cái, rồi bước qua bên kia như bị dắt. Mặt ai cũng đờ ra.' },
  { who: 'Hổ Tử', say: 'Bên kia đông thiệt, mà sao không nghe ai cười.' },
  { who: 'Trần Kim Phát', say: 'Trên bếp có bình dầu mè mới ép, lấy mà dùng. Tôi giờ còn mỗi cái đó là thơm.' },
];

export const LUU_KHAI_VINH = [
  { who: 'Lưu Khải Vinh', say: 'Xem sư tử hả? Chụp hình thoải mái, đừng sờ. Thầy Chu đặt từng ly từng tấc đó.' },
  { who: 'Lục Phi', say: 'Sư tử giữ nhà phải quay mặt vào cửa. Sao hai con này nhìn ra đường?' },
  { who: 'Lưu Khải Vinh', say: 'Thầy nói nhìn ra mới đón được lộc.' },
  { who: 'Lục Phi', say: 'Người đi qua cửa ông mệt lả, ông có thấy không?' },
  { who: 'Lưu Khải Vinh', say: 'Mệt thì vô đây ngồi. Người ta mệt hay khỏe, tiền vẫn là tiền.' },
];

export const KINH_KIEM_DAO = [
  { who: 'Kinh Kiếm', say: 'Ngươi tới trễ. Ta đã vòng quanh đảo hai lần, lần nào cũng về đúng chỗ này.' },
  { who: 'Lục Phi', say: 'Nghe thấy gì không?' },
  { who: 'Kinh Kiếm', say: 'Một giọng trầm bảo ta cút. Một giọng ngọt mời ta ở lại. Cả hai từ cùng một chỗ phát ra.' },
  { who: 'Lục Phi', say: 'Nếu nó dựng mình lên đo thì đừng đứng thẳng khoe cao. Nép vào cột đá.' },
  { who: 'Kinh Kiếm', say: 'Ta không hề khoe cao.' },
];

export const UONG_DUC_PHAT = [
  { who: 'Uông Đức Phát', say: 'Cậu coi chừng đạp trúng hang. Đảo này rỗng ruột, chỗ nào cũng có rắn con.' },
  { who: 'Lục Phi', say: 'Chân anh vậy rồi, sao chưa xuống thuyền?' },
  { who: 'Uông Đức Phát', say: 'Lão Trì còn nằm lại trong kia. Tôi mới lấy được cái nón với cuốn sổ của ông ấy thôi.' },
  { who: 'Lục Phi', say: 'Bịt được bốn miệng hang thì chúng hết đường ra. Anh có thấy vật gì nặng mà chịu đi không?' },
  { who: 'Uông Đức Phát', say: 'Trong hốc đá đằng kia có con rùa đá. Tôi nhìn nó cả đêm, sáng ra nó nằm chỗ khác.' },
];

export const TRIEU_HUONG_CAN = [
  { who: 'Triệu Hương Cần', say: 'Anh Hồng vô trong đó từ chiều. Tôi gọi, anh ấy quay lại cười, mà mắt nhìn đâu không phải tôi.' },
  { who: 'Lục Phi', say: 'Chị có ước gì với cây nến đó không?' },
  { who: 'Triệu Hương Cần', say: 'Không. Tôi chỉ muốn cái thật, dột cũng được.' },
  { who: 'Lục Phi', say: 'Nhờ vậy mà chị còn nhìn thấy đường. Đứng đây, ai cho gì cũng đừng nhận.' },
];

export const HO_TU_CANH_CUA = [
  { who: 'Hổ Tử', say: 'Anh Phi, em ngửi kỹ rồi. Nhang xịn, nến xịn, mà có mùi chuồng khỉ.' },
  { who: 'Lục Phi', say: 'Trong chùa có mấy người?' },
  { who: 'Hổ Tử', say: 'Tượng thì tám pho, người thì không. Mà em đếm lần hai, có một pho ngồi khác chỗ.' },
  { who: 'Lục Phi', say: 'Mặt thì nó đổi được, cái đuôi thì không. Nhớ nhìn phía sau.' },
];

export const DINH_BAO_NGUYEN = [
  { who: 'Đinh Bảo Nguyên', say: 'Anh là người bên tiệm cầm đồ? Xin nói khẽ, họ mới chịu ngồi yên một chút.' },
  { who: 'Lục Phi', say: 'Anh thấy họ từ khi nào?' },
  { who: 'Đinh Bảo Nguyên', say: 'Từ nhỏ. Tôi làm nghề này vì người sống hay sợ tôi, còn họ thì không.' },
  { who: 'Đinh Bảo Nguyên', say: 'Đêm nào cũng có người nhờ vẽ lại mặt cho tươm tất, để về nhà. Mà không ai tìm ra cửa.' },
  { who: 'Lục Phi', say: 'Cửa không ở dưới đất. Cửa ở trên đầu, bị người ta lắp kính rồi.' },
];

export const BA_BAN_HOANH_THANH = [
  { who: 'Bà bán hoành thánh', say: 'Ăn đi con. Nguội rồi, mà ở đây cái gì cũng nguội.' },
  { who: 'Lục Phi', say: 'Bà bán ở đây lâu chưa?' },
  { who: 'Bà bán hoành thánh', say: 'Từ hồi còn mái tôn. Hôm cháy, người ta sợ mất hàng nên khóa cửa ngoài. Bà gõ miết.' },
  { who: 'Lục Phi', say: 'Con mở cho bà.' },
  { who: 'Bà bán hoành thánh', say: 'Mở trên kia kìa. Có trăng là bà biết đường về. Cái búa ở hộp đỏ, hồi đó không ai với tới.' },
];

export const DINH_CHI_VIEN = [
  { who: 'Đinh Chí Viễn', say: 'Cậu đừng nhìn mặt tôi. Ngứa quá tôi gãi, càng gãi càng bong.' },
  { who: 'Lục Phi', say: 'Ai bảo ông nấm ở đây chữa được?' },
  { who: 'Đinh Chí Viễn', say: 'Sách cũ. Nấm mọc từ nước mắt, khóc càng lâu nấm càng trắng. Tôi dạy người ta đừng tin chuyện này suốt ba mươi năm đấy.' },
  { who: 'Lục Phi', say: 'Hái nấm thì được, nhưng phải để người khóc nói cho xong đã.' },
];

export const MA_DAI_CA = [
  { who: 'Mã đại ca', say: 'Các cậu về đi. Nhà tôi không có chuyện gì hết.' },
  { who: 'Lục Phi', say: 'Không có chuyện thì sao bác đứng đây lúc nửa đêm?' },
  { who: 'Mã đại ca', say: '...Con dâu tôi. Mất cả hai mẹ con. Tôi bảo chôn trong đêm, sợ làng xóm dị nghị.' },
  { who: 'Lục Phi', say: 'Cô ấy tên gì?' },
  { who: 'Mã đại ca', say: 'Lúc nó còn sống, tôi chưa gọi tên nó lần nào.' },
];

export const HO_TU_GIAY = [
  { who: 'Hổ Tử', say: 'Anh Phi! Em nằm đây nãy giờ, chật muốn chết.' },
  { who: 'Lục Phi', say: 'Tay trái em sao vậy?' },
  { who: 'Hổ Tử', say: 'Phẳng lì, gấp lại được luôn. Đỡ tốn cơm. Anh đừng lo, em không đau, chỉ thấy gió thổi là nó phất phơ.' },
  { who: 'Lục Phi', say: 'Nằm yên, đừng gấp nữa. Ông già đó có nói gì không?' },
  { who: 'Hổ Tử', say: 'Khóc gọi Chân Chân. Ông ấy tưởng tụi mình hại cháu ổng. Em thề em chưa gặp cô đó bao giờ.' },
];

export const TRAN_KIM_PHAT_MAT = [
  { who: 'Trần Kim Phát', say: 'Cậu đưa tôi cái gương đi. Ở đây gương nào cũng phủ vải, kỳ ghê.' },
  { who: 'Lục Phi', say: 'Anh soi làm gì, tôi nhìn giùm cho. Vẫn đẹp.' },
  { who: 'Trần Kim Phát', say: 'Cô tiên đó ngồi dưới hầm rượu, sau tấm rèm hồng. Giọng nghe mê lắm.' },
  { who: 'Lục Phi', say: 'Cô ấy xin anh thứ gì?' },
  { who: 'Trần Kim Phát', say: 'Ba sợi tóc. Tôi nghĩ tóc thì nhằm nhò gì.' },
];

export const A_LONG_HOA_TRANG = [
  { who: 'A Long', say: 'Anh Phi, tóc giả ngứa quá. Em đi một vòng rồi, trong này không có cái gương nào hở hết.' },
  { who: 'Lục Phi', say: 'Nó sợ gương?' },
  { who: 'A Long', say: 'Chị phục vụ bảo gương to không sao, chỉ cấm gương đồng. Ngăn bàn trang điểm ngoài này hình như có một cái.' },
  { who: 'Lục Phi', say: 'Giỏi. Em ra cửa đứng, lát nữa có ai chạy lên thì dắt ra đường.' },
];

export const CAO_CUT_DUOI = [
  { who: 'Nhị ca cụt đuôi', say: 'Ngươi không phải Ngọc Diện. Ngọc Diện không bao giờ chào ta.' },
  { who: 'Lục Phi', say: 'Biết rồi sao không hô lên?' },
  { who: 'Nhị ca cụt đuôi', say: 'Hô thì được ích gì. Cái đuôi này hồi nhỏ bị nhị tỷ giẫm đứt, tới giờ chưa nghe một câu xin lỗi.' },
  { who: 'Lục Phi', say: 'Ta có gói bụi, ai uống vào đi đâu cũng vấp. Ngươi uống một chén, nhị tỷ một chén?' },
  { who: 'Nhị ca cụt đuôi', say: 'Miễn là nó vấp đau hơn ta.' },
];

export const DONG_TU = [
  { who: 'Kim Đồng', say: 'Chú đừng la to. Sư phụ mù rồi, nhưng tai với mũi thính lắm.' },
  { who: 'Lục Phi', say: 'Ông ấy làm gì hai đứa?' },
  { who: 'Ngọc Đồng', say: 'Sư phụ bảo cây khát. Tụi con nghe là hiểu, đêm qua cắt dây trốn ra đây.' },
  { who: 'Kim Đồng', say: 'Trên vách có bốn cái lưới bạc sư phụ giăng để bắt tụi con. Kéo dây cho căng lên thì ai chạy qua cũng dính.' },
  { who: 'Hổ Tử', say: 'Hay. Lưới của ổng thì để ổng nếm.' },
];

export const LE_HOAI_DUONG = [
  { who: 'Lê Hoài Dương', say: 'Cậu nhìn cái tủ kia đi. Tôi vừa bắt tay một người có đúng khuôn mặt đó, sáng hôm qua.' },
  { who: 'Lục Phi', say: 'Mặt nạ vàng ở đâu ra, ông biết không?' },
  { who: 'Lê Hoài Dương', say: 'Mộ cổ. Người chết được đắp mặt vàng để giữ hơi thở cuối. Giữ lâu quá, hơi thở ấy tự biết cười.' },
  { who: 'Hướng đại sư', say: 'Muốn nó nín thì đốt hết đồ chơi của nó. Mặt sáp trong này cất từng đôi, trừ một cái cười. Đừng đụng cái cười.' },
];

export const DIEU_DUONG = [
  { who: 'Kinh Diệu Dương', say: 'A, em họ! Mua bóng không? Vợ anh thích bóng lắm, cô ấy đang đợi trong kia.' },
  { who: 'Kinh Kiếm', say: 'Chị dâu tên gì, anh nói em nghe.' },
  { who: 'Kinh Diệu Dương', say: 'Tên... tên là... Lạ thật. Mới gọi đây mà.' },
  { who: 'Lục Phi', say: 'Buộc chỉ đỏ vào cổ tay anh ấy, dắt về phía cổng có ánh sáng. Bóng bay sà tới thì đánh vỡ, đừng để anh ấy cầm.' },
];

export const TIEU_NINH = [
  { who: 'Tiểu Ninh', say: 'Anh Phi, em không điên đâu nhé. Nó tháo mặt ra thật, vắt như vắt khăn rồi đeo lại.' },
  { who: 'Lục Phi', say: 'Tôi tin. Nó vồ cậu lúc nào?' },
  { who: 'Tiểu Ninh', say: 'Lúc em bắn xuống nước. Bắn hoài không trúng, vừa ngừng tay thì cái mặt trồi lên ngay trước mũi.' },
  { who: 'Lương ca', say: 'Đợi nó trồi lên hẵng đánh. Cậu ấy đổi mười hai mũi khâu mới học được câu đó.' },
];

export const INTRO_LIEU = [
  { who: 'Trình Vĩnh Hưng', say: 'Lục đại sư, em trai tôi tên Tiểu Trình. Nó quay phim ở Mê Hồn Đãng, gửi về được đúng một đoạn.' },
  { who: 'Lục Phi', say: 'Trong đoạn phim có gì?' },
  { who: 'Trình Vĩnh Hưng', say: 'Một người phụ nữ dưới nước. Cô ấy quay đầu lại nhìn vào máy, rồi màn hình đen.' },
  { who: 'Hổ Tử', say: 'Anh Phi, cây bút máy trong hộp bưu kiện tự mở nắp kìa. Nó viết cái gì mà “chắc chắn chết”.' },
  { who: 'Lục Phi', say: 'Nó biết trước chuyện mình sắp đi. Cất nó vào túi áo anh. Mang phi đao, bờ sông nhiều cây cối lắm.' },
];

export const INTRO_XAC_OM = [
  { who: 'Quá Giang Long', say: 'Hai chiếc thuyền, bốn người. Ai sợ thì ở lại trên bờ với mấy ông bà cụ.' },
  { who: 'Hổ Tử', say: 'Em không sợ. Em say sóng.' },
  { who: 'Thủy Thượng Phiêu', say: 'Dưới này có loại trôi nước biết ôm thuyền. Gặp nó thì đừng nhìn xuống, cũng đừng đứng dồn một bên.' },
  { who: 'Lục Phi', say: 'Người chết ôm thuyền để làm gì?' },
  { who: 'Thủy Thượng Phiêu', say: 'Để về nhà. Có điều nhà của họ bây giờ ở dưới đó.' },
  { who: 'Lục Phi', say: 'Hổ Tử ở lại canh cây liễu. Đưa anh gạo nếp.' },
];

export const INTRO_LUC_MAO = [
  { who: 'Quá Giang Long', say: 'Thuyền thủng rồi. Cái tay đó to bằng cái nồi, lông xanh lè.' },
  { who: 'Thủy Thượng Phiêu', say: 'Bộ móc chìm theo luôn. Không có móc thì không đưa được ai lên.' },
  { who: 'Kinh Kiếm', say: 'Con rùa đá của ta dậy rồi. Nó chịu cho đi nhờ, trong một tuần trà.' },
  { who: 'Lục Phi', say: 'Vậy xuống lấy móc, tiện tay kéo luôn cái thứ kia lên phơi nắng.' },
  { who: 'Quá Giang Long', say: 'Cậu nói nghe như đi chợ.' },
  { who: 'Lục Phi', say: 'Đi chợ thì tôi trả giá. Gạo nếp đủ chưa?' },
];

export const INTRO_NGU_YEU = [
  { who: 'Kinh Kiếm', say: 'Cái bóng đen đó không phải núi. Là một con tàu, nằm nghiêng, đèn trong khoang còn sáng.' },
  { who: 'Lục Phi', say: 'Chìm bao lâu rồi mà còn đèn?' },
  { who: 'Quá Giang Long', say: 'Áo dẫn đường chui vào đó. Tụi tôi chỉ giữ dây thôi, tàu đắm là nhà của người ta.' },
  { who: 'Lục Phi', say: 'Cây bút viết thêm một dòng nữa. “Ở dưới đó có người đang nấu ăn.”' },
  { who: 'Kinh Kiếm', say: 'Nó không viết món gì à?' },
  { who: 'Lục Phi', say: 'Không. Nên mình phải nhanh. Mang phi đao răng chó.' },
];

export const INTRO_KIEU_DO = [
  { who: 'Quá Giang Long', say: 'Nghe thấy không? Kèn. Đám cưới nhà ai mà đi dưới đáy sông.' },
  { who: 'Lục Phi', say: 'Nhà Hà Bá. Người ta rước dâu, mình đang chắn đường.' },
  { who: 'Kinh Kiếm', say: 'Lính hộ tống đều là xác lông xanh. Đánh thì được, nhưng đông.' },
  { who: 'Lục Phi', say: 'Khỏi đánh. Trong kiệu có người đang khóc, mà khóc kiểu muốn giết người. Người như vậy nói chuyện được.' },
  { who: 'Kinh Kiếm', say: 'Ngươi đang nhìn hai bộ váy kia làm gì?' },
  { who: 'Lục Phi', say: 'Nha hoàn đi theo kiệu thì không ai hỏi. Cầm nến trắng giấu trong tay áo.' },
];

export const INTRO_HA_BA = [
  { who: 'Thẩm Nguyệt', say: 'Tàu tới rồi. Nó ngồi trong sảnh lớn, từ sáng tới giờ chưa ngừng nhai.' },
  { who: 'Lục Phi', say: 'Nó có điểm yếu gì không?' },
  { who: 'Thẩm Nguyệt', say: 'Tham ăn, tham uống, và rất thích được gọi là đại nhân.' },
  { who: 'Kinh Kiếm', say: 'Ta không gọi.' },
  { who: 'Lục Phi', say: 'Ngươi chỉ cần đứng đó cười. Tôi rót rượu, cô đứng cạnh. Nó gục thì tới lượt cô.' },
  { who: 'Thẩm Nguyệt', say: 'Nó mà không gục?' },
  { who: 'Lục Phi', say: 'Thì tôi có thượng phương bảo kiếm. Hổ Tử gọt từ cán chổi. Với cả mười cái phi đao.' },
];

export const INTRO_BA_MOI = [
  { who: 'Lưu Phú Quý', say: 'Tiểu Lục huynh đệ! Em họ ông chủ Ngưu mới mua nhà, giá rẻ giật mình, mà cứ tối là có soái ca gõ cửa.' },
  { who: 'Lục Phi', say: 'Vậy thì mừng chứ?' },
  { who: 'Chung Tiểu Tinh', say: 'Anh ta nói ở kế bên. Ban quản lý nói kế bên không có ai. Cửa sổ nhà đó sơn đen từ bên trong.' },
  { who: 'Hổ Tử', say: 'Cái này em biết. Nhà để hũ tro.' },
  { who: 'Chung Tiểu Tinh', say: 'Hôm qua anh ta hỏi tôi có ưng không. Tôi chưa kịp nói gì, anh ta đã cảm ơn.' },
  { who: 'Lục Phi', say: 'Có người trả lời thay cô rồi. Đêm nay tôi qua, mang theo nến trắng. Đừng ký nhận phong bao nào màu đỏ.' },
];

export const INTRO_VE = [
  { who: 'Hổ Tử', say: 'Anh Phi, có ba người đứng dưới gốc hòe từ chiều. Áo trắng, giày vải đen, không ai nói câu nào.' },
  { who: 'Lục Phi', say: 'Cổ sư chợ đen. Tìm Tô Tô, không phải tìm mình.' },
  { who: 'Hổ Tử', say: 'Mà anh nghe không, mùa này sao có tiếng ve?' },
  { who: 'Lục Phi', say: 'Nghe. Cây bút nói nghe tiếng ve là chết chắc.' },
  { who: 'Hổ Tử', say: 'Vậy mình đóng cửa ngủ nha anh?' },
  { who: 'Lục Phi', say: 'Hàng xóm gặp chuyện mà ngủ thì gối nằm cấn lắm. Lấy nến trắng ra đây.' },
  { who: 'Miêu Quế Hoa', say: 'Tiểu tử! Cửa sau nhà ta không khóa. Vào thì đi nhẹ thôi.' },
];

export const INTRO_GIAY_MUA = [
  { who: 'Lưu Phú Quý', say: 'Tiểu Lục, địa chỉ cậu nhờ hỏi đây. Cả buổi không ai chịu nói, nhắc tên trường là họ cúp máy.' },
  { who: 'Lục Phi', say: 'Trung học Tân Tài. Trên mạng không có tấm ảnh nào, hỏi ai cũng nói trường đó xây lại rồi.' },
  { who: 'Hổ Tử', say: 'Cây bút muốn tìm ai hả anh?' },
  { who: 'Lục Phi', say: 'Bạn thân của nó. Một cô bé thích múa.' },
  { who: 'Hổ Tử', say: 'Trường học mà trồng ba vòng cây bách xung quanh... Nghĩa trang cũng trồng vậy.' },
  { who: 'Lục Phi', say: 'Ừ. Mười trường học thì chín cái xây trên mồ. Cái thứ mười thì chưa đào tới.' },
];

export const TRUONG_TAN_TAI = [
  { who: 'Trương Tân Tài', say: 'Cậu nói nhỏ thôi. Ba đứa trực đêm vẫn đang nằm phòng y tế, chân quấn băng.' },
  { who: 'Lục Phi', say: 'Tụi nó múa cả đêm à?' },
  { who: 'Trương Tân Tài', say: 'Tụi nó không biết múa. Một đứa đội bóng rổ, một đứa nặng chín chục ký.' },
  { who: 'Lục Phi', say: 'Trường mang tên thầy mà thầy lại giữ chìa khóa phòng này trong túi. Thầy biết chủ đôi giày?' },
  { who: 'Trương Tân Tài', say: '...Con bé múa giỏi nhất tôi từng dạy. Tôi chỉ nói với nó một câu: ngã thì đứng dậy.' },
];

export const LAC_TIEU_TU = [
  { who: 'Lạc Tiểu Từ', say: 'Tôi đứng đây được rồi. Cậu đếm giùm tôi xem trong gương có mấy người.' },
  { who: 'Lục Phi', say: 'Hai. Tôi với cô.' },
  { who: 'Lạc Tiểu Từ', say: 'Cậu đếm lại đi. Đếm cái người đang nhìn cậu ấy.' },
  { who: 'Lục Phi', say: '...Mấy cái kia quay lưng hết. Chỉ có một cái quay mặt ra.' },
  { who: 'Lạc Tiểu Từ', say: 'Vậy cái đó mới là thật. Nó đổi chỗ liên tục, cậu rọi đèn phải nhanh tay.' },
];

export const INTRO_AO_KHOAC = [
  { who: 'Lạc Tiểu Từ', say: 'Tiếng bóng nảy đó. Nhà thi đấu khóa từ sáu giờ, chìa khóa bác bảo vệ cầm.' },
  { who: 'Lục Phi', say: 'Có khi bác ấy chơi bóng.' },
  { who: 'Lạc Tiểu Từ', say: 'Bác ấy đang đứng sau lưng cậu.' },
  { who: 'Bảo vệ', say: 'Tôi sáu mươi bảy tuổi rồi, cậu ơi.' },
  { who: 'Lục Phi', say: 'Ai bị nhốt trong đó?' },
  { who: 'Lạc Tiểu Từ', say: 'Các chị khóa trên gọi là chị đại. Mang nến trắng đi, chị ấy không thích bóng tối.' },
];

export const BAO_VE_TRUONG = [
  { who: 'Bảo vệ', say: 'Đêm nào cũng đập. Đúng mười một giờ rưỡi. Mở ra chỉ có cái áo, hôm thì ở khán đài, hôm thì treo trên rổ.' },
  { who: 'Lục Phi', say: 'Bác không đem đi giặt à?' },
  { who: 'Bảo vệ', say: 'Có. Sáng sau nó về, còn thơm mùi bột giặt.' },
  { who: 'Lục Phi', say: 'Cái lồng sắt kia cài then từ ngoài hả bác?' },
  { who: 'Bảo vệ', say: 'Năm then. Hồi tôi mới vào làm, bên trong có người cào. Tôi tới trễ sáu ngày.' },
];

export const LAC_TIEU_TU_BONG = [
  { who: 'Lạc Tiểu Từ', say: 'Cậu có thấy cái áo khoanh tay không? Áo không có tay người mà vẫn khoanh được.' },
  { who: 'Lục Phi', say: 'Chắc đang giận.' },
  { who: 'Lạc Tiểu Từ', say: 'Giận lâu lắm rồi. Bốn người nhốt chị ấy đều đã có con đi học ở đây.' },
  { who: 'Lục Phi', say: 'Chị ấy làm gì mấy đứa nhỏ chưa?' },
  { who: 'Lạc Tiểu Từ', say: 'Chưa. Chị ấy chỉ kiểm tra xem có đứa nào bị nhốt không thôi.' },
];

export const INTRO_CUC_AC = [
  { who: 'Lạc Tiểu Từ', say: 'Nền nhà thi đấu sụt rồi. Dưới đó sâu lắm, tôi ném hòn đá xuống mà nghe tiếng... xương.' },
  { who: 'Lục Phi', say: 'Xương kêu khác đá chỗ nào?' },
  { who: 'Lạc Tiểu Từ', say: 'Đá không kêu tiếp sau khi đã dừng.' },
  { who: 'Lục Phi', say: 'Tề lão vừa nhắn, ông ấy bắt xe từ Bằng Thành tới. Bảo mình đứng yên, đừng nhận tội gì hết.' },
  { who: 'Lạc Tiểu Từ', say: 'Tội gì?' },
  { who: 'Lục Phi', say: 'Tội gì cũng đừng nhận. Đưa tôi gạo nếp.' },
];

export const TE_LAO = [
  { who: 'Tề lão', say: 'Lúc tôi còn trẻ có xem qua tấm bản đồ cũ. Chỗ này ghi ba chữ: nơi trả nợ.' },
  { who: 'Lục Phi', say: 'Trả nợ tiền hay nợ mạng?' },
  { who: 'Tề lão', say: 'Chín mươi chín cái mạng. Có một tay đạo sĩ muốn cho tròn trăm, tròn thì nó đứng dậy.' },
  { who: 'Lục Phi', say: 'Người thứ một trăm là ai?' },
  { who: 'Tề lão', say: 'Ai bị nó chỉ vào mà không tránh, người đó. Cậu đi cho khéo chân.' },
];

export const PHUONG_CUONG = [
  { who: 'Phương Cương', say: 'Ông nội tôi làm cai ngục ba mươi năm. Trước khi mất, ông không nhắc tên con cháu, chỉ đọc số.' },
  { who: 'Lục Phi', say: 'Đọc tới bao nhiêu?' },
  { who: 'Phương Cương', say: 'Chín mươi chín. Rồi ông nắm tay tôi, bảo đừng để ai đọc tiếp.' },
  { who: 'Lục Phi', say: 'Cái còng này tôi dùng xong rồi, trả anh.' },
  { who: 'Phương Cương', say: 'Cậu giữ đi. Tôi cầm nó là tôi lại muốn đếm.' },
];

export const INTRO_MI_CA = [
  { who: 'Tạ Dao', say: 'Ngõ Ốc Vít. Bản đồ không ghi, tài xế không chở, mà tuần nào cũng có người đi vào.' },
  { who: 'Lục Phi', say: 'Cô tới đó chưa?' },
  { who: 'Tạ Dao', say: 'Tới đầu ngõ. Nghe mùi mì cá thơm quá nên tôi quay về.' },
  { who: 'Hổ Tử', say: 'Thơm sao lại quay về chị?' },
  { who: 'Tạ Dao', say: 'Vì lúc đó hai giờ sáng, và tôi vừa nhận ra mình đang đi vào.' },
  { who: 'Lục Phi', say: 'Hổ Tử ở nhà. Nến trắng, thêm cái đèn bão. Tới nơi cấm ai khen ngon.' },
];

export const TA_DAO_NGO = [
  { who: 'Tạ Dao', say: 'Thám tử này tên Lương Ca. Anh ta nhắn tôi đúng một tin: tìm được cửa rồi.' },
  { who: 'Lục Phi', say: 'Ngõ cụt thì cửa ở đâu?' },
  { who: 'Tạ Dao', say: 'Tôi cũng hỏi vậy. Anh ta gửi lại ảnh bức tường.' },
  { who: 'Lục Phi', say: 'Xe mì đi vào tường mà không ra. Vậy phải có người đi theo nó cho đúng nhịp.' },
  { who: 'Tạ Dao', say: 'Đừng vượt lên trước. Mấy người mất tích đều là người hay vội.' },
];

export const ONG_NHAT_DIEN_THOAI = [
  { who: 'Ông già', say: 'Cái này rung. Cái này cũng rung. Cậu nghe máy giùm tôi được không, tay tôi bận.' },
  { who: 'Lục Phi', say: '...Alô? Người ta hỏi đường ra, ông ơi.' },
  { who: 'Ông già', say: 'Nói với họ đứng yên đó, đợi xe mì. Đi theo ánh đèn chứ đừng đi theo mùi.' },
  { who: 'Lục Phi', say: 'Ông ở đây bao lâu rồi?' },
  { who: 'Ông già', say: 'Từ lúc ngõ còn đèn. Bà ấy múc cho tôi một tô, tôi nói không đói. Nhờ vậy còn ngồi đây.' },
];

export const INTRO_CHO_MAT_NGUOI = [
  { who: 'Lục Phi', say: 'Cửa son đỏ, không có tay nắm, bên trong có người ngáy.' },
  { who: 'Tạ Dao', say: 'Là Lương Ca. Tôi ngồi chung xe với anh ta bốn tiếng, tôi nhận ra tiếng ngáy này.' },
  { who: 'Lục Phi', say: 'Vậy còn sống.' },
  { who: 'Tạ Dao', say: 'Nhưng có tiếng ngáy thứ hai. Nhẹ hơn. Và nó đang cười.' },
  { who: 'Lục Phi', say: 'Tiểu Hắc dựng hết lông rồi kìa. Phi đao răng chó, lấy chó trị chó.' },
];

export const TIEU_HAC_SAN = [
  { who: 'Lục Phi', say: 'Mày biết nó hả?' },
  { who: 'Tiểu Hắc', say: 'Meo.' },
  { who: 'Lục Phi', say: 'Nó là chó hay là người?' },
  { who: 'Tiểu Hắc', say: '...' },
  { who: 'Lục Phi', say: 'Ừ, tao cũng nghĩ vậy. Nó giả vờ lao, mày đừng có nhảy lên đầu tao nữa.' },
];

export const NGUOI_DAN_BA_DIEN = [
  { who: 'Người đàn bà', say: 'Bốn cái thì mở. Ba cái thì ăn. Anh kia gõ ba cái rưỡi, nó đang suy nghĩ.' },
  { who: 'Lục Phi', say: 'Anh kia còn ở trong đó không cô?' },
  { who: 'Người đàn bà', say: 'Ngủ rồi. Ăn quả vào là buồn ngủ, buồn ngủ là béo, béo là tới lượt.' },
  { who: 'Lục Phi', say: 'Dìu ảnh ra được không?' },
  { who: 'Người đàn bà', say: 'Nó ngủ thì đi. Nó thức thì đứng. Con tôi dặn vậy đó, nó ở nhà chơi, mai nó về.' },
];

export const INTRO_LO_VANG_SINH = [
  { who: 'Lương Ca', say: 'Tôi đếm được mười hai cái nôi. Không nghe khóc tiếng nào hết, cái đó mới đáng sợ.' },
  { who: 'Kinh Kiếm', say: 'Ta đi vòng ra sau rồi. Lò nóng, nhưng chưa bén lửa.' },
  { who: 'Lục Phi', say: 'Bọn trẻ còn sống?' },
  { who: 'Kinh Kiếm', say: 'Còn. Trước giờ Tý thì còn.' },
  { who: 'Lục Phi', say: 'Bây giờ là mười giờ tối. Hổ Tử, gọi xe cứu thương chờ ở đầu ngõ. Gỗ táo với phi đao, mang hết.' },
];

export const KINH_KIEM_LO = [
  { who: 'Kinh Kiếm', say: 'Kiếm ta chém không đứt được vách lò. Nó làm bằng lòng tham, chém một nhát dày thêm một lớp.' },
  { who: 'Lục Phi', say: 'Vậy cái gì đâm thủng?' },
  { who: 'Kinh Kiếm', say: 'Cây kim trong giỏ kia. Có người mẹ thêu dở thì bị lừa tới đây.' },
  { who: 'Lục Phi', say: 'Chữ gì vậy?' },
  { who: 'Kinh Kiếm', say: 'Bình an. Đâm vào chỗ nứt đang sáng, tránh hai lưỡi lửa. Ta đưa bọn nhỏ ra.' },
];

export const TIEU_THACH_DAU = [
  { who: 'Tiểu Thạch Đầu', say: 'Anh ơi, tụi nó ngủ từ hôm kia. Em cù lét mà không đứa nào cười.' },
  { who: 'Lục Phi', say: 'Sao em không ngủ?' },
  { who: 'Tiểu Thạch Đầu', say: 'Em dị ứng trái cây.' },
  { who: 'Lục Phi', say: 'Em giỏi lắm. Ông già nhỏ đó có nói gì không?' },
  { who: 'Tiểu Thạch Đầu', say: 'Ổng hỏi em mấy tuổi. Em nói mười tuổi, ổng nói hồi xưa ổng cũng mười tuổi, rồi ổng khóc.' },
];

export const INTRO_NHA_BUN = [
  { who: 'Kinh Kiếm', say: 'Bảo tháp trong lò làm bằng bùn Hồ Lô Hà. Cả thành phố chỉ một chỗ có loại bùn này.' },
  { who: 'Lục Phi', say: 'Lại xuống nước hả?' },
  { who: 'Kinh Kiếm', say: 'Rùa đá của ta nói nó nợ ngươi một chuyến.' },
  { who: 'Hổ Tử', say: 'Rùa mà cũng biết nợ.' },
  { who: 'Lục Phi', say: 'Khách quen cả đấy. Đưa anh gỗ táo sét đánh, dưới nước sét mới là vua.' },
];

export const KINH_KIEM_HO = [
  { who: 'Kinh Kiếm', say: 'Lần đầu ta xuống, ở đây có cái nền. Lần hai có bốn cái cột. Lần này có cửa.' },
  { who: 'Lục Phi', say: 'Xây nhanh ghê. Bùn lấy đâu ra?' },
  { who: 'Kinh Kiếm', say: 'Bùn thì sẵn. Cái khó là vữa.' },
  { who: 'Lục Phi', say: '...Anh đừng nói vữa là gì.' },
  { who: 'Kinh Kiếm', say: 'Ta không nói. Ngươi nhìn vách đi. Chỗ nào phồng lên thì gọt trước khi nó vỡ.' },
];

export const KHI_NUOC = [
  { who: 'Lục Phi', say: 'Nó chỉ vào vách kìa.' },
  { who: 'Khỉ nước', say: 'Khẹc.' },
  { who: 'Lục Phi', say: 'Vách nhìn mình à?' },
  { who: 'Khỉ nước', say: 'Khẹc khẹc.' },
  { who: 'Lục Phi', say: 'Hiểu rồi. Mày che mắt tao thấy mày là đứa khôn nhất ở đây.' },
];

export const INTRO_CHU_HI = [
  { who: 'Hổ Tử', say: 'Anh Phi, tấm thiệp cưới này mực còn mới. Mà chú rể không có ngày sinh, chỉ có ngày mất.' },
  { who: 'Lục Phi', say: 'Chung cư Hồng Ngọc. Mình quen chỗ đó mà.' },
  { who: 'Hổ Tử', say: 'Em tới trước rồi nè. Hành lang tầng mười bốn đèn đỏ hết trơn.' },
  { who: 'Lục Phi', say: 'Ai cho mày đi một mình?' },
  { who: 'Hổ Tử', say: 'Em đi chung với cái quan tài. Nó đi theo em nãy giờ... Anh tới lẹ lẹ. Nhớ lông gà trống.' },
];

export const NGUOI_THUE_NHA = [
  { who: 'Người thuê nhà', say: 'Tôi độc thân. Sáng nào mở cửa cũng thấy chữ Hỉ, mẹ tôi gọi lên hỏi cưới ai sao không nói.' },
  { who: 'Lục Phi', say: 'Anh bóc ra thì sao?' },
  { who: 'Người thuê nhà', say: 'Nó phỏng tay. Mà lạnh, anh hiểu không? Phỏng lạnh.' },
  { who: 'Lục Phi', say: 'Âm hỏa. Đừng dùng nước thường, nó tưởng anh mời rượu.' },
  { who: 'Người thuê nhà', say: 'Thảo nào hôm qua tôi dội nước, nó cúi đầu chào.' },
];

export const HO_TU_HANH_LANG = [
  { who: 'Hổ Tử', say: 'Anh đừng quay lưng lại nó. Em thử rồi, em chớp mắt nó cũng đi.' },
  { who: 'Lục Phi', say: 'Nãy giờ em đứng vậy bao lâu rồi?' },
  { who: 'Hổ Tử', say: 'Bốn chục phút. Mắt em khô queo.' },
  { who: 'Lục Phi', say: 'Giờ nhắm lại nghỉ đi, tới phiên anh nhìn.' },
  { who: 'Hổ Tử', say: 'Em còn lần ra ông thầy tà rồi đó anh. Mà để ra khỏi đây cái đã, em kể sau.' },
];

export const INTRO_NGU_QUY_PHU = [
  { who: 'Hổ Tử', say: 'Chính Thanh Đường nhà họ Chu. Ông thầy tên Ôn Thượng, ăn cơm khách mà bày sáu bát.' },
  { who: 'Lục Phi', say: 'Ăn khỏe vậy.' },
  { who: 'Hổ Tử', say: 'Một mình ổng ăn một bát thôi anh.' },
  { who: 'Lục Phi', say: '...Năm bát kia ai ăn?' },
  { who: 'Hổ Tử', say: 'Ai cũng nhỏ nhỏ, chạy quanh sân, không đứa nào có bóng.' },
  { who: 'Lục Phi', say: 'Nuôi người ta làm đầy tớ mà không trả công. Chuẩn bị nến trắng, đêm nay mình đi đòi lương giùm.' },
];

export const HO_TU_SAN = [
  { who: 'Hổ Tử', say: 'Anh, có một đứa cứ nhìn em cười. Bốn đứa kia cười mà mắt không cười.' },
  { who: 'Lục Phi', say: 'Đứa cười thật là đứa nào?' },
  { who: 'Hổ Tử', say: 'Nó đổi chỗ hoài. Mà mấy viên gạch lỏng thì không đổi.' },
  { who: 'Lục Phi', say: 'Bùa chôn dưới đó. Đứa nào canh viên nào thì mình đạp viên khác.' },
  { who: 'Hổ Tử', say: 'Giày em đế cao su. Anh đi nha.' },
];

export const QUAN_GIA_CHU = [
  { who: 'Quản gia', say: 'Mời cậu dùng trà. Xin cậu đừng hỏi gì hết, tôi còn mẹ già.' },
  { who: 'Lục Phi', say: 'Tôi chỉ hỏi trà gì thôi.' },
  { who: 'Quản gia', say: 'Trà này khách của ông chủ pha. Tôi khuyên cậu đừng uống.' },
  { who: 'Lục Phi', say: 'Ông tốt bụng nhỉ. Năm đứa nhỏ kia tên gì?' },
  { who: 'Quản gia', say: 'Hồi trước chúng có tên. Ông ta cất tên của chúng dưới gạch rồi.' },
];

export const INTRO_NGU_THAN_THONG = [
  { who: 'Hổ Tử', say: 'Dưới này có mùi mực, anh. Mà em bịt mũi vẫn nghe mùi.' },
  { who: 'Lục Phi', say: 'Bịt luôn tai đi.' },
  { who: 'Hổ Tử', say: 'Sao anh biết em sắp bịt tai?' },
  { who: 'Lục Phi', say: 'Vì có người đang đọc thành tiếng mấy thứ anh nghĩ. Ông chủ nhà họ Chu đó.' },
  { who: 'Hổ Tử', say: 'Vậy anh đừng nghĩ tới mật mã két của tiệm nha.' },
  { who: 'Lục Phi', say: '...Lên lấy gỗ táo sét đánh cho anh. Với lại đổi mật mã.' },
];

export const HO_TU_MAT_THAT = [
  { who: 'Hổ Tử', say: 'Em nghe được tiếng kiến bò ngoài phố. Tiếng nào cũng to như nhau hết.' },
  { who: 'Lục Phi', say: 'Ráng chịu một chút.' },
  { who: 'Hổ Tử', say: 'Em còn nghe anh nghĩ nữa. Anh đang lo cho em.' },
  { who: 'Lục Phi', say: 'Anh đang nghĩ tới bữa tối.' },
  { who: 'Hổ Tử', say: 'Dạ, anh nghĩ tới bữa tối, mà trong bữa tối có em.' },
];

export const NGUOI_HAU_CAM = [
  { who: 'Lục Phi', say: 'Anh không nói được, hay không được nói?' },
  { who: 'Người hầu', say: '...' },
  { who: 'Lục Phi', say: 'Anh chỉ vào lọ thứ tư. Lưỡi của ông chủ?' },
  { who: 'Người hầu', say: '(gật đầu, rồi chỉ vào bốn ngọn nến, rồi chắp tay)' },
  { who: 'Lục Phi', say: 'Có nến của anh trong đó. Tôi hiểu rồi. Mực không bò tới nơi đâu, tôi lau giỏi lắm.' },
];

export const INTRO_BO_DIEN = [
  { who: 'Ngưu lão bản', say: 'Lục lão bản, em họ tôi nhờ cậu cứu một lần, giờ tới lượt bò nhà tôi.' },
  { who: 'Lục Phi', say: 'Bò làm sao?' },
  { who: 'Ngưu lão bản', say: 'Một tháng ngã mười hai con. Thú y xem rồi, không bệnh gì hết, chỉ là mắt đỏ rồi húc nền chuồng.' },
  { who: 'Hổ Tử', say: 'Bò mà húc nền chuồng. Nó ghét ai dưới đó hả chú?' },
  { who: 'Lục Phi', say: 'Câu này của em đáng tiền đó. Lấy phi đao răng chó, với lại hỏi xem có ai bán găng da trâu không.' },
];

export const NGUU_LAO_BAN = [
  { who: 'Ngưu lão bản', say: 'Con đầu đàn tên Hắc Đầu. Hồi tôi phá sản, chỉ còn mình nó, nó kéo cày trả nợ cho tôi.' },
  { who: 'Lục Phi', say: 'Nó húc đúng một chỗ thôi hả chú?' },
  { who: 'Ngưu lão bản', say: 'Ừ. Húc tới chảy máu đầu. Tôi lấy thân ra chắn, nó đứng lại, rồi nó khóc.' },
  { who: 'Lục Phi', say: 'Nó không điên. Nó đang chỉ cho chú.' },
  { who: 'Ngưu lão bản', say: 'Chỉ cái gì?' },
  { who: 'Lục Phi', say: 'Dưới nền có thứ đâm nó. Chín cái.' },
];

export const TRUONG_SIEU = [
  { who: 'Trương Siêu', say: 'Tôi trực đêm. Hai chị em đó nói tới xem phong thủy, xem đúng hai giờ sáng.' },
  { who: 'Lục Phi', say: 'Anh có thấy họ chôn gì không?' },
  { who: 'Trương Siêu', say: 'Thấy chậu đất thôi. Nặng lắm mà cô em xách một tay.' },
  { who: 'Lục Phi', say: 'Lúc về chậu còn đất không?' },
  { who: 'Trương Siêu', say: 'Còn. Mà mất chín cái gì đó cắm trên đất. Tôi cứ tưởng hành.' },
];

export const INTRO_BAY_QUAN = [
  { who: 'Trần Tử Hạo', say: 'Cha tôi đánh mạt chược bảy đêm chưa đứng dậy. Ông thắng, thắng hoài, mà người ông càng ngày càng nhẹ.' },
  { who: 'Lục Phi', say: 'Nhẹ bao nhiêu?' },
  { who: 'Trần Tử Hạo', say: 'Hôm qua tôi bế ông đi vệ sinh. Tôi chưa từng bế nổi bao gạo.' },
  { who: 'Lưu Phú Quý', say: 'Tiểu Lục, bộ bài đó bằng vàng thật đấy. Tôi cắn thử rồi.' },
  { who: 'Lục Phi', say: 'Anh còn răng là may. Lông gà trống, với một quân bạch bản. Chơi với nó thì đừng để nó đọc được mình.' },
];

export const TRAN_TU_HAO = [
  { who: 'Trần Tử Hạo', say: 'Ván nào cũng bốn tay. Mà tôi nhìn bàn chỉ có cha tôi.' },
  { who: 'Lục Phi', say: 'Ba ghế kia không ngồi được đâu, có người rồi.' },
  { who: 'Trần Tử Hạo', say: 'Tôi đếm bảy người trong sổ nợ. Bốn người bỏ xứ, ba người... không thấy nữa.' },
  { who: 'Lục Phi', say: 'Nghe cửa nào bị gọi thì ngồi cửa đó, ngồi cho kịp. Còn thấy quân Hồng Trung thì đứng dậy liền.' },
  { who: 'Trần Tử Hạo', say: 'Sao lại là Hồng Trung?' },
  { who: 'Lục Phi', say: 'Nó đỏ. Cái gì đỏ vào giờ này cũng không tốt.' },
];

export const LUU_PHU_QUY_MAT_CHUOC = [
  { who: 'Lưu Phú Quý', say: 'Đừng ngồi cửa Bắc. Có người rồi.' },
  { who: 'Lục Phi', say: 'Ai?' },
  { who: 'Lưu Phú Quý', say: 'Tôi đâu biết. Tôi chỉ biết lúc tôi kéo ghế ra, có người nói cảm ơn.' },
  { who: 'Lục Phi', say: 'Anh thua bao nhiêu rồi?' },
  { who: 'Lưu Phú Quý', say: 'Ba vạn với một cái tên. Mà tên tôi viết sai chính tả nên chắc không tính.' },
];

export const INTRO_TUOC_XUONG = [
  { who: 'Hồng tỷ', say: 'Cái lông chim cậu gửi ta xem rồi. Xương. Ngón cái, tay phải, người hay chơi bài.' },
  { who: 'Lục Phi', say: 'Chị nhìn mà biết hay quá.' },
  { who: 'Hồng tỷ', say: 'Ta mở lầu trà ba mươi năm, khách nào nâng chén bằng bốn ngón ta nhớ hết.' },
  { who: 'Lục Phi', say: 'Họ từ sòng nào ra?' },
  { who: 'Hồng tỷ', say: 'Sòng của Thái Tước, dưới hầm. Ta dẫn vào được, nhưng cậu mà thắng ba ván thì ta không quen cậu.' },
  { who: 'Lục Phi', say: 'Tôi có biết chơi đâu. Tôi đi bắt chim. Mang theo lông gà trống, gà gặp chim cho vui.' },
];

export const HONG_TY_SONG = [
  { who: 'Hồng tỷ', say: 'Đứng cạnh ta, cười đi. Người ta tưởng cậu là cháu ta.' },
  { who: 'Lục Phi', say: 'Cháu tới đòi tượng thần tài giùm bạn.' },
  { who: 'Hồng tỷ', say: 'Thần tài ở đây không ai thờ. Họ thờ con chim kia.' },
  { who: 'Lục Phi', say: 'Nó ghét gì?' },
  { who: 'Hồng tỷ', say: 'Tiếng chân. Bước nhẹ thôi, nó giật mình là bay sang chụp đèn khác.' },
];

export const YEU_KE = [
  { who: 'Yêu Kê', say: 'Huynh đệ, thấy găng tay tôi đẹp không? Hồi trước tôi không đeo.' },
  { who: 'Lục Phi', say: 'Anh gian lận mấy ván?' },
  { who: 'Yêu Kê', say: 'Đời tôi có ván nào không gian đâu! Từ hôm nó đậu lên vai, tôi chơi thật, thua sạch, ngủ ngon.' },
  { who: 'Lục Phi', say: 'Nó nói gì với anh không?' },
  { who: 'Yêu Kê', say: 'Nó gõ mỏ vào ngón cái tôi. Hai cái. Tôi hiểu liền.' },
];

export const INTRO_HANG_NHEN = [
  { who: 'Triệu Đức Trụ', say: 'Lục đại sư, làng tôi mất dê, mất chó, giờ mất luôn ông Ba thợ săn.' },
  { who: 'Lục Phi', say: 'Để lại gì không?' },
  { who: 'Triệu Đức Trụ', say: 'Một bông hoa trắng. Chạm vào thì nó chảy nước, như khóc.' },
  { who: 'Lục Phi', say: 'Sợi tơ tím ở bệ thần tài, rồi hoa khóc tang... Cùng một chỗ cả.' },
  { who: 'Hổ Tử', say: 'Anh, dê con Tiểu Mị cắn gấu quần em không cho đi.' },
  { who: 'Lục Phi', say: 'Cho nó theo, nó biết đường. Phi đao răng chó với âm hỏa phù. Chuyến này chủ trận chắc đang đợi mình.' },
];

export const TRIEU_DUC_TRU = [
  { who: 'Triệu Đức Trụ', say: 'Tôi chỉ dám tới đây thôi. Ông nội tôi nói trong hang có bàn cờ, ai bước vào là thành quân cờ.' },
  { who: 'Lục Phi', say: 'Bàn cờ mấy ô?' },
  { who: 'Triệu Đức Trụ', say: 'Tám. Ở giữa có cái gì nhiều chân lắm.' },
  { who: 'Lục Phi', say: 'Bát quái. Đốt một cung thì phải đốt luôn cung đối diện, không là tơ mọc lại.' },
  { who: 'Triệu Đức Trụ', say: 'Cậu nói gì tôi không hiểu, mà nghe cậu nói tôi đỡ sợ.' },
];

export const TIEU_MI_DE = [
  { who: 'Lục Phi', say: 'Tiểu Mị, buông áo ra.' },
  { who: 'Tiểu Mị', say: 'Be.' },
  { who: 'Lục Phi', say: 'Ông thợ săn hay cho mày ăn cà rốt ở trong đó đúng không?' },
  { who: 'Tiểu Mị', say: 'Be be.' },
  { who: 'Lục Phi', say: 'Vậy đứng đây giữ cửa. Tao vô đón ổng.' },
];

export const INTRO_TONG_TU_PHAT = [
  { who: 'Người chồng', say: 'Anh là chủ tiệm cầm đồ? Vợ chồng tôi lấy nhau bốn năm, cầu đủ chùa rồi.' },
  { who: 'Hổ Tử', say: 'Hai người cứ ngồi, để em pha trà.' },
  { who: 'Người chồng', say: 'Có người bán cho chúng tôi một pho tượng nhỏ, bảo thờ trong phòng ngủ là có con.' },
  { who: 'Lục Phi', say: 'Rồi có chưa?' },
  { who: 'Người chồng', say: 'Có. Vợ tôi mang thai được ba tháng. Mà đêm nào pho tượng cũng đổi tư thế.' },
  { who: 'Lục Phi', say: '...Hổ Tử, đóng cửa tiệm lại. Cái hồ lô vừa gọi tên anh lần nữa.' },
];

export const TRINH_VINH_HUNG = [
  { who: 'Trình Vĩnh Hưng', say: 'Mấy bác ấy đi bộ từ sáu giờ sáng. Tôi nói để tôi đi thôi, không ai chịu về.' },
  { who: 'Lục Phi', say: 'Em anh quay phim để làm gì?' },
  { who: 'Trình Vĩnh Hưng', say: 'Nó nói quay được cái này là đủ tiền trả nợ cho tôi. Tôi có bắt nó trả đâu.' },
  { who: 'Lục Phi', say: 'Lát nữa anh đứng sát mấy bác, đếm người liên tục. Dư một người thì la lên.' },
  { who: 'Trình Vĩnh Hưng', say: 'Dư... chứ không phải thiếu sao?' },
];

export const QUA_GIANG_LONG = [
  { who: 'Quá Giang Long', say: 'Hai cậu trẻ, xuống nước phải cúng gà cho Hà Bá. Quy củ bốn đời nhà tôi.' },
  { who: 'Lục Phi', say: 'Hà Bá nhận gà rồi có trả người không?' },
  { who: 'Quá Giang Long', say: '...Cái đó chưa thấy.' },
  { who: 'Lục Phi', say: 'Trong ống tre của anh có bó tên chu sa, cho tôi mượn. Kim khắc mộc.' },
  { who: 'Quá Giang Long', say: 'Dưới nước làm gì có mộc?' },
  { who: 'Lục Phi', say: 'Cây liễu sau lưng anh đang đếm số người kìa.' },
];

export const THUY_THUONG_PHIEU = [
  { who: 'Thủy Thượng Phiêu', say: 'Đứng giữa thuyền, đừng có lắc. Từ nãy tới giờ nó chìm thêm một gang tay.' },
  { who: 'Lục Phi', say: 'Anh chở nhiều người ôm thuyền chưa?' },
  { who: 'Thủy Thượng Phiêu', say: 'Hai lần. Một lần rắc tàn hương, họ buông. Một lần hết tàn hương.' },
  { who: 'Lục Phi', say: 'Lần đó sao?' },
  { who: 'Thủy Thượng Phiêu', say: 'Lần đó thuyền của anh tôi.' },
];

export const KINH_KIEM_THUYEN = [
  { who: 'Kinh Kiếm', say: 'Ngươi nhìn xuống nước xem. Nhìn cái bóng của ngươi.' },
  { who: 'Lục Phi', say: 'Giống tôi mà.' },
  { who: 'Kinh Kiếm', say: 'Ngươi chớp mắt đi.' },
  { who: 'Lục Phi', say: '...Nó không chớp.' },
  { who: 'Kinh Kiếm', say: 'Ừ. Ta quay lưng lại là nó cười. Đánh nhanh đi.' },
];

export const QUA_GIANG_LONG_DAY = [
  { who: 'Quá Giang Long', say: 'Cậu thở được à? Ở dưới này mà nói chuyện được, tôi chưa thấy bao giờ.' },
  { who: 'Lục Phi', say: 'Nhờ con rùa của Kinh Kiếm. Đừng đi xa nó.' },
  { who: 'Quá Giang Long', say: 'Bộ móc mắc ở đuôi thuyền tôi. Nó mà dính vào cái thứ lông xanh kia thì quay tời là lên.' },
  { who: 'Lục Phi', say: 'Nó có chịu ngồi yên cho mình quay không?' },
  { who: 'Quá Giang Long', say: 'Không. Xích rung là nó sắp giật, buông ra ngay, đừng tiếc. Cha tôi tiếc, gãy ba cái xương sườn.' },
];

export const KINH_KIEM_KHOANG = [
  { who: 'Kinh Kiếm', say: 'Nhìn kìa, hai mắt nó ngó hai hướng. Ta đứng trước mặt mà nó hỏi ta có phải cột không.' },
  { who: 'Lục Phi', say: 'Anh trả lời sao?' },
  { who: 'Kinh Kiếm', say: 'Ta không trả lời. Cột không biết nói.' },
  { who: 'Lục Phi', say: 'Giỏi. Vậy cứ vậy mà làm. Nó trợn mắt thì mình là cột.' },
  { who: 'Kinh Kiếm', say: 'Còn mực dưới chân?' },
  { who: 'Lục Phi', say: 'Mực thì bước ra trước, rồi mới làm cột.' },
];

export const QUA_GIANG_LONG_CUA = [
  { who: 'Quá Giang Long', say: 'Tôi đếm rồi, bốn cái bọc vải. Có một cái còn đeo đồng hồ ló ra ngoài.' },
  { who: 'Lục Phi', say: 'Tôi đưa từng người ra, anh với anh Phiêu đón ở cửa.' },
  { who: 'Quá Giang Long', say: 'Trong thùng rong có cái áo choàng bện sẵn, chắc của thợ lặn trước. Trùm vào mà đứng im thì nó không biết.' },
  { who: 'Lục Phi', say: 'Người thợ lặn trước đâu?' },
  { who: 'Quá Giang Long', say: 'Chắc là nhúc nhích.' },
];

export const KINH_KIEM_NHA_HOAN = [
  { who: 'Kinh Kiếm', say: 'Đừng nhìn ta.' },
  { who: 'Lục Phi', say: 'Tôi có nhìn đâu. Váy hơi ngắn so với anh.' },
  { who: 'Kinh Kiếm', say: 'Ta nói đừng nhìn.' },
  { who: 'Lục Phi', say: 'Trong hòm hồi môn có cây kéo bạc, anh thấy không? Loại chuyên cắt dây buộc người chết.' },
  { who: 'Kinh Kiếm', say: 'Cắt dải trên trước. Ta thử gỡ dải dưới, nó siết suýt gãy cổ tay.' },
];

export const THAM_NGUYET = [
  { who: 'Thẩm Nguyệt', say: 'Nó sẽ hỏi ngươi chén này có đầy không. Chén vơi thì nó không uống.' },
  { who: 'Lục Phi', say: 'Còn đầy quá?' },
  { who: 'Thẩm Nguyệt', say: 'Rượu nhỏ xuống áo bào là nó nổi giận. Nó quý cái áo đó lắm, lột của một ông quan thật.' },
  { who: 'Lục Phi', say: 'Cô đợi lâu chưa?' },
  { who: 'Thẩm Nguyệt', say: 'Từ lúc con sông này còn đổi dòng mỗi năm. Thêm sáu chén rượu nữa thì không lâu.' },
];

export const KINH_KIEM_TIEC = [
  { who: 'Kinh Kiếm', say: 'Nó vừa khen ta vai rộng.' },
  { who: 'Lục Phi', say: 'Cảm ơn nó đi.' },
  { who: 'Kinh Kiếm', say: 'Ta đã cảm ơn.' },
  { who: 'Lục Phi', say: 'Lúc nó dập ấn, anh nhảy ra rồi quay lại chém được không? Ấn lún xuống sàn phải một lúc mới rút lên.' },
  { who: 'Kinh Kiếm', say: 'Được. Ta đang rất muốn chém cái gì đó.' },
];

export const CHUNG_TIEU_TINH = [
  { who: 'Chung Tiểu Tinh', say: 'Mười một giờ kém năm rồi. Anh ấy... nó đúng giờ lắm.' },
  { who: 'Lục Phi', say: 'Cô có từng nói câu nào kiểu đồng ý chưa?' },
  { who: 'Chung Tiểu Tinh', say: 'Chưa! Tôi còn nói tôi có bạn trai. Nó bảo không sao, bà mối đã hỏi giúp rồi.' },
  { who: 'Lục Phi', say: 'Người hỏi giúp đó mới là thứ cần bắt. Cô vào trong, ai gõ cửa cũng đừng mở, kể cả tôi.' },
  { who: 'Chung Tiểu Tinh', say: 'Kể cả anh?' },
  { who: 'Lục Phi', say: 'Nhất là tôi.' },
];

export const LUU_PHU_QUY_HANH_LANG = [
  { who: 'Lưu Phú Quý', say: 'Tôi áp tai nghe cả buổi rồi. Gõ ba cái là ông giao nước, gõ bốn cái là lạnh gáy.' },
  { who: 'Lục Phi', say: 'Anh chắc không?' },
  { who: 'Lưu Phú Quý', say: 'Tôi mở cho bốn cái một lần. Có bàn tay bằng giấy chìa danh thiếp cho tôi.' },
  { who: 'Lục Phi', say: 'Danh thiếp ghi gì?' },
  { who: 'Lưu Phú Quý', say: 'Ghi “Bà mối Hạnh Phúc, không thành không lấy tiền”. Tôi suýt hỏi giá.' },
];

export const QUAN_LY_SU = [
  { who: 'Quản lý Sử', say: 'Mấy vị cứ làm ầm lên thế này ảnh hưởng cư dân. Nhà bên đó là tài sản riêng.' },
  { who: 'Lục Phi', say: 'Ông nhận bao nhiêu tiền giữ miệng?' },
  { who: 'Quản lý Sử', say: 'Anh nói năng cho cẩn thận. Tôi... cái phong bao này là tiền mừng cưới.' },
  { who: 'Lục Phi', say: 'Cưới ai?' },
  { who: 'Quản lý Sử', say: '...Người ta bảo cô ấy chịu rồi.' },
  { who: 'Lục Phi', say: 'Ông hỏi cô ấy chưa? Chưa thì ông cũng là một nửa bà mối.' },
];

export const MIEU_TO_TO_VE = [
  { who: 'Miêu Tô Tô', say: 'Tiểu Lục Tử, ngươi đi cửa sau mà bước nặng như trâu.' },
  { who: 'Lục Phi', say: 'Người ngoài kia là ai?' },
  { who: 'Miêu Tô Tô', say: 'Thạch Kế Nghiệp. Hồi nhỏ hắn chia ta nửa củ khoai. Giờ hắn muốn ta về trại, hoặc không về đâu nữa.' },
  { who: 'Lục Phi', say: 'Ve của hắn kêu, mình làm sao?' },
  { who: 'Miêu Tô Tô', say: 'Nghe cho kỹ. Ba tiếng, ba hũ. Đập lại đúng thứ tự thì chúng tưởng chủ gọi về.' },
  { who: 'Miêu Tô Tô', say: 'Còn cái vỏ hắn để lại thì đốt. Ve mê nước mắt của chính nó, trong tủ thuốc có một lọ.' },
];

export const MIEU_QUE_HOA_GAC = [
  { who: 'Miêu Quế Hoa', say: 'Đứng đó! À, là tiểu tử nhà ngươi. Suýt nữa ta phang rồi.' },
  { who: 'Lục Phi', say: 'Bà cầm chày giã thuốc để đánh cổ sư hả?' },
  { who: 'Miêu Quế Hoa', say: 'Giã cái gì mà chẳng là giã. Con gái ta, ai đụng vào thì ta giã người đó.' },
  { who: 'Lục Phi', say: 'Trong sân có chậu lửa không?' },
  { who: 'Miêu Quế Hoa', say: 'Có ba cái, ta đốt sẵn. Đừng đứng yên cho ve bu, cứ chạy vòng vòng quanh lửa.' },
];
