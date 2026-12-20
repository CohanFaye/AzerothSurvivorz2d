import {
  getPickupComboFreq,
  getTrackPattern,
  midiToFreq,
  MusicTrack,
  TrackPattern,
} from './music';
import { ClassDef, SpellKind } from './types';

export type SpellSoundKind = 'cleave' | 'dash' | 'nova' | 'aoe' | 'beam' | 'proj';
export type HitSoundKind = 'melee' | 'spell';
export type WeaponSoundKind = ClassDef['weapon'];

export function canPlaySound(lastAt: number, now: number, cooldownMs: number): boolean {
  if (cooldownMs <= 0) return true;
  if (!Number.isFinite(lastAt)) return true;
  return now - lastAt >= cooldownMs;
}

export function getSpellSoundKind(kind?: SpellKind | string): SpellSoundKind {
  switch (kind) {
    case 'cleave':
      return 'cleave';
    case 'dash':
      return 'dash';
    case 'nova':
      return 'nova';
    case 'aoe':
      return 'aoe';
    case 'beam':
      return 'beam';
    default:
      return 'proj';
  }
}

interface ToneOptions {
  freq: number;
  type: OscillatorType;
  dur: number;
  vol: number;
  slideTo?: number;
  jitter?: number;
  delay?: number;
  atTime?: number;
  attack?: number;
  detune?: number;
  filterFreq?: number;
  filterType?: BiquadFilterType;
  filterEndFreq?: number;
  q?: number;
  vibratoHz?: number;
  vibratoDepth?: number;
  bus?: 'sfx' | 'music' | 'punch';
  reverb?: number;
}

interface NoiseOptions {
  dur: number;
  vol: number;
  filterType: BiquadFilterType;
  freqStart: number;
  freqEnd?: number;
  q?: number;
  delay?: number;
  atTime?: number;
  attack?: number;
  pink?: boolean;
  bus?: 'sfx' | 'music' | 'punch';
  reverb?: number;
}

const LOOKAHEAD_SEC = 0.14;
const SCHEDULER_INTERVAL_MS = 32;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private musicGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private sfxGain: GainNode | null = null;
  private punchGain: GainNode | null = null;
  private driveShaper: WaveShaperNode | null = null;
  private reverb: ConvolverNode | null = null;
  private reverbGain: GainNode | null = null;
  private whiteNoise: AudioBuffer | null = null;
  private pinkNoise: AudioBuffer | null = null;

  private muted = false;
  private musicVolume = 0.72;
  private sfxVolume = 0.85;
  private gestureUnlocked = false;
  private lastPlayed = new Map<string, number>();

  // Dynamic music state
  private currentTrack: MusicTrack = 'none';
  private musicIntensity = 1;
  private musicDucked = false;
  private schedulerId: number | null = null;
  private stepIndex = 0;
  private nextStepTime = 0;

  // Musical pickup combo state (Vampire Survivors-style ascending pentatonic)
  private pickupCombo = 0;
  private lastPickupAt = -Infinity;

  public isMuted(): boolean {
    return this.muted;
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public setMuted(val: boolean): void {
    this.muted = val;
    this.syncBusGains();
  }

  public setMusicVolume(val: number): void {
    this.musicVolume = Math.max(0, Math.min(1, Number.isFinite(val) ? val : 0.72));
    this.syncBusGains();
  }

  public setSfxVolume(val: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, Number.isFinite(val) ? val : 0.85));
    this.syncBusGains();
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.unlock();
      this.uiClick();
    }
    return this.muted;
  }

  public setMusicTrack(track: MusicTrack): void {
    if (track === this.currentTrack) return;
    this.currentTrack = track;
    this.stepIndex = 0;
    if (this.ctx) {
      this.nextStepTime = this.ctx.currentTime + 0.04;
    }
    this.syncBusGains();
    if (track !== 'none') {
      this.ensureScheduler();
    }
  }

  public setMusicIntensity(level: number): void {
    this.musicIntensity = Math.max(1, Math.min(4, Math.floor(level)));
  }

  public setMusicDuck(ducked: boolean): void {
    if (ducked === this.musicDucked) return;
    this.musicDucked = ducked;
    this.syncBusGains();
  }

  public getMusicTrack(): MusicTrack {
    return this.currentTrack;
  }

  public unlock(): AudioContext | null {
    this.gestureUnlocked = true;
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        this.buildBus(this.ctx);
        this.nextStepTime = this.ctx.currentTime + 0.05;
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.syncBusGains();
      if (this.currentTrack !== 'none') {
        this.ensureScheduler();
      }
    } catch {
      return null;
    }
    return this.ctx;
  }

  private buildBus(c: AudioContext): void {
    const comp = c.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-14, c.currentTime);
    comp.knee.setValueAtTime(16, c.currentTime);
    comp.ratio.setValueAtTime(5, c.currentTime);
    comp.attack.setValueAtTime(0.004, c.currentTime);
    comp.release.setValueAtTime(0.16, c.currentTime);

    const master = c.createGain();
    master.gain.setValueAtTime(this.muted ? 0 : 0.88, c.currentTime);

    const sfxGain = c.createGain();
    sfxGain.gain.setValueAtTime(this.sfxVolume, c.currentTime);

    // Warm analog soft-clip bus — glues heavy impacts without harsh fizzy buzz
    const punchGain = c.createGain();
    punchGain.gain.setValueAtTime(1.12, c.currentTime);
    const driveShaper = c.createWaveShaper();
    driveShaper.curve = this.createDriveCurve(1.45);
    driveShaper.oversample = '2x';
    const punchTrim = c.createGain();
    punchTrim.gain.setValueAtTime(0.94, c.currentTime);
    punchGain.connect(driveShaper);
    driveShaper.connect(punchTrim);
    punchTrim.connect(sfxGain);

    const musicFilter = c.createBiquadFilter();
    musicFilter.type = 'lowpass';
    musicFilter.frequency.setValueAtTime(this.musicDucked ? 980 : 18000, c.currentTime);
    musicFilter.Q.setValueAtTime(0.6, c.currentTime);

    const musicGain = c.createGain();
    musicGain.gain.setValueAtTime(this.computeEffectiveMusicGain(), c.currentTime);

    // Lush algorithmic stereo fantasy-hall reverb (zero external files)
    const reverb = c.createConvolver();
    reverb.buffer = this.createHallImpulse(c, 1.65, 2.8);
    const reverbGain = c.createGain();
    reverbGain.gain.setValueAtTime(0.32, c.currentTime);

    musicGain.connect(musicFilter);
    musicFilter.connect(master);

    sfxGain.connect(master);
    reverb.connect(reverbGain);
    reverbGain.connect(master);

    master.connect(comp);
    comp.connect(c.destination);

    this.compressor = comp;
    this.masterGain = master;
    this.sfxGain = sfxGain;
    this.punchGain = punchGain;
    this.driveShaper = driveShaper;
    this.musicGain = musicGain;
    this.musicFilter = musicFilter;
    this.reverb = reverb;
    this.reverbGain = reverbGain;

    // Pre-generate 1.2s white & pink-ish noise buffers
    const len = Math.floor(c.sampleRate * 1.2);
    const white = c.createBuffer(1, len, c.sampleRate);
    const wData = white.getChannelData(0);
    for (let i = 0; i < len; i++) {
      wData[i] = Math.random() * 2 - 1;
    }
    this.whiteNoise = white;

    const pink = c.createBuffer(1, len, c.sampleRate);
    const pData = pink.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0;
    for (let i = 0; i < len; i++) {
      const wn = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + wn * 0.029;
      b1 = 0.985 * b1 + wn * 0.032;
      b2 = 0.95 * b2 + wn * 0.048;
      pData[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + wn * 0.18) * 1.8));
    }
    this.pinkNoise = pink;
  }

  private createDriveCurve(amount: number): Float32Array<ArrayBuffer> {
    const samples = 256;
    const buffer = new ArrayBuffer(samples * 4);
    const curve = new Float32Array(buffer);
    const k = Math.max(0.1, amount);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = Math.tanh(x * k) / Math.tanh(k);
    }
    return curve;
  }

  private createHallImpulse(c: AudioContext, durationSec: number, decay: number): AudioBuffer {
    const length = Math.max(1, Math.floor(c.sampleRate * durationSec));
    const impulse = c.createBuffer(2, length, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay) * Math.min(1, i / (c.sampleRate * 0.015));
        const white = Math.random() * 2 - 1;
        // Gentle lowpass smoothing so tail feels like warm stone hall
        lp = lp * 0.62 + white * 0.38;
        data[i] = lp * env;
      }
    }
    return impulse;
  }

  private computeEffectiveMusicGain(): number {
    if (this.currentTrack === 'none') return 0;
    const base = this.musicVolume * 0.42;
    return this.musicDucked ? base * 0.45 : base;
  }

  private syncBusGains(): void {
    const c = this.ctx;
    if (!c) return;
    const t = c.currentTime;
    try {
      this.masterGain?.gain.setTargetAtTime(this.muted ? 0 : 0.88, t, 0.02);
      this.sfxGain?.gain.setTargetAtTime(this.sfxVolume, t, 0.02);
      this.musicGain?.gain.setTargetAtTime(this.computeEffectiveMusicGain(), t, 0.06);
      this.musicFilter?.frequency.setTargetAtTime(this.musicDucked ? 980 : 18000, t, 0.08);
    } catch {
      // Ignore audio scheduling errors
    }
  }

  private ensureScheduler(): void {
    if (typeof window === 'undefined' || this.schedulerId !== null) return;
    this.schedulerId = window.setInterval(() => this.tickScheduler(), SCHEDULER_INTERVAL_MS);
  }

  private tickScheduler(): void {
    if (this.muted || !this.gestureUnlocked || this.currentTrack === 'none') {
      if (this.ctx) {
        this.nextStepTime = this.ctx.currentTime + 0.05;
      }
      return;
    }
    const c = this.ctx;
    if (!c || c.state !== 'running') return;

    const pattern = getTrackPattern(this.currentTrack);
    const stepDur = 60 / pattern.bpm / 4; // 16th-note duration

    // Guard against huge drift when tab was backgrounded
    if (this.nextStepTime < c.currentTime - 0.1) {
      this.nextStepTime = c.currentTime + 0.02;
    }

    while (this.nextStepTime < c.currentTime + LOOKAHEAD_SEC) {
      this.scheduleStep(pattern, this.stepIndex, this.nextStepTime, stepDur);
      this.stepIndex = (this.stepIndex + 1) % pattern.totalSteps;
      this.nextStepTime += stepDur;
    }
  }

  private scheduleStep(pattern: TrackPattern, step: number, atTime: number, stepDur: number): void {
    const bar = Math.floor(step / pattern.stepsPerBar);
    const beatStep = step % pattern.stepsPerBar;
    const chord = pattern.chords[bar % pattern.chords.length];

    if (pattern.id === 'menu') {
      this.scheduleMenuStep(pattern, step, bar, beatStep, chord, atTime, stepDur);
    } else if (pattern.id === 'boss') {
      this.scheduleBossStep(pattern, step, bar, beatStep, chord, atTime, stepDur);
    } else {
      this.scheduleBattleStep(pattern, step, bar, beatStep, chord, atTime, stepDur);
    }
  }

  private scheduleMenuStep(
    pattern: TrackPattern,
    step: number,
    bar: number,
    beatStep: number,
    chord: TrackPattern['chords'][number],
    atTime: number,
    stepDur: number
  ): void {
    // Lush warm string pad chord per bar
    if (beatStep === 0) {
      const barDur = stepDur * 16;
      this.playTone({
        freq: midiToFreq(chord.root),
        type: 'triangle',
        dur: barDur * 0.98,
        vol: 0.22,
        atTime,
        attack: 0.18,
        filterFreq: 420,
        bus: 'music',
        reverb: 0.35,
      });
      chord.tones.forEach((m, i) => {
        this.playTone({
          freq: midiToFreq(m),
          type: 'sawtooth',
          dur: barDur * 0.98,
          vol: 0.042,
          atTime,
          attack: 0.35,
          detune: (i - 1.5) * 6,
          filterFreq: 860,
          filterEndFreq: 620,
          bus: 'music',
          reverb: 0.55,
        });
      });
    }

    // Rolling plucked harp/lute arpeggio (every 8th note)
    if (beatStep % 2 === 0) {
      const arpNote = chord.arp[Math.floor(beatStep / 2) % chord.arp.length];
      this.playTone({
        freq: midiToFreq(arpNote),
        type: 'triangle',
        dur: stepDur * 3.8,
        vol: 0.11,
        atTime,
        attack: 0.008,
        filterFreq: 2600,
        filterEndFreq: 950,
        bus: 'music',
        reverb: 0.5,
      });
      // Delicate sparkling upper harmonic
      this.playTone({
        freq: midiToFreq(arpNote + 12),
        type: 'sine',
        dur: stepDur * 2.2,
        vol: 0.032,
        atTime,
        attack: 0.006,
        bus: 'music',
        reverb: 0.6,
      });
    }

    // Noble tavern bodhran / soft low drum pulse
    if (pattern.kickSteps.includes(beatStep)) {
      this.playKick(atTime, 0.16, 86, 42, 0.24, 'music');
    }
    if (pattern.hatSteps.includes(beatStep)) {
      this.playNoise({
        dur: 0.075,
        vol: 0.028,
        filterType: 'bandpass',
        freqStart: 3200,
        q: 1.8,
        atTime,
        bus: 'music',
      });
    }

    // Heroic horn swell accent on bars 0 & 4
    if (beatStep === 0 && pattern.brassHitBars.includes(bar)) {
      this.playTone({
        freq: midiToFreq(chord.root + 12),
        type: 'sawtooth',
        dur: stepDur * 10,
        vol: 0.075,
        atTime,
        attack: 0.18,
        filterFreq: 1100,
        filterEndFreq: 520,
        bus: 'music',
        reverb: 0.6,
      });
    }

    // Soaring flute/horn melody with expressive vibrato
    for (const n of pattern.melody) {
      if (n.step === step) {
        const dur = n.len * stepDur * 0.96;
        const v = (n.vel ?? 0.85) * 0.135;
        this.playTone({
          freq: midiToFreq(n.midi),
          type: 'triangle',
          dur,
          vol: v,
          atTime,
          attack: 0.045,
          vibratoHz: 5.2,
          vibratoDepth: 4.5,
          filterFreq: 2400,
          bus: 'music',
          reverb: 0.62,
        });
        this.playTone({
          freq: midiToFreq(n.midi),
          type: 'sine',
          dur: dur * 0.92,
          vol: v * 0.45,
          atTime,
          attack: 0.055,
          bus: 'music',
          reverb: 0.5,
        });
      }
    }

    // Warm lower harmony line
    for (const n of pattern.counter) {
      if (n.step === step) {
        this.playTone({
          freq: midiToFreq(n.midi),
          type: 'sine',
          dur: n.len * stepDur * 0.95,
          vol: (n.vel ?? 0.55) * 0.065,
          atTime,
          attack: 0.2,
          bus: 'music',
          reverb: 0.55,
        });
      }
    }
  }

  private scheduleBattleStep(
    pattern: TrackPattern,
    step: number,
    bar: number,
    beatStep: number,
    chord: TrackPattern['chords'][number],
    atTime: number,
    stepDur: number
  ): void {
    const intensity = this.musicIntensity;

    // Punchy Vampire Survivors + Taiko drum groove
    if (pattern.kickSteps.includes(beatStep)) {
      this.playKick(atTime, beatStep % 4 === 0 ? 0.3 : 0.2, 138, 42, 0.18, 'music');
    }
    if (pattern.snareSteps.includes(beatStep)) {
      this.playSnare(atTime, 0.17, 'music');
    }
    if (intensity >= 2 && pattern.hatSteps.includes(beatStep)) {
      const open = beatStep === 14 || beatStep === 6;
      this.playHat(atTime, open ? 0.065 : 0.04, open ? 0.11 : 0.04, 'music');
    }

    // Relentless galloping octave bassline (8th notes)
    if (beatStep % 2 === 0) {
      const octaveUp = (beatStep / 2) % 2 === 1;
      const bassMidi = octaveUp ? chord.root + 12 : chord.root;
      this.playTone({
        freq: midiToFreq(bassMidi),
        type: 'sawtooth',
        dur: stepDur * 1.75,
        vol: octaveUp ? 0.14 : 0.185,
        atTime,
        attack: 0.005,
        filterFreq: octaveUp ? 780 : 540,
        filterEndFreq: 210,
        q: 1.8,
        bus: 'music',
      });
    }

    // Iconic Baroque harpsichord / VS-style 16th-note arpeggio!
    const arpMidi = chord.arp[beatStep % chord.arp.length];
    const arpVol = intensity >= 2 ? 0.092 : 0.072;
    this.playTone({
      freq: midiToFreq(arpMidi),
      type: 'sawtooth',
      dur: stepDur * 0.92,
      vol: arpVol,
      atTime,
      attack: 0.003,
      filterFreq: 3200,
      filterEndFreq: 1100,
      q: 1.4,
      bus: 'music',
      reverb: 0.25,
    });

    // Sweeping dark orchestral pad / brass stab on bar downbeat
    if (beatStep === 0) {
      const isHit = pattern.brassHitBars.includes(bar);
      chord.tones.forEach((m, i) => {
        this.playTone({
          freq: midiToFreq(m),
          type: 'sawtooth',
          dur: stepDur * (isHit ? 6.5 : 15),
          vol: isHit ? 0.055 : 0.036,
          atTime,
          attack: isHit ? 0.02 : 0.16,
          detune: (i - 1.5) * 7,
          filterFreq: isHit ? 1650 : 900,
          filterEndFreq: 420,
          bus: 'music',
          reverb: 0.42,
        });
      });
    }

    // Soaring heroic lead melody!
    for (const n of pattern.melody) {
      if (n.step === step) {
        const dur = n.len * stepDur * 0.94;
        const v = (n.vel ?? 0.9) * (intensity >= 2 ? 0.13 : 0.105);
        this.playTone({
          freq: midiToFreq(n.midi),
          type: 'sawtooth',
          dur,
          vol: v,
          atTime,
          attack: 0.012,
          detune: -5,
          vibratoHz: 5.5,
          vibratoDepth: 5,
          filterFreq: 2800,
          filterEndFreq: 1600,
          bus: 'music',
          reverb: 0.34,
        });
        this.playTone({
          freq: midiToFreq(n.midi),
          type: 'triangle',
          dur,
          vol: v * 0.72,
          atTime,
          attack: 0.012,
          detune: 6,
          bus: 'music',
          reverb: 0.3,
        });
        // Intensity 3+: add epic octave-above lead doubling!
        if (intensity >= 3) {
          this.playTone({
            freq: midiToFreq(n.midi + 12),
            type: 'sine',
            dur: dur * 0.9,
            vol: v * 0.36,
            atTime,
            attack: 0.015,
            bus: 'music',
            reverb: 0.4,
          });
        }
      }
    }

    // Heroic horn countermelody
    if (intensity >= 2) {
      for (const n of pattern.counter) {
        if (n.step === step) {
          this.playTone({
            freq: midiToFreq(n.midi),
            type: 'sawtooth',
            dur: n.len * stepDur * 0.92,
            vol: (n.vel ?? 0.7) * 0.065,
            atTime,
            attack: 0.06,
            filterFreq: 1150,
            filterEndFreq: 640,
            bus: 'music',
            reverb: 0.4,
          });
        }
      }
    }
  }

  private scheduleBossStep(
    pattern: TrackPattern,
    step: number,
    _bar: number,
    beatStep: number,
    chord: TrackPattern['chords'][number],
    atTime: number,
    stepDur: number
  ): void {
    // Double-kick war-drum assault
    if (pattern.kickSteps.includes(beatStep)) {
      this.playKick(atTime, beatStep % 4 === 0 ? 0.35 : 0.22, 152, 38, 0.16, 'music');
    }
    if (pattern.snareSteps.includes(beatStep)) {
      this.playSnare(atTime, 0.21, 'music');
    }
    if (pattern.hatSteps.includes(beatStep)) {
      this.playHat(atTime, beatStep % 4 === 2 ? 0.068 : 0.038, beatStep % 4 === 2 ? 0.095 : 0.032, 'music');
    }
    // Crash cymbal accent every 2 bars
    if (beatStep === 0 && (step / 16) % 2 === 0) {
      this.playNoise({
        dur: 0.55,
        vol: 0.12,
        filterType: 'highpass',
        freqStart: 4200,
        atTime,
        bus: 'music',
        reverb: 0.45,
      });
    }

    // Relentless chugging Phrygian bass riff
    const accent = beatStep === 0 || beatStep === 6 || beatStep === 12;
    this.playTone({
      freq: midiToFreq(accent ? chord.root : chord.root + (beatStep % 2 === 1 ? 12 : 0)),
      type: 'sawtooth',
      dur: stepDur * 0.92,
      vol: accent ? 0.2 : 0.125,
      atTime,
      attack: 0.002,
      filterFreq: accent ? 950 : 520,
      filterEndFreq: 180,
      q: 2.2,
      bus: 'music',
    });

    // Frantic gothic harpsichord/organ 16th-note runs
    const arpMidi = chord.arp[beatStep % chord.arp.length];
    this.playTone({
      freq: midiToFreq(arpMidi),
      type: 'square',
      dur: stepDur * 0.85,
      vol: 0.065,
      atTime,
      attack: 0.002,
      filterFreq: 2600,
      filterEndFreq: 950,
      bus: 'music',
      reverb: 0.28,
    });

    // Massive cathedral brass/organ stab every bar
    if (beatStep === 0) {
      chord.tones.forEach((m, i) => {
        this.playTone({
          freq: midiToFreq(m),
          type: 'sawtooth',
          dur: stepDur * 10,
          vol: 0.056,
          atTime,
          attack: 0.015,
          detune: (i - 1.5) * 9,
          filterFreq: 1950,
          filterEndFreq: 540,
          bus: 'music',
          reverb: 0.48,
        });
      });
    }

    // Screaming heroic/menacing boss lead melody
    for (const n of pattern.melody) {
      if (n.step === step) {
        const dur = n.len * stepDur * 0.95;
        const v = (n.vel ?? 1.0) * 0.135;
        this.playTone({
          freq: midiToFreq(n.midi),
          type: 'sawtooth',
          dur,
          vol: v,
          atTime,
          attack: 0.008,
          detune: -7,
          vibratoHz: 6.2,
          vibratoDepth: 6,
          filterFreq: 3400,
          filterEndFreq: 1700,
          bus: 'music',
          reverb: 0.36,
        });
        this.playTone({
          freq: midiToFreq(n.midi - 12),
          type: 'sawtooth',
          dur,
          vol: v * 0.5,
          atTime,
          attack: 0.01,
          detune: 7,
          filterFreq: 1600,
          bus: 'music',
          reverb: 0.32,
        });
      }
    }
  }

  private playKick(
    atTime: number,
    vol: number,
    startFreq: number,
    endFreq: number,
    dur: number,
    bus: 'sfx' | 'music'
  ): void {
    this.playTone({
      freq: startFreq,
      slideTo: endFreq,
      type: 'sine',
      dur,
      vol,
      atTime,
      attack: 0.002,
      bus,
    });
    this.playNoise({
      dur: 0.025,
      vol: vol * 0.3,
      filterType: 'bandpass',
      freqStart: 2400,
      q: 1.5,
      atTime,
      bus,
    });
  }

  private playSnare(atTime: number, vol: number, bus: 'sfx' | 'music'): void {
    this.playNoise({
      dur: 0.13,
      vol,
      filterType: 'bandpass',
      freqStart: 1950,
      freqEnd: 900,
      q: 0.9,
      atTime,
      bus,
      reverb: 0.22,
    });
    this.playTone({
      freq: 210,
      slideTo: 110,
      type: 'triangle',
      dur: 0.085,
      vol: vol * 0.65,
      atTime,
      attack: 0.002,
      bus,
    });
  }

  private playHat(atTime: number, vol: number, dur: number, bus: 'sfx' | 'music'): void {
    this.playNoise({
      dur,
      vol,
      filterType: 'highpass',
      freqStart: 6200,
      atTime,
      attack: 0.001,
      bus,
    });
  }

  private getReadyContext(): AudioContext | null {
    if (this.muted || !this.gestureUnlocked) return null;
    const c = this.ctx;
    if (!c || !this.masterGain) return null;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    return c;
  }

  private throttle(key: string, cooldownMs: number): boolean {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const prev = this.lastPlayed.get(key) ?? -Infinity;
    if (!canPlaySound(prev, now, cooldownMs)) return false;
    this.lastPlayed.set(key, now);
    return true;
  }

  private routeOutput(
    c: AudioContext,
    node: AudioNode,
    bus: 'sfx' | 'music' | 'punch',
    reverbAmt: number
  ): void {
    const target =
      bus === 'music' ? this.musicGain : bus === 'punch' ? this.punchGain || this.sfxGain : this.sfxGain;
    if (target) node.connect(target);
    if (reverbAmt > 0 && this.reverb) {
      const send = c.createGain();
      send.gain.setValueAtTime(
        reverbAmt * (bus === 'music' ? (this.musicDucked ? 0.35 : 0.75) : 0.6),
        c.currentTime
      );
      node.connect(send);
      send.connect(this.reverb);
    }
  }

  private playTone(opts: ToneOptions): void {
    const c = this.getReadyContext();
    if (!c || !this.masterGain) return;
    try {
      const {
        freq,
        type,
        dur,
        vol,
        slideTo,
        jitter = 0,
        delay = 0,
        atTime,
        attack = 0.005,
        detune = 0,
        filterFreq,
        filterType = 'lowpass',
        filterEndFreq,
        q = 1,
        vibratoHz,
        vibratoDepth,
        bus = 'sfx',
        reverb = 0,
      } = opts;

      const t0 = atTime !== undefined ? Math.max(c.currentTime, atTime) : c.currentTime + delay;
      const tEnd = t0 + dur;
      const mul = jitter > 0 ? 1 + (Math.random() * 2 - 1) * jitter : 1;

      const osc = c.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(24, freq * mul), t0);
      if (detune) osc.detune.setValueAtTime(detune, t0);
      if (slideTo !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(24, slideTo * mul), tEnd);
      }

      let lfo: OscillatorNode | null = null;
      if (vibratoHz && vibratoDepth) {
        lfo = c.createOscillator();
        const lfoGain = c.createGain();
        lfo.frequency.setValueAtTime(vibratoHz, t0);
        lfoGain.gain.setValueAtTime(vibratoDepth, t0);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start(t0);
        lfo.stop(tEnd + 0.02);
      }

      const gain = c.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + Math.min(attack, dur * 0.45));
      gain.gain.exponentialRampToValueAtTime(0.0008, tEnd);

      if (filterFreq) {
        const filter = c.createBiquadFilter();
        filter.type = filterType;
        filter.frequency.setValueAtTime(Math.max(40, filterFreq), t0);
        filter.Q.setValueAtTime(q, t0);
        if (filterEndFreq) {
          filter.frequency.exponentialRampToValueAtTime(Math.max(40, filterEndFreq), tEnd);
        }
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }

      this.routeOutput(c, gain, bus, reverb);
      osc.start(t0);
      osc.stop(tEnd + 0.03);
    } catch {
      // Audio unavailable
    }
  }

  private playNoise(opts: NoiseOptions): void {
    const c = this.getReadyContext();
    if (!c || !this.masterGain) return;
    const buffer = opts.pink ? this.pinkNoise : this.whiteNoise;
    if (!buffer) return;
    try {
      const {
        dur,
        vol,
        filterType,
        freqStart,
        freqEnd,
        q = 1,
        delay = 0,
        atTime,
        attack = 0.004,
        bus = 'sfx',
        reverb = 0,
      } = opts;
      const t0 = atTime !== undefined ? Math.max(c.currentTime, atTime) : c.currentTime + delay;
      const tEnd = t0 + dur;

      const src = c.createBufferSource();
      src.buffer = buffer;

      const filter = c.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(Math.max(40, freqStart), t0);
      filter.Q.setValueAtTime(q, t0);
      if (freqEnd) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), tEnd);
      }

      const gain = c.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + Math.min(attack, dur * 0.45));
      gain.gain.exponentialRampToValueAtTime(0.0008, tEnd);

      src.connect(filter);
      filter.connect(gain);
      this.routeOutput(c, gain, bus, reverb);
      // Randomize buffer start offset so repeated hits never sound like identical frozen noise
      const maxOffset = Math.max(0, buffer.duration - dur - 0.04);
      const offset = maxOffset > 0 && atTime === undefined ? Math.random() * maxOffset : 0;
      src.start(t0, offset);
      src.stop(tEnd + 0.03);
    } catch {
      // Audio unavailable
    }
  }

  // ---- Combat & Spells (heavy saturated punch bus!) ----

  public cast(kind?: SpellKind | string, weapon?: WeaponSoundKind): void {
    const k = getSpellSoundKind(kind);
    if (!this.throttle(`cast_${k}`, k === 'beam' ? 95 : 68)) return;

    if (k === 'cleave') {
      // Crisp weighty melee swing whoosh (stays out of the way of the meaty hit thwack)
      const isHeavy = weapon === 'hammer' || weapon === 'axe';
      const isFast = weapon === 'dagger';
      const pitchMul = isHeavy ? 0.82 : isFast ? 1.32 : 1.0;
      const dur = isFast ? 0.13 : isHeavy ? 0.21 : 0.17;
      // Primary air slash sweeping up then down
      this.playNoise({
        dur: dur * 0.55,
        vol: 0.28,
        filterType: 'bandpass',
        freqStart: 420 * pitchMul,
        freqEnd: 2200 * pitchMul,
        q: 1.05,
        pink: true,
        attack: 0.018,
        bus: 'sfx',
        reverb: 0.16,
      });
      this.playNoise({
        dur: dur * 0.72,
        vol: 0.24,
        filterType: 'bandpass',
        freqStart: 2100 * pitchMul,
        freqEnd: 380 * pitchMul,
        q: 1.1,
        pink: true,
        delay: dur * 0.28,
        attack: 0.01,
        bus: 'sfx',
        reverb: 0.18,
      });
      // Tight steel edge whisper
      this.playNoise({
        dur: dur * 0.48,
        vol: isFast ? 0.14 : 0.085,
        filterType: 'highpass',
        freqStart: 3800 * pitchMul,
        freqEnd: 1650 * pitchMul,
        delay: dur * 0.14,
        attack: 0.008,
        bus: 'sfx',
        reverb: 0.12,
      });
      // Subtle low handle weight (clean triangle, no sawtooth buzz)
      this.playTone({
        freq: 145 * pitchMul,
        type: 'triangle',
        dur: dur * 0.75,
        vol: isHeavy ? 0.18 : 0.12,
        slideTo: 52 * pitchMul,
        jitter: 0.12,
        attack: 0.008,
        bus: 'sfx',
      });
    } else if (k === 'dash') {
      // Thunderous sonic-boom charge
      this.playTone({ freq: 145, type: 'sine', dur: 0.24, vol: 0.36, slideTo: 38, bus: 'punch' });
      this.playNoise({ dur: 0.28, vol: 0.34, filterType: 'bandpass', freqStart: 260, freqEnd: 3200, q: 1.0, pink: true, bus: 'sfx', reverb: 0.26 });
      this.playTone({ freq: 175, type: 'triangle', dur: 0.2, vol: 0.16, slideTo: 520, jitter: 0.06, bus: 'sfx', reverb: 0.18 });
    } else if (k === 'nova') {
      // Earth-splitting shockwave detonation
      this.playTone({ freq: 195, type: 'sine', dur: 0.44, vol: 0.44, slideTo: 26, bus: 'punch' });
      this.playTone({ freq: 130, type: 'sine', dur: 0.5, vol: 0.34, slideTo: 22, delay: 0.025, bus: 'punch' });
      this.playTone({ freq: 340, type: 'sawtooth', dur: 0.34, vol: 0.22, slideTo: 62, filterFreq: 2100, filterEndFreq: 180, q: 2.0, bus: 'punch', reverb: 0.42 });
      this.playNoise({ dur: 0.42, vol: 0.36, filterType: 'lowpass', freqStart: 3200, freqEnd: 180, pink: true, bus: 'sfx', reverb: 0.4 });
      this.playTone({ freq: 1046, type: 'triangle', dur: 0.28, vol: 0.11, slideTo: 420, delay: 0.02, reverb: 0.48 });
    } else if (k === 'aoe') {
      // Cataclysmic meteor / thunder slam
      this.playTone({ freq: 155, type: 'sine', dur: 0.44, vol: 0.44, slideTo: 26, bus: 'punch' });
      this.playTone({ freq: 145, type: 'sawtooth', dur: 0.38, vol: 0.22, slideTo: 36, filterFreq: 720, filterEndFreq: 95, bus: 'punch', reverb: 0.36 });
      this.playNoise({ dur: 0.48, vol: 0.38, filterType: 'lowpass', freqStart: 1650, freqEnd: 135, pink: true, attack: 0.012, bus: 'sfx', reverb: 0.42 });
      this.playNoise({ dur: 0.18, vol: 0.2, filterType: 'highpass', freqStart: 2200, freqEnd: 780, delay: 0.01, reverb: 0.28 });
    } else if (k === 'beam') {
      // Snarling high-voltage railgun / arcane cannon
      this.playTone({ freq: 180, type: 'sine', dur: 0.22, vol: 0.34, slideTo: 42, bus: 'punch' });
      this.playTone({ freq: 520, type: 'sawtooth', dur: 0.28, vol: 0.2, slideTo: 140, jitter: 0.05, filterFreq: 3200, filterEndFreq: 560, bus: 'punch', reverb: 0.3 });
      this.playTone({ freq: 780, type: 'square', dur: 0.22, vol: 0.11, slideTo: 240, detune: 11, filterFreq: 2600, bus: 'sfx' });
      this.playNoise({ dur: 0.24, vol: 0.24, filterType: 'highpass', freqStart: 2400, freqEnd: 950, bus: 'sfx', reverb: 0.26 });
    } else {
      // Punchy crossbow / arcane / frostbolt THWACK-SNAP!
      this.playTone({ freq: 210, type: 'sine', dur: 0.14, vol: 0.32, slideTo: 52, jitter: 0.08, bus: 'punch' });
      this.playTone({ freq: 520, type: 'sawtooth', dur: 0.12, vol: 0.15, slideTo: 145, jitter: 0.09, filterFreq: 1900, filterEndFreq: 420, bus: 'sfx', reverb: 0.18 });
      this.playNoise({ dur: 0.1, vol: 0.24, filterType: 'bandpass', freqStart: 2800, freqEnd: 650, q: 1.15, bus: 'sfx', reverb: 0.16 });
      this.playTone({ freq: 980, type: 'triangle', dur: 0.075, vol: 0.07, slideTo: 360, jitter: 0.07 });
    }
  }

  public hit(kind: HitSoundKind = 'melee', weapon?: WeaponSoundKind): void {
    if (!this.throttle('hit', kind === 'melee' ? 56 : 52)) return;

    if (kind === 'melee') {
      // Authentic WoW-style meaty weapon impact: clean chest-thump + tight slap crack + woody/steel bite
      const isHammer = weapon === 'hammer';
      const isDagger = weapon === 'dagger';
      const isBlade = weapon === 'axe' || weapon === 'runeblade' || weapon === 'warglaive';
      const pMul = isHammer ? 0.78 : isDagger ? 1.28 : 1.0;
      const rnd = 0.88 + Math.random() * 0.24; // subtle organic pitch variation per strike

      // 1) Tight low-end body thump (clean sine, fast attack, punchy drop — zero fuzz)
      this.playTone({
        freq: 155 * pMul * rnd,
        slideTo: 42 * pMul,
        type: 'sine',
        dur: isHammer ? 0.125 : isDagger ? 0.072 : 0.095,
        vol: isHammer ? 0.44 : isDagger ? 0.3 : 0.38,
        attack: 0.0015,
        bus: 'punch',
      });

      // 2) Woody/meaty mid punch (triangle instead of harsh sawtooth)
      this.playTone({
        freq: 295 * pMul * rnd,
        slideTo: 82 * pMul,
        type: 'triangle',
        dur: isHammer ? 0.08 : 0.055,
        vol: isHammer ? 0.28 : 0.22,
        attack: 0.0015,
        filterFreq: 1100 * pMul,
        filterEndFreq: 260,
        bus: 'sfx',
      });

      // 3) Meaty flesh/bone crunch burst (short pink noise, randomized buffer offset)
      this.playNoise({
        dur: isHammer ? 0.068 : isDagger ? 0.036 : 0.05,
        vol: isHammer ? 0.34 : 0.3,
        filterType: 'bandpass',
        freqStart: 1280 * pMul * rnd,
        freqEnd: 340 * pMul,
        q: 0.85,
        pink: true,
        attack: 0.0015,
        bus: 'sfx',
        reverb: 0.14,
      });

      // 4) Crisp tactile transient crack (the "snap" that makes melee hits feel sharp & connected)
      this.playNoise({
        dur: 0.022,
        vol: isDagger ? 0.28 : 0.22,
        filterType: 'bandpass',
        freqStart: (isDagger ? 4200 : isHammer ? 2400 : 3200) * rnd,
        freqEnd: 980,
        q: 1.4,
        attack: 0.001,
        bus: 'sfx',
      });

      // 5) Subtle steel bite / armor clang on bladed & hammer hits
      if (isBlade || isDagger || Math.random() < 0.35) {
        const ringFreq = (isHammer ? 540 : isDagger ? 1580 : 960) * rnd;
        this.playTone({
          freq: ringFreq,
          slideTo: ringFreq * 0.72,
          type: 'triangle',
          dur: isDagger ? 0.045 : 0.068,
          vol: isDagger ? 0.095 : 0.075,
          attack: 0.002,
          bus: 'sfx',
          reverb: 0.22,
        });
      }
      return;
    }

    // Crisp ranged / spell impact
    const rnd = 0.9 + Math.random() * 0.2;
    this.playTone({
      freq: 185 * rnd,
      type: 'sine',
      dur: 0.09,
      vol: 0.28,
      slideTo: 54,
      attack: 0.002,
      bus: 'punch',
    });
    this.playNoise({
      dur: 0.055,
      vol: 0.22,
      filterType: 'bandpass',
      freqStart: 2200 * rnd,
      freqEnd: 520,
      q: 1.1,
      pink: true,
      attack: 0.002,
      bus: 'sfx',
      reverb: 0.14,
    });
  }

  public crit(kind: HitSoundKind = 'melee', weapon?: WeaponSoundKind): void {
    if (!this.throttle('crit', 70)) return;
    const isHammer = weapon === 'hammer';
    const isDagger = weapon === 'dagger';
    const pMul = isHammer ? 0.8 : isDagger ? 1.22 : 1.0;
    const rnd = 0.92 + Math.random() * 0.16;

    // 1) Massive clean sub-bass chest slam
    this.playTone({
      freq: 175 * pMul,
      slideTo: 28,
      type: 'sine',
      dur: 0.26,
      vol: 0.5,
      attack: 0.0015,
      bus: 'punch',
    });
    // 2) Heavy meaty crunch body (triangle punch + crisp pink burst)
    this.playTone({
      freq: 330 * pMul * rnd,
      slideTo: 66 * pMul,
      type: 'triangle',
      dur: 0.11,
      vol: 0.34,
      attack: 0.0015,
      filterFreq: 1400,
      filterEndFreq: 240,
      bus: 'sfx',
    });
    this.playNoise({
      dur: 0.11,
      vol: 0.42,
      filterType: 'bandpass',
      freqStart: 1850 * pMul * rnd,
      freqEnd: 320,
      q: 0.85,
      pink: true,
      attack: 0.0015,
      bus: 'sfx',
      reverb: 0.28,
    });
    // 3) Razor-sharp snap crack (instant critical impact snap)
    this.playNoise({
      dur: 0.032,
      vol: 0.34,
      filterType: 'highpass',
      freqStart: 3000 * rnd,
      freqEnd: 1200,
      attack: 0.001,
      bus: 'sfx',
      reverb: 0.22,
    });
    // 4) Iconic metallic steel ring / golden crit chime (clean, no distortion buzz!)
    if (kind === 'melee') {
      this.playTone({
        freq: 1020 * rnd,
        slideTo: 760 * rnd,
        type: 'triangle',
        dur: 0.18,
        vol: 0.14,
        delay: 0.006,
        reverb: 0.38,
      });
    }
    this.playTone({ freq: 1174.66, type: 'triangle', dur: 0.22, vol: 0.14, slideTo: 1567.98, delay: 0.012, reverb: 0.45 });
    this.playTone({ freq: 1760, type: 'sine', dur: 0.26, vol: 0.11, slideTo: 2349, delay: 0.025, reverb: 0.5 });
  }

  public playerHit(): void {
    if (!this.throttle('player_hit', 105)) return;
    this.playTone({ freq: 145, type: 'sine', dur: 0.22, vol: 0.4, slideTo: 36, attack: 0.002, bus: 'punch' });
    this.playTone({ freq: 180, type: 'triangle', dur: 0.18, vol: 0.26, slideTo: 48, filterFreq: 720, bus: 'sfx' });
    this.playNoise({ dur: 0.16, vol: 0.34, filterType: 'lowpass', freqStart: 1550, freqEnd: 180, pink: true, bus: 'sfx', reverb: 0.2 });
  }

  public enemyKill(): void {
    if (!this.throttle('kill', 45)) return;
    const rnd = 0.9 + Math.random() * 0.2;
    // Crisp meaty kill-thud + bone snap + bright gold spark
    this.playTone({ freq: 170 * rnd, type: 'sine', dur: 0.125, vol: 0.3, slideTo: 38, attack: 0.002, bus: 'punch' });
    this.playTone({ freq: 290 * rnd, type: 'triangle', dur: 0.085, vol: 0.18, slideTo: 68, attack: 0.002, bus: 'sfx' });
    this.playNoise({ dur: 0.085, vol: 0.24, filterType: 'bandpass', freqStart: 1650 * rnd, freqEnd: 260, q: 1.0, pink: true, attack: 0.002, bus: 'sfx' });
    this.playTone({ freq: 1380 * rnd, type: 'sine', dur: 0.075, vol: 0.07, slideTo: 1860, delay: 0.02, reverb: 0.2 });
  }

  public bossSlam(): void {
    if (!this.throttle('boss_slam', 120)) return;
    this.playTone({ freq: 120, type: 'sine', dur: 0.54, vol: 0.48, slideTo: 22, bus: 'punch' });
    this.playTone({ freq: 155, type: 'sawtooth', dur: 0.42, vol: 0.3, slideTo: 32, filterFreq: 840, filterEndFreq: 85, bus: 'punch', reverb: 0.38 });
    this.playNoise({ dur: 0.5, vol: 0.44, filterType: 'lowpass', freqStart: 1950, freqEnd: 95, pink: true, bus: 'punch', reverb: 0.44 });
  }

  public bossKill(): void {
    this.playTone({ freq: 135, type: 'sine', dur: 0.92, vol: 0.5, slideTo: 22, bus: 'punch' });
    this.playNoise({ dur: 0.88, vol: 0.46, filterType: 'lowpass', freqStart: 2900, freqEnd: 105, pink: true, bus: 'punch', reverb: 0.6 });
    this.playTone({ freq: 196, type: 'sawtooth', dur: 0.68, vol: 0.24, slideTo: 98, filterFreq: 1300, filterEndFreq: 240, detune: -8, bus: 'punch', reverb: 0.5 });
    this.playTone({ freq: 294, type: 'sawtooth', dur: 0.68, vol: 0.22, slideTo: 147, filterFreq: 1600, filterEndFreq: 320, detune: 8, bus: 'punch', reverb: 0.5 });
  }

  // ---- Pickups, Chests, Progression ----

  public pickup(): void {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!this.throttle('pickup', 38)) return;
    if (now - this.lastPickupAt <= 650) {
      this.pickupCombo = Math.min(7, this.pickupCombo + 1);
    } else {
      this.pickupCombo = 0;
    }
    this.lastPickupAt = now;
    const baseFreq = getPickupComboFreq(this.pickupCombo);
    this.playTone({ freq: baseFreq, type: 'triangle', dur: 0.11, vol: 0.135, slideTo: baseFreq * 1.04, reverb: 0.28 });
    this.playTone({ freq: baseFreq * 2, type: 'sine', dur: 0.08, vol: 0.05, delay: 0.012, reverb: 0.32 });
  }

  public upgradePick(): void {
    this.playTone({ freq: 523.25, type: 'triangle', dur: 0.2, vol: 0.19, reverb: 0.38 });
    this.playTone({ freq: 659.25, type: 'triangle', dur: 0.22, vol: 0.17, delay: 0.045, reverb: 0.4 });
    this.playTone({ freq: 1046.5, type: 'sine', dur: 0.34, vol: 0.18, delay: 0.095, reverb: 0.48 });
    this.playTone({ freq: 261.63, type: 'sine', dur: 0.26, vol: 0.15, delay: 0.04 });
  }

  public chestSpawn(): void {
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((f, idx) => {
      this.playTone({ freq: f, type: 'triangle', dur: 0.28, vol: 0.18, delay: idx * 0.065, reverb: 0.45 });
      this.playTone({ freq: f * 2, type: 'sine', dur: 0.24, vol: 0.08, delay: idx * 0.065 + 0.01, reverb: 0.5 });
    });
  }

  public chestOpen(): void {
    this.playTone({ freq: 185, type: 'triangle', dur: 0.14, vol: 0.26, slideTo: 68 });
    this.playNoise({ dur: 0.11, vol: 0.19, filterType: 'bandpass', freqStart: 1900, freqEnd: 600, q: 1.5, reverb: 0.28 });
    const fanfare = [587.33, 739.99, 880, 1174.66, 1479.98];
    fanfare.forEach((f, idx) => {
      this.playTone({ freq: f, type: 'triangle', dur: 0.34, vol: 0.17, delay: 0.05 + idx * 0.055, reverb: 0.48 });
      this.playTone({ freq: f * 1.5, type: 'sine', dur: 0.24, vol: 0.07, delay: 0.07 + idx * 0.055, reverb: 0.52 });
    });
  }

  public talentEarned(): void {
    const chord = [587.33, 739.99, 880, 1174.66];
    chord.forEach((f, idx) => {
      this.playTone({ freq: f, type: 'triangle', dur: 0.48, vol: 0.16, delay: idx * 0.07, attack: 0.02, reverb: 0.55 });
    });
    this.playTone({ freq: 293.66, type: 'sine', dur: 0.62, vol: 0.2, attack: 0.03, reverb: 0.45 });
  }

  public levelup(): void {
    // Classic golden WoW LEVEL-UP brass & bell swell!
    this.playTone({ freq: 196, type: 'sine', dur: 0.52, vol: 0.24, slideTo: 98 });
    this.playTone({ freq: 392, type: 'sawtooth', dur: 0.24, vol: 0.14, filterFreq: 1700, filterEndFreq: 900, reverb: 0.4 });
    this.playTone({ freq: 493.88, type: 'sawtooth', dur: 0.24, vol: 0.14, delay: 0.085, filterFreq: 1900, filterEndFreq: 1000, reverb: 0.4 });
    this.playTone({ freq: 587.33, type: 'sawtooth', dur: 0.28, vol: 0.15, delay: 0.17, filterFreq: 2200, filterEndFreq: 1200, reverb: 0.42 });
    this.playTone({ freq: 783.99, type: 'triangle', dur: 0.62, vol: 0.22, delay: 0.255, reverb: 0.55 });
    this.playTone({ freq: 1174.66, type: 'sine', dur: 0.62, vol: 0.13, delay: 0.275, reverb: 0.6 });
    this.playTone({ freq: 1567.98, type: 'sine', dur: 0.55, vol: 0.1, delay: 0.31, reverb: 0.65 });
  }

  // ---- Boss Warnings & Run State ----

  public boss(): void {
    // Deep terrifying raid boss warhorn in the hall
    this.playTone({ freq: 55, type: 'sawtooth', dur: 1.15, vol: 0.26, slideTo: 48, attack: 0.08, detune: -9, filterFreq: 460, filterEndFreq: 180, reverb: 0.55 });
    this.playTone({ freq: 82.4, type: 'sawtooth', dur: 1.08, vol: 0.22, slideTo: 73.4, attack: 0.1, detune: 9, filterFreq: 600, filterEndFreq: 220, reverb: 0.55 });
    this.playTone({ freq: 41.2, type: 'sine', dur: 1.2, vol: 0.32, slideTo: 32, attack: 0.06 });
    this.playNoise({ dur: 0.9, vol: 0.2, filterType: 'lowpass', freqStart: 380, freqEnd: 110, pink: true, attack: 0.12, reverb: 0.45 });
  }

  public telegraph(): void {
    if (!this.throttle('telegraph', 180)) return;
    this.playTone({ freq: 215, type: 'sawtooth', dur: 0.28, vol: 0.13, slideTo: 430, filterFreq: 1000, filterEndFreq: 1900, reverb: 0.28 });
    this.playTone({ freq: 430, type: 'sine', dur: 0.26, vol: 0.095, slideTo: 690, delay: 0.03, reverb: 0.32 });
  }

  public countdownTick(secondsLeft: number): void {
    const s = Math.max(1, Math.min(10, Math.round(secondsLeft)));
    const urgent = s <= 3;
    const progress = (10 - s) / 9; // 0 at 10s -> 1 at 1s
    // Deep war-drum pulse on every tick, slamming harder in the final 3 seconds
    this.playTone({
      freq: urgent ? 132 + (4 - s) * 18 : 96 + progress * 20,
      type: 'sine',
      dur: urgent ? 0.32 : 0.22,
      vol: urgent ? 0.4 : 0.26,
      slideTo: 36,
      bus: 'punch',
    });
    if (urgent) {
      this.playNoise({
        dur: 0.18,
        vol: 0.26,
        filterType: 'lowpass',
        freqStart: 780,
        freqEnd: 160,
        pink: true,
        bus: 'punch',
        reverb: 0.36,
      });
    }
    // Resonant arena bell/gong tick climbing in tension
    const bellFreq = urgent
      ? s === 1
        ? 880
        : s === 2
        ? 739.99
        : 659.25
      : 392 + progress * 130;
    this.playTone({
      freq: bellFreq,
      type: 'triangle',
      dur: urgent ? 0.36 : 0.24,
      vol: urgent ? 0.24 : 0.15,
      reverb: 0.5,
    });
    this.playTone({
      freq: bellFreq * 2,
      type: 'sine',
      dur: urgent ? 0.28 : 0.16,
      vol: urgent ? 0.12 : 0.06,
      reverb: 0.55,
    });
  }

  public startRun(): void {
    // Colossal arena battle launch: crashing tympani + brass chord + cymbal
    this.playTone({ freq: 120, type: 'sine', dur: 0.52, vol: 0.48, slideTo: 34, bus: 'punch' });
    this.playNoise({ dur: 0.42, vol: 0.34, filterType: 'lowpass', freqStart: 920, freqEnd: 130, pink: true, bus: 'punch', reverb: 0.45 });
    this.playNoise({ dur: 0.5, vol: 0.14, filterType: 'highpass', freqStart: 4200, reverb: 0.5 });
    this.playTone({ freq: 196, type: 'sawtooth', dur: 0.62, vol: 0.2, delay: 0.04, attack: 0.03, filterFreq: 1400, filterEndFreq: 680, bus: 'punch', reverb: 0.48 });
    this.playTone({ freq: 293.66, type: 'sawtooth', dur: 0.66, vol: 0.18, delay: 0.1, attack: 0.03, filterFreq: 1700, filterEndFreq: 860, bus: 'punch', reverb: 0.5 });
    this.playTone({ freq: 392, type: 'triangle', dur: 0.72, vol: 0.22, delay: 0.16, attack: 0.02, reverb: 0.55 });
    this.playTone({ freq: 587.33, type: 'sine', dur: 0.68, vol: 0.14, delay: 0.18, attack: 0.02, reverb: 0.6 });
  }

  public pause(isPaused: boolean): void {
    this.playTone({
      freq: isPaused ? 520 : 340,
      slideTo: isPaused ? 320 : 580,
      type: 'triangle',
      dur: 0.095,
      vol: 0.12,
      reverb: 0.2,
    });
  }

  public victory(): void {
    const hitDelay = 0.22;
    this.playTone({ freq: 130.81, type: 'sine', dur: 1.0, vol: 0.32, slideTo: 65.4, delay: hitDelay });
    const seq = [
      { f: 392, d: 0.2, t: 0 },
      { f: 523.25, d: 0.2, t: 0.12 },
      { f: 659.25, d: 0.26, t: 0.24 },
      { f: 783.99, d: 0.85, t: 0.38 },
      { f: 523.25, d: 0.85, t: 0.38 },
      { f: 1046.5, d: 0.95, t: 0.5 },
    ];
    seq.forEach((n) => {
      this.playTone({
        freq: n.f,
        type: n.f < 660 ? 'sawtooth' : 'triangle',
        dur: n.d,
        vol: n.f < 660 ? 0.14 : 0.19,
        delay: hitDelay + n.t,
        attack: 0.015,
        filterFreq: n.f < 660 ? 2000 : undefined,
        reverb: 0.55,
      });
    });
  }

  public defeat(): void {
    this.playTone({ freq: 196, type: 'sawtooth', dur: 0.46, vol: 0.19, slideTo: 146.8, filterFreq: 760, filterEndFreq: 260, reverb: 0.48 });
    this.playTone({ freq: 146.8, type: 'sawtooth', dur: 0.85, vol: 0.19, slideTo: 73.4, delay: 0.28, filterFreq: 560, filterEndFreq: 140, reverb: 0.52 });
    this.playTone({ freq: 98, type: 'sine', dur: 1.05, vol: 0.28, slideTo: 48, delay: 0.26 });
    this.playTone({ freq: 293.66, type: 'triangle', dur: 0.85, vol: 0.1, slideTo: 277.18, delay: 0.34, reverb: 0.6 });
  }

  // ---- Menus, Shop, Talents ----

  public uiClick(): void {
    this.playTone({ freq: 720, type: 'triangle', dur: 0.055, vol: 0.11, slideTo: 920, jitter: 0.04 });
    this.playTone({ freq: 1180, type: 'sine', dur: 0.035, vol: 0.045, slideTo: 960 });
  }

  public purchase(): void {
    this.playTone({ freq: 1760, type: 'sine', dur: 0.15, vol: 0.14, slideTo: 2349, reverb: 0.35 });
    this.playTone({ freq: 2349, type: 'sine', dur: 0.2, vol: 0.12, slideTo: 2793, delay: 0.065, reverb: 0.38 });
    this.playTone({ freq: 1480, type: 'triangle', dur: 0.18, vol: 0.085, delay: 0.12, reverb: 0.32 });
    this.playTone({ freq: 220, type: 'triangle', dur: 0.12, vol: 0.15, slideTo: 120 });
  }

  public equip(worn = true): void {
    if (worn) {
      this.playNoise({ dur: 0.095, vol: 0.16, filterType: 'bandpass', freqStart: 1950, freqEnd: 740, q: 1.8 });
      this.playTone({ freq: 320, type: 'triangle', dur: 0.085, vol: 0.15, slideTo: 540 });
    } else {
      this.playNoise({ dur: 0.075, vol: 0.12, filterType: 'bandpass', freqStart: 1200, freqEnd: 520, q: 1.5 });
      this.playTone({ freq: 410, type: 'triangle', dur: 0.075, vol: 0.11, slideTo: 220 });
    }
  }

  public talentLearn(): void {
    this.playTone({ freq: 587.33, type: 'triangle', dur: 0.16, vol: 0.15, slideTo: 739.99, reverb: 0.4 });
    this.playTone({ freq: 880, type: 'sine', dur: 0.26, vol: 0.13, slideTo: 1174.66, delay: 0.05, reverb: 0.46 });
  }

  public talentReset(): void {
    this.playTone({ freq: 820, type: 'triangle', dur: 0.18, vol: 0.14, slideTo: 320, reverb: 0.3 });
    this.playTone({ freq: 520, type: 'sine', dur: 0.24, vol: 0.11, slideTo: 220, delay: 0.06, reverb: 0.35 });
  }

  public error(): void {
    this.playTone({ freq: 185, type: 'square', dur: 0.09, vol: 0.12, slideTo: 145, filterFreq: 680 });
    this.playTone({ freq: 148, type: 'square', dur: 0.13, vol: 0.12, slideTo: 110, delay: 0.095, filterFreq: 560 });
  }

  public unlockFanfare(): void {
    this.playTone({ freq: 220, type: 'sine', dur: 0.6, vol: 0.22 });
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((f, idx) => {
      this.playTone({ freq: f, type: 'sawtooth', dur: 0.32, vol: 0.12, delay: idx * 0.075, filterFreq: 1900, reverb: 0.48 });
      this.playTone({ freq: f * 2, type: 'sine', dur: 0.36, vol: 0.09, delay: idx * 0.075 + 0.015, reverb: 0.55 });
    });
  }
}

export const sfx = new SoundEngine();
