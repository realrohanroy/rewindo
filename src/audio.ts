// All sound is synthesised with the Web Audio API, so the prototype ships no audio files.

class Sound {
  private ctx?: AudioContext;
  private master?: GainNode;
  private filter?: BiquadFilterNode;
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

  private noise(dur: number, freq: number, type: BiquadFilterType, gain: number, at = 0) {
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
    src.connect(f).connect(g).connect(this.master);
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
    if (!this.ctx || this.ctx.state !== 'running') return;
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
