import { SCARY, THEMES, type SfxName, type ThemeEvent, type ThemeName } from './themes';

interface Graph {
  ctx: AudioContext; master: GainNode; dry: GainNode; wet: GainNode; music: GainNode; noise: AudioBuffer;
}
interface Running { gain: GainNode; filter: BiquadFilterNode; nodes: AudioScheduledSourceNode[]; timers: Set<number> }

/** Toàn bộ âm thanh tổng hợp bằng Web Audio. Không có AudioContext thì mọi lệnh là không làm gì. */
export class AudioEngine {
  private g: Graph | null = null;
  private theme: ThemeName = 'im-lang';
  private running: Running | null = null;
  private volume = 0.8;
  private tension = 0;
  private paused = false;
  private scare = 1;

  async unlock(): Promise<void> {
    if (this.g) { if (this.g.ctx.state === 'suspended') await this.g.ctx.resume(); return; }
    const Ctor = (globalThis as { AudioContext?: typeof AudioContext }).AudioContext;
    if (!Ctor) return;
    try {
      const ctx = new Ctor();
      const master = ctx.createGain();
      master.gain.value = this.volume;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 8;
      master.connect(comp).connect(ctx.destination);
      const dry = ctx.createGain();
      dry.connect(master);
      const wet = ctx.createGain();
      wet.gain.value = 0.55;
      const conv = ctx.createConvolver();
      conv.buffer = this.impulse(ctx);
      wet.connect(conv).connect(master);
      const music = ctx.createGain();
      music.connect(dry);
      music.connect(wet);
      const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.g = { ctx, master, dry, wet, music, noise };
      const t = this.theme;
      this.theme = 'im-lang';
      this.setTheme(t);
      if (ctx.state === 'suspended') await ctx.resume();
    } catch { this.g = null; }
  }

  setVolume(v: number): void {
    this.volume = v;
    if (this.g) this.g.master.gain.setTargetAtTime(v, this.g.ctx.currentTime, 0.05);
  }
  setReduceScare(on: boolean): void { this.scare = on ? 0.5 : 1; }
  setPaused(p: boolean): void {
    if (p === this.paused) return;
    this.paused = p;
    if (this.g) this.g.music.gain.setTargetAtTime(p ? 0.15 : 1, this.g.ctx.currentTime, 0.3);
  }
  setTension(v: number): void {
    this.tension = v;
    if (!this.g || !this.running) return;
    const base = THEMES[this.theme].cutoff;
    this.running.filter.frequency.setTargetAtTime(base * (1 + v * 2.2), this.g.ctx.currentTime, 0.4);
  }

  setTheme(name: ThemeName): void {
    if (name === this.theme) return;
    this.theme = name;
    if (!this.g) return;
    this.stopTheme();
    const def = THEMES[name];
    if (!def.notes.length) return;
    const { ctx, music, noise } = this.g;
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + 2);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = def.cutoff;
    gain.connect(music);
    filter.connect(gain);
    const nodes: AudioScheduledSourceNode[] = [];
    def.notes.forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = def.type;
      o.frequency.value = f;
      o.detune.value = i * 5 - 5;
      const v = ctx.createGain();
      v.gain.value = def.drone;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07 + i * 0.045;
      const depth = ctx.createGain();
      depth.gain.value = def.drone * 0.6;
      lfo.connect(depth).connect(v.gain);
      o.connect(v).connect(filter);
      o.start();
      lfo.start();
      nodes.push(o, lfo);
    });
    const w = ctx.createBufferSource();
    w.buffer = noise;
    w.loop = true;
    const wf = ctx.createBiquadFilter();
    wf.type = 'bandpass';
    wf.frequency.value = 420;
    wf.Q.value = 1.4;
    const wg = ctx.createGain();
    wg.gain.value = def.wind;
    w.connect(wf).connect(wg).connect(gain);
    w.start();
    nodes.push(w);
    const timers = new Set<number>();
    this.running = { gain, filter, nodes, timers };
    for (const [ev, every] of def.events) this.schedule(timers, ev, every);
  }

  sfx(name: SfxName, pan = 0): void {
    if (!this.g) return;
    const k = SCARY.has(name) ? this.scare : 1;
    const n = (dur: number, f0: number, f1: number, q: number, v: number, type: BiquadFilterType = 'bandpass', at = 0) =>
      this.noise(dur, f0, f1, q, v * k, pan, type, at);
    const t = (f0: number, f1: number, dur: number, v: number, type: OscillatorType = 'sine', at = 0, vib = 0) =>
      this.tone(f0, f1, dur, v * k, pan, type, at, vib);
    switch (name) {
      case 'buoc-chan': n(0.07, 260, 120, 1, 0.16, 'lowpass'); break;
      case 'danh': n(0.16, 900, 2600, 1.5, 0.25); break;
      case 'trung-dich': n(0.12, 1400, 300, 1, 0.35); t(190, 80, 0.16, 0.25, 'triangle'); break;
      case 'bua': n(0.5, 600, 4200, 0.8, 0.3); t(520, 1040, 0.35, 0.09, 'triangle'); break;
      case 'nep': for (let i = 0; i < 7; i++) n(0.03, 3500 + i * 300, 3000, 4, 0.22, 'bandpass', i * 0.025); break;
      case 'nen': n(0.45, 300, 1100, 0.7, 0.32); break;
      case 'trung-don': t(120, 42, 0.35, 0.55, 'sine'); n(0.2, 700, 150, 0.8, 0.4, 'lowpass'); break;
      case 'bao-vuot': n(0.55, 1800, 6500, 7, 0.45); break;
      case 'bao-keo': t(95, 48, 0.95, 0.4, 'sawtooth', 0, 9); n(0.9, 200, 90, 1, 0.35, 'lowpass'); break;
      case 'bao-khoc': t(620, 940, 0.6, 0.17, 'sine', 0, 6); t(930, 430, 0.75, 0.17, 'sine', 0.5, 7); break;
      case 'goi-sau-lung': for (let i = 0; i < 3; i++) n(0.26, 1500 + i * 500, 2200, 5, 0.4, 'bandpass', i * 0.24); break;
      case 'manh-moi': t(440, 440, 0.5, 0.12, 'triangle'); t(659, 659, 0.8, 0.1, 'triangle', 0.14); break;
      case 'khoa-bong': t(330, 330, 1.4, 0.2, 'triangle'); t(831, 829, 1.6, 0.07, 'sine'); n(0.25, 4000, 900, 1, 0.3); break;
      case 'thoat-bong': n(0.7, 2400, 300, 2, 0.32); break;
      case 'thu-phuc': [196, 294, 392, 587].forEach((f, i) => t(f, f, 3, 0.13, 'triangle', 1 + i * 0.16)); n(0.9, 5000, 120, 1, 0.4); break;
      case 'hien-hinh': t(58, 233, 1.3, 0.35, 'sawtooth', 0, 13); n(1.3, 300, 5200, 2, 0.5); break;
      case 'bi-lo': t(392, 740, 0.3, 0.2, 'square'); t(740, 700, 0.5, 0.12, 'sawtooth', 0.28, 8); break;
      case 'nhai': for (let i = 0; i < 5; i++) n(0.08, 700 + (i % 2) * 500, 240, 2, 0.4, 'bandpass', i * 0.13); t(66, 40, 0.8, 0.3, 'sawtooth', 0, 11); break;
      case 'xi-ran': n(0.9, 5200, 7600, 1.2, 0.3); break;
      case 'ga-gay': t(520, 760, 0.16, 0.16, 'sawtooth'); t(760, 900, 0.2, 0.16, 'sawtooth', 0.2); t(980, 620, 0.75, 0.18, 'sawtooth', 0.42, 9); break;
      case 'ga-mo': n(0.05, 2400, 1400, 3, 0.3); t(300, 180, 0.06, 0.12, 'triangle'); break;
      case 'meo': t(620, 980, 0.28, 0.14, 'sawtooth', 0, 5); t(980, 480, 0.55, 0.14, 'sawtooth', 0.26, 6); break;
      case 'can-luoi': n(0.08, 900, 300, 2, 0.45, 'lowpass'); t(210, 520, 0.35, 0.2, 'triangle', 0.05); break;
      case 'qua-keu': for (let i = 0; i < 2; i++) { t(760, 520, 0.24, 0.13, 'sawtooth', i * 0.32, 38); n(0.22, 1700, 1100, 3, 0.22, 'bandpass', i * 0.32); } break;
      case 'tre-khoc': for (let i = 0; i < 3; i++) t(430, 610 - i * 40, 0.34, 0.15, 'sawtooth', i * 0.42, 8); break;
      case 'guong': t(1180, 1176, 1.5, 0.12, 'sine'); t(1770, 1762, 1.1, 0.07, 'sine', 0.02); n(0.12, 5200, 3000, 2, 0.2); break;
      case 'cho-sua': for (let i = 0; i < 3; i++) { t(330, 150, 0.13, 0.32, 'sawtooth', i * 0.24); n(0.11, 900, 420, 1.4, 0.3, 'bandpass', i * 0.24); } break;
      case 'cuoi-lanh': for (let i = 0; i < 6; i++) t(760 - i * 34, 640 - i * 34, 0.11, 0.1, 'triangle', i * 0.15, 6); break;
      case 'gio-am': n(1.2, 260, 1500, 1.4, 0.45); t(98, 62, 1.1, 0.16, 'sine', 0, 5); break;
      case 'dao-ngan': t(880, 860, 1.8, 0.14, 'sine', 0, 5); t(1320, 1290, 1.5, 0.08, 'sine', 0.05, 7); t(74, 58, 1.4, 0.3, 'sawtooth', 0, 6); break;
      case 'chem': n(0.28, 3200, 500, 2.5, 0.5); t(1500, 900, 0.22, 0.08, 'triangle'); t(90, 40, 0.3, 0.4, 'sine', 0.12); break;
      case 'ken-cuoi': [494, 587, 659, 587, 494].forEach((f, i) => t(f, f * 1.03, 0.26, 0.11, 'sawtooth', i * 0.2, 7)); break;
      case 'giay': for (let i = 0; i < 4; i++) n(0.09, 3800 - i * 500, 2200, 1.5, 0.35, 'bandpass', i * 0.06); break;
      case 'dau-lan': for (let i = 0; i < 4; i++) t(170 - i * 18, 70, 0.12, 0.35 - i * 0.07, 'sine', i * 0.16); n(0.15, 900, 200, 1, 0.3, 'lowpass'); break;
      case 'gach-roi': for (let i = 0; i < 5; i++) n(0.1, 1900 - i * 220, 500, 1.6, 0.42 - i * 0.05, 'bandpass', i * 0.05); t(110, 44, 0.3, 0.5, 'sine'); break;
      case 'nho-dinh': t(210, 660, 0.45, 0.15, 'sawtooth', 0, 24); n(0.4, 2600, 5200, 6, 0.3); t(1400, 1380, 0.6, 0.08, 'sine', 0.4); break;
      case 'rot-nuoc': for (let i = 0; i < 6; i++) t(420 + (i * 137) % 260, 900 + (i * 91) % 300, 0.09, 0.1, 'sine', i * 0.075); n(0.6, 1500, 700, 0.9, 0.22); break;
      case 'song-nuoc': n(0.9, 300, 1300, 0.7, 0.6, 'lowpass'); n(0.7, 2200, 700, 0.8, 0.3, 'bandpass', 0.15); t(70, 42, 0.6, 0.3, 'sine'); break;
      case 'da-tran': t(88, 40, 0.5, 0.6, 'sine'); n(0.35, 420, 130, 1, 0.5, 'lowpass'); t(262, 260, 1.5, 0.12, 'triangle', 0.1); break;
      case 'muoi': for (let i = 0; i < 9; i++) n(0.04, 5200 - i * 180, 4200, 3, 0.18, 'bandpass', i * 0.018); n(0.9, 6800, 3800, 1.4, 0.24, 'bandpass', 0.12); break;
      case 'bip-ngan': t(1180, 1176, 0.16, 0.16, 'square'); break;
      case 'bip-dai': t(1180, 1172, 0.64, 0.16, 'square'); break;
      case 'go-cua': t(150, 70, 0.16, 0.7, 'sine'); n(0.06, 1100, 420, 1.6, 0.6); break;
      case 'go-cua-dai': t(120, 48, 0.6, 0.75, 'sine'); n(0.5, 700, 220, 1.2, 0.5); break;
      case 'chuong-may': for (let i = 0; i < 6; i++) t(i % 2 ? 1320 : 1050, i % 2 ? 1316 : 1046, 0.08, 0.13, 'square', i * 0.09); n(0.5, 2400, 1200, 2, 0.18, 'bandpass', 0.1); break;
      case 'radio': n(1.1, 1900, 2600, 0.8, 0.35); t(210, 150, 1.0, 0.14, 'sawtooth', 0.1, 9); break;
      case 'da-cang': for (let i = 0; i < 5; i++) t(130 + i * 26, 150 + i * 32, 0.1, 0.16, 'sawtooth', i * 0.07); break;
      case 'da-rach': n(0.42, 2600, 700, 1.4, 0.65); t(420, 90, 0.35, 0.2, 'sawtooth'); break;
      case 'coi-sat': t(2750, 3050, 0.22, 0.14, 'sine', 0, 28); t(3050, 2650, 0.75, 0.14, 'sine', 0.2, 28); break;
      case 'gu': t(78, 62, 0.7, 0.4, 'sawtooth', 0, 27); n(0.6, 320, 200, 1.5, 0.3, 'lowpass'); break;
      case 'cho-kieu': t(880, 420, 0.3, 0.2, 'sawtooth'); t(760, 380, 0.26, 0.15, 'sawtooth', 0.24); break;
      case 'mo-long': n(0.05, 3200, 2400, 5, 0.5); t(640, 480, 0.5, 0.1, 'sawtooth', 0.06, 17); n(0.12, 1800, 700, 2, 0.5, 'bandpass', 0.5); break;
      case 'chup-anh': n(0.03, 4200, 3000, 4, 0.5); n(0.05, 2600, 1500, 4, 0.35, 'bandpass', 0.07); t(2400, 5200, 0.7, 0.05, 'sine', 0.15); break;
      case 'toc-sot': for (let i = 0; i < 6; i++) n(0.16, 3600 - i * 260, 2200, 2.4, 0.26, 'bandpass', i * 0.09); break;
      case 'cat-toc': n(0.05, 5600, 4200, 5, 0.5); n(0.09, 3800, 5200, 4, 0.45, 'bandpass', 0.07); break;
      case 'bat-up': t(1650, 1610, 0.28, 0.16, 'triangle'); t(2740, 2700, 0.2, 0.08, 'sine'); n(0.05, 900, 420, 1.6, 0.5); break;
      case 'bat-truot': n(0.26, 1500, 2700, 2.6, 0.24); t(1720, 1700, 0.07, 0.05, 'triangle', 0.24); break;
      case 'xuc-xac': [0, 0.09, 0.16, 0.21, 0.25].forEach((d, i) => { t(980 - i * 60, 700, 0.045, 0.2, 'triangle', d); n(0.02, 3000, 2000, 4, 0.3, 'bandpass', d); }); break;
      case 'tien-keu': for (let i = 0; i < 5; i++) t(2300 + (i % 3) * 420, 2280 + (i % 3) * 420, 0.22, 0.07, 'sine', i * 0.055); break;
      case 'day-cau': t(210, 420, 0.35, 0.13, 'sawtooth', 0, 20); break;
      case 'day-dut': t(900, 120, 0.22, 0.3, 'sawtooth'); n(0.12, 3400, 900, 1.6, 0.6); break;
      case 'ca-quay': for (let i = 0; i < 4; i++) { n(0.09, 700, 260, 1.2, 0.55, 'lowpass', i * 0.13); t(120, 64, 0.09, 0.3, 'sine', i * 0.13); } break;
      case 'xeo-thit': n(0.32, 5200, 2600, 1.4, 0.45); n(0.07, 900, 500, 2, 0.4); break;
      case 'thit-khep': for (let i = 0; i < 4; i++) n(0.12, 420 + i * 90, 260, 3, 0.4, 'lowpass', i * 0.09); t(120, 190, 0.4, 0.12, 'sine'); break;
      case 'tim-dap': t(78, 44, 0.16, 0.5, 'sine'); t(70, 40, 0.18, 0.4, 'sine', 0.2); break;
      case 'than-hong': n(0.5, 600, 1900, 0.8, 0.3); for (let i = 0; i < 4; i++) n(0.025, 3000 - i * 300, 1500, 3, 0.25, 'bandpass', 0.08 + i * 0.1); break;
      case 'hat-ru': [392, 349, 311, 349].forEach((f, i) => t(f, f * 0.985, 0.42, 0.1, 'sine', i * 0.3, 7)); break;
      case 'giay-go': t(260, 120, 0.05, 0.35, 'triangle'); n(0.03, 1400, 700, 2, 0.35); t(240, 110, 0.05, 0.28, 'triangle', 0.13); break;
      case 'keo-cat': n(0.05, 5200, 3800, 6, 0.5); n(0.06, 4200, 6200, 6, 0.5, 'bandpass', 0.06); n(0.12, 1500, 700, 1.5, 0.35, 'bandpass', 0.09); break;
      case 'da-nut': t(110, 50, 0.16, 0.45, 'triangle'); for (let i = 0; i < 4; i++) n(0.04, 2300 - i * 350, 900, 2, 0.45, 'bandpass', i * 0.045); break;
      case 'vet-keu': [0, 0.17, 0.3].forEach((d) => { t(1500, 2300, 0.07, 0.16, 'sawtooth', d, 30); n(0.06, 3200, 2400, 6, 0.3, 'bandpass', d); }); break;
      case 'nem-toi': n(0.08, 1800, 800, 1.5, 0.4); for (let i = 0; i < 3; i++) n(0.03, 2600, 1500, 3, 0.3, 'bandpass', 0.12 + i * 0.06); break;
      case 'day-ken': t(150, 210, 0.22, 0.12, 'sawtooth', 0, 14); n(0.1, 700, 1100, 4, 0.2); break;
      case 'nuoc-xoay': n(1.4, 300, 1700, 1.1, 0.5, 'lowpass'); t(52, 96, 1.3, 0.26, 'sine'); break;
      case 'bit-da': t(130, 46, 0.2, 0.5, 'triangle'); n(0.22, 1300, 300, 1.4, 0.45, 'lowpass'); break;
      case 'sung-gay': n(0.07, 3600, 1200, 2, 0.6); t(220, 70, 0.22, 0.4, 'sawtooth'); n(0.3, 700, 200, 1.2, 0.35, 'lowpass', 0.07); break;
      case 'but-muc': n(0.45, 900, 1500, 3, 0.22); break;
      case 'muc-nhoe': n(0.2, 1500, 400, 1.5, 0.4, 'lowpass'); t(190, 95, 0.25, 0.18, 'sine'); break;
      case 'cua-quan': for (let i = 0; i < 3; i++) t(105 - i * 6, 52, 0.12, 0.42, 'triangle', i * 0.19); n(0.5, 500, 260, 2, 0.2, 'lowpass'); break;
      case 'nap-quan': n(0.7, 340, 720, 5, 0.35); t(88, 62, 0.7, 0.2, 'sawtooth', 0, 9); break;
      case 'may-xam': t(118, 122, 0.8, 0.09, 'sawtooth', 0, 40); t(236, 240, 0.8, 0.04, 'square', 0, 40); break;
      case 'mong-xa': for (let i = 0; i < 5; i++) n(0.035, 2700 - i * 120, 1500, 4, 0.32, 'bandpass', i * 0.085); break;
      case 'meo-gao': t(420, 880, 0.35, 0.22, 'sawtooth', 0, 22); t(860, 330, 0.6, 0.24, 'sawtooth', 0.33, 26); n(0.7, 1700, 900, 3, 0.16, 'bandpass', 0.2); break;
      case 'tat-nuoc': n(0.28, 900, 3200, 0.9, 0.5); for (let i = 0; i < 4; i++) t(900 - i * 90, 480, 0.05, 0.1, 'sine', 0.24 + i * 0.05); break;
      case 'muc-nuoc': n(0.2, 500, 1100, 1.5, 0.4, 'lowpass'); t(300, 620, 0.16, 0.18, 'sine', 0.08); t(360, 760, 0.12, 0.12, 'sine', 0.2); break;
      case 'doi-gao': t(1500, 520, 1, 0.3, 'sawtooth', 0, 34); t(3100, 1500, 0.9, 0.12, 'square', 0, 41); n(0.95, 2600, 700, 0.7, 0.55); break;
      case 'guong-nut': n(0.12, 5200, 2600, 3, 0.5); for (let i = 0; i < 4; i++) t(2600 + i * 420, 2300 + i * 380, 0.2, 0.09, 'triangle', i * 0.05); break;
      case 'doi-tan': for (let i = 0; i < 4; i++) t(2400 - i * 300, 900, 0.14, 0.12, 'sine', i * 0.07, 28); n(0.35, 1800, 3800, 1, 0.3); break;
      case 'canh-doi': for (let i = 0; i < 4; i++) n(0.09, 520, 210, 1.4, 0.45, 'lowpass', i * 0.13); break;
      case 'can-nen': t(74, 28, 0.55, 0.7, 'triangle'); n(0.3, 900, 120, 0.8, 0.6, 'lowpass'); t(520, 505, 0.5, 0.12, 'sine', 0.02); break;
      case 'chan-dong': t(46, 34, 0.8, 0.4, 'triangle', 0, 11); n(0.7, 200, 420, 0.8, 0.4, 'lowpass'); break;
      case 'heo-ut': for (let i = 0; i < 3; i++) t(190 + i * 25, 120, 0.12, 0.3, 'sawtooth', i * 0.17, 38); break;
      case 'lau-nap': for (let i = 0; i < 3; i++) n(0.12, 1500, 800, 2, 0.22, 'bandpass', i * 0.14); break;
      case 'keo-cat': for (const at of [0, 0.13]) { n(0.05, 5200, 3400, 4, 0.45, 'bandpass', at); t(3200, 2700, 0.06, 0.12, 'triangle', at); } break;
      case 'cao-am': n(0.55, 3400, 5200, 5, 0.3); t(660, 330, 0.7, 0.16, 'sine', 0.1, 6); break;
      case 'lau-guong': t(900, 1500, 0.16, 0.1, 'sine', 0, 18); t(1400, 1000, 0.16, 0.08, 'sine', 0.17, 18); break;
      case 'vang-roi': for (let i = 0; i < 6; i++) t(2300 + (i % 3) * 370, 2200 + (i % 3) * 360, 0.16, 0.1, 'triangle', i * 0.06); break;
      case 'vang-vo': n(0.12, 2600, 900, 1.4, 0.4); t(1300, 500, 0.1, 0.12, 'triangle'); break;
      case 'doi-no': for (let i = 0; i < 3; i++) t(130 - i * 18, 90 - i * 14, 0.28, 0.35, 'sawtooth', i * 0.16, 9); n(0.6, 500, 1400, 1, 0.3); break;
      case 'lo-chay': n(0.8, 400, 1500, 0.7, 0.5, 'lowpass'); for (let i = 0; i < 4; i++) n(0.03, 3000, 1800, 3, 0.3, 'bandpass', 0.15 + i * 0.13); break;
      case 'chau-run': for (let i = 0; i < 7; i++) t(1750, 1700, 0.05, 0.13, 'triangle', i * 0.06); break;
      case 'cui-do': for (let i = 0; i < 3; i++) t(210 - i * 30, 120, 0.09, 0.35, 'triangle', i * 0.08); break;
      case 'chuong-lop': for (let i = 0; i < 3; i++) { t(1180, 1172, 0.9, 0.24, 'sine', i * 0.42); t(2960, 2940, 0.5, 0.08, 'sine', i * 0.42); } break;
      case 'bi-lan': t(2600, 2500, 0.05, 0.22, 'sine'); for (let i = 0; i < 9; i++) t(1900 + (i % 3) * 260, 1800, 0.03, 0.12 - i * 0.008, 'sine', 0.12 + i * 0.06 * (1 - i * 0.04)); break;
      case 'xo-roi': for (const at of [0, 0.16, 0.27, 0.35]) { n(0.09, 3400, 1500, 2.5, 0.4 - at * 0.6, 'bandpass', at); t(610, 590, 0.35, 0.18 - at * 0.3, 'triangle', at, 9); } break;
      case 'xo-up': n(0.12, 1800, 500, 1.2, 0.6); t(392, 384, 1.4, 0.34, 'triangle', 0, 6); t(1046, 1030, 0.9, 0.14, 'sine', 0.02, 8); break;
      case 'xo-keo': for (let i = 0; i < 6; i++) t(780 + i * 40, 740 + i * 40, 0.05, 0.08, 'square', i * 0.11); break;
      case 'thuoc-keo': n(0.8, 2600, 3800, 5, 0.26); t(980, 1130, 0.75, 0.05, 'sawtooth', 0, 13); break;
      case 'goi-ten': for (let i = 0; i < 3; i++) t(170 - i * 14, 128, 0.3, 0.26, 'sawtooth', i * 0.42, 8); break;
      case 'chan-mau': n(0.09, 520, 190, 1.2, 0.5, 'lowpass'); t(190, 90, 0.07, 0.2, 'sine', 0.02); break;
      case 'chi-cang': t(620, 1500, 0.5, 0.16, 'sawtooth', 0, 30); n(0.4, 3000, 5200, 5, 0.18); break;
      case 'nhan-vo': t(240, 52, 0.5, 0.5, 'triangle'); n(0.4, 900, 220, 0.8, 0.6, 'lowpass'); t(720, 700, 0.8, 0.14, 'sine', 0.05, 7); break;
      case 'nap-dong': t(330, 320, 0.4, 0.2, 'triangle', 0, 5); n(0.06, 1700, 900, 2, 0.3); break;
      case 'mat-cuoi': for (let i = 0; i < 7; i++) t(560 + (i % 2) * 130 - i * 16, 470 - i * 12, 0.12, 0.26, 'sawtooth', i * 0.13, 11); break;
      case 'khuyu-goi': t(120, 48, 0.35, 0.55, 'triangle'); n(0.2, 420, 160, 1, 0.45, 'lowpass', 0.05); break;
      case 'nap-ruong': t(210, 330, 0.3, 0.12, 'sawtooth', 0, 24); n(0.1, 900, 400, 1.6, 0.25, 'bandpass', 0.22); break;
      case 'khoa-ruong': n(0.07, 700, 260, 1.4, 0.55, 'lowpass'); t(1900, 1500, 0.06, 0.2, 'square', 0.12); t(1300, 1250, 0.2, 0.14, 'triangle', 0.15); break;
      case 'nhay-ruong': t(180, 460, 0.28, 0.24, 'sine'); n(0.14, 640, 240, 1, 0.45, 'lowpass', 0.6); break;
      case 'up-mat': t(150, 34, 0.7, 0.7, 'triangle'); n(0.35, 1500, 260, 0.7, 0.65); for (let i = 0; i < 6; i++) t(1700 + i * 160, 1200, 0.1, 0.08, 'triangle', 0.1 + i * 0.05); break;
      case 'nem-dua': n(0.3, 800, 260, 0.8, 0.6, 'lowpass'); for (let i = 0; i < 4; i++) n(0.05, 1500, 700, 2, 0.25, 'bandpass', 0.08 + i * 0.06); break;
      case 'gai-ngua-dua': for (let i = 0; i < 4; i++) n(0.06, 2400, 3300, 2.6, 0.32, 'bandpass', i * 0.08); break;
      case 'rua-ngai': n(0.4, 700, 2200, 0.8, 0.45); for (let i = 0; i < 4; i++) t(760 - i * 70, 420, 0.07, 0.1, 'sine', 0.15 + i * 0.08); break;
      case 're-len': n(0.35, 260, 520, 1, 0.5, 'lowpass'); for (let i = 0; i < 3; i++) t(120 + i * 30, 90, 0.08, 0.25, 'sawtooth', i * 0.1); break;
      case 'dua-khoc': t(880, 560, 0.7, 0.26, 'sawtooth', 0, 12); t(1180, 700, 0.6, 0.12, 'triangle', 0.08, 15); break;
      case 'cho-vo': n(0.25, 380, 900, 0.9, 0.5, 'lowpass'); t(92, 60, 0.3, 0.45, 'sawtooth', 0, 26); break;
      case 'liem-gat': n(0.22, 1800, 5400, 2.2, 0.45); t(2400, 3100, 0.2, 0.07, 'triangle', 0.04); break;
      case 'gio-hon': n(1.5, 260, 1500, 0.9, 0.55); t(190, 330, 1.3, 0.12, 'sawtooth', 0.05, 7); t(480, 300, 1.1, 0.07, 'sine', 0.25, 5); break;
      case 'ga-xu': for (let i = 0; i < 5; i++) n(0.045, 1300, 2300, 1.8, 0.3, 'bandpass', i * 0.05); t(620, 880, 0.18, 0.2, 'sawtooth', 0.12, 28); break;
      case 'o-bung': n(0.1, 700, 1900, 1, 0.5); n(0.16, 380, 220, 0.9, 0.4, 'lowpass', 0.08); break;
      case 'tien-giay': for (let i = 0; i < 8; i++) n(0.05, 2700 + (i % 3) * 700, 3600, 2.6, 0.2, 'bandpass', i * 0.06); break;
      case 'xich-le': for (let i = 0; i < 9; i++) t(1500 + (i * 7) % 5 * 260, 1300, 0.05, 0.11, 'triangle', i * 0.07); n(0.6, 1800, 1200, 2, 0.18); break;
      case 'chi-dut': t(1900, 420, 0.16, 0.25, 'triangle'); n(0.2, 2600, 800, 1.4, 0.25, 'bandpass', 0.05); break;
      case 'vach-bun': n(0.9, 160, 420, 0.9, 0.75, 'lowpass'); for (let i = 0; i < 5; i++) t(120 + i * 14, 70, 0.14, 0.2, 'sine', i * 0.14); break;
      case 'bun-vo': n(0.4, 1100, 200, 0.8, 0.75, 'lowpass'); t(130, 45, 0.35, 0.5, 'triangle'); break;
      case 'da-nhac': n(0.35, 340, 620, 1.2, 0.45, 'lowpass'); t(95, 130, 0.25, 0.3, 'triangle'); break;
      case 'da-dat': t(105, 40, 0.5, 0.75, 'triangle'); n(0.25, 600, 180, 0.9, 0.55, 'lowpass'); t(660, 652, 0.9, 0.1, 'sine', 0.08, 4); break;
      case 'chach-can': n(0.14, 900, 380, 1.4, 0.5, 'lowpass'); t(300, 150, 0.12, 0.3, 'sawtooth', 0.04, 20); break;
      case 'ong-sui': for (let i = 0; i < 9; i++) t(140 + (i * 5) % 7 * 34, 300 + (i % 3) * 60, 0.09, 0.2, 'sine', i * 0.1); n(0.9, 300, 500, 1.6, 0.25, 'lowpass'); break;
      case 'cong-ket': t(210, 90, 0.22, 0.55, 'triangle'); t(1250, 1180, 0.4, 0.18, 'triangle', 0.02); n(0.3, 700, 250, 1, 0.45, 'lowpass', 0.05); break;
      case 'tro-rai': n(0.3, 3800, 5200, 1.1, 0.16); break;
      case 'vong-tro': t(523, 520, 1.2, 0.2, 'sine', 0, 4); t(784, 780, 1.1, 0.14, 'sine', 0.1, 4); n(0.6, 2400, 600, 0.8, 0.35); break;
      case 'toc-phong': n(0.3, 1200, 4200, 1.8, 0.5); t(260, 640, 0.18, 0.12, 'sawtooth'); break;
      case 'bo-da': for (let i = 0; i < 11; i++) t(2100 + (i * 3) % 5 * 300, 1500, 0.02, 0.13, 'square', i * 0.035); break;
      case 'hoa-da': n(0.7, 900, 160, 1.4, 0.6, 'lowpass'); t(150, 42, 0.6, 0.5, 'triangle'); for (let i = 0; i < 5; i++) t(800 - i * 90, 500, 0.05, 0.12, 'square', 0.05 + i * 0.07); break;
      case 'vong-lua': n(1.2, 420, 1700, 0.6, 0.5, 'lowpass'); for (let i = 0; i < 6; i++) n(0.04, 2800, 1500, 3, 0.26, 'bandpass', 0.1 + i * 0.14); break;
      case 'vai-lan': n(0.32, 230, 330, 1.3, 0.35, 'lowpass'); t(82, 74, 0.26, 0.2, 'triangle'); break;
      case 'vai-nut': t(1500, 700, 0.12, 0.35, 'triangle'); n(0.16, 3300, 1400, 1.6, 0.5); t(220, 130, 0.2, 0.3, 'triangle', 0.03); break;
      case 'co-vao': t(420, 900, 0.13, 0.25, 'sine'); n(0.07, 900, 400, 1.6, 0.35, 'lowpass', 0.1); t(1180, 1170, 0.4, 0.1, 'sine', 0.14); break;
      case 'ret-phong': for (let i = 0; i < 16; i++) n(0.018, 3600 + (i % 4) * 400, 2600, 4, 0.24, 'bandpass', i * 0.032); n(0.6, 500, 1900, 0.8, 0.5); break;
      case 'gai-bia': for (let i = 0; i < 6; i++) t(180 + i * 40, 90, 0.09, 0.22, 'sawtooth', i * 0.05); n(0.7, 300, 900, 1, 0.5); break;
      case 'bung-doi': t(90, 150, 0.35, 0.35, 'sine', 0, 9); t(140, 70, 0.4, 0.25, 'sine', 0.3, 7); break;
      case 'thoc-xuc': n(0.4, 4200, 2600, 0.9, 0.4); break;
      case 'thoc-do': n(0.7, 4800, 1600, 0.8, 0.55); t(150, 80, 0.15, 0.3, 'triangle'); break;
      case 'an-com': t(392, 390, 0.7, 0.16, 'sine', 0, 4); t(523, 521, 0.8, 0.14, 'sine', 0.12, 4); n(0.2, 1200, 600, 1.4, 0.2); break;
      case 'tay-dat': n(0.35, 240, 700, 1, 0.6, 'lowpass'); for (let i = 0; i < 4; i++) t(110 + i * 20, 60, 0.1, 0.25, 'triangle', i * 0.05); break;
      case 'quet-lua': n(0.12, 2600, 5200, 2, 0.5); n(0.12, 2600, 5200, 2, 0.45, 'bandpass', 0.18); n(0.9, 500, 1600, 0.7, 0.45, 'lowpass', 0.3); break;
      case 'xit': n(0.3, 5200, 3800, 0.8, 0.22); break;
      case 'bom-hoi': n(0.16, 700, 2200, 1.4, 0.4); t(230, 170, 0.09, 0.22, 'triangle'); break;
      case 'sau-rit': t(1500, 2100, 0.16, 0.12, 'sawtooth', 0, 40); n(0.12, 1600, 900, 2.4, 0.3); break;
      case 'sau-chet': t(1700, 300, 0.35, 0.16, 'sawtooth', 0, 30); n(0.2, 700, 200, 1, 0.5, 'lowpass', 0.1); break;
      case 'tay-go': t(82, 34, 0.5, 0.75, 'triangle'); n(0.4, 700, 160, 0.8, 0.7, 'lowpass'); for (let i = 0; i < 4; i++) n(0.03, 1800, 1000, 2, 0.3, 'bandpass', 0.1 + i * 0.06); break;
      case 'chuong-thi': t(1318, 1312, 1.1, 0.24, 'sine', 0, 5); t(2637, 2630, 0.6, 0.1, 'sine'); t(660, 658, 0.9, 0.08, 'triangle'); break;
      case 'chuong-loan': for (let i = 0; i < 5; i++) t(1250 + (i % 2) * 180, 1190, 0.14, 0.16, 'triangle', i * 0.06); break;
      case 'ngan-tu': n(0.5, 900, 420, 1.6, 0.35); t(190, 70, 0.25, 0.5, 'triangle', 0.42); t(1100, 1060, 0.3, 0.12, 'triangle', 0.44); break;
      case 'ho-xac': for (let i = 0; i < 3; i++) n(0.13, 720, 260, 1.2, 0.6, 'bandpass', i * 0.2); break;
      case 'khoi-benh': n(1.6, 240, 760, 0.8, 0.6, 'lowpass'); t(98, 84, 1.3, 0.2, 'sawtooth', 0, 6); break;
      case 'chi-keo': t(300, 900, 0.28, 0.2, 'triangle', 0, 14); n(0.2, 2200, 3400, 2, 0.25); break;
      case 'chi-tuot': n(0.22, 3000, 4600, 2, 0.24); t(880, 1040, 0.12, 0.08, 'sine'); break;
      case 'chuoi-la': n(0.55, 800, 2100, 0.8, 0.5); break;
      case 'trong-voi': t(128, 58, 0.55, 0.85, 'sine', 0, 3); t(256, 130, 0.18, 0.3, 'triangle'); n(0.08, 900, 300, 1, 0.45, 'lowpass'); break;
      case 'trong-cac': t(1150, 760, 0.06, 0.4, 'triangle'); n(0.05, 2800, 1600, 2, 0.5); break;
      case 'trong-lac': t(150, 62, 0.4, 0.6, 'sawtooth', 0, 18); t(210, 96, 0.35, 0.35, 'triangle', 0.1, 14); n(0.3, 500, 160, 1, 0.4, 'lowpass'); break;
      case 'dat-no': t(70, 30, 0.35, 0.7, 'triangle'); n(0.3, 460, 120, 0.8, 0.65, 'lowpass'); break;
      case 'dau-bay': n(0.9, 420, 1500, 1.2, 0.4); t(620, 410, 0.8, 0.13, 'sine', 0, 11); n(0.25, 300, 180, 1, 0.35, 'lowpass', 0.4); break;
      case 'vuong-gai': n(0.25, 2400, 900, 1.6, 0.55); t(900, 300, 0.5, 0.22, 'sawtooth', 0.04, 26); for (let i = 0; i < 4; i++) n(0.03, 3000, 1800, 2, 0.35, 'bandpass', 0.05 + i * 0.05); break;
      case 'heo-rong': t(420, 980, 0.3, 0.3, 'sawtooth', 0, 34); t(980, 360, 0.55, 0.28, 'sawtooth', 0.28, 30); n(0.7, 900, 1800, 1, 0.4); break;
      case 'heo-tho': for (let i = 0; i < 3; i++) { t(92, 66, 0.14, 0.32, 'sawtooth', i * 0.24, 20); n(0.13, 340, 220, 1.2, 0.45, 'lowpass', i * 0.24); }; break;
      case 'mo-cua': n(0.6, 500, 1300, 2.4, 0.25); t(260, 330, 0.5, 0.1, 'sawtooth', 0, 16); t(120, 70, 0.14, 0.4, 'triangle', 0.5); break;
      case 'banh-xe': for (let i = 0; i < 3; i++) t(1500 + i * 120, 1900, 0.13, 0.13, 'sine', i * 0.2, 9); n(0.6, 700, 420, 1.2, 0.3, 'lowpass'); break;
      case 'cho-gu': t(96, 74, 0.7, 0.4, 'sawtooth', 0, 24); n(0.7, 420, 260, 1.4, 0.45, 'lowpass'); t(300, 180, 0.16, 0.28, 'sawtooth', 0.6, 30); break;
      case 'nhua-den': t(84, 46, 0.7, 0.55, 'sine', 0, 6); for (let i = 0; i < 4; i++) t(150 + i * 34, 60, 0.12, 0.26, 'sine', 0.1 + i * 0.16); n(0.8, 300, 120, 1, 0.45, 'lowpass'); break;
      case 'cuong-nhay': t(88, 40, 0.2, 0.75, 'sine'); n(0.12, 380, 140, 0.9, 0.55, 'lowpass'); break;
      case 'day-muc': t(330, 520, 0.4, 0.22, 'triangle', 0, 7); n(0.25, 1800, 2600, 2, 0.25); break;
      case 'dong-dinh': t(520, 210, 0.09, 0.5, 'triangle'); n(0.06, 2400, 900, 1.6, 0.6); t(130, 70, 0.16, 0.5, 'sine'); break;
      case 'hoa-no': n(0.3, 900, 2600, 1, 0.55); t(240, 90, 0.26, 0.45, 'triangle'); t(880, 1320, 0.22, 0.1, 'sine', 0.05); break;
      case 'cung-lay': n(0.9, 260, 520, 0.9, 0.4, 'lowpass'); t(98, 82, 0.8, 0.22, 'triangle', 0, 5); break;
      case 'giot-le': t(1500, 900, 0.07, 0.2, 'sine'); t(2300, 1700, 0.05, 0.1, 'sine', 0.04); break;
      case 'nin-khoc': t(420, 300, 0.5, 0.22, 'sine', 0, 7); n(0.3, 900, 1800, 2, 0.16, 'bandpass', 0.45); break;
      case 'khoc-vong': t(640, 330, 1.2, 0.22, 'sawtooth', 0, 8); t(480, 250, 1.3, 0.2, 'triangle', 0.1, 7); n(1.1, 700, 1500, 1.5, 0.22); break;
      case 'mui-kim': t(1760, 2340, 0.09, 0.2, 'triangle'); t(2640, 2640, 0.22, 0.1, 'sine', 0.06); break;
      case 'than-chay': n(0.7, 600, 2600, 0.9, 0.55); t(180, 70, 0.4, 0.3, 'sawtooth'); break;
      case 'toc-bay': t(980, 1480, 0.5, 0.14, 'sine', 0, 14); n(0.4, 3800, 5600, 4, 0.16); break;
      case 'mat-mo': t(240, 520, 0.16, 0.28, 'triangle'); n(0.08, 2200, 3200, 3, 0.25); break;
      case 'mat-nham': n(0.1, 1400, 500, 1.4, 0.5); t(500, 200, 0.14, 0.3, 'triangle'); break;
      case 'duoi-quat': n(0.3, 1900, 300, 0.9, 0.6); t(95, 42, 0.3, 0.7, 'sine', 0.08); break;
      case 'cao-cong': t(310, 190, 0.1, 0.6, 'triangle'); t(900, 520, 0.28, 0.24, 'sawtooth', 0.08, 20); t(760, 430, 0.3, 0.2, 'sawtooth', 0.16, 22); break;
      case 'bun-sui': for (let i = 0; i < 5; i++) t(90 + i * 22, 190 + i * 30, 0.11, 0.34, 'sine', i * 0.07); n(0.4, 420, 200, 0.9, 0.4, 'lowpass'); break;
      case 'bun-nem': n(0.18, 700, 220, 0.9, 0.8, 'lowpass'); t(130, 60, 0.18, 0.5, 'sine'); n(0.3, 1500, 800, 1.4, 0.2, 'bandpass', 0.06); break;
      case 'cung-bat': t(310, 150, 0.3, 0.4, 'triangle', 0, 30); n(0.22, 3400, 1500, 1.8, 0.35, 'bandpass', 0.02); t(95, 50, 0.16, 0.5, 'sine', 0.22); break;
      case 'thuyen-ket': t(96, 72, 0.7, 0.26, 'sawtooth', 0, 11); t(61, 50, 0.8, 0.4, 'sine'); n(0.7, 520, 240, 0.9, 0.4, 'lowpass', 0.1); break;
      case 'tan-huong': n(0.45, 5200, 3000, 1.2, 0.24); t(660, 880, 0.35, 0.1, 'sine', 0.05); break;
      case 'bong-khi': for (let i = 0; i < 4; i++) t(320 + i * 130, 620 + i * 190, 0.1, 0.24, 'sine', i * 0.055); break;
      case 'toi-quay': for (let i = 0; i < 4; i++) { n(0.05, 1900, 900, 3, 0.5, 'bandpass', i * 0.11); t(190, 130, 0.07, 0.28, 'triangle', i * 0.11); }; break;
      case 'xich-giat': for (let i = 0; i < 7; i++) n(0.05, 2800 + (i % 3) * 700, 1500, 4, 0.42, 'bandpass', i * 0.06); t(70, 40, 0.45, 0.55, 'sine', 0.1); break;
      case 'muc-loang': n(0.9, 300, 900, 0.8, 0.45, 'lowpass'); t(140, 90, 0.7, 0.2, 'sine', 0, 7); break;
      case 'mat-mo': t(220, 660, 0.16, 0.26, 'triangle'); t(233, 700, 0.5, 0.12, 'sawtooth', 0.12, 8); break;
      case 'lua-roi': n(0.55, 2600, 1100, 1.1, 0.34); t(520, 390, 0.4, 0.1, 'sine', 0.05, 5); break;
      case 'keo-cat': n(0.07, 5200, 3400, 4, 0.5); n(0.09, 4200, 2600, 4, 0.5, 'bandpass', 0.13); t(2400, 1900, 0.12, 0.1, 'triangle', 0.13); break;
      case 'an-dap': t(64, 28, 0.5, 0.9, 'sine'); n(0.35, 700, 160, 0.8, 0.8, 'lowpass'); n(0.5, 1900, 900, 1.2, 0.2, 'bandpass', 0.1); break;
      case 'an-nut': n(0.12, 3600, 1200, 1.4, 0.6); t(240, 110, 0.25, 0.4, 'triangle', 0.02); n(0.3, 1700, 700, 1.3, 0.3, 'bandpass', 0.1); break;
      case 'rot-ruou': for (let i = 0; i < 6; i++) t(360 + i * 46, 430 + i * 50, 0.08, 0.17, 'sine', i * 0.06); n(0.4, 1500, 2300, 1.6, 0.16); break;
      case 'to-chay': n(0.35, 1400, 3200, 1.1, 0.34); t(880, 1320, 0.2, 0.14, 'sine', 0.2); break;
      case 'go-cua': t(165, 92, 0.09, 0.75, 'sine'); n(0.06, 900, 400, 1, 0.55, 'lowpass'); break;
      case 'dan-bua': n(0.1, 1800, 900, 1.2, 0.5); t(523, 784, 0.45, 0.2, 'sine', 0.06); t(1046, 1046, 0.3, 0.06, 'sine', 0.1); break;
      case 've-keu': for (let i = 0; i < 9; i++) n(0.05, 4700, 5300, 9, 0.5, 'bandpass', i * 0.055); t(4300, 4700, 0.5, 0.05, 'sawtooth', 0, 40); break;
      case 've-chay': n(0.3, 1200, 3600, 1, 0.45); for (let i = 0; i < 6; i++) n(0.03, 5200, 3000, 4, 0.35, 'bandpass', 0.05 + i * 0.06); break;
      case 'gay-tro': n(0.7, 1900, 900, 2.2, 0.35); t(150, 120, 0.5, 0.18, 'sawtooth', 0, 18); break;
      case 'lua-phut': n(0.3, 700, 2200, 0.9, 0.4); t(330, 495, 0.25, 0.16, 'sine', 0.05); break;
      case 'gio-tat': n(1.0, 500, 1500, 1.6, 0.4); n(0.7, 1500, 420, 1.3, 0.3, 'bandpass', 0.5); break;
      case 'cat-ui': n(0.9, 420, 950, 0.8, 0.5, 'lowpass'); n(0.6, 2400, 1500, 1.5, 0.16, 'bandpass', 0.1); break;
      case 'dam-da': t(85, 36, 0.3, 0.8, 'sine'); n(0.25, 900, 240, 0.9, 0.6, 'lowpass'); n(0.4, 2600, 1400, 1.4, 0.2, 'bandpass', 0.08); break;
      case 'tim-dap': t(62, 40, 0.16, 0.75, 'sine'); t(54, 36, 0.2, 0.55, 'sine', 0.2); break;
      case 'axit': n(0.8, 3600, 2200, 1.8, 0.3); t(300, 180, 0.3, 0.14, 'sine', 0, 20); break;
      case 'luc-lac': for (let i = 0; i < 4; i++) { t(1870 + (i % 2) * 210, 1820, 0.2, 0.12, 'sine', i * 0.09); t(3120, 3050, 0.12, 0.05, 'sine', i * 0.09); }; break;
      case 'vo-mong': for (let i = 0; i < 9; i++) { t(92 - (i % 3) * 12, 44, 0.1, 0.45, 'sine', i * 0.075); n(0.07, 700, 300, 1, 0.3, 'lowpass', i * 0.075); }; break;
      case 'hat-sa-mac': [[440, 466], [587, 554], [523, 494], [440, 392]].forEach(([a, b], i) => t(a!, b!, 0.6, 0.18, 'sine', i * 0.34, 5)); break;
      case 'sao-sang': t(1320, 1760, 0.18, 0.16, 'sine'); t(660, 880, 0.25, 0.1, 'triangle', 0.03); break;
      case 'sao-no': n(0.5, 2800, 300, 0.8, 0.6); t(110, 40, 0.45, 0.6, 'sine'); for (let i = 0; i < 5; i++) t(1900 - i * 240, 900, 0.1, 0.1, 'sine', i * 0.05); break;
      case 'phun-soi': n(0.9, 900, 2600, 0.7, 0.6); for (let i = 0; i < 8; i++) n(0.04, 3200, 1800, 3, 0.25, 'bandpass', 0.1 + i * 0.07); break;
      case 'coc-loi': n(0.12, 6000, 1200, 0.7, 0.7); n(0.7, 400, 90, 0.8, 0.7, 'lowpass', 0.06); t(70, 30, 0.6, 0.5, 'sawtooth', 0.05); break;
      case 'dao-anh': n(0.16, 3600, 1400, 1.6, 0.5); t(2300, 1500, 0.2, 0.14, 'triangle', 0.03); t(120, 60, 0.18, 0.5, 'sine', 0.06); break;
      case 'bong-chim': n(0.8, 500, 140, 1, 0.5, 'lowpass'); t(190, 70, 0.7, 0.22, 'sine', 0, 6); break;
      case 'gieng-roi': t(620, 130, 1.0, 0.24, 'sine', 0, 5); n(0.35, 420, 130, 0.9, 0.7, 'lowpass', 0.95); t(60, 32, 0.4, 0.5, 'sine', 0.95); break;
      case 'kim-quay': for (let i = 0; i < 5; i++) { n(0.03, 4200, 2600, 4, 0.4, 'bandpass', i * 0.12); t(i % 2 ? 900 : 1200, 800, 0.03, 0.18, 'triangle', i * 0.12); }; break;
      case 'tra-gio': [523, 659, 784].forEach((f, i) => { t(f, f, 0.7, 0.2, 'sine', i * 0.16); t(f * 2.76, f * 2.76, 0.3, 0.05, 'sine', i * 0.16); }); break;
      case 'loa-re': n(0.5, 2200, 1300, 3.5, 0.35); t(100, 100, 0.5, 0.3, 'sawtooth'); t(1400, 2600, 0.3, 0.1, 'sawtooth', 0.15, 30); break;
      case 'soi-tru': t(260, 420, 0.28, 0.24, 'triangle', 0, 9); n(0.2, 1500, 2300, 3, 0.16); break;
      case 'dut-luoi': n(0.14, 2600, 700, 1.2, 0.5); t(520, 150, 0.35, 0.35, 'sawtooth', 0.03, 16); break;
      case 'keo-luoi': t(200, 620, 0.4, 0.28, 'triangle', 0, 12); n(0.3, 900, 2000, 1.4, 0.3, 'bandpass', 0.1); t(880, 880, 0.3, 0.12, 'sine', 0.35); break;
      case 'gam-da': for (let i = 0; i < 5; i++) { n(0.05, 2600 - (i % 2) * 700, 1200, 2.4, 0.4, 'bandpass', i * 0.07); t(700 - i * 40, 420, 0.04, 0.14, 'triangle', i * 0.07); } n(0.3, 500, 180, 1, 0.4, 'lowpass', 0.3); break;
      case 'chan-da': t(78, 34, 0.32, 0.85, 'sine'); n(0.2, 620, 160, 0.9, 0.65, 'lowpass'); n(0.1, 2200, 900, 1.4, 0.3, 'bandpass', 0.02); break;
      case 'da-nghien': n(0.9, 240, 420, 1.1, 0.6, 'lowpass'); t(52, 66, 0.8, 0.35, 'sawtooth', 0, 13); break;
      case 'rua-da': t(120, 62, 0.2, 0.6, 'triangle'); n(0.25, 480, 180, 1, 0.5, 'lowpass'); t(523, 659, 0.3, 0.14, 'sine', 0.15); break;
      case 'khi-keu': for (let i = 0; i < 4; i++) t(760 + i * 130, 1250 + i * 110, 0.1, 0.24, 'sawtooth', i * 0.11, 30); n(0.4, 1600, 2800, 1.5, 0.2, 'bandpass', 0.05); break;
      case 'sap-vo': n(0.12, 1500, 500, 1, 0.6); for (let i = 0; i < 4; i++) t(420 - i * 60, 210, 0.06, 0.2, 'triangle', 0.04 + i * 0.05); t(90, 45, 0.25, 0.5, 'sine'); break;
      case 'kinh-nut': n(0.05, 4200, 2600, 3, 0.4); t(2100, 1700, 0.05, 0.14, 'triangle'); break;
      case 'kinh-vo': n(0.5, 5200, 2600, 1.4, 0.5); for (let i = 0; i < 8; i++) t(2400 + ((i * 613) % 1700), 1800, 0.14, 0.11, 'sine', 0.05 + i * 0.06); break;
      case 'mau-soi': for (let i = 0; i < 8; i++) t(110 + (i % 3) * 40, 240 + (i % 3) * 50, 0.1, 0.24, 'sine', i * 0.13); n(1.1, 260, 620, 1, 0.4, 'lowpass'); break;
      case 'mau-dang': n(1.1, 420, 1300, 0.8, 0.7, 'lowpass'); t(58, 88, 0.8, 0.5, 'sine'); break;
      case 'dan-xi': n(1.1, 3200, 4200, 2.4, 0.28); n(0.12, 500, 200, 1, 0.4, 'lowpass'); break;
      case 'dan-gat': t(420, 980, 0.14, 0.3, 'triangle'); n(0.12, 1600, 3000, 1.6, 0.45); break;
      case 'luoi-cang': t(520, 760, 0.35, 0.2, 'triangle', 0, 8); n(0.2, 2600, 3600, 3, 0.25); break;
      case 'luoi-sap': n(0.35, 3200, 700, 1.4, 0.6); for (let i = 0; i < 5; i++) t(1900 - i * 220, 1500 - i * 200, 0.12, 0.12, 'triangle', i * 0.04); t(90, 45, 0.25, 0.55, 'sine', 0.06); break;
      case 'ran-khi': n(1.2, 1800, 5200, 2.2, 0.35); t(150, 90, 1, 0.2, 'sawtooth', 0, 12); break;
      case 'can-duoi': n(0.18, 1400, 400, 1.2, 0.6); t(700, 130, 0.5, 0.3, 'sawtooth', 0.05, 26); t(110, 50, 0.25, 0.5, 'sine'); break;
      case 'lat-mat': n(0.08, 1800, 900, 2, 0.4); t(300, 210, 0.1, 0.35, 'triangle', 0.03); break;
      case 'cap-mat': t(523, 523, 0.3, 0.2, 'sine'); t(784, 784, 0.4, 0.18, 'sine', 0.1); n(0.6, 900, 2600, 1, 0.3, 'bandpass', 0.05); break;
      case 'bong-vo': n(0.05, 2600, 700, 0.8, 0.8); t(300, 80, 0.12, 0.45, 'triangle'); break;
      case 'bong-khoc': n(0.05, 2600, 700, 0.8, 0.7); t(880, 320, 0.7, 0.25, 'sine', 0.05, 9); t(660, 240, 0.8, 0.18, 'triangle', 0.12, 9); break;
      case 'bong-ken': n(0.3, 1500, 2300, 9, 0.5); n(0.25, 2200, 1400, 9, 0.4, 'bandpass', 0.32); break;
      case 'chi-do': t(392, 440, 0.35, 0.16, 'sine', 0, 5); t(587, 587, 0.4, 0.1, 'sine', 0.12); break;
      case 'lan-nuoc': n(0.7, 900, 160, 0.9, 0.6, 'lowpass'); for (let i = 0; i < 4; i++) t(240 + i * 60, 420 + i * 60, 0.09, 0.16, 'sine', 0.25 + i * 0.12); break;
      case 'troi-len': n(0.35, 300, 2200, 0.9, 0.7); t(70, 150, 0.25, 0.5, 'triangle'); break;
      case 'den-xanh': t(660, 990, 0.3, 0.16, 'sine'); n(0.3, 700, 1600, 1.6, 0.2); break;
      case 'cat-re': n(0.16, 2200, 800, 1.6, 0.55); t(620, 160, 0.4, 0.26, 'sawtooth', 0.08, 22); break;
      case 'chen-cua': n(0.25, 700, 260, 1.4, 0.45); t(140, 60, 0.2, 0.7, 'triangle', 0.16); n(0.08, 1500, 600, 1.4, 0.5, 'bandpass', 0.16); break;
      case 'doi-rit': for (let i = 0; i < 6; i++) t(3400 + (i % 3) * 500, 2700, 0.07, 0.1, 'sine', i * 0.07); n(0.5, 1200, 2600, 1, 0.3); break;
      case 'cuoi-nhe': for (let i = 0; i < 4; i++) t(740 - i * 40, 620 - i * 36, 0.13, 0.1, 'sine', i * 0.17, 8); break;
      case 'gian-bo': for (let i = 0; i < 12; i++) n(0.022, 4200 + (i % 4) * 500, 3000, 4, 0.2, 'bandpass', i * 0.045); break;
      case 'gian-nat': n(0.07, 2600, 900, 1.5, 0.5); n(0.04, 4600, 2800, 3, 0.35, 'bandpass', 0.03); break;
      case 'go-vach': t(150, 88, 0.12, 0.5, 'triangle'); n(0.06, 700, 300, 2, 0.4, 'lowpass'); break;
      case 'vach-vo': t(110, 40, 0.3, 0.5, 'triangle'); n(0.45, 1500, 260, 0.8, 0.6, 'lowpass'); for (let i = 0; i < 5; i++) n(0.05, 1800 - i * 200, 900, 3, 0.25, 'bandpass', 0.15 + i * 0.08); break;
      case 'up-lo': t(2100, 1900, 0.18, 0.16, 'sine'); n(0.04, 3800, 2400, 3, 0.35); t(900, 760, 0.07, 0.2, 'triangle', 0.03); break;
      case 'rit-may': t(70, 210, 0.75, 0.32, 'sawtooth', 0, 26); t(105, 315, 0.75, 0.14, 'square', 0, 26); n(0.7, 300, 900, 1, 0.3, 'lowpass'); break;
      case 'xe-dam': t(90, 34, 0.35, 0.6, 'triangle'); n(0.4, 2400, 300, 0.7, 0.7); for (let i = 0; i < 4; i++) t(1400 + i * 330, 1300 + i * 300, 0.25, 0.08, 'triangle', 0.06 + i * 0.05); break;
      case 'coi-xe': for (const f of [392, 494]) t(f, f * 0.99, 0.7, 0.2, 'sawtooth'); break;
      case 'khoi-tan': n(0.4, 900, 3000, 0.8, 0.45); t(280, 90, 0.3, 0.16, 'sine'); break;
      case 'mich-hat': [523, 587, 659, 587, 440].forEach((f, i) => { t(f, f * 1.004, 0.42, 0.1, 'sine', i * 0.27, 5.5); t(f * 2, f * 2, 0.38, 0.022, 'sine', i * 0.27, 5.5); }); break;
      case 'giay-chay': n(0.35, 1300, 3600, 0.9, 0.35); for (let i = 0; i < 4; i++) n(0.03, 3800, 2400, 3, 0.25, 'bandpass', 0.08 + i * 0.07); break;
      case 'that-nut': t(330, 495, 0.1, 0.2, 'triangle'); n(0.08, 1500, 2600, 3, 0.25); break;
      case 'go-nut': t(660, 880, 0.12, 0.18, 'sine'); n(0.09, 2600, 1400, 2, 0.25); break;
      case 'roi-chi': for (let i = 0; i < 4; i++) t(420 - i * 60, 300 - i * 50, 0.09, 0.2, 'sawtooth', i * 0.07); n(0.2, 1800, 700, 2, 0.3); break;
      case 'thu-nho': t(900, 180, 0.6, 0.25, 'sine', 0, 12); t(1350, 270, 0.55, 0.1, 'triangle', 0.04, 12); break;
      case 'lon-lai': t(180, 900, 0.45, 0.25, 'sine', 0, 9); break;
      case 'chuot-rit': for (let i = 0; i < 3; i++) t(2100 + i * 260, 2900 + i * 180, 0.09, 0.16, 'sawtooth', i * 0.11, 30); break;
      case 'dat-rung': t(52, 40, 0.5, 0.4, 'triangle', 0, 14); n(0.45, 260, 140, 1, 0.45, 'lowpass'); break;
      case 'hang-sap': t(80, 30, 0.4, 0.55, 'triangle'); n(0.5, 800, 140, 0.8, 0.65, 'lowpass'); break;
      case 'xuong-roi': for (let i = 0; i < 4; i++) { t(1150 - i * 130, 820 - i * 90, 0.05, 0.22, 'triangle', i * 0.075); n(0.03, 2600 - i * 300, 1500, 4, 0.3, 'bandpass', i * 0.075); } break;
      case 'sanh-nut': n(0.05, 5200, 2600, 3, 0.55); t(2350, 2310, 0.5, 0.12, 'sine', 0.01); t(3120, 3070, 0.35, 0.07, 'sine', 0.03); n(0.2, 3400, 1500, 2, 0.25, 'bandpass', 0.06); break;
      case 'hat-binh': [392, 466, 440, 349].forEach((f, i) => { t(f, f * 0.985, 0.55, 0.11, 'sine', i * 0.34, 5); t(f * 2.01, f * 1.98, 0.5, 0.03, 'sine', i * 0.34, 5); }); n(1.4, 500, 900, 2, 0.1, 'lowpass'); break;
      case 'nho-to': n(0.16, 1100, 3600, 1.6, 0.45); n(0.22, 2600, 600, 1.2, 0.32, 'bandpass', 0.14); break;
      case 'to-chay': n(0.6, 1500, 4200, 0.9, 0.4); for (let i = 0; i < 6; i++) n(0.03, 4200, 2600, 3, 0.25, 'bandpass', 0.1 + i * 0.07); break;
      case 'day-gai': for (let i = 0; i < 4; i++) { t(96 + i * 9, 122 + i * 11, 0.11, 0.18, 'sawtooth', i * 0.08, 18); n(0.09, 900, 1500, 4, 0.22, 'bandpass', i * 0.08); } break;
      case 'coc-keu': t(118, 82, 0.34, 0.5, 'sawtooth', 0, 34); n(0.32, 420, 260, 3, 0.4, 'lowpass'); break;
      case 'coc-hai': for (const d of [0, 0.46]) { t(118, 82, 0.34, 0.5, 'sawtooth', d, 34); n(0.32, 420, 260, 3, 0.4, 'lowpass', d); } break;
      case 'luoi-coc': n(0.12, 700, 3400, 1.1, 0.5); t(260, 90, 0.16, 0.3, 'sine', 0.08); n(0.14, 900, 300, 1.4, 0.45, 'lowpass', 0.12); break;
      case 'hang-sang': [523, 659, 784, 1047].forEach((f, i) => t(f, f, 1.3, 0.1, 'sine', i * 0.07)); break;
      case 'thuoc-go': t(880, 640, 0.045, 0.16, 'triangle'); n(0.02, 2200, 1500, 4, 0.18); break;
      case 'moc-vo': t(330, 150, 0.09, 0.32, 'triangle'); n(0.07, 1900, 700, 2, 0.5); n(0.05, 2700, 1300, 3, 0.3, 'bandpass', 0.09); break;
      case 'mong-dam': n(0.12, 900, 3800, 1.4, 0.5); t(140, 60, 0.16, 0.35, 'triangle'); break;
      case 'gai-ngua': for (let i = 0; i < 9; i++) n(0.045, 3300 - (i % 3) * 420, 2200, 3, 0.26, 'bandpass', i * 0.07); break;
      case 'gieng-hut': n(1.2, 1300, 160, 1.2, 0.5, 'lowpass'); t(90, 38, 1.1, 0.28, 'sine'); break;
      case 'mo-go': t(520, 380, 0.13, 0.4, 'triangle'); t(1040, 800, 0.05, 0.14, 'sine'); n(0.03, 1600, 900, 3, 0.35); break;
      case 'chuong-xa-le': t(196, 185, 0.9, 0.08, 'sawtooth', 0, 4); t(293, 277, 0.8, 0.05, 'sawtooth', 0.1, 5); break;
      case 'mong-cao-da': for (let i = 0; i < 4; i++) n(0.22, 3400 - i * 320, 4600, 6, 0.32, 'bandpass', i * 0.05); break;
      case 'lua-bung': n(0.8, 240, 1500, 0.7, 0.5, 'lowpass'); for (let i = 0; i < 5; i++) n(0.03, 2600 + i * 300, 1600, 3, 0.25, 'bandpass', 0.15 + i * 0.09); break;
      case 'mo-o': n(0.1, 700, 2600, 1.2, 0.5); t(140, 90, 0.12, 0.25, 'sine', 0.05); break;
      case 'ngui': for (let i = 0; i < 3; i++) n(0.13, 900, 1700, 2.2, 0.4, 'bandpass', i * 0.2); break;
      case 'cuu-keu': t(520, 470, 0.55, 0.16, 'sawtooth', 0, 13); break;
      case 'menu': t(520, 500, 0.05, 0.07, 'triangle'); break;
      case 'tu-choi': t(150, 118, 0.16, 0.18, 'square'); break;
    }
  }

  private schedule(timers: Set<number>, ev: ThemeEvent, every: number): void {
    const steady = ev === 'trong' || ev === 'dong-ho';
    const wait = steady ? every * (1 - this.tension * 0.3) : every * (0.5 + Math.random());
    const id = window.setTimeout(() => {
      timers.delete(id);
      if (this.running?.timers !== timers) return;
      if (!this.paused) this.ambient(ev);
      this.schedule(timers, ev, every);
    }, wait * 1000);
    timers.add(id);
  }

  private ambient(ev: ThemeEvent): void {
    const pan = Math.random() * 1.8 - 0.9;
    switch (ev) {
      case 'chuong-gio':
        [1046, 1318, 1568].forEach((f, i) => this.tone(f, f * 0.998, 2.4, 0.022, pan, 'sine', i * (0.1 + Math.random() * 0.25))); break;
      case 'go-keu': this.tone(82, 118, 0.5, 0.05, pan, 'sawtooth', 0, 22); break;
      case 'lach-tach': this.noise(0.02, 2800, 1600, 3, 0.05, pan); break;
      case 'khoc-xa':
        for (let i = 0; i < 3; i++) this.tone(520 - i * 45, 370 - i * 30, 0.75, 0.032 + this.tension * 0.03, pan, 'sine', i * 0.7, 6); break;
      case 'thi-tham':
        for (let i = 0; i < 5; i++) this.noise(0.13, 1500 + Math.random() * 1500, 1900, 5, 0.09 + this.tension * 0.08, pan, 'bandpass', i * 0.17); break;
      case 'cho-tru': this.tone(330, 470, 0.9, 0.03, pan, 'sawtooth', 0, 5); this.tone(470, 250, 1.3, 0.03, pan, 'sawtooth', 0.85, 6); break;
      case 'de-keu': for (let i = 0; i < 4; i++) this.tone(4300, 4250, 0.05, 0.008, pan, 'sine', i * 0.08); break;
      case 'dong-ho': this.noise(0.03, 2600, 1800, 6, 0.05, 0.4); break;
      case 'mo-ca': for (let i = 0; i < 4; i++) this.tone(620, 420, 0.09, 0.045, 0, 'triangle', i * 0.42); break;
      case 'nho-giot': this.tone(1500, 720, 0.07, 0.03, pan, 'sine'); this.tone(980, 1400, 0.05, 0.018, pan, 'sine', 0.07); break;
      case 'tu-lanh': this.tone(100, 100, 3, 0.03, 0.5, 'sawtooth', 0, 2); break;
      case 'qua-xa': for (let i = 0; i < 3; i++) this.noise(0.17, 1500, 1050, 5, 0.06, pan, 'bandpass', i * 0.3); break;
      case 'cuoi-khe': for (let i = 0; i < 5; i++) this.tone(720 - i * 30, 610 - i * 30, 0.11, 0.022 + this.tension * 0.02, pan, 'triangle', i * 0.17, 6); break;
      case 'trong-xa': for (let i = 0; i < 3; i++) this.tone(92, 50, 0.5, 0.06, pan, 'sine', i * 0.55); break;
      case 'tieng-nuoc': this.noise(2.6, 1900, 1500, 0.8, 0.05 + this.tension * 0.04, 0.5); break;
      case 'coc-go': for (let i = 0; i < 2; i++) { this.tone(120, 62, 0.22, 0.09, pan, 'sine', i * 0.34); this.noise(0.05, 900, 400, 2, 0.05, pan, 'bandpass', i * 0.34); } break;
      case 'ung-uc': for (let i = 0; i < 3; i++) this.tone(150 + Math.random() * 60, 290 + Math.random() * 90, 0.12, 0.05, pan, 'sine', i * 0.13); break;
      case 'bip-xa': for (let i = 0; i < 3; i++) this.tone(1180, 1174, i === 2 ? 0.5 : 0.14, 0.012, pan, 'square', i * 0.34); break;
      case 're-song': this.noise(0.9, 1700, 2500, 1.2, 0.035 + this.tension * 0.03, pan); this.tone(190, 150, 0.7, 0.012, pan, 'sawtooth', 0.1, 8); break;
      case 'cho-sua-xa': for (let i = 0; i < 2 + Math.floor(Math.random() * 2); i++) this.tone(360, 190, 0.15, 0.035, pan, 'sawtooth', i * 0.32); break;
      case 'rong-ngay': this.noise(2.8, 300, 110, 1, 0.09 + this.tension * 0.05, pan * 0.4, 'lowpass'); this.tone(48, 36, 2.6, 0.05, pan * 0.4, 'sine', 0, 2); break;
      case 'kim-xam': this.tone(118, 122, 1.1, 0.012, pan, 'sawtooth', 0, 40); break;
      case 'mong-meo': for (let i = 0; i < 4; i++) this.noise(0.03, 2600 - i * 150, 1500, 4, 0.07 + this.tension * 0.05, pan, 'bandpass', i * 0.12); break;
      case 'hat-xa': [392, 466, 440, 349].forEach((f, i) => this.tone(f, f * 0.985, 0.6, 0.012 + this.tension * 0.01, pan, 'sine', i * 0.4, 5)); break;
      case 'may-khau': for (let i = 0; i < 9; i++) this.noise(0.03, 1500, 900, 4, 0.05 + this.tension * 0.04, pan, 'bandpass', i * 0.075); break;
      case 'coc-xa': this.tone(112, 80, 0.32, 0.05, pan, 'sawtooth', 0, 34); if (Math.random() < 0.4) this.tone(150, 110, 0.2, 0.025, -pan, 'sawtooth', 0.5, 30); break;
      case 'doi-xa': for (let i = 0; i < 5; i++) this.tone(3600 + (i % 3) * 500, 2900, 0.05, 0.012 + this.tension * 0.01, pan, 'sine', i * 0.11 + Math.random() * 0.04, 30); break;
      case 'keo-xa': for (const at of [0, 0.14, 0.5]) this.noise(0.04, 5000, 3500, 4, 0.05 + this.tension * 0.03, pan, 'bandpass', at); break;
      case 'tre-cuoi': for (let i = 0; i < 5; i++) this.tone(880 + (i % 2) * 180, 800, 0.09, 0.013 + this.tension * 0.008, pan, 'sine', i * 0.12, 9); break;
      case 'thuoc-xa': this.noise(1.1, 2500, 3500, 6, 0.045 + this.tension * 0.05, pan, 'bandpass'); break;
      case 'mau-sui': for (let i = 0; i < 4; i++) this.tone(110 + (i % 3) * 40, 210, 0.11, 0.035 + this.tension * 0.02, pan, 'sine', i * 0.17 + Math.random() * 0.06); break;
      case 'ngan-nga': [330, 370, 311, 277, 294].forEach((f, i) => this.tone(f, f * 0.98, 0.7, 0.012 + this.tension * 0.009, pan, 'sine', i * 0.55, 6)); break;
      case 'dua-ren': this.tone(420, 300, 0.9, 0.016 + this.tension * 0.012, pan, 'triangle', 0, 7); break;
      case 'gio-ma': this.noise(1.8, 280, 900, 2.4, 0.06 + this.tension * 0.04, pan, 'bandpass'); this.tone(240, 190, 1.5, 0.012, pan, 'sine', 0.2, 6); break;
      case 'bot-nuoc': for (let i = 0; i < 6; i++) this.tone(190 + (i * 5) % 4 * 70, 420, 0.07, 0.03 + this.tension * 0.015, pan, 'sine', i * 0.12 + Math.random() * 0.05); break;
      case 'ong-nuoc-xa': for (let i = 0; i < 5; i++) this.tone(95 + (i % 3) * 30, 170, 0.12, 0.05 + this.tension * 0.03, pan, 'sine', i * 0.16); this.noise(0.8, 260, 380, 2, 0.05, pan, 'lowpass'); break;
      case 'co-gam': for (let i = 0; i < 8; i++) this.noise(0.014, 3600 + (i % 3) * 700, 2900, 5, 0.04 + this.tension * 0.035, pan, 'bandpass', i * 0.06 + Math.random() * 0.03); break;
      case 'nhai-xa': for (let i = 0; i < 5; i++) this.noise(0.05, 900 + (i % 2) * 300, 500, 2, 0.05 + this.tension * 0.03, pan, 'bandpass', i * 0.24); break;
      case 'chim-se': for (let i = 0; i < 6; i++) this.tone(3000 + (i * 7) % 4 * 260, 3700, 0.05, 0.016, pan, 'sine', i * 0.09 + Math.random() * 0.06); break;
      case 'sau-duc': for (let i = 0; i < 7; i++) this.noise(0.022, 1500, 800, 3, 0.05 + this.tension * 0.03, pan, 'bandpass', i * 0.08); break;
      case 'ho-xa': for (let i = 0; i < 3; i++) this.noise(0.12, 620, 300, 1.4, 0.07 + this.tension * 0.03, pan, 'bandpass', i * 0.3); break;
      case 'den-nhap': for (let i = 0; i < 4; i++) this.tone(118, 122, 0.05, 0.03, pan, 'square', i * 0.11 + Math.random() * 0.08); break;
      case 'trong-voi-xa': for (const at of [0, 0.7, 1.05]) this.tone(118, 62, 0.4, 0.09 + this.tension * 0.05, pan, 'sine', at, 3); break;
      case 'le-ngoi': this.noise(1.6, 380, 720, 1.4, 0.07 + this.tension * 0.05, pan, 'bandpass'); for (let i = 0; i < 3; i++) this.noise(0.04, 1500, 700, 2, 0.05, pan, 'bandpass', 0.3 + i * 0.45); break;
      case 'heo-an': for (let i = 0; i < 6; i++) this.noise(0.09, 420 + (i % 2) * 160, 260, 1.4, 0.07, pan, 'lowpass', i * 0.27); this.tone(94, 70, 0.16, 0.05, pan, 'sawtooth', 0.5, 18); break;
      case 'banh-xe-xa': for (let i = 0; i < 4; i++) this.tone(1450 + i * 90, 1750, 0.16, 0.022 + this.tension * 0.02, pan, 'sine', i * 0.33, 9); break;
      case 'nhua-sui': for (let i = 0; i < 4; i++) this.tone(130 + (i % 3) * 36, 62, 0.13, 0.07, pan, 'sine', i * 0.24); break;
      case 'mo-xa': for (let i = 0; i < 5; i++) this.tone(420, 300, 0.07, 0.06, pan, 'triangle', i * 0.5); break;
      case 'cao-nap': for (let i = 0; i < 3; i++) this.noise(0.22, 1300, 700, 2.4, 0.05 + this.tension * 0.06, pan, 'bandpass', i * 0.34); break;
      case 'lau-xao': this.noise(1.5, 1900, 3100, 0.9, 0.04, pan); this.noise(1.1, 2800, 1700, 1, 0.026, pan, 'bandpass', 0.9); break;
      case 'bong-noi': for (let i = 0; i < 5; i++) this.tone(260 + ((i * 97) % 240), 520 + ((i * 97) % 240), 0.1, 0.022, pan, 'sine', i * 0.12 + (i % 2) * 0.05); break;
      case 'tau-ket': this.tone(74, 58, 1.6, 0.03 + this.tension * 0.015, pan, 'sawtooth', 0); this.noise(1.2, 360, 190, 1.2, 0.05, pan, 'lowpass', 0.4); break;
      case 've-mua-lanh': for (let i = 0; i < 12; i++) this.noise(0.05, 4700, 5200, 9, 0.03 + this.tension * 0.03, pan, 'bandpass', i * 0.07); break;
      case 'go-cua-xa': for (let i = 0; i < 4; i++) { this.tone(150, 90, 0.09, 0.07 + this.tension * 0.05, pan, 'sine', i * 0.34); this.noise(0.05, 800, 400, 1, 0.05, pan, 'lowpass', i * 0.34); } break;
      case 'cat-chay': this.noise(1.6, 2400, 1700, 1.2, 0.035, pan); this.noise(1.2, 1500, 2600, 1.4, 0.022, pan, 'bandpass', 1.1); break;
      case 'dat-tho': this.noise(1.5, 120, 210, 0.8, 0.11, pan, 'lowpass'); this.noise(1.4, 190, 90, 0.8, 0.09, pan, 'lowpass', 1.6); break;
      case 'luc-lac-xa': for (let i = 0; i < 5; i++) this.tone(1870 + (i % 2) * 210, 1830, 0.25, 0.014 + this.tension * 0.01, pan, 'sine', i * 0.42); break;
      case 'tich-tac': for (let i = 0; i < 4; i++) this.noise(0.025, i % 2 ? 2600 : 3600, 2000, 5, 0.06 + this.tension * 0.04, pan, 'bandpass', i * 0.5); break;
      case 'bai-chuoc': for (let i = 0; i < 7; i++) this.noise(0.035, 2600 + ((i * 531) % 1400), 1800, 4, 0.04, pan, 'bandpass', i * 0.09 + (i % 3) * 0.05); break;
      case 'ampli-u': this.tone(100, 100, 1.4, 0.022, pan, 'sawtooth', 0); this.noise(0.5, 3200, 2200, 3, 0.02, pan, 'bandpass', 0.7); break;
      case 'suona-xa': for (let i = 0; i < 5; i++) this.tone([587, 659, 784, 659, 587][i]!, [580, 690, 770, 640, 540][i]!, 0.42, 0.028 + this.tension * 0.02, pan, 'sawtooth', i * 0.36, 7); break;
      case 'giay-sot': this.noise(0.35, 3200, 2000, 1.2, 0.05, pan); this.noise(0.2, 2600, 3600, 1.4, 0.035, pan, 'bandpass', 0.24); break;
      case 'tho-mong': this.noise(1.3, 420, 760, 2, 0.05, pan); this.noise(1.2, 700, 340, 2, 0.04, pan, 'bandpass', 1.3); break;
      case 'nhac-san': for (let i = 0; i < 6; i++) { this.noise(0.1, 110, 60, 1, 0.1, pan, 'lowpass', i * 0.46); } this.noise(0.12, 2400, 1600, 2, 0.012, pan, 'bandpass', 0.23); break;
      case 'song-vo': this.noise(1.6, 300, 900, 0.7, 0.06, pan, 'lowpass'); this.noise(1.2, 900, 260, 0.7, 0.04, pan, 'lowpass', 1); break;
      case 'nen-chay': for (let i = 0; i < 4; i++) this.noise(0.03, 3000 + i * 300, 2000, 3, 0.03, pan, 'bandpass', i * 0.19); break;
      case 'loa-vang': this.noise(0.9, 1100, 800, 5, 0.03, pan, 'bandpass'); this.noise(0.7, 900, 700, 6, 0.022, pan, 'bandpass', 0.8); break;
      case 'nhai-tiec': for (let i = 0; i < 4; i++) this.noise(0.07, 1100 + i * 160, 500, 1.6, 0.05, pan, 'bandpass', i * 0.17); break;
      case 'gio-vach': this.noise(2.6, 240, 620, 1.4, 0.13 + this.tension * 0.05, pan, 'bandpass'); break;
      case 'canh-roi': this.noise(0.5, 2600, 1500, 2, 0.03, pan); break;
      case 'sap-cuoi': for (let i = 0; i < 4; i++) this.tone(300 - i * 18, 250 - i * 18, 0.13, 0.035 + this.tension * 0.03, pan, 'triangle', i * 0.19, 12); break;
      case 'hoi-cho': for (let i = 0; i < 6; i++) this.tone([523, 659, 587, 494, 554, 440][i]! * (1 - 0.012 * i), [523, 659, 587, 494, 554, 440][i]! * 0.985, 0.24, 0.022, pan, 'triangle', i * 0.27, 5); break;
      case 'bong-co': this.noise(0.22, 1500, 2300, 9, 0.05, pan); this.noise(0.18, 2100, 1400, 9, 0.04, pan, 'bandpass', 0.28); break;
      case 'mua-ngo': this.noise(1.6, 3400, 2800, 0.5, 0.05, pan, 'bandpass'); break;
      case 'nuoc-ri': for (let i = 0; i < 3; i++) this.tone(520 + (i % 2) * 170, 300, 0.09, 0.045, pan, 'sine', i * 0.31); break;
      case 'xac-lay': this.noise(1.3, 220, 420, 1, 0.09 + this.tension * 0.05, pan, 'lowpass'); this.tone(82, 70, 1.1, 0.05, pan, 'triangle', 0, 4); break;
      case 'go-cua-xa': for (let i = 0; i < (Math.random() < 0.35 ? 4 : 3); i++) this.tone(180, 96, 0.09, 0.07 + this.tension * 0.05, pan, 'triangle', i * 0.45); break;
      case 'la-chuoi': this.noise(0.9, 700, 1500, 0.8, 0.05 + this.tension * 0.02, pan, 'bandpass'); break;
      case 'gian-bo-xa': for (let i = 0; i < 9; i++) this.noise(0.022, 4400 + (i % 4) * 400, 3200, 4, 0.045 + this.tension * 0.04, pan, 'bandpass', i * 0.05); break;
      case 'may-xe': this.tone(58, 66, 0.9, 0.05 + this.tension * 0.03, pan, 'sawtooth', 0, 21); break;
      case 'dai-xe': [523, 587, 659, 587].forEach((f, i) => this.tone(f, f, 0.36, 0.012 + this.tension * 0.008, pan, 'triangle', i * 0.3, 5)); this.noise(1.3, 2200, 2600, 1, 0.016, pan, 'bandpass'); break;
      case 'lua-reo': for (let i = 0; i < 5; i++) this.noise(0.03, 2400 - (i % 3) * 500, 1200, 3, 0.05, pan, 'bandpass', i * 0.09 + Math.random() * 0.05); break;
      case 'ken-xa': [587, 659, 784, 659, 587, 440].forEach((f, i) => this.tone(f, f * 1.01, 0.24, 0.011 + this.tension * 0.008, pan, 'sawtooth', i * 0.21, 7)); break;
      case 'chuot-xa': for (let i = 0; i < 3; i++) this.tone(2300 + i * 200, 2900, 0.07, 0.018 + this.tension * 0.012, pan, 'sawtooth', i * 0.12, 30); break;
      case 'gai-xa': for (let i = 0; i < 7; i++) this.noise(0.045, 3100 - (i % 3) * 400, 2100, 3, 0.05 + this.tension * 0.05, pan, 'bandpass', i * 0.08); break;
      case 'cuu-xa': this.tone(500, 455, 0.5, 0.022, pan, 'sawtooth', 0, 12); break;
      case 'trong': this.tone(74, 38, 0.32, 0.2 + this.tension * 0.2, 0, 'sine'); break;
    }
  }

  private stopTheme(): void {
    const r = this.running;
    if (!r || !this.g) return;
    this.running = null;
    r.timers.forEach((id) => clearTimeout(id));
    r.timers.clear();
    const now = this.g.ctx.currentTime;
    r.gain.gain.cancelScheduledValues(now);
    r.gain.gain.setTargetAtTime(0, now, 0.25);
    r.nodes.forEach((n) => n.stop(now + 1.5));
    window.setTimeout(() => r.gain.disconnect(), 1700);
  }

  private out(pan: number, v: number, dur: number, at: number): GainNode {
    const { ctx, dry, wet } = this.g!;
    const t0 = ctx.currentTime + at;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t0 + Math.min(0.02, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    g.connect(p);
    p.connect(dry);
    p.connect(wet);
    return g;
  }

  private tone(f0: number, f1: number, dur: number, v: number, pan: number, type: OscillatorType, at = 0, vib = 0): void {
    const { ctx } = this.g!;
    const t0 = ctx.currentTime + at;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t0);
    o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    if (vib) {
      const l = ctx.createOscillator();
      l.frequency.value = vib;
      const d = ctx.createGain();
      d.gain.value = 45;
      l.connect(d).connect(o.detune);
      l.start(t0);
      l.stop(t0 + dur);
    }
    o.connect(this.out(pan, v, dur, at));
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  private noise(dur: number, f0: number, f1: number, q: number, v: number, pan: number, type: BiquadFilterType = 'bandpass', at = 0): void {
    const { ctx, noise } = this.g!;
    const t0 = ctx.currentTime + at;
    const s = ctx.createBufferSource();
    s.buffer = noise;
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t0);
    f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    s.connect(f).connect(this.out(pan, v, dur, at));
    s.start(t0, Math.random());
    s.stop(t0 + dur + 0.02);
  }

  private impulse(ctx: AudioContext): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * 2.2);
    const b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2;
    }
    return b;
  }
}
