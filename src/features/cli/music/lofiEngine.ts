import {
  DEFAULT_FEEL,
  DEFAULT_MIXER,
  DRUM_PRESETS,
  cloneDrumPattern,
  type DrumPattern,
  type StationFeel,
  type StationMixer,
  type SynthTrack
} from "../../../data/musicLibrary";

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Real-time Web Audio API lo-fi station engine with 16th-note step sequencing,
 * independent stem buses (keys, melody, bass, drums, vinyl, rain, wind),
 * shared tape low-pass filter, swing, and cassette wobble. Zero external assets.
 */
export class LofiSynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterFilter: BiquadFilterNode | null = null;
  private drumFilter: BiquadFilterNode | null = null;
  private guitarFilter: BiquadFilterNode | null = null;
  private keysBus: GainNode | null = null;
  private melodyBus: GainNode | null = null;
  private bassBus: GainNode | null = null;
  private guitarBus: GainNode | null = null;
  private drumsBus: GainNode | null = null;
  private vinylGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private guitarBuffers: Map<number, AudioBuffer> = new Map();

  private stepTimer: number | null = null;
  private barIndex = 0;
  private stepInBar = 0;
  private track: SynthTrack | null = null;
  private volume = 0.85;
  private mixer: StationMixer = { ...DEFAULT_MIXER };
  private feel: StationFeel = { ...DEFAULT_FEEL };
  private drums: DrumPattern = cloneDrumPattern(DRUM_PRESETS[0].pattern);
  private running = false;
  private onProgress?: (barIndex: number, totalBars: number, stepInBar: number) => void;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      const ctx = new AudioCtx();
      // Gentle master limiter so higher volume stays warm and clip-free
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -8;
      limiter.knee.value = 12;
      limiter.ratio.value = 4;
      limiter.attack.value = 0.005;
      limiter.release.value = 0.14;
      limiter.connect(ctx.destination);

      const master = ctx.createGain();
      master.gain.value = this.volume * 0.95;
      master.connect(limiter);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = this.feel.filterHz;
      filter.Q.value = 0.7;
      filter.connect(master);

      const keysBus = ctx.createGain();
      keysBus.gain.value = this.mixer.keys;
      keysBus.connect(filter);

      const melodyBus = ctx.createGain();
      melodyBus.gain.value = this.mixer.melody;
      melodyBus.connect(filter);

      const bassBus = ctx.createGain();
      bassBus.gain.value = this.mixer.bass;
      bassBus.connect(filter);

      const guitarBus = ctx.createGain();
      guitarBus.gain.value = this.mixer.guitar;
      const guitarBody = ctx.createBiquadFilter();
      guitarBody.type = "peaking";
      guitarBody.frequency.value = 195;
      guitarBody.Q.value = 1.0;
      guitarBody.gain.value = 2.2;
      const guitarFilter = ctx.createBiquadFilter();
      guitarFilter.type = "lowpass";
      guitarFilter.frequency.value = Math.max(1350, Math.min(4200, this.feel.filterHz * 1.45));
      guitarFilter.Q.value = 0.5;
      guitarBus.connect(guitarBody);
      guitarBody.connect(guitarFilter);
      guitarFilter.connect(master);

      const drumsBus = ctx.createGain();
      drumsBus.gain.value = this.mixer.drums;
      // Separate gentler filter for drums so warm muffled keys never erase snares or hi-hats
      const drumFilter = ctx.createBiquadFilter();
      drumFilter.type = "lowpass";
      drumFilter.frequency.value = Math.max(3200, this.feel.filterHz * 4.2);
      drumFilter.Q.value = 0.5;
      drumsBus.connect(drumFilter);
      drumFilter.connect(master);

      this.ctx = ctx;
      this.masterGain = master;
      this.masterFilter = filter;
      this.drumFilter = drumFilter;
      this.guitarFilter = guitarFilter;
      this.keysBus = keysBus;
      this.melodyBus = melodyBus;
      this.bassBus = bassBus;
      this.guitarBus = guitarBus;
      this.drumsBus = drumsBus;

      // Reusable short noise buffer for snares & hi-hats
      const nLen = Math.floor(ctx.sampleRate * 0.16);
      const nBuf = ctx.createBuffer(1, nLen, ctx.sampleRate);
      const nData = nBuf.getChannelData(0);
      for (let i = 0; i < nLen; i += 1) {
        nData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / nLen, 1.35);
      }
      this.noiseBuf = nBuf;

      this.setupAmbience(ctx, master);
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private setupAmbience(ctx: AudioContext, destination: AudioNode) {
    // 1. Subtle vinyl crackle loop
    const crackleLen = ctx.sampleRate * 3;
    const crackleBuf = ctx.createBuffer(1, crackleLen, ctx.sampleRate);
    const cData = crackleBuf.getChannelData(0);
    for (let i = 0; i < crackleLen; i += 1) {
      const r = Math.random();
      cData[i] = r > 0.9985 ? (Math.random() * 2 - 1) * 0.62 : (Math.random() * 2 - 1) * 0.014;
    }
    const crackleSrc = ctx.createBufferSource();
    crackleSrc.buffer = crackleBuf;
    crackleSrc.loop = true;

    const crackleFilter = ctx.createBiquadFilter();
    crackleFilter.type = "bandpass";
    crackleFilter.frequency.value = 1850;
    crackleFilter.Q.value = 0.8;

    const crackleGain = ctx.createGain();
    crackleGain.gain.value = 0;

    crackleSrc.connect(crackleFilter);
    crackleFilter.connect(crackleGain);
    crackleGain.connect(destination);
    crackleSrc.start();
    this.vinylGain = crackleGain;

    // 2. Soft low-passed rain noise
    const rainLen = ctx.sampleRate * 3;
    const rainBuf = ctx.createBuffer(1, rainLen, ctx.sampleRate);
    const rData = rainBuf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < rainLen; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;
      rData[i] = lastOut * 2.4;
    }
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = rainBuf;
    rainSrc.loop = true;

    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = "lowpass";
    rainFilter.frequency.value = 780;

    const rainGain = ctx.createGain();
    rainGain.gain.value = 0;

    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(destination);
    rainSrc.start();
    this.rainGain = rainGain;

    // 3. Breathing evening wind / distant air ambience
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = rainBuf;
    windSrc.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.frequency.value = 340;
    windFilter.Q.value = 1.6;

    const windLfo = ctx.createOscillator();
    windLfo.type = "sine";
    windLfo.frequency.value = 0.09;
    const windLfoDepth = ctx.createGain();
    windLfoDepth.gain.value = 130;
    windLfo.connect(windLfoDepth);
    windLfoDepth.connect(windFilter.frequency);
    windLfo.start();

    const windGain = ctx.createGain();
    windGain.gain.value = 0;

    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(destination);
    windSrc.start();
    this.windGain = windGain;
  }

  private getWobbleDetune(time: number): number {
    const wobble = this.feel.wobble;
    if (wobble <= 0.01) return 0;
    return Math.sin(time * 1.15) * wobble * 16 + (Math.random() - 0.5) * wobble * 10;
  }

  private getGuitarBuffer(midi: number): AudioBuffer | null {
    const ctx = this.ctx;
    if (!ctx) return null;
    const cached = this.guitarBuffers.get(midi);
    if (cached) return cached;

    // Karplus-Strong plucked acoustic nylon/steel string synthesis (cached per note)
    const sampleRate = ctx.sampleRate;
    const freq = midiToHz(midi);
    const period = Math.max(8, Math.round(sampleRate / freq));
    const len = Math.floor(sampleRate * 2.2);
    const buf = ctx.createBuffer(1, len, sampleRate);
    const data = buf.getChannelData(0);

    // Soft thumb-plucked nylon excitation (double-smoothed burst for velvety attack)
    let prevSeed = 0;
    let smoothSeed = 0;
    for (let i = 0; i < period; i += 1) {
      const white = Math.random() * 2 - 1;
      prevSeed = prevSeed * 0.78 + white * 0.22;
      smoothSeed = smoothSeed * 0.62 + prevSeed * 0.38;
      data[i] = smoothSeed * 0.9;
    }

    const damping = 0.9952;
    for (let i = period; i < len; i += 1) {
      data[i] = damping * 0.5 * (data[i - period] + data[i - period - 1 >= 0 ? i - period - 1 : 0]);
    }

    this.guitarBuffers.set(midi, buf);
    return buf;
  }

  private playGuitarPluck(midi: number, startTime: number, gainLevel = 0.16) {
    const ctx = this.ctx;
    if (!ctx || !this.guitarBus || this.mixer.guitar <= 0.01) return;
    const buf = this.getGuitarBuffer(midi);
    if (!buf) return;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    // Slight warm tape wobble drift
    const wobble = this.getWobbleDetune(startTime);
    if (wobble !== 0) {
      src.detune.setValueAtTime(wobble * 0.65, startTime);
    }

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(gainLevel, startTime + 0.022);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 2.0);

    src.connect(env);
    env.connect(this.guitarBus);
    src.start(startTime);
    src.stop(startTime + 2.15);
  }

  private playTone(
    bus: GainNode | null,
    midi: number,
    startTime: number,
    duration: number,
    peakGain: number,
    type: OscillatorType = "triangle",
    cutoff = 1100
  ) {
    const ctx = this.ctx;
    if (!ctx || !bus) return;

    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(midiToHz(midi), startTime);
    osc.detune.setValueAtTime(this.getWobbleDetune(startTime), startTime);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff, startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(260, cutoff * 0.48), startTime + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.06);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0005, peakGain * 0.45), startTime + duration * 0.55);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(bus);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  private playKick(time: number) {
    const ctx = this.ctx;
    if (!ctx || !this.drumsBus) return;

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(148, time);
    osc.frequency.exponentialRampToValueAtTime(46, time + 0.13);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.62, time + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.28);

    osc.connect(env);
    env.connect(this.drumsBus);
    osc.start(time);
    osc.stop(time + 0.3);

    // Subtle soft beater thump for clarity on laptop/phone speakers
    const thump = ctx.createOscillator();
    thump.type = "triangle";
    thump.frequency.setValueAtTime(220, time);
    thump.frequency.exponentialRampToValueAtTime(85, time + 0.04);
    const thumpEnv = ctx.createGain();
    thumpEnv.gain.setValueAtTime(0.18, time);
    thumpEnv.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);
    thump.connect(thumpEnv);
    thumpEnv.connect(this.drumsBus);
    thump.start(time);
    thump.stop(time + 0.05);
  }

  private playSnare(time: number) {
    const ctx = this.ctx;
    if (!ctx || !this.drumsBus || !this.noiseBuf) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1650;
    filter.Q.value = 0.65;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.38, time);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.15);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.drumsBus);
    src.start(time);

    // Warm dusty snare body
    const body = ctx.createOscillator();
    body.type = "triangle";
    body.frequency.setValueAtTime(205, time);
    body.frequency.exponentialRampToValueAtTime(108, time + 0.08);
    const bodyEnv = ctx.createGain();
    bodyEnv.gain.setValueAtTime(0.22, time);
    bodyEnv.gain.exponentialRampToValueAtTime(0.0001, time + 0.095);
    body.connect(bodyEnv);
    bodyEnv.connect(this.drumsBus);
    body.start(time);
    body.stop(time + 0.105);
  }

  private playHat(time: number) {
    const ctx = this.ctx;
    if (!ctx || !this.drumsBus || !this.noiseBuf) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 3200;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.18, time);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.065);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.drumsBus);
    src.start(time);
  }

  previewDrum(lane: "kick" | "snare" | "hat") {
    const ctx = this.ensureContext();
    if (!ctx || !this.drumsBus) return;
    const trigger = () => {
      if (!this.ctx || !this.drumsBus) return;
      if (this.drumsBus.gain.value <= 0.01) {
        this.drumsBus.gain.setTargetAtTime(Math.max(0.78, this.mixer.drums), this.ctx.currentTime, 0.01);
      }
      const now = this.ctx.currentTime + 0.01;
      if (lane === "kick") this.playKick(now);
      else if (lane === "snare") this.playSnare(now);
      else this.playHat(now);
    };
    if (ctx.state === "suspended") {
      void ctx.resume().then(trigger);
    } else {
      trigger();
    }
  }

  private scheduleStep() {
    if (!this.running || !this.track || !this.ctx) return;

    const stepsCount = this.track.steps.length;
    const currentBar = this.barIndex % stepsCount;
    const barData = this.track.steps[currentBar];
    const subStep = this.stepInBar;
    const bpm = Math.max(46, Math.min(110, this.feel.bpm));
    const beatSec = 60 / bpm;
    const sixteenthSec = beatSec / 4;
    const barSec = beatSec * (barData.beats ?? 4);

    // Subtle swing pushes odd 16th notes late for a laid-back lo-fi pocket
    const swingOffset = subStep % 2 === 1 ? this.feel.swing * sixteenthSec * 0.45 : 0;
    const hitTime = this.ctx.currentTime + 0.025 + swingOffset;

    // On downbeat of each bar: warm electric-piano chord pad + Rhodes bell + sub bass
    if (subStep === 0) {
      barData.chord.forEach((midi, idx) => {
        const stagger = idx * 0.028;
        this.playTone(
          this.keysBus,
          midi,
          hitTime + stagger,
          barSec * 1.05,
          0.17 / Math.sqrt(barData.chord.length),
          "triangle",
          1150
        );
        this.playTone(
          this.keysBus,
          midi + 12,
          hitTime + stagger,
          Math.min(1.5, barSec * 0.45),
          0.036 / Math.sqrt(barData.chord.length),
          "sine",
          1600
        );
      });

      const rootMidi = barData.chord[0];
      if (typeof rootMidi === "number") {
        this.playTone(this.bassBus, rootMidi - 12, hitTime, barSec * 0.96, 0.16, "sine", 340);
      }
    }

    // Gentle hymn/ambient melody notes on quarter beats (steps 0, 4, 8, 12)
    if (subStep % 4 === 0) {
      const mIdx = subStep / 4;
      const midi = barData.melody[mIdx];
      if (midi !== null && midi !== undefined) {
        const noteLen = barSec / Math.max(1, barData.melody.length);
        this.playTone(this.melodyBus, midi, hitTime, noteLen * 1.85, 0.16, "sine", 2100);
      }
    }

    // Warm fingerpicked acoustic guitar arpeggio weaving across 8th-note steps
    if (subStep % 2 === 0 && barData.chord.length > 0) {
      const pattern = [0, 1, 2, 3, 0, 2, 1, 3];
      const slot = subStep / 2;
      const noteIdx = pattern[slot % pattern.length] % barData.chord.length;
      const rawMidi = barData.chord[noteIdx];
      if (typeof rawMidi === "number") {
        // Keep acoustic picking right in the warm mid-register (C3–G4)
        const guitarMidi = rawMidi < 50 ? rawMidi + 12 : rawMidi > 67 ? rawMidi - 12 : rawMidi;
        const humanOffset = slot === 0 ? 0.012 : Math.random() * 0.012;
        const vel = slot === 0 ? 0.2 : slot === 4 ? 0.16 : 0.12 + Math.random() * 0.03;
        this.playGuitarPluck(guitarMidi, hitTime + humanOffset, vel);
      }
    }

    // Live 16-step drum sequencer
    if (this.drums.kick[subStep]) this.playKick(hitTime);
    if (this.drums.snare[subStep]) this.playSnare(hitTime);
    if (this.drums.hat[subStep]) this.playHat(hitTime);

    this.onProgress?.(currentBar, stepsCount, subStep);

    if (subStep === 15) {
      this.stepInBar = 0;
      this.barIndex = (currentBar + 1) % stepsCount;
    } else {
      this.stepInBar = subStep + 1;
    }

    this.stepTimer = window.setTimeout(() => {
      this.scheduleStep();
    }, sixteenthSec * 1000);
  }

  start(
    track: SynthTrack,
    onProgress?: (barIndex: number, totalBars: number, stepInBar: number) => void
  ) {
    this.stopTimer();
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.track?.id !== track.id) {
      this.barIndex = 0;
      this.stepInBar = 0;
    }
    this.track = track;
    this.onProgress = onProgress;
    this.running = true;
    this.updateMixGains();
    if (ctx.state === "suspended") {
      void ctx.resume().then(() => {
        if (this.running) this.scheduleStep();
      });
    } else {
      this.scheduleStep();
    }
  }

  setTrack(track: SynthTrack) {
    this.track = track;
    this.barIndex = 0;
    this.stepInBar = 0;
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
    this.barIndex = 0;
    this.stepInBar = 0;
    if (this.ctx && this.ctx.state === "running") {
      void this.ctx.suspend();
    }
  }

  setVolume(next: number) {
    this.volume = Math.max(0, Math.min(1, next));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.95, this.ctx.currentTime, 0.04);
    }
  }

  setMixer(next: StationMixer) {
    this.mixer = { ...next };
    this.updateMixGains();
  }

  setFeel(next: StationFeel) {
    this.feel = { ...next };
    if (this.masterFilter && this.ctx) {
      this.masterFilter.frequency.setTargetAtTime(
        Math.max(320, Math.min(4000, this.feel.filterHz)),
        this.ctx.currentTime,
        0.06
      );
    }
    if (this.drumFilter && this.ctx) {
      this.drumFilter.frequency.setTargetAtTime(
        Math.max(3200, Math.min(12000, this.feel.filterHz * 4.2)),
        this.ctx.currentTime,
        0.06
      );
    }
    if (this.guitarFilter && this.ctx) {
      this.guitarFilter.frequency.setTargetAtTime(
        Math.max(1350, Math.min(4200, this.feel.filterHz * 1.45)),
        this.ctx.currentTime,
        0.06
      );
    }
  }

  setDrums(next: DrumPattern) {
    this.drums = cloneDrumPattern(next);
  }

  setVinyl(enabled: boolean) {
    this.mixer.vinyl = enabled ? Math.max(0.42, this.mixer.vinyl || 0.42) : 0;
    this.updateMixGains();
  }

  setRain(enabled: boolean) {
    this.mixer.rain = enabled ? Math.max(0.48, this.mixer.rain || 0.48) : 0;
    this.updateMixGains();
  }

  setBeats(enabled: boolean) {
    this.mixer.drums = enabled ? Math.max(0.72, this.mixer.drums || 0.72) : 0;
    this.updateMixGains();
  }

  private updateMixGains() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (this.keysBus) this.keysBus.gain.setTargetAtTime(this.mixer.keys, t, 0.04);
    if (this.melodyBus) this.melodyBus.gain.setTargetAtTime(this.mixer.melody, t, 0.04);
    if (this.bassBus) this.bassBus.gain.setTargetAtTime(this.mixer.bass, t, 0.04);
    if (this.guitarBus) this.guitarBus.gain.setTargetAtTime(this.mixer.guitar, t, 0.04);
    if (this.drumsBus) this.drumsBus.gain.setTargetAtTime(this.mixer.drums, t, 0.04);
    if (this.vinylGain) {
      this.vinylGain.gain.setTargetAtTime(this.running ? this.mixer.vinyl * 0.28 : 0, t, 0.08);
    }
    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(this.running ? this.mixer.rain * 0.34 : 0, t, 0.12);
    }
    if (this.windGain) {
      this.windGain.gain.setTargetAtTime(this.running ? this.mixer.wind * 0.26 : 0, t, 0.18);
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
      this.masterFilter = null;
      this.drumFilter = null;
      this.guitarFilter = null;
      this.keysBus = null;
      this.melodyBus = null;
      this.bassBus = null;
      this.guitarBus = null;
      this.drumsBus = null;
      this.vinylGain = null;
      this.rainGain = null;
      this.windGain = null;
      this.noiseBuf = null;
      this.guitarBuffers.clear();
    }
  }
}
