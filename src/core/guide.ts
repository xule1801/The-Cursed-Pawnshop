import type { ActKind } from './acts';
import type { RitePrompt } from './rites';
import { caseById } from '../data/cases';
import { ENEMIES } from '../data/enemies';
import { ITEMS } from '../data/items';
import { ROI_LIEU } from '../data/weapons';
import { affinity } from './affinity';
import { BITE_COST } from './lure';
import { CAPTURE_RATIO, hasKey } from './investigation';
import type { Action } from '../engine/input';
import { progressOf, type GameState } from './state';
import type { AttackDef, ItemDef } from './types';

export interface GuideStep { title: string; text: string; have?: string; short?: boolean }
export interface HintView { ratio: number; exposed: boolean; charmed?: boolean; latched?: boolean; hidden?: boolean;
  /** Nó đang hỏi, ai lên tiếng thì trúng đòn; nó đang mất dấu người chơi. */
  hush?: boolean; lost?: boolean;
  /** Đang bị hút về phía nó; vết thương của nó đang khép. */
  pull?: boolean; mending?: boolean;
  /** Nó đang ở trên cao, sắp rơi xuống; vai đang nặng mấy bậc; đang đứng trước mặt nó. */
  pounce?: boolean; burden?: number; front?: boolean;
  /** Số khúc xương còn che thân nó; chân đang dính tơ; lưỡi sắp phóng; móng đang mọc dưới chân. */
  plates?: number; webbed?: boolean; lane?: boolean; spikes?: boolean;
  /** Số đàn nhỏ đang bò theo; đang bị vòng bóng giống hệt nhau vây; đang bị thu nhỏ. */
  broods?: number; ring?: boolean; small?: boolean;
  /** Nó sắp gào; vòng chấn động đang lan; nó đang cầm lọn tóc của mình; đang nợ mấy thỏi vàng, vàng giả còn trên nền; nó sắp đòi nợ. */
  wave?: boolean; ripple?: boolean; snipped?: boolean; debt?: number; gold?: boolean; claim?: boolean;
  /** Nó đang nghe tiếng động; dấu chân máu đang theo gót; nó sắp cười; mình đang ngứa. */
  hark?: boolean; trace?: boolean; stare?: boolean; itch?: boolean;
  /** Gió phệ hồn đang tới; bị vách bùn vây; nó đang bò trong ống; da đang hóa đá; vòng lửa đang khép. */
  gale?: boolean; caged?: boolean; piped?: boolean; stone?: boolean; coil?: boolean;
  /** Gai đang xoay; nó đang tự đốt mình; nó đang thở bệnh khí; chân đang buộc chỉ đỏ. */
  wheel?: boolean; kindle?: boolean; plague?: boolean; thread?: boolean;
  /** Trống sắp vang phải đứng im, hay vừa vang xong phải rời chỗ; phi đầu đang đuổi; heo sắp húc dội vách; mặt đang mọc mũi heo. */
  drum?: 'still' | 'move' | false; snag?: boolean; bounce?: boolean; hex?: boolean;
  /** Chó điên đang rình vồ; nhựa đen: đứng trong hay ngoài đảo khô; đang kéo dây mực; hoa đang nở báo hay đang nổ. */
  twin?: boolean; tar?: 'in' | 'out' | false; wrap?: boolean; bloom?: 'show' | 'burst' | false;
  /** Hỏa đan đang xì khói; rắn tai khí đang đuổi; bóng bay đang khép; nó đang lặn hay đang trồi. */
  pills?: boolean; viper?: boolean; drift?: boolean; dive?: 'under' | 'rise' | false;
  /** Chiêu riêng đang diễn ra và việc nên làm trong nghi thức, của các vụ từ 63. */
  act?: ActKind | null; rite?: RitePrompt | null;
  ritual: 'light' | 'throw' | 'sun' | 'inSun' | 'place' | 'pick' | 'take' | 'guard'
    | 'aim' | 'mirrors' | 'steady' | 'chop' | 'soul' | 'lead' | 'relight' | 'snatch' | 'watch' | 'block' | 'lash' | 'seal'
    | 'pull' | 'pour' | 'brick' | 'doll' | 'prop' | 'arm' | 'album' | 'sidestep' | 'source' | 'trail' | 'salt' | 'dry'
    | 'listen' | 'jump' | 'knock' | 'grab' | 'tugPull' | 'ease' | 'box' | 'lurk' | 'cage' | 'pepper' | 'nose'
    | 'film' | 'cut' | 'freeze' | 'ring' | 'shuffle' | 'bet' | 'cheat' | 'lean' | 'reel' | 'slack' | 'wave' | 'beached'
    | 'bowWait' | 'clasp' | 'stepBack' | 'stepUp' | 'bowHold' | 'fireWait' | 'fireRed' | 'fireWhite' | 'jam'
    | 'heat' | 'slice' | 'powder' | 'mist' | 'heel' | 'songSwap' | 'lockStone' | 'rope' | 'garlicRun'
    | 'crack' | 'shelter' | 'horn' | 'inkStart' | 'inkTrace' | 'crow' | 'scoop' | 'splash' | 'dive'
    | 'avert' | 'snatchBone' | 'burnBone' | 'jab' | 'windRope' | 'sideSpit' | 'brace' | 'freeSoul'
    | 'watchWall' | 'hitWall' | 'roach' | 'toCage' | 'smokeWait' | 'smokeHit' | 'smokeHer' | 'unseal' | 'knotShow' | 'knotUndo' | 'emberStep'
    | 'glassNear' | 'glassUp' | 'glassLower' | 'glassFly' | 'pigFeed' | 'pigWatch' | 'pigWipe' | 'weightStep' | 'fogWipe' | 'fogHit' | 'fogOther'
    | 'marbleThrow' | 'marbleWait' | 'marbleFar' | 'bucketDrop' | 'marbleQuiet' | 'trailRest' | 'trailEye' | 'trailWalk' | 'trunkShut' | 'trunkAway' | 'trunkLook' | 'trunkKneel' | 'trunkFlip' | 'trunkRound'
    | 'rootGrab' | 'rootPull' | 'rootEase' | 'rootDog'
    | 'windWalk' | 'windLee' | 'windShade' | 'windPay' | 'towerLift' | 'towerCarry' | 'towerSet' | 'towerWhip'
    | 'ashPour' | 'ashFar' | 'ashUrn' | 'ashDodge' | 'rollPush' | 'rollHome' | 'rollRush'
    | 'grainIncense' | 'grainLoad' | 'grainCarry' | 'grainSway' | 'grainHands' | 'sprayPump' | 'spray' | 'spraySeek' | 'sprayPalm' | 'bell' | 'bellWait' | 'bellFar' | 'bellCough' | 'unwind' | 'unwindWrong' | 'unwindFar' | 'unwindWhip'
    | 'drumHear' | 'drumPlay' | 'wardWatch' | 'wardMove' | 'wardHit' | 'peekTurn' | 'peekFar' | 'peekSeal' | 'knockWait' | 'knockGo' | 'knockListen' | 'knockAnswer'
    | 'pairFar' | 'pairWait' | 'pairHit' | 'liarThink' | 'liarHit' | 'liarRest' | 'lidGo' | 'lidPress' | 'lidNail' | 'moonGo' | 'moonCut' | 'moonStill'
    | 'snareSet' | 'snareLure' | 'snareGo' | 'snareWhip' | 'facesShow' | 'facesPick' | 'facesPair' | 'towFar' | 'towPull' | 'towPop' | 'lampSeek' | 'lampStab'
    | 'kilnProbe' | 'kilnWood' | 'kilnFeed' | 'kilnHold' | 'kilnHot' | 'kilnArm'
    | 'holeWatch' | 'holeRun' | 'holeHit' | 'shade'
    | 'offer' | 'leave' | 'haggle' | 'dealBack' | 'puppet' | 'waitRed' | 'strikeRed' | 'master'
    | 'seek' | 'ash' | 'stab' | 'herd' | 'gust' | 'mirror' | 'raise' | 'needle' | null;
}

const strongItems = (caseId: number): ItemDef[] =>
  Object.values(ITEMS).filter((i) => i.usable && i.damage > 0 && (i.from ?? 1) <= caseId && affinity(i.dong, caseById(caseId).he) > 1);
const VERB: Partial<Record<ItemDef['id'], string>> = { 'nen-trang': 'Đốt', 'long-ga': 'Ghim', 'phi-dao': 'Phóng', 'gao-nep': 'Rắc', 'go-tao': 'Ném' };
const RITUAL: Record<number, string> = {
  1: 'Thắp từng cây đèn để tách bóng, rồi ném gạo nếp vào bóng. Khóa đủ ba bóng là xong.',
  2: 'Chôn đồng tiền vào đất mộ, tưới dầu ăn, rồi bưng ra vệt nắng sớm mà phơi. Nắng trôi tới đâu thì theo tới đó, né những bàn tay thò lên từ đất.',
  3: 'Nó chui về tượng. Thả gà trống lên cho mổ nứt đá. Vòng đỏ hiện trước bệ thì bế gà lùi ra, tránh nọc. Quất rắn con bò tới. Cầm cự tới khi mèo đen chạy vào.',
  4: 'Nó bỏ chạy, chui từ chỗ nấp này sang chỗ nấp khác. Nhìn theo bóng nó, tới đúng chỗ rắc tro nhang thì nó lộ ra, đâm ngay vào bảy tấc. Đủ ba nhát là xong. Rắc nhầm chỗ thì mất thời gian.',
  5: 'Hồn bị nhử sang bù nhìn, cứ trôi về phía xác Lộ Lộ. Đứng chắn phía Lộ Lộ mà quất nó lùi vào hũ gỗ. Đủ ba hồn thì đậy nắp. Vòng đỏ hiện quanh nó là gió âm sắp nổi, lùi ra.',
  7: 'Máu bôi lên lưỡi, đao đứng im giữa vòng tro nhưng sương xám che kín mặt trời. Chỉnh đủ bốn gương đồng để hắt nắng vào nó. Gương nào rung thì chạy tới giữ, kẻo bị hất lệch. Vòng đỏ dưới chân là nhát chém, bước ra ngay.',
  8: 'Khói cành du kéo hồn ra khỏi tranh, mỗi lần một người. Lại gần thì hồn đi theo, dẫn về đúng cây nến có sợi chỉ đỏ đang sáng. Nến chập chờn thì che tay, tắt thì thắp lại. Tân nương với tay giật hồn thì quất gạt ra.',
  9: 'Đầu lìa khỏi xác, bay tìm đường trốn. Xem nó nhắm lối nào thì chạy tới chặn, quật đúng lúc nó lao tới. Nó rơi xuống thì quất cho tan hết khói đen, còn trơ đầu lâu thì dán bùa khắc quỷ.',
  10: 'Quan tài thứ hai lộ ra trong lòng cọc, nắp đóng ba khóa hồn đinh. Đứng sát, giữ phím đánh mà nhổ từng cây. Đinh vừa lên thì rót nước bùa vào lỗ ngay, chậm là nó tụt lại. Vòng đỏ dưới chân là gạch rơi, bước vòng quanh quan tài mà né. Nghe tiếng chân chạy thì quay lại quật búp bê ra.',
  11: 'Dựng bốn khối đá trấn ở bốn góc hố cho nước rút, vòng đỏ hiện dưới chân thì tránh cánh tay nước. Đủ bốn khối thì giơ album lên, mặt quỷ sẽ lao tới. Bước ngang cho nó hụt, chạy lại đánh vào chỗ nó gục. Mỗi lần trúng lại đổ một khối đá, dựng lên rồi làm tiếp. Đủ ba lần là nước rút về nguồn.',
  12: 'Nó bò dưới nền, rình từng lồng cừu. Nhìn vệt nhớt mà chạy theo, nó ngóc đầu lên thì rắc muối bằng phím đánh, rắc sớm là phí. Có lúc nó giả vờ dừng rồi bò sang lồng khác. Đủ năm nắm thì da nó khô cứng, quất liền bốn roi. Đừng để nó húc hỏng ba lồng.',
  13: 'Nó nhảy qua lại giữa bốn cái máy. Máy nào cũng chớp đèn, nhưng chỉ máy nó đang nấp mới chớp hai ngắn một dài. Tới gần nghe cho chắc rồi mới đánh, đánh nhầm thì mất một lần đã trúng. Đủ ba lần thì nó ra gõ cửa giả giọng Hổ Tử. Hai ngắn một dài là nó, cứ kệ. Ba tiếng đều nhau mới là người, mở ngay.',
  14: 'Dao chỉ là răng, bao da mới là quỷ. Nó nấp dưới gầm xe, thò bàn tay da dài về phía đầu Mã lão Tam. Chạy tới chụp lấy bằng phím đánh rồi giữ phím mà kéo. Thấy nó rung thì thả ra ngay, hết giật mới kéo tiếp, kéo cố là da đứt. Đủ ba lần thì nó rút lại nhỏ xíu, chạy ra sông. Đuổi theo úp hộp lên.',
  15: 'Gã buôn chó thổi còi gọi bầy bóng chó. Con nào phục xuống sắp vồ thì chờ nó bật lên rồi tung bột tiêu bằng phím đánh. Tranh thủ mở bốn cái lồng, bị cắn thì phải mở lại từ đầu. Mở hết lồng thì tiếng còi tắt, con đầu đàn đứng ngẩn ra. Vòng ra trước mặt mà đánh vào mũi, đủ ba nhát là xong.',
  16: 'Tóc mọc kín phòng nhưng chỉ một chùm đang dẫn âm khí nuôi cái kén. Quay mặt về phía nào thì chụp phía đó bằng phím đánh, chùm thật sẽ sáng đỏ. Chạy tới cắt ngay, cắt nhầm thì nó đổi chỗ. Nghe tiếng tóc sột soạt sau lưng thì đứng yên, còn bước là bị quấn. Đủ ba chùm thì kén mở, tới đeo nhẫn vào tay người trong đó.',
  17: 'Nó tráo ba cái bát úp, hạt xúc xắc nằm trong một cái. Nhìn theo cho kỹ rồi đứng vào chiếu trước đúng cái bát ấy mà đặt. Đặt trúng thì nó sẽ gian: bàn tay thứ ba thò ra kéo hạt đi. Quất ngay lúc ấy là bắt được quả tang, ăn thêm một phần. Quất bừa thì bị tính là vu oan. Đủ tám phần là nó thua sạch.',
  18: 'Nó cắn vào áo thế thân. Giữ phím đánh mà kéo, nhưng phải đứng lệch hẳn về phía ngược với hướng nó bơi. Dây đỏ lên thì thả phím cho chùng, kéo cố là đứt. Vòng đỏ dưới chân là sóng sắp đập, bước ra. Kéo được nó lên bờ thì chạy tới đánh ngay. Mỗi lần chỉ được ba nhát là nó quẫy xuống, đủ sáu nhát là xong.',
  19: 'Bà ta xướng lạy rồi lùi, tượng nhìn theo từng bước. Nến vàng thì chắp tay rồi lùi thật cho nó khỏi ngờ. Nến xanh thì chắp tay rồi bước tới, đó là lúc phá lễ. Nến có thể đổi màu giữa chừng, tiếng mõ gõ mới chốt. Đủ sáu lạy là nhang tắt, dùi gỗ táo đóng vào cổ tượng.',
  20: 'Không ai giết được nó, chỉ cầm cự tới sáng. Lửa tràn dọc bốn lối giữa bàn tiệc ra cửa. Lửa đỏ thì chạy tới đứng chắn, giữ phím đánh mở ô đen lúc nó sắp chạm. Lửa trắng thì tới rải tiền giấy trả lối. Mở ô lâu quá thì nan ô nóng sập xuống. Bốn người giữ cửa, lửa lọt một lần là một người gục.',
  21: 'Khối thịt rơi ra, bò về bể nước cho lành. Dao nguội cắt không vào: đứng cạnh bếp than, giữ phím tương tác cho lưỡi dao đỏ lên rồi mới chạy tới cắt. Đủ ba lớp thì tim lộ ra, rắc bột trắng vào ngay, chậm là thịt khép lại. Vòng đỏ quanh nó là sương máu, lùi ra kẻo dao nguội ngắt. Đủ ba lần là quả tim khô.',
  22: 'Đôi giày tự nhảy trong lớp. Chiếc đang hát thì tỏa sáng đỏ, đuổi theo người và cắt không đứt. Chiếc im thì chạy trốn, chờ nó đứng nghỉ mà áp sát cắt gót. Tiếng hát sắp đổi chiếc thì có báo trước, buông kéo ra xem đã. Mỗi chiếc ba nhát. Xong cả hai thì chạy ra mộ, đập vỡ tảng đá khóa.',
  23: 'Đứng sát giếng giữ phím tương tác mà kéo cái lọ lên. Kẻ quét rác sẽ mò tới cắt dây từ một trong bốn phía. Vẹt gọi tên chỗ nào thì chạy tới chỗ đó ném tỏi bằng phím đánh. Búp bê quần đỏ đứng ở chỗ khác để đánh lừa, đừng theo nó. Bị cắt dây một lần là lọ rơi mất hơn nửa quãng đã kéo.',
  24: 'Nó quấn lên Trấn Long Thạch, hút long khí qua các khe nứt dưới nền. Đứng cạnh khe, giữ phím tương tác mà bịt lại. Khe thật thì ánh vàng phập phồng như hơi thở, khe lấp lánh liên tục là vàng giả, đừng đụng. Nghe nó hít vào thì bỏ hết, chạy tới nấp sát cột đá, bị cuốn đi là mấy khe đã bịt bung ra hết. Kín ba khe thì nó gục đầu xuống, chạy tới đánh gãy sừng.',
  25: 'Năm nét khiêng quan bị đứt hiện ra trên nền. Tới đầu nét có vòng sáng, giữ phím tương tác rồi bước theo nét cho tới cuối, lúc vẽ thì chân tự chậm lại. Bước lệch khỏi nét thì mực nhòe, buông phím lâu thì mực khô, phải vẽ lại nét ấy. Quạ của gã thợ xăm sẽ đậu xuống mổ những nét đã xong, chạy tới quất đuổi trước khi nó mổ đứt. Đủ năm nét liền cùng lúc thì nắp quan đóng lại.',
  26: 'Nó chạy vòng trên xà nhà, bụi rơi tới đâu là nó ở đó. Múc nước ở chum bằng phím tương tác, mỗi gáo tạt được hai lần bằng phím đánh. Nước rơi cách mình ba mét và chậm gần nửa giây, nên phải tạt đón đầu: lùi hay tiến cho vòng xanh trên nền nằm trước mũi nó, vòng đổi màu lục là vừa tầm. Nó khựng lại gào lên là sắp lao xuống lão Căn, tạt chặn ngay. Trúng bảy lần là nó thôi chạy, để lão bị cắn ba lần là hỏng.',
  27: 'Đại Xỏa mộng du, bưng từng khúc xương từ xô đỏ tới bể cho nàng ăn. Chạy tới giật lấy bằng phím tương tác rồi ném vào chậu than. Nghe tiếng cười khẽ là nàng sắp mở mắt: xoay góc nhìn đi chỗ khác ngay, nhìn vào mắt nàng ba lần là không tỉnh lại nữa. Đốt đủ năm khúc thì bình trơ ra, đâm kiếm gỗ đào vào bằng phím đánh. Đâm một nhát là nàng lại mở mắt, quay đi rồi mới đâm tiếp. Để nàng ăn ba khúc là hỏng.',
  28: 'Cầm đầu dây thòng lọng của A Hương mà chạy vòng quanh con nhện, một chiều thôi, chạy ngược là dây tuột. Đừng đứng sát quá, cũng đừng xa quá. Vòng đỏ hiện trước mũi là chỗ tơ sắp nhổ tới, lách vào trong hoặc ra ngoài mà chạy tiếp. Nó gồng mình giật dây thì nhấn phím tương tác ghì lại ngay. Đủ ba vòng thì nó bị trói, tới sát nhấn phím tương tác thả hồn về xác.',
  29: 'Đặt giá lên bệ đá rồi quay lưng bỏ đi thật xa, đứng cạnh bệ là nó không thèm trả lời. Kêu một tiếng là nó còn cò kè. Kêu hai tiếng thì có khi chỉ là nhại, nhìn vách hang: cả hang sáng vàng lên mới là gật thật. Lúc ấy chạy về bệ nhấn phím tương tác trong ba giây. Quay lại sớm ba lần là nó nuốt hết. Đổi đủ ba lượt là xong.',
  30: 'Rối gỗ ngậm lưỡi dao chạy ra từ gầm tủ, nhắm vào Lâm Thần. Thước Lỗ Ban cứ xoay từ cung đen sang cung đỏ. Đứng chờ sẵn trước mặt con rối, thước đỏ lên mới gõ bằng phím đánh. Gõ vào cung đen là bị dao đâm ngược, ba lần là hỏng. Vỡ đủ bảy con thì rối cái lộ ra dưới tấm gương bát quái, tới gõ thêm ba nhát vào cung đỏ.',
  31: 'Gián dẫn đường: nhìn xem con gián bò vào mảng tường nào rồi tới đó gõ ba nhát bằng phím đánh. Gõ nhầm ba lần là cả tổ ùa ra. Tường vỡ thì từng con gián sống chạy ra tìm khe trốn. Nó chạy một đoạn lại khựng, áp sát úp lọ bằng phím tương tác. Để lọt bốn con là hỏng. Đủ bốn con thì đem lọ tới lồng cho gà trống mổ.',
  32: 'Cắm nén hương trước đầu xe rồi đứng cạnh mà giữ. Những khuôn mặt khói trôi tới từ mọi phía, vào vòng sáng mới rõ: mặt khói đen thì quất tan bằng phím đánh, nửa khuôn mặt trắng là Mịch Mịch, để cô ấy đi qua. Khói đen chạm hương ba lần là hương tắt, đánh nhầm cô ấy ba lần là cô thôi tin. Tan đủ tám mặt khói thì nhấn phím tương tác gỡ lá bùa dưới gầm.',
  33: 'Bà ta buộc chỉ đỏ lên từng cọc, nút sáng lên theo thứ tự buộc. Nhớ cho kỹ rồi gỡ ngược lại: nút buộc sau cùng thì gỡ trước, bằng phím tương tác. Lượt đầu ba nút, rồi bốn, rồi năm. Gỡ sai thì chỉ thắt lại từ đầu, sai ba lần là hỏng. Giấy tiền cháy rơi xuống chỗ mình đứng, thấy vòng đỏ thì bước ra kẻo mất giờ.',
  34: 'Rưới dầu mè đốt rơm hun sáu miệng hang. Đất rung ở hai hang một lúc: hang có ánh đèn vàng hắt lên là lão chuột, hang chỉ có bụi là chuột con. Chạy tới hang sáng vàng, lão ló đầu lên thì đánh sập bằng phím đánh. Để lão thoát hay đánh nhầm chuột con bốn lần là hỏng. Sập đủ bốn hang thì lão dâng cây đèn. Đừng cầm: quất cái bóng còng đang bò tới, ba roi là xong.',
  35: 'Nó đậu trên quan tài, vách đá, bay qua bay lại. Lại gần, quay mặt về phía nó, giữ phím tương tác giơ gương đồng soi cho trúng mặt. Soi đủ lâu thì một con dơi sau lưng gương tan ra, nó bay sang chỗ khác. Thấy nó há miệng, vòng đỏ hiện quanh nó thì thả phím hạ gương ngay, tiếng gào làm nứt gương. Nứt ba lần là vỡ. Tan đủ năm con dơi thì lộ mặt thật.',
  36: 'Năm nắp quan tài đều hiện vết quả cân, chỉ một vết là thật. Đưa táo cho Hoa Tỷ bằng phím tương tác, nó chạy đi ngửi ba nắp: nắp nào nó lắc đầu là giả, nắp nào nó giậm chân kêu ụt là thật. Tới nắp thật giữ phím tương tác lau sạch vết cân. Bóng tròn hiện dưới chân là quả cân sắp rơi, bước ra rồi vào lau tiếp. Lau nhầm ba lần là hỏng, lau đúng ba lần là xong.',
  37: 'Năm người khách ngồi quay lưng, một người là cô ta. Hơ đèn dầu lau gương trước mặt họ: giữ phím tương tác cho gương trong. Trong gương có mặt thì là khách, để yên. Trong gương phía trên cổ áo trống trơn thì quất ngay bằng phím đánh. Để lâu cô ta đổi ghế, sương phủ lại hết. Quất nhầm khách ba lần là hỏng, bắt đúng ba lần là xong.',
  38: 'Bưng chậu đi dò ba lò nung. Lò nào cũng làm chậu run, lò cũ thì nó run bần bật và sáng trắng: nhấn phím tương tác đặt vào, đặt nhầm hai lần là nứt. Lửa lên rồi thì chạy lấy củi ở đống củi, đem về thêm vào lò, giữ kim lửa nằm trong vạch xanh cho tới khi oán khí cháy hết. Quá tay thì nứt men, phải nung lại. Tay khói vươn ra bóp lửa thì quất đứt.',
  39: 'Ông ta mù, chỉ lần theo tiếng động. Đi bộ thì không nghe thấy, chạy là lộ. Trên trần treo ba cái xô thép. Nhìn về phía một cái xô, nhấn phím tương tác ném bi: bi lăn tới dưới xô, ông ta tới đó nghiêng tai nghe. Đứng đúng dưới xô thì vòng dưới xô đổi màu lục, nhấn phím đánh thả xô úp xuống. Thả hụt thì tiếng loảng xoảng gọi ông ta tới, xô phải treo lại. Úp trúng đủ ba xô là xong, bị thước quật ba lần là hỏng.',
  40: 'Dấu chân máu đi lại đúng đường mình vừa đi, chậm hơn một nhịp rưỡi. Dắt nó giẫm lên năm trận nhãn: băng qua chỗ có nắp đang mở, lát sau dấu chân tới giẫm vỡ. Nắp đóng thì giẫm không ăn, vòng lại lượt nữa. Đừng đứng lại, đừng quay đầu đi ngược, đừng cắt ngang vết máu còn ướt. Bị giữ chân ba lần là hỏng.',
  41: 'Nó nhảy qua lại giữa bảy cái rương hí phục. Nhìn nó rơi vào rương nào rồi tới mấy rương trống, giữ phím tương tác khóa lại. Khóa nhầm rương nó đang nằm thì bị nó bật ra húc, ba lần là hỏng. Nó hé nắp cười thì đừng quay mặt về phía nó. Khóa đủ sáu rương thì nó hết chỗ trốn, nhảy ra giữa sảnh. Chạy vòng ra sau gáy, nhấn phím đánh úp mặt nó xuống sàn.',
  42: 'Có ba gốc dưa mọc từ rễ sâu. Đứng sát gốc, giữ phím tương tác nắm dây rồi lùi ra từng bước: dây vừa căng thì rễ lên êm, thấy dây đỏ thì dừng chân chờ. Giật mạnh là dưa khóc, chó giữ ruộng xông tới. Vòng đỏ hiện dưới chân là chó sắp vồ: giữ nguyên dây mà bước vòng sang bên. Dưa khóc bốn lần là hỏng, đủ ba rễ là xong.',
  43: 'Gà trống ngậm nến dắt hồn đứa bé đi trước, mình đi theo. Gió nổi thì gà đứng lại, mũi tên trên đất chỉ chiều gió: chạy ra phía đầu gió, sát cạnh gà, giữ phím tương tác mở ô che cho tới khi gió tắt. Có ma đói chặn đường thì lại gần rải tiền giấy bằng phím đánh. Nến có ba sợi chỉ đỏ, đứt hết là hỏng.',
  44: 'Năm tầng tháp đá nằm rải khắp nhà. Bê từng tầng bằng phím tương tác về chỗ giữa nhà, tầng to nhất xuống trước rồi nhỏ dần. Bê đá thì đi chậm và không quất được roi. Con chạch bùn bơi dưới sàn đuổi theo: quất cho nó choáng rồi hãy bê. Bị nó cắn bốn lần là hỏng.',
  45: 'Nó bò trên sàn, không qua được vệt tro. Đi vòng quanh nó, giữ phím tương tác mà rải cho hai đầu vệt tro chạm nhau: nó nằm trong vòng là được một vòng. Hết tro thì về bàn cúng lấy thêm. Vòng đỏ hiện dưới chân là nó sắp chồm tới, tránh ra. Đủ ba vòng là xong.',
  46: 'Trứng luộc nằm sẵn trong vại làm mồi. Đi vào phía sau cái vại mà đẩy cho nó lăn tới từng con cổ, đủ bảy con thì đẩy về chân Tố Tố. Đừng chạy mà đẩy sát tường, vại sầm vào là nứt. Vệt đỏ dài là đường Hồng Long sắp phóng qua: đẩy vại ra khỏi vệt. Nứt ba lần là hỏng.',
  47: 'Sáu ma đói ngồi quanh sân, bụng căng toàn đất. Tới từng con, giữ phím tương tác thắp hương cho bụng xẹp xuống. Rồi ra xe thóc giữ phím tương tác lấy một gánh, mỗi gánh đủ cho hai con. Gánh nặng thì đi bộ cho đều chân: chạy, dừng đột ngột hay quay ngoắt là gánh nghiêng, đầy thanh thì đổ. Thấy tay thò lên quanh chân thì bước ra. Đổ bốn lần là hỏng.',
  48: 'Quanh gốc có tám cái hốc, lúc nào cũng có hai hốc sâu ló ra. Nhấn phím đánh để bơm cho căng hơi, chạy tới hốc đang phát sáng rồi giữ phím tương tác mà phun cho tới khi sâu rụng. Vòng đỏ dưới chân là bàn tay gỗ sắp vả xuống, tránh ra. Diệt đủ bảy con, bị vả ba lần là hỏng.',
  49: 'Đi trước mà rung chuông bằng phím tương tác, xác ở gần sẽ nhảy theo một bước. Đợi vòng nhịp đầy lại mới rung tiếp, rung dồn là loạn nhịp. Dẫn từng cái tới ngăn tủ còn mở, tới sát thì nó tự vào. Cái nào lâu không nghe chuông sẽ ho, thấy vòng xanh thì tránh. Đủ sáu cái là xong, hít phải bốn lần là hỏng.',
  50: 'Năm thân chuối, mỗi thân quấn chỉ một chiều. Lại sát thân, đi vòng quanh theo mũi tên dưới đất cho chỉ tuột ra, đi ngược thì quấn thêm. Bóng cô gái lướt tới thì quay lại quất cho tan. Bị ôm bốn lần là hỏng. Gỡ hết chỉ rồi hình nhân rơm sẽ thế chỗ cho cậu học trò.',
  51: 'Cái trống tự đánh một câu, vòng đỏ lớn là tiếng tùng, vòng trắng nhỏ là tiếng cắc. Nghe hết câu rồi gõ lại theo thứ tự ngược, từ tiếng cuối lên tiếng đầu: phím tương tác là tùng, phím đánh là cắc. Các dấu tròn trên trống còn để đó cho mình nhìn. Ba câu, dài ba, bốn rồi năm tiếng. Gõ sai hay chần chừ quá lâu thì nghe lại từ đầu, sai ba lần là hỏng.',
  52: 'Cái đầu sẽ lượn quanh cái xác ở cuối hẻm, tìm phía trống mà lao về cổ. Đứng sát cái xác, thấy vệt đỏ hiện phía nào thì chạy vòng sang phía đó, đợi nó tới vừa tầm thì nhấn phím đánh quất văng ra. Càng về sau nó lao càng nhanh. Chặn đủ tám lần là gà gáy, để lọt ba lần là hỏng.',
  53: 'Chín con heo đang ăn, ba con trong đó đã khai trí. Nhìn thẳng vào thì con nào cũng cúi đầu. Quay lưng lại đàn heo, đứng yên một nhịp, xoay camera liếc ra sau xem con nào ngẩng lên nhìn mình. Nhớ chỗ rồi tới gần, giữ phím tương tác dán bùa định thân. Dán nhầm con lành ba lần là hỏng.',
  54: 'Cả đêm có tiếng gõ ở ba cửa. Nghe cửa nào gõ thì chạy tới cửa đó, đếm cho hết tiếng rồi hẵng trả lời. Gõ ba tiếng là người: nhấn phím tương tác mở cho vào. Gõ bốn tiếng là quỷ: nhấn phím đánh chèn cửa lại. Mở nhầm, chèn nhầm hay để mặc đều tính là sai, sai ba lần là hỏng. Đúng tám lượt thì trời sáng.',
  55: 'Quỷ đồng sinh phải chết cùng lúc. Hổ Tử kề đao bên con chó, mình đứng sát y tá. Trên người chúng có hai trái tim đỏ, lúc một cái phồng lên, lúc cả hai. Tim phồng to thì khoan đã, đợi tới lúc cả hai cùng cháy bừng mới nhấn phím đánh. Đánh lúc chỉ có một tim sáng, hay đánh sớm, là sai. Đúng sáu lần là xong, sai ba lần là hỏng.',
  56: 'Hắn hóa thành ba bác sĩ giống hệt nhau, mỗi người nói một câu, hiện ở dòng dưới màn hình. Trong ba câu chỉ có đúng một câu thật. Thử giả sử từng người là Số Chín rồi đếm số câu thật: người nào làm cho chỉ còn một câu thật thì đúng là hắn. Lại gần người đó, nhấn phím đánh đâm vào lưng. Bốn lượt đúng là xong, đâm nhầm ba lần là hỏng.',
  57: 'Tám nắp quan tài thay nhau bật lên. Nắp nào hé cao thì chạy tới, giữ phím tương tác ấn xuống cho kín, rồi nhấn phím đánh ba lần đóng ba cây đinh gỗ đào. Nắp còn hé thì đinh trượt. Nắp nào kín sẵn cũng đóng được luôn, nhưng luôn để mắt tới nắp đang hé cao nhất. Để ba nắp bật tung là hỏng.',
  58: 'Mặc áo liệm mà trà trộn. Cả làng cương thi cúi lạy trăng thì đi, thấy chúng rung vai sắp ngẩng thì dừng, chúng ngẩng lên thì đứng im, chân không bước tay không động. Lần tới gốc cây có bốn sợi rễ đỏ, giữ phím tương tác lúc chúng đang cúi để cắt từng sợi. Bị bắt gặp ba lần là áo liệm rách, hỏng.',
  59: 'Lão đạo mù mắt, cứ ngửi thấy hơi người là lao thẳng tới. Lấy chính lưới của lão mà bẫy: tới một trong bốn cọc, giữ phím tương tác cho lưới căng lên, rồi chạy ra đứng phía sau lưới để lão đuổi ngang qua. Lưới sập thì lại gần nhấn phím đánh. Căng hụt thì lưới chùng, phải làm lại. Bốn lần là xong, bị lão quật trúng ba lần là hỏng.',
  60: 'Chín khuôn mặt trên giá ngửa lên năm giây rồi úp lại: bốn đôi giống nhau và một mặt cười. Nhớ lấy chỗ. Tới sát một khuôn, nhấn phím đánh để lật, rồi lật khuôn giống nó thì cả đôi cháy trong Tịnh Uế Hương. Lật lệch đôi hay lật phải mặt cười đều mất một lượt. Đủ bốn đôi là xong, sai bốn lần là hỏng.',
  61: 'Buộc chỉ đỏ vào ngón út Diệu Dương rồi dắt anh ấy ra chỗ sáng. Đứng gần, giữ phím tương tác để kéo từng bước. Bóng bay mặt cười sà tới dỗ, để nó chạm vào là anh ấy lùi lại: buông chỉ ra, nhấn phím đánh cho bóng vỡ rồi kéo tiếp. Bị dỗ ba lần, hoặc nến ngoài kia cháy hết, là hỏng.',
  62: 'Tấm da quấn quanh con dao, trườn dưới nước đen, mắt không thấy được. Xách đèn công đức mà dò: lửa cao dần là đang tới gần, lửa thấp đi là sai hướng. Lửa hóa xanh là nó ở ngay dưới chân, nhấn phím đánh đâm xuống. Trúng thì nó lủi đi chỗ khác. Năm nhát là xong, đâm hụt ba lần là hỏng.',
  63: 'Bưng bát sứ hứng nước mắt của cô ấy. Trên đất hiện vòng sáng là sắp có giọt rơi xuống đó, chạy tới đứng trong vòng trước khi vòng khép. Lúc nó nín khóc là sắp cười: đứng lại, giữ phím tương tác để bịt tai cho tới khi nó khóc lại. Mười hai giọt là đủ cho nấm mọc, nghe phải tiếng cười ba lần là hỏng.',
  64: 'Cầm kim vàng khâu lại linh đường giấy: chạy tới từng mũi theo đúng số, chỉ vàng kéo theo sau lưng. Hình nhân cầm kéo đuổi theo mũi vừa khâu để cắt. Nó tới gần thì quay lại, nhấn phím đánh cho nó văng ra rồi khâu tiếp. Đủ bảy mũi là xong, bị cắt ba lần là hỏng.',
  65: 'Nó trốn vào sáu khuôn mặt trống quanh hầm rồi mọc mắt ra nhìn. Mắt nào mở thì có ánh vàng: chạy tới sát, nhấn phím đánh trước khi nó nhìn rõ mình. Đừng quất lúc mắt đang nhắm. Tám lần là xong, để nó nhìn đủ lâu hoặc quất nhầm bốn lần là hỏng.',
  66: 'Nhị tỷ uống phải bụi xúi quẩy, nhị ca cũng vậy. Đứng yên ở chỗ trống làm mồi, hai con sẽ vòng ra hai bên rồi cùng rạp người xuống. Lúc ấy bước ngang ra ngay, chúng đâm đầu vào nhau. Chạy lung tung thì chúng chỉ đi vòng chứ không lao. Năm lần là xong, bị kẹp giữa ba lần là hỏng.',
  67: 'Rưới dầu mè lên đàn chuột đất rồi nhặt chúng: chạy ngang là chuột bám theo, mỗi lần dắt được hai con. Đưa tới sát chân sư tử thì chúng tự gặm, con sư tử ấy rùng mình mấy giây rồi mới đưa tiếp được. Mỗi con sư tử cần bốn con chuột. Đứng gần sư tử thì nó giơ chân tát, thấy vòng đỏ là bước ra. Bị tát ba lần là hỏng.',
  68: 'Con rùa đá thấy mình đi đâu thì bò theo đó. Dắt nó tới từng miệng hang, đứng ngay miệng hang cho nó bò lên ngồi bịt lại. Rắn con chui ra từ hang khác sẽ bò tới cắn rùa: nhấn phím đánh cho chúng lủi. Bịt đủ bốn hang là xong, rùa bị cắn ba lần là hỏng.',
  69: 'Nó trốn vào giữa tám pho tượng sáp giống hệt nhau. Giơ đèn tim sen, đi vòng ra sau lưng từng pho: pho nào thò cái đuôi khỉ thì nhấn phím đánh. Quất trúng thì khói bốc lên, nó đổi sang pho khác. Ba lần là xong. Mấy pho kia có người thật bên trong, quất nhầm ba lần là hỏng.',
  70: 'Cầm búa thoát hiểm đập vòm kính: tới dưới từng ô, giữ phím tương tác cho tới khi kính vỡ, trăng rọi xuống thành một vũng sáng. Cứ một lúc hồ máu lại sôi lên: bỏ búa, chạy vào vũng trăng gần nhất mà đứng. Đập đủ sáu ô là xong, bị máu cuốn ba lần là hỏng.',
  71: 'Bưng nến chân ngôn đi thắp lại hai hàng nến: đứng sát cây nến chưa cháy rồi giữ phím tương tác cho tới khi lửa bén. Cứ vài giây nắp quan lại hé ra: nghe gió rít thì đứng yên, giữ phím tương tác để lấy tay che lửa. Lửa tắt thì phải chạy về vòng xanh trước linh quan lấy lại. Đủ tám cây là xong, để gió thổi tắt ba lần là hỏng.',
  72: 'Nó nuốt cả mình vào bụng, mặc giáp vá trời thì chưa chết ngay. Trái tim treo giữa hang đập từng nhịp: vòng sáng trên đất khép vào tới vạch đỏ, đổi sang xanh, là lúc tim co lại. Nhấn phím đánh đúng lúc đó. Quất lệch nhịp thì mất một nhịp đã được. Thấy vòng xanh lá dưới chân là dịch chua sắp nhỏ, bước ra. Đủ mười nhịp là xong, dính dịch chua bốn lần là hỏng.',
  73: 'Năm cái lục lạc của đoàn buôn chôn dưới cát. Cầm lục lạc đồng đi dò: chuông lắc càng dồn, vòng sáng dưới chân càng ngả vàng cam thì càng gần. Khi chuông rung bần bật thì giữ phím tương tác để đào. Đào sai chỗ thì chạm phải tay người chết. Đủ năm cái là xong, đào nhầm ba lần là hỏng.',
  74: 'Chín cỗ quan, một cỗ giấu chìa. Cỗ nào đã mở thì trên nắp nổi vài đốm sáng: số đốm là số bước đi ngang đi dọc từ đó tới cỗ có chìa. Nhìn các nắp đã mở, tìm cỗ khớp với mọi con số, đeo găng tay của ông nội rồi giữ phím tương tác để cạy. Lấy được chìa thì chúng đổi chỗ. Đủ ba chìa là xong, cạy nhầm ba lần là hỏng.',
  75: 'Chém bao nhiêu nó cũng tụ lại. Cuộn dây đồng dẫn sét đã nối vào bốn cọc gỗ: cọc nào có vòng xanh là đầy điện. Chạy ra sau cọc cho con sói đuổi theo, đợi nó vào trong vòng, vòng đổi màu lục thì nhấn phím đánh vào cọc. Mỗi cọc đánh xong phải đợi mấy giây. Đủ năm tia là xong, bị nó vồ ba lần là hỏng.',
  76: 'Giơ đèn dồn bóng: bóng nào lọt vào vòng sáng quanh mình thì chạy ngược về phía đối diện. Vòng ra sau lưng nó, để nó nằm giữa mình và miệng giếng, rồi tiến từng bước mà lùa. Lại gần quá thì nó đâm. Đủ ba cái bóng rơi xuống giếng là xong, bị đâm ba lần là hỏng.',
  77: 'Lấy từng giờ ở chiếc đồng hồ, trả về đúng chỗ ba người nhà họ Bao: mặt số màu nào thì đem tới ngọn đèn màu đó. Quả cân buộc chỉ đỏ giữ cho kim quay chậm, nhưng kim dài vẫn quét quanh nhà: chạy cùng chiều với nó, đừng để nó đuổi kịp. Đủ sáu giờ là xong, bị kim quét ba lần là hỏng.',
  78: 'Gói thuốc dẫn cổ làm con trùng thò đầu ra khỏi miệng ba người trong ban nhạc. Tới sát từng người, giữ phím tương tác để kéo. Đốm sáng trên đầu họ màu xanh là con trùng lỏng, cứ kéo; màu vàng là nó sắp gồng, buông ra; màu đỏ thì đừng kéo. Đủ ba con là xong, kéo lúc nó gồng ba lần là hỏng.',
  6: 'Nó bò quanh tường rồi vồ tới. Vòng đỏ gần đầy thì giơ gương bát quái bằng phím đánh. Nó đập vào gương, nằm đờ ra, chạy tới cắm kim bạc vào trán. Đủ ba kim là tan.',
  79: 'Cây liễu có ba mệnh môn: gốc, thân, chạc. Đứng cách cây vài bước, giữ phím tương tác để kéo cung, kim ngắm trên đầu cây chạy qua chạy lại; kim vào vạch xanh thì thả tay cho tên chu sa bay đi. Mỗi mệnh môn phải trúng hai mũi, đủ sáu mũi là xong. Thấy vòng đỏ dưới chân là rễ sắp trồi, bước ra ngay. Bị rễ quấn ba lần là hỏng.',
  80: 'Mép thuyền có mười hai dấu sáng. Ôm hũ tàn hương chạy men theo mép, tới dấu nào thì giữ phím tương tác một nhịp để rắc. Sóng rửa trôi dần, nên đi một vòng liền mạch cho cả mười hai chỗ cùng còn tàn. Bàn tay thò lên ở chỗ chưa rắc thì rắc luôn lên nó, hoặc tránh xa mép. Bị túm ba lần là hỏng.',
  81: 'Bộ móc vô tình đã móc vào Lục Mao Cương, đầu kia quấn vào bàn tời giữa sân. Đứng sau một thanh đẩy, giữ phím tương tác và đi vòng theo chiều mũi tên để cuốn xích. Cứ vài giây xích lại rung: buông tay ra, đợi nó giật xong rồi đẩy tiếp. Đủ sáu nấc là nó lên khỏi mặt nước, bị thanh tời văng trúng ba lần là hỏng.',
  82: 'Trùm tấm áo rong, tới ôm từng bọc vải đưa về vòng xanh ở cửa khoang. Hai cái quạt sáng dưới sàn là chỗ ngư yêu đang nhìn: quạt quét tới gần thì đứng im và giữ phím tương tác, giả làm đám rong, nó nhìn đi chỗ khác hẵng bước. Đủ bốn bọc là xong, bị nó phát hiện ba lần là hỏng.',
  83: 'Bảy dải lụa đỏ căng ngang dọc quanh kiệu, dải cao đè lên dải thấp. Lại gần một dải cho nó sáng vàng rồi giữ phím tương tác để cắt bằng cây kéo bạc. Chỉ cắt được dải nằm trên cùng, không có dải nào đè qua. Cắt nhầm dải đang bị đè thì lụa siết lại, ba lần là hỏng.',
  84: 'Múc rượu nếp cái ở vò, bưng tới chén trên bàn tiệc. Giữ phím tương tác để rót, rượu lên tới vạch xanh thì thả. Rót thiếu thì rót thêm được, rót tràn là nó nghi. Mắt nó đỏ lên là đang liếc sang: dừng tay. Đủ sáu chén nó gục, bị nghi ba lần là hỏng.',
  85: 'Cả hành lang có năm cánh cửa. Cánh nào rung là có người gõ: ba tiếng là người sống, bốn tiếng là quỷ. Chạy tới trước cửa, đếm cho hết lượt gõ, bốn tiếng thì giữ phím tương tác để dán bùa giữ cửa, ba tiếng thì mặc kệ. Giữ được sáu lần là xong. Dán nhầm hoặc để quỷ mở cửa ba lần là hỏng.',
  86: 'Bôi nước mắt ve lên cổ tay, bầy ve vàng sẽ đuổi theo mình. Chạy vòng ra sau chậu lửa đang cháy để bầy ve bay ngang ngọn lửa. Chậu nào vừa đốt xong thì tàn, mấy giây sau mới bén lại, nên chạy qua chậu khác. Đủ bảy lượt ve cháy là xong, để chúng đuổi kịp ba lần là hỏng.',
  87: 'Mỗi tấm gương quanh phòng có một bóng người múa. Chỉ một bóng quay mặt ra, mắt sáng vàng, các bóng kia quay lưng. Chạy tới tấm gương đó, giữ phím tương tác để rọi đèn soi bóng. Soi xong bóng nhảy sang gương khác. Đôi giày cứ gõ theo sau lưng, đừng đứng lâu một chỗ. Đủ năm lần là xong, soi nhầm hoặc bị giày đuổi kịp ba lần là hỏng.',
  88: 'Lồng sắt giữa sân có năm cái then. Tới từng then, giữ phím tương tác để kẹp còng sắt cũ mà kéo. Cái áo khoác cứ vài giây lại nổi khí đen: then đỏ rực lên thì buông tay, lùi lại, khí tan rồi kéo tiếp, then không tụt lại. Đủ năm then là xong, cầm then nóng ba lần là hỏng.',
  89: 'Năm bệ quanh sân để năm tấm phù: kim, thủy, mộc, hỏa, thổ. Kim sinh thủy, thủy sinh mộc, mộc sinh hỏa, hỏa sinh thổ, thổ sinh kim. Góc màn hình ghi hành đang cần. Tới bệ nhấn phím tương tác để cầm, mang vào giữa trận. Dùng bộ ngũ hành phù cho đúng thứ tự, thấy vòng đỏ dưới chân thì bước ra. Sai hoặc trúng ngón tay ba lần là hỏng.',
  90: 'Xách đèn bão đi theo sau xe mì. Giữ khoảng cách vài bước: vòng vàng quanh xe là quá gần, ra khỏi vòng xanh là quá xa. Xe dừng thì mình cũng dừng. Không cần nhấn phím nào. Theo qua đủ bảy ngọn đèn là tới cuối ngõ, áp sát hoặc lạc mất xe ba lần là hỏng.',
  91: 'Lương Ca phồng to, đi không vững. Lại gần, giữ phím tương tác để quàng dây đai dìu người mà đưa ra cửa. Con chó đang ngáy thì đi được, tiếng ngáy ngừng là nó sắp hé mắt: thả phím ra, đứng im. Ra tới cửa là xong, bị nó thấy ba lần là hỏng.',
  92: 'Lò nứt từng chỗ một. Chạy tới vết nứt đang sáng, giữ phím tương tác để đâm cây kim thêu cũ vào. Hai lưỡi lửa quay chậm quanh lò, chạy vòng cùng chiều với nó hoặc lùi hẳn ra xa. Vết sáng lâu quá thì tắt, chỗ khác nứt. Đủ sáu vết là lò vỡ, bị lửa quét ba lần là hỏng.',
  93: 'Nhà bùn có sáu mặt. Mặt nào phồng lên là nó sắp phun. Chạy tới trước chỗ phồng, buộc dao tre gọt bùn vào roi mà đánh một nhát. Chậm quá ba giây rưỡi là bùn nổ vào mặt. Gọt đủ tám lớp là xong, để nổ ba lần là hỏng.',
  94: 'Tám ngọn âm hỏa cháy dọc hành lang. Tới lu nước, giữ phím tương tác để múc đầy gáo nước âm, rồi bưng tới một ngọn lửa, giữ phím lần nữa để hắt. Mỗi gáo tắt một ngọn. Vòng xanh hiện dưới chân là lửa sắp phụt, bước ra kẻo đổ nước. Tắt đủ tám ngọn là xong, bị phụt trúng ba lần là hỏng.',
  95: 'Giữa sân có năm lá bùa xếp hình ngôi sao, hai con quỷ thay nhau nhảy tới canh. Mang giày đế đồng tới lá không có quỷ, giữ phím tương tác để giẫm nát. Lá nào có vòng đỏ nhấp nháy là quỷ sắp nhảy tới: bỏ đó mà chạy. Nát đủ năm lá là xong, bị quỷ cào ba lần là hỏng.',
  96: 'Từ bàn vẽ có bốn vệt mực bò ra bốn ngọn nến mệnh. Chạy tới đầu vệt mực gần nến nhất, giữ phím tương tác để lau ngược lại bằng khăn lau mực. Lau sạch vệt này thì sang vệt khác, mực sẽ bò lại từ đầu. Lau đủ mười một lần là xong, để mực chạm nến ba lần là hỏng.',
  97: 'Chín cán dao cắm dưới nền chuồng. Đeo găng da trâu, tới từng con dao, giữ phím tương tác để nhổ. Lưỡi dao lúc đỏ lúc nguội: đỏ thì chờ hoặc sang con khác, vừa nguội là nhổ cho dứt khoát. Nhổ đủ chín con là xong, cầm dao nóng ba lần là hỏng.',
  98: 'Ngồi vào chiếu bạc với quân bạch bản trong tay áo. Bài gọi cửa nào thì vòng vàng sáng ở ghế đó: chạy tới, giữ phím tương tác để đánh. Nếu quân phát đỏ lật lên giữa bàn thì rời khỏi mọi cái ghế, đứng xa ra cho tới khi nó úp lại. Đánh đủ chín ván là xong, trễ lượt hoặc dính phát đỏ ba lần là hỏng.',
  99: 'Con chim đậu hết chỗ này tới chỗ khác. Chạy lại gần được, nhưng vào trong vòng trắng quanh nó thì phải đi bộ, chạy là nó giật mình bay mất. Tới sát thì giữ phím tương tác để chụp lưới bắt âm. Chụp đủ năm lần là xong. Để nó yên lâu quá thì nó lao xuống mổ, ba lần là hỏng.',
  100: 'Tám sợi tơ buộc ở tám cửa của trận. Tới một đầu tơ, giữ phím tương tác để búng âm hỏa phù, rồi chạy ngay qua giữa trận tới sợi đối diện mà đốt trước khi lửa tàn. Đúng cặp thì cả hai đứt. Vòng tím dưới chân là nọc sắp rỏ, bước ra. Đủ bốn cặp là xong, đốt lệch cặp hoặc trúng nọc ba lần là hỏng.',
};
/** Lời dặn riêng cho đòn của từng tà vật từ màn 39. */
const OWN: Record<number, GuideStep[]> = {
  39: [{
    title: 'Khi ông ta nghiêng tai nghe',
    text: 'Ông ta mù, đánh vào chỗ có tiếng động cuối cùng. Thấy ông ta chụm tay sau tai, vòng đỏ hiện dưới chân: buông phím chạy, đi nhẹ ra khỏi vòng, đừng vung roi. Càng chạy thì vòng đỏ càng bám theo. Đánh hụt thì tai ông ta ù đi, hở sườn gần ba giây.',
  }, {
    title: 'Khi ông ta điểm danh',
    text: 'Có tên mình thì cũng đừng thưa. Ai đánh, dùng bùa hay dùng đồ lúc ấy là bị quật, đứng xa cũng không thoát. Dừng tay, chờ ông ta gọi hết tên rồi đánh tiếp.',
  }],
  40: [{
    title: 'Khi dấu chân máu theo gót',
    text: 'Dấu chân đi lại đúng đường mình vừa đi, chậm hơn hơn một giây. Đứng lại là bị giẫm trúng gót, chân nặng trĩu. Lúc ấy lão đứng yên điều khiển: đi vòng sát quanh lão, dấu chân sẽ giẫm lên chính lão, lão hở sườn ba giây rưỡi. Né một cái cũng qua được một nhịp.',
  }, {
    title: 'Khi chỉ đỏ giăng ra',
    text: 'Vệt đỏ dài là đường sợi chỉ sắp cắt qua. Bước ngang ra khỏi vệt, lùi thẳng thì không thoát. Trúng là bị kéo về phía lão.',
  }, {
    title: 'Khi sàn nhà mềm ra',
    text: 'Vòng đỏ hiện dưới chân là vũng máu sắp trào lên. Bước ra, đừng giẫm vào vũng còn đọng, chân lún xuống là đi không nổi. Đốt nến trắng thì vũng máu khô hết.',
  }],
  41: [{
    title: 'Khi nó sắp cười',
    text: 'Vòng đỏ rộng khắp sảnh là nó sắp cười. Ai đang quay mặt về phía nó thì khuỵu gối, né cũng không thoát. Buông phím đánh, quay lưng bước đi, chờ nó cười xong. Không ai nhìn thì nó hụt hẫng, hở sườn gần ba giây.',
  }, {
    title: 'Khi nó nhún nhảy',
    text: 'Nó bật lên cao, vòng đỏ hiện đúng chỗ mình đang đứng. Bước hẳn ra khỏi vòng, nó rơi hụt thì hở sườn hơn hai giây.',
  }, {
    title: 'Khi mặt cười con bay ra',
    text: 'Mấy khuôn mặt trắng nhỏ trôi theo người để hút dương khí, chậm hơn mình đi bộ. Quay lại quất một roi là tan. Ném gỗ táo thì chúng tan sạch.',
  }],
  42: [{
    title: 'Khi nước dưa bắn vào người',
    text: 'Da nổi đốm đỏ, ngứa không chịu nổi. Đang ngứa mà vung roi là gãi: mất dương khí, ngứa lại lâu thêm, roi cũng yếu đi. Dừng tay, chạy tới vại nước ngải ở mép ruộng, chạm vào là rửa sạch. Có hai vại, vại vừa dùng phải chờ một lúc.',
  }, {
    title: 'Khi lão ném dưa',
    text: 'Vòng đỏ hiện dưới chân là quả dưa sắp rơi xuống. Bước ra khỏi vòng là không dính nước. Nước dưa đọng trên đất làm chân bước chậm, đi vòng qua.',
  }],
  43: [{
    title: 'Khi gió phệ hồn nổi lên',
    text: 'Vệt khói trên đất chỉ chiều gió thổi. Buông phím đánh, quay mặt vào gió, bước ngược chiều gió cho tới khi nó tắt. Quay lưng hay chạy ngang thì gió lùa vào hồn, mất cả dương khí lẫn tâm trí. Đứng vững hết cơn thì ác quỷ hụt hơi, hở sườn ba giây.',
  }, {
    title: 'Khi nó gọi ma đói',
    text: 'Mấy bóng ma đói lom khom đi theo để xin hơi người, chậm hơn mình đi bộ. Quay lại quất một roi là chúng tản. Ném gỗ táo thì chúng tan sạch.',
  }, {
    title: 'Khi nó nhảy lên',
    text: 'Vòng đỏ hiện đúng chỗ mình đang đứng. Bước hẳn ra khỏi vòng, nó giẫm hụt thì hở sườn hơn hai giây.',
  }],
  44: [{
    title: 'Khi vách bùn trồi lên',
    text: 'Bốn vách bùn mọc quanh người rồi ép dần vào. Đừng chờ, đừng tìm cửa: giữ phím đánh, quất hướng nào cũng trúng, bốn roi là vách vỡ. Vách là thân nó nên vỡ xong thì nó hở sườn hơn ba giây. Né đúng lúc vách vừa trồi lên thì không bị vây.',
  }, {
    title: 'Khi nó ném bùn',
    text: 'Vòng đỏ hiện dưới chân là cục bùn sắp rơi xuống. Bước ra khỏi vòng. Bùn đọng trên sàn làm chân bước chậm, đốt nến trắng thì khô.',
  }],
  45: [{
    title: 'Khi nó chui xuống cống',
    text: 'Nó biến mất, một trong các miệng cống trên sàn sủi bọt đen. Chạy tới giẫm hẳn lên đúng miệng cống ấy trước khi nó trồi lên: nó kẹt đầu, hở sườn hơn ba giây. Đứng gần mà không giẫm trúng thì ăn cột nước. Không kịp thì lùi ra xa.',
  }, {
    title: 'Khi nó phóng tóc',
    text: 'Vệt đỏ dài là đường tóc sắp phóng. Bước ngang ra khỏi vệt, lùi thẳng thì không thoát. Trúng là bị kéo về phía nó.',
  }, {
    title: 'Khi nước đen trào lên',
    text: 'Vòng đỏ hiện dưới chân thì bước ra. Vũng nước còn đọng làm chân bước chậm, đốt nến trắng thì khô.',
  }],
  46: [{
    title: 'Khi bọ đá bám vào người',
    text: 'Da xám cứng dần, thanh đá trên màn hình đầy lên. Nhấn phím né, lộn hai lần là giũ sạch. Để đầy thì cứng đờ hai giây, không đánh không né được, lại mất dương khí.',
  }, {
    title: 'Khi Hồng Long chạy vòng quanh',
    text: 'Nó chạy một vòng quanh mình, lửa mọc theo đuôi. Thoát ra bằng phía nó chưa chạy tới, đừng băng qua lửa. Ra ngoài kịp trước khi vòng khép thì nó cắn hụt, hở sườn hơn ba giây.',
  }],
  47: [{
    title: 'Khi gai đen xoay quanh bia',
    text: 'Ba nan gai dài mọc ra quanh bia, vệt trên đất chỉ chiều quay. Vào sát cỡ hai bước rồi chạy cùng chiều với nó, gai không đuổi kịp mà mình vẫn quất được. Đứng yên hay chạy ngược là bị quét. Hết một lượt mà không dính thì bia hở sườn ba giây. Lùi hẳn ra khỏi tầm nan cũng an toàn.',
  }, {
    title: 'Khi nó gọi ma đói',
    text: 'Mấy bóng ma bụng to lần theo hơi người, chậm hơn mình đi bộ. Quay lại quất một roi là chúng tản.',
  }],
  48: [{
    title: 'Khi nó tự châm lửa',
    text: 'Hai bàn tay cây bùng cháy, nó muốn chết cho xong. Đừng lùi: xông vào quất để dập lửa, bốn roi trúng là tắt, nó hở sườn hơn ba giây. Để quá năm giây thì cả cây bùng lên, bỏng rất nặng.',
  }, {
    title: 'Khi bàn tay gỗ giơ lên',
    text: 'Vòng đỏ hiện đúng chỗ mình đang đứng. Bước hẳn ra khỏi vòng, nó vả hụt thì hở sườn hơn hai giây.',
  }, {
    title: 'Khi bọc trứng rơi xuống',
    text: 'Dịch thơm dính chân, bước không nổi. Thấy vòng đỏ thì tránh trước, lỡ giẫm vào thì đốt nến trắng cho khô.',
  }],
  49: [{
    title: 'Khi nó thở bệnh khí',
    text: 'Nó hít một hơi dài rồi thở ra luồng khói xanh, quay theo mình nhưng quay chậm. Áp sát rồi chạy vòng ra sau lưng nó, đứng xa thì nó quay kịp. Cả lượt không hít phải hơi nào thì nó ho sặc, hở sườn ba giây.',
  }, {
    title: 'Khi nó phóng xích',
    text: 'Vệt đỏ dài là đường xích sắp phóng. Bước ngang ra khỏi vệt, lùi thẳng thì không thoát.',
  }],
  50: [{
    title: 'Khi chỉ đỏ buộc vào chân',
    text: 'Nó lùi ra xa, sợi chỉ căng từ tay nó tới cổ chân mình. Đừng chạy, càng chạy chỉ càng thắt. Đi thẳng tới trước mặt nó mà quất một roi, nó giật mình thả chỉ, hở sườn hơn ba giây. Quá bốn giây rưỡi thì nó siết. Né đúng lúc chỉ bay tới thì không bị buộc.',
  }, {
    title: 'Khi nó nói lời ngọt',
    text: 'Vòng đỏ đầy là hồn lơ lửng, chân tự bước về phía nó. Lùi ra khỏi vòng trước khi nó nói dứt câu, hoặc lộn người né.',
  }],
  51: [{
    title: 'Khi trống bắt đầu đánh',
    text: 'Bốn tiếng trống, vòng đỏ co lại chạm chân là lúc trống vang. Đúng lúc ấy phải đứng im, còn nhúc nhích là trống đánh thẳng vào tim. Vang xong thì chỗ vừa đứng hiện vòng đỏ, chạy ra khỏi đó ngay rồi lại đứng im đợi tiếng sau. Qua cả bốn tiếng không dính thì ả hụt hơi, hở sườn hơn ba giây.',
  }, {
    title: 'Khi ả rải sâu róm',
    text: 'Sâu róm bò thành ổ, giẫm vào thì chân tê, bước không nổi. Thấy vòng đỏ thì tránh trước, lỡ giẫm thì đốt nến trắng cho chúng dạt ra.',
  }],
  52: [{
    title: 'Khi cái đầu đuổi theo',
    text: 'Nó bay theo mình, ruột kéo lê phía sau, nhanh hơn mình đi bộ mà chậm hơn mình chạy. Chạy vòng ra sau một cọc gai cho nó lao qua: ruột vướng vào gai là nó kẹt, hở sườn hơn ba giây. Hết năm giây mà chưa vướng thì nó tự bỏ cuộc.',
  }, {
    title: 'Khi nó gọi bầy dơi',
    text: 'Vệt đỏ dài là đường bầy dơi sắp lao qua. Bước ngang ra khỏi vệt, đừng lùi thẳng.',
  }],
  53: [{
    title: 'Khi nó húc dội vách',
    text: 'Vệt đỏ gập khúc trên đất chính là đường nó sắp chạy: đâm vào vách là dội sang hướng khác, ba lần như vậy. Đừng chạy trước nó, tìm chỗ trống không có vệt nào đi qua mà đứng. Không trúng lần nào thì nó choáng, hở sườn hơn ba giây.',
  }, {
    title: 'Khi nó rống che mắt',
    text: 'Vòng đỏ đầy là mắt hoa, chân tự bước về phía nó. Lùi ra khỏi vòng trước khi nó dứt tiếng, hoặc lộn người né.',
  }],
  54: [{
    title: 'Khi nó nhìn chòng chọc',
    text: 'Bị nhìn trúng thì mặt nặng dần, mũi heo mọc ra, có sáu giây để chữa. Chạy ngay vào quầng đèn còn sáng gần nhất: đèn công đức xua tan, mà nó cũng lóa mắt, hở sườn hơn ba giây. Ngọn đèn vừa dùng sẽ tối một lúc, lần sau phải tìm ngọn khác. Né đúng lúc thì không dính.',
  }, {
    title: 'Khi nó phóng dao',
    text: 'Vệt đỏ dài là đường dao bay. Bước ngang ra khỏi vệt.',
  }],
  55: [{
    title: 'Khi cô thả chó điên',
    text: 'Con chó tách ra khỏi lưng, rình một nhịp rồi vồ thẳng theo vệt đỏ, ba lần như vậy. Chạy vòng cho y tá đứng giữa mình với nó, nấp sau lưng y tá: nó cắn nhầm chủ là cả hai cùng khựng, hở sườn hơn ba giây. Không kịp thì đợi vệt đỏ đứng yên rồi bước ngang ra.',
  }, {
    title: 'Khi cô phóng xe đẩy',
    text: 'Vệt đỏ dài là đường xe lao. Bước ngang ra khỏi vệt, đừng lùi thẳng.',
  }],
  56: [{
    title: 'Khi nhựa đen ngập sàn',
    text: 'Lúc hắn giơ tay, dưới sàn hiện một vòng sáng: đó là đảo khô duy nhất. Chạy vào ngay. Nhựa ngập bảy giây, đảo khô trôi chậm và nhỏ dần, cứ đi theo nó. Không dính lần nào thì hắn cụt hứng, hở sườn hơn ba giây.',
  }, {
    title: 'Khi tường đầy mặt cười',
    text: 'Vòng đỏ đầy là đầu óc quay cuồng. Lùi ra khỏi vòng, hoặc lộn người né.',
  }],
  57: [{
    title: 'Khi nó nhảy vồ',
    text: 'Nó nhảy từng bước về phía mình trong bảy giây. Dây mực tự nối từ tay mình tới nó: chạy đủ một vòng tròn quanh nó, đừng đổi chiều, đừng ra quá xa, dây siết lại là nó đứng khựng bốn giây. Bị vồ trúng thì dây tuột mất một nửa.',
  }, {
    title: 'Khi nó phun thi khí',
    text: 'Khí độc đọng lại thành vũng, giẫm vào thì chân cứng. Thấy vòng đỏ thì tránh trước, lỡ dính thì đốt nến trắng cho tan.',
  }],
  58: [{
    title: 'Khi hoa nở theo trăng',
    text: 'Sân chia làm bốn góc. Hoa nở sáng lần lượt bốn lần, nhớ lấy thứ tự: im một nhịp rồi chúng nổ đúng thứ tự ấy. Tới lượt góc nào thì đừng đứng ở góc đó. Tránh được cả bốn thì nó kiệt sức, hở sườn hơn ba giây.',
  }, {
    title: 'Khi nó phóng rễ',
    text: 'Vệt đỏ dài là đường rễ đâm. Bước ngang ra khỏi vệt.',
  }],
  59: [{
    title: 'Khi lão quăng hỏa liệt đan',
    text: 'Ba viên đan rơi quanh chân, xì khói hơn một giây mới nổ. Quay mặt về phía viên đan, quất nó bật ngược về phía lão. Trả lại được hai viên là lão dính đan của mình, hở sườn hơn ba giây. Không kịp thì chạy ra khỏi vòng đỏ.',
  }, {
    title: 'Khi phất trần phun lửa',
    text: 'Vệt đỏ dài là đường lửa. Bước ngang ra khỏi vệt.',
  }],
  60: [{
    title: 'Khi tai khí hóa rắn',
    text: 'Con rắn đen bám theo mình, càng bò càng dài, chậm hơn người chạy và khó quay đầu. Cứ chạy vòng tròn nhỏ, đầu nó sẽ cắn vào mình nó, mặt nạ nứt ra, hở sườn gần bốn giây. Đứng yên là bị cắn.',
  }, {
    title: 'Khi mặt nạ cười lây',
    text: 'Vòng đỏ đầy là mình cũng cười theo, tâm trí tụt mạnh. Lùi ra khỏi vòng, hoặc lộn người né.',
  }],
  61: [{
    title: 'Khi bóng bay vây quanh',
    text: 'Bảy quả khép dần lại, sáu quả mặt cười, một quả mặt khóc. Chỉ quả khóc là thật: chạy tới quất vỡ nó thì cả đám vỡ theo, nó hở sườn hơn ba giây. Quất nhầm mặt cười hay để bóng chạm người đều dính.',
  }, {
    title: 'Khi sàn mộng sụp',
    text: 'Dưới chân mở ra hố đen, có tay níu lại. Thấy vòng đỏ thì tránh trước, lỡ dính thì đốt nến trắng cho tan.',
  }],
  62: [{
    title: 'Khi nó lặn xuống nước',
    text: 'Nó lặn vòng quanh mình, chỉ thấy gợn nước. Khoan đánh. Lúc khuôn mặt trắng trồi lên thì quất ngay về phía đó, trúng nhịp hai lần trong ba là nó hở sườn hơn ba giây. Quất sớm chỉ trúng nước rồi bị vồ, không kịp thì lộn người né.',
  }, {
    title: 'Khi dòng nước xiết tới',
    text: 'Vệt đỏ dài là đường nước cuốn. Bước ngang ra khỏi vệt.',
  }],
  63: [{
    title: 'Khi nó gào khóc',
    text: 'Ba vòng sáng lan ra từ chỗ nó, mỗi vòng hở một khe. Nhìn khe ở đâu thì chạy tới đứng đúng hướng ấy trước khi vòng đi qua. Lọt khe hai vòng là nó hụt hơi, hở sườn hơn ba giây. Không kịp thì lộn người xuyên qua.',
  }, {
    title: 'Khi gió lạnh thổi từ mả',
    text: 'Vệt đỏ dài là đường gió. Bước ngang ra khỏi vệt.',
  }],
  64: [{
    title: 'Khi người giấy bắt chước',
    text: 'Nó luôn đứng đối xứng với mình qua giữa sân: mình sang trái thì nó sang phải, mình tiến thì nó cũng tiến. Nhìn chậu than đang cháy ở đâu thì đi tới chỗ đối diện, người giấy sẽ tự giẫm vào lửa. Cháy hai lần là ông ta hở sườn gần bốn giây. Để quá giờ thì nó lao vào mình.',
  }, {
    title: 'Khi ông ta thổi kèn đưa tang',
    text: 'Vòng đỏ đầy là tâm trí tụt mạnh. Lùi ra khỏi vòng, hoặc lộn người né.',
  }],
  65: [{
    title: 'Khi nó nhổ tóc',
    text: 'Ba sợi tóc sáng lên rồi trôi chậm về phía nó. Đuổi theo sợi nào gần nó nhất mà quất đứt trước. Cắt được hai sợi là nó thiếu nét vẽ, hở sườn hơn ba giây. Sợi nào tới nơi thì mình mất máu.',
  }, {
    title: 'Khi khói phấn hồng tỏa ra',
    text: 'Khói không đau nhưng rút tâm trí rất nhanh. Lùi ra khỏi vòng đỏ, hoặc lộn người né.',
  }],
  66: [{
    title: 'Khi nó quật đuôi',
    text: 'Ba cái đuôi giáng xuống lần lượt ngay chỗ mình đứng. Thấy vòng đỏ dưới chân thì bước ra, đuôi cắm vào đất hơn hai giây: quay lại quất nó. Quất trúng hai cái là nó hở sườn hơn ba giây.',
  }, {
    title: 'Khi nó rung chuông đỏ',
    text: 'Vệt đỏ dài là đường tiếng chuông. Bước ngang ra khỏi vệt.',
  }],
  67: [{
    title: 'Khi nó tát quả cầu đá',
    text: 'Quả cầu lăn thẳng tới chỗ mình và bám theo. Đứng lại, đợi cầu vào tầm roi rồi nhấn phím đánh cho nó bật ngược. Nó sẽ tát trả, lượt sau nhanh hơn lượt trước. Trả được ba lượt là cầu đập vào đầu nó, hở sườn gần bốn giây.',
  }, {
    title: 'Khi nó gầm nuốt lộc',
    text: 'Vòng đỏ đầy là tâm trí bị hút mạnh. Lùi ra khỏi vòng, hoặc lộn người né.',
  }],
  68: [{
    title: 'Khi nó rướn lên đo người',
    text: 'Bốn cột đá trồi lên, chỉ một cột cao hơn nó, đỉnh cột có ánh xanh. Chạy tới đứng sát cột đó trước khi nó đo xong. Đúng cả hai lượt là nó xấu hổ gục đầu, hở sườn hơn ba giây. Đứng cột thấp hay đứng trơ giữa sân thì bị đớp.',
  }, {
    title: 'Khi nó phun nọc',
    text: 'Vệt đỏ dài là đường nọc bay. Bước ngang ra khỏi vệt.',
  }],
  69: [{
    title: 'Khi bóng bàn tay phủ xuống',
    text: 'Nửa sân chỗ mình đứng tối đi, có một đường vàng ngăn hai bên. Chạy băng qua đường vàng trước khi bàn tay giáng xuống. Có ba lượt, tránh được hai lượt là nó hụt hơi, hở sườn gần bốn giây.',
  }, {
    title: 'Khi nó hắt sáp nóng',
    text: 'Vệt đỏ dài là đường sáp bay. Bước ngang ra khỏi vệt.',
  }],
  70: [{
    title: 'Khi nó tráo vỏ giấu ngọc',
    text: 'Ba vỏ trai nổi lên, một vỏ hé ra cho thấy viên ngọc rồi khép lại. Mắt bám theo vỏ đó qua năm lần tráo, xong thì chạy tới quay mặt vào nó mà quất. Đúng thì nó hở bốn giây, nhầm thì bị kẹp. Lúc này camera không ngắm hộ, phải tự nhìn.',
  }, {
    title: 'Khi sóng máu dâng',
    text: 'Vòng đỏ đầy là sóng dội ra. Lùi khỏi vòng, hoặc lộn người né.',
  }],
  71: [{
    title: 'Khi nó viết chữ trên tro',
    text: 'Ba nét chữ hiện ra lần lượt, nét nào cũng đi ngang qua chỗ mình. Bước ngang ra khỏi vệt đỏ trước khi chữ bốc cháy, đừng bước vào nét đang cháy. Viết xong, cây gậy cắm lại trên đất có vòng vàng: chạy tới quất gãy, nó hở sườn hơn ba giây.',
  }, {
    title: 'Khi nắp quan bật tung',
    text: 'Vòng đỏ đầy là nắp quan nổ ra, mất cả máu lẫn tâm trí. Lùi khỏi vòng, hoặc lộn người né.',
  }],
  72: [{
    title: 'Khi nó thả trùng con',
    text: 'Ụ cát đuổi theo mình, chạy nhanh nhưng bẻ lái chậm. Đứng nấp sau phiến đá có vòng xanh, để phiến đá nằm giữa mình và nó. Nó đâm đầu vào đá thì trồi lên choáng, quất ngay. Hai lần như vậy là con mẹ hở sườn gần bốn giây.',
  }, {
    title: 'Khi nó phun nhớt',
    text: 'Vệt đỏ dài là đường nhớt bay. Bước ngang ra khỏi vệt.',
  }],
  73: [{
    title: 'Khi cô ấy gọi đoàn lạc đà',
    text: 'Sân chia thành bốn làn, ba làn in dấu móng, một làn sáng xanh để trống. Chạy vào làn trống trước khi đoàn lạc đà băng qua. Có ba lượt, tránh được hai lượt là cô ấy hụt hơi, hở sườn hơn ba giây.',
  }, {
    title: 'Khi cô ấy hát khúc ai oán',
    text: 'Tiếng hát rút tâm trí rất nhanh. Lùi ra khỏi vòng đỏ, hoặc lộn người né.',
  }],
  74: [{
    title: 'Khi ông ta bày cửu tinh',
    text: 'Bảy trong chín ngôi sao trên đất sáng lên từng cái một. Hai ngôi không sáng sẽ đổi thành vòng xanh lục: chạy tới đứng vào đó trước khi bảy ngôi kia nổ. Đúng cả hai lượt là ông ta hở sườn gần bốn giây.',
  }, {
    title: 'Khi ông ta phóng khí đao',
    text: 'Vệt đỏ dài là đường đao bay. Bước ngang ra khỏi vệt.',
  }],
  75: [{
    title: 'Khi nó phun sỏi',
    text: 'Hình nhân cát trồi lên quanh phòng, sau lưng mỗi hình có một dải xanh. Chạy vào dải xanh, để hình nhân đứng giữa mình và con sói. Mỗi hình nhân chỉ chắn được một lượt. Có ba lượt, nấp được hai lượt là nó hở sườn hơn ba giây.',
  }, {
    title: 'Khi nó hú gọi cát',
    text: 'Vòng đỏ đầy là cát bắn lên. Lùi khỏi vòng, hoặc lộn người né.',
  }],
  76: [{
    title: 'Khi nó lặn vào bóng tối',
    text: 'Vũng đen chạy vòng quanh rồi trồi lên ngay sau lưng mình. Thấy vòng đỏ hiện ra thì quay lại quất ngay, chậm hơn một giây là bị đâm. Có ba lượt, quất trúng hai lượt là nó hở sườn hơn ba giây. Không kịp thì lộn người né.',
  }, {
    title: 'Khi nó phóng kim đen',
    text: 'Vệt đỏ dài là đường kim bay. Bước ngang ra khỏi vệt.',
  }],
  77: [{
    title: 'Khi hai cây kim quét sân',
    text: 'Đứng ở phía trước kim dài rồi chạy cùng chiều với nó, theo mũi tên. Giữa chừng có tiếng tích tắc, kim đổi chiều thì mình cũng quay lại. Ở vòng ngoài thì kim ngắn không với tới. Bị quét không quá một lần là nó hở sườn gần bốn giây.',
  }, {
    title: 'Khi nó đổ chuông đòi nợ',
    text: 'Chuông rút tâm trí rất nhanh. Lùi ra khỏi vòng đỏ, hoặc lộn người né.',
  }],
  78: [{
    title: 'Khi dàn loa nói xấu',
    text: 'Bốn thùng loa cùng phập phồng. Ba thùng phồng chung một nhịp, một thùng lệch nhịp: con trùng nằm trong đó. Chạy tới quay mặt vào thùng lệch nhịp mà quất, có năm giây. Có ba lượt, trúng hai lượt là nó hở sườn gần bốn giây. Lúc này camera không ngắm hộ, phải tự nhìn.',
  }, {
    title: 'Khi loa hú chói tai',
    text: 'Tiếng hú rút tâm trí rất nhanh. Lùi ra khỏi vòng đỏ, hoặc lộn người né.',
  }],
  79: [{
    title: 'Khi nó gọi búp bê bùn',
    text: 'Từng con búp bê bùn trồi lên quanh mình, giơ cục bùn. Quay lại quất ngay con vừa trồi, chậm hai giây là nó ném. Quất trúng năm trong bảy con thì cây liễu hở sườn hơn ba giây.',
  }, {
    title: 'Khi nó phóng lá liễu',
    text: 'Vệt đỏ dài là đường lá bay, sắc như dao. Bước ngang ra khỏi vệt.',
  }],
  80: [{
    title: 'Khi chúng ôm mạn thuyền',
    text: 'Thuyền nghiêng về bên bị ôm, có mũi tên đỏ chỉ bên đó. Chạy sang bên kia đứng cho thuyền cân lại, vạch trên thước giữa sàn về giữa là được. Chúng đổi bên thì mình cũng đổi. Giữ không lật lần nào là chúng hở sườn gần bốn giây.',
  }, {
    title: 'Khi chúng ọc nước sông',
    text: 'Vệt đỏ dài là đường nước phun. Bước ngang ra khỏi vệt.',
  }],
  81: [{
    title: 'Khi nó thả khí xác',
    text: 'Nước quanh mình đen dần, vòng hơi dưới chân nhỏ lại. Chạy tới bong bóng khí có vòng xanh mà hớp, hớp xong bong bóng khác lại nổi lên. Đủ năm cái mà không hụt hơi lần nào là nó hở sườn gần bốn giây.',
  }, {
    title: 'Khi nó nhảy chồm',
    text: 'Vòng đỏ đầy là nó chồm tới. Lùi khỏi vòng, hoặc lộn người né.',
  }],
  82: [{
    title: 'Khi nó trợn mắt',
    text: 'Mực loang dưới chân thì bước ra khỏi vũng. Ngay sau đó mắt nó mở to: đứng im, đừng đi, đừng lộn người. Bốn lượt như vậy, đúng ba lượt là nó hở sườn hơn ba giây.',
  }, {
    title: 'Khi nó ném dao',
    text: 'Vệt đỏ dài là đường dao. Bước ngang ra khỏi vệt.',
  }],
  83: [{
    title: 'Khi cô ấy tung khăn voan',
    text: 'Khăn đỏ rơi đúng chỗ mình đang đứng rồi nằm lại đó vài giây. Chạy một vòng lớn quanh sân, đừng dừng, đừng quay đầu. Giẫm vào khăn quá một lần thì mất cơ hội, còn không thì cô ấy hở sườn gần bốn giây.',
  }, {
    title: 'Khi cô ấy khóc',
    text: 'Tiếng khóc rút tâm trí rất nhanh. Lùi ra khỏi vòng đỏ, hoặc lộn người né.',
  }],
  84: [{
    title: 'Khi nó dập ấn',
    text: 'Bóng cái ấn chạy theo mình rồi dừng lại đổi sang đỏ. Bước ra khỏi bóng trước khi ấn dập xuống, rồi quay lại quất vào ấn lúc nó còn lún dưới sàn. Quất trúng ba lần là ấn nứt, nó hở sườn gần bốn giây.',
  }, {
    title: 'Khi nó quát quan uy',
    text: 'Tiếng quát đè cả người lẫn tâm trí. Lùi khỏi vòng đỏ, hoặc lộn người né.',
  }],
  85: [{
    title: 'Khi bà ta buộc dây tơ hồng',
    text: 'Sợi chỉ hồng nối mình với chú rể giấy, hắn lần theo dây mà tới. Chạy vòng sao cho ngọn nến nằm giữa mình và hắn, dây vắt qua lửa một lúc là đứt. Đốt đứt hai sợi là bà ta hở sườn gần bốn giây.',
  }, {
    title: 'Khi bà ta ném hôn thư',
    text: 'Vệt đỏ dài là đường giấy bay. Bước ngang ra khỏi vệt.',
  }],
  86: [{
    title: 'Khi nó cho ve kêu',
    text: 'Ba trong bốn cái hũ sáng lên kêu lần lượt. Nhớ thứ tự, đợi im hẳn rồi chạy tới quất lại đúng thứ tự ấy. Quất sai hoặc chậm quá thì nó đổi bài, chỉ có hai lượt. Đúng cả ba là nó hở sườn gần bốn giây.',
  }, {
    title: 'Khi nó rung cánh',
    text: 'Tiếng ve chói tai rút tâm trí. Lùi ra khỏi vòng đỏ, hoặc lộn người né.',
  }],
  87: [{
    title: 'Khi nó gõ nhịp múa',
    text: 'Một dấu giày sáng lên gần mình, vòng quanh nó khép dần. Vòng khép hết là tiếng gõ: lúc đó phải đang đứng trên dấu. Tám nhịp, đúng sáu nhịp là nó lỡ bước, hở sườn gần bốn giây.',
  }, {
    title: 'Khi nó xoay trên mũi giày',
    text: 'Vòng đỏ đầy là nó ra đòn. Lùi ra khỏi vòng, hoặc lộn người né.',
  }],
  88: [{
    title: 'Khi nó xô đồ trên mái xuống',
    text: 'Bóng tròn dưới sàn lớn dần là chỗ tạ đĩa sắp rơi. Cứ chạy đều, đừng quay lại chỗ cũ. Món cuối là quả bóng lăn tới: quay mặt lại quất trả. Trả được bóng là cô ta hở sườn gần bốn giây.',
  }, {
    title: 'Khi nó quát tên từng người',
    text: 'Đòn này rút tâm trí rất nhanh. Lùi ra khỏi vòng đỏ, hoặc lộn người né.',
  }],
  89: [{
    title: 'Khi nó chỉ tội',
    text: 'Ngón tay quay theo mình, vệt sáng kéo dài. Vệt đổi sang đỏ là nó đã khóa, bước ngang ra ngay. Né bốn trong năm lần là nó hở sườn gần bốn giây.',
  }, {
    title: 'Khi nó giậm nứt nền',
    text: 'Vòng đỏ đầy là nó ra đòn. Lùi ra khỏi vòng, hoặc lộn người né.',
  }],
  90: [{
    title: 'Khi nó đẩy xe trong hơi nước',
    text: 'Cột hơi trắng bốc lên ở đâu thì xe lao ra từ đó, nhắm thẳng vào mình. Đợi xe sắp tới thì bước sang bên rồi quất vào xe lúc nó lướt qua. Quất trúng ba lần là nồi đổ, bà cụ hở sườn gần bốn giây.',
  }, {
    title: 'Khi nó hắt nước lèo',
    text: 'Vệt đỏ dài là đường bay. Bước ngang ra khỏi vệt.',
  }],
  91: [{
    title: 'Khi nó nhấp nhổm vờ lao',
    text: 'Nó nhổm lên mấy lần cho mình quất hụt. Mắt còn vàng là vờ, đừng đánh. Mắt đỏ rực là lao thật: quất ngay. Đúng ba lần là nó hở sườn gần bốn giây.',
  }, {
    title: 'Khi nó tru giọng người',
    text: 'Đòn này rút tâm trí rất nhanh. Lùi ra khỏi vòng đỏ, hoặc lộn người né.',
  }],
  92: [{
    title: 'Khi nó gọi rễ Trường Sinh',
    text: 'Sáu gốc rễ mọc thành vòng quanh mình. Một gốc đỏ sáng là rễ cái. Bước tới, quay mặt vào nó mà quất, cả vòng sẽ héo. Chặt được ba vòng là nó hở sườn gần bốn giây.',
  }, {
    title: 'Khi nó ném quả đỏ',
    text: 'Vệt đỏ dài là đường bay. Bước ngang ra khỏi vệt.',
  }],
  93: [{
    title: 'Khi nó dựng tường bùn',
    text: 'Tường bùn trườn từ một đầu sân sang đầu kia, chỉ có một khe, khe có vệt sáng dưới đất. Chạy tới đứng thẳng khe mà chờ tường qua. Lọt bốn trong năm bức là nó hở sườn gần bốn giây.',
  }, {
    title: 'Khi nó phun bùn đặc',
    text: 'Vệt đỏ dài là đường bay. Bước ngang ra khỏi vệt.',
  }],
  94: [{
    title: 'Khi nó rước quan tài hỉ',
    text: 'Cỗ quan tài chỉ tiến lên khi mình không nhìn nó. Mũi tên đỏ dưới chân chỉ hướng nó đang đứng: quay mặt về phía đó, nhìn thẳng một giây cho nó lui. Ba lần như vậy là nó hở sườn gần bốn giây.',
  }, {
    title: 'Khi nó rải tiền giấy cháy',
    text: 'Vệt đỏ dài là đường bay. Bước ngang ra khỏi vệt.',
  }],
  95: [{
    title: 'Khi nó thả ngũ quỷ',
    text: 'Năm con quỷ xoay quanh mình, bốn con chỉ là bóng. Con thật thỉnh thoảng há miệng cười, mắt vàng. Quay mặt vào nó mà quất. Trúng ba lần là Ôn Thượng hở sườn gần bốn giây, quất nhầm bóng thì bị cào.',
  }, {
    title: 'Khi nó ném bùa vàng',
    text: 'Vệt đỏ dài là đường bay. Bước ngang ra khỏi vệt.',
  }],
  96: [{
    title: 'Khi nó vẽ vòng sinh tử',
    text: 'Vòng vàng là sinh, phải đứng trong. Vòng đỏ là tử, phải ra ngoài. Mỗi vòng khoảng một giây rưỡi là khép. Đúng sáu trong bảy vòng là ông ta hở sườn gần bốn giây.',
  }, {
    title: 'Khi nó phong tỏa giác quan',
    text: 'Đòn này rút tâm trí rất nhanh. Lùi ra khỏi vòng đỏ, hoặc lộn người né.',
  }],
  97: [{
    title: 'Khi nó cào đất lao thẳng',
    text: 'Con bò hiện ra ở góc sân, cào đất, vệt đỏ chỉ đường nó lao. Vệt đứng yên là nó đã nhắm xong, bước ngang ra. Nó cắm sừng xuống đất thì chạy tới quất. Ba lần như vậy là nó hở sườn gần bốn giây.',
  }, {
    title: 'Khi nó giậm sập nền chuồng',
    text: 'Vòng đỏ đầy là nó ra đòn. Lùi ra khỏi vòng, hoặc lộn người né.',
  }],
  98: [{
    title: 'Khi nó úp sáu quân bài',
    text: 'Sáu quân bài lớn lật trên sàn, chỉ một loại có đủ ba quân giống nhau. Giẫm lên đủ ba quân đó, đi vòng ngoài để khỏi đụng quân lẻ. Xong hai ván là nó hở sườn gần bốn giây.',
  }, {
    title: 'Khi nó xô trường thành',
    text: 'Vệt đỏ dài là đường bay. Bước ngang ra khỏi vệt.',
  }],
  99: [{
    title: 'Khi nó rũ lông xương',
    text: 'Lông cắm xuống chỗ có vòng đỏ, né ra. Rồi nó gọi lông bay về tổ: những vệt sáng nối từ lông tới chỗ nó đứng là đường bay, đứng vào khoảng trống giữa các vệt. Né năm trong sáu lượt là nó hở sườn gần bốn giây.',
  }, {
    title: 'Khi nó vỗ cánh xương',
    text: 'Vòng đỏ đầy là nó ra đòn. Lùi ra khỏi vòng, hoặc lộn người né.',
  }],
  100: [{
    title: 'Khi nó giăng thiên la',
    text: 'Lưới tơ giăng khắp sân, bốn nút thắt phát sáng. Nọc rỏ theo chân mình nên đừng đứng yên. Chạy tới từng nút mà quất, đứt đủ bốn nút là lưới sập, nó hở sườn bốn giây.',
  }, {
    title: 'Khi nó phun nọc',
    text: 'Vệt đỏ dài là đường bay. Bước ngang ra khỏi vệt.',
  }],
};
const stock = (n: number, where: string) => (n > 0 ? { have: `Đang có ${n}` } : { have: `Hết. ${where}`, short: true });

/** Cách trị, chỉ lộ sau khi đã nhận diện đúng. */
export function treatment(s: GameState, caseId: number): GuideStep[] {
  if (!progressOf(s, caseId).identified) return [];
  const { key } = caseById(caseId);
  if (!key) return [];
  const have = s.items[key.item];
  const full = ITEMS[key.item].name;
  const name = full.charAt(0).toLowerCase() + full.slice(1);
  const slotless = (id: ItemDef['id']) => (s.loadout.items.includes(id) ? '' : ' Nhớ xếp vào ô mang theo ở kệ tà vật.');
  const strong = strongItems(caseId);
  const foe = ENEMIES[caseById(caseId).enemy!];
  // Từ màn 39 mỗi tà vật có lời dặn riêng trong OWN, không ghép từ lời chung
  const has = (k: keyof AttackDef) => !OWN[caseId] && foe.attacks.some((a) => a[k]);
  return [
    ...strong.map((i, n): GuideStep => ({
      title: `Cách ${n + 1}: ${i.name} + ${ROI_LIEU.name}`,
      text: `${VERB[i.id] ?? 'Dùng'} ${i.name.toLowerCase()} cho nó hở sườn 4 giây, rồi áp sát quất roi liễu. Lúc này roi đánh gấp đôi.${slotless(i.id)}`,
      ...stock(s.items[i.id], 'Mua ở quầy'),
    })),
    foe.whiff && foe.armor ? {
      title: `Cách ${strong.length + 1}: Né cho nó hụt + ${ROI_LIEU.name}`,
      text: `Da nó cứng như sắt, roi thường không ăn. Vòng đỏ gần đầy thì né hoặc lùi ra: nó đánh hụt, khăn tuột, cổ hở ${foe.whiff.toLocaleString('vi-VN')} giây. Gọi Hổ Tử ôm giữ nó cũng được vậy.`,
    } : {
      title: `Cách ${strong.length + 1}: Bùa trấn quỷ + ${ROI_LIEU.name}`,
      text: 'Dán bùa trấn quỷ, nó đứng yên 3 giây. Quất roi liễu liên tục, không sợ bị đánh trả.',
      ...stock(s.talismans['tran-quy'], 'Vẽ ở bàn vẽ bùa'),
    },
    ...(has('charm') ? [{
      title: `Cách ${strong.length + 2}: Máu đầu lưỡi + ${ROI_LIEU.name}`,
      text: `Khi bị nó mê, cắn đầu lưỡi cho tỉnh (phím thu phục, mất ${BITE_COST} dương khí). Máu phun trúng thì nó hở sườn 4 giây. ${caseId === 3 ? ' Ai trong nhà bị mê lao tới, quất một roi là tỉnh.' : ''}`,
    }] : []),
    ...(foe.bareSkin ? [{
      title: 'Đừng dùng bùa trấn quỷ, trừ tà',
      text: 'Bùa dán lên người nó thì trượt xuống, tốn pháp lực mà không được gì. Bùa hộ thân vẫn đỡ đòn cho mình.',
    }] : []),
    ...(has('again') ? [{
      title: caseId === 17 ? 'Khi nó vơ hai lần' : caseId === 24 ? 'Khi nó quật đuôi' : caseId === 26 || caseId === 30 ? 'Khi nó cào hai nhát' : 'Khi nó chém hai nhát',
      text: caseId === 17 ? 'Nó có ba tay. Tay này vơ trượt thì tay kia vơ tiếp, né xong đừng quay lại ngay.' : caseId === 24 ? 'Đuôi nó dài, quật qua rồi còn quật ngược lại. Né xong đừng đứng yên, tranh thủ vòng ra sau lưng.' : caseId === 30 ? 'Cả bàn tay nó toàn móng nhọn, cào qua rồi cào ngược lại. Né xong đừng lại gần ngay, nhát sau tới rất nhanh.' : caseId === 26 ? 'Hai tay thay nhau cào. Né xong đừng lại gần ngay, nhát sau tới rất nhanh.' : caseId === 14 ? 'Lưỡi dao cong, lia qua rồi còn móc ngược lại. Né xong đừng quay lại ngay, nhát sau tới rất nhanh.' : 'Lưỡi đao cùn, chém một nhát không đứt thì chém nữa. Né xong đừng quay lại ngay, nhát sau tới rất nhanh.',
    }] : []),
    ...(caseId === 8 ? [{
      title: 'Khi đoàn rước dâu bước ra',
      text: 'Người giấy mặt trắng trơn thì cứ quất, một roi là rách. Trong đó có một người mang mặt thật, thân tỏa sáng xanh: hồn của người sống. Đánh nhầm thì mất tâm trí, tân nương lại hồi sức.',
    }] : []),
    ...(foe.breath ? [{
      title: 'Nín thở cho nó mất dấu',
      text: `Mắt nó mù, chỉ lần theo hơi thở. Đứng yên chưa tới một giây là nó đứng lại ngửi quanh. Quất ngay lúc ấy thì nó hở sườn ${foe.breath.open} giây. Vòng đỏ đã hiện thì đừng đứng yên, né trước đã.`,
    }] : []),
    ...(foe.whiff && !foe.armor ? [{
      title: 'Né rồi đánh trả',
      text: `Vòng đỏ gần đầy thì né hoặc lùi ra. Nó đánh hụt là hở sườn ${foe.whiff.toLocaleString('vi-VN')} giây, quất roi lúc ấy đau gấp đôi. Đòn nào vung hai nhát thì né cả hai.`,
    }] : []),
    ...(has('hush') ? [{
      title: 'Khi nó hỏi',
      text: 'Ai lên tiếng là bốc cháy, đứng xa cũng không thoát. Thấy nó hỏi thì dừng roi, đừng dùng bùa hay đồ, chờ nó hỏi xong rồi đánh tiếp.',
    }] : []),
    ...(foe.mend ? [{
      title: 'Khi vết thương khép lại',
      text: `Để yên ${foe.mend.after.toLocaleString('vi-VN')} giây là nó tự lành. Đừng lùi ra quá lâu, quất một roi là nó phải lành lại từ đầu. Lúc nó đang hở sườn thì không lành được.`,
    }] : []),
    ...(has('pinch') ? [{
      title: caseId === 31 ? 'Khi bàn tay nắm cổ chân' : 'Khi giày siết chân',
      text: caseId === 31 ? 'Bàn tay thò lên từ dưới sàn, nắm được là chân nặng trĩu mấy giây. Đừng cố chạy, cứ đứng tại chỗ canh vòng đỏ mà né, tay nó tự tuột.' : 'Trúng đòn là chân nặng như đeo đá, chạy không nổi mấy giây. Lúc ấy cứ đứng tại chỗ mà canh vòng đỏ, né vẫn được. Nửa trận sau có thêm giọng đàn ông hát theo, nó giẫm hai nhát liền.',
    }] : []),
    ...(has('pull') ? [{
      title: caseId === 24 ? 'Khi nước xoáy' : 'Khi giếng hút',
      text: caseId === 24 ? 'Vòng đỏ lớn hiện ra là nó đang cuốn mọi thứ về phía miệng. Quay lưng giữ phím chạy, đi bộ thì không ra kịp. Không kịp thì né đúng lúc vòng đầy.' : 'Vòng đỏ lớn hiện ra là nó đang kéo về phía giếng. Quay lưng giữ phím chạy, đi bộ thì không ra kịp. Không kịp chạy thì né đúng lúc vòng đầy.',
    }] : []),
    ...(foe.flank && caseId === 32 ? [{
      title: 'Đánh vào đuôi xe',
      text: 'Đầu xe là sắt, quất trước mặt chỉ ăn một nửa. Đuôi xe thì móp sẵn, quất vào đau hơn. Xe xoay đầu chậm, vòng ra sau mà đánh. Lúc nó đâm tường chết máy thì đánh phía nào cũng được.',
    }] : foe.flank ? [{
      title: 'Đánh vào lưng',
      text: 'Đầu với ngực nó phủ vảy sắt, quất trước mặt chỉ ăn một nửa. Lưng thì mềm, quất vào đau hơn hẳn. Nó quay người chậm, sắp ra đòn thì đứng im một hướng: lúc ấy vòng ra sau mà đánh. Lúc nó hở sườn thì đánh phía nào cũng được.',
    }] : []),
    ...(has('burden') ? [{
      title: 'Khi vai nặng xuống',
      text: 'Trúng đòn đặt quan tài là vai nặng thêm một bậc, nhiều nhất ba bậc. Vai càng nặng thì quất càng chậm, né càng lâu hồi. Làm nó hở sườn rồi quất trúng, mỗi roi trút được một bậc. Nửa trận sau thì đòn nào của nó cũng đè lên vai.',
    }] : []),
    ...(has('pounce') ? [{
      title: caseId === 29 ? 'Khi nó nhảy đè' : caseId === 34 ? 'Khi nó nhảy vồ' : 'Khi nó nhảy lên xà',
      text: caseId === 29 || caseId === 34 ? 'Nó bật lên cao, vòng đỏ hiện ngay chỗ mình đang đứng. Bước hẳn ra khỏi vòng, nó rơi hụt thì hở sườn hơn hai giây.' : 'Nó biến lên trên, vòng đỏ hiện ngay chỗ mình đang đứng. Bước hẳn ra khỏi vòng, nó rơi hụt thì hở sườn hơn hai giây. Đứng yên chờ né cũng được, nhưng phải thật đúng lúc.',
    }] : []),
    ...(foe.shell ? [{
      title: 'Khi xương che kín người',
      text: `Quanh nàng có ${foe.shell.plates} khúc xương bay vòng, còn khúc nào thì roi chỉ như gãi. Mỗi roi trúng đánh rụng một khúc. Rụng hết thì nàng hở ${foe.shell.open.toLocaleString('vi-VN')} giây, dồn hết roi vào lúc ấy. Để yên ${foe.shell.regrow.toLocaleString('vi-VN')} giây là xương mọc lại đủ, nên đã quất thì quất cho tới cùng.`,
    }] : []),
    ...(has('web') ? [{
      title: 'Khi nó nhổ tơ',
      text: 'Vòng đỏ hiện dưới chân thì bước ra, tơ dính lại chỗ đó mười mấy giây, giẫm vào là chân chậm hẳn. Đừng để tơ kín phòng: đốt một cây nến trắng là cháy sạch, lửa ấy cũng làm nó hở sườn.',
    }] : []),
    ...(has('wave') ? [{
      title: 'Khi nó há miệng gào',
      text: 'Tiếng gào quét khắp hang, chạy xa cũng trúng. Chạy ra sau một cây cột đá, để cột nằm giữa mình với nó, đứng sát vào. Mỗi cột đỡ được hai lần rồi vỡ, lần sau phải đổi cột. Gào mà không trúng ai thì nó hụt hơi, hở sườn gần ba giây. Không kịp nấp thì né đúng lúc vòng đỏ đầy.',
    }] : []),
    ...(has('ripple') ? [{
      title: 'Khi nó nện đất',
      text: 'Quả cân nện xuống, vòng chấn động lan ra trên cỏ. Chạy không thoát, phải né ngay lúc vòng tới chân. Đứng gần thì vòng tới nhanh, đứng xa thì còn kịp nhìn. Nện xong quả cân lún xuống đất, nó hở sườn hơn hai giây: né qua vòng rồi lao vào quất.',
    }] : []),
    ...(has('snip') ? [{
      title: 'Khi nó cắt trộm tóc',
      text: 'Nó cắt được lọn tóc là bỏ chạy, không đánh nữa. Đuổi theo ngay, quất trúng hai roi thì giành lại lọn tóc, nó hở sườn hơn ba giây. Để quá sáu giây là bị cạo âm đầu, tâm trí tụt một mảng lớn.',
    }] : []),
    ...(has('gild') ? [{
      title: 'Khi vàng rơi quanh chân',
      text: 'Vàng của chậu là vàng vay. Giẫm phải thì được chút dương khí nhưng mắc nợ, mỗi thỏi là một phần nợ. Muốn sạch thì quất vỡ vàng, hoặc bước qua khe giữa hai thỏi.',
    }, {
      title: 'Khi nó đòi nợ',
      text: 'Nợ bao nhiêu thỏi thì mất bấy nhiêu phần dương khí, né không được. Quất trúng nó thì mỗi roi trả một thỏi, roi ấy chỉ ăn nửa sức. Không nợ gì mà nó đòi thì nó đói lả, hở sườn hơn ba giây: đó là lúc đánh mạnh nhất.',
    }] : []),
    ...(has('ram') ? [{
      title: 'Khi xe rú ga',
      text: 'Vệt đỏ dài hiện trên nền là đường nó sắp lao. Lùi thẳng thì không kịp, bước ngang ra khỏi vệt. Đứng sao cho sau lưng mình là tường: nó lao hụt, đâm sầm vào tường là chết máy ba giây, quất lúc ấy đau gấp đôi.',
    }] : []),
    ...(has('brood') ? [{
      title: caseId === 34 ? 'Khi nó gọi đàn cháu' : 'Khi nó thả gián',
      text: caseId === 34 ? 'Mấy con chuột con chạy theo chân, chậm hơn mình đi bộ. Quay lại quất một roi là tan, ném gỗ táo hay phi đao thì chúng chạy sạch. Đừng để bị dồn vào góc.' : 'Từng đàn gián bò theo chân, chậm hơn mình đi bộ. Quay lại quất một roi là tan một đàn. Ghim lông gà thì cả nhà gián bỏ chạy: gián sợ gà. Đừng để bị dồn vào góc.',
    }] : []),
    ...(foe.decoy ? [{
      title: 'Khi có bốn bà áo đỏ',
      text: `Ba bà là người giấy, dưới chân có bóng. Bà thật không có bóng. Nhìn nền nhà, đừng nhìn mặt. Quất đúng bà thật thì ba bà kia cháy hết, bà ta hở sườn ${foe.decoy.open.toLocaleString('vi-VN')} giây. Quất nhầm thì lửa giấy táp vào người. Chần chừ hơn ${Math.floor(foe.decoy.hold)} giây là cả vòng bùng cháy. Gỗ táo tự tìm đúng bà thật.`,
    }] : []),
    ...(has('shrink') ? [{
      title: 'Khi bị thu nhỏ',
      text: 'Trúng bùa thu nhỏ thì mình chỉ còn bằng con mèo: roi yếu một nửa, bước chậm hẳn. Ném trúng nó một khúc gỗ táo sét đánh là phá phép ngay, không thì chạy vòng chờ mấy giây cho lớn lại. Nên để dành một khúc gỗ táo.',
    }] : []),
    ...(has('lane') && !has('ram') ? [{
      title: 'Khi nó há miệng',
      text: 'Vệt đỏ dài chỉ hướng lưỡi sắp phóng. Lùi thẳng không thoát, phải bước ngang ra khỏi vệt. Lưỡi trúng ai là kéo người đó tới tận miệng. Phóng hụt thì nó hở sườn, quất ngay.',
    }] : []),
    ...(has('volley') ? [{
      title: 'Khi móng mọc dưới chân',
      text: 'Nó cắm hai bàn tay xuống nền, móng nhọn đâm lên đúng chỗ mình vừa đứng, mấy đợt liền. Cứ đi không dừng là không trúng, đứng lại là dính cả loạt. Hết đợt thì tay nó kẹt dưới nền hơn hai giây, chạy lại mà quất.',
    }] : []),
    ...(foe.phases && caseId === 20 ? [{
      title: 'Ba bộ mặt',
      text: 'Áo đỏ là hỷ: tay áo, lửa và câu hỏi. Áo trắng là tang: nó vung quan tài hai lượt, khách giấy đứng dậy khỏi bàn. Khách nào tỏa sáng xanh là hồn người thật, đừng quất trúng. Gần cuối thì hai mặt hiện cùng lúc. Mỗi lần đổi mặt nó lấy lại thế, lùi ra đã.',
    }] : []),
    ...(foe.armor && !foe.whiff ? [{
      title: 'Khi roi quất trượt',
      text: foe.he === 'khi-linh' ? 'Mình nó là khối sắt đặc, đánh thường chỉ ăn ba phần tư. Chờ nó hở sườn rồi hãy dồn sức quất.' : 'Da nó phủ một lớp nhớt, đánh thường gần như không ăn. Phải làm nó hở sườn trước, chất nhờn tan đi thì roi mới tới thịt.',
    }] : []),
    ...(caseId === 11 ? [{
      title: 'Khi nước quấn chân',
      text: 'Nhấn phím thu phục ba lần để rút chân ra. Bà ấy không phân biệt được ai với ai nữa, đừng đứng lại nghe gọi.',
    }] : []),
    ...(foe.vanish ? [{
      title: 'Khi nó lẩn mất',
      text: 'Nó sẽ hiện ra ngay sau lưng. Chạy đi vài bước hoặc quay người lại, chờ vòng đỏ để né.',
    }] : []),
    ...(has('latch') && caseId !== 11 ? [{
      title: 'Khi nó bám vào người',
      text: 'Nhấn phím thu phục ba lần để giật nó ra quật xuống đất. Lúc ấy nó hở sườn 4 giây.',
    }] : []),
    ...(OWN[caseId] ?? []),
    {
      title: 'Thu phục',
      text: `Sát khí xuống dưới ${CAPTURE_RATIO * 100}% thì bắt đầu nghi thức. ${RITUAL[caseId] ?? ''}`,
      have: hasKey(s, caseId) ? `Đang có ${have} ${name}` : `${have ? `Mới có ${have}` : `Hết ${name}`}. ${key.where} hoặc mua ở quầy`,
      ...(hasKey(s, caseId) ? {} : { short: true }),
    },
  ];
}

/** Một dòng nhắc việc nên làm ngay lúc này trong trận. */
const ACT_HINT: Record<ActKind, string> = {
  wail: 'Tiếng khóc lan tới! Chạy vào đúng khe hở của vòng sáng',
  mimic: 'Người giấy soi gương mình! Đi tới chỗ đối diện chậu than cho nó giẫm vào lửa',
  hairs: 'Nó nhổ tóc mình! Đuổi theo sợi tóc đang bay, quất cho đứt',
  tails: 'Đuôi giáng xuống chân! Bước ra, rồi quất cái đuôi đang cắm trong đất',
  orb: 'Cầu đá lăn tới! Đợi vào tầm rồi quất cho nó bật ngược về',
  measure: 'Nó đang đo mình! Chạy tới đứng sát cột đá có đỉnh sáng xanh',
  palm: 'Bàn tay sắp giáng! Chạy băng qua đường vàng sang nửa sân bên kia',
  shells: 'Nhìn theo vỏ trai có ngọc! Tráo xong thì tới quất đúng vỏ đó',
  strokes: 'Chữ tro sắp cháy! Bước ngang khỏi vệt đỏ, xong thì quất gãy cây gậy',
  burrow: 'Trùng con ủi tới! Nấp sau phiến đá cho nó đâm đầu vào, rồi quất',
  caravan: 'Đoàn lạc đà băng qua! Chạy vào làn sáng xanh không có dấu móng',
  stars: 'Bảy ngôi sao sắp nổ! Tới đứng ở ngôi không sáng',
  gravel: 'Nó sắp phun sỏi! Chạy vào dải xanh sau lưng hình nhân cát',
  behind: 'Nó ở sau lưng! Quay lại quất ngay khi vòng đỏ hiện ra',
  hands: 'Kim đồng hồ quét quanh sân! Chạy cùng chiều mũi tên, nó đổi chiều thì quay lại',
  whisper: 'Ba thùng loa phồng cùng nhịp, một thùng lệch! Tới quất thùng lệch nhịp',
  mud: 'Búp bê bùn trồi lên! Quay lại quất nó trước khi nó ném bùn',
  tilt: 'Thuyền nghiêng! Chạy sang bên đối diện mũi tên đỏ mà đứng',
  breath: 'Sắp hết hơi! Chạy tới bong bóng khí có vòng xanh',
  freeze: 'Bước khỏi vũng mực, rồi đứng im khi mắt nó mở',
  veils: 'Khăn voan rơi theo chân! Chạy vòng quanh sân, đừng quay lại lối cũ',
  seal: 'Ra khỏi bóng ấn, rồi quất vào cái ấn đang lún dưới sàn',
  thread: 'Chạy vòng sao cho ngọn nến nằm giữa mình và chú rể giấy',
  chorus: 'Nhớ thứ tự ba hũ ve kêu, im rồi quất lại đúng thứ tự',
  steps: 'Dấu giày sáng lên! Đứng lên nó trước khi vòng khép',
  drop: 'Tránh bóng tròn dưới sàn, quả bóng lăn tới thì quất trả',
  finger: 'Vệt sáng đổi đỏ là nó đã khóa, bước ngang ra',
  steam: 'Xe lao ra từ cột hơi! Né ngang rồi quất vào xe',
  pounce: 'Mắt vàng là vờ, mắt đỏ mới quất',
  roots: 'Tìm gốc rễ sáng đỏ trong vòng rễ mà quất',
  walls: 'Chạy tới khe sáng, để tường bùn trườn qua',
  coffin: 'Quay mặt nhìn thẳng vào cỗ quan tài cho nó lui',
  imps: 'Quay mặt về con quỷ đang cười, mắt vàng, rồi quất',
  rings: 'Vòng vàng thì nhảy vào, vòng đỏ thì nhảy ra',
  bulls: 'Né ngang đường bò lao, nó cắm sừng thì quất',
  tiles: 'Giẫm đủ ba quân bài giống nhau, đừng đụng quân lẻ',
  quills: 'Né vòng đỏ, rồi đứng vào khoảng trống giữa các đường lông bay về',
  web: 'Vừa chạy vừa quất đứt bốn nút tơ đang sáng',
};
export function fightHint(s: GameState, caseId: number, v: HintView, key: (a: Action) => string): string {
  if (v.rite) return v.rite.key ? `${v.rite.text}: ${key(v.rite.key)}` : v.rite.text;
  if (v.act) return ACT_HINT[v.act];
  if (v.ritual === 'light') return `Tới gần đèn chưa thắp, nhấn ${key('interact')} để tách bóng`;
  if (v.ritual === 'throw') return `Ném gạo nếp vào bóng: ${key('capture')}`;
  if (v.latched) return `${caseId === 11 ? 'Nước quấn chân rồi' : 'Nó bám chặt rồi'}! Nhấn ${key('capture')} liên tục để giật ra`;
  if (v.ritual === 'brick') return 'Gạch sắp rơi! Bước vòng quanh quan tài, ra khỏi vòng đỏ';
  if (v.ritual === 'doll') return `Búp bê chạy tới! Quay lại quật nó: nhấn ${key('attack')}`;
  if (v.ritual === 'avert') return 'Nàng mở mắt rồi! Xoay góc nhìn đi chỗ khác, đừng nhìn cái bể';
  if (v.ritual === 'snatchBone') return `Chặn Đại Xỏa, nhấn ${key('interact')} giật lấy khúc xương`;
  if (v.ritual === 'burnBone') return `Mang xương tới chậu than, nhấn ${key('interact')} đốt`;
  if (v.ritual === 'jab') return `Bình trơ ra rồi! Tới sát bể, nhấn ${key('attack')} đâm kiếm gỗ đào`;
  if (v.ritual === 'windRope') return 'Chạy vòng quanh nó, một chiều thôi';
  if (v.ritual === 'sideSpit') return 'Tơ sắp rơi trước mặt! Lách vào trong hoặc ra ngoài mà chạy tiếp';
  if (v.ritual === 'brace') return `Nó giật dây! Nhấn ${key('interact')} ghì lại`;
  if (v.ritual === 'freeSoul') return `Trói chặt rồi! Tới sát nó, nhấn ${key('interact')} thả hồn A Hương về`;
  if (v.ritual === 'glassNear') return 'Lại gần hơn nữa, gương mới bắt được mặt nó';
  if (v.ritual === 'glassUp') return `Quay mặt về phía nó, giữ ${key('interact')} giơ gương soi`;
  if (v.ritual === 'glassLower') return `Nó sắp gào! Thả ${key('interact')}, hạ gương xuống`;
  if (v.ritual === 'glassFly') return 'Một con dơi tan rồi! Chạy theo chỗ nó sắp đậu';
  if (v.ritual === 'pigFeed') return `Tới cạnh Hoa Tỷ, nhấn ${key('interact')} đưa táo`;
  if (v.ritual === 'pigWatch') return 'Nhìn Hoa Tỷ: nắp nào nó giậm chân là dấu cân thật';
  if (v.ritual === 'pigWipe') return `Tới nắp Hoa Tỷ vừa giậm chân, giữ ${key('interact')} lau sạch vết cân`;
  if (v.ritual === 'weightStep') return 'Quả cân sắp rơi! Bước ra khỏi vòng đỏ rồi vào lau tiếp';
  if (v.ritual === 'fogWipe') return `Đứng sau ghế, giữ ${key('interact')} lau cho gương trong`;
  if (v.ritual === 'fogHit') return `Trong gương không có mặt! Tới ghế ấy, nhấn ${key('attack')} quất`;
  if (v.ritual === 'fogOther') return 'Người này có mặt, là khách. Lau tấm gương khác';
  if (v.ritual === 'kilnProbe') return `Bưng chậu tới từng lò. Lò nào chậu run bần bật thì nhấn ${key('interact')}`;
  if (v.ritual === 'kilnWood') return `Lửa đang xuống! Tới đống củi, nhấn ${key('interact')} lấy củi`;
  if (v.ritual === 'kilnFeed') return `Đem củi về lò, nhấn ${key('interact')} thêm vào`;
  if (v.ritual === 'kilnHold') return 'Lửa đang vừa. Cầm sẵn củi, đứng cạnh lò mà canh';
  if (v.ritual === 'kilnHot') return 'Lửa già quá, men đang nứt! Đừng thêm củi, chờ lửa hạ';
  if (v.ritual === 'kilnArm') return `Tay khói đang bóp lửa! Tới cửa lò, nhấn ${key('attack')} quất đứt`;
  if (v.ritual === 'watchWall') return 'Nhìn xem con gián dẫn đường bò vào mảng tường nào';
  if (v.ritual === 'hitWall') return `Đúng mảng gián chui vào thì nhấn ${key('attack')} gõ`;
  if (v.ritual === 'roach') return `Gián chạy kìa! Áp sát, nhấn ${key('interact')} úp lọ`;
  if (v.ritual === 'toCage') return `Đủ bốn con rồi! Đem lọ tới lồng gà, nhấn ${key('interact')}`;
  if (v.ritual === 'smokeWait') return 'Đứng cạnh nén hương, chờ mặt trôi vào vòng sáng mới rõ là ai';
  if (v.ritual === 'smokeHit') return `Mặt khói đen! Quay về phía nó, nhấn ${key('attack')} quất tan`;
  if (v.ritual === 'smokeHer') return 'Nửa mặt trắng là Mịch Mịch. Đừng đánh, để cô ấy đi qua';
  if (v.ritual === 'unseal') return `Khói tan rồi! Tới đầu xe, nhấn ${key('interact')} gỡ lá bùa`;
  if (v.ritual === 'knotShow') return 'Nhớ thứ tự bà ta buộc nút trên từng cọc';
  if (v.ritual === 'knotUndo') return `Gỡ ngược lại, nút buộc sau cùng gỡ trước: ${key('interact')}`;
  if (v.ritual === 'emberStep') return 'Giấy tiền cháy sắp rơi! Bước ra khỏi vòng đỏ';
  if (v.ritual === 'holeWatch') return 'Đứng giữa sân, chờ xem hang nào hắt ánh đèn vàng';
  if (v.ritual === 'holeRun') return 'Hang sáng vàng là lão chuột! Chạy tới đón';
  if (v.ritual === 'holeHit') return `Lão ló đầu lên rồi! Nhấn ${key('attack')} đánh sập hang`;
  if (v.ritual === 'shade') return `Đừng cầm đèn! Có cái bóng đang bò tới, chạy lại quất nó: ${key('attack')}`;
  if (v.ritual === 'offer') return `Tới bệ đá, nhấn ${key('interact')} đặt giá`;
  if (v.ritual === 'leave') return 'Quay lưng bỏ đi. Đi xa nó mới sốt ruột';
  if (v.ritual === 'haggle') return 'Nó còn cò kè. Cứ kệ, chờ cả hang sáng vàng lên';
  if (v.ritual === 'dealBack') return `Hang sáng vàng, nó gật thật rồi! Quay lại bệ, nhấn ${key('interact')}`;
  if (v.ritual === 'puppet') return 'Rối gỗ đang chạy tới Lâm Thần! Đón trước mặt nó';
  if (v.ritual === 'waitRed') return 'Thước đang chỉ cung đen. Khoan, chờ sang đỏ';
  if (v.ritual === 'strikeRed') return `Cung đỏ! Gõ ngay: ${key('attack')}`;
  if (v.ritual === 'master') return 'Rối cái lộ ra dưới gương bát quái! Tới gõ vào lúc cung đỏ';
  if (v.ritual === 'pull') return `Đứng sát quan tài, giữ ${key('attack')} nhổ đinh`;
  if (v.ritual === 'pour') return `Đinh lên rồi! Nhấn ${key('interact')} rót nước vào lỗ`;
  if (v.ritual === 'prop') return `Tới khối đá còn ngã, nhấn ${key('interact')} rồi đứng yên mà dựng`;
  if (v.ritual === 'arm') return 'Tay nước sắp quật! Ra khỏi vòng đỏ';
  if (v.ritual === 'album') return `Nước đang rút. Nhấn ${key('interact')} giơ album nhử mặt quỷ`;
  if (v.ritual === 'sidestep') return 'Nó sắp lao tới! Bước ngang khỏi vệt đỏ';
  if (v.ritual === 'source') return `Nó gục rồi! Chạy tới nhấn ${key('attack')} đánh vào nguồn nước`;
  if (v.ritual === 'trail') return 'Chạy theo vệt nhớt, chờ nó ngóc đầu lên';
  if (v.ritual === 'salt') return `Nó ngóc lên rồi! Áp sát, nhấn ${key('attack')} rắc muối`;
  if (v.ritual === 'dry') return `Da nó khô cứng rồi! Nhấn ${key('attack')} quất liên tục`;
  if (v.ritual === 'jump') return 'Nó đang nhảy sang máy khác. Đứng giữa phòng mà nhìn đèn';
  if (v.ritual === 'listen') return `Tìm máy chớp hai ngắn một dài, tới gần nhấn ${key('attack')} đánh vào`;
  if (v.ritual === 'knock') return `Hai ngắn một dài là nó. Nghe ba tiếng đều thì nhấn ${key('interact')} mở cửa`;
  if (v.ritual === 'lurk') return 'Nó lẩn dưới gầm xe. Chờ xem tay thò ra từ đâu';
  if (v.ritual === 'grab') return `Tay da đang bò tới! Chạy lại nhấn ${key('attack')} chụp lấy`;
  if (v.ritual === 'tugPull') return `Giữ ${key('attack')} mà kéo, thấy nó rung thì thả`;
  if (v.ritual === 'ease') return 'Nó đang giật! Thả phím ra kẻo đứt';
  if (v.ritual === 'box') return `Nó chạy ra sông! Đuổi theo, nhấn ${key('interact')} úp hộp`;
  if (v.ritual === 'pepper') return `Nó sắp vồ! Nhấn ${key('attack')} tung bột tiêu`;
  if (v.ritual === 'cage') return `Tới lồng còn khóa, nhấn ${key('interact')} rồi đứng yên mà mở`;
  if (v.ritual === 'nose') return `Còi tắt rồi! Vòng ra trước mặt nó, nhấn ${key('attack')} đánh vào mũi`;
  if (v.ritual === 'film') return `Quay mặt về phía chùm tóc, nhấn ${key('attack')} chụp. Chùm nào đỏ là chùm thật`;
  if (v.ritual === 'cut') return `Thấy chùm thật rồi! Chạy tới nhấn ${key('interact')} cắt`;
  if (v.ritual === 'freeze') return 'Tóc đang buông sau lưng. Đứng yên, đừng nhúc nhích!';
  if (v.ritual === 'ring') return `Kén mở rồi! Tới gần nhấn ${key('interact')} đeo nhẫn, rồi đứng yên`;
  if (v.ritual === 'shuffle') return 'Nhìn theo cái bát có hạt xúc xắc';
  if (v.ritual === 'bet') return `Đứng vào chiếu trước bát có hạt, nhấn ${key('interact')} đặt`;
  if (v.ritual === 'cheat') return `Tay thứ ba thò ra kìa! Nhấn ${key('attack')} quất ngay`;
  if (v.ritual === 'lean') return 'Chạy sang phía ngược với hướng nó bơi rồi mới kéo';
  if (v.ritual === 'reel') return `Giữ ${key('attack')} mà kéo, dây đỏ thì thả`;
  if (v.ritual === 'slack') return 'Dây căng quá! Thả phím ra cho chùng';
  if (v.ritual === 'wave') return 'Sóng sắp đập! Ra khỏi vòng đỏ';
  if (v.ritual === 'beached') return `Nó lên bờ rồi! Chạy tới nhấn ${key('attack')} đánh liên tục`;
  if (v.ritual === 'seek') return 'Nhìn theo bóng nó, xem nó chui vào đâu';
  if (v.ritual === 'ash') return `Tới chỗ nó nấp, nhấn ${key('interact')} rắc tro nhang`;
  if (v.ritual === 'stab') return `Nó lộ ra rồi! Áp sát, nhấn ${key('attack')} đâm vào bảy tấc`;
  if (v.ritual === 'herd') return `Đứng phía Lộ Lộ, quất hồn về phía hũ: ${key('attack')}`;
  if (v.ritual === 'gust') return 'Gió âm sắp nổi! Lùi khỏi vòng đỏ';
  if (v.ritual === 'mirror') return 'Chờ nó vồ. Đừng giơ gương sớm';
  if (v.ritual === 'raise') return `Vòng đỏ gần đầy thì nhấn ${key('attack')} giơ gương`;
  if (v.ritual === 'needle') return `Nó nằm đờ rồi! Chạy tới nhấn ${key('capture')} cắm kim`;
  if (v.ritual === 'mirrors') return `Tới gương còn lệch, nhấn ${key('interact')} xoay cho nắng chiếu vào đao`;
  if (v.ritual === 'steady') return `Có gương đang rung! Chạy tới nhấn ${key('interact')} giữ lại`;
  if (v.ritual === 'aim') return 'Đủ bốn gương. Canh gương nào rung thì tới giữ';
  if (v.ritual === 'chop') return 'Nó sắp chém! Ra khỏi vòng đỏ';
  if (v.ritual === 'soul') return 'Có hồn lạc trong khói. Tới gần cho nó đi theo';
  if (v.ritual === 'lead') return 'Hồn đang theo. Dẫn nó về cây nến có vòng sáng';
  if (v.ritual === 'relight') return `Nến sắp tắt! Tới che, nhấn ${key('interact')}`;
  if (v.ritual === 'snatch') return `Tân nương giật hồn! Nhấn ${key('attack')} gạt tay ra`;
  if (v.ritual === 'watch') return 'Nó đang tìm đường trốn. Xem nó nhắm lối nào';
  if (v.ritual === 'block') return `Chạy tới lối có vòng đỏ, nó lao tới thì nhấn ${key('attack')}`;
  if (v.ritual === 'lash') return `Nó rơi rồi! Áp sát, giữ ${key('attack')} quất tan khói đen`;
  if (v.ritual === 'seal') return `Chỉ còn đầu lâu. Tới gần nhấn ${key('capture')} dán bùa`;
  if (v.ritual === 'heat') return `Dao nguội rồi. Tới bếp than, giữ ${key('interact')} hơ cho đỏ`;
  if (v.ritual === 'slice') return `Dao đang nóng! Chạy tới nhấn ${key('attack')} cắt thịt`;
  if (v.ritual === 'powder') return `Tim lộ ra rồi! Áp sát, nhấn ${key('interact')} rắc bột trắng`;
  if (v.ritual === 'mist') return 'Sương máu sắp phun! Ra khỏi vòng đỏ';
  if (v.ritual === 'heel') return `Chiếc đang hát thì tránh. Áp sát chiếc im, nhấn ${key('attack')} cắt gót`;
  if (v.ritual === 'songSwap') return 'Tiếng hát sắp đổi chiếc! Khoan cắt, xem chiếc nào sáng lên';
  if (v.ritual === 'lockStone') return `Giày nằm im rồi! Chạy tới mộ, nhấn ${key('attack')} đập đá khóa`;
  if (v.ritual === 'rope') return `Đứng sát giếng, giữ ${key('interact')} kéo lọ lên`;
  if (v.ritual === 'garlicRun') return `Nghe vẹt gọi! Chạy tới đúng chỗ đó, nhấn ${key('attack')} ném tỏi`;
  if (v.ritual === 'crack') return `Tới khe có ánh vàng phập phồng, giữ ${key('interact')} bịt lại`;
  if (v.ritual === 'shelter') return 'Nó đang hít vào! Chạy tới nấp sát cột đá';
  if (v.ritual === 'horn') return `Nó gục đầu rồi! Chạy tới nhấn ${key('attack')} đánh gãy sừng`;
  if (v.ritual === 'inkStart') return `Tới vòng sáng ở đầu nét, giữ ${key('interact')} đặt bút`;
  if (v.ritual === 'inkTrace') return `Giữ ${key('interact')}, bước theo nét, đừng lệch ra ngoài`;
  if (v.ritual === 'crow') return `Quạ đang mổ nét mực! Chạy tới nhấn ${key('attack')} đuổi`;
  if (v.ritual === 'scoop') return `Gáo cạn rồi. Tới chum nước, nhấn ${key('interact')} múc`;
  if (v.ritual === 'splash') return `Đón đầu nó, đặt vòng xanh trước mũi rồi nhấn ${key('attack')} tạt`;
  if (v.ritual === 'dive') return `Nó sắp lao vào lão Căn! Nhấn ${key('attack')} tạt chặn`;
  if (v.ritual === 'marbleThrow') return `Đi nhẹ thôi. Nhìn về phía một cái xô, nhấn ${key('interact')} ném bi tới đó`;
  if (v.ritual === 'marbleWait') return 'Bi đang lăn, ông ta đang lần tới. Đứng yên, chờ vòng dưới xô đổi màu lục';
  if (v.ritual === 'marbleFar') return 'Xa quá, không với tới dây xô. Đi nhẹ lại gần một cái xô còn treo';
  if (v.ritual === 'bucketDrop') return `Ông ta đứng đúng dưới xô rồi! Nhấn ${key('attack')} thả xuống`;
  if (v.ritual === 'marbleQuiet') return 'Ông ta nghe thấy tiếng chân rồi! Đừng chạy, đi nhẹ ra chỗ khác';
  if (v.ritual === 'trailRest') return 'Dấu chân sắp đuổi theo. Bắt đầu đi, chọn đường tới trận nhãn gần nhất';
  if (v.ritual === 'trailEye') return 'Băng qua trận nhãn đang mở, dấu chân theo sau sẽ giẫm vỡ nó';
  if (v.ritual === 'trailWalk') return 'Đi tiếp, đừng đứng lại! Đừng cắt ngang vết máu còn ướt';
  if (v.ritual === 'trunkShut') return `Tới rương nào nó không nằm, giữ ${key('interact')} khóa lại`;
  if (v.ritual === 'trunkAway') return 'Nó đang nằm trong rương này! Tránh ra, khóa rương khác';
  if (v.ritual === 'trunkLook') return 'Nắp hé rồi, nó sắp cười! Quay mặt đi chỗ khác';
  if (v.ritual === 'trunkKneel') return 'Khuỵu gối rồi, chờ một chút mới đứng lên được';
  if (v.ritual === 'trunkRound') return 'Nó hết chỗ trốn! Chạy vòng ra sau gáy nó';
  if (v.ritual === 'trunkFlip') return `Đúng sau gáy rồi! Nhấn ${key('attack')} úp mặt nó xuống`;
  if (v.ritual === 'rootGrab') return `Tới sát gốc dưa, giữ ${key('interact')} nắm lấy dây`;
  if (v.ritual === 'rootPull') return 'Giữ phím, lùi ra từng bước cho dây vừa căng';
  if (v.ritual === 'rootEase') return 'Dây căng quá! Giữ phím mà dừng chân, chờ rễ lên theo';
  if (v.ritual === 'rootDog') return 'Chó sắp vồ! Giữ nguyên dây, bước vòng sang bên cho ra khỏi vòng đỏ';
  if (v.ritual === 'windWalk') return 'Đi sát theo gà trống, để ý nó xù lông về phía nào';
  if (v.ritual === 'windLee') return 'Gió sắp tới! Chạy ra phía đầu gió, đứng sát cạnh gà';
  if (v.ritual === 'windShade') return `Đúng phía đầu gió rồi! Giữ ${key('interact')} mở ô che nến`;
  if (v.ritual === 'windPay') return `Ma đói chặn đường! Lại gần, nhấn ${key('attack')} rải tiền giấy`;
  if (v.ritual === 'towerLift') return `Tìm tầng đá to nhất còn lại, nhấn ${key('interact')} bê lên`;
  if (v.ritual === 'towerCarry') return 'Bê đá về vòng sáng giữa nhà, coi chừng con chạch đuổi theo';
  if (v.ritual === 'towerSet') return `Tới nơi rồi! Nhấn ${key('interact')} đặt tầng đá xuống`;
  if (v.ritual === 'towerWhip') return `Con chạch bùn tới sát chân! Quất nó: ${key('attack')}`;
  if (v.ritual === 'ashPour') return `Giữ ${key('interact')} mà đi vòng quanh nó, cho hai đầu vệt tro chạm nhau`;
  if (v.ritual === 'ashFar') return 'Lại gần nó hơn, vòng tro phải ôm được nó ở giữa';
  if (v.ritual === 'ashUrn') return 'Sắp hết tro! Chạy về bàn cúng lấy thêm';
  if (v.ritual === 'ashDodge') return 'Nó sắp chồm tới! Bước ra khỏi vòng đỏ';
  if (v.ritual === 'rollPush') return 'Đi vào phía sau cái vại, đẩy nó lăn tới con cổ gần nhất';
  if (v.ritual === 'rollHome') return 'Đủ bảy con rồi! Đẩy vại về chân Tố Tố';
  if (v.ritual === 'rollRush') return 'Hồng Long sắp phóng qua! Đẩy vại ra khỏi vệt đỏ';
  if (v.ritual === 'grainIncense') return `Bụng nó còn căng đất. Tới gần, giữ ${key('interact')} thắp hương`;
  if (v.ritual === 'grainLoad') return `Bụng đã xẹp! Ra xe thóc, giữ ${key('interact')} lấy một gánh`;
  if (v.ritual === 'grainCarry') return `Gánh thóc tới con ma đã xẹp bụng, giữ ${key('interact')} mà đong. Đi bộ, đừng chạy`;
  if (v.ritual === 'grainSway') return 'Gánh thóc nghiêng quá rồi! Đi chậm lại, thẳng một đường';
  if (v.ritual === 'grainHands') return 'Có tay thò lên dưới chân! Bước ra khỏi vòng đỏ';
  if (v.ritual === 'sprayPump') return `Bình hết hơi! Nhấn ${key('attack')} vài cái mà bơm`;
  if (v.ritual === 'spray') return `Đúng hốc rồi! Giữ ${key('interact')} mà phun, đừng dừng`;
  if (v.ritual === 'spraySeek') return 'Vòng quanh gốc, tìm hốc đang phát sáng có sâu ló ra';
  if (v.ritual === 'sprayPalm') return 'Bàn tay gỗ sắp vả xuống! Chạy ra khỏi vòng đỏ';
  if (v.ritual === 'bell') return `Tới nhịp rồi! Nhấn ${key('interact')} rung một tiếng, rồi bước về phía ngăn tủ mở`;
  if (v.ritual === 'bellWait') return 'Đợi tiếng chuông dứt hẳn, rung dồn là loạn nhịp';
  if (v.ritual === 'bellFar') return 'Xa quá, xác không nghe thấy chuông. Lại gần chúng hơn';
  if (v.ritual === 'bellCough') return 'Nó sắp ho! Tránh ra khỏi vòng xanh';
  if (v.ritual === 'unwind') return 'Đúng chiều rồi, cứ đi vòng quanh thân chuối theo mũi tên';
  if (v.ritual === 'unwindWrong') return 'Ngược chiều! Chỉ đang quấn thêm, quay lại đi theo mũi tên';
  if (v.ritual === 'unwindFar') return 'Tới sát thân chuối còn quấn chỉ, đi vòng quanh theo chiều mũi tên';
  if (v.ritual === 'unwindWhip') return `Bóng cô gái tới sát rồi! Quay lại quất: ${key('attack')}`;
  if (v.ritual === 'drumHear') return 'Nghe cho hết câu, nhớ thứ tự. Lát nữa gõ ngược lại từ tiếng cuối';
  if (v.ritual === 'drumPlay') return `Gõ ngược từ tiếng cuối lên: vòng đỏ lớn là tùng, ${key('interact')}; vòng trắng nhỏ là cắc, ${key('attack')}`;
  if (v.ritual === 'wardWatch') return 'Đứng sát cái xác, nhìn theo cái đầu xem nó sắp lao phía nào';
  if (v.ritual === 'wardMove') return 'Nó sắp lao về xác! Chạy vòng quanh cái xác sang đúng phía có vệt đỏ';
  if (v.ritual === 'wardHit') return `Nó tới rồi! Quất văng ra: ${key('attack')}`;
  if (v.ritual === 'peekTurn') return 'Quay lưng lại đàn heo rồi xoay camera nhìn ra sau: con nào ngẩng lên là con khai trí';
  if (v.ritual === 'peekFar') return 'Có con đang ngẩng nhìn sau lưng mình! Nhớ chỗ nó đứng rồi đi tới';
  if (v.ritual === 'peekSeal') return `Đúng con lúc nãy ngẩng lên chưa? Chắc rồi thì giữ ${key('interact')} dán bùa`;
  if (v.ritual === 'knockWait') return 'Đứng giữa nhà, lắng nghe xem cửa nào gõ';
  if (v.ritual === 'knockGo') return 'Có tiếng gõ! Chạy tới cánh cửa đang rung, vừa chạy vừa đếm';
  if (v.ritual === 'knockListen') return 'Khoan trả lời, đếm cho hết tiếng gõ đã';
  if (v.ritual === 'knockAnswer') return `Ba tiếng là người: ${key('interact')} mở. Bốn tiếng là quỷ: ${key('attack')} chèn cửa`;
  if (v.ritual === 'pairFar') return 'Lại sát y tá, Hổ Tử đang kề đao bên con chó rồi';
  if (v.ritual === 'pairWait') return 'Khoan! Đợi hai trái tim cùng cháy bừng một lúc';
  if (v.ritual === 'pairHit') return `Cả hai cùng sáng! ${key('attack')}`;
  if (v.ritual === 'liarRest') return 'Ba cái bóng đang đổi chỗ, đợi chúng lên tiếng';
  if (v.ritual === 'liarThink') return 'Chỉ có một câu thật. Giả sử từng người là Số Chín rồi đếm số câu thật';
  if (v.ritual === 'liarHit') return `Chắc là người này? Đâm vào lưng: ${key('attack')}`;
  if (v.ritual === 'lidGo') return 'Chạy tới cái nắp đang hé cao nhất';
  if (v.ritual === 'lidPress') return `Nắp đang hé: giữ ${key('interact')} ấn xuống cho kín`;
  if (v.ritual === 'lidNail') return `Nắp kín rồi, đóng đinh: ${key('attack')}`;
  if (v.ritual === 'moonGo') return 'Chúng đang cúi lạy, đi tới sợi rễ đỏ dưới gốc cây';
  if (v.ritual === 'moonCut') return `Giữ ${key('interact')} cắt rễ, chúng rung vai thì buông ra`;
  if (v.ritual === 'moonStill') return 'Đứng im! Đừng bước, đừng động tay';
  if (v.ritual === 'snareSet') return `Giữ ${key('interact')} cho lưới căng lên`;
  if (v.ritual === 'snareGo') return 'Chạy tới một cọc lưới, kéo dây cho căng';
  if (v.ritual === 'snareLure') return 'Đứng sau tấm lưới đang căng, để lão lao ngang qua';
  if (v.ritual === 'snareWhip') return `Lão mắc lưới rồi! Lại gần ${key('attack')}`;
  if (v.ritual === 'facesShow') return 'Nhớ chỗ từng khuôn mặt, sắp úp lại rồi';
  if (v.ritual === 'facesPick') return `Tới sát một khuôn mặt, lật lên: ${key('attack')}`;
  if (v.ritual === 'facesPair') return `Lật tiếp khuôn giống nó: ${key('attack')}`;
  if (v.ritual === 'towFar') return 'Lại gần anh họ, chỉ đỏ chùng rồi';
  if (v.ritual === 'towPull') return `Giữ ${key('interact')} kéo chỉ đỏ, dắt anh ấy ra chỗ sáng`;
  if (v.ritual === 'towPop') return `Bóng bay sà tới! Đánh vỡ nó: ${key('attack')}`;
  if (v.ritual === 'lampSeek') return 'Đi theo ngọn lửa: lửa cao dần là đúng hướng';
  if (v.ritual === 'lampStab') return `Lửa xanh! Nó ngay dưới chân: ${key('attack')}`;
  if (v.pounce && caseId === 48) return 'Bàn tay gỗ sắp vả xuống! Bước hẳn ra khỏi vòng đỏ';
  if (v.pounce) return 'Nó ở trên đầu! Bước ra khỏi vòng đỏ, nó rơi hụt thì quất';
  if (v.pull) return caseId === 24 ? 'Nước đang xoáy! Quay lưng giữ phím chạy, ra khỏi vòng đỏ' : 'Giếng đang hút! Quay lưng giữ phím chạy, ra khỏi vòng đỏ';
  if (v.ritual === 'bowWait') return 'Nhìn màu nến. Vàng thì lùi, xanh thì bước tới';
  if (v.ritual === 'clasp') return `Chắp tay trước đã: nhấn ${key('interact')}`;
  if (v.ritual === 'stepBack') return 'Nến vàng: lùi một bước, xa bệ tượng';
  if (v.ritual === 'stepUp') return 'Nến xanh: bước tới một bước, về phía tượng';
  if (v.ritual === 'bowHold') return 'Đúng chỗ rồi. Đứng yên chờ mõ gõ, coi chừng nến đổi màu';
  if (v.ritual === 'fireWait') return 'Xem lửa sắp tràn theo lối nào';
  if (v.ritual === 'fireRed') return `Lửa đỏ! Đứng chắn lối ấy, sắp chạm thì giữ ${key('attack')} mở ô`;
  if (v.ritual === 'fireWhite') return `Lửa trắng! Tới lối ấy nhấn ${key('interact')} rải tiền giấy`;
  if (v.ritual === 'jam') return 'Nan ô cháy nóng, ô sập rồi. Rải tiền cản lửa trắng, chờ ô nguội';
  if (v.hush && caseId === 39) return 'Ông ta đang điểm danh. Đừng thưa: đừng đánh, đừng dùng gì';
  if (v.hush) return 'Nó đang hỏi. Đừng đánh, đừng dùng gì, im lặng!';
  if (v.charmed) return `Đang bị mê! Nhấn ${key('capture')} cắn đầu lưỡi cho tỉnh`;
  if (v.ritual === 'place') return `Bế gà tới trước tượng, nhấn ${key('interact')} thả cho nó mổ`;
  if (v.ritual === 'pick') return `Gà rơi rồi. Chạy tới nhấn ${key('interact')} bế lên`;
  if (v.ritual === 'take') return `Sắp phun nọc! Nhấn ${key('interact')} bế gà rồi lùi khỏi vòng đỏ`;
  if (v.ritual === 'guard') return `Gà đang mổ. Canh rắn con, quất bằng ${key('attack')}`;
  if (v.ritual === 'sun') return 'Bưng đất mộ vào vệt nắng';
  if (v.ritual === 'inSun') return 'Giữ yên trong nắng. Vòng đỏ hiện dưới chân thì bước ra ngay';
  if (!progressOf(s, caseId).identified) return 'Chưa nhận diện: đánh được nhưng không thu phục được';
  if (v.lost) return `Nó mất dấu rồi! Quất một roi (${key('attack')}) là nó hở sườn`;
  if (v.drum === 'still') return 'Trống sắp vang! Đứng im, đừng nhúc nhích';
  if (v.drum === 'move') return 'Vang rồi! Tiếng dội sắp nổ dưới chân, chạy khỏi vòng đỏ';
  if (v.snag) return 'Nó đuổi theo! Chạy vòng ra sau cọc gai cho ruột nó vướng lại';
  if (v.bounce) return 'Nó sắp húc dội vách! Tìm chỗ không có vệt đỏ nào đi qua mà đứng';
  if (v.hex) return 'Mặt đang mọc mũi heo! Chạy vào quầng đèn còn sáng gần nhất';
  if (v.twin) return 'Chó điên sắp vồ! Chạy vòng ra nấp sau lưng y tá cho nó cắn nhầm';
  if (v.tar === 'out') return 'Nhựa đen dâng! Chạy vào đảo khô đang sáng';
  if (v.tar === 'in') return 'Đảo khô đang trôi và nhỏ dần, bước theo nó';
  if (v.wrap) return 'Dây mực nối rồi! Chạy đủ một vòng quanh nó, đừng đổi chiều';
  if (v.pills) return `Hỏa đan đang xì khói! Quay về phía nó, ${key('attack')} cho bật ngược lại`;
  if (v.viper) return 'Rắn tai khí! Chạy vòng nhỏ cho nó tự cắn vào mình';
  if (v.drift) return `Tìm quả bóng mặt khóc, ${key('attack')} vỡ nó. Đừng đụng mặt cười`;
  if (v.dive === 'under') return 'Khoan! Nó còn dưới nước, đợi mặt nó trồi lên';
  if (v.dive === 'rise') return `Trồi lên rồi! ${key('attack')} ngay về phía nó`;
  if (v.bloom === 'show') return 'Hoa đang nở báo trước, nhớ lấy thứ tự bốn góc';
  if (v.bloom === 'burst') return 'Hoa sắp nổ đúng thứ tự vừa rồi, rời góc tới lượt';
  if (v.wheel) return 'Gai đang xoay! Chạy cùng chiều với gai quanh tấm bia, đừng đứng yên';
  if (v.kindle) return `Nó tự đốt mình! Xông vào quất cho tắt lửa: giữ ${key('attack')}`;
  if (v.plague) return 'Nó đang thở bệnh khí! Áp sát rồi chạy vòng ra sau lưng nó';
  if (v.thread) return `Chỉ đỏ buộc chân! Đừng chạy, đi thẳng tới nó mà quất: ${key('attack')}`;
  if (v.piped) return 'Nó chui xuống ống nước! Chạy tới giẫm lên miệng cống đang sủi bọt';
  if (v.hidden) return 'Nó lẩn mất rồi. Coi chừng sau lưng';
  if (v.ratio < CAPTURE_RATIO) return `Nó đã yếu. Nhấn ${key('capture')} để thu phục`;
  if (v.exposed && ENEMIES[caseById(caseId).enemy!].armor && ENEMIES[caseById(caseId).enemy!].he !== 'khi-linh') return `${ENEMIES[caseById(caseId).enemy!].whiff ? 'Cổ nó hở rồi' : 'Chất nhờn tan rồi'}! Quất roi liễu: giữ ${key('attack')}`;
  if (v.spikes) return 'Móng đang mọc dưới chân! Cứ đi, đừng đứng lại';
  if (v.ring) return `Bốn bà giống hệt nhau! Bà nào không có bóng là thật, quất bà ấy: ${key('attack')}`;
  if (v.caged) return `Vách bùn đang ép vào! Quất liền tay cho vỡ: giữ ${key('attack')}`;
  if (v.coil) return 'Vòng lửa đang khép! Chạy ra phía con rết chưa đi qua';
  if (v.gale) return 'Gió phệ hồn! Buông phím đánh, quay mặt vào gió mà bước ngược chiều';
  if (v.stone && !v.exposed) return `Da đang hóa đá! Nhấn ${key('dodge')} lộn hai lần cho giũ hết`;
  if (v.hark) return 'Ông ta đang nghe tiếng động! Đừng chạy, đừng đánh, đi nhẹ ra khỏi vòng đỏ';
  if (v.stare) return 'Nó sắp cười! Buông phím đánh, quay lưng bước đi';
  if (v.trace) return 'Đừng đứng lại, dấu chân máu theo sát gót! Đi vòng sát quanh lão cho nó giẫm lên lão';
  if (v.itch) return 'Đang ngứa, vung roi là gãi! Dừng tay, chạy tới vại nước ngải ở mép ruộng';
  if (v.wave) return 'Nó sắp gào! Chạy ra nấp sau cột đá, để cột nằm giữa mình với nó';
  if (v.ripple) return `Vòng chấn động đang lan tới! Tới sát chân thì nhấn ${key('dodge')}`;
  if (v.snipped) return `Nó cắt mất lọn tóc! Đuổi theo quất trúng hai roi: ${key('attack')}`;
  if (v.claim) return v.debt ? `Nó sắp đòi nợ! Quất trúng để trả bớt, còn nợ ${v.debt} thỏi: ${key('attack')}` : 'Nó sắp đòi nợ mà mình không nợ gì. Áp sát, chờ nó đói lả';
  if (v.gold && !v.exposed) return `Vàng vay đấy, đừng giẫm vào! Quất vỡ: ${key('attack')}`;
  if (v.debt && !v.exposed) return `Đang nợ ${v.debt} thỏi vàng! Quất trúng nó để trả bớt: ${key('attack')}`;
  if (v.small && !v.lane) return 'Bị thu nhỏ rồi, roi yếu lắm! Ném gỗ táo sét đánh để phá phép, hoặc chạy vòng chờ lớn lại';
  if (v.lane && caseId === 32) return 'Xe rú ga! Bước ngang ra khỏi vệt đỏ, để nó đâm vào tường';
  if (v.lane && caseId === 40) return 'Sợi chỉ đỏ sắp cắt qua! Bước ngang ra khỏi vệt đỏ';
  if (v.lane && caseId === 45) return 'Nó sắp phóng tóc! Bước ngang ra khỏi vệt đỏ';
  if (v.lane) return 'Nó sắp phóng lưỡi! Bước ngang ra khỏi vệt đỏ';
  if (v.webbed && caseId >= 39) return caseId === 40 ? 'Chân lún trong vũng máu! Bước ra, hoặc đốt nến trắng cho khô' : caseId === 44 ? 'Chân dính bùn! Bước ra, hoặc đốt nến trắng cho khô' : caseId === 45 ? 'Chân ngập nước đen! Bước ra, hoặc đốt nến trắng cho khô' : caseId === 48 ? 'Dịch trứng dính chân! Bước ra, hoặc đốt nến trắng cho khô' : caseId === 51 ? 'Giẫm phải ổ sâu róm! Bước ra, hoặc đốt nến trắng xua đi' : caseId === 57 ? 'Thi khí làm cứng chân! Bước ra, hoặc đốt nến trắng cho tan' : 'Nước dưa dính chân! Bước ra chỗ đất khô';
  if (v.webbed) return `Chân dính tơ rồi! Bước ra, hoặc đốt nến trắng cho cháy sạch`;
  if (v.plates && !v.exposed) return `Còn ${v.plates} khúc xương che người nàng. Quất liền tay cho rụng hết: giữ ${key('attack')}`;
  if (v.mending && !v.exposed) return `Vết thương nó đang khép! Áp sát quất một roi: ${key('attack')}`;
  if (v.broods && !v.exposed) return `${caseId === 34 ? 'Đàn chuột con đang bò' : caseId === 41 ? 'Mấy khuôn mặt cười đang trôi' : caseId === 43 || caseId === 47 ? 'Mấy bóng ma đói đang lần' : 'Đàn gián đang bò'} tới chân! Quay lại quất tan: ${key('attack')}`;
  if (v.front && !v.exposed && caseId === 32) return 'Đầu xe cứng lắm! Vòng ra đuôi xe mà quất';
  if (v.front && !v.exposed) return 'Vảy trước mặt cứng lắm! Vòng ra sau lưng nó mà quất';
  if ((v.burden ?? 0) >= 2 && !v.exposed) return 'Vai nặng trĩu! Né cho nó đánh hụt, nó hở sườn thì quất để trút bớt';
  if (v.exposed && v.burden) return `Nó hở sườn! Quất trúng để trút vai: giữ ${key('attack')}`;
  if (v.exposed) return `Nó đang hở sườn! Quất roi liễu: giữ ${key('attack')}`;
  const ways: string[] = [];
  for (const i of strongItems(caseId)) {
    const slot = s.loadout.items.indexOf(i.id);
    if (slot >= 0 && s.items[i.id] > 0) ways.push(`${(VERB[i.id] ?? 'dùng').toLowerCase()} ${i.name.toLowerCase()} (${key(`item${slot + 1}` as Action)})`);
  }
  const foe = ENEMIES[caseById(caseId).enemy!];
  if (s.talismans['tran-quy'] > 0 && !foe.bareSkin) ways.push(`dán bùa trấn quỷ (${key('nextTalisman')} đổi bùa, dán bằng ${key('talisman')})`);
  if (!ways.length && foe.whiff && foe.armor) return `Da nó cứng như sắt. Né cho nó đánh hụt, cổ hở ra thì quất (${key('attack')})`;
  if (!ways.length) return `Áp sát quất roi liễu (${key('attack')}), né khi vòng đỏ đầy`;
  const text = `${ways.join(' hoặc ')}, rồi quất roi liễu (${key('attack')})`;
  return text[0]!.toUpperCase() + text.slice(1);
}
