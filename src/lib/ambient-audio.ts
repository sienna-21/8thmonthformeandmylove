/**
 * Original dreamy ambient synth engine (Web Audio API).
 * Slow pentatonic pads + delay + noise reverb. No sampled/copyrighted audio.
 */

const SCALE = [0, 3, 5, 7, 10, 12, 15]; // minor pentatonic-ish
const ROOT = 55; // A1

function midiToFreq(n: number) {
  return 440 * Math.pow(2, (n - 69) / 12);
}

class AmbientEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private duckGain: GainNode | null = null;
  private timer: number | null = null;
  private pads: OscillatorNode[] = [];
  private step = 0;

  volume = 0.45;
  muted = false;
  playing = false;

  private ensure() {
    if (this.ctx) return this.ctx;
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctor();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0;
    const duck = ctx.createGain();
    duck.gain.value = 1;
    master.connect(duck).connect(ctx.destination);
    this.master = master;
    this.duckGain = duck;

    // reverb from generated noise impulse
    const len = ctx.sampleRate * 3.5;
    const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = impulse.getChannelData(c);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8);
      }
    }
    const reverb = ctx.createConvolver();
    reverb.buffer = impulse;
    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.75;
    reverb.connect(reverbGain).connect(master);

    const delay = ctx.createDelay(2);
    delay.delayTime.value = 0.66;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.42;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = "lowpass";
    delayFilter.frequency.value = 1600;
    delay.connect(feedback).connect(delayFilter).connect(delay);
    delay.connect(reverb);
    delay.connect(master);
    this.delay = delay;
    this.reverb = reverb;

    // continuous warm pad drone
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 520;
    padFilter.Q.value = 0.7;
    const padGain = ctx.createGain();
    padGain.gain.value = 0.16;
    padFilter.connect(padGain);
    padGain.connect(master);
    padGain.connect(reverb);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.05;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain).connect(padFilter.frequency);
    lfo.start();

    [0, 7, 12, 19].forEach((interval, i) => {
      const osc = ctx.createOscillator();
      osc.type = i % 2 === 0 ? "sawtooth" : "triangle";
      osc.frequency.value = midiToFreq(ROOT + interval);
      osc.detune.value = (i - 1.5) * 7;
      const g = ctx.createGain();
      g.gain.value = 0.28 / (i + 1);
      osc.connect(g).connect(padFilter);
      osc.start();
      this.pads.push(osc);
    });

    return ctx;
  }

  private delay: DelayNode | null = null;
  private reverb: ConvolverNode | null = null;

  private note() {
    const ctx = this.ctx;
    if (!ctx || !this.delay || !this.reverb) return;
    const t = ctx.currentTime;
    const octave = [12, 24, 24, 36][Math.floor(Math.random() * 4)];
    const deg = SCALE[Math.floor(Math.random() * SCALE.length)];
    const freq = midiToFreq(ROOT + octave + deg);

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;
    const shimmer = ctx.createOscillator();
    shimmer.type = "triangle";
    shimmer.frequency.value = freq * 2.002;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.13, t + 1.4);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 6.5);

    const sg = ctx.createGain();
    sg.gain.value = 0.25;
    shimmer.connect(sg).connect(g);
    osc.connect(g);
    g.connect(this.master!);
    g.connect(this.delay);
    g.connect(this.reverb);

    osc.start(t);
    shimmer.start(t);
    osc.stop(t + 7);
    shimmer.stop(t + 7);
    this.step++;
  }

  private schedule() {
    if (this.timer !== null) return;
    this.note();
    this.timer = window.setInterval(() => this.note(), 2600);
  }

  async play() {
    const ctx = this.ensure();
    if (ctx.state === "suspended") await ctx.resume();
    this.playing = true;
    this.applyGain(1.8);
    this.schedule();
  }

  pause() {
    this.playing = false;
    this.applyGain(0.6);
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    window.setTimeout(() => {
      if (!this.playing && this.ctx && this.ctx.state === "running") void this.ctx.suspend();
    }, 900);
  }

  private applyGain(ramp: number) {
    if (!this.master || !this.ctx) return;
    const target = this.playing && !this.muted ? this.volume * 0.6 : 0;
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setValueAtTime(Math.max(this.master.gain.value, 0.0001), t);
    this.master.gain.linearRampToValueAtTime(target, t + ramp);
  }

  setVolume(v: number) {
    this.volume = v;
    this.applyGain(0.25);
  }

  setMuted(m: boolean) {
    this.muted = m;
    this.applyGain(0.5);
  }

  /** Temporarily lower everything (cinematic moments). 1 = normal. */
  duck(level: number, seconds = 2) {
    if (!this.duckGain || !this.ctx) return;
    const t = this.ctx.currentTime;
    this.duckGain.gain.cancelScheduledValues(t);
    this.duckGain.gain.setValueAtTime(this.duckGain.gain.value, t);
    this.duckGain.gain.linearRampToValueAtTime(level, t + seconds);
  }
}

export const ambient = new AmbientEngine();