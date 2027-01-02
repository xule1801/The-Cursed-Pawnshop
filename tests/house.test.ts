import { describe, expect, test } from 'vitest';
import { dist, type Vec2 } from '../src/core/types';
import { CASES, caseById } from '../src/data/cases';
import { inBox, type Box } from '../src/engine/collision';
import type { World } from '../src/world/kit';
import { Watch } from '../src/core/stealth';
import { createHoangGiac } from '../src/world/hoangGiac';
import { createToGia } from '../src/world/toGia';
import { createChungCu } from '../src/world/chungCu';
import { createTiemDem } from '../src/world/tiemDem';
import { createToGiaLau } from '../src/world/toGiaLau';
import { createDaBaoHien } from '../src/world/daBaoHien';
import { createThienLong } from '../src/world/thienLong';
import { createCanSoBon } from '../src/world/canSoBon';
import { createCongTruong } from '../src/world/congTruong';
import { createSonTrang } from '../src/world/sonTrang';
import { createCanHoKhai } from '../src/world/canHoKhai';
import { createDuongVang } from '../src/world/duongVang';
import { createTraiCho } from '../src/world/traiCho';
import { createKyTucXa } from '../src/world/kyTucXa';
import { createBaiThaMa } from '../src/world/baiThaMa';
import { createHoPhuTien } from '../src/world/hoPhuTien';
import { createBaiAmMieu } from '../src/world/baiAmMieu';
import { createHongNgoc } from '../src/world/hongNgoc';
import { createLinhVanQuan } from '../src/world/linhVanQuan';
import { createHoangMieu } from '../src/world/hoangMieu';
import { createTaySon } from '../src/world/taySon';
import { createLacLong } from '../src/world/lacLong';
import { createTiemXam } from '../src/world/tiemXam';
import { createNhaLaoCan } from '../src/world/nhaLaoCan';
import { createNhaDaiXoa } from '../src/world/nhaDaiXoa';
import { createXuongMay } from '../src/world/xuongMay';
import { createHangVang } from '../src/world/hangVang';
import { createNhaHoLam } from '../src/world/nhaHoLam';
import { createNhaLaoQuan } from '../src/world/nhaLaoQuan';
import { createBaiXe } from '../src/world/baiXe';
import { createLoGach } from '../src/world/loGach';
import { createPhuChuot } from '../src/world/phuChuot';
import { createHangDoi } from '../src/world/hangDoi';
import { createDoiBachDieu } from '../src/world/doiBachDieu';
import { createTiemCatToc } from '../src/world/tiemCatToc';
import { createLangGom } from '../src/world/langGom';
import { createNhaTre } from '../src/world/nhaTre';
import { createHuyetTri } from '../src/world/huyetTri';
import { createNhaHoLieu } from '../src/world/nhaHoLieu';
import { createRuongDua } from '../src/world/ruongDua';
import { createDuongHoangTuyen } from '../src/world/duongHoangTuyen';
import { createDayHoLo } from '../src/world/dayHoLo';
import { createKhachSan } from '../src/world/khachSan';
import { createNhaMieu } from '../src/world/nhaMieu';
import { createThanhGiang } from '../src/world/thanhGiang';
import { createMaoNhiSon } from '../src/world/maoNhiSon';
import { createNhaXac } from '../src/world/nhaXac';
import { createRungChuoi } from '../src/world/rungChuoi';
import { createCongVienTaySon } from '../src/world/congVienTaySon';
import { createHemPhoCo } from '../src/world/hemPhoCo';
import { createTraiHeo } from '../src/world/traiHeo';
import { createThonDauHeo } from '../src/world/thonDauHeo';
import { createPhongKhamThanhSon } from '../src/world/phongKhamThanhSon';
import { createKhuDacBiet } from '../src/world/khuDacBiet';
import { createLinhDuongThaiHa } from '../src/world/linhDuongThaiHa';
import { createLangCuongThi } from '../src/world/langCuongThi';
import { createVachNuiDaLa } from '../src/world/vachNuiDaLa';
import { createMatThatDichDung } from '../src/world/matThatDichDung';
import { createPhoTrongMong } from '../src/world/phoTrongMong';
import { createNgoLanDinh } from '../src/world/ngoLanDinh';
import { createNghiaTrangLongMon } from '../src/world/nghiaTrangLongMon';
import { createLinhDuongGiay } from '../src/world/linhDuongGiay';
import { createHamNgocDung } from '../src/world/hamNgocDung';
import { createMieuHoTien } from '../src/world/mieuHoTien';
import { createPhoDemVictoria } from '../src/world/phoDemVictoria';
import { createDaoRan } from '../src/world/daoRan';
import { createChuaNen } from '../src/world/chuaNen';
import { createThuongXaVai } from '../src/world/thuongXaVai';
import { createPhongLinhQuan } from '../src/world/phongLinhQuan';
import { createSaMacCatLun } from '../src/world/saMacCatLun';
import { createTraiDemSaMac } from '../src/world/traiDemSaMac';
import { createThanhCoVuiCat } from '../src/world/thanhCoVuiCat';
import { createHamTuongCat } from '../src/world/hamTuongCat';
import { createGiengThanhCo } from '../src/world/giengThanhCo';
import { createNhaDongQue } from '../src/world/nhaDongQue';
import { createNhaXuongBanNhac } from '../src/world/nhaXuongBanNhac';
import { createBoSongLieu } from '../src/world/boSongLieu';
import { createThuyenGiuaDong } from '../src/world/thuyenGiuaDong';
import { createDaySongDen } from '../src/world/daySongDen';
import { createKhoangTauDam } from '../src/world/khoangTauDam';
import { createKieuHoaDuoiNuoc } from '../src/world/kieuHoaDuoiNuoc';
import { createPhuHaBa } from '../src/world/phuHaBa';
import { createTangMuoiMot } from '../src/world/tangMuoiMot';
import { createNhaThueVeVang } from '../src/world/nhaThueVeVang';
import { createPhongMuaTanTai } from '../src/world/phongMuaTanTai';
import { createNhaThiDau } from '../src/world/nhaThiDau';
import { createHoHanhHinh } from '../src/world/hoHanhHinh';
import { createNgoOcVit } from '../src/world/ngoOcVit';
import { createSanCuaSon } from '../src/world/sanCuaSon';
import { createPhongLo } from '../src/world/phongLo';
import { createNhaBunHoLo } from '../src/world/nhaBunHoLo';
import { createHanhLangHi } from '../src/world/hanhLangHi';
import { createChinhThanhDuong } from '../src/world/chinhThanhDuong';
import { createMatThatChu } from '../src/world/matThatChu';
import { createTraiBoDaoTiem } from '../src/world/traiBoDaoTiem';
import { createQuanMatChuoc } from '../src/world/quanMatChuoc';
import { createSongBacNgam } from '../src/world/songBacNgam';
import { createHangNhenDa } from '../src/world/hangNhenDa';
import { SNARE_REACH } from '../src/core/snareRitual';
import { FACE_REACH } from '../src/core/facesRitual';
import { TOW_REACH } from '../src/core/towRitual';
import { LAMP_REACH as GLOW_REACH } from '../src/core/lampRitual';
import { PAIR_REACH } from '../src/core/pairRitual';
import { LIAR_REACH } from '../src/core/liarRitual';
import { LID_REACH } from '../src/core/lidRitual';
import { MOON_REACH } from '../src/core/moonRitual';
import { KNOCK_REACH } from '../src/core/knockRitual';
import { PEEK_REACH } from '../src/core/peekRitual';
import { HEX_LIGHT, SNAG_POST } from '../src/core/combat';
import { CART_REACH, GHOST_REACH } from '../src/core/grainRitual';
import { HOLE_REACH as WORM_REACH } from '../src/core/sprayRitual';
import { BASE_REACH, STONE_REACH } from '../src/core/towerRitual';
import { ASH_MAX, URN_REACH } from '../src/core/ashRitual';
import { GOAL_REACH, JAR_R } from '../src/core/rollRitual';
import { ROPE_REACH } from '../src/core/marbleRitual';
import { TRUNK_REACH } from '../src/core/trunkRitual';
import { ROOT_LEN, ROOT_REACH } from '../src/core/rootRitual';
import { GLASS_REACH } from '../src/core/glassRitual';
import { LID_REACH2, PIG_REACH } from '../src/core/weighRitual';
import { CHAIR_REACH } from '../src/core/fogRitual';
import { KILN_REACH, WOOD_REACH } from '../src/core/kilnRitual';
import { CAGE_REACH, PANEL_REACH } from '../src/core/jarRitual';
import { REVEAL, SEAL_REACH } from '../src/core/smokeRitual';
import { PEG_REACH } from '../src/core/knotRitual';
import { HOLE_REACH, LAMP_REACH } from '../src/core/holeRitual';
import { FIRE_REACH, JAR_REACH } from '../src/core/feedRitual';
import { SOUL_REACH } from '../src/core/bindRitual';
import { LEAVE, PLINTH_REACH } from '../src/core/tradeRitual';
import { RULER_REACH } from '../src/core/rulerRitual';
import { BREATH_WARN, PILLAR_REACH } from '../src/core/wyrmRitual';
import { THROW_RANGE, VAT_REACH } from '../src/core/waterRitual';
import { COMES_IN, MARK_REACH } from '../src/core/wellRitual';
import { createShop } from '../src/world/shop';
import { createTaDaoHouse } from '../src/world/taDaoHouse';

const R = 0.35;
const CELL = 0.25;

function blocked(p: Vec2, walls: Box[], r = R): boolean {
  return walls.some((w) => {
    const dx = p.x - Math.min(w.maxX, Math.max(w.minX, p.x));
    const dz = p.z - Math.min(w.maxZ, Math.max(w.minZ, p.z));
    return Math.hypot(dx, dz) < r;
  });
}

function reachable(w: World): Vec2[] {
  const key = (i: number, j: number) => `${i},${j}`;
  const seen = new Set([key(0, 0)]);
  const queue: [number, number][] = [[0, 0]];
  const out: Vec2[] = [];
  while (queue.length && seen.size < 20000) {
    const [i, j] = queue.pop()!;
    out.push({ x: w.spawn.x + i * CELL, z: w.spawn.z + j * CELL });
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const k = key(i + a, j + b);
      const p = { x: w.spawn.x + (i + a) * CELL, z: w.spawn.z + (j + b) * CELL };
      if (seen.has(k) || blocked(p, w.walls)) continue;
      seen.add(k);
      queue.push([i + a, j + b]);
    }
  }
  return out;
}

/** Nghi thức của các vụ từ 63, đúng thứ tự vụ. */
const RITES = ['tears', 'sew', 'eyes', 'quarrel', 'mice', 'turtle', 'statues', 'dome', 'flame', 'heart', 'dowse', 'nine', 'pegs', 'drive', 'hours', 'tug', 'arrows', 'ashes', 'capstan', 'sneak', 'knots', 'wine', 'knock', 'swarm', 'mirrors', 'cage', 'elements', 'alley', 'sleeper', 'furnace', 'carve', 'douse', 'charms', 'ink', 'blades', 'table', 'net', 'silk'] as const;
for (const [name, make, far] of [['tiệm', createShop, 10], ['nhà Tạ Dao', createTaDaoHouse, 10], ['thôn Hoàng Giác', createHoangGiac, 21], ['biệt thự họ Tô', createToGia, 10], ['lầu trên nhà họ Tô', createToGiaLau, 10], ['chung cư', createChungCu, 10], ['tiệm nửa đêm', createTiemDem, 12.5], ['Đa Bảo Hiên', createDaBaoHien, 12.5], ['nhà đấu giá', createThienLong, 10], ['căn số bốn', createCanSoBon, 10], ['hố móng', () => createCongTruong(false), 12.5], ['hố ngập máu', () => createCongTruong(true), 12.5], ['Vọng Nguyệt Sơn Trang', createSonTrang, 12.5], ['căn hộ Phan Lâm Khải', createCanHoKhai, 12.5], ['đường vắng ven sông', createDuongVang, 12.5], ['trại chó', createTraiCho, 12.5], ['ký túc xá cũ', createKyTucXa, 12.5], ['bãi tha ma', createBaiThaMa, 12.5], ['Hồ Phủ Tiên', createHoPhuTien, 12.5], ['khu tập thể', createNhaDaiXoa, 10], ['xưởng may', createXuongMay, 10], ['hang vàng', createHangVang, 10], ['nhà họ Lâm', createNhaHoLam, 10], ['nhà lão Quan', createNhaLaoQuan, 10], ['bãi xe', createBaiXe, 13], ['lò gạch', createLoGach, 10], ['phủ chuột', createPhuChuot, 10], ['hang dơi', createHangDoi, 12.5], ['đồi Bách Điểu', createDoiBachDieu, 12.5], ['tiệm cắt tóc cũ', createTiemCatToc, 12.5], ['làng gốm', createLangGom, 12.5], ['nhà trẻ', createNhaTre, 12.5], ['sân thượng', createHuyetTri, 12.5], ['nhà họ Liễu', createNhaHoLieu, 12.5], ['ruộng dưa', createRuongDua, 12.5], ['đường Hoàng Tuyền', createDuongHoangTuyen, 12.5], ['đáy Hồ Lô', createDayHoLo, 12.5], ['khách sạn', createKhachSan, 12.5], ['nhà họ Miêu', createNhaMieu, 12.5], ['thôn Thanh Giang', createThanhGiang, 12.5], ['rừng Mạo Nhi Sơn', createMaoNhiSon, 12.5], ['nhà xác', createNhaXac, 12.5], ['vườn chuối', createRungChuoi, 12.5], ['công viên Tây Sơn', createCongVienTaySon, 12.5], ['hẻm phố cổ', createHemPhoCo, 12.5], ['trại heo', createTraiHeo, 12.5], ['thôn Đầu Heo', createThonDauHeo, 12.5], ['phòng khám Thanh Sơn', createPhongKhamThanhSon, 12.5], ['khu đặc biệt', createKhuDacBiet, 12.5], ['linh đường Thái Hà', createLinhDuongThaiHa, 12.5], ['làng cương thi', createLangCuongThi, 12.5], ['vách núi', createVachNuiDaLa, 12.5], ['mật thất dịch dung', createMatThatDichDung, 12.5], ['phố trong mộng', createPhoTrongMong, 12.5], ['ngõ Lan Đình', createNgoLanDinh, 12.5], ['nghĩa trang Long Môn', createNghiaTrangLongMon, 12.5], ['linh đường giấy', createLinhDuongGiay, 12.5], ['hầm Ngọc Dung', createHamNgocDung, 12.5], ['miếu hồ tiên', createMieuHoTien, 12.5], ['phố đêm Victoria', createPhoDemVictoria, 12.5], ['đảo rắn', createDaoRan, 12.5], ['chùa nến', createChuaNen, 12.5], ['thương xá vải', createThuongXaVai, 12.5], ['phòng linh quan', createPhongLinhQuan, 12.5], ['sa mạc cát lún', createSaMacCatLun, 12.5], ['trại đêm sa mạc', createTraiDemSaMac, 12.5], ['thành cổ vùi cát', createThanhCoVuiCat, 12.5], ['hầm tượng cát', createHamTuongCat, 12.5], ['giếng thành cổ', createGiengThanhCo, 12.5], ['nhà đồng quê', createNhaDongQue, 12.5], ['nhà xưởng ban nhạc', createNhaXuongBanNhac, 12.5]] as const) {
  test(`${name}: đi được từ cửa tới mọi điểm tương tác, không lọt ra ngoài`, () => {
    const w = make();
    expect(blocked(w.spawn, w.walls)).toBe(false);
    const cells = reachable(w);
    for (const it of w.interactables) {
      expect(cells.some((c) => dist(c, it.pos) <= it.radius), it.id).toBe(true);
    }
    expect(cells.every((c) => Math.abs(c.x) < Math.min(far, 13) && Math.abs(c.z) < far)).toBe(true);
  });
}

describe('nhà Tạ Dao', () => {
  test('đủ 5 manh mối, id trùng dữ liệu vụ 1', () => {
    const ids = createTaDaoHouse().interactables.map((i) => i.id);
    for (const c of caseById(1).clues) expect(ids).toContain(c.id);
  });
  test('3 đèn nằm trong arena, đi tới được và cách nhau từ 3 m', () => {
    const w = createTaDaoHouse();
    const cells = reachable(w);
    expect(w.lamps).toHaveLength(3);
    w.lamps.forEach((l, i) => {
      expect(inBox(l, w.arena)).toBe(true);
      expect(cells.some((c) => dist(c, l) <= 1.4)).toBe(true);
      w.lamps.slice(i + 1).forEach((m) => expect(dist(l, m)).toBeGreaterThanOrEqual(3));
    });
  });
  test('đóng cửa phòng ngủ thì không ra được', () => {
    const w = createTaDaoHouse();
    const inside = { ...w, spawn: { x: 0, z: -3 }, walls: [...w.walls, w.door] };
    expect(reachable(inside).every((c) => inBox(c, w.arena, 0.3))).toBe(true);
  });
});

describe('thôn Hoàng Giác', () => {
  const w = createHoangGiac();
  const cells = reachable(w);
  test('đủ manh mối, chỗ lấy dầu và mộ đá trùng dữ liệu vụ 2', () => {
    const ids = w.interactables.map((i) => i.id);
    const c = caseById(2);
    for (const id of [...c.clues.map((x) => x.id), c.key!.spot, c.summon.spot]) expect(ids).toContain(id);
  });
  test('đóng cửa âm trạch thì không ra được', () => {
    const inside = { ...w, spawn: w.fightStart, walls: [...w.walls, w.door] };
    expect(reachable(inside).every((c) => inBox(c, w.arena, 0.3))).toBe(true);
  });
  test('vệt nắng luôn đi tới được', () => {
    const { center: c, spread: s } = w.sun!;
    for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) {
      const p = { x: c.x + s.x * i, z: c.z + s.z * j };
      expect(inBox(p, w.arena)).toBe(true);
      expect(cells.some((q) => dist(p, q) < 0.4)).toBe(true);
    }
  });
  test('đường tuần tra không xuyên tường, người mới vào không bị thấy ngay', () => {
    for (const { route } of w.patrols) route.forEach((a, i) => {
      const b = route[(i + 1) % route.length]!;
      const n = Math.ceil(dist(a, b) / 0.2);
      for (let k = 0; k <= n; k++) expect(blocked({ x: a.x + ((b.x - a.x) * k) / n, z: a.z + ((b.z - a.z) * k) / n }, w.walls), `${a.x},${a.z}`).toBe(false);
      expect(dist(a, w.spawn)).toBeGreaterThan(5.5);
    });
  });
});

describe('biệt thự họ Tô', () => {
  const w = createToGia();
  test('đủ manh mối, lồng gà và tượng trùng dữ liệu vụ 3; ai cũng nói chuyện được', () => {
    const ids = w.interactables.map((i) => i.id);
    const c = caseById(3);
    for (const id of [...c.clues.map((x) => x.id), c.key!.spot, c.summon.spot, ...w.people.map((p) => p.id)]) expect(ids).toContain(id);
  });
  const inside = reachable({ ...w, spawn: w.fightStart, walls: [...w.walls, w.door] });
  test('đóng cửa Phật đường thì không ra được', () => {
    expect(inside.every((c) => inBox(c, w.arena, 0.3))).toBe(true);
  });
  test('mọi chỗ gà rơi, rắn bò và người bị mê đứng đều tới được', () => {
    const { front, spread } = w.statue!;
    expect(inside.some((c) => dist(c, front) < 0.5)).toBe(true);
    for (const i of [-1, -0.5, 0, 0.5, 1]) for (const j of [0.45, 0.7, 1]) {
      const p = { x: front.x + spread.x * i, z: front.z + spread.z * j };
      expect(inside.some((c) => dist(c, p) < 0.6), JSON.stringify(p)).toBe(true);
    }
    for (const p of w.people) if (p.thrall) expect(blocked(p.thrall, w.walls)).toBe(false);
  });
});

for (const [id, make] of [[4, createToGiaLau], [5, createChungCu], [6, createTiemDem], [7, createDaBaoHien], [8, createThienLong], [9, createCanSoBon], [10, () => createCongTruong(false)], [11, () => createCongTruong(true)], [12, createSonTrang], [13, createCanHoKhai], [14, createDuongVang], [15, createTraiCho], [16, createKyTucXa], [17, createBaiThaMa], [18, createHoPhuTien], [19, createBaiAmMieu], [20, createHongNgoc], [21, createLinhVanQuan], [22, createHoangMieu], [23, createTaySon], [24, createLacLong], [25, createTiemXam], [26, createNhaLaoCan], [27, createNhaDaiXoa], [28, createXuongMay], [29, createHangVang], [30, createNhaHoLam], [31, createNhaLaoQuan], [32, createBaiXe], [33, createLoGach], [34, createPhuChuot], [35, createHangDoi], [36, createDoiBachDieu], [37, createTiemCatToc], [38, createLangGom], [39, createNhaTre], [40, createHuyetTri], [41, createNhaHoLieu], [42, createRuongDua], [43, createDuongHoangTuyen], [44, createDayHoLo], [45, createKhachSan], [46, createNhaMieu], [47, createThanhGiang], [48, createMaoNhiSon], [49, createNhaXac], [50, createRungChuoi], [51, createCongVienTaySon], [52, createHemPhoCo], [53, createTraiHeo], [54, createThonDauHeo], [55, createPhongKhamThanhSon], [56, createKhuDacBiet], [57, createLinhDuongThaiHa], [58, createLangCuongThi], [59, createVachNuiDaLa], [60, createMatThatDichDung], [61, createPhoTrongMong], [62, createNgoLanDinh], [63, createNghiaTrangLongMon], [64, createLinhDuongGiay], [65, createHamNgocDung], [66, createMieuHoTien], [67, createPhoDemVictoria], [68, createDaoRan], [69, createChuaNen], [70, createThuongXaVai], [71, createPhongLinhQuan], [72, createSaMacCatLun], [73, createTraiDemSaMac], [74, createThanhCoVuiCat], [75, createHamTuongCat], [76, createGiengThanhCo], [77, createNhaDongQue], [78, createNhaXuongBanNhac], [79, createBoSongLieu], [80, createThuyenGiuaDong], [81, createDaySongDen], [82, createKhoangTauDam], [83, createKieuHoaDuoiNuoc], [84, createPhuHaBa], [85, createTangMuoiMot], [86, createNhaThueVeVang], [87, createPhongMuaTanTai], [88, createNhaThiDau], [89, createHoHanhHinh], [90, createNgoOcVit], [91, createSanCuaSon], [92, createPhongLo], [93, createNhaBunHoLo], [94, createHanhLangHi], [95, createChinhThanhDuong], [96, createMatThatChu], [97, createTraiBoDaoTiem], [98, createQuanMatChuoc], [99, createSongBacNgam], [100, createHangNhenDa]] as const) describe(`cảnh vụ ${id}`, () => {
  const w = make();
  const inside = reachable({ ...w, spawn: w.fightStart, walls: [...w.walls, w.door] });
  const near = (p: Vec2, r: number) => inside.some((c) => dist(c, p) <= r);
  test('đủ manh mối, món mấu chốt, chỗ gọi tà vật; ai đứng đó cũng nói chuyện được', () => {
    const ids = w.interactables.map((i) => i.id);
    const c = caseById(id);
    const people = w.people.filter((p) => !p.thrall && !p.extra).map((p) => p.id);
    for (const x of [...c.clues.map((q) => q.id), c.key!.spot, c.summon.spot, 'cua-ra', ...people]) expect(ids).toContain(x);
    expect(ids.length).toBe(new Set(ids).size);
  });
  test('hình khối nào cũng có tọa độ hợp lệ', () => {
    const bad: string[] = [];
    w.scene.traverse((o) => {
      const g = (o as { geometry?: { attributes: { position?: { array: ArrayLike<number> } } } }).geometry?.attributes.position?.array;
      if (g && Array.from(g).some((v) => !Number.isFinite(v))) bad.push(`${o.type} ${g.length}`);
    });
    expect(bad).toEqual([]);
  });
  test('đóng cửa thì không ra được, chỗ bắt đầu không kẹt trong đồ đạc', () => {
    expect(blocked(w.fightStart, w.walls)).toBe(false);
    expect(inside.length).toBeGreaterThan(200);
    expect(inside.every((c) => inBox(c, w.arena, 0.3))).toBe(true);
  });
  test('mọi chỗ của nghi thức đều tới được', () => {
    for (const s of w.hunt?.spots ?? []) expect(near(s, 0.6), JSON.stringify(s)).toBe(true);
    if (w.herd) {
      expect(near(w.herd.urn, 0.75)).toBe(true);
      const { body, box } = w.herd;
      expect(near({ x: body.x, z: body.z }, 0.5)).toBe(true);
      for (const x of [box.minX, box.maxX]) for (const z of [box.minZ, box.maxZ]) expect(near({ x, z }, 1.5), `${x},${z}`).toBe(true);
    }
    for (const p of w.blade?.mirrors ?? []) expect(near(p, 1.2), JSON.stringify(p)).toBe(true);
    if (w.souls) {
      for (const p of w.souls.candles) expect(near(p, 1), JSON.stringify(p)).toBe(true);
      const { box } = w.souls;
      for (const x of [box.minX, box.maxX]) for (const z of [box.minZ, box.maxZ]) expect(near({ x, z }, 1.4), `${x},${z}`).toBe(true);
      for (const p of w.papers!) expect(blocked(p, w.walls)).toBe(false);
    }
    if (w.head) {
      for (const p of w.head.exits) expect(near(p, 1), JSON.stringify(p)).toBe(true);
      const { box } = w.head;
      for (const x of [box.minX, box.maxX]) for (const z of [box.minZ, box.maxZ]) expect(near({ x, z }, 1.4), `${x},${z}`).toBe(true);
    }
    if (w.nails) {
      const { coffin, posts } = w.nails;
      for (let a = 0; a < 6.28; a += 0.5) expect(near({ x: coffin.x + Math.sin(a) * 1.5, z: coffin.z + Math.cos(a) * 1.5 }, 0.3), `vòng quanh quan tài ${a}`).toBe(true);
      for (const p of posts) { expect(near(p, 1.3), JSON.stringify(p)).toBe(true); expect(dist(p, coffin)).toBeGreaterThan(3.5); }
    }
    if (w.tide) {
      expect(w.tide.stones).toHaveLength(4);
      for (const p of w.tide.stones) expect(near(p, 1), JSON.stringify(p)).toBe(true);
      const { box } = w.tide;
      for (let x = box.minX; x <= box.maxX; x += 0.8) for (let z = box.minZ; z <= box.maxZ; z += 0.8) expect(near({ x, z }, 1), `${x},${z}`).toBe(true);
    }
    if (w.salt) {
      expect(w.salt.spots).toHaveLength(6);
      for (const p of w.salt.spots) expect(near(p, 0.8), JSON.stringify(p)).toBe(true);
    }
    if (w.calls) {
      const { devices, door } = w.calls;
      expect(devices).toHaveLength(4);
      for (const p of devices) expect(near(p, 0.9), JSON.stringify(p)).toBe(true);
      devices.forEach((p, i) => devices.slice(i + 1).forEach((q) => expect(dist(p, q)).toBeGreaterThan(3.2)));
      expect(near(door, 0.8)).toBe(true);
    }
    if (w.skin) {
      const { victim, holes, river } = w.skin;
      expect(holes.length).toBeGreaterThanOrEqual(3);
      expect(near(river, 0.9)).toBe(true);
      // Dọc cánh tay da phải có chỗ đứng mà chụp
      for (const h of holes) {
        expect(dist(h, victim)).toBeGreaterThan(3);
        for (const k of [0.35, 0.6, 0.85]) expect(near({ x: h.x + (victim.x - h.x) * k, z: h.z + (victim.z - h.z) * k }, 0.9), `${JSON.stringify(h)} ${k}`).toBe(true);
      }
    }
    if (w.pack) {
      const { cages, center, box } = w.pack;
      expect(cages).toHaveLength(4);
      for (const p of cages) { expect(near(p, 0.8), JSON.stringify(p)).toBe(true); expect(dist(p, center)).toBeGreaterThan(2.5); }
      for (let a = 0; a < 6.28; a += 0.4) expect(near({ x: center.x + Math.sin(a) * 1.4, z: center.z + Math.cos(a) * 1.4 }, 0.3), `vòng quanh con đầu đàn ${a}`).toBe(true);
      expect(box.minX).toBeGreaterThanOrEqual(w.arena.minX);
      expect(box.maxZ).toBeLessThanOrEqual(w.arena.maxZ);
    }
    if (w.hair) {
      const { strands, center } = w.hair;
      expect(strands).toHaveLength(8);
      for (const p of strands) { expect(near(p, 0.8), JSON.stringify(p)).toBe(true); expect(dist(p, center)).toBeGreaterThan(2.4); }
      strands.forEach((p, i) => strands.slice(i + 1).forEach((q) => expect(dist(p, q)).toBeGreaterThan(1.6)));
      expect(near(center, 1)).toBe(true);
    }
    if (w.dice) {
      const { table, mats } = w.dice;
      expect(mats).toHaveLength(3);
      for (const p of mats) { expect(near(p, 0.15), JSON.stringify(p)).toBe(true); expect(dist(p, table)).toBeLessThan(3); }
      expect(dist(mats[0]!, mats[1]!)).toBeGreaterThan(1.1);
      // Ô thứ mấy thì bát thứ mấy, xếp từ trái sang phải
      expect(mats[0]!.x).toBeLessThan(mats[1]!.x);
      expect(mats[1]!.x).toBeLessThan(mats[2]!.x);
    }
    if (w.fish) {
      const { shore, landing } = w.fish;
      expect(near(landing, 0.7)).toBe(true);
      // Hai bên bến đủ rộng để ghì ngược hướng, đủ sâu để lùi khỏi sóng
      for (const x of [-2.6, -1.4, 0, 1.4, 2.6]) for (const z of [-0.6, 0.6, 1.6]) expect(near({ x: shore.x + x, z: shore.z + z }, 0.4), `${x},${z}`).toBe(true);
    }
    if (w.bow) {
      const { front, statue } = w.bow;
      // Suốt dải chiếu, tới sát giới hạn lệch của nghi thức, bước đâu cũng không vướng
      for (let z = -1.6; z <= 1.6; z += 0.2) for (const x of [-0.5, 0, 0.5]) expect(near({ x: front.x + x, z: front.z + z }, 0.25), `${x},${z}`).toBe(true);
      expect(statue.x).toBe(front.x);
      expect(statue.z).toBeLessThan(front.z - 2.4);
    }
    if (w.vigil) {
      const { lanes } = w.vigil;
      expect(lanes).toHaveLength(4);
      lanes.forEach((p, i) => {
        expect(near(p, 0.2), JSON.stringify(p)).toBe(true);
        if (i) { expect(p.x - lanes[i - 1]!.x).toBeGreaterThan(1.95); expect(p.z).toBe(lanes[0]!.z); }
      });
      // Chạy ngang giữa các lối không vướng bàn ghế
      for (let x = lanes[0]!.x; x <= lanes[3]!.x; x += 0.25) expect(near({ x, z: lanes[0]!.z }, 0.25), `${x}`).toBe(true);
      for (const p of w.papers!) expect(blocked(p, w.walls)).toBe(false);
      // Sau lưng dãy bàn tiệc không có khe để lùi vào rồi kẹt lại lúc lửa tới
      const behind: string[] = [];
      for (const s of [-1, 1]) for (let x = 5.3; x <= 5.7; x += 0.02) for (let z = -7.8; z <= -1.6; z += 0.02) if (!blocked({ x: s * x, z }, w.walls, 0.32)) behind.push(`${(s * x).toFixed(2)},${z.toFixed(2)}`);
      expect(behind).toEqual([]);
    }
    if (w.ember) {
      const { fire, tub, starts } = w.ember;
      expect(near(fire, 0.6)).toBe(true);
      expect(near(tub, 0.6)).toBe(true);
      expect(starts.length).toBeGreaterThanOrEqual(3);
      // Suốt đường khối thịt bò về bể đều có chỗ đứng mà cắt, và phải bò đủ lâu
      for (const s of starts) {
        expect(dist(s, tub)).toBeGreaterThan(4);
        for (let k = 0; k <= 1; k += 0.1) expect(near({ x: s.x + (tub.x - s.x) * k, z: s.z + (tub.z - s.z) * k }, 0.5), `${JSON.stringify(s)} ${k}`).toBe(true);
      }
    }
    if (w.shoes) {
      const { box, lock } = w.shoes;
      for (let x = box.minX; x <= box.maxX; x += 0.4) for (let z = box.minZ; z <= box.maxZ; z += 0.4) expect(near({ x, z }, 0.4), `${x},${z}`).toBe(true);
      expect(near(lock, 0.5)).toBe(true);
    }
    if (w.well) {
      const { center, marks, names } = w.well;
      expect(marks).toHaveLength(4);
      expect(new Set(names).size).toBe(4);
      for (let a = 0; a < 6.28; a += 0.4) expect(near({ x: center.x + Math.sin(a) * 1.5, z: center.z + Math.cos(a) * 1.5 }, 0.3), `vòng quanh giếng ${a}`).toBe(true);
      for (const p of marks) {
        expect(near(p, 0.4), JSON.stringify(p)).toBe(true);
        expect(blocked(p, w.walls)).toBe(false);
        // Đi bộ từ giếng tới mốc phải kịp trước khi dây bị cắt
        expect((dist(p, center) - MARK_REACH) / 3).toBeLessThan(COMES_IN - 1);
      }
      marks.forEach((p, i) => marks.slice(i + 1).forEach((q) => expect(dist(p, q)).toBeGreaterThan(2 * MARK_REACH)));
    }
    if (w.wyrm) {
      const { cracks, pillars, horn } = w.wyrm;
      expect(cracks).toHaveLength(5);
      expect(near(horn, 1)).toBe(true);
      for (const p of pillars) expect(near(p, PILLAR_REACH - 0.2), JSON.stringify(p)).toBe(true);
      for (const p of cracks) {
        expect(near(p, 0.6), JSON.stringify(p)).toBe(true);
        // Từ khe nào cũng đi bộ kịp tới một cây cột trước khi nó hít
        expect((Math.min(...pillars.map((q) => dist(p, q))) - PILLAR_REACH) / 3, JSON.stringify(p)).toBeLessThan(BREATH_WARN - 0.3);
        // và khe không nằm sẵn trong chỗ nấp, nếu không thì chẳng phải chọn gì
        for (const q of pillars) expect(dist(p, q)).toBeGreaterThan(PILLAR_REACH);
      }
      cracks.forEach((p, i) => cracks.slice(i + 1).forEach((q) => expect(dist(p, q)).toBeGreaterThan(2.4)));
    }
    if (w.ink) {
      expect(w.ink.strokes).toHaveLength(5);
      for (const s of w.ink.strokes) for (let i = 1; i < s.length; i++) for (let k = 0; k <= 1; k += 0.1) {
        const p = { x: s[i - 1]!.x + (s[i]!.x - s[i - 1]!.x) * k, z: s[i - 1]!.z + (s[i]!.z - s[i - 1]!.z) * k };
        expect(blocked(p, w.walls), JSON.stringify(p)).toBe(false);
        expect(near(p, 0.4), JSON.stringify(p)).toBe(true);
      }
      w.ink.strokes.forEach((s, i) => w.ink!.strokes.slice(i + 1).forEach((q) => expect(dist(s[0]!, q[0]!)).toBeGreaterThan(1.7)));
    }
    if (w.ladle) {
      const { track, vats, ward } = w.ladle;
      expect(near(ward, 1)).toBe(true);
      expect(vats.length).toBeGreaterThanOrEqual(2);
      for (const p of vats) expect(near(p, VAT_REACH - 0.2), JSON.stringify(p)).toBe(true);
      track.forEach((a, i) => { const b = track[(i + 1) % track.length]!; for (let k = 0; k < 1; k += 0.1) { const p = { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k }; expect(inBox(p, w.arena)).toBe(true); expect(inside.some((c) => Math.abs(dist(c, p) - THROW_RANGE) < 0.3), JSON.stringify(p)).toBe(true); } });
    }
    const line = (a: Vec2, b: Vec2, stop = 0) => { const n = Math.ceil(dist(a, b) / 0.25); for (let i = 0; i <= n; i++) { const p = { x: a.x + ((b.x - a.x) * i) / n, z: a.z + ((b.z - a.z) * i) / n }; if (dist(p, b) < stop) return; expect(blocked(p, w.walls, 0.2), JSON.stringify(p)).toBe(false); expect(near(p, 1), JSON.stringify(p)).toBe(true); } };
    if (w.feed) {
      const { bucket, tank, fire } = w.feed;
      expect(near(tank, JAR_REACH - 0.6)).toBe(true); expect(near(fire, FIRE_REACH - 0.4)).toBe(true);
      expect(dist(bucket, tank)).toBeGreaterThan(6.5); expect(dist(fire, tank)).toBeGreaterThan(3.5);
      line(bucket, tank, 0.9);
    }
    if (w.bind) {
      const { center } = w.bind;
      expect(near(center, SOUL_REACH - 0.6)).toBe(true);
      for (const r of [2, 2.8, 3.7]) for (let a = 0; a < 6.28; a += 0.2) expect(blocked({ x: center.x + Math.sin(a) * r, z: center.z + Math.cos(a) * r }, w.walls), `vòng ${r} góc ${a}`).toBe(false);
    }
    if (w.trade) {
      expect(near(w.trade.plinth, PLINTH_REACH - 0.5)).toBe(true);
      expect(inside.filter((c) => dist(c, w.trade!.plinth) > LEAVE + 1).length).toBeGreaterThan(80);
    }
    if (w.ruler) {
      const { doors, ward, master } = w.ruler;
      expect(doors).toHaveLength(4);
      for (const d of doors) { expect(dist(d, ward)).toBeGreaterThan(4.5); line(d, ward, 0.6); }
      expect(near(master, RULER_REACH - 0.6)).toBe(true); expect(dist(master, ward)).toBeGreaterThan(2);
    }
    if (w.jar) {
      const { panels, cracks, cage } = w.jar;
      expect(panels).toHaveLength(5); expect(cracks).toHaveLength(4);
      for (const p of panels) expect(near(p, PANEL_REACH - 0.6), JSON.stringify(p)).toBe(true);
      panels.forEach((p, i) => panels.slice(i + 1).forEach((q) => expect(dist(p, q)).toBeGreaterThan(1.5)));
      for (const c of cracks) { expect(near(c, 0.7), JSON.stringify(c)).toBe(true); for (const p of panels) line(p, c, 0.5); }
      expect(near(cage, CAGE_REACH - 0.6)).toBe(true);
    }
    if (w.smoke) {
      expect(near(w.smoke.center, SEAL_REACH - 0.8)).toBe(true);
      expect(w.smoke.gates.length).toBeGreaterThanOrEqual(5);
      for (const g of w.smoke.gates) { expect(dist(g, w.smoke.center)).toBeGreaterThan(REVEAL + 1); line(g, w.smoke.center, 0.6); }
    }
    if (w.knots) {
      expect(w.knots.pegs).toHaveLength(6);
      for (const p of w.knots.pegs) expect(near(p, PEG_REACH - 0.6), JSON.stringify(p)).toBe(true);
      w.knots.pegs.forEach((p, i) => w.knots!.pegs.slice(i + 1).forEach((q) => expect(dist(p, q)).toBeGreaterThan(2.6)));
    }
    if (w.glass) {
      expect(w.glass.perches).toHaveLength(5);
      for (const p of w.glass.perches) expect(near(p, GLASS_REACH - 1.2), JSON.stringify(p)).toBe(true);
      w.glass.perches.forEach((p, i) => w.glass!.perches.slice(i + 1).forEach((q) => expect(dist(p, q)).toBeGreaterThan(3)));
      // Cột nào cũng phải đứng nấp được từ phía cỗ quan tài và từ giữa hang
      expect(w.cover!.length).toBeGreaterThanOrEqual(4);
      for (const c of w.cover!) for (const from of [w.enemySpawn, { x: 0, z: -5 }]) { const d = dist(c, from); expect(near({ x: c.x + ((c.x - from.x) / d) * 1.3, z: c.z + ((c.z - from.z) / d) * 1.3 }, 0.5), JSON.stringify([c, from])).toBe(true); }
    }
    if (w.marbles) {
      const { buckets, from, box } = w.marbles;
      expect(buckets).toHaveLength(3); expect(near(from, 0.3)).toBe(true);
      for (const p of buckets) { expect(near(p, 0.3), JSON.stringify(p)).toBe(true); expect(near(p, ROPE_REACH - 3)).toBe(true); for (const q of [from, ...buckets]) if (q !== p) line(q, p, 0.1); }
      // Viện trưởng đi thẳng tới mọi tiếng động nên giữa phòng không được có đồ chắn
      for (let x = box.minX; x <= box.maxX; x += 0.8) for (let z = box.minZ; z <= box.maxZ; z += 0.8) expect(near({ x, z }, 0.6), `${x},${z}`).toBe(true);
    }
    if (w.trail) {
      expect(w.trail.eyes).toHaveLength(5);
      for (const p of w.trail.eyes) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) expect(near({ x: p.x + dx, z: p.z + dz }, 0.3), JSON.stringify(p)).toBe(true);
      for (const p of w.trail.eyes) expect(near(p, 0.3)).toBe(true);
      w.trail.eyes.forEach((p, i) => w.trail!.eyes.slice(i + 1).forEach((q) => expect(dist(p, q)).toBeGreaterThan(2.4)));
    }
    if (w.trunks) {
      const { chests, center } = w.trunks;
      expect(chests).toHaveLength(7);
      for (const p of chests) expect(near(p, TRUNK_REACH - 0.35), JSON.stringify(p)).toBe(true);
      chests.forEach((p, i) => chests.slice(i + 1).forEach((q) => expect(dist(p, q)).toBeGreaterThan(2)));
      for (let a = 0; a < 6.28; a += 0.5) expect(near({ x: center.x + Math.sin(a) * 1.5, z: center.z + Math.cos(a) * 1.5 }, 0.3)).toBe(true);
    }
    if (w.roots) {
      expect(w.roots.plants).toHaveLength(3);
      for (const p of w.roots.plants) {
        expect(near(p, ROOT_REACH - 0.3), JSON.stringify(p)).toBe(true);
        // Ít nhất hai hướng lùi thẳng được hết chiều dài rễ
        let ways = 0; for (let a = 0; a < 6.28; a += 0.785) { let ok = true; for (let d = 0.9; d <= ROOT_REACH + ROOT_LEN + 0.6; d += 0.3) ok &&= near({ x: p.x + Math.sin(a) * d, z: p.z + Math.cos(a) * d }, 0.35); if (ok) ways++; }
        expect(ways, JSON.stringify(p)).toBeGreaterThan(1);
      }
      expect(w.wash!.length).toBe(2); for (const p of w.wash!) expect(near(p, 0.8), JSON.stringify(p)).toBe(true);
    }
    if (w.wind) {
      const { road } = w.wind;
      expect(road.length).toBeGreaterThanOrEqual(4);
      // Gió nổi từ phía nào cũng phải có chỗ đứng che, nên hai bên đường trống ít nhất một mét
      road.slice(1).forEach((b, i) => { const a = road[i]!; const n = Math.ceil(dist(a, b) / 0.5); for (let k = 0; k <= n; k++) { const q = { x: a.x + ((b.x - a.x) * k) / n, z: a.z + ((b.z - a.z) * k) / n }; for (let r = 0; r < 6.28; r += 0.785) expect(near({ x: q.x + Math.sin(r), z: q.z + Math.cos(r) }, 0.35), JSON.stringify([q, r])).toBe(true); } });
      const long = road.slice(1).reduce((n, p, i) => n + dist(p, road[i]!), 0); expect(long).toBeGreaterThan(18); expect(long).toBeLessThan(30);
    }
    if (w.tower) {
      const { stones, base, from } = w.tower;
      expect(stones).toHaveLength(5); expect(near(base, 0.3)).toBe(true); expect(near(from, 0.4)).toBe(true);
      for (const p of stones) { expect(near(p, STONE_REACH - 0.5), JSON.stringify(p)).toBe(true); expect(dist(p, base)).toBeGreaterThan(BASE_REACH + STONE_REACH); line(p, base, 0.1); }
      stones.forEach((p, i) => stones.slice(i + 1).forEach((q) => expect(dist(p, q)).toBeGreaterThan(STONE_REACH * 2)));
    }
    if (w.ash) {
      const { from, box, urn } = w.ash;
      expect(near(from, 0.6)).toBe(true); expect(near(urn, URN_REACH - 0.4)).toBe(true);
      // Vòng rải quanh nó phải đi được ở bất cứ chỗ nào nó bò tới
      for (let x = box.minX; x <= box.maxX; x += 0.8) for (let z = box.minZ; z <= box.maxZ; z += 0.8) for (let r = 0; r < 6.28; r += 0.785) expect(near({ x: x + Math.sin(r) * 1.2, z: z + Math.cos(r) * 1.2 }, 0.5), `${x},${z}`).toBe(true);
      expect(ASH_MAX).toBeGreaterThan(Math.PI * 2 * 1.5);
    }
    if (w.grain) {
      const { ghosts, cart } = w.grain;
      expect(ghosts).toHaveLength(6); expect(near(cart, CART_REACH - 0.8)).toBe(true);
      for (const p of ghosts) { expect(near(p, GHOST_REACH - 0.6), JSON.stringify(p)).toBe(true); expect(dist(p, cart)).toBeGreaterThan(CART_REACH + GHOST_REACH); line(cart, p, 0.1); }
      ghosts.forEach((p, i) => ghosts.slice(i + 1).forEach((q) => expect(dist(p, q)).toBeGreaterThan(GHOST_REACH * 1.5)));
    }
    if (w.spray) {
      const { holes, trunk } = w.spray;
      expect(holes).toHaveLength(8);
      for (const p of holes) expect(near(p, WORM_REACH - 0.6), JSON.stringify(p)).toBe(true);
      for (let r = 0; r < 6.28; r += 0.2) expect(near({ x: trunk.x + Math.sin(r) * 2.4, z: trunk.z + Math.cos(r) * 2.4 }, 0.2), String(r)).toBe(true);
    }
    if (w.bell) {
      const { bodies, drawers } = w.bell;
      expect([bodies.length, drawers.length]).toEqual([6, 6]);
      for (const p of [...bodies, ...drawers]) expect(near(p, 0.35), JSON.stringify(p)).toBe(true);
      for (const p of bodies) for (const q of drawers) expect(dist(p, q)).toBeGreaterThan(2);
    }
    if (w.ward) for (let i = 0; i < 12; i++) expect(near({ x: w.ward!.body.x + Math.sin(i * Math.PI / 6) * 1.9, z: w.ward!.body.z + Math.cos(i * Math.PI / 6) * 1.9 }, 0.5), `quanh xác, hướng ${i}`).toBe(true);
    if (w.peek) for (const q of w.peek.pigs) expect(near(q, PEEK_REACH - 0.3), `con heo ở ${q.x}, ${q.z}`).toBe(true);
    if (w.knock) for (const q of w.knock.doors) expect(near(q, KNOCK_REACH - 0.3), `cửa ở ${q.x}, ${q.z}`).toBe(true);
    if (w.pair) for (let i = 0; i < 12; i++) expect(near({ x: w.pair.body.x + Math.sin(i * Math.PI / 6) * 1.6, z: w.pair.body.z + Math.cos(i * Math.PI / 6) * 1.6 }, 0.5) && PAIR_REACH > 2.1, `quanh đôi quỷ, hướng ${i}`).toBe(true);
    if (w.liar) { expect(w.liar.spots).toHaveLength(3); for (const q of w.liar.spots) { expect(near(q, LIAR_REACH - 0.3), `áo blouse ở ${q.x}, ${q.z}`).toBe(true); for (const o of w.liar.spots) if (o !== q) expect(dist(o, q)).toBeGreaterThan(LIAR_REACH * 1.5); } }
    if (w.lid) { expect(w.lid.coffins).toHaveLength(8); for (const q of w.lid.coffins) expect(near(q, LID_REACH - 0.3), `quan tài ở ${q.x}, ${q.z}`).toBe(true); }
    if (w.snare) { expect(w.snare.nets).toHaveLength(4); for (const q of [w.snare.from, ...w.snare.nets]) expect(near(q, SNARE_REACH - 0.6), `lưới ở ${q.x}, ${q.z}`).toBe(true); }
    if (w.faces) { expect(w.faces.stands).toHaveLength(9); for (const q of w.faces.stands) { expect(near(q, FACE_REACH - 0.3), `mặt sáp ở ${q.x}, ${q.z}`).toBe(true); for (const o of w.faces.stands) if (o !== q) expect(dist(o, q)).toBeGreaterThan(FACE_REACH * 1.5); } }
    if (w.tow) for (let i = 1; i < w.tow.path.length; i++) for (let k = 0; k <= 10; k++) { const a = w.tow.path[i - 1]!; const c = w.tow.path[i]!; const q = { x: a.x + (c.x - a.x) * k / 10, z: a.z + (c.z - a.z) * k / 10 }; expect(near(q, 0.6) && TOW_REACH > 1.5, `đường dắt ở ${q.x}, ${q.z}`).toBe(true); }
    if (w.lamp) for (let x = w.lamp.box.minX; x <= w.lamp.box.maxX; x += 0.5) for (let z = w.lamp.box.minZ; z <= w.lamp.box.maxZ; z += 0.5) expect(near({ x, z }, GLOW_REACH - 0.3), `mặt nước ở ${x}, ${z}`).toBe(true);
    if (w.moon) { expect(w.moon.roots).toHaveLength(4); for (const q of w.moon.roots) expect(near(q, MOON_REACH - 0.3), `gốc rễ ở ${q.x}, ${q.z}`).toBe(true); }
    if (w.posts) for (const q of w.posts) {
      expect(near(q, (id === 52 ? SNAG_POST + 0.9 : HEX_LIGHT - 0.3)), `cọc ở ${q.x}, ${q.z}`).toBe(true);
      expect(q.x > w.arena.minX && q.x < w.arena.maxX && q.z > w.arena.minZ && q.z < w.arena.maxZ, 'cọc trong khoảng đánh').toBe(true);
    }
    if (w.unwind) {
      const { trunks } = w.unwind;
      expect(trunks).toHaveLength(5);
      // Đi trọn vòng quanh thân nào cũng được
      for (const p of trunks) for (let r = 0; r < 6.28; r += 0.3) expect(near({ x: p.x + Math.sin(r) * 1.3, z: p.z + Math.cos(r) * 1.3 }, 0.2), JSON.stringify([p, r])).toBe(true);
      trunks.forEach((p, i) => trunks.slice(i + 1).forEach((q) => expect(dist(p, q)).toBeGreaterThan(3.5)));
    }
    if (w.drains) {
      expect(w.drains.length).toBeGreaterThanOrEqual(3);
      for (const p of w.drains) expect(near(p, 0.4), JSON.stringify(p)).toBe(true);
      w.drains.forEach((p, i) => w.drains!.slice(i + 1).forEach((q) => expect(dist(p, q)).toBeGreaterThan(2.2)));
    }
    if (w.roll) {
      const { jar, gu, goal, box } = w.roll;
      expect(gu).toHaveLength(7); expect(near(jar, 0.3)).toBe(true);
      const within = (p: Vec2) => p.x > box.minX && p.x < box.maxX && p.z > box.minZ && p.z < box.maxZ;
      for (const p of gu) { expect(within(p), JSON.stringify(p)).toBe(true); expect(near(p, 0.4), JSON.stringify(p)).toBe(true); }
      gu.forEach((p, i) => gu.slice(i + 1).forEach((q) => expect(dist(p, q)).toBeGreaterThan(1.2)));
      const at = { x: Math.min(box.maxX, Math.max(box.minX, goal.x)), z: Math.min(box.maxZ, Math.max(box.minZ, goal.z)) }; expect(dist(at, goal)).toBeLessThan(GOAL_REACH - 0.2);
      // Vại áp sát mép nào cũng còn chỗ đứng sau lưng nó mà đẩy ra
      for (const x of [box.minX, box.maxX]) for (let z = box.minZ; z <= box.maxZ; z += 0.8) expect(near({ x: x + Math.sign(x) * (JAR_R + 0.35), z }, 0.35), `${x},${z}`).toBe(true);
      for (let x = box.minX; x <= box.maxX; x += 0.8) for (let z = box.minZ; z <= box.maxZ; z += 0.8) expect(near({ x, z }, 0.35), `${x},${z}`).toBe(true);
    }
    if (w.weigh) {
      const { pig, lids } = w.weigh;
      expect(lids).toHaveLength(5); expect(near(pig, PIG_REACH - 0.8)).toBe(true);
      for (const p of lids) { expect(near(p, LID_REACH2 - 0.9), JSON.stringify(p)).toBe(true); line(pig, p, 0.6); }
      lids.forEach((p, i) => lids.slice(i + 1).forEach((q) => expect(dist(p, q)).toBeGreaterThan(2.8)));
    }
    if (w.fog) {
      expect(w.fog.chairs).toHaveLength(5);
      for (const p of w.fog.chairs) expect(near(p, CHAIR_REACH - 0.9), JSON.stringify(p)).toBe(true);
      w.fog.chairs.forEach((p, i) => w.fog!.chairs.slice(i + 1).forEach((q) => expect(dist(p, q)).toBeGreaterThan(1.9)));
    }
    if (w.kiln) {
      const { kilns, wood } = w.kiln;
      expect(kilns).toHaveLength(3); expect(near(wood, WOOD_REACH - 0.8)).toBe(true);
      for (const p of kilns) { expect(near(p, KILN_REACH - 0.9), JSON.stringify(p)).toBe(true); line(wood, p, 0.6); }
      kilns.forEach((p, i) => kilns.slice(i + 1).forEach((q) => expect(dist(p, q)).toBeGreaterThan(3.8)));
    }
    if (w.holes) {
      const { holes, beg, from } = w.holes;
      expect(holes).toHaveLength(6);
      for (const p of holes) expect(near(p, HOLE_REACH - 0.8), JSON.stringify(p)).toBe(true);
      holes.forEach((p, i) => holes.slice(i + 1).forEach((q) => expect(dist(p, q)).toBeGreaterThan(2.9)));
      expect(near(beg, LAMP_REACH - 0.6)).toBe(true); expect(dist(beg, from)).toBeGreaterThan(4.5); line(from, beg);
    }
    const m = w.mirror?.box;
    if (m) for (const x of [m.minX, 0, m.maxX]) for (const z of [m.minZ, m.maxZ]) expect(near({ x, z }, 1.7), `${x},${z}`).toBe(true);
    for (const p of w.people) if (p.thrall) expect(blocked(p.thrall, w.walls)).toBe(false);
  });
  test('lùi vào góc nào của sân đấu cũng còn đường ra', () => {
    if (id < 10) return;
    const a = w.arena;
    const walls = [...w.walls, w.door];
    const stuck: string[] = [];
    // Chia ô 0,4 m để chỉ so với mấy điểm ở gần, khỏi quét cả sân mỗi lần
    const grid = new Map<string, Vec2[]>();
    const key = (i: number, j: number) => `${i},${j}`;
    for (const c of inside) { const k = key(Math.floor(c.x / 0.4), Math.floor(c.z / 0.4)); grid.set(k, [...(grid.get(k) ?? []), c]); }
    const beside = (p: Vec2) => [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => grid.get(key(Math.floor(p.x / 0.4) + i, Math.floor(p.z / 0.4) + j))?.some((c) => dist(c, p) <= 0.36)));
    for (let x = a.minX + 0.3; x <= a.maxX - 0.3; x += 0.05) for (let z = a.minZ + 0.3; z <= a.maxZ - 0.3; z += 0.05) {
      if (!blocked({ x, z }, walls) && !beside({ x, z })) stuck.push(`${x.toFixed(2)},${z.toFixed(2)}`);
    }
    expect(stuck).toEqual([]);
  });
  test('vụ 7–100 có đúng chỗ làm nghi thức của mình', () => {
    expect([!!w.blade, !!w.souls && !!w.papers, !!w.head, !!w.nails, !!w.tide, !!w.salt, !!w.calls, !!w.skin, !!w.pack, !!w.hair, !!w.dice, !!w.fish, !!w.bow, !!w.vigil, !!w.ember, !!w.shoes, !!w.well, !!w.wyrm, !!w.ink, !!w.ladle, !!w.feed, !!w.bind, !!w.trade, !!w.ruler, !!w.jar, !!w.smoke, !!w.knots, !!w.holes, !!w.glass && !!w.cover, !!w.weigh, !!w.fog, !!w.kiln, !!w.marbles, !!w.trail, !!w.trunks, !!w.roots && !!w.wash, !!w.wind, !!w.tower, !!w.ash && !!w.drains, !!w.roll, !!w.grain, !!w.spray, !!w.bell, !!w.unwind, !!w.drum, !!w.ward && !!w.posts, !!w.peek, !!w.knock && !!w.posts, !!w.pair, !!w.liar, !!w.lid, !!w.moon, !!w.snare, !!w.faces, !!w.tow, !!w.lamp, ...RITES.map((k) => w.rite?.(() => 0.5, { x: 0, z: 0 }).kind === k)]).toEqual([7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100].map((n) => n === (id as number)));
  });
  test('không quá năm đèn điểm', () => {
    let n = 0;
    w.scene.traverse((o) => { if ((o as { isPointLight?: boolean }).isPointLight) n++; });
    expect(n).toBeLessThanOrEqual(5);
  });
});

test('thôn Hoàng Giác: đi bộ khéo thì tới được mọi điểm mà không ai thấy', () => {
  const w = createHoangGiac();
  const tall = w.walls.filter((b) => !b.low);
  const hides = (a: Vec2, b: Vec2) => {
    const n = Math.ceil(dist(a, b) / 0.2);
    for (let i = 1; i < n; i++) if (tall.some((t) => inBox({ x: a.x + ((b.x - a.x) * i) / n, z: a.z + ((b.z - a.z) * i) / n }, t))) return true;
    return false;
  };
  const watch = new Watch(w.patrols, hides);
  const at = (k: string): Vec2 => { const [i, j] = k.split(',').map(Number) as [number, number]; return { x: w.spawn.x + i * 0.5, z: w.spawn.z + j * 0.5 }; };
  const solid = new Map<string, boolean>();
  const shut = (k: string) => { if (!solid.has(k)) solid.set(k, blocked(at(k), w.walls)); return solid.get(k)!; };
  // Mỗi nhịp 0,2 giây đi nửa mét: chậm hơn tốc độ đi bộ thật. Chỉ giữ những ô không ai thấy.
  let front = new Set(['0,0']);
  const left = new Map(w.interactables.map((i) => [i.id, i]));
  for (let t = 0; t < 90 && left.size; t += 0.2) {
    for (let i = 0; i < 12; i++) watch.step(1 / 60, { x: 0, z: 100 }, false);
    const next = new Set<string>();
    for (const k of front) {
      const [i, j] = k.split(',').map(Number) as [number, number];
      for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const n = `${i + a},${j + b}`;
        if (!next.has(n) && !shut(n) && !watch.people.some((p) => watch.sees(p, at(n)))) next.add(n);
      }
    }
    front = next;
    for (const [id, it] of left) for (const k of front) if (dist(at(k), it.pos) < it.radius) { left.delete(id); break; }
  }
  expect([...left.keys()]).toEqual([]);
}, 20000);

test('linh đường: hai bên bàn thờ không còn khe cụt nhốt người sau lưng cương thi', () => {
  const w = createLinhDuongThaiHa(); const hit = (x: number, z: number) => w.walls.some((b) => x > b.minX && x < b.maxX && z > b.minZ && z < b.maxZ);
  for (const s of [-1, 1]) for (const x of [2.0, 2.3, 2.6]) expect(hit(s * x, -10.0), `khe ở x ${s * x}`).toBe(true);
});

for (const [ten, make] of [['bệnh viện Thanh Sơn', createPhongKhamThanhSon], ['khu đặc biệt', createKhuDacBiet], ['linh đường', createLinhDuongThaiHa], ['làng cương thi', createLangCuongThi], ['vách núi', createVachNuiDaLa], ['mật thất dịch dung', createMatThatDichDung], ['phố trong mộng', createPhoTrongMong], ['ngõ Lan Đình', createNgoLanDinh], ['nghĩa trang', createNghiaTrangLongMon], ['linh đường giấy', createLinhDuongGiay], ['hầm Ngọc Dung', createHamNgocDung], ['miếu hồ tiên', createMieuHoTien], ['phố đêm Victoria', createPhoDemVictoria], ['đảo rắn', createDaoRan], ['chùa nến', createChuaNen], ['thương xá vải', createThuongXaVai], ['phòng linh quan', createPhongLinhQuan], ['sa mạc cát lún', createSaMacCatLun], ['trại đêm sa mạc', createTraiDemSaMac], ['thành cổ vùi cát', createThanhCoVuiCat], ['hầm tượng cát', createHamTuongCat], ['giếng thành cổ', createGiengThanhCo], ['nhà đồng quê', createNhaDongQue], ['nhà xưởng ban nhạc', createNhaXuongBanNhac], ['bờ sông liễu', createBoSongLieu], ['thuyền giữa dòng', createThuyenGiuaDong], ['đáy sông đen', createDaySongDen], ['khoang tàu đắm', createKhoangTauDam], ['kiệu hoa dưới nước', createKieuHoaDuoiNuoc], ['phủ Hà Bá', createPhuHaBa], ['tầng mười một', createTangMuoiMot], ['nhà thuê ve vàng', createNhaThueVeVang]] as const) test(`${ten}: góc sân nào cũng có lối chạy ra, không bị nhốt`, () => {
  const w = make(); const a = w.arena!; const R = 0.35;
  const near = w.walls.map((b) => ({ x0: b.minX - R, x1: b.maxX + R, z0: b.minZ - R, z1: b.maxZ + R }));
  const free = (x: number, z: number) => x >= a.minX && x <= a.maxX && z >= a.minZ && z <= a.maxZ && !near.some((b) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1);
  const stuck: string[] = [];
  for (let x = a.minX; x <= a.maxX; x += 0.2) for (let z = a.minZ; z <= a.maxZ; z += 0.2) { if (!free(x, z)) continue;
    let ways = 0; for (let k = 0; k < 24 && ways < 2; k++) { const q = (k / 24) * Math.PI * 2; let ok = true; for (let r = 0.3; r <= 1.5 && ok; r += 0.2) ok = free(x + Math.sin(q) * r, z + Math.cos(q) * r); if (ok) ways++; }
    if (ways < 2) stuck.push(`${x.toFixed(1)}, ${z.toFixed(1)}`); }
  expect(stuck).toEqual([]);
});

test('linh đường: cương thi nhảy tới đâu cũng còn chỗ chạy trọn một vòng quanh nó', () => {
  const w = createLinhDuongThaiHa(); const a = w.arena!; const R = 0.35; const room = 2.2;
  const free = (x: number, z: number) => !w.walls.some((b) => x > b.minX - R && x < b.maxX + R && z > b.minZ - R && z < b.maxZ + R);
  const hep: string[] = [];
  for (let x = a.minX + room; x <= a.maxX - room; x += 0.4) for (let z = a.minZ + room; z <= a.maxZ - room; z += 0.4) for (let k = 0; k < 36; k++) { const q = (k / 36) * Math.PI * 2; if (!free(x + Math.sin(q) * 1.4, z + Math.cos(q) * 1.4)) { hep.push(`${x.toFixed(1)}, ${z.toFixed(1)}`); break; } }
  expect(hep).toEqual([]);
});

/** Lời chào của vụ cũ tra theo tên người: nhân chứng trùng tên thì chỉ chào chứ không khai, tìm không đủ manh mối. */
test('không nhân chứng nào trùng tên với người chỉ đứng chào ở vụ khác', async () => {
  const { TO_GIA, TALK_BY_CASE } = await import('../src/ui/screens');
  const nuot = CASES.flatMap((c) => c.clues.filter((q) => q.id in TO_GIA || q.id in ((TALK_BY_CASE as Record<number, object>)[c.id] ?? {})).map((q) => `${c.id}:${q.id}`));
  expect(nuot).toEqual([]);
});
