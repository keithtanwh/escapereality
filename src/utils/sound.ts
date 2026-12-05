import { RoomVisualKey } from '../types/game';

const VOLUME_STORAGE_KEY = 'escape_reality_volume_v1';
const BASE_DRONE_GAIN = 0.0055; // Subtle, unobtrusive atmospheric undertone

// Procedural Web Audio API sound engine for Escape Reality
class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private volume: number = 0.65;
  private droneGain: GainNode | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private initialized: boolean = false;

  constructor() {
    try {
      const saved = localStorage.getItem(VOLUME_STORAGE_KEY);
      if (saved !== null) {
        const parsed = Number(saved);
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 1) {
          this.volume = parsed;
          this.muted = parsed === 0;
        }
      }
    } catch {
      // Ignore storage access issues
    }
  }

  public init(): void {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.initialized = true;
      this.startAmbientDrone();
    } catch {
      // Ignore if audio context unavailable
    }
  }

  private effectiveDroneGain(): number {
    if (this.muted || this.volume <= 0.001) return 0.0001;
    return Math.max(0.0001, BASE_DRONE_GAIN * this.volume);
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(nextVolume: number): void {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    this.volume = clamped;
    this.muted = clamped <= 0.001;
    try {
      localStorage.setItem(VOLUME_STORAGE_KEY, String(clamped));
    } catch {
      // Ignore storage quota issues
    }
    if (this.droneGain && this.ctx) {
      this.droneGain.gain.setTargetAtTime(this.effectiveDroneGain(), this.ctx.currentTime, 0.08);
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!muted && this.volume <= 0.001) {
      this.volume = 0.5;
      try {
        localStorage.setItem(VOLUME_STORAGE_KEY, String(this.volume));
      } catch {
        // Ignore
      }
    }
    if (this.droneGain && this.ctx) {
      this.droneGain.gain.setTargetAtTime(this.effectiveDroneGain(), this.ctx.currentTime, 0.12);
    }
  }

  public isMuted(): boolean {
    return this.muted || this.volume <= 0.001;
  }

  public setRoomAtmosphere(themeKey: RoomVisualKey, restored: boolean): void {
    if (!this.ctx || !this.droneOsc1 || !this.droneOsc2 || !this.droneFilter) return;
    const now = this.ctx.currentTime;

    const presets: Record<RoomVisualKey, { base: [number, number]; lit: [number, number]; cutoff: number }> = {
      laboratory: { base: [52.0, 78.0], lit: [65.41, 98.0], cutoff: restored ? 160 : 105 },
      medieval: { base: [55.0, 82.41], lit: [73.42, 110.0], cutoff: restored ? 150 : 110 },
      space: { base: [44.0, 65.41], lit: [61.74, 92.5], cutoff: restored ? 165 : 105 },
      horror: { base: [41.2, 61.74], lit: [58.27, 87.31], cutoff: restored ? 135 : 92 },
      mixed: { base: [49.0, 73.42], lit: [69.3, 103.83], cutoff: restored ? 170 : 112 },
    };

    const p = presets[themeKey];
    const [f1, f2] = restored ? p.lit : p.base;
    this.droneOsc1.frequency.setTargetAtTime(f1, now, 0.7);
    this.droneOsc2.frequency.setTargetAtTime(f2, now, 0.7);
    this.droneFilter.frequency.setTargetAtTime(p.cutoff, now, 0.7);
  }

  private startAmbientDrone(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(105, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(this.effectiveDroneGain(), now);

    // Warm sine + soft triangle keeps ambient bed calm and unobtrusive
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(52.0, now);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(78.0, now);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start();
    osc2.start();

    this.droneFilter = filter;
    this.droneGain = gain;
    this.droneOsc1 = osc1;
    this.droneOsc2 = osc2;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.075,
    endFreq?: number,
    delay = 0
  ): void {
    if (this.muted || this.volume <= 0.001 || !this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    const scaledVol = Math.max(0.0002, volume * this.volume);
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(scaledVol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public hover(): void {
    this.playTone(540, 0.05, 'sine', 0.018, 660);
  }

  public click(): void {
    this.playTone(320, 0.065, 'triangle', 0.048, 210);
  }

  public pickup(): void {
    this.playTone(523.25, 0.12, 'sine', 0.065, 587.33, 0);
    this.playTone(783.99, 0.2, 'sine', 0.065, 1046.5, 0.08);
  }

  public powerUp(): void {
    this.playTone(110, 0.65, 'triangle', 0.055, 340, 0);
    this.playTone(261.63, 0.45, 'triangle', 0.065, 523.25, 0.3);
    this.playTone(659.25, 0.55, 'sine', 0.072, 783.99, 0.5);
  }

  public keypadTone(digit: number): void {
    const freqs = [440, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99, 880, 932.33, 987.77];
    this.playTone(freqs[digit % 10], 0.08, 'sine', 0.052);
  }

  public cardSwipe(): void {
    this.playTone(740, 0.07, 'sine', 0.06, 980, 0);
    this.playTone(1174, 0.14, 'sine', 0.065, 1318, 0.08);
  }

  public error(): void {
    this.playTone(155, 0.15, 'sawtooth', 0.05, 120, 0);
    this.playTone(130, 0.2, 'sawtooth', 0.05, 98, 0.13);
  }

  public lockedClunk(): void {
    this.playTone(110, 0.12, 'triangle', 0.075, 55, 0);
    this.playTone(85, 0.14, 'square', 0.032, 48, 0.09);
  }

  public unlockSuccess(): void {
    this.playTone(440, 0.16, 'triangle', 0.065, 440, 0);
    this.playTone(554.37, 0.16, 'triangle', 0.065, 554.37, 0.11);
    this.playTone(659.25, 0.25, 'sine', 0.072, 659.25, 0.22);
    this.playTone(880, 0.4, 'sine', 0.072, 880, 0.34);
  }

  public doorEscape(): void {
    this.playTone(130, 0.85, 'triangle', 0.055, 65, 0);
    this.playTone(261.63, 1.0, 'sine', 0.065, 261.63, 0.24);
    this.playTone(329.63, 1.0, 'sine', 0.065, 329.63, 0.38);
    this.playTone(392.0, 1.1, 'sine', 0.065, 392.0, 0.52);
    this.playTone(523.25, 1.4, 'triangle', 0.072, 523.25, 0.68);
  }
}

export const sound = new SoundEngine();
