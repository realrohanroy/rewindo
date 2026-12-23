// All sound is synthesised with the Web Audio API, so the prototype ships no audio files.

class Sound {
  private ctx?: AudioContext;
  private master?: GainNode;
  private filter?: BiquadFilterNode;
  private drone?: GainNode;
  private hushed = false;
  private lastKey = 0;
  private tense = false;
  muted = false;

  start() {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    const Ctor: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    this.ctx = ctx;
    // Fall silent when the player switches tab or locks the phone.
    document.addEventListener('visibilitychange', () => void (document.hidden ? ctx.suspend() : ctx.resume()));
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.9;
    this.master.connect(ctx.destination);

    // Room drone: two detuned low voices through a slowly breathing filter.
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 150;
    filter.Q.value = 4;
    this.filter = filter;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.11;
    this.drone = droneGain;
    filter.connect(droneGain).connect(this.master);
    for (const [freq, type] of [
      [55, 'sawtooth'],
      [55.6, 'sawtooth'],
      [82.4, 'sine'],
    ] as const) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = freq;
      o.connect(filter);
      o.start();
    }
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 40;
    lfo.connect(lfoGain).connect(filter.frequency);
    lfo.start();

    window.setInterval(() => this.beat(), 1000);
  }

  private noise(dur: number, freq: number, type: BiquadFilterType, gain: number, at = 0, pan = 0) {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = gain;
    src.connect(f).connect(g);
    if (pan) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      g.connect(p).connect(this.master);
    } else g.connect(this.master);
    src.start(ctx.currentTime + at);
  }

  private thump(at: number, gain: number, from = 70, to = 36, dur = 0.2) {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private beat() {
    if (!this.ctx || this.ctx.state !== 'running' || this.hushed) return;
    this.noise(0.012, 5200, 'highpass', 0.05); // wall clock
    if (this.tense) {
      this.thump(0, 0.5);
      this.thump(0.24, 0.35);
    }
  }

  /** Typewriter key. Throttled so fast text does not turn into a buzz. */
  key() {
    const now = performance.now();
    if (now - this.lastKey < 48) return;
    this.lastKey = now;
    this.noise(0.022, 2200 + Math.random() * 1800, 'bandpass', 0.09);
  }

  /** Teleprinter burst for scene cards. */
  telex() {
    for (let i = 0; i < 14; i++) this.noise(0.02, 3000 + Math.random() * 1500, 'bandpass', 0.08, i * 0.055);
  }

  /** Rubber stamp on the file. */
  stamp() {
    this.thump(0, 0.9, 110, 34, 0.32);
    this.noise(0.09, 900, 'lowpass', 0.5);
  }

  /** Low hit for endings and bad news. */
  hit() {
    this.thump(0, 0.9, 60, 28, 1.2);
  }

  private hum?: GainNode;

  /** A crowd, from a murmur (0.25) to a roar (1). Zero is silence. */
  crowd(level: number) {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    if (!this.hum) {
      if (level === 0) return;
      const len = ctx.sampleRate * 3;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let low = 0;
      for (let i = 0; i < len; i++) {
        low = low * 0.96 + (Math.random() * 2 - 1) * 0.04;
        d[i] = low * 5 * (0.8 + 0.2 * Math.sin((i / len) * Math.PI * 8));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 620;
      f.Q.value = 0.6;
      this.hum = ctx.createGain();
      this.hum.gain.value = 0;
      src.connect(f).connect(this.hum).connect(this.master);
      src.start();
    }
    this.hum.gain.setTargetAtTime(level * level * 0.5, ctx.currentTime, level > 0.6 ? 0.12 : 0.7);
  }

  private beds: Partial<Record<'sea' | 'static' | 'engine', { gain: GainNode; pitch?: AudioParam }>> = {};

  /** A continuous sound under a scene. Zero is silence. `pitch` moves an aircraft's note as it passes. */
  bed(name: 'sea' | 'static' | 'engine', level: number, pitch = 1) {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    let b = this.beds[name];
    if (!b) {
      if (level === 0) return;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(this.master);
      const f = ctx.createBiquadFilter();
      const src = ctx.createBufferSource();
      if (name === 'engine') {
        // Two piston engines, not quite in step: one looped cycle of uneven beats.
        const len = Math.floor(ctx.sampleRate);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          const s = i / ctx.sampleRate;
          d[i] = (((s * 74) % 1) - 0.5) * 0.7 + (((s * 77) % 1) - 0.5) * 0.7 + Math.sin(s * Math.PI * 2 * 37) * 0.4 + (Math.random() - 0.5) * 0.3;
        }
        src.buffer = buf;
        f.type = 'lowpass';
        f.frequency.value = 520;
      } else {
        const len = ctx.sampleRate * 4;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          const swell = name === 'sea' ? 0.55 + 0.45 * Math.sin((i / len) * Math.PI * 2) : 0.85 + 0.15 * Math.sin((i / len) * Math.PI * 14);
          d[i] = (Math.random() * 2 - 1) * swell;
        }
        src.buffer = buf;
        f.type = name === 'sea' ? 'lowpass' : 'bandpass';
        f.frequency.value = name === 'sea' ? 480 : 2300;
        f.Q.value = 0.5;
      }
      src.loop = true;
      src.connect(f).connect(gain);
      src.start();
      b = this.beds[name] = { gain, pitch: name === 'engine' ? src.playbackRate : undefined };
    }
    b.gain.gain.setTargetAtTime(level * (name === 'engine' ? 0.5 : 0.3), ctx.currentTime, 0.12);
    b.pitch?.setTargetAtTime(pitch, ctx.currentTime, 0.1);
  }

  /** Take the drone, the clock and the heartbeat away, or bring them back. */
  hush(on: boolean) {
    if (this.hushed === on) return;
    this.hushed = on;
    if (this.drone && this.ctx) this.drone.gain.setTargetAtTime(on ? 0 : 0.11, this.ctx.currentTime, 0.8);
  }

  /** An aircraft's cannon: a second and a half of heavy, even blows. */
  cannon() {
    for (let i = 0; i < 13; i++) {
      this.noise(0.09, 1100, 'lowpass', 0.55, i * 0.115);
      this.thump(i * 0.115, 0.38, 130, 48, 0.09);
    }
  }

  /** A shell striking water. `pan` is -1 for hard left, 1 for hard right. */
  splash(at: number, pan: number) {
    this.noise(0.5, 1500 + Math.random() * 900, 'bandpass', 0.38, at, pan);
    this.noise(0.12, 420, 'lowpass', 0.3, at, pan);
  }

  /** Steel on steel: a hatch thrown open, or slammed. */
  clang(level: number) {
    for (const [f, d] of [[196, 1.1], [311, 0.8], [523, 0.5]]) this.thump(0, 0.35 * level, f, f * 0.985, d);
    this.thump(0, 0.8 * level, 95, 40, 0.25);
    this.noise(0.08, 2400, 'bandpass', 0.7 * level);
  }

  /** A stiff wheel being turned. */
  creak() {
    for (let i = 0; i < 4; i++) this.noise(0.16, 700 + i * 130, 'bandpass', 0.16, i * 0.32);
  }

  /** Water rushing into the tanks. */
  flooding() {
    for (const at of [0.1, 0.9, 1.7]) this.noise(2.4, 520, 'lowpass', 0.5, at);
  }

  /** Leather on willow. */
  crack() {
    this.noise(0.05, 2600, 'bandpass', 1.6);
    this.thump(0, 0.5, 420, 160, 0.06);
  }

  /** The ball into hands, or into turf. */
  thud() {
    this.thump(0, 0.8, 150, 60, 0.12);
    this.noise(0.04, 700, 'lowpass', 0.5);
  }

  roar() {
    for (const [at, f] of [[0.05, 900], [0.2, 600], [0.4, 1200]]) this.noise(2.6, f, 'bandpass', 0.35, at);
  }

  /** 0 is calm, 1 is critical. The drone opens up as pressure rises; past halfway a heartbeat joins it. */
  setPressure(p: number) {
    this.tense = p >= 0.5;
    if (this.filter && this.ctx) {
      this.filter.frequency.setTargetAtTime(150 + Math.max(0, Math.min(1, p)) * 390, this.ctx.currentTime, 1.5);
    }
  }

  toggle() {
    this.muted = !this.muted;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime, 0.05);
    return this.muted;
  }
}

export const sound = new Sound();
