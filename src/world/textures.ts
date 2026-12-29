import * as THREE from 'three';

type Draw = (g: CanvasRenderingContext2D, w: number, h: number, rnd: () => number) => void;

function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** Vẽ họa tiết bằng canvas. Ngoài trình duyệt (khi kiểm thử) trả null. */
export function canvasTexture(w: number, h: number, draw: Draw, repeat = true): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!, w, h, seeded(w * 31 + h));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

const speckle = (g: CanvasRenderingContext2D, w: number, h: number, rnd: () => number, n: number, a: number) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = rnd() > 0.5 ? `rgba(255,240,210,${a * rnd()})` : `rgba(0,0,0,${a * rnd()})`;
    const s = 1 + rnd() * 3;
    g.fillRect(rnd() * w, rnd() * h, s, s);
  }
};

export const wood = (base: string, line: string, planks = 4): THREE.CanvasTexture | null =>
  canvasTexture(256, 256, (g, w, h, rnd) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    const pw = w / planks;
    for (let p = 0; p < planks; p++) {
      g.fillStyle = `rgba(0,0,0,${rnd() * 0.22})`;
      g.fillRect(p * pw, 0, pw, h);
      g.strokeStyle = line;
      for (let i = 0; i < 9; i++) {
        g.globalAlpha = 0.12 + rnd() * 0.25;
        g.beginPath();
        const x = p * pw + rnd() * pw;
        g.moveTo(x, 0);
        g.bezierCurveTo(x + rnd() * 8 - 4, h / 3, x + rnd() * 8 - 4, (2 * h) / 3, x, h);
        g.stroke();
      }
      g.globalAlpha = 1;
      g.fillStyle = 'rgba(0,0,0,.65)';
      g.fillRect(p * pw, 0, 2, h);
    }
    speckle(g, w, h, rnd, 300, 0.12);
  });

/** Vết loang vẽ cả phần tràn mép sang bên kia, để ghép ô không lộ đường nối. */
function blotch(g: CanvasRenderingContext2D, w: number, h: number, x: number, y: number, r: number, color: string, alpha: number): void {
  g.globalAlpha = alpha;
  for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
    const [cx, cy] = [x + ox, y + oy];
    if (cx + r < 0 || cx - r > w || cy + r < 0 || cy - r > h) continue;
    const s = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    s.addColorStop(0, color);
    s.addColorStop(1, `${color}00`);
    g.fillStyle = s;
    g.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
}

export const plaster = (base: string, stain: string): THREE.CanvasTexture | null =>
  canvasTexture(512, 512, (g, w, h, rnd) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) blotch(g, w, h, rnd() * w, rnd() * h, 20 + rnd() * 120, stain, 0.13);
    g.globalAlpha = 1;
    speckle(g, w, h, rnd, 2600, 0.1);
  });

/** Đất nện lẫn cỏ úa và sỏi. */
export const ground = (base: string, dark: string): THREE.CanvasTexture | null =>
  canvasTexture(512, 512, (g, w, h, rnd) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      blotch(g, w, h, rnd() * w, rnd() * h, 20 + rnd() * 70, dark, 0.4);
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 2600; i++) {
      const l = 30 + rnd() * 60;
      g.fillStyle = rnd() > 0.45 ? `rgba(${l},${l * 0.95},${l * 0.6},.35)` : 'rgba(8,7,5,.4)';
      if (rnd() > 0.5) g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2);
      else g.fillRect(rnd() * w, rnd() * h, 1, 4 + rnd() * 8);
    }
  });

export const tiles = (a: string, b: string): THREE.CanvasTexture | null =>
  canvasTexture(256, 256, (g, w, h, rnd) => {
    const s = w / 4;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      g.fillStyle = (i + j) % 2 ? a : b;
      g.fillRect(i * s, j * s, s, s);
      g.fillStyle = `rgba(0,0,0,${rnd() * 0.25})`;
      g.fillRect(i * s, j * s, s, s);
      g.strokeStyle = 'rgba(0,0,0,.6)';
      g.lineWidth = 2;
      g.strokeRect(i * s, j * s, s, s);
    }
    speckle(g, w, h, rnd, 500, 0.12);
  });

export const rug = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 256, (g, w, h, rnd) => {
    g.fillStyle = '#4c1210';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#b8863b';
    for (const [m, lw] of [[10, 5], [24, 2], [32, 2]] as const) {
      g.lineWidth = lw;
      g.strokeRect(m, m, w - 2 * m, h - 2 * m);
    }
    for (let r = 20; r <= 74; r += 18) { g.beginPath(); g.arc(w / 2, h / 2, r, 0, 7); g.stroke(); }
    speckle(g, w, h, rnd, 1400, 0.2);
  }, false);

export const sign = (text: string, bg: string, fg: string, w = 512, h = 128): THREE.CanvasTexture | null =>
  canvasTexture(w, h, (g, cw, ch, rnd) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, cw, ch);
    speckle(g, cw, ch, rnd, 500, 0.15);
    g.strokeStyle = fg;
    g.lineWidth = 5;
    g.strokeRect(10, 10, cw - 20, ch - 20);
    g.fillStyle = fg;
    g.font = `700 ${Math.round(ch * 0.46)}px "Palatino Linotype", Palatino, Cambria, "Times New Roman", serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, cw / 2, ch / 2 + 4, cw - 50);
  }, false);

export const scroll = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 384, (g, w, h, rnd) => {
    g.fillStyle = '#c9ad78';
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, rnd, 1800, 0.12);
    g.strokeStyle = 'rgba(40,24,12,.75)';
    for (let k = 0; k < 6; k++) {
      const y = 50 + k * 54;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(14, y + 26);
      for (let x = 14; x < w - 14; x += 22) g.lineTo(x + 11, y + (rnd() * 34 - 8));
      g.lineTo(w - 14, y + 26);
      g.stroke();
      g.fillStyle = '#a32315';
      g.beginPath();
      g.arc(30 + rnd() * (w - 60), y + 14, 6, 0, 7);
      g.fill();
    }
  }, false);

export const talisman = (): THREE.CanvasTexture | null =>
  canvasTexture(64, 128, (g, w, h) => {
    g.fillStyle = '#e8bd48';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#b01c10';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(14, 14); g.lineTo(50, 14); g.moveTo(32, 10); g.lineTo(32, 112);
    g.moveTo(12, 34); g.lineTo(52, 34); g.moveTo(16, 50); g.quadraticCurveTo(60, 58, 18, 72);
    g.quadraticCurveTo(4, 86, 50, 94);
    g.stroke();
  }, false);

/** Ảnh chụp cả nhà họ Tô: bốn khuôn mặt đã bị khoanh mực đỏ. */
export const familyPhoto = (): THREE.CanvasTexture | null =>
  canvasTexture(512, 360, (g, w, h, rnd) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#5b4a36');
    bg.addColorStop(1, '#2c2118');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    const who: [number, number, number, string, boolean][] = [
      [150, 130, 1, '#2b2a30', true], [256, 118, 1.05, '#1d1d22', false], [362, 130, 1, '#5a2430', true],
      [92, 196, 1, '#6a5a48', true], [205, 206, 1, '#3d4a3a', true], [312, 206, 0.92, '#c9b8a0', false], [420, 200, 0.95, '#38445c', false],
    ];
    for (const [x, y, s, coat, ill] of who) {
      g.fillStyle = coat;
      g.beginPath(); g.moveTo(x - 46 * s, h); g.lineTo(x - 42 * s, y + 52 * s); g.quadraticCurveTo(x, y + 24 * s, x + 42 * s, y + 52 * s); g.lineTo(x + 46 * s, h); g.fill();
      g.fillStyle = '#b89672';
      g.beginPath(); g.ellipse(x, y, 19 * s, 25 * s, 0, 0, 7); g.fill();
      g.fillStyle = '#17120e';
      g.beginPath(); g.ellipse(x, y - 13 * s, 21 * s, 17 * s, 0, Math.PI, 0); g.fill();
      g.fillStyle = 'rgba(30,18,10,.75)';
      for (const d of [-7, 7]) { g.beginPath(); g.ellipse(x + d * s, y - 1, 3 * s, 2 * s, 0, 0, 7); g.fill(); }
      g.fillRect(x - 5 * s, y + 12 * s, 10 * s, 1.6);
      if (ill) { g.strokeStyle = 'rgba(190,20,12,.9)'; g.lineWidth = 4; g.beginPath(); g.ellipse(x + rnd() * 4, y, 33 * s, 37 * s, rnd(), 0, 6.1); g.stroke(); }
    }
  }, false);

/** Bóng người đứng, chân ở mép dưới ảnh. */
export const silhouette = (): THREE.CanvasTexture | null =>
  canvasTexture(128, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.filter = 'blur(4px)';
    g.fillStyle = '#fff';
    g.beginPath();
    g.ellipse(64, 40, 17, 22, 0, 0, 7);
    g.fill();
    g.beginPath();
    g.moveTo(56, 56); g.quadraticCurveTo(24, 66, 24, 100); g.lineTo(20, 158); g.lineTo(32, 160); g.lineTo(38, 112);
    g.lineTo(40, 168); g.lineTo(44, 248); g.lineTo(58, 248); g.lineTo(64, 176); g.lineTo(70, 248); g.lineTo(84, 248);
    g.lineTo(88, 168); g.lineTo(90, 112); g.lineTo(96, 160); g.lineTo(108, 158); g.lineTo(104, 100);
    g.quadraticCurveTo(104, 66, 72, 56);
    g.fill();
  }, false);

/** Dấu mũi chân, không có gót. */
export const toePrints = (): THREE.CanvasTexture | null =>
  canvasTexture(128, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(210,205,190,.85)';
    for (let i = 0; i < 6; i++) {
      const x = i % 2 ? 84 : 44;
      const y = 40 + i * 82;
      g.beginPath();
      g.ellipse(x, y + 14, 13, 16, 0, 0, 7);
      g.fill();
      for (let t = 0; t < 5; t++) {
        g.beginPath();
        g.arc(x - 12 + t * 6, y - 8 + Math.abs(t - 1.5) * 2, 3.4, 0, 7);
        g.fill();
      }
    }
  }, false);

export const glow = (): THREE.CanvasTexture | null =>
  canvasTexture(64, 64, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.3, 'rgba(255,255,255,.55)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  }, false);

/** Dấu bàn tay rải theo một đường bò. small: tay trẻ sơ sinh. */
export const handPrints = (color: string, small = false): THREE.CanvasTexture | null =>
  canvasTexture(512, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = color;
    const k = small ? 0.62 : 1;
    const n = small ? 9 : 6;
    for (let i = 0; i < n; i++) {
      g.save();
      g.translate(34 + (i * (w - 68)) / (n - 1), h / 2 + (i % 2 ? 48 : -48) * (small ? 0.8 : 1));
      g.rotate(Math.PI / 2 + Math.sin(i * 2.1) * 0.35);
      g.scale(k, k);
      g.beginPath(); g.ellipse(0, 8, 17, 19, 0, 0, 7); g.fill();
      for (let f = 0; f < 4; f++) { g.beginPath(); g.ellipse(-14 + f * 9.4, -25 - (f === 1 || f === 2 ? 6 : 0), small ? 4.6 : 3.8, small ? 11 : 17, (f - 1.5) * 0.13, 0, 7); g.fill(); }
      g.beginPath(); g.ellipse(24, 0, 4.4, 13, 0.85, 0, 7); g.fill();
      g.restore();
    }
  }, false);

/** Lưỡi đao gỉ. */
export const rust = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 256, (g, w, h, rnd) => {
    g.fillStyle = '#6a6460';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const [x, y, r] = [rnd() * w, rnd() * h, 3 + rnd() ** 2 * 34];
      const s = g.createRadialGradient(x, y, 0, x, y, r);
      s.addColorStop(0, ['rgba(96,44,20,.6)', 'rgba(40,18,12,.65)', 'rgba(150,140,130,.4)'][Math.floor(rnd() * 3)]!);
      s.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = s;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });

/** Tranh rước dâu: đoàn người không mặt đi về cái cổng trên hẹp dưới rộng; dấu triện nhòe nước. */
export const bridePainting = (): THREE.CanvasTexture | null =>
  canvasTexture(1024, 640, (g, w, h, rnd) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#a58d5e');
    bg.addColorStop(1, '#7d6440');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, rnd, 2600, 0.12);
    // Núi mờ
    for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(50,44,34,${0.12 + i * 0.04})`; g.beginPath(); g.moveTo(i * 190 - 60, 330); g.quadraticCurveTo(i * 190 + 70, 90 + (i % 3) * 40, i * 190 + 260, 330); g.fill(); }
    g.fillStyle = 'rgba(60,46,28,.4)';
    g.fillRect(0, 470, w, 170);
    // Cổng: cỗ quan tài dựng đứng
    g.fillStyle = '#241109';
    g.beginPath(); g.moveTo(828, 150); g.lineTo(916, 150); g.lineTo(952, 520); g.lineTo(792, 520); g.fill();
    g.fillStyle = '#5e130e';
    g.beginPath(); g.moveTo(842, 172); g.lineTo(902, 172); g.lineTo(932, 512); g.lineTo(812, 512); g.fill();
    g.strokeStyle = '#120604'; g.lineWidth = 4; g.beginPath(); g.moveTo(872, 172); g.lineTo(872, 512); g.stroke();
    g.fillStyle = '#d2b06a'; for (const x of [860, 884]) { g.beginPath(); g.arc(x, 360, 6, 0, 7); g.fill(); }
    const man = (x: number, y: number, s: number, coat: string, face: string) => {
      g.fillStyle = coat; g.beginPath(); g.moveTo(x - 24 * s, y); g.quadraticCurveTo(x - 20 * s, y - 80 * s, x, y - 88 * s); g.quadraticCurveTo(x + 20 * s, y - 80 * s, x + 24 * s, y); g.fill();
      g.fillStyle = face; g.beginPath(); g.ellipse(x, y - 103 * s, 12 * s, 16 * s, 0, 0, 7); g.fill();
      g.fillStyle = '#15100c'; g.beginPath(); g.ellipse(x, y - 113 * s, 14 * s, 9 * s, 0, 0, 7); g.fill();
    };
    // Kiệu hoa
    g.fillStyle = '#8e1711'; g.fillRect(330, 330, 150, 170);
    g.fillStyle = '#5a0c09'; g.beginPath(); g.moveTo(305, 335); g.lineTo(405, 265); g.lineTo(505, 335); g.fill();
    g.fillStyle = '#c69a48'; g.fillRect(326, 330, 158, 9); g.fillRect(230, 425, 350, 8);
    g.fillStyle = '#2b0605'; g.fillRect(372, 372, 66, 100);
    for (const [i, x] of [60, 130, 200, 262, 548, 612, 682, 748].entries()) man(x, 540 + (i % 2) * 22, 1.05, i % 3 ? '#8a1a14' : '#23303a', '#cdbb92');
    // Hai người vừa mất hồn: có mắt
    for (const x of [130, 612]) { g.fillStyle = '#20140c'; for (const s of [-5, 5]) { g.beginPath(); g.arc(x + s, 432 + (x === 130 ? 22 : 22), 2.2, 0, 7); g.fill(); } }
    g.fillStyle = 'rgba(178,24,14,.85)'; g.fillRect(36, 40, 92, 92);
    g.strokeStyle = '#a58d5e'; g.lineWidth = 6; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(48 + i * 22, 50); g.lineTo(48 + i * 22, 122); g.stroke(); }
    const wash = g.createRadialGradient(118, 118, 4, 118, 118, 74);
    wash.addColorStop(0, 'rgba(165,141,94,1)'); wash.addColorStop(0.7, 'rgba(165,120,84,.85)'); wash.addColorStop(1, 'rgba(165,141,94,0)');
    g.fillStyle = wash; g.fillRect(36, 36, 170, 170);
  }, false);

/** Một khuôn mặt đàn bà vẽ đi vẽ lại trên vách. */
export const wallFaces = (): THREE.CanvasTexture | null =>
  canvasTexture(1024, 512, (g, w, h, rnd) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,90,80,.95)';
    g.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const [x, y, s] = [80 + (i % 7) * 143 + rnd() * 24, 130 + Math.floor(i / 7) * 240 + rnd() * 30, 0.75 + rnd() * 0.4];
      g.save(); g.translate(x, y); g.rotate((rnd() - 0.5) * 0.4); g.scale(s, s); g.lineWidth = 4;
      g.beginPath(); g.ellipse(0, 0, 44, 60, 0, 0, 7); g.stroke();
      g.beginPath(); g.moveTo(-50, 20); g.bezierCurveTo(-70, -90, 70, -90, 50, 20); g.stroke();
      for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 17, -6, 10, 5, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(k * 17, 2); g.lineTo(k * 17 + rnd() * 4, 44 + rnd() * 40); g.stroke(); }
      g.beginPath(); g.moveTo(-10, 30); g.quadraticCurveTo(0, 24, 10, 30); g.stroke();
      g.restore();
    }
  }, false);

/** Khăn đen hoa đỏ. */
export const scarfCloth = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 256, (g, w, h, rnd) => {
    g.fillStyle = '#0b090b';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      const [x, y] = [rnd() * w, rnd() * h];
      g.fillStyle = i % 3 ? '#9c1218' : '#5e0a10';
      for (let p = 0; p < 5; p++) { g.beginPath(); g.ellipse(x + Math.cos(p * 1.257) * 9, y + Math.sin(p * 1.257) * 9, 9, 6, p * 1.257, 0, 7); g.fill(); }
    }
  });

/** Mặt người giấy: trắng trơn với hai chấm má, hoặc gương mặt thật đang hoảng sợ. */
export const paperFace = (real: boolean): THREE.CanvasTexture | null =>
  canvasTexture(128, 160, (g, w, h) => {
    g.fillStyle = real ? '#cfe4d8' : '#e6e0d0';
    g.fillRect(0, 0, w, h);
    if (!real) { g.fillStyle = 'rgba(196,40,36,.75)'; for (const x of [30, 98]) { g.beginPath(); g.arc(x, 98, 13, 0, 7); g.fill(); } return; }
    g.strokeStyle = '#1b2420'; g.lineWidth = 4;
    for (const x of [42, 86]) {
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 66, 13, 10, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#101512'; g.beginPath(); g.arc(x, 66, 5, 0, 7); g.fill();
      g.beginPath(); g.moveTo(x - 14, x < 60 ? 50 : 42); g.lineTo(x + 14, x < 60 ? 42 : 50); g.stroke();
    }
    g.beginPath(); g.moveTo(64, 72); g.lineTo(59, 92); g.lineTo(67, 93); g.stroke();
    g.fillStyle = '#2a1210'; g.beginPath(); g.ellipse(64, 120, 13, 16, 0, 0, 7); g.fill();
  }, false);

/** Thành phố nhìn từ tầng 14. */
export const cityNight = (): THREE.CanvasTexture | null =>
  canvasTexture(512, 256, (g, w, h, rnd) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#070a16');
    sky.addColorStop(1, '#2b2436');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      const bw = 18 + rnd() * 34;
      const bh = 40 + rnd() * 150;
      const x = rnd() * w - 10;
      g.fillStyle = i % 2 ? '#0b0d15' : '#10121c';
      g.fillRect(x, h - bh, bw, bh);
      for (let y = h - bh + 6; y < h; y += 8) for (let q = x + 4; q < x + bw - 4; q += 7) if (rnd() > 0.72) { g.fillStyle = rnd() > 0.3 ? 'rgba(255,196,110,.75)' : 'rgba(150,200,255,.6)'; g.fillRect(q, y, 3, 4); }
    }
  }, false);

/** Màn hình livestream đã bị khóa. */
export const deadStream = (): THREE.CanvasTexture | null =>
  canvasTexture(512, 288, (g, w, h, rnd) => {
    g.fillStyle = '#140a16';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#d8cfd6';
    g.beginPath(); g.ellipse(170, 128, 50, 64, 0, 0, 7); g.fill();
    g.fillStyle = '#b81a24';
    for (const s of [-1, 1]) { g.beginPath(); g.arc(170 + s * 29, 146, 12, 0, 7); g.fill(); }
    g.fillStyle = '#050305';
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(170 + s * 19, 116, 9, 6, 0, 0, 7); g.fill(); }
    g.strokeStyle = '#7c0f18'; g.lineWidth = 3; g.beginPath(); g.arc(170, 150, 20, 0.35, 2.8); g.stroke();
    for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(255,255,255,${0.2 + rnd() * 0.3})`; g.fillRect(330, 34 + i * 20, 50 + rnd() * 110, 7); }
    g.fillStyle = 'rgba(180,16,20,.92)';
    g.fillRect(0, h - 56, w, 40);
    g.fillStyle = '#fff';
    g.font = '700 24px "Segoe UI", Arial, sans-serif';
    g.textAlign = 'center';
    g.fillText('TÀI KHOẢN ĐÃ BỊ KHÓA', w / 2, h - 28);
  }, false);

/** Ảnh thờ đen trắng: cô gái bị ép cười. */
export const deadPortrait = (): THREE.CanvasTexture | null =>
  canvasTexture(192, 256, (g, w, h, rnd) => {
    g.fillStyle = '#77756f'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#121214'; g.beginPath(); g.ellipse(96, 104, 58, 74, 0, 0, 7); g.fill(); g.fillRect(40, 104, 112, 110);
    g.fillStyle = '#c4c2ba'; g.beginPath(); g.ellipse(96, 112, 38, 50, 0, 0, 7); g.fill();
    g.fillStyle = '#c4c2ba'; g.fillRect(84, 150, 24, 40);
    g.fillStyle = '#2a2a2e'; g.beginPath(); g.moveTo(16, h); g.quadraticCurveTo(30, 184, 96, 180); g.quadraticCurveTo(162, 184, 176, h); g.fill();
    g.fillStyle = '#0a0a0c'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(96 + s * 15, 106, 6, 4, 0, 0, 7); g.fill(); }
    g.strokeStyle = '#3a2024'; g.lineWidth = 2.4; g.beginPath(); g.arc(96, 124, 19, 0.3, 2.84); g.stroke();
    speckle(g, w, h, rnd, 900, 0.18);
  }, false);

/** Mặt đứng cao ốc ban đêm, lác đác cửa sổ còn đèn. */
export const facade = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 512, (g, w, h, rnd) => {
    g.fillStyle = '#0b0d14';
    g.fillRect(0, 0, w, h);
    for (let y = 6; y < h - 6; y += 16) for (let x = 8; x < w - 8; x += 20) {
      const k = rnd();
      g.fillStyle = k > 0.86 ? 'rgba(255,196,116,.85)' : k > 0.78 ? 'rgba(150,190,230,.55)' : 'rgba(34,40,56,.9)';
      g.fillRect(x, y, 13, 9);
    }
  });

/** Khuôn mặt trồi lên từ vữa xi măng, miệng cười tới mang tai. */
export const cementFace = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 256, (g, w, h, rnd) => {
    g.clearRect(0, 0, w, h);
    const shade = (x: number, y: number, rx: number, ry: number, c: string, a: number) => {
      g.save(); g.translate(x, y); g.scale(rx, ry);
      const s = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      s.addColorStop(0, c); s.addColorStop(0.6, c); s.addColorStop(1, `${c}00`);
      g.globalAlpha = a; g.fillStyle = s; g.fillRect(-1, -1, 2, 2); g.restore();
    };
    shade(132, 136, 88, 108, '#1c1b19', 0.75);
    shade(126, 128, 82, 102, '#77746c', 0.95);
    shade(108, 84, 58, 34, '#97948a', 0.5);
    for (const s of [-1, 1]) { shade(128 + s * 32, 104, 22, 17, '#0c0b0a', 0.95); shade(128 + s * 44, 146, 22, 16, '#97948a', 0.55); }
    shade(128, 130, 13, 26, '#8f8c82', 0.7);
    shade(128, 150, 15, 6, '#1a1917', 0.7);
    g.strokeStyle = '#0c0b0a'; g.lineCap = 'round';
    g.lineWidth = 9; g.beginPath(); g.moveTo(70, 156); g.quadraticCurveTo(128, 226, 186, 156); g.stroke();
    g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(84 + i * 11, 172 + Math.sin((i / 8) * Math.PI) * 16); g.lineTo(84 + i * 11, 184 + Math.sin((i / 8) * Math.PI) * 16); g.stroke(); }
    for (let i = 0; i < 14; i++) { g.globalAlpha = 0.5; g.beginPath(); let x = 50 + rnd() * 156; let y = 40 + rnd() * 170; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += rnd() * 24 - 12; y += rnd() * 20 - 6; g.lineTo(x, y); } g.stroke(); }
    g.globalAlpha = 1;
  }, false);

/** Đất sét khô nứt chân chim. */
export const dryClay = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 256, (g, w, h, rnd) => {
    g.fillStyle = '#6a4c36';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) blotch(g, w, h, rnd() * w, rnd() * h, 14 + rnd() * 30, rnd() > 0.5 ? '#8a6a4e' : '#2e1c12', 0.3);
    g.globalAlpha = 1;
    g.strokeStyle = '#0e0704';
    g.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      let x = rnd() * w;
      let y = rnd() * h;
      let a = rnd() * 6.28;
      g.lineWidth = 0.8 + rnd() * 1.8;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 7; k++) { a += rnd() * 1.5 - 0.75; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); }
      g.stroke();
    }
    speckle(g, w, h, rnd, 900, 0.2);
  });

/** Mặt nước gợn, dùng làm độ nổi. */
export const ripples = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 256, (g, w, h, rnd) => {
    g.fillStyle = '#808080';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) blotch(g, w, h, rnd() * w, rnd() * h, 10 + rnd() * 34, rnd() > 0.5 ? '#ffffff' : '#000000', 0.3);
    g.globalAlpha = 1;
  });

/** Da lươn: nâu đen bóng, lốm đốm vàng. */
export const eelSkin = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 256, (g, w, h, rnd) => {
    g.fillStyle = '#6e6444';
    g.fillRect(0, 0, w, h);
    const s = g.createLinearGradient(0, 0, w, 0);
    s.addColorStop(0, 'rgba(18,16,12,.95)'); s.addColorStop(0.28, 'rgba(30,26,16,.7)'); s.addColorStop(0.5, 'rgba(170,146,84,.35)'); s.addColorStop(0.72, 'rgba(30,26,16,.7)'); s.addColorStop(1, 'rgba(18,16,12,.95)');
    g.fillStyle = s;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) blotch(g, w, h, rnd() * w, rnd() * h, 3 + rnd() * 9, rnd() > 0.45 ? '#14110a' : '#a08a48', 0.45);
    g.globalAlpha = 1;
  });

/** Tờ rơi tìm trẻ lạc: ô ảnh mờ và mấy dòng chữ. */
export const missingPoster = (title: string): THREE.CanvasTexture | null =>
  canvasTexture(192, 256, (g, w, h, rnd) => {
    g.fillStyle = '#cfc6b0'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#8a1a14'; g.font = '700 30px "Segoe UI", Arial, sans-serif'; g.textAlign = 'center'; g.fillText(title, w / 2, 38);
    g.fillStyle = '#7d8790'; g.fillRect(46, 54, 100, 112);
    g.fillStyle = '#c9ab92'; g.beginPath(); g.ellipse(96, 104, 25, 31, 0, 0, 7); g.fill();
    g.fillStyle = '#17120f'; g.beginPath(); g.ellipse(96, 84, 28, 17, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#31506e'; g.fillRect(62, 138, 68, 28);
    g.fillStyle = '#17120f'; for (const s of [-1, 1]) { g.beginPath(); g.arc(96 + s * 9, 104, 2.6, 0, 7); g.fill(); }
    for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(30,26,22,.65)'; g.fillRect(24, 182 + i * 13, 90 + rnd() * 54, 5); }
    speckle(g, w, h, rnd, 700, 0.2);
  }, false);

/** Màn hình trò chuyện: bên gửi chỉ lặp lại hai chữ. */
export const chatScreen = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 384, (g, w, h) => {
    g.fillStyle = '#0b1118'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#16202c'; g.fillRect(0, 0, w, 44);
    g.fillStyle = '#d8e2ea'; g.font = '600 20px "Segoe UI", Arial, sans-serif'; g.fillText('Hải Đào', 50, 29);
    g.fillStyle = '#4a5a68'; g.beginPath(); g.arc(26, 22, 13, 0, 7); g.fill();
    for (let i = 0; i < 6; i++) {
      const y = 60 + i * 54;
      g.fillStyle = i === 5 ? '#5a1216' : '#233140';
      g.fillRect(16, y, 116 + (i % 2) * 14, 38);
      g.fillStyle = i === 5 ? '#ffb8b0' : '#dfe8ee'; g.font = '500 20px "Segoe UI", Arial, sans-serif'; g.fillText('mở cửa', 30, y + 26);
    }
  }, false);

/** Nhiễu sóng, thấp thoáng một khuôn mặt áp sát mặt kính. */
export const staticFace = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 192, (g, w, h, rnd) => {
    g.fillStyle = '#0a1014'; g.fillRect(0, 0, w, h);
    const s = g.createRadialGradient(128, 96, 6, 128, 96, 92);
    s.addColorStop(0, 'rgba(176,206,208,.95)'); s.addColorStop(0.62, 'rgba(92,124,130,.7)'); s.addColorStop(1, 'rgba(8,14,18,0)');
    g.fillStyle = s; g.save(); g.translate(128, 98); g.scale(0.72, 1); g.translate(-128, -96); g.fillRect(0, 0, w, h); g.restore();
    g.fillStyle = '#020506';
    for (const k of [-1, 1]) { g.beginPath(); g.ellipse(128 + k * 25, 82, 13, 17, 0, 0, 7); g.fill(); }
    g.beginPath(); g.ellipse(128, 138, 13, 25, 0, 0, 7); g.fill();
    for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(0,0,0,${0.18 + rnd() * 0.3})`; g.fillRect(0, y, w, 1.4); }
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(200,230,235,${rnd() * 0.3})`; g.fillRect(rnd() * w, rnd() * h, 2, 1); }
    for (let i = 0; i < 4; i++) { const y = rnd() * h; const d = rnd() * 26 - 13; g.drawImage(g.canvas, 0, y, w, 9, d, y, w, 9); }
  }, false);

/** Da cũ như giấy dầu, có vân tay và đường chỉ khâu. */
export const oldHide = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 256, (g, w, h, rnd) => {
    g.fillStyle = '#b08a4c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) blotch(g, w, h, rnd() * w, rnd() * h, 12 + rnd() * 40, rnd() > 0.5 ? '#d8b878' : '#5e3f1c', 0.28);
    g.globalAlpha = 1;
    g.strokeStyle = 'rgba(58,34,12,.4)'; g.lineWidth = 1;
    for (let k = 0; k < 5; k++) { const [x, y] = [rnd() * w, rnd() * h]; for (let r = 3; r < 26; r += 3) { g.beginPath(); g.ellipse(x, y, r * 0.7, r, 0.3, 0, 7); g.stroke(); } }
    g.strokeStyle = '#2e1a0a'; g.lineWidth = 2.4;
    for (const x of [64, 190]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 6, h); g.stroke(); for (let y = 6; y < h; y += 15) { g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 13, y + 5); g.stroke(); } }
    speckle(g, w, h, rnd, 500, 0.12);
  });

/** Nhìn từ tầng bốn xuống: sân trường tối, hồ nhân tạo cong như lưỡi liềm. */
export const sickleLake = (): THREE.CanvasTexture | null =>
  canvasTexture(512, 320, (g, w, h, rnd) => {
    const s = g.createLinearGradient(0, 0, 0, h);
    s.addColorStop(0, '#101a2a'); s.addColorStop(0.3, '#0a1118'); s.addColorStop(1, '#060a0c');
    g.fillStyle = s; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) { const x = i * 44; const y = 60 - rnd() * 30; g.fillStyle = '#05080c'; g.fillRect(x, y, 38, 92 - y); g.fillStyle = 'rgba(255,214,140,.55)'; for (let k = 0; k < 5; k++) if (rnd() > 0.5) g.fillRect(x + 5 + (k % 3) * 11, y + 8 + Math.floor(k / 3) * 13, 4, 5); }
    g.save(); g.translate(250, 208); g.scale(1, 0.44);
    g.fillStyle = '#5f86a4';
    g.beginPath(); g.arc(0, 0, 178, 0.35, Math.PI + 0.75); g.quadraticCurveTo(-70, 96, 167, 61); g.fill();
    g.strokeStyle = 'rgba(214,236,255,.75)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 172, 0.5, Math.PI + 0.5); g.stroke();
    g.restore();
    for (let i = 0; i < 70; i++) { g.fillStyle = '#04070a'; g.beginPath(); g.arc(rnd() * w, 92 + rnd() * 30, 5 + rnd() * 9, 0, 7); g.fill(); }
  }, false);

/** Khung hình quay đêm: bốn người đứng bốn góc, sau lưng ai cũng có một mái tóc dài rủ xuống. */
export const nightFilm = (): THREE.CanvasTexture | null =>
  canvasTexture(384, 240, (g, w, h, rnd) => {
    g.fillStyle = '#0d2415'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,220,150,.25)'; g.lineWidth = 2; g.strokeRect(70, 34, 244, 118); for (const [a, b, c, d] of [[0, 0, 70, 34], [w, 0, 314, 34], [0, h, 70, 152], [w, h, 314, 152]] as const) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    for (const [x, y, k] of [[52, 196, 1.25], [118, 146, 0.8], [266, 146, 0.8], [334, 196, 1.25]] as const) {
      g.fillStyle = 'rgba(0,8,3,.95)';
      for (let i = 0; i < 26; i++) g.fillRect(x - 17 * k + i * 1.3 * k, 0, 1.2, y - 62 * k + rnd() * 74 * k);
      g.fillStyle = '#9ae0a8'; g.beginPath(); g.arc(x, y - 72 * k, 11 * k, 0, 7); g.fill();
      g.fillStyle = '#5fa873'; g.beginPath(); g.ellipse(x, y - 34 * k, 17 * k, 30 * k, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(0,8,3,.9)'; for (let i = 0; i < 9; i++) g.fillRect(x - 13 * k + i * 3.1 * k, y - 84 * k, 1.1, 34 * k + rnd() * 26 * k);
    }
    for (let y = 0; y < h; y += 3) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y, w, 1.2); }
    g.fillStyle = '#e04030'; g.beginPath(); g.arc(20, 18, 6, 0, 7); g.fill();
    g.fillStyle = '#c8f0d0'; g.font = '600 15px Consolas, monospace'; g.fillText('00:04:44', 34, 23);
  }, false);

/** Giấy nợ viết tay, dưới góc có dấu tay nâu. */
export const debtNote = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 340, (g, w, h, rnd) => {
    g.fillStyle = '#c9b98e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) blotch(g, w, h, rnd() * w, rnd() * h, 20 + rnd() * 40, '#7a6236', 0.2);
    g.globalAlpha = 1;
    g.fillStyle = '#2a1c12'; g.font = '700 30px "Times New Roman", serif'; g.textAlign = 'center'; g.fillText('GIẤY NỢ', w / 2, 46);
    g.textAlign = 'left'; g.font = 'italic 19px "Times New Roman", serif';
    ['Cược: một căn nhà', 'Cược: ba sào ruộng', 'Cược: con trâu', 'Cược: xương của tôi', 'Thắng ván này là gỡ.'].forEach((s, i) => { g.fillText(s, 26, 92 + i * 34); if (i < 3) g.fillRect(24, 86 + i * 34, 176, 1.6); });
    g.fillStyle = 'rgba(84,32,16,.75)'; g.beginPath(); g.ellipse(186, 288, 17, 24, 0.2, 0, 7); g.fill();
    g.strokeStyle = '#c9b98e'; g.lineWidth = 1.3; for (let r = 4; r < 22; r += 4) { g.beginPath(); g.ellipse(186, 288, r * 0.7, r, 0.2, 0, 7); g.stroke(); }
  }, false);

/** Bia đá: vài nét khắc đã mòn, chỉ còn đọc được con số. */
export const debtStone = (n: string): THREE.CanvasTexture | null =>
  canvasTexture(192, 300, (g, w, h, rnd) => {
    g.fillStyle = '#5c5a54'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) blotch(g, w, h, rnd() * w, rnd() * h, 12 + rnd() * 40, rnd() > 0.5 ? '#2e3328' : '#7c796f', 0.3);
    g.globalAlpha = 1;
    g.strokeStyle = '#26241f'; g.lineWidth = 4; g.strokeRect(20, 24, w - 40, h - 48);
    g.fillStyle = '#1b1915'; g.font = '700 34px "Times New Roman", serif'; g.textAlign = 'center'; g.fillText('NỢ', w / 2, 92); g.fillText(n, w / 2, 148);
    speckle(g, w, h, rnd, 700, 0.2);
  }, false);

/** Gương mặt rất lớn ngủ dưới đáy hồ: gò má hóp, mí sụp, tóc là rong. */
export const drownedGiant = (): THREE.CanvasTexture | null =>
  canvasTexture(512, 640, (g, w, h, rnd) => {
    g.clearRect(0, 0, w, h);
    const blob = (x: number, y: number, rx: number, ry: number, c: string, a: number, turn = 0) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.55, `rgba(${c},${a * 0.55})`); q.addColorStop(1, `rgba(${c},0)`); g.save(); g.translate(x, y); g.rotate(turn); g.scale(rx, ry); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
    const DARK = '3,22,20'; const LIT = '150,214,178';
    blob(256, 300, 215, 300, '46,112,92', 1); blob(256, 300, 185, 270, '46,112,92', 0.9);
    // Trán, gò má, sống mũi, cằm hắt sáng
    blob(256, 150, 120, 60, LIT, 0.55); for (const s of [-1, 1]) blob(256 + s * 98, 318, 50, 34, LIT, 0.6, s * 0.5);
    blob(256, 285, 17, 96, LIT, 0.75); blob(256, 372, 30, 18, LIT, 0.6); blob(256, 520, 54, 30, LIT, 0.45);
    // Hốc mắt sâu, má hóp, bóng dưới mũi
    for (const s of [-1, 1]) {
      blob(256 + s * 84, 246, 70, 44, DARK, 0.95); blob(256 + s * 122, 410, 46, 92, DARK, 0.8, s * -0.25); blob(256 + s * 22, 386, 13, 8, DARK, 1); blob(256 + s * 30, 300, 13, 60, DARK, 0.5);
      blob(256 + s * 84, 250, 44, 19, LIT, 0.42);
      g.strokeStyle = 'rgba(2,14,12,.95)'; g.lineWidth = 5; g.beginPath(); g.moveTo(256 + s * 38, 260); g.quadraticCurveTo(256 + s * 84, 280, 256 + s * 132, 252); g.stroke();
      g.lineWidth = 1.6; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(256 + s * 46, 274 + i * 8); g.quadraticCurveTo(256 + s * 84, 292 + i * 9, 256 + s * 124, 268 + i * 9); g.stroke(); }
    }
    blob(256, 398, 44, 14, DARK, 0.7);
    // Miệng mím, hai khóe trễ
    blob(256, 440, 62, 16, LIT, 0.35); blob(256, 466, 50, 17, LIT, 0.45); blob(256, 494, 58, 14, DARK, 0.75);
    g.strokeStyle = 'rgba(2,14,12,.95)'; g.lineWidth = 5; g.beginPath(); g.moveTo(186, 466); g.quadraticCurveTo(222, 447, 256, 453); g.quadraticCurveTo(290, 447, 326, 466); g.stroke();
    // Rong phủ từ trán xuống hai bên
    for (let i = 0; i < 90; i++) { const s = i % 2 ? 1 : -1; const x = 256 + s * rnd() * 90; g.strokeStyle = `rgba(${rnd() > 0.5 ? '4,26,20' : '24,64,44'},${0.4 + rnd() * 0.5})`; g.lineWidth = 1.5 + rnd() * 5; g.beginPath(); g.moveTo(x, 20 + rnd() * 40); g.bezierCurveTo(256 + s * (120 + rnd() * 60), 130, 256 + s * (170 + rnd() * 40), 300, 256 + s * (140 + rnd() * 90), 440 + rnd() * 190); g.stroke(); }
  }, false);

/** Chữ Hán vẽ bằng nét, để máy không có phông chữ vẫn hiện đúng. Ô 100 x 100. */
type Stroke = readonly (readonly [number, number])[];
const HY: Stroke[] = [
  [[50, 4], [50, 26]], [[18, 13], [82, 13]], [[28, 26], [72, 26]],
  [[30, 34], [70, 34], [70, 47], [30, 47], [30, 34]], [[36, 52], [40, 60]], [[64, 52], [60, 60]], [[10, 63], [90, 63]],
  [[27, 72], [73, 72], [73, 95], [27, 95], [27, 72]],
];
const DIEN: Stroke[] = [
  [[34, 4], [41, 14]], [[66, 4], [59, 14]], [[14, 18], [86, 18]], [[24, 28], [76, 28], [76, 60], [24, 60], [24, 28]],
  [[42, 18], [42, 34], [34, 44]], [[58, 18], [58, 42], [68, 43]], [[24, 51], [76, 51]], [[10, 69], [90, 69]], [[50, 60], [47, 78], [16, 97]], [[52, 70], [62, 84], [86, 97]],
];
export type Glyph = 'hy' | 'song-hy' | 'dien';
/** Một chữ hỉ, song hỉ hay chữ điện trên nền trong suốt; burnt: mép cháy lem. */
export const glyph = (kind: Glyph, color: string, burnt = 0): THREE.CanvasTexture | null =>
  canvasTexture(256, 256, (g, w, h, rnd) => {
    g.clearRect(0, 0, w, h);
    const draw = (list: Stroke[], x: number, sx: number) => {
      for (const s of list) { g.beginPath(); s.forEach(([a, b], i) => { const p = [x + (a / 100) * sx, 14 + (b / 100) * (h - 28)] as const; if (i) g.lineTo(...p); else g.moveTo(...p); }); g.stroke(); }
    };
    g.strokeStyle = color; g.lineCap = 'round'; g.lineJoin = 'round';
    if (kind === 'song-hy') { g.lineWidth = 13; draw(HY, 12, 116); draw(HY, 128, 116); g.beginPath(); g.moveTo(24, 160); g.lineTo(232, 160); g.stroke(); }
    else { g.lineWidth = 16; draw(kind === 'hy' ? HY : DIEN, 14, w - 28); }
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < burnt * 160; i++) { const r = 2 + rnd() * 9; g.beginPath(); g.arc(rnd() * w, rnd() ** 0.6 * h, r, 0, 7); g.fill(); }
  }, false);

/** Thiệp hồng và cáo phó dính vào nhau, mép cháy. */
export const twoNotices = (): THREE.CanvasTexture | null =>
  canvasTexture(320, 256, (g, w, h, rnd) => {
    g.clearRect(0, 0, w, h);
    const sheet = (x: number, y: number, c: string, ink: string, title: string, a: number) => {
      g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.fillRect(-70, -100, 140, 200); g.strokeStyle = ink; g.lineWidth = 3; g.strokeRect(-62, -92, 124, 184);
      g.fillStyle = ink; g.textAlign = 'center'; g.font = '700 22px "Times New Roman", serif'; g.fillText(title, 0, -52);
      g.font = '15px "Times New Roman", serif'; ['Hồng Ngọc đại hạ', title === 'BÁO HỶ' ? 'tầng 4' : 'tầng 14', 'cùng một ngày'].forEach((s, i) => g.fillText(s, 0, -14 + i * 26));
      g.restore();
    };
    sheet(105, 126, '#a3271c', '#f0cf86', 'BÁO HỶ', -0.07); sheet(208, 132, '#cfc9ba', '#1c1a18', 'CÁO PHÓ', 0.09);
    for (let i = 0; i < 60; i++) { const s = rnd() * 7; const x = s < 3.5 ? rnd() * w : rnd() > 0.5 ? rnd() * 34 : w - rnd() * 34; const y = s < 3.5 ? h - rnd() * 40 : rnd() * h; blotch(g, w, h, x, y, 10 + rnd() * 22, '#120a06', 0.9); }
  }, false);

/** Bóng người chen nhau in cháy trên tường cầu thang. */
export const scorchedCrowd = (): THREE.CanvasTexture | null =>
  canvasTexture(512, 512, (g, w, h, rnd) => {
    g.clearRect(0, 0, w, h);
    // Mảng vữa còn sáng, bóng người mới nổi lên được
    for (let i = 0; i < 70; i++) blotch(g, w, h, w * (0.14 + 0.72 * rnd()), h * (0.16 + 0.72 * rnd()), 60 + rnd() * 50, '#a08c74', 0.5);
    for (let i = 0; i < 26; i++) blotch(g, w, h, rnd() * w, h * 0.6 + rnd() * h * 0.4, 30 + rnd() * 50, '#0a0605', 0.45);
    for (let i = 0; i < 11; i++) {
      const x = 40 + i * 43; const y = 170 + (i % 3) * 38; const lean = (rnd() - 0.3) * 0.3;
      g.save(); g.translate(x, y); g.rotate(lean); g.fillStyle = 'rgba(6,3,2,.88)';
      g.beginPath(); g.ellipse(0, 0, 17, 22, 0, 0, 7); g.fill();
      g.beginPath(); g.moveTo(-30, 44); g.quadraticCurveTo(0, 14, 30, 44); g.lineTo(24, 330); g.lineTo(-24, 330); g.fill();
      g.strokeStyle = 'rgba(6,3,2,.88)'; g.lineWidth = 13; g.lineCap = 'round';
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 25, 50); g.quadraticCurveTo(s * 44, 90, s * (20 + rnd() * 34), 60 + (rnd() > 0.45 ? 100 : -80)); g.stroke(); }
      g.restore();
    }
  }, false);

/** Mặt đồng hồ chảy xệ, kim chỉ mười hai giờ kém mười. */
export const meltedClock = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 320, (g, w) => {
    g.clearRect(0, 0, w, 320);
    g.fillStyle = '#b9b2a0'; g.beginPath(); g.arc(128, 118, 100, Math.PI, 0); g.bezierCurveTo(232, 230, 206, 210, 200, 296); g.bezierCurveTo(186, 220, 160, 240, 142, 262); g.bezierCurveTo(120, 224, 90, 250, 74, 230); g.bezierCurveTo(46, 226, 28, 180, 28, 118); g.fill();
    g.strokeStyle = '#15110d'; g.lineWidth = 6; g.stroke();
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.fillStyle = '#1a1510'; g.beginPath(); g.arc(128 + Math.sin(a) * 80, 118 - Math.cos(a) * 80 + (i > 3 && i < 9 ? 14 : 0), 5, 0, 7); g.fill(); }
    const hand = (a: number, l: number, t: number) => { g.lineWidth = t; g.beginPath(); g.moveTo(128, 118); g.lineTo(128 + Math.sin(a) * l, 118 - Math.cos(a) * l); g.stroke(); };
    hand(-0.09, 48, 9); hand(-1.047, 72, 5);
  }, false);

/** Bổ tử con thú trên ngực quan phục. */
export const rankBadge = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 256, (g, w, h, rnd) => {
    g.fillStyle = '#16202c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#9a7a34'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
    g.lineWidth = 5; for (let i = 0; i < 9; i++) { g.strokeStyle = i % 2 ? '#7a3324' : '#5d7a72'; g.beginPath(); g.arc(28 + i * 25, 218, 18, Math.PI, 0); g.stroke(); }
    g.fillStyle = '#c0a45a'; g.beginPath(); g.ellipse(132, 132, 58, 34, -0.2, 0, 7); g.fill(); g.beginPath(); g.arc(84, 88, 28, 0, 7); g.fill();
    for (const [x, y] of [[96, 168], [122, 176], [158, 170], [180, 158]] as const) g.fillRect(x, y - 16, 13, 40);
    g.strokeStyle = '#c0a45a'; g.lineWidth = 11; g.beginPath(); g.moveTo(186, 120); g.quadraticCurveTo(228, 90, 200, 56); g.stroke();
    g.fillStyle = '#3a0c08'; for (const x of [76, 94]) { g.beginPath(); g.arc(x, 84, 5, 0, 7); g.fill(); }
    speckle(g, w, h, rnd, 900, 0.3);
  }, false);

/** Tranh tổ sư vẽ mực trên lụa ố: đạo sĩ ngồi, mặt trẻ, mắt già. */
export const masterPainting = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 420, (g, w, h, rnd) => {
    g.fillStyle = '#a8946a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) blotch(g, w, h, rnd() * w, rnd() * h, 20 + rnd() * 50, i % 3 ? '#8a744a' : '#c0ac80', 0.35);
    g.strokeStyle = '#4a2c18'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#55625c'; g.beginPath(); g.moveTo(128, 158); g.bezierCurveTo(60, 175, 44, 270, 34, 352); g.lineTo(222, 352); g.bezierCurveTo(212, 270, 196, 175, 128, 158); g.fill();
    g.fillStyle = '#d8d4c2'; g.beginPath(); g.moveTo(112, 160); g.lineTo(128, 240); g.lineTo(144, 160); g.fill();
    g.fillStyle = '#d9b490'; g.beginPath(); g.ellipse(128, 118, 31, 40, 0, 0, 7); g.fill();
    g.fillStyle = '#14100e'; g.beginPath(); g.ellipse(128, 84, 33, 19, 0, Math.PI, 0); g.fill(); g.beginPath(); g.ellipse(128, 62, 13, 13, 0, 0, 7); g.fill();
    for (const x of [116, 140]) { g.fillStyle = '#efe6d2'; g.beginPath(); g.ellipse(x, 116, 7, 3.6, 0, 0, 7); g.fill(); g.fillStyle = '#0c0808'; g.beginPath(); g.arc(x, 116, 3, 0, 7); g.fill(); g.strokeStyle = '#3a2418'; g.lineWidth = 1.6; g.beginPath(); g.arc(x, 121, 9, 0.5, 2.6); g.stroke(); g.lineWidth = 2.6; g.beginPath(); g.moveTo(x - 9, 105); g.lineTo(x + 9, 104); g.stroke(); }
    g.strokeStyle = '#8a3c30'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(119, 139); g.quadraticCurveTo(128, 143, 137, 139); g.stroke();
    g.strokeStyle = '#2c3430'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(62 + i * 17, 210 + (i % 3) * 14); g.quadraticCurveTo(56 + i * 18, 290, 48 + i * 20, 348); g.stroke(); }
    g.fillStyle = '#9a2018'; g.fillRect(198, 372, 24, 24); g.fillStyle = '#2a1a10'; g.font = '16px "Times New Roman", serif'; g.fillText('Linh Vân quán chủ', 28, 390);
    speckle(g, w, h, rnd, 1200, 0.2);
  }, false);

/** Bảng đen còn dòng phấn dạy chữ. */
export const chalkBoard = (): THREE.CanvasTexture | null =>
  canvasTexture(640, 288, (g, w, h, rnd) => {
    g.fillStyle = '#18261f'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) blotch(g, w, h, rnd() * w, rnd() * h, 30 + rnd() * 80, i % 2 ? '#3a4a42' : '#0e1712', 0.3);
    g.fillStyle = 'rgba(226,228,214,.82)'; g.font = 'italic 34px "Times New Roman", serif'; g.fillText('Bài 12: Đường về nhà', 40, 58);
    g.font = '26px "Times New Roman", serif'; ['Từ thôn ra bến xe: 11 cây số', 'Chuyến đầu tiên: 5 giờ 10', 'Nhớ mang theo quyển vở'].forEach((s, i) => g.fillText(s, 60, 112 + i * 42));
    g.strokeStyle = 'rgba(226,228,214,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(430, 240); g.bezierCurveTo(460, 170, 520, 230, 560, 130); g.stroke(); g.strokeRect(546, 100, 34, 26); g.beginPath(); g.moveTo(540, 102); g.lineTo(563, 80); g.lineTo(586, 102); g.stroke();
    speckle(g, w, h, rnd, 1500, 0.16);
  }, false);

/** Trang vở tập viết, một câu lặp kín trang, lề có mực đỏ. */
export const copyBook = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 192, (g, w, h, rnd) => {
    g.fillStyle = '#cfc4a4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8aa0b0'; g.lineWidth = 1;
    for (let y = 20; y < h; y += 17) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.strokeStyle = '#b04a40'; g.beginPath(); g.moveTo(44, 0); g.lineTo(44, h); g.stroke();
    g.fillStyle = '#22283a'; g.font = 'italic 14px "Times New Roman", serif'; for (let i = 0; i < 9; i++) g.fillText('Nhà con ở huyện...', 52 + (i % 2) * 3, 34 + i * 17);
    g.fillStyle = '#b02018'; g.font = 'italic 12px "Times New Roman", serif'; g.fillText('nhớ', 12, 52); g.fillText('lấy', 12, 68);
    speckle(g, w, h, rnd, 260, 0.2);
  }, false);

/** Bùa đỏ khắc trên gạch thành giếng. */
export const wellRune = (): THREE.CanvasTexture | null =>
  canvasTexture(128, 192, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.strokeStyle = '#a02418'; g.lineCap = 'round'; g.lineWidth = 9;
    for (const s of [[[20, 24], [108, 24]], [[64, 8], [64, 60]], [[30, 60], [98, 60], [98, 96], [30, 96], [30, 60]], [[64, 60], [64, 150]], [[24, 120], [64, 132], [104, 120]], [[64, 150], [36, 184]], [[64, 150], [96, 184]]]) { g.beginPath(); s.forEach(([x, y], i) => (i ? g.lineTo(x!, y!) : g.moveTo(x!, y!))); g.stroke(); }
  }, false);

/** Mẫu xăm năm con quỷ khiêng quan tài, chỗ khiêng thứ sáu để trống. ink: chỉ nét mực trên nền trong. */
export const coffinBearers = (ink = false): THREE.CanvasTexture | null =>
  canvasTexture(384, 320, (g, w, h, rnd) => {
    g.clearRect(0, 0, w, h);
    if (!ink) { g.fillStyle = '#c8b892'; g.fillRect(0, 0, w, h); speckle(g, w, h, rnd, 900, 0.16); }
    g.strokeStyle = g.fillStyle = '#12151c'; g.lineWidth = 5; g.lineJoin = g.lineCap = 'round';
    const path = (p: [number, number][], fill = false) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (fill) g.fill(); else g.stroke(); };
    path([[70, 92], [300, 70], [334, 96], [334, 146], [96, 170], [70, 146], [70, 92]]); path([[70, 92], [96, 116], [334, 96]]); path([[96, 116], [96, 170]]);
    path([[82, 82], [308, 58], [346, 88]]);
    path([[28, 176], [360, 146]]);
    [[62, 178], [122, 172], [186, 167], [250, 161], [314, 155]].forEach(([x, y], i) => {
      const s = 1 + (i % 2) * 0.12;
      g.beginPath(); g.ellipse(x!, y! + 26 * s, 17, 19 * s, 0, 0, 7); g.fill();
      path([[x! - 13, y! + 12], [x! - 20, y! - 4], [x! - 5, y! + 8]], true); path([[x! + 13, y! + 12], [x! + 20, y! - 4], [x! + 5, y! + 8]], true);
      path([[x!, y! + 40], [x!, y! + 78 * s]]); path([[x!, y! + 78 * s], [x! - 15, y! + 112 * s]]); path([[x!, y! + 78 * s], [x! + 17, y! + 106 * s]]); path([[x!, y! + 52], [x! - 19, y! + 30], [x! - 10, y! - 2]]);
      g.fillStyle = ink ? '#b8281a' : '#c8b892'; for (const k of [-6, 6]) { g.beginPath(); g.arc(x! + k, y! + 24 * s, 3.6, 0, 7); g.fill(); } g.fillStyle = '#12151c';
    });
  }, false);

/** Tranh mẫu xăm nhỏ treo kín tường. */
export const flashSheet = (kind: number): THREE.CanvasTexture | null =>
  canvasTexture(160, 208, (g, w, h, rnd) => {
    g.fillStyle = ['#c4b48e', '#b8ab8c', '#cabf9f'][kind % 3]!; g.fillRect(0, 0, w, h); speckle(g, w, h, rnd, 420, 0.18);
    g.strokeStyle = g.fillStyle = kind % 2 ? '#1a2230' : '#5e1812'; g.lineWidth = 5; g.lineCap = 'round';
    if (kind % 4 === 0) for (let i = 0; i < 26; i++) { const a = i * 0.42; g.beginPath(); g.arc(80 + Math.cos(a) * (12 + i * 1.9), 104 + Math.sin(a) * (14 + i * 2.6), 6 - i * 0.14, 0, 7); g.stroke(); }
    else if (kind % 4 === 1) { for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; g.beginPath(); g.ellipse(80 + Math.cos(a) * 30, 100 + Math.sin(a) * 30, 22, 13, a, 0, 7); g.stroke(); } g.beginPath(); g.arc(80, 100, 12, 0, 7); g.fill(); g.beginPath(); g.moveTo(80, 132); g.quadraticCurveTo(96, 166, 74, 192); g.stroke(); }
    else if (kind % 4 === 2) { g.beginPath(); g.ellipse(80, 92, 40, 46, 0, 0, 7); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(80 + s * 30, 58); g.quadraticCurveTo(80 + s * 58, 30, 80 + s * 40, 12); g.stroke(); g.beginPath(); g.ellipse(80 + s * 16, 86, 9, 6, s * 0.3, 0, 7); g.fill(); g.beginPath(); g.moveTo(80 + s * 14, 118); g.lineTo(80 + s * 10, 140); g.stroke(); } g.beginPath(); g.moveTo(54, 118); g.quadraticCurveTo(80, 132, 106, 118); g.stroke(); }
    else for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(24, 44 + i * 32); g.bezierCurveTo(56, 14 + i * 32, 92, 82 + i * 32, 136, 40 + i * 32); g.stroke(); }
  }, false);

/** Bốn vệt móng cào sâu vào gỗ. */
export const clawMarks = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 128, (g, w, h, rnd) => {
    g.clearRect(0, 0, w, h);
    for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) { const x = 18 + k * 82 + rnd() * 10; const y = 22 + i * 22; g.strokeStyle = `rgba(236,206,160,${0.5 + rnd() * 0.3})`; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 52, y + 12); g.stroke(); g.strokeStyle = 'rgba(10,5,2,.95)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 50, y + 11); g.stroke(); }
  }, false);

/** Dấu chân người đi bằng đầu ngón, bên trong mỗi dấu có một dấu chân mèo. */
export const catToes = (): THREE.CanvasTexture | null =>
  canvasTexture(512, 160, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let k = 0; k < 6; k++) { const x = 44 + k * 84; const y = k % 2 ? 48 : 112; g.fillStyle = 'rgba(120,255,140,.8)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(x + 20 - Math.abs(i - 2) * 4, y - 22 + i * 11, 6, 5, 0, 0, 7); g.fill(); } g.beginPath(); g.ellipse(x - 2, y, 13, 23, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(8,30,12,.95)'; g.beginPath(); g.ellipse(x - 5, y, 7, 8, 0, 0, 7); g.fill(); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x + 5, y - 11 + i * 7.4, 3, 0, 7); g.fill(); } }
  }, false);

/** Giấy khen cũ ố vàng, khung đỏ. */
export const praise = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 184, (g, w, h, rnd) => {
    g.fillStyle = '#d2bd86'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a02a1c'; g.lineWidth = 9; g.strokeRect(9, 9, w - 18, h - 18); g.lineWidth = 2; g.strokeRect(20, 20, w - 40, h - 40);
    g.textAlign = 'center'; g.fillStyle = '#a02a1c'; g.font = '700 31px "Times New Roman", serif'; g.fillText('GIẤY KHEN', w / 2, 66);
    g.fillStyle = '#3a2c1a'; g.font = 'italic 17px "Times New Roman", serif'; g.fillText('Học sinh giỏi toàn trường', w / 2, 98); g.fillText('Lớp Sáu', w / 2, 122);
    g.fillStyle = 'rgba(176,32,22,.7)'; g.beginPath(); g.arc(196, 140, 19, 0, 7); g.fill(); speckle(g, w, h, rnd, 600, 0.22);
  }, false);

/** Bốn chữ lõm trong tro nhang. */
export const ashWords = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 256, (g, w, h, rnd) => {
    g.fillStyle = '#8f897f'; g.fillRect(0, 0, w, h); speckle(g, w, h, rnd, 2600, 0.3);
    g.fillStyle = '#2a2521'; g.textAlign = 'center'; g.font = 'italic 700 44px "Times New Roman", serif'; g.fillText('trả mạng', 128, 118); g.fillText('cho tôi', 122, 170);
  }, false);

/** Đám tơ nhện dính trên nền. */
export const webPatch = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 256, (g, w, h, rnd) => {
    g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(244,240,226,.9)'; g.lineCap = 'round';
    const rays = Array.from({ length: 13 }, (_, i) => ({ a: (i / 13) * 6.283 + rnd() * 0.25, l: 96 + rnd() * 30 }));
    for (const r of rays) { g.lineWidth = 2.6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(r.a) * r.l, 128 + Math.sin(r.a) * r.l); g.stroke(); }
    for (let k = 1; k < 8; k++) { g.lineWidth = 1.7; g.beginPath(); rays.forEach((r, i) => { const n = rays[(i + 1) % rays.length]!; const q = k / 8; const x = 128 + Math.cos(r.a) * r.l * q; const y = 128 + Math.sin(r.a) * r.l * q; const m = (r.a + n.a + (n.a < r.a ? 6.283 : 0)) / 2; if (!i) g.moveTo(x, y); g.quadraticCurveTo(128 + Math.cos(m) * r.l * q * 0.84, 128 + Math.sin(m) * r.l * q * 0.84, 128 + Math.cos(n.a) * n.l * q, 128 + Math.sin(n.a) * n.l * q); }); g.stroke(); }
    const c = g.createRadialGradient(128, 128, 0, 128, 128, 120); c.addColorStop(0, 'rgba(240,236,220,.55)'); c.addColorStop(1, 'rgba(240,236,220,0)'); g.fillStyle = c; g.fillRect(0, 0, w, h);
  }, false);

/** Vũng nước bắn tung, mép loang và giọt văng; màu do vật liệu quyết định. */
export const splash = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 256, (g, w, h, rnd) => {
    g.clearRect(0, 0, w, h); const c = g.createRadialGradient(128, 128, 10, 128, 128, 108); c.addColorStop(0, 'rgba(150,150,150,.95)'); c.addColorStop(0.8, 'rgba(230,230,230,.9)'); c.addColorStop(1, 'rgba(255,255,255,.8)'); g.fillStyle = c;
    g.beginPath(); for (let i = 0; i <= 90; i++) { const a = (i / 90) * 6.283; const r = 84 + 9 * Math.sin(a * 5) + 7 * Math.sin(a * 11 + 1) + 5 * Math.sin(a * 17); g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.fill();
    for (let i = 0; i < 26; i++) { const a = rnd() * 6.283; const r = 92 + rnd() * 30; g.beginPath(); g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 1.5 + rnd() * 5, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(100, 96, 22, 7, -0.6, 0, 7); g.fill();
  }, false);

/** Gương bát quái: tám quẻ quanh mặt gương. */
export const bagua = (): THREE.CanvasTexture | null =>
  canvasTexture(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.translate(128, 128); g.fillStyle = '#7a1c14'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i + 0.5) * 0.7854; g.lineTo(Math.cos(a) * 126, Math.sin(a) * 126); } g.fill();
    g.fillStyle = '#d8b04a'; for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * 0.7854); for (let k = 0; k < 3; k++) { const y = -108 + k * 13; if ((i >> k) & 1) g.fillRect(-25, y, 50, 7); else { g.fillRect(-25, y, 21, 7); g.fillRect(4, y, 21, 7); } } g.restore(); }
    const c = g.createRadialGradient(-16, -18, 4, 0, 0, 62); c.addColorStop(0, '#e6f2ee'); c.addColorStop(0.6, '#7c948e'); c.addColorStop(1, '#22302e'); g.fillStyle = c; g.beginPath(); g.arc(0, 0, 61, 0, 7); g.fill();
  }, false);

/** Tơ và vải cuộn: sọc ngang mờ. */
export const wovenGold = (): THREE.CanvasTexture | null =>
  canvasTexture(128, 128, (g, w, h, rnd) => {
    g.fillStyle = '#c89a34'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const y = rnd() * h; g.strokeStyle = i % 3 ? 'rgba(255,232,150,.38)' : 'rgba(80,46,6,.35)'; g.lineWidth = 0.6 + rnd(); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y + rnd() * 9 - 4, 90, y + rnd() * 9 - 4, w, y); g.stroke(); }
  });

/** Mạch vàng chạy trong vách đá. */
export const goldVein = (): THREE.CanvasTexture | null =>
  canvasTexture(512, 256, (g, w, h, rnd) => {
    g.clearRect(0, 0, w, h); g.lineCap = 'round';
    for (let k = 0; k < 9; k++) { let x = rnd() * w; let y = rnd() * h; let a = rnd() * 6.283; for (let i = 0; i < 70; i++) { a += (rnd() - 0.5) * 0.7; const nx = x + Math.cos(a) * 5; const ny = y + Math.sin(a) * 3.4; g.strokeStyle = `rgba(255,${176 + rnd() * 50},${60 + rnd() * 50},${0.25 + rnd() * 0.6})`; g.lineWidth = 0.6 + rnd() * 2 * Math.sin((i / 70) * Math.PI); g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); x = nx; y = ny; } }
  }, false);
