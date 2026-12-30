import * as THREE from 'three';
import type { Ghost } from './actors';
import { taperTube, v3 } from './animals';
import { arm, hand, leg, loft, pivot } from './body';
import { createHead } from './head';
import { disposeTree } from './kit';
import { merged } from './props';
import { CALM, FLASH, approach, blotches, drape, fade, put, std, stride, type Mood } from './soulFiends';
import * as tex from './textures';

interface Pose { mood: Mood; mode: string; hit: number; presence: number; t: number }
/** Khung chung của một con tà vật: giữ trạng thái, còn dáng thì để từng con tự lo. */
function puppet(object: THREE.Group, move: (dt: number, speed: number, p: Pose) => void): Ghost {
  const p: Pose = { mood: CALM, mode: '', hit: 0, presence: 0, t: 0 };
  return {
    object,
    setShadows() { /* không có bóng thừa */ },
    flash() { p.hit = 1; },
    setPresence(v) { p.presence = v; },
    setMood(q) { p.mood = q; },
    setMode(q) { p.mode = q; },
    animate(dt, { speed }) { p.t += dt * (p.mood.stunned ? 0.08 : 1); p.hit = Math.max(0, p.hit - dt * 6); move(dt, speed, p); },
    dispose: () => disposeTree(object),
  };
}

const slabFace = () => tex.canvasTexture(512, 1024, (g, w, h, rnd) => {
  g.fillStyle = '#5e6060'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1600; i++) { g.fillStyle = ['rgba(20,22,22,.22)', 'rgba(150,154,150,.14)', 'rgba(48,66,40,.2)'][Math.floor(rnd() * 3)]!; const r = 1 + rnd() ** 3 * 22; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r, r * (0.4 + rnd()), rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(16,16,16,.75)'; g.lineWidth = 7; g.strokeRect(52, 60, w - 104, h - 160);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const words = ['TRƯƠNG', 'THUẬN', 'ĐỨC', 'CHI MỘ']; words.forEach((s, i) => { g.font = `700 ${i === 3 ? 74 : 88}px serif`; g.fillStyle = 'rgba(200,204,196,.25)'; g.fillText(s, w / 2 + 3, 220 + i * 165 + 3); g.fillStyle = 'rgba(12,10,10,.92)'; g.fillText(s, w / 2, 220 + i * 165); });
  g.strokeStyle = 'rgba(6,4,6,.95)'; for (let i = 0; i < 9; i++) { let x = w * (0.3 + 0.4 * rnd()); let y = h * rnd(); g.lineWidth = 2 + rnd() * 5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (rnd() - 0.5) * 120; y += (rnd() - 0.3) * 80; g.lineTo(x, y); } g.stroke(); }
}, false);

/** Tấm bia mộ sứt góc cao hơn đầu người, gai đen chọc ra từ mọi vết nứt, đi bằng một chùm rễ gai, hai bó gai quặp hai bên như cánh tay. Mặt hướng +z. */
export function createThornStone(): Ghost {
  const object = new THREE.Group(); object.name = 'bia-gai';
  const map = slabFace(); const rough = blotches('#565856', ['rgba(18,20,18,.4)', 'rgba(140,144,138,.25)', 'rgba(46,62,38,.35)'], 380, 46);
  const face = std(map ? 0xffffff : 0x5e6060, 0.85, { emissive: 0x050505, ...(map ? { map } : {}) }); const stone = std(rough ? 0xffffff : 0x565856, 0.9, { emissive: 0x050505, ...(rough ? { map: rough } : {}) }); const thorn = std(0x0c090c, 0.32, { emissive: 0x040206 }); const core = new THREE.MeshBasicMaterial({ color: 0xc83a5a, transparent: true });
  const body = pivot(object, 0, 0.42); const slab = pivot(body, 0, 0);
  // Phiến đá: thân, vai bo tròn, góc phải sứt
  const outline = new THREE.Shape(); outline.moveTo(-0.5, 0); outline.lineTo(0.5, 0); outline.lineTo(0.52, 1.12); outline.lineTo(0.42, 1.24); outline.lineTo(0.34, 1.2); outline.lineTo(0.26, 1.46); outline.quadraticCurveTo(0, 1.68, -0.3, 1.5); outline.quadraticCurveTo(-0.5, 1.38, -0.52, 1.1); outline.closePath();
  const g = new THREE.ExtrudeGeometry(outline, { depth: 0.24, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 14 }); g.translate(0, 0, -0.12); { const uv = g.attributes.uv!; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.9, uv.getY(i) * 0.9); } put(slab, g, stone);
  { const f = new THREE.ShapeGeometry(outline, 14); const uv = f.attributes.uv!; const q = f.attributes.position!; for (let i = 0; i < uv.count; i++) uv.setXY(i, q.getX(i) / 1.06 + 0.5, q.getY(i) / 1.62); put(slab, f, face, 0, 0, 0.149); }
  const heart = put(slab, new THREE.SphereGeometry(0.1, 20, 14), core, 0.12, 0.62, 0.12, false); heart.scale.set(0.7, 1.25, 0.5);
  // Gai quanh rìa và chọc ra mặt trước
  const spine = (x: number, y: number, z: number, dx: number, dy: number, dz: number, l: number, r: number) => taperTube([v3(x, y, z), v3(x + dx * l * 0.5 + dy * 0.05, y + dy * l * 0.5, z + dz * l * 0.5), v3(x + dx * l, y + dy * l + 0.05, z + dz * l)], (k) => r * (1 - k * 0.97), 12, 7);
  put(slab, merged(Array.from({ length: 74 }, (_, i) => { const a = i * 2.399; const edge = i % 3; const x = edge === 0 ? -0.48 : edge === 1 ? 0.48 : -0.42 + ((i * 37) % 85) / 100; const y = 0.1 + ((i * 53) % 135) / 100; const z = edge === 2 ? (i % 2 ? 0.12 : -0.12) : (((i * 29) % 20) - 10) / 100; const out = edge === 0 ? -1 : edge === 1 ? 1 : 0.35 * Math.sin(a); return spine(x, Math.min(y, edge === 2 ? 1.45 : 1.15), z, out, 0.35 * Math.cos(a), edge === 2 ? (i % 2 ? 1 : -1) : 0.4 * Math.sin(a), 0.14 + ((i * 17) % 30) / 100, 0.021); })), thorn);
  // Chùm rễ gai dưới chân
  const roots = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; const o = pivot(object, Math.sin(a) * 0.2, 0.46, Math.cos(a) * 0.12); put(o, taperTube([v3(0, 0.05, 0), v3(Math.sin(a) * 0.22, 0.04, Math.cos(a) * 0.2), v3(Math.sin(a) * 0.42, -0.24, Math.cos(a) * 0.38), v3(Math.sin(a) * 0.6, -0.45, Math.cos(a) * 0.54)], (k) => 0.055 * (1 - k * 0.78), 24, 8), thorn); for (let k = 0; k < 4; k++) put(o, spine(Math.sin(a) * (0.2 + k * 0.1), 0.03 - k * 0.12, Math.cos(a) * (0.18 + k * 0.09), Math.cos(a + k), 0.6, -Math.sin(a + k), 0.1, 0.01), thorn); return o; });
  // Hai cánh tay bện bằng gai
  const arms = [1, -1].map((s) => { const a = pivot(slab, s * 0.5, 1.02); const strands = (l: number, r: number, n: number) => merged(Array.from({ length: n }, (_, i) => { const q = i * 2.1; return taperTube([v3(Math.sin(q) * 0.03, 0, Math.cos(q) * 0.03), v3(Math.sin(q + 2) * 0.075, -l * 0.4, Math.cos(q + 2) * 0.075), v3(Math.sin(q + 4) * 0.05, -l * 0.75, Math.cos(q + 4) * 0.05), v3(Math.sin(q + 5) * 0.03, -l, Math.cos(q + 5) * 0.03)], (k) => r * (1 - k * 0.35), 22, 7); })); put(a, strands(0.52, 0.032, 6), thorn); const b = pivot(a, 0, -0.5); put(b, strands(0.5, 0.028, 6), thorn); for (let i = 0; i < 14; i++) put(i < 6 ? a : b, spine(0, -0.06 - ((i * 0.083) % 0.42), 0, Math.sin(i * 2.4), 0.25, Math.cos(i * 2.4), 0.17, 0.014), thorn); for (let i = 0; i < 5; i++) put(b, taperTube([v3((i - 2) * 0.028, -0.46, 0), v3((i - 2) * 0.075, -0.62, 0.07), v3((i - 2) * 0.085, -0.8, 0.03)], (k) => 0.026 * (1 - k * 0.95), 14, 7), thorn); return { a, b, s }; });
  const mats: THREE.Material[] = [face, stone, thorn]; let lean = 0;
  return puppet(object, (dt, speed, p) => {
    const { t, mood, mode } = p; const w = mood.windup; const spin = mode === 'xoay'; const call = mode === 'goi'; const still = mode === 'nam'; const open = !!mood.open;
    lean = approach(lean, still ? -0.34 : open ? 0.5 : spin ? 0 : 0.1 - w * 0.3, dt * 8); slab.rotation.x = lean; slab.rotation.z = Math.sin(t * 3.2) * 0.05 * Math.min(1, speed) + (spin ? Math.sin(t * 40) * 0.012 : 0); body.position.y = 0.42 - (open ? 0.12 : 0) - (still ? 0.3 : 0) + Math.abs(Math.sin(t * 5)) * 0.03 * Math.min(1, speed);
    roots.forEach((o, i) => { const a = (i / 10) * Math.PI * 2; o.rotation.x = Math.sin(t * 6 + i * 1.9) * 0.16 * Math.min(1, speed) * Math.cos(a); o.rotation.z = Math.sin(t * 6 + i * 1.9) * 0.16 * Math.min(1, speed); });
    for (const { a, b, s } of arms) { const right = s < 0; a.rotation.x = approach(a.rotation.x, spin ? -0.2 : call ? -2.5 : still ? 0.1 : right ? -0.45 - w * 2.2 : -0.45 - w * 1.2, dt * 10); a.rotation.z = approach(a.rotation.z, s * (spin ? 1.45 : call ? 0.7 : 0.4 + 0.06 * Math.sin(t * 1.7)), dt * 9); b.rotation.x = approach(b.rotation.x, spin ? 0 : call ? -0.2 : -0.75 + w * 0.5, dt * 9); }
    heart.scale.setScalar(1 + 0.18 * Math.sin(t * (open ? 11 : 4))); heart.scale.y *= 1.25; heart.scale.z *= 0.5; core.color.setHex(mood.angry || spin ? 0xff5a48 : 0xc83a5a).multiplyScalar(open ? 1.5 : 0.8); core.opacity = p.presence;
    stone.emissive.setHex(0x050505).lerp(FLASH, p.hit * 0.4); face.emissive.copy(stone.emissive); fade(mats, p.presence);
  });
}

/** Ma đói ngồi bệt, tóc xác xơ, bụng căng tròn toàn đất; belly từ 1 (căng) về 0 (xẹp). */
export function createStarved(n: number): { object: THREE.Group; set(i: number, at: { x: number; z: number } | null, belly: number, glad: boolean, yaw: number): void; animate(dt: number): void; dispose(): void } {
  const object = new THREE.Group(); const pale = std(0x7a8680, 0.8, { transparent: true, opacity: 0.86, emissive: 0x141a17 }); const rag = std(0x4a4436, 1, { transparent: true, opacity: 0.86, side: THREE.DoubleSide, emissive: 0x0a0906 }); const dark = new THREE.MeshBasicMaterial({ color: 0x060807 }); const hair = std(0x1a1816, 0.95, { side: THREE.DoubleSide }); const bowl = std(0xb8b0a0, 0.4); const grain = std(0xd8b860, 0.8, { emissive: 0x2a1e08 });
  const all = Array.from({ length: n }, (_, i) => {
    const g = pivot(object, 0, 0); g.visible = false; const o = pivot(g, 0, 0.12); const back = pivot(o, 0, 0); back.rotation.x = 0.16;
    put(back, loft([[-0.12, 0.2, 0.17], [0, 0.185, 0.15], [0.2, 0.15, 0.11], [0.36, 0.17, 0.1], [0.45, 0.13, 0.08], [0.5, 0.04, 0.04]], { rows: 34, seg: 44, fold: drape(8, 0.014, 0.4, -0.1) }), rag); const belly = put(back, new THREE.SphereGeometry(0.17, 28, 20), pale, 0, 0.1, 0.09);
    for (const s of [-1, 1]) { put(o, taperTube([v3(s * 0.1, 0.02, 0.05), v3(s * 0.33, 0.16, 0.22), v3(s * 0.24, 0.02, 0.4), v3(s * 0.05, -0.07, 0.36)], (k) => 0.05 * (1 - k * 0.5), 26, 9), rag); const f = new THREE.SphereGeometry(1, 14, 10); f.scale(0.03, 0.024, 0.075); f.rotateY(-s * 1.2); put(o, f, pale, s * 0.03, -0.075, 0.37); }
    const h = pivot(back, 0, 0.6, 0.03); put(h, loft([[-0.11, 0.028, 0.034, 0.03], [-0.07, 0.05, 0.06, 0.02], [0, 0.068, 0.085], [0.07, 0.08, 0.098, -0.006], [0.12, 0.062, 0.078, -0.01], [0.145, 0.004, 0.004, -0.01]], { rows: 30, seg: 40 }), pale); for (const s of [-1, 1]) { put(h, new THREE.SphereGeometry(0.02, 14, 10), dark, s * 0.03, 0.02, 0.071, false).scale.set(1, 0.85, 0.6); put(h, new THREE.SphereGeometry(0.02, 12, 8), dark, s * 0.045, -0.035, 0.05, false).scale.set(0.5, 1.2, 0.4); } const mouth = put(h, new THREE.SphereGeometry(0.022, 14, 10), dark, 0, -0.057, 0.062, false); put(h, new THREE.ConeGeometry(0.012, 0.035, 8), pale, 0, -0.008, 0.088);
    put(h, merged(Array.from({ length: 34 }, (_, k) => { const a = 0.9 + (k / 33) * 4.5; const l = 0.12 + ((k * 7 + i * 3) % 10) * 0.016; return taperTube([v3(Math.sin(a) * 0.03, 0.14, Math.cos(a) * 0.04 - 0.01), v3(Math.sin(a) * 0.085, 0.07, Math.cos(a) * 0.1 - 0.01), v3(Math.sin(a) * 0.105, 0.05 - l, Math.cos(a) * 0.11 - 0.015)], (q) => 0.009 * (1 - q * 0.7), 9, 5); })), hair);
    const arms = [-1, 1].map((s) => { const a = pivot(back, s * 0.16, 0.4); put(a, taperTube([v3(0, 0, 0), v3(s * 0.07, -0.17, 0.04), v3(-s * 0.02, -0.2, 0.26)], (k) => 0.025 * (1 - k * 0.35), 22, 8), pale); for (let k = 0; k < 4; k++) put(a, taperTube([v3(-s * 0.02 + (k - 1.5) * 0.013, -0.2, 0.26), v3(-s * 0.02 + (k - 1.5) * 0.02, -0.195, 0.33)], (q) => 0.0065 * (1 - q * 0.5), 5, 5), pale, 0, 0, 0, false); return a; });
    const dish = pivot(o, 0, -0.1, 0.62); put(dish, new THREE.LatheGeometry([[0.04, 0], [0.08, 0.03], [0.1, 0.075], [0.094, 0.075], [0.07, 0.035], [0, 0.02]].map(([r, y]) => new THREE.Vector2(r, y)), 28), bowl); const rice = put(dish, new THREE.SphereGeometry(0.088, 20, 10), grain, 0, 0.066, 0, false); rice.scale.y = 0.45;
    const stick = pivot(o, 0.2, -0.12, 0.6); put(stick, new THREE.CylinderGeometry(0.004, 0.004, 0.3, 6), rag, 0, 0.15, 0, false); put(stick, new THREE.SphereGeometry(0.009, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff7a30 }), 0, 0.3, 0, false);
    return { g, back, belly, h, mouth, arms, rice, stick, full: 1, want: 1, glad: false };
  });
  let t = 0;
  return {
    object,
    set(i, at, belly, glad, yaw) { const p = all[i]!; p.g.visible = !!at; if (!at) return; p.g.position.set(at.x, 0, at.z); p.g.rotation.y = yaw; p.want = belly; p.glad = glad; p.rice.visible = glad; p.stick.visible = belly < 0.99; },
    animate(dt) { t += dt; all.forEach((p, i) => { p.full = approach(p.full, p.want, dt * 4); const k = 0.5 + p.full * (0.72 + 0.03 * Math.sin(t * 2 + i)); p.belly.scale.set(k * 1.05, k, k * 1.05); p.h.rotation.x = approach(p.h.rotation.x, p.glad ? 0.42 + 0.1 * Math.sin(t * 5 + i) : -0.12, dt * 5); p.h.rotation.z = Math.sin(t * 1.4 + i * 2) * 0.14; p.mouth.scale.set(0.95, p.glad ? 0.35 + 0.3 * Math.abs(Math.sin(t * 5 + i)) : 0.9 + 0.3 * Math.sin(t * 2 + i), 0.5); p.arms.forEach((a, k2) => { a.rotation.x = approach(a.rotation.x, p.glad ? 0.1 + 0.18 * Math.sin(t * 5 + k2) : -0.35 + 0.16 * Math.sin(t * 2.6 + i + k2 * 2), dt * 6); }); p.back.rotation.z = Math.sin(t * 0.9 + i) * 0.04; }); },
    dispose: () => disposeTree(object),
  };
}

/** Cây âm dương hóa thành người khổng lồ: hai thân xoắn làm một, hai cái đầu gỗ một nam một nữ, tay cành xòe năm ngón đầy gai, rễ làm chân. Mặt hướng +z. */
export function createTwinTree(): Ghost {
  const object = new THREE.Group(); object.name = 'thu-tinh';
  const map = tex.canvasTexture(512, 512, (g, w, h, rnd) => { g.fillStyle = '#4a3c2a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = rnd() * w; let y = rnd() * h; g.strokeStyle = ['rgba(16,10,6,.6)', 'rgba(120,98,66,.35)', 'rgba(60,76,40,.35)'][Math.floor(rnd() * 3)]!; g.lineWidth = 1 + rnd() * 6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { y += 26; g.lineTo(x + (rnd() - 0.5) * 22, y); } g.stroke(); } });
  const bark = std(map ? 0xffffff : 0x4a3c2a, 0.95, { emissive: 0x070503, ...(map ? { map } : {}) }); const pale = std(map ? 0xe8d4b0 : 0x7a6448, 0.85, { emissive: 0x0a0704, ...(map ? { map } : {}) }); const pit = std(0x0c0705, 1); const green = std(0x4a6a28, 0.85, { side: THREE.DoubleSide, emissive: 0x080c04 }); const dying = std(0x9a8a34, 0.85, { side: THREE.DoubleSide, emissive: 0x100c02 }); const sap = new THREE.MeshBasicMaterial({ color: 0xffb040, transparent: true }); const red = std(0x7a1712, 0.95, { side: THREE.DoubleSide }); const fire = new THREE.MeshBasicMaterial({ color: 0xff8a30, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
  const ridge = (q: number, y: number) => 0.018 * Math.sin(q * 6 + y * 5) + 0.01 * Math.sin(q * 13 - y * 9);
  const body = pivot(object, 0, 0); const trunk = pivot(body, 0, 0.5);
  // Hai thân xoắn nhau
  const twist = (o: number, m: THREE.Material) => put(trunk, taperTube(Array.from({ length: 15 }, (_, i) => { const a = o + i * 0.42; const y = -0.35 + i * 0.13; const r = 0.17 + 0.03 * Math.sin(i * 0.9) + (i > 11 ? (i - 11) * 0.045 : 0); return v3(Math.sin(a) * r * 1.15, y, Math.cos(a) * r * 0.75); }), (k) => 0.25 - 0.08 * k + 0.015 * Math.sin(k * 26), 90, 18), m); twist(0, bark); twist(Math.PI, pale);
  put(trunk, loft([[-0.34, 0.3, 0.26], [0, 0.26, 0.21], [0.6, 0.25, 0.2], [1.1, 0.3, 0.2], [1.4, 0.32, 0.2], [1.58, 0.2, 0.15]], { rows: 60, seg: 60, fold: ridge }), bark);
  const hole = put(trunk, new THREE.SphereGeometry(0.15, 24, 16), pit, 0.06, 0.42, 0.27, false); hole.scale.set(0.9, 1.35, 0.4); const grub = put(trunk, new THREE.SphereGeometry(0.06, 18, 12), sap, 0.06, 0.38, 0.31, false);
  // Dải vải đỏ người ta buộc cầu duyên
  for (let i = 0; i < 6; i++) { const a = i * 1.1 + 0.4; put(trunk, loft([[-0.42, 0.032, 0.005], [0, 0.026, 0.005]], { rows: 14, seg: 12, fold: (_, y) => 0.012 * Math.sin(y * 17 + i) }), red, Math.sin(a) * 0.36, 0.95 + (i % 3) * 0.12, Math.cos(a) * 0.28); }
  // Rễ làm chân
  const roots = Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * Math.PI * 2 + 0.2; const o = pivot(object, Math.sin(a) * 0.2, 0.5, Math.cos(a) * 0.18); const l = 0.85 + (i % 3) * 0.16; put(o, taperTube([v3(0, 0.1, 0), v3(Math.sin(a) * 0.28 * l, -0.06, Math.cos(a) * 0.28 * l), v3(Math.sin(a + 0.2) * 0.6 * l, -0.38, Math.cos(a + 0.2) * 0.6 * l), v3(Math.sin(a + 0.35) * 0.95 * l, -0.48, Math.cos(a + 0.35) * 0.95 * l)], (k) => 0.13 * (1 - k * 0.86), 34, 10), i % 2 ? bark : pale); return o; });
  // Hai cái đầu gỗ
  const mask = (s: number) => {
    const lady = s < 0; const m = lady ? pale : bark; const neck = pivot(trunk, s * 0.27, 1.5, 0.04); put(neck, taperTube([v3(-s * 0.08, -0.16, -0.02), v3(0, 0.1, 0), v3(s * 0.03, 0.3, 0.03)], (k) => 0.135 - 0.04 * k, 22, 14), m); const h = pivot(neck, s * 0.03, 0.42, 0.05);
    put(h, loft([[-0.25, 0.04, 0.05, 0.06], [-0.2, 0.09, 0.1, 0.045], [-0.08, 0.145, 0.15, 0.02], [0.05, 0.168, 0.175], [0.17, 0.155, 0.17, -0.01], [0.26, 0.1, 0.12, -0.02], [0.3, 0.01, 0.01, -0.02]], { rows: 50, seg: 64, fold: (q, y) => 0.006 * Math.sin(q * 9 + y * 18) }), m);
    const eyes = [-1, 1].map((e) => { put(h, new THREE.SphereGeometry(0.036, 18, 12), pit, e * 0.062, 0.035, 0.142, false).scale.set(1.15, lady ? 0.62 : 0.72, 0.55); const b = taperTube([v3(e * 0.022, 0.078 - (lady ? 0 : 0.012), 0.168), v3(e * 0.065, 0.092, 0.158), v3(e * 0.112, 0.07, 0.122)], (k) => 0.016 - 0.007 * k, 14, 8); put(h, b, m); return put(h, new THREE.SphereGeometry(0.0145, 12, 10), sap, e * 0.062, 0.032, 0.157, false); });
    put(h, taperTube([v3(0, 0.06, 0.168), v3(0, -0.005, 0.192), v3(0, -0.045, 0.186)], (k) => 0.014 + 0.012 * k, 14, 10), m); const mouth = put(h, new THREE.SphereGeometry(0.05, 20, 14), pit, 0, -0.112, 0.14, false); for (const y of [-0.085, -0.142]) put(h, taperTube([v3(-0.05, y, 0.134), v3(0, y + (y > -0.1 ? 0.006 : -0.006), 0.157), v3(0.05, y, 0.134)], () => lady ? 0.011 : 0.009, 14, 8), m); if (!lady) for (let i = 0; i < 9; i++) put(h, taperTube([v3((i - 4) * 0.02, -0.19, 0.1), v3((i - 4) * 0.026, -0.3, 0.1), v3((i - 4) * 0.02, -0.42 + Math.abs(i - 4) * 0.025, 0.07)], (k) => 0.011 * (1 - k * 0.8), 10, 5), bark);
    // Tán lá làm tóc: bên nữ rủ dài, bên nam dựng ngược
    const leafy = (mat: THREE.Material, off: number) => put(h, merged(Array.from({ length: 96 }, (_, i) => { const a = 0.95 + (((i * 2 + off) % 192) / 192) * 4.4; const y = 0.1 + ((i * 7) % 16) * 0.012; const g = new THREE.PlaneGeometry(0.055, 0.14, 1, 2); { const q = g.attributes.position!; for (let k = 0; k < q.count; k++) { const v = q.getY(k) / 0.07; q.setX(k, q.getX(k) * (1 - Math.abs(v) * 0.75)); q.setZ(k, -0.018 * v * v); } } const down = lady ? 0.62 * (((i * 13) % 40) / 40) : 0; g.rotateX(lady ? -0.25 : 2.3 + (i % 5) * 0.12); g.rotateZ((i % 7 - 3) * 0.14); g.rotateY(a); const r = 0.165 + (i % 4) * 0.018 + (lady ? 0 : 0.03); g.translate(Math.sin(a) * r, y + (lady ? 0.06 - down : 0.09), Math.cos(a) * r - 0.02); return g; })), mat, 0, 0, 0, true); leafy(lady ? green : dying, 0); leafy(lady ? dying : green, 1);
    for (let i = 0; i < 5; i++) { const a = 1.4 + i * 0.85; put(h, taperTube([v3(Math.sin(a) * 0.08, 0.2, Math.cos(a) * 0.08), v3(Math.sin(a) * 0.2, 0.4, Math.cos(a) * 0.2), v3(Math.sin(a + 0.3) * 0.34, 0.52 + (i % 2) * 0.14, Math.cos(a + 0.3) * 0.3)], (k) => 0.022 * (1 - k * 0.8), 14, 6), m); }
    return { neck, h, mouth, eyes, s };
  };
  const heads = [mask(1), mask(-1)];
  const arms = [1, -1].map((s) => {
    const m = s > 0 ? bark : pale; const a = pivot(trunk, s * 0.36, 1.32); put(a, taperTube([v3(-s * 0.12, 0.04, 0), v3(s * 0.05, -0.1, 0), v3(s * 0.03, -0.4, 0.02), v3(0, -0.68, 0)], (k) => 0.12 * (1 - k * 0.32) + 0.01 * Math.sin(k * 30), 34, 12), m); const b = pivot(a, 0, -0.66); put(b, taperTube([v3(0, 0.03, 0), v3(-s * 0.03, -0.3, 0.02), v3(0, -0.6, 0)], (k) => 0.085 * (1 + 0.15 * k), 26, 12), m); const palm = pivot(b, 0, -0.62); put(palm, new THREE.SphereGeometry(0.125, 22, 16), m).scale.set(1.05, 1.1, 0.55);
    for (let i = 0; i < 5; i++) { const thumb = i === 4; const x = thumb ? -s * 0.1 : (i - 1.5) * 0.062; put(palm, taperTube([v3(x, -0.04, 0), v3(x * 1.7, thumb ? -0.12 : -0.2, 0.05), v3(x * 1.9, thumb ? -0.24 : -0.36, 0.03), v3(x * 1.7, thumb ? -0.32 : -0.47, -0.02)], (k) => 0.036 * (1 - k * 0.75), 22, 8), m); }
    for (let i = 0; i < 12; i++) put(i < 5 ? a : b, new THREE.ConeGeometry(0.013, 0.11, 6), pit, Math.sin(i * 2.4) * 0.1, -0.1 - (i % 6) * 0.08, Math.cos(i * 2.4) * 0.1).rotation.set(Math.cos(i * 2.4) * 1.4, 0, -Math.sin(i * 2.4) * 1.4);
    const flames = Array.from({ length: 6 }, (_, i) => { const g = new THREE.ConeGeometry(0.07, 0.34, 9); g.translate(0, 0.17, 0); return put(palm, g, fire, (i - 2.5) * 0.045, -0.2 + (i % 2) * 0.1, 0.02, false); }); return { a, b, palm, flames, s };
  });
  const mats: THREE.Material[] = [bark, pale, pit, green, dying, red]; let burn = 0;
  return puppet(object, (dt, speed, p) => {
    const { t, mood, mode } = p; const w = mood.windup; const lit = mode === 'dot'; const slam = mode === 'va'; const egg = mode === 'trung'; const sick = mode === 'om'; const open = !!mood.open;
    burn = approach(burn, lit ? 1 : 0, dt * 5); const sway = Math.sin(t * 1.1) * 0.03;
    trunk.rotation.x = approach(trunk.rotation.x, sick ? 0.16 : open ? 0.42 : lit ? 0.1 : 0.06 - w * 0.14, dt * 6); trunk.rotation.z = sway + (lit ? Math.sin(t * 17) * 0.025 : 0); trunk.rotation.y = approach(trunk.rotation.y, lit || slam || egg || sick ? 0 : -w * 0.6, dt * 8); trunk.position.y = 0.5 + Math.abs(Math.sin(t * 4)) * 0.035 * Math.min(1, speed) - (open ? 0.1 : 0);
    roots.forEach((o, i) => { const k = Math.sin(t * 4.5 + i * 2.1) * Math.min(1, speed); o.rotation.x = k * 0.13; o.rotation.z = k * 0.13; o.position.y = 0.5 + Math.max(0, k) * 0.06; });
    for (const { neck, h, mouth, eyes, s } of heads) { neck.rotation.z = -s * (0.24 + 0.05 * Math.sin(t * 1.3 + s)) + (sick || open ? s * 0.1 : 0); h.rotation.x = approach(h.rotation.x, sick || open ? 0.4 : lit ? -0.45 : 0.06, dt * 5); h.rotation.y = Math.sin(t * 0.8 + s * 1.4) * 0.22; const gape = lit || sick ? 0.75 + 0.25 * Math.sin(t * 8 + s) : 0.22 + w * 0.6; mouth.scale.set(0.85, approach(mouth.scale.y, gape, dt * 8), 0.5); for (const e of eyes) e.scale.setScalar(1 + 0.12 * Math.sin(t * 5)); }
    for (const { a, b, palm, flames, s } of arms) { const right = s < 0; a.rotation.x = approach(a.rotation.x, lit ? -1.35 : slam ? -2.7 : egg ? -2.2 : sick ? -0.4 : right ? -0.3 - w * 2.3 : -0.3 - w * 0.6, dt * 8); a.rotation.z = approach(a.rotation.z, s * (lit ? 0.12 : egg ? 0.7 : 0.36 + 0.04 * Math.sin(t * 1.5)), dt * 7); b.rotation.x = approach(b.rotation.x, lit ? -0.75 : slam ? -0.2 : -0.45 + (right ? w * 0.3 : 0), dt * 8); palm.rotation.x = approach(palm.rotation.x, lit ? -0.6 : 0, dt * 7); flames.forEach((f, i) => { const k = burn * (0.8 + 0.5 * Math.sin(t * 14 + i * 2)); f.visible = burn > 0.03; f.scale.set(k, Math.max(0.01, k * 1.3), k); f.rotation.x = -a.rotation.x - b.rotation.x - palm.rotation.x - trunk.rotation.x; }); }
    grub.position.x = 0.06 + Math.sin(t * 2.6) * 0.04; grub.visible = open || sick || Math.sin(t * 0.8) > 0; sap.color.setHex(mood.angry || lit ? 0xff6a28 : 0xffb040); sap.opacity = p.presence; fire.opacity = 0.85 * p.presence; bark.emissive.setHex(0x070503).lerp(FLASH, p.hit * 0.4).add(new THREE.Color(0.2 * burn, 0.06 * burn, 0)); pale.emissive.copy(bark.emissive); fade(mats, p.presence);
  });
}

/** Bệnh quỷ: ông già còng gập, da chùng, áo dài sờn, cổ tay cổ chân đeo gông, mấy vòng xích quấn vai kéo lê sau lưng; thở ra khói xanh. Mặt hướng +z. */
export function createSickGhost(): Ghost {
  const object = new THREE.Group(); object.name = 'benh-quy';
  const map = blotches('#4a5048', ['rgba(18,22,18,.45)', 'rgba(120,128,104,.3)', 'rgba(50,82,48,.35)'], 460, 60); const hide = blotches('#8a9478', ['rgba(60,80,50,.4)', 'rgba(150,150,120,.3)', 'rgba(70,40,44,.3)'], 300, 36);
  const robe = std(map ? 0xffffff : 0x4a5048, 1, { side: THREE.DoubleSide, emissive: 0x060806, ...(map ? { map } : {}) }); const skin = std(hide ? 0xd0d4c0 : 0x8a9478, 0.6, { emissive: 0x0a0e08, ...(hide ? { map: hide } : {}) }); const iron = std(0x5a544c, 0.4, { metalness: 0.7, emissive: 0x070706 }); const hair = std(0xa8aca0, 0.9, { side: THREE.DoubleSide }); const glow = new THREE.MeshBasicMaterial({ color: 0x90e870, transparent: true }); const dark = std(0x0a100a, 1); const soft = tex.glow(); const breath = new THREE.SpriteMaterial({ color: 0x3c7a48, transparent: true, opacity: 0.4, depthWrite: false, ...(soft ? { map: soft } : {}) });
  const face = createHead('luc-phi', 'gia'); face.materials[0]!.color.setRGB(0.6, 0.72, 0.52); face.hair.visible = false;
  const body = pivot(object, 0, 0); const hips = pivot(body, 0, 0.84); const torso = pivot(hips, 0, 0);
  put(hips, loft([[-0.78, 0.29, 0.27], [-0.5, 0.25, 0.22], [-0.2, 0.21, 0.18], [0.05, 0.18, 0.16]], { rows: 60, seg: 80, fold: drape(11, 0.024, 0, -0.78) }), robe);
  put(torso, loft([[-0.06, 0.185, 0.165], [0.1, 0.18, 0.16, -0.02], [0.25, 0.195, 0.175, -0.05], [0.38, 0.19, 0.16, -0.055], [0.46, 0.13, 0.11, -0.035], [0.51, 0.06, 0.06, -0.01]], { rows: 60, seg: 72, fold: (q, y) => 0.006 * Math.sin(q * 11 + y * 26) }), robe);
  for (const s of [-1, 1]) put(torso, loft([[-0.02, 0.012, 0.006], [0.46, 0.024, 0.008]], { rows: 24, seg: 12 }), dark, s * 0.045, 0, 0.125).rotation.z = s * 0.14;
  const legs = [1, -1].map((s) => { const l = leg(body, robe, s); const f = new THREE.SphereGeometry(1, 16, 12); f.scale(0.045, 0.034, 0.12); put(l.tip, f, skin, 0, -0.03, 0.05); const c = new THREE.TorusGeometry(0.06, 0.015, 8, 24); c.rotateX(Math.PI / 2); put(l.tip, c, iron, 0, 0.04, 0); return l; });
  const armL = arm(torso, robe, 1, 0.98, 0.17); const armR = arm(torso, robe, -1, 0.98, 0.17); hand(armL.tip, skin, 1, 0.6, 1.1, 0.045); hand(armR.tip, skin, -1, 0.75, 1.1, 0.045);
  const head = pivot(torso, 0, 0.545, 0.04); head.add(face.group); for (const e of face.eyes) put(face.group, new THREE.SphereGeometry(0.0112, 14, 10), glow, e.x, e.y, e.z + 0.002, false);
  // Da mặt chảy xệ: túi mắt, má, nọng
  for (const e of face.eyes) { const s = Math.sign(e.x); put(face.group, new THREE.SphereGeometry(0.016, 16, 12), skin, e.x, e.y - 0.02, e.z - 0.003).scale.set(1.15, 0.75, 0.55); put(face.group, loft([[-0.055, 0.008, 0.01, 0.004], [-0.035, 0.019, 0.017, 0.004], [0, 0.014, 0.012]], { rows: 14, seg: 20 }), skin, s * 0.047, e.y - 0.045, e.z - 0.026); } put(face.group, loft([[-0.085, 0.01, 0.012, 0.008], [-0.05, 0.034, 0.026, 0.004], [0, 0.036, 0.034]], { rows: 18, seg: 26 }), skin, 0, -0.012, 0.03); const maw = put(head, new THREE.SphereGeometry(0.02, 18, 12), dark, 0, 0.012, 0.087, false);
  put(head, merged(Array.from({ length: 54 }, (_, i) => { const a = 1.0 + (i / 53) * 4.3; const l = 0.18 + ((i * 7) % 11) * 0.02; return taperTube([v3(Math.sin(a) * 0.084, 0.12 + (i % 5) * 0.012, Math.cos(a) * 0.1 - 0.02), v3(Math.sin(a) * 0.112, 0.05, Math.cos(a) * 0.12 - 0.02), v3(Math.sin(a) * 0.12, 0.08 - l, Math.cos(a) * 0.12 - 0.03)], (k) => 0.0065 * (1 - k * 0.75), 10, 5); })), hair); put(head, merged(Array.from({ length: 16 }, (_, i) => taperTube([v3((i - 7.5) * 0.0045, -0.03, 0.07), v3((i - 7.5) * 0.006, -0.12, 0.09), v3((i - 7.5) * 0.004, -0.2 - (i % 4) * 0.02, 0.06)], (k) => 0.0045 * (1 - k * 0.7), 9, 5))), hair);
  // Gông cổ tay, xích quấn vai và xích kéo lê
  const link = (i: number) => { const g = new THREE.TorusGeometry(0.031, 0.0098, 7, 18); g.scale(0.72, 1.45, 1); if (i % 2) g.rotateY(Math.PI / 2); return g; };
  put(torso, merged(Array.from({ length: 34 }, (_, i) => { const a = (i / 34) * Math.PI * 2; const g = link(i); g.rotateZ(Math.PI / 2 + 0.4); g.rotateY(a); g.translate(Math.sin(a) * 0.218, 0.25 + 0.13 * Math.sin(a), Math.cos(a) * 0.2 - 0.04); return g; })), iron); put(torso, merged(Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * Math.PI * 2; const g = link(i); g.rotateZ(Math.PI / 2 - 0.4); g.rotateY(a); g.translate(Math.sin(a) * 0.212, 0.22 - 0.13 * Math.sin(a), Math.cos(a) * 0.195 - 0.04); return g; })), iron);
  const chains = ([[armL.tip, 8], [armR.tip, 14], [torso, 13]] as const).map(([tip, n], k) => { if (k < 2) { const c = new THREE.TorusGeometry(0.05, 0.017, 10, 26); c.rotateX(Math.PI / 2); put(tip, c, iron, 0, 0.04, 0); } let node: THREE.Object3D = k < 2 ? pivot(tip, 0, -0.05, 0.02) : pivot(tip, 0.05, 0.2, -0.22); return Array.from({ length: n }, (_, i) => { const q = pivot(node, 0, i ? -0.078 : 0); put(q, link(i), iron, 0, -0.04, 0); node = q; return q; }); });
  const puffs = Array.from({ length: 5 }, () => { const s = new THREE.Sprite(breath); head.add(s); return s; });
  const mats: THREE.Material[] = [robe, skin, iron, hair, dark, ...face.materials]; let bend = 0.55; let gape = 0;
  return puppet(object, (dt, speed, p) => {
    const { t, mood, mode } = p; const w = mood.windup; const inhale = mode === 'hit'; const blow = mode === 'tho'; const cast = mode === 'xich'; const lie = mode === 'nam'; const open = !!mood.open; const hack = open ? Math.max(0, Math.sin(t * 9)) : 0;
    stride(legs, t * 0.75, Math.min(speed, 1.6), dt, lie ? 1.1 : open ? 0.55 : 0.24); body.position.y = lie ? -0.42 : open ? -0.2 : -0.06;
    bend = approach(bend, lie ? 0.95 : open ? 0.95 + hack * 0.18 : inhale ? 0.55 - w * 0.5 : blow ? 0.72 : 0.62 - w * 0.12, dt * 7); torso.rotation.x = bend; torso.rotation.y = approach(torso.rotation.y, inhale || blow || lie ? 0 : -w * 0.6, dt * 8); torso.scale.setScalar(1 + (inhale ? w * 0.07 : 0));
    head.rotation.x = approach(head.rotation.x, -bend * (lie ? 0.4 : 0.82) + (blow ? 0.08 : 0), dt * 8); head.rotation.z = Math.sin(t * 0.7) * 0.12; gape = approach(gape, blow ? 1 : inhale ? w * 0.8 : open ? hack : 0.18, dt * 11); maw.scale.set(0.95, 0.12 + gape, 0.35);
    for (const [a, s] of [[armL, 1], [armR, -1]] as const) { const right = s < 0; a.a.rotation.x = approach(a.a.rotation.x, blow ? -0.5 : inhale ? 0.2 : lie ? -0.9 : cast ? (right ? -0.6 - w * 1.9 : -0.7) : right ? -0.75 - w * 1.9 : -0.85, dt * 9); a.a.rotation.z = approach(a.a.rotation.z, s * (blow || inhale ? 0.45 : 0.14), dt * 8); a.b.rotation.x = approach(a.b.rotation.x, right ? -0.7 + w * 0.5 : -0.9, dt * 8); }
    chains.forEach((c, k) => c.forEach((q, i) => { const floor = k === 2 ? 0.11 : 0; q.rotation.x = 0.08 * Math.sin(t * 2.1 - i * 0.5 + k) + (i === 0 ? -bend * (k === 2 ? 1 : 0.5) : 0) + floor + (k === 1 ? w * 0.14 : 0); q.rotation.z = 0.06 * Math.sin(t * 1.6 - i * 0.4 + k); }));
    puffs.forEach((s, i) => { const k = (t * 0.55 + i / 5) % 1; s.position.set(Math.sin(i * 3 + t) * 0.05 * k, 0.01 - k * 0.05, 0.1 + k * 0.4); s.scale.setScalar(0.08 + k * 0.34); }); breath.opacity = (soft ? 0.36 : 0.05) * p.presence * (inhale ? 0.2 : 1); glow.color.setHex(mood.angry || blow ? 0xe0ff60 : 0x90e870); glow.opacity = p.presence; robe.emissive.setHex(0x060806).lerp(FLASH, p.hit * 0.4); fade(mats, p.presence);
  });
}

/** Hoa mỹ nhân: cô gái mặc váy bằng bẹ hoa chuối tím xếp lớp, cổ cao kín, tóc dài cài nhụy hoa, cổ tay buộc chỉ đỏ; hai má hóp. Mặt hướng +z. */
export function createBananaBride(): Ghost {
  const object = new THREE.Group(); object.name = 'hoa-my-nhan';
  const map = tex.canvasTexture(256, 512, (g, w, h, rnd) => { const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, '#6a2448'); c.addColorStop(0.7, '#4a1838'); c.addColorStop(1, '#8a3a34'); g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = rnd() * w; g.strokeStyle = ['rgba(20,4,16,.35)', 'rgba(190,110,140,.22)'][i % 2]!; g.lineWidth = 1 + rnd() * 2; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + (rnd() - 0.5) * 12, h / 2, x, h); g.stroke(); } });
  const petal = std(map ? 0xffffff : 0x5a1e40, 0.5, { side: THREE.DoubleSide, emissive: 0x0e040a, ...(map ? { map } : {}) }); const silk = std(0x3a1430, 0.7, { side: THREE.DoubleSide, emissive: 0x070206 }); const skin = std(0x9ca4a0, 0.4, { emissive: 0x0c1010 }); const hair = std(0x0c090c, 0.32, { side: THREE.DoubleSide }); const gold = std(0xe0b850, 0.6, { emissive: 0x3a2808 }); const red = std(0xc01c22, 0.6, { emissive: 0x3a0406 }); const eye = std(0xe0dcd8, 0.1, { emissive: 0x4a3a48 }); const hollow = std(0x3a3440, 0.9);
  const face = createHead('ta-dao'); face.materials[0]!.color.setRGB(0.86, 0.88, 0.92); face.hair.visible = false;
  const body = pivot(object, 0, 0); const hips = pivot(body, 0, 0.95); const torso = pivot(hips, 0, 0);
  put(torso, loft([[-0.84, 0.27, 0.25], [-0.5, 0.2, 0.18], [-0.2, 0.176, 0.145], [-0.05, 0.15, 0.115], [0.08, 0.128, 0.098], [0.22, 0.15, 0.118], [0.36, 0.168, 0.108], [0.44, 0.146, 0.084], [0.48, 0.074, 0.066], [0.53, 0.054, 0.054]], { rows: 90, seg: 80, fold: (q, y) => drape(9, 0.02, 0, -0.84)(q, y) }), silk);
  // Bẹ hoa xếp ba lớp làm váy, hai cánh nhỏ làm vai áo
  const sheath = (l: number, r: number) => { const g = loft([[-l, 0.012, 0.01, 0.075], [-l * 0.82, r * 0.62, 0.012, 0.06], [-l * 0.5, r, 0.016, 0.03], [-l * 0.18, r * 0.8, 0.014, 0.008], [0, r * 0.45, 0.01, 0]], { rows: 30, seg: 26 }); const q = g.attributes.position!; for (let i = 0; i < q.count; i++) q.setZ(i, q.getZ(i) - (q.getX(i) / r) ** 2 * r * 0.32); g.computeVertexNormals(); return g; };
  const skirt = Array.from({ length: 19 }, (_, i) => { const tier = i < 8 ? 0 : i < 14 ? 1 : 2; const n = [8, 6, 5][tier]!; const k = i - [0, 8, 14][tier]!; const a = (k / n) * Math.PI * 2 + tier * 0.45; const r = [0.155, 0.142, 0.128][tier]!; const o = pivot(torso, Math.sin(a) * r, [-0.1, -0.04, 0.03][tier]!, Math.cos(a) * r * 0.82); o.rotation.order = 'YXZ'; o.rotation.y = a; const flap = pivot(o, 0, 0); put(flap, sheath([0.78, 0.52, 0.32][tier]!, [0.15, 0.13, 0.1][tier]!), petal); return { flap, tier, k }; }); for (const s of [-1, 1]) { const o = pivot(torso, s * 0.14, 0.45, 0); o.rotation.set(0, s * 1.4, 0); const f = pivot(o, 0, 0); f.rotation.x = -0.9; put(f, sheath(0.22, 0.085), petal); }
  put(torso, loft([[0.05, 0.134, 0.103], [0.085, 0.132, 0.101], [0.11, 0.136, 0.105]], { rows: 6, seg: 48 }), gold); put(torso, new THREE.CylinderGeometry(0.045, 0.049, 0.09, 20), skin, 0, 0.545, -0.004);
  const legs = [0.8, -0.8].map((s) => { const l = leg(body, silk, s); const f = new THREE.SphereGeometry(1, 16, 12); f.scale(0.036, 0.028, 0.1); put(l.tip, f, skin, 0, -0.03, 0.045); return l; });
  const armL = arm(torso, silk, 1, 0.8, 0.156); const armR = arm(torso, silk, -1, 0.8, 0.156); hand(armL.tip, skin, 1, 0.3, 1.0, 0.03); hand(armR.tip, skin, -1, 0.3, 1.0, 0.03); for (const a of [armL, armR]) put(a.tip, merged(Array.from({ length: 5 }, (_, i) => { const g = new THREE.TorusGeometry(0.034, 0.0042, 6, 24); g.rotateX(Math.PI / 2 + (i - 2) * 0.12); g.translate(0, 0.03 + i * 0.008, 0); return g; })), red);
  const head = pivot(torso, 0, 0.578, 0.006); head.scale.setScalar(0.95); head.add(face.group); for (const e of face.eyes) { put(face.group, new THREE.SphereGeometry(0.0112, 16, 12), eye, e.x, e.y, e.z + 0.0016, false); const s = Math.sign(e.x); put(face.group, new THREE.SphereGeometry(0.02, 16, 12), hollow, s * 0.05, e.y - 0.047, e.z - 0.022, false).scale.set(0.38, 1.25, 0.3); }
  put(head, loft([[0.02, 0.09, 0.1, -0.034], [0.15, 0.1, 0.12, -0.02], [0.21, 0.094, 0.113, -0.02], [0.25, 0.067, 0.081, -0.022], [0.274, 0.002, 0.002, -0.024]], { rows: 34, seg: 80, from: 0.72, to: Math.PI * 2 - 0.72, fold: (q) => 0.003 * Math.sin(q * 34) }), hair); put(head, loft([[0.185, 0.1, 0.119, -0.018], [0.22, 0.092, 0.11, -0.018], [0.258, 0.06, 0.072, -0.022], [0.276, 0.002, 0.002, -0.024]], { rows: 20, seg: 80, fold: (q) => 0.003 * Math.sin(q * 34) }), hair);
  const locks = Array.from({ length: 20 }, (_, i) => { const a = 0.85 + (i / 19) * 4.58; const l = 0.82 + (i % 5) * 0.06; const o = pivot(head, 0, 0.16, -0.012); put(o, taperTube([v3(Math.sin(a) * 0.075, 0.07, Math.cos(a) * 0.09), v3(Math.sin(a) * 0.106, -0.02, Math.cos(a) * 0.118), v3(Math.sin(a) * 0.12, -0.22, Math.cos(a) * 0.122), v3(Math.sin(a) * 0.15, -l, Math.cos(a) * 0.15)], (k) => 0.025 * (1 - k * 0.72), 34, 7), hair); return o; });
  // Nải hoa cài đầu: một búp nhỏ, một hàng nhụy vàng
  { const o = pivot(head, 0.075, 0.24, -0.01); o.rotation.z = -0.7; for (let i = 0; i < 6; i++) { const q = pivot(o, 0, 0); q.rotation.y = i * 1.05; const f = pivot(q, 0, 0.02, 0.012); f.rotation.x = Math.PI - 0.35 - (i % 2) * 0.35; put(f, sheath(0.12, 0.036), petal); } put(o, merged(Array.from({ length: 10 }, (_, i) => { const a = i * 0.63; return taperTube([v3(0, 0, 0), v3(Math.sin(a) * 0.03, 0.03, Math.cos(a) * 0.03), v3(Math.sin(a) * 0.05, 0.022, Math.cos(a) * 0.05)], () => 0.0045, 6, 5); })), gold); }
  const drift = Array.from({ length: 9 }, (_, i) => put(object, sheath(0.13, 0.04), petal, 0, 0, 0, false)); const mats: THREE.Material[] = [petal, silk, skin, hair, gold, red, eye, hollow, ...face.materials];
  return puppet(object, (dt, speed, p) => {
    const { t, mood, mode } = p; const w = mood.windup; const tie = mode === 'buoc'; const hold = mode === 'keo'; const sing = mode === 'ngot'; const sit = mode === 'ngoi'; const open = !!mood.open;
    body.position.y = 0.05 + 0.035 * Math.sin(t * 1.6) - (sit ? 0.42 : 0) - (open ? 0.16 : 0); stride(legs, t * 0.7, Math.min(speed, 0.8), dt, sit ? 1.15 : open ? 0.3 : 0.05);
    torso.rotation.x = approach(torso.rotation.x, sit ? 0.2 : open ? 0.55 : hold ? -0.14 : 0.08 + Math.min(0.2, speed * 0.08), dt * 7); torso.rotation.y = approach(torso.rotation.y, tie || hold || sing || sit ? 0 : -w * 0.65, dt * 8); torso.rotation.z = Math.sin(t * 1.1) * 0.03; head.rotation.x = approach(head.rotation.x, sit || open ? 0.35 : -0.03, dt * 6); head.rotation.z = Math.sin(t * 0.8) * 0.1 + (sing ? 0.2 * Math.sin(t * 2) : 0);
    for (const [a, s] of [[armL, 1], [armR, -1]] as const) { const right = s < 0; a.a.rotation.x = approach(a.a.rotation.x, hold ? -1.35 + 0.12 * Math.sin(t * 5 + s) : tie ? -0.5 - w * 0.95 : sing ? -1.15 : sit ? -0.75 : right ? -0.3 - w * 2.1 : -0.35, dt * 9); a.a.rotation.z = approach(a.a.rotation.z, s * (sing ? 0.65 + 0.12 * Math.sin(t * 2.4) : hold ? 0.05 : 0.16), dt * 8); a.b.rotation.x = approach(a.b.rotation.x, hold ? -0.55 + 0.3 * Math.sin(t * 5 + s) : sing ? -0.75 : -0.4 + (right ? w * 0.25 : 0), dt * 9); }
    skirt.forEach(({ flap, tier, k }) => { flap.rotation.x = -(0.13 + tier * 0.1) - (open ? 0.35 : 0) - (sit ? 0.4 : 0) - w * 0.12 + 0.035 * Math.sin(t * 1.9 + k * 1.3 + tier); }); locks.forEach((o, i) => { o.rotation.x = Math.sin(t * 1.3 + i) * 0.035 + torso.rotation.x * 0.5; o.rotation.z = Math.sin(t * 1.1 + i * 1.7) * 0.03; });
    drift.forEach((f, i) => { const k = (t * 0.16 + i / 9) % 1; const a = i * 2.4 + t * 0.5; f.position.set(Math.sin(a) * (0.5 + k * 0.4), 1.9 * (1 - k), Math.cos(a) * (0.5 + k * 0.4)); f.rotation.set(t * 1.2 + i, a, 0.6); f.scale.setScalar(0.7); });
    eye.emissive.setHex(mood.angry || hold ? 0xa03040 : 0x4a3a48); petal.emissive.setHex(0x0e040a).lerp(FLASH, p.hit * 0.4); fade(mats, p.presence);
  });
}

/** Sáu người nằm ngăn lạnh: mặc kín áo bệnh nhân sọc, khăn trắng phủ mặt, thẻ buộc cổ chân; đứng thẳng tay buông, nhảy cứng đờ. */
export function createSleepers(n: number): { object: THREE.Group; set(i: number, at: { x: number; z: number } | null, yaw: number, lift: number, sick: number): void; dispose(): void } {
  const object = new THREE.Group(); const map = tex.canvasTexture(256, 256, (g, w, h) => { g.fillStyle = '#c4ccd0'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a94a8'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 11, h); }); if (map) map.repeat.set(3, 1);
  const cloth = std(map ? 0xffffff : 0xb0bcc4, 0.95, { side: THREE.DoubleSide, emissive: 0x0a0c0e, ...(map ? { map } : {}) }); const skin = std(0x9aa8a8, 0.6, { emissive: 0x0a0e0e }); const sheet = std(0xe0e2de, 0.95, { side: THREE.DoubleSide, emissive: 0x101010 }); const hair = std(0x1a1816, 0.9); const tag = std(0xd8c8a0, 0.9); const fume = new THREE.MeshBasicMaterial({ color: 0x4a9a58, transparent: true, opacity: 0.35, depthWrite: false });
  const all = Array.from({ length: n }, (_, i) => {
    const g = pivot(object, 0, 0); g.visible = false; const o = pivot(g, 0, 0); const k = 0.94 + (i % 3) * 0.04; o.scale.setScalar(k);
    put(o, loft([[0.78, 0.17, 0.125], [0.95, 0.172, 0.125], [1.15, 0.165, 0.12], [1.35, 0.188, 0.115], [1.43, 0.15, 0.085], [1.47, 0.06, 0.055]], { rows: 50, seg: 56, fold: (q, y) => 0.004 * Math.sin(q * 9 + y * 24) }), cloth);
    for (const s of [-1, 1]) { put(o, loft([[0.07, 0.07, 0.075], [0.4, 0.072, 0.076], [0.72, 0.088, 0.092], [0.86, 0.09, 0.1]], { rows: 34, seg: 34, fold: (q, y) => 0.004 * Math.sin(q * 5 + y * 30) }), cloth, s * 0.086); const f = new THREE.SphereGeometry(1, 16, 10); f.scale(0.04, 0.032, 0.105); put(o, f, skin, s * 0.088, 0.032, 0.045); put(o, loft([[-0.58, 0.036, 0.038], [-0.3, 0.046, 0.05], [0, 0.056, 0.06], [0.03, 0.03, 0.03]], { rows: 28, seg: 26 }), cloth, s * 0.205, 1.4); const h = new THREE.SphereGeometry(1, 14, 10); h.scale(0.024, 0.075, 0.04); put(o, h, skin, s * 0.205, 0.76); }
    const h = pivot(o, 0, 1.56); put(h, loft([[-0.12, 0.05, 0.05], [-0.06, 0.06, 0.07, 0.01], [0.03, 0.076, 0.094], [0.1, 0.08, 0.1, -0.006], [0.15, 0.055, 0.07, -0.01], [0.172, 0.004, 0.004, -0.01]], { rows: 28, seg: 38 }), skin); put(h, new THREE.SphereGeometry(0.1, 22, 16), hair, 0, 0.075, -0.022).scale.set(0.88, 1.02, 0.98); const veil = put(h, loft([[-0.24, 0.115, 0.03, 0.098], [-0.1, 0.1, 0.035, 0.092], [0.04, 0.092, 0.042, 0.075], [0.13, 0.085, 0.06, 0.03], [0.176, 0.05, 0.06, 0], [0.184, 0.004, 0.004, 0]], { rows: 40, seg: 50, fold: (q, y) => 0.006 * Math.sin(q * 8) * Math.max(0, 0.1 - y) * 6 }), sheet);
    put(o, new THREE.BoxGeometry(0.055, 0.085, 0.004), tag, 0.13, 0.05, 0.12).rotation.set(-0.7, 0.3, 0.2); const puff = put(h, new THREE.SphereGeometry(0.16, 16, 12), fume, 0, 0, 0.2, false); return { g, o, veil, puff };
  });
  return {
    object,
    set(i, at, yaw, lift, sick) { const p = all[i]!; p.g.visible = !!at; if (!at) return; p.g.position.set(at.x, lift, at.z); p.g.rotation.y = yaw; p.o.rotation.x = lift * 0.35 + sick * 0.3; p.puff.visible = sick > 0.02; p.puff.scale.setScalar(0.4 + sick * 1.1); },
    dispose: () => { map?.dispose(); disposeTree(object); },
  };
}

/** Bóng cô gái lướt tới trong vườn chuối: váy tím nhòe, tóc xõa che kín mặt, hai tay chìa ra. */
export function createDrifters(n: number): { object: THREE.Group; set(i: number, at: { x: number; z: number } | null, toward: { x: number; z: number }): void; animate(dt: number): void; dispose(): void } {
  const object = new THREE.Group(); const gown = std(0x7a4a78, 0.8, { transparent: true, opacity: 0.62, side: THREE.DoubleSide, emissive: 0x2a1228, depthWrite: false }); const hair = std(0x120c14, 0.5, { transparent: true, opacity: 0.9 }); const pale = std(0xb0a8b8, 0.6, { transparent: true, opacity: 0.7, emissive: 0x241c28 }); const ring = new THREE.MeshBasicMaterial({ color: 0xff3a50, transparent: true, opacity: 0.35, depthWrite: false });
  const all = Array.from({ length: n }, () => {
    const g = pivot(object, 0, 0); g.visible = false; const o = pivot(g, 0, 0.95); put(o, loft([[-0.8, 0.3, 0.26], [-0.45, 0.2, 0.17], [-0.05, 0.13, 0.1], [0.2, 0.15, 0.11], [0.38, 0.15, 0.085], [0.46, 0.05, 0.05]], { rows: 60, seg: 60, fold: drape(8, 0.04, 0, -0.8) }), gown, 0, 0, 0, false);
    const h = pivot(o, 0, 0.58, 0.01); put(h, new THREE.SphereGeometry(0.1, 24, 18), hair).scale.set(0.9, 1.12, 1); put(h, merged(Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * Math.PI * 2; return taperTube([v3(Math.sin(a) * 0.05, 0.09, Math.cos(a) * 0.06), v3(Math.sin(a) * 0.1, -0.02, Math.cos(a) * 0.112), v3(Math.sin(a) * 0.125, -0.42 - (i % 4) * 0.05, Math.cos(a) * 0.12)], (k) => 0.02 * (1 - k * 0.7), 16, 5); })), hair, 0, 0, 0, false);
    const arms = [-1, 1].map((s) => { const a = pivot(o, s * 0.14, 0.36); put(a, taperTube([v3(0, 0, 0), v3(s * 0.04, -0.12, 0.14), v3(-s * 0.02, -0.08, 0.44)], (k) => 0.034 * (1 - k * 0.45), 18, 8), gown, 0, 0, 0, false); for (let i = 0; i < 4; i++) put(a, taperTube([v3(-s * 0.02 + (i - 1.5) * 0.014, -0.08, 0.44), v3(-s * 0.02 + (i - 1.5) * 0.024, -0.07, 0.54)], (k) => 0.007 * (1 - k * 0.5), 6, 5), pale, 0, 0, 0, false); return a; });
    const r = put(g, new THREE.RingGeometry(0.5, 0.57, 36), ring, 0, 0.045, 0, false); r.rotation.x = -Math.PI / 2; return { g, o, h, arms };
  });
  let t = 0;
  return {
    object,
    set(i, at, toward) { const p = all[i]!; p.g.visible = !!at; if (!at) return; p.g.position.set(at.x, 0, at.z); p.g.rotation.y = Math.atan2(toward.x - at.x, toward.z - at.z); },
    animate(dt) { t += dt; all.forEach((p, i) => { p.o.position.y = 0.98 + 0.05 * Math.sin(t * 2.2 + i * 2); p.o.rotation.x = 0.16; p.h.rotation.z = 0.2 * Math.sin(t * 1.6 + i); p.arms.forEach((a, k) => { a.rotation.x = -0.12 + 0.16 * Math.sin(t * 3 + i + k); }); }); },
    dispose: () => disposeTree(object),
  };
}
