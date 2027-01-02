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
};
/** Dáng của tà vật theo chiêu đang ra (từ vụ 63). */
export const MOVE_MODE: Record<string, string> = { 'khoc-vong': 'khoc', 'bat-chuoc': 'guong', 'ken-dua-tang': 'ken', 'nho-toc': 'toc', 'khoi-phan': 'khoi', 'ba-duoi': 'duoi', 'chuong-mau': 'chuong', 'cau-da': 'cau', 'gam-loc': 'gam', 'do-nguoi': 'do', 'phun-doc': 'phun', 'ban-tay-phat': 'tay', 'sap-nong': 'sap', 'trao-ngoc': 'ngoc', 'song-mau': 'song' };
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
};
