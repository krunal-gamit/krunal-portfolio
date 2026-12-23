import type { SynthTrack } from "../../../data/musicLibrary";

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Lightweight Web Audio API lo-fi electric-piano engine with optional vinyl crackle
 * and gentle rain ambience. Produces zero network requests and cleans up cleanly.
 */
export class LofiSynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private crackleGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private stepTimer: number | null = null;
  private stepIndex = 0;
  private track: SynthTrack | null = null;
  private volume = 0.65;
  private vinylOn = true;
  private rainOn = false;
  private beatsOn = true;
  private running = false;
  private onProgress?: (stepIndex: number, totalSteps: number) => void;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = this.volume * 0.45;
      master.connect(ctx.destination);
      this.ctx = ctx;
      this.masterGain = master;
      this.setupAmbience(ctx, master);
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private setupAmbience(ctx: AudioContext, destination: AudioNode) {
    // 1. Subtle vinyl crackle buffer
    const crackleLen = ctx.sampleRate * 3;
    const crackleBuf = ctx.createBuffer(1, crackleLen, ctx.sampleRate);
    const cData = crackleBuf.getChannelData(0);
    for (let i = 0; i < crackleLen; i += 1) {
      const r = Math.random();
      cData[i] = r > 0.9985 ? (Math.random() * 2 - 1) * 0.55 : (Math.random() * 2 - 1) * 0.012;
    }
    const crackleSrc = ctx.createBufferSource();
    crackleSrc.buffer = crackleBuf;
    crackleSrc.loop = true;

    const crackleFilter = ctx.createBiquadFilter();
    crackleFilter.type = "bandpass";
    crackleFilter.frequency.value = 1800;
    crackleFilter.Q.value = 0.8;

    const crackleGain = ctx.createGain();
    crackleGain.gain.value = this.vinylOn ? 0.14 : 0;

    crackleSrc.connect(crackleFilter);
    crackleFilter.connect(crackleGain);
    crackleGain.connect(destination);
    crackleSrc.start();
    this.crackleGain = crackleGain;

    // 2. Soft low-passed rain noise
    const rainLen = ctx.sampleRate * 3;
    const rainBuf = ctx.createBuffer(1, rainLen, ctx.sampleRate);
    const rData = rainBuf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < rainLen; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;
      rData[i] = lastOut * 2.2;
    }
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = rainBuf;
    rainSrc.loop = true;

    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = "lowpass";
    rainFilter.frequency.value = 720;

    const rainGain = ctx.createGain();
    rainGain.gain.value = this.rainOn ? 0.22 : 0;

    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(destination);
    rainSrc.start();
    this.rainGain = rainGain;
  }

  private playWarmTone(
    midi: number,
    startTime: number,
    duration: number,
    peakGain: number,
    type: OscillatorType = "triangle",
    cutoff = 920
  ) {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(midiToHz(midi), startTime);
    // Tiny warm tape detune
    osc.detune.setValueAtTime((Math.random() - 0.5) * 7, startTime);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff, startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(260, cutoff * 0.45), startTime + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.09);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0005, peakGain * 0.42), startTime + duration * 0.55);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(master);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  private playSoftKick(time: number) {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(115, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.18, time + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);

    osc.connect(env);
    env.connect(master);
    osc.start(time);
    osc.stop(time + 0.26);
  }

  private playSoftBrush(time: number, gain = 0.035) {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    const len = Math.floor(ctx.sampleRate * 0.09);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1900;
    filter.Q.value = 0.9;

    const env = ctx.createGain();
    env.gain.setValueAtTime(gain, time);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.085);

    src.connect(filter);
    filter.connect(env);
    env.connect(master);
    src.start(time);
  }

  private scheduleBar() {
    if (!this.running || !this.track || !this.ctx) return;

    const step = this.track.steps[this.stepIndex % this.track.steps.length];
    const beats = step.beats ?? 4;
    const beatSec = 60 / this.track.bpm;
    const barSec = beatSec * beats;
    const now = this.ctx.currentTime + 0.03;

    // Warm electric-piano chord pad + soft Rhodes bell overtone
    step.chord.forEach((midi, idx) => {
      const stagger = idx * 0.03;
      this.playWarmTone(midi, now + stagger, barSec * 1.08, 0.14 / Math.sqrt(step.chord.length), "triangle", 760);
      this.playWarmTone(midi + 12, now + stagger, Math.min(1.6, barSec * 0.45), 0.028 / Math.sqrt(step.chord.length), "sine", 1100);
      this.playWarmTone(midi - 12, now + stagger, barSec * 1.08, idx === 0 ? 0.07 : 0.001, "sine", 320);
    });

    // Gentle lo-fi boom-bap groove when Beats toggle is enabled
    if (this.beatsOn) {
      this.playSoftKick(now);
      if (beats >= 3) this.playSoftKick(now + beatSec * 2.5);
      this.playSoftBrush(now + beatSec * 1, 0.042);
      this.playSoftBrush(now + beatSec * 3, 0.038);
      for (let h = 0; h < beats; h += 0.5) {
        this.playSoftBrush(now + beatSec * h + (h % 1 === 0.5 ? 0.02 : 0), 0.011);
      }
    }

    // Gentle hymn melody notes spaced across the bar
    const noteLen = barSec / Math.max(1, step.melody.length);
    step.melody.forEach((midi, idx) => {
      if (midi === null) return;
      this.playWarmTone(midi, now + idx * noteLen, noteLen * 1.9, 0.14, "sine", 1550);
    });

    this.onProgress?.(this.stepIndex % this.track.steps.length, this.track.steps.length);
    this.stepIndex = (this.stepIndex + 1) % this.track.steps.length;

    this.stepTimer = window.setTimeout(() => {
      this.scheduleBar();
    }, barSec * 1000);
  }

  start(track: SynthTrack, onProgress?: (stepIndex: number, totalSteps: number) => void) {
    this.stopTimer();
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.track?.id !== track.id) {
      this.stepIndex = 0;
    }
    this.track = track;
    this.onProgress = onProgress;
    this.running = true;
    this.updateAmbienceGains();
    this.scheduleBar();
  }

  pause() {
    this.running = false;
    this.stopTimer();
    if (this.ctx && this.ctx.state === "running") {
      void this.ctx.suspend();
    }
  }

  stop() {
    this.running = false;
    this.stopTimer();
    this.stepIndex = 0;
    if (this.ctx && this.ctx.state === "running") {
      void this.ctx.suspend();
    }
  }

  setVolume(next: number) {
    this.volume = Math.max(0, Math.min(1, next));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.45, this.ctx.currentTime, 0.04);
    }
  }

  setVinyl(enabled: boolean) {
    this.vinylOn = enabled;
    this.updateAmbienceGains();
  }

  setRain(enabled: boolean) {
    this.rainOn = enabled;
    this.updateAmbienceGains();
  }

  setBeats(enabled: boolean) {
    this.beatsOn = enabled;
  }

  private updateAmbienceGains() {
    if (!this.ctx) return;
    if (this.crackleGain) {
      this.crackleGain.gain.setTargetAtTime(
        this.running && this.vinylOn ? 0.14 : 0,
        this.ctx.currentTime,
        0.08
      );
    }
    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(
        this.running && this.rainOn ? 0.22 : 0,
        this.ctx.currentTime,
        0.12
      );
    }
  }

  private stopTimer() {
    if (this.stepTimer !== null) {
      window.clearTimeout(this.stepTimer);
      this.stepTimer = null;
    }
  }

  dispose() {
    this.running = false;
    this.stopTimer();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.crackleGain = null;
      this.rainGain = null;
    }
  }
}
