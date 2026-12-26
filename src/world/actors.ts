import * as THREE from 'three';
import { disposeTree } from './kit';
import { silhouette } from './textures';

export type ActorState = 'idle' | 'walk' | 'run' | 'dodge' | 'attack' | 'cast' | 'down';
export interface Actor {
  object: THREE.Group;
  animate(dt: number, s: { speed: number; state: ActorState }): void;
  dispose(): void;
}
interface HumanOpts { coat: number; trousers: number; skin?: number; hair?: number; dress?: boolean; lantern?: boolean }

const mat = (color: number, o: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true, ...o });

function part(parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const mesh = new THREE.Mesh(g, m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}
const pivot = (parent: THREE.Object3D, x: number, y: number, z = 0) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
};
const approach = (cur: number, to: number, k: number) => cur + (to - cur) * Math.min(1, k);

/** Người dựng từ khối, mặt hướng +z khi rotation.y = 0. */
export function createHuman(o: HumanOpts): Actor {
  const object = new THREE.Group();
  const body = pivot(object, 0, 0);
  const coat = mat(o.coat);
  const dark = mat(o.trousers);
  const skin = mat(o.skin ?? 0xd9b08c);
  const hair = mat(o.hair ?? 0x14100e);

  const torso = pivot(body, 0, 0.92);
  part(torso, new THREE.CylinderGeometry(0.21, 0.17, 0.56, 8), coat, 0, 0.3).scale.z = 0.68;
  part(torso, new THREE.CylinderGeometry(0.19, o.dress ? 0.38 : 0.27, o.dress ? 0.72 : 0.42, 9), coat, 0, o.dress ? -0.3 : -0.15).scale.z = 0.72;
  if (!o.dress) part(torso, new THREE.CylinderGeometry(0.195, 0.2, 0.06, 8).scale(1, 1, 0.74), mat(0x8a2318), 0, 0.03);
  part(torso, new THREE.CylinderGeometry(0.055, 0.065, 0.12, 7), skin, 0, 0.63);
  const head = pivot(torso, 0, 0.62);
  part(head, new THREE.IcosahedronGeometry(0.135, 1), skin, 0, 0.12).scale.set(0.88, 1.12, 0.95);
  part(head, new THREE.SphereGeometry(0.15, 9, 6, 0, Math.PI * 2, 0, Math.PI * 0.52), hair, 0, 0.14, -0.022).rotation.x = -0.5;
  if (o.dress) part(head, new THREE.BoxGeometry(0.25, 0.42, 0.07), hair, 0, -0.03, -0.12);
  for (const s of [-1, 1]) part(head, new THREE.BoxGeometry(0.025, 0.014, 0.01), hair, 0.045 * s, 0.135, 0.127);

  const limb = (parent: THREE.Object3D, m: THREE.Material, end: THREE.Material, x: number, y: number, len: number, r: number) => {
    const a = pivot(parent, x, y);
    part(a, new THREE.CylinderGeometry(r, r * 0.85, len / 2, 7), m, 0, -len / 4);
    const b = pivot(a, 0, -len / 2);
    part(b, new THREE.CylinderGeometry(r * 0.85, r * 0.65, len / 2, 7), m, 0, -len / 4);
    const tip = pivot(b, 0, -len / 2);
    part(tip, new THREE.BoxGeometry(r * 1.5, r * 1.1, r * 2.2), end, 0, 0, r * 0.5);
    return { a, b, tip };
  };
  const legL = limb(body, dark, dark, 0.095, 0.9, 0.84, 0.075);
  const legR = limb(body, dark, dark, -0.095, 0.9, 0.84, 0.075);
  const armL = limb(torso, coat, skin, 0.25, 0.52, 0.56, 0.055);
  const armR = limb(torso, coat, skin, -0.25, 0.52, 0.56, 0.055);

  if (o.lantern) {
    const l = pivot(armL.tip, 0, -0.18, 0.05);
    part(l, new THREE.CylinderGeometry(0.06, 0.06, 0.15, 8), new THREE.MeshBasicMaterial({ color: 0xffa04a })).castShadow = false;
    part(l, new THREE.CylinderGeometry(0.075, 0.075, 0.025, 8), mat(0x2a1a10), 0, 0.085).castShadow = false;
    part(l, new THREE.CylinderGeometry(0.075, 0.075, 0.025, 8), mat(0x2a1a10), 0, -0.085).castShadow = false;
  }

  let t = 0;
  let act = 0;
  let last: ActorState = 'idle';
  return {
    object,
    animate(dt, { speed, state }) {
      if (state !== last) { act = 0; last = state; }
      act += dt;
      t += dt * (1.4 + speed * 2.1);
      const k = dt * 14;
      const swing = Math.min(0.85, speed * 0.19);
      const s = Math.sin(t) * swing;
      const breathe = Math.sin(t * 1.3) * 0.02;
      legL.a.rotation.x = approach(legL.a.rotation.x, s, k);
      legR.a.rotation.x = approach(legR.a.rotation.x, -s, k);
      legL.b.rotation.x = approach(legL.b.rotation.x, Math.max(0, -Math.cos(t)) * swing * 1.3, k);
      legR.b.rotation.x = approach(legR.b.rotation.x, Math.max(0, Math.cos(t)) * swing * 1.3, k);
      let ax = s * 0.8;
      let elbow = -0.25 - swing * 0.7;
      let lean = speed * 0.035;
      let crouch = 0;
      let fall = 0;
      if (state === 'attack') {
        // Vung từ trên xuống trong 0,3 giây.
        ax = act < 0.1 ? -2.6 : -2.6 + Math.min(1, (act - 0.1) / 0.16) * 2.4;
        elbow = -0.15;
        lean = 0.22;
      } else if (state === 'cast') { ax = -1.55; elbow = -0.1; }
      else if (state === 'dodge') { lean = 0.85; crouch = 0.3; }
      else if (state === 'down') { fall = 1.45; }
      armR.a.rotation.x = approach(armR.a.rotation.x, ax, dt * 26);
      armR.b.rotation.x = approach(armR.b.rotation.x, elbow, k);
      armL.a.rotation.x = approach(armL.a.rotation.x, o.lantern ? -0.75 - s * 0.15 : -s * 0.8, k);
      armL.b.rotation.x = approach(armL.b.rotation.x, o.lantern ? -0.55 : elbow, k);
      armL.tip.rotation.x = o.lantern ? -(armL.a.rotation.x + armL.b.rotation.x) : 0;
      torso.rotation.x = approach(torso.rotation.x, lean + breathe, k);
      body.position.y = approach(body.position.y, -crouch + Math.abs(Math.cos(t)) * swing * 0.05, k);
      body.rotation.x = approach(body.rotation.x, -fall, dt * 4);
    },
    dispose: () => disposeTree(object),
  };
}

export interface Ghost extends Actor {
  /** Phần bóng còn lại, 0–1. */
  setShadows(f: number): void;
  flash(): void;
  setPresence(v: number): void;
  setMood(m: { rooted: boolean; stunned: boolean; angry: boolean; windup: number }): void;
}
const SHADOWS = 12;

/** Quỷ Đa Ảnh: áo trắng, tóc che mặt, đi bằng mũi chân, kéo theo mười hai cái bóng. */
export function createGhost(): Ghost {
  const object = new THREE.Group();
  const body = pivot(object, 0, 0.12);
  const robe = mat(0xb9c4bd, { emissive: 0x1d3430, transparent: true, flatShading: false, side: THREE.DoubleSide });
  const skin = mat(0x9fb0a6, { emissive: 0x16241f, transparent: true });
  const hair = mat(0x050606, { transparent: true, flatShading: false });
  const mats = [robe, skin, hair];

  part(body, new THREE.CylinderGeometry(0.15, 0.4, 1.0, 14, 5, true), robe, 0, 0.66);
  part(body, new THREE.CylinderGeometry(0.19, 0.15, 0.42, 10), robe, 0, 1.33).scale.z = 0.7;
  for (const s of [-1, 1]) {
    const f = part(body, new THREE.ConeGeometry(0.045, 0.22, 6), skin, 0.08 * s, 0.06, 0.02);
    f.rotation.x = Math.PI;
  }
  const head = pivot(body, 0, 1.56);
  part(head, new THREE.IcosahedronGeometry(0.13, 1), skin, 0, 0.12);
  part(head, new THREE.SphereGeometry(0.155, 10, 7), hair, 0, 0.15, -0.02);
  const strands: THREE.Mesh[] = [];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    const len = 0.6 + (i % 3) * 0.16;
    const g = new THREE.ConeGeometry(0.05, len, 5);
    g.translate(0, -len / 2, 0);
    g.rotateX(Math.PI * 0);
    strands.push(part(head, g, hair, Math.sin(a) * 0.115, 0.2, Math.cos(a) * 0.105));
  }
  const eyes = [-1, 1].map((s) => part(head, new THREE.SphereGeometry(0.014, 6, 4),
    new THREE.MeshBasicMaterial({ color: 0xff3a20 }), 0.045 * s, 0.13, 0.124));
  const arm = (s: number) => {
    const a = pivot(body, 0.2 * s, 1.48);
    part(a, new THREE.CylinderGeometry(0.05, 0.1, 0.5, 8), robe, 0, -0.25);
    part(a, new THREE.CylinderGeometry(0.025, 0.02, 0.24, 6), skin, 0, -0.56);
    for (let i = -1; i <= 1; i++) part(a, new THREE.ConeGeometry(0.011, 0.17, 4), skin, i * 0.024, -0.74).rotation.x = Math.PI;
    return a;
  };
  const armL = arm(1);
  const armR = arm(-1);

  const tex = silhouette();
  const floorMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide, ...(tex ? { map: tex } : {}) });
  const standMat = new THREE.MeshBasicMaterial({ color: 0x020606, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, ...(tex ? { map: tex } : {}) });
  const shades = Array.from({ length: SHADOWS }, (_, i) => {
    const holder = pivot(object, 0, 0);
    const g = new THREE.PlaneGeometry(0.95, 2.1);
    g.translate(0, 1.05, 0);
    const flat = new THREE.Mesh(g, floorMat);
    flat.rotation.x = -Math.PI / 2;
    flat.position.y = 0.02 + i * 0.0012;
    flat.scale.set(1, -1, 1);
    holder.add(flat);
    let stand: THREE.Mesh | null = null;
    if (i % 3 === 0) {
      stand = new THREE.Mesh(g, standMat);
      stand.position.set(0, 0, -1.15);
      holder.add(stand);
    }
    return { holder, flat, stand, base: (i / SHADOWS) * Math.PI * 2 };
  });

  let t = 0;
  let hit = 0;
  let want = 1;
  let presence = 0;
  let mood = { rooted: false, stunned: false, angry: false, windup: 0 };
  return {
    object,
    setShadows(f) { want = f; },
    flash() { hit = 1; },
    setPresence(v) { presence = v; },
    setMood(m) { mood = m; },
    animate(dt) {
      t += dt * (mood.stunned ? 0.05 : 1);
      hit = Math.max(0, hit - dt * 6);
      body.position.y = 0.12 + Math.sin(t * 1.7) * 0.05;
      body.rotation.z = Math.sin(t * 0.9) * 0.05;
      head.rotation.z = Math.sin(t * 2.3) * 0.12 + (Math.sin(t * 7.1) > 0.97 ? 0.35 : 0);
      strands.forEach((m, i) => { m.rotation.x = Math.sin(t * 2 + i) * 0.09; m.rotation.z = Math.cos(t * 1.6 + i * 2) * 0.09; });
      const reach = -0.55 - mood.windup * 1.9;
      armL.rotation.x = approach(armL.rotation.x, reach + Math.sin(t * 1.9) * 0.08, dt * 12);
      armR.rotation.x = approach(armR.rotation.x, reach - Math.sin(t * 1.9) * 0.08, dt * 12);
      robe.emissive.setHex(mood.angry ? 0x4a120c : 0x1d3430).lerp(new THREE.Color(0xffffff), hit * 0.32);
      for (const m of mats) m.opacity = presence * (m === robe ? 0.86 : 1);
      eyes.forEach((e) => { e.visible = presence > 0.6; e.scale.setScalar(1 + mood.windup); });
      floorMat.opacity = 0.72 * presence;
      standMat.opacity = 0.5 * presence;
      shades.forEach((s, i) => {
        const on = i < Math.round(want * SHADOWS);
        s.holder.visible = on;
        if (!on) return;
        // Mỗi bóng lệch nhịp với chủ.
        s.holder.rotation.y = s.base + Math.sin(t * (0.5 + (i % 5) * 0.17) + i) * 0.3;
        s.flat.scale.y = -(1 + Math.sin(t * 1.3 + i * 1.7) * 0.28 + mood.windup * 0.4);
        if (s.stand) s.stand.position.y = Math.sin(t * 1.1 + i) * 0.05;
      });
    },
    dispose: () => disposeTree(object),
  };
}
