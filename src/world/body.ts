import * as THREE from 'three';
import { curve } from './head';
import { canvasTexture } from './textures';

export const pivot = (parent: THREE.Object3D, x: number, y: number, z = 0): THREE.Group => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
};

type Bump = (a: number, y: number) => number;

/** Ống tiết diện bầu dục đi qua các mốc [y, rx, rz, lệch z]. fold(góc, y) đẩy mặt vải ra vào. */
export function loft(keys: readonly (readonly number[])[], o: { rows?: number; seg?: number; square?: number; fold?: Bump; from?: number; to?: number } = {}): THREE.BufferGeometry {
  const wide = keys[0]!.length > 3;
  if (wide && keys.some((k) => k.length < 4)) keys = keys.map((k) => [...k.slice(0, 3), k[3] ?? 0]);
  // Thành chậu, thành bát: mốc đi lên rồi gập xuống lòng, phải đi dọc theo đường mốc chứ không theo độ cao
  const turns = keys.some((k, i) => i > 0 && k[0]! <= keys[i - 1]![0]!);
  const reach = keys.map(() => 0);
  if (turns) for (let i = 1; i < keys.length; i++) reach[i] = reach[i - 1]! + Math.hypot(keys[i]![0]! - keys[i - 1]![0]!, keys[i]![1]! - keys[i - 1]![1]!);
  const along = (k: number, col: number): number => { const s = k * reach.at(-1)!; let i = 0; while (i < keys.length - 2 && s > reach[i + 1]!) i++; const q = (s - reach[i]!) / Math.max(1e-9, reach[i + 1]! - reach[i]!); return (keys[i]![col] ?? 0) * (1 - q) + (keys[i + 1]![col] ?? 0) * q; };
  const rows = o.rows ?? 28;
  const seg = o.seg ?? 36;
  const a0 = o.from ?? 0;
  const a1 = o.to ?? Math.PI * 2;
  const n = 2 / (o.square ?? 2);
  const y0 = keys[0]![0]!;
  const y1 = keys.at(-1)![0]!;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= rows; j++) {
    const y = turns ? along(j / rows, 0) : y0 + ((y1 - y0) * j) / rows;
    const at = (col: number) => (turns ? along(j / rows, col) : curve(keys, y, col));
    const rx = at(1);
    const rz = at(2);
    const cz = wide ? at(3) : 0;
    for (let i = 0; i <= seg; i++) {
      const a = a0 + ((a1 - a0) * i) / seg;
      const s = Math.sin(a);
      const c = Math.cos(a);
      const f = o.fold ? o.fold(a, y) : 0;
      pos.push((rx + f) * Math.sign(s) * Math.abs(s) ** n, y, cz + (rz + f) * Math.sign(c) * Math.abs(c) ** n);
      uv.push((i / seg) * 4, y * 5);
    }
  }
  const w = seg + 1;
  for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) {
    const k = j * w + i;
    idx.push(k, k + 1, k + w, k + 1, k + w + 1, k + w);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (a1 - a0 > 6.28) {
    // Khép đường nối: lấy trung bình pháp tuyến hai mép
    const m = g.attributes.normal as THREE.BufferAttribute;
    for (let j = 0; j <= rows; j++) {
      const p = j * w;
      const q = p + seg;
      const v = new THREE.Vector3(m.getX(p) + m.getX(q), m.getY(p) + m.getY(q), m.getZ(p) + m.getZ(q)).normalize();
      m.setXYZ(p, v.x, v.y, v.z);
      m.setXYZ(q, v.x, v.y, v.z);
    }
  }
  return g;
}

let weave: THREE.Texture | null | undefined;
/** Vải có sợi dệt; họa tiết dùng chung cho mọi bộ đồ. */
export function fabric(color: number, o: THREE.MeshStandardMaterialParameters = {}): THREE.MeshStandardMaterial {
  if (weave === undefined) weave = canvasTexture(128, 128, (g, w, h, rnd) => {
    g.fillStyle = '#808080';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
      const l = 96 + ((x / 2 + y / 2) % 2) * 44 + rnd() * 34;
      g.fillStyle = `rgb(${l},${l},${l})`;
      g.fillRect(x, y, 2, 2);
    }
  });
  return new THREE.MeshStandardMaterial({ color, roughness: 0.92, ...(weave ? { bumpMap: weave, bumpScale: 0.6 } : {}), ...o });
}

function mesh(parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material): THREE.Mesh {
  const x = new THREE.Mesh(g, m);
  x.castShadow = true;
  x.receiveShadow = true;
  parent.add(x);
  return x;
}

export interface Limb { a: THREE.Object3D; b: THREE.Object3D; tip: THREE.Object3D }

/** Tay hoặc chân: một ống liền, uốn mềm ở khớp giữa nhờ hai xương. */
function limb(parent: THREE.Object3D, m: THREE.Material, x: number, y: number, l1: number, l2: number, keys: readonly (readonly number[])[], fold?: Bump): Limb {
  const g = loft(keys, { rows: 34, seg: 22, ...(fold ? { fold } : {}) });
  const p = g.attributes.position as THREE.BufferAttribute;
  const si = new Uint16Array(p.count * 4);
  const sw = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) {
    const t = Math.min(1, Math.max(0, (-l1 + 0.05 - p.getY(i)) / 0.1));
    const w = t * t * (3 - 2 * t);
    si.set([0, 1, 0, 0], i * 4);
    sw.set([1 - w, w, 0, 0], i * 4);
  }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  const s = new THREE.SkinnedMesh(g, m);
  s.castShadow = true;
  s.receiveShadow = true;
  s.frustumCulled = false;
  const a = new THREE.Bone();
  const b = new THREE.Bone();
  b.position.y = -l1;
  a.add(b);
  const holder = pivot(parent, x, y);
  holder.add(s);
  s.add(a);
  s.updateMatrixWorld(true);
  s.bind(new THREE.Skeleton([a, b]), s.matrixWorld);
  return { a, b, tip: pivot(b, 0, -l2) };
}

const wrinkle = (at: number, k: number): Bump => (a, y) => {
  const near = Math.exp(-(((y - at) / 0.075) ** 2));
  return k * (near * Math.sin(y * 210 + Math.sin(a) * 2.2) * 0.0035 * (0.6 + 0.4 * Math.cos(a)) + Math.sin(y * 37 + a * 2) * 0.0006);
};

export const arm = (parent: THREE.Object3D, m: THREE.Material, s: number, size = 1, x = 0.174): Limb => {
  const l = limb(parent, m, x * s, 0.396, 0.27, 0.235, [
    [-0.505, 0.0335 * size, 0.0305 * size], [-0.49, 0.0365 * size, 0.0335 * size], [-0.40, 0.0420 * size, 0.0400 * size], [-0.30, 0.0445 * size, 0.0450 * size], [-0.25, 0.0440 * size, 0.0455 * size],
    [-0.13, 0.0520 * size, 0.0530 * size], [-0.05, 0.0555 * size, 0.0600 * size], [0.000, 0.0505 * size, 0.0560 * size], [0.028, 0.037 * size, 0.043 * size], [0.044, 0.014 * size, 0.018 * size], [0.047, 0.0005, 0.0005],
  ], wrinkle(-0.27, 1));
  l.a.rotation.z = 0.13 * s;
  return l;
};

export const leg = (parent: THREE.Object3D, m: THREE.Material, s: number, bare = false): Limb => limb(parent, m, 0.092 * s, 0.9, 0.42, 0.42, bare ? [
  [-0.86, 0.031, 0.034], [-0.80, 0.031, 0.034], [-0.66, 0.045, 0.052, -0.008], [-0.56, 0.047, 0.053, -0.004], [-0.44, 0.048, 0.050], [-0.2, 0.062, 0.067], [0.0, 0.066, 0.070],
].map((k) => [...k.slice(0, 3), k[3] ?? 0]) : [
  [-0.855, 0.056, 0.064], [-0.83, 0.058, 0.066], [-0.65, 0.061, 0.067], [-0.44, 0.066, 0.070], [-0.2, 0.077, 0.086], [-0.05, 0.080, 0.092], [0.05, 0.062, 0.075],
], bare ? undefined : (a, y) => wrinkle(-0.44, 1.5)(a, y) + wrinkle(-0.82, 1.8)(a, y));

export function footwear(tip: THREE.Object3D, color: number, low: boolean): void {
  const g = new THREE.SphereGeometry(1, 22, 16);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i);
    const y = p.getY(i);
    const toe = 1 + 0.12 * z - 0.12 * z * z;
    const top = low ? 0.034 : 0.05 - 0.018 * Math.max(0, z);
    p.setXYZ(i, p.getX(i) * 0.045 * toe, y > 0 ? y * top : Math.max(-0.45, y) * 0.055, z * 0.128);
  }
  g.computeVertexNormals();
  const shoe = mesh(tip, g, new THREE.MeshStandardMaterial({ color, roughness: 0.5 }));
  shoe.position.set(0, -0.032, 0.045);
}

/** Bàn tay: lòng tay, bốn ngón cong hai đốt và ngón cái. grip 0 duỗi, 1 nắm. claw kéo dài móng. */
export function hand(tip: THREE.Object3D, m: THREE.Material, s: number, grip: number, size = 1, claw = 0): THREE.Group {
  const h = pivot(tip, 0, 0);
  h.scale.setScalar(size);
  const palm = mesh(h, loft([[-0.092, 0.0145, 0.034], [-0.080, 0.0160, 0.0405], [-0.045, 0.0165, 0.0400], [-0.015, 0.0175, 0.0300], [0.012, 0.0205, 0.0250], [0.03, 0.021, 0.024]], { rows: 10, seg: 16, square: 2.5 }), m);
  palm.position.z = 0.002;
  const nail = claw ? new THREE.MeshStandardMaterial({ color: 0x191214, roughness: 0.35 }) : m;
  const finger = (y: number, z: number, len: number, r: number, curl: number, spread: number) => {
    let node: THREE.Object3D = pivot(h, 0, y, z);
    node.rotation.set(spread, 0, -s * curl * 0.7);
    for (let k = 0; k < 3; k++) {
      const l = len * [0.46, 0.31, 0.23][k]!;
      const q = r * (1 - k * 0.12);
      const c = mesh(node, new THREE.CapsuleGeometry(q, l, 4, 8), m);
      c.position.y = -l / 2;
      node = pivot(node, 0, -l);
      node.rotation.z = -s * curl;
    }
    if (claw) {
      const c = mesh(node, new THREE.ConeGeometry(r * 0.7, claw, 6), nail);
      c.rotation.x = Math.PI;
      c.position.y = -claw * 0.42;
    }
  };
  const c = 0.16 + grip * 1.15;
  finger(-0.090, 0.029, 0.074, 0.0084, c, -0.06);
  finger(-0.094, 0.010, 0.082, 0.0088, c, -0.01);
  finger(-0.092, -0.010, 0.076, 0.0083, c, 0.03);
  finger(-0.086, -0.028, 0.060, 0.0073, c, 0.09);
  finger(-0.030, 0.034, 0.062, 0.0098, 0.12 + grip * 0.6, -0.75);
  return h;
}

export function lantern(parent: THREE.Object3D): void {
  const l = pivot(parent, 0, -0.29, 0.02);
  const frame = new THREE.MeshStandardMaterial({ color: 0x2a160c, roughness: 0.5 });
  const paper = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.15, 6), new THREE.MeshBasicMaterial({ color: 0xffa04a }));
  l.add(paper);
  const add = (g: THREE.BufferGeometry, x: number, y: number, z: number) => { const m = new THREE.Mesh(g, frame); m.position.set(x, y, z); l.add(m); };
  for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(0.007, 0.16, 0.007), Math.sin((i / 6) * 6.283) * 0.058, 0, Math.cos((i / 6) * 6.283) * 0.058);
  add(new THREE.CylinderGeometry(0.02, 0.072, 0.035, 6), 0, 0.095, 0);
  add(new THREE.CylinderGeometry(0.066, 0.058, 0.018, 6), 0, -0.085, 0);
  add(new THREE.CylinderGeometry(0.0035, 0.0035, 0.10, 5), 0, 0.155, 0);
}

export interface Whip { root: THREE.Group; animate(dt: number, act: number | null): void }

/** Roi liễu: cành bện ba sợi, dẻo dần về ngọn, còn vài lá khô. */
export function whip(parent: THREE.Object3D): Whip {
  const root = pivot(parent, 0, -0.085, 0.012);
  const bark = new THREE.MeshStandardMaterial({ color: 0x6d6a34, roughness: 0.75 });
  const wrap = new THREE.MeshStandardMaterial({ color: 0x7c1f16, roughness: 0.85 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x7f9440, roughness: 0.8, side: THREE.DoubleSide });
  // Cán quấn chỉ đỏ, trục dọc theo +z của bàn tay
  const grip = mesh(root, new THREE.CylinderGeometry(0.0125, 0.0145, 0.21, 10), wrap);
  grip.rotation.x = Math.PI / 2;
  grip.position.z = 0.02;
  const N = 15;
  const L = 1.25 / N;
  const joints: THREE.Object3D[] = [];
  let node: THREE.Object3D = pivot(root, 0, 0, 0.12);
  const leaf = new THREE.BufferGeometry();
  leaf.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.007, 0, 0.022, -0.007, 0, 0.022, 0, 0.004, 0.062], 3));
  leaf.setIndex([0, 1, 2, 1, 3, 2]);
  leaf.computeVertexNormals();
  for (let i = 0; i < N; i++) {
    joints.push(node);
    const r = 0.0098 * (1 - (i / N) * 0.78);
    // Ba sợi xoắn vào nhau
    for (let k = 0; k < 3; k++) {
      const pts = Array.from({ length: 5 }, (_, q) => {
        const a = (i + q / 4) * 2.4 + (k * Math.PI * 2) / 3;
        return new THREE.Vector3(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, (q / 4) * L);
      });
      mesh(node, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 4, r * 0.62, 5), bark);
    }
    if (i > 4 && i % 2) {
      const f = mesh(node, leaf, leafMat);
      f.rotation.set(-0.5, i * 1.9, i);
    }
    node = pivot(node, 0, 0, L);
  }
  const vel = joints.map(() => 0);
  let t = 0;
  return {
    root,
    animate(dt, act) {
      t += dt;
      joints.forEach((j, i) => {
        const k = i / N;
        let want = 0.034 + 0.014 * Math.sin(t * 1.6 - i * 0.5);
        if (act !== null) {
          // Sóng chạy từ cán ra ngọn: cong ngược khi vung lên, quất tới rồi duỗi thẳng
          const p = act - k * 0.09;
          want = p < 0.1 ? -0.24 : p < 0.2 ? 0.20 : 0.035;
        }
        const stiff = act === null ? 60 : 900;
        vel[i]! += ((want - j.rotation.x) * stiff - vel[i]! * (act === null ? 9 : 42)) * dt;
        j.rotation.x += vel[i]! * dt;
      });
    },
  };
}
