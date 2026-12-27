import * as THREE from 'three';
import { canvasTexture } from './textures';

/** Đầu người nặn bằng công thức: gốc ở cằm (y = 0), mặt hướng +z, đơn vị mét. */
export interface FaceSpec {
  key: string;
  skin: string; lip: string; blush: number;
  /** Bề ngang hàm so với chuẩn. */
  jaw: number;
  brow: number; browW: number;
  eye: number; iris: string;
  nose: number; lips: number;
  stubble: boolean; lashes: boolean;
  /** Mặt quỷ: hốc mắt sâu, miệng há, da nứt. */
  ghost: boolean;
  hair: 'ngan' | 'dai' | 'ru';
  hairColor: string;
}

const EYE_X = 0.0315;
const EYE_Y = 0.1175;
const BALL_R = 0.0122;
const LID = 0.0050;
const gauss = (d: number, s: number) => Math.exp(-(d * d) / (s * s));
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const smax = (a: number, b: number, k: number) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.max(a, b) + h * h * k * 0.25; };

/** Nội suy trơn đơn điệu qua các mốc [y, ...giá trị]. */
export function curve(keys: readonly (readonly number[])[], y: number, col: number): number {
  const n = keys.length;
  if (y <= keys[0]![0]!) return keys[0]![col]!;
  if (y >= keys[n - 1]![0]!) return keys[n - 1]![col]!;
  let i = 0;
  while (y > keys[i + 1]![0]!) i++;
  const slope = (j: number) => (keys[j + 1]![col]! - keys[j]![col]!) / (keys[j + 1]![0]! - keys[j]![0]!);
  const tan = (j: number) => {
    if (j === 0) return slope(0);
    if (j === n - 1) return slope(n - 2);
    const a = slope(j - 1);
    const b = slope(j);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const h = keys[i + 1]![0]! - keys[i]![0]!;
  const t = (y - keys[i]![0]!) / h;
  const t2 = t * t;
  const t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * keys[i]![col]! + (t3 - 2 * t2 + t) * h * tan(i)
    + (3 * t2 - 2 * t3) * keys[i + 1]![col]! + (t3 - t2) * h * tan(i + 1);
}

// y, nửa bề ngang, mép trước, mép sau
const SKULL = [
  [-0.004, 0.012, 0.072, 0.045], [0.003, 0.0270, 0.0815, 0.030], [0.012, 0.0385, 0.0848, 0.014], [0.026, 0.0500, 0.0835, -0.004],
  [0.042, 0.0570, 0.0810, -0.030], [0.056, 0.0595, 0.081, -0.050], [0.075, 0.0630, 0.0815, -0.066], [0.100, 0.0685, 0.0805, -0.082], [0.118, 0.0700, 0.080, -0.090],
  [0.138, 0.0715, 0.0865, -0.096], [0.160, 0.0740, 0.0875, -0.099], [0.185, 0.0710, 0.080, -0.095], [0.208, 0.0580, 0.060, -0.078],
  [0.224, 0.0360, 0.034, -0.050], [0.232, 0.0120, 0.004, -0.018], [0.2335, 0.0004, -0.006, -0.007],
] as const;
const NOSE = [
  [0.0655, 0], [0.0705, 0.007], [0.0745, 0.0185], [0.0805, 0.0235], [0.089, 0.0195], [0.100, 0.0140], [0.112, 0.0088], [0.122, 0.0055], [0.134, 0.003], [0.150, 0],
] as const;

function base(f: FaceSpec, th: number, y: number): [number, number] {
  let w = curve(SKULL, y, 1);
  w *= 1 + (f.jaw - 1) * smooth(0.1, 0.03, y);
  const zf = curve(SKULL, y, 2);
  const zb = curve(SKULL, y, 3);
  const c = (zf + zb) / 2;
  const n = 2 / (2 + 0.35 * smooth(0.02, 0.06, y) * smooth(0.2, 0.15, y));
  const s = Math.sin(th);
  const k = Math.cos(th);
  return [w * Math.sign(s) * Math.abs(s) ** n, c + ((zf - zb) / 2) * Math.sign(k) * Math.abs(k) ** n];
}

/** Mí mắt: khoảng cách tới mép khe mắt, dương là trong khe. */
function slit(f: FaceSpec, x: number, y: number): number {
  const ex = Math.abs(x) - EYE_X;
  const hw = 0.0150 * f.eye;
  const q = Math.max(0, 1 - (ex / hw) ** 2);
  const dy = y - EYE_Y - 0.07 * ex;
  return Math.min(LID * f.eye * q ** 0.75 - dy, dy + 0.0040 * f.eye * q) - Math.max(0, Math.abs(ex) - hw);
}

function relief(f: FaceSpec, x: number, y: number): number {
  const a = Math.abs(x);
  let z = 0;
  // Mũi: sống, đầu, cánh
  const nh = curve(NOSE, y, 1) * f.nose;
  z += nh * Math.exp(-((a / (0.0068 + 0.004 * gauss(y - 0.079, 0.010))) ** 2));
  z += 0.0095 * f.nose * gauss(a - 0.0118, 0.0055) * gauss(y - 0.0765, 0.0062);
  z -= 0.0045 * gauss(a - 0.0065, 0.0032) * gauss(y - 0.0705, 0.0026);
  // Hốc mắt, gờ mày, gò má
  const deep = f.ghost ? 1.7 : 1;
  z -= 0.0080 * deep * gauss(a - 0.030, 0.0175) * gauss(y - 0.1175, 0.0125);
  z -= 0.0035 * gauss(a - 0.0155, 0.006) * gauss(y - 0.120, 0.009);
  z += (f.stubble ? 0.0032 : 0.0016) * gauss(a - 0.028, 0.020) * gauss(y - 0.1365, 0.0065);
  z += 0.0040 * gauss(a - 0.044, 0.018) * gauss(y - 0.096, 0.013);
  if (f.lashes) z += 0.0035 * gauss(a - 0.036, 0.018) * gauss(y - 0.070, 0.018);
  z -= (f.ghost ? 0.0085 : 0.0015) * gauss(a - 0.043, 0.016) * gauss(y - 0.062, 0.017);
  // Vùng miệng
  z += 0.0040 * gauss(a, 0.024) * gauss(y - 0.053, 0.018);
  const m = 0.0235;
  const env = Math.max(0, 1 - (a / m) ** 2) ** 0.7;
  const bow = 0.0012 * gauss(a - 0.0055, 0.004) - 0.0008 * gauss(a, 0.003);
  if (f.ghost) {
    z -= 0.022 * smooth(1.05, 0.75, Math.hypot(a / 0.0165, (y - 0.041) / 0.021));
  } else {
    z += 0.0045 * f.lips * env * gauss(y - 0.0548 - bow, 0.0042);
    z += 0.0058 * f.lips * env * gauss(a, 0.019) * gauss(y - 0.0440, 0.0050);
    z -= 0.0042 * Math.max(0, 1 - (a / 0.0255) ** 2) ** 0.5 * gauss(y - 0.0497 + 0.0008 * gauss(a, 0.006), 0.0013);
  }
  z -= 0.0016 * gauss(a, 0.0028) * gauss(y - 0.0632, 0.005);
  z -= 0.0032 * gauss(a, 0.014) * gauss(y - 0.0345, 0.0052);
  z += 0.0028 * gauss(a, 0.013) * gauss(y - 0.016, 0.010);
  z -= (f.lashes ? 0.0003 : 0.0011) * gauss(a - 0.0235 - (0.07 - y) * 0.25, 0.003) * smooth(0.045, 0.055, y) * smooth(0.08, 0.07, y);
  return z;
}

function eyeCenter(f: FaceSpec): number {
  // Góc quanh trục ứng với x = EYE_X
  let lo = 0;
  let hi = Math.PI / 2;
  for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (base(f, mid, EYE_Y)[0] < EYE_X) lo = mid; else hi = mid; }
  return base(f, lo, EYE_Y)[1] + relief(f, EYE_X, EYE_Y) + 0.0052 - BALL_R * (f.ghost ? 1.25 : 1);
}

function surface(f: FaceSpec, zc: number, th: number, y: number, open: number): THREE.Vector3 {
  const [x, z0] = base(f, th, y);
  if (z0 < 0) return new THREE.Vector3(x, y, z0);
  let z = z0 + relief(f, x, y) * smooth(0, 0.03, z0);
  const a = Math.abs(x);
  if (a > 0.008 && a < 0.058 && y > 0.093 && y < 0.144) {
    const R = BALL_R + 0.0017;
    const d2 = (a - EYE_X) ** 2 + (y - EYE_Y) ** 2;
    if (d2 < R * R) z = smax(z, zc + Math.sqrt(R * R - d2), 0.0030);
    const s = slit(f, x, y);
    // Nếp mí trên
    if (!f.ghost) z -= 0.0012 * gauss(s + 0.0036, 0.0009) * smooth(EYE_Y, EYE_Y + 0.004, y) * smooth(0.021, 0.013, Math.abs(a - EYE_X));
    z -= open * 0.0085 * smooth(-0.0001, 0.0009, s);
  }
  return new THREE.Vector3(x, y, z);
}

/** Các mốc dày hơn quanh mắt, mũi, miệng để nét sắc. */
function spaced(from: number, to: number, n: number, density: (v: number) => number): number[] {
  const cum = [0];
  const N = 2000;
  for (let i = 1; i <= N; i++) cum.push(cum[i - 1]! + density(from + ((i - 0.5) / N) * (to - from)));
  const out: number[] = [];
  let j = 0;
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * cum[N]!;
    while (j < N && cum[j + 1]! < t) j++;
    const k = j >= N ? 0 : (t - cum[j]!) / (cum[j + 1]! - cum[j]!);
    out.push(from + ((Math.min(j, N) + k) / N) * (to - from));
  }
  return out;
}

const TX = 0.085;
const uvOf = (x: number, y: number): [number, number] => [(x + TX) / (2 * TX), (y + 0.01) / 0.25];

function patch(f: FaceSpec, zc: number, ths: number[], ys: number[], back: boolean): THREE.BufferGeometry {
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const blink: number[] = [];
  const e = 0.0004;
  const du = new THREE.Vector3();
  const dv = new THREE.Vector3();
  for (const y of ys) for (const th of ths) {
    const p = surface(f, zc, th, y, 1);
    const edge = back || th === ths[0] || th === ths.at(-1) || y === ys[0] || y === ys.at(-1);
    if (!edge) nor.push(0, 0, 0);
    else {
    du.copy(surface(f, zc, th + e * 8, y, 1)).sub(surface(f, zc, th - e * 8, y, 1));
    dv.copy(surface(f, zc, th, Math.min(0.2335, y + e), 1)).sub(surface(f, zc, th, Math.max(-0.004, y - e), 1));
    const n = du.cross(dv);
    if (n.lengthSq() < 1e-16) n.set(0, y > 0.1 ? 1 : -1, 0);
    n.normalize();
    nor.push(n.x, n.y, n.z);
    }
    pos.push(p.x, p.y, p.z);
    // Nửa sau dùng màu ở mép mặt để không in ngũ quan ra gáy.
    uv.push(...uvOf(back ? Math.abs(base(f, Math.PI / 2, y)[0]) : p.x, y));
    if (!back) blink.push(0, 0, surface(f, zc, th, y, 0).z - p.z);
  }
  const idx: number[] = [];
  const w = ths.length;
  for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < w - 1; i++) {
    const a = j * w + i;
    idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  if (!back) {
    const want = Float32Array.from(nor);
    g.computeVertexNormals();
    const got = g.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < got.count; i++) if (want[i * 3] || want[i * 3 + 1] || want[i * 3 + 2]) got.setXYZ(i, want[i * 3]!, want[i * 3 + 1]!, want[i * 3 + 2]!);
    g.morphAttributes.position = [new THREE.Float32BufferAttribute(blink, 3)];
    g.morphTargetsRelative = true;
  }
  return g;
}

const hairline = (f: FaceSpec, x: number): number => {
  const a = Math.abs(x);
  const top = f.hair === 'ngan' ? 0.186 : 0.189;
  return a < 0.045 ? top - 6 * a * a : a < 0.062 ? top - 0.0122 - (a - 0.045) * 2.0 : f.hair === 'ngan' ? 0.105 : 0.09;
};

function skinTexture(f: FaceSpec): THREE.CanvasTexture | null {
  const S = 1024;
  const k = S / (2 * TX);
  const ky = S / 0.25;
  const X = (x: number) => (x + TX) * k;
  const Y = (y: number) => (0.24 - y) * ky;
  return canvasTexture(S, S, (g, w, h, rnd) => {
    g.fillStyle = f.skin;
    g.fillRect(0, 0, w, h);
    const blob = (x: number, y: number, rx: number, ry: number, c: string, a: number) => {
      g.save();
      g.translate(X(x), Y(y));
      g.scale(rx * k, ry * ky);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      gr.addColorStop(0, c);
      gr.addColorStop(1, c.replace(/[\d.]+\)$/, '0)'));
      g.globalAlpha = a;
      g.fillStyle = gr;
      g.fillRect(-1, -1, 2, 2);
      g.restore();
    };
    const both = (x: number, y: number, rx: number, ry: number, c: string, a: number) => { blob(x, y, rx, ry, c, a); blob(-x, y, rx, ry, c, a); };
    const red = 'rgba(190,60,40,1)';
    if (!f.ghost) {
      both(0.043, 0.088, 0.028, 0.024, red, f.blush);
      blob(0, 0.079, 0.018, 0.014, red, f.blush * 0.9);
      both(0.012, 0.075, 0.009, 0.009, red, f.blush);
      blob(0, 0.016, 0.022, 0.015, red, f.blush * 0.5);
      blob(0, 0.165, 0.055, 0.030, 'rgba(240,205,140,1)', 0.16);
      both(0.030, 0.109, 0.020, 0.010, 'rgba(110,55,60,1)', 0.20);
      both(0.031, 0.128, 0.022, 0.012, 'rgba(120,60,40,1)', 0.22);
      both(0.066, 0.06, 0.022, 0.06, 'rgba(110,60,40,1)', 0.20);
    } else {
      both(0.031, 0.116, 0.027, 0.024, 'rgba(8,10,14,1)', 0.95);
      both(0.031, 0.116, 0.036, 0.034, 'rgba(30,24,40,1)', 0.7);
      blob(0, 0.041, 0.030, 0.034, 'rgba(20,6,8,1)', 1);
      g.fillStyle = '#080203';
      g.beginPath();
      g.ellipse(X(0), Y(0.041), 0.0165 * k, 0.0205 * ky, 0, 0, 7);
      g.fill();
      both(0.045, 0.06, 0.025, 0.035, 'rgba(30,40,44,1)', 0.6);
    }
    // Loang màu và lỗ chân lông
    for (let i = 0; i < 260; i++) blob((rnd() - 0.5) * 0.16, rnd() * 0.2, 0.004 + rnd() * 0.012, 0.004 + rnd() * 0.012, rnd() > 0.5 ? 'rgba(255,220,190,1)' : 'rgba(150,70,50,1)', 0.05);
    for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(90,40,25,.09)' : 'rgba(255,235,215,.08)'; g.fillRect(rnd() * w, rnd() * h, 1.6, 1.6); }
    if (f.stubble) for (let i = 0; i < 5200; i++) {
      const x = (rnd() - 0.5) * 0.12;
      const y = rnd() * 0.07;
      const on = Math.abs(x) < 0.024 ? (y > 0.058 && y < 0.068) || y < 0.036 : y < 0.045 + Math.abs(x) * 0.35;
      if (on) { g.fillStyle = 'rgba(35,32,38,.20)'; g.fillRect(X(x), Y(y), 1.3, 2.2); }
    }
    // Môi
    if (!f.ghost) {
      const m = 0.0235;
      const lip = (upper: boolean) => {
        g.beginPath();
        g.moveTo(X(-m), Y(0.0496));
        for (let i = 0; i <= 40; i++) {
          const x = -m + (i / 40) * 2 * m;
          const q = Math.max(0, 1 - (x / m) ** 2);
          const bow = 0.0013 * gauss(Math.abs(x) - 0.0055, 0.004) - 0.0012 * gauss(x, 0.0028);
          g.lineTo(X(x), Y(upper ? 0.0497 + (0.0068 * q ** 0.8 + bow) * f.lips : 0.0495 - 0.0098 * q ** 0.62 * f.lips));
        }
        for (let i = 40; i >= 0; i--) { const x = -m + (i / 40) * 2 * m; g.lineTo(X(x), Y(0.0497 - 0.0008 * gauss(x, 0.006))); }
        g.closePath();
        g.fill();
      };
      g.save();
      g.filter = 'blur(2.5px)';
      g.fillStyle = f.lip;
      g.globalAlpha = 0.85;
      lip(false);
      g.filter = 'blur(2.5px) brightness(.82)';
      lip(true);
      g.restore();
      for (let i = 0; i < 90; i++) { const x = (rnd() - 0.5) * 0.034; g.strokeStyle = 'rgba(80,20,20,.13)'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(x), Y(0.0405 + rnd() * 0.002)); g.lineTo(X(x * 0.96), Y(0.0555)); g.stroke(); }
      blob(0.004, 0.0445, 0.010, 0.0025, 'rgba(255,225,215,1)', 0.22);
      g.save();
      g.filter = 'blur(1.6px)';
      g.strokeStyle = 'rgba(60,14,14,.85)';
      g.lineWidth = 3.4;
      g.beginPath();
      for (let i = 0; i <= 30; i++) { const x = -0.0245 + (i / 30) * 0.049; g.lineTo(X(x), Y(0.0497 - 0.0008 * gauss(x, 0.006) + (Math.abs(x) > 0.02 ? 0.0006 : 0))); }
      g.stroke();
      g.restore();
    } else {
      // Vết nứt và mạch đen
      for (let i = 0; i < 60; i++) {
        const c = i % 2 ? [EYE_X * (i % 4 > 1 ? 1 : -1), 0.112] : [0, 0.045];
        let a = rnd() * 6.283;
        let x = c[0]! + Math.cos(a) * 0.016;
        let y = c[1]! + Math.sin(a) * 0.018;
        g.strokeStyle = `rgba(20,16,30,${0.25 + rnd() * 0.4})`;
        g.lineWidth = 0.8 + rnd() * 1.8;
        g.beginPath();
        g.moveTo(X(x), Y(y));
        for (let s = 0; s < 12; s++) { a += (rnd() - 0.5) * 1.1; x += Math.cos(a) * 0.003; y += Math.sin(a) * 0.003; g.lineTo(X(x), Y(y)); }
        g.stroke();
      }
      for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
        const x = s * (0.024 + rnd() * 0.016);
        g.strokeStyle = 'rgba(12,8,12,.7)';
        g.lineWidth = 1.5 + rnd() * 3;
        g.beginPath();
        g.moveTo(X(x), Y(0.112));
        g.quadraticCurveTo(X(x + 0.002 * s), Y(0.09), X(x - 0.002 * s), Y(0.085 - rnd() * 0.05));
        g.stroke();
      }
    }
    // Lỗ mũi
    both(0.0066, 0.0700, 0.0046, 0.0026, 'rgba(30,8,6,1)', 0.95);
    both(0.0066, 0.0697, 0.0036, 0.0020, 'rgba(20,4,4,1)', 0.95);
    both(0.0175, 0.077, 0.0035, 0.007, 'rgba(110,45,30,1)', 0.35);
    // Viền mi và khóe mắt
    for (const s of [-1, 1]) {
      const hw = 0.0152 * f.eye;
      const line = (up: boolean, off: number, lw: number, c: string) => {
        g.strokeStyle = c;
        g.lineWidth = lw;
        g.beginPath();
        for (let i = 0; i <= 30; i++) {
          const ex = -hw + (i / 30) * 2 * hw;
          const q = Math.max(0, 1 - (ex / hw) ** 2);
          const dy = 0.07 * ex + (up ? LID * f.eye * q ** 0.75 + off : -0.0040 * f.eye * q - off);
          g.lineTo(X(s * (EYE_X + ex)), Y(EYE_Y + dy));
        }
        g.stroke();
      };
      g.save();
      g.filter = 'blur(1px)';
      line(false, 0.0004, 5, 'rgba(150,70,60,.65)');
      line(true, 0.0003, f.lashes ? 9 : 7, 'rgba(24,12,10,.95)');
      line(false, 0.0002, 1.6, 'rgba(50,24,20,.7)');
      if (!f.ghost) line(true, 0.0037, 2.4, 'rgba(110,55,40,.6)');
      g.restore();
      blob(s * (EYE_X - hw), EYE_Y - 0.001, 0.003, 0.003, 'rgba(190,80,70,1)', 0.7);
      // Lông mày: từng sợi
      for (let i = 0; i < 420 * f.browW; i++) {
        const t = rnd();
        const x = 0.0125 + t * 0.036;
        const arch = 0.1335 + 0.0062 * Math.sin(Math.min(1, t * 1.25) * 1.9) - 0.004 * t * t;
        const thick = 0.0044 * f.browW * (1 - 0.72 * t) * (0.55 + 0.45 * smooth(0, 0.15, t));
        const y = arch + (rnd() - 0.5) * thick * 1.6;
        const len = 0.0035 + rnd() * 0.0035;
        const ang = 1.15 - t * 1.0 + (rnd() - 0.5) * 0.35;
        g.strokeStyle = f.hairColor;
        g.globalAlpha = f.brow * (0.35 + rnd() * 0.55);
        g.lineWidth = 0.9 + rnd() * 0.9;
        g.beginPath();
        g.moveTo(X(s * x), Y(y));
        g.lineTo(X(s * (x + Math.cos(ang) * len)), Y(y + Math.sin(ang) * len * 0.6));
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    // Chân tóc
    for (let i = 0; i < 16000; i++) {
      const x = (rnd() * 2 - 1) * TX;
      const y = hairline(f, x) + rnd() ** 0.8 * 0.022 - 0.001;
      g.strokeStyle = f.hairColor;
      g.globalAlpha = 0.5;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(X(x), Y(y));
      g.lineTo(X(x + 0.001), Y(y + 0.006));
      g.stroke();
    }
    g.globalAlpha = 1;
    g.fillStyle = f.hairColor;
    g.beginPath();
    g.moveTo(0, 0);
    for (let i = 0; i <= 80; i++) { const x = -TX + (i / 80) * 2 * TX; g.lineTo(X(x), Y(hairline(f, x) + 0.007)); }
    g.lineTo(w, 0);
    g.closePath();
    g.fill();
  }, false);
}

const eyeTexture = (f: FaceSpec) => canvasTexture(256, 256, (g, w, h, rnd) => {
  // Cực của quả cầu là con ngươi: v = 1 ở đồng tử.
  g.fillStyle = f.ghost ? '#0c0a0c' : '#e4dcd2';
  g.fillRect(0, 0, w, h);
  if (!f.ghost) for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(180,50,40,.22)'; g.lineWidth = 0.8; g.beginPath(); const x = rnd() * w; g.moveTo(x, h * 0.6); g.lineTo(x + rnd() * 14 - 7, h * (0.32 + rnd() * 0.1)); g.stroke(); }
  const iris = h * (f.ghost ? 0.10 : 0.185);
  g.fillStyle = f.iris;
  g.fillRect(0, 0, w, iris);
  for (let i = 0; i < 160; i++) { g.strokeStyle = rnd() > 0.5 ? 'rgba(200,140,80,.28)' : 'rgba(0,0,0,.3)'; g.lineWidth = 1; g.beginPath(); const x = rnd() * w; g.moveTo(x, 0); g.lineTo(x + rnd() * 4 - 2, iris); g.stroke(); }
  g.fillStyle = 'rgba(15,8,5,.75)';
  g.fillRect(0, iris - 5, w, 7);
  if (!f.ghost) { g.fillStyle = '#060404'; g.fillRect(0, 0, w, h * 0.08); }
}, false);

const hairTexture = () => canvasTexture(64, 128, (g, w, h, rnd) => {
  g.clearRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) {
    const x = 3 + rnd() * (w - 6);
    const l = 120 + rnd() * 135;
    g.strokeStyle = `rgb(${l},${l},${l})`;
    g.lineWidth = 1 + rnd() * 1.8;
    g.beginPath();
    g.moveTo(x, 0);
    g.quadraticCurveTo(x + rnd() * 6 - 3, h / 2, w / 2 + (x - w / 2) * (0.35 + rnd() * 0.65), h * (0.78 + rnd() * 0.22));
    g.stroke();
  }
}, false);

const C = new THREE.Vector3(0, 0.14, -0.006);
const R = new THREE.Vector3(0.0755, 0.0955, 0.0955);
function rand(seed: number): () => number { let s = seed; return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }

/** Tóc là các dải mảnh mọc từ da đầu, chải theo kiểu rồi rũ xuống. */
function hairGeometry(f: FaceSpec): THREE.BufferGeometry {
  const rnd = rand(f.key.length * 977 + 5);
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const short = f.hair === 'ngan';
  const count = short ? 2000 : f.hair === 'dai' ? 1600 : 1300;
  const steps = short ? 5 : 13;
  const c = new THREE.Color(f.hairColor);
  const p = new THREE.Vector3();
  const d = new THREE.Vector3();
  const n = new THREE.Vector3();
  const side = new THREE.Vector3();
  const part = short ? 0.018 : 0.006;
  let made = 0;
  for (let tries = 0; made < count && tries < count * 8; tries++) {
    // Điểm trên da đầu
    const u = rnd() * Math.PI * 2;
    const v = 1 - rnd() ** 1.1 * 1.55;
    const q = Math.sqrt(Math.max(0, 1 - v * v));
    n.set(Math.sin(u) * q, v, Math.cos(u) * q);
    p.copy(n).multiply(R).add(C);
    if (p.z > 0.012 ? p.y < hairline(f, p.x) + 0.002 : p.z > -0.03 && p.y < (short ? 0.128 : 0.11)) continue;
    if (p.y < (short ? 0.075 : 0.09)) continue;
    // Quỷ: chừa khoảng giữa mặt, chỉ vài sợi vắt ngang
    if (f.hair === 'ru' && p.z > 0.02 && Math.abs(p.x) < 0.034 && rnd() > 0.10) continue;
    made++;
    const layer = 0.003 + rnd() * (short ? 0.010 : 0.011);
    const fringe = p.z > 0.035 && p.y > 0.17;
    let len: number;
    if (short) {
      len = fringe ? 0.052 + rnd() * 0.02 : p.y > 0.18 ? 0.05 + rnd() * 0.02 : 0.02 + rnd() * 0.014;
      // Rẽ ngôi lệch, mái hất sang một bên
      d.set(p.x > part ? 0.9 : -0.75, 0.15, fringe ? 0.65 : p.z * 6 - 0.15).addScaledVector(n, 0.35);
      if (p.y < 0.17) d.set(n.x * 0.15, -1, -0.35);
    } else {
      len = f.hair === 'dai' ? 0.34 + rnd() * 0.09 : 0.42 + rnd() * 0.24;
      d.set(p.x > part ? 1 : -1, 0.1, fringe ? 0.25 : -0.25).addScaledVector(n, 0.1);
      // Quỷ: tóc rũ thẳng trước mặt, chừa khe giữa lộ mắt
      if (f.hair === 'ru' && p.z > 0.02) d.set(p.x > 0 ? 0.9 : -0.9, 0, 0.35);
    }
    d.normalize();
    const seg = len / steps;
    const width = (short ? 0.0036 : 0.0048) * (0.6 + rnd() * 0.8);
    const shade = 0.55 + rnd() * 0.75;
    const wob = rnd() * 6.283;
    const at = pos.length / 3;
    const cur = p.clone();
    const front = p.z > (f.hair === 'ru' ? 0.0 : 0.028);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Đẩy ra khỏi sọ
      const e = cur.clone().sub(C);
      const o = layer * (0.35 + 0.65 * Math.min(1, t * 3));
      const l = Math.hypot(e.x / (R.x + o), e.y / (R.y + o), e.z / (R.z + o));
      // Giữ tóc ôm đầu: không chui vào sọ, cũng không vểnh ra ngoài
      const lift = 1 + (short ? 0.10 * t * (fringe ? 1.2 : p.y > 0.19 ? 0.9 : 0.3) : 0.015);
      if (cur.y > C.y - 0.035 && l < 1) e.multiplyScalar(1 / l);
      else if (cur.y > C.y - 0.035 && l > lift) e.multiplyScalar(lift / l);
      else if (cur.y <= C.y - 0.035 && !short) {
        // Dưới thái dương: rũ thẳng, tránh cổ và vai
        const r = Math.hypot(e.x / 0.079, e.z / 0.096);
        const min = 1 + o * 6;
        const max = min + 0.05;
        if (r < min) { e.x *= min / r; e.z *= min / r; } else if (r > max && cur.y > 0) { e.x *= max / r; e.z *= max / r; }
        if (cur.y < 0.0) {
          const push = smooth(0.0, -0.10, cur.y);
          const want = front ? 0.128 : -0.118;
          e.z += (want - e.z) * push * 0.55;
        }
      }
      cur.copy(e).add(C);
      n.set(e.x / R.x, cur.y > 0.1 ? e.y / R.y : 0.1, e.z / R.z).normalize();
      side.crossVectors(d, n).normalize();
      const w = width * (short ? 1 - 0.55 * t : 1 - 0.45 * t * t);
      for (const s of [-1, 1]) {
        pos.push(cur.x + side.x * w * s, cur.y + side.y * w * s, cur.z + side.z * w * s);
        nor.push(...n.clone().addScaledVector(side, 0.28 * s).normalize().toArray());
        uv.push(s * 0.5 + 0.5, 1 - t);
        const b = shade * (0.65 + 0.5 * t);
        col.push(c.r * b, c.g * b, c.b * b);
      }
      if (i < steps) { const a = at + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      // Trọng lực uốn sợi xuống
      d.y -= short ? 0.34 * (cur.y > 0.2 ? 0.8 : 1) : 0.42;
      if (!short) { d.x += Math.sin(wob + t * 5) * 0.035; d.z += Math.cos(wob + t * 4) * 0.03; if (i > 5) { d.x *= 0.6; d.z *= 0.6; } }
      d.normalize();
      cur.addScaledVector(d, seg);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

/** Vành tai: đĩa cong có gờ ngoài và lòng tai lõm. */
function earGeometry(): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 26, 20);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const z = p.getZ(i);
    const r = Math.hypot(y, z);
    let x = p.getX(i) * 0.0045;
    if (p.getX(i) > 0) x += 0.0042 * gauss(r - 0.82, 0.16) - 0.004 * gauss(Math.hypot(y - 0.02, z - 0.15), 0.36) + 0.002 * gauss(Math.hypot(y + 0.05, z + 0.35), 0.2);
    p.setXYZ(i, x, y * (y < 0 ? 0.029 : 0.030), z * (y < 0 ? 0.0125 + 0.006 * (1 + y) : 0.0185));
  }
  g.computeVertexNormals();
  return g;
}

function lashGeometry(f: FaceSpec, zc: number, s: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  const hw = 0.0150 * f.eye;
  const N = 18;
  for (let i = 0; i <= N; i++) {
    const ex = -hw * 0.96 + (i / N) * 2 * hw * 0.98;
    const q = Math.max(0, 1 - (ex / hw) ** 2);
    const y = EYE_Y + 0.07 * ex + LID * f.eye * q ** 0.75;
    const z = zc + Math.sqrt(Math.max(1e-6, (BALL_R + 0.0016) ** 2 - ex * ex - (y - EYE_Y) ** 2));
    const l = (f.lashes ? 0.0042 : 0.0022) * (0.35 + 0.65 * (i / N));
    pos.push(s * (EYE_X + ex), y - 0.0004, z, s * (EYE_X + ex + (ex / hw) * l * 0.55), y + l * 0.35, z + l * 0.85);
    if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

interface Parts {
  front: THREE.BufferGeometry; back: THREE.BufferGeometry; hair: THREE.BufferGeometry; ear: THREE.BufferGeometry;
  lash: THREE.BufferGeometry[]; ball: THREE.BufferGeometry; zc: number;
  skin: THREE.Texture | null; eye: THREE.Texture | null; strand: THREE.Texture | null;
}
// Nặn một lần rồi dùng lại mỗi lần đổi cảnh.
const cache = new Map<string, Parts>();

function build(f: FaceSpec): Parts {
  const old = cache.get(f.key);
  if (old) return old;
  const zc = eyeCenter(f);
  const near = (v: number, c: number, s: number) => gauss(v - c, s);
  const ys = spaced(-0.004, 0.2335, 210, (y) => 1 + 4.5 * near(y, 0.1175, 0.011) + 2.4 * near(y, 0.05, 0.012) + 2 * near(y, 0.074, 0.009));
  const ths = spaced(-Math.PI / 2, Math.PI / 2, 171, (t) => 1 + 1.8 * near(Math.abs(t), 0.42, 0.24) + 1.6 * near(t, 0, 0.2));
  const bys = ys.filter((_, i) => i % 5 === 0 || i === ys.length - 1);
  const bths = spaced(Math.PI / 2, (Math.PI * 3) / 2, 33, () => 1);
  const ball = new THREE.SphereGeometry(BALL_R * (f.ghost ? 1.15 : 1), 24, 24);
  ball.rotateX(Math.PI / 2);
  const parts: Parts = {
    zc, front: patch(f, zc, ths, ys, false), back: patch(f, zc, bths, bys, true), hair: hairGeometry(f), ear: earGeometry(), ball,
    lash: [lashGeometry(f, zc, -1), lashGeometry(f, zc, 1)], skin: skinTexture(f), eye: eyeTexture(f), strand: hairTexture(),
  };
  cache.set(f.key, parts);
  return parts;
}

/** Nặn sẵn lúc vào màn, để mặt quỷ hiện ra không làm khựng hình. */
export const warmHead = (f: FaceSpec): void => { build(f); };

export interface Head {
  group: THREE.Group;
  skin: THREE.MeshStandardMaterial;
  materials: THREE.MeshStandardMaterial[];
  hair: THREE.Mesh;
  eyes: THREE.Mesh[];
  eyeMat: THREE.MeshStandardMaterial;
  /** 0 mở, 1 nhắm. */
  blink(v: number): void;
}

export function createHead(f: FaceSpec): Head {
  const b = build(f);
  const group = new THREE.Group();
  const map = (t: THREE.Texture | null) => (t ? { map: t } : {});
  const skin = new THREE.MeshStandardMaterial({ roughness: f.ghost ? 0.42 : 0.66, ...map(b.skin) });
  const hairMat = new THREE.MeshStandardMaterial({ roughness: f.ghost ? 0.38 : 0.58, vertexColors: true, side: THREE.DoubleSide, alphaTest: b.strand ? 0.35 : 0, ...map(b.strand) });
  const eyeMat = new THREE.MeshStandardMaterial({ roughness: 0.08, ...map(b.eye) });
  const lashMat = new THREE.MeshStandardMaterial({ color: 0x0c0706, roughness: 0.9, side: THREE.DoubleSide });
  const earMat = new THREE.MeshStandardMaterial({ color: f.skin, roughness: 0.56 });
  const add = (g: THREE.BufferGeometry, m: THREE.Material, shadow = true) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.castShadow = shadow;
    group.add(mesh);
    return mesh;
  };
  const front = add(b.front, skin);
  front.receiveShadow = true;
  add(b.back, skin);
  const hair = add(b.hair, hairMat);
  hair.receiveShadow = true;
  const eyes = [-1, 1].map((s) => { const m = add(b.ball, eyeMat, false); m.position.set(s * EYE_X, EYE_Y, b.zc); return m; });
  const lashes = b.lash.map((g) => add(g, lashMat, false));
  for (const s of [-1, 1]) {
    const e = add(b.ear, earMat);
    e.position.set(s * 0.0705, 0.099, -0.010);
    e.scale.x = s;
    e.rotation.y = s * -0.42;
    e.rotation.x = -0.12;
    earMat.side = THREE.DoubleSide;
  }
  return {
    group, skin, hair, eyes, eyeMat, materials: [skin, hairMat, eyeMat, lashMat, earMat],
    blink(v) {
      if (front.morphTargetInfluences) front.morphTargetInfluences[0] = v;
      for (const l of lashes) l.position.y = -0.0088 * f.eye * v;
    },
  };
}
