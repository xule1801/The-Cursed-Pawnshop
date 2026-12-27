import * as THREE from 'three';
import { canvasTexture } from './textures';

/** Đầu người lấy từ Microsoft Rocketbox (giấy phép MIT), đã tách và nén sẵn trong public/nhan-vat. Gốc ở cằm, mặt hướng +z, đơn vị mét. */
export type FaceId = 'luc-phi' | 'ta-dao' | 'quy-da-anh';
const IDS: readonly FaceId[] = ['luc-phi', 'ta-dao', 'quy-da-anh'];

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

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

/** Tóc dài rũ của Quỷ Đa Ảnh: các dải mảnh mọc từ da đầu, chừa khe giữa cho lộ mặt. */
function strandGeometry(): THREE.BufferGeometry {
  let seed = 9775;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const C = new THREE.Vector3(0, 0.135, -0.030);
  const R = new THREE.Vector3(0.092, 0.112, 0.112);
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const steps = 13;
  const n = new THREE.Vector3();
  const d = new THREE.Vector3();
  const side = new THREE.Vector3();
  for (let made = 0, tries = 0; made < 1100 && tries < 9000; tries++) {
    const u = rnd() * Math.PI * 2;
    const v = 1 - rnd() ** 1.1 * 1.2;
    const q = Math.sqrt(Math.max(0, 1 - v * v));
    n.set(Math.sin(u) * q, v, Math.cos(u) * q);
    const cur = n.clone().multiply(R).add(C);
    if (cur.z > 0.02 && (cur.y < 0.19 || (Math.abs(cur.x) < 0.030 && rnd() > 0.25))) continue;
    if (cur.y < 0.10) continue;
    made++;
    const front = cur.z > 0.0;
    const seg = (0.42 + rnd() * 0.24) / steps;
    const width = 0.0048 * (0.6 + rnd() * 0.8);
    const out = 1 + rnd() * 0.09;
    const shade = 0.55 + rnd() * 0.75;
    const wob = rnd() * 6.283;
    const at = pos.length / 3;
    d.set(cur.x > 0 ? 0.9 : -0.9, 0.05, front ? 0.35 : -0.25).normalize();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const e = cur.clone().sub(C);
      if (cur.y > C.y - 0.02) e.multiplyScalar(out / Math.hypot(e.x / R.x, e.y / R.y, e.z / R.z));
      else {
        // Dưới thái dương: rũ thẳng, tránh mặt, cổ và vai
        const r = Math.hypot(e.x / R.x, e.z / R.z);
        const k = Math.min(out + 0.06, Math.max(out, r)) / r;
        if (cur.y > 0) { e.x *= k; e.z *= k; }
        else e.z += ((front ? 0.140 : -0.105) - e.z) * smooth(0, -0.10, cur.y) * 0.55;
      }
      cur.copy(e).add(C);
      n.set(e.x / R.x, cur.y > 0.1 ? e.y / R.y : 0.1, e.z / R.z).normalize();
      side.crossVectors(d, n).normalize();
      const w = width * (1 - 0.45 * t * t);
      for (const s of [-1, 1]) {
        pos.push(cur.x + side.x * w * s, cur.y + side.y * w * s, cur.z + side.z * w * s);
        nor.push(...n.clone().addScaledVector(side, 0.28 * s).normalize().toArray());
        uv.push(s * 0.5 + 0.5, 1 - t);
        const b = shade * (0.65 + 0.5 * t) * 0.05;
        col.push(b, b * 0.92, b * 1.02);
      }
      if (i < steps) { const a = at + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      d.y -= 0.42;
      d.x += Math.sin(wob + t * 5) * 0.035;
      d.z += Math.cos(wob + t * 4) * 0.03;
      if (i > 5) { d.x *= 0.6; d.z *= 0.6; }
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

/** Một phần lưới trong tệp .bin: vị trí, pháp tuyến, uv, độ dời khi chớp mắt, chỉ số. */
interface Packed { skin: string; parts: { v: number; i: number }[] }
interface FaceData { skin: string; meshes: THREE.BufferGeometry[] }

export function unpackFace(buf: ArrayBuffer): FaceData {
  const len = new Uint32Array(buf, 0, 1)[0]!;
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, len))) as Packed;
  let at = 4 + len;
  const floats = (n: number) => { const a = new Float32Array(buf, at, n); at += n * 4; return a; };
  const meshes = head.parts.map((p) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(floats(p.v * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(floats(p.v * 3), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(floats(p.v * 2), 2));
    g.morphAttributes.position = [new THREE.BufferAttribute(floats(p.v * 3), 3)];
    g.morphTargetsRelative = true;
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(buf, at, p.i), 1));
    at += p.i * 4;
    return g;
  });
  return { skin: head.skin, meshes };
}

const faces = new Map<FaceId, FaceData>();
const maps = new Map<string, THREE.Texture>();
let strands: { geo: THREE.BufferGeometry; map: THREE.Texture | null } | null = null;

/** Tải mọi khuôn mặt một lần trước khi vào game, để không cảnh nào phải chờ. */
export async function loadFaces(base: string): Promise<void> {
  const loader = new THREE.TextureLoader();
  const tex = async (name: string, color: boolean) => {
    const t = await loader.loadAsync(`${base}nhan-vat/${name}.webp`);
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    maps.set(name, t);
  };
  const face = async (id: FaceId) => {
    const r = await fetch(`${base}nhan-vat/${id}.bin`);
    if (!r.ok) throw new Error(`Không tải được khuôn mặt ${id} (${r.status})`);
    faces.set(id, unpackFace(await r.arrayBuffer()));
  };
  await Promise.all([
    ...IDS.map(face),
    ...IDS.map((id) => tex(`${id}-da`, true)),
    tex('luc-phi-khoi', false), tex('ta-dao-khoi', false),
    tex('luc-phi-toc', true), tex('ta-dao-toc', true), tex('quy-da-anh-mat', true),
  ]);
  strands = { geo: strandGeometry(), map: hairTexture() };
}

export interface Head {
  group: THREE.Group;
  /** Màu da trung bình, để tay và chân khớp với mặt. */
  skin: string;
  materials: THREE.MeshStandardMaterial[];
  hair: THREE.Mesh;
  eyeMat: THREE.MeshStandardMaterial;
  /** Tâm hai con mắt trong hệ của đầu; quỷ đa ảnh để trống. */
  eyes: THREE.Vector3[];
  /** 0 mở, 1 nhắm. */
  blink(v: number): void;
}

/** Chỗ hai con mắt, suy từ các đỉnh mí mắt chuyển động khi chớp. */
function eyeSpots(g: THREE.BufferGeometry): THREE.Vector3[] {
  const m = g.morphAttributes.position?.[0];
  const p = g.attributes.position as THREE.BufferAttribute;
  if (!m) return [];
  return [1, -1].map((side) => {
    const sum = new THREE.Vector3();
    let n = 0;
    for (let i = 0; i < p.count; i++) {
      if (Math.sign(p.getX(i)) !== side || Math.hypot(m.getX(i), m.getY(i), m.getZ(i)) < 0.003) continue;
      sum.add(new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)));
      n++;
    }
    return sum.divideScalar(Math.max(1, n));
  });
}

let aged: THREE.Texture | null = null;
/** Da người thôn Hoàng Giác: vàng vọt, hằn nếp, mọc đầy đốm đen. Vẽ một lần rồi dùng chung. */
function agedSkin(): THREE.Texture {
  if (aged) return aged;
  const src = maps.get('luc-phi-da')!;
  const img = src.image as CanvasImageSource & { width: number; height: number };
  const c = document.createElement('canvas');
  const w = (c.width = img.width);
  const h = (c.height = img.height);
  const g = c.getContext('2d')!;
  g.filter = 'saturate(.55) contrast(1.35)';
  g.drawImage(img, 0, 0);
  g.filter = 'none';
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = '#d6c48e';
  g.fillRect(0, 0, w, h);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 190; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = (0.003 + rnd() ** 3 * 0.022) * w;
    const s = g.createRadialGradient(x, y, 0, x, y, r);
    s.addColorStop(0, 'rgba(24,17,14,.88)');
    s.addColorStop(0.7, 'rgba(34,24,18,.7)');
    s.addColorStop(1, 'rgba(60,45,30,0)');
    g.fillStyle = s;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  aged = new THREE.CanvasTexture(c);
  aged.colorSpace = THREE.SRGBColorSpace;
  aged.flipY = src.flipY;
  aged.wrapS = src.wrapS;
  aged.wrapT = src.wrapT;
  aged.anisotropy = 4;
  return aged;
}

export function createHead(id: FaceId, look: 'thuong' | 'gia' = 'thuong'): Head {
  const data = faces.get(id);
  if (!data || !strands) throw new Error('Chưa tải khuôn mặt: gọi loadFaces trước');
  const ghost = id === 'quy-da-anh';
  const group = new THREE.Group();
  const add = (g: THREE.BufferGeometry, m: THREE.Material, shadow = true) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.castShadow = shadow;
    mesh.receiveShadow = shadow;
    group.add(mesh);
    return mesh;
  };
  const map = look === 'gia' ? agedSkin() : maps.get(`${id}-da`)!;
  const skin = new THREE.MeshStandardMaterial({ map, normalMap: maps.get(ghost ? 'ta-dao-khoi' : `${id}-khoi`)!, roughness: ghost ? 0.6 : 0.62 });
  if (id === 'ta-dao') skin.color.setRGB(1.28, 1.34, 1.4); // da tái hơn mẫu gốc
  const face = add(data.meshes[0]!, skin);
  if (ghost) {
    const eyeMat = new THREE.MeshStandardMaterial({ map, roughness: 0.1, emissive: 0xffffff, emissiveMap: maps.get('quy-da-anh-mat')! });
    add(data.meshes[1]!, eyeMat, false);
    const hairMat = new THREE.MeshStandardMaterial({ roughness: 0.72, vertexColors: true, side: THREE.DoubleSide, ...(strands.map ? { map: strands.map, alphaTest: 0.35 } : {}) });
    // Họng tối phía sau miệng há
    const throat = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 1, side: THREE.DoubleSide });
    const hole = new THREE.SphereGeometry(1, 16, 12);
    hole.scale(0.030, 0.040, 0.030);
    hole.translate(0, 0.036, 0.018);
    add(hole, throat, false);
    return { group, skin: data.skin, hair: add(strands.geo, hairMat), eyeMat, eyes: [], materials: [skin, eyeMat, hairMat, throat], blink() { /* quỷ không chớp mắt */ } };
  }
  const hairMat = new THREE.MeshStandardMaterial({ map: maps.get(`${id}-toc`)!, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.6 });
  if (look === 'gia') hairMat.color.setRGB(3.2, 3.1, 2.9); // tóc bạc
  const hair = add(data.meshes[1]!, hairMat);
  const eyes = eyeSpots(data.meshes[0]!);
  return {
    group, skin: look === 'gia' ? '#8f7a55' : data.skin, hair, eyeMat: skin, eyes, materials: [skin, hairMat],
    blink(v) { for (const m of [face, hair]) if (m.morphTargetInfluences) m.morphTargetInfluences[0] = v; },
  };
}
