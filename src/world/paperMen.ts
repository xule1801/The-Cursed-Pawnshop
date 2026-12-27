import * as THREE from 'three';
import type { PaperMan } from '../core/paperMen';
import { loft } from './body';
import { disposeTree } from './kit';
import * as tex from './textures';

/** Ba hình nhân giấy dùng lại cho mọi đợt; người mang mặt thật tỏa sáng xanh. */
export function createPaperMen(): { object: THREE.Group; set(list: readonly PaperMan[]): void; animate(dt: number): void; dispose(): void } {
  const object = new THREE.Group();
  const make = (real: boolean) => {
    const g = new THREE.Group();
    const glow = real ? { emissive: 0x3fae88, emissiveIntensity: 0.55 } : {};
    const coat = new THREE.MeshStandardMaterial({ color: real ? 0x6fa894 : 0x9c1f18, roughness: 1, flatShading: true, side: THREE.DoubleSide, ...glow });
    const white = new THREE.MeshStandardMaterial({ color: real ? 0xcfe4d8 : 0xe6e0d0, roughness: 1, ...glow });
    const dark = new THREE.MeshStandardMaterial({ color: 0x161214, roughness: 1 });
    const map = tex.paperFace(real);
    const face = new THREE.MeshStandardMaterial({ roughness: 1, ...(map ? { map } : { color: 0xe6e0d0 }), ...(real ? { emissive: 0x7fd8b0, emissiveIntensity: 0.35, ...(map ? { emissiveMap: map } : {}) } : {}) });
    const put = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; g.add(q); return q; };
    put(loft([[0.05, 0.27, 0.13], [0.5, 0.21, 0.11], [1.0, 0.16, 0.09], [1.28, 0.2, 0.09], [1.36, 0.06, 0.05]], { rows: 12, seg: 10, square: 3 }), coat, 0, 0, 0);
    put(new THREE.BoxGeometry(0.25, 0.3, 0.13), white, 0, 1.53, 0);
    put(new THREE.PlaneGeometry(0.25, 0.3), face, 0, 1.53, 0.067);
    put(new THREE.CylinderGeometry(0.1, 0.17, 0.11, 8), dark, 0, 1.73, 0);
    put(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 12), dark, 0, 1.68, 0);
    const arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 0.19, 1.26, 0); const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 0.05), coat); m.position.y = -0.25; const h = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.13, 0.02), white); h.position.y = -0.56; a.add(m, h); g.add(a); return a; });
    if (real) { const m = tex.glow(); const halo = put(new THREE.PlaneGeometry(1.6, 2.4), new THREE.MeshBasicMaterial({ color: 0x59d8a8, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, ...(m ? { map: m } : {}) }), 0, 1.05, -0.12); halo.castShadow = false; }
    g.visible = false;
    object.add(g);
    return { g, arms, k: 0 };
  };
  const fakes = [make(false), make(false), make(false)];
  const real = make(true);
  let list: readonly PaperMan[] = [];
  let t = 0;
  return {
    object,
    set(l) { list = l; },
    animate(dt) {
      t += dt;
      [...fakes, real].forEach((m, n) => {
        const p = n < 3 ? list.find((x, i) => i === n && !x.real) : list.find((x) => x.real);
        // Hiện ra và rách đi đều dẹp lại như tờ giấy
        m.k += ((p?.alive ? 1 : 0) - m.k) * Math.min(1, dt * 7);
        m.g.visible = m.k > 0.03;
        if (!m.g.visible) return;
        if (p) { m.g.position.set(p.pos.x, Math.abs(Math.sin(t * 5 + n)) * 0.09, p.pos.z); m.g.rotation.y = p.yaw; }
        m.g.scale.set(m.k, 0.4 + 0.6 * m.k, 1);
        m.g.rotation.z = Math.sin(t * 5 + n) * 0.07;
        m.arms.forEach((a, i) => { a.rotation.x = (n === 3 ? -2.6 : -1.35) + Math.sin(t * 6 + i * 2 + n) * 0.15; });
      });
    },
    dispose() { disposeTree(object); },
  };
}
