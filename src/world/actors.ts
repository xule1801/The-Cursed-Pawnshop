import * as THREE from 'three';
import { arm, fabric, footwear, hand, leg, lantern, loft, pivot, whip, type Whip } from './body';
import { createCrow, taperTube, v3 } from './animals';
import { createHead, curve } from './head';
import { disposeTree } from './kit';
import { canvasTexture, glow, silhouette } from './textures';

export type ActorState = 'idle' | 'walk' | 'run' | 'dodge' | 'attack' | 'cast' | 'down' | 'guard' | 'tied';
export interface Actor {
  object: THREE.Group;
  animate(dt: number, s: { speed: number; state: ActorState }): void;
  /** Mắt trắng dã khi bị mê. */
  setCharmed?(on: boolean): void;
  dispose(): void;
}
export type Outfit = 'luc-phi' | 'ta-dao' | 'ho-tu' | 'dan-lang' | 'lao-trieu'
  | 'luu-phu-quy' | 'to-lap-quoc' | 'lao-truong' | 'duong-dai-su'
  | 'to-minh-hien' | 'lo-lo' | 'ong-ao-den'
  | 'ba-chu-dao' | 'lao-nong' | 'van-xuan-huy' | 'bao-ve' | 'linh-linh'
  | 'tran-kim-phat' | 'a-long' | 'cuong-tu' | 'vu-tran-sinh' | 'hoa-tong' | 'hong-ty'
  | 'phan-lam-khai' | 'luong-ca' | 'ma-lao-tam' | 'tuong-hao' | 'kinh-kiem'
  | 'hai-dao' | 'kho-dang' | 'doan-linh-nguyet' | 'gia-ban-tien' | 'cuu-ho'
  | 'trieu-phuong-xuan' | 'duong-thi-nu' | 'em-gai-cam' | 'tu-bac' | 'thiet-thinh-lan' | 'ba-cu'
  | 'dong-than-ba' | 'tieu-luc' | 'quan-chu' | 'ho-tu-anh' | 'huu-lai' | 'hoang-lao-tu' | 'quet-rac'
  | 'ha-van-tung' | 'chu-tan' | 'ong-vu' | 'hoang-mao' | 'chi-hoang-mao' | 'tho-xam' | 'truong-son' | 'lao-can' | 'me-ho-tu'
  | 'dai-xoa' | 'mac-dai-su' | 'truong-mac-lan' | 'lao-chu' | 'lai-tien-sinh' | 'ba-lai' | 'lam-than' | 'ba-lam' | 'luu-kiet' | 'lam-han'
  | 'lao-quan' | 'tieu-quan' | 'lao-dich' | 'tieu-dich' | 'vuong-phong' | 'ton-mach' | 'nhi-dan' | 'ho-tu-cuoi'
  | 'la-hung-phat' | 'huong-dai-su' | 'cat-tue-van' | 'kim-hoa-tham' | 'ma-vinh-minh' | 'tho-cao' | 'dai-tru' | 'lao-gom'
  | 'quach-ngoc' | 'di-luong' | 'lam-thi-thi' | 'lieu-sung-minh' | 'lieu-nai-nai' | 'quach-nhi-thuan'
  | 'nguoi-chong' | 'xuan-yen' | 'so-mong-ly' | 'y-mi' | 'dao-dien-truong' | 'quan-ly' | 'cao-tu-hai' | 'on-nhu-ngoc' | 'mieu-que-hoa' | 'mieu-to-to' | 'kim-hoa-ba-ba'
  | 'bach-tam-thai-nai' | 'tieu-van' | 'vo-dai-ca' | 'ngo-hac' | 'uong-tu-thong' | 'thay-uong' | 'toc-vang'
  | 'so-bon' | 'lam-bac-si' | 'co-chi-vien-that' | 'ha-gia-vi' | 'tinh-khong'
  | 'dinh-chi-vien' | 'ma-dai-ca' | 'luu-khai-vinh' | 'uong-duc-phat' | 'trieu-huong-can' | 'dinh-bao-nguyen'
  | 'phuong-giai-han' | 'thuong-quan' | 'dong-cot' | 'loi-dai' | 'loi-nhi' | 'truong-thai-hu' | 'chu-thu-chinh' | 'bao-tu-than' | 'dai-dinh' | 'nhi-dieu' | 'tay-trong'
  | 'trinh-vinh-hung' | 'qua-giang-long' | 'thuy-thuong-phieu' | 'quan-ly-su' | 'kinh-kiem-vay' | 'tham-nguyet' | 'chung-tieu-tinh'
  | 'truong-tan-tai' | 'bao-ve-truong' | 'te-lao' | 'phuong-cuong' | 'ong-nhat-dien-thoai' | 'nguoi-dan-ba-dien' | 'lac-tieu-tu' | 'tieu-thach-dau' | 'nguoi-thue-nha' | 'quan-gia-chu' | 'nguoi-hau-cam' | 'nguu-lao-ban' | 'truong-sieu' | 'tran-tu-hao' | 'yeu-ke' | 'trieu-duc-tru'
  | 'dong-tu' | 'le-hoai-duong' | 'dieu-duong' | 'tieu-ninh'
  | 'thiet-kieu-son' | 'chu-tu-quan' | 'do-su-phu' | 'do-dai-tau' | 'mat-ro' | 'co-chi-vien';

function put(parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const mesh = new THREE.Mesh(g, m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
const approach = (cur: number, to: number, k: number) => cur + (to - cur) * Math.min(1, k);
/** Nếp vải đổ dọc, sâu dần về gấu. */
const drape = (n: number, depth: number, top: number, bottom: number) => (a: number, y: number) => {
  const k = Math.min(1, Math.max(0, (top - y) / (top - bottom)));
  return depth * k * (Math.sin(a * n + Math.sin(y * 7) * 0.5) + 0.45 * Math.sin(a * (n * 2 - 3) + 1.7));
};

// y, nửa ngang, nửa dày, lệch z
const JACKET = [
  [-0.17, 0.202, 0.146, 0], [-0.10, 0.193, 0.139, 0], [0.00, 0.170, 0.121, 0], [0.08, 0.163, 0.115, 0.002], [0.20, 0.179, 0.124, 0.004], [0.32, 0.196, 0.127, 0.002],
  [0.39, 0.201, 0.114, -0.004], [0.440, 0.188, 0.099, -0.008], [0.467, 0.152, 0.083, -0.012], [0.488, 0.098, 0.071, -0.012], [0.505, 0.064, 0.062, -0.010],
];

/** Bụng phệ của Lưu Phú Quý. */
const FAT = JACKET.map(([y, rx, rz, dz]) => {
  const k = Math.exp(-(((y! - 0.03) / 0.17) ** 2));
  return [y!, rx! + 0.030 * k, rz! + 0.050 * k, dz! + 0.030 * k];
});

const COATS = {
  'luc-phi': [0x3a4560, 0x171a22, 0x35322e], 'ho-tu': [0x5e3b22, 0x1b120c, 0x27303b],
  'dan-lang': [0x3b3f3c, 0x1c1e1c, 0x2b2620], 'lao-trieu': [0x1d1c1c, 0x0e0d0d, 0x2a2622],
  'luu-phu-quy': [0x6e1f22, 0xb08a3e, 0x1e1b1c], 'to-lap-quoc': [0x23262e, 0x0c0d10, 0x1a1c22],
  'lao-truong': [0x3c4038, 0x15171a, 0x1b1c1e], 'duong-dai-su': [0xb3913f, 0x4a2c12, 0x5a4520],
  'to-minh-hien': [0x8d9aa8, 0x5d6a7a, 0x7c8896], 'ong-ao-den': [0x14131a, 0x2a1014, 0x0e0d11],
  'lao-nong': [0x4a4a3c, 0x23211a, 0x2c2a22], 'van-xuan-huy': [0x4a4038, 0x8a6a3a, 0x201d1c], 'bao-ve': [0x26354a, 0x10161f, 0x161b26],
  'tran-kim-phat': [0x1e3a34, 0xb08a3e, 0x17161a], 'a-long': [0x15171b, 0x08090b, 0x121316], 'cuong-tu': [0x5a5240, 0x2c2620, 0x2b2f38],
  'vu-tran-sinh': [0x56606a, 0x2a3038, 0x24262c], 'hoa-tong': [0x5a2440, 0x2a1018, 0x1c181c],
  'phan-lam-khai': [0x6c7a88, 0x39424e, 0x2a2d34], 'luong-ca': [0x544a3a, 0x2a241b, 0x24262a], 'ma-lao-tam': [0x34403c, 0x8a6a3a, 0x1d1c1c],
  'tuong-hao': [0x1c2436, 0xb08a3e, 0x14151a], 'kinh-kiem': [0xd6d3c8, 0x9a9688, 0xc4c1b6],
  'hai-dao': [0x7d8c96, 0x4c5a64, 0x3a444e], 'kho-dang': [0x9a6a28, 0x5a3412, 0x7a5220], 'gia-ban-tien': [0x4e4a40, 0x26231d, 0x2c2a26], 'cuu-ho': [0xb0481c, 0xc8b89a, 0x1e2a38], 'tu-bac': [0x46525f, 0x20262e, 0x22262d],
  'tieu-luc': [0x7b8288, 0x4a5056, 0x565c62], 'quan-chu': [0x7f9a98, 0x26363a, 0x9aa29e], 'huu-lai': [0x5b6b4e, 0x2e3428, 0x33302a],
  'hoang-lao-tu': [0x584238, 0x241a16, 0x2a2624], 'quet-rac': [0x23262a, 0x101214, 0x1b1c1e],
  'ha-van-tung': [0x3a3044, 0xa88a4a, 0x201e26], 'chu-tan': [0x2c3a34, 0x151c1a, 0x1c2422], 'ong-vu': [0x5a5140, 0x2a2620, 0x3a342a],
  'hoang-mao': [0xb84a24, 0x20242c, 0x2c3a52], 'tho-xam': [0x232228, 0x6a1a16, 0x18181c], 'truong-son': [0x46586a, 0x222a34, 0x24262c], 'lao-can': [0x4c5a62, 0x262c30, 0x34302a],
  'dai-xoa': [0x565f46, 0x3a4228, 0x4a4438], 'mac-dai-su': [0x5c4632, 0x2a1c12, 0x2e2822], 'truong-mac-lan': [0x4a6a8a, 0x1c2a3c, 0x3a4a5c], 'lao-chu': [0x40464a, 0x1a1e20, 0x24282a],
  'lao-quan': [0x5a5a4a, 0x2c2a22, 0x2e2a26], 'tieu-quan': [0x3e566a, 0x1e2a36, 0x23262e], 'lao-dich': [0x4a2630, 0xb08a3e, 0x1e1a1c], 'vuong-phong': [0x30343c, 0x8a2a20, 0x1a1c22],
  'la-hung-phat': [0x3a4450, 0x8a7a50, 0x22242a], 'huong-dai-su': [0x6a5a3a, 0x2a2014, 0x2e281e], 'ma-vinh-minh': [0x7a7468, 0xa83a2a, 0x2a2622], 'tho-cao': [0xa8a498, 0x3a3a3a, 0x24262a], 'dai-tru': [0x5a4a34, 0x2a2a24, 0x343830], 'lao-gom': [0x4e463c, 0x26201a, 0x2c2822],
  'nguoi-chong': [0x2e4048, 0x141c20, 0x1c2428], 'dao-dien-truong': [0x5a5436, 0x1a1a1c, 0x2c2c30], 'quan-ly': [0x3a1c22, 0xa8a094, 0x18161a], 'cao-tu-hai': [0x22262e, 0x9a948a, 0x1a1c22], 'on-nhu-ngoc': [0x8a9a94, 0x3e544c, 0x3a4440],
  'tieu-van': [0x4a5a34, 0x8a7a48, 0x2e3426], 'vo-dai-ca': [0x5c4630, 0x2a2018, 0x33302a], 'ngo-hac': [0x24262e, 0x8a2a24, 0x1a1b22], 'uong-tu-thong': [0x9aa6b4, 0xe0dcd0, 0x2c3440], 'thay-uong': [0x6a6456, 0xc8c0ae, 0x2e2c2a],
  'so-bon': [0x8a9cb0, 0xc4ccd0, 0x6a7c94], 'lam-bac-si': [0xdcdfda, 0x6a7a84, 0x7c8c9c], 'co-chi-vien-that': [0xd0ccbc, 0x9a9484, 0x8aa4b4], 'ha-gia-vi': [0x2c3038, 0xd4d0c4, 0x22242a], 'tinh-khong': [0xa87834, 0x5a3412, 0x7a5220],
  'dinh-chi-vien': [0x8a8070, 0xe0dccc, 0x3a362e], 'ma-dai-ca': [0x4a4438, 0x2a261e, 0x2c2e30], 'luu-khai-vinh': [0x4a1830, 0xc0a060, 0x141218], 'uong-duc-phat': [0x4a5238, 0x2c2c22, 0x3a382c], 'dinh-bao-nguyen': [0x2a2c34, 0xb8b4a8, 0x1e2026],
  'thuong-quan': [0x3c2c4c, 0xb89848, 0x1c1824], 'dong-cot': [0x6a5c48, 0x8a2018, 0x3a3228], 'loi-dai': [0x7a5c38, 0xa8884c, 0x3c3020], 'loi-nhi': [0x5c6448, 0x9a7c48, 0x34301f], 'truong-thai-hu': [0x34506a, 0xd0c8b0, 0x202c3a], 'chu-thu-chinh': [0x2c3034, 0x6a6a6c, 0x1a1c20], 'bao-tu-than': [0x50606c, 0xc8ccd0, 0x2c3038], 'dai-dinh': [0x1c1c22, 0xa83038, 0x22242c], 'nhi-dieu': [0x6a3830, 0xd0c0a0, 0x2c3040], 'tay-trong': [0x3c5a4c, 0xc0b080, 0x25282c],
  'truong-tan-tai': [0x4a4038, 0xb8b0a0, 0x25221f], 'bao-ve-truong': [0x34485c, 0x8a94a0, 0x1c222c], 'te-lao': [0x2c2a34, 0x8a7444, 0x1c1a20], 'phuong-cuong': [0x4c4a30, 0x26241a, 0x24262a], 'ong-nhat-dien-thoai': [0x504a40, 0x2c2822, 0x2a2824], 'tieu-thach-dau': [0x8a4a34, 0xb0a080, 0x34405a], 'nguoi-thue-nha': [0x6c747c, 0xb0b0ac, 0x2c303a], 'quan-gia-chu': [0x26242c, 0x6c5c3c, 0x1a181c], 'nguoi-hau-cam': [0x54545c, 0x34343c, 0x28282e], 'nguu-lao-ban': [0x5a4028, 0x8c7048, 0x2c2620], 'truong-sieu': [0x3c5444, 0x8a8468, 0x2c2e34], 'tran-tu-hao': [0x38506c, 0xc0c0bc, 0x22252c], 'yeu-ke': [0x8c5a1c, 0x281c24, 0x1c1a22], 'trieu-duc-tru': [0x46503c, 0x6c6450, 0x2c2c26],
  'trinh-vinh-hung': [0x4c5866, 0xa8aeb4, 0x23262c], 'qua-giang-long': [0x3c4a3c, 0x8a7a50, 0x22261f], 'thuy-thuong-phieu': [0x6a6250, 0x3c382c, 0x2c2a24], 'quan-ly-su': [0x8a8c94, 0x2c3c68, 0x1c1e26], 'kinh-kiem-vay': [0x9a2830, 0xc89c48, 0x5a161e],
  'dong-tu': [0x8a9a5a, 0x3a2c1a, 0x5a5a3a], 'le-hoai-duong': [0x3a4454, 0xd8d2c0, 0x2a2c32], 'dieu-duong': [0xc8b8c4, 0x8a7a90, 0x5a5468], 'tieu-ninh': [0x2e4870, 0x1c2434, 0x1c222e],
  'thiet-kieu-son': [0x3a2620, 0x8a2a1c, 0x1c1a1c], 'chu-tu-quan': [0x3c4a34, 0xb0a890, 0x2a2824], 'do-su-phu': [0x5a5a5c, 0x3a3634, 0x26262a], 'mat-ro': [0x6a6a44, 0x3a2c1c, 0x34343a], 'co-chi-vien': [0xd4d8d6, 0x7a9ab0, 0x8aa4b4],
  'lieu-sung-minh': [0x2c3038, 0x8a7a5a, 0x1c1e24], 'quach-nhi-thuan': [0x5c6a4a, 0x2a2e22, 0x34332c],
  'nhi-dan': [0x6a5a2c, 0x2e2616, 0x2a2e30], 'ho-tu-cuoi': [0xa81810, 0xd8a838, 0x7a100c],
  'lai-tien-sinh': [0x8a6a3c, 0x4a2c14, 0x3c3024], 'lam-than': [0x2a3444, 0x10151c, 0x1a1e26], 'luu-kiet': [0x3c2a3c, 0x140e14, 0x1c181e], 'lam-han': [0x5a7284, 0x2a3844, 0x2a2e36],
} as const;

function dressCoat(who: keyof typeof COATS, body: THREE.Object3D, torso: THREE.Object3D, skin: THREE.Material) {
  const [a, b, c] = COATS[who];
  const cut: readonly (readonly number[])[] = who === 'luu-phu-quy' || who === 'tran-kim-phat' || who === 'hoa-tong' || who === 'tuong-hao' ? FAT : JACKET;
  const coat = fabric(a);
  if (who === 'so-bon') { coat.map = pajamaStripes(); coat.color.setHex(0xffffff); }
  const trim = fabric(b);
  const trousers = fabric(c);
  if (coat.map && who === 'so-bon') { trousers.map = coat.map; trousers.color.setHex(0xe8eef4); }
  // Áo khoác cổ tàu, vạt dài qua hông
  put(torso, loft(cut, {
    rows: 60, seg: 64, square: 2.35,
    fold: (q, y) => drape(7, 0.004, 0.0, -0.17)(q, y) + 0.0022 * Math.sin(y * 85 + Math.sin(q * 2) * 2) * Math.exp(-(((y - 0.03) / 0.07) ** 2)) + 0.0025 * Math.sin(q * 5 + y * 22),
  }), coat);
  put(torso, loft([[0.485, 0.0675, 0.0665, -0.011], [0.51, 0.0630, 0.0640, -0.009], [0.538, 0.0610, 0.0630, -0.006], [0.541, 0.0580, 0.0600, -0.006]], { rows: 10, seg: 40, from: 0.13, to: 6.153 }), trim).material = (() => { const m = trim.clone(); m.side = THREE.DoubleSide; return m; })();
  // Nẹp áo và khuy vải
  const front = (y: number) => curve(cut, y, 2) + curve(cut, y, 3) + 0.0015;
  const plac = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, k) => { const y = -0.165 + k * 0.0555; return new THREE.Vector3(0.004, y, front(y) + 0.001); })), 40, 0.0035, 6);
  put(torso, plac, trim);
  for (let k = 0; k < 6; k++) {
    const y = -0.03 + k * 0.083;
    const f = put(torso, new THREE.CapsuleGeometry(0.0038, 0.05, 4, 8), trim, 0.004, y, front(y) + 0.004);
    f.rotation.z = Math.PI / 2;
    put(torso, new THREE.SphereGeometry(0.0078, 10, 8), trim, 0.004, y, front(y) + 0.008);
  }
  const legL = leg(body, trousers, 1);
  const legR = leg(body, trousers, -1);
  footwear(legL.tip, 0x121010, false);
  footwear(legR.tip, 0x121010, false);
  const armL = arm(torso, coat, 1);
  const armR = arm(torso, coat, -1);
  hand(armL.tip, skin, 1, 0.95);
  hand(armR.tip, skin, -1, 0.95);
  return { legL, legR, armL, armR };
}

function dressTaDao(body: THREE.Object3D, torso: THREE.Object3D, skin: THREE.Material, [a, b, c]: readonly [number, number, number], covered = false) {
  const knit = fabric(a);
  const dress = fabric(b, { side: THREE.DoubleSide });
  const ribbon = fabric(c);
  put(torso, loft([
    [-0.04, 0.146, 0.106, 0], [0.04, 0.129, 0.095, 0], [0.12, 0.130, 0.097, 0.002], [0.22, 0.148, 0.121, 0.012], [0.28, 0.157, 0.127, 0.014], [0.36, 0.172, 0.108, 0.002],
    [0.405, 0.168, 0.092, -0.006], [0.438, 0.146, 0.080, -0.010], [0.462, 0.098, 0.070, -0.012], [0.480, 0.068, 0.061, -0.012],
  ], { rows: 50, seg: 56, square: 2.2, fold: (q, y) => 0.0018 * Math.sin(y * 70 + Math.sin(q) * 2) + 0.0016 * Math.sin(q * 6 + y * 25) }), knit);
  if (covered) put(torso, loft([[-0.20, 0.196, 0.160, 0], [-0.12, 0.183, 0.146, 0], [-0.04, 0.156, 0.115, 0], [0.05, 0.134, 0.099, 0]], { rows: 26, seg: 70, fold: drape(9, 0.008, 0.0, -0.2) }), knit);
  else put(torso, loft([
    [-0.49, 0.262, 0.236, 0.004], [-0.40, 0.243, 0.216, 0.004], [-0.25, 0.212, 0.178, 0.002], [-0.12, 0.183, 0.140, 0], [-0.04, 0.152, 0.111, 0], [0.03, 0.134, 0.099, 0], [0.05, 0.131, 0.096, 0],
  ], { rows: 44, seg: 96, fold: drape(11, 0.0125, 0.0, -0.49) }), dress);
  // Cạp quần cao, để ngồi gập người không hở eo
  if (covered) put(body, loft([[0.74, 0.150, 0.118, 0], [0.84, 0.160, 0.122, 0], [0.96, 0.138, 0.102, 0], [1.02, 0.122, 0.090, 0]], { rows: 20, seg: 60 }), dress);
  put(torso, loft([[0.02, 0.137, 0.102, 0], [0.035, 0.1385, 0.1035, 0], [0.055, 0.136, 0.101, 0]], { rows: 6, seg: 48 }), ribbon);
  const legL = leg(body, covered ? dress : skin, 0.86, !covered);
  const legR = leg(body, covered ? dress : skin, -0.86, !covered);
  footwear(legL.tip, 0x3a2420, true);
  footwear(legR.tip, 0x3a2420, true);
  const armL = arm(torso, knit, 1, 0.82, 0.158);
  const armR = arm(torso, knit, -1, 0.82, 0.158);
  hand(armL.tip, skin, 1, 0.25, 0.88);
  hand(armR.tip, skin, -1, 0.25, 0.88);
  return { legL, legR, armL, armR };
}

/** Dáng, sắc da và tóc bạc của khách khứa nhà họ Tô. */
const GUESTS: Partial<Record<Outfit, { body: [number, number, number]; head: [number, number, number]; tint: [number, number, number]; grey: number }>> = {
  'luu-phu-quy': { body: [1.3, 0.95, 1.38], head: [0.90, 0.93, 0.86], tint: [1.12, 0.96, 0.88], grey: 0 },
  'to-lap-quoc': { body: [1.04, 1.02, 1.04], head: [0.94, 0.99, 0.95], tint: [0.94, 0.88, 0.82], grey: 0.18 },
  'lao-truong': { body: [0.92, 0.97, 0.92], head: [0.93, 1.0, 0.95], tint: [0.88, 0.80, 0.72], grey: 0.22 },
  'duong-dai-su': { body: [1.0, 0.98, 1.0], head: [0.92, 1.02, 0.95], tint: [0.98, 0.84, 0.70], grey: 0 },
  'lao-nong': { body: [0.9, 0.95, 0.9], head: [0.91, 1.02, 0.94], tint: [0.74, 0.64, 0.55], grey: 0.42 },
  'van-xuan-huy': { body: [1.0, 1.02, 1.0], head: [0.94, 1.0, 0.95], tint: [1.02, 0.94, 0.88], grey: 0.12 },
  'bao-ve': { body: [1.05, 1.0, 1.05], head: [0.95, 0.98, 0.96], tint: [0.82, 0.86, 0.84], grey: 0 },
  'tran-kim-phat': { body: [1.3, 0.93, 1.34], head: [0.92, 0.94, 0.9], tint: [1.04, 0.88, 0.78], grey: 0 },
  'a-long': { body: [1.12, 1.07, 1.1], head: [0.95, 0.97, 0.95], tint: [0.76, 0.68, 0.60], grey: 0 },
  'cuong-tu': { body: [0.86, 0.95, 0.86], head: [0.87, 1.02, 0.97], tint: [0.88, 0.78, 0.66], grey: 0 },
  'vu-tran-sinh': { body: [0.96, 0.99, 0.95], head: [0.93, 1.0, 0.95], tint: [0.96, 0.92, 0.90], grey: 0.3 },
  'hoa-tong': { body: [1.18, 0.96, 1.2], head: [0.95, 0.96, 0.94], tint: [1.08, 0.93, 0.84], grey: 0 },
  'phan-lam-khai': { body: [0.92, 0.98, 0.9], head: [0.92, 1.0, 0.95], tint: [1.06, 1.03, 1.02], grey: 0 },
  'luong-ca': { body: [0.98, 1.03, 0.97], head: [0.93, 1.01, 0.96], tint: [0.84, 0.76, 0.68], grey: 0.14 },
  'ma-lao-tam': { body: [0.95, 0.95, 0.96], head: [0.91, 1.0, 0.94], tint: [0.94, 0.82, 0.70], grey: 0.3 },
  'tuong-hao': { body: [1.26, 0.9, 1.3], head: [0.95, 0.94, 0.94], tint: [1.0, 0.88, 0.80], grey: 0 },
  'kinh-kiem': { body: [0.95, 1.05, 0.93], head: [0.90, 1.0, 0.94], tint: [1.14, 1.1, 1.08], grey: 0 },
  'hai-dao': { body: [0.96, 1.01, 0.94], head: [0.91, 1.0, 0.95], tint: [0.92, 1.06, 1.14], grey: 0 },
  'kho-dang': { body: [1.04, 1.0, 1.04], head: [0.95, 0.98, 0.95], tint: [0.94, 0.82, 0.70], grey: 0 },
  'gia-ban-tien': { body: [0.88, 0.93, 0.88], head: [0.90, 1.02, 0.94], tint: [0.80, 0.70, 0.60], grey: 0.35 },
  'tu-bac': { body: [0.95, 1.03, 0.93], head: [0.92, 1.0, 0.95], tint: [1.1, 1.05, 1.02], grey: 0 },
  'ba-cu': { body: [0.86, 0.9, 0.88], head: [0.9, 0.98, 0.94], tint: [0.72, 0.64, 0.58], grey: 0.85 },
  'dong-than-ba': { body: [0.98, 0.93, 1.0], head: [0.93, 0.97, 0.95], tint: [0.82, 0.70, 0.60], grey: 0.4 },
  'tieu-luc': { body: [0.86, 0.94, 0.85], head: [0.92, 0.96, 0.95], tint: [1.0, 0.92, 0.84], grey: 0 },
  'quan-chu': { body: [0.96, 1.06, 0.94], head: [0.91, 1.02, 0.95], tint: [1.2, 1.1, 1.06], grey: 0 },
  'ho-tu-anh': { body: [0.95, 0.95, 0.95], head: [0.94, 0.96, 0.95], tint: [0.92, 0.82, 0.74], grey: 0 },
  'huu-lai': { body: [1.0, 0.99, 0.98], head: [0.94, 0.98, 0.95], tint: [0.80, 0.72, 0.66], grey: 0 },
  'hoang-lao-tu': { body: [0.86, 0.94, 0.86], head: [0.89, 1.02, 0.95], tint: [0.84, 0.72, 0.56], grey: 0.3 },
  'ha-van-tung': { body: [0.98, 0.99, 0.98], head: [0.93, 1.02, 0.95], tint: [1.0, 0.9, 0.82], grey: 0.6 },
  'chu-tan': { body: [0.93, 0.98, 0.94], head: [0.9, 1.02, 0.94], tint: [0.6, 0.66, 0.64], grey: 0.3 },
  'ong-vu': { body: [0.88, 0.9, 0.9], head: [0.9, 1.0, 0.95], tint: [0.7, 0.58, 0.48], grey: 0.75 },
  'hoang-mao': { body: [0.86, 0.96, 0.85], head: [0.89, 1.0, 0.96], tint: [0.96, 0.88, 0.8], grey: 0 },
  'chi-hoang-mao': { body: [0.93, 0.95, 0.93], head: [0.93, 0.96, 0.95], tint: [0.98, 0.88, 0.8], grey: 0 },
  'tho-xam': { body: [1.04, 0.96, 1.08], head: [0.96, 0.97, 0.96], tint: [0.84, 0.78, 0.74], grey: 0.45 },
  'truong-son': { body: [0.9, 0.98, 0.88], head: [0.91, 1.0, 0.95], tint: [1.06, 1.02, 1.0], grey: 0 },
  'lao-can': { body: [0.92, 0.94, 0.93], head: [0.92, 1.0, 0.95], tint: [0.76, 0.64, 0.54], grey: 0.35 },
  'dai-xoa': { body: [1.12, 1.04, 1.14], head: [0.97, 0.95, 0.96], tint: [0.94, 0.84, 0.76], grey: 0.06 },
  'mac-dai-su': { body: [0.95, 0.97, 0.95], head: [0.92, 1.02, 0.95], tint: [0.88, 0.74, 0.62], grey: 0.85 },
  'truong-mac-lan': { body: [0.94, 1.0, 0.92], head: [0.92, 0.98, 0.95], tint: [1.1, 1.02, 0.96], grey: 0 },
  'lao-chu': { body: [0.9, 0.93, 0.92], head: [0.9, 1.0, 0.95], tint: [0.72, 0.62, 0.54], grey: 0.55 },
  'lai-tien-sinh': { body: [1.14, 0.94, 1.18], head: [0.95, 0.96, 0.95], tint: [0.98, 0.84, 0.72], grey: 0.4 },
  'ba-lai': { body: [1.0, 0.92, 1.02], head: [0.95, 0.96, 0.96], tint: [0.9, 0.78, 0.68], grey: 0.4 },
  'lam-than': { body: [0.95, 1.0, 0.94], head: [0.92, 1.0, 0.95], tint: [0.98, 0.96, 0.96], grey: 0 },
  'ba-lam': { body: [0.97, 0.98, 0.97], head: [0.93, 0.97, 0.95], tint: [1.04, 0.98, 0.94], grey: 0.12 },
  'luu-kiet': { body: [0.9, 1.0, 0.89], head: [0.9, 1.02, 0.95], tint: [0.86, 0.86, 0.84], grey: 0 },
  'lam-han': { body: [0.94, 1.02, 0.92], head: [0.91, 1.02, 0.95], tint: [0.92, 0.9, 0.9], grey: 0 },
  'lao-quan': { body: [0.93, 0.94, 0.95], head: [0.92, 1.0, 0.95], tint: [0.88, 0.76, 0.64], grey: 0.65 },
  'tieu-quan': { body: [0.92, 1.0, 0.91], head: [0.91, 1.0, 0.95], tint: [0.92, 0.88, 0.86], grey: 0 },
  'lao-dich': { body: [1.12, 0.94, 1.16], head: [0.95, 0.97, 0.95], tint: [0.98, 0.84, 0.74], grey: 0.5 },
  'tieu-dich': { body: [0.93, 0.96, 0.92], head: [0.92, 0.96, 0.95], tint: [1.04, 0.96, 0.9], grey: 0 },
  'vuong-phong': { body: [0.95, 1.01, 0.93], head: [0.91, 1.02, 0.95], tint: [0.82, 0.82, 0.82], grey: 0 },
  'ton-mach': { body: [0.92, 0.97, 0.9], head: [0.92, 0.95, 0.95], tint: [0.96, 0.84, 0.74], grey: 0 },
  'nhi-dan': { body: [0.88, 0.93, 0.88], head: [0.92, 0.97, 0.96], tint: [0.88, 0.74, 0.62], grey: 0 },
  'la-hung-phat': { body: [1.02, 0.99, 1.02], head: [0.94, 0.99, 0.95], tint: [0.9, 0.8, 0.74], grey: 0.25 },
  'huong-dai-su': { body: [0.96, 0.96, 0.98], head: [0.93, 1.0, 0.95], tint: [0.9, 0.76, 0.62], grey: 0.7 },
  'cat-tue-van': { body: [0.95, 0.98, 0.94], head: [0.92, 0.97, 0.95], tint: [1.02, 0.94, 0.88], grey: 0 },
  'kim-hoa-tham': { body: [0.86, 0.86, 0.9], head: [0.9, 0.98, 0.95], tint: [0.74, 0.62, 0.54], grey: 0.95 },
  'ma-vinh-minh': { body: [0.98, 1.02, 0.96], head: [0.92, 1.0, 0.95], tint: [1.04, 0.94, 0.86], grey: 0 },
  'tho-cao': { body: [0.92, 0.98, 0.92], head: [0.9, 1.02, 0.94], tint: [0.78, 0.72, 0.68], grey: 0.5 },
  'dai-tru': { body: [1.12, 1.03, 1.12], head: [0.97, 0.97, 0.96], tint: [0.74, 0.6, 0.5], grey: 0 },
  'lao-gom': { body: [0.88, 0.92, 0.9], head: [0.9, 1.01, 0.95], tint: [0.7, 0.58, 0.5], grey: 0.8 },
  'quach-ngoc': { body: [0.95, 0.99, 0.94], head: [0.92, 0.97, 0.95], tint: [0.94, 0.84, 0.78], grey: 0 },
  'di-luong': { body: [1.02, 0.94, 1.05], head: [0.95, 0.96, 0.96], tint: [0.88, 0.76, 0.68], grey: 0.45 },
  'lam-thi-thi': { body: [0.92, 1.0, 0.91], head: [0.91, 0.98, 0.95], tint: [1.12, 1.06, 1.04], grey: 0 },
  'lieu-sung-minh': { body: [1.0, 1.01, 1.0], head: [0.94, 1.0, 0.95], tint: [0.92, 0.88, 0.86], grey: 0.12 },
  'lieu-nai-nai': { body: [0.82, 0.84, 0.86], head: [0.88, 0.98, 0.94], tint: [0.84, 0.76, 0.7], grey: 1 },
  'nguoi-chong': { body: [0.96, 1.0, 0.95], head: [0.92, 1.0, 0.95], tint: [0.66, 0.78, 0.8], grey: 0.05 },
  'xuan-yen': { body: [0.94, 0.98, 0.93], head: [0.92, 0.97, 0.95], tint: [0.88, 0.74, 0.64], grey: 0 },
  'so-mong-ly': { body: [0.9, 1.0, 0.89], head: [0.9, 0.98, 0.94], tint: [1.12, 1.04, 1.0], grey: 0 },
  'y-mi': { body: [0.93, 0.98, 0.92], head: [0.92, 0.97, 0.95], tint: [1.0, 0.9, 0.86], grey: 0 },
  'dao-dien-truong': { body: [1.08, 0.97, 1.1], head: [0.96, 0.98, 0.96], tint: [0.88, 0.76, 0.68], grey: 0.4 },
  'quan-ly': { body: [1.05, 0.98, 1.08], head: [0.95, 0.97, 0.95], tint: [0.92, 0.82, 0.76], grey: 0.15 },
  'cao-tu-hai': { body: [1.12, 1.0, 1.16], head: [0.97, 0.98, 0.97], tint: [0.9, 0.7, 0.64], grey: 0.3 },
  'on-nhu-ngoc': { body: [0.95, 1.01, 0.94], head: [0.92, 1.0, 0.95], tint: [0.98, 0.92, 0.88], grey: 0.1 },
  'mieu-que-hoa': { body: [0.9, 0.89, 0.94], head: [0.92, 0.97, 0.95], tint: [0.74, 0.6, 0.52], grey: 0.55 },
  'mieu-to-to': { body: [0.88, 0.96, 0.87], head: [0.9, 0.97, 0.94], tint: [0.98, 0.9, 0.86], grey: 0 },
  'kim-hoa-ba-ba': { body: [0.86, 0.86, 0.9], head: [0.9, 0.98, 0.95], tint: [0.82, 0.74, 0.7], grey: 1 },
  'bach-tam-thai-nai': { body: [1.0, 0.84, 1.08], head: [0.98, 0.95, 0.98], tint: [0.96, 0.84, 0.78], grey: 1 },
  'tieu-van': { body: [0.95, 0.98, 0.95], head: [0.92, 0.99, 0.95], tint: [0.84, 0.72, 0.62], grey: 0 },
  'vo-dai-ca': { body: [1.08, 1.02, 1.08], head: [0.97, 0.98, 0.97], tint: [0.76, 0.64, 0.55], grey: 0.12 },
  'ngo-hac': { body: [1.16, 0.93, 1.18], head: [1.04, 0.94, 1.0], tint: [0.96, 0.88, 0.84], grey: 0 },
  'uong-tu-thong': { body: [0.9, 0.99, 0.88], head: [0.9, 0.99, 0.94], tint: [0.98, 0.92, 0.9], grey: 0 },
  'thay-uong': { body: [0.98, 0.98, 0.98], head: [0.93, 0.99, 0.95], tint: [0.86, 0.76, 0.7], grey: 0.35 },
  'so-bon': { body: [0.86, 1.2, 0.84], head: [0.86, 1.06, 0.9], tint: [0.84, 0.82, 0.78], grey: 0 },
  'lam-bac-si': { body: [0.96, 1.02, 0.94], head: [0.92, 1.02, 0.94], tint: [0.9, 0.86, 0.84], grey: 0 },
  'co-chi-vien-that': { body: [0.93, 1.0, 0.9], head: [0.92, 1.01, 0.94], tint: [0.8, 0.8, 0.82], grey: 0.12 },
  'ha-gia-vi': { body: [1.06, 0.98, 1.08], head: [0.98, 0.98, 0.98], tint: [0.68, 0.62, 0.58], grey: 0.22 },
  'dong-tu': { body: [0.72, 0.62, 0.76], head: [1.3, 1.3, 1.28], tint: [1.08, 0.98, 0.92], grey: 0 },
  'dinh-chi-vien': { body: [0.94, 1.02, 0.94], head: [0.9, 1.02, 0.93], tint: [1.12, 0.84, 0.78], grey: 0.35 },
  'luu-khai-vinh': { body: [1.16, 0.98, 1.2], head: [0.95, 0.98, 0.94], tint: [1.06, 0.9, 0.8], grey: 0.08 },
  'uong-duc-phat': { body: [1.04, 1.02, 1.0], head: [0.95, 1.0, 0.97], tint: [0.76, 0.62, 0.5], grey: 0.12 },
  'truong-tan-tai': { body: [0.96, 1, 0.94], head: [0.92, 1.02, 0.94], tint: [0.95, 0.84, 0.76], grey: 0.3 },
  'bao-ve-truong': { body: [0.97, 0.95, 0.99], head: [0.93, 1, 0.95], tint: [0.82, 0.7, 0.6], grey: 0.5 },
  'te-lao': { body: [0.92, 0.96, 0.9], head: [0.9, 1.03, 0.93], tint: [0.96, 0.86, 0.78], grey: 0.62 },
  'phuong-cuong': { body: [1.06, 1.03, 1.05], head: [0.95, 1, 0.96], tint: [0.78, 0.66, 0.55], grey: 0 },
  'ong-nhat-dien-thoai': { body: [0.88, 0.92, 0.88], head: [0.9, 1.02, 0.93], tint: [0.74, 0.62, 0.53], grey: 0.55 },
  'nguoi-dan-ba-dien': { body: [0.89, 0.95, 0.88], head: [0.92, 1, 0.94], tint: [0.88, 0.82, 0.8], grey: 0.28 },
  'lac-tieu-tu': { body: [0.89, 0.98, 0.87], head: [0.9, 0.98, 0.93], tint: [1.1, 1, 0.95], grey: 0 },
  'tieu-thach-dau': { body: [0.7, 0.64, 0.74], head: [1.28, 1.28, 1.26], tint: [1, 0.9, 0.82], grey: 0 },
  'nguoi-thue-nha': { body: [0.93, 0.99, 0.91], head: [0.91, 1, 0.94], tint: [1.02, 0.94, 0.9], grey: 0 },
  'quan-gia-chu': { body: [0.94, 0.99, 0.92], head: [0.91, 1.02, 0.93], tint: [1, 0.9, 0.84], grey: 0.4 },
  'nguoi-hau-cam': { body: [0.91, 0.96, 0.9], head: [0.91, 1, 0.94], tint: [0.94, 0.86, 0.82], grey: 0 },
  'nguu-lao-ban': { body: [1.2, 0.97, 1.24], head: [0.99, 0.97, 0.98], tint: [0.82, 0.66, 0.54], grey: 0.12 },
  'truong-sieu': { body: [1.02, 1.01, 1], head: [0.94, 1, 0.95], tint: [0.76, 0.62, 0.5], grey: 0 },
  'tran-tu-hao': { body: [0.94, 1.01, 0.92], head: [0.91, 1, 0.94], tint: [1.08, 0.98, 0.92], grey: 0 },
  'yeu-ke': { body: [0.88, 1.02, 0.86], head: [0.89, 1.03, 0.92], tint: [0.98, 0.9, 0.78], grey: 0 },
  'trieu-duc-tru': { body: [1.05, 0.97, 1.06], head: [0.96, 0.99, 0.97], tint: [0.72, 0.58, 0.47], grey: 0.18 },
  'trinh-vinh-hung': { body: [0.95, 1, 0.93], head: [0.92, 1.01, 0.94], tint: [0.98, 0.87, 0.79], grey: 0.05 },
  'qua-giang-long': { body: [1.13, 1, 1.13], head: [0.98, 0.99, 0.98], tint: [0.7, 0.55, 0.43], grey: 0.15 },
  'thuy-thuong-phieu': { body: [0.9, 1.01, 0.88], head: [0.9, 1.03, 0.93], tint: [0.72, 0.58, 0.46], grey: 0.35 },
  'quan-ly-su': { body: [1.12, 0.97, 1.16], head: [0.99, 0.98, 0.99], tint: [1, 0.86, 0.78], grey: 0.1 },
  'kinh-kiem-vay': { body: [0.95, 1.05, 0.93], head: [0.90, 1.0, 0.94], tint: [1.14, 1.1, 1.08], grey: 0 },
  'tham-nguyet': { body: [0.88, 0.97, 0.87], head: [0.9, 0.98, 0.93], tint: [0.98, 1, 1.03], grey: 0 },
  'chung-tieu-tinh': { body: [0.9, 0.97, 0.89], head: [0.91, 0.99, 0.94], tint: [1.08, 0.97, 0.91], grey: 0 },
  'phuong-giai-han': { body: [0.92, 0.99, 0.9], head: [0.91, 0.99, 0.94], tint: [1.06, 0.95, 0.89], grey: 0 },
  'thuong-quan': { body: [1.02, 1.03, 1], head: [0.94, 1.02, 0.96], tint: [1.02, 0.9, 0.82], grey: 0.3 },
  'dong-cot': { body: [0.9, 0.99, 0.88], head: [0.9, 1.03, 0.93], tint: [0.94, 0.84, 0.76], grey: 0.2 },
  'loi-dai': { body: [1.1, 1.03, 1.08], head: [0.97, 1, 0.98], tint: [0.66, 0.52, 0.4], grey: 0.1 },
  'loi-nhi': { body: [1.04, 1, 1.02], head: [0.95, 1, 0.96], tint: [0.7, 0.56, 0.44], grey: 0 },
  'truong-thai-hu': { body: [0.96, 1.02, 0.95], head: [0.91, 1.04, 0.94], tint: [0.98, 0.86, 0.76], grey: 0.45 },
  'chu-thu-chinh': { body: [0.98, 1, 0.97], head: [0.92, 1.01, 0.94], tint: [0.98, 0.88, 0.8], grey: 0.25 },
  'bao-tu-than': { body: [0.93, 0.95, 0.9], head: [0.91, 1, 0.94], tint: [0.98, 0.88, 0.82], grey: 0.9 },
  'dai-dinh': { body: [1, 1.02, 0.98], head: [0.93, 1, 0.95], tint: [0.98, 0.84, 0.74], grey: 0 },
  'nhi-dieu': { body: [0.93, 1.03, 0.91], head: [0.91, 1.02, 0.93], tint: [1.02, 0.9, 0.82], grey: 0 },
  'tay-trong': { body: [1.14, 0.99, 1.14], head: [0.98, 0.98, 0.97], tint: [0.84, 0.7, 0.58], grey: 0 },
  'trieu-huong-can': { body: [0.94, 0.97, 0.93], head: [0.92, 0.98, 0.95], tint: [0.98, 0.86, 0.78], grey: 0.06 },
  'dinh-bao-nguyen': { body: [0.9, 1.02, 0.88], head: [0.9, 1.02, 0.93], tint: [1.16, 1.1, 1.08], grey: 0 },
  'ma-dai-ca': { body: [1.05, 0.96, 1.02], head: [0.97, 0.98, 0.97], tint: [0.72, 0.6, 0.48], grey: 0.25 },
  'le-hoai-duong': { body: [1.03, 0.98, 1.05], head: [0.97, 0.99, 0.98], tint: [0.88, 0.8, 0.74], grey: 0.5 },
  'dieu-duong': { body: [0.95, 1.01, 0.93], head: [0.91, 1.01, 0.94], tint: [1.0, 0.98, 1.02], grey: 0 },
  'tieu-ninh': { body: [0.96, 1.02, 0.95], head: [0.92, 0.99, 0.95], tint: [1.04, 1.02, 1.02], grey: 0 },
  'tinh-khong': { body: [1.2, 0.8, 1.26], head: [1.02, 0.94, 1.02], tint: [1.0, 0.86, 0.74], grey: 0 },
  'thiet-kieu-son': { body: [1.16, 1.05, 1.16], head: [0.99, 1.0, 0.98], tint: [0.82, 0.68, 0.58], grey: 0.4 },
  'chu-tu-quan': { body: [1.08, 0.97, 1.12], head: [0.98, 0.96, 0.98], tint: [0.92, 0.78, 0.7], grey: 0.08 },
  'do-su-phu': { body: [1.14, 0.98, 1.16], head: [1.0, 0.97, 1.0], tint: [0.8, 0.66, 0.57], grey: 0.35 },
  'do-dai-tau': { body: [1.02, 0.93, 1.04], head: [0.95, 0.96, 0.96], tint: [0.8, 0.68, 0.6], grey: 0.35 },
  'mat-ro': { body: [0.92, 0.97, 0.9], head: [0.92, 1.0, 0.94], tint: [0.8, 0.7, 0.58], grey: 0 },
  'co-chi-vien': { body: [0.95, 1.03, 0.92], head: [0.92, 1.01, 0.94], tint: [0.74, 0.82, 0.92], grey: 0.05 },
  'toc-vang': { body: [0.92, 1.02, 0.91], head: [0.91, 0.98, 0.94], tint: [1.06, 0.98, 0.94], grey: 0 },
  'quach-nhi-thuan': { body: [0.94, 0.98, 0.94], head: [0.92, 1.0, 0.95], tint: [0.8, 0.7, 0.62], grey: 0 },
  'me-ho-tu': { body: [1.0, 0.93, 1.02], head: [0.95, 0.96, 0.96], tint: [0.86, 0.72, 0.62], grey: 0.35 },
  'quet-rac': { body: [0.92, 0.92, 0.95], head: [0.9, 1.02, 0.94], tint: [0.52, 0.58, 0.54], grey: 0.7 },
  'em-gai-cam': { body: [0.94, 0.965, 0.94], head: [0.93, 0.95, 0.94], tint: [0.8, 0.98, 1.02], grey: 0 },
  'thiet-thinh-lan': { body: [1.08, 0.99, 1.08], head: [0.97, 0.94, 0.96], tint: [0.94, 0.86, 0.78], grey: 0 },
  'cuu-ho': { body: [1.08, 1.02, 1.06], head: [0.94, 0.98, 0.95], tint: [0.78, 0.68, 0.58], grey: 0 },
  'to-minh-hien': { body: [0.94, 1.0, 0.92], head: [0.93, 1.0, 0.95], tint: [1.12, 1.12, 1.14], grey: 0 },
};

/** Áo quần của các cô: áo, váy hoặc quần, dây lưng; kín: áo dài tay với quần dài. */
const GIRLS: Partial<Record<Outfit, { cloth: readonly [number, number, number]; covered: boolean }>> = {
  'chi-hoang-mao': { cloth: [0x54707a, 0x2a2e38, 0x8a5a3a], covered: true },
  'tieu-dich': { cloth: [0xb08a78, 0x3a3440, 0x7a4a3a], covered: true },
  'cat-tue-van': { cloth: [0x2e2c34, 0x18181c, 0xb8b0a4], covered: true },
  'kim-hoa-tham': { cloth: [0x4a3a5a, 0x1e1a20, 0x8a6a3a], covered: true },
  'quach-ngoc': { cloth: [0xb08a2a, 0x2a2c34, 0x2a2a2c], covered: true },
  'di-luong': { cloth: [0x6a7a86, 0x34323a, 0x8a8078], covered: true },
  'lam-thi-thi': { cloth: [0xc8c0b4, 0x2c2a34, 0x5a2a30], covered: true },
  'lieu-nai-nai': { cloth: [0x4a1c26, 0x1c1418, 0xb08a48], covered: true },
  'xuan-yen': { cloth: [0x3a5a5e, 0x2a2c30, 0x8a7a5a], covered: true },
  'lac-tieu-tu': { cloth: [0x34486c, 0x22283a, 0xc8c4b8], covered: true },
  'nguoi-dan-ba-dien': { cloth: [0x6c6058, 0x3a3634, 0x8a7a60], covered: true },
  'tham-nguyet': { cloth: [0x9a2028, 0x3c0c12, 0xc89c48], covered: true },
  'chung-tieu-tinh': { cloth: [0x7c8ea4, 0x2c3040, 0xd8cfc0], covered: true },
  'phuong-giai-han': { cloth: [0x8a7050, 0x2c2a30, 0xd0c4b0], covered: true },
  'trieu-huong-can': { cloth: [0x6a4a54, 0x2c262c, 0x9a8878], covered: true },
  'so-mong-ly': { cloth: [0x8a2c3c, 0x2a1a20, 0xb09058], covered: true },
  'y-mi': { cloth: [0x2a2c34, 0x18181c, 0xb8b0a8], covered: true },
  'mieu-que-hoa': { cloth: [0x2a3a5a, 0x1c2030, 0x9a3a2a], covered: true },
  'mieu-to-to': { cloth: [0x3a4a7a, 0x222a44, 0xa84a3a], covered: true },
  'kim-hoa-ba-ba': { cloth: [0x2c2430, 0x18141a, 0xb0883a], covered: true },
  'bach-tam-thai-nai': { cloth: [0xb8b0a0, 0x5a5248, 0x8a6a4a], covered: true },
  'do-dai-tau': { cloth: [0x5a4a3c, 0x2e2a2c, 0x7a5a3a], covered: true },
  'toc-vang': { cloth: [0xd8d4cc, 0x1c1c22, 0x8a1c24], covered: true },
  'ton-mach': { cloth: [0x9a3a24, 0x2a2a30, 0x2a4a3a], covered: true },
  'ba-lai': { cloth: [0x5a6a4a, 0x2a2a22, 0x7a5a30], covered: true },
  'ba-lam': { cloth: [0x1e1c22, 0x141318, 0xc8c2b4], covered: true },
  'me-ho-tu': { cloth: [0x6a4a3c, 0x26221e, 0x3a2a20], covered: true },
  'ta-dao': { cloth: [0x6d7f86, 0xc9bda9, 0x5a2a2a], covered: false },
  'lo-lo': { cloth: [0x4a3f4c, 0x2f2b33, 0x40363f], covered: true },
  'ba-chu-dao': { cloth: [0x5e6e62, 0x2c332e, 0x3a2a20], covered: true },
  'hong-ty': { cloth: [0x7a1420, 0x2a1216, 0xc09a48], covered: true },
  'doan-linh-nguyet': { cloth: [0x24403c, 0x191e22, 0xa88a48], covered: true },
  'linh-linh': { cloth: [0x9a1a18, 0x7a1212, 0xc09a48], covered: true },
  'trieu-phuong-xuan': { cloth: [0x3a3f2c, 0x2a2822, 0x5a3a20], covered: true },
  'duong-thi-nu': { cloth: [0x15141a, 0x0e0e12, 0x5a5e66], covered: true },
  'em-gai-cam': { cloth: [0x1a1a20, 0x121216, 0x3a1014], covered: true },
  'thiet-thinh-lan': { cloth: [0x7a2a1c, 0x241c1c, 0x8a6a30], covered: true },
  'dong-than-ba': { cloth: [0x5a2430, 0x1e1a1e, 0xa8863c], covered: true },
  'ho-tu-anh': { cloth: [0x3c5c68, 0x24262c, 0x6a4a34], covered: true },
  'ba-cu': { cloth: [0x4a4640, 0x2c2a28, 0x35312c], covered: true },
};

/** Bà chủ Đa Bảo Hiên: trên cổ chỉ còn tấm khăn tối và một làn sương. */
function headless(torso: THREE.Object3D): void {
  put(torso, loft([[0.455, 0.105, 0.078, -0.012], [0.49, 0.080, 0.070, -0.011], [0.525, 0.064, 0.062, -0.008], [0.545, 0.050, 0.050, -0.006], [0.552, 0.001, 0.001, -0.006]], { rows: 20, seg: 44, fold: (q, y) => 0.003 * Math.sin(q * 7 + y * 60) }), fabric(0x1c1013));
  const map = glow();
  for (let i = 0; i < 4; i++) {
    const m = put(torso, new THREE.PlaneGeometry(0.3, 0.34), new THREE.MeshBasicMaterial({ color: 0x86a89a, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, ...(map ? { map } : {}) }), 0, 0.64, 0);
    m.rotation.y = i * 0.785;
    m.castShadow = false;
  }
}

/** Pha tóc bạc: ảnh tóc gốc đen quá, nhân màu lên vẫn đen, nên trộn thẳng trong shader. */
/** Tóc nhuộm vàng cháy. */
/** Mái tóc dài rủ xuống tận mày. */
function fringe(head: THREE.Object3D): void {
  const hair = new THREE.MeshStandardMaterial({ color: 0x15110e, roughness: 0.6, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * 0.2; const g = new THREE.ConeGeometry(0.019, 0.1 + (i % 3) * 0.012, 7); g.scale(1, 1, 0.45); g.rotateX(Math.PI - 0.14); g.rotateZ(a * 0.25); g.rotateY(a);
    put(head, g, hair, Math.sin(a) * 0.09, 0.166, Math.cos(a) * 0.108 - 0.004);
  }
}

function blond(m: THREE.MeshStandardMaterial): void {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float hb = dot(diffuseColor.rgb, vec3(0.33)); diffuseColor.rgb = vec3(0.46, 0.27, 0.07) + hb * vec3(1.7, 1.35, 0.7);');
  };
}

/** Tạp dề da của thợ xăm, lấm mực. */
function apron(torso: THREE.Object3D): void {
  put(torso, loft([[-0.62, 0.232, 0.205, 0.012], [-0.4, 0.222, 0.19, 0.012], [-0.17, 0.214, 0.16, 0.008], [0.0, 0.182, 0.134, 0.006], [0.12, 0.17, 0.126, 0.006], [0.3, 0.12, 0.138, 0.004]], { rows: 40, seg: 60, from: -1.15, to: 1.15, fold: drape(6, 0.008, 0, -0.6) }), fabric(0x3c241a, { side: THREE.DoubleSide, roughness: 0.55 }));
}

/** Vải kẻ sọc đồ bệnh viện. */
const pajamaStripes = () => canvasTexture(256, 256, (g, w, h) => { g.fillStyle = '#b8c4cc'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a6a98'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 13, h); });

/** Hai búi tóc trái đào của đồng tử, buộc dây đỏ. */
function twinBuns(head: THREE.Object3D): void {
  const hair = new THREE.MeshStandardMaterial({ color: 0x14100e, roughness: 0.6 }); const red = new THREE.MeshStandardMaterial({ color: 0xb01c18, roughness: 0.7 });
  for (const s of [-1, 1]) { put(head, new THREE.SphereGeometry(0.034, 20, 16), hair, s * 0.07, 0.262, -0.02); put(head, new THREE.TorusGeometry(0.026, 0.006, 8, 24), red, s * 0.062, 0.238, -0.02).rotation.set(Math.PI / 2, 0, s * -0.35); }
}
/** Cầu vai, túi ngực, phù hiệu trên áo cảnh sát. */
function policeShirt(torso: THREE.Object3D): void {
  const dark = new THREE.MeshStandardMaterial({ color: 0x18202e, roughness: 0.8 }); const tin = new THREE.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 0.7, roughness: 0.3 });
  for (const s of [-1, 1]) { put(torso, new THREE.BoxGeometry(0.1, 0.012, 0.05), dark, s * 0.15, 0.462, 0).rotation.z = s * -0.34; put(torso, new THREE.BoxGeometry(0.07, 0.075, 0.008), dark, s * 0.085, 0.27, 0.152).rotation.y = s * 0.28; }
  put(torso, new THREE.CylinderGeometry(0.018, 0.018, 0.005, 6), tin, 0.085, 0.345, 0.148).rotation.set(Math.PI / 2, 0, 0.25);
}
/** Áo blouse mở cúc khoác ngoài: tà dài, ve áo, thẻ tên. */
function labCoat(torso: THREE.Object3D): void {
  const m = new THREE.MeshStandardMaterial({ color: 0xc8ccc8, roughness: 0.85, side: THREE.DoubleSide }); const o = { from: 0.24, to: Math.PI * 2 - 0.24 };
  put(torso, loft([[-0.62, 0.262, 0.212], [-0.35, 0.24, 0.185], [-0.05, 0.212, 0.158], [0.1, 0.208, 0.156], [0.28, 0.224, 0.168], [0.4, 0.222, 0.146], [0.47, 0.176, 0.112], [0.5, 0.104, 0.09]], { rows: 60, seg: 76, ...o, fold: drape(8, 0.012, 0, -0.62) }), m);
  for (const s of [-1, 1]) put(torso, new THREE.BoxGeometry(0.055, 0.2, 0.008), m, s * 0.062, 0.37, 0.152).rotation.set(-0.14, s * 0.25, s * 0.24);
  put(torso, new THREE.BoxGeometry(0.06, 0.038, 0.004), new THREE.MeshStandardMaterial({ color: 0x5a7a88, roughness: 0.4 }), 0.115, 0.28, 0.162);
}

/** Ba vết mổ thẳng hàng dưới chân tóc. */
function surgeryScars(head: THREE.Object3D): void {
  const m = new THREE.MeshStandardMaterial({ color: 0x9a4c44, roughness: 0.5 });
  for (const a of [-0.55, 0, 0.55]) put(head, taperTube([v3(Math.sin(a - 0.15) * 0.098, 0.192, Math.cos(a - 0.15) * 0.115 - 0.014), v3(Math.sin(a) * 0.1, 0.198, Math.cos(a) * 0.117 - 0.014), v3(Math.sin(a + 0.15) * 0.098, 0.192, Math.cos(a + 0.15) * 0.115 - 0.014)], () => 0.0028, 12, 6), m);
}

/** Dây da của áo trói: ba đai ngang ngực, khóa thép. */
function straitjacket(torso: THREE.Object3D): void {
  const m = new THREE.MeshStandardMaterial({ color: 0x5a4026, roughness: 0.8 }); const s = new THREE.MeshStandardMaterial({ color: 0x9aa0a4, metalness: 0.7, roughness: 0.35 });
  for (const y of [0.08, 0.2, 0.32]) { put(torso, loft([[y - 0.018, 0.222, 0.168], [y, 0.226, 0.172], [y + 0.018, 0.222, 0.168]], { rows: 6, seg: 60 }), m); put(torso, new THREE.BoxGeometry(0.045, 0.045, 0.01), s, 0.05, y, 0.176); }
}

/** Ấn đường đen kịt: một mảng tối mờ giữa trán. */
function darkBrow(head: THREE.Object3D): void {
  const g = new THREE.SphereGeometry(0.02, 20, 14); g.scale(1.15, 1.3, 0.25); put(head, g, new THREE.MeshStandardMaterial({ color: 0x181016, roughness: 0.9, transparent: true, opacity: 0.75 }), 0, 0.158, 0.1);
}

/** Song đao bắt chéo sau lưng, cán quấn vải đỏ. */
function twinBlades(torso: THREE.Object3D): void {
  const steel = new THREE.MeshStandardMaterial({ color: 0x3a3634, metalness: 0.5, roughness: 0.4 }); const wrap = new THREE.MeshStandardMaterial({ color: 0x8a1c18, roughness: 0.9 }); const gold = new THREE.MeshStandardMaterial({ color: 0xb08a3e, metalness: 0.7, roughness: 0.35 });
  for (const s of [-1, 1]) { const o = new THREE.Group(); o.position.set(0, 0.24, -0.17 - (s > 0 ? 0.03 : 0)); o.rotation.z = s * 0.62; torso.add(o); put(o, new THREE.BoxGeometry(0.055, 0.62, 0.02), steel, 0, -0.12, 0); put(o, new THREE.CylinderGeometry(0.014, 0.014, 0.17, 12), wrap, 0, 0.3, 0); put(o, new THREE.CylinderGeometry(0.036, 0.036, 0.014, 20), gold, 0, 0.205, 0); put(o, new THREE.SphereGeometry(0.02, 14, 10), gold, 0, 0.395, 0); }
}

/** Khăn trùm đầu của Đồ đại tẩu, chừa mặt; mũi đã bẹt thành mũi heo. */
function snoutScarf(head: THREE.Object3D, face: THREE.Object3D): void {
  const cloth = new THREE.MeshStandardMaterial({ color: 0x6a3a34, roughness: 0.95, side: THREE.DoubleSide }); const skin = new THREE.MeshStandardMaterial({ color: 0xa87464, roughness: 0.5 }); const dark = new THREE.MeshStandardMaterial({ color: 0x1c0c0a, roughness: 0.5 });
  put(head, loft([[-0.08, 0.108, 0.118, -0.02], [0.05, 0.106, 0.124, -0.022], [0.15, 0.106, 0.126, -0.022], [0.22, 0.09, 0.108, -0.024], [0.27, 0.05, 0.062, -0.026], [0.288, 0.002, 0.002, -0.028]], { rows: 40, seg: 70, from: 0.78, to: Math.PI * 2 - 0.78, fold: (q, y) => 0.003 * Math.sin(q * 9 + y * 40) }), cloth); put(head, loft([[0.17, 0.1, 0.12, -0.016], [0.22, 0.09, 0.108, -0.022], [0.27, 0.05, 0.062, -0.026], [0.288, 0.002, 0.002, -0.028]], { rows: 16, seg: 60 }), cloth);
  const g = loft([[-0.006, 0.02, 0.016], [0.008, 0.022, 0.018], [0.013, 0.015, 0.012], [0.0135, 0.001, 0.001]], { rows: 10, seg: 24 }); g.rotateX(Math.PI / 2); put(face, g, skin, 0, 0.03, 0.112); for (const s of [-1, 1]) put(face, new THREE.SphereGeometry(0.0048, 10, 8), dark, s * 0.0085, 0.03, 0.1255);
}

function greyHair(m: THREE.MeshStandardMaterial, k: number, base = 0.2): void {
  if (!k) return;
  const amount = { value: k }; const root = { value: base };
  m.onBeforeCompile = (s) => {
    s.uniforms.uGrey = amount; s.uniforms.uRoot = root;
    s.fragmentShader = `uniform float uGrey, uRoot;\n${s.fragmentShader}`.replace('#include <map_fragment>',
      '#include <map_fragment>\n float hl = dot(diffuseColor.rgb, vec3(0.33)); diffuseColor.rgb = mix(diffuseColor.rgb, uRoot * vec3(1.0, 0.975, 0.925) + hl * 1.6, uGrey);');
  };
}

/** Đạo bào dài và chòm râu của Dương đại sư. */
function taoist(torso: THREE.Object3D, head: THREE.Object3D, robe = 0xb3913f, sash = 0x4a2c12): void {
  put(torso, loft([[-0.80, 0.285, 0.255, 0], [-0.5, 0.245, 0.215, 0], [-0.2, 0.208, 0.160, 0], [-0.02, 0.186, 0.136, 0]], { rows: 40, seg: 80, fold: drape(9, 0.014, -0.05, -0.8) }), fabric(robe, { side: THREE.DoubleSide }));
  put(torso, loft([[-0.035, 0.190, 0.142, 0], [0.0, 0.1905, 0.1425, 0], [0.04, 0.184, 0.137, 0]], { rows: 6, seg: 48 }), fabric(sash));
  const hair = new THREE.MeshStandardMaterial({ color: 0x5d5a55, roughness: 0.9 });
  const beard = put(head, loft([[-0.10, 0.002, 0.002, 0.004], [-0.05, 0.011, 0.008, 0.002], [0, 0.019, 0.012, 0], [0.012, 0.016, 0.008, 0]], { rows: 20, seg: 24, fold: (q) => 0.0016 * Math.sin(q * 9) }), hair, 0, -0.012, 0.074);
  beard.rotation.x = -0.12;
  // Mũ đạo sĩ trùm kín tóc
  const felt = fabric(0x17130f);
  put(head, loft([[0.165, 0.104, 0.126, -0.016], [0.195, 0.104, 0.125, -0.018], [0.26, 0.092, 0.108, -0.022], [0.325, 0.088, 0.098, -0.026], [0.33, 0.001, 0.001, -0.026]], { rows: 30, seg: 48 }), felt).rotation.x = -0.12;
  put(head, loft([[0.160, 0.107, 0.129, -0.016], [0.176, 0.108, 0.130, -0.016], [0.190, 0.106, 0.128, -0.017]], { rows: 6, seg: 48 }), fabric(0x8a6a28)).rotation.x = -0.12;
}

/** Lộ Lộ trùm kín: mũ rộng, khăn che nửa mặt, kính râm. */
function cover(head: THREE.Object3D, face: THREE.Object3D, eyes: THREE.Vector3[]): void {
  const cloth = fabric(0x3a2c38, { side: THREE.DoubleSide });
  put(head, loft([[0.158, 0.106, 0.128, -0.016], [0.20, 0.106, 0.126, -0.018], [0.245, 0.094, 0.110, -0.021], [0.272, 0.05, 0.06, -0.024], [0.278, 0.001, 0.001, -0.024]], { rows: 30, seg: 48 }), cloth);
  const brim = put(head, loft([[0, 0.20, 0.215, 0], [0.012, 0.16, 0.18, 0], [0.026, 0.104, 0.126, 0]], { rows: 10, seg: 60, fold: (q) => 0.004 * Math.sin(q * 3) }), cloth, 0, 0.150, -0.016);
  brim.rotation.x = 0.06;
  put(head, loft([[-0.065, 0.088, 0.092, -0.010], [-0.03, 0.082, 0.092, -0.004], [0.02, 0.079, 0.099, 0.000], [0.058, 0.080, 0.1035, -0.003], [0.066, 0.077, 0.1, -0.004]], { rows: 24, seg: 60, fold: (q, y) => 0.002 * Math.sin(y * 150 + q * 2) }), fabric(0x6a5560, { side: THREE.DoubleSide }));
  const lens = new THREE.MeshStandardMaterial({ color: 0x08070a, roughness: 0.08, metalness: 0.2 });
  for (const e of eyes) put(face, new THREE.SphereGeometry(0.024, 20, 12), lens, e.x * 1.04, e.y - 0.002, e.z + 0.006).scale.set(1.08, 0.88, 0.36);
  put(face, new THREE.CylinderGeometry(0.0016, 0.0016, 0.02, 5), lens, 0, eyes[0]!.y + 0.003, eyes[0]!.z + 0.013).rotation.z = Math.PI / 2;
}

/** Áo choàng đen, mũ trùm và con quạ mắt xanh đậu trên vai lão nuôi quỷ. */
function darkRobe(torso: THREE.Object3D, head: THREE.Object3D) {
  const cloth = fabric(0x0f0e13, { side: THREE.DoubleSide });
  put(torso, loft([[-0.84, 0.31, 0.28, 0], [-0.5, 0.262, 0.232, 0], [-0.2, 0.222, 0.175, 0], [0.1, 0.205, 0.150, 0], [0.32, 0.222, 0.146, -0.002], [0.42, 0.205, 0.120, -0.008], [0.48, 0.12, 0.095, -0.014]], { rows: 60, seg: 84, from: 0.16, to: Math.PI * 2 - 0.16, fold: drape(8, 0.016, 0.2, -0.84) }), cloth);
  put(head, loft([[-0.09, 0.128, 0.128, -0.020], [0.0, 0.116, 0.130, -0.022], [0.10, 0.118, 0.142, -0.022], [0.20, 0.112, 0.138, -0.024], [0.27, 0.076, 0.098, -0.034], [0.295, 0.003, 0.003, -0.05]], { rows: 40, seg: 60, from: 0.72, to: Math.PI * 2 - 0.72, fold: (q, y) => 0.003 * Math.sin(q * 7 + y * 20) }), cloth);
  const hair = new THREE.MeshStandardMaterial({ color: 0x9a968c, roughness: 0.95 });
  put(head, loft([[-0.16, 0.002, 0.002, 0.010], [-0.08, 0.017, 0.010, 0.004], [0, 0.030, 0.014, 0], [0.012, 0.024, 0.009, 0]], { rows: 22, seg: 28, fold: (q) => 0.002 * Math.sin(q * 11) }), hair, 0, -0.008, 0.072);
  const crow = createCrow();
  crow.object.position.set(-0.19, 0.44, -0.01);
  crow.object.rotation.y = 0.35;
  torso.add(crow.object);
  return crow;
}

/** Dây chuyền vàng to và chuỗi hạt của người mới phất; Hồng tỷ thì đeo cả tủ nữ trang. */
function jewels(torso: THREE.Object3D, head: THREE.Object3D, lady: boolean): void {
  const gold = new THREE.MeshStandardMaterial({ color: 0xc8982e, metalness: 0.75, roughness: 0.28 });
  const loop = (r: number, drop: number, z: number, thick: number, y = 0.47) => {
    const pts = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2; const f = (1 + Math.cos(a)) / 2; return new THREE.Vector3(Math.sin(a) * r, y - f ** 2 * drop, -0.012 + Math.cos(a) * r * 0.8 + f ** 2 * z); });
    put(torso, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 90, thick, 8, true), gold);
  };
  if (lady) {
    loop(0.074, 0.07, 0.035, 0.0035);
    loop(0.082, 0.13, 0.062, 0.003);
    const jade = new THREE.MeshStandardMaterial({ color: 0x2f7a58, roughness: 0.2 });
    put(torso, new THREE.SphereGeometry(0.014, 16, 12), jade, 0, 0.33, 0.118);
    for (const s of [-1, 1]) put(head, new THREE.SphereGeometry(0.008, 12, 10), gold, s * 0.079, 0.052, 0.004);
    for (let i = 0; i < 3; i++) put(head, new THREE.SphereGeometry(0.010, 12, 10), i % 2 ? jade : gold, 0.03 + i * 0.02, 0.215 - i * 0.016, 0.07 - i * 0.02);
  } else {
    loop(0.092, 0.15, 0.115, 0.0068, 0.49);
    const bead = new THREE.MeshStandardMaterial({ color: 0x5a2410, roughness: 0.3 });
    for (let i = 0; i < 22; i++) { const a = ((i / 21) - 0.5) * 4.4; const f = (1 + Math.cos(a)) / 2; put(torso, new THREE.SphereGeometry(0.0105, 10, 8), bead, Math.sin(a) * 0.115, 0.485 - f ** 2 * 0.25, -0.012 + Math.cos(a) * 0.092 + f ** 2 * 0.10); }
  }
}

/** Hàng ria hai bên mép. */
function moustache(head: THREE.Object3D, color: number, thick: number): void {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.95 });
  for (const s of [-1, 1]) {
    const g = new THREE.CapsuleGeometry(0.0034 * thick, 0.019, 4, 8);
    const h = put(head, g, m, s * 0.0125, 0.046, 0.0935);
    h.rotation.set(0, s * 0.35, Math.PI / 2 - s * 0.32);
    h.scale.z = 0.6;
  }
}

/** Kiếm gỗ đào đeo chéo lưng. */
function woodSword(torso: THREE.Object3D): void {
  const g = pivot(torso, 0, 0.24, -0.17);
  g.rotation.z = 0.62;
  const wood = new THREE.MeshStandardMaterial({ color: 0x8a4a28, roughness: 0.6 });
  put(g, new THREE.BoxGeometry(0.042, 0.72, 0.014), wood, 0, -0.1, 0);
  put(g, new THREE.BoxGeometry(0.14, 0.022, 0.03), wood, 0, 0.27, 0);
  put(g, new THREE.CylinderGeometry(0.014, 0.014, 0.16, 12), fabric(0x7a1a1a), 0, 0.36, 0);
  put(g, new THREE.CylinderGeometry(0.006, 0.014, 0.14, 8), fabric(0xa82a1c), 0.02, 0.39, -0.03);
}

/** Ống lệnh kỳ năm màu đeo sau lưng Đoạn Linh Nguyệt. */
function flags(torso: THREE.Object3D): void {
  const g = pivot(torso, 0, 0.2, -0.13);
  put(g, new THREE.CylinderGeometry(0.05, 0.04, 0.24, 18), fabric(0x3a2414), 0, 0, 0);
  [0xa8281c, 0x2a6a48, 0xc09a30, 0xc8c4b8, 0x23385e].forEach((c, i) => {
    const p = pivot(g, 0, 0.1);
    p.rotation.z = (i - 2) * -0.26;
    put(p, new THREE.CylinderGeometry(0.004, 0.004, 0.46, 6), fabric(0x6a4a2a), 0, 0.2, 0);
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.13, 0.06); s.lineTo(0, 0.16);
    put(p, new THREE.ShapeGeometry(s), fabric(c, { side: THREE.DoubleSide }), 0.003, 0.26, 0);
  });
}

/** Áo tràng và chuỗi hạt gỗ của đại sư Khổ Đăng. */
function monk(torso: THREE.Object3D): void {
  put(torso, loft([[-0.80, 0.275, 0.245, 0], [-0.5, 0.238, 0.208, 0], [-0.2, 0.206, 0.158, 0], [-0.02, 0.186, 0.136, 0]], { rows: 40, seg: 80, fold: drape(9, 0.014, -0.05, -0.8) }), fabric(0x9a6a28, { side: THREE.DoubleSide }));
  const bead = new THREE.MeshStandardMaterial({ color: 0x3a1a0c, roughness: 0.35 });
  for (let i = 0; i < 26; i++) { const a = ((i / 25) - 0.5) * 4.6; const f = (1 + Math.cos(a)) / 2; put(torso, new THREE.SphereGeometry(0.0125, 10, 8), bead, Math.sin(a) * 0.125, 0.485 - f ** 2 * 0.3, -0.012 + Math.cos(a) * 0.095 + f ** 2 * 0.075); }
}

/** Hai chùy sắt của Thiết Thịnh Lan đeo chéo sau lưng. */
function maces(torso: THREE.Object3D): void {
  const iron = new THREE.MeshStandardMaterial({ color: 0x3c4048, metalness: 0.75, roughness: 0.38 });
  for (const s of [-1, 1]) {
    const g = pivot(torso, 0, 0.22, -0.17);
    g.rotation.z = s * 0.62;
    put(g, new THREE.CylinderGeometry(0.013, 0.013, 0.62, 12), fabric(0x3a2014), 0, 0, 0);
    put(g, new THREE.IcosahedronGeometry(0.085, 1), iron, 0, 0.36, 0);
    for (let i = 0; i < 6; i++) { const f = put(g, new THREE.BoxGeometry(0.014, 0.15, 0.06), iron, Math.cos(i * 1.047) * 0.075, 0.36, Math.sin(i * 1.047) * 0.075); f.rotation.y = -i * 1.047 + Math.PI / 2; }
  }
}

/** Trâm bạc cài tóc; vệt đỏ quanh cổ của người em không nói. */
function hairpin(head: THREE.Object3D): void {
  const m = new THREE.MeshStandardMaterial({ color: 0xc8ccd4, metalness: 0.8, roughness: 0.22 });
  const g = put(head, new THREE.CylinderGeometry(0.0022, 0.0036, 0.19, 8), m, 0.02, 0.185, -0.07);
  g.rotation.set(0.3, 0, 1.25);
  put(head, new THREE.OctahedronGeometry(0.013), m, 0.108, 0.214, -0.062);
}
function neckLine(torso: THREE.Object3D): void {
  const g = put(torso, new THREE.TorusGeometry(0.0535, 0.0022, 6, 40), new THREE.MeshStandardMaterial({ color: 0x8a1418, roughness: 0.6 }), 0, 0.512, -0.006);
  g.rotation.x = Math.PI / 2 - 0.1;
}

/** Kính gọng vàng. */
function glasses(head: THREE.Object3D, eyes: THREE.Vector3[]): void {
  const m = new THREE.MeshStandardMaterial({ color: 0xb08a3e, metalness: 0.6, roughness: 0.3 });
  for (const e of eyes) {
    put(head, new THREE.TorusGeometry(0.0195, 0.0011, 6, 28), m, e.x, e.y - 0.002, e.z + 0.013).scale.set(1.1, 0.88, 1);
    const s = Math.sign(e.x);
    const a = put(head, new THREE.CylinderGeometry(0.001, 0.001, 0.10, 5), m, s * 0.063, e.y + 0.003, e.z - 0.036);
    a.rotation.x = Math.PI / 2;
    a.rotation.z = -s * 0.25;
  }
  put(head, new THREE.CylinderGeometry(0.001, 0.001, 0.022, 5), m, 0, eyes[0]!.y, eyes[0]!.z + 0.015).rotation.z = Math.PI / 2;
}

/** Nón lá che nửa mặt. */
function coneHat(head: THREE.Object3D): void {
  const m = new THREE.MeshStandardMaterial({ color: 0xa88f5c, roughness: 0.95, side: THREE.DoubleSide });
  const hat = put(head, new THREE.ConeGeometry(0.235, 0.15, 28, 6, true), m, 0, 0.265, -0.005);
  hat.rotation.x = 0.16;
  for (let i = 1; i < 7; i++) {
    const r = put(hat, new THREE.TorusGeometry(0.235 * (i / 6), 0.0022, 4, 28), m, 0, 0.075 - 0.15 * (i / 6), 0);
    r.rotation.x = Math.PI / 2;
  }
}

/** Mũ ôm đầu: mũ len của Hổ Tử, mũ vải của Giả Bán Tiên và sư Khổ Đăng. */
/** Dải vải che mắt, buộc ra sau đầu. */
function blindfold(head: THREE.Object3D, eyes: THREE.Vector3[]): void {
  const y = eyes[0]!.y; const z = eyes[0]!.z;
  const m = new THREE.MeshStandardMaterial({ color: 0x8a90a8, roughness: 0.9, side: THREE.DoubleSide });
  put(head, loft([[y - 0.02, 0.085, z + 0.04, -0.012], [y, 0.088, z + 0.041, -0.012], [y + 0.02, 0.089, z + 0.039, -0.012]], { rows: 10, seg: 60, fold: (q, h) => 0.001 * Math.sin(h * 420 + q * 3) }), m);
}

/** Vết đen loang trên má trái. */
function blackMark(head: THREE.Object3D, eyes: THREE.Vector3[]): void {
  const e = eyes[eyes[0]!.x > 0 ? 0 : 1]!;
  const m = new THREE.MeshStandardMaterial({ color: 0x100c10, roughness: 0.5 });
  const g = new THREE.SphereGeometry(0.017, 18, 12); g.scale(1, 1.25, 0.3);
  const s = put(head, g, m, e.x + 0.014, e.y - 0.034, e.z - 0.008); s.rotation.y = 0.75;
}

function beanie(head: THREE.Object3D, color = 0x23262b, size = 1): void {
  const g = loft([[0.128, 0.104, 0.126, -0.016], [0.160, 0.107, 0.129, -0.016], [0.165, 0.103, 0.125, -0.016], [0.205, 0.103, 0.124, -0.018], [0.240, 0.090, 0.108, -0.021], [0.268, 0.062, 0.074, -0.024], [0.284, 0.026, 0.031, -0.026], [0.288, 0.001, 0.001, -0.026]],
    { rows: 40, seg: 60, fold: (q) => 0.0014 * Math.sin(q * 46) });
  const cap = put(head, g, fabric(color));
  cap.rotation.x = -0.14;
  cap.scale.set(size, 1 + (size - 1) * 0.6, size);
}

/** Vết sẹo dài từ gò má xuống mép, da co hai bên. */
function scar(face: THREE.Object3D): void {
  const m = new THREE.MeshStandardMaterial({ color: 0x9a5a4c, roughness: 0.4 });
  const pts = [new THREE.Vector3(0.062, 0.088, 0.066), new THREE.Vector3(0.054, 0.062, 0.079), new THREE.Vector3(0.05, 0.036, 0.081), new THREE.Vector3(0.042, 0.008, 0.08), new THREE.Vector3(0.036, -0.012, 0.078)];
  put(face, taperTube(pts, (k) => 0.0028 * Math.sin(Math.PI * Math.min(1, k + 0.12)) + 0.0006, 30, 6), m);
  for (let i = 1; i < 4; i++) put(face, new THREE.CapsuleGeometry(0.001, 0.011, 3, 6), m, pts[i]!.x, pts[i]!.y, pts[i]!.z + 0.002).rotation.z = 1.2;
}

/** Hổ Tử mặc áo cô dâu: khăn đỏ hất ra sau, hoa cài đầu, má đánh phấn hồng, bông lụa trước ngực. */
function bridal(torso: THREE.Object3D, head: THREE.Object3D, face: THREE.Object3D): void {
  const red = fabric(0xb81a12, { side: THREE.DoubleSide }); const gold = new THREE.MeshStandardMaterial({ color: 0xe0b040, metalness: 0.8, roughness: 0.3 });
  put(head, loft([[-0.2, 0.165, 0.15, -0.045], [0, 0.14, 0.15, -0.03], [0.16, 0.118, 0.138, -0.022], [0.25, 0.085, 0.1, -0.024], [0.292, 0.01, 0.012, -0.028]], { rows: 44, seg: 70, from: 0.95, to: Math.PI * 2 - 0.95, fold: (q, y) => 0.008 * Math.sin(q * 9) * Math.max(0, 0.2 - y) * 3 }), red);
  put(head, new THREE.TorusGeometry(0.118, 0.009, 8, 50, Math.PI * 1.1), gold, 0, 0.175, -0.01).rotation.set(1.35, 0, -0.16);
  for (const [x, s] of [[-0.085, 1], [0, 1.35], [0.085, 1]] as const) { for (let i = 0; i < 6; i++) { const a = i * 1.047; put(head, new THREE.SphereGeometry(0.0135 * s, 12, 9), red, x + Math.sin(a) * 0.017 * s, 0.215 + Math.cos(a) * 0.017 * s, 0.108 - Math.abs(x) * 0.35); } put(head, new THREE.SphereGeometry(0.009 * s, 10, 8), gold, x, 0.215, 0.118 - Math.abs(x) * 0.35); }
  const blush = new THREE.MeshBasicMaterial({ color: 0xe0302c, transparent: true, opacity: 0.5, depthWrite: false });
  for (const s of [-1, 1]) { const m = put(face, new THREE.CircleGeometry(0.016, 22), blush, s * 0.046, 0.05, 0.081); m.rotation.y = s * 0.75; m.castShadow = false; }
  for (let i = 0; i < 11; i++) { const a = i * 2.4; const r = 0.012 + i * 0.0048; put(torso, new THREE.SphereGeometry(0.03, 12, 9), red, Math.sin(a) * r, 0.3 + Math.cos(a) * r, 0.15 - i * 0.002).scale.set(1, 1, 0.6); }
}

/** Người mặt hướng +z khi rotation.y = 0. Lục Phi cầm lồng đèn tay trái, roi liễu tay phải. */
export function createHuman(who: Outfit): Actor {
  const object = new THREE.Group();
  const body = pivot(object, 0, 0);
  const torso = pivot(body, 0, 0.92);
  const hero = who === 'luc-phi';
  const lady = GIRLS[who];
  const girl = !!lady;
  const old = who === 'dan-lang' || who === 'lao-trieu' || who === 'ong-ao-den';
  const lamp = hero || who === 'dan-lang';
  const stoop = old ? 0.24 : 0;
  const face = createHead(girl ? 'ta-dao' : 'luc-phi', old ? 'gia' : 'thuong');
  const skin = new THREE.MeshStandardMaterial({ color: face.skin, roughness: 0.58 });
  if (girl) skin.color.multiply(new THREE.Color(1.28, 1.34, 1.4));
  const head = pivot(torso, 0, girl ? 0.522 : 0.560, 0.006);
  head.scale.setScalar(girl ? 0.95 : 0.96);
  if (old) head.scale.set(0.89, 0.99, 0.94);
  if (who === 'ho-tu' || who === 'ho-tu-cuoi') {
    head.scale.set(1.04, 0.95, 1.0);
    (face.materials[0]!).color.setRGB(0.80, 0.70, 0.62);
    skin.color.multiplyScalar(0.72);
    if (who === 'ho-tu') beanie(head); else bridal(torso, head, face.group);
  }
  const guest = GUESTS[who];
  if (guest) {
    head.scale.set(...guest.head);
    face.materials[0]!.color.setRGB(...guest.tint);
    greyHair(face.materials[1]!, guest.grey, who === 'bach-tam-thai-nai' ? 0.52 : 0.2);
    skin.color.multiply(new THREE.Color(...guest.tint));
  }
  if (who === 'duong-dai-su') taoist(torso, head);
  if (who === 'lao-truong') moustache(face.group, 0x6d6a64, 1.35);
  if (who === 'ma-lao-tam') moustache(face.group, 0x3a3632, 1.1);
  if (who === 'kinh-kiem') woodSword(torso);
  if (who === 'luu-phu-quy') moustache(face.group, 0x14100d, 0.9);
  if (who === 'tran-kim-phat') { jewels(torso, face.group, false); moustache(face.group, 0x14100d, 0.7); }
  if (who === 'hong-ty') jewels(torso, face.group, true);
  if (who === 'gia-ban-tien') { beanie(head, 0x2e2418, 1.07); face.hair.visible = false; moustache(face.group, 0x8a867c, 1.3); glasses(face.group, face.eyes); }
  if (who === 'doan-linh-nguyet') flags(torso);
  if (who === 'kho-dang') { monk(torso); beanie(head, 0x5e4418, 1.07); face.hair.visible = false; }
  if (who === 'hoa-tong') {
    // Đỉnh đầu bóng lưỡng, chỉ còn vành tóc ngang tai
    face.hair.visible = false;
    const g = loft([[0.118, 0.101, 0.122, -0.016], [0.165, 0.103, 0.125, -0.016], [0.205, 0.1, 0.121, -0.018], [0.240, 0.086, 0.103, -0.021], [0.264, 0.058, 0.069, -0.024], [0.278, 0.024, 0.028, -0.026], [0.281, 0.001, 0.001, -0.026]], { rows: 40, seg: 48 });
    put(head, g, new THREE.MeshStandardMaterial({ color: skin.color, roughness: 0.32 })).rotation.x = -0.2;
  }
  if (who === 'ba-chu-dao') { headless(torso); head.visible = false; }
  if (who === 'thiet-thinh-lan') maces(torso);
  if (who === 'duong-thi-nu') hairpin(head);
  if (who === 'em-gai-cam') neckLine(torso);
  if (who === 'to-lap-quoc' || who === 'van-xuan-huy' || who === 'tu-bac') glasses(face.group, face.eyes);
  if (who === 'quan-chu') taoist(torso, head, 0x7f9a98, 0x26363a);
  if (who === 'thay-uong') glasses(face.group, face.eyes);
  if (who === 'vo-dai-ca') { moustache(face.group, 0x1c1814, 1.0); beanie(head, 0x3a3226, 1.03); }
  if (who === 'tieu-van') beanie(head, 0x4a5630, 1.03);
  if (who === 'ngo-hac') put(torso, loft([[-0.075, 0.034, 0.006], [0.05, 0.036, 0.007], [0.075, 0.02, 0.006]], { rows: 10, seg: 20, square: 4 }), new THREE.MeshStandardMaterial({ color: 0x6a4020, roughness: 0.6 }), 0.06, 0.2, 0.2);
  if (who === 'uong-tu-thong') fringe(head);
  if (who === 'dong-tu') twinBuns(head);
  if (who === 'dinh-chi-vien') glasses(face.group, face.eyes);
  if (who === 'luu-khai-vinh') { jewels(torso, face.group, false); moustache(face.group, 0x18120e, 0.55); }
  if (who === 'uong-duc-phat') { beanie(head, 0x4a4a34, 1.05); moustache(face.group, 0x1c1814, 0.9); }
  if (who === 'dinh-bao-nguyen' || who === 'chu-thu-chinh' || who === 'trinh-vinh-hung') glasses(face.group, face.eyes);
  if (who === 'qua-giang-long') { moustache(face.group, 0x1c1814, 1.15); beanie(head, 0x2c3a34, 1.07); }
  if (who === 'thuy-thuong-phieu') moustache(face.group, 0x5a564e, 0.8);
  if (who === 'truong-tan-tai' || who === 'tran-tu-hao') glasses(face.group, face.eyes);
  if (who === 'bao-ve-truong') { moustache(face.group, 0x7a766c, 0.9); beanie(head, 0x22303e, 1.05); }
  if (who === 'te-lao') { moustache(face.group, 0xb0aca0, 1.35); glasses(face.group, face.eyes); }
  if (who === 'phuong-cuong') scar(face.group);
  if (who === 'ong-nhat-dien-thoai') { moustache(face.group, 0x9a968a, 1.1); beanie(head, 0x3c382e, 1.06); }
  if (who === 'quan-gia-chu') moustache(face.group, 0x5a564e, 0.7);
  if (who === 'nguu-lao-ban') { moustache(face.group, 0x1c1610, 1.15); apron(torso); }
  if (who === 'truong-sieu') apron(torso);
  if (who === 'yeu-ke') { jewels(torso, face.group, false); moustache(face.group, 0x1c1610, 0.55); }
  if (who === 'trieu-duc-tru') { moustache(face.group, 0x3a342a, 1.0); coneHat(head); }
  if (who === 'thuong-quan') moustache(face.group, 0x4a443c, 0.8);
  if (who === 'loi-dai' || who === 'loi-nhi') { beanie(head, who === 'loi-dai' ? 0xa08858 : 0x7a6a48, 1.07); if (who === 'loi-dai') moustache(face.group, 0x1c1610, 1.1); }
  if (who === 'truong-thai-hu') { moustache(face.group, 0x6a665c, 1.2); beanie(head, 0x202c3a, 1.05); }
  if (who === 'tay-trong') beanie(head, 0xa04030, 1.06);
  if (who === 'ma-dai-ca') { moustache(face.group, 0x3a342c, 0.8); beanie(head, 0x3a382e, 1.05); }
  if (who === 'le-hoai-duong') { glasses(face.group, face.eyes); moustache(face.group, 0x5a564e, 0.8); }
  if (who === 'tieu-ninh') { policeShirt(torso); }
  if (who === 'lam-bac-si') { surgeryScars(head); labCoat(torso); }
  if (who === 'co-chi-vien-that') { glasses(face.group, face.eyes); straitjacket(torso); }
  if (who === 'ha-gia-vi') { darkBrow(head); moustache(face.group, 0x2a241e, 0.8); }
  if (who === 'tinh-khong') { monk(torso); beanie(head, 0x8a6a4a, 1.05); face.hair.visible = false; }
  if (who === 'thiet-kieu-son') { moustache(face.group, 0x5a544c, 1.4); twinBlades(torso); }
  if (who === 'chu-tu-quan') beanie(head, 0x2c3a28, 1.04);
  if (who === 'do-su-phu') { apron(torso); moustache(face.group, 0x4a443c, 1.0); }
  if (who === 'do-dai-tau') { apron(torso); snoutScarf(head, face.group); }
  if (who === 'mat-ro') put(face.group, new THREE.SphereGeometry(0.0055, 12, 9), new THREE.MeshStandardMaterial({ color: 0x1c0e0a, roughness: 0.6 }), 0.036, 0.004, 0.083);
  if (who === 'co-chi-vien') { glasses(face.group, face.eyes); put(torso, new THREE.BoxGeometry(0.062, 0.04, 0.004), new THREE.MeshStandardMaterial({ color: 0xe8ecec, roughness: 0.4 }), 0.085, 0.27, 0.135); }
  if (who === 'hoang-mao' || who === 'toc-vang') blond(face.materials[1]!);
  if (who === 'ha-van-tung') { glasses(face.group, face.eyes); moustache(face.group, 0x9a958a, 0.9); }
  if (who === 'chu-tan') coneHat(head);
  if (who === 'ong-vu') moustache(face.group, 0x8a867a, 1.6);
  if (who === 'lao-can') moustache(face.group, 0x4a453c, 0.6);
  if (who === 'tho-xam') apron(torso);
  if (who === 'mac-dai-su') { moustache(face.group, 0xd8d4c8, 1.5); apron(torso); }
  if (who === 'truong-mac-lan') { taoist(torso, head, 0x4a6a8a, 0x1c2a3c); woodSword(torso); }
  if (who === 'lao-quan') moustache(face.group, 0x9a968a, 0.8);
  if (who === 'lao-dich') { moustache(face.group, 0x5a564e, 1.0); glasses(face.group, face.eyes); }
  if (who === 'huong-dai-su') { moustache(face.group, 0x9a9488, 1.4); taoist(torso, head, 0x8a7440, 0x2a2014); }
  if (who === 'lao-gom') { moustache(face.group, 0xb0aa9c, 1.2); beanie(head, 0x3a342a, 1.04); }
  if (who === 'lieu-sung-minh') glasses(face.group, face.eyes);
  if (who === 'on-nhu-ngoc' || who === 'y-mi') glasses(face.group, face.eyes);
  if (who === 'dao-dien-truong') { moustache(face.group, 0x3a342c, 1.1); beanie(head, 0x2a2620, 1.04); }
  if (who === 'cao-tu-hai') moustache(face.group, 0x1c1814, 0.8);
  if (who === 'mieu-que-hoa') apron(torso);
  if (who === 'kim-hoa-ba-ba' || who === 'so-mong-ly') jewels(torso, head, true);
  if (who === 'so-mong-ly') blackMark(face.group, face.eyes);
  if (who === 'mieu-to-to') blindfold(face.group, face.eyes);
  if (who === 'quach-nhi-thuan') beanie(head, 0x5a4a2a, 1.03);
  if (who === 'lieu-nai-nai') jewels(torso, head, true);
  if (who === 'di-luong') apron(torso);
  if (who === 'dai-tru') apron(torso);
  if (who === 'tho-cao') { apron(torso); scar(face.group); }
  if (who === 'nhi-dan') beanie(head, 0x4a3a1c, 1.03);
  if (who === 'lao-chu') moustache(face.group, 0x6a665e, 1.0);
  if (who === 'lai-tien-sinh') { moustache(face.group, 0x7a7468, 1.2); glasses(face.group, face.eyes); }
  if (who === 'lam-than') glasses(face.group, face.eyes);
  if (who === 'hoang-lao-tu') moustache(face.group, 0x3a3228, 0.6);
  if (who === 'quet-rac') { beanie(head, 0x3a3a34, 1.07); face.hair.visible = false; moustache(face.group, 0x77766e, 0.9); }
  if (who === 'ong-ao-den') greyHair(face.materials[1]!, 0.55);
  if (who === 'dan-lang') coneHat(head);
  if (who === 'lo-lo') cover(head, face.group, face.eyes);
  const crow = who === 'ong-ao-den' ? darkRobe(torso, head) : null;
  head.add(face.group);
  const { legL, legR, armL, armR } = lady ? dressTaDao(body, torso, skin, lady.cloth, lady.covered) : dressCoat(who as keyof typeof COATS, body, torso, skin);
  if (girl) object.scale.setScalar(0.965);
  if (old) object.scale.set(0.86, 0.94, 0.88);
  if (who === 'ho-tu' || who === 'ho-tu-cuoi') object.scale.set(1.13, 1.03, 1.12);
  if (guest) object.scale.set(...guest.body);
  const blank = new THREE.Group();
  blank.visible = false;
  if (guest) {
    const white = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xcfe8d8, emissiveIntensity: 0.3, roughness: 0.2 });
    const snaky = who === 'to-minh-hien';
    if (snaky) { white.color.setHex(0x1c4a12); white.emissive.setHex(0x58e030); white.emissiveIntensity = 0.9; }
    for (const e of face.eyes) {
      put(blank, new THREE.SphereGeometry(0.0125, 14, 10), white, e.x, e.y, e.z - 0.004).scale.set(1.2, 0.62, 0.8);
      if (snaky) put(blank, new THREE.SphereGeometry(0.0125, 8, 10), new THREE.MeshBasicMaterial({ color: 0x000000 }), e.x, e.y, e.z - 0.0028).scale.set(0.2, 0.6, 0.8);
    }
    face.group.add(blank);
  }
  let roi: Whip | null = null;
  if (lamp) lantern(armL.tip);
  if (hero) roi = whip(armR.tip);

  let t = 0;
  let act = 0;
  let blink = 2;
  let last: ActorState = 'idle';
  return {
    object,
    setCharmed(on) { blank.visible = on; },
    animate(dt, { speed, state }) {
      if (state !== last) { act = 0; last = state; }
      act += dt;
      t += dt * (1.4 + speed * 2.1);
      const k = dt * 14;
      const swing = Math.min(0.85, speed * 0.19);
      const s = Math.sin(t) * swing;
      const breathe = Math.sin(t * 1.3) * 0.02;
      legL.a.rotation.x = approach(legL.a.rotation.x, s, k);
      legR.a.rotation.x = approach(legR.a.rotation.x, -s, k);
      legL.b.rotation.x = approach(legL.b.rotation.x, 0.04 + Math.max(0, -Math.cos(t)) * swing * 1.3, k);
      legR.b.rotation.x = approach(legR.b.rotation.x, 0.04 + Math.max(0, Math.cos(t)) * swing * 1.3, k);
      legL.tip.rotation.x = -(legL.a.rotation.x + legL.b.rotation.x) * 0.6;
      legR.tip.rotation.x = -(legR.a.rotation.x + legR.b.rotation.x) * 0.6;
      let ax = s * 0.8;
      let elbow = -0.25 - swing * 0.7;
      let lean = stoop + speed * 0.035;
      let crouch = 0;
      let fall = 0;
      let wrist = 0.55;
      if (state === 'attack') {
        // Vung từ trên xuống trong 0,3 giây.
        ax = act < 0.1 ? -2.6 : -2.6 + Math.min(1, (act - 0.1) / 0.16) * 1.7;
        elbow = -0.15;
        lean = 0.22;
        wrist = act < 0.1 ? 0 : 1.15;
      } else if (state === 'cast') { ax = -1.55; elbow = -0.1; wrist = 1.5; }
      else if (state === 'dodge') { lean = 0.85; crouch = 0.3; }
      else if (state === 'down') { fall = 1.45; }
      else if (state === 'guard') { ax = -1.25; elbow = -0.7; lean = 0.2; crouch = 0.1; }
      else if (state === 'tied') { ax = 0.55; elbow = -0.2; lean = 0.15; crouch = 0.74; }
      if (state === 'tied') for (const l of [legL, legR]) { l.a.rotation.x = -1.45; l.b.rotation.x = 0.12; }
      const both = state === 'guard' || state === 'tied';
      armR.a.rotation.x = approach(armR.a.rotation.x, ax, dt * 26);
      armR.b.rotation.x = approach(armR.b.rotation.x, elbow, k);
      armL.a.rotation.x = approach(armL.a.rotation.x, both ? ax : lamp ? -0.75 - s * 0.15 : -s * 0.8, k);
      armL.b.rotation.x = approach(armL.b.rotation.x, !both && lamp ? -0.55 : elbow, k);
      armL.tip.rotation.x = lamp ? -(armL.a.rotation.x + armL.b.rotation.x) : 0;
      if (roi) {
        roi.root.rotation.x = approach(roi.root.rotation.x, wrist, dt * 20);
        roi.root.rotation.y = approach(roi.root.rotation.y, state === 'attack' ? 0 : -0.35, k);
        roi.animate(dt, state === 'attack' ? act : null);
      }
      torso.rotation.x = approach(torso.rotation.x, lean + breathe, k);
      torso.rotation.y = approach(torso.rotation.y, -s * 0.16, k);
      head.rotation.x = -torso.rotation.x * 0.7 + Math.sin(t * 0.7) * 0.015;
      head.rotation.y = -torso.rotation.y + Math.sin(t * 0.37) * 0.05;
      body.position.y = approach(body.position.y, -crouch + Math.abs(Math.cos(t)) * swing * 0.05, k);
      body.rotation.x = approach(body.rotation.x, -fall, dt * 4);
      crow?.animate(dt, 'idle');
      blink -= dt;
      if (blink < 0) blink = 2 + Math.random() * 3.5;
      face.blink(state === 'down' ? 1 : blink < 0.16 ? 1 - Math.abs(blink - 0.08) / 0.08 : 0);
    },
    dispose: () => disposeTree(object),
  };
}

export interface Ghost extends Actor {
  /** Phần bóng còn lại, 0–1. */
  setShadows(f: number): void;
  flash(): void;
  setPresence(v: number): void;
  /** 1: dáng tượng Phật đẹp đẽ. 0: chân tướng rắn. */
  setGuise?(v: number): void;
  /** Tư thế trong nghi thức: rắn trườn, bị lộ; tiểu quỷ bò, vồ, nằm đờ, bám. */
  setMode?(m: string): void;
  /** Số kim bạc đã cắm trên trán. */
  setNeedles?(n: number): void;
  /** Hóa đá trên bệ, nứt dần 0–1; null là trở lại thân sống. */
  setStone?(crack: number | null): void;
  setMood(m: { rooted: boolean; stunned: boolean; angry: boolean; windup: number; open?: boolean }): void;
}
const SHADOWS = 12;

/** Vải liệm ố bẩn, gấu rách tơi. */
const shroud = () => canvasTexture(512, 1024, (g, w, h, rnd) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = '#a9aba0';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 240; i++) {
    const x = rnd() * w;
    const y = h * (1 - rnd() ** 2);
    const r = 8 + rnd() * 60;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rnd() > 0.35 ? 'rgba(60,54,38,.26)' : 'rgba(70,14,10,.30)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const dark = g.createLinearGradient(0, h * 0.55, 0, h);
  dark.addColorStop(0, 'rgba(20,18,14,0)');
  dark.addColorStop(1, 'rgba(20,18,14,.8)');
  g.fillStyle = dark;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { g.strokeStyle = 'rgba(30,26,18,.16)'; g.lineWidth = 1 + rnd() * 2; const x = rnd() * w; g.beginPath(); g.moveTo(x, rnd() * h); g.lineTo(x + rnd() * 10 - 5, h); g.stroke(); }
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 70; i++) { const x = rnd() * w; const d = 20 + rnd() * 190; const b = 5 + rnd() * 20; g.beginPath(); g.moveTo(x - b, h); g.lineTo(x + rnd() * 14 - 7, h - d); g.lineTo(x + b, h); g.fill(); }
}, false);

/** Quỷ Đa Ảnh: áo liệm rách, tóc dài ướt, miệng há, đi bằng mũi chân, kéo theo mười hai cái bóng. */
export function createGhost(): Ghost {
  const object = new THREE.Group();
  const body = pivot(object, 0, 0.12);
  const map = shroud();
  const robe = new THREE.MeshStandardMaterial({ roughness: 0.95, side: THREE.DoubleSide, emissive: 0x0c1614, ...(map ? { map, alphaTest: 0.5 } : { color: 0xa9aba0 }) });
  const skin = new THREE.MeshStandardMaterial({ color: 0x8f968e, roughness: 0.45, emissive: 0x070c0a });
  const face = createHead('quy-da-anh');
  const mats = [robe, skin, ...face.materials];
  const fit = (g: THREE.BufferGeometry, y0: number, y1: number) => {
    const p = g.attributes.position as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 4, (p.getY(i) - y0) / (y1 - y0));
    return g;
  };
  put(body, fit(loft([
    [0.10, 0.330, 0.300, -0.02], [0.30, 0.285, 0.250, -0.012], [0.60, 0.215, 0.180, -0.004], [0.85, 0.166, 0.130, 0], [1.00, 0.138, 0.103, 0], [1.14, 0.150, 0.108, 0], [1.26, 0.162, 0.108, -0.004],
    [1.335, 0.150, 0.092, -0.010], [1.375, 0.110, 0.074, -0.012], [1.40, 0.078, 0.064, -0.012],
  ], { rows: 90, seg: 110, fold: (q, y) => drape(9, 0.022, 1.0, 0.1)(q, y) + 0.004 * Math.sin(q * 5 + y * 18) }), 0.10, 1.40), robe);
  const torso = pivot(body, 0, 0.92);
  for (const s of [-1, 1]) {
    const l = leg(body, skin, s * 0.75, true);
    l.tip.rotation.x = 0.95;
    footwear(l.tip, 0x8f968e, true);
  }
  const head = pivot(torso, 0, 0.525, 0.004);
  head.add(face.group);
  const sleeves = [1, -1].map((s) => {
    const a = arm(torso, skin, s, 0.62, 0.150);
    hand(a.tip, skin, s, 0.22, 1.18, 0.05);
    const cloth = put(a.a, fit(loft([
      [-0.50, 0.098, 0.128, 0.01], [-0.40, 0.083, 0.106, 0.006], [-0.25, 0.066, 0.076, 0], [-0.1, 0.056, 0.060, 0], [0.0, 0.050, 0.056, 0], [0.045, 0.012, 0.014, 0],
    ], { rows: 34, seg: 44, fold: drape(6, 0.012, -0.05, -0.5) }), -0.50, 0.6), robe);
    cloth.castShadow = true;
    return a;
  });
  const [armL, armR] = sleeves as [typeof sleeves[0], typeof sleeves[0]];

  const tex = silhouette();
  const floorMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide, ...(tex ? { map: tex } : {}) });
  const standMat = new THREE.MeshBasicMaterial({ color: 0x020606, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, ...(tex ? { map: tex } : {}) });
  const shades = Array.from({ length: SHADOWS }, (_, i) => {
    const holder = pivot(object, 0, 0);
    const g = new THREE.PlaneGeometry(0.95, 2.1);
    g.translate(0, 1.05, 0);
    const flat = new THREE.Mesh(g, floorMat);
    flat.rotation.x = -Math.PI / 2;
    flat.position.y = 0.02 + i * 0.0012;
    flat.scale.set(1, -1, 1);
    holder.add(flat);
    let stand: THREE.Mesh | null = null;
    if (i % 3 === 0) {
      stand = new THREE.Mesh(g, standMat);
      stand.position.set(0, 0, -1.15);
      holder.add(stand);
    }
    return { holder, flat, stand, base: (i / SHADOWS) * Math.PI * 2 };
  });

  let t = 0;
  let hit = 0;
  let want = 1;
  let presence = 0;
  let mood = { rooted: false, stunned: false, angry: false, windup: 0 };
  return {
    object,
    setShadows(f) { want = f; },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    animate(dt) {
      t += dt * (mood.stunned ? 0.05 : 1);
      hit = Math.max(0, hit - dt * 6);
      body.position.y = 0.12 + Math.sin(t * 1.7) * 0.05;
      body.rotation.z = Math.sin(t * 0.9) * 0.05;
      head.rotation.z = Math.sin(t * 2.3) * 0.12 + (Math.sin(t * 7.1) > 0.97 ? 0.35 : 0);
      head.rotation.x = 0.14 - mood.windup * 0.25;
      face.hair.rotation.x = Math.sin(t * 1.3) * 0.012;
      const reach = -0.55 - mood.windup * 1.9;
      armL.a.rotation.x = approach(armL.a.rotation.x, reach + Math.sin(t * 1.9) * 0.08, dt * 12);
      armL.b.rotation.x = -0.12 - mood.windup * 0.2;
      armR.a.rotation.x = approach(armR.a.rotation.x, reach - Math.sin(t * 1.9) * 0.08, dt * 12);
      armR.b.rotation.x = -0.12 - mood.windup * 0.2;
      robe.emissive.setHex(mood.angry ? 0x38100a : 0x0c1614).lerp(new THREE.Color(0xffffff), hit * 0.32);
      const solid = presence > 0.995;
      for (const m of mats) { m.opacity = presence; if (m.transparent === solid) { m.transparent = !solid; m.needsUpdate = true; } }
      face.eyeMat.emissiveIntensity = 1.6 + mood.windup * 5;
      floorMat.opacity = 0.72 * presence;
      standMat.opacity = 0.5 * presence;
      shades.forEach((s, i) => {
        const on = i < Math.round(want * SHADOWS);
        s.holder.visible = on;
        if (!on) return;
        // Mỗi bóng lệch nhịp với chủ.
        s.holder.rotation.y = s.base + Math.sin(t * (0.5 + (i % 5) * 0.17) + i) * 0.3;
        s.flat.scale.y = -(1 + Math.sin(t * 1.3 + i * 1.7) * 0.28 + mood.windup * 0.4);
        if (s.stand) s.stand.position.y = Math.sin(t * 1.1 + i) * 0.05;
      });
    },
    dispose: () => disposeTree(object),
  };
}

/** Da khô loang vết đất và đốm mốc. */
const hide = () => canvasTexture(512, 512, (g, w, h, rnd) => {
  g.fillStyle = '#d8d0bc';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) {
    const [x, y, r] = [rnd() * w, rnd() * h, 3 + rnd() ** 3 * 46];
    const s = g.createRadialGradient(x, y, 0, x, y, r);
    const dark = rnd() > 0.35;
    s.addColorStop(0, dark ? 'rgba(38,26,18,.55)' : 'rgba(240,226,190,.3)');
    s.addColorStop(1, 'rgba(60,45,30,0)');
    g.fillStyle = s;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
});

/** Ngạ Quỷ: da bọc xương, bụng trương, tay dài chạm gối, miệng ba hàng răng nhọn, móng dính đất mộ. */
export function createHungryGhost(): Ghost {
  const object = new THREE.Group();
  const body = pivot(object, 0, 0);
  const skin = new THREE.MeshStandardMaterial({ color: 0x6a5f48, roughness: 0.8, emissive: 0x0a0704, map: hide() });
  const rag = new THREE.MeshStandardMaterial({ color: 0x2a2219, roughness: 1, side: THREE.DoubleSide });
  const tooth = new THREE.MeshStandardMaterial({ color: 0xcfc08c, roughness: 0.3 });
  const mud = new THREE.MeshStandardMaterial({ color: 0x0a0806, roughness: 0.15 });
  const face = createHead('luc-phi', 'gia');
  const flesh = face.materials[0]!;
  flesh.color.setRGB(0.40, 0.42, 0.34);
  face.materials[1]!.color.setRGB(0.5, 0.5, 0.45);
  const socket = new THREE.MeshStandardMaterial({ color: 0x050303, roughness: 0.4 });
  const ember = new THREE.MeshStandardMaterial({ color: 0x100000, emissive: 0xff5a1e, emissiveIntensity: 1 });
  const gum = new THREE.MeshStandardMaterial({ color: 0x2a0806, roughness: 0.25 });
  const mats = [skin, rag, tooth, mud, socket, ember, gum, ...face.materials];
  const torso = pivot(body, 0, 0.92);
  // Sườn hằn lên trên cái bụng căng tròn
  put(torso, loft([
    [-0.16, 0.120, 0.105, 0], [-0.08, 0.158, 0.168, 0.052], [0.02, 0.176, 0.212, 0.090], [0.12, 0.160, 0.190, 0.078], [0.20, 0.124, 0.120, 0.022], [0.30, 0.142, 0.100, 0.002],
    [0.38, 0.146, 0.088, -0.006], [0.43, 0.118, 0.072, -0.010], [0.462, 0.060, 0.052, -0.006], [0.52, 0.045, 0.047, 0.002], [0.56, 0.044, 0.046, 0.004],
  ], {
    rows: 90, seg: 64,
    fold: (q, y) => (y > 0.17 && y < 0.42 ? 0.0034 * Math.sin(y * 170 - Math.abs(Math.sin(q)) * 3.2) * (0.4 + 0.6 * Math.abs(Math.cos(q * 0.5))) : 0) + 0.0015 * Math.sin(q * 9 + y * 30),
  }), skin);
  put(torso, loft([[-0.42, 0.190, 0.160, 0], [-0.28, 0.165, 0.145, 0.01], [-0.10, 0.160, 0.170, 0.050], [-0.05, 0.168, 0.186, 0.066]], { rows: 26, seg: 80, fold: drape(10, 0.016, -0.05, -0.42) }), rag);
  const legs = [1, -1].map((s) => {
    const l = leg(body, skin, s * 1.05, true);
    l.a.scale.set(0.72, 1, 0.72);
    footwear(l.tip, 0x3f3628, true);
    return l;
  });
  const arms = [1, -1].map((s) => {
    const a = arm(torso, skin, s, 0.6, 0.142);
    a.a.scale.y = 1.28;
    hand(a.tip, skin, s, 0.35, 1.2, 0.06);
    return a;
  });
  const [armL, armR] = arms as [typeof arms[0], typeof arms[0]];
  const head = pivot(torso, 0, 0.525, 0.03);
  head.scale.set(1.12, 1.08, 1.08);
  head.add(face.group);
  // Mắt trũng sâu, còn đốm lửa bên trong
  for (const e of face.eyes) {
    const hollow = put(face.group, new THREE.SphereGeometry(0.0165, 16, 12), socket, e.x, e.y, e.z - 0.008);
    hollow.scale.set(1.1, 0.9, 0.75);
    put(face.group, new THREE.SphereGeometry(0.0034, 10, 8), ember, e.x, e.y, e.z + 0.0035).castShadow = false;
  }
  // Miệng toác tròn, ba hàng răng nhọn xếp vào trong
  const my = 0.026;
  const front = face.group.children[0] as THREE.Mesh;
  front.geometry = front.geometry.clone();
  const fp = front.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < fp.count; i++) {
    // Khoét mặt thành hốc miệng, nếu không môi cũ sẽ lòi ra giữa hàm răng
    const d = Math.hypot(fp.getX(i) / 0.027, (fp.getY(i) - my) / 0.037);
    if (d < 1 && fp.getZ(i) > 0.03) fp.setZ(i, fp.getZ(i) - 0.045 * Math.min(1, (1 - d) * 5));
  }
  front.geometry.computeVertexNormals();
  const mouth = pivot(face.group, 0, my, 0.080);
  mouth.rotation.x = 0.12;
  put(mouth, new THREE.SphereGeometry(0.028, 24, 16), socket, 0, 0, -0.016).scale.set(0.98, 1.36, 0.5);
  put(mouth, new THREE.TorusGeometry(0.0265, 0.0052, 10, 36), gum, 0, 0, 0.001).scale.set(0.95, 1.34, 1);
  for (let row = 0; row < 3; row++) {
    const n = 20 - row * 4;
    for (let i = 0; i < n; i++) {
      const q = ((i + row * 0.5) / n) * Math.PI * 2;
      const r = 0.0245 - row * 0.0055;
      const len = (0.013 + ((i * 7 + row * 3) % 5) * 0.0014) * (1 - row * 0.24);
      const t = put(mouth, new THREE.ConeGeometry(0.0024, len, 6), tooth, Math.cos(q) * r * 0.95, Math.sin(q) * r * 1.34, 0.005 - row * 0.002);
      t.rotation.z = q + Math.PI / 2;
      t.castShadow = false;
    }
  }
  const drool = put(mouth, new THREE.CylinderGeometry(0.002, 0.0006, 0.09, 5), mud, 0.008, -0.075, 0.004);
  drool.castShadow = false;

  const last = new THREE.Vector3();
  let t = 0;
  let gait = 0;
  let hit = 0;
  let presence = 0;
  let mood = { rooted: false, stunned: false, angry: false, windup: 0 };
  return {
    object,
    setShadows() { /* chỉ Quỷ Đa Ảnh có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    animate(dt) {
      t += dt * (mood.stunned ? 0.05 : 1);
      hit = Math.max(0, hit - dt * 6);
      const v = dt > 0 ? Math.min(3, last.distanceTo(object.position) / dt) : 0;
      last.copy(object.position);
      gait += v * dt * 3.4;
      const s = Math.sin(gait) * Math.min(0.75, v * 0.35);
      const w = mood.windup;
      legs[0]!.a.rotation.x = -0.35 + s;
      legs[1]!.a.rotation.x = -0.35 - s;
      for (const l of legs) { l.b.rotation.x = 0.75; l.tip.rotation.x = -0.4; }
      body.position.y = -0.09 - w * 0.08 + Math.abs(Math.cos(gait)) * 0.03 * Math.min(1, v);
      torso.rotation.x = 0.42 - w * 0.5 + Math.sin(t * 2.1) * 0.03;
      torso.rotation.z = Math.sin(t * 1.3) * 0.05 + s * 0.12;
      head.rotation.x = -0.36 + w * 0.15 + (Math.sin(t * 9.3) > 0.94 ? 0.12 : 0);
      head.rotation.z = Math.sin(t * 1.9) * 0.16;
      const reach = -0.55 - w * 1.5;
      armL.a.rotation.x = approach(armL.a.rotation.x, reach + s * 0.8 + Math.sin(t * 2.3) * 0.08, dt * 12);
      armR.a.rotation.x = approach(armR.a.rotation.x, reach - s * 0.8 - Math.sin(t * 2.3) * 0.08, dt * 12);
      armL.b.rotation.x = armR.b.rotation.x = -0.55 + w * 0.35;
      drool.scale.y = 1 + Math.sin(t * 1.1) * 0.5;
      skin.emissive.setHex(mood.angry ? 0x2c0c06 : 0x0a0704).lerp(new THREE.Color(0xffffff), hit * 0.3);
      const solid = presence > 0.995;
      for (const m of mats) { m.opacity = presence; if (m.transparent === solid) { m.transparent = !solid; m.needsUpdate = true; } }
      ember.emissiveIntensity = 1.2 + w * 5;
      mouth.scale.setScalar(1 + w * 0.35 + Math.max(0, Math.sin(t * 9.3) - 0.94) * 3);
    },
    dispose: () => disposeTree(object),
  };
}
