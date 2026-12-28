import * as THREE from 'three';
import { loft } from './body';
import { disposeTree, joined } from './kit';
import { canvasTexture } from './textures';

/** Ống thon dần chạy theo một đường cong: thân rắn, đuôi mèo, lông đuôi gà. */
export function taperTube(points: THREE.Vector3[], radius: (t: number) => number, rows = 60, seg = 12): THREE.BufferGeometry {
  const c = new THREE.CatmullRomCurve3(points);
  const f = c.computeFrenetFrames(rows, false);
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const len = c.getLength();
  for (let j = 0; j <= rows; j++) {
    const t = j / rows;
    const p = c.getPointAt(t);
    const r = radius(t);
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      const v = p.clone().addScaledVector(f.normals[j]!, Math.cos(a) * r).addScaledVector(f.binormals[j]!, Math.sin(a) * r);
      pos.push(v.x, v.y, v.z);
      uv.push((i / seg) * 2, t * len * 1.4);
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) {
    const k = j * (seg + 1) + i;
    idx.push(k, k + seg + 1, k + 1, k + 1, k + seg + 1, k + seg + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Vảy rắn xếp ngói. */
export const scales = (base: string, edge: string, light: string): THREE.CanvasTexture | null =>
  canvasTexture(256, 256, (g, w, h, rnd) => {
    g.fillStyle = edge;
    g.fillRect(0, 0, w, h);
    const s = 32;
    for (let j = -1; j <= h / (s / 2); j++) for (let i = -1; i <= w / s; i++) {
      const x = i * s + (j % 2 ? s / 2 : 0) + s / 2;
      const y = (j * s) / 2;
      g.fillStyle = rnd() > 0.82 ? light : base;
      g.beginPath();
      g.moveTo(x, y - s * 0.48); g.quadraticCurveTo(x + s * 0.5, y, x, y + s * 0.44); g.quadraticCurveTo(x - s * 0.5, y, x, y - s * 0.48);
      g.fill();
    }
  });

export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const mat = (color: number, roughness = 0.75, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o });
function part(parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const mesh = new THREE.Mesh(g, m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

export type BeastState = 'idle' | 'attack' | 'hurt' | 'held';
export interface Beast { object: THREE.Group; animate(dt: number, state: BeastState, speed?: number): void; dispose(): void }

/** Gà trống đỏ, mặt hướng +z, chân chạm y = 0. */
export function createRooster(): Beast {
  const object = new THREE.Group();
  const body = new THREE.Group();
  object.add(body);
  const red = mat(0x701f0b);
  const gold = mat(0xb06a18);
  const dark = mat(0x0f2a22, 0.35);
  const comb = mat(0xc4120c, 0.55);
  const horn = mat(0xd8a63c, 0.5);
  const eye = mat(0x120600, 0.1);
  // Thân bầu, ngực ưỡn
  const trunk = part(body, loft([[-0.19, 0.008, 0.008], [-0.15, 0.058, 0.060], [-0.06, 0.098, 0.108], [0.04, 0.105, 0.118], [0.12, 0.080, 0.092], [0.18, 0.045, 0.052]],
    { rows: 26, seg: 40, fold: (q, y) => 0.004 * Math.sin(q * 14 + y * 60) }), red, 0, 0.36, 0);
  trunk.rotation.x = 1.05;
  const neck = new THREE.Group();
  neck.position.set(0, 0.41, 0.10);
  body.add(neck);
  part(neck, loft([[-0.09, 0.090, 0.092], [0, 0.074, 0.076], [0.1, 0.046, 0.048], [0.17, 0.034, 0.036], [0.2, 0.026, 0.028]], { rows: 24, seg: 44, fold: (q, y) => 0.006 * Math.max(0, 0.12 - y) * 8 * Math.sin(q * 16) }), gold).rotation.x = 0.25;
  const head = new THREE.Group();
  head.position.set(0, 0.20, 0.055);
  neck.add(head);
  part(head, new THREE.SphereGeometry(0.036, 16, 12), comb).scale.set(0.85, 1, 1.12);
  const beak = part(head, new THREE.ConeGeometry(0.014, 0.05, 8), horn, 0, -0.002, 0.056);
  beak.rotation.x = Math.PI / 2 + 0.2;
  for (let i = 0; i < 5; i++) {
    const c = part(head, new THREE.ConeGeometry(0.014, 0.036 + Math.sin(((i + 0.5) / 5) * Math.PI) * 0.026, 6), comb, 0, 0.045, 0.03 - i * 0.017);
    c.scale.x = 0.42;
    c.rotation.x = -0.15 - i * 0.12;
  }
  for (const s of [-1, 1]) {
    part(head, new THREE.SphereGeometry(0.013, 8, 8), comb, s * 0.012, -0.042, 0.032).scale.set(0.6, 1.8, 0.8);
    part(head, new THREE.SphereGeometry(0.0062, 8, 6), eye, s * 0.029, 0.008, 0.015);
  }
  const wings = [-1, 1].map((s) => {
    const w = new THREE.Group();
    w.position.set(s * 0.092, 0.41, 0.045);
    body.add(w);
    const g = new THREE.SphereGeometry(1, 16, 10);
    g.scale(0.022, 0.066, 0.135);
    g.translate(0, -0.035, -0.075);
    part(w, g, dark);
    return w;
  });
  // Lông đuôi cong vồng
  for (let i = 0; i < 9; i++) {
    const s = (i - 4) * 0.014;
    const k = 1 - Math.abs(i - 4) * 0.07;
    part(body, taperTube([v3(0, 0.40, -0.11), v3(s, 0.55 * k + 0.03, -0.19), v3(s * 1.8, 0.61 * k + 0.02, -0.29), v3(s * 2.6, 0.50 * k, -0.375), v3(s * 3, 0.36 * k, -0.40)],
      (t) => 0.004 + 0.012 * Math.sin(Math.min(1, t * 1.05) * Math.PI) ** 0.7, 16, 6), i % 3 === 1 ? gold : dark);
  }
  const legs = [-1, 1].map((s) => {
    const l = new THREE.Group();
    l.position.set(s * 0.045, 0.27, 0.0);
    body.add(l);
    part(l, new THREE.ConeGeometry(0.036, 0.12, 10), red, 0, -0.03, 0).rotation.x = Math.PI;
    part(l, new THREE.CylinderGeometry(0.0075, 0.0085, 0.18, 6), horn, 0, -0.17, 0);
    for (const a of [-0.5, 0, 0.5, Math.PI]) {
      const toe = part(l, new THREE.ConeGeometry(0.007, 0.065, 5), horn, Math.sin(a) * 0.03, -0.262, Math.cos(a) * 0.03);
      toe.rotation.set(Math.PI / 2, 0, 0);
      toe.rotation.order = 'YXZ';
      toe.rotation.y = a;
    }
    return l;
  });
  let t = 0;
  return {
    object,
    animate(dt, state) {
      t += dt;
      const peck = state === 'attack' ? Math.max(0, Math.sin(t * 11)) : 0;
      const flap = state === 'hurt' ? 0.9 + Math.sin(t * 34) * 0.7 : state === 'attack' ? 0.35 + Math.sin(t * 26) * 0.35 : 0.04;
      neck.rotation.x = state === 'idle' ? Math.sin(t * 1.7) * 0.12 : -0.35 + peck * 1.5;
      head.rotation.y = state === 'attack' ? 0 : Math.sign(Math.sin(t * 1.1)) * 0.5;
      wings[0]!.rotation.z = -flap;
      wings[1]!.rotation.z = flap;
      body.rotation.z = state === 'hurt' ? 1.15 + Math.sin(t * 9) * 0.12 : 0;
      body.position.y = state === 'hurt' ? -0.16 : peck * 0.02;
      legs[0]!.rotation.x = state === 'held' ? -0.5 : 0;
      legs[1]!.rotation.x = state === 'held' ? -0.3 : 0;
    },
    dispose: () => disposeTree(object),
  };
}

/** Mèo đen mắt xanh. */
export function createCat(): Beast {
  const object = new THREE.Group();
  const body = new THREE.Group();
  object.add(body);
  const fur = mat(0x0c0b0d, 0.7, { emissive: 0x040405 });
  const eye = mat(0x061004, 0.2, { emissive: 0x9ae040, emissiveIntensity: 1.6 });
  const pink = mat(0x6a3a38, 0.6);
  const trunk = part(body, loft([[-0.21, 0.012, 0.012], [-0.18, 0.052, 0.060], [-0.08, 0.066, 0.078], [0.05, 0.056, 0.068], [0.15, 0.058, 0.066], [0.2, 0.036, 0.042], [0.215, 0.01, 0.01]], { rows: 28, seg: 28 }), fur, 0, 0.235, 0);
  trunk.rotation.x = Math.PI / 2;
  const head = new THREE.Group();
  head.position.set(0, 0.30, 0.225);
  body.add(head);
  part(head, new THREE.SphereGeometry(0.056, 20, 14), fur).scale.set(1.02, 0.9, 0.92);
  part(head, new THREE.SphereGeometry(0.025, 12, 10), fur, 0, -0.016, 0.042);
  part(head, new THREE.SphereGeometry(0.006, 8, 6), pink, 0, -0.007, 0.066);
  for (const s of [-1, 1]) {
    const ear = part(head, new THREE.ConeGeometry(0.022, 0.05, 4), fur, s * 0.034, 0.056, -0.002);
    ear.rotation.z = -s * 0.25;
    ear.scale.z = 0.5;
    const e = part(head, new THREE.SphereGeometry(0.0115, 10, 8), eye, s * 0.023, 0.008, 0.043);
    e.scale.set(1, 0.8, 0.6);
    e.castShadow = false;
  }
  const tail = part(body, taperTube([v3(0, 0, 0), v3(0, 0.08, -0.10), v3(0.02, 0.22, -0.14), v3(0.06, 0.33, -0.10)], (t) => 0.017 - 0.009 * t, 18, 8), fur, 0, 0.25, -0.19);
  const legs = [[-1, 0.14], [1, 0.14], [-1, -0.13], [1, -0.13]].map(([s, z]) => {
    const l = new THREE.Group();
    l.position.set(s! * 0.036, 0.22, z!);
    body.add(l);
    part(l, new THREE.CylinderGeometry(0.024, 0.014, 0.2, 8), fur, 0, -0.1, 0);
    part(l, new THREE.SphereGeometry(0.02, 8, 6), fur, 0, -0.205, 0.008).scale.set(1, 0.7, 1.35);
    return l;
  });
  let t = 0;
  return {
    object,
    animate(dt, state, speed = 0) {
      t += dt;
      const s = Math.sin(t * 16) * Math.min(0.9, speed * 0.25);
      legs.forEach((l, i) => { l.rotation.x = i === 0 || i === 3 ? s : -s; });
      if (state === 'attack') {
        body.rotation.x = -0.75;
        legs[0]!.rotation.x = -1.3 + Math.sin(t * 19) * 0.7;
        legs[1]!.rotation.x = -1.3 - Math.sin(t * 19) * 0.7;
        legs[2]!.rotation.x = legs[3]!.rotation.x = 0.75;
      } else body.rotation.x = 0;
      tail.rotation.z = Math.sin(t * 3) * 0.3;
      head.rotation.y = Math.sin(t * 0.9) * 0.2;
    },
    dispose: () => disposeTree(object),
  };
}

/** Quỷ nha: quạ đen mắt xanh, móng đỏ. */
export function createCrow(): Beast {
  const object = new THREE.Group();
  const body = new THREE.Group();
  object.add(body);
  const plume = mat(0x0b0c12, 0.35, { emissive: 0x02040a });
  const beak = mat(0x15151a, 0.3);
  const eye = mat(0x021006, 0.2, { emissive: 0x4affa0, emissiveIntensity: 2.4 });
  const red = mat(0x8a1010, 0.4);
  const trunk = part(body, loft([[-0.13, 0.010, 0.008], [-0.09, 0.032, 0.026], [-0.01, 0.050, 0.046], [0.06, 0.044, 0.044], [0.11, 0.026, 0.028], [0.13, 0.008, 0.008]], { rows: 24, seg: 22 }), plume, 0, 0.12, 0);
  trunk.rotation.x = 1.05;
  const head = new THREE.Group();
  head.position.set(0, 0.205, 0.075);
  body.add(head);
  part(head, new THREE.SphereGeometry(0.034, 18, 12), plume);
  part(head, new THREE.ConeGeometry(0.0125, 0.065, 10), beak, 0, -0.006, 0.055).rotation.x = Math.PI / 2 + 0.12;
  for (const s of [-1, 1]) part(head, new THREE.SphereGeometry(0.0072, 10, 8), eye, s * 0.025, 0.008, 0.018).castShadow = false;
  part(body, loft([[-0.17, 0.034, 0.004], [-0.08, 0.026, 0.007], [0, 0.014, 0.010]], { rows: 12, seg: 14 }), plume, 0, 0.075, -0.095).rotation.x = 0.95;
  const wings = [-1, 1].map((s) => {
    const w = new THREE.Group();
    w.position.set(s * 0.036, 0.158, 0.03);
    body.add(w);
    part(w, loft([[-0.22, 0.004, 0.016, -0.075], [-0.14, 0.008, 0.036, -0.045], [-0.05, 0.012, 0.048, -0.01], [0.01, 0.008, 0.026, 0]], { rows: 16, seg: 16 }), plume, s * 0.008, 0, 0).rotation.x = 0.5;
    return w;
  });
  for (const s of [-1, 1]) {
    part(body, new THREE.CylinderGeometry(0.0045, 0.0045, 0.06, 6), red, s * 0.02, 0.035, 0.005);
    for (const a of [-0.45, 0, 0.45, Math.PI]) {
      const c = part(body, new THREE.ConeGeometry(0.0042, 0.034, 5), red, s * 0.02 + Math.sin(a) * 0.014, 0.004, 0.005 + Math.cos(a) * 0.016);
      c.rotation.order = 'YXZ';
      c.rotation.set(Math.PI / 2, a, 0);
    }
  }
  let t = Math.random() * 9;
  return {
    object,
    animate(dt, state) {
      t += dt;
      const fly = state === 'attack';
      const f = fly ? 1.35 + Math.sin(t * 17) * 0.75 : 0;
      wings[0]!.rotation.z = -f;
      wings[1]!.rotation.z = f;
      body.rotation.x = fly ? 0.35 : 0;
      head.rotation.y = fly ? 0 : Math.round(Math.sin(t * 0.9) * 1.6) * 0.5;
      head.rotation.z = fly ? 0 : Math.sin(t * 0.5) > 0.7 ? 0.35 : 0;
    },
    dispose: () => disposeTree(object),
  };
}

/** Hắc Tử: chó mực gầy, tai dựng. Dùng chung cách cử động bốn chân với mèo. */
export function createDog(): Beast {
  const object = new THREE.Group();
  const body = new THREE.Group();
  object.add(body);
  const fur = mat(0x111013, 0.8, { emissive: 0x040405 });
  const eye = mat(0x100800, 0.2, { emissive: 0xffb040, emissiveIntensity: 1.2 });
  const nose = mat(0x050505, 0.25);
  const tongue = mat(0x8a3038, 0.5);
  const fang = mat(0xe8e0cc, 0.3);
  const trunk = part(body, loft([[-0.33, 0.03, 0.035], [-0.27, 0.082, 0.105], [-0.10, 0.078, 0.096], [0.08, 0.098, 0.132], [0.22, 0.100, 0.138], [0.31, 0.070, 0.090], [0.35, 0.02, 0.03]], { rows: 34, seg: 30, fold: (q, y) => 0.0025 * Math.sin(q * 21 + y * 60) }), fur, 0, 0.50, 0);
  trunk.rotation.x = Math.PI / 2;
  const neck = part(body, loft([[-0.05, 0.080, 0.090], [0.10, 0.064, 0.074], [0.24, 0.056, 0.064]], { rows: 14, seg: 22, fold: (q, y) => 0.003 * Math.sin(q * 17 + y * 50) }), fur, 0, 0.55, 0.26);
  neck.rotation.x = 0.62;
  const head = new THREE.Group();
  head.position.set(0, 0.76, 0.42);
  body.add(head);
  part(head, new THREE.SphereGeometry(0.078, 22, 16), fur).scale.set(0.95, 0.88, 1.05);
  const snout = part(head, loft([[0, 0.046, 0.042], [0.08, 0.036, 0.030], [0.15, 0.028, 0.022], [0.165, 0.004, 0.004]], { rows: 14, seg: 18 }), fur, 0, -0.012, 0.045);
  snout.rotation.x = Math.PI / 2 + 0.08;
  part(head, new THREE.SphereGeometry(0.0135, 10, 8), nose, 0, -0.006, 0.212);
  const jaw = new THREE.Group();
  jaw.position.set(0, -0.036, 0.045);
  head.add(jaw);
  part(jaw, loft([[0, 0.034, 0.016], [0.08, 0.025, 0.012], [0.135, 0.006, 0.005]], { rows: 10, seg: 14 }), fur).rotation.x = Math.PI / 2 + 0.05;
  part(jaw, new THREE.SphereGeometry(0.018, 10, 8), tongue, 0, 0.008, 0.075).scale.set(0.9, 0.3, 2.2);
  for (const s of [-1, 1]) {
    part(head, new THREE.SphereGeometry(0.0105, 10, 8), eye, s * 0.036, 0.020, 0.062).castShadow = false;
    const ear = part(head, new THREE.ConeGeometry(0.030, 0.095, 5), fur, s * 0.050, 0.092, -0.012);
    ear.rotation.z = -s * 0.2;
    ear.scale.z = 0.45;
    part(head, new THREE.ConeGeometry(0.0038, 0.02, 5), fang, s * 0.018, -0.042, 0.165).rotation.x = Math.PI;
  }
  const tail = part(body, taperTube([v3(0, 0, 0), v3(0, 0.06, -0.12), v3(0, 0.18, -0.19), v3(0, 0.29, -0.15)], (t) => 0.024 - 0.016 * t, 18, 8), fur, 0, 0.56, -0.30);
  const legs = [[-1, 0.21], [1, 0.21], [-1, -0.24], [1, -0.24]].map(([s, z]) => {
    const l = new THREE.Group();
    l.position.set(s! * 0.066, 0.46, z!);
    body.add(l);
    part(l, new THREE.CylinderGeometry(0.044, 0.020, 0.42, 10), fur, 0, -0.21, 0);
    part(l, new THREE.SphereGeometry(0.030, 10, 8), fur, 0, -0.432, 0.014).scale.set(1, 0.65, 1.4);
    return l;
  });
  let t = 0;
  return {
    object,
    animate(dt, state, speed = 0) {
      t += dt;
      const s = Math.sin(t * 13) * Math.min(0.8, speed * 0.2);
      legs.forEach((l, i) => { l.rotation.x = i === 0 || i === 3 ? s : -s; });
      const bark = state === 'attack' ? Math.max(0, Math.sin(t * 15)) : 0;
      jaw.rotation.x = 0.06 + bark * 0.6;
      head.rotation.x = -bark * 0.28;
      body.rotation.x = -bark * 0.05;
      body.position.y = bark * 0.02;
      tail.rotation.z = Math.sin(t * (state === 'attack' ? 2 : 7)) * 0.35;
    },
    dispose: () => disposeTree(object),
  };
}

/** Hoa Tỷ: heo nái già, da hồng nhăn, móng năm ngón, khoác áo hoa, cổ đeo chuông. Mặt hướng +z. */
export function createSow(): Beast {
  const object = new THREE.Group(); const body = new THREE.Group(); object.add(body);
  const hide = mat(0xb88878, 0.75, { emissive: 0x120806 }); const nose = mat(0xa06a62, 0.45); const dark = mat(0x140c0a, 0.2); const hoof = mat(0x4a3830, 0.5); const brass = mat(0xc8983a, 0.3, { metalness: 0.8 }); const bristle = mat(0xd8c8b4, 0.8);
  const print = canvasTexture(512, 512, (g, w, h, rnd) => { g.fillStyle = '#9a2430'; g.fillRect(0, 0, w, h); for (let i = 0; i < 34; i++) { const x = rnd() * w; const y = rnd() * h; const r = 16 + rnd() * 15; for (let k = 0; k < 5; k++) { g.fillStyle = i % 3 ? '#e8c8b0' : '#e0a838'; g.beginPath(); g.arc(x + Math.sin(k * 1.257) * r * 0.62, y + Math.cos(k * 1.257) * r * 0.62, r * 0.5, 0, 7); g.fill(); } g.fillStyle = '#5a6a2a'; g.beginPath(); g.arc(x, y, r * 0.34, 0, 7); g.fill(); } });
  const vest = mat(print ? 0xffffff : 0x9a2430, 0.95, { side: THREE.DoubleSide, ...(print ? { map: print } : {}) });
  const sag = (q: number, y: number) => 0.012 * Math.sin(y * 34) * Math.max(0, Math.cos(q)) + 0.004 * Math.sin(q * 9 + y * 22);
  const trunk = part(body, loft([[-0.62, 0.05, 0.05], [-0.54, 0.2, 0.2], [-0.3, 0.285, 0.29], [0, 0.3, 0.33], [0.3, 0.27, 0.285], [0.5, 0.19, 0.2], [0.6, 0.11, 0.12]], { rows: 54, seg: 50, fold: sag }), hide, 0, 0.55, 0); trunk.rotation.x = Math.PI / 2;
  const coat = part(body, loft([[-0.36, 0.29, 0.295], [-0.1, 0.318, 0.338], [0.2, 0.31, 0.33], [0.4, 0.255, 0.265]], { rows: 30, seg: 60, from: 0.75, to: Math.PI * 2 - 0.75, fold: (q, y) => 0.006 * Math.sin(q * 11 + y * 18) }), vest, 0, 0.555, 0); coat.rotation.x = Math.PI / 2;
  const head = new THREE.Group(); head.position.set(0, 0.62, 0.58); body.add(head);
  part(head, new THREE.SphereGeometry(0.185, 30, 22), hide).scale.set(0.95, 0.96, 1.08);
  const snout = part(head, loft([[0, 0.125, 0.115], [0.1, 0.092, 0.082], [0.19, 0.072, 0.063], [0.235, 0.076, 0.066], [0.245, 0.02, 0.02]], { rows: 26, seg: 26, fold: (_q, y) => 0.004 * Math.sin(y * 90) }), nose, 0, -0.035, 0.1); snout.rotation.x = Math.PI / 2 + 0.12;
  for (const s of [-1, 1]) {
    part(head, new THREE.SphereGeometry(0.014, 10, 8), dark, s * 0.026, -0.062, 0.342).scale.z = 0.4;
    part(head, new THREE.SphereGeometry(0.018, 14, 10), dark, s * 0.088, 0.055, 0.155); part(head, new THREE.TorusGeometry(0.024, 0.006, 8, 18, Math.PI), hide, s * 0.088, 0.058, 0.158);
  }
  const ears = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(s * 0.115, 0.13, 0.02); head.add(e); const g = new THREE.SphereGeometry(0.1, 18, 12); g.scale(0.72, 1.25, 0.16); g.translate(0, 0.075, 0.03); part(e, g, hide); e.rotation.set(1.05, 0, -s * 0.5); return e; });
  const jaw = new THREE.Group(); jaw.position.set(0, -0.1, 0.1); head.add(jaw); part(jaw, new THREE.SphereGeometry(0.075, 18, 12), hide, 0, -0.01, 0.05).scale.set(0.85, 0.45, 1.35);
  part(body, new THREE.TorusGeometry(0.2, 0.013, 8, 40), vest, 0, 0.57, 0.46).rotation.x = -0.25; part(body, new THREE.SphereGeometry(0.036, 16, 12), brass, 0, 0.36, 0.5);
  part(body, joined(Array.from({ length: 34 }, (_, i) => { const g = new THREE.ConeGeometry(0.003, 0.06, 4); g.rotateX(-0.7); g.translate(Math.sin(i * 2.4) * 0.03, 0.885 - Math.abs(i - 17) * 0.0035, -0.46 + i * 0.028); return g; })), bristle);
  const tail = part(body, taperTube(Array.from({ length: 16 }, (_, i) => v3(Math.sin(i * 0.8) * 0.035, Math.cos(i * 0.8) * 0.035, -i * 0.009)), (t) => 0.012 - 0.008 * t, 60, 7), hide, 0, 0.68, -0.6);
  const legs = [[-1, 0.34], [1, 0.34], [-1, -0.36], [1, -0.36]].map(([s, z]) => { const l = new THREE.Group(); l.position.set(s! * 0.165, 0.38, z!); body.add(l); part(l, loft([[-0.33, 0.045, 0.05], [-0.2, 0.05, 0.055], [0, 0.085, 0.1], [0.08, 0.06, 0.07]], { rows: 18, seg: 18 }), hide); for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.42; part(l, new THREE.SphereGeometry(0.02, 10, 8), hoof, Math.sin(a) * 0.055, -0.355, 0.012 + Math.cos(a) * 0.045).scale.set(0.8, 0.9, 1.35); } return l; });
  let t = 0;
  return {
    object,
    animate(dt, state, speed = 0) {
      t += dt; const s = Math.sin(t * 12) * Math.min(0.7, speed * 0.2); legs.forEach((l, i) => { l.rotation.x = i === 0 || i === 3 ? s : -s; });
      // attack: giậm chân kêu ụt vì đúng nắp thật; hurt: lắc đầu quầy quậy vì nắp giả
      const stomp = state === 'attack' ? Math.abs(Math.sin(t * 11)) : 0; const no = state === 'hurt' ? Math.sin(t * 15) * 0.5 : 0;
      if (stomp) { legs[0]!.rotation.x = -stomp * 0.9; legs[1]!.rotation.x = -(1 - stomp) * 0.9; }
      head.rotation.x = state === 'attack' ? -0.3 + stomp * 0.25 : state === 'held' ? 0.55 + Math.sin(t * 9) * 0.05 : 0.1 + Math.sin(t * 1.3) * 0.05; head.rotation.y = no + (state === 'idle' ? Math.sin(t * 0.6) * 0.15 : 0);
      jaw.rotation.x = state === 'attack' ? stomp * 0.4 : state === 'held' ? Math.abs(Math.sin(t * 9)) * 0.25 : 0.02; ears.forEach((e, i) => { e.rotation.x = 1.05 + Math.sin(t * 2.1 + i * 2) * 0.08; });
      body.position.y = stomp * 0.035 + Math.abs(s) * 0.03; tail.rotation.z = Math.sin(t * 6) * 0.3;
    },
    dispose: () => disposeTree(object),
  };
}

/** Rắn con: uốn mình bằng cách lật biên độ sóng của cả thân. */
export function createSnakelet(): Beast {
  const object = new THREE.Group();
  const map = scales('#4a5a3c', '#161c12', '#8a9468');
  const skin = mat(0xffffff, 0.4, map ? { map } : { color: 0x4a5a3c });
  const eye = mat(0x102000, 0.2, { emissive: 0xb8ff50, emissiveIntensity: 2 });
  const wave = new THREE.Group();
  object.add(wave);
  const at = (i: number) => v3(Math.sin(i * 0.95) * 0.075 * Math.min(1, i / 2), 0.03 + (i === 0 ? 0.07 : i === 1 ? 0.04 : 0), 0.3 - i * 0.075);
  part(wave, taperTube(Array.from({ length: 11 }, (_, i) => at(i)), (t) => 0.026 * (1 - t) ** 0.55 * (t < 0.04 ? 0.8 : 1) + 0.002, 60, 9), skin);
  const head = part(object, new THREE.SphereGeometry(0.034, 12, 9), skin, 0, 0.10, 0.32);
  head.scale.set(0.95, 0.62, 1.4);
  for (const s of [-1, 1]) part(head, new THREE.SphereGeometry(0.007, 6, 5), eye, s * 0.024, 0.014, 0.012).castShadow = false;
  let t = Math.random() * 6;
  return {
    object,
    animate(dt) { t += dt; wave.scale.x = Math.sin(t * 8) || 0.01; head.position.y = 0.10 + Math.sin(t * 5) * 0.012; },
    dispose: () => disposeTree(object),
  };
}
