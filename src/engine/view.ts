import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import type { Quality } from '../core/settings';
import type { Box } from './collision';
import { cutPlanes, updateCut } from './cutaway';

const MOOD = {
  uniforms: {
    tDiffuse: { value: null }, uTime: { value: 0 }, uMad: { value: 0 }, uEye: { value: 0 },
    uHurt: { value: 0 }, uFlash: { value: 0 }, uFade: { value: 0 }, uWarm: { value: 0 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `
    varying vec2 vUv; uniform sampler2D tDiffuse;
    uniform float uTime,uMad,uEye,uHurt,uFlash,uFade,uWarm;
    float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){
      vec2 c=vUv-0.5; float r=dot(c,c); vec2 uv=vUv;
      uv+=uMad*0.012*vec2(sin(vUv.y*17.0+uTime*2.1),cos(vUv.x*14.0+uTime*1.7));
      uv+=c*r*uMad*0.22*sin(uTime*0.9);
      vec2 ab=c*(0.0012+uMad*0.012+uHurt*0.012);
      vec3 col=vec3(texture2D(tDiffuse,uv+ab).r,texture2D(tDiffuse,uv).g,texture2D(tDiffuse,uv-ab).b);
      float l=dot(col,vec3(0.3,0.59,0.11));
      vec3 eye=l*vec3(0.36,1.0,0.9)+vec3(0.0,0.014,0.016);
      col=mix(col,mix(eye,col,0.22),uEye);
      col=mix(col,vec3(l)*vec3(0.85,0.92,0.95),uMad*0.45);
      col*=mix(vec3(1.0),vec3(1.12,1.0,0.84),uWarm);
      // Bóng giả lướt qua rìa màn hình khi tâm trí thấp
      float sx=0.5+0.52*sign(sin(uTime*0.31)); float d=abs(vUv.x-sx-0.03*sin(uTime*1.3));
      float ghost=smoothstep(0.13,0.02,d)*smoothstep(0.0,0.3,vUv.y)*smoothstep(0.86,0.5,vUv.y);
      col*=1.0-ghost*uMad*0.85*step(0.55,sin(uTime*0.62));
      col*=1.0-smoothstep(0.12,0.62-uMad*0.2,r)*(0.72+uMad*0.25);
      col=mix(col,vec3(0.45,0.02,0.0),uHurt*smoothstep(0.05,0.45,r)*0.85);
      col+=(hash(vUv+fract(uTime))-0.5)*(0.012+uMad*0.05);
      col+=uFlash*vec3(1.0,0.93,0.75);
      gl_FragColor=vec4(max(col,0.0)*(1.0-uFade),1.0);
    }`,
};

export class View {
  readonly camera = new THREE.PerspectiveCamera(58, 1, 0.08, 60);
  readonly renderer: THREE.WebGLRenderer;
  reduceFlash = false;
  mad = 0;
  eye = 0;
  warm = 0;
  fadeTo = 0;
  /** Phòng đang đấu: tường chắn giữa camera và phòng bị cắt khỏi hình. */
  room: Box | null = null;
  private cut = cutPlanes();
  private fade = 1;
  private hurt = 0;
  private flash = 0;
  private composer: EffectComposer | null = null;
  private renderPass: RenderPass | null = null;
  private mood: ShaderPass | null = null;
  private scene: THREE.Scene | null = null;

  constructor(private root: HTMLElement, public quality: Quality) {
    this.renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.5;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.info.autoReset = false;
    this.renderer.clippingPlanes = this.cut;
    this.root.prepend(this.renderer.domElement);
    addEventListener('resize', () => this.resize());
    this.build();
  }

  setQuality(q: Quality): void { if (q !== this.quality) { this.quality = q; this.build(); } }

  private build(): void {
    const high = this.quality === 'cao';
    this.composer?.dispose();
    this.renderer.shadowMap.enabled = high;
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: high ? 4 : 0 });
    this.composer = new EffectComposer(this.renderer, target);
    this.renderPass = new RenderPass(this.scene ?? new THREE.Scene(), this.camera);
    this.composer.addPass(this.renderPass);
    if (high) this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.6, 0.72));
    this.mood = new ShaderPass(MOOD);
    this.composer.addPass(this.mood);
    this.composer.addPass(new OutputPass());
    this.resize();
  }

  resize(): void {
    const w = Math.max(1, innerWidth);
    const h = Math.max(1, innerHeight);
    const ratio = Math.min(devicePixelRatio || 1, this.quality === 'cao' ? 1.5 : 1) * (this.quality === 'cao' ? 1 : 0.85);
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h);
    this.composer!.setPixelRatio(ratio);
    this.composer!.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  setScene(s: THREE.Scene): void { this.scene = s; this.renderPass!.scene = s; }
  hurtPulse(v = 1): void { this.hurt = Math.max(this.hurt, v); }
  flashPulse(v = 0.5): void { if (!this.reduceFlash) this.flash = Math.max(this.flash, v); }
  blackNow(): void { this.fade = 1; }

  update(dt: number): void {
    this.hurt = Math.max(0, this.hurt - dt * 1.8);
    this.flash = Math.max(0, this.flash - dt * 2.6);
    this.fade += Math.sign(this.fadeTo - this.fade) * Math.min(Math.abs(this.fadeTo - this.fade), dt * 1.6);
    const u = this.mood!.uniforms as typeof MOOD.uniforms;
    const ease = (x: { value: number }, to: number) => { x.value += (to - x.value) * Math.min(1, dt * 5); };
    u.uTime.value += dt;
    ease(u.uMad, this.mad);
    ease(u.uEye, this.eye);
    ease(u.uWarm, this.warm);
    u.uHurt.value = this.hurt;
    u.uFlash.value = this.flash;
    u.uFade.value = this.fade;
  }

  render(): void {
    if (!this.scene) return;
    this.renderer.info.reset();
    updateCut(this.cut, this.camera.position, this.room);
    this.composer!.render();
  }
}
