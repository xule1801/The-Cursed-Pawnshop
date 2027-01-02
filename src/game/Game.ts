import * as THREE from 'three';
import type { PounceAct } from '../core/acts4';
import type { BullsAct } from '../core/acts5';
import { AudioEngine } from '../audio/engine';
import { tensionFor, type SfxName } from '../audio/themes';
import { addClue, canGuess, CAPTURE_RATIO, type Blocker } from '../core/investigation';
import { LIGHT_RANGE, THROW_RANGE } from '../core/ritual';
import { loadGame, saveGame, type KeyValueStore } from '../core/save';
import { loadSettings, saveSettings, type Settings } from '../core/settings';
import { GUST_RADIUS, GUST_WARN, SOULS } from '../core/herdRitual';
import { ASH_RANGE, STAB_RANGE, STABS, STRIKE_RADIUS, STRIKE_WARN } from '../core/huntRitual';
import { CHOP_RADIUS, CHOP_WARN } from '../core/bladeRitual';
import { SEAL_RANGE } from '../core/headRitual';
import { BRICK_RADIUS, BRICK_WARN, NAIL_RANGE } from '../core/nailRitual';
import { CAGES_LOST, SALT_NEED, SALT_RANGE } from '../core/saltRitual';
import { ARM_RADIUS, ARM_WARN, FACE_HITS, STRIKE_REACH } from '../core/tideRitual';
import { BITE_COST, Lure } from '../core/lure';
import { NEEDLE_RANGE, NEEDLES } from '../core/mirrorRitual';
import { PICK_RANGE, PLACE_RANGE, VENOM_RADIUS, VENOM_WARN } from '../core/roosterRitual';
import { rest } from '../core/staff';
import { HALF_ANGLE, SIGHT, Watch } from '../core/stealth';
import { HAND_RADIUS, HAND_WARN, SUN_NEED } from '../core/sunRitual';
import { consume, newGame, progressOf, type GameState } from '../core/state';
import { levelOf, payMana, statsAt } from '../core/stats';
import { dist, type EnemyId, type ItemId, RelicId, type StaffId, type Stats, type TalismanId, type Vec2 } from '../core/types';
import { HE_LIST } from '../core/affinity';
import { caseById } from '../data/cases';
import { ENEMIES } from '../data/enemies';
import { ITEMS } from '../data/items';
import { RELICS } from '../data/relics';
import { STAFF, STAFF_IDS } from '../data/staff';
import { TALISMANS, TALISMAN_IDS } from '../data/talismans';
import { ROI_LIEU } from '../data/weapons';
import { fightHint } from '../core/guide';
import { FollowCamera, wrapAngle } from '../engine/camera';
import { inBox, moveCircle, type Box } from '../engine/collision';
import { Input, keyName } from '../engine/input';
import { FixedLoop } from '../engine/loop';
import { View } from '../engine/view';
import { Hud, type HudView, type Slot } from '../ui/hud';
import { bag } from '../ui/bagScreen';
import * as screens from '../ui/screens';
import type { Screen } from '../ui/screens';
import { createGhost, createHuman, createHungryGhost, type Actor, type ActorState, type Ghost, type Outfit } from '../world/actors';
import { createShadowFan, Effects } from '../world/effects';
import { createHoangGiac } from '../world/hoangGiac';
import { createDog, type Beast } from '../world/animals';
import { createCanSoBon } from '../world/canSoBon';
import { createCongTruong } from '../world/congTruong';
import { createBloodWater, createFaceEel, createMudDoll } from '../world/pitFiends';
import { createSonTrang } from '../world/sonTrang';
import { createCanHoKhai } from '../world/canHoKhai';
import { createDuongVang } from '../world/duongVang';
import { createTraiCho } from '../world/traiCho';
import { createCallSpirit, createHideFiend, createShadowHound } from '../world/nightFiends';
import { DEVICE_RANGE, DOOR_RANGE, STRIKES } from '../core/callRitual';
import { BOX_RANGE, GRAB_RANGE, PULLS, VICTIM_HITS } from '../core/skinRitual';
import { NOSE_HITS, NOSE_REACH } from '../core/packRitual';
import { CUTS, RING_RANGE } from '../core/hairRitual';
import { CHIPS, CALL_REACH } from '../core/diceRitual';
import { FISH_HITS, FISH_REACH, WAVE_RADIUS } from '../core/fishRitual';
import { BOWS } from '../core/bowRitual';
import { GUARDS } from '../core/vigilRitual';
import { CUT_REACH, FIRE_RANGE, HEARTS, LAYERS, MIST_RADIUS } from '../core/emberRitual';
import { CUTS_EACH, LOCK_HITS, LOCK_REACH, SNIP_REACH } from '../core/shoeRitual';
import { WELL_REACH } from '../core/wellRitual';
import { CRACK_REACH, HORN_HITS, HORN_REACH, SEAL_NEED } from '../core/wyrmRitual';
import { SHOO_REACH, DRAW_WALK } from '../core/inkRitual';
import { BITES, SPLASH, TOSSES, WET_NEED } from '../core/waterRitual';
import { BONES, FED_MAX, FIRE_REACH, JAR_HITS, JAR_REACH, SNATCH_REACH } from '../core/feedRitual';
import { BIND_NEED, NEAR_ROPE, SOUL_REACH, SPIT_RADIUS, SPIT_WARN } from '../core/bindRitual';
import { DEALS, SLIPS } from '../core/tradeRitual';
import { CUTS as WARD_CUTS, MASTER_HITS, PRICKS, PUPPETS, RULER_REACH } from '../core/rulerRitual';
import { SPIKE_RADIUS, SPIKE_WARN } from '../core/combat';
import { createNhaDaiXoa } from '../world/nhaDaiXoa';
import { createXuongMay } from '../world/xuongMay';
import { createHangVang } from '../world/hangVang';
import { createNhaHoLam } from '../world/nhaHoLam';
import { createGoldenToad, createNailMan, createSilkSpider, createVaseWoman } from '../world/valeFiends';
import { CAGE_REACH, KNOCKS, LID_REACH, ROACHES } from '../core/jarRitual';
import { BURNS, FACES, FACE_REACH, SEAL_REACH as BONNET_REACH } from '../core/smokeRitual';
import { EMBER_RADIUS, EMBER_WARN, ROUNDS } from '../core/knotRitual';
import { BATS, CRY_WARN, GLASS_REACH } from '../core/glassRitual';
import { LIDS_NEED, PIG_REACH, WEIGHT_RADIUS } from '../core/weighRitual';
import { CATCHES } from '../core/fogRitual';
import { BURN_NEED, HEAT_HIGH, HEAT_LOW, KILN_REACH, WOOD_REACH } from '../core/kilnRitual';
import { createHangDoi } from '../world/hangDoi';
import { createDoiBachDieu } from '../world/doiBachDieu';
import { createTiemCatToc } from '../world/tiemCatToc';
import { createLangGom } from '../world/langGom';
import { BUCKETS_NEED } from '../core/marbleRitual';
import { FLIP_BEHIND, FLIP_REACH } from '../core/trunkRitual';
import { DOG_RADIUS, DRAG_WALK, ROOT_LEN, ROOTS_NEED, TAUT } from '../core/rootRitual';
import { createNhaTre } from '../world/nhaTre';
import { createHuyetTri } from '../world/huyetTri';
import { createNhaHoLieu } from '../world/nhaHoLieu';
import { createRuongDua } from '../world/ruongDua';
import { ASH_MAX, LUNGE_RADIUS, LUNGE_WARN, RINGS_NEED, URN_REACH } from '../core/ashRitual';
import { GU_NEED } from '../core/rollRitual';
import { BASE_REACH, CARRY_WALK, FLOORS, LOACH_REACH } from '../core/towerRitual';
import { PAY_REACH } from '../core/windRitual';
import { CAGE_RADIUS } from '../core/combat';
import { createDuongHoangTuyen } from '../world/duongHoangTuyen';
import { createDayHoLo } from '../world/dayHoLo';
import { createKhachSan } from '../world/khachSan';
import { createNhaMieu } from '../world/nhaMieu';
import { createFireCentipede, createHungryOnes, createMudSpirit, createRoadBully, createTubGhost } from '../world/soulFiends';
import { createThanhGiang } from '../world/thanhGiang';
import { createMaoNhiSon } from '../world/maoNhiSon';
import { createNhaXac } from '../world/nhaXac';
import { createRungChuoi } from '../world/rungChuoi';
import { createBananaBride, createSickGhost, createThornStone, createTwinTree } from '../world/graveFiends';
import { CART_REACH, GHOSTS as STARVED, HANDS_RADIUS } from '../core/grainRitual';
import { KILLS_NEED, PALM_RADIUS } from '../core/sprayRitual';
import { BELL_HEAR, BODIES } from '../core/bellRitual';
import { TRUNKS as STEMS } from '../core/unwindRitual';
import { PHRASES } from '../core/drumRitual';
import { WARD_NEED } from '../core/wardRitual';
import { GUILTY } from '../core/peekRitual';
import { KNOCKS_NEED } from '../core/knockRitual';
import { PAIR_NEED } from '../core/pairRitual';
import { LIAR_ROUNDS, speech } from '../core/liarRitual';
import { LIDS_NEED as COFFINS_NEED } from '../core/lidRitual';
import { MOON_NEED } from '../core/moonRitual';
import { SNARES_NEED, SNARE_WHIP } from '../core/snareRitual';
import { FACES_NEED, FACE_NAMES } from '../core/facesRitual';
import { LAMP_NEED } from '../core/lampRitual';
import { createCongVienTaySon } from '../world/congVienTaySon';
import { createHemPhoCo } from '../world/hemPhoCo';
import { createTraiHeo } from '../world/traiHeo';
import { createThonDauHeo } from '../world/thonDauHeo';
import { createPhongKhamThanhSon } from '../world/phongKhamThanhSon';
import { createKhuDacBiet } from '../world/khuDacBiet';
import { createLinhDuongThaiHa } from '../world/linhDuongThaiHa';
import { createLangCuongThi } from '../world/langCuongThi';
import { createVachNuiDaLa } from '../world/vachNuiDaLa';
import { createMatThatDichDung } from '../world/matThatDichDung';
import { createPhoTrongMong } from '../world/phoTrongMong';
import { createNgoLanDinh } from '../world/ngoLanDinh';
import { createNghiaTrangLongMon } from '../world/nghiaTrangLongMon';
import { createLinhDuongGiay } from '../world/linhDuongGiay';
import { createHamNgocDung } from '../world/hamNgocDung';
import { createMieuHoTien } from '../world/mieuHoTien';
import { createPhoDemVictoria } from '../world/phoDemVictoria';
import { createDaoRan } from '../world/daoRan';
import { createChuaNen } from '../world/chuaNen';
import { createThuongXaVai } from '../world/thuongXaVai';
import { createPhongLinhQuan } from '../world/phongLinhQuan';
import { createSaMacCatLun } from '../world/saMacCatLun';
import { createTraiDemSaMac } from '../world/traiDemSaMac';
import { createThanhCoVuiCat } from '../world/thanhCoVuiCat';
import { createHamTuongCat } from '../world/hamTuongCat';
import { createGiengThanhCo } from '../world/giengThanhCo';
import { createNhaDongQue } from '../world/nhaDongQue';
import { createNhaXuongBanNhac } from '../world/nhaXuongBanNhac';
import { createBoSongLieu } from '../world/boSongLieu';
import { createThuyenGiuaDong } from '../world/thuyenGiuaDong';
import { createDaySongDen } from '../world/daySongDen';
import { createKhoangTauDam } from '../world/khoangTauDam';
import { createKieuHoaDuoiNuoc } from '../world/kieuHoaDuoiNuoc';
import { createPhuHaBa } from '../world/phuHaBa';
import { createTangMuoiMot } from '../world/tangMuoiMot';
import { createNhaThueVeVang } from '../world/nhaThueVeVang';
import { createDrownedTrio, createFishCook, createGreenCorpse, createWillowCrone } from '../world/riverFiends';
import { createCicadaHusk, createFatRiverGod, createGhostMatchmaker, createSedanBride } from '../world/feastFiends';
import { createPhongMuaTanTai } from '../world/phongMuaTanTai';
import { createNhaThiDau } from '../world/nhaThiDau';
import { createHoHanhHinh } from '../world/hoHanhHinh';
import { createNgoOcVit } from '../world/ngoOcVit';
import { createSanCuaSon } from '../world/sanCuaSon';
import { createPhongLo } from '../world/phongLo';
import { createNhaBunHoLo } from '../world/nhaBunHoLo';
import { createHanhLangHi } from '../world/hanhLangHi';
import { createChinhThanhDuong } from '../world/chinhThanhDuong';
import { createMatThatChu } from '../world/matThatChu';
import { createTraiBoDaoTiem } from '../world/traiBoDaoTiem';
import { createQuanMatChuoc } from '../world/quanMatChuoc';
import { createSongBacNgam } from '../world/songBacNgam';
import { createHangNhenDa } from '../world/hangNhenDa';
import { createBalletShoes, createConvictBones, createEmptyJacket } from '../world/schoolFiends';
import { createBarkElder, createManFaceDog, createMudPotter, createNoodleGranny } from '../world/alleyFiends';
import { createFiveSenseScholar, createGreyTaoist, createJoyCoffinGhost } from '../world/cultFiends';
import { createBoneSparrow, createMadBull, createSevenTiles, createStoneSpider } from '../world/gambleFiends';
import { createCoffinElder, createDryGeneral, createMistSinger, createSandMother } from '../world/duneFiends';
import { createDebtClock, createSandWolf, createShadeKiller, createTongueWorm } from '../world/shadeFiends';
import { createCandleMonk, createClamSpirit, createLuckLion, createTwinSerpent } from '../world/stoneWaxFiends';
import { createFatFox, createPaintedLady, createPaperMaster, createWeepingMother } from '../world/veilFiends';
import { ACT_SAY, MOVE_MODE, RITE_START } from './actSay';
import { createPillowBride, createRainButcher, createSmilingMask, createThornTaoist } from '../world/dreamFiends';
import { createMoonBloom, createNumberNine, createNurse, createStiff } from '../world/wardFiends';
import { createDrummer, createFlyingHead, createPeepingSow, createPigMan } from '../world/swineFiends';
import { Hazards } from '../world/hazards';
import { createBloodElder, createDirector, createJoyIdol, createLittleSmiles, createMelonKeeper } from '../world/moonFiends';
import { createBatSage, createBoneBasin, createFacelessWoman, createWeightSpirit } from '../world/mirrorFiends';
import { CAVES, HOLE_REACH, LAMP_REACH, SHADE_REACH } from '../core/holeRitual';
import { createNhaLaoQuan } from '../world/nhaLaoQuan';
import { createBaiXe } from '../world/baiXe';
import { createLoGach } from '../world/loGach';
import { createPhuChuot } from '../world/phuChuot';
import { createBroods, createCursedCar, createHempMourner, createMatchmaker, createRatGroom } from '../world/weddingFiends';
import { createLacLong } from '../world/lacLong';
import { createTiemXam } from '../world/tiemXam';
import { BEAM_Y, createNhaLaoCan } from '../world/nhaLaoCan';
import { createBlackWyrm, createCatFiend, createCoffinImps } from '../world/mountFiends';
import { createLinhVanQuan } from '../world/linhVanQuan';
import { createHoangMieu } from '../world/hoangMieu';
import { createTaySon } from '../world/taySon';
import { createFleshAbbot, createShoeDancer, createWellWraith } from '../world/bloodFiends';
import { createBaiAmMieu } from '../world/baiAmMieu';
import { createHongNgoc } from '../world/hongNgoc';
import { createWeddingMourner, createWhiteCorpse } from '../world/finalFiends';
import { createKyTucXa } from '../world/kyTucXa';
import { createBaiThaMa } from '../world/baiThaMa';
import { createHoPhuTien } from '../world/hoPhuTien';
import { createCatfish, createDiceBanker, createHairMother } from '../world/deepFiends';
import { createDaBaoHien } from '../world/daBaoHien';
import { createBladeGhost, createPaintedBride, createScarfWoman } from '../world/fiends';
import { createThienLong } from '../world/thienLong';
import { createChungCu } from '../world/chungCu';
import type { CaseWorld, Interactable, World } from '../world/kit';
import { createSerpentBuddha } from '../world/serpent';
import { createShop, type Shop } from '../world/shop';
import { createChildSnake, createImp, createSisterGhost } from '../world/spirits';
import { createTaDaoHouse } from '../world/taDaoHouse';
import { createTiemDem } from '../world/tiemDem';
import { createToGia } from '../world/toGia';
import { createToGiaLau } from '../world/toGiaLau';
import { CaseFight, type FightEvent } from './caseFight';
import { resolveFight } from './flow';

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
export type Mode = 'title' | 'shop' | 'case' | 'result';
const RADIUS = 0.35;
const WALK = 3;
const RUN = 5.5;
const DASH = 7;
const OUTRO = 3.6;
const KEY_POWER = 46;

const BLOCKER_TEXT: Record<Blocker, string> = {
  'chua-nhan-dien': 'Chưa biết nó là gì. Mở sổ tay (Tab).',
  // Cửa phòng ngủ đã đóng, nên lời nhắc phải chỉ đúng đường ra.
  'thieu-cap': 'Tu vi chưa đủ. Cần cấp {n}.',
  'thieu-mon': 'Còn thiếu {need}. Rút lui (Esc). {where} hoặc mua ở quầy.',
  'sat-khi-con-cao': 'Sát khí còn mạnh. Đánh tiếp.',
};

/** Mỗi vụ một cảnh. */
const WORLDS: Record<number, () => CaseWorld> = { 1: createTaDaoHouse, 2: createHoangGiac, 3: createToGia, 4: createToGiaLau, 5: createChungCu, 6: createTiemDem, 7: createDaBaoHien, 8: createThienLong, 9: createCanSoBon, 10: () => createCongTruong(false), 11: () => createCongTruong(true), 12: createSonTrang, 13: createCanHoKhai, 14: createDuongVang, 15: createTraiCho, 16: createKyTucXa, 17: createBaiThaMa, 18: createHoPhuTien, 19: createBaiAmMieu, 20: createHongNgoc, 21: createLinhVanQuan, 22: createHoangMieu, 23: createTaySon, 24: createLacLong, 25: createTiemXam, 26: createNhaLaoCan, 27: createNhaDaiXoa, 28: createXuongMay, 29: createHangVang, 30: createNhaHoLam, 31: createNhaLaoQuan, 32: createBaiXe, 33: createLoGach, 34: createPhuChuot, 35: createHangDoi, 36: createDoiBachDieu, 37: createTiemCatToc, 38: createLangGom, 39: createNhaTre, 40: createHuyetTri, 41: createNhaHoLieu, 42: createRuongDua, 43: createDuongHoangTuyen, 44: createDayHoLo, 45: createKhachSan, 46: createNhaMieu, 47: createThanhGiang, 48: createMaoNhiSon, 49: createNhaXac, 50: createRungChuoi, 51: createCongVienTaySon, 52: createHemPhoCo, 53: createTraiHeo, 54: createThonDauHeo, 55: createPhongKhamThanhSon, 56: createKhuDacBiet, 57: createLinhDuongThaiHa, 58: createLangCuongThi, 59: createVachNuiDaLa, 60: createMatThatDichDung, 61: createPhoTrongMong, 62: createNgoLanDinh, 63: createNghiaTrangLongMon, 64: createLinhDuongGiay, 65: createHamNgocDung, 66: createMieuHoTien, 67: createPhoDemVictoria, 68: createDaoRan, 69: createChuaNen, 70: createThuongXaVai, 71: createPhongLinhQuan, 72: createSaMacCatLun, 73: createTraiDemSaMac, 74: createThanhCoVuiCat, 75: createHamTuongCat, 76: createGiengThanhCo, 77: createNhaDongQue, 78: createNhaXuongBanNhac, 79: createBoSongLieu, 80: createThuyenGiuaDong, 81: createDaySongDen, 82: createKhoangTauDam, 83: createKieuHoaDuoiNuoc, 84: createPhuHaBa, 85: createTangMuoiMot, 86: createNhaThueVeVang, 87: createPhongMuaTanTai, 88: createNhaThiDau, 89: createHoHanhHinh, 90: createNgoOcVit, 91: createSanCuaSon, 92: createPhongLo, 93: createNhaBunHoLo, 94: createHanhLangHi, 95: createChinhThanhDuong, 96: createMatThatChu, 97: createTraiBoDaoTiem, 98: createQuanMatChuoc, 99: createSongBacNgam, 100: createHangNhenDa };
const GHOSTS: Partial<Record<EnemyId, () => Ghost>> = {
  'nga-quy': createHungryGhost, 'xa-mau': createSerpentBuddha, 'ran-con': createChildSnake, 'ty-ty-bai': createSisterGhost, 'tieu-quy': createImp,
  'quy-dau-dao': createBladeGhost, 'tan-nuong': createPaintedBride, 'tieu-my': createScarfWoman,
  'bup-be-bun': createMudDoll, 'huyet-thuy-quy': createBloodWater, 'luon-mat-nguoi': createFaceEel,
  'niem-linh': createCallSpirit, 'quy-da-nguoi': createHideFiend, 'am-khuyen': createShadowHound,
  'to-mau-am-thai': createHairMother, 'quy-co-bac': createDiceBanker, 'ngu-yeu': createCatfish,
  'bach-mao-cuong': createWhiteCorpse, 'hong-bach-sat': createWeddingMourner,
  'linh-chi': createFleshAbbot, 'uyen-uong': createShoeDancer, 'tinh-sat': createWellWraith,
  'hac-giao': createBlackWyrm, 'ngu-quy': createCoffinImps, 'mieu-sat': createCatFiend,
  'binh-nu': createVaseWoman, 'bach-phat-quy': createSilkSpider, 'kim-thiem': createGoldenToad, 'mong-tay-quy': createNailMan,
  'tang-sat': createHempMourner, 'xe-ma': createCursedCar, 'phung-ba': createMatchmaker, 'lao-chuot': createRatGroom,
  'doi-yeu': createBatSage, 'can-quy': createWeightSpirit, 'thien-dien': createFacelessWoman, 'chau-am': createBoneBasin,
  'vien-truong': createDirector, 'huyen-am': createBloodElder, 'hi-than': createJoyIdol, 'lao-gu': createMelonKeeper,
  'ac-quy': createRoadBully, 'bun-linh': createMudSpirit, 'quy-bon': createTubGhost, 'hong-long': createFireCentipede,
  'bia-gai': createThornStone, 'thu-tinh': createTwinTree, 'benh-quy': createSickGhost, 'hoa-my-nhan': createBananaBride, 'giang-dau': createDrummer, 'phi-dau': createFlyingHead, 'heo-nai': createPeepingSow, 'heo-dau-nguoi': createPigMan, 'y-ta-dam-mau': createNurse, 'so-chin': createNumberNine, 'cuong-thi-xanh': createStiff, 'hoa-bai-nguyet': createMoonBloom, 'dao-si-da-la': createThornTaoist, 'mat-na-cuoi': createSmilingMask, 'yeu-goi': createPillowBride, 'do-te-dem-mua': createRainButcher, 'quy-me-khoc': createWeepingMother, 'truong-nguoi-giay': createPaperMaster, 'ngoc-dien': createPaintedLady, 'ho-ly-ba-duoi': createFatFox, 'su-tu-nuot-loc': createLuckLion, 'song-dau-xa': createTwinSerpent, 'lao-khi-nen': createCandleMonk, 'trai-tinh': createClamSpirit,
  'linh-quan-quy': createCoffinElder, 'sa-trung-mau': createSandMother, 'ca-nu-sa-mac': createMistSinger, 'thi-tuong-cuu-tinh': createDryGeneral, 'lang-vuong-cat': createSandWolf, 'anh-sat': createShadeKiller, 'dong-ho-doi-no': createDebtClock, 'co-luoi-dai': createTongueWorm,
  'am-lieu-ba': createWillowCrone, 'xac-om-thuyen': createDrownedTrio, 'luc-mao-cuong': createGreenCorpse, 'ngu-yeu-dau-bep': createFishCook, 'tan-nuong-kieu-do': createSedanBride, 'ha-ba-gia': createFatRiverGod, 'am-ba-moi': createGhostMatchmaker, 'kim-thien-co': createCicadaHusk,
  'giay-mua-mau': createBalletShoes, 'chi-dai-ao-khoac': createEmptyJacket, 'cuc-ac-chi-cot': createConvictBones, 'ba-ban-mi-ca': createNoodleGranny, 'cho-mat-nguoi': createManFaceDog, 'tieu-lao-nhan': createBarkElder, 'ne-phuoc-linh': createMudPotter, 'chu-hi-do': createJoyCoffinGhost, 'on-thuong': createGreyTaoist, 'chu-thu-le': createFiveSenseScholar, 'bo-dien': createMadBull, 'bay-quan-vang': createSevenTiles, 'tuoc-xuong': createBoneSparrow, 'uu-nhen': createStoneSpider,
};
/** Ngang tầm nào trên người tà vật thì hiện số sát thương. */
/** Tà vật từ vụ 63: cùng một cách đi đứng và ra chiêu, nên gom vào một chỗ. */
const LATER: ReadonlySet<EnemyId | null> = new Set<EnemyId | null>(['quy-me-khoc', 'truong-nguoi-giay', 'ngoc-dien', 'ho-ly-ba-duoi', 'su-tu-nuot-loc', 'song-dau-xa', 'lao-khi-nen', 'trai-tinh', 'linh-quan-quy', 'sa-trung-mau', 'ca-nu-sa-mac', 'thi-tuong-cuu-tinh', 'lang-vuong-cat', 'anh-sat', 'dong-ho-doi-no', 'co-luoi-dai', 'am-lieu-ba', 'xac-om-thuyen', 'luc-mao-cuong', 'ngu-yeu-dau-bep', 'tan-nuong-kieu-do', 'ha-ba-gia', 'am-ba-moi', 'kim-thien-co', 'giay-mua-mau', 'chi-dai-ao-khoac', 'cuc-ac-chi-cot', 'ba-ban-mi-ca', 'cho-mat-nguoi', 'tieu-lao-nhan', 'ne-phuoc-linh', 'chu-hi-do', 'on-thuong', 'chu-thu-le', 'bo-dien', 'bay-quan-vang', 'tuoc-xuong', 'uu-nhen']);
const TALL: Partial<Record<EnemyId, number>> = { 'giay-mua-mau': 1.9, 'chi-dai-ao-khoac': 1.95, 'cuc-ac-chi-cot': 2.9, 'ba-ban-mi-ca': 1.85, 'cho-mat-nguoi': 1.7, 'tieu-lao-nhan': 1.35, 'ne-phuoc-linh': 2.5, 'chu-hi-do': 2.6, 'on-thuong': 1.95, 'chu-thu-le': 2, 'bo-dien': 2.1, 'bay-quan-vang': 2.3, 'tuoc-xuong': 2, 'uu-nhen': 2.3, 'am-lieu-ba': 2.6, 'xac-om-thuyen': 1.9, 'luc-mao-cuong': 2.1, 'ngu-yeu-dau-bep': 2.3, 'tan-nuong-kieu-do': 1.9, 'ha-ba-gia': 2.9, 'am-ba-moi': 1.8, 'kim-thien-co': 2.2, 'linh-quan-quy': 1.95, 'sa-trung-mau': 2.9, 'ca-nu-sa-mac': 2, 'thi-tuong-cuu-tinh': 2.2, 'lang-vuong-cat': 1.9, 'anh-sat': 2, 'dong-ho-doi-no': 2.6, 'co-luoi-dai': 2.5, 'quy-me-khoc': 1.9, 'truong-nguoi-giay': 1.85, 'ngoc-dien': 2, 'ho-ly-ba-duoi': 2.2, 'su-tu-nuot-loc': 2.1, 'song-dau-xa': 2.7, 'lao-khi-nen': 2, 'trai-tinh': 1.7, 'giang-dau': 1.75, 'phi-dau': 1.85, 'heo-nai': 2.05, 'heo-dau-nguoi': 1.95, 'y-ta-dam-mau': 1.85, 'so-chin': 1.95, 'cuong-thi-xanh': 1.95, 'hoa-bai-nguyet': 2.05, 'dao-si-da-la': 1.95, 'mat-na-cuoi': 2, 'yeu-goi': 1.95, 'do-te-dem-mua': 1.95, 'bia-gai': 1.8, 'thu-tinh': 3.1, 'benh-quy': 1.7, 'hoa-my-nhan': 1.9, 'ran-con': 1.35, 'tieu-quy': 0.75, 'bup-be-bun': 0.75, 'luon-mat-nguoi': 1.75, 'am-khuyen': 1.7, 'bach-mao-cuong': 2.2, 'tinh-sat': 2.2, 'hac-giao': 2.35, 'ngu-quy': 1.75, 'mieu-sat': 1.25, 'binh-nu': 1.95, 'bach-phat-quy': 1.95, 'kim-thiem': 1.5, 'mong-tay-quy': 2, 'tang-sat': 2.1, 'xe-ma': 1.75, 'phung-ba': 1.7, 'lao-chuot': 1.75, 'doi-yeu': 2.1, 'can-quy': 2.05, 'thien-dien': 1.85, 'chau-am': 2.1, 'vien-truong': 2, 'huyen-am': 2.1, 'hi-than': 1.95, 'lao-gu': 1.65, 'ac-quy': 2.35, 'bun-linh': 2.3, 'quy-bon': 1.9, 'hong-long': 1.5 };
/** Hỏi chuyện xong mới ra manh mối. */
const CLUE_TALK: Record<string, { who: string; say: string }[]> = { 'so-bon': screens.SO_BON, 'lam-bac-si': screens.LAM_BAC_SI, 'co-chi-vien-that': screens.CO_CHI_VIEN_THAT, 'ha-gia-vi': screens.HA_GIA_VI, 'kho-dang-linh': screens.KHO_DANG_LINH, 'tinh-khong': screens.TINH_KHONG, 'dong-tu': screens.DONG_TU, 'le-hoai-duong': screens.LE_HOAI_DUONG, 'dinh-chi-vien': screens.DINH_CHI_VIEN, 'ma-dai-ca': screens.MA_DAI_CA, 'ho-tu-giay': screens.HO_TU_GIAY, 'tran-kim-phat-mat': screens.TRAN_KIM_PHAT_MAT, 'a-long-hoa-trang': screens.A_LONG_HOA_TRANG, 'cao-cut-duoi': screens.CAO_CUT_DUOI, 'kim-phat-e-khach': screens.KIM_PHAT_E_KHACH, 'luu-khai-vinh': screens.LUU_KHAI_VINH, 'kinh-kiem-dao': screens.KINH_KIEM_DAO, 'uong-duc-phat': screens.UONG_DUC_PHAT, 'trieu-huong-can': screens.TRIEU_HUONG_CAN, 'ho-tu-canh-cua': screens.HO_TU_CANH_CUA, 'dinh-bao-nguyen': screens.DINH_BAO_NGUYEN, 'thuong-quan': screens.THUONG_QUAN, 'dong-cot': screens.DONG_COT, 'loi-dai': screens.LOI_DAI, 'kinh-kiem-sa-mac': screens.KINH_KIEM_SA_MAC, 'truong-thai-hu': screens.TRUONG_THAI_HU, 'ho-tu-canh-lua': screens.HO_TU_CANH_LUA, 'loi-nhi': screens.LOI_NHI, 'ho-tu-dem-quan': screens.HO_TU_DEM_QUAN, 'kinh-kiem-ham': screens.KINH_KIEM_HAM, 'chu-thu-chinh': screens.CHU_THU_CHINH, 'ho-tu-mat-bong': screens.HO_TU_MAT_BONG, 'le-hoai-duong-bi-thuong': screens.LE_HOAI_DUONG_BI_THUONG, 'phuong-giai-han': screens.PHUONG_GIAI_HAN, 'bao-tu-than': screens.BAO_TU_THAN, 'dai-dinh': screens.DAI_DINH, 'trinh-vinh-hung': screens.TRINH_VINH_HUNG, 'qua-giang-long': screens.QUA_GIANG_LONG, 'thuy-thuong-phieu': screens.THUY_THUONG_PHIEU, 'kinh-kiem-tren-thuyen': screens.KINH_KIEM_THUYEN, 'qua-giang-long-day': screens.QUA_GIANG_LONG_DAY, 'kinh-kiem-khoang-tau': screens.KINH_KIEM_KHOANG, 'qua-giang-long-cua': screens.QUA_GIANG_LONG_CUA, 'kinh-kiem-nha-hoan': screens.KINH_KIEM_NHA_HOAN, 'tham-nguyet': screens.THAM_NGUYET, 'kinh-kiem-khan-voan': screens.KINH_KIEM_TIEC, 'chung-tieu-tinh': screens.CHUNG_TIEU_TINH, 'luu-phu-quy-hanh-lang': screens.LUU_PHU_QUY_HANH_LANG, 'quan-ly-su': screens.QUAN_LY_SU, 'mieu-to-to-ve': screens.MIEU_TO_TO_VE, 'mieu-que-hoa-gac': screens.MIEU_QUE_HOA_GAC, 'mieu-to-to-xuong': screens.MIEU_TO_TO_XUONG, 'ba-ban-hoanh-thanh': screens.BA_BAN_HOANH_THANH, 'dieu-duong': screens.DIEU_DUONG, 'tieu-ninh': screens.TIEU_NINH, 'trieu-lao': screens.TRIEU, 'am-bai': screens.LO_LO, 'lao-nong': screens.LAO_NONG, 'linh-linh': screens.LINH_LINH, 'cuong-tu': screens.CUONG_TU, 'quach-nhi-thuan': screens.NHI_THUAN, 'vet-den': screens.MONG_LY, 'quan-ly': screens.QUAN_LY, 'cao-tu-hai': screens.TU_HAI, 'kim-chau': screens.NHU_NGOC, 'an-lang': screens.NGUOI_GIU_AN, 'loi-thai-nai': screens.THAI_NAI, 'loi-tieu-van': screens.TIEU_VAN, 'lenh-bai': screens.NGO_HAC, 'chi-chan': screens.TU_THONG, 'thiet-kieu-son': screens.THIET_KIEU_SON, 'que-hoa-gac': screens.QUE_HOA_GAC, 'chu-tu-quan': screens.CHU_TU_QUAN, 'do-su-phu-trai': screens.DO_SU_PHU, 'do-dai-tau': screens.DO_DAI_TAU, 'truong-tan-tai': screens.TRUONG_TAN_TAI, 'lac-tieu-tu': screens.LAC_TIEU_TU, 'bac-bao-ve': screens.BAO_VE_TRUONG, 'lac-tieu-tu-2': screens.LAC_TIEU_TU_BONG, 'te-lao': screens.TE_LAO, 'phuong-cuong': screens.PHUONG_CUONG, 'ta-dao': screens.TA_DAO_NGO, 'ong-nhat-dien-thoai': screens.ONG_NHAT_DIEN_THOAI, 'tieu-hac': screens.TIEU_HAC_SAN, 'nguoi-dan-ba-dien': screens.NGUOI_DAN_BA_DIEN, 'kinh-kiem-lo': screens.KINH_KIEM_LO, 'tieu-thach-dau': screens.TIEU_THACH_DAU, 'kinh-kiem-nha-bun': screens.KINH_KIEM_HO, 'khi-nuoc': screens.KHI_NUOC, 'nguoi-thue-tang-14': screens.NGUOI_THUE_NHA, 'ho-tu-tang-14': screens.HO_TU_HANH_LANG, 'ho-tu-san': screens.HO_TU_SAN, 'quan-gia-chu': screens.QUAN_GIA_CHU, 'ho-tu-mat-that': screens.HO_TU_MAT_THAT, 'nguoi-hau-cam': screens.NGUOI_HAU_CAM, 'nguu-lao-ban': screens.NGUU_LAO_BAN, 'truong-sieu': screens.TRUONG_SIEU, 'tran-tu-hao': screens.TRAN_TU_HAO, 'luu-phu-quy-soi-bai': screens.LUU_PHU_QUY_MAT_CHUOC, 'hong-ty': screens.HONG_TY_SONG, 'yeu-ke': screens.YEU_KE, 'trieu-duc-tru': screens.TRIEU_DUC_TRU, 'tieu-mi-de': screens.TIEU_MI_DE };

/** Khách tìm tới tiệm sau mỗi vụ, mỗi người một lần. */
const VISITS: { after: number; seen: string; who: Outfit; lines: { who: string; say: string }[]; hint: string; gift?: [ItemId, number]; end?: [string, string] }[] = [
  { after: 1, seen: 'khach-ho-tu', who: 'ho-tu', lines: screens.INTRO_HO_TU, hint: 'Vụ 2 ở tranh cuộn. Mua lông gà trống ở quầy nếu muốn chắc tay.' },
  { after: 2, seen: 'khach-luu-phu-quy', who: 'luu-phu-quy', lines: screens.INTRO_LUU, hint: 'Vụ 3 ở tranh cuộn. Nến trắng khắc sâu bọ rắn rết, mua thêm ở quầy.' },
  { after: 3, seen: 'da-ran-nho', who: 'ho-tu', lines: screens.INTRO_DA_CON, hint: 'Vụ 4 ở tranh cuộn. Phi đao răng chó khắc yêu, mua ở quầy rồi xếp vào ô mang theo.' },
  { after: 4, seen: 'khach-lo-lo', who: 'lo-lo', lines: screens.INTRO_LO_LO, hint: 'Vụ 5 ở tranh cuộn. Phi đao răng chó và roi liễu đều dùng tốt với oán hồn.' },
  { after: 5, seen: 'khach-ao-den', who: 'ong-ao-den', lines: screens.INTRO_AO_DEN, hint: 'Vụ 6 ở tranh cuộn: đêm nay canh kho ngay tại tiệm.' },
  { after: 6, seen: 'khach-khong-dau', who: 'ba-chu-dao', lines: screens.INTRO_DAU_DAO, hint: 'Vụ 7 ở tranh cuộn. Lông gà trống khắc khí linh, mua thêm ở quầy.' },
  { after: 7, seen: 'khach-van-xuan-huy', who: 'van-xuan-huy', lines: screens.INTRO_TAN_NUONG, hint: 'Vụ 8 ở tranh cuộn. Phi đao răng chó và roi liễu đều khắc oán hồn.' },
  { after: 8, seen: 'khach-luu-si-tinh', who: 'luu-phu-quy', lines: screens.INTRO_TIEU_MY, hint: 'Vụ 9 ở tranh cuộn. Gạo nếp khắc thi quỷ, bùa thì vô dụng với nó.' },
  { after: 9, seen: 'khach-kim-phat', who: 'tran-kim-phat', lines: screens.INTRO_TRAN_PHAT, gift: ['go-tao', 3], hint: 'Vụ 10 ở tranh cuộn. Lông gà trống khắc khí linh, mua thêm ở quầy.' },
  { after: 10, seen: 'khach-ho-mau', who: 'tran-kim-phat', lines: screens.INTRO_HO_MAU, gift: ['go-tao', 3], hint: 'Vụ 11 ở tranh cuộn. Gỗ táo sét đánh khắc thủy túy, mua thêm ở quầy.' },
  { after: 11, seen: 'khach-vu-tran-sinh', who: 'vu-tran-sinh', lines: screens.INTRO_LUON, gift: ['go-tao', 3], hint: 'Vụ 12 ở tranh cuộn. Gỗ táo sét đánh và phi đao răng chó khắc yêu.' },
  { after: 12, seen: 'khach-hong-ty', who: 'hong-ty', lines: screens.INTRO_TRA_LAU, hint: 'Có người đang gõ cửa tiệm.' },
  { after: 12, seen: 'khach-lam-khai', who: 'phan-lam-khai', lines: screens.INTRO_TIN_NHAN, hint: 'Vụ 13 ở tranh cuộn. Nến trắng khắc oán hồn, mua thêm ở quầy.' },
  { after: 13, seen: 'khach-luong-ca', who: 'luong-ca', lines: screens.INTRO_DAO_CU, hint: 'Vụ 14 ở tranh cuộn. Gạo nếp khắc thi quỷ, mua thêm ở quầy.' },
  { after: 14, seen: 'khach-tuong-hao', who: 'tuong-hao', lines: screens.INTRO_AM_KHUYEN, gift: ['go-tao', 3], hint: 'Vụ 15 ở tranh cuộn. Gỗ táo sét đánh và phi đao răng chó khắc yêu.' },
  { after: 15, seen: 'khach-kinh-kiem', who: 'kinh-kiem', lines: screens.INTRO_KHACH_DEM, hint: 'Có người đang đứng ngoài cửa tiệm.' },
  { after: 15, seen: 'khach-hai-dao', who: 'hai-dao', lines: screens.INTRO_HOP_NHAN, gift: ['go-tao', 3], hint: 'Vụ 16 ở tranh cuộn. Gỗ táo sét đánh và lông gà trống khắc sát, mua thêm ở quầy.' },
  { after: 16, seen: 'khach-gia-ban-tien', who: 'gia-ban-tien', lines: screens.INTRO_CO_BAC, hint: 'Vụ 17 ở tranh cuộn. Lông gà trống khắc khí linh, mua thêm ở quầy.' },
  { after: 17, seen: 'khach-cau-ca', who: 'kinh-kiem', lines: screens.INTRO_CAU_CA, gift: ['go-tao', 3], hint: 'Vụ 18 ở tranh cuộn. Gỗ táo sét đánh và phi đao răng chó khắc yêu.' },
  { after: 18, seen: 'khach-nam-quan-tai', who: 'gia-ban-tien', lines: screens.INTRO_NAM_QUAN_TAI, gift: ['go-tao', 3], hint: 'Vụ 19 ở tranh cuộn. Gỗ táo sét đánh khắc tà thần, mua thêm ở quầy.' },
  { after: 19, seen: 'khach-hong-ngoc', who: 'tu-bac', lines: screens.INTRO_HONG_NGOC, gift: ['go-tao', 3], hint: 'Vụ 20 ở tranh cuộn. Gỗ táo sét đánh và lông gà trống khắc sát, mua thêm ở quầy.' },
  { after: 20, seen: 'khach-ket', who: 'tu-bac', lines: screens.KET_CHUYEN, end: screens.HET_PHAN_MOT, hint: 'Có người đang đứng ngoài cửa tiệm.' },
  { after: 20, seen: 'khach-dong-than-ba', who: 'dong-than-ba', lines: screens.INTRO_LINH_CHI, gift: ['go-tao', 3], hint: 'Vụ 21 ở tranh cuộn. Gỗ táo sét đánh và phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 21, seen: 'khach-ho-tu-anh', who: 'ho-tu-anh', lines: screens.INTRO_UYEN_UONG, hint: 'Vụ 22 ở tranh cuộn. Nến trắng và phi đao răng chó khắc oán hồn, mua thêm ở quầy.' },
  { after: 22, seen: 'khach-con-vet', who: 'gia-ban-tien', lines: screens.INTRO_TINH_SAT, gift: ['go-tao', 3], hint: 'Vụ 23 ở tranh cuộn. Gỗ táo sét đánh và lông gà trống khắc sát, mua thêm ở quầy.' },
  { after: 23, seen: 'khach-dau-trien', who: 'gia-ban-tien', lines: screens.INTRO_CON_TIEP, hint: 'Có người đang gõ cửa tiệm.' },
  { after: 23, seen: 'khach-ha-van-tung', who: 'ha-van-tung', lines: screens.INTRO_BAT_LONG, gift: ['go-tao', 3], hint: 'Vụ 24 ở tranh cuộn. Gỗ táo sét đánh và phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 24, seen: 'khach-hoang-mao', who: 'hoang-mao', lines: screens.INTRO_NGU_QUY, hint: 'Vụ 25 ở tranh cuộn. Nến trắng và phi đao răng chó khắc oán hồn, mua thêm ở quầy.' },
  { after: 25, seen: 'khach-me-ho-tu', who: 'me-ho-tu', lines: screens.INTRO_MIEU_SAT, hint: 'Vụ 26 ở tranh cuộn. Gạo nếp và phi đao răng chó khắc thi quỷ, mua thêm ở quầy.' },
  { after: 26, seen: 'khach-lao-can', who: 'lao-can', lines: screens.INTRO_SAU_MUA, hint: 'Có người đang gõ cửa tiệm.' },
  { after: 26, seen: 'khach-mac-dai-su', who: 'mac-dai-su', lines: screens.INTRO_BINH_NU, gift: ['go-tao', 3], hint: 'Vụ 27 ở tranh cuộn. Gỗ táo sét đánh khắc thủy túy, mua thêm ở quầy.' },
  { after: 27, seen: 'khach-truong-mac-lan', who: 'truong-mac-lan', lines: screens.INTRO_BACH_PHAT, hint: 'Vụ 28 ở tranh cuộn. Nến trắng khắc trùng cổ, lại đốt được tơ dính, mua thêm ở quầy.' },
  { after: 28, seen: 'khach-lai-tien-sinh', who: 'lai-tien-sinh', lines: screens.INTRO_KIM_THIEM, hint: 'Vụ 29 ở tranh cuộn. Gỗ táo sét đánh và phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 29, seen: 'khach-lam-han', who: 'lam-han', lines: screens.INTRO_YEM_THANG, hint: 'Vụ 30 ở tranh cuộn. Nến trắng và phi đao răng chó khắc oán hồn, mua thêm ở quầy.' },
  { after: 30, seen: 'khach-truong-son', who: 'truong-son', lines: screens.INTRO_SO_GIO_SINH, hint: 'Có người đang gõ cửa tiệm.' },
  { after: 30, seen: 'khach-lao-quan', who: 'lao-quan', lines: screens.INTRO_PHUNG_TANG, gift: ['long-ga', 3], hint: 'Vụ 31 ở tranh cuộn. Lông gà trống và gỗ táo sét đánh khắc sát, lông gà còn đuổi được gián. Mua thêm ở quầy.' },
  { after: 31, seen: 'khach-lao-dich', who: 'lao-dich', lines: screens.INTRO_XE_MA, gift: ['nen-trang', 3], hint: 'Vụ 32 ở tranh cuộn. Nến trắng và phi đao răng chó khắc oán hồn, mua thêm ở quầy.' },
  { after: 32, seen: 'khach-mac-lan-lai', who: 'truong-mac-lan', lines: screens.INTRO_PHUNG_BA, gift: ['go-tao', 3], hint: 'Vụ 33 ở tranh cuộn. Gỗ táo sét đánh khắc tà thần, mua thêm ở quầy.' },
  { after: 33, seen: 'khach-ton-mach', who: 'ton-mach', lines: screens.INTRO_LAO_CHUOT, gift: ['go-tao', 3], hint: 'Vụ 34 ở tranh cuộn. Gỗ táo sét đánh khắc yêu, lại phá được bùa thu nhỏ. Mua thêm ở quầy.' },
  { after: 34, seen: 'khach-tu-bac-chon', who: 'tu-bac', lines: screens.INTRO_MUI_THOI, hint: 'Có người đang gõ cửa tiệm.' },
  { after: 34, seen: 'khach-la-hung-phat', who: 'la-hung-phat', lines: screens.INTRO_DOI_YEU, gift: ['go-tao', 3], hint: 'Vụ 35 ở tranh cuộn. Gỗ táo sét đánh và phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 35, seen: 'khach-cat-tue-van', who: 'cat-tue-van', lines: screens.INTRO_QUA_CAN, hint: 'Vụ 36 ở tranh cuộn. Khí linh không sợ gạo hay nến, chỉ sợ lông gà trống và bùa trấn quỷ. Vẽ sẵn mấy lá ở bàn bùa.' },
  { after: 36, seen: 'khach-hong-ty-ngan-mat', who: 'hong-ty', lines: screens.INTRO_NGAN_MAT, gift: ['gao-nep', 3], hint: 'Vụ 37 ở tranh cuộn. Gạo nếp và phi đao răng chó khắc thi quỷ, mua thêm ở quầy.' },
  { after: 37, seen: 'khach-dai-tru', who: 'dai-tru', lines: screens.INTRO_TU_BAO, gift: ['nen-trang', 3], hint: 'Vụ 38 ở tranh cuộn. Nến trắng và phi đao răng chó khắc oán hồn, mua thêm ở quầy.' },
  { after: 38, seen: 'khach-kinh-kiem-trang', who: 'kinh-kiem', lines: screens.INTRO_TRANG_DO, gift: ['nen-trang', 3], hint: 'Vụ 39 ở tranh cuộn. Nến trắng và phi đao răng chó khắc oán hồn, mua thêm ở quầy.' },
  { after: 39, seen: 'khach-lam-thi-thi', who: 'lam-thi-thi', lines: screens.INTRO_HUYET_TRI, gift: ['long-ga', 3], hint: 'Vụ 40 ở tranh cuộn. Lông gà trống và gỗ táo sét đánh khắc sát, mua thêm ở quầy.' },
  { after: 40, seen: 'khach-lieu-sung-minh', who: 'lieu-sung-minh', lines: screens.INTRO_HI_THAN, gift: ['go-tao', 3], hint: 'Vụ 41 ở tranh cuộn. Gỗ táo sét đánh khắc tà thần, mua thêm ở quầy.' },
  { after: 41, seen: 'khach-gia-ban-tien-ngua', who: 'gia-ban-tien', lines: screens.INTRO_DUA_AM, gift: ['go-tao', 3], hint: 'Vụ 42 ở tranh cuộn. Gỗ táo sét đánh và phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 42, seen: 'khach-ve-xe', who: 'lam-thi-thi', lines: screens.INTRO_VE_XE, hint: 'Có người đang gõ cửa tiệm.' },
  { after: 42, seen: 'khach-ram-thang-bay', who: 'gia-ban-tien', lines: screens.INTRO_HOANG_TUYEN, gift: ['go-tao', 3], hint: 'Vụ 43 ở tranh cuộn. Lông gà trống và gỗ táo sét đánh khắc sát, mua thêm ở quầy.' },
  { after: 43, seen: 'khach-xuan-yen', who: 'xuan-yen', lines: screens.INTRO_TUYEN_44, gift: ['long-ga', 3], hint: 'Vụ 44 ở tranh cuộn. Lông gà trống khắc khí linh, mua thêm ở quầy. Vẽ sẵn mấy lá bùa ở bàn bùa.' },
  { after: 44, seen: 'khach-y-mi', who: 'y-mi', lines: screens.INTRO_KHACH_SAN, gift: ['nen-trang', 3], hint: 'Vụ 45 ở tranh cuộn. Nến trắng và phi đao răng chó khắc oán hồn, mua thêm ở quầy.' },
  { after: 45, seen: 'khach-dao-dien-truong', who: 'dao-dien-truong', lines: screens.INTRO_CO_SU, gift: ['nen-trang', 3], hint: 'Vụ 46 ở tranh cuộn. Nến trắng khắc trùng cổ, mua thêm ở quầy.' },
  { after: 46, seen: 'khach-kim-hoa-ba-ba', who: 'kim-hoa-ba-ba', lines: screens.INTRO_TAY_NAM, hint: 'Có người đang gõ cửa tiệm.' },
  { after: 46, seen: 'khach-que-cu', who: 'dao-dien-truong', lines: screens.INTRO_QUE_CU, gift: ['long-ga', 3], hint: 'Vụ 47 ở tranh cuộn. Lông gà trống khắc khí linh, mua thêm ở quầy. Vẽ sẵn mấy lá bùa ở bàn bùa.' },
  { after: 47, seen: 'khach-tieu-van', who: 'tieu-van', lines: screens.INTRO_TIEU_VAN, gift: ['phi-dao', 3], hint: 'Vụ 48 ở tranh cuộn. Phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 48, seen: 'khach-ngo-hac', who: 'ngo-hac', lines: screens.INTRO_NGO_HAC, gift: ['go-tao', 3], hint: 'Vụ 49 ở tranh cuộn. Gỗ táo sét đánh và lông gà trống khắc sát, mua thêm ở quầy.' },
  { after: 49, seen: 'khach-phu-quy-vuon-chuoi', who: 'luu-phu-quy', lines: screens.INTRO_HOA_MY_NHAN, gift: ['nen-trang', 3], hint: 'Vụ 50 ở tranh cuộn. Nến trắng và phi đao răng chó khắc oán hồn, mua thêm ở quầy.' },
  { after: 50, seen: 'khach-toc-vang', who: 'toc-vang', lines: screens.INTRO_TOC_VANG, gift: ['nen-trang', 3], hint: 'Vụ 51 ở tranh cuộn. Nến trắng khắc trùng cổ, mua thêm ở quầy.' },
  { after: 51, seen: 'khach-kinh-kiem-phi-dau', who: 'kinh-kiem', lines: screens.INTRO_PHI_DAU, gift: ['go-tao', 3], hint: 'Vụ 52 ở tranh cuộn. Gỗ táo sét đánh khắc tà thần, mua thêm ở quầy.' },
  { after: 52, seen: 'khach-chu-tu-quan', who: 'chu-tu-quan', lines: screens.INTRO_TRAI_HEO, gift: ['phi-dao', 3], hint: 'Vụ 53 ở tranh cuộn. Phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 53, seen: 'khach-do-su-phu', who: 'do-su-phu', lines: screens.INTRO_THON_HEO, gift: ['nen-trang', 3], hint: 'Vụ 54 ở tranh cuộn. Nến trắng khắc oán hồn, mua thêm ở quầy.' },
  { after: 54, seen: 'khach-co-chi-vien', who: 'co-chi-vien', lines: screens.INTRO_CO_CHI_VIEN, gift: ['nen-trang', 3], hint: 'Vụ 55 ở tranh cuộn. Nến trắng khắc oán hồn, mua thêm ở quầy.' },
  { after: 55, seen: 'khach-so-bon', who: 'so-bon', lines: screens.INTRO_SO_BON, gift: ['go-tao', 3], hint: 'Vụ 56 ở tranh cuộn. Gỗ táo sét đánh khắc sát, mua thêm ở quầy.' },
  { after: 56, seen: 'khach-kho-dang-thai-ha', who: 'kho-dang', lines: screens.INTRO_THAI_HA, gift: ['gao-nep', 3], hint: 'Vụ 57 ở tranh cuộn. Gạo nếp khắc thi, mua thêm ở quầy.' },
  { after: 57, seen: 'khach-ha-gia-vi', who: 'ha-gia-vi', lines: screens.INTRO_LANG_CUONG_THI, gift: ['phi-dao', 3], hint: 'Vụ 58 ở tranh cuộn. Phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 58, seen: 'khach-luong-ca-thanh-son', who: 'luong-ca', lines: screens.INTRO_DUONG_MINH_DUC, hint: 'Có người đang gõ cửa tiệm.' },
  { after: 58, seen: 'khach-kho-dang-nui', who: 'kho-dang', lines: screens.INTRO_HUYET_DA_LA, gift: ['phi-dao', 3], hint: 'Vụ 59 ở tranh cuộn. Phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 59, seen: 'khach-huong-dai-su-mat-na', who: 'huong-dai-su', lines: screens.INTRO_MAT_NA, gift: ['long-ga', 3], hint: 'Vụ 60 ở tranh cuộn. Lông gà trống khắc khí linh, mua thêm ở quầy.' },
  { after: 60, seen: 'khach-kinh-kiem-mong', who: 'kinh-kiem', lines: screens.INTRO_YEU_GOI, gift: ['phi-dao', 3], hint: 'Vụ 61 ở tranh cuộn. Phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 61, seen: 'khach-luong-ca-mua', who: 'luong-ca', lines: screens.INTRO_DO_TE, gift: ['go-tao', 3], hint: 'Vụ 62 ở tranh cuộn. Gỗ táo sét đánh khắc thủy túy, mua thêm ở quầy.' },
  { after: 62, seen: 'khach-le-hoai-duong', who: 'le-hoai-duong', lines: screens.INTRO_NAM_QUY, gift: ['nen-trang', 3], hint: 'Vụ 63 ở tranh cuộn. Nến trắng khắc oán hồn, mua thêm ở quầy.' },
  { after: 63, seen: 'khach-ho-tu-ngu-gat', who: 'le-hoai-duong', lines: screens.INTRO_NGUOI_GIAY, gift: ['long-ga', 3], hint: 'Vụ 64 ở tranh cuộn. Lông gà trống khắc khí linh, mua thêm ở quầy.' },
  { after: 64, seen: 'khach-tran-kim-phat-mat', who: 'tran-kim-phat', lines: screens.INTRO_NGOC_DIEN, gift: ['phi-dao', 3], hint: 'Vụ 65 ở tranh cuộn. Phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 65, seen: 'khach-hong-ty-moi-tiec', who: 'hong-ty', lines: screens.INTRO_HO_LY, gift: ['phi-dao', 3], hint: 'Vụ 66 ở tranh cuộn. Phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 66, seen: 'khach-hong-ty-su-tu', who: 'hong-ty', lines: screens.INTRO_SU_TU, gift: ['long-ga', 3], hint: 'Vụ 67 ở tranh cuộn. Lông gà trống khắc khí linh, mua thêm ở quầy.' },
  { after: 67, seen: 'khach-hong-ty-dao-ran', who: 'hong-ty', lines: screens.INTRO_DAO_RAN, gift: ['phi-dao', 3], hint: 'Vụ 68 ở tranh cuộn. Phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 68, seen: 'khach-huong-can', who: 'trieu-huong-can', lines: screens.INTRO_NEN_QUY, gift: ['go-tao', 3], hint: 'Vụ 69 ở tranh cuộn. Gỗ táo sét đánh khắc tà thần, mua thêm ở quầy.' },
  { after: 69, seen: 'khach-luong-ca-thuong-xa', who: 'luong-ca', lines: screens.INTRO_THUONG_XA, gift: ['go-tao', 3], hint: 'Vụ 70 ở tranh cuộn. Gỗ táo sét đánh khắc thủy túy, mua thêm ở quầy.' },
  { after: 70, seen: 'khach-luong-ca-linh-quan', who: 'luong-ca', lines: screens.INTRO_PHU_KE, gift: ['nen-trang', 3], hint: 'Vụ 71 ở tranh cuộn. Nến trắng khắc oán hồn, mua thêm ở quầy.' },
  { after: 71, seen: 'khach-di-sa-mac', who: 'le-hoai-duong', lines: screens.INTRO_SA_TRUNG, gift: ['nen-trang', 3], hint: 'Vụ 72 ở tranh cuộn. Nến trắng khắc trùng cổ, mua thêm ở quầy.' },
  { after: 72, seen: 'khach-dung-trai', who: 'loi-dai', lines: screens.INTRO_CA_NU, gift: ['nen-trang', 3], hint: 'Vụ 73 ở tranh cuộn. Nến trắng khắc oán hồn, mua thêm ở quầy.' },
  { after: 73, seen: 'khach-khe-da', who: 'kinh-kiem', lines: screens.INTRO_CUU_TINH, gift: ['gao-nep', 3], hint: 'Vụ 74 ở tranh cuộn. Gạo nếp khắc thi, mua thêm ở quầy.' },
  { after: 74, seen: 'khach-o-khoa-da', who: 'le-hoai-duong', lines: screens.INTRO_LANG_VUONG, gift: ['phi-dao', 3], hint: 'Vụ 75 ở tranh cuộn. Phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 75, seen: 'khach-mat-bong', who: 'le-hoai-duong', lines: screens.INTRO_ANH_SAT, gift: ['go-tao', 3], hint: 'Vụ 76 ở tranh cuộn. Gỗ táo sét đánh khắc sát, mua thêm ở quầy.' },
  { after: 76, seen: 'khach-giai-han', who: 'phuong-giai-han', lines: screens.INTRO_DONG_HO, gift: ['long-ga', 3], hint: 'Vụ 77 ở tranh cuộn. Lông gà trống khắc khí linh, mua thêm ở quầy.' },
  { after: 77, seen: 'khach-ban-nhac', who: 'dai-dinh', lines: screens.INTRO_CO_LUOI, gift: ['nen-trang', 3], hint: 'Vụ 78 ở tranh cuộn. Nến trắng khắc trùng cổ, mua thêm ở quầy.' },
  { after: 78, seen: 'khach-trinh-vinh-hung', who: 'trinh-vinh-hung', lines: screens.INTRO_LIEU, gift: ['phi-dao', 3], hint: 'Vụ 79 ở tranh cuộn. Phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 79, seen: 'khach-hai-nguoi-vot-xac', who: 'qua-giang-long', lines: screens.INTRO_XAC_OM, gift: ['gao-nep', 3], hint: 'Vụ 80 ở tranh cuộn. Gạo nếp khắc thi, mua thêm ở quầy.' },
  { after: 80, seen: 'khach-mat-moc', who: 'qua-giang-long', lines: screens.INTRO_LUC_MAO, gift: ['gao-nep', 3], hint: 'Vụ 81 ở tranh cuộn. Gạo nếp khắc thi, mua thêm ở quầy.' },
  { after: 81, seen: 'khach-tau-dam', who: 'kinh-kiem', lines: screens.INTRO_NGU_YEU, gift: ['phi-dao', 3], hint: 'Vụ 82 ở tranh cuộn. Phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 82, seen: 'khach-ken-duoi-song', who: 'qua-giang-long', lines: screens.INTRO_KIEU_DO, gift: ['nen-trang', 3], hint: 'Vụ 83 ở tranh cuộn. Nến trắng khắc oán hồn, mua thêm ở quầy.' },
  { after: 83, seen: 'khach-tham-nguyet', who: 'tham-nguyet', lines: screens.INTRO_HA_BA, gift: ['phi-dao', 3], hint: 'Vụ 84 ở tranh cuộn. Phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 84, seen: 'khach-chung-tieu-tinh', who: 'chung-tieu-tinh', lines: screens.INTRO_BA_MOI, gift: ['nen-trang', 3], hint: 'Vụ 85 ở tranh cuộn. Nến trắng khắc oán hồn, mua thêm ở quầy.' },
  { after: 85, seen: 'khach-tieng-ve', who: 'mieu-que-hoa', lines: screens.INTRO_VE, gift: ['nen-trang', 3], hint: 'Vụ 86 ở tranh cuộn. Nến trắng khắc trùng cổ, mua thêm ở quầy.' },
  { after: 86, seen: 'khach-truong-tan-tai', who: 'luu-phu-quy', lines: screens.INTRO_GIAY_MUA, gift: ['long-ga', 3], hint: 'Vụ 87 ở tranh cuộn. Lông gà trống khắc khí linh, mua thêm ở quầy.' },
  { after: 87, seen: 'khach-lac-tieu-tu', who: 'lac-tieu-tu', lines: screens.INTRO_AO_KHOAC, gift: ['nen-trang', 3], hint: 'Vụ 88 ở tranh cuộn. Nến trắng khắc oán hồn, mua thêm ở quầy.' },
  { after: 88, seen: 'khach-ho-duoi-truong', who: 'lac-tieu-tu', lines: screens.INTRO_CUC_AC, gift: ['gao-nep', 3], hint: 'Vụ 89 ở tranh cuộn. Gạo nếp khắc thi, mua thêm ở quầy.' },
  { after: 89, seen: 'khach-ngo-oc-vit', who: 'ta-dao', lines: screens.INTRO_MI_CA, gift: ['nen-trang', 3], hint: 'Vụ 90 ở tranh cuộn. Nến trắng khắc oán hồn, mua thêm ở quầy.' },
  { after: 90, seen: 'khach-cua-son', who: 'ta-dao', lines: screens.INTRO_CHO_MAT_NGUOI, gift: ['phi-dao', 3], hint: 'Vụ 91 ở tranh cuộn. Phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 91, seen: 'khach-lo-vang-sinh', who: 'kinh-kiem', lines: screens.INTRO_LO_VANG_SINH, gift: ['phi-dao', 3], hint: 'Vụ 92 ở tranh cuộn. Phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 92, seen: 'khach-ho-lo-ha', who: 'kinh-kiem', lines: screens.INTRO_NHA_BUN, gift: ['go-tao', 3], hint: 'Vụ 93 ở tranh cuộn. Gỗ táo sét đánh khắc thủy túy, mua thêm ở quầy.' },
  { after: 93, seen: 'khach-chu-hi', who: 'ho-tu', lines: screens.INTRO_CHU_HI, gift: ['long-ga', 3], hint: 'Vụ 94 ở tranh cuộn. Lông gà trống khắc khí linh, mua thêm ở quầy.' },
  { after: 94, seen: 'khach-on-thuong', who: 'ho-tu', lines: screens.INTRO_NGU_QUY_PHU, gift: ['nen-trang', 3], hint: 'Vụ 95 ở tranh cuộn. Nến trắng khắc oán hồn, mua thêm ở quầy.' },
  { after: 95, seen: 'khach-mat-that', who: 'ho-tu', lines: screens.INTRO_NGU_THAN_THONG, gift: ['go-tao', 3], hint: 'Vụ 96 ở tranh cuộn. Gỗ táo sét đánh khắc sát, mua thêm ở quầy.' },
  { after: 96, seen: 'khach-nguu-lao-ban', who: 'nguu-lao-ban', lines: screens.INTRO_BO_DIEN, gift: ['phi-dao', 3], hint: 'Vụ 97 ở tranh cuộn. Phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 97, seen: 'khach-tran-tu-hao', who: 'tran-tu-hao', lines: screens.INTRO_BAY_QUAN, gift: ['long-ga', 3], hint: 'Vụ 98 ở tranh cuộn. Lông gà trống khắc khí linh, mua thêm ở quầy.' },
  { after: 98, seen: 'khach-hong-ty-tra', who: 'hong-ty', lines: screens.INTRO_TUOC_XUONG, gift: ['long-ga', 3], hint: 'Vụ 99 ở tranh cuộn. Lông gà trống khắc khí linh, mua thêm ở quầy.' },
  { after: 99, seen: 'khach-trieu-duc-tru', who: 'trieu-duc-tru', lines: screens.INTRO_HANG_NHEN, gift: ['phi-dao', 3], hint: 'Vụ 100 ở tranh cuộn. Phi đao răng chó khắc yêu, mua thêm ở quầy.' },
  { after: 100, seen: 'khach-tong-tu-phat', who: 'nguoi-chong', lines: screens.INTRO_TONG_TU_PHAT, hint: 'Phần hai mới dựng tới đây. Các vụ cũ vẫn chơi lại được ở tranh cuộn.' },
];

const VIGIL_VIEW: Vec2 = { x: 0, z: -4.2 };
const GUARD_NAME: Record<string, string> = { 'ho-tu-cua': 'Hổ Tử', 'kinh-kiem-cua': 'Kinh Kiếm', 'thiet-thinh-lan': 'Thiết Thịnh Lan', 'kho-dang-cua': 'Khổ Đăng' };

interface Npc { id: string; actor: Actor; pos: Vec2; yaw: number; y: number; state: ActorState; fight: ActorState | null; rose: boolean; blank: boolean; cone: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> | null; casters: THREE.Object3D[]; cast: boolean }
interface Player { actor: Actor; pos: Vec2; yaw: number; state: ActorState; hold: number; dash: Vec2; dashLeft: number; dashCd: number; step: number; light: THREE.PointLight; key: THREE.SpotLight }

const LAMP_STATE = { off: 'chưa thắp', lit: 'ném gạo!', sealed: 'đã khóa' } as const;
const lampText = (lamps: { state: keyof typeof LAMP_STATE; window: number }[], time: number): string =>
  `Nghi thức tách bóng: ${Math.ceil(time)} giây\n${lamps.map((l, i) => `Đèn ${i + 1}: ${LAMP_STATE[l.state]}${l.state === 'lit' ? ` ${Math.ceil(l.window)}` : ''}`).join('   ')}`;

export class Game {
  mode: Mode = 'title';
  state: GameState;
  settings: Settings;
  hasSave: boolean;
  readonly input: Input;
  readonly audio = new AudioEngine();
  readonly hud = new Hud();
  readonly view: View;
  readonly loop: FixedLoop;

  private stack: Screen[] = [];
  private screenBox = document.createElement('div');
  private world!: World;
  private shop: Shop | null = null;
  private house: CaseWorld | null = null;
  private player!: Player;
  private fx!: Effects;
  private cam: FollowCamera;
  /** Người đang nói trong hội thoại; máy quay cận mặt người này. */
  speaker: string | null = null;
  private guest: { actor: Actor; fan: ReturnType<typeof createShadowFan> | null; leaving: boolean } | null = null;

  private npcs: Npc[] = [];
  private lure: Lure | null = null;
  private watch: Watch | null = null;
  private warned = false;
  /** Hổ Tử lúc lao ra chắn trong trận. */
  private helper: Actor | null = null;
  private dog: Beast | null = null;
  private barking = 0;
  /** 1 là thấy rõ, 0 là đang lẩn mất. */
  private shown = 1;

  private caseId = 1;
  private stats: Stats = statsAt(1);
  private fight: CaseFight | null = null;
  private ghost: Ghost | null = null;
  private lockOn = true;
  /** Vừa quất trúng vảy cứng: nhắc vòng ra sau lưng thêm từng này giây. */
  private scaled = 0;
  /** Chỗ tà vật đứng ở khung trước, để biết nó đang đi nhanh chậm; lưỡi cóc còn thò ra từng này giây. */
  private trod: Vec2 = { x: 0, z: 0 };
  private lick = 0;
  private laned = false;
  /** Ba bà người giấy đứng cùng vòng với bà thật; đàn gián hay chuột con bò theo chân. */
  private fakes: Ghost[] = [];
  private goldClock = 0;
  /** Vết chân máu của Huyền Âm Tử để lại lúc đấu. */
  private bloody: { at: Vec2; yaw: number; left: number }[] = [];
  private swarm: ReturnType<typeof createBroods> | ReturnType<typeof createLittleSmiles> | null = null;
  private hazards: Hazards | null = null;
  /** Luống hoa còn tàn dần sau tiếng nổ cuối. */
  private bedded = 0;
  /** Màu gốc của quần áo da thịt mình, để hóa đá rồi trả lại. */
  private flesh: { m: THREE.MeshStandardMaterial; color: THREE.Color }[] = [];
  private greyed = 0;
  /** Bàn tay gỗ đang giơ trên chỗ này. */
  private slamming: Vec2 | null = null;
  /** Còn bấy nhiêu giây mới kêu tiếng vại lăn hay tro rải kế tiếp. */
  private rustle = 0;
  /** Mèo dữ đang ở trên xà mấy phần, 0 là dưới đất. */
  private perch = 1;
  private amNhan = false;
  private talisman: TalismanId = 'tru-ta';
  private whisper = { next: 25, left: 0, yaw: 0 };
  private outro = -1;
  private presence = 0;
  private outcome: { firstTime: boolean; levels: [number, number] } | null = null;
  private time = 0;
  private saveWarned = false;

  constructor(root: HTMLElement, private store: KeyValueStore) {
    this.settings = loadSettings(store);
    const loaded = loadGame(store);
    this.state = loaded.state;
    this.hasSave = loaded.status === 'ok';
    this.input = new Input(this.settings.bindings);
    this.input.attach(window);
    this.view = new View(root, this.settings.quality);
    this.cam = new FollowCamera(this.view.camera);
    this.screenBox.className = 'screens';
    root.append(this.hud.root, this.screenBox);
    this.applySettings();
    this.loop = new FixedLoop((dt) => this.step(dt), () => this.render());
    addEventListener('blur', () => this.autoPause());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.autoPause(); });
    this.startTitle(false);
    if (loaded.status === 'corrupt') this.open(screens.message(this, 'Bản lưu bị hỏng', 'Đã cất bản cũ và bắt đầu lại.'));
    if (loaded.status === 'unavailable') { this.saveWarned = true; this.open(screens.message(this, 'Không lưu được', 'Trình duyệt không cho lưu. Tiến trình sẽ mất khi đóng trang.')); }
  }

  /** Tà vật vừa chọn trong túi, dùng ở bước mô phỏng kế tiếp. */
  private queued: RelicId | null = null;
  useRelic(id: RelicId): void { this.queued = id; }
  get canUseRelic(): boolean { return this.mode === 'case' && this.fight?.phase === 'combat' && this.outro < 0; }
  get inShop(): boolean { return this.mode === 'shop'; }
  /** 0 là dùng được, 1 là vừa dùng xong. */
  relicCooling(id: RelicId): number { return (this.fight?.combat.relicCooldown(id) ?? 0) / RELICS[id].cooldown; }

  get paused(): boolean { return this.stack.some((s) => s.pauses !== false); }

  /* ---------- Màn hình phủ ---------- */

  open(s: Screen): void { this.stack.push(s); this.syncScreens(); }
  close(): void { this.stack.pop(); this.syncScreens(); }
  replace(s: Screen): void { this.stack.pop(); this.open(s); }
  private clearScreens(): void { this.stack = []; this.syncScreens(); }
  private syncScreens(): void {
    const top = this.stack.at(-1);
    this.screenBox.replaceChildren(...(top ? [top.root] : []));
  }

  private autoPause(): void {
    if ((this.mode === 'shop' || this.mode === 'case') && !this.paused && this.outro < 0) this.open(screens.pauseMenu(this));
    this.audio.setPaused(this.paused);
  }

  commit(s: GameState): void {
    this.state = s;
    this.hasSave = true;
    if (!saveGame(this.store, s) && !this.saveWarned) {
      this.saveWarned = true;
      this.hud.toast('Không lưu được. Tiến trình sẽ mất khi đóng trang.', 'bad');
    }
  }

  setSettings(s: Settings): void {
    const quality = s.quality !== this.settings.quality;
    this.settings = s;
    saveSettings(this.store, s);
    this.applySettings();
    if (quality && this.player) this.player.key.castShadow = s.quality === 'cao';
  }
  private applySettings(): void {
    const s = this.settings;
    this.input.setBindings(s.bindings);
    this.audio.setVolume(s.volume);
    this.audio.setReduceScare(s.reduceJumpScare);
    this.view.reduceFlash = s.reduceFlash;
    this.view.setQuality(s.quality);
  }

  /* ---------- Chuyển cảnh ---------- */

  startTitle(skipGate: boolean): void {
    this.enterWorld(createShop());
    this.mode = 'title';
    this.clearScreens();
    this.open(skipGate ? screens.mainMenu(this) : screens.titleGate(this));
    this.audio.setTheme('tiem');
  }

  startNew(): void {
    this.commit(newGame());
    this.startShop();
    this.player.pos = { x: -1.5, z: 0.9 };
    this.receive('ta-dao', screens.INTRO, () => this.hud.toast('Mua đồ ở quầy, rồi chọn vụ ở tranh cuộn bên trái.', 'good'));
    this.open(screens.message(this, 'Thư ông nội', screens.LETTER));
  }

  /** Khách bước vào tiệm, kể chuyện rồi ra về. */
  private receive(who: Outfit, lines: { who: string; say: string }[], then: () => void): void {
    const actor = createHuman(who);
    const fan = who === 'ta-dao' ? createShadowFan(12) : null;
    const { x, z } = this.shop!.taDaoSpot;
    actor.object.position.set(x, 0, z);
    fan?.object.position.set(x, 0, z);
    actor.object.rotation.y = Math.atan2(this.player.pos.x - x, this.player.pos.z - z);
    this.player.yaw = actor.object.rotation.y + Math.PI;
    this.cam.snap(this.player.yaw + 0.45);
    this.world.scene.add(actor.object);
    if (fan) this.world.scene.add(fan.object);
    this.guest = { actor, fan, leaving: false };
    this.open(screens.dialogue(this, lines, () => { if (this.guest) this.guest.leaving = true; then(); }));
  }

  startShop(): void {
    this.shop = createShop();
    this.enterWorld(this.shop);
    this.mode = 'shop';
    this.clearScreens();
    this.refreshShop();
    this.audio.setTheme('tiem');
    if (this.crew().includes('hac-tu')) {
      this.addDog();
      this.dog!.object.position.set(-3.3, 0, 3.4);
      this.dog!.object.rotation.y = 2.2;
    }
    this.moreGuests = false;
    this.player.pos = { x: -1.5, z: 0.9 };
    this.visit();
  }

  /** Mời vị khách kế tiếp vào tiệm; người trước đi khuất mới tới người sau. */
  private moreGuests = false;
  private visit(): void {
    const v = VISITS.find((x) => progressOf(this.state, x.after).cleared && !progressOf(this.state, x.after + 1).cleared && !this.state.seen.includes(x.seen));
    if (v) {
      this.receive(v.who, v.lines, () => {
        this.commit({ ...this.state, seen: [...this.state.seen, v.seen] });
        this.hud.toast(v.hint, 'good');
        if (v.gift) {
          this.give(...v.gift);
          this.carry(v.gift[0]);
          this.hud.toast(`Nhận ${v.gift[1]} ${lower(ITEMS[v.gift[0]].name)}.`, 'good');
        }
        if (v.end) this.open(screens.message(this, ...v.end));
      });
    }
  }
  private addDog(): void { this.dog = createDog(); this.world.scene.add(this.dog.object); }
  refreshShop(): void { this.shop?.setRelicShown(this.state.relics.length > 0); }

  startCase(caseId: number): void {
    this.caseId = caseId;
    this.commit({ ...rest(this.state), night: this.state.night + 1 });
    this.house = (WORLDS[caseId] ?? createTaDaoHouse)();
    this.enterWorld(this.house);
    this.mode = 'case';
    this.clearScreens();
    this.stats = statsAt(levelOf(this.state.tuVi));
    this.lockOn = true;
    this.whisper = { next: 25, left: 0, yaw: 0 };
    this.outro = -1;
    this.outcome = null;
    for (const c of progressOf(this.state, caseId).clues) this.house.setFound(c);
    this.audio.setTheme(this.house.theme);
    this.hud.toast(this.house.intro);
    this.settle(this.house);
    this.rehearse();
  }

  /** Tà vật dựng sẵn từ lúc vào màn, chờ tới trận mới hiện. */
  private spare: Ghost | null = null;
  /** Vẽ thử tà vật hai khung (đặc rồi mờ), kèm đàn nhỏ và dấu hiệu chiêu, để card đồ họa biên dịch trước, vào trận khỏi khựng. */
  private rehearse(): void {
    const g = this.spare = (GHOSTS[caseById(this.caseId).enemy!] ?? createGhost)();
    this.summonExtras();
    const culled: THREE.Object3D[] = [];
    g.object.traverse((o) => { if (o.frustumCulled) { culled.push(o); o.frustumCulled = false; } });
    const hidden: THREE.Object3D[] = [];
    for (const root of [this.swarm?.object, this.hazards?.object]) root?.traverse((o) => { if (o.frustumCulled) { culled.push(o); o.frustumCulled = false; } if (!o.visible) { hidden.push(o); o.visible = true; } });
    this.world.scene.add(g.object);
    for (const v of [1, 0.5]) { g.setPresence(v); g.animate(0, { speed: 0, state: 'idle' }); this.view.render(); }
    this.world.scene.remove(g.object);
    for (const o of culled) o.frustumCulled = true;
    for (const o of hidden) o.visible = false;
    g.setPresence(0);
  }

  leaveCase(msg: string): void {
    this.startShop();
    this.hud.toast(msg);
  }

  /** Đưa dân làng và người quen vào cảnh. */
  private settle(h: CaseWorld): void {
    const add = (id: string, outfit: Outfit, pos: Vec2, yaw: number, state: ActorState, cone: Npc['cone'], y = 0, fight: ActorState | null = null, blank = false) => {
      const actor = createHuman(outfit);
      h.scene.add(actor.object);
      if (cone) h.scene.add(cone);
      const casters: THREE.Object3D[] = [];
      actor.object.traverse((o) => { if (o.castShadow) casters.push(o); });
      this.npcs.push({ id, actor, pos, yaw, y, state, fight, rose: false, blank, cone, casters, cast: true });
    };
    for (const p of h.people) add(p.id, p.outfit, p.pos, p.yaw, p.pose ?? (p.tied ? 'tied' : 'idle'), null, p.y, p.fight, p.extra && !p.awake);
    if (h.lure) this.lure = new Lure(h.lair, h.arena);
    if (!h.patrols.length) return;
    const tall = h.walls.filter((b) => !b.low);
    this.watch = new Watch(h.patrols, (a, b) => {
      const n = Math.ceil(dist(a, b) / 0.2);
      for (let i = 1; i < n; i++) if (tall.some((t) => inBox({ x: a.x + ((b.x - a.x) * i) / n, z: a.z + ((b.z - a.z) * i) / n }, t))) return true;
      return false;
    });
    this.watch.people.forEach((w, i) => {
      const g = new THREE.CircleGeometry(SIGHT, 22, -Math.PI / 2 - HALF_ANGLE, HALF_ANGLE * 2);
      g.rotateX(-Math.PI / 2);
      const cone = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffb04a, transparent: true, opacity: 0.1, depthWrite: false }));
      cone.position.y = 0.045;
      add(`tuan-${i}`, 'dan-lang', w.pos, w.yaw, 'walk', cone);
    });
  }

  private stepNpcs(dt: number, active: boolean): void {
    const w = this.watch;
    const p = this.player;
    if (w && active && !this.fight) {
      const running = p.state === 'run' || p.dashLeft > 0;
      if (w.step(dt, p.pos, running)) { this.caught(); return; }
      if (w.alert > 0.2 && !this.warned) { this.warned = true; this.audio.sfx('bi-lo'); }
      if (w.alert <= 0) this.warned = false;
    }
    const thralls = this.fight?.phase === 'combat' ? this.fight.thralls : null;
    const bound = this.house!.people.filter((x) => x.thrall);
    for (const n of this.npcs) {
      const th = thralls?.list[bound.findIndex((x) => x.id === n.id)];
      if (th && !th.awake) n.rose = true;
      // Người nằm sẵn trên giường chỉ rời chỗ khi bị mê dựng dậy
      if (th && (n.rose || !n.fight)) { n.pos = th.pos; n.yaw = th.yaw; n.y = 0; }
      const led = n.id === 'dieu-duong' && this.house!.tow ? this.house!.tow.path[0]! : null; const tow = led ? this.fight?.tow : null;
      if (tow) { const s = tow.soul; if (tow.pulling && dist(s, n.pos) > 1e-4) n.yaw = Math.atan2(s.x - n.pos.x, s.z - n.pos.z); n.pos = s; } else if (led && this.fight?.phase === 'combat') n.pos = { ...led };
      n.actor.setCharmed?.(n.blank || (!!th && !th.awake));
      const i = n.cone ? Number(n.id.slice(5)) : -1;
      const v = i >= 0 ? w!.people[i]! : null;
      if (v) {
        n.yaw = v.yaw;
        n.cone!.position.set(v.pos.x, 0.045, v.pos.z);
        n.cone!.rotation.y = v.yaw;
        n.cone!.material.color.setHex(v.alert > 0 ? 0xff3a1c : 0xffb04a);
        n.cone!.material.opacity = 0.09 + v.alert * 0.25;
      }
      const o = n.actor.object;
      const away = dist(n.pos, p.pos);
      const near = this.fight ? !!th || !!n.fight : away < 22;
      // Đèn chỉ rọi quanh người chơi: ai đứng xa thì bóng không thấy được, khỏi vẽ
      if ((away < 6) !== n.cast) { n.cast = away < 6; for (const c of n.casters) c.castShadow = n.cast; }
      o.visible = near;
      if (n.cone) n.cone.visible = near;
      if (!near) continue;
      o.position.set(n.pos.x, n.y, n.pos.z);
      o.rotation.y = n.yaw;
      if (tow) { n.actor.animate(dt, { speed: tow.pulling ? 1 : 0, state: tow.pulling ? 'walk' : 'idle' }); continue; }
      if (this.fight && n.fight && (!th || (th.awake && !th.moving))) { n.actor.animate(dt, { speed: 0, state: n.fight }); continue; }
      if (th) { n.actor.animate(dt, { speed: th.moving ? 1.4 : 0, state: th.awake ? (th.moving ? 'walk' : 'idle') : 'guard' }); continue; }
      const moving = !!v?.moving;
      n.actor.animate(dt, { speed: moving ? 1 : 0, state: v ? (moving ? 'walk' : 'idle') : n.state });
      if (this.speaker && this.talkTo === n.id) this.faceShot(n.pos, n.y + (n.state === 'tied' ? 0.8 : 1.6));
    }
  }
  private talkTo = '';

  private caught(): void {
    this.player.pos = { ...this.house!.spawn };
    this.player.yaw = this.house!.spawnYaw;
    this.cam.snap(this.house!.spawnYaw);
    this.view.blackNow();
    this.stats.tamTri = Math.max(1, this.stats.tamTri - 10);
    this.audio.sfx('goi-sau-lung');
    this.warned = false;
    if (this.amNhan) this.setEye(false);
    this.guide = null;
    this.hud.toast('Dân làng lôi bạn ra cổng. Tâm trí -10. Nấp sau tường khi họ quay mặt lại.', 'bad');
  }

  private enterWorld(w: World): void {
    this.leaveWorld();
    this.world = w;
    this.view.setScene(w.scene);
    this.view.blackNow();
    this.view.fadeTo = 0;
    this.view.warm = this.house === w ? this.house.warm : 1;
    const actor = createHuman('luc-phi');
    const light = new THREE.PointLight(0xffa552, 3.6, 7.5, 1.5);
    const key = new THREE.SpotLight(0xffc18a, KEY_POWER, 13, 0.6, 0.8, 1.5);
    key.castShadow = this.settings.quality === 'cao';
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0015;
    key.shadow.normalBias = 0.03;
    key.shadow.camera.near = 3.5; // bỏ qua xà trần và đà cửa nằm giữa đèn và nhân vật
    w.scene.add(actor.object, light, key, key.target);
    this.player = { actor, pos: { ...w.spawn }, yaw: w.spawnYaw, state: 'idle', hold: 0, dash: { x: 0, z: 0 }, dashLeft: 0, dashCd: 0, step: 0, light, key };
    this.fx = new Effects(w.scene, this.settings.quality, this.house === w ? this.house.dust : 0xb08850);
    this.cam.snap(w.spawnYaw);
  }

  private leaveWorld(): void {
    if (!this.world) return;
    this.fx.dispose();
    this.hazards?.dispose(); this.hazards = null; this.flesh = []; this.greyed = 0;
    this.guest?.actor.dispose();
    this.guest?.fan?.dispose();
    this.guest = null;
    this.npcs.forEach((n) => n.actor.dispose());
    this.npcs = [];
    this.watch = null;
    this.lure = null;
    this.helper?.dispose();
    this.helper = null;
    this.dog?.dispose();
    this.dog = null;
    this.barking = 0;
    this.guide = null;
    this.speaker = null;
    this.ghost?.dispose();
    this.ghost = null;
    for (const g of this.fakes) g.dispose();
    this.fakes = [];
    this.swarm?.dispose();
    this.swarm = null;
    this.spare?.dispose();
    this.spare = null;
    this.fight = null;
    this.player.actor.dispose();
    this.player.key.dispose();
    this.player.light.dispose();
    this.world.dispose();
    if (this.world === this.house) this.house = null;
    if (this.world === this.shop) this.shop = null;
    this.amNhan = false;
    this.view.room = null;
    this.view.mad = 0;
    this.view.eye = 0;
  }

  /* ---------- Vòng mô phỏng ---------- */

  private step(dt: number): void {
    this.time += dt;
    const top = this.stack.at(-1);
    const wasPaused = this.paused;
    if (top) top.handle(this.input, dt);
    if (!wasPaused && !this.paused) {
      if (this.mode === 'shop') this.stepShop(dt, !top);
      else if (this.mode === 'case') this.stepCase(dt * (top?.slow ?? 1), !top);
    } else if (this.mode === 'title') this.stepTitle(dt);
    this.audio.setPaused(this.paused && this.mode !== 'title');
    this.view.update(dt);
    this.hud.tick(dt);
    this.input.endFrame();
  }

  private stepTitle(dt: number): void {
    this.world.update(dt);
    this.fx.update(dt, { x: 0, z: 1 });
    this.player.actor.object.visible = false;
    this.player.key.position.set(1, 2.8, 2);
    this.player.key.target.position.set(1.5, 0, -2);
    this.player.light.position.set(2.5, 1.6, 0.5);
    const a = Math.sin(this.time * 0.1) * 0.22;
    this.view.camera.position.set(-1.2 + a * 3, 1.75, 3.9);
    this.view.camera.lookAt(0.6 + a, 1.45, -2);
  }

  private stepShop(dt: number, active: boolean): void {
    this.world.update(dt);
    this.dog?.animate(dt, 'idle');
    this.movePlayer(dt, active, WALK, null);
    const near = this.nearest();
    if (active) {
      if (this.input.pressed('pause')) this.open(screens.pauseMenu(this));
      else if (this.input.pressed('relicBag')) this.open(bag(this));
      else if (this.input.pressed('map')) this.open(screens.worldMap(this));
      else if (this.input.pressed('interact') && near) {
        this.audio.sfx('menu');
        this.open({ quay: screens.counter, ke: screens.shelf, 'ban-bua': screens.desk, 'ban-do': screens.worldMap }[near.id]!(this));
      }
    }
    if (this.guest) this.stepGuest(dt);
    else if (this.moreGuests && !this.stack.length) { this.moreGuests = false; this.visit(); }
  }

  private stepGuest(dt: number): void {
    const { actor, fan, leaving } = this.guest!;
    const p = actor.object.position;
    if (leaving) {
      const to = p.z < 2.6 && Math.abs(p.x) > 0.1 ? { x: 0, z: 2.8 } : { x: 0, z: 8 };
      const d = Math.hypot(to.x - p.x, to.z - p.z) || 1;
      p.x += ((to.x - p.x) / d) * 1.7 * dt;
      p.z += ((to.z - p.z) / d) * 1.7 * dt;
      actor.object.rotation.y = Math.atan2(to.x - p.x, to.z - p.z);
      if (p.z > 7) {
        this.world.scene.remove(actor.object);
        if (fan) this.world.scene.remove(fan.object);
        actor.dispose();
        fan?.dispose();
        this.guest = null;
        this.moreGuests = true;
        return;
      }
    }
    actor.animate(dt, { speed: leaving ? 1.7 : 0, state: leaving ? 'walk' : 'idle' });
    if (fan) {
      fan.object.position.set(p.x, 0, p.z);
      fan.object.rotation.y = actor.object.rotation.y;
      fan.update(this.time);
    }
    if (this.speaker) this.faceShot(p, fan ? 1.49 : 1.6);
  }

  /** Máy cận mặt người nói, qua vai người nghe. */
  private faceShot(guest: Vec2, height: number): void {
    const me = this.player.pos;
    const own = this.speaker === 'Lục Phi';
    const [at, from] = own ? [me, guest] : [guest, me];
    const d = dist(at, from) || 1;
    const f = { x: (from.x - at.x) / d, z: (from.z - at.z) / d };
    const s = own ? -0.42 : 0.42;
    const y = own ? 1.58 : height;
    this.view.camera.position.set(at.x + f.x * 0.8 - f.z * s * 0.75, y, at.z + f.z * 0.8 + f.x * s * 0.75);
    this.view.camera.lookAt(at.x, y - 0.1, at.z);
    // Đèn chân dung: một nguồn dịu, chếch trên cao, để khối mặt nổi rõ
    const { key, light } = this.player;
    key.position.set(at.x + f.x * 1.3 + f.z * s * 2.4, y + 0.75, at.z + f.z * 1.3 - f.x * s * 2.4);
    key.target.position.set(at.x, y - 0.05, at.z);
    key.intensity = 3.4;
    light.intensity = 0.25;
  }

  private stepCase(dt: number, active: boolean): void {
    const house = this.house!;
    house.update(dt);
    if (this.outro >= 0) { this.stepOutro(dt); return; }
    const p = this.player;
    const i = this.input;
    if (active && i.pressed('pause')) { this.open(screens.pauseMenu(this)); return; }
    if (active && i.pressed('bag')) { this.open(screens.notebook(this, this.caseId, !!this.fight)); return; }
    if (active && i.pressed('relicBag')) {
      if (this.fight && !this.canUseRelic) this.refuse('Đang làm nghi thức, không mở túi được.');
      else { this.open(bag(this)); return; }
    }
    if (active && i.pressed('nextTalisman')) this.cycleTalisman();
    if (active && i.pressed('amNhan')) this.toggleEye();
    if (active) ([0, 1, 2] as const).forEach((k) => { if (i.pressed(`staff${k + 1}` as 'staff1')) this.callStaff(k); });
    this.stepEye(dt);
    if (this.fight) this.stepFight(dt, active);
    else this.stepExplore(dt, active);
    if (this.mode !== 'case' || !this.house) return;
    this.stepNpcs(dt, active);
    this.stepMind(dt);
    const enemyAt = this.ghost ? this.ghost.object.position : house.lair;
    const d = dist(p.pos, enemyAt);
    this.audio.setTension(tensionFor(d));
    house.setDread(this.settings.reduceFlash ? 0 : this.fight ? 0.8 : tensionFor(d) * 0.35);
  }

  private stepExplore(dt: number, active: boolean): void {
    const house = this.house!;
    const i = this.input;
    if (this.stepLure(dt, active)) return;
    const max = statsAt(levelOf(this.state.tuVi));
    if (!this.amNhan) this.stats.phapLuc = Math.min(max.phapLuc, this.stats.phapLuc + dt);
    if (!active) return;
    const near = this.nearest();
    if (i.pressed('interact') && near) this.useSpot(near);
    if (!this.house || this.fight) return;
    if (i.pressed('capture')) this.refuse('Chưa thấy nó đâu. Tìm cách gọi nó ra.');
    if (i.pressed('talisman')) this.exploreTalisman(house);
    ([0, 1, 2] as const).forEach((k) => {
      if (i.pressed(`relic${k + 1}` as 'relic1')) this.refuse('Tà vật chỉ dùng khi đấu pháp.');
      if (!i.pressed(`item${k + 1}` as 'item1')) return;
      const id = this.state.loadout.items[k];
      if (!id) return;
      if (!ITEMS[id].mana) this.refuse(`${ITEMS[id].name} chỉ dùng khi đấu pháp.`);
      else if (this.state.items[id] < 1) this.refuse(`Hết ${ITEMS[id].name}`);
      else if (this.stats.phapLuc >= max.phapLuc) this.refuse('Pháp lực đang đầy.');
      else {
        this.commit(consume(this.state, 'item', id));
        this.stats.phapLuc = Math.min(max.phapLuc, this.stats.phapLuc + ITEMS[id].mana);
        this.audio.sfx('manh-moi');
      }
    });
  }

  /** Hương mê trong Phật đường. Trả về true khi đang mất hồn, không làm gì khác được. */
  private stepLure(dt: number, active: boolean): boolean {
    const l = this.lure;
    const ev = l && active ? l.step(dt, this.player.pos) : null;
    this.movePlayer(dt, active, WALK, null, l && l.charmed > 0 ? l.center : null);
    if (!l) return false;
    if (ev === 'charmed') { this.audio.sfx('goi-sau-lung'); this.view.hurtPulse(0.4); this.hud.toast('Mùi hương ngọt lịm. Chân bạn tự bước về phía tượng.', 'bad'); }
    if (ev === 'taken') { this.taken(); return true; }
    if (!l.charmed) return false;
    if (active && this.input.pressed('capture') && l.bite()) this.spitBlood();
    return true;
  }

  private spitBlood(): void {
    if (!this.fight) this.stats.duongKhi = Math.max(1, this.stats.duongKhi - BITE_COST);
    this.audio.sfx('can-luoi');
    this.view.hurtPulse(0.6);
    const p = this.player;
    this.fx.play('mau-luoi', { x: p.pos.x + Math.sin(p.yaw) * 0.4, z: p.pos.z + Math.cos(p.yaw) * 0.4 });
    this.hud.toast(this.fight ? 'Máu đầu lưỡi phun trúng nó. Nó hở sườn rồi!' : 'Đau điếng, nhưng tỉnh rồi. Còn yên được một lúc.', 'good');
  }

  /** Bị mê tới cùng: quỳ lạy trước tượng tới khi quản gia lôi ra. */
  private taken(): void {
    this.player.pos = { x: 0, z: 1.2 };
    this.player.yaw = 0;
    this.cam.snap(0);
    this.view.blackNow();
    this.stats.tamTri = Math.max(1, this.stats.tamTri - 15);
    if (this.amNhan) this.setEye(false);
    this.hud.toast('Quản gia lôi bạn ra ngoài. Bạn đã quỳ lạy từ lúc nào. Tâm trí -15.', 'bad');
  }

  private crew(): StaffId[] { return STAFF_IDS.filter((id) => id in this.state.staff); }

  private callStaff(slot: number): void {
    const id = this.crew()[slot];
    if (!id) return this.refuse(slot || this.crew().length ? 'Ô nhân viên này còn trống.' : 'Tiệm chưa có nhân viên. Người đầu tiên theo về sau vụ 2.');
    if (!this.fight) return this.refuse(`${STAFF[id].name} chỉ ra tay khi đấu pháp.`);
    const e = this.fight.combat.enemyPos;
    const p = this.player.pos;
    const d = dist(e, p) || 1;
    this.showFight([this.fight.callStaff(id, { x: e.x + ((p.x - e.x) / d) * 1.25, z: e.z + ((p.z - e.z) / d) * 1.25 })]);
  }

  private exploreTalisman(house: CaseWorld): void {
    const t = TALISMANS[this.talisman];
    if (!t.guide) return this.refuse(`Bùa ${t.name.toLowerCase()} chỉ dùng khi đấu pháp.`);
    if (this.state.talismans[this.talisman] < 1) return this.refuse('Hết bùa dẫn lộ');
    const found = progressOf(this.state, this.caseId).clues;
    const left = house.interactables.filter((x) => caseById(this.caseId).clues.some((c) => c.id === x.id) && !found.includes(x.id));
    const to = left.sort((a, b) => dist(a.pos, this.player.pos) - dist(b.pos, this.player.pos))[0];
    if (!to) return this.refuse('Không còn manh mối nào để tìm.');
    const paid = payMana(this.stats, t.mana);
    if (!paid) return this.refuse('Không đủ pháp lực');
    this.stats = paid;
    this.commit(consume(this.state, 'talisman', this.talisman));
    this.guide = { to: to.pos, left: t.guide, tick: 0 };
    this.pose('cast', 0.4);
    this.audio.sfx('bua');
    if (to.needsAmNhan) this.hud.toast('Vệt sáng dẫn tới chỗ phải nhìn bằng Âm Nhãn (Q).');
  }
  private guide: { to: Vec2; left: number; tick: number } | null = null;

  private useSpot(s: Interactable): void {
    const house = this.house!;
    if (s.id === 'cua-ra') { this.open(screens.confirm(this, 'Rút lui về tiệm?', 'Giữ nguyên manh mối. Chỉ mất vật phẩm đã dùng.', 'Rút lui', () => this.leaveCase('Bạn đã rút lui. Manh mối vẫn còn trong sổ tay.'))); return; }
    const def = caseById(this.caseId);
    if (s.id === def.key?.spot) {
      const { item, qty } = def.key;
      this.give(item, qty);
      house.setTaken(s.id);
      this.audio.sfx('nep');
      this.hud.toast(`Lấy được ${qty} ${lower(ITEMS[item].name)}.`, 'good');
      return;
    }
    if (s.id === def.summon.spot) { const cue = ({ 'xe-thuoc': 'banh-xe', 'giuong-so-chin': 'nhua-den', 'quan-tai-nut': 'nap-quan', 'cay-trang': 'hoa-no', 'qua-do': 'chuoi-la', 'be-mat-na': 'mat-cuoi', 'cua-thuong-xa': 'bong-vo', 'cua-phong-tro': 'lan-nuoc', 'chuong-lop': 'chuong-lop', 'dau-hi': 'mat-cuoi', 'day-dua': 'dua-khoc', 'ao-huyet': 'chan-mau', 'bia-duong': 'xich-le', 'lo-bun': 'vach-bun', 'bon-tam': 'ong-sui', 'vai-dua': 'ret-phong', 'ho-bia': 'gai-bia', 'hoc-chay': 'tay-go', 'giuong-144': 'xich-le', 'hoa-chuoi': 'cuoi-nhe', 'cai-trong': 'trong-voi', 'dong-ho-hem': 'dau-bay', 'chuong-nai': 'heo-rong', 'cua-so-nha': 'heo-tho' } as const)[s.id as 'chuong-lop']; this.startFight(); if (cue ?? s.sfx) this.audio.sfx((cue ?? s.sfx)!); return; }
    if (s.id === 'ho-tu') { this.talkHoTu(house); return; }
    const talk = screens.TALK_BY_CASE[this.caseId]?.[s.id] ?? screens.TO_GIA[s.id];
    if (talk) {
      const n = this.npcs.find((x) => x.id === s.id)!;
      const { yaw } = n;
      const p = this.player.pos;
      if (n.state !== 'down') n.yaw = Math.atan2(p.x - n.pos.x, p.z - n.pos.z);
      this.talkTo = s.id;
      this.open(screens.dialogue(this, talk, () => { this.talkTo = ''; n.yaw = yaw; }));
      return;
    }
    const clue = caseById(this.caseId).clues.find((c) => c.id === s.id)!;
    if (progressOf(this.state, this.caseId).clues.includes(s.id)) { this.hud.toast(clue.text); return; }
    if (s.needsAmNhan && !this.amNhan) { this.refuse('Lạnh gáy, nhưng không thấy gì. Thử Âm Nhãn (Q).'); return; }
    if (CLUE_TALK[s.id] && this.talkTo !== s.id) {
      this.talkTo = s.id;
      this.open(screens.dialogue(this, CLUE_TALK[s.id]!, () => { this.useSpot(s); this.talkTo = ''; }));
      return;
    }
    this.commit(addClue(this.state, this.caseId, s.id));
    house.setFound(s.id);
    this.audio.sfx('manh-moi');
    if (s.id === 'guong-phu-vai') { this.stats.tamTri = Math.max(1, this.stats.tamTri - 10); this.audio.sfx('goi-sau-lung'); this.view.hurtPulse(0.4); }
    if (s.id === 'cua-so') { this.stats.tamTri = Math.max(1, this.stats.tamTri - 6); this.audio.sfx('nhai'); this.view.hurtPulse(0.3); }
    if (s.id === 'mat-xanh') { this.stats.tamTri = Math.max(1, this.stats.tamTri - 6); this.audio.sfx('cuoi-lanh'); this.view.hurtPulse(0.3); }
    if (s.id === 'cong-quan-tai' || s.id === 'bong-kinh') { this.stats.tamTri = Math.max(1, this.stats.tamTri - 6); this.audio.sfx(s.id === 'bong-kinh' ? 'goi-sau-lung' : 'ken-cuoi'); this.view.hurtPulse(0.3); }
    if (s.id === 'mat-nuoc' || s.id === 'cuu-non' || s.id === 'coc-cu') { this.stats.tamTri = Math.max(1, this.stats.tamTri - 6); this.audio.sfx(s.id === 'mat-nuoc' ? 'song-nuoc' : s.id === 'cuu-non' ? 'cuu-keu' : 'nhai'); this.view.hurtPulse(0.3); }
    if (s.id === 'tin-nhan' || s.id === 'mat-meo' || s.id === 'radio' || s.id === 'chuong-kin') { this.stats.tamTri = Math.max(1, this.stats.tamTri - 6); this.audio.sfx(({ 'tin-nhan': 'chuong-may', 'mat-meo': 'go-cua-dai', radio: 'radio', 'chuong-kin': 'gu' } as const)[s.id]); this.view.hurtPulse(0.3); }
    if (s.id === 'mach-do' || s.id === 'khoa-da' || s.id === 'lo-trong-vach') { this.stats.tamTri = Math.max(1, this.stats.tamTri - 6); this.audio.sfx(({ 'mach-do': 'tim-dap', 'khoa-da': 'hat-ru', 'lo-trong-vach': 'gieng-hut' } as const)[s.id]); this.view.hurtPulse(0.3); }
    if (s.id === 'dao-mau') this.audio.sfx('thit-khep');
    if (s.id === 'dau-chan-tim') this.audio.sfx('giay-go');
    if (s.id === 'vang-gia' || s.id === 'long-qua' || s.id === 'dau-chan-nho') { this.stats.tamTri = Math.max(1, this.stats.tamTri - 6); this.audio.sfx(({ 'vang-gia': 'nuoc-xoay', 'long-qua': 'qua-keu', 'dau-chan-nho': 'meo-gao' } as const)[s.id]); this.view.hurtPulse(0.3); }
    if (s.id === 'vet-nuoc' || s.id === 'cua-ham' || s.id === 'dinh-go') { this.stats.tamTri = Math.max(1, this.stats.tamTri - 6); this.audio.sfx(({ 'vet-nuoc': 'hat-binh', 'cua-ham': 'bao-khoc', 'dinh-go': 'gai-ngua' } as const)[s.id]); this.view.hurtPulse(0.3); }
    if (s.id === 'xo-do') this.audio.sfx('xuong-roi');
    if (s.id === 'hu-den') this.audio.sfx('nho-to');
    if (s.id === 'mo-coc') this.audio.sfx('coc-keu');
    if (s.id === 'guong-dam') this.audio.sfx('coc-hai');
    if (s.id === 'mong-goi') this.audio.sfx('gai-ngua');
    if (s.id === 'vet-gian' || s.id === 'gam-xe' || s.id === 'cai-bong' || s.id === 'hang-ngam') { this.stats.tamTri = Math.max(1, this.stats.tamTri - 6); this.audio.sfx(({ 'vet-gian': 'gian-bo', 'gam-xe': 'mich-hat', 'cai-bong': 'cuoi-lanh', 'hang-ngam': 'dat-rung' } as const)[s.id]); this.view.hurtPulse(0.3); }
    if (s.id === 'vet-mang' || s.id === 'chim-bo-cay' || s.id === 'khuon-mat' || s.id === 'tieng-goi') { this.stats.tamTri = Math.max(1, this.stats.tamTri - 6); this.audio.sfx(({ 'vet-mang': 'doi-gao', 'chim-bo-cay': 'can-nen', 'khuon-mat': 'cuoi-lanh', 'tieng-goi': 'bao-khoc' } as const)[s.id]); this.view.hurtPulse(0.3); }
    if (s.id === 'tieng-dem' || s.id === 'ao-den' || s.id === 'dau-bup-be' || s.id === 'dua-mat-nguoi' || s.id === 'lao-lam-vuon') { this.stats.tamTri = Math.max(1, this.stats.tamTri - 6); this.audio.sfx(({ 'tieng-dem': 'goi-ten', 'ao-den': 'gio-am', 'dau-bup-be': 'mat-cuoi', 'dua-mat-nguoi': 'dua-khoc', 'lao-lam-vuon': 're-len' } as const)[s.id]); this.view.hurtPulse(0.3); }
    if (s.id === 'dau-xich' || s.id === 'con-chach' || s.id === 'day-chuyen' || s.id === 'dau-vai') { this.stats.tamTri = Math.max(1, this.stats.tamTri - 6); this.audio.sfx(({ 'dau-xich': 'xich-le', 'con-chach': 'chach-can', 'day-chuyen': 'ong-sui', 'dau-vai': 'bo-da' } as const)[s.id]); this.view.hurtPulse(0.3); }
    if (s.id === 'den-cay') this.audio.sfx('nen');
    if (s.id === 'ga-dan') this.audio.sfx('ga-xu');
    if (s.id === 'o-rach') this.audio.sfx('o-bung');
    if (s.id === 'vong-hon') this.audio.sfx('tien-giay');
    if (s.id === 'tuong-bun' || s.id === 'xe-chim') this.audio.sfx('go-vach');
    if (s.id === 'kich-ban' || s.id === 'ong-nuoc' || s.id === 'loi-hinh-tu' || s.id === 'thung-giay') this.audio.sfx('giay');
    if (s.sfx) this.audio.sfx(s.sfx);
    const seenBy = ({ 'hai-trai-tim': 'tim-dap', 'sen-do-nen': 'nhua-den', 'bui-do': 'nap-quan', 'hoa-ken': 'cung-lay', 'cuong-qua': 'tim-dap', 'mat-na-den': 'mat-cuoi', 'vo-gia': 'cuoi-nhe', 'phong-nuoc': 'lan-nuoc', 'da-den': 'gai-bia', 'hoc-sau': 'sau-rit', 'khoi-den': 'xich-le', 'mat-guong': 'cuoi-nhe', 'da-trong': 'trong-voi', 'cai-xac': 'dau-bay', 'mat-trong-chuong': 'heo-tho', 'xuong-heo-rung': 'heo-tho' } as const)[s.id as 'da-den' | 'hoc-sau'];
    if (seenBy) { this.stats.tamTri = Math.max(1, this.stats.tamTri - 6); this.audio.sfx(seenBy); this.view.hurtPulse(0.3); }
    if (s.id === 'cay-tao') this.audio.sfx('bung-doi');
    if (s.id === 'cau-trong' || s.id === 'so-nam-duong' || s.id === 'so-cong' || s.id === 'giay-dan-cua' || s.id === 'ho-so-thanh-son' || s.id === 'bang-phan-ca' || s.id === 'bien-ban-mo' || s.id === 've-so' || s.id === 'anh-vo-chong') this.audio.sfx('giay');
    if (s.id === 'mo-gio' || s.id === 'tam-di-anh') this.audio.sfx('nap-quan');
    if (s.id === 'co-do' || s.id === 'canh-hoa-kho' || s.id === 'canh-tay-ao') this.audio.sfx('chuoi-la');
    if (s.id === 'bong-bay') this.audio.sfx('bong-khoc');
    if (s.id === 'sau-gieng') this.audio.sfx('sau-rit');
    if (s.id === 'tui-dui') this.audio.sfx('trong-cac');
    if (s.id === 'chuong-hoang-vi' || s.id === 'mang-cam') this.audio.sfx('heo-tho');
    if (s.id === 'cay-doi' || s.id === 'than-chuoi') this.audio.sfx(s.id === 'cay-doi' ? 'go-vach' : 'chuoi-la');
    if (s.id === 'so-truc' || s.id === 'chuong-cu' || s.id === 'thu-tinh-tap' || s.id === 'the-chan') this.audio.sfx('giay');
    if (s.id === 'xe-thoc') this.audio.sfx('thoc-xuc');
    if (s.id === 'hop-kinh') this.audio.sfx('chuong-thi');
    if (s.id === 'vet-chay') this.audio.sfx('giay-chay');
    if (s.id === 'bup-be-vai') this.audio.sfx('bi-lan');
    if (s.id === 'giay-da') this.audio.sfx('thuoc-keo');
    if (s.id === 'tu-bep' || s.id === 'nam-chau') this.audio.sfx('nap-dong');
    if (s.id === 'hang-xom') this.audio.sfx('cho-sua');
    if (s.id === 'xi-mang') this.audio.sfx('chan-mau');
    if (s.id === 'thu-den' || s.id === 'giay-no' || s.id === 'so-diem-danh') this.audio.sfx('giay');
    if (s.id === 'bay-ruong') this.audio.sfx('nap-ruong');
    if (s.id === 'dua-no') this.audio.sfx('nem-dua');
    if (s.id === 'dau-cho') this.audio.sfx('xuong-roi');
    if (s.id === 'tam-quan') this.audio.sfx('canh-doi');
    if (s.id === 'dau-can') this.audio.sfx('can-nen');
    if (s.id === 'nhan-vang') this.audio.sfx('heo-ut');
    if (s.id === 'guong-mo') this.audio.sfx('lau-guong');
    if (s.id === 'tu-toc') this.audio.sfx('keo-cat');
    if (s.id === 'vang-doi') this.audio.sfx('vang-roi');
    if (s.id === 'ba-lo') this.audio.sfx('chau-run');
    if (s.id === 'dai-phat') this.audio.sfx('mich-hat');
    if (s.id === 'dau-xe') this.audio.sfx('coi-xe');
    if (s.id === 'moc-bup-be' || s.id === 'cong-tam') this.audio.sfx('rot-nuoc');
    if (s.id === 'quan-tai-giay' || s.id === 'nu-trang') this.audio.sfx('giay');
    if (s.id === 'mam-co' || s.id === 'den-long') this.audio.sfx('chuot-rit');
    if (s.id === 'mau-hinh') this.audio.sfx('nap-quan');
    if (s.id === 'vet-cao') this.audio.sfx('mong-xa');
    if (s.id === 'ong-vu-bat') this.audio.sfx('muc-nuoc');
    if (s.id === 'goc-hoe') this.audio.sfx('vet-keu');
    if (s.id === 'vet-keo') this.audio.sfx('da-cang');
    if (s.id === 'dau-chan') this.audio.sfx('gio-am');
    if (s.id === 'cho-soi') this.audio.sfx('cho-kieu');
    if (s.id === 'doan-phim' || s.id === 're-tuong' || s.id === 'hat-xuong' || s.id === 'mua-ho') { this.stats.tamTri = Math.max(1, this.stats.tamTri - 6); this.audio.sfx(({ 'doan-phim': 'toc-sot', 're-tuong': 'gu', 'hat-xuong': 'xuc-xac', 'mua-ho': 'song-nuoc' } as const)[s.id]); this.view.hurtPulse(0.3); }
    if (s.id === 'soi-khoi' || s.id === 'hai-chu' || s.id === 'vet-nguoi') { this.stats.tamTri = Math.max(1, this.stats.tamTri - 6); this.audio.sfx(({ 'soi-khoi': 'gio-am', 'hai-chu': 'ken-cuoi', 'vet-nguoi': 'bao-khoc' } as const)[s.id]); this.view.hurtPulse(0.3); }
    if (s.id === 'bia-gioi') this.audio.sfx('mong-cao-da');
    if (s.id === 'tuong-khong-dau') this.audio.sfx('mo-go');
    if (s.id === 'khach-giay') this.audio.sfx('giay');
    if (s.id === 'chieu-bac') this.audio.sfx('bat-up');
    if (s.id === 'hai-dua-nho') this.audio.sfx('tre-khoc');
    if (s.id === 'bong-ba-lao' || s.id === 'goc-nhon') this.audio.sfx('gio-am');
    if (s.id === 'ket-sat') this.audio.sfx('dao-ngan');
    if (s.id === 'phong-cuong') this.audio.sfx('tre-khoc');
    if (s.id === 'mat-tren-tuong') this.audio.sfx('gio-am');
    if (s.id === 'dau-tay-tran') this.audio.sfx('gio-am');
    if (s.id === 'long-qua') this.audio.sfx('qua-keu');
    if (s.id === 'binh-sua') this.audio.sfx('tre-khoc');
    if (s.id === 'dong-tien') this.guide = { to: { x: house.door.minX + 0.8, z: house.door.maxZ }, left: 14, tick: 0 };
    this.hud.toast(`${clue.title}: ${clue.text}`, 'good');
    if (progressOf(this.state, this.caseId).clues.length === 3) this.hud.toast('Đủ để đoán rồi. Mở sổ tay (Tab).');
  }

  private give(item: ItemId, qty: number): void {
    this.commit({ ...this.state, items: { ...this.state.items, [item]: this.state.items[item] + qty } });
  }

  /** Tự xếp vào ô trống, hết ô thì thay ô đầu, để vào trận là dùng được ngay. */
  private carry(item: ItemId): void {
    if (this.state.loadout.items.includes(item)) return;
    const items = [...this.state.loadout.items];
    items[Math.max(0, items.indexOf(null))] = item;
    this.commit({ ...this.state, loadout: { ...this.state.loadout, items } });
  }

  private talkHoTu(house: CaseWorld): void {
    this.talkTo = 'ho-tu';
    this.open(screens.dialogue(this, progressOf(this.state, 2).cleared ? screens.HO_TU_QUAY_LAI : screens.HO_TU_CONG, () => {
      this.talkTo = '';
      house.setTaken('ho-tu');
      this.give('long-ga', 3);
      this.carry('long-ga');
      const slot = this.state.loadout.items.indexOf('long-ga');
      this.hud.toast(`Nhận 3 lông gà trống, phím ${keyName(this.input.codeOf(`item${slot + 1}` as 'item1'))} khi đấu pháp.`, 'good');
    }));
  }

  private startFight(): void {
    const house = this.house!;
    this.fight = new CaseFight(() => this.state, (s) => this.commit(s), {
      caseId: this.caseId, stats: this.stats, difficulty: this.settings.difficulty,
      lamps: house.lamps, enemyPos: house.enemySpawn, rng: Math.random, ...(house.sun ? { sun: house.sun } : {}),
      ...(house.statue ? { statue: house.statue } : {}),
      ...(house.hunt ? { hunt: house.hunt } : {}), ...(house.herd ? { herd: house.herd } : {}), ...(house.mirror ? { mirror: house.mirror } : {}),
      ...(house.blade ? { blade: house.blade } : {}), ...(house.souls ? { souls: house.souls } : {}), ...(house.head ? { head: house.head } : {}),
      ...(house.nails ? { nails: house.nails } : {}), ...(house.tide ? { tide: house.tide } : {}), ...(house.salt ? { salt: house.salt } : {}),
      ...(house.calls ? { calls: house.calls } : {}), ...(house.skin ? { skin: house.skin } : {}), ...(house.pack ? { pack: house.pack } : {}),
      ...(house.hair ? { hair: house.hair } : {}), ...(house.dice ? { dice: house.dice } : {}), ...(house.fish ? { fish: house.fish } : {}),
      ...(house.bow ? { bow: house.bow } : {}), ...(house.vigil ? { vigil: house.vigil } : {}),
      ...(house.ember ? { ember: house.ember } : {}), ...(house.shoes ? { shoes: house.shoes } : {}), ...(house.well ? { well: house.well } : {}),
      ...(house.wyrm ? { wyrm: house.wyrm } : {}), ...(house.ink ? { ink: house.ink } : {}), ...(house.ladle ? { ladle: house.ladle } : {}),
      ...(house.feed ? { feed: house.feed } : {}), ...(house.bind ? { bind: house.bind } : {}), ...(house.trade ? { trade: house.trade } : {}), ...(house.ruler ? { ruler: house.ruler } : {}),
      ...(house.jar ? { jar: house.jar } : {}), ...(house.smoke ? { smoke: house.smoke } : {}), ...(house.knots ? { knots: house.knots } : {}), ...(house.holes ? { holes: house.holes } : {}),
      ...(house.curb ? { curb: house.curb } : {}), ...(house.glass ? { glass: house.glass } : {}), ...(house.weigh ? { weigh: house.weigh } : {}), ...(house.fog ? { fog: house.fog } : {}), ...(house.kiln ? { kiln: house.kiln } : {}), ...(house.marbles ? { marbles: house.marbles } : {}), ...(house.trail ? { trail: house.trail } : {}), ...(house.trunks ? { trunks: house.trunks } : {}), ...(house.roots ? { roots: house.roots } : {}), ...(house.wash ? { wash: house.wash } : {}), ...(house.wind ? { wind: house.wind } : {}), ...(house.tower ? { tower: house.tower } : {}), ...(house.ash ? { ash: house.ash } : {}), ...(house.roll ? { roll: house.roll } : {}), ...(house.grain ? { grain: house.grain } : {}), ...(house.spray ? { spray: house.spray } : {}), ...(house.bell ? { bell: house.bell } : {}), ...(house.unwind ? { unwind: house.unwind } : {}), ...(house.drum ? { drum: house.drum } : {}), ...(house.ward ? { ward: house.ward } : {}), ...(house.peek ? { peek: house.peek } : {}), ...(house.knock ? { knock: house.knock } : {}), ...(house.pair ? { pair: house.pair } : {}), ...(house.liar ? { liar: house.liar } : {}), ...(house.lid ? { lid: house.lid } : {}), ...(house.moon ? { moon: house.moon } : {}), ...(house.snare ? { snare: house.snare } : {}), ...(house.faces ? { faces: house.faces } : {}), ...(house.tow ? { tow: house.tow } : {}), ...(house.lamp ? { lamp: house.lamp } : {}), ...(house.rite ? { rite: house.rite } : {}), ...(house.posts ? { posts: house.posts } : {}), arena: house.arena, ...(house.drains ? { drains: house.drains } : {}), ...(house.cover ? { cover: house.cover } : {}),
      ...(house.papers ? { papers: { doors: house.papers, from: house.papersFrom ?? 0, move: (from, d) => moveCircle(from, d, RADIUS, this.world.walls as Box[]) } } : {}),
      place: (at) => this.clearSpot(at),
      thralls: { at: house.people.flatMap((p) => p.thrall ?? []), move: (from, d) => moveCircle(from, d, RADIUS, this.world.walls as Box[]) },
    });
    this.stats = this.fight.combat.stats;
    house.walls.push(house.door);
    house.setDoor(true);
    this.view.room = house.arena;
    this.guide = null;
    this.ghost = this.spare ?? (GHOSTS[caseById(this.caseId).enemy!] ?? createGhost)();
    this.spare = null;
    this.shown = 1;
    if (this.crew().includes('ho-tu')) {
      this.helper = createHuman('ho-tu');
      this.helper.object.visible = false;
      this.world.scene.add(this.helper.object);
    }
    if (this.crew().includes('hac-tu')) { this.addDog(); this.dog!.object.visible = false; }
    this.presence = 0;
    this.summonExtras();
    this.world.scene.add(this.ghost.object);
    this.fx.play('hien-hinh', house.enemySpawn);
    this.audio.sfx('hien-hinh');
    this.audio.setTheme('dau-phap');
    this.view.flashPulse(0.35);
    if (!this.settings.reduceJumpScare) this.cam.addShake(0.2);
    // Đẩy người chơi lùi ra để không bị đánh ngay.
    this.player.pos = { x: house.fightStart.x, z: Math.max(this.player.pos.z, house.fightStart.z) };
  }

  /** Dựng sẵn bóng giả và các đàn nhỏ của tà vật này, để lúc đấu không khựng. */
  private summonExtras(): void {
    const def = ENEMIES[caseById(this.caseId).enemy!];
    if (def.decoy && !this.fakes.length) for (let i = 1; i < def.decoy.count; i++) { const g = GHOSTS[def.id]!(); g.setMode?.('gia'); g.object.visible = false; this.world.scene.add(g.object); this.fakes.push(g); }
    this.fx.stain(def.id === 'lao-gu' ? 0x8a1a1c : def.id === 'huyen-am' ? 0x6a060a : def.id === 'bun-linh' ? 0x4a3a24 : def.id === 'quy-bon' ? 0x0a1214 : def.id === 'thu-tinh' ? 0x6a5a20 : null);
    if (!this.hazards && def.attacks.some((a) => a.gale || a.cage || a.coil || a.wheel || a.plague || a.thread || a.kindle || a.drum || a.bounce || a.hex || a.twin || a.tar || a.wrap || a.bloom || a.pills || a.viper || a.balloons || a.dive || a.act)) { this.hazards = new Hazards(this.world.scene); this.hazards.extra.prime(def.attacks); this.hazards.acts.prime(def.attacks); }
    if (!this.swarm && def.attacks.some((a) => a.brood)) { this.swarm = def.id === 'hi-than' ? createLittleSmiles() : def.id === 'ac-quy' || def.id === 'bia-gai' ? createHungryOnes() : createBroods(def.id === 'lao-chuot' ? 'chuot' : 'gian'); this.world.scene.add(this.swarm.object); }
  }

  /** Chỗ trống gần điểm muốn hiện ra nhất, tính dần về phía người chơi. */
  private clearSpot(at: Vec2): Vec2 {
    const a = this.house!.arena;
    const p = this.player.pos;
    const m = 0.6;
    const q = { x: Math.min(a.maxX - m, Math.max(a.minX + m, at.x)), z: Math.min(a.maxZ - m, Math.max(a.minZ + m, at.z)) };
    for (let i = 0; i < 8; i++) {
      const s = { x: q.x + ((p.x - q.x) * i) / 8, z: q.z + ((p.z - q.z) * i) / 8 };
      if (!this.world.walls.some((w) => inBox(s, w, -0.3))) return s;
    }
    return q;
  }

  private stepFight(dt: number, active: boolean): void {
    const f = this.fight!;
    const i = this.input;
    const p = this.player;
    this.scaled = Math.max(0, this.scaled - dt);
    const enemy = f.combat.enemyPos;
    const ritual = f.phase === 'ritual';
    if (active && i.pressed('target')) this.lockOn = !this.lockOn;
    const dashReady = !f.combat.dodging;
    const charmed = f.combat.charm > 0;
    const own = f.hunt ?? f.herd ?? f.mirror ?? f.souls ?? f.head ?? f.nails ?? f.tide ?? f.salt ?? f.calls ?? f.skin ?? f.pack ?? f.hair ?? f.dice ?? f.fish ?? f.bow ?? f.vigil ?? f.ember ?? f.shoes ?? f.well ?? f.wyrm ?? f.ink ?? f.ladle ?? f.feed ?? f.bind ?? f.trade ?? f.ruler ?? f.jar ?? f.smoke ?? f.knots ?? f.holes ?? f.glass ?? f.weigh ?? f.fog ?? f.kiln ?? f.marbles ?? f.trail ?? f.trunks ?? f.roots ?? f.wind ?? f.tower ?? f.ash ?? f.roll ?? f.grain ?? f.spray ?? f.bell ?? f.unwind ?? f.drum ?? f.ward ?? f.peek ?? f.knock ?? f.pair ?? f.liar ?? f.lid ?? f.moon ?? f.snare ?? f.faces ?? f.tow ?? f.lamp ?? f.rite;
    const lost = f.combat.hidden > 0;
    const prey = f.hunt?.state === 'caught' ? f.hunt.pos : f.herd ? f.herd.soul : f.mirror ? f.mirror.pos : f.souls ? f.souls.soul.pos : f.head ? f.head.pos : f.nails ? f.nails.coffin : f.tide ? (f.tide.state === 'tide' || f.tide.state === 'lure' ? null : f.tide.pos) : f.salt ? f.salt.pos : f.calls ? f.calls.devices.find((q) => dist(q, p.pos) <= DEVICE_RANGE) ?? null : f.skin ? (f.skin.state === 'wait' ? null : f.skin.tip) : f.pack ? (f.pack.state === 'calm' ? f.pack.center : f.pack.hounds[f.pack.sneezable(p.pos)]?.pos ?? null) : f.dice ? f.dice.table : f.fish ? f.fish.pos : f.bow ? f.bow.statue : f.ember ? f.ember.pos : f.shoes ? (f.shoes.state === 'lock' ? f.shoes.lock : f.shoes.shoes.filter((q, n) => n !== f.shoes!.singing && q.cuts < CUTS_EACH).sort((a, b) => dist(a.pos, p.pos) - dist(b.pos, p.pos))[0]?.pos ?? null) : f.wyrm?.state === 'horn' ? f.wyrm.horn : f.ink ? f.ink.crows.map((q) => q.at).sort((a, b) => dist(a, p.pos) - dist(b, p.pos))[0] ?? null : f.ruler ? (f.ruler.state === 'master' ? { x: f.ruler.master.x, z: f.ruler.master.z - 0.75 } : f.ruler.puppets.map((q) => q.at).sort((a, b) => dist(a, p.pos) - dist(b, p.pos))[0] ?? null)
      : f.jar ? (f.jar.roach?.at ?? (f.jar.state === 'wall' && f.jar.panel(p.pos) >= 0 ? { x: f.jar.panels[f.jar.panel(p.pos)]!.x, z: f.jar.panels[f.jar.panel(p.pos)]!.z - 0.8 } : null))
      : f.smoke ? f.smoke.faces.map((q) => q.at).filter((q) => dist(q, p.pos) <= FACE_REACH).sort((a, b) => dist(a, p.pos) - dist(b, p.pos))[0] ?? null
      : f.holes ? f.holes.shade ?? f.holes.stirs.filter((q) => q.up).map((q) => f.holes!.holes[q.hole]!).sort((a, b) => dist(a, p.pos) - dist(b, p.pos))[0] ?? null
      : f.fog ? (f.fog.chair(p.pos) >= 0 ? { x: f.fog.chairs[f.fog.chair(p.pos)]!.x, z: f.fog.chairs[f.fog.chair(p.pos)]!.z - 1 } : null)
      : f.kiln?.arm ? { x: f.kiln.kilns[f.kiln.real]!.x, z: f.kiln.kilns[f.kiln.real]!.z - 0.8 }
      : f.rite ? f.rite.prey(p.pos) : f.trunks?.state === 'corner' ? f.trunks.pos : f.wind ? f.wind.beggar?.at ?? null : f.tower && f.tower.daze <= 0 ? f.tower.pos : f.pair ? f.pair.body : f.liar ? f.liar.spots[f.liar.near(p.pos)] ?? null : f.snare ? (f.snare.held > 0 ? f.snare.foe.at : null) : f.faces ? f.faces.faces[f.faces.near(p.pos)]?.at ?? null : f.tow ? f.tow.lures[f.tow.aim(p.pos)]?.at ?? null : f.ward ? (f.ward.dive ? f.ward.pos : null) : f.unwind ? f.unwind.girls.filter((q) => q.away <= 0 && dist(q.at, p.pos) <= 3).map((q) => q.at).sort((a, b) => dist(a, p.pos) - dist(b, p.pos))[0] ?? null : null;
    // Gõ tường, quất khói, đánh hang: mỗi lần bấm một nhát, giữ phím không tính, kẻo đánh nhầm liền tay
    const single = !!(f.jar ?? f.smoke ?? f.holes ?? f.fog ?? f.marbles ?? f.trunks ?? f.wind ?? f.tower ?? f.spray ?? f.unwind ?? f.drum ?? f.ward ?? f.knock ?? f.pair ?? f.liar ?? f.lid ?? f.snare ?? f.faces ?? f.tow ?? f.lamp ?? f.rite);
    if (f.rite && active && i.pressed('attack')) this.pose('attack', 0.28);
    const attack = active && (!ritual || !!f.rooster || !!own) && !charmed && ((!single && i.held('attack')) || i.pressed('attack'));
    const ring = f.combat.ring;
    if (attack) {
      // Tự quay về mục tiêu gần nhất: tà vật, người bị mê đang ôm tới, hoặc rắn con
      // Viên đan đang xì khói thì quất nó trước; bóng bay thì phải tự nhìn mà chọn quả, không ngắm hộ
      const drift = f.combat.drift; const pill = f.combat.pills?.list.filter((q) => q.fly <= 0 && dist(q.at, p.pos) <= 2).map((q) => q.at).sort((a, b) => dist(a, p.pos) - dist(b, p.pos))[0];
      const mark = f.combat.act?.prey(p.pos);
      const near = drift || mark === false ? { x: p.pos.x + Math.sin(this.cam.yaw), z: p.pos.z + Math.cos(this.cam.yaw) } : pill ? pill : mark ? mark : ring ? this.aimed(ring.spots) : [...(ritual || lost ? [] : [enemy]), ...(prey ? [prey] : []), ...(f.nails?.doll ? [f.nails.doll.pos] : []), ...(ritual ? [] : f.thralls?.list.filter((t) => !t.awake && dist(t.pos, p.pos) < 1.7).map((t) => t.pos) ?? []), ...(f.rooster?.snakes.map((s) => s.pos) ?? []), ...(f.papers?.list.filter((m) => m.alive && !m.real && dist(m.pos, p.pos) < 1.8).map((m) => m.pos) ?? [])]
        .filter((q) => dist(p.pos, q) < 3.6).sort((a, b) => dist(a, p.pos) - dist(b, p.pos))[0];
      if (near) p.yaw = Math.atan2(near.x - p.pos.x, near.z - p.pos.z);
    }
    const k = active ? ([0, 1, 2] as const) : [];
    const item = k.map((n) => (i.pressed(`item${n + 1}` as 'item1') ? this.state.loadout.items[n] : null)).find(Boolean) ?? undefined;
    const relic = k.map((n) => (i.pressed(`relic${n + 1}` as 'relic1') ? this.state.loadout.relics[n] : null)).find(Boolean) ?? this.queued ?? undefined;
    this.queued = null;
    if (f.ladle || f.feed) p.yaw = this.cam.yaw;
    // Ném bi theo hướng đang nhìn
    if (f.marbles && active && i.pressed('interact')) p.yaw = this.cam.yaw;
    if (active && i.held('interact')) {
      // Giơ gương thì mặt hướng về nó; lau thì hướng về tấm gương hay nắp quan tài
      const lid = f.weigh?.state === 'wipe' ? f.weigh.lids[f.weigh.lid(p.pos)] : undefined;
      const face = f.glass && dist(f.glass.at, p.pos) <= GLASS_REACH + 1.5 ? f.glass.at : f.fog && f.fog.chair(p.pos) >= 0 ? { x: f.fog.chairs[f.fog.chair(p.pos)]!.x, z: p.pos.z - 1 } : lid ? { x: lid.x * 1.25, z: lid.z + (lid.z + 3.6) * 0.25 } : null;
      if (face) p.yaw = Math.atan2(face.x - p.pos.x, face.z - p.pos.z);
    }
    const events = f.step(dt, {
      playerPos: p.pos, facing: p.yaw, attack, dodge: active && !ritual && i.pressed('dodge'), item, relic,
      talisman: active && i.pressed('talisman') ? this.talisman : undefined,
      capture: active && i.pressed('capture'), interact: active && (i.pressed('interact') || (!!(f.ember ?? f.well ?? f.wyrm ?? f.ink ?? f.glass ?? f.weigh ?? f.fog ?? f.trunks ?? f.roots ?? f.wind ?? f.ash ?? f.grain ?? f.spray ?? f.peek ?? f.lid ?? f.moon ?? f.snare ?? f.tow ?? f.rite) && i.held('interact'))),
    });
    this.stats = f.combat.stats;
    if (dashReady && f.combat.dodging) this.startDash();
    if (f.mirror) p.yaw = Math.atan2(f.mirror.pos.x - p.pos.x, f.mirror.pos.z - p.pos.z);
    this.cam.table = f.dice && ritual ? f.dice.table : f.vigil && ritual ? VIGIL_VIEW : null;
    if (f.dice || f.vigil) this.cam.yaw = Math.PI;
    if (f.vigil) { p.yaw = Math.PI; if (f.vigil.open) this.pose('guard', 0.1); }
    if (f.bow) p.yaw = Math.atan2(f.bow.statue.x - p.pos.x, f.bow.statue.z - p.pos.z);
    if (f.fish) p.yaw = Math.atan2(f.fish.pos.x - p.pos.x, f.fish.pos.z - p.pos.z);
    if (f.well?.hauling) p.yaw = Math.atan2(f.well.center.x - p.pos.x, f.well.center.z - p.pos.z);
    if (f.ember?.heating) p.yaw = Math.atan2(f.ember.fire.x - 1.1 - p.pos.x, f.ember.fire.z - p.pos.z);
    this.movePlayer(dt, active, f.phase === 'combat' && (f.combat.petrified > 0 || f.combat.cage) ? 0 : (f.tower?.carry ?? -1) >= 0 ? CARRY_WALK : f.combat.casting || f.combat.latched > 0 || f.combat.pinched > 0 ? 1.4 : (f.trunks?.knelt ?? 0) > 0 ? 0 : (f.roots?.grip ?? -1) >= 0 ? DRAG_WALK : f.ink && f.ink.active >= 0 && i.held('interact') ? DRAW_WALK : f.phase === 'combat' && f.combat.webbed(p.pos) ? 1.4 : f.phase === 'combat' && f.combat.small > 0 ? 2 : f.bind ? WALK - 0.01 : WALK, !this.lockOn || ring || f.combat.gale || f.combat.coil ? null : ritual ? (f.wind || f.tower || f.ash || f.roll || f.grain || f.spray || f.bell || f.unwind || f.drum || f.ward || f.peek || f.knock || f.lid || f.moon || f.snare || f.faces || f.tow || f.lamp || f.rite ? null : f.glass ? (dist(f.glass.at, p.pos) <= GLASS_REACH + 1.5 ? f.glass.at : null) : f.marbles || f.trail || f.roots || f.trunks?.state === 'hop' || f.weigh || f.fog || f.kiln || f.jar || f.smoke || f.knots || f.holes || f.hunt || f.souls || f.calls || f.dice || f.vigil || f.ember || f.shoes || f.well || f.ink || f.feed || f.trade || f.ruler || f.wyrm?.state === 'seal' || f.pack?.state === 'pack' ? null : f.ladle ? f.ladle.lead : f.bind ? f.bind.center : prey) : lost || f.combat.drift || f.combat.act?.prey(p.pos) === false ? null : enemy, charmed && f.phase === 'combat' ? enemy : null);
    if (f.ladle || f.feed) p.yaw = this.cam.yaw;
    if (f.roots && f.roots.grip >= 0) { const q = f.roots.plants[f.roots.grip]!; p.yaw = Math.atan2(q.x - p.pos.x, q.z - p.pos.z); }
    if (f.wyrm && f.wyrm.sealing >= 0) { const q = f.wyrm.cracks[f.wyrm.sealing]!; if (dist(q, p.pos) > 0.3) p.yaw = Math.atan2(q.x - p.pos.x, q.z - p.pos.z); }
    // Không kịp nấp thì bị nước cuốn về phía đá
    if (f.wyrm?.dragged && f.wyrm.breath === 'suck') { const h = f.wyrm.horn; const d = dist(p.pos, h); if (d > 2) p.pos = moveCircle(p.pos, { x: ((h.x - p.pos.x) / d) * 5 * dt, z: ((h.z - p.pos.z) / d) * 5 * dt }, RADIUS, this.world.walls as Box[]); this.cam.addShake(dt * 1.6); }
    // Giếng hút lôi người về phía nó, né thì thoát lực hút trong chốc lát
    if (f.phase === 'combat' && f.combat.pull > 0 && !f.combat.dodging) {
      const d = dist(p.pos, enemy) || 1;
      p.pos = moveCircle(p.pos, { x: ((enemy.x - p.pos.x) / d) * f.combat.pull * dt, z: ((enemy.z - p.pos.z) / d) * f.combat.pull * dt }, RADIUS, this.world.walls as Box[]);
    }
    // Gió phệ hồn đẩy lùi, quay mặt vào gió mà bước mới đứng vững
    if (f.phase === 'combat' && f.combat.wind) p.pos = moveCircle(p.pos, { x: f.combat.wind.x * dt, z: f.combat.wind.z * dt }, RADIUS, this.world.walls as Box[]);
    // Không cho hai bên đứng xuyên vào nhau, nếu không camera chỉ thấy áo của nó.
    const gap = dist(p.pos, enemy);
    const room = 1.15 + (ENEMIES[caseById(this.caseId).enemy!].girth ?? 0);
    if (!ritual && !lost && !ring && f.combat.act?.kind !== 'bulls' && f.combat.act?.kind !== 'pounce' && !f.combat.rush && !f.combat.latched && gap < room && gap > 1e-4) {
      const k = (room - gap) / gap;
      p.pos = moveCircle(p.pos, { x: (p.pos.x - enemy.x) * k, z: (p.pos.z - enemy.z) * k }, RADIUS, this.world.walls as Box[]);
    }
    this.showFight(events);
    if (f.phase === 'won' || f.phase === 'lost') this.finishFight(f.phase);
    else this.animateGhost(dt);
  }

  /** Da và áo xám dần như đá; k từ 0 tới 1. */
  private petrify(k: number): void {
    if (Math.abs(k - this.greyed) < 0.004) return;
    if (!this.flesh.length) this.player.actor.object.traverse((o) => { const m = (o as THREE.Mesh).material; for (const q of Array.isArray(m) ? m : m ? [m] : []) if (q instanceof THREE.MeshStandardMaterial && !this.flesh.some((x) => x.m === q)) this.flesh.push({ m: q, color: q.color.clone() }); });
    this.greyed = k;
    const grey = new THREE.Color(0x6c6e70);
    for (const { m, color } of this.flesh) m.color.copy(color).lerp(grey, k * 0.85);
  }

  /** Trong vòng bóng giống hệt nhau: bóng nằm gần giữa màn hình nhất. */
  private aimed(spots: readonly { at: Vec2; gone: boolean }[]): Vec2 | undefined {
    const p = this.player.pos; const s = Math.sin(this.cam.yaw); const c = Math.cos(this.cam.yaw);
    const face = (q: Vec2) => ((q.x - p.x) * s + (q.z - p.z) * c) / (dist(q, p) || 1);
    return spots.filter((q) => !q.gone).map((q) => q.at).sort((a, b) => face(b) - face(a))[0];
  }

  /** Đứng sát hoặc xa quá thì bước ra tới chỗ dây vừa căng. */
  private offRing(c: Vec2): Vec2 {
    const p = this.player.pos;
    const d = dist(p, c);
    const a = d > 0.01 ? Math.atan2(p.x - c.x, p.z - c.z) : 0;
    const r = Math.min(3.4, Math.max(NEAR_ROPE + 1, d));
    return { x: c.x + Math.sin(a) * r - p.x, z: c.z + Math.cos(a) * r - p.z };
  }

  private animateGhost(dt: number): void {
    const f = this.fight!;
    const g = this.ghost!;
    const c = f.combat;
    this.presence = Math.min(1, this.presence + dt / (this.settings.reduceJumpScare ? 2.2 : 0.7));
    const { hunt, herd, mirror, blade, souls, head, nails, tide, salt, calls, skin, pack, hair, dice, fish, bow, vigil, ember, shoes, well, wyrm, ink, ladle, feed, bind, trade, ruler, jar, smoke, knots, holes, glass, weigh, fog, kiln, marbles, trail, trunks, roots, wind: road, tower, ash, roll, grain, spray, bell, unwind, drum, ward, peek, knock, pair, liar, lid, moon, snare, faces, tow, lamp, rite } = f;
    const kind = caseById(this.caseId).enemy;
    const water = kind === 'huyet-thuy-quy' || kind === 'linh-chi';
    const me = this.player.pos;
    const seen = c.hidden > 0 || hunt?.state === 'hide' || (nails && !nails.doll) || salt?.state === 'creep' || salt?.state === 'pause' || (calls && calls.state !== 'jump') || skin || hair || ember || shoes || well || pack?.state === 'pack' || jar || holes?.state === 'smoke' || weigh || fog || kiln ? 0 : calls ? 0.55 : herd ? 0.6 : 1;
    this.shown += (seen - this.shown) * Math.min(1, dt * 9);
    g.setPresence(this.presence * this.shown);
    g.object.visible = this.presence * this.shown > 0.02;
    const perch = rite?.body();
    const at = perch ? perch : hunt ? hunt.pos : herd ? herd.soul : mirror ? mirror.pos : blade ? blade.center : souls ? souls.gate : head ? head.pos : nails ? nails.doll?.pos ?? nails.coffin : tide ? tide.pos : salt ? salt.pos : calls ? this.house!.lair : skin ? skin.tip : pack ? pack.center : hair ? hair.center : dice ? this.house!.dice!.banker : fish ? fish.pos : bow || vigil ? this.house!.lair : ember ? ember.pos : shoes ? shoes.lock : well ? well.center : wyrm ? wyrm.horn : ink ? { x: 0, z: -8.85 } : ladle ? ladle.cat : bind ? bind.center : feed || trade || ruler || jar || smoke || knots || holes || weigh || fog || kiln ? this.house!.lair : marbles ? marbles.pos : trunks ? trunks.pos : trail ? { x: 0, z: -9.75 } : roots ? { x: 0, z: -9.7 } : glass ? glass.at : road ? this.house!.lair : tower ? tower.pos : ash ? ash.pos : roll ? (roll.rush ? { x: roll.rush.from.x + Math.sin(roll.rush.yaw) * roll.rush.length * roll.rush.far, z: roll.rush.from.z + Math.cos(roll.rush.yaw) * roll.rush.length * roll.rush.far } : { x: 5.9, z: -9.6 }) : drum ? { x: this.house!.lair.x + 1.45, z: this.house!.lair.z + 1.3 } : ward ? ward.pos : pair ? pair.body : moon ? { x: -1.75, z: -9.1 } : snare ? snare.foe.at : faces || tow || lamp || rite ? this.house!.lair : peek || knock || liar || lid ? this.house!.lair : grain || bell || unwind ? this.house!.lair : spray ? spray.trunk : c.enemyPos;
    g.object.position.set(at.x, 0, at.z);
    g.object.rotation.y = Math.atan2(me.x - at.x, me.z - at.z);
    if (f.phase === 'combat' && ENEMIES[kind!].flank && !Number.isNaN(c.enemyFacing)) g.object.rotation.y = c.enemyFacing;
    if (marbles?.heard && dist(marbles.heard, at) > 0.05) g.object.rotation.y = Math.atan2(marbles.heard.x - at.x, marbles.heard.z - at.z);
    if (trunks?.state === 'corner') g.object.rotation.y = trunks.yaw;
    if (ash) g.object.rotation.y = ash.yaw;
    if (roll?.rush) g.object.rotation.y = roll.rush.yaw; else if (roll) { g.object.position.y = 1.27; g.object.rotation.y = -0.6; }
    if (c.coil && f.phase === 'combat') g.object.rotation.y = Math.atan2(at.x - c.coil.at.x, at.z - c.coil.at.z) + c.coil.dir * (Math.PI / 2);
    if (c.gale?.blowing && f.phase === 'combat') g.object.rotation.y = c.gale.yaw;
    if (ink) g.object.rotation.y = 0;
    if (ladle) { g.object.rotation.y = ladle.yaw; this.perch += ((ladle.mode === 'dive' ? Math.min(1, dist(ladle.cat, ladle.ward) / 2.6) : ladle.mode === 'daze' ? 0 : 1) - this.perch) * Math.min(1, dt * 7); g.object.position.y = this.perch * BEAM_Y; }
    if (feed) { g.object.rotation.y = 0; g.object.position.y = 0.42; }
    if (trade) { g.object.rotation.y = 0; g.object.position.y = 0.3; }
    if (smoke || knots || holes) g.object.rotation.y = 0;
    if (c.lock) g.object.rotation.y += Math.PI;
    if (c.lane) g.object.rotation.y = c.lane.yaw;
    if (c.plague?.blowing && f.phase === 'combat') g.object.rotation.y = c.plague.yaw;
    if (grain || bell || unwind) g.object.rotation.y = 0;
    if (spray || peek || knock || liar || lid || lamp || perch === null) g.object.visible = false;
    if (pair || moon) g.object.rotation.y = 0;
    if (snare) g.object.rotation.y = snare.foe.yaw;
    if (drum) g.object.rotation.y = 0.3;
    if (ward) g.object.rotation.y = Math.atan2(ward.body.x - ward.pos.x, ward.body.z - ward.pos.z);
    if (c.bounce && f.phase === 'combat' && !c.bounce.running) g.object.rotation.y = Math.atan2(c.bounce.path[1]!.x - c.bounce.path[0]!.x, c.bounce.path[1]!.z - c.bounce.path[0]!.z);
    if (c.mark && c.telegraph && !c.telegraph.def.slam) {
      // Nhún nhảy lên xà, bò tới ngay trên đầu rồi thả mình xuống
      const k = 1 - c.telegraph.left / c.telegraph.total; const up = Math.min(1, k / 0.25); const go = Math.min(1, Math.max(0, (k - 0.2) / 0.55)); const fall = Math.max(0, (k - 0.84) / 0.16);
      g.object.position.set(at.x + (c.mark.x - at.x) * go, kind === 'kim-thiem' || kind === 'lao-chuot' || kind === 'hi-than' || kind === 'ac-quy' ? Math.sin(go * Math.PI) * 1.7 : BEAM_Y * (1 - (1 - up) ** 2) * (1 - fall * fall), at.z + (c.mark.z - at.z) * go);
      if (go > 0 && go < 1) g.object.rotation.y = Math.atan2(c.mark.x - at.x, c.mark.z - at.z + 1e-6);
    }
    if (blade) g.object.rotation.y = 0;
    if (pack) g.object.rotation.y = pack.nose;
    if (dice || vigil) g.object.rotation.y = 0;
    if (bow) g.object.rotation.y = Math.atan2(bow.statue.x - at.x, bow.statue.z - at.z);
    if (fish) g.object.rotation.y = fish.state === 'beached' ? 0.5 : fish.dir * 0.85;
    if (souls) g.object.rotation.y = Math.atan2(souls.soul.pos.x - at.x, souls.soul.pos.z - at.z);
    if (head && (head.state === 'aim' || head.state === 'dash')) { const e = head.exits[head.exit]!; g.object.rotation.y = Math.atan2(e.x - at.x, e.z - at.z); }
    if (nails) g.object.rotation.y = Math.atan2(nails.coffin.x - at.x, nails.coffin.z - at.z);
    if (tide?.state === 'charge') g.object.rotation.y = Math.atan2(tide.target.x - at.x, tide.target.z - at.z + 1e-6);
    if (hunt?.state === 'move') g.object.rotation.y = hunt.yaw;
    if (mirror) {
      g.object.rotation.y = mirror.yaw;
      if (mirror.state === 'leap') {
        // Nhún xuống, tới sát giờ thì bay thẳng vào mặt
        const k = Math.max(0, 1 - mirror.warn / 0.22);
        g.object.position.set(at.x + (me.x - at.x) * k * 0.8, Math.sin(k * 2.2) * 1.1, at.z + (me.z - at.z) * k * 0.8);
      }
    }
    if (this.laned && !c.lane && c.stun <= 0) this.lick = 0.32;
    this.laned = !!c.lane; this.lick = Math.max(0, this.lick - dt);
    const tg0 = c.telegraph;
    if (c.latched > 0 && !water) g.object.position.set(me.x + Math.sin(this.player.yaw) * 0.2, 0.92, me.z + Math.cos(this.player.yaw) * 0.2);
    if (caseById(this.caseId).enemy === 'ty-ty-bai') g.object.position.y = (1 - Math.min(1, this.shown / 0.6)) * 1.3;
    g.setMode?.(hunt ? (hunt.state === 'caught' ? 'caught' : 'slither') : herd ? 'bound' : mirror ? mirror.state : blade ? 'stuck' : souls ? (souls.snatch !== null ? 'snatch' : 'gate') : head ? head.state : nails ? 'rush' : tide ? tide.state : salt ? salt.state : pack ? pack.state : dice ? (dice.sleeve ? 'cheat' : dice.state === 'shuffle' ? 'shuffle' : 'deal') : fish ? fish.state : bow ? 'held' : vigil ? 'giu' : c.lost > 0 ? 'lost' : kind === 'linh-chi' ? (c.mending ? 'lanh' : '') : kind === 'uyen-uong' ? (c.phase > 0 ? 'doi' : '') : wyrm ? (wyrm.state === 'horn' ? 'guc' : wyrm.breath === 'suck' ? 'hit' : '') : ink ? 'nghi' : ladle ? ({ run: 'chay', home: 'chay', warn: '', dive: 'lao', daze: 'uot' } as const)[ladle.mode] : feed ? 'x0' : bind ? (bind.state === 'soul' ? 'hon' : 'troi') : trade ? (trade.call ? (trade.call.kind === 'single' ? 'keu1' : 'keu2') : 'ngoi') : ruler ? 'gai' : smoke ? 'do' : knots ? 'buoc' : holes ? 'dang' : glass ? (glass.flying ? 'bay' : glass.cry ? 'gao' : 'dau') : marbles ? (marbles.daze > 0 && marbles.hits > 0 ? 'up' : marbles.heard ? 'nghe' : '') : trail ? 'niem' : trunks ? (trunks.state === 'corner' ? (trunks.grin < 1 ? 'cuoi' : '') : trunks.hop ? 'nhay' : trunks.peeking > 0 ? 'he' : 'ruong') : roots ? 'ngoi' : road ? 'guc' : tower ? (tower.daze > 0 ? 'chach-lat' : 'chach') : ash ? (ash.lunge ? 'chom' : ash.daze > 0 ? 'nam' : 'bo') : roll ? (roll.rush ? 'phong' : 'cuon') : grain || bell ? 'nam' : unwind ? 'ngoi' : drum ? 'nguc' : ward ? (ward.dive && ward.dive.aim <= 0 ? 've' : '') : kind === 'giang-dau' ? (c.drum?.beating ? 'danh' : tg0?.def.drum ? 'len' : '') : kind === 'phi-dau' ? (c.snag ? 'duoi' : '') : kind === 'heo-nai' ? (c.bounce?.running ? 'huc' : tg0?.def.bounce ? 'lay' : tg0?.def.charm ? 'rong' : tg0 ? 'hat' : '') : pair ? 'quy' : moon ? 'no' : snare ? (snare.held > 0 ? 'luoi' : '') : faces ? (faces.show > 0 ? 'cuoi' : '') : tow ? 'bong' : LATER.has(kind) ? (rite ? '' : MOVE_MODE[c.act?.def.id ?? tg0?.def.id ?? ''] ?? '') : kind === 'dao-si-da-la' ? (c.pills || tg0?.def.pills ? 'dan' : c.lane || tg0?.def.lane ? 'lua' : '') : kind === 'mat-na-cuoi' ? (c.viper || tg0?.def.viper ? 'ran' : tg0?.def.id === 'cuoi-vang' ? 'cuoi' : '') : kind === 'yeu-goi' ? (c.drift || tg0?.def.balloons ? 'bong' : tg0?.def.web ? 'ho' : '') : kind === 'do-te-dem-mua' ? (c.dive ? (c.dive.phase === 'rise' ? 'troi' : 'lan') : tg0?.def.dive ? 'chuan' : c.lane || tg0?.def.lane ? 'nuoc' : '') : kind === 'y-ta-dam-mau' ? (c.twin || tg0?.def.twin ? 'tha' : '') : kind === 'so-chin' ? (c.tar || tg0?.def.tar ? 'nhua' : tg0?.def.id === 'tieng-cuoi' ? 'cuoi' : '') : kind === 'cuong-thi-xanh' ? (c.wrap ? 'nhay' : tg0?.def.web ? 'phun' : '') : kind === 'hoa-bai-nguyet' ? (c.bloom || tg0?.def.bloom ? 'no' : '') : kind === 'heo-dau-nguoi' ? (tg0?.def.hex || c.hex ? 'nhin' : '') : kind === 'bia-gai' ? (c.wheel || tg0?.def.wheel ? 'xoay' : tg0?.def.brood ? 'goi' : '') : kind === 'thu-tinh' ? (c.kindle || tg0?.def.kindle ? 'dot' : c.mark ? 'va' : tg0?.def.web ? 'trung' : '') : kind === 'benh-quy' ? (c.plague?.blowing ? 'tho' : tg0?.def.plague ? 'hit' : c.lane ? 'xich' : '') : kind === 'hoa-my-nhan' ? (c.thread ? 'keo' : tg0?.def.thread ? 'buoc' : tg0?.def.charm ? 'ngot' : '') : kind === 'ac-quy' ? (c.gale?.blowing || tg0?.def.gale ? 'gio' : tg0?.def.brood ? 'goi' : c.mark ? 'nhay' : '') : kind === 'bun-linh' ? (c.cage || tg0?.def.cage ? 'khep' : tg0?.def.web ? 'nem' : '') : kind === 'quy-bon' ? (this.lick > 0 ? 'phong' : c.lane ? 'toc' : tg0?.def.web ? 'nuoc' : '') : kind === 'hong-long' ? (c.coil ? 'lua' : '') : kind === 'vien-truong' ? (tg0?.def.hark ? 'nghe' : tg0?.def.hush ? 'goi' : '') : kind === 'huyen-am' ? (c.tread || tg0?.def.trace ? 'niem' : c.lane ? 'chi' : tg0?.def.web ? 'ao' : '') : kind === 'hi-than' ? (c.mark ? 'nhay' : tg0?.def.stare || tg0?.def.brood ? 'cuoi' : '') : kind === 'lao-gu' ? (tg0?.def.web ? 'nem' : tg0?.def.id === 'gat-ngang' ? 'gat' : '') : kind === 'doi-yeu' ? (c.mark ? 'nhao' : tg0?.def.wave ? 'gao' : '') : kind === 'can-quy' ? (tg0?.def.ripple ? 'nen' : c.exposed > 0 ? 'lun' : '') : kind === 'thien-dien' ? (c.lock ? 'toc' : tg0?.def.snip ? 'cat' : tg0?.def.charm ? 'suong' : '') : kind === 'chau-am' ? (c.pull > 0 || tg0?.def.pull ? 'hut' : tg0?.def.gild ? 'vang' : tg0?.def.collect ? 'doi' : '') : kind === 'xe-ma' ? (c.rush ? 'lao' : tg0?.def.id === 'dam-thang' ? 'ga' : '') : kind === 'tang-sat' ? (tg0?.def.id === 'khoc-muon' ? 'khoc' : '') : kind === 'phung-ba' ? (tg0?.def.id === 'lam-mai' ? 'goi' : '') : kind === 'lao-chuot' ? (c.mark ? 'nhay' : tg0?.def.shrink || tg0?.def.brood ? 'phep' : '') : kind === 'binh-nu' ? `x${c.plates}` : kind === 'mong-tay-quy' ? (c.spike ? 'cam' : tg0?.def.id === 'gai-ngua' ? 'gai' : '') : kind === 'kim-thiem' ? (this.lick > 0 ? 'liem' : c.lane ? 'luoi' : c.mark ? 'nhay' : '') : kind === 'mieu-sat' || kind === 'bach-phat-quy' ? (c.mark ? 'nhay' : '') : kind === 'tinh-sat' || kind === 'hac-giao' ? (c.pull > 0 ? 'hut' : '') : caseById(this.caseId).enemy === 'hong-bach-sat' ? (['hy', 'tang', 'hop'] as const)[c.phase]! : c.latched > 0 ? 'cling' : c.hidden > 0 ? 'slither' : caseById(this.caseId).enemy === 'tieu-quy' ? 'crawl' : 'coil');
    if (f.phase === 'combat' && c.act?.kind === 'bulls') { const b = (c.act as BullsAct).bull; g.object.rotation.y = b.yaw; g.setMode?.(b.phase === 'stuck' ? 'cam' : 'lao'); }
    if (f.phase === 'combat' && c.act?.kind === 'pounce') { const a = c.act as PounceAct; g.setMode?.('vo'); g.object.position.y = a.phase === 'feint' ? 0.3 * Math.sin(Math.min(1, 1 - a.left / 0.62) * Math.PI) : a.phase === 'real' ? 0.3 : 0; }
    g.setNeedles?.(mirror?.needles ?? 0);
    this.house!.setHunt?.(hunt);
    this.house!.setHerd?.(herd);
    this.house!.setMirror?.(mirror, me, this.player.yaw);
    this.house!.setBlade?.(blade);
    this.house!.setSouls?.(souls);
    this.house!.setHead?.(head);
    this.house!.setNails?.(nails);
    this.house!.setTide?.(tide);
    this.house!.setSalt?.(salt);
    this.house!.setCalls?.(calls);
    this.house!.setSkin?.(skin);
    this.house!.setPack?.(pack);
    this.house!.setHair?.(hair, me, this.player.yaw);
    this.house!.setDice?.(dice);
    this.house!.setFish?.(fish, me);
    this.house!.setBow?.(bow, me);
    this.house!.setVigil?.(vigil, me, this.player.yaw);
    this.house!.setEmber?.(ember, me, this.player.yaw);
    this.house!.setShoes?.(shoes);
    this.house!.setWell?.(well, me);
    this.house!.setWyrm?.(wyrm);
    this.house!.setInk?.(ink);
    this.house!.setLadle?.(ladle, me, this.player.yaw);
    this.house!.setFeed?.(feed, me, this.player.yaw);
    this.house!.setBind?.(bind, me);
    this.house!.setTrade?.(trade);
    this.house!.setRuler?.(ruler, me, this.player.yaw);
    this.house!.setJar?.(jar, me, this.player.yaw);
    this.house!.setSmoke?.(smoke, me);
    this.house!.setKnots?.(knots);
    this.house!.setHoles?.(holes);
    this.house!.setGlass?.(glass, me, this.player.yaw);
    this.house!.setWeigh?.(weigh);
    this.house!.setFog?.(fog, me, this.player.yaw);
    this.house!.setKiln?.(kiln, me, this.player.yaw);
    this.house!.setMarbles?.(marbles, me);
    this.house!.setTrail?.(trail);
    this.house!.setTrunks?.(trunks);
    this.house!.setRoots?.(roots, me);
    this.house!.setWind?.(road, me, this.player.yaw);
    this.house!.setTower?.(tower, me, this.player.yaw);
    this.house!.setAsh?.(ash);
    this.house!.setRoll?.(roll);
    this.house!.setGrain?.(grain, me, this.player.yaw);
    this.house!.setSpray?.(spray, me, this.player.yaw);
    this.house!.setBell?.(bell, me, this.player.yaw);
    this.house!.setUnwind?.(unwind, me, this.player.yaw);
    this.house!.setDrum?.(drum, me, this.player.yaw);
    this.house!.setWard?.(ward, me, this.player.yaw);
    this.house!.setPeek?.(peek, me, this.player.yaw);
    this.house!.setKnock?.(knock, me, this.player.yaw);
    this.house!.setPair?.(pair, me, this.player.yaw); this.house!.setLiar?.(liar, me, this.player.yaw); this.house!.setLid?.(lid, me, this.player.yaw); this.house!.setMoon?.(moon, me, this.player.yaw); this.house!.setSnare?.(snare, me, this.player.yaw); this.house!.setFaces?.(faces, me, this.player.yaw); this.house!.setTow?.(tow, me, this.player.yaw); this.house!.setGlow?.(lamp, me, this.player.yaw); this.house!.setRite?.(rite, me, this.player.yaw, dt);
    this.house!.setPosts?.(c.dark, f.phase === 'combat' && (!!c.snag || !!c.hex || !!tg0?.def.snag || !!tg0?.def.hex));
    this.rustle -= dt;
    if (this.rustle <= 0 && f.phase === 'ritual') { if (roll && Math.hypot(roll.speed.x, roll.speed.z) > 0.7) { this.rustle = 0.3; this.audio.sfx('vai-lan', this.panTo(roll.jar)); } else if (spray && spray.aim >= 0) { this.rustle = 0.2; this.audio.sfx('xit'); } else if (ash?.line.length) { this.rustle = 0.32; this.audio.sfx('tro-rai'); } }
    this.house!.setPipe?.(f.phase === 'combat' && c.pipe ? { index: c.pipe.index, k: 1 - c.pipe.left / c.pipe.total } : null);
    const closing = f.phase === 'combat';
    this.hazards?.gale(me, closing && c.gale ? c.gale : null);
    this.hazards?.cage(closing && c.cage ? { at: c.cage.at, k: 1 - c.cage.left / c.cage.total, left: c.cage.hits } : null);
    this.hazards?.coil(closing ? c.coil : null);
    this.hazards?.wheel(c.enemyPos, closing ? c.wheel : null);
    this.hazards?.plague(c.enemyPos, closing ? c.plague : null);
    this.hazards?.extra.show(closing ? c : null, me, dt); this.hazards?.acts.show(closing ? c.act : null, me, dt); this.hazards?.twin(closing ? c.twin : null, dt); this.hazards?.bloom(closing && (c.bloom || this.bedded > 0) ? this.house!.arena : null, dt); this.bedded = c.bloom ? 1.2 : Math.max(0, this.bedded - dt);
    this.hazards?.tar(closing && c.tar ? { at: c.tar.at, r: c.tar.r, k: c.tar.rising ? 1 : tg0 ? 0.6 * (1 - tg0.left / tg0.total) : 0 } : null);
    this.hazards?.wrap(closing && c.wrap ? { me, at: c.enemyPos, turn: c.wrap.turn, bearing: c.wrap.bearing } : null);
    this.hazards?.drum(closing && c.drum ? { me, wait: c.drum.left > 0 ? c.drum.next : null, echo: c.drum.echo } : null);
    this.hazards?.bounce(closing && c.bounce ? { path: c.bounce.path, leg: c.bounce.running ? c.bounce.leg : 0, k: tg0 ? 1 - tg0.left / tg0.total : 1 } : null);
    this.hazards?.hex(closing && c.hex ? { me, k: c.hex.left / c.hex.total, to: (this.house!.posts ?? []).filter((_, i) => c.dark[i]! <= 0).sort((a, b) => dist(a, me) - dist(b, me))[0] ?? null } : null);
    this.hazards?.thread(closing && c.thread ? { from: c.enemyPos, to: me, taut: Math.min(1, Math.max(0, 1 - (c.thread.len + 0.45 - dist(c.enemyPos, me)) / 0.45)) } : null);
    this.hazards?.kindle(c.enemyPos, closing && c.kindle ? 1 - c.kindle.left / c.kindle.total : null);
    const slam = closing && tg0?.def.slam && c.mark ? { ...c.mark } : null;
    if (this.slamming && !slam && closing && c.stun <= 0) { this.audio.sfx('tay-go', this.panTo(this.slamming)); this.fx.play('manh-vo', this.slamming); this.cam.addShake(0.2); }
    this.slamming = slam;
    this.hazards?.update(dt);
    if (kind === 'hong-long') this.petrify(closing ? (c.petrified > 0 ? 1 : c.stone) : 0);
    this.house!.setWash?.(c.basins);
    this.bloody = this.bloody.filter((q) => (q.left -= dt) > 0);
    this.fx.prints(trail ? trail.prints : this.bloody);
    this.house!.setCovers?.(c.covers);
    this.goldClock += dt;
    this.fx.ripple(f.phase === 'combat' ? c.ripple : null, c.ripple?.def.range);
    this.fx.gold(f.phase === 'combat' ? c.coins : [], this.goldClock);
    // Bà mối giả đứng đúng những chỗ còn lại trong vòng, dưới chân có bóng
    const others = f.phase === 'combat' && c.ring ? c.ring.spots.filter((_, n) => n !== c.ring!.real) : [];
    this.fakes.forEach((q, n) => { const o = others[n]; q.object.visible = !!o && !o.gone; if (!q.object.visible) return; q.object.position.set(o!.at.x, 0, o!.at.z); q.object.rotation.y = Math.atan2(me.x - o!.at.x, me.z - o!.at.z); q.setPresence(1); q.animate(dt, { speed: 0, state: 'idle' }); });
    this.swarm?.set(f.phase === 'combat' ? c.broods : [], me);
    this.swarm?.animate(dt);
    const tiny = f.phase === 'combat' && c.small > 0 ? 0.42 : 1;
    const doll = this.player.actor.object.scale; if (Math.abs(doll.y - tiny) > 0.002) doll.multiplyScalar(1 + (tiny / doll.y - 1) * Math.min(1, dt * 9));
    this.fx.webs(f.phase === 'combat' ? c.webs : []);
    this.fx.lane(f.phase === 'combat' ? c.lane : null, c.telegraph ? 1 - c.telegraph.left / c.telegraph.total : 0);
    if (f.papers) this.house!.setPapers?.(f.papers.list);
    const r = f.rooster;
    const st = this.house!.statue;
    g.object.scale.setScalar(r ? 0.84 : 1);
    if (r && st) { g.object.position.set(st.at.x, st.top, st.at.z); g.object.rotation.y = 0; }
    g.setStone?.(r ? r.crack : null);
    g.setGuise?.(c.charm > 0 ? 1 : 0);
    this.house!.setRooster?.(r, this.player.pos, this.player.yaw, dt);
    const tg = c.telegraph;
    const wind = tg ? 1 - tg.left / tg.total : 0;
    g.setMood({ rooted: c.root > 0, stunned: c.stun > 0 || (f.phase === 'ritual' && !hunt && !herd && !mirror && !souls && !head && !nails && !tide && !salt && !calls && !skin && !pack && !hair && !dice && !fish && !bow && !vigil && !ember && !shoes && !well && !wyrm && !ink && !ladle && !feed && !bind && !trade && !ruler && !smoke && !knots && !holes && !glass && !marbles && !trail && !trunks && !roots && !road && !tower && !ash && !roll && !unwind && !drum && !ward && !pair && !moon && !snare && !faces && !tow && !lamp && !rite), angry: c.satKhiMax > ENEMIES[caseById(this.caseId).enemy!].satKhi, windup: ash?.lunge ? 1 - ash.lunge.left / LUNGE_WARN : c.cage ? 1 : trunks ? (trunks.state === 'corner' ? 1 - trunks.grin / 2.4 : 0) : glass ? (glass.cry ? 1 - glass.cry.left / CRY_WARN : 0) : feed ? (feed.gaze === 'shut' ? 0 : 0.24) : ladle?.mode === 'warn' ? 1 - ladle.left / 1.3 : wyrm?.breath === 'warn' ? 0.6 : wind, open: c.exposed > 0 });
    g.setShadows(f.ritual ? f.ritual.lamps.filter((l) => l.state !== 'sealed').length / 3 : 1);
    const strode = kind === 'binh-nu' || kind === 'bach-phat-quy' || kind === 'kim-thiem' || kind === 'mong-tay-quy' || kind === 'tang-sat' || kind === 'xe-ma' || kind === 'phung-ba' || kind === 'lao-chuot' || kind === 'doi-yeu' || kind === 'can-quy' || kind === 'thien-dien' || kind === 'chau-am' || kind === 'vien-truong' || kind === 'huyen-am' || kind === 'hi-than' || kind === 'lao-gu' || kind === 'ac-quy' || kind === 'bun-linh' || kind === 'quy-bon' || kind === 'hong-long' || kind === 'bia-gai' || kind === 'thu-tinh' || kind === 'benh-quy' || kind === 'hoa-my-nhan' || kind === 'giang-dau' || kind === 'phi-dau' || kind === 'heo-nai' || kind === 'heo-dau-nguoi' || kind === 'y-ta-dam-mau' || kind === 'so-chin' || kind === 'cuong-thi-xanh' || kind === 'hoa-bai-nguyet' || kind === 'dao-si-da-la' || kind === 'mat-na-cuoi' || kind === 'yeu-goi' || kind === 'do-te-dem-mua' || LATER.has(kind) ? Math.min(3, Math.hypot(at.x - this.trod.x, at.z - this.trod.z) / Math.max(dt, 1e-3)) : 0;
    this.trod = { ...at };
    g.animate(dt, { speed: f.phase === 'combat' || marbles ? strode : 0, state: 'idle' });
    const sun = f.sun;
    if (sun?.hand) this.fx.telegraph(sun.hand.at, HAND_RADIUS, 1 - sun.hand.left / HAND_WARN);
    else if (r) this.fx.telegraph(r.venom !== null ? r.front : null, VENOM_RADIUS, 1 - (r.venom ?? 0) / VENOM_WARN);
    else if (hunt) this.fx.telegraph(hunt.strikeAt, STRIKE_RADIUS, 1 - hunt.strikeLeft / STRIKE_WARN);
    else if (herd) this.fx.telegraph(herd.gust !== null ? herd.soul : null, GUST_RADIUS, 1 - (herd.gust ?? 0) / GUST_WARN);
    else if (mirror) this.fx.telegraph(mirror.state === 'leap' ? me : null, 1.1, 1 - mirror.warn / mirror.warnTotal);
    else if (blade) this.fx.telegraph(blade.chop?.at ?? null, CHOP_RADIUS, 1 - (blade.chop?.left ?? 0) / CHOP_WARN);
    else if (nails) this.fx.telegraph(nails.brick?.at ?? null, BRICK_RADIUS, 1 - (nails.brick?.left ?? 0) / BRICK_WARN);
    else if (tide) this.fx.telegraph(tide.arm?.at ?? null, ARM_RADIUS, 1 - (tide.arm?.left ?? 0) / ARM_WARN);
    else if (glass) this.fx.telegraph(glass.cry ? glass.at : null, 1.5, 1 - (glass.cry?.left ?? 0) / CRY_WARN);
    else if (knots) this.fx.telegraph(knots.ember?.at ?? null, EMBER_RADIUS, 1 - (knots.ember?.left ?? 0) / EMBER_WARN);
    else if (ash) this.fx.telegraph(ash.lunge?.at ?? null, LUNGE_RADIUS, 1 - (ash.lunge?.left ?? 0) / LUNGE_WARN);
    else if (tg?.def.cage) this.fx.telegraph(me, CAGE_RADIUS, wind);
    else if (tg?.def.gale || tg?.def.coil || tg?.def.wheel || tg?.def.plague || tg?.def.thread || tg?.def.kindle || tg?.def.drum || tg?.def.snag || tg?.def.bounce || tg?.def.hex || tg?.def.twin || tg?.def.tar || tg?.def.wrap || tg?.def.bloom || tg?.def.pills || tg?.def.viper || tg?.def.balloons || tg?.def.dive || tg?.def.act || rite || snare || faces || tow || lamp || drum || ward || peek || knock || pair || liar || lid || moon || road || tower || roll || grain || spray || bell || unwind) this.fx.telegraph(null);
    else if (souls || head || salt || calls || skin || pack || hair || dice || fish || bow || vigil || ember || shoes || well || wyrm || ink || ladle || feed || bind || trade || ruler || jar || smoke || holes || weigh || fog || kiln || marbles || trail || trunks || roots || c.ring || c.rush) this.fx.telegraph(null);
    else if (c.heard && tg?.def.hark) this.fx.telegraph(c.heard, tg.def.hark, wind);
    else if (tg?.def.trace) this.fx.telegraph(null);
    else if (c.mark) this.fx.telegraph(c.mark, tg?.def.pounce, wind);
    else if (c.spike) this.fx.telegraph(c.spike.at, SPIKE_RADIUS, 1 - c.spike.left / SPIKE_WARN);
    else if (c.spit) this.fx.telegraph(c.spit, tg?.def.web, wind);
    else if (c.lane) this.fx.telegraph(null);
    else this.fx.telegraph(tg && !tg.def.hush ? c.enemyPos : null, tg?.def.wave || tg?.def.collect || tg?.def.stare ? 2.6 : tg?.def.range, wind);
    this.house!.setSun(sun ? sun.sun : null, sun ? sun.progress / SUN_NEED : 0);
    this.barking = Math.max(0, this.barking - dt);
    if (this.dog) {
      const o = this.dog.object;
      o.visible = this.barking > 0;
      o.rotation.y = Math.atan2(c.enemyPos.x - o.position.x, c.enemyPos.z - o.position.z);
      if (o.visible) this.dog.animate(dt, 'attack');
    }
    const h = this.helper;
    if (h) {
      h.object.visible = !!c.guard;
      if (c.guard) {
        h.object.position.set(c.guard.pos.x, 0, c.guard.pos.z);
        h.object.rotation.y = Math.atan2(c.enemyPos.x - c.guard.pos.x, c.enemyPos.z - c.guard.pos.z);
        h.animate(dt, { speed: 0, state: 'guard' });
      }
    }
    this.fx.shield(c.shield > 0 ? this.player.pos : null);
    if (f.ritual) f.ritual.lamps.forEach((l, n) => this.house!.setLamp(n, l.state));
  }

  private showFight(events: FightEvent[]): void {
    const f = this.fight!;
    const enemy = f.combat.enemyPos;
    const p = this.player.pos;
    const pan = this.panTo(enemy);
    const def = caseById(this.caseId);
    const tall = TALL[def.enemy!] ?? 1.9;
    const sfx = (n: SfxName) => this.audio.sfx(n, pan);
    for (const e of events) {
      switch (e.type) {
        case 'swing': this.pose('attack', 0.32); this.audio.sfx('danh'); break;
        case 'enemyHit': {
          if (def.enemy === 'hac-giao' && e.factor < 1) { this.scaled = 2.2; this.audio.sfx('da-tran'); }
          const show = () => {
            if (!this.ghost) return;
            const kind = e.factor > 1 ? 'strong' : e.factor < 1 ? 'weak' : 'normal';
            this.hud.number(`${Math.round(e.amount * 10) / 10}`, kind, () => this.project({ ...enemy }, tall));
            if (!this.settings.reduceFlash) this.ghost.flash();
            this.fx.play(e.source === 'gao-nep' ? 'nep-vang' : e.source === 'nen-trang' ? 'lua-nen' : e.source === 'tru-ta' ? 'bua-chay' : 'trung-don', { ...enemy });
            sfx(e.source === 'gao-nep' ? 'nep' : e.source === 'nen-trang' ? 'nen' : 'trung-dich');
          };
          if (e.source === 'tru-ta') this.fx.throwPaper(p, { ...enemy }, show);
          else if (e.source === 'phi-dao') this.fx.throwPaper(p, { ...enemy }, show, true);
          else show();
          break;
        }
        case 'talismanUsed':
          this.pose('cast', 0.35);
          this.audio.sfx('bua');
          if (e.id === 'ho-than') this.fx.play('lo-ho-than', p);
          if (e.id === 'tran-quy') this.fx.throwPaper(p, { ...enemy }, () => this.fx.play('bua-chay', { ...enemy }));
          break;
        case 'relicUsed': this.pose('cast', 0.5); this.audio.sfx('goi-sau-lung'); this.fx.play(RELICS[e.id].shield ? 'lo-ho-than' : 'xiem-xich', RELICS[e.id].shield ? p : { ...enemy }); break;
        case 'staffCalled':
          if (STAFF[e.id].bark) {
            const s = this.player.yaw + 1.3;
            this.dog!.object.position.set(p.x + Math.sin(s) * 0.8, 0, p.z + Math.cos(s) * 0.8);
            this.barking = 1.8;
            this.audio.sfx('cho-sua');
            this.hud.toast(`${STAFF[e.id].name} sủa vang! Nó hở sườn rồi.`, 'good');
            break;
          }
          this.hud.toast(`${STAFF[e.id].name} lao ra chắn. Đánh đi!`, 'good'); this.audio.sfx('khoa-bong'); this.fx.play('lo-ho-than', f.combat.guard!.pos); break;
        case 'vanished': sfx('thoat-bong'); this.fx.play('hien-hinh', { ...enemy }); break;
        case 'appeared': sfx('hien-hinh'); this.fx.play('hien-hinh', { ...enemy }); break;
        case 'latched': this.audio.sfx('nhai'); this.cam.addShake(0.2); this.view.hurtPulse(0.8); this.hud.toast(`${def.enemy === 'huyet-thuy-quy' ? 'Nước máu quấn chặt hai chân!' : def.enemy === 'linh-chi' ? 'Rễ máu quấn chặt hai chân!' : 'Nó bám chặt vào người!'} Nhấn ${keyName(this.input.codeOf('capture'))} ba lần để giật ra.`, 'bad'); break;
        case 'tug': this.audio.sfx('trung-don'); this.cam.addShake(0.08); this.hud.number(`Giật! còn ${e.left}`, 'miss', () => this.project(p, 1.9)); break;
        case 'shaken': this.audio.sfx('trung-dich'); this.fx.play('trung-don', p); this.hud.toast(def.enemy === 'huyet-thuy-quy' ? 'Rút được chân ra rồi! Nó hở sườn.' : 'Giật được nó ra rồi! Nó hở sườn.', 'good'); break;
        case 'snakeMoved': sfx('xi-ran'); break;
        case 'snakeHid': break;
        case 'ashThrown': this.pose('cast', 0.35); this.audio.sfx('nep'); this.fx.play('tro-bay', { x: p.x + Math.sin(this.player.yaw) * 0.5, z: p.z + Math.cos(this.player.yaw) * 0.5 }); break;
        case 'ashWasted': this.hud.toast('Không có gì ở đây. Mất 2 giây.', 'bad'); break;
        case 'snakeCaught': this.audio.sfx('bao-khoc'); this.fx.play('tro-bay', f.hunt?.pos ?? enemy); this.hud.toast('Lộ ra rồi! Đâm vào bảy tấc.', 'good'); break;
        case 'snakeStabbed': this.pose('attack', 0.32); this.audio.sfx('trung-dich'); this.fx.play('mau-luoi', e.at); this.fx.play('bua-chay', e.at); this.cam.addShake(0.1); break;
        case 'strikeWarn': sfx('xi-ran'); break;
        case 'strikeHit': this.audio.sfx('trung-don'); this.view.hurtPulse(0.8); this.cam.addShake(0.14); this.hud.toast('Nó phóng trúng, mất 4 giây.', 'bad'); break;
        case 'strikeMissed': this.fx.play('trung-don', e.at); break;
        case 'soulHit': this.audio.sfx('trung-dich'); this.fx.play('trung-don', e.at); break;
        case 'soulIn': this.audio.sfx('khoa-bong'); this.fx.play('khoa-bong', this.house!.herd!.urn); this.hud.toast(`Một phần hồn đã vào hũ (${f.herd?.caught ?? SOULS}/${SOULS}).`, 'good'); break;
        case 'soulBack': this.audio.sfx('goi-sau-lung'); this.view.hurtPulse(0.5); this.hud.toast('Nó chui lại vào xác, mất 6 giây. Đứng chắn phía Lộ Lộ.', 'bad'); break;
        case 'gustWarn': sfx('gio-am'); break;
        case 'gust': this.fx.play('xiem-xich', f.herd?.soul ?? enemy); break;
        case 'gustHit': this.audio.sfx('trung-don'); this.view.hurtPulse(0.7); this.cam.addShake(0.12); this.hud.toast('Gió âm thổi trúng, mất 3 giây.', 'bad'); break;
        case 'impLeap': sfx('tre-khoc'); break;
        case 'mirrorUp': this.audio.sfx('danh'); break;
        case 'impPinned': this.audio.sfx('guong'); this.fx.play('lo-ho-than', e.at); this.view.flashPulse(0.3); this.hud.toast('Nó đập vào gương! Cắm kim.', 'good'); break;
        case 'impBit': this.audio.sfx('nhai'); this.view.hurtPulse(0.8); this.cam.addShake(0.15); this.hud.toast('Bị nó cắn, mất 6 giây.', 'bad'); break;
        case 'impFreed': this.hud.toast('Nó vùng dậy rồi. Chờ lượt sau.', 'bad'); break;
        case 'needleIn': this.pose('attack', 0.32); this.audio.sfx('khoa-bong'); this.fx.play('khoa-bong', e.at); this.hud.toast(`Kim thứ ${e.count} đã cắm.`, 'good'); break;
        case 'lightsOut': this.audio.sfx('qua-keu'); this.hud.toast('Đèn tắt! Bầy quỷ nha ập xuống. Nó vồ nhanh hơn.', 'bad'); break;
        case 'opened': if (LATER.has(def.enemy) || def.enemy === 'binh-nu' || def.enemy === 'kim-thiem' || def.enemy === 'mong-tay-quy' || def.enemy === 'xe-ma' || def.enemy === 'phung-ba' || def.enemy === 'lao-chuot' || def.enemy === 'doi-yeu' || def.enemy === 'can-quy' || def.enemy === 'thien-dien' || def.enemy === 'chau-am' || def.enemy === 'vien-truong' || def.enemy === 'huyen-am' || def.enemy === 'hi-than' || def.enemy === 'lao-gu' || def.enemy === 'ac-quy' || def.enemy === 'bun-linh' || def.enemy === 'quy-bon' || def.enemy === 'hong-long' || def.enemy === 'bia-gai' || def.enemy === 'thu-tinh' || def.enemy === 'benh-quy' || def.enemy === 'hoa-my-nhan' || def.enemy === 'giang-dau' || def.enemy === 'phi-dau' || def.enemy === 'heo-nai' || def.enemy === 'heo-dau-nguoi' || def.enemy === 'y-ta-dam-mau' || def.enemy === 'so-chin' || def.enemy === 'cuong-thi-xanh' || def.enemy === 'hoa-bai-nguyet' || def.enemy === 'dao-si-da-la' || def.enemy === 'mat-na-cuoi' || def.enemy === 'yeu-goi' || def.enemy === 'do-te-dem-mua') this.hud.number(def.enemy === 'y-ta-dam-mau' ? 'Cắn nhầm chủ!' : def.enemy === 'so-chin' ? 'Nhựa cạn!' : def.enemy === 'cuong-thi-xanh' ? 'Trói được rồi!' : def.enemy === 'hoa-bai-nguyet' ? 'Hoa tàn!' : def.enemy === 'dao-si-da-la' ? 'Nổ trúng lão!' : def.enemy === 'mat-na-cuoi' ? 'Hết cười!' : def.enemy === 'yeu-goi' ? 'Vỡ mộng!' : def.enemy === 'do-te-dem-mua' ? 'Sặc nước!' : def.enemy === 'bia-gai' ? 'Gai gãy!' : def.enemy === 'thu-tinh' ? 'Hở gốc!' : def.enemy === 'benh-quy' ? 'Ho sặc!' : def.enemy === 'hoa-my-nhan' ? 'Lỡ nhịp!' : def.enemy === 'giang-dau' ? 'Hụt hơi!' : def.enemy === 'phi-dau' ? 'Vướng gai!' : def.enemy === 'heo-nai' ? 'Choáng!' : def.enemy === 'heo-dau-nguoi' ? 'Lóa mắt!' : def.enemy === 'ac-quy' ? 'Hụt hơi!' : def.enemy === 'bun-linh' ? 'Bùn nhão ra!' : def.enemy === 'quy-bon' ? 'Kẹt đầu!' : def.enemy === 'hong-long' ? 'Cắn hụt!' : def.enemy === 'vien-truong' ? 'Ù tai!' : def.enemy === 'huyen-am' ? 'Rối phép!' : def.enemy === 'hi-than' ? 'Cười hụt!' : def.enemy === 'lao-gu' ? 'Hụt liềm!' : def.enemy === 'doi-yeu' ? 'Hụt hơi!' : def.enemy === 'can-quy' ? 'Lún đất!' : def.enemy === 'thien-dien' ? 'Rơi mặt nạ!' : def.enemy === 'chau-am' ? 'Đói lả!' : def.enemy === 'xe-ma' ? 'Chết máy!' : def.enemy === 'phung-ba' ? 'Hở lưng!' : def.enemy === 'binh-nu' ? 'Hở bình!' : def.enemy === 'mong-tay-quy' ? 'Tay kẹt!' : 'Hở sườn!', 'strong', () => this.project({ ...enemy }, tall + 0.2)); if (def.enemy === 'mieu-sat') this.audio.sfx('trung-don'); if (def.enemy === 'bach-mao-cuong' || def.enemy === 'mieu-sat' || def.enemy === 'ngu-quy') this.hud.number('Hở sườn!', 'strong', () => this.project({ ...enemy }, tall + 0.2)); if (def.enemy === 'tieu-my') this.hud.number('Hở cổ!', 'strong', () => this.project({ ...enemy }, tall + 0.2)); break;
        case 'talismanSlid': this.audio.sfx('giay'); this.hud.toast('Lá bùa trượt khỏi người nó. Thứ này không sợ bùa, chỉ sợ bị đánh vào cổ.', 'bad'); break;
        case 'paperGrab': this.audio.sfx('giay'); this.view.hurtPulse(0.5); this.cam.addShake(0.06); break;
        case 'paperTorn': this.audio.sfx('giay'); this.fx.play('tro-bay', f.papers!.list[e.index]!.pos); break;
        case 'soulCut': this.audio.sfx('goi-sau-lung'); this.view.hurtPulse(0.7); this.hud.toast('Đánh trúng hồn người thật! Tâm trí -12, nó hồi sức.', 'bad'); break;
        case 'mirrorSet': this.audio.sfx('guong'); this.fx.play('lo-ho-than', f.blade?.mirrors[e.index]?.at ?? p); break;
        case 'mirrorShake': sfx('dao-ngan'); break;
        case 'mirrorHeld': this.audio.sfx('khoa-bong'); this.hud.number('Giữ được', 'normal', () => this.project(p, 2)); break;
        case 'mirrorLost': this.audio.sfx('guong'); this.hud.toast('Một gương bị hất lệch. Tới xoay lại.', 'bad'); break;
        case 'chopWarn': sfx('dao-ngan'); break;
        case 'chopHit': this.audio.sfx('chem'); this.view.hurtPulse(0.9); this.cam.addShake(0.18); this.hud.toast('Nhát chém sát khí trúng bạn, mất 4 giây.', 'bad'); break;
        case 'chopMissed': this.audio.sfx('chem'); this.fx.play('xiem-xich', e.at); break;
        case 'soulOut': this.hud.toast('Khói kéo thêm một hồn ra khỏi tranh.', 'good'); break;
        case 'soulFollows': this.audio.sfx('manh-moi'); break;
        case 'soulLost': this.hud.toast('Hồn lạc mất rồi. Đi chậm lại, quay lại gần nó.', 'bad'); break;
        case 'soulHome': this.audio.sfx('khoa-bong'); this.fx.play('khoa-bong', this.house!.souls!.candles[e.index]!); this.hud.toast(`Hồn thứ ${e.index + 1} đã về xác.`, 'good'); break;
        case 'candleFlicker': sfx('gio-am'); break;
        case 'candleKept': case 'candleLit': this.audio.sfx('nen'); this.fx.play('lua-nen', this.house!.souls!.candles[e.index]!); break;
        case 'candleOut': this.audio.sfx('thoat-bong'); this.hud.toast('Một cây nến tắt. Thắp lại thì hồn mới về được.', 'bad'); break;
        case 'snatchWarn': sfx('bao-khoc'); break;
        case 'snatchCut': this.pose('attack', 0.32); this.audio.sfx('trung-dich'); this.fx.play('mau-luoi', e.at); break;
        case 'soulSnatched': this.audio.sfx('ken-cuoi'); this.view.hurtPulse(0.5); this.hud.toast('Tân nương giật hồn vào lại trong tranh.', 'bad'); break;
        case 'nailPulled': this.pose('attack', 0.32); this.audio.sfx('nho-dinh'); this.fx.play('trung-don', f.nails!.coffin); this.hud.toast(`Đinh lên rồi! Nhấn ${keyName(this.input.codeOf('interact'))} rót nước bùa.`, 'good'); break;
        case 'nailSealed': this.pose('cast', 0.35); this.audio.sfx('rot-nuoc'); this.fx.play('khoa-bong', f.nails?.coffin ?? enemy); break;
        case 'nailBack': this.audio.sfx('trung-don'); this.hud.toast('Rót chậm quá, đinh tụt lại rồi.', 'bad'); break;
        case 'nailDriven': this.audio.sfx('trung-don'); this.view.hurtPulse(0.5); this.cam.addShake(0.1); this.hud.toast('Búp bê đóng lại một cây đinh. Lần sau phải chặn nó.', 'bad'); break;
        case 'brickWarn': sfx('gio-am'); break;
        case 'brickHit': this.audio.sfx('gach-roi'); this.view.hurtPulse(0.9); this.cam.addShake(0.18); this.fx.play('manh-vo', p); this.hud.toast('Gạch rơi trúng, choáng và mất 3 giây.', 'bad'); break;
        case 'brickMissed': this.audio.sfx('gach-roi'); this.fx.play('manh-vo', e.at); this.cam.addShake(0.05); break;
        case 'dollRush': this.audio.sfx('tre-khoc', this.panTo(e.from)); this.fx.play('hien-hinh', e.from); this.hud.toast('Có tiếng chân chạy! Chặn búp bê lại.', 'bad'); break;
        case 'dollSwatted': this.pose('attack', 0.32); this.audio.sfx('trung-dich'); this.fx.play('trung-don', e.at); this.cam.addShake(0.1); this.hud.toast('Quật văng nó vào tường!', 'good'); break;
        case 'stoneSet': this.audio.sfx('da-tran'); this.fx.play('khoa-bong', this.house!.tide!.stones[e.index]!); this.cam.addShake(0.06); break;
        case 'stoneFell': this.audio.sfx('da-tran'); this.hud.toast('Một khối đá đổ. Dựng nó lên rồi nhử tiếp.', 'bad'); break;
        case 'tideTurned': this.hud.toast(`Đủ bốn khối, nước đang rút! Nhấn ${keyName(this.input.codeOf('interact'))} giơ album lên.`, 'good'); break;
        case 'armWarn': this.audio.sfx('song-nuoc'); break;
        case 'armHit': this.audio.sfx('trung-don'); this.view.hurtPulse(0.8); this.cam.addShake(0.14); this.hud.toast('Tay nước quật trúng, nước dâng thêm.', 'bad'); break;
        case 'armMissed': this.audio.sfx('song-nuoc'); break;
        case 'albumUp': this.pose('cast', 0.9); this.audio.sfx('giay'); sfx('bao-khoc'); break;
        case 'faceCharge': this.audio.sfx('song-nuoc'); break;
        case 'faceSlam': this.audio.sfx('song-nuoc'); this.audio.sfx('trung-don'); this.view.hurtPulse(1); this.cam.addShake(0.25); this.hud.toast('Mặt quỷ đâm trúng, nước dâng vọt.', 'bad'); break;
        case 'faceDown': this.audio.sfx('song-nuoc'); this.fx.play('trung-don', e.at); this.hud.toast('Nó hụt đà, gục xuống rồi! Đánh vào nguồn nước.', 'good'); break;
        case 'faceStruck': this.pose('attack', 0.32); this.audio.sfx('trung-dich'); this.fx.play('mau-luoi', e.at); this.cam.addShake(0.15); this.view.flashPulse(0.2); this.hud.toast(`Trúng nguồn nước (${e.count}/${FACE_HITS}).`, 'good'); break;
        case 'faceBack': this.hud.toast('Nó lặn xuống lại rồi. Giơ album nhử tiếp.', 'bad'); break;
        case 'eelRise': sfx('xi-ran'); this.audio.sfx('cuu-keu', this.panTo(this.house!.salt!.spots[e.index]!)); break;
        case 'feint': sfx('song-nuoc'); this.hud.toast('Nó giả vờ thôi! Bò sang lồng khác rồi.', 'bad'); break;
        case 'salted': this.pose('cast', 0.35); this.audio.sfx('muoi'); this.fx.play('nep-vang', e.at); this.hud.number(`Muối ${e.count}/${SALT_NEED}`, 'strong', () => this.project(e.at, 1.7)); break;
        case 'saltWasted': this.pose('cast', 0.35); this.audio.sfx('nep'); this.hud.number('Phí muối', 'miss', () => this.project(p, 1.9)); break;
        case 'cageRammed': this.audio.sfx('trung-don'); this.audio.sfx('cuu-keu'); this.cam.addShake(0.16); this.view.hurtPulse(0.5); this.hud.toast(`Một lồng bị húc bật khóa, bọn trẻ vẫn ổn. Còn chịu được ${e.left} lần nữa.`, 'bad'); break;
        case 'skinDry': this.audio.sfx('muoi'); this.fx.play('khoa-bong', e.at); this.hud.toast('Chất nhờn đông cứng rồi! Quất liên tục.', 'good'); break;
        case 'eelLashed': this.pose('attack', 0.25); this.audio.sfx('trung-dich'); this.fx.play('mau-luoi', e.at); this.cam.addShake(0.1); break;
        case 'skinWet': this.hud.toast('Nhớt lại tiết ra. Rắc thêm một nắm nữa.', 'bad'); break;
        case 'filmFlash': this.pose('cast', 0.25); this.audio.sfx('chup-anh'); this.view.flashPulse(0.22); if (!e.found) this.hud.number('Không thấy', 'miss', () => this.project(p, 1.9)); break;
        case 'hairNear': this.audio.sfx('toc-sot'); break;
        case 'hairHold': this.audio.sfx('toc-sot'); this.audio.sfx('goi-sau-lung'); break;
        case 'hairCaught': this.audio.sfx('bao-keo'); this.view.hurtPulse(0.8); this.cam.addShake(0.14); this.hud.toast('Bạn nhúc nhích, tóc quấn lấy cổ! Mất 6 giây. Nghe sột soạt thì đứng yên.', 'bad'); break;
        case 'hairPass': break;
        case 'hairCut': this.pose('attack', 0.32); this.audio.sfx('cat-toc'); this.fx.play('mau-luoi', this.house!.hair!.strands[e.index]!); this.cam.addShake(0.1); this.hud.number(`Đã cắt ${e.count}/${CUTS}`, 'strong', () => this.project(this.house!.hair!.strands[e.index]!, 1.7)); break;
        case 'hairWrong': this.pose('attack', 0.32); this.audio.sfx('cat-toc'); this.audio.sfx('tu-choi'); this.hud.toast('Tóc chết, cắt nhầm rồi! Mất 4 giây, chùm thật đã đổi chỗ. Chụp cho chắc hẵng cắt.', 'bad'); break;
        case 'cocoonOpen': this.audio.sfx('da-rach'); this.fx.play('hien-hinh', this.house!.hair!.center); this.hud.toast(`Kén mở! Tới giữa phòng nhấn ${keyName(this.input.codeOf('interact'))} đeo nhẫn cho cô ấy.`, 'good'); break;
        case 'ringStart': this.pose('cast', 2.4); this.audio.sfx('manh-moi'); break;
        case 'ringStop': this.hud.toast('Bạn vừa nhích chân, chiếc nhẫn tuột ra.', 'bad'); break;
        case 'hairRegrow': this.audio.sfx('bao-khoc'); this.hud.toast('Tóc mọc lại, kén khép mất rồi. Cắt thêm một chùm nữa.', 'bad'); break;
        case 'roundStart': this.audio.sfx('xuc-xac'); break;
        case 'bowlsDown': this.audio.sfx('bat-up'); break;
        case 'bowlSwap': this.audio.sfx('bat-truot'); break;
        case 'betOpen': this.audio.sfx('bat-up'); break;
        case 'betPlaced': this.pose('cast', 0.3); this.audio.sfx('xuc-xac'); break;
        case 'noBet': this.audio.sfx('cuoi-lanh'); this.hud.toast('Hết giờ đặt! Nó cười rồi mở ván khác. Mất 3 giây.', 'bad'); break;
        case 'sleeve': this.audio.sfx('gu', this.panTo(this.house!.dice!.table)); break;
        case 'cheatCaught': this.pose('attack', 0.32); this.audio.sfx('trung-dich'); this.fx.play('trung-don', f.dice!.table); this.cam.addShake(0.14); this.hud.number('Bắt quả tang!', 'strong', () => this.project(f.dice!.table, 1.7)); break;
        case 'swapped': this.audio.sfx('bat-truot'); this.audio.sfx('cuoi-lanh'); this.hud.toast('Tay thứ ba vừa kéo hạt xúc xắc sang bát khác! Thấy nó thò ra là quất liền.', 'bad'); break;
        case 'falseCall': this.pose('attack', 0.32); this.audio.sfx('tu-choi'); this.hud.toast('Nó có gian đâu! Vu oan thì mất 5 giây.', 'bad'); break;
        case 'betWon': this.audio.sfx('tien-keu'); this.hud.number(`Trúng! ${e.chips}/${CHIPS}`, 'strong', () => this.project(p, 2)); break;
        case 'betLost': this.audio.sfx('cuoi-lanh'); this.view.hurtPulse(0.4); this.hud.toast('Trật rồi. Mất một phần và 8 giây.', 'bad'); break;
        case 'fishTurnWarn': this.audio.sfx('day-cau'); break;
        case 'fishTurn': this.audio.sfx('song-nuoc', e.dir * 0.6); break;
        case 'lineSnap': this.audio.sfx('day-dut'); this.view.hurtPulse(0.6); this.cam.addShake(0.12); this.hud.toast('Dây căng quá, tuột mất ba mét! Dây đỏ thì thả phím ra.', 'bad'); break;
        case 'waveWarn': this.audio.sfx('gio-am'); break;
        case 'burdened': this.audio.sfx('cua-quan'); this.view.hurtPulse(0.6); this.hud.toast(e.level === 1 ? 'Vai nặng xuống một bậc! Roi chậm lại, né lâu hồi.' : `Vai nặng ${e.level}/3! Né cho nó đánh hụt rồi quất lúc nó hở sườn.`, 'bad'); break;
        case 'unburdened': this.audio.sfx('khoa-bong'); this.hud.number(e.level ? `Trút bớt, còn ${e.level}` : 'Nhẹ vai rồi!', 'strong', () => this.project(p, 2)); break;
        case 'inhaleWarn': this.audio.sfx('nuoc-xoay'); this.hud.toast('Nó sắp hít vào! Chạy tới nấp sát cột đá.', 'bad'); break;
        case 'inhale': this.audio.sfx('gieng-hut'); this.cam.addShake(0.12); break;
        case 'sheltered': this.audio.sfx('khoa-bong'); this.hud.number('Trụ được!', 'strong', () => this.project(p, 2)); break;
        case 'swept': this.audio.sfx('trung-don'); this.audio.sfx('song-nuoc'); this.view.hurtPulse(0.9); this.cam.addShake(0.22); this.hud.toast(e.burst.length ? 'Bị nước cuốn đi! Mất 6 giây, mấy khe đã bịt bung ra hết.' : 'Bị nước cuốn đi! Mất 6 giây.', 'bad'); break;
        case 'crackShut': this.pose('cast', 0.3); this.audio.sfx('bit-da'); this.fx.play('khoa-bong', f.wyrm!.cracks[e.index]!); this.hud.number(`Kín ${e.count}/${SEAL_NEED}`, 'strong', () => this.project(f.wyrm!.cracks[e.index]!, 1)); break;
        case 'fakeGold': this.audio.sfx('tien-keu'); this.audio.sfx('cuoi-lanh'); this.view.hurtPulse(0.4); this.hud.toast('Vàng giả! Trong tay chỉ có xương trắng, mất 4 giây. Tìm khe có ánh vàng phập phồng.', 'bad'); break;
        case 'hornBare': this.audio.sfx('nuoc-xoay'); this.cam.addShake(0.15); this.hud.toast(`Hết long khí rồi, nó gục đầu xuống! Chạy tới nhấn ${keyName(this.input.codeOf('attack'))} đánh gãy sừng.`, 'good'); break;
        case 'hornHit': this.pose('attack', 0.32); this.audio.sfx(e.count < HORN_HITS ? 'da-nut' : 'sung-gay'); this.fx.play('manh-vo', { ...e.at }); this.cam.addShake(0.13); this.hud.number(`Sừng nứt ${e.count}/${HORN_HITS}`, 'strong', () => this.project(e.at, 1.6)); break;
        case 'strokeStart': this.pose('cast', 0.3); this.audio.sfx('but-muc'); break;
        case 'strokeDone': this.audio.sfx('khoa-bong'); this.fx.play('khoa-bong', e.at); this.hud.number(`Nét ${e.count}/${f.ink!.strokes.length}`, 'strong', () => this.project(e.at, 1)); break;
        case 'smeared': this.audio.sfx('muc-nhoe'); this.view.hurtPulse(0.4); this.hud.toast('Mực nhòe mất, mất 2 giây! Vẽ lại nét này từ đầu.', 'bad'); break;
        case 'crowLand': this.audio.sfx('qua-keu', this.panTo(e.at)); this.hud.toast('Quạ đậu xuống mổ nét mực! Chạy tới quất đuổi đi.', 'bad'); break;
        case 'crowShooed': this.pose('attack', 0.32); this.audio.sfx('danh'); this.audio.sfx('qua-keu'); this.fx.play('trung-don', e.at); this.hud.number('Đuổi được!', 'strong', () => this.project(e.at, 1)); break;
        case 'strokeTorn': this.audio.sfx('da-rach'); this.view.hurtPulse(0.5); this.hud.toast('Quạ mổ đứt một nét rồi! Phải vẽ lại.', 'bad'); break;
        case 'scooped': this.pose('cast', 0.25); this.audio.sfx('muc-nuoc'); this.hud.number('Đầy gáo', 'normal', () => this.project(p, 2)); break;
        case 'ladleEmpty': this.audio.sfx('tu-choi'); this.hud.toast(`Gáo cạn rồi! Tới chum nước nhấn ${keyName(this.input.codeOf('interact'))} múc.`, 'bad'); break;
        case 'toss': this.pose('attack', 0.32); this.audio.sfx('tat-nuoc'); break;
        case 'splashMiss': this.hud.number('Trượt', 'miss', () => this.project(e.at, 1)); break;
        case 'soakedCat': this.audio.sfx('meo-gao'); this.audio.sfx('trung-dich'); this.fx.play('trung-don', e.at); this.cam.addShake(0.08); this.ghost!.flash(); this.hud.number(`Ướt ${e.count}/${WET_NEED}`, 'strong', () => this.project(e.at, 1.8)); break;
        case 'catTurn': this.audio.sfx('mong-xa', this.panTo(e.at)); break;
        case 'diveWarn': this.audio.sfx('meo-gao', this.panTo(e.at)); this.hud.toast('Nó nhắm vào lão Căn! Tạt chặn ngay.', 'bad'); break;
        case 'dive': this.audio.sfx('bao-vuot'); break;
        case 'wardBitten': this.audio.sfx('can-luoi'); this.audio.sfx('trung-don'); this.view.hurtPulse(0.7); this.cam.addShake(0.16); this.hud.toast(e.left ? `Lão Căn bị cào vào chân! Còn chịu được ${e.left} lần.` : 'Lão Căn gục xuống rồi!', 'bad'); break;
        case 'mending': this.audio.sfx('thit-khep'); this.hud.toast('Vết thương nó đang khép lại! Áp sát quất một roi.', 'bad'); break;
        case 'pinched': this.audio.sfx(this.caseId === 31 ? 'gu' : this.caseId === 44 ? 'bun-vo' : 'giay-go'); this.view.hurtPulse(0.5); this.hud.toast(`${this.caseId === 31 ? 'Bàn tay dưới sàn nắm cổ chân!' : this.caseId === 44 ? 'Vách bùn kẹp cứng hai chân!' : 'Giày siết chặt hai chân!'} ${e.seconds.toLocaleString('vi-VN')} giây tới bước rất chậm, canh vòng đỏ mà né.`, 'bad'); break;
        case 'bladeHot': this.audio.sfx('than-hong'); this.hud.number('Dao đỏ rồi!', 'strong', () => this.project(p, 2)); break;
        case 'cut': this.pose('attack', 0.32); this.audio.sfx('xeo-thit'); this.fx.play('mau-luoi', e.at); this.cam.addShake(0.08); if (e.layers) this.hud.number(`Còn ${e.layers} lớp`, 'normal', () => this.project(e.at, 1.1)); break;
        case 'coldBlade': this.pose('attack', 0.32); this.audio.sfx('tu-choi'); this.hud.number('Dao nguội, trượt!', 'miss', () => this.project(e.at, 1.1)); break;
        case 'heartOpen': this.audio.sfx('tim-dap'); this.fx.play('mau-luoi', e.at); this.hud.toast(`Tim lộ ra rồi! Áp sát nhấn ${keyName(this.input.codeOf('interact'))} rắc bột trắng.`, 'good'); break;
        case 'heartHit': this.pose('cast', 0.35); this.audio.sfx('muoi'); this.audio.sfx('thit-khep'); this.fx.play('tro-bay', e.at); this.cam.addShake(0.12); this.hud.toast(e.count < HEARTS ? `Trúng tim ${e.count}/${HEARTS}! Nó rơi sang chỗ khác, hơ dao lại đi.` : 'Quả tim teo lại rồi!', 'good'); break;
        case 'heartShut': this.audio.sfx('thit-khep'); this.hud.toast('Chậm mất, thịt khép kín tim rồi! Cắt lại lớp ngoài.', 'bad'); break;
        case 'soaked': this.audio.sfx('rot-nuoc'); this.audio.sfx('thit-khep'); this.hud.toast('Nó xuống được bể nước, lành lại như cũ rồi!', 'bad'); break;
        case 'mistCome': this.audio.sfx('xi-ran'); break;
        case 'misted': this.audio.sfx('trung-don'); this.view.hurtPulse(0.8); this.cam.addShake(0.14); this.hud.toast('Sương máu tạt trúng! Dao nguội ngắt, mất 3 giây.', 'bad'); break;
        case 'songWarn': this.audio.sfx('gio-am'); break;
        case 'songTurn': if (e.shoe >= 0) this.audio.sfx('hat-ru', this.panTo(f.shoes!.shoes[e.shoe]!.pos)); break;
        case 'heelCut': this.pose('attack', 0.32); this.audio.sfx('keo-cat'); this.fx.play('trung-don', e.at); this.hud.number(`Cắt ${e.cuts}/${CUTS_EACH}`, 'strong', () => this.project(e.at, 1)); break;
        case 'shoeStill': this.audio.sfx('bao-khoc'); this.fx.play('khoa-bong', e.at); this.hud.toast('Một chiếc nằm im rồi!', 'good'); break;
        case 'scissorSlip': this.pose('attack', 0.32); this.audio.sfx('tu-choi'); this.hud.toast('Chiếc đang hát thì kéo cắt không đứt! Mất 2,5 giây.', 'bad'); break;
        case 'stomped': this.audio.sfx('giay-go'); this.audio.sfx('trung-don'); this.view.hurtPulse(0.8); this.cam.addShake(0.16); this.hud.toast('Bị chiếc đang hát giẫm trúng, mất 3 giây.', 'bad'); break;
        case 'lockBare': this.audio.sfx('gio-am'); this.hud.toast(`Đôi giày nằm im cả rồi! Chạy ra mộ, nhấn ${keyName(this.input.codeOf('attack'))} đập tảng đá khóa.`, 'good'); break;
        case 'lockHit': this.pose('attack', 0.32); this.audio.sfx('da-nut'); this.fx.play('manh-vo', { x: e.at.x, z: e.at.z - 0.7 }); this.cam.addShake(0.13); this.hud.number(`Nứt ${e.count}/${LOCK_HITS}`, 'strong', () => this.project({ x: e.at.x, z: e.at.z - 0.8 }, 1.5)); break;
        case 'parrot': this.audio.sfx('vet-keu', this.panTo(this.house!.well!.marks[e.mark]!)); this.hud.toast(`Vẹt gọi: "${this.house!.well!.names[e.mark]}! ${this.house!.well!.names[e.mark]}!"`, 'good'); break;
        case 'garlic': this.pose('cast', 0.3); this.audio.sfx('nem-toi'); this.fx.play('tro-bay', this.house!.well!.marks[e.mark]!); this.hud.number('Trúng rồi!', 'strong', () => this.project(this.house!.well!.marks[e.mark]!, 2)); break;
        case 'dollTrick': this.pose('cast', 0.3); this.audio.sfx('nem-toi'); this.audio.sfx('cuoi-lanh'); this.view.hurtPulse(0.4); this.hud.toast('Chỗ này chỉ có búp bê! Mất 3 giây, lọ tụt xuống một đoạn.', 'bad'); break;
        case 'ropeCut': this.audio.sfx('day-dut'); this.view.hurtPulse(0.7); this.cam.addShake(0.16); this.hud.toast(`Nó cắt dây ở ${lower(this.house!.well!.names[e.mark]!)}! Lọ rơi mất hơn nửa quãng.`, 'bad'); break;
        case 'phase':
          if (def.enemy === 'ngu-quy') { sfx('hien-hinh'); this.audio.sfx('nap-quan'); this.fx.play('hien-hinh', { ...enemy }); this.view.flashPulse(0.3); this.cam.addShake(0.18); this.hud.toast('Nắp quan tài bật ra! Từ giờ đòn nào của chúng cũng đè nặng lên vai.', 'bad'); break; }
          if (def.enemy === 'uyen-uong') { sfx('hien-hinh'); this.audio.sfx('hat-ru'); this.fx.play('hien-hinh', { ...enemy }); this.view.flashPulse(0.3); this.cam.addShake(0.18); this.hud.toast('Có giọng đàn ông hát theo! Sau lưng nó thêm một cái bóng, từ giờ nó giẫm hai nhát liền.', 'bad'); break; }
          this.house!.setPhase?.(e.index); sfx('hien-hinh'); this.audio.sfx(e.index === 1 ? 'bao-khoc' : 'lua-bung'); this.fx.play('hien-hinh', { ...enemy }); this.view.flashPulse(0.3); this.cam.addShake(0.18);
          this.hud.toast(e.index === 1 ? 'Chữ hỉ lật thành chữ điện! Đèn đỏ hóa trắng, khách giấy đứng dậy khỏi bàn.' : 'Hai chữ hiện cùng lúc! Khí hỷ khí tang nhập làm một, cả sảnh bốc cháy.', 'bad'); break;
        case 'kept': this.hud.number('Im lặng', 'miss', () => this.project(p, 2)); break;
        case 'scentLost': sfx('ngui'); this.hud.number('Mất dấu', 'normal', () => this.project({ ...enemy }, tall + 0.2)); break;
        case 'scentFound': sfx('gu'); break;
        case 'bowCue': this.audio.sfx(e.way === 'lui' ? 'nen' : 'gio-am'); this.audio.sfx('chuong-xa-le'); break;
        case 'bowTurn': this.audio.sfx('gio-am'); this.view.flashPulse(0.12); this.hud.number(e.way === 'lui' ? 'Nến đổi vàng!' : 'Nến đổi xanh!', e.way === 'lui' ? 'normal' : 'strong', () => this.project(p, 2.2)); break;
        case 'clasped': this.pose('cast', 0.35); this.audio.sfx('buoc-chan'); break;
        case 'bowRight': this.audio.sfx('mo-go'); this.fx.play('khoa-bong', p); if (e.count < BOWS) this.hud.number(`Lạy ${e.count}/${BOWS}`, 'strong', () => this.project(p, 2)); break;
        case 'bowWrong': this.audio.sfx('mo-go'); this.audio.sfx('da-tran'); this.house!.claw?.(e.at); this.view.hurtPulse(0.8); this.cam.addShake(0.16); this.hud.toast(`${{ clasp: 'Chưa chắp tay', way: 'Bước chưa đúng phía', far: 'Đứng ngoài chiếu lạy' }[e.why]}, tay đá chộp lên! Mất một lạy và 4 giây.`, 'bad'); break;
        case 'fireCome': this.audio.sfx('lua-bung', this.panTo(this.house!.vigil!.lanes[e.lane]!)); break;
        case 'fireHeld': this.audio.sfx('khoa-bong'); this.fx.play('lo-ho-than', p); this.cam.addShake(0.08); this.hud.number('Che được', 'strong', () => this.project(p, 2)); break;
        case 'firePaid': this.pose('cast', 0.35); this.audio.sfx('giay'); this.fx.play('tro-bay', { x: p.x, z: p.z - 0.9 }); this.hud.number('Trả lối', 'strong', () => this.project(p, 2)); break;
        case 'fireHit': {
          this.audio.sfx('trung-don'); this.fx.play('bua-chay', this.house!.vigil!.lanes[e.lane]!); this.view.hurtPulse(0.8); this.cam.addShake(0.2);
          const up = this.npcs.filter((n) => n.fight === 'guard').sort((a, b) => Math.abs(a.pos.x - this.house!.vigil!.lanes[e.lane]!.x) - Math.abs(b.pos.x - this.house!.vigil!.lanes[e.lane]!.x))[0];
          if (up) { up.fight = 'down'; this.hud.toast(`${GUARD_NAME[up.id]} gục rồi! Còn ${e.left} người giữ cửa.`, 'bad'); }
          break;
        }
        case 'umbrellaJam': this.audio.sfx('go-cua-dai'); this.hud.toast('Nan ô cháy nóng, ô sập lại! Lần sau chỉ mở lúc lửa sắp chạm.', 'bad'); break;
        case 'umbrellaReady': this.audio.sfx('mo-o'); this.hud.number('Ô nguội rồi', 'normal', () => this.project(p, 2)); break;
        case 'paperWasted': this.pose('cast', 0.3); this.audio.sfx('giay'); this.hud.number(f.vigil && f.vigil.waves.some((w) => w.lane === f.vigil!.reach(p)) ? 'Lửa đỏ càng bốc!' : 'Phí tiền', 'miss', () => this.project(p, 2)); break;
        case 'waveHit': this.audio.sfx('song-nuoc'); this.audio.sfx('trung-don'); this.view.hurtPulse(0.8); this.cam.addShake(0.16); this.hud.toast('Sóng đập trúng, mất 4 giây. Thấy vòng đỏ thì bước ra.', 'bad'); break;
        case 'waveMissed': this.audio.sfx('song-nuoc'); break;
        case 'beached': this.audio.sfx('ca-quay'); this.cam.addShake(0.16); this.hud.toast(`Nó lên bờ rồi! Chạy tới mép nước, nhấn ${keyName(this.input.codeOf('attack'))} đánh liền tay.`, 'good'); break;
        case 'fishStruck': this.pose('attack', 0.32); this.audio.sfx('trung-dich'); this.audio.sfx('ca-quay'); this.fx.play('trung-don', f.fish!.landing); this.cam.addShake(0.1); this.hud.number(`Trúng ${e.count}/${FISH_HITS}`, 'strong', () => this.project(f.fish!.landing, 1.4)); break;
        case 'fishSlip': this.audio.sfx('song-nuoc'); this.hud.toast('Nó quẫy xuống nước rồi! Kéo lên lần nữa.', 'bad'); break;
        case 'beep': this.audio.sfx(e.long ? 'bip-dai' : 'bip-ngan', this.panTo(f.calls!.devices[e.index]!)); break;
        case 'called': this.audio.sfx('chuong-may'); this.view.hurtPulse(0.7); this.cam.addShake(0.12); this.hud.toast('Nó gọi thẳng vào tai bạn, mất 5 giây rồi nhảy sang máy khác.', 'bad'); break;
        case 'spiritStruck': this.pose('attack', 0.32); this.audio.sfx('trung-dich'); this.audio.sfx('chuong-may'); this.fx.play('trung-don', this.house!.calls!.devices[e.index]!); this.cam.addShake(0.12); this.hud.number(`Trúng ${e.count}/${STRIKES}`, 'strong', () => this.project(this.house!.calls!.devices[e.index]!, 1.7)); break;
        case 'wrongDevice': this.pose('attack', 0.32); this.audio.sfx('tu-choi'); this.audio.sfx('goi-sau-lung'); this.view.hurtPulse(0.5); this.hud.toast('Nhầm máy! Mất một lần đã trúng và 5 giây.', 'bad'); break;
        case 'atDoor': this.audio.sfx('goi-sau-lung'); this.hud.toast('"Lục Phi, là tôi, Hổ Tử đây!" Khoan mở. Ra sát cửa nghe tiếng gõ đã.', 'good'); break;
        case 'knock': this.audio.sfx(e.long ? 'go-cua-dai' : 'go-cua', this.panTo(this.house!.calls!.door)); this.cam.addShake(e.long ? 0.05 : 0.025); break;
        case 'doorGhost': this.audio.sfx('hien-hinh'); this.view.hurtPulse(1); this.cam.addShake(0.2); this.hud.toast('Ngoài cửa không có ai! Nó ùa vào, chui lại trong máy. Mất 6 giây.', 'bad'); break;
        case 'skinReach': this.audio.sfx('da-cang', this.panTo(this.house!.skin!.holes[e.index]!)); this.audio.sfx('radio', this.panTo(this.house!.skin!.holes[e.index]!)); break;
        case 'skinGrabbed': this.pose('attack', 0.32); this.audio.sfx('trung-dich'); this.fx.play('trung-don', e.at); break;
        case 'jerkWarn': this.audio.sfx('da-cang'); break;
        case 'skinJerk': this.audio.sfx('bao-keo'); this.cam.addShake(0.08); break;
        case 'skinSnap': this.audio.sfx('da-rach'); this.view.hurtPulse(0.6); this.hud.toast('Căng quá, da đứt mất! Nó rung thì phải thả phím ra. Mất 3 giây.', 'bad'); break;
        case 'skinLoose': this.audio.sfx('danh'); this.hud.toast('Bạn bước xa quá, tuột tay rồi.', 'bad'); break;
        case 'skinTorn': this.audio.sfx('da-rach'); this.fx.play('mau-luoi', e.at); this.cam.addShake(0.14); this.hud.number(`Rút được ${e.count}/${PULLS}`, 'strong', () => this.project(e.at, 1.6)); break;
        case 'skinReached': this.audio.sfx('bao-khoc'); this.view.hurtPulse(0.7); this.cam.addShake(0.14); this.hud.toast(e.left > 0 ? `Tay da vừa quấn cổ Mã lão Tam, lão giằng ra được. Còn chịu được ${e.left} lần nữa.` : 'Mã lão Tam ngất rồi, phải kéo lão ra xa đã.', 'bad'); break;
        case 'skinFlee': this.audio.sfx('da-rach'); this.fx.play('hien-hinh', e.from); this.hud.toast(`Nó co lại bằng bàn tay, chạy ra sông! Đuổi theo nhấn ${keyName(this.input.codeOf('interact'))} úp hộp.`, 'good'); break;
        case 'skinAway': this.audio.sfx('song-nuoc'); this.hud.toast('Nó chạm mép nước rồi quay lại vì thèm da. Rút thêm một lần nữa.', 'bad'); break;
        case 'houndCrouch': this.audio.sfx('gu', this.panTo(e.at)); break;
        case 'houndLeap': this.audio.sfx('cho-sua', this.panTo(e.at)); break;
        case 'houndBite': this.audio.sfx('nhai'); this.audio.sfx('trung-don'); this.view.hurtPulse(0.9); this.cam.addShake(0.16); this.hud.toast('Bị vồ trúng, mất 5 giây. Tung bột tiêu lúc nó bật lên.', 'bad'); break;
        case 'peppered': this.pose('cast', 0.3); this.audio.sfx('muoi'); this.audio.sfx('cho-kieu', this.panTo(e.at)); this.fx.play('tro-bay', e.at); break;
        case 'pepperWasted': this.pose('cast', 0.3); this.audio.sfx('nep'); this.hud.number('Phí tiêu', 'miss', () => this.project(p, 1.9)); break;
        case 'cageStart': this.pose('cast', 0.6); this.audio.sfx('giay'); break;
        case 'cageStop': this.hud.toast('Bạn vừa nhích chân, ổ khóa sập lại.', 'bad'); break;
        case 'cageOpen': this.audio.sfx('mo-long'); this.audio.sfx('cho-sua'); this.fx.play('khoa-bong', this.house!.pack!.cages[e.index]!); this.hud.toast(e.left ? `Lồng bật mở! Còn ${e.left} lồng.` : 'Bốn lồng mở hết rồi!', 'good'); break;
        case 'whistleCut': this.audio.sfx('coi-sat'); this.audio.sfx('cho-kieu'); this.hud.toast('Con sói gầy vồ lấy gã thổi còi! Con đầu đàn đứng ngẩn ra, vòng ra trước mặt đánh vào mũi.', 'good'); break;
        case 'whistleBack': this.audio.sfx('coi-sat'); this.hud.toast('Tiếng còi lại nổi lên! Né bầy chó, chờ nó tắt lần nữa.', 'bad'); break;
        case 'noseStruck': this.pose('attack', 0.32); this.audio.sfx('trung-dich'); this.audio.sfx('cho-kieu'); this.fx.play('trung-don', enemy); this.cam.addShake(0.12); this.hud.toast(`Trúng mũi (${e.count}/${NOSE_HITS}).${e.count < NOSE_HITS ? ' Nó quay đi, vòng ra trước tiếp.' : ''}`, 'good'); break;
        case 'noseMissed': this.pose('attack', 0.32); this.audio.sfx('danh'); this.hud.number('Trượt mũi', 'miss', () => this.project(p, 1.9)); break;
        case 'headAim': sfx('cuoi-lanh'); break;
        case 'headDash': sfx('bao-vuot'); break;
        case 'headSwatted': this.pose('attack', 0.32); this.audio.sfx('dau-lan'); this.fx.play('trung-don', e.at); this.cam.addShake(0.12); this.hud.toast('Nó rơi rồi! Quất tan khói đen.', 'good'); break;
        case 'swatMissed': this.pose('attack', 0.32); this.audio.sfx('danh'); break;
        case 'bricked': {
          this.audio.sfx('dau-lan'); this.fx.play('manh-vo', e.at); this.cam.addShake(0.15);
          const luu = this.npcs.find((n) => n.id === 'luu-say');
          const out = this.house!.fightStart;
          if (luu) { const s = this.clearSpot({ x: (e.at.x + out.x) / 2, z: (e.at.z + out.z) / 2 }); luu.pos = s; luu.y = 0; luu.fight = 'idle'; luu.yaw = Math.atan2(e.at.x - s.x, e.at.z - s.z); }
          this.hud.toast('Lưu Phú Quý phang một viên gạch trúng nó! Từ giờ phải tự chặn.', 'good'); break;
        }
        case 'headOut': this.audio.sfx('cuoi-lanh'); this.view.hurtPulse(0.6); this.hud.toast('Nó lọt ra ngoài, Hổ Tử phải lùa vào lại. Mất 9 giây.', 'bad'); break;
        case 'headLashed': this.pose('attack', 0.32); this.audio.sfx('trung-dich'); this.fx.play('trung-don', e.at); break;
        case 'headUp': this.hud.toast('Nó bay lên lại rồi.', 'bad'); break;
        case 'skullLeft': this.audio.sfx('thoat-bong'); this.fx.play('tro-bay', e.at); this.hud.toast(`Khói tan hết, chỉ còn đầu lâu. Tới gần nhấn ${keyName(this.input.codeOf('capture'))} dán bùa.`, 'good'); break;
        case 'guarded': this.hud.number('Hổ Tử đỡ', 'miss', () => this.project(f.combat.guard?.pos ?? enemy, 2)); this.audio.sfx('trung-dich'); break;
        case 'plateBroken': this.audio.sfx('xuong-roi'); this.fx.play('manh-vo', { ...enemy }); this.hud.number(e.left ? `Còn ${e.left} khúc xương` : 'Hết xương che!', 'strong', () => this.project({ ...enemy }, tall + 0.35)); break;
        case 'platesGrown': sfx('xuong-roi'); sfx('cuoi-lanh'); this.hud.toast('Xương bay về che thân nó rồi! Đánh vỡ lại từ đầu.', 'bad'); break;
        case 'webLaid': this.audio.sfx(def.enemy === 'lao-gu' ? 'nem-dua' : def.enemy === 'huyen-am' ? 'chan-mau' : def.enemy === 'bun-linh' ? 'bun-vo' : def.enemy === 'quy-bon' ? 'ong-sui' : 'nho-to', this.panTo(e.at)); break;
        case 'websBurnt': this.audio.sfx('to-chay'); this.fx.play('lua-nen', p); this.hud.number(this.caseId === 40 || this.caseId === 42 || this.caseId === 44 || this.caseId === 45 ? 'Khô cạn rồi!' : 'Tơ cháy hết!', 'strong', () => this.project(p, 2)); break;
        case 'yanked': this.audio.sfx('luoi-coc'); this.player.pos = moveCircle(p, { x: e.to.x - p.x, z: e.to.z - p.z }, RADIUS, this.world.walls as Box[]); this.cam.addShake(0.2); this.hud.toast('Bị lưỡi nó kéo tới sát mặt! Lần sau bước ngang khỏi vệt đỏ.', 'bad'); break;
        case 'tossed': this.audio.sfx('trung-don'); this.player.pos = moveCircle(p, { x: e.to.x - p.x, z: e.to.z - p.z }, RADIUS, this.world.walls as Box[]); this.cam.addShake(0.24); this.hud.toast('Bị xe hất văng! Vệt đỏ hiện ra thì bước ngang, đừng lùi thẳng.', 'bad'); break;
        case 'charge': this.audio.sfx('rit-may'); break;
        case 'crashed': this.audio.sfx('xe-dam', this.panTo(e.at)); this.fx.play('manh-vo', e.at); this.cam.addShake(0.26); break;
        case 'broodOut': sfx(def.enemy === 'lao-chuot' ? 'chuot-rit' : def.enemy === 'hi-than' ? 'mat-cuoi' : def.enemy === 'ac-quy' || def.enemy === 'bia-gai' ? 'gio-am' : 'gian-bo'); this.hud.toast(def.enemy === 'ac-quy' || def.enemy === 'bia-gai' ? 'Mấy bóng ma đói lom khom đi tới xin hơi người! Quay lại quất cho chúng tản ra.' : def.enemy === 'hi-than' ? 'Mấy khuôn mặt cười trôi tới chân! Quay lại quất tan từng đám.' : def.enemy === 'lao-chuot' ? 'Đàn chuột con chạy ra! Quay lại quất tan chúng.' : 'Nó thả gián! Quay lại quất tan từng đàn, hoặc ghim lông gà.', 'bad'); break;
        case 'broodBite': this.audio.sfx('nhai'); this.view.hurtPulse(0.35); break;
        case 'broodCrushed': this.audio.sfx(def.enemy === 'lao-chuot' ? 'chuot-rit' : 'gian-nat', this.panTo(e.at)); this.fx.play('trung-don', e.at); break;
        case 'broodsFled': this.audio.sfx(def.enemy === 'lao-chuot' ? 'chuot-rit' : 'gian-bo'); this.hud.number('Cả đàn bỏ chạy!', 'strong', () => this.project(p, 2)); break;
        case 'split': this.audio.sfx('thoat-bong'); this.audio.sfx('cuoi-lanh'); this.view.flashPulse(0.3); for (const q of e.spots) this.fx.play('hien-hinh', q); this.hud.toast('Bốn bà giống hệt nhau! Ba bà có bóng dưới chân là người giấy. Xoay camera về bà không có bóng mà quất.', 'bad'); break;
        case 'unmasked': this.audio.sfx('giay-chay'); for (const q of this.fakes) if (q.object.visible) this.fx.play('lua-nen', { x: q.object.position.x, z: q.object.position.z }); this.hud.number('Đúng bà thật!', 'strong', () => this.project({ ...enemy }, tall + 0.35)); break;
        case 'fakeBurnt': this.pose('attack', 0.32); this.audio.sfx('giay-chay'); this.fx.play('lua-nen', e.at); this.view.hurtPulse(0.6); this.hud.toast('Người giấy! Nhìn dưới chân: bà nào có bóng là giả.', 'bad'); break;
        case 'ringFire': this.audio.sfx('lua-bung'); this.cam.addShake(0.16); this.view.hurtPulse(0.8); this.hud.toast('Chần chừ quá lâu, cả vòng người giấy bùng cháy!', 'bad'); break;
        case 'shrunk': this.audio.sfx('thu-nho'); this.view.flashPulse(0.3); this.hud.toast('Bị thu nhỏ! Roi yếu, bước chậm. Ném trúng nó một khúc gỗ táo là phá phép.', 'bad'); break;
        case 'grown': this.audio.sfx('lon-lai'); this.view.flashPulse(0.25); this.hud.number('Lớn lại rồi!', 'strong', () => this.project(p, 2)); break;
        case 'crawled': this.audio.sfx('gian-bo', this.panTo(e.at)); break;
        case 'knocked': this.pose('attack', 0.32); this.audio.sfx('go-vach'); this.fx.play('trung-don', { x: e.at.x, z: e.at.z - 0.6 }); this.cam.addShake(0.08); this.hud.number(`Đúng chỗ ${e.count}/${KNOCKS}`, 'strong', () => this.project(p, 2)); break;
        case 'wrongWall': this.pose('attack', 0.32); this.audio.sfx('go-vach'); this.audio.sfx('gian-bo'); this.view.hurtPulse(0.6); this.hud.toast(e.left ? `Gõ nhầm, gián ùa ra cắn! Còn gõ nhầm được ${e.left} lần.` : 'Gõ nhầm lần thứ ba, cả tổ gián xổ ra!', 'bad'); break;
        case 'wallOpen': this.audio.sfx('vach-vo'); this.fx.play('manh-vo', e.at); this.cam.addShake(0.24); this.hud.toast(`Tường vỡ, lòi ra bọc vải gai! Bắt sống ${ROACHES} con gián: áp sát nhấn ${keyName(this.input.codeOf('interact'))} úp lọ.`, 'good'); break;
        case 'roachOut': this.audio.sfx('gian-bo', this.panTo(e.at)); break;
        case 'jarred': this.pose('cast', 0.3); this.audio.sfx('up-lo'); this.hud.number(`Vào lọ ${e.count}/${ROACHES}`, 'strong', () => this.project(p, 2)); break;
        case 'jarMissed': this.pose('cast', 0.25); this.audio.sfx('up-lo'); this.hud.number('Hụt', 'miss', () => this.project(p, 2)); break;
        case 'roachGone': this.hud.toast(e.left ? `Nó chui khe mất rồi! Còn để lọt được ${e.left} con.` : 'Lọt mất con cuối cùng rồi.', 'bad'); break;
        case 'cageReady': this.audio.sfx('ga-gay'); this.hud.toast(`Đủ bốn con! Đem lọ tới lồng gà trống, nhấn ${keyName(this.input.codeOf('interact'))}.`, 'good'); break;
        case 'faceOut': this.audio.sfx('gio-am', this.panTo(e.at)); break;
        case 'faceShown': if (e.kind === 'mich') this.audio.sfx('mich-hat'); else this.audio.sfx('cuoi-lanh'); break;
        case 'smokeCut': this.pose('attack', 0.32); this.audio.sfx('khoi-tan'); this.fx.play('tro-bay', e.at); this.hud.number(`Tan ${e.count}/${FACES}`, 'strong', () => this.project(e.at, 1.8)); break;
        case 'struckHer': this.pose('attack', 0.32); this.audio.sfx('bao-khoc'); this.view.hurtPulse(0.6); this.hud.toast(e.left ? `Đó là Mịch Mịch! Mặt trắng thì đừng đánh. Còn nhầm được ${e.left} lần.` : 'Cô ấy không tin mình nữa rồi.', 'bad'); break;
        case 'burnt': this.audio.sfx('gio-am'); this.view.hurtPulse(0.5); this.cam.addShake(0.12); this.hud.toast(e.left ? `Khói dập nén hương! Còn chịu được ${e.left} lần.` : 'Hương tắt rồi!', 'bad'); break;
        case 'homed': this.hud.number('Cô ấy về với hương', 'strong', () => this.project(f.smoke?.center ?? p, 1.6)); break;
        case 'sealBare': this.audio.sfx('mich-hat'); this.view.flashPulse(0.3); this.hud.toast(`Khói tan sạch! Tới đầu xe, nhấn ${keyName(this.input.codeOf('interact'))} gỡ lá bùa vàng.`, 'good'); break;
        case 'knotTied': this.audio.sfx('that-nut', this.panTo(f.knots?.pegs[e.peg] ?? p)); if (f.knots) this.hud.number(String(e.n), 'strong', () => this.project(f.knots?.pegs[e.peg] ?? p, 1.5)); break;
        case 'knotsDone': this.hud.toast('Bà ta buộc xong. Gỡ ngược lại: nút buộc sau cùng gỡ trước!', 'good'); break;
        case 'untied': this.pose('cast', 0.25); this.audio.sfx('go-nut'); this.hud.number(e.left ? `Còn ${e.left} nút` : 'Sạch nút!', 'strong', () => this.project(p, 2)); break;
        case 'snarled': this.audio.sfx('roi-chi'); this.audio.sfx('cuoi-lanh'); this.view.hurtPulse(0.5); this.hud.toast(e.left ? `Sai thứ tự, chỉ thắt lại từ đầu! Còn sai được ${e.left} lần.` : 'Chỉ rối hẳn rồi, không gỡ nổi nữa.', 'bad'); break;
        case 'roundDone': this.audio.sfx('khoa-bong'); this.view.flashPulse(0.25); if (e.round < ROUNDS.length) this.hud.toast(`Xong lượt ${e.round}/${ROUNDS.length}! Bà ta buộc lại, lần này ${ROUNDS[e.round]} nút.`, 'good'); break;
        case 'emberWarn': this.audio.sfx('giay-chay', this.panTo(e.at)); break;
        case 'emberFell': this.audio.sfx('lua-bung', this.panTo(e.at)); this.fx.play('lua-nen', e.at); break;
        case 'singed': this.view.hurtPulse(0.6); this.cam.addShake(0.1); this.hud.toast('Bị lửa giấy tiền táp trúng, mất năm giây!', 'bad'); break;
        case 'stirred': this.audio.sfx('dat-rung', this.panTo(f.holes?.holes[e.hole] ?? p)); break;
        case 'peeked': this.audio.sfx('chuot-rit', this.panTo(f.holes?.holes[e.hole] ?? p)); break;
        case 'caved': this.pose('attack', 0.32); this.audio.sfx('hang-sap'); this.cam.addShake(0.18); if (f.holes) { this.fx.play('manh-vo', f.holes.holes[e.hole]!); this.hud.number(`Sập ${e.count}/${CAVES}`, 'strong', () => this.project(f.holes?.holes[e.hole] ?? p, 1.4)); } break;
        case 'gotAway': this.audio.sfx('cuoi-lanh'); this.hud.toast(e.left ? `Lão thụt xuống mất rồi! Còn để thoát được ${e.left} lần.` : 'Khói tan hết, lão chuột trốn biệt.', 'bad'); break;
        case 'kidHit': this.pose('attack', 0.32); this.audio.sfx('chuot-rit'); this.view.hurtPulse(0.4); this.hud.toast(e.left ? `Đó là chuột con! Chờ hang có ánh đèn vàng. Còn nhầm được ${e.left} lần.` : 'Đánh nhầm nhiều quá, khói tan hết rồi.', 'bad'); break;
        case 'lampOffered': this.audio.sfx('nen'); this.view.flashPulse(0.25); this.hud.toast(`Lão chuột dâng đèn. Đừng cầm! Có cái bóng đang bò tới, chạy lại đánh nó: ${keyName(this.input.codeOf('attack'))}.`, 'good'); break;
        case 'shadeHit': this.pose('attack', 0.32); this.audio.sfx('trung-dich'); this.fx.play('trung-don', e.at); this.hud.number(e.left ? `Còn ${e.left} nhát` : 'Bóng tan!', 'strong', () => this.project(e.at, 1)); break;
        case 'shadeCut': this.audio.sfx('khoi-tan'); this.fx.play('tro-bay', e.at); break;
        case 'tricked': this.audio.sfx('cuoi-lanh'); this.view.hurtPulse(0.5); this.hud.toast('Mắc bẫy rồi! Cầm đèn là mắt hoa, mất mười giây. Đánh cái bóng cơ!', 'bad'); break;
        case 'coverHeld': this.audio.sfx('doi-gao'); this.fx.play('manh-vo', e.at); this.cam.addShake(0.2); this.hud.number('Cột đỡ rồi!', 'strong', () => this.project(p, 2)); break;
        case 'coverBroken': this.audio.sfx('hang-sap', this.panTo(e.at)); this.fx.play('manh-vo', e.at); this.cam.addShake(0.28); this.hud.toast('Cột đá này vỡ rồi! Lần sau nó gào thì chạy sang cột khác.', 'bad'); break;
        case 'quake': this.audio.sfx('chan-dong', this.panTo(e.at)); this.fx.play('manh-vo', e.at); this.cam.addShake(0.24); break;
        case 'snipped': this.audio.sfx('keo-cat'); this.view.hurtPulse(0.5); this.hud.toast(`Nó cắt mất lọn tóc rồi chạy! Đuổi theo quất trúng hai roi trong ${e.seconds} giây.`, 'bad'); break;
        case 'lockTug': this.hud.number('Còn 1 roi nữa!', 'strong', () => this.project({ ...enemy }, tall + 0.3)); break;
        case 'lockBack': this.audio.sfx('khoa-bong'); this.view.flashPulse(0.25); this.hud.number('Giành lại lọn tóc!', 'strong', () => this.project(p, 2)); break;
        case 'shaved': this.audio.sfx('cao-am'); this.view.hurtPulse(1); this.hud.toast('Bị cạo âm đầu! Tâm trí tụt một mảng lớn. Lần sau đuổi theo ngay.', 'bad'); break;
        case 'goldOut': this.audio.sfx('vang-roi'); this.hud.toast('Vàng rơi quanh chân! Vàng vay đấy, quất vỡ hoặc lách qua khe, đừng giẫm.', 'bad'); break;
        case 'goldTaken': this.audio.sfx('vang-roi'); this.hud.number(`Mắc nợ ${e.debt} thỏi`, 'miss', () => this.project(p, 2)); break;
        case 'goldBroken': this.audio.sfx('vang-vo', this.panTo(e.at)); this.fx.play('trung-don', e.at); break;
        case 'debtPaid': this.audio.sfx('doi-no'); this.view.hurtPulse(Math.min(1, 0.35 + e.debt * 0.15)); this.hud.toast(`Nó đòi nợ ${e.debt} thỏi! Quất trúng nó trước lúc nó đòi thì trả bớt được.`, 'bad'); break;
        case 'noDebt': this.audio.sfx('khoa-bong'); break;
        case 'heard': this.audio.sfx('thuoc-keo', this.panTo(e.at)); this.cam.addShake(0.1); break;
        case 'treadOn': this.audio.sfx('chan-mau'); this.hud.toast('Dấu chân máu đi theo sau lưng! Chạy vòng dắt nó về phía lão, đừng đứng lại.', 'bad'); break;
        case 'treadStep': this.audio.sfx('chan-mau', this.panTo(e.at)); if (!f.trail) this.bloody.push({ at: e.at, yaw: e.yaw, left: 1.6 }); break;
        case 'treadGone': break;
        case 'galeOn': this.audio.sfx('gio-hon'); this.cam.addShake(0.12); this.hud.toast('Gió phệ hồn! Buông tay đánh, quay mặt lại mà bước ngược chiều mũi tên.', 'bad'); break;
        case 'galeHeld': this.audio.sfx('khoa-bong'); break;
        case 'caged': this.audio.sfx('vach-bun'); this.cam.addShake(0.16); this.hud.toast(`Bốn vách bùn mọc quanh người! Giữ ${keyName(this.input.codeOf('attack'))} quất liền tay cho nứt.`, 'bad'); break;
        case 'cageCrack': this.audio.sfx('go-vach'); this.hazards?.crack(); this.cam.addShake(0.06); this.hud.number(`Còn ${e.left} roi`, 'normal', () => this.project(p, 2)); break;
        case 'cageBroken': this.audio.sfx('bun-vo'); this.fx.play('manh-vo', p); this.cam.addShake(0.2); this.view.flashPulse(0.25); break;
        case 'pipeIn': sfx('ong-sui'); this.audio.sfx('ong-sui', this.panTo(e.at)); this.fx.play('tro-bay', { ...enemy }); this.hud.toast('Nó chui tọt xuống ống! Chạy tới giẫm lên miệng cống đang sủi bọt.', 'bad'); break;
        case 'pipeOut': this.audio.sfx('rot-nuoc', this.panTo(e.at)); this.audio.sfx('hien-hinh', this.panTo(e.at)); this.fx.play('hien-hinh', e.at); this.cam.addShake(0.18); break;
        case 'pipeBlocked': this.audio.sfx('cong-ket'); this.fx.play('trung-don', e.at); this.cam.addShake(0.16); this.view.flashPulse(0.25); break;
        case 'stoned': this.audio.sfx('bo-da'); this.view.hurtPulse(0.3); this.hud.toast(`Bọ đá cắn, da cứng dần! Nhấn ${keyName(this.input.codeOf('dodge'))} lộn hai vòng cho văng ra.`, 'bad'); break;
        case 'stoneShed': this.audio.sfx('bo-da'); this.hud.number(e.left > 0 ? 'Lộn thêm vòng nữa!' : 'Giũ sạch!', e.left > 0 ? 'normal' : 'strong', () => this.project(p, 2)); break;
        case 'petrified': this.audio.sfx('hoa-da'); this.view.hurtPulse(0.8); this.cam.addShake(0.12); this.hud.toast('Cứng đờ như đá! Lần sau lộn người cho bọ văng ra.', 'bad'); break;
        case 'coilOn': this.audio.sfx('vong-lua'); this.hud.toast('Nó chạy vòng quanh, lửa mọc theo đuôi! Thoát ra bằng cung xanh, phía nó chưa tới.', 'bad'); break;
        case 'coilShut': this.audio.sfx('lua-bung'); this.cam.addShake(0.22); break;
        case 'coilMissed': this.audio.sfx('khoa-bong'); break;
        case 'scorched': this.audio.sfx('giay-chay'); this.view.hurtPulse(0.4); this.hud.number('Bỏng!', 'miss', () => this.project(p, 2)); break;
        case 'soulGust': this.audio.sfx('ga-xu', this.panTo(f.wind?.at ?? p)); this.audio.sfx('gio-am'); break;
        case 'gustBlow': this.audio.sfx('gio-hon'); if (f.wind?.open) this.audio.sfx('o-bung'); this.cam.addShake(0.08); break;
        case 'gustHeld': this.audio.sfx('khoa-bong'); this.hud.number('Che được rồi!', 'strong', () => this.project(f.wind?.at ?? p, 1.4)); break;
        case 'threadBurnt': this.audio.sfx('chi-dut'); this.view.hurtPulse(0.6); this.hud.toast(e.left ? `Gió lùa vào nến, đứt một sợi chỉ! Còn ${e.left} sợi. Đứng phía đầu gió, giữ phím mở ô.` : 'Sợi chỉ cuối cùng đứt rồi!', 'bad'); break;
        case 'roadBlocked': this.audio.sfx('gio-am', this.panTo(e.at)); this.hud.toast(`Ma đói chặn đường xin lộ phí. Lại gần nhấn ${keyName(this.input.codeOf('attack'))} rải tiền giấy.`, 'bad'); break;
        case 'beggarPaid': this.pose('cast', 0.35); this.audio.sfx('tien-giay'); this.fx.play('tro-bay', p); this.hud.number('Nhường đường rồi', 'strong', () => this.project(p, 2)); break;
        case 'stoneUp': this.pose('cast', 0.3); this.audio.sfx('da-nhac'); break;
        case 'floorSet': this.audio.sfx('da-dat'); this.cam.addShake(0.16); this.view.flashPulse(0.2); if (f.tower) this.fx.play('manh-vo', f.tower.base); this.hud.number(`Tầng ${e.count}/${FLOORS}`, 'strong', () => this.project(f.tower?.base ?? p, 1.6)); break;
        case 'floorWrong': this.audio.sfx('tu-choi'); this.hud.toast('Tầng này nhỏ quá, xếp chưa vững nên lăn về chỗ cũ! Tìm tầng to nhất còn lại, có vòng vàng.', 'bad'); break;
        case 'loachHit': this.pose('attack', 0.32); this.audio.sfx('trung-dich'); this.audio.sfx('chach-can'); if (f.tower) { this.fx.play('trung-don', { ...f.tower.pos }); this.hud.number('Lật bụng rồi, bê đá đi!', 'strong', () => this.project(f.tower?.pos ?? p, 0.8)); } break;
        case 'loachBite': this.audio.sfx('chach-can'); this.view.hurtPulse(0.7); this.cam.addShake(0.16); this.hud.toast(e.left ? `Con chạch cắn vào chân, đá rơi mất! Còn chịu được ${e.left} lần.` : 'Chân không nhấc nổi nữa rồi.', 'bad'); break;
        case 'ashOut': this.audio.sfx('tu-choi'); this.hud.toast('Hết tro! Chạy về lư tro ở vách trái lấy thêm.', 'bad'); break;
        case 'ashFull': this.audio.sfx('tro-rai'); this.hud.number('Đầy túi tro', 'normal', () => this.project(p, 2)); break;
        case 'ringShut': this.audio.sfx('vong-tro'); this.audio.sfx('bao-khoc'); if (f.ash) this.fx.play('xiem-xich', { ...f.ash.pos }); this.cam.addShake(0.14); this.view.flashPulse(0.3); this.hud.number(`Khép vòng ${e.count}/${RINGS_NEED}`, 'strong', () => this.project(f.ash?.pos ?? p, 1)); break;
        case 'ringEmpty': this.audio.sfx('tro-rai'); this.hud.toast('Vòng khép rồi mà nó không ở trong! Đi vòng quanh người nó kia.', 'bad'); break;
        case 'lungeWarn': this.audio.sfx('xi-ran', this.panTo(f.ash?.pos ?? e.at)); break;
        case 'lungeLand': this.audio.sfx('bao-vuot', this.panTo(e.at)); break;
        case 'lungeHeld': this.audio.sfx('giay-chay', this.panTo(e.at)); this.fx.play('tro-bay', e.at); this.hud.number('Vướng tro!', 'strong', () => this.project(e.at, 0.9)); break;
        case 'crawlHit': this.audio.sfx('trung-don'); this.view.hurtPulse(0.8); this.cam.addShake(0.16); this.hud.toast(e.left ? `Nó chồm trúng, vệt tro đứt giữa chừng! Còn chịu được ${e.left} lần.` : 'Nó ghì chặt cổ tay, túi tro đổ hết rồi!', 'bad'); break;
        case 'guIn': this.audio.sfx('co-vao'); this.hud.number(`Vào vại ${e.count}/${GU_NEED}`, 'strong', () => this.project(f.roll?.jar ?? p, 1.2)); break;
        case 'guFull': this.audio.sfx('khoa-bong'); this.view.flashPulse(0.25); this.hud.toast('Đủ bảy con! Lăn vại về chân Tố Tố ở cuối sân, vòng xanh.', 'good'); break;
        case 'guBite': this.audio.sfx('nhai'); this.view.hurtPulse(0.4); this.hud.toast('Giẫm phải cổ, bị cắn mất 3 giây! Để cái vại nuốt nó.', 'bad'); break;
        case 'jarCrack': this.audio.sfx('vai-nut'); this.cam.addShake(0.16); if (f.roll) this.fx.play('manh-vo', { ...f.roll.jar }); this.hud.toast(e.left ? `${e.by === 'wall' ? 'Vại sầm vào tường, nứt rồi! Gần tường thì đi bộ thôi.' : 'Hồng Long húc nứt vại! Thấy vệt đỏ thì đẩy vại ra.'} Còn chịu được ${e.left} lần.` : 'Vại vỡ tan, cổ chạy hết rồi!', 'bad'); break;
        case 'wheelOn': this.audio.sfx('gai-bia'); this.cam.addShake(0.14); this.hud.toast('Gai xoay quanh bia! Vào sát, chạy cùng chiều mũi tên, vừa chạy vừa quất.', 'bad'); break;
        case 'wheelHeld': case 'plagueHeld': this.audio.sfx('khoa-bong'); break;
        case 'kindled': this.audio.sfx('quet-lua', this.panTo(enemy)); this.hud.toast('Nó tự châm lửa! Xông vào quất cho tắt, đừng lùi.', 'bad'); break;
        case 'kindleHit': this.audio.sfx('giay-chay'); this.hud.number(`Còn ${e.left} roi`, 'normal', () => this.project({ ...enemy }, 2.2)); break;
        case 'kindleOut': this.audio.sfx('to-chay'); this.fx.play('tro-bay', { ...enemy }); this.view.flashPulse(0.25); break;
        case 'blaze': this.audio.sfx('lua-bung'); this.fx.play('lua-nen', { ...enemy }); this.cam.addShake(0.28); break;
        case 'plagueOn': this.audio.sfx('khoi-benh', this.panTo(enemy)); this.hud.toast('Hơi bệnh! Áp sát rồi vòng ra sau lưng nó.', 'bad'); break;
        case 'threadTied': this.audio.sfx('chi-keo'); this.view.hurtPulse(0.3); this.hud.toast('Chỉ đỏ buộc cổ chân! Đừng chạy ra xa, đi thẳng tới quất cô ta một roi.', 'bad'); break;
        case 'threadPull': this.audio.sfx('chi-keo'); this.view.hurtPulse(0.5); this.cam.addShake(0.1); this.hud.number('Chỉ thắt lại!', 'miss', () => this.project(p, 2)); break;
        case 'threadLoose': this.audio.sfx('chi-dut'); this.view.flashPulse(0.2); break;
        case 'threadShut': this.audio.sfx('chi-dut'); this.view.hurtPulse(0.7); this.cam.addShake(0.16); break;
        case 'incensed': this.audio.sfx('nen'); if (f.grain) { this.fx.play('tro-bay', f.grain.ghosts[e.index]!.at); this.hud.number('Bụng xẹp rồi!', 'strong', () => this.project(f.grain?.ghosts[e.index]!.at ?? p, 1.3)); } break;
        case 'grainUp': this.pose('cast', 0.3); this.audio.sfx('thoc-xuc'); this.hud.number('Đủ hai phần', 'normal', () => this.project(p, 2)); break;
        case 'grainSpill': this.audio.sfx('thoc-do'); this.cam.addShake(0.12); this.view.hurtPulse(0.4); this.hud.toast(e.left ? `Đổ mất gánh thóc! Đi bộ thôi, thấy vòng đỏ thì tránh. Còn chịu được ${e.left} lần.` : 'Thóc đổ sạch xuống đất rồi!', 'bad'); break;
        case 'grainChoke': this.audio.sfx('bung-doi'); this.hud.toast(`Bụng nó còn căng, nuốt không nổi! Giữ ${keyName(this.input.codeOf('interact'))} thắp hương trước.`, 'bad'); break;
        case 'ghostFed': this.audio.sfx('an-com'); if (f.grain) this.fx.play('nep-vang', f.grain.ghosts[e.index]!.at); this.view.flashPulse(0.2); this.hud.number(`No rồi ${e.count}/${STARVED}`, 'strong', () => this.project(f.grain?.ghosts[e.index]!.at ?? p, 1.4)); break;
        case 'handsWarn': this.audio.sfx('tay-dat'); break;
        case 'handsGrab': this.audio.sfx('gu'); this.view.hurtPulse(0.5); this.cam.addShake(0.12); break;
        case 'wormPeek': if (f.spray) this.audio.sfx('sau-rit', this.panTo(f.spray.holes[e.hole]!)); break;
        case 'wormGone': break;
        case 'wormDead': this.audio.sfx('sau-chet'); if (f.spray) this.fx.play('trung-don', { ...f.spray.holes[e.hole]! }); this.hud.number(`Sâu rụng ${e.count}/${KILLS_NEED}`, 'strong', () => this.project(f.spray?.holes[e.hole] ?? p, 1.4)); break;
        case 'pumped': this.audio.sfx('bom-hoi'); break;
        case 'sprayDry': this.audio.sfx('tu-choi'); this.hud.toast(`Hết hơi! Nhấn ${keyName(this.input.codeOf('attack'))} vài cái mà bơm.`, 'bad'); break;
        case 'palmWarn': this.audio.sfx('go-vach'); break;
        case 'palmDown': this.audio.sfx('tay-go', this.panTo(e.at)); this.fx.play('manh-vo', e.at); this.cam.addShake(0.2); if (e.hit) { this.view.hurtPulse(0.7); this.hud.toast(f.spray?.lives ? `Bàn tay gỗ vả trúng! Còn chịu được ${f.spray.lives} lần.` : 'Bàn tay gỗ đè bẹp cái bình rồi!', 'bad'); } break;
        case 'rung': this.pose('cast', 0.25); this.audio.sfx('chuong-thi'); if (!e.heard) this.hud.number('Xa quá, không ai nghe', 'miss', () => this.project(p, 2)); break;
        case 'offbeat': this.audio.sfx('chuong-loan'); this.hud.number('Dồn quá, loạn nhịp!', 'miss', () => this.project(p, 2)); break;
        case 'bodyIn': this.audio.sfx('ngan-tu', this.panTo(p)); this.view.flashPulse(0.2); this.hud.number(`Về ngăn ${e.count}/${BODIES}`, 'strong', () => this.project(p, 2.2)); break;
        case 'coughWarn': this.audio.sfx('khuyu-goi', this.panTo(e.at)); break;
        case 'coughHit': this.audio.sfx('ho-xac'); this.view.hurtPulse(0.6); this.hud.toast(e.left ? `Hít phải hơi bệnh! Thấy vòng xanh thì tránh ra. Còn chịu được ${e.left} lần.` : 'Hít nhiều hơi bệnh quá, tay không cầm nổi chuông nữa!', 'bad'); break;
        case 'drumOn': this.audio.sfx('trong-voi'); this.hud.toast('Trống nổi lên! Vòng co tới chân thì đứng im, vang xong thì chạy khỏi chỗ đỏ.', 'bad'); break;
        case 'drumBeat': this.audio.sfx('trong-voi', this.panTo(enemy)); this.cam.addShake(e.hit ? 0.2 : 0.08); if (e.hit) this.hud.number('Còn nhúc nhích!', 'miss', () => this.project(p, 2)); break;
        case 'drumBurst': this.audio.sfx('dat-no', this.panTo(e.at)); this.fx.play('manh-vo', e.at); break;
        case 'drumHeld': case 'bounceDazed': this.audio.sfx('khoa-bong'); break;
        case 'snagOn': this.audio.sfx('dau-bay', this.panTo(enemy)); this.hud.toast('Nó đuổi theo! Chạy vòng ra sau cọc gai.', 'bad'); break;
        case 'snagged': this.audio.sfx('vuong-gai'); this.fx.play('manh-vo', e.at); this.cam.addShake(0.16); break;
        case 'snagLost': break;
        case 'bounceOn': this.audio.sfx('heo-rong', this.panTo(enemy)); break;
        case 'bounceWall': this.audio.sfx('dat-no', this.panTo(e.at)); this.fx.play('manh-vo', e.at); this.cam.addShake(0.18); break;
        case 'hexed': this.audio.sfx('heo-tho'); this.view.hurtPulse(0.5); this.hud.toast('Mặt nặng trĩu, mũi heo đang mọc ra! Chạy theo mũi tên vào quầng đèn còn sáng.', 'bad'); break;
        case 'hexCured': this.audio.sfx('to-chay'); this.view.flashPulse(0.3); this.fx.play('nep-vang', { ...p }); this.hud.number('Tan rồi!', 'strong', () => this.project(p, 2)); break;
        case 'hexShut': this.audio.sfx('heo-rong'); this.view.hurtPulse(0.8); this.cam.addShake(0.18); break;
        case 'drumNote': this.audio.sfx(e.note === 'tung' ? 'trong-voi' : 'trong-cac'); break;
        case 'drumTurn': this.audio.sfx('go-vach'); this.hud.number('Tới lượt mình, gõ ngược!', 'normal', () => this.project(p, 2)); break;
        case 'drumRight': this.pose('attack', 0.22); this.audio.sfx(e.note === 'tung' ? 'trong-voi' : 'trong-cac'); break;
        case 'drumWrong': this.audio.sfx('trong-lac'); this.view.hurtPulse(0.5); this.cam.addShake(0.14); this.hud.toast(e.left ? `Lạc nhịp! Nghe lại câu này. Còn sai được ${e.left} lần.` : 'Lạc nhịp nữa rồi, mặt trống khép lại!', 'bad'); break;
        case 'phraseDone': this.audio.sfx('an-com'); this.view.flashPulse(0.25); this.fx.play('nep-vang', { ...this.house!.lair }); this.hud.number(`Gỡ xong câu ${e.count}/${PHRASES}`, 'strong', () => this.project(p, 2.2)); break;
        case 'wardAim': this.audio.sfx('dau-bay', this.panTo(e.at)); break;
        case 'headBack': this.pose('attack', 0.32); this.audio.sfx('trung-dich'); this.fx.play('tro-bay', { ...enemy }); this.cam.addShake(0.12); this.hud.number(`Văng ra ${e.count}/${WARD_NEED}`, 'strong', () => this.project(p, 2.2)); break;
        case 'headHome': this.audio.sfx('vuong-gai'); this.view.hurtPulse(0.7); this.cam.addShake(0.2); this.hud.toast(e.left ? `Nó chạm tới cổ rồi, may mà giật ra kịp! Còn để lọt được ${e.left} lần.` : 'Đầu đã liền lại với xác!', 'bad'); break;
        case 'pigPeek': this.audio.sfx('heo-tho'); break;
        case 'pigSealed': this.pose('cast', 0.3); this.audio.sfx('khoa-bong'); if (f.peek) this.fx.play('nep-vang', f.peek.pigs[e.index]!.at); this.view.flashPulse(0.2); this.hud.number(`Đứng yên ${e.count}/${GUILTY}`, 'strong', () => this.project(f.peek?.pigs[e.index]!.at ?? p, 1.4)); break;
        case 'pigWrong': this.audio.sfx('heo-rong'); this.view.hurtPulse(0.4); this.hud.toast(e.left ? `Nhầm rồi, con này chỉ là heo thường, nó hoảng chạy mất! Còn nhầm được ${e.left} lần.` : 'Cả đàn hoảng loạn, con khai trí lẩn mất rồi!', 'bad'); break;
        case 'twinOn': this.audio.sfx('cho-gu', this.panTo(enemy)); this.hud.toast('Con chó tách ra khỏi lưng cô ta! Đứng sao cho y tá chắn giữa mình với nó.', 'bad'); break;
        case 'twinDash': this.audio.sfx('cho-gu', this.panTo(e.at)); break;
        case 'twinBit': this.audio.sfx('trung-dich', this.panTo(e.at)); this.fx.play('tro-bay', e.at); this.cam.addShake(0.2); this.view.flashPulse(0.25); break;
        case 'twinBack': case 'wrapLost': break;
        case 'tarOn': this.audio.sfx('nhua-den'); this.view.hurtPulse(0.3); this.hud.toast('Nhựa đen dâng ngập nền! Lên chỗ khô viền xanh, nó trôi đi đâu thì theo đó.', 'bad'); break;
        case 'tarHeld': case 'bloomHeld': this.audio.sfx('khoa-bong'); break;
        case 'wrapOn': this.audio.sfx('day-muc'); this.hud.toast('Quăng dây mực rồi! Chạy vòng quanh nó cho đủ một vòng, đừng ra ngoài vạch.', 'bad'); break;
        case 'wrapHop': this.audio.sfx('cuong-nhay', this.panTo(e.at)); this.cam.addShake(0.08); break;
        case 'wrapBound': this.audio.sfx('day-muc'); this.audio.sfx('khoa-bong'); this.view.flashPulse(0.3); this.fx.play('nep-vang', { ...enemy }); break;
        case 'bloomShow': this.audio.sfx('chuoi-la', this.panTo(enemy)); this.hazards?.bed(e.quad, false); break;
        case 'bloomBurst': this.audio.sfx('hoa-no', this.panTo(enemy)); this.hazards?.bed(e.quad, true); this.cam.addShake(e.hit ? 0.22 : 0.1); break;
        case 'pairBeat': this.audio.sfx('tim-dap'); break;
        case 'pairHit': this.pose('attack', 0.32); this.audio.sfx('trung-dich'); this.fx.play('tro-bay', { ...f.pair?.body ?? p }); this.cam.addShake(0.14); this.view.flashPulse(0.2); this.hud.number(`Cùng nhịp ${e.count}/${PAIR_NEED}`, 'strong', () => this.project(p, 2.2)); break;
        case 'pairMiss': this.pose('attack', 0.32); this.audio.sfx('cho-gu'); this.view.hurtPulse(0.6); this.cam.addShake(0.16); this.hud.toast(e.left ? `Mới một trái tim sáng, đứa kia lại nuôi nó sống dậy! Còn sai được ${e.left} lần.` : 'Hai đứa dính lại làm một rồi!', 'bad'); break;
        case 'liarAsk': this.audio.sfx('ngui'); break;
        case 'liarRight': this.pose('attack', 0.32); this.audio.sfx('trung-dich'); this.fx.play('tro-bay', f.liar?.spots[e.at] ?? p); this.cam.addShake(0.18); this.view.flashPulse(0.25); this.hud.number(`Đúng hắn ${e.count}/${LIAR_ROUNDS}`, 'strong', () => this.project(f.liar?.spots[e.at] ?? p, 2.2)); break;
        case 'liarWrong': this.pose('attack', 0.32); this.audio.sfx('cuoi-lanh'); this.view.hurtPulse(0.7); this.cam.addShake(0.16); this.hud.toast(e.left ? `Nhầm người! Bóng tan ra, hắn cười sau lưng. Còn sai được ${e.left} lần.` : 'Hắn lẫn mất vào đám áo blouse rồi!', 'bad'); break;
        case 'lidUp': this.audio.sfx('nap-quan', this.panTo(f.lid?.lids[e.at]?.at ?? p)); break;
        case 'lidShut': this.audio.sfx('chen-cua'); break;
        case 'lidSlip': this.pose('attack', 0.22); this.audio.sfx('trong-cac'); this.hud.number('Nắp còn hé!', 'miss', () => this.project(p, 2)); break;
        case 'lidNail': this.pose('attack', 0.26); this.audio.sfx('dong-dinh'); this.cam.addShake(0.06); break;
        case 'lidDone': this.pose('attack', 0.26); this.audio.sfx('dong-dinh'); this.view.flashPulse(0.2); this.fx.play('nep-vang', f.lid?.lids[e.at]?.at ?? p); this.hud.number(`Yên ${e.count}/${COFFINS_NEED} cỗ`, 'strong', () => this.project(p, 2.2)); break;
        case 'lidOut': this.audio.sfx('dat-no', this.panTo(f.lid?.lids[e.at]?.at ?? p)); this.view.hurtPulse(0.7); this.cam.addShake(0.22); this.hud.toast(e.left ? `Nắp bật tung, Khổ Đăng phải lấy thân đè lại! Còn để bật được ${e.left} lần.` : 'Cả tám cỗ cùng bật nắp!', 'bad'); break;
        case 'pillOn': this.audio.sfx('dan-xi'); this.hud.toast('Đan nổ rơi quanh chân! Viên nào còn xì khói thì quất bật về phía lão, không kịp thì tránh ra.', 'bad'); break;
        case 'pillBack': this.audio.sfx('dan-gat'); this.fx.play('manh-vo', e.at); this.hud.number('Trả lại!', 'strong', () => this.project(p, 2)); break;
        case 'pillBurst': this.audio.sfx('dat-no', this.panTo(e.at)); this.fx.play('manh-vo', e.at); this.cam.addShake(e.hit ? 0.24 : 0.1); if (e.hit) this.view.hurtPulse(0.5); break;
        case 'pillHeld': case 'diveHeld': this.audio.sfx('khoa-bong'); break;
        case 'viperOn': this.audio.sfx('ran-khi'); this.hud.toast('Tai khí hóa rắn! Chạy một vòng nhỏ cho đầu nó đâm vào mình nó.', 'bad'); break;
        case 'viperBite': this.audio.sfx('ran-khi'); this.view.hurtPulse(0.5); this.cam.addShake(0.14); break;
        case 'viperBit': this.audio.sfx('can-duoi', this.panTo(e.at)); this.fx.play('tro-bay', e.at); this.cam.addShake(0.2); this.view.flashPulse(0.25); break;
        case 'viperGone': case 'driftGone': case 'diveOut': break;
        case 'driftOn': this.audio.sfx('bong-ken'); this.hud.toast('Bóng bay vây quanh! Cả đám đều cười, chỉ một quả khóc. Tìm quả khóc mà quất.', 'bad'); break;
        case 'driftPop': this.audio.sfx('bong-vo', this.panTo(e.at)); this.view.hurtPulse(0.35); this.fx.play('manh-vo', e.at); break;
        case 'driftReal': this.audio.sfx('bong-khoc', this.panTo(e.at)); this.fx.play('manh-vo', e.at); this.cam.addShake(0.18); this.view.flashPulse(0.25); break;
        case 'diveOn': this.audio.sfx('lan-nuoc', this.panTo(enemy)); this.hud.toast('Nó lặn mất rồi! Nhìn vòng nước, đợi cái mặt trồi lên hẵng quất.', 'bad'); break;
        case 'diveRise': this.audio.sfx('troi-len', this.panTo(e.at)); this.hud.number('QUẤT!', 'strong', () => this.project({ ...e.at }, 1.8)); break;
        case 'diveParry': this.audio.sfx('trung-dich', this.panTo(e.at)); this.fx.play('tro-bay', e.at); this.cam.addShake(0.16); this.view.flashPulse(0.2); break;
        case 'diveEarly': this.audio.sfx('lan-nuoc'); this.hud.number('Sớm quá, trúng nước!', 'miss', () => this.project(p, 2)); break;
        case 'snareSet': this.audio.sfx('luoi-cang'); this.hud.number('Lưới đã căng', 'strong', () => this.project(p, 2)); break;
        case 'snareLoose': this.audio.sfx('chi-tuot', this.panTo(f.snare?.snares[e.at]?.at ?? p)); break;
        case 'snareCaught': this.audio.sfx('luoi-sap', this.panTo(f.snare?.foe.at ?? p)); this.cam.addShake(0.14); this.hud.number('MẮC LƯỚI!', 'strong', () => this.project({ ...f.snare?.foe.at ?? p }, 2.3)); break;
        case 'snareStrike': this.audio.sfx('trung-dich'); this.fx.play('tro-bay', { ...f.snare?.foe.at ?? p }); this.cam.addShake(0.16); this.view.flashPulse(0.2); this.hud.number(`Trúng ${e.count}/${SNARES_NEED}`, 'strong', () => this.project(p, 2.2)); break;
        case 'snareTorn': this.audio.sfx('cat-re'); this.hud.toast('Lão xé lưới chui ra! Lần sau lưới sập là chạy tới quất ngay.', 'bad'); break;
        case 'snareHit': this.audio.sfx('trung-don'); this.view.hurtPulse(0.7); this.cam.addShake(0.2); this.hud.toast(e.left ? `Lão quật trúng! Còn chịu được ${e.left} lần. Để tấm lưới căng nằm giữa mình và lão.` : 'Gai quấn kín người rồi!', 'bad'); break;
        case 'facesShut': this.audio.sfx('lat-mat'); this.hud.number('ÚP HẾT RỒI!', 'miss', () => this.project(p, 2.2)); break;
        case 'faceFlip': this.pose('attack', 0.24); this.audio.sfx('lat-mat'); break;
        case 'facePair': this.audio.sfx('cap-mat'); this.view.flashPulse(0.2); for (const q of [e.a, e.b]) this.fx.play('nep-vang', { ...f.faces?.faces[q]?.at ?? p }); this.hud.number(`Cháy ${e.count}/${FACES_NEED} cặp`, 'strong', () => this.project(p, 2.2)); break;
        case 'faceMiss': this.audio.sfx('cuoi-nhe'); this.view.hurtPulse(0.4); this.hud.toast(e.left ? `Hai mặt khác nhau! Còn sai được ${e.left} lần.` : 'Tai khí tràn ra rồi!', 'bad'); break;
        case 'faceSmile': this.audio.sfx('cuoi-lanh'); this.view.hurtPulse(0.7); this.cam.addShake(0.16); this.hud.toast(e.left ? `Lật trúng mặt CƯỜI! Nhớ chỗ đó mà tránh. Còn sai được ${e.left} lần.` : 'Cả phòng cùng cười!', 'bad'); break;
        case 'towSpawn': this.audio.sfx('bong-ken', this.panTo(f.tow?.lures.find((q) => q.id === e.id)?.at ?? p)); break;
        case 'towPop': this.pose('attack', 0.28); this.audio.sfx('bong-vo', this.panTo(e.at)); this.fx.play('manh-vo', e.at); break;
        case 'towLure': this.audio.sfx('cuoi-nhe'); this.view.hurtPulse(0.6); this.hud.toast(e.left ? `Bóng bay dỗ được anh họ lùi lại! Còn để lọt được ${e.left} quả.` : 'Anh họ buông chỉ đỏ, đi theo bóng bay rồi!', 'bad'); break;
        case 'towHalf': this.audio.sfx('chi-do'); this.hud.toast('Được nửa đường rồi! Anh ấy bắt đầu nhớ ra tên vợ.', 'good'); break;
        case 'lampNear': this.audio.sfx('den-xanh'); break;
        case 'lampStab': this.pose('attack', 0.3); this.audio.sfx('trung-dich'); this.audio.sfx('lan-nuoc'); this.fx.play('tro-bay', e.at); this.cam.addShake(0.16); this.view.flashPulse(0.2); this.hud.number(`Ghim ${e.count}/${LAMP_NEED} nhát`, 'strong', () => this.project(p, 2.2)); break;
        case 'act': { const say = ACT_SAY[e.kind][e.cue]; const at = e.at ?? enemy; if (say?.sfx) this.audio.sfx(say.sfx, this.panTo(at)); if (say?.toast) this.hud.toast(say.toast, 'bad');
          if (say?.label) this.hud.number(say.label, 'strong', () => this.project({ ...at }, 2)); if (e.cue === 'good') { this.fx.play('tro-bay', at); this.view.flashPulse(0.2); this.cam.addShake(0.12); } else if (e.cue === 'bad') { this.view.hurtPulse(0.5); this.cam.addShake(0.2); } else if (e.cue === 'held') this.audio.sfx('khoa-bong'); break; }
        case 'rite': { const at = e.at ?? p; this.audio.sfx(e.sfx, this.panTo(at)); if (e.label) this.hud.number(e.label, e.cue === 'bad' || e.cue === 'slip' ? 'miss' : 'strong', () => this.project({ ...at }, 2.1)); if (e.text) this.hud.toast(e.text, e.cue === 'good' ? 'good' : 'bad');
          if (e.cue === 'good') { this.fx.play('tro-bay', at); this.view.flashPulse(0.15); } else if (e.cue === 'bad') { this.view.hurtPulse(0.6); this.cam.addShake(0.18); } break; }
        case 'lampMiss': this.pose('attack', 0.3); this.audio.sfx('lan-nuoc'); this.view.hurtPulse(0.5); this.hud.toast(e.left ? `Đâm trúng nước! Lửa chưa xanh thì đừng đâm. Còn hụt được ${e.left} nhát.` : 'Đèn tắt ngấm trong nước!', 'bad'); break;
        case 'moonBow': this.audio.sfx('cung-lay'); break;
        case 'moonWarn': this.audio.sfx('cung-lay'); this.hud.number('SẮP NGẨNG LÊN!', 'miss', () => this.project(p, 2.2)); break;
        case 'moonLook': this.audio.sfx('mat-cuoi'); break;
        case 'moonCaught': this.audio.sfx('cuoi-lanh'); this.view.hurtPulse(0.7); this.cam.addShake(0.18); this.hud.toast(e.left ? `Cả làng quay đầu nhìn mình! Rễ liền lại hết. Còn bị thấy được ${e.left} lần.` : 'Cả làng xúm lại quanh gốc cây rồi!', 'bad'); break;
        case 'moonCut': this.pose('attack', 0.3); this.audio.sfx('cat-re'); this.view.flashPulse(0.2); this.fx.play('manh-vo', f.moon?.roots[e.at]?.at ?? p); this.hud.number(`Đứt rễ ${e.count}/${MOON_NEED}`, 'strong', () => this.project(p, 2.2)); break;
        case 'doorKnock': this.audio.sfx('go-cua', this.panTo(f.knock?.doors[e.door] ?? p)); break;
        case 'knockOver': break;
        case 'letIn': this.audio.sfx('mo-cua'); this.view.flashPulse(0.2); this.hud.number(`Người nhà ${e.count}/${KNOCKS_NEED}`, 'strong', () => this.project(p, 2.2)); break;
        case 'barred': this.audio.sfx('chen-cua'); this.cam.addShake(0.08); this.hud.number(`Chặn được ${e.count}/${KNOCKS_NEED}`, 'strong', () => this.project(p, 2.2)); break;
        case 'knockWrong': this.audio.sfx(e.ghost ? 'heo-rong' : 'trong-lac'); this.view.hurtPulse(0.7); this.cam.addShake(0.16); this.hud.toast(`${e.ghost ? 'Bốn tiếng là quỷ! Nó thò tay vào rồi.' : 'Ba tiếng là người! Bà con còn ở ngoài đó.'} ${e.left ? `Còn sai được ${e.left} lần.` : 'Cửa không giữ được nữa!'}`, 'bad'); break;
        case 'turned': this.audio.sfx('chi-tuot'); break;
        case 'woundMore': this.audio.sfx('chi-keo'); this.hud.number('Ngược chiều!', 'miss', () => this.project(p, 2)); break;
        case 'trunkFree': this.audio.sfx('chi-dut'); this.audio.sfx('chuoi-la'); if (f.unwind) this.fx.play('nep-vang', { ...f.unwind.trunks[e.index]!.at }); this.view.flashPulse(0.2); this.hud.number(`Gỡ xong ${e.count}/${STEMS}`, 'strong', () => this.project(f.unwind?.trunks[e.index]!.at ?? p, 1.8)); break;
        case 'girlHug': this.audio.sfx('cuoi-nhe'); this.view.hurtPulse(0.7); this.cam.addShake(0.12); this.hud.toast(e.left ? `Bóng cô gái ôm chặt, lạnh buốt! Thấy cô tới thì quay lại quất. Còn chịu được ${e.left} lần.` : 'Lạnh quá, chân không nhấc nổi nữa!', 'bad'); break;
        case 'girlGone': this.pose('attack', 0.32); this.audio.sfx('trung-dich'); this.fx.play('tro-bay', p); break;
        case 'rushWarn': this.audio.sfx('bo-da'); break;
        case 'rushGo': this.audio.sfx('ret-phong'); this.cam.addShake(0.12); break;
        case 'rushHit': this.audio.sfx('trung-don'); this.view.hurtPulse(0.7); this.cam.addShake(0.2); this.hud.toast('Bị Hồng Long lướt qua người, mất 3 giây!', 'bad'); break;
        case 'backfired': this.audio.sfx('trung-dich'); this.fx.play('trung-don', e.at); this.cam.addShake(0.16); this.hud.number('Giẫm trúng chủ!', 'strong', () => this.project({ ...enemy }, tall + 0.4)); break;
        case 'knelt': this.audio.sfx('khuyu-goi'); this.view.hurtPulse(0.7); this.cam.addShake(0.14); this.hud.toast(f.trunks ? (f.trunks.state === 'corner' ? 'Đứng trước mặt nó lâu quá nên khuỵu gối! Vòng ra sau gáy.' : 'Nhìn trúng mặt cười, hai gối khuỵu xuống! Nắp hé thì quay đi.') : 'Nhìn trúng mặt cười, hai gối khuỵu xuống! Lần sau quay lưng lại mà đi.', 'bad'); break;
        case 'averted': this.audio.sfx('khoa-bong'); this.hud.number('Không nhìn!', 'strong', () => this.project(p, 2)); break;
        case 'itching': this.audio.sfx('gai-ngua-dua'); this.view.hurtPulse(0.4); this.hud.toast('Nước dưa bắn vào da, ngứa rút máu! Chạy tới vại nước ngải có vòng lục ở mép ruộng.', 'bad'); break;
        case 'scratched': this.audio.sfx('gai-ngua-dua'); this.view.hurtPulse(0.2); break;
        case 'washed': this.audio.sfx('rua-ngai', this.panTo(e.at)); this.hud.number('Hết ngứa!', 'strong', () => this.project(p, 2)); break;
        case 'itchGone': break;
        case 'marbleThrown': this.pose('attack', 0.3); this.audio.sfx('bi-lan', this.panTo(e.at)); break;
        case 'marbleHeard': this.audio.sfx('thuoc-keo', this.panTo(e.at)); break;
        case 'loudStep': this.hud.toast('Tiếng chân to quá, ông ta nghe thấy rồi! Thả phím chạy, đi nhẹ thôi.', 'bad'); this.audio.sfx('thuoc-keo'); break;
        case 'bucketHit': this.pose('cast', 0.35); this.audio.sfx('xo-up'); this.cam.addShake(0.22); this.view.flashPulse(0.3); this.hud.number(`Úp trúng ${e.count}/${BUCKETS_NEED}`, 'strong', () => this.project(p, 2)); break;
        case 'bucketMiss': this.pose('cast', 0.35); this.audio.sfx('xo-roi'); this.hud.toast('Xô rơi xuống sàn trống, ông ta đang chạy tới chỗ ấy! Chờ vòng đổi lục hẵng thả.', 'bad'); break;
        case 'bucketUp': this.audio.sfx('xo-keo'); break;
        case 'rulerHit': this.audio.sfx('trung-don'); this.view.hurtPulse(0.8); this.cam.addShake(0.18); this.hud.toast(e.left ? `Ăn một thước! Còn chịu được ${e.left} lần, đừng để ông ta lại gần.` : 'Ăn thước lần thứ ba, tay buông hết dây.', 'bad'); break;
        case 'treadStart': this.audio.sfx('chan-mau'); this.hud.toast('Dấu chân bắt đầu theo sau! Đi liền chân, băng qua trận nhãn đang mở nắp.', 'bad'); break;
        case 'eyeBroken': this.audio.sfx('nhan-vo'); if (f.trail) this.fx.play('trung-don', f.trail.eyes[e.index]!.at); this.cam.addShake(0.2); this.view.flashPulse(0.25); this.hud.number(`Vỡ trận nhãn ${e.count}/${f.trail?.eyes.length ?? 5}`, 'strong', () => this.project(p, 2)); break;
        case 'eyeHeld': this.audio.sfx('nap-dong'); if (f.trail) { const at = f.trail.eyes[e.index]!.at; this.hud.number('Nắp đang đóng', 'miss', () => this.project(at, 0.8)); } break;
        case 'treadCaught': this.audio.sfx('trung-don'); this.view.hurtPulse(0.8); this.hud.toast(`${e.by === 'heel' ? 'Dấu chân đuổi kịp gót! Đừng đứng lại.' : 'Giẫm phải vết máu còn ướt! Đừng cắt ngang đường cũ.'} ${e.left ? `Còn chịu được ${e.left} lần.` : 'Hết sức rồi!'}`, 'bad'); break;
        case 'peek': { const at = f.trunks?.chests[e.index] ?? p; this.audio.sfx('nap-ruong', this.panTo(at)); this.audio.sfx('mat-cuoi', this.panTo(at)); break; }
        case 'hop': this.audio.sfx('nhay-ruong', this.panTo(f.trunks?.chests[e.to] ?? p)); break;
        case 'landed': this.audio.sfx('nap-ruong', this.panTo(f.trunks?.chests[e.index] ?? p)); break;
        case 'trunkShut': this.pose('cast', 0.35); this.audio.sfx('khoa-ruong'); this.view.flashPulse(0.15); this.hud.number(`Khóa ${e.count}/6 rương`, 'strong', () => this.project(p, 2)); break;
        case 'trunkBite': this.audio.sfx('nhai'); this.view.hurtPulse(0.7); this.hud.toast(e.left ? `Nó nằm ngay trong rương này! Tay bị kẹp, còn chịu được ${e.left} lần.` : 'Bị kẹp tay lần thứ ba, chùm khóa rơi mất.', 'bad'); break;
        case 'cornered': this.audio.sfx('mat-cuoi'); this.cam.addShake(0.16); this.hud.toast(`Hết rương trốn, nó đứng giữa sảnh! Vòng ra sau gáy nó rồi nhấn ${keyName(this.input.codeOf('attack'))} úp mặt nó xuống.`, 'good'); break;
        case 'flipMiss': this.pose('attack', 0.32); this.audio.sfx('bat-truot'); this.hud.number('Phải ra sau gáy!', 'miss', () => this.project(p, 2)); break;
        case 'flipped': this.pose('attack', 0.4); this.audio.sfx('up-mat'); this.cam.addShake(0.3); this.view.flashPulse(0.35); break;
        case 'rootGrip': this.pose('cast', 0.3); this.audio.sfx('re-len'); break;
        case 'rootSlip': this.audio.sfx('bat-truot'); this.hud.number('Tuột dây!', 'miss', () => this.project(p, 2)); break;
        case 'melonCry': this.audio.sfx('dua-khoc'); this.view.hurtPulse(0.5); this.hud.toast(e.left ? `Giật mạnh quá, dưa khóc rồi, chó sắp tới! Còn chịu được ${e.left} tiếng khóc.` : 'Cả ruộng dưa cùng khóc!', 'bad'); break;
        case 'rootOut': this.audio.sfx('re-len'); this.audio.sfx('khoa-bong'); if (f.roots) this.fx.play('manh-vo', f.roots.plants[e.index]!); this.view.flashPulse(0.25); this.hud.number(`Nhổ êm ${e.count}/${ROOTS_NEED} rễ`, 'strong', () => this.project(p, 2)); break;
        case 'dogWarn': this.audio.sfx('gu', this.panTo(e.at)); break;
        case 'dogLand': this.audio.sfx('cho-vo', this.panTo(e.at)); this.cam.addShake(0.12); break;
        case 'dogBite': this.audio.sfx('nhai'); this.view.hurtPulse(0.8); this.hud.toast('Chó vồ trúng, mất bốn giây! Thấy vòng đỏ dưới chân thì bước tránh sang bên.', 'bad'); break;
        case 'glassUp': this.audio.sfx('lau-guong'); break;
        case 'batAsh': this.audio.sfx('doi-tan'); if (f.glass) this.fx.play('tro-bay', { ...f.glass.at }); this.view.flashPulse(0.25); this.hud.number(e.left ? `Còn ${e.left} con dơi` : 'Lộ mặt thật!', 'strong', () => this.project(p, 2)); break;
        case 'cryWarn': this.audio.sfx('bao-khoc', this.panTo(e.at)); break;
        case 'cryOut': this.audio.sfx('doi-gao'); this.cam.addShake(0.14); break;
        case 'glassCracked': this.audio.sfx('guong-nut'); this.view.hurtPulse(0.6); this.hud.toast(e.left ? `Gương nứt! Thấy vòng đỏ thì thả phím hạ gương. Còn chịu được ${e.left} tiếng.` : 'Gương vỡ mất rồi!', 'bad'); break;
        case 'perched': this.audio.sfx('canh-doi', this.panTo(e.at)); break;
        case 'pigFed': this.pose('cast', 0.35); this.audio.sfx('nhai'); break;
        case 'sniffed': { const at = f.weigh?.lids[e.lid] ?? p; this.audio.sfx('heo-ut', this.panTo(at)); this.hud.number(e.real ? 'Ụt ụt! Thật!' : 'Lắc đầu', e.real ? 'strong' : 'miss', () => this.project(at, 1.5)); break; }
        case 'markWiped': this.audio.sfx('lau-nap'); if (f.weigh) this.fx.play('trung-don', f.weigh.lids[e.lid]!); this.view.flashPulse(0.2); this.hud.number(`Sạch dấu ${e.count}/${LIDS_NEED}`, 'strong', () => this.project(p, 2)); if (e.count < LIDS_NEED) this.hud.toast('Dấu cân nhảy sang nắp khác! Về cho Hoa Tỷ quả táo nữa.', 'good'); break;
        case 'markWrong': this.audio.sfx('can-nen'); this.view.hurtPulse(0.6); this.hud.toast(e.left ? `Dấu giả! Nắp Hoa Tỷ giậm chân mới là thật. Còn lau nhầm được ${e.left} lần.` : 'Lau nhầm lần thứ ba, nắp nào cũng nặng trĩu.', 'bad'); break;
        case 'weightWarn': this.audio.sfx('bao-keo', this.panTo(e.at)); break;
        case 'weightFell': this.audio.sfx('can-nen', this.panTo(e.at)); this.fx.play('manh-vo', e.at); this.cam.addShake(0.14); break;
        case 'weightHit': this.view.hurtPulse(0.7); this.hud.toast('Quả cân rơi trúng, mất năm giây! Thấy bóng tròn dưới chân thì bước ra.', 'bad'); break;
        case 'glassClear': this.audio.sfx('lau-guong'); { const at = f.fog?.chairs[e.chair] ?? p; this.hud.number(e.blank ? 'KHÔNG CÓ MẶT!' : 'Là khách', e.blank ? 'strong' : 'miss', () => this.project(at, 2.1)); } if (e.blank) this.audio.sfx('cuoi-lanh'); break;
        case 'faceCaught': this.pose('attack', 0.32); this.audio.sfx('trung-dich'); this.audio.sfx('thoat-bong'); if (f.fog) this.fx.play('tro-bay', { x: f.fog.chairs[e.chair]!.x, z: f.fog.chairs[e.chair]!.z - 1 }); this.view.flashPulse(0.3); this.hud.number(`Bóc mặt ${e.count}/${CATCHES}`, 'strong', () => this.project(p, 2)); break;
        case 'customerHit': this.pose('attack', 0.32); this.audio.sfx('trung-don'); this.view.hurtPulse(0.6); this.hud.toast(e.left ? `Quất nhầm khách! Lau gương xem mặt đã. Còn nhầm được ${e.left} lần.` : 'Quất nhầm khách lần thứ ba, cô ta cười rồi biến mất.', 'bad'); break;
        case 'seatSwap': this.audio.sfx('gio-am'); this.hud.toast('Cô ta đổi ghế rồi! Sương phủ lại hết, lau lại từ đầu.', 'bad'); break;
        case 'coldKiln': this.pose('cast', 0.35); this.audio.sfx('guong-nut'); this.view.hurtPulse(0.5); this.hud.toast(e.left ? 'Không phải lò này, chậu nứt một đường! Chỉ còn nhầm được một lần.' : 'Đặt nhầm lần nữa, chậu nứt toác!', 'bad'); break;
        case 'kilnLit': this.pose('cast', 0.35); this.audio.sfx('lo-chay', this.panTo(e.at)); this.fx.play('lua-nen', e.at); this.view.flashPulse(0.3); this.hud.toast(`Đúng lò cũ! Lửa tự bén. Tới đống củi nhấn ${keyName(this.input.codeOf('interact'))}, đem về giữ kim lửa trong vạch xanh.`, 'good'); break;
        case 'woodTaken': this.audio.sfx('cui-do'); break;
        case 'stoked': this.pose('cast', 0.3); this.audio.sfx('lo-chay', this.panTo(e.at)); this.fx.play('lua-nen', e.at); break;
        case 'overheat': this.audio.sfx('guong-nut'); this.hud.toast('Lửa già quá, men đang nứt! Đừng thêm củi.', 'bad'); break;
        case 'cooling': this.audio.sfx('gio-am'); this.hud.toast('Lửa yếu rồi, thêm củi mau!', 'bad'); break;
        case 'armOut': this.audio.sfx('bao-keo', this.panTo(e.at)); this.hud.toast(`Tay khói vươn ra bóp lửa! Chạy tới cửa lò quất đứt: ${keyName(this.input.codeOf('attack'))}.`, 'bad'); break;
        case 'armCut': this.pose('attack', 0.32); this.audio.sfx('khoi-tan'); this.fx.play('tro-bay', e.at); this.hud.number('Đứt tay khói!', 'strong', () => this.project(e.at, 1.8)); break;
        case 'armSmother': this.audio.sfx('gio-am'); this.view.hurtPulse(0.4); this.hud.toast('Tay khói bóp lửa tụt một khúc!', 'bad'); break;
        case 'lampStolen': this.audio.sfx('thoat-bong'); this.hud.toast('Cái bóng chạm vào đèn, cuốn đi mất!', 'bad'); break;
        case 'spikeWarn': this.audio.sfx('gai-ngua', this.panTo(e.at)); break;
        case 'spike': this.audio.sfx('mong-dam', this.panTo(e.at)); this.fx.spikes(e.at); this.cam.addShake(0.05); break;
        case 'bonePicked': this.audio.sfx('xuong-roi'); this.hud.toast(`Đại Xỏa bưng xương tới bể! Chặn lại, nhấn ${keyName(this.input.codeOf('interact'))} giật lấy.`, 'bad'); break;
        case 'boneSnatched': this.pose('cast', 0.25); this.audio.sfx('bao-vuot'); this.hud.number('Giật được!', 'strong', () => this.project(p, 2)); break;
        case 'boneBurnt': this.pose('attack', 0.32); this.audio.sfx('lua-bung'); this.fx.play('lua-nen', { x: this.house!.feed!.fire.x + 0.7, z: this.house!.feed!.fire.z }); this.hud.number(`Đã đốt ${e.count}/${BONES}`, 'strong', () => this.project(p, 2)); break;
        case 'gazeWarn': this.audio.sfx('hat-binh'); this.hud.toast('Nàng sắp mở mắt! Quay mặt đi.', 'bad'); break;
        case 'gaze': this.audio.sfx('goi-sau-lung'); break;
        case 'gazeShut': break;
        case 'entranced': this.audio.sfx('cuoi-lanh'); this.view.hurtPulse(0.7); this.hud.toast(e.left ? `Bạn nhìn vào mắt nàng rồi! Chịu được ${e.left} lần nữa.` : 'Bạn quên mất mình tới đây làm gì.', 'bad'); break;
        case 'jarOpen': this.audio.sfx('sanh-nut'); this.view.flashPulse(0.25); this.hud.toast(`Đủ rồi, bình hé ra! Chờ nàng nhắm mắt, tới bể nhấn ${keyName(this.input.codeOf('attack'))} cắm kiếm gỗ.`, 'good'); break;
        case 'jarHit': this.pose('attack', 0.32); this.audio.sfx('sanh-nut'); this.fx.play('manh-vo', { ...this.house!.lair }); this.cam.addShake(0.12); this.ghost!.flash(); this.hud.number(`Bình nứt ${e.count}/${JAR_HITS}`, 'strong', () => this.project(this.house!.lair, 1.8)); break;
        case 'loop': this.audio.sfx('khoa-bong'); this.audio.sfx('day-gai'); this.hud.number(`Vòng ${e.count}/${BIND_NEED}`, 'strong', () => this.project(f.bind!.center, 2)); break;
        case 'spitWarn': this.audio.sfx('nho-to', this.panTo(e.at)); break;
        case 'spat': if (e.hit) { this.audio.sfx('trung-don'); this.view.hurtPulse(0.5); this.hud.toast('Dính tơ! Dây tuột mất một đoạn.', 'bad'); } break;
        case 'jerkWarn': this.audio.sfx('day-gai'); this.cam.addShake(0.08); this.hud.toast(`Nó sắp giật dây! Nhấn ${keyName(this.input.codeOf('interact'))} ghì lại.`, 'bad'); break;
        case 'braced': this.pose('guard', 0.3); this.audio.sfx('khoa-bong'); this.hud.number('Ghì được!', 'strong', () => this.project(p, 2)); break;
        case 'jerked': this.audio.sfx('trung-don'); this.view.hurtPulse(0.5); this.cam.addShake(0.16); this.hud.toast('Nó giật tuột dây! Phải quấn lại một đoạn.', 'bad'); break;
        case 'bound': this.audio.sfx('khoa-bong'); this.view.flashPulse(0.25); this.hud.toast(`Trói chặt rồi, hồn A Hương đang nhìn cậu! Lại gần nhấn ${keyName(this.input.codeOf('interact'))} gọi tên cô.`, 'good'); break;
        case 'offered': this.pose('cast', 0.3); this.audio.sfx('khoa-bong'); this.hud.toast(`Ra giá lần ${e.round}. Quay lưng đi xa khỏi vòng xanh!`, 'good'); break;
        case 'croak': this.audio.sfx(e.kind === 'single' ? 'coc-keu' : 'coc-hai'); if (e.kind === 'deal') this.audio.sfx('hang-sang'); break;
        case 'dealt': this.audio.sfx('tien-keu'); this.view.flashPulse(0.3); this.fx.play('khoa-bong', { ...this.house!.lair }); this.hud.number(`Chốt giá ${e.count}/${DEALS}`, 'strong', () => this.project(f.trade!.plinth, 1.7)); break;
        case 'slip': this.audio.sfx('coc-keu'); this.audio.sfx('cuoi-lanh'); this.view.hurtPulse(0.5); this.hud.toast(e.left ? `Quay lại hớ rồi! Nó ép giá, còn ${e.left} lần.` : 'Hớ lần thứ ba, nó ngậm miệng lại.', 'bad'); break;
        case 'dealMissed': this.hud.toast('Nó gật mà không ai quay lại. Chờ lượt sau.', 'bad'); break;
        case 'rulerTurn': this.audio.sfx('thuoc-go'); break;
        case 'puppetOut': this.audio.sfx('moc-vo', this.panTo(e.at)); break;
        case 'puppetBroken': this.pose('attack', 0.32); this.audio.sfx('moc-vo'); this.fx.play('trung-don', e.at); this.hud.number(`Rối vỡ ${e.count}/${PUPPETS}`, 'strong', () => this.project(e.at, 0.9)); break;
        case 'pricked': this.pose('attack', 0.32); this.audio.sfx('dao-ngan'); this.view.hurtPulse(0.6); this.hud.toast(e.left ? `Đánh nhầm cung đen, dao đâm ngược vào tay! Còn chịu được ${e.left} lần.` : 'Tay không cầm nổi thước nữa.', 'bad'); break;
        case 'wardCut': this.audio.sfx('dao-ngan'); this.audio.sfx('trung-don'); this.view.hurtPulse(0.7); this.cam.addShake(0.14); this.hud.toast(e.left ? `Lâm Thần bị rối cứa vào chân! Còn chịu được ${e.left} lần.` : 'Lâm Thần gục xuống rồi!', 'bad'); break;
        case 'masterOut': this.audio.sfx('sung-gay'); this.cam.addShake(0.15); this.hud.toast('Hết rối con, con rối cái nhảy xuống trước tủ! Chờ cung đỏ mà đập.', 'good'); break;
        case 'masterHit': this.pose('attack', 0.32); this.audio.sfx('moc-vo'); this.audio.sfx('sung-gay'); this.fx.play('manh-vo', { x: f.ruler!.master.x, z: f.ruler!.master.z - 0.75 }); this.cam.addShake(0.12); this.hud.number(`Rối cái nứt ${e.count}/${MASTER_HITS}`, 'strong', () => this.project(f.ruler!.master, 1.9)); break;
        case 'fed': if ('count' in e) { this.audio.sfx('nhai'); this.audio.sfx('cuoi-lanh'); this.view.hurtPulse(0.6); this.hud.toast(`Nàng lắp thêm một khúc xương! ${e.count}/${FED_MAX}, đủ là hỏng.`, 'bad'); break; }
          this.hud.number(`+${e.amount}`, 'weak', () => this.project({ ...enemy }, tall + 0.3)); break;
        case 'charmed': this.audio.sfx('goi-sau-lung'); this.hud.toast(`Bạn bị mê! Nhấn ${keyName(this.input.codeOf('capture'))} cắn đầu lưỡi.`, 'bad'); break;
        case 'charmEnd': this.hud.toast('Bạn tự tỉnh lại, đầu nặng như chì.', 'bad'); break;
        case 'bitten': this.spitBlood(); this.fx.play('mau-luoi', { ...enemy }); break;
        case 'thrallGrab': this.audio.sfx('trung-don'); this.view.hurtPulse(0.5); this.cam.addShake(0.08); break;
        case 'thrallWoken': this.audio.sfx('trung-dich'); this.hud.number('Tỉnh lại', 'normal', () => this.project(f.thralls!.list[e.index]!.pos, 2)); break;
        case 'roosterPlaced': this.audio.sfx('ga-gay'); break;
        case 'roosterTaken': this.audio.sfx('danh'); break;
        case 'roosterFell': this.audio.sfx('ga-gay'); this.hud.toast('Gà trúng đòn, rơi xuống đất. Bế nó lên.', 'bad'); break;
        case 'venomWarn': sfx('xi-ran'); break;
        case 'venomSpray': this.fx.play('phun-noc', f.rooster?.front ?? enemy); this.audio.sfx('trung-don'); break;
        case 'venomHit': this.view.hurtPulse(0.8); this.cam.addShake(0.14); this.hud.toast('Nọc bắn trúng, mất 3 giây.', 'bad'); break;
        case 'catCame': this.audio.sfx('meo'); this.hud.toast('Mèo đen lao vào! Gà mổ, mèo cào, tượng nứt nhanh gấp đôi.', 'good'); break;
        case 'snakeOut': sfx('xi-ran'); break;
        case 'snakeKilled': this.audio.sfx('trung-dich'); this.fx.play('phun-noc', e.at); break;
        case 'handWarn': sfx('bao-keo'); break;
        case 'handHit': this.audio.sfx('trung-don'); this.view.hurtPulse(0.7); this.cam.addShake(0.14); this.hud.toast('Bàn tay đói chụp trúng, đất mộ đổ mất một phần.', 'bad'); break;
        case 'handMissed': this.fx.play('xiem-xich', e.at); break;
        case 'castStart': this.pose('cast', e.seconds); break;
        case 'interrupted': this.hud.toast('Bị ngắt giữa chừng', 'bad'); break;
        case 'refused': this.refuse(e.reason); break;
        case 'telegraph': sfx(({ 'kim-tiem': 'bao-vuot', 'cho-dien': 'cho-gu', 'xe-day': 'banh-xe', 'dao-mo': 'bao-vuot', 'nhua-den': 'nhua-den', 'tieng-cuoi': 'cuoi-lanh', 'quet-mong': 'bao-vuot', 'nhay-vo': 'cuong-nhay', 'quat-re': 'bao-vuot', 'hoa-no': 'chuoi-la', 're-dam': 'tay-dat', 'tay-gai': 'bao-vuot', 'hoa-liet-dan': 'dan-gat', 'phat-tran': 'quet-lua', 'tat-mat': 'bao-vuot', 'tai-khi': 'ran-khi', 'cuoi-vang': 'mat-cuoi', 'canh-buom': 'canh-doi', 'bong-bay-cuoi': 'bong-ken', 'ho-san': 'can-nen', 'dao-mua': 'bao-vuot', 'lan-vo': 'lan-nuoc', 'dong-nuoc': 'nuoc-xoay', 'quat-khan': 'bao-vuot', 'trong-goi': 'trong-cac', 'sau-rom': 'sau-rit', 'duoi-theo': 'dau-bay', 'dan-doi': 'doi-rit', 'hat-mom': 'heo-tho', 'huc-vach': 'heo-rong', 'eng-ec': 'heo-rong', 'chem-dao': 'bao-vuot', 'nhin-chong': 'heo-tho', 'phong-dao': 'bao-vuot', 'dap-bia': 'da-nhac', 'gai-xoay': 'gai-bia', 'goi-ma-lang': 'bung-doi', 'tu-dot': 'go-vach', 'tay-go': 'go-vach', 'trung-vo': 'nho-to', 'quat-xich': 'xich-le', 'benh-khi': 'ho-xac', 'keo-xich': 'xich-le', 'canh-hoa': 'chuoi-la', 'loi-ngot': 'cuoi-nhe', 'thuoc-quat': 'bao-vuot', 'nghe-tieng': 'thuoc-keo', 'diem-danh': 'goi-ten', 'huyet-chuong': 'bao-vuot', 'chi-do': 'chi-cang', 'dau-chan': 'chan-mau', 'ao-mau': 'gio-am', 'huc-dau': 'bao-vuot', 'mat-hi': 'mat-cuoi', 'nhun-nhay': 'nhay-ruong', 'cuoi-lay': 'mat-cuoi', 'liem-gat': 'liem-gat', 'nem-dua': 'nem-dua', 'gat-ngang': 'liem-gat', 'vuot-bong': 'bao-vuot', 'keo-chan': 'bao-keo', 'tieng-khoc': 'bao-khoc', 'can-xe': 'nhai', 'non-bun': 'bao-keo', 'con-doi': 'bao-khoc', 'quat-duoi': 'bao-vuot', 'phun-noc': 'xi-ran', 'me-than': 'bao-khoc', 'mo-can': 'xi-ran', 'cuoi-lanh': 'cuoi-lanh', 'gio-am': 'gio-am', 'co-dep-khong': 'bao-khoc', 'cao-chan': 'nhai', 'vo-bam': 'bao-keo', 'khoc-oa': 'tre-khoc', 'chem-ngang': 'bao-vuot', 'chem-hai-nhat': 'dao-ngan', 'dau-qua': 'bao-khoc', 'tay-ao': 'bao-vuot', 'khan-voan': 'bao-keo', 'ken-cuoi': 'ken-cuoi', 'vo-tay': 'bao-vuot', 'hat-vang': 'bao-keo', 'huong-thi': 'cuoi-lanh', 'xo-lung': 'bao-vuot', 'nem-gach': 'gach-roi', 'khoc-du': 'tre-khoc', 'quat-nuoc': 'song-nuoc', 'keo-chim': 'bao-keo', 'goi-con': 'bao-khoc', 'can-tay': 'nhai', 'quang-duoi': 'bao-vuot', 'huong-me': 'xi-ran', 'tay-may': 'bao-keo', 'nhieu-song': 'radio', 'cuoc-goi': 'chuong-may', 'lia-dao': 'dao-ngan', 'tay-da': 'da-cang', 'tieng-ren': 'radio', 'can-co': 'gu', 'vo-moi': 'cho-sua', 'tru-dai': 'bao-khoc', 'quat-toc': 'bao-vuot', 'toc-tran': 'toc-sot', 'quy-che-mat': 'thoat-bong', 'vo-tien': 'tien-keu', 'nem-bat': 'bat-up', 'ru-choi': 'cuoi-lanh', 'quat-rong': 'song-nuoc', 'rong-quan': 'bao-keo', 'tra-con': 'bao-khoc', 'mong-den': 'mong-cao-da', 'thi-khi': 'xi-ran', 'hoi-chu-re': 'bao-khoc', 'lua-hy': 'lua-bung', 'keo-quan-tai': 'bao-keo', 'khoc-tang': 'bao-khoc', 'hong-bach-hoa': 'lua-bung', 'tay-thit': 'bao-vuot', 're-mau': 'thit-khep', 'suong-mau': 'xi-ran', 'quat-tay-ao': 'bao-vuot', 'siet-chan': 'giay-go', 'hat-ru': 'hat-ru', 'hai-chiec': 'giay-go', 'hat-doi': 'hat-ru', 'tay-nuoc-den': 'song-nuoc', 'hut-xuong': 'gieng-hut', 'ao-anh': 'goi-sau-lung', 'can-giao': 'nhai', 'quat-duoi-giao': 'bao-vuot', 'xoay-nuoc': 'nuoc-xoay', 'tay-muc': 'bao-vuot', 'dat-quan': 'cua-quan', 'mo-nap': 'nap-quan', 'cao-meo': 'bao-vuot', 'roi-xa': 'mong-xa', 'gao-dem': 'meo-gao', 'xuong-bay': 'bao-vuot', 'nuoc-binh': 'song-nuoc', 'hat-binh': 'hat-binh', 'chan-nhen': 'bao-vuot', 'nho-to': 'nho-to', 'vo-toc': 'day-gai', 'dam-chan': 'da-cang', 'luoi-coc': 'coc-keu', 'nhay-coc': 'coc-keu', 'tieng-coc': 'coc-hai', 'cao-mong': 'mong-xa', 'mong-moc': 'gai-ngua', 'gai-ngua': 'gai-ngua', 'quat-gai': 'bao-vuot', 'tha-gian': 'gian-bo', 'tay-gam': 'bao-keo', 'khoc-muon': 'bao-khoc', 'huc-can': 'coi-xe', 'dam-thang': 'rit-may', 'coi-xe': 'coi-xe', 'gay-mai': 'bao-vuot', 'tien-chay': 'giay-chay', 'lam-mai': 'cuoi-lanh', 'gam-xe': 'nhai', 'thu-nho': 'thu-nho', 'goi-chau': 'chuot-rit', 'vo-chuot': 'chuot-rit', 'quat-canh': 'canh-doi', 'gao-hang': 'doi-gao', 'bo-nhao': 'canh-doi', 'hut-tho': 'xi-ran', 'vung-can': 'bao-vuot', 'nen-dat': 'can-nen', 'de-vai': 'cua-quan', 'keo-lia': 'keo-cat', 'cat-toc': 'keo-cat', 'suong-hong': 'cuoi-lanh', 'phi-dao-cao': 'dao-ngan', 'tay-tro': 'bao-vuot', 'vai-vang': 'vang-roi', 'doi-no': 'chau-run', 'chau-hut': 'nuoc-xoay' } as Record<string, SfxName>)[e.attack] ?? 'bao-vuot'); break;
        case 'playerHit': if (e.attack === 'phun-noc') this.fx.play('phun-noc', p); this.audio.sfx('trung-don'); this.view.hurtPulse(e.attack === 'tieng-khoc' || e.attack === 'con-doi' || e.attack === 'ken-cuoi' ? 0.45 : 0.9); this.cam.addShake(0.16); break;
        case 'dodged': this.hud.number('Né', 'miss', () => this.project(p, 2)); break;
        case 'blocked': this.hud.number('Chặn', 'miss', () => this.project(p, 2)); this.audio.sfx('khoa-bong'); this.fx.play('lo-ho-than', p); break;
        case 'backlashStart': this.hud.toast('Tà vật phản phệ! Dương khí đang bị rút.', 'bad'); this.view.hurtPulse(1); this.audio.sfx('goi-sau-lung'); break;
        case 'backlashEnd': this.hud.toast('Phản phệ đã lắng.'); break;
        case 'captureRefused':
          if (e.blockers[0] === 'chua-nhan-dien' && !canGuess(this.state, this.caseId).ok) {
            this.refuse('Chưa biết nó là gì và chưa đủ manh mối. Rút lui (Esc) để tìm thêm.');
          } else this.refuse(BLOCKER_TEXT[e.blockers[0]!].replace('{n}', String(def.level)).replace('{need}', def.need).replace('{where}', def.key?.where ?? '')); break;
        case 'ritualStart':
          this.audio.sfx('khoa-bong');
          this.view.flashPulse(0.25);
          if (f.vigil) this.manDoor(f.vigil.lanes);
          if (f.bind) this.player.pos = moveCircle(this.player.pos, this.offRing(f.bind.center), RADIUS, this.world.walls as Box[]);
          this.hud.toast(f.rite ? RITE_START[f.rite.kind] : f.grain ? 'Bia nằm im, ma đói ra ngồi quanh sân! Thắp hương cho bụng xẹp trước, rồi mới gánh thóc tới.' : f.spray ? 'Cái cây đứng lại, sâu ló ra ở mấy cái hốc! Bơm cho căng rồi chạy vòng quanh gốc mà phun.' : f.bell ? 'Nó gục rồi, còn sáu cái xác lang thang! Rung chuông thong thả, dắt từng cái về ngăn tủ đang mở.' : f.drum ? 'Ả gục xuống, cái trống tự đánh! Nghe hết câu rồi gõ ngược lại từ tiếng cuối.' : f.ward ? 'Trời sắp sáng, cái đầu đòi về xác! Chạy quanh cái xác, chặn đúng phía nó lao vào mà quất.' : f.peek ? 'Nó lẫn vào đàn heo rồi! Quay lưng lại, xoay camera ra sau xem ba con nào ngẩng lên nhìn.' : f.pair ? 'Hổ Tử kề đao bên con chó rồi! Đợi hai trái tim cùng vàng rực thì cả hai cùng đánh.' : f.liar ? 'Ba người áo blouse giống hệt nhau! Chỉ một câu là thật, suy ra ai là Số Chín rồi đâm.' : f.lid ? 'Tám cỗ cùng cựa! Nắp nào hé thì giữ phím ấn xuống, kín rồi đóng ba cây đinh gỗ đào.' : f.snare ? 'Lão mù rồi, chỉ biết đuổi theo hơi người! Giữ phím kéo dây cho lưới căng, dụ lão chạy qua, lưới sập thì quất.' : f.faces ? 'Chín khuôn mặt sáp hiện ra! Nhớ chỗ từng đôi trước khi chúng úp lại. Đừng lật mặt CƯỜI.' : f.tow ? 'Cổng ánh sáng mở rồi! Đứng gần anh họ, giữ phím kéo chỉ đỏ. Bóng bay sà tới thì đánh vỡ.' : f.lamp ? 'Nó lột xác, trườn dưới nước! Đi theo lửa đèn: lửa càng cao càng gần, lửa hóa xanh thì đâm.' : f.moon ? 'Cả làng cúi lạy cây! Lúc chúng cúi thì cắt rễ, lúc chúng ngẩng thì đứng im như tượng.' : f.knock ? 'Nó lùi ra ngoài, rồi có tiếng gõ cửa! Ba tiếng thì mở, bốn tiếng thì chèn.' : f.unwind ? 'Cô ta ngồi xuống nhìn sợi chỉ. Đi vòng quanh từng thân chuối theo mũi tên cho chỉ tuột ra!' : f.wind ? 'Nó quỵ xuống! Đưa đứa bé đi thôi: theo sát gà trống, gió nổi thì ra phía đầu gió mở ô che nến.' : f.tower ? 'Nó rã ra, còn con chạch chạy dưới bùn! Quất cho nó lật bụng rồi bê năm tầng tháp về giữa nhà, tầng to trước.' : f.ash ? 'Nó bò lê trên sàn, sợ nhất tro nhang! Giữ phím tương tác, đi vòng quanh nó cho vệt tro khép kín.' : f.roll ? 'Hồng Long mệt lử, bò lên chồng thùng! Đẩy cái vại lăn khắp sân cho nó nuốt đủ bảy con cổ.' : f.marbles ? 'Ông ta mất dấu, chỉ còn nghe! Đi nhẹ, nhìn về phía xô thép mà ném bi, ông ta tới dưới xô thì thả.' : f.trail ? 'Dấu chân máu đi lại đúng đường mình vừa đi! Dắt nó giẫm lên năm trận nhãn lúc nắp mở.' : f.trunks ? 'Nó chui vào rương hí phục! Khóa những rương nó không nằm, nắp nào hé thì quay mặt đi.' : f.roots ? 'Lão gù ngồi xuống nhìn. Nắm gốc dưa, lùi thật chậm cho rễ lên, đừng để dưa khóc gọi chó!' : f.glass ? 'Nó bay lên mấy cỗ quan tài! Lại gần, giữ phím tương tác giơ gương soi mặt nó, sắp gào thì thả phím hạ gương.' : f.weigh ? 'Nó tan thành vết cân trên năm nắp quan tài, chỉ một vết là thật! Cho Hoa Tỷ táo, nắp nào nó giậm chân thì tới lau.' : f.fog ? 'Sương hồng phủ kín, cô ta trà trộn vào năm người khách! Lau gương, ai trong gương không có mặt thì quất.' : f.kiln ? 'Khói rút hết vào chậu! Bưng chậu dò ba lò, lò nào chậu run bần bật thì đặt vào nung.' : f.jar ? 'Nó chui tọt vào tường! Nhìn xem con gián dẫn đường bò vào mảng nào, tới đó gõ ba nhát.' : f.smoke ? 'Xe tắt máy, khói đen tràn ra! Đứng cạnh nén hương: mặt khói đen thì quất, nửa mặt trắng thì để cô ấy đi qua.' : f.knots ? 'Bà ta lui về cửa lò, buộc chỉ đỏ lên từng cọc. Nhớ thứ tự buộc, rồi gỡ ngược từ nút sau cùng!' : f.holes ? 'Lão chui xuống hang! Hun khói sáu miệng hang, hang nào hắt ánh đèn vàng thì tới đón đầu mà đánh.' : f.feed ? 'Nàng chui về bể, gọi Đại Xỏa mang xương tới! Giật lấy xương đem đốt ở chậu than, nàng mở mắt thì quay mặt đi.' : f.bind ? 'Dây đã tròng vào nó! Chạy vòng quanh theo một chiều, giữ dây căng, đủ ba vòng là trói được.' : f.trade ? 'Nó chịu ngồi xuống mặc cả! Đặt ngọc lên bệ, quay lưng bỏ đi, cả hang sáng vàng hãy quay lại.' : f.ruler ? 'Rối gỗ chui ra đòi mạng Lâm Thần! Cung ĐỎ của thước mới được đánh, cung đen thì chờ.' : f.wyrm ? 'Nó quấn lên Trấn Long Thạch, hút long khí qua các khe nứt! Giữ phím tương tác bịt khe, nó hít vào thì nấp sau cột đá.' : f.ink ? 'Năm con quỷ bị kéo về hình xăm! Đi theo năm nét mực trên nền mà vẽ lại, đừng để quạ mổ.' : f.ladle ? 'Nó nhảy lên xà nhà! Múc nước ở chum, tạt đón đầu nó, đừng để nó vồ lão Căn.' : f.ember ? 'Quán chủ gục xuống, khối thịt rời khỏi người ông ta! Hơ dao ở bếp than cho đỏ rồi cắt, đừng để nó bò về bể nước.' : f.shoes ? 'Đôi giày tự nhảy khỏi chân nó! Áp sát chiếc im lặng mà cắt gót, tránh chiếc đang hát.' : f.well ? 'Lọ nằm dưới giếng! Giữ phím tương tác kéo dây lên, vẹt gọi chỗ nào thì chạy tới chỗ đó ném tỏi.' : f.bow ? 'Bà ta cất tiếng xướng, tượng thở. Nến vàng thì chắp tay rồi lùi, nến xanh thì chắp tay rồi bước tới!' : f.vigil ? 'Nó gom cả tòa nhà vào một trận lửa! Giữ cửa tới sáng: lửa đỏ mở ô, lửa trắng rải tiền.' : f.nails ? 'Quan tài thứ hai lộ ra rồi! Giữ phím đánh nhổ từng cây đinh, né vòng đỏ.' : f.tide ? 'Nước dâng! Dựng bốn khối đá trấn ở bốn góc hố.' : f.calls ? 'Nó chui vào một trong bốn cái máy! Tìm máy chớp hai ngắn một dài.' : f.skin ? 'Dao gãy rồi, bao da còn sống! Nó đang thò tay về phía Mã lão Tam.' : f.pack ? 'Tiếng còi gọi cả bầy! Tung bột tiêu khi chúng vồ, mở bốn cái lồng.' : f.hair ? 'Tóc tràn kín phòng! Giơ máy ảnh lên chụp, tìm chùm tóc đang sống.' : f.dice ? 'Nó chịu ngồi xuống chơi rồi! Nhìn kỹ bát nào có hạt xúc xắc.' : f.fish ? 'Nó cắn câu rồi! Đứng ngược phía nó bơi, giữ phím đánh mà kéo.' : f.salt ? 'Nó lặn xuống nền! Chạy theo vệt nhớt, chờ nó ngóc lên thì rắc muối.' : f.blade ? 'Máu bôi lên lưỡi, nó đứng im rồi! Xoay bốn gương cho nắng rọi vào đao.' : f.souls ? 'Khói bốc lên, hồn bắt đầu lạc ra. Dẫn từng hồn về cây nến của nó.' : f.head ? 'Đầu lìa khỏi xác! Đừng để nó chui ra cửa hay cửa sổ.' : f.hunt ? 'Nó bỏ chạy! Nhìn xem nó chui vào đâu, tới rắc tro rồi đâm.' : f.herd ? 'Nó mắc vào bù nhìn rồi! Đứng phía Lộ Lộ, quất nó về phía hũ.' : f.mirror ? 'Cầm gương lên! Đứng yên chờ nó vồ, giơ gương đúng lúc.' : f.rooster ? 'Nó chui về tượng! Bế gà tới trước bệ, thả cho nó mổ.' : f.sun ? 'Mái sập, trời hửng. Bưng đất mộ theo vệt nắng, né bàn tay từ dưới đất.' : 'Thắp đèn bằng E để tách bóng, rồi ném gạo nếp bằng F để khóa.', 'good');
          break;
        case 'lampLit': this.audio.sfx('nen'); this.fx.play('lua-nen', this.house!.lamps[e.index]!); break;
        case 'shadowSealed': this.pose('attack', 0.32); this.audio.sfx('khoa-bong'); this.audio.sfx('nep'); this.fx.play('khoa-bong', this.house!.lamps[e.index]!); this.fx.play('nep-vang', this.house!.lamps[e.index]!); break;
        case 'shadowEscaped': this.audio.sfx('thoat-bong'); this.hud.toast(`Bóng ở đèn ${e.index + 1} thoát rồi. Thắp lại.`, 'bad'); break;
        case 'fail':
          this.house!.lamps.forEach((_, n) => this.house!.setLamp(n, 'off'));
          if (this.house!.vigil) this.manDoor(null);
          this.audio.sfx('hien-hinh');
          this.hud.toast('Nghi thức vỡ. Nó lấy lại sát khí.', 'bad');
          break;
        case 'playerDown': case 'success': case 'missed': case 'itemUsed': break;
      }
    }
  }

  private finishFight(phase: 'won' | 'lost'): void {
    const before = levelOf(this.state.tuVi);
    const r = resolveFight(this.state, this.caseId, phase);
    this.commit(r.state); // lưu thưởng trước khi trình bày
    this.outcome = phase === 'won' ? { firstTime: r.firstTime, levels: [before, levelOf(r.state.tuVi)] } : null;
    this.outro = 0;
    this.stack = [];
    this.syncScreens();
    this.fx.telegraph(null);
    this.fx.shield(null);
    for (const g of this.fakes) g.object.visible = false;
    this.swarm?.set([], this.player.pos);
    this.hazards?.gale(this.player.pos, null); this.hazards?.cage(null); this.hazards?.coil(null); this.hazards?.wheel(this.player.pos, null); this.hazards?.plague(this.player.pos, null); this.hazards?.thread(null); this.hazards?.kindle(this.player.pos, null); this.hazards?.drum(null); this.hazards?.bounce(null); this.hazards?.hex(null); this.hazards?.twin(null, 0); this.hazards?.tar(null); this.hazards?.wrap(null); this.hazards?.bloom(null, 0); this.hazards?.extra.show(null, this.player.pos, 0); this.hazards?.acts.show(null, this.player.pos, 0); this.house?.setPosts?.([0, 0, 0, 0], false); this.slamming = null;
    this.petrify(0);
    this.amNhan = false;
    this.house!.setAmNhan(false);
    this.view.eye = 0;
    this.audio.setTheme('im-lang');
    if (phase === 'won') {
      this.fight!.combat.enemyPos.x = this.ghost!.object.position.x;
      this.house!.lamps.forEach((_, n) => this.house!.setLamp(n, 'sealed'));
      const { hunt, herd, mirror, blade, souls, head, nails, tide, salt, calls, skin, pack, hair, dice, fish, bow, vigil, ember, shoes, well, wyrm, ink, ladle, feed, bind, trade, ruler, jar, smoke, knots, holes, glass, weigh, fog, kiln, marbles, trail, trunks, roots, wind, tower, ash, roll, grain, spray, bell, unwind, drum, ward, peek, knock, pair, liar, lid, moon, snare, faces, tow, lamp, rite } = this.fight!;
      this.house!.setHunt?.(null);
      if (herd || mirror || blade || souls || head || nails || tide || salt || calls || skin || pack || hair || dice || fish || bow || vigil || ember || shoes || well || wyrm || ink || ladle || feed || bind || trade || ruler || jar || smoke || knots || holes || glass || weigh || fog || kiln || marbles || trail || trunks || roots || wind || tower || ash || roll || grain || spray || bell || unwind || drum || ward || peek || knock || pair || liar || lid || moon || snare || faces || tow || lamp || rite) this.house!.setBroken?.();
      if (wind || tower || ash || roll) this.ghost!.setMode?.(wind ? 'guc' : tower ? 'chach-lat' : ash ? 'nam' : 'cuon');
      this.house!.setPipe?.(null);
      if (marbles || trunks) this.ghost!.setMode?.('up');
      if (trail || roots) this.ghost!.setMode?.(trail ? '' : 'ngoi');
      this.bloody = [];
      this.fx.prints([]);
      if (glass) this.ghost!.setMode?.('');
      if (fog) this.ghost!.setMode?.('tran');
      if (smoke || holes) this.ghost!.setMode?.(smoke ? 'do' : 'dang');
      if (wyrm) this.ghost!.setMode?.('gay');
      if (ladle) this.ghost!.object.position.y = 0;
      if (feed || trade) this.ghost!.setMode?.(feed ? 'x0' : 'ngoi');
      this.fx.webs([]);
      this.fx.lane(null);
      this.house!.setFeed?.(null, this.player.pos, this.player.yaw);
      this.house!.setBind?.(null, this.player.pos);
      this.house!.setTrade?.(null);
      this.house!.setRuler?.(null, this.player.pos, this.player.yaw);
      this.house!.setJar?.(null, this.player.pos, this.player.yaw);
      this.house!.setSmoke?.(null, this.player.pos);
      this.house!.setKnots?.(null);
      this.house!.setHoles?.(null);
      this.house!.setGlass?.(null, this.player.pos, this.player.yaw);
      this.house!.setWeigh?.(null);
      this.house!.setFog?.(null, this.player.pos, this.player.yaw);
      this.house!.setKiln?.(null, this.player.pos, this.player.yaw);
      this.house!.setMarbles?.(null, this.player.pos);
      this.house!.setTrail?.(null);
      this.house!.setTrunks?.(null);
      this.house!.setRoots?.(null, this.player.pos);
      this.fx.ripple(null);
      this.fx.gold([], 0);
      this.house!.setBow?.(null, this.player.pos);
      this.house!.setEmber?.(null, this.player.pos, this.player.yaw);
      this.house!.setShoes?.(null);
      this.house!.setWell?.(null, this.player.pos);
      this.house!.setWyrm?.(null);
      this.house!.setInk?.(null);
      this.house!.setLadle?.(null, this.player.pos, this.player.yaw);
      if (vigil) for (const n of this.npcs) if (n.fight === 'guard') n.fight = 'idle';
      if (hunt) this.fx.play('tro-bay', hunt.pos);
      if (mirror) this.ghost!.setNeedles?.(NEEDLES);
      this.ghost!.object.visible = !spray;
      if (this.dog) this.dog.object.visible = false;
      if (this.fight!.rooster) {
        this.ghost!.setStone?.(1);
        this.house!.setBroken?.();
        this.fx.play('manh-vo', this.house!.lair);
      }
      this.audio.sfx('thu-phuc');
      this.fx.play('thu-phuc', this.ghost!.object.position);
      this.view.flashPulse(0.5);
      this.view.warm = 1;
      this.house!.setDread(0);
    } else this.view.hurtPulse(1);
  }

  /** Bốn người ra đứng chắn sau bốn lối lửa; null là lùi về sát tường. */
  private manDoor(lanes: Vec2[] | null): void {
    // Thu phục ngoài sảnh thì bốn người kéo vào theo, không thì đứng sau lưng họ mà nhìn cửa mất
    const p = this.player.pos;
    if (lanes && p.z > lanes[0]!.z + 0.6) this.player.pos = { ...lanes.reduce((a, b) => (Math.abs(b.x - p.x) < Math.abs(a.x - p.x) ? b : a)) };
    const line = this.house!.people.filter((x) => x.fight === 'guard');
    line.forEach((x, i) => {
      const n = this.npcs.find((q) => q.id === x.id)!;
      n.pos = lanes ? { x: lanes[i]!.x + 0.35, z: lanes[i]!.z + 1.25 } : { ...x.pos };
      n.yaw = Math.PI;
      n.fight = 'guard';
    });
  }

  private stepOutro(dt: number): void {
    this.outro += dt;
    const won = !!this.outcome;
    const g = this.ghost!;
    if (won) {
      const k = Math.max(0, 1 - this.outro / 2.2);
      g.setPresence(k);
      g.setShadows(k * 0.99);
      g.object.scale.setScalar(0.3 + 0.7 * k);
      g.setMood({ rooted: false, stunned: false, angry: false, windup: 1 });
    }
    g.animate(dt, { speed: 0, state: 'idle' });
    const p = this.player;
    p.actor.animate(dt, { speed: 0, state: won ? 'cast' : 'down' });
    this.fx.update(dt, p.pos);
    this.cam.update(dt, p.pos, won ? { x: g.object.position.x, z: g.object.position.z } : null, 0, []);
    this.view.fadeTo = this.outro > OUTRO - 0.8 ? 1 : 0;
    if (this.outro < OUTRO) return;
    this.outro = -1;
    if (!won) {
      this.startShop();
      this.open(screens.message(this, 'Bạn tỉnh lại ở tiệm', 'Sổ tay vẫn còn. Vật phẩm đã dùng thì mất.'));
      return;
    }
    const { firstTime, levels } = this.outcome!;
    this.startShop();
    this.mode = 'result';
    this.open(screens.resultScreen(this, firstTime, this.caseId, levels, () => {
      this.close();
      this.mode = 'shop';
      if (firstTime) this.hud.toast('Tà vật mới đã nằm trên kệ, bên phải.', 'good');
    }));
  }

  /* ---------- Phần nhỏ dùng chung ---------- */

  private refuse(msg: string): void { this.hud.toast(msg, 'bad'); this.audio.sfx('tu-choi'); }

  private pose(state: ActorState, hold: number): void { this.player.state = state; this.player.hold = hold; }

  private startDash(): void {
    const p = this.player;
    const d = this.wish();
    const l = Math.hypot(d.x, d.z);
    p.dash = l > 0 ? { x: d.x / l, z: d.z / l } : { x: -Math.sin(p.yaw), z: -Math.cos(p.yaw) };
    p.dashLeft = 0.3;
    this.pose('dodge', 0.3);
    this.audio.sfx('danh');
  }

  /** Hướng muốn đi theo camera. */
  private wish(): Vec2 {
    const i = this.input;
    const f = Number(i.held('up')) - Number(i.held('down'));
    const r = Number(i.held('right')) - Number(i.held('left'));
    const s = Math.sin(this.cam.yaw);
    const c = Math.cos(this.cam.yaw);
    return { x: s * f - c * r, z: c * f + s * r };
  }

  private movePlayer(dt: number, active: boolean, walk: number, lookAt: Vec2 | null, pull: Vec2 | null = null): void {
    const p = this.player;
    const i = this.input;
    const w = pull ? { x: pull.x - p.pos.x, z: pull.z - p.pos.z } : active ? this.wish() : { x: 0, z: 0 };
    if (pull) p.dashLeft = 0;
    const l = Math.hypot(w.x, w.z);
    p.dashCd = Math.max(0, p.dashCd - dt);
    if (active && !this.fight && !pull && i.pressed('dodge') && p.dashCd <= 0) { this.startDash(); p.dashCd = 1; }
    let speed = 0;
    let dir = w;
    if (p.dashLeft > 0) { p.dashLeft -= dt; dir = p.dash; speed = DASH; }
    else if (l > 0) {
      speed = pull ? 0.8 : i.held('run') && walk === WALK ? RUN : walk;
      dir = { x: w.x / l, z: w.z / l };
      if (p.state !== 'attack') p.yaw = wrapAngle(p.yaw + wrapAngle(Math.atan2(dir.x, dir.z) - p.yaw) * Math.min(1, dt * 13));
    }
    if (speed > 0) p.pos = moveCircle(p.pos, { x: dir.x * speed * dt, z: dir.z * speed * dt }, RADIUS, this.world.walls as Box[]);
    p.hold = Math.max(0, p.hold - dt);
    if (p.hold <= 0) p.state = speed > 4 ? 'run' : speed > 0 ? 'walk' : 'idle';
    if (speed > 0 && p.dashLeft <= 0) {
      p.step += speed * dt;
      if (p.step > (speed > 4 ? 1.5 : 1.05)) { p.step = 0; this.audio.sfx('buoc-chan'); }
    }
    const o = p.actor.object;
    o.visible = true;
    o.position.set(p.pos.x, 0, p.pos.z);
    o.rotation.y = p.yaw;
    p.actor.animate(dt, { speed, state: p.state });
    p.light.position.set(p.pos.x + Math.sin(p.yaw + 0.5) * 0.45, 1.15, p.pos.z + Math.cos(p.yaw + 0.5) * 0.45);
    p.key.intensity = KEY_POWER;
    p.light.intensity = 3.6 + Math.sin(this.time * 9) * Math.sin(this.time * 4.3) * 0.5;
    const s = Math.sin(this.cam.yaw);
    const c = Math.cos(this.cam.yaw);
    p.key.position.set(p.pos.x - s * 1.2 + c * 0.9, 5.6, p.pos.z - c * 1.2 - s * 0.9);
    p.key.target.position.set(p.pos.x + s * 1.3, 0.4, p.pos.z + c * 1.3);
    const turn = active ? Number(i.held('camLeft')) - Number(i.held('camRight')) : 0;
    this.cam.update(dt, p.pos, lookAt, turn, this.fight ? [] : this.world.walls);
    if (this.guide) {
      this.guide.left -= dt;
      this.guide.tick -= dt;
      if (this.guide.tick <= 0) { this.guide.tick = 0.35; this.fx.play('vet-dan-lo', p.pos, this.guide.to); }
      if (this.guide.left <= 0) this.guide = null;
    }
    this.fx.update(dt, p.pos);
  }

  private nearest(): Interactable | null {
    const p = this.player.pos;
    return this.world.interactables
      .filter((s) => dist(s.pos, p) <= s.radius)
      .sort((a, b) => dist(a.pos, p) - dist(b.pos, p))[0] ?? null;
  }

  private toggleEye(): void {
    if (!this.amNhan && this.stats.phapLuc < 5) return this.refuse('Không đủ pháp lực để mở Âm Nhãn.');
    this.setEye(!this.amNhan);
  }
  private setEye(on: boolean): void {
    this.amNhan = on;
    this.house!.setAmNhan(on);
    this.view.eye = on ? 1 : 0;
    this.audio.sfx(on ? 'thoat-bong' : 'menu');
  }
  private stepEye(dt: number): void {
    if (!this.amNhan) return;
    this.stats.phapLuc = Math.max(0, this.stats.phapLuc - 2 * dt);
    if (this.stats.phapLuc <= 0) { this.setEye(false); this.hud.toast('Cạn pháp lực, Âm Nhãn khép lại.', 'bad'); }
  }

  private stepMind(dt: number): void {
    const max = statsAt(levelOf(this.state.tuVi)).tamTri;
    const r = this.stats.tamTri / max;
    const haze = this.fight ? (this.fight.combat.charm > 0 ? 0.75 : 0) : this.lure ? (this.lure.charmed > 0 ? 0.9 : this.lure.level * 0.55) : 0;
    this.view.mad = Math.max(haze, r < 0.4 ? 0.35 + (0.4 - r) * 1.6 : 0);
    const w = this.whisper;
    if (w.left > 0) {
      w.left -= dt;
      if (Math.abs(wrapAngle(this.cam.yaw - w.yaw)) > (Math.PI * 2) / 3) {
        w.left = 0;
        this.stats.tamTri = Math.max(0, this.stats.tamTri - 5);
        this.view.hurtPulse(0.5);
        this.hud.toast('Đừng quay đầu lại khi nghe gọi tên.', 'bad');
      }
      return;
    }
    if (r >= 0.4) return;
    w.next -= dt;
    if (w.next <= 0) {
      w.next = 20 + Math.random() * 20;
      w.left = 2;
      w.yaw = this.cam.yaw;
      this.audio.sfx('goi-sau-lung', Math.random() > 0.5 ? 0.8 : -0.8);
      this.hud.toast('Có tiếng gọi tên bạn sau lưng...');
    }
  }

  private cycleTalisman(): void {
    const ids = TALISMAN_IDS.filter((t) => !TALISMANS[t].locked);
    this.talisman = ids[(ids.indexOf(this.talisman) + 1) % ids.length]!;
    this.audio.sfx('menu');
  }

  private panTo(at: Vec2): number {
    const a = Math.atan2(at.x - this.player.pos.x, at.z - this.player.pos.z) - this.cam.yaw;
    return -Math.sin(a) * 0.8;
  }

  private project(at: Vec2, y: number): { x: number; y: number } | null {
    const v = new THREE.Vector3(at.x, y, at.z).project(this.view.camera);
    return v.z > 1 ? null : { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight };
  }

  /* ---------- Hiển thị ---------- */

  private render(): void {
    const play = this.mode === 'shop' || this.mode === 'case';
    this.hud.root.classList.toggle('bare', !play || this.outro >= 0 || (this.stack.length > 0 && !this.fight));
    this.hud.update(this.hudView(play));
    this.view.render();
  }

  private hudView(play: boolean): HudView {
    const s = this.state;
    const inCase = this.mode === 'case' && this.outro < 0;
    const max = statsAt(levelOf(s.tuVi));
    const cur = this.mode === 'case' ? this.stats : max;
    const f = this.fight;
    const c = f?.combat;
    const prog = progressOf(s, this.caseId);
    const def = caseById(this.caseId);
    const k = (a: Parameters<Input['codeOf']>[0]) => keyName(this.input.codeOf(a));
    const near = play && !this.stack.length && this.outro < 0 && !f ? this.nearest() : null;
    let prompt = near ? `${k('interact')}  ${near.label}` : '';
    if (f?.ritual) {
      if (f.ritual.nearest(this.player.pos, 'lit', THROW_RANGE) >= 0) prompt = `${k('capture')}  Ném gạo nếp`;
      else if (f.ritual.nearest(this.player.pos, 'off', LIGHT_RANGE) >= 0) prompt = `${k('interact')}  Thắp đèn`;
    } else if (f?.rooster) {
      const r = f.rooster;
      if (r.rooster === 'down' ? dist(this.player.pos, r.roosterAt) <= PICK_RANGE : dist(this.player.pos, r.front) <= PLACE_RANGE) prompt = `${k('interact')}  ${r.rooster === 'carried' ? 'Thả gà lên tượng' : 'Bế gà'}`;
    } else if (f?.hunt) {
      const h = f.hunt;
      const spot = h.spots.map((s, n) => ({ n, d: dist(s, this.player.pos) })).filter((x) => x.d <= ASH_RANGE).sort((a, b) => a.d - b.d)[0];
      if (h.state === 'caught') { if (dist(this.player.pos, h.pos) <= STAB_RANGE) prompt = `${k('attack')}  Đâm vào bảy tấc`; }
      else if (spot) prompt = `${k('interact')}  Rắc tro: ${this.house!.hunt!.names[spot.n]}`;
    } else if (f?.herd) prompt = '';
    else if (f?.blade) { const n = f.blade.reach(this.player.pos); if (n >= 0) prompt = `${k('interact')}  ${f.blade.mirrors[n]!.aligned ? 'Giữ gương' : 'Xoay gương'}`; }
    else if (f?.souls) { const n = f.souls.reach(this.player.pos); if (n >= 0) prompt = `${k('interact')}  ${f.souls.candles[n]!.lit ? 'Che nến' : 'Thắp lại nến'}`; }
    else if (f?.nails) { if (dist(this.player.pos, f.nails.coffin) <= NAIL_RANGE) prompt = f.nails.pour !== null ? `${k('interact')}  Rót nước bùa` : `${k('attack')}  Giữ để nhổ đinh`; }
    else if (f?.tide) {
      const d = f.tide;
      if (d.state === 'lure') prompt = `${k('interact')}  Giơ album`;
      else if (d.state === 'down' && dist(this.player.pos, d.pos) <= STRIKE_REACH) prompt = `${k('attack')}  Đánh vào nguồn nước`;
      else if (d.state === 'tide' && d.propping === null && d.reach(this.player.pos) >= 0) prompt = `${k('interact')}  Dựng đá trấn`;
    } else if (f?.salt) { if ((f.salt.state === 'rise' || f.salt.state === 'dry') && dist(this.player.pos, f.salt.pos) <= SALT_RANGE) prompt = `${k('attack')}  ${f.salt.state === 'dry' ? 'Quất liên tục' : 'Rắc muối'}`; }
    else if (f?.calls) {
      const { devices, door, state } = f.calls;
      if (state === 'listen' && devices.some((q) => dist(q, this.player.pos) <= DEVICE_RANGE)) prompt = `${k('attack')}  Đánh vào máy này`;
      else if (state === 'door' && dist(this.player.pos, door) <= DOOR_RANGE) prompt = `${k('interact')}  Mở cửa`;
    } else if (f?.skin) {
      const q = f.skin;
      if (q.state === 'reach' && q.gap(this.player.pos) <= GRAB_RANGE) prompt = `${k('attack')}  Chụp lấy tay da`;
      else if (q.state === 'tug') prompt = q.jerk === 'calm' ? `${k('attack')}  Giữ để kéo` : 'THẢ PHÍM RA';
      else if (q.state === 'flee' && dist(this.player.pos, q.pos) <= BOX_RANGE) prompt = `${k('interact')}  Úp hộp`;
    } else if (f?.pack) {
      const q = f.pack;
      if (q.state === 'calm') { if (dist(this.player.pos, q.center) <= NOSE_REACH) prompt = q.front(this.player.pos) ? `${k('attack')}  Đánh vào mũi` : 'Vòng ra trước mặt nó'; }
      else if (q.sneezable(this.player.pos) >= 0) prompt = `${k('attack')}  Tung bột tiêu`;
      else if (q.opening === null && q.reach(this.player.pos) >= 0) prompt = `${k('interact')}  Mở lồng`;
    }
    else if (f?.hair) {
      const q = f.hair;
      if (q.creep !== 'away') prompt = 'ĐỨNG YÊN';
      else if (q.state === 'ring') { if (q.giving === null && dist(this.player.pos, q.center) <= RING_RANGE) prompt = `${k('interact')}  Đeo nhẫn`; }
      else if (q.reach(this.player.pos) >= 0) prompt = `${k('interact')}  Cắt chùm tóc này`;
    } else if (f?.dice) {
      const q = f.dice;
      if (q.sleeve) prompt = dist(this.player.pos, q.table) <= CALL_REACH ? `${k('attack')}  Bắt quả tang` : 'Lại gần bàn!';
      else if (q.state === 'bet' && q.reach(this.player.pos) >= 0) prompt = `${k('interact')}  Đặt vào bát này`;
    } else if (f?.fish) {
      const q = f.fish;
      if (q.state === 'beached') { if (dist(this.player.pos, q.landing) <= FISH_REACH) prompt = `${k('attack')}  Đánh liền tay`; }
      else prompt = q.tension > 0.75 ? 'THẢ PHÍM RA' : q.leaning(this.player.pos) ? `${k('attack')}  Giữ để kéo` : q.dir > 0 ? 'Chạy sang trái' : 'Chạy sang phải';
    }
    else if (f?.bow) {
      const q = f.bow;
      if (q.state === 'beat') prompt = !q.clasped ? `${k('interact')}  Chắp tay` : q.stance(this.player.pos) === q.way ? 'ĐỨNG YÊN CHỜ MÕ' : q.way === 'lui' ? 'NẾN VÀNG: LÙI' : 'NẾN XANH: BƯỚC TỚI';
    } else if (f?.vigil) {
      const q = f.vigil; const at = q.reach(this.player.pos);
      const w = q.waves.find((x) => x.lane === at);
      if (w) prompt = w.kind === 'tang' ? `${k('interact')}  Rải tiền giấy` : q.jam > 0 ? 'Ô đang sập' : w.left < 1 ? `${k('attack')}  GIỮ ĐỂ MỞ Ô` : 'Chờ lửa tới sát';
    }
    else if (f?.ember) {
      const q = f.ember; const near = dist(this.player.pos, q.pos) <= CUT_REACH;
      if (q.state === 'heart') prompt = near ? `${k('interact')}  RẮC BỘT TRẮNG` : 'Tới gần quả tim!';
      else if (q.mist && dist(this.player.pos, q.pos) <= MIST_RADIUS + 0.2) prompt = 'LÙI RA!';
      else if (dist(this.player.pos, q.fire) <= FIRE_RANGE && q.heat < 0.98) prompt = `${k('interact')}  Giữ để hơ dao`;
      else if (near) prompt = q.hot ? `${k('attack')}  Cắt lớp thịt` : 'Dao nguội rồi, ra bếp than';
    } else if (f?.shoes) {
      const q = f.shoes; const at = this.player.pos;
      if (q.state === 'lock') prompt = dist(at, q.lock) <= LOCK_REACH ? `${k('attack')}  Đập đá khóa` : 'Chạy ra tảng đá trên mộ';
      else if (q.shoes.some((x, n) => n !== q.singing && x.cuts < CUTS_EACH && dist(at, x.pos) <= SNIP_REACH)) prompt = q.warn > 0 ? 'KHOAN CẮT' : `${k('attack')}  Cắt gót giày`;
      else if (q.singing >= 0 && dist(at, q.shoes[q.singing]!.pos) <= 2) prompt = 'TRÁNH RA!';
    } else if (f?.well) {
      const q = f.well; const here = q.reach(this.player.pos);
      if (q.at >= 0 && here === q.at) prompt = `${k('attack')}  Ném tỏi`;
      else if (q.at >= 0) prompt = `CHẠY TỚI: ${this.house!.well!.names[q.at]!.toUpperCase()}`;
      else prompt = dist(this.player.pos, q.center) <= WELL_REACH ? `${k('interact')}  Giữ để kéo dây` : 'Quay lại giếng';
    } else if (f?.wyrm) {
      const q = f.wyrm; const at = this.player.pos;
      if (q.state === 'horn') prompt = dist(at, q.horn) <= HORN_REACH ? `${k('attack')}  Đánh gãy sừng` : 'Chạy tới chỗ nó gục đầu';
      else if (q.breath !== 'calm') prompt = q.covered(at) ? 'Nấp yên ở đây' : 'NẤP SAU CỘT ĐÁ!';
      else if (q.cracks.some((x, n) => !q.shut[n] && dist(at, x) <= CRACK_REACH)) prompt = `${k('interact')}  Giữ để bịt khe`;
    } else if (f?.ink) {
      const q = f.ink; const at = this.player.pos;
      if (q.active >= 0) prompt = `${k('interact')}  Giữ và bước theo nét`;
      else if (q.crows.some((x) => dist(at, x.at) <= SHOO_REACH)) prompt = `${k('attack')}  Đuổi quạ`;
      else if (q.start(at) >= 0) prompt = `${k('interact')}  Đặt bút`;
    } else if (f?.feed) {
      const q = f.feed; const at = this.player.pos;
      if (q.gaze !== 'shut' && q.sees(at, this.player.yaw)) prompt = 'QUAY MẶT ĐI!';
      else if (q.state === 'jar') prompt = dist(at, q.tank) > JAR_REACH ? 'Chạy tới bể kính' : q.gaze === 'shut' ? `${k('attack')}  Cắm kiếm gỗ` : 'Chờ nàng nhắm mắt';
      else if (q.holding) prompt = dist(at, q.fire) <= FIRE_REACH ? `${k('interact')}  Ném xương vào lửa` : 'Đem xương tới chậu than';
      else if (q.carrying && dist(at, q.man) <= SNATCH_REACH) prompt = `${k('interact')}  Giật khúc xương`;
    } else if (f?.bind) {
      const q = f.bind; const at = this.player.pos;
      if (q.state === 'soul') prompt = dist(at, q.center) <= SOUL_REACH ? `${k('interact')}  Gọi tên A Hương` : 'Lại gần cô ấy';
      else if (q.jerk) prompt = `${k('interact')}  GHÌ DÂY!`;
      else if (!q.taut(at)) prompt = dist(at, q.center) < NEAR_ROPE ? 'Gần quá, dây chùng' : 'Xa quá, dây tuột';
    } else if (f?.trade) {
      const q = f.trade; const at = this.player.pos;
      if (q.near(at)) prompt = q.state === 'offer' ? `${k('interact')}  Đặt giá` : q.call?.kind === 'deal' ? `${k('interact')}  CHỐT GIÁ!` : 'Quay lưng bỏ đi';
    } else if (f?.ruler) {
      const q = f.ruler; const at = this.player.pos;
      const close = q.state === 'master' ? dist(at, q.master) <= RULER_REACH : q.puppets.some((x) => dist(x.at, at) <= RULER_REACH);
      if (close) prompt = q.red ? `${k('attack')}  ĐÁNH!` : 'Cung đen, khoan đánh';
    } else if (f?.jar) {
      const q = f.jar; const at = this.player.pos;
      if (q.state === 'cage') prompt = dist(at, q.cage) <= CAGE_REACH ? `${k('interact')}  Đổ gián cho gà` : 'Đem lọ tới lồng gà';
      else if (q.state === 'wall') { if (q.panel(at) >= 0) prompt = `${k('attack')}  Gõ mảng tường này`; } else if (q.roach && dist(at, q.roach.at) <= LID_REACH) prompt = `${k('interact')}  ÚP LỌ!`;
    } else if (f?.smoke) {
      const q = f.smoke; const at = this.player.pos; const x = q.faces[q.target(at, this.player.yaw)];
      if (q.state === 'seal') prompt = dist(at, q.center) <= BONNET_REACH ? `${k('interact')}  Gỡ lá bùa vàng` : 'Tới đầu xe';
      else if (x) prompt = !x.shown ? 'Chưa rõ mặt, chờ đã' : x.kind === 'mich' ? 'MỊCH MỊCH, ĐỪNG ĐÁNH' : `${k('attack')}  QUẤT!`;
    } else if (f?.knots) {
      const q = f.knots; const n = q.peg(this.player.pos);
      if (q.state === 'untie' && n >= 0 && q.tied(n)) prompt = `${k('interact')}  Gỡ nút này`;
    } else if (f?.holes) {
      const q = f.holes; const at = this.player.pos;
      if (q.shade) prompt = dist(at, q.shade) <= SHADE_REACH ? `${k('attack')}  QUẤT CÁI BÓNG!` : dist(at, q.beg) <= LAMP_REACH ? 'Đừng cầm đèn!' : 'Chạy lại chỗ cái bóng';
      else { const x = q.stirs.find((y) => dist(at, q.holes[y.hole]!) <= HOLE_REACH); if (x) prompt = !x.up ? 'Chờ nó ló đầu' : x.old ? `${k('attack')}  ĐÁNH SẬP!` : 'Chuột con, đừng đánh'; }
    } else if (f?.marbles) {
      const q = f.marbles; const at = this.player.pos;
      if (q.near(at) < 0) prompt = 'Xa dây xô quá, lại gần thêm'; else prompt = q.under(at) ? `${k('attack')}  THẢ XÔ!` : q.marble ? 'Đứng yên chờ ông ta tới' : `${k('interact')}  Ném bi về phía đang nhìn`;
    } else if (f?.trail) {
      const q = f.trail; if (q.tread && dist(q.tread, this.player.pos) < 1.3) prompt = 'Sát gót rồi, đi mau!';
    } else if (f?.trunks) {
      const q = f.trunks; const at = this.player.pos; const n = q.chest(at);
      if (q.knelt > 0) prompt = 'Đang khuỵu gối...'; else if (q.state === 'corner') prompt = dist(at, q.pos) > FLIP_REACH ? 'Lại gần nó hơn' : q.side(at) >= FLIP_BEHIND ? `${k('attack')}  ÚP MẶT NÓ!` : 'Vòng ra sau gáy nó';
      else if (q.peeking > 0) prompt = 'QUAY MẶT ĐI!'; else if (n >= 0) prompt = n === q.at ? 'Nó ở trong này, tránh ra!' : `${k('interact')}  Giữ để khóa rương`;
    } else if (f?.roots) {
      const q = f.roots; const at = this.player.pos;
      if (q.leap && dist(q.leap.at, at) <= DOG_RADIUS) prompt = 'CHÓ VỒ! Bước tránh'; else if (q.grip >= 0) prompt = q.tension > TAUT.high * 0.7 ? 'DỪNG CHÂN, dây căng quá!' : q.tension < TAUT.low ? 'Lùi thêm, dây còn chùng' : 'Vừa căng, rễ đang lên'; else if (q.plant(at) >= 0) prompt = `${k('interact')}  Giữ để nắm dây`;
    } else if (f?.wind) {
      const q = f.wind; const at = this.player.pos;
      if (q.gust) prompt = q.shades(at) ? `${k('interact')}  GIỮ ĐỂ MỞ Ô!` : 'Sang phía đầu gió, vòng tròn sáng!'; else if (q.beggar) prompt = dist(at, q.beggar.at) <= PAY_REACH ? `${k('attack')}  Rải tiền giấy` : 'Lại gần bóng ma đói';
    } else if (f?.tower) {
      const q = f.tower; const at = this.player.pos; const n = q.stone(at); const by = dist(at, q.pos) <= LOACH_REACH && q.daze <= 0;
      if (q.carry >= 0) prompt = dist(at, q.base) <= BASE_REACH ? `${k('interact')}  Đặt tầng đá` : 'Bê về vòng sáng giữa nhà'; else if (by) prompt = `${k('attack')}  QUẤT CON CHẠCH!`; else if (n >= 0) prompt = n === q.count ? `${k('interact')}  Bê tầng đá` : 'Chưa tới lượt tầng này, tìm tầng to hơn';
    } else if (f?.ash) {
      const q = f.ash; const at = this.player.pos;
      if (q.lunge && dist(q.lunge.at, at) <= LUNGE_RADIUS) prompt = 'NÓ SẮP CHỒM! Bước tránh'; else if (q.ash <= 0) prompt = dist(at, this.house!.ash!.urn) <= URN_REACH ? 'Đang xúc tro' : 'Hết tro, về lư tro ở vách trái'; else prompt = `${k('interact')}  Giữ để rải tro`;
    } else if (f?.grain) {
      const q = f.grain; const at = this.player.pos; const n = q.near(at); const g = n >= 0 ? q.ghosts[n]! : null;
      if (q.hands && dist(q.hands.at, at) <= HANDS_RADIUS) prompt = 'TAY THÒ LÊN! Bước tránh'; else if (g?.state === 'hungry') prompt = `${k('interact')}  Giữ để thắp hương`; else if (g?.state === 'calm') prompt = q.load ? `${k('interact')}  Giữ để đong thóc` : 'Hết thóc, ra chỗ mấy thúng thóc'; else if (dist(at, q.cart) <= CART_REACH && q.load < 2) prompt = `${k('interact')}  Giữ để xúc thóc`; else if (q.sway > 0.6) prompt = 'Gánh nghiêng quá, đi chậm lại!';
    } else if (f?.spray) {
      const q = f.spray; const at = this.player.pos;
      if (q.palm && dist(q.palm.at, at) <= PALM_RADIUS) prompt = 'BÀN TAY GỖ SẮP VẢ! Chạy ra'; else if (q.pressure < 0.12) prompt = `${k('attack')}  Bơm hơi`; else prompt = q.near(at) >= 0 ? `${k('interact')}  Giữ để phun` : 'Tìm hốc đang sáng quanh gốc';
    } else if (f?.bell) {
      const q = f.bell; const at = this.player.pos;
      if (q.clouds.some((x) => dist(x.at, at) <= x.radius)) prompt = 'SẮP HO! Tránh khỏi vòng xanh'; else prompt = q.wait > 0 ? 'Đợi tiếng chuông dứt' : `${k('interact')}  Rung chuông`;
    } else if (f?.drum) {
      const q = f.drum;
      prompt = q.state === 'hear' ? 'LẮNG NGHE...' : `${k('interact')} TÙNG (đỏ lớn)     ${k('attack')} CẮC (trắng nhỏ)`;
    } else if (f?.ward) {
      const q = f.ward; const at = this.player.pos;
      prompt = !q.dive ? 'Nhìn theo cái đầu' : dist(at, q.pos) <= 2.1 ? `${k('attack')}  QUẤT VĂNG RA!` : 'Chạy sang phía vệt đỏ!';
    } else if (f?.peek) {
      const q = f.peek; const at = this.player.pos;
      prompt = q.near(at, this.player.yaw) >= 0 ? `${k('interact')}  Giữ để dán bùa` : q.pigs.some((x) => x.up > 0.6) ? 'CÓ CON ĐANG NHÌN! Xoay camera ra sau' : 'Quay lưng lại đàn heo';
    } else if (f?.pair) {
      const q = f.pair;
      prompt = !q.near(this.player.pos) ? 'Lại sát y tá' : q.lit[0] && q.lit[1] ? `${k('attack')}  ĐÁNH! Cả hai cùng sáng` : q.lit[0] || q.lit[1] ? 'Mới một trái tim, khoan đã' : 'Nhìn hai trái tim...';
    } else if (f?.liar) {
      const q = f.liar; const at = q.near(this.player.pos);
      prompt = q.rest > 0 ? 'Chúng đang đổi chỗ...' : at < 0 ? 'Đọc ba câu, chỉ một câu thật' : `${k('attack')}  Đâm người ${['BÊN TRÁI', 'Ở GIỮA', 'BÊN PHẢI'][at]}`;
    } else if (f?.lid) {
      const q = f.lid; const l = q.lids[q.near(this.player.pos)];
      prompt = !l ? 'Tìm nắp đang hé cao nhất' : l.shut ? `${k('attack')}  Đóng đinh (${l.nails}/3)` : `${k('interact')}  GIỮ để ấn nắp xuống`;
    } else if (f?.snare) {
      const q = f.snare; const me = this.player.pos;
      prompt = q.held > 0 ? (dist(q.foe.at, me) <= SNARE_WHIP ? `${k('attack')}  QUẤT lão ngay!` : 'Lão mắc lưới! Chạy tới quất') : q.near(me) >= 0 ? `${k('interact')}  Giữ để kéo căng lưới` : q.snares.some((n) => n.armed > 0) ? 'Chạy sao cho lưới căng nằm giữa mình và lão' : 'Tới một tấm lưới bạc';
    } else if (f?.faces) {
      const q = f.faces;
      prompt = q.show > 0 ? `Nhớ chỗ từng đôi! ${Math.ceil(q.show)}` : q.near(this.player.pos) < 0 ? (q.open.length ? `Tìm mặt ${FACE_NAMES[q.faces[q.open[0]!]!.kind]} thứ hai` : 'Lại gần một khuôn mặt') : `${k('attack')}  Lật khuôn mặt này`;
    } else if (f?.rite) {
      const q = f.rite.prompt(this.player.pos); prompt = q.key ? `${k(q.key)}  ${q.text}` : q.text;
    } else if (f?.tow) {
      const q = f.tow;
      prompt = q.aim(this.player.pos) >= 0 ? `${k('attack')}  Đánh vỡ bóng bay` : q.near(this.player.pos) ? `${k('interact')}  Giữ để kéo chỉ đỏ` : 'Lại gần anh họ';
    } else if (f?.lamp) {
      const q = f.lamp;
      prompt = q.on(this.player.pos) ? `${k('attack')}  LỬA XANH! Đâm xuống` : q.heat(this.player.pos) > 0.7 ? 'Lửa vươn cao, gần lắm rồi' : 'Đi về phía lửa cao hơn';
    } else if (f?.moon) {
      const q = f.moon;
      prompt = q.mood === 'look' ? 'ĐỨNG IM! Đừng chạm gì hết' : q.mood === 'warn' ? 'Buông tay, dừng chân!' : q.near(this.player.pos) >= 0 ? `${k('interact')}  Giữ để cắt rễ` : 'Chúng đang cúi, tới gốc rễ sáng';
    } else if (f?.knock) {
      const q = f.knock; const at = this.player.pos; const c = q.call;
      prompt = !c ? 'Lắng nghe...' : q.near(at) !== c.door ? 'Chạy tới cửa đang gõ, nhớ đếm' : q.rung ? `${k('interact')}  Mở (ba tiếng)     ${k('attack')}  Chèn (bốn tiếng)` : 'Đếm cho hết tiếng...';
    } else if (f?.unwind) {
      const q = f.unwind; const at = this.player.pos;
      if (q.girls.some((x) => x.away <= 0 && dist(x.at, at) <= 2.2)) prompt = `${k('attack')}  QUẤT BÓNG CÔ GÁI!`; else prompt = q.active < 0 ? 'Tới thân chuối còn quấn chỉ' : q.tangled ? 'NGƯỢC CHIỀU! Quay lại' : 'Đi vòng quanh theo mũi tên';
    } else if (f?.roll) {
      const q = f.roll; const at = this.player.pos;
      if (q.rush && q.rush.warn > 0 && (q.inRush(at) || q.inRush(q.jar))) prompt = q.inRush(q.jar) ? 'ĐẨY VẠI RA KHỎI VỆT ĐỎ!' : 'Tránh khỏi vệt đỏ!'; else if (dist(at, q.jar) > 2.6) prompt = 'Quay lại chỗ cái vại';
    } else if (f?.glass) {
      const q = f.glass; const at = this.player.pos;
      if (q.cry) prompt = q.raised ? 'THẢ PHÍM, HẠ GƯƠNG!' : 'Giữ gương thấp'; else if (q.flying) prompt = 'Nó đang bay, chạy theo'; else prompt = dist(at, q.at) <= GLASS_REACH ? `${k('interact')}  Giữ để soi gương` : 'Lại gần nó hơn';
    } else if (f?.weigh) {
      const q = f.weigh; const at = this.player.pos;
      if (q.state === 'feed') prompt = dist(at, q.pigAt) <= PIG_REACH ? `${k('interact')}  Đưa táo cho Hoa Tỷ` : 'Tới chỗ Hoa Tỷ'; else if (q.state === 'sniff') prompt = 'Nhìn Hoa Tỷ giậm chân ở nắp nào'; else if (q.lid(at) >= 0) prompt = `${k('interact')}  Giữ để lau dấu cân`;
    } else if (f?.fog) {
      const q = f.fog; const n = q.chair(this.player.pos);
      if (n >= 0) prompt = q.clear[n]! <= 0 ? `${k('interact')}  Giữ để lau gương` : n === q.real ? `${k('attack')}  KHÔNG CÓ MẶT, QUẤT!` : 'Có mặt, là khách';
    } else if (f?.kiln) {
      const q = f.kiln; const at = this.player.pos; const n = q.kiln(at);
      if (q.state === 'probe') { if (n >= 0) prompt = `${k('interact')}  Đặt chậu vào lò này`; }
      else if (q.arm) prompt = dist(at, q.kilns[q.real]!) <= KILN_REACH + 0.4 ? `${k('attack')}  QUẤT TAY KHÓI!` : 'Chạy về cửa lò';
      else if (q.carry) { if (n === q.real) prompt = q.heat > HEAT_HIGH - 0.25 ? 'Khoan thêm củi, lửa còn cao' : `${k('interact')}  Thêm củi`; } else if (dist(at, q.wood) <= WOOD_REACH) prompt = `${k('interact')}  Ôm một bó củi`;
    } else if (f?.ladle) {
      const q = f.ladle; const at = this.player.pos; const a = q.aim(at, this.player.yaw);
      if (q.vat(at) && q.water < TOSSES) prompt = `${k('interact')}  Múc nước`;
      else if (q.water && q.hittable && dist(a, q.lead) <= SPLASH) prompt = `${k('attack')}  TẠT NƯỚC!`;
      else if (!q.water) prompt = 'Gáo cạn, chạy tới chum nước';
    }
    else if (f?.head) { if (f.head.state === 'skull' && dist(this.player.pos, f.head.pos) <= SEAL_RANGE) prompt = `${k('capture')}  Dán bùa khắc quỷ`; }
    else if (f?.mirror) { if (f.mirror.state === 'pinned' && dist(this.player.pos, f.mirror.pos) <= NEEDLE_RANGE) prompt = `${k('capture')}  Cắm kim bạc`; }
    else if ((c?.latched ?? 0) > 0) prompt = `${k('capture')}  ${def.enemy === 'huyet-thuy-quy' || def.enemy === 'linh-chi' ? 'Rút chân ra' : 'Giật nó ra'}`;
    else if ((c?.charm ?? 0) > 0 || (this.lure?.charmed ?? 0) > 0) prompt = `${k('capture')}  Cắn đầu lưỡi`;
    else if (f?.phase === 'combat' && c?.cage) prompt = `${k('attack')}  QUẤT VỠ VÁCH!`;
    else if (f?.phase === 'combat' && c?.gale) prompt = c.gale.blowing ? 'QUAY MẶT VÀO GIÓ, bước ngược mũi tên' : 'Gió sắp nổi! Xem chiều mũi tên';
    else if (f?.phase === 'combat' && (c?.stone ?? 0) > 0) prompt = `${k('dodge')}  Lộn người giũ bọ đá`;
    else if (f?.phase === 'combat' && c?.pipe) prompt = 'Giẫm lên miệng cống đang sủi!';
    else if (c?.telegraph?.def.stare) prompt = 'NÓ SẮP CƯỜI! Quay lưng lại';
    else if (c && this.fight!.phase === 'combat' && c.satKhi / c.satKhiMax < CAPTURE_RATIO && !this.stack.length && this.outro < 0) prompt = `${k('capture')}  Thu phục`;
    const none = (key: string): Slot => ({ key, name: 'Trống', empty: true });
    let note = '';
    if (this.mode === 'shop') note = s.night === 0 ? 'Chuẩn bị rồi chọn vụ ở tranh cuộn' : `Tiền ${s.money.toLocaleString('vi-VN')} · cấp ${levelOf(s.tuVi)}`;
    else if (inCase && !f) note = (this.lure?.charmed ?? 0) > 0 ? `Đang bị mê! Nhấn ${k('capture')} cắn đầu lưỡi cho tỉnh` : (this.lure?.level ?? 0) > 0.45 ? 'Mùi hương làm bạn choáng. Lui ra khỏi Phật đường' : (this.watch?.alert ?? 0) > 0 ? 'Có người để ý! Ra khỏi tầm đèn, nấp sau tường' : prog.identified ? def.summon.note : prog.clues.length >= 3 ? 'Mở sổ tay (Tab) để nhận diện' : 'Tìm ít nhất 3 manh mối';
    else if (inCase && f && c && f.phase !== 'won') {
      const ro = f.rooster;
      const { hunt, herd, mirror, blade, souls, head, nails, tide, salt, calls, skin, pack, hair, dice, fish, bow, vigil, ember, shoes, well, wyrm, ink, ladle, feed, bind, trade, ruler, jar, smoke, knots, holes, glass, weigh, fog, kiln, marbles, trail, trunks, roots, wind, tower, ash, roll, grain, spray, bell, unwind, drum, ward, peek, knock, pair, liar, lid, moon, snare, faces, tow, lamp, rite } = f;
      const under = (o: { at: Vec2 } | null, r: number) => !!o && dist(this.player.pos, o.at) <= r;
      const ritual = calls ? ({ jump: 'jump', listen: 'listen', door: 'knock' } as const)[calls.state]
        : skin ? (skin.state === 'tug' ? (skin.jerk === 'calm' ? 'tugPull' as const : 'ease' as const) : ({ wait: 'lurk', reach: 'grab', flee: 'box' } as const)[skin.state])
        : pack ? (pack.state === 'calm' ? 'nose' as const : !pack.left || pack.hounds.some((h) => h.state === 'crouch' || h.state === 'leap') ? 'pepper' as const : 'cage' as const)
        : hair ? (hair.creep !== 'away' ? 'freeze' as const : hair.state === 'ring' ? 'ring' as const : hair.seen[hair.real]! > 0 ? 'cut' as const : 'film' as const)
        : dice ? (dice.sleeve ? 'cheat' as const : dice.state === 'bet' ? 'bet' as const : 'shuffle' as const)
        : fish ? (fish.state === 'beached' ? 'beached' as const : under(fish.wave, WAVE_RADIUS) ? 'wave' as const : fish.tension > 0.75 ? 'slack' as const : fish.leaning(this.player.pos) ? 'reel' as const : 'lean' as const)
        : bow ? (bow.state === 'rest' ? 'bowWait' as const : !bow.clasped ? 'clasp' as const : bow.stance(this.player.pos) === bow.way ? 'bowHold' as const : bow.way === 'lui' ? 'stepBack' as const : 'stepUp' as const)
        : vigil ? (!vigil.nearest ? 'fireWait' as const : vigil.nearest.kind === 'tang' ? 'fireWhite' as const : vigil.jam > 0 ? 'jam' as const : 'fireRed' as const)
        : ember ? (ember.state === 'heart' ? 'powder' as const : ember.mist && dist(this.player.pos, ember.pos) <= MIST_RADIUS ? 'mist' as const : ember.hot && !ember.heating ? 'slice' as const : 'heat' as const)
        : shoes ? (shoes.state === 'lock' ? 'lockStone' as const : shoes.warn > 0 ? 'songSwap' as const : 'heel' as const)
        : well ? (well.at >= 0 ? 'garlicRun' as const : 'rope' as const)
        : wyrm ? (wyrm.state === 'horn' ? 'horn' as const : wyrm.breath === 'calm' ? 'crack' as const : 'shelter' as const)
        : ink ? (ink.active >= 0 ? 'inkTrace' as const : ink.crows.length ? 'crow' as const : 'inkStart' as const)
        : ladle ? (!ladle.water ? 'scoop' as const : ladle.mode === 'warn' || ladle.mode === 'dive' ? 'dive' as const : 'splash' as const)
        : feed ? (feed.gaze !== 'shut' ? 'avert' as const : feed.state === 'jar' ? 'jab' as const : feed.holding ? 'burnBone' as const : 'snatchBone' as const)
        : bind ? (bind.state === 'soul' ? 'freeSoul' as const : bind.jerk ? 'brace' as const : under(bind.blob, SPIT_RADIUS + 0.5) ? 'sideSpit' as const : 'windRope' as const)
        : trade ? (trade.state === 'offer' ? 'offer' as const : trade.call?.kind === 'deal' ? 'dealBack' as const : !trade.call && !trade.away(this.player.pos) ? 'leave' as const : 'haggle' as const)
        : jar ? (jar.state === 'wall' ? (jar.panel(this.player.pos) === jar.real && jar.crawler ? 'hitWall' as const : 'watchWall' as const) : jar.state === 'catch' ? 'roach' as const : 'toCage' as const)
        : smoke ? (smoke.state === 'seal' ? 'unseal' as const : (({ mich: 'smokeHer', smoke: 'smokeHit' } as const)[smoke.faces.filter((q) => q.shown).sort((a, b) => dist(a.at, smoke.center) - dist(b.at, smoke.center))[0]?.kind as 'mich' | 'smoke'] ?? 'smokeWait' as const))
        : knots ? (under(knots.ember, EMBER_RADIUS + 0.3) ? 'emberStep' as const : knots.state === 'show' ? 'knotShow' as const : 'knotUndo' as const)
        : holes ? (holes.shade ? 'shade' as const : ((q) => (!q ? 'holeWatch' as const : q.up ? 'holeHit' as const : 'holeRun' as const))(holes.stirs.find((q) => q.old)))
        : marbles ? (marbles.near(this.player.pos) < 0 ? 'marbleFar' as const : marbles.under(this.player.pos) ? 'bucketDrop' as const : marbles.marble ? 'marbleWait' as const : marbles.heard && dist(marbles.heard, this.player.pos) < 1.5 ? 'marbleQuiet' as const : 'marbleThrow' as const)
        : trail ? (!trail.tread ? 'trailRest' as const : trail.eyes.some((q, n) => !q.broken && trail.open(n) > 0.3 && dist(q.at, this.player.pos) < 2.6) ? 'trailEye' as const : 'trailWalk' as const)
        : trunks ? (trunks.knelt > 0 ? 'trunkKneel' as const : trunks.state === 'corner' ? (trunks.side(this.player.pos) >= FLIP_BEHIND ? 'trunkFlip' as const : 'trunkRound' as const) : trunks.peeking > 0 ? 'trunkLook' as const : trunks.chest(this.player.pos) === trunks.at ? 'trunkAway' as const : 'trunkShut' as const)
        : roots ? (under(roots.leap, DOG_RADIUS + 0.3) ? 'rootDog' as const : roots.grip < 0 ? 'rootGrab' as const : roots.tension > TAUT.high * 0.7 ? 'rootEase' as const : 'rootPull' as const)
        : wind ? (wind.gust ? (wind.shades(this.player.pos) ? 'windShade' as const : 'windLee' as const) : wind.beggar ? 'windPay' as const : 'windWalk' as const)
        : tower ? (tower.carry >= 0 ? (dist(this.player.pos, tower.base) <= BASE_REACH ? 'towerSet' as const : 'towerCarry' as const) : tower.daze <= 0 && dist(this.player.pos, tower.pos) <= LOACH_REACH + 0.6 ? 'towerWhip' as const : 'towerLift' as const)
        : ash ? (under(ash.lunge, LUNGE_RADIUS + 0.2) ? 'ashDodge' as const : ash.ash < ASH_MAX * 0.2 ? 'ashUrn' as const : dist(this.player.pos, ash.pos) > 3.2 ? 'ashFar' as const : 'ashPour' as const)
        : grain ? (under(grain.hands, HANDS_RADIUS + 0.2) ? 'grainHands' as const : grain.sway > 0.6 ? 'grainSway' as const : !grain.ghosts.some((q) => q.state === 'calm') ? 'grainIncense' as const : grain.load ? 'grainCarry' as const : 'grainLoad' as const)
        : spray ? (under(spray.palm, PALM_RADIUS + 0.2) ? 'sprayPalm' as const : spray.pressure < 0.12 ? 'sprayPump' as const : spray.near(this.player.pos) >= 0 ? 'spray' as const : 'spraySeek' as const)
        : bell ? (bell.clouds.some((q) => under(q, q.radius)) ? 'bellCough' as const : bell.wait > 0 ? 'bellWait' as const : bell.bodies.some((q) => !q.stored && under(q, BELL_HEAR)) ? 'bell' as const : 'bellFar' as const)
        : drum ? (drum.state === 'hear' ? 'drumHear' as const : 'drumPlay' as const)
        : ward ? (!ward.dive ? 'wardWatch' as const : dist(this.player.pos, ward.pos) <= 2.1 ? 'wardHit' as const : 'wardMove' as const)
        : peek ? (peek.near(this.player.pos, this.player.yaw) >= 0 ? 'peekSeal' as const : peek.pigs.some((q) => q.up > 0.6) ? 'peekFar' as const : 'peekTurn' as const)
        : pair ? (!pair.near(this.player.pos) ? 'pairFar' as const : pair.lit[0] && pair.lit[1] ? 'pairHit' as const : 'pairWait' as const)
        : liar ? (liar.rest > 0 ? 'liarRest' as const : liar.near(this.player.pos) >= 0 ? 'liarHit' as const : 'liarThink' as const)
        : lid ? (lid.near(this.player.pos) < 0 ? 'lidGo' as const : lid.lids[lid.near(this.player.pos)]!.shut ? 'lidNail' as const : 'lidPress' as const)
        : snare ? (snare.held > 0 ? 'snareWhip' as const : snare.near(this.player.pos) >= 0 ? 'snareSet' as const : snare.snares.some((q) => q.armed > 0) ? 'snareLure' as const : 'snareGo' as const)
        : faces ? (faces.show > 0 ? 'facesShow' as const : faces.open.length ? 'facesPair' as const : 'facesPick' as const)
        : tow ? (tow.aim(this.player.pos) >= 0 ? 'towPop' as const : tow.near(this.player.pos) ? 'towPull' as const : 'towFar' as const)
        : lamp ? (lamp.on(this.player.pos) ? 'lampStab' as const : 'lampSeek' as const)
        : moon ? (moon.mood !== 'bow' ? 'moonStill' as const : moon.near(this.player.pos) >= 0 ? 'moonCut' as const : 'moonGo' as const)
        : knock ? (!knock.call ? 'knockWait' as const : knock.near(this.player.pos) !== knock.call.door ? 'knockGo' as const : knock.rung ? 'knockAnswer' as const : 'knockListen' as const)
        : unwind ? (unwind.girls.some((q) => q.away <= 0 && under(q, 2.2)) ? 'unwindWhip' as const : unwind.active < 0 ? 'unwindFar' as const : unwind.tangled ? 'unwindWrong' as const : 'unwind' as const)
        : roll ? (roll.rush && roll.inRush(roll.jar) ? 'rollRush' as const : roll.state === 'home' ? 'rollHome' as const : 'rollPush' as const)
        : glass ? (glass.cry ? 'glassLower' as const : glass.flying ? 'glassFly' as const : dist(this.player.pos, glass.at) > GLASS_REACH ? 'glassNear' as const : 'glassUp' as const)
        : weigh ? (under(weigh.drop, WEIGHT_RADIUS + 0.2) ? 'weightStep' as const : ({ feed: 'pigFeed', sniff: 'pigWatch', wipe: 'pigWipe' } as const)[weigh.state])
        : fog ? (fog.clear[fog.real]! > 0 ? 'fogHit' as const : fog.chair(this.player.pos) >= 0 && fog.clear[fog.chair(this.player.pos)]! > 0 ? 'fogOther' as const : 'fogWipe' as const)
        : kiln ? (kiln.state === 'probe' ? 'kilnProbe' as const : kiln.arm ? 'kilnArm' as const : kiln.heat > HEAT_HIGH ? 'kilnHot' as const : kiln.heat > HEAT_HIGH - 0.25 ? (kiln.carry ? 'kilnHold' as const : 'kilnWood' as const) : kiln.carry ? 'kilnFeed' as const : 'kilnWood' as const)
        : ruler ? (ruler.state === 'master' ? (ruler.red ? 'strikeRed' as const : 'master' as const) : ruler.puppets.some((q) => dist(q.at, this.player.pos) <= RULER_REACH + 0.6) ? (ruler.red ? 'strikeRed' as const : 'waitRed' as const) : 'puppet' as const)
        : nails ? (under(nails.brick, BRICK_RADIUS) ? 'brick' as const : nails.pour !== null ? 'pour' as const : nails.doll ? 'doll' as const : 'pull' as const)
        : tide ? (under(tide.arm, ARM_RADIUS) ? 'arm' as const : ({ tide: 'prop', lure: 'album', aim: 'sidestep', charge: 'sidestep', down: 'source' } as const)[tide.state])
        : salt ? ({ creep: 'trail', pause: 'trail', rise: 'salt', dry: 'dry' } as const)[salt.state] : blade ? (blade.chop && dist(this.player.pos, blade.chop.at) <= CHOP_RADIUS ? 'chop' as const : blade.mirrors.some((m) => m.shake !== null) ? 'steady' as const : blade.lit < 4 ? 'mirrors' as const : 'aim' as const)
        : souls ? (souls.snatch !== null ? 'snatch' as const : souls.candles.some((x, n) => n >= souls.home && (!x.lit || x.flicker !== null)) ? 'relight' as const : souls.soul.state === 'follow' ? 'lead' as const : 'soul' as const)
        : head ? ({ hover: 'watch', aim: 'block', dash: 'block', down: 'lash', skull: 'seal' } as const)[head.state] : hunt ? ({ move: 'seek', hide: 'ash', caught: 'stab' } as const)[hunt.state] : herd ? (herd.gust !== null ? 'gust' as const : 'herd' as const) : mirror ? ({ crawl: 'mirror', leap: 'raise', pinned: 'needle' } as const)[mirror.state] : ro ? (ro.rooster === 'down' ? 'pick' as const : ro.venom !== null && (ro.rooster === 'pecking' || dist(this.player.pos, ro.front) < VENOM_RADIUS) ? 'take' as const : ro.rooster === 'carried' ? 'place' as const : 'guard' as const) : f.sun ? (f.sun.inSun ? 'inSun' as const : 'sun' as const) : f.ritual ? (f.ritual.nearest(this.player.pos, 'lit', THROW_RANGE) >= 0 ? 'throw' as const : 'light' as const) : null;
      note = fightHint(s, this.caseId, { ratio: c.satKhi / c.satKhiMax, exposed: c.exposed > 0, charmed: c.charm > 0, latched: c.latched > 0, hidden: c.hidden > 0, hush: !!c.telegraph?.def.hush, lost: c.lost > 0, pull: c.pull > 0, mending: c.mending, pounce: !!c.mark, burden: c.burden, front: this.scaled > 0, ...(ENEMIES[def.enemy!].shell ? { plates: c.plates } : {}), webbed: c.webbed(this.player.pos), lane: !!c.lane, spikes: !!c.spike, broods: c.broods.length, ring: !!c.ring, small: c.small > 0, wave: !!c.telegraph?.def.wave, ripple: !!c.ripple, snipped: !!c.lock, debt: c.debt, gold: c.coins.length > 0, claim: !!c.telegraph?.def.collect, hark: !!c.telegraph?.def.hark, trace: !!c.telegraph?.def.trace || !!c.tread, stare: !!c.telegraph?.def.stare, itch: c.itch > 0, gale: !!c.gale, caged: !!c.cage, piped: !!c.pipe, stone: c.stone > 0, coil: !!c.coil, wheel: !!c.wheel, kindle: !!c.kindle, plague: !!c.plague, thread: !!c.thread, drum: !c.drum ? false : c.drum.echo ? 'move' : 'still', snag: !!c.snag || !!c.telegraph?.def.snag, bounce: !!c.bounce, hex: !!c.hex, twin: !!c.twin, tar: !c.tar ? false : dist(this.player.pos, c.tar.at) <= c.tar.r ? 'in' : 'out', wrap: !!c.wrap, bloom: !c.bloom || c.bloom.phase === 'wait' ? false : c.bloom.phase, pills: !!c.pills, viper: !!c.viper, drift: !!c.drift, act: c.act?.kind ?? null, rite: rite?.prompt(this.player.pos) ?? null, dive: !c.dive ? false : c.dive.phase === 'rise' ? 'rise' : 'under', ritual }, k);
    }
    return {
      weapon: { key: k('attack'), name: ROI_LIEU.name },
      hp: [cur.duongKhi, max.duongKhi], mana: [cur.phapLuc, max.phapLuc], mind: [cur.tamTri, max.tamTri],
      enemy: c && inCase ? { name: ENEMIES[def.enemy!].name, he: prog.identified ? HE_LIST.find((h) => h.id === def.he)!.name : 'chưa nhận diện', ratio: c.satKhi / c.satKhiMax, mark: CAPTURE_RATIO, exposed: c.exposed > 0 && f?.phase !== 'ritual' } : null,
      clues: inCase ? `Manh mối ${prog.clues.length}/${def.clues.length}` : '',
      prompt, note,
      relics: s.loadout.relics.map((id, n) => (id ? { key: k(`relic${n + 1}` as 'relic1'), name: RELICS[id].name.split(' ').slice(0, 2).join(' '), cooldown: this.relicCooling(id) } : none(k(`relic${n + 1}` as 'relic1')))),
      bag: { key: k('relicBag'), name: 'Túi tà vật', count: s.relics.length },
      items: s.loadout.items.map((id, n) => (id ? { key: k(`item${n + 1}` as 'item1'), name: ITEMS[id].name, count: s.items[id] } : none(k(`item${n + 1}` as 'item1')))),
      staff: (['staff1', 'staff2', 'staff3'] as const).map((a, n) => {
        const id = this.crew()[n];
        return id ? { key: k(a), name: STAFF[id].name, count: s.staff[id]!, cooldown: (f?.staffCooldown(id) ?? 0) / STAFF[id].cooldown } : none(k(a));
      }),
      talisman: { key: k('talisman'), name: `Bùa ${TALISMANS[this.talisman].name.toLowerCase()}`, count: s.talismans[this.talisman] },
      casting: c?.casting ? 1 - c.casting.left / c.casting.total : f?.phase === 'combat' && (c?.stone ?? 0) > 0 ? c!.stone : !f && inCase ? (this.watch?.alert || this.lure?.level || null) : null,
      ritual: this.outro >= 0 ? null : f?.rite ? `${caseById(this.caseId).name}: còn ${Math.ceil(f.rite.timeLeft)} giây\n${f.rite.status()}` : f?.grain ? `Cho ma đói ăn: còn ${Math.ceil(f.grain.timeLeft)} giây\nĐã no ${f.grain.count}/${STARVED}   Đang gánh ${f.grain.load} phần   Đổ được ${f.grain.lives} lần   ${f.grain.hands ? 'CÓ TAY DƯỚI ĐẤT' : f.grain.sway > 0.6 ? 'GÁNH ĐANG NGHIÊNG' : f.grain.load ? 'Đi bộ cho vững' : 'Hương trước, thóc sau'}` : f?.spray ? `Phun sâu: còn ${Math.ceil(f.spray.timeLeft)} giây\nĐã rụng ${f.spray.kills}/${KILLS_NEED}   Hơi trong bình ${Math.round(f.spray.pressure * 100)}%   Chịu được ${f.spray.lives} cú vả   ${f.spray.palm ? 'BÀN TAY GỖ GIƠ LÊN' : f.spray.aim >= 0 ? 'Đang phun trúng' : 'Tìm hốc sáng'}` : f?.bell ? `Dắt xác về ngăn: còn ${Math.ceil(f.bell.timeLeft)} giây\nĐã về ${f.bell.count}/${BODIES}   Chịu được ${f.bell.lives} hơi ho   ${f.bell.wait > 0 ? 'Đợi dứt tiếng' : 'TỚI NHỊP, RUNG'}` : f?.drum ? `Đánh ngược câu trống: còn ${Math.ceil(f.drum.timeLeft)} giây\nXong ${f.drum.count}/${PHRASES} câu   Sai được ${f.drum.lives} lần   ${f.drum.state === 'hear' ? 'Đang nghe' : `ĐÁNH: còn ${f.drum.phrase.length - f.drum.done} tiếng`}` : f?.ward ? `Canh xác tới gà gáy: còn ${Math.ceil(f.ward.timeLeft)} giây\nChặn được ${f.ward.count}/${WARD_NEED}   Để lọt được ${f.ward.lives} lần   ${f.ward.dive ? 'NÓ ĐANG LAO VỀ' : 'Nó còn lượn'}` : f?.peek ? `Tìm heo khai trí: còn ${Math.ceil(f.peek.timeLeft)} giây\nĐã dán ${f.peek.count}/${GUILTY}   Nhầm được ${f.peek.lives} lần   ${f.peek.pigs.some((q) => q.up > 0.6) ? 'CÓ CON ĐANG NHÌN SAU LƯNG' : 'Quay lưng lại mới thấy'}` : f?.pair ? `Cùng một nhịp: còn ${Math.ceil(f.pair.timeLeft)} giây\nTrúng ${f.pair.count}/${PAIR_NEED} nhịp   Sai được ${f.pair.lives} lần   ${f.pair.lit[0] && f.pair.lit[1] ? 'CẢ HAI CÙNG SÁNG' : f.pair.lit[0] ? 'Chỉ y tá' : f.pair.lit[1] ? 'Chỉ con chó' : 'Đợi nhịp'}` : f?.liar ? `Tìm Số Chín: còn ${Math.ceil(f.liar.timeLeft)} giây   Đúng ${f.liar.count}/${LIAR_ROUNDS}   Sai được ${f.liar.lives} lần\n${f.liar.rest > 0 ? 'Chúng đang đổi chỗ...' : f.liar.said.map((q, i) => `${['Trái', 'Giữa', 'Phải'][i]}: “${speech(q, i)}”`).join('\n')}` : f?.lid ? `Đóng nắp quan tài: còn ${Math.ceil(f.lid.timeLeft)} giây\nYên ${f.lid.count}/${COFFINS_NEED} cỗ   Để bật được ${f.lid.lives} lần   Đang hé ${f.lid.lids.filter((q) => !q.done && !q.shut).length} nắp` : f?.snare ? `Bẫy lão đạo: còn ${Math.ceil(f.snare.timeLeft)} giây\nTrúng ${f.snare.count}/${SNARES_NEED}   Chịu được ${f.snare.lives} lần   Đang căng ${f.snare.snares.filter((q) => q.armed > 0).length} lưới` : f?.faces ? `Đốt từng đôi mặt sáp: còn ${Math.ceil(f.faces.timeLeft)} giây\nCháy ${f.faces.count}/${FACES_NEED} cặp   Sai được ${f.faces.lives} lần${f.faces.open.length ? `   Đang mở: ${FACE_NAMES[f.faces.faces[f.faces.open[0]!]!.kind]}` : ''}` : f?.tow ? `Dắt anh họ ra khỏi mộng: còn ${Math.ceil(f.tow.timeLeft)} giây\nĐi được ${Math.round(f.tow.progress * 100)}%   Để lọt được ${f.tow.lives} quả bóng` : f?.lamp ? `Soi đèn tìm da: còn ${Math.ceil(f.lamp.timeLeft)} giây\nGhim ${f.lamp.count}/${LAMP_NEED} nhát   Hụt được ${f.lamp.lives} nhát   Lửa ${f.lamp.on(this.player.pos) ? 'HÓA XANH' : `cao ${Math.round(f.lamp.heat(this.player.pos) * 100)}%`}` : f?.moon ? `Cắt rễ dưới trăng: còn ${Math.ceil(f.moon.timeLeft)} giây\nĐứt ${f.moon.count}/${MOON_NEED} rễ   Bị thấy được ${f.moon.lives} lần   ${f.moon.mood === 'look' ? 'CHÚNG ĐANG NHÌN' : f.moon.mood === 'warn' ? 'SẮP NGẨNG LÊN' : 'Đang cúi lạy'}` : f?.knock ? `Giữ cửa tới sáng: còn ${Math.ceil(f.knock.timeLeft)} giây\nĐúng ${f.knock.count}/${KNOCKS_NEED} lượt   Sai được ${f.knock.lives} lần   ${f.knock.call ? `ĐÃ GÕ ${f.knock.call.heard} TIẾNG` : 'Im lặng'}` : f?.unwind ? `Gỡ chỉ đỏ: còn ${Math.ceil(f.unwind.timeLeft)} giây\nĐã gỡ ${f.unwind.count}/${STEMS} thân   Chịu được ${f.unwind.lives} lần ôm   ${f.unwind.active < 0 ? 'Tới sát thân chuối' : f.unwind.tangled ? 'NGƯỢC CHIỀU' : `Còn ${(f.unwind.trunks[f.unwind.active]!.left / (Math.PI * 2)).toFixed(1)} vòng`}` : f?.wind ? `Đưa hồn qua cửa: còn ${Math.ceil(f.wind.timeLeft)} giây\nĐường đã đi ${Math.round(f.wind.progress * 100)}%   Còn ${f.wind.threads} sợi chỉ   ${f.wind.gust ? (f.wind.gust.blowing ? (f.wind.open && f.wind.shades(this.player.pos) ? 'ĐANG CHE ĐƯỢC' : 'NẾN ĐANG HỞ GIÓ') : `GIÓ SẮP NỔI ${f.wind.gust.left.toFixed(1)}`) : f.wind.beggar ? 'Ma đói chặn đường' : 'Đường thông'}` : f?.tower ? `Dựng tháp trấn: còn ${Math.ceil(f.tower.timeLeft)} giây\nĐã xếp ${f.tower.count}/${FLOORS} tầng   Chịu được ${f.tower.lives} nhát cắn   ${f.tower.daze > 0 ? `Con chạch choáng ${f.tower.daze.toFixed(1)}` : f.tower.carry >= 0 ? 'Đang bê đá' : 'Con chạch đang đuổi'}` : f?.ash ? `Khép vòng tro: còn ${Math.ceil(f.ash.timeLeft)} giây\nĐã khép ${f.ash.rings}/${RINGS_NEED}   Tro còn ${Math.round((f.ash.ash / ASH_MAX) * 100)}%   Chịu được ${f.ash.lives} lần   ${f.ash.daze > 0 ? 'Nó đang nằm im' : f.ash.lunge ? 'NÓ SẮP CHỒM' : f.ash.line.length ? 'Vệt tro đang nối' : 'Nó đang bò'}` : f?.roll ? `Lăn vại bắt cổ: còn ${Math.ceil(f.roll.timeLeft)} giây\nĐã nuốt ${f.roll.count}/${GU_NEED}   Vại chịu được ${f.roll.cracks} lần nứt   ${f.roll.rush ? 'HỒNG LONG PHÓNG' : f.roll.state === 'home' ? 'Lăn về chân Tố Tố' : 'Vòng sáng là cổ'}` : f?.marbles ? `Úp xô: còn ${Math.ceil(f.marbles.timeLeft)} giây\nĐã úp ${f.marbles.hits}/${BUCKETS_NEED}   Chịu được ${f.marbles.hurts} thước   ${f.marbles.daze > 0 ? 'Ông ta choáng' : f.marbles.under(this.player.pos) ? 'ĐÚNG DƯỚI XÔ' : f.marbles.heard ? 'Ông ta đang lần tới tiếng động' : 'Ông ta đang nghe'}` : f?.trail ? `Dắt dấu chân máu: còn ${Math.ceil(f.trail.timeLeft)} giây\nĐã vỡ ${f.trail.broken}/${f.trail.eyes.length} trận nhãn   Chịu được ${f.trail.hurts} lần   ${f.trail.tread ? 'Dấu chân đang theo' : 'Dấu chân đang nghỉ'}` : f?.trunks ? `Khóa rương hí phục: còn ${Math.ceil(f.trunks.timeLeft)} giây\n${f.trunks.state === 'corner' ? `Nó cùng đường   ${f.trunks.side(this.player.pos) >= FLIP_BEHIND ? 'ĐANG Ở SAU GÁY' : 'Đang ở trước mặt nó'}` : `Đã khóa ${f.trunks.count}/${f.trunks.chests.length - 1}   Chịu được ${f.trunks.bites} lần kẹp   ${f.trunks.peeking > 0 ? 'NẮP ĐANG HÉ' : f.trunks.hop ? 'Nó đang nhảy' : 'Nó nằm im'}`}` : f?.roots ? `Nhổ rễ dưa: còn ${Math.ceil(f.roots.timeLeft)} giây\nĐã lên ${f.roots.count}/${ROOTS_NEED}   Chịu được ${f.roots.cries} tiếng khóc   ${f.roots.grip >= 0 ? `Rễ này ${Math.round((f.roots.out[f.roots.grip]! / ROOT_LEN) * 100)}%   Dây căng ${Math.round((f.roots.tension / TAUT.high) * 100)}%` : 'Chưa nắm dây'}` : f?.glass ? `Soi gương: còn ${Math.ceil(f.glass.timeLeft)} giây\nĐã tan ${BATS - f.glass.bats}/${BATS} con dơi   Gương chịu được ${f.glass.cracks} tiếng gào   ${f.glass.cry ? `SẮP GÀO ${f.glass.cry.left.toFixed(1)}` : f.glass.flying ? 'Nó đang bay' : f.glass.raised && f.glass.catches(this.player.pos, this.player.yaw) ? 'ĐANG SOI TRÚNG' : 'Giơ gương'}` : f?.weigh ? `Lau dấu cân: còn ${Math.ceil(f.weigh.timeLeft)} giây\nĐã sạch ${f.weigh.wiped}/${LIDS_NEED}   Nhầm được ${f.weigh.wrongs} lần   ${({ feed: 'Hoa Tỷ đợi táo', sniff: 'Hoa Tỷ đang ngửi', wipe: 'Lau nắp thật' } as const)[f.weigh.state]}` : f?.fog ? `Tìm người không mặt: còn ${Math.ceil(f.fog.timeLeft)} giây\nĐã bóc ${f.fog.caught}/${CATCHES} mặt   Nhầm được ${f.fog.wrongs} lần   Đổi ghế sau ${Math.ceil(f.fog.stay)}` : f?.kiln ? `Nung lại lò cũ: còn ${Math.ceil(f.kiln.timeLeft)} giây\n${f.kiln.state === 'probe' ? `Chậu run ${Math.round(f.kiln.tremble(this.player.pos) * 100)}%   Đặt nhầm được ${f.kiln.colds} lần` : `Oán khí cháy ${Math.min(100, Math.round((f.kiln.burn / BURN_NEED) * 100))}%   Lửa ${Math.round(f.kiln.heat * 100)}   ${f.kiln.heat > HEAT_HIGH ? 'QUÁ GIÀ' : f.kiln.heat < HEAT_LOW ? 'QUÁ YẾU' : 'Vừa lửa'}`}` : f?.jar ? `Bắt gián sống: còn ${Math.ceil(f.jar.timeLeft)} giây\n${f.jar.state === 'wall' ? `Đã gõ ${f.jar.knocks}/${KNOCKS}   Gõ nhầm được ${f.jar.stings} lần` : f.jar.state === 'cage' ? 'Đủ bốn con, đem cho gà' : `Trong lọ ${f.jar.jarred}/${ROACHES}   Để lọt được ${f.jar.escapes} con`}` : f?.smoke ? `Giữ nén hương: còn ${Math.ceil(f.smoke.timeLeft)} giây\n${f.smoke.state === 'seal' ? 'Khói đã tan, gỡ lá bùa' : `Đã tan ${f.smoke.cut}/${FACES}   Hương chịu được ${f.smoke.burns}/${BURNS}   Nhầm được ${f.smoke.wrongs} lần`}` : f?.knots ? `Gỡ chỉ đỏ: còn ${Math.ceil(f.knots.timeLeft)} giây\nLượt ${Math.min(ROUNDS.length, f.knots.round + 1)}/${ROUNDS.length}   ${f.knots.state === 'show' ? `Bà ta buộc ${f.knots.shown}/${f.knots.knots.length}` : `Đã gỡ ${f.knots.undone}/${f.knots.knots.length}`}   Sai được ${f.knots.snarls} lần` : f?.holes ? `Hun khói hang chuột: còn ${Math.ceil(f.holes.timeLeft)} giây\n${f.holes.shade ? `Cái bóng còn ${f.holes.shadeHits} nhát, cách đèn ${dist(f.holes.shade, f.holes.beg).toFixed(1)} m` : `Đã sập ${f.holes.caved.size}/${CAVES}   Lỡ được ${f.holes.slips} lần`}` : f?.feed ? `Giật xương: còn ${Math.ceil(f.feed.timeLeft)} giây\n${f.feed.state === 'jar' ? `Bình nứt ${f.feed.jabs}/${JAR_HITS}` : `Đã đốt ${f.feed.burnt}/${BONES}   Nàng đã lắp ${f.feed.fed}/${FED_MAX}`}   ${f.feed.gaze === 'shut' ? 'Mắt nhắm' : f.feed.gaze === 'warn' ? `SẮP MỞ MẮT ${f.feed.gazeLeft.toFixed(1)}` : 'ĐANG NHÌN'}` : f?.bind ? `Trói bằng sợi dây gai: còn ${Math.ceil(f.bind.timeLeft)} giây\n${f.bind.state === 'soul' ? 'Đã trói chặt' : `Vòng ${Math.min(BIND_NEED, f.bind.loops).toFixed(1)}/${BIND_NEED}   ${f.bind.jerk ? `NÓ GIẬT ${f.bind.jerk.left.toFixed(1)}` : f.bind.blob ? `Tơ rơi sau ${Math.min(SPIT_WARN, f.bind.blob.left).toFixed(1)}` : f.bind.taut(this.player.pos) ? 'Dây căng' : 'DÂY CHÙNG'}`}` : f?.trade ? `Mặc cả: còn ${Math.ceil(f.trade.timeLeft)} giây\nĐã chốt ${f.trade.deals}/${DEALS}   Hớ ${f.trade.slips}/${SLIPS}   ${f.trade.state === 'offer' ? 'Đặt giá lên bệ' : f.trade.call?.kind === 'deal' ? `NÓ GẬT! ${f.trade.call.left.toFixed(1)}` : f.trade.call ? 'Ộp...' : f.trade.away(this.player.pos) ? 'Chờ nó gọi' : 'Đi xa thêm'}` : f?.ruler ? `Phá yếm thắng: còn ${Math.ceil(f.ruler.timeLeft)} giây\n${f.ruler.state === 'master' ? `Rối cái nứt ${f.ruler.hits}/${MASTER_HITS}` : `Rối vỡ ${f.ruler.broken}/${PUPPETS}   Lâm Thần ${f.ruler.cuts}/${WARD_CUTS}`}   Tay ${f.ruler.pricks}/${PRICKS}   ${f.ruler.red ? 'CUNG ĐỎ' : 'cung đen'} ${f.ruler.left.toFixed(1)}` : f?.wyrm ? `Bịt khe long khí: còn ${Math.ceil(f.wyrm.timeLeft)} giây\n${f.wyrm.state === 'horn' ? `Sừng nứt ${f.wyrm.hits}/${HORN_HITS}` : `Đã kín ${f.wyrm.count}/${SEAL_NEED}   ${f.wyrm.breath === 'calm' ? `Nó thở ra, còn ${f.wyrm.breathLeft.toFixed(1)}` : f.wyrm.breath === 'warn' ? `SẮP HÍT ${f.wyrm.breathLeft.toFixed(1)}` : 'ĐANG HÍT'}${f.wyrm.sealing >= 0 ? `   Đang bịt ${Math.round(f.wyrm.work[f.wyrm.sealing]! * 100)}%` : ''}`}` : f?.ink ? `Vẽ lại nét mực: còn ${Math.ceil(f.ink.timeLeft)} giây\nĐã liền ${f.ink.count}/${f.ink.strokes.length}${f.ink.active >= 0 ? `   Đang vẽ ${Math.round((f.ink.drawn[f.ink.active]! / f.ink.length[f.ink.active]!) * 100)}%` : ''}${f.ink.crows.length ? `   Quạ đang mổ: ${f.ink.crows.length}` : ''}` : f?.ladle ? `Tạt nước: còn ${Math.ceil(f.ladle.timeLeft)} giây\nTrúng ${f.ladle.wet}/${WET_NEED}   Gáo còn ${f.ladle.water}/${TOSSES}   Lão Căn ${f.ladle.bites}/${BITES}` : f?.ember ? `Đốt tim linh chi: còn ${Math.ceil(f.ember.timeLeft)} giây\nTim ${f.ember.count}/${HEARTS}   ${f.ember.state === 'heart' ? `TIM HỞ ${f.ember.open.toFixed(1)}` : `Lớp thịt ${f.ember.layers}/${LAYERS}`}   Dao nóng ${Math.round(f.ember.heat * 100)}%${f.ember.hot ? '' : ' (nguội)'}` : f?.shoes ? `Cắt giày: còn ${Math.ceil(f.shoes.timeLeft)} giây\n${f.shoes.state === 'lock' ? `Đá khóa nứt ${f.shoes.hits}/${LOCK_HITS}` : f.shoes.shoes.map((q, n) => `Chiếc ${n ? 'phải' : 'trái'} ${q.cuts}/${CUTS_EACH}${q.cuts >= CUTS_EACH ? ' xong' : n === f.shoes!.singing ? ' ĐANG HÁT' : ''}`).join('   ')}` : f?.well ? `Kéo lọ phong hồn: còn ${Math.ceil(f.well.timeLeft)} giây\nĐã lên ${Math.round(f.well.depth * 100)}%${f.well.at >= 0 ? `   ${this.house!.well!.names[f.well.at]}: dây bị cắt sau ${Math.max(0, f.well.left).toFixed(1)}` : ''}` : f?.bow ? `Lạy ngược: còn ${Math.ceil(f.bow.timeLeft)} giây\nĐã qua ${f.bow.count}/${BOWS} lạy${f.bow.state === 'beat' ? `   Mõ gõ sau ${f.bow.left.toFixed(1)}   ${f.bow.clasped ? 'Đã chắp tay' : 'Chưa chắp tay'}` : ''}` : f?.vigil ? `Giữ cửa: còn ${Math.ceil(f.vigil.timeLeft)} giây nữa thì trời sáng\nNgười giữ cửa ${f.vigil.guards}/${GUARDS}   ${f.vigil.jam > 0 ? `Ô sập, chờ ${f.vigil.jam.toFixed(1)}` : `Ô nóng ${Math.round(f.vigil.heat * 100)}%`}` : f?.nails ? `Khóa hồn đinh: còn ${Math.ceil(f.nails.timeLeft)} giây\nĐã khóa ${f.nails.sealed}/3${f.nails.pull > 0 ? `   Đang nhổ ${Math.round(f.nails.pull * 100)}%` : f.nails.pour !== null ? `   Rót nước: ${f.nails.pour.toFixed(1)}` : ''}` : f?.tide ? `Trấn nước máu: còn ${Math.ceil(f.tide.timeLeft)} giây   Mực nước ${Math.round(f.tide.level * 100)}%\nĐá trấn ${f.tide.standing}/4   Trúng nguồn ${f.tide.hits}/${FACE_HITS}${f.tide.propping !== null ? `   Đang dựng ${Math.round(f.tide.prop * 100)}%` : ''}` : f?.salt ? `Muối rắc lươn: còn ${Math.ceil(f.salt.timeLeft)} giây\nMuối ${f.salt.salts}/${SALT_NEED}   Lồng bị húc ${f.salt.broken}/${CAGES_LOST}` : f?.calls ? `Đừng mở cửa: còn ${Math.ceil(f.calls.timeLeft)} giây\nTrúng máy ${f.calls.hits}/${STRIKES}${f.calls.state === 'door' ? `   Đã nghe ${f.calls.heard}/3 tiếng gõ` : f.calls.state === 'listen' ? `   Nó gọi sau ${Math.ceil(f.calls.ring)} giây` : ''}` : f?.skin ? `Kéo da: còn ${Math.ceil(f.skin.timeLeft)} giây   Mã lão Tam bị quấn ${f.skin.hurt}/${VICTIM_HITS}\nĐã rút ${f.skin.torn}/${PULLS}${f.skin.state === 'tug' ? `   Kéo ${Math.round(f.skin.pull * 100)}%   Căng ${Math.round(f.skin.strain * 100)}%` : ''}` : f?.pack ? `Phá trại chó: còn ${Math.ceil(f.pack.timeLeft)} giây\n${f.pack.left ? `Lồng đã mở ${4 - f.pack.left}/4${f.pack.opening !== null ? `   Đang mở ${Math.round(f.pack.open * 100)}%` : ''}` : `Trúng mũi ${f.pack.hits}/${NOSE_HITS}   Còi ${f.pack.state === 'calm' ? 'nổi' : 'tắt'} sau ${Math.ceil(f.pack.phase)} giây`}` : f?.hair ? `Tìm sợi tóc sống: còn ${Math.ceil(f.hair.timeLeft)} giây\nĐã cắt ${f.hair.cuts}/${CUTS}${f.hair.giving !== null ? `   Đeo nhẫn ${Math.round(f.hair.giving * 100)}%` : f.hair.state === 'ring' ? `   Kén khép sau ${Math.ceil(f.hair.openLeft)} giây` : f.hair.film > 0 ? '   Đèn đang sạc' : '   Máy ảnh sẵn sàng'}` : f?.dice ? `Ván ${f.dice.round}: còn ${Math.ceil(f.dice.timeLeft)} giây\nThắng ${f.dice.chips}/${CHIPS}${f.dice.state === 'bet' ? `   Đặt trong ${Math.ceil(f.dice.left)} giây` : ''}` : f?.fish ? `Kéo ngư yêu: còn ${Math.ceil(f.fish.timeLeft)} giây   Trúng ${f.fish.hits}/${FISH_HITS}\n${f.fish.state === 'beached' ? `Nó nằm trên bờ ${Math.ceil(f.fish.ground)} giây nữa` : `Dây còn ${Math.max(0, f.fish.far).toFixed(1)} m   Căng ${Math.round(f.fish.tension * 100)}%`}` : f?.blade ? `Bốn gương hắt nắng: còn ${Math.ceil(f.blade.timeLeft)} giây\nGương trúng đao ${f.blade.lit}/4   Sát khí tan ${Math.round(f.blade.progress * 100)}%` : f?.souls ? `Đưa hồn về xác: còn ${Math.ceil(f.souls.timeLeft)} giây\nĐã về ${f.souls.home}/${f.souls.candles.length}` : f?.head ? `Chặn cái đầu: còn ${Math.ceil(f.head.timeLeft)} giây\nKhói đen tan ${Math.round(f.head.smoke * 100)}%` : f?.hunt ? `Săn rắn con: còn ${Math.ceil(f.hunt.timeLeft)} giây\nĐã đâm ${f.hunt.stabs}/${STABS}` : f?.herd ? `Khâu hồn vào hũ: còn ${Math.ceil(f.herd.timeLeft)} giây\nĐã vào hũ ${f.herd.caught}/${SOULS}` : f?.mirror ? `Ba kim bạc: còn ${Math.ceil(f.mirror.timeLeft)} giây\nĐã cắm ${f.mirror.needles}/${NEEDLES}` : f?.rooster ? `Nghi thức thả gà: còn ${Math.ceil(f.rooster.timeLeft)} giây\nTượng nứt ${Math.round(f.rooster.crack * 100)}%${f.rooster.cat ? '   Mèo đen đã tới' : ''}` : f?.sun ? `Nghi thức phơi nắng: còn ${Math.ceil(f.sun.timeLeft)} giây\nĐất mộ khô ${Math.round((f.sun.progress / SUN_NEED) * 100)}%` : f?.ritual ? lampText(f.ritual.lamps, f.ritual.timeLeft) : null,
      backlash: c?.backlash ?? 0,
    };
  }
}
