import type { KeyValueStore } from './core/save';
import { Game } from './game/Game';
import { el } from './ui/menu';
import { loadFaces } from './world/head';
import './ui/styles.css';

const root = document.getElementById('app')!;

function hasWebGL2(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch { return false; }
}

// Đọc localStorage có thể ném lỗi ngay khi trình duyệt cấm; để save.ts xử lý.
const store: KeyValueStore = {
  getItem: (k) => localStorage.getItem(k),
  setItem: (k, v) => localStorage.setItem(k, v),
};

if (!hasWebGL2()) {
  root.append(el('p', 'fatal', 'Trình duyệt chưa bật WebGL2. Hãy cập nhật trình duyệt hoặc bật tăng tốc phần cứng.'));
} else {
  const wait = el('p', 'fatal', 'Đang tải…');
  root.append(wait);
  loadFaces(import.meta.env.BASE_URL).then(() => { wait.remove(); play(); }, (e: unknown) => {
    console.error(e);
    wait.textContent = 'Không tải được hình nhân vật. Hãy tải lại trang.';
  });
}

function play(): void {
  const game = new Game(root, store);
  game.loop.start();
  const debug = new URLSearchParams(location.search).has('debug');
  const box = debug ? el('div', 'debug') : null;
  if (box) { root.append(box); Object.assign(window, { game }); }

  let frames = 0;
  let since = performance.now();
  let slow = 0;
  let told = false;
  const count = (now: number) => {
    requestAnimationFrame(count);
    frames++;
    if (now - since < 1000) return;
    const fps = (frames * 1000) / (now - since);
    // Khung đếm dài bất thường nghĩa là tab vừa bị ẩn, không phải máy yếu.
    slow = now - since < 2000 && fps < 28 && !game.paused && game.settings.quality === 'cao' ? slow + 1 : 0;
    if (slow >= 5 && !told) { told = true; game.hud.toast('Hình hơi giật. Vào Cài đặt, chuyển Hình ảnh sang Thấp.'); }
    if (box) {
      const { render, memory } = game.view.renderer.info;
      box.textContent = `${fps.toFixed(0)} FPS\n${render.calls} lần vẽ\n${(render.triangles / 1000).toFixed(0)}k tam giác\n${memory.geometries} geo ${memory.textures} tex`;
    }
    frames = 0;
    since = now;
  };
  requestAnimationFrame(count);
}
