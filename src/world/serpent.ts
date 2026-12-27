import * as THREE from 'three';
import type { Ghost } from './actors';
import { scales, taperTube, v3 } from './animals';
import { arm, fabric, hand, loft, pivot } from './body';
import { createHead } from './head';
import { disposeTree } from './kit';
import { canvasTexture } from './textures';

const approach = (cur: number, to: number, k: number) => cur + (to - cur) * Math.min(1, k);

/** Vết nứt sáng xanh trên vỏ tượng. */
const cracks = () => canvasTexture(512, 512, (g, w, h, rnd) => {
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) {
    let x = rnd() * w;
    let y = rnd() * h;
    let a = rnd() * 6.283;
    g.strokeStyle = '#c8ffd0';
    for (let k = 0; k < 9; k++) {
      g.lineWidth = 5 - k * 0.5;
      g.beginPath();
      g.moveTo(x, y);
      a += (rnd() - 0.5) * 1.7;
      x += Math.cos(a) * 26;
      y += Math.sin(a) * 26;
      g.lineTo(x, y);
      g.stroke();
    }
  }
});

/** Phật Mẫu Ôm Tài: tượng nữ mạ vàng ôm thỏi vàng, từ hông trở xuống là thân rắn cuộn. */
export function createSerpentBuddha(): Ghost {
  const object = new THREE.Group();
  const body = pivot(object, 0, 0);
  const crackMap = cracks();
  const glow = crackMap ? { emissiveMap: crackMap } : {};
  const gold = new THREE.MeshStandardMaterial({ color: 0x8f5f1c, roughness: 0.46, metalness: 0.35, emissive: 0xb8ffc8, emissiveIntensity: 0, ...glow });
  const robe = fabric(0x6e4814, { metalness: 0.3, roughness: 0.5, side: THREE.DoubleSide });
  const ingot = new THREE.MeshStandardMaterial({ color: 0xb07a20, roughness: 0.35, metalness: 0.4, emissive: 0x1c0f00 });
  const skinMap = scales('#46503f', '#12160f', '#7d8468');
  const snake = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, ...(skinMap ? { map: skinMap } : { color: 0x46503f }) });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0a1a04, emissive: 0x8dff3a, emissiveIntensity: 1.6, roughness: 0.15 });
  const slit = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.1 });
  const bone = new THREE.MeshStandardMaterial({ color: 0xe8dfc4, roughness: 0.3 });
  const face = createHead('ta-dao');
  const flesh = face.materials[0]!;
  flesh.metalness = 0.3;
  flesh.roughness = 0.4;
  face.hair.visible = false;
  const mats = [gold, robe, ingot, snake, eyeMat, slit, bone, ...face.materials];
  const put = (parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // Thân rắn: đuôi quét ra ngoài, cuộn hai vòng rưỡi rồi vươn lên thành eo
  const coil = pivot(body, 0, 0);
  const pts = [v3(0.55, 0.05, -1.35), v3(0.95, 0.05, -1.0), v3(0.98, 0.07, -0.5)];
  for (let i = 0; i <= 22; i++) {
    const a = 0.1 + (i / 22) * Math.PI * 4.7;
    const r = 0.66 - 0.42 * (i / 22);
    pts.push(v3(Math.cos(a) * r, 0.13 + 0.55 * (i / 22), Math.sin(a) * r));
  }
  pts.push(v3(-0.06, 0.80, 0.04), v3(0, 0.95, 0), v3(0, 1.08, 0));
  put(coil, taperTube(pts, (t) => 0.012 + 0.135 * Math.min(1, t * 2.6) ** 0.8, 220, 18), snake);

  const torso = pivot(body, 0, 1.06);
  put(torso, loft([
    [-0.10, 0.160, 0.140, 0], [0.0, 0.140, 0.112, 0], [0.10, 0.130, 0.100, 0.002], [0.20, 0.150, 0.122, 0.012], [0.27, 0.160, 0.130, 0.015], [0.36, 0.174, 0.108, 0.002],
    [0.41, 0.168, 0.092, -0.006], [0.44, 0.140, 0.078, -0.010], [0.465, 0.090, 0.066, -0.010], [0.50, 0.058, 0.056, -0.008], [0.58, 0.054, 0.054, -0.004],
  ], { rows: 60, seg: 56, square: 2.15 }), gold);
  // Áo choàng vắt vai và vòng cổ
  const shawl = put(torso, loft([[-0.14, 0.186, 0.160, 0], [0.0, 0.158, 0.126, 0], [0.14, 0.150, 0.118, 0.006], [0.3, 0.176, 0.142, 0.012], [0.42, 0.176, 0.106, -0.004]],
    { rows: 50, seg: 70, from: 0.55, to: 3.7, fold: (q, y) => 0.005 * Math.sin(q * 9 + y * 16) }), robe);
  shawl.rotation.z = 0.05;
  for (let i = 0; i < 17; i++) {
    const a = (i / 16 - 0.5) * 2.5;
    put(torso, new THREE.SphereGeometry(0.0125, 10, 8), ingot, Math.sin(a) * 0.115, 0.435 - Math.cos(a) * 0.075, 0.02 + Math.cos(a) * 0.105);
  }
  const arms = [1, -1].map((s) => {
    const a = arm(torso, gold, s, 0.86, 0.160);
    hand(a.tip, gold, s, 0.3, 0.95, 0.03);
    for (const y of [-0.17, -0.21]) { const r = put(a.b, new THREE.TorusGeometry(0.040, 0.006, 6, 20), ingot, 0, y, 0); r.rotation.x = Math.PI / 2; }
    return a;
  });
  // Thỏi vàng ôm trước ngực
  const lump = put(torso, loft([[-0.055, 0.085, 0.045], [-0.03, 0.115, 0.060], [0.02, 0.135, 0.075], [0.045, 0.130, 0.070], [0.046, 0.09, 0.04], [0.085, 0.065, 0.042], [0.10, 0.02, 0.015]], { rows: 24, seg: 32 }), ingot, 0, 0.11, 0.27);

  const head = pivot(torso, 0, 0.585, 0.004);
  head.scale.setScalar(1.12);
  head.add(face.group);
  // Tóc xoắn ốc kiểu tượng Phật và búi trên đỉnh
  const curls: [number, number, number][] = [];
  for (let j = 0; j < 9; j++) {
    const v = 1 - j * 0.155;
    const q = Math.sqrt(Math.max(0, 1 - v * v));
    const n = Math.max(1, Math.round(q * 24));
    for (let i = 0; i < n; i++) {
      const a = ((i + (j % 2) * 0.5) / n) * Math.PI * 2;
      const [x, y, z] = [Math.sin(a) * q * 0.094, 0.148 + v * 0.112, -0.022 + Math.cos(a) * q * 0.108];
      if (z > 0.02 && y < 0.192) continue;
      if (y < 0.06) continue;
      curls.push([x, y, z]);
    }
  }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 9 - j * 2; i++) {
    const a = (i / (9 - j * 2)) * Math.PI * 2 + j;
    curls.push([Math.sin(a) * (0.042 - j * 0.012), 0.262 + j * 0.016, -0.026 + Math.cos(a) * (0.042 - j * 0.012)]);
  }
  const bun = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0145, 8, 6), robe, curls.length);
  curls.forEach(([x, y, z], i) => bun.setMatrixAt(i, new THREE.Matrix4().setPosition(x, y, z)));
  bun.castShadow = true;
  head.add(bun);
  // Mang rắn xòe sau gáy
  const hoodPivot = pivot(torso, 0, 0.47, -0.07);
  const hood = put(hoodPivot, loft([[-0.22, 0.05, 0.02, 0], [-0.05, 0.19, 0.028, 0], [0.14, 0.29, 0.030, -0.01], [0.32, 0.25, 0.028, 0.01], [0.44, 0.13, 0.026, 0.05], [0.49, 0.01, 0.01, 0.07]], { rows: 40, seg: 40 }), snake);
  hood.receiveShadow = false;
  // Mắt rắn và nanh, lộ ra khi hiện chân tướng
  const truth = pivot(face.group, 0, 0);
  for (const e of face.eyes) {
    const ball = put(truth, new THREE.SphereGeometry(0.0138, 16, 12), eyeMat, e.x, e.y, e.z - 0.0045);
    ball.scale.set(1.25, 0.72, 0.8);
    ball.castShadow = false;
    const s = put(truth, new THREE.SphereGeometry(0.0135, 8, 10), slit, e.x, e.y, e.z + 0.0012);
    s.scale.set(0.16, 0.66, 0.6);
    s.castShadow = false;
  }
  for (const s of [-1, 1]) {
    const f = put(truth, new THREE.ConeGeometry(0.0034, 0.034, 8), bone, s * 0.0135, 0.019, 0.092);
    f.rotation.x = Math.PI - 0.12;
    f.castShadow = false;
  }

  const goldSkin = new THREE.Color(1.4, 0.95, 0.42);
  const greySkin = new THREE.Color(1.15, 1.22, 0.78);
  const last = new THREE.Vector3();
  let t = 0;
  let hit = 0;
  let presence = 0;
  let guise = 1;
  let want = 0;
  let crack: number | null = null;
  let whip = 0;
  let drift = 0;
  let mood = { rooted: false, stunned: false, angry: false, windup: 0 };
  let was = 0;
  return {
    object,
    setShadows() { /* chỉ Quỷ Đa Ảnh có bóng thừa */ },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    setGuise(v) { want = v; },
    setStone(v) { crack = v; },
    animate(dt) {
      const stone = crack !== null;
      const w = stone ? 0 : mood.windup;
      t += dt * (mood.stunned || stone ? 0.04 : 1);
      hit = Math.max(0, hit - dt * 6);
      guise = approach(guise, stone ? Math.max(0, 1 - crack! * 1.6) : want, dt * 3);
      const v = dt > 0 ? Math.min(3, last.distanceTo(object.position) / dt) : 0;
      last.copy(object.position);
      drift += v * dt * 1.6;
      // Vừa dứt vòng báo đòn thì cả khúc đuôi quật một vòng
      if (was > 0.8 && w === 0) whip = 1;
      was = w;
      whip = Math.max(0, whip - dt * 2.2);
      coil.rotation.y = Math.sin(t * 0.7) * 0.25 + drift - w * 1.3 + (1 - (1 - whip) ** 2 || 0) * -4.6;
      body.position.y = stone ? 0 : Math.sin(t * 1.4) * 0.025 - w * 0.12;
      torso.rotation.set(0.06 + Math.sin(t * 1.1) * 0.05 - w * 0.34 + (whip > 0.5 ? 0.4 : 0), Math.sin(t * 0.8) * 0.12, Math.sin(t * 0.9) * 0.08);
      if (stone) torso.rotation.set(0.04, 0, 0);
      head.rotation.set(stone ? 0.08 : -torso.rotation.x * 0.8 + w * 0.2, stone ? 0 : Math.sin(t * 0.6) * 0.14, stone ? 0 : Math.sin(t * 1.3) * 0.1 * (1 - guise));
      const hug = guise > 0.5 || stone;
      arms.forEach((a, i) => {
        const s = i ? -1 : 1;
        a.a.rotation.x = approach(a.a.rotation.x, hug ? -0.62 : -0.75 - w * 1.2, dt * 9);
        a.a.rotation.z = approach(a.a.rotation.z, hug ? 0.10 * s : (0.35 + w * 0.5) * s, dt * 9);
        a.a.rotation.y = approach(a.a.rotation.y, hug ? -0.30 * s : 0, dt * 9);
        a.b.rotation.x = approach(a.b.rotation.x, hug ? -1.05 : -0.95 + w * 0.6, dt * 9);
      });
      lump.visible = hug;
      truth.visible = guise < 0.6;
      truth.scale.setScalar(1);
      const open = Math.max(0.02, (1 - guise) * (0.62 + w * 0.5));
      hoodPivot.scale.set(open, 0.35 + open * 0.65, 1);
      hoodPivot.visible = guise < 0.9;
      flesh.color.copy(greySkin).lerp(goldSkin, guise);
      gold.color.setHex(stone ? 0x75603a : 0x8f5f1c);
      gold.emissiveIntensity = stone ? crack! * 1.9 : hit * 0.5;
      snake.emissive.setHex(mood.angry ? 0x2c0c06 : 0x000000).lerp(new THREE.Color(0xffffff), hit * 0.25);
      eyeMat.emissiveIntensity = 0.5 + w * 3;
      const solid = presence > 0.995;
      for (const m of mats) { m.opacity = presence; if (m.transparent === solid) { m.transparent = !solid; m.needsUpdate = true; } }
    },
    dispose: () => { crackMap?.dispose(); disposeTree(object); },
  };
}
