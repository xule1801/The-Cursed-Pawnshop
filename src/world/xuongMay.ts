import * as THREE from 'three';
import { BIND_NEED, FAR_ROPE, NEAR_ROPE, SPIT_RADIUS, SPIT_WARN, type BindRitual } from '../core/bindRitual';
import type { Vec2 } from '../core/types';
import { loft, pivot } from './body';
import { WorldBuilder, type CaseWorld } from './kit';
import { candle, mark, merged, quiet, rope, taperTube, v3 } from './props';
import * as tex from './textures';

const N = -9.7;
const CENTER: Vec2 = { x: 0, z: -4.5 };

/** Xưởng may Cẩm Hồng bỏ không ba tháng: sân trước có chòi gác và bát hương, kho vải giăng kín tơ, cuối kho là cái kén vàng. */
export function createXuongMay(): CaseWorld {
  const b = new WorldBuilder();
  const { scene } = b;
  scene.background = new THREE.Color(0x0d0f14);
  scene.fog = new THREE.FogExp2(0x15161c, 0.03);
  b.block('floorWood', 0, -0.12, -4.5, 12.4, 0.12, 10.5, { solid: false, tile: 2.2 });
  b.block('dirt', 0, -0.15, 6, 34, 0.12, 14, { solid: false, tile: 3 });
  b.wall('mud', 'x', N - 0.1, -6.1, 6.1); b.wall('mud', 'z', -6.05, N, 0.8); b.wall('mud', 'z', 6.05, N, 0.8); b.wall('mud', 'x', 0.7, -6.1, 6.1, [[0.5, 1.75]]);
  // Mái tôn trên vì kèo sắt, cao, có dải kính trời
  for (const z of [-8.6, -5.9, -3.2, -0.5]) { b.block('steel', 0, 3.3, z, 12.1, 0.12, 0.1, { solid: false }); for (let i = 0; i < 8; i++) { const x = -5.3 + i * 1.5; b.add('steel', taperTube([v3(x, 3.36, z), v3(x + 0.37, 3.75, z), v3(x + 0.75, 4.1, z)], () => 0.022, 4, 6)); b.add('steel', taperTube([v3(x + 0.75, 4.1, z), v3(x + 1.1, 3.75, z), v3(x + 1.5, 3.36, z)], () => 0.022, 4, 6)); } b.block('steel', 0, 4.1, z, 12.1, 0.08, 0.08, { solid: false }); }
  b.block('ceiling', 0, 4.25, -4.5, 12.4, 0.06, 10.6, { solid: false }); for (const [z, w] of [[N, 12.4], [0.7, 12.4]] as const) b.block('mud', 0, 3, z, w, 1.3, 0.2, { solid: false }); for (const x of [-6.05, 6.05]) b.block('mud', x, 3, -4.5, 0.2, 1.3, 10.4, { solid: false });

  // ----- Dãy máy khâu sát vách trái -----
  const machine = (z: number, clean: boolean) => {
    b.block('floorWood', -5.52, 0.7, z, 0.8, 0.06, 1.15, { solid: true, low: true }); for (const k of [-0.48, 0.48]) { b.block('black', -5.75, 0, z + k, 0.05, 0.7, 0.05, { solid: false }); b.block('black', -5.28, 0, z + k, 0.05, 0.7, 0.05, { solid: false }); }
    const g = loft([[-0.2, 0.045, 0.05], [-0.1, 0.045, 0.05], [0.1, 0.05, 0.055], [0.2, 0.06, 0.06]], { rows: 12, seg: 20 }); g.rotateX(Math.PI / 2); g.translate(-5.5, 1.02, z); b.add(clean ? 'black' : 'steel', g);
    b.block(clean ? 'black' : 'steel', -5.5, 0.76, z + 0.17, 0.1, 0.24, 0.1, { solid: false }); b.block('steel', -5.5, 0.76, z, 0.17, 0.025, 0.46, { solid: false }); const w = new THREE.TorusGeometry(0.085, 0.014, 8, 26); w.translate(-5.5, 1.02, z + 0.27); b.add('brass', w); b.cylinder('steel', -5.5, 0.79, z - 0.17, 0.004, 0.004, 0.2, false, 6); b.cylinder('redCloth', -5.5, 1.08, z + 0.02, 0.022, 0.022, 0.07, false, 12);
  };
  machine(-7.6, false); machine(-6.1, false); machine(-4.6, true); machine(-3.1, false); machine(-1.6, false);
  { const g = loft([[0, 0.26, 0.012], [0.3, 0.24, 0.014], [0.6, 0.27, 0.01]], { rows: 30, seg: 40, fold: (q, y) => 0.014 * Math.sin(y * 26 + q) }); g.rotateX(Math.PI / 2); g.translate(-5.3, 0.775, -4.95); b.add('redCloth', g); }
  // Cuộn vải sát vách phải, bàn giấy
  for (let i = 0; i < 9; i++) { const g = new THREE.CylinderGeometry(0.15, 0.15, 1.35, 22); g.translate(5.66 - (i % 3) * 0.02, 0.68, -6.1 + i * 0.36); b.add((['redCloth', 'cloth', 'pink', 'ceramic'] as const)[i % 4]!, g); } b.walls.push({ minX: 5.42, maxX: 6, minZ: -6.35, maxZ: -3.0, low: false });
  b.block('darkWood', 5.55, 0, -1.35, 0.78, 0.76, 1.4, { solid: true, low: true }); { const m = tex.wovenGold(); for (let i = 0; i < 4; i++) b.plane(m, 5.4, 0.772 + i * 0.004, -1.75 + i * 0.24, 0.24, 0.32, { rotX: -Math.PI / 2, rotY: 0.2 * i }); b.plane(tex.debtNote(), 5.5, 0.775, -0.92, 0.3, 0.4, { rotX: -Math.PI / 2, rotY: -Math.PI / 2 }); }
  // Hũ đen
  b.block('floorWood', 5.4, 0, -8.6, 0.8, 0.5, 0.8, { solid: true, low: true }); { const g = loft([[0, 0.09, 0.09], [0.07, 0.155, 0.155], [0.17, 0.16, 0.16], [0.25, 0.08, 0.08], [0.28, 0.1, 0.1], [0.285, 0.07, 0.07]], { rows: 26, seg: 40 }); g.translate(5.3, 0.5, -8.6); b.add('black', g); }

  // ----- Kén vàng và tơ giăng -----
  const goldMap = tex.wovenGold();
  const silk = new THREE.MeshStandardMaterial({ roughness: 0.32, metalness: 0.45, emissive: 0x5a3808, emissiveIntensity: 0.5, ...(goldMap ? { map: goldMap } : { color: 0xc89a34 }) });
  const cocoon = pivot(scene, 0, 1.25, -9.1);
  { const m = new THREE.Mesh(loft([[-1.0, 0.05, 0.05], [-0.8, 0.28, 0.24], [-0.35, 0.44, 0.36], [0.2, 0.46, 0.38], [0.7, 0.3, 0.26], [0.95, 0.07, 0.07]], { rows: 80, seg: 64, fold: (q, y) => 0.012 * Math.sin(q * 3 + y * 46) + 0.012 * Math.sin(q * 5 - y * 31) }), silk); m.castShadow = true; cocoon.add(m); }
  b.walls.push({ minX: -0.5, maxX: 0.5, minZ: N, maxZ: -8.7, low: false });
  const threadMat = new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.5, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  { const list: THREE.BufferGeometry[] = []; const line = (p: THREE.Vector3, q: THREE.Vector3, sag: number) => { const m = p.clone().lerp(q, 0.5); m.y -= sag; list.push(taperTube([p, m, q], () => 0.0055, 14, 4)); }; for (let i = 0; i < 16; i++) { const a = -2.7 + i * 0.36; line(v3(Math.sin(a) * 0.35, 1.3 + Math.cos(a) * 0.8, -9.1), v3(Math.sin(a) * 5.8, Math.max(0.3, Math.min(3.9, 1.7 + Math.cos(a) * 3.2)), -9.5 + (i % 3) * 0.4), 0.12); } for (const s of [-1, 1]) for (let i = 0; i < 9; i++) line(v3(s * 5.9, 3.7 - i * 0.1, -9.2 + i * 0.95), v3(s * (3.4 - (i % 3) * 0.7), 3.35, -8.6 + Math.round(i / 2.6) * 2.7), 0.25 + (i % 2) * 0.2); scene.add(new THREE.Mesh(merged(list), threadMat)); }
  const web = tex.webPatch(); for (const [x, y, z, s, ry] of [[-5.9, 2.5, -9.0, 1.8, Math.PI / 2], [5.9, 2.5, -7.4, 1.9, -Math.PI / 2], [-3.6, 2.3, N + 0.05, 2.1, 0], [3.4, 2.0, N + 0.05, 2.4, 0], [-5.9, 2.4, -0.9, 1.4, Math.PI / 2], [-2.6, 2.2, 0.56, 1.8, Math.PI], [4.2, 2.2, 0.56, 1.6, Math.PI]] as const) b.plane(web, x, y, z, s, s, { rotY: ry, transparent: true, opacity: 0.75 });
  // Bảng tên xưởng và ô cửa hầm
  b.plane(tex.sign('XƯỞNG MAY CẨM HỒNG', '#3a1814', '#d8b060'), 0.5, 2.68, 0.83, 3.0, 0.62);
  b.block('darkWood', -3.7, 0, -9.05, 1.1, 0.05, 0.9, { solid: false }); b.block('steel', -3.7, 0.05, -8.72, 0.22, 0.03, 0.05, { solid: false });
  const threads = new THREE.Mesh(merged([taperTube([v3(-3.7, 0.06, -8.7), v3(-2.2, 0.05, -7.4), v3(-1.0, 0.06, -8.0), v3(0, 0.4, -8.9)], () => 0.014, 60, 6), taperTube([v3(-3.7, 0.06, -8.8), v3(-4.3, 0.05, -6.6), v3(-3.4, 0.06, -3.4), v3(-1.0, 0.05, -1.0), v3(0.5, 0.05, 0.6)], () => 0.011, 90, 6)]), new THREE.MeshBasicMaterial({ color: 0xff5038, transparent: true, opacity: 0, depthWrite: false })); scene.add(threads);

  // ----- Sân trước: chòi gác, bát hương, cuộn dây -----
  for (const x of [-6.35, 6.35]) b.block('mud', x, 0, 3.6, 0.25, 1.7, 5.6, { solid: true }); b.block('mud', -3.6, 0, 6.35, 5.4, 1.7, 0.25, { solid: true }); b.block('mud', 4.0, 0, 6.35, 4.8, 1.7, 0.25, { solid: true }); b.walls.push({ minX: -1, maxX: 1.7, minZ: 6.1, maxZ: 6.5, low: true });
  for (const x of [-0.95, 1.65]) b.block('stone', x, 0, 6.35, 0.4, 2.3, 0.4, { solid: false }); for (let i = 0; i < 9; i++) b.cylinder('steel', -0.62 + i * 0.24, 0, 6.35, 0.016, 0.016, 1.75, false, 8); b.block('steel', 0.35, 1.7, 6.35, 2.3, 0.04, 0.04, { solid: false });
  b.block('darkWood', -4.9, 0, 2.6, 1.7, 0.62, 0.8, { solid: true, low: true }); { const g = loft([[0, 0.13, 0.13], [0.06, 0.2, 0.2], [0.17, 0.22, 0.22], [0.175, 0.2, 0.2]], { rows: 16, seg: 40 }); g.translate(-4.9, 0.62, 2.6); b.add('ceramic', g); const q = b.plane(tex.ashWords(), -4.9, 0.79, 2.6, 0.37, 0.37, { rotX: -Math.PI / 2 }); q.geometry.dispose(); q.geometry = new THREE.CircleGeometry(0.19, 36); } candle(b, -5.5, 0.62, 2.6); candle(b, -4.3, 0.62, 2.6); for (let i = 0; i < 3; i++) b.cylinder('redCloth', -4.98 + i * 0.05, 0.77, 2.48, 0.004, 0.004, 0.24, false, 6);
  b.block('floorWood', 5.4, 0, 3.0, 1.35, 1.05, 1.3, { solid: true, low: true }); for (const [x, z] of [[4.78, 2.4], [6.0, 2.4], [4.78, 3.6], [6.0, 3.6]]) b.block('darkWood', x!, 1.05, z!, 0.08, 1.15, 0.08, { solid: false }); b.block('thatch', 5.4, 2.2, 3.0, 1.75, 0.1, 1.7, { solid: false });
  const hemp = new THREE.MeshStandardMaterial({ color: 0xb09058, roughness: 0.95 });
  const coil = new THREE.Group(); coil.position.set(4.68, 0.75, 3.0); coil.rotation.y = -Math.PI / 2; scene.add(coil); coil.add(new THREE.Mesh(taperTube(Array.from({ length: 60 }, (_, i) => v3(Math.sin(i * 0.42) * (0.16 + 0.012 * Math.sin(i)), Math.cos(i * 0.42) * 0.2, 0.012 * Math.sin(i * 0.9))), () => 0.011, 240, 6), hemp));
  for (const [x, z, w, r] of [[-5.4, 4.9, 0.8, 0.2], [-4.6, 5.3, 0.65, 0.6], [4.9, 5.2, 0.85, -0.3]] as const) b.block('floorWood', x, 0, z, w, w * 0.8, w, { solid: true, low: true, rotY: r });

  const gate = new THREE.Group(); gate.position.set(0.5, 0, 0.7); gate.visible = false; scene.add(gate); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.86, 2.24, 0.06), b.mats.steel); m.position.set(s * 0.43, 1.12, 0); m.castShadow = true; gate.add(m); }

  // ----- Nghi thức: dây thòng lọng, vòng quấn, chỗ tơ rơi -----
  const lead = rope(scene, hemp, 0.017);
  const wraps = Array.from({ length: BIND_NEED }, (_, i) => { const m = new THREE.Mesh(taperTube(Array.from({ length: 34 }, (_, k) => { const a = (k / 33) * 6.283; return v3(Math.sin(a) * (0.85 + 0.05 * Math.sin(a * 3)), 0.42 + i * 0.2 + 0.03 * Math.sin(a * 2 + i), Math.cos(a) * (0.85 + 0.05 * Math.sin(a * 4))); }), () => 0.024, 90, 8), hemp); m.position.set(CENTER.x, 0, CENTER.z); m.visible = false; m.castShadow = true; scene.add(m); return m; });
  const band = [NEAR_ROPE, FAR_ROPE - 0.1].map((r) => mark(scene, new THREE.RingGeometry(r, r + 0.05, 90), 0xffd890, CENTER));
  const spot = mark(scene, new THREE.CircleGeometry(SPIT_RADIUS, 44), 0xff3020); const spit = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), new THREE.MeshStandardMaterial({ color: 0xf0ead8, roughness: 0.5 })); spit.visible = false; scene.add(spit);

  scene.add(new THREE.HemisphereLight(0xc8c4d0, 0x3a3028, 2.45));
  const lights = [b.light(0xffc050, 24, 10, 0, 2.6, -7.6), b.light(0xb8c4e0, 20, 11, -4.0, 3.0, -4.6), b.light(0xc0b8d8, 19, 11, 4.2, 3.0, -3.0), b.light(0xffb060, 20, 11, -4.2, 2.2, 3.4), b.light(0xa8b8d8, 17, 12, 2.6, 3.4, 3.6)].map((l) => ({ l, p: l.intensity }));

  b.interactables.push(
    { id: 'may-khau', pos: { x: -4.55, z: -4.6 }, radius: 0.75, label: 'Máy khâu số mười bốn' },
    { id: 'tro-nhang', pos: { x: -4.4, z: 3.5 }, radius: 0.7, label: 'Bát hương có chữ' },
    { id: 'hu-den', pos: { x: 4.6, z: -7.9 }, radius: 0.75, label: 'Cái hũ đen lót tơ' },
    { id: 'tham-to', pos: { x: 4.6, z: -1.35 }, radius: 0.7, label: 'Mẫu tơ vàng trên bàn giấy' },
    { id: 'cua-ham', pos: { x: -3.6, z: -8.0 }, radius: 0.8, label: 'Nắp hầm dưới sàn kho', needsAmNhan: true },
    { id: 'cuon-day', pos: { x: 4.2, z: 3.1 }, radius: 0.65, label: 'Cuộn dây gai treo trên đinh' },
    { id: 'ken-to', pos: { x: 0, z: -8.1 }, radius: 0.75, label: 'Thắp nến trước cái kén' },
    { id: 'truong-mac-lan', pos: { x: -1.9, z: 3.4 }, radius: 0.65, label: 'Nói chuyện với Trương Mặc Lân' },
    { id: 'thiet-thinh-lan', pos: { x: 2.6, z: 4.7 }, radius: 0.65, label: 'Nói chuyện với Thiết Thịnh Lan' },
    { id: 'lao-chu', pos: { x: 2.7, z: 1.9 }, radius: 0.65, label: 'Nói chuyện với lão Chu gác cổng' },
    { id: 'cua-ra', pos: { x: 0.5, z: 5.4 }, radius: 0.7, label: 'Rút lui về tiệm' },
  );
  b.finish();

  let t = 0; let eye = 0; let eyeOn = false; let dread = 0; let broken = false; let empty = false; let ritual: BindRitual | null = null; let me: Vec2 = CENTER;
  return {
    ...quiet,
    scene, walls: b.walls, interactables: b.interactables,
    spawn: { x: 0.5, z: 4.6 }, spawnYaw: Math.PI,
    lamps: [], arena: { minX: -5.95, maxX: 5.95, minZ: N, maxZ: 0.6 },
    door: { minX: -0.4, maxX: 1.4, minZ: 0.6, maxZ: 0.8 }, lair: { x: 0, z: -8.6 },
    enemySpawn: { x: 0, z: -7.2 }, fightStart: { x: 0.4, z: -1.2 },
    bind: { center: CENTER },
    patrols: [],
    people: [
      { id: 'truong-mac-lan', outfit: 'truong-mac-lan', pos: { x: -2.5, z: 3.1 }, yaw: 0.9 },
      { id: 'thiet-thinh-lan', outfit: 'thiet-thinh-lan', pos: { x: 3.2, z: 5.1 }, yaw: -2.2 },
      { id: 'lao-chu', outfit: 'lao-chu', pos: { x: 3.3, z: 1.6 }, yaw: -0.7 },
    ],
    theme: 'xuong-may', dust: 0xe0d0a0, warm: 0.45,
    intro: 'Ba tháng không ai bật điện mà cuối kho vẫn có một quầng vàng. Tơ giăng từ xà xuống sàn, sợi nào cũng căng, như có thứ gì vừa đi qua.',
    setAmNhan(on) { eyeOn = on; },
    setDoor(closed) { gate.visible = closed; if (closed) empty = true; },
    setTaken(id) { const i = b.interactables.findIndex((x) => x.id === id); if (i >= 0) b.interactables.splice(i, 1); if (id === 'cuon-day') coil.visible = false; },
    setDread(v) { dread = v; },
    setBind(r, at) { ritual = r; me = at; },
    setBroken() { ritual = null; broken = true; },
    update(dt) {
      t += dt;
      eye += ((eyeOn ? 1 : 0) - eye) * Math.min(1, dt * 6);
      const r = ritual;
      (threads.material as THREE.MeshBasicMaterial).opacity = broken ? 0 : eye * (0.7 + 0.2 * Math.sin(t * 4));
      const beat = Math.max(0, Math.sin(t * 2.2)) ** 6; cocoon.scale.set(1 + beat * 0.035 * (empty ? 0 : 1), empty ? 0.72 : 1, empty ? 0.6 : 1); cocoon.rotation.z = Math.sin(t * 0.7) * 0.02; silk.emissiveIntensity = 0.45 + beat * 0.9 * (empty ? 0.2 : 1 + dread);
      const n = r ? Math.min(BIND_NEED, r.loops) : broken ? BIND_NEED : 0;
      wraps.forEach((w, i) => { w.visible = n > i + 0.02 && !broken; w.scale.set(1, 1, 1); w.geometry.setDrawRange(0, Math.floor(Math.min(1, n - i) * 90) * 8 * 6); w.rotation.y = r && r.turn < 0 ? Math.PI : 0; });
      if (r) {
        const top = v3(CENTER.x, 0.55 + Math.min(2, Math.floor(n)) * 0.2, CENTER.z); const q = v3(me.x, 1.05, me.z); const d = top.distanceTo(q); const slack = r.jerk ? 0 : r.taut(me) ? 0.1 : 0.5; const mid = (k: number) => { const p = top.clone().lerp(q, k); p.y -= Math.sin(k * Math.PI) * slack; if (r.jerk) p.x += Math.sin(t * 60 + k * 9) * 0.05 * Math.sin(k * Math.PI); return p; };
        lead.set(d > 0.4 ? [mid(0), mid(0.2), mid(0.4), mid(0.6), mid(0.8), mid(1)] : null);
        band.forEach((m) => { m.material.opacity = r.state === 'soul' ? 0 : r.taut(me) ? 0.22 : 0.7 + 0.25 * Math.sin(t * 9); });
      } else { lead.set(null); band.forEach((m) => { m.material.opacity = 0; }); }
      const s = r?.blob; spit.visible = !!s; spot.material.opacity = s ? 0.35 + 0.45 * (1 - s.left / SPIT_WARN) : 0;
      if (s) { const k = 1 - s.left / SPIT_WARN; spot.position.x = s.at.x; spot.position.z = s.at.z; spit.position.set(CENTER.x + (s.at.x - CENTER.x) * k, 0.9 + Math.sin(k * Math.PI) * 1.5 - k * 0.8, CENTER.z + (s.at.z - CENTER.z) * k); }
      for (const [i, x] of lights.entries()) x.l.intensity = x.p * (i === 0 ? (empty ? 0.75 : 0.85) + beat * 0.3 : i === 3 ? 0.88 + 0.12 * Math.sin(t * 9) : 1) * (1 - 0.22 * dread);
    },
    dispose: () => b.dispose(),
  };
}
