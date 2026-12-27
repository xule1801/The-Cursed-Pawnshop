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
