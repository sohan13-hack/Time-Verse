/**
 * Calm & Charming Temporal Sound Engine with Alarm Sequences
 * Zero external audio files — synthesized live using oscillators, gain nodes, and biquad filters.
 */

export type AlarmSoundId =
  | 'singing_bowl'
  | 'forest_chimes'
  | 'zen_droplets'
  | 'golden_dawn'
  | 'energetic_pulse'
  | 'harmonic_wake';

export interface AlarmSoundMeta {
  id: AlarmSoundId;
  name: string;
  category: 'calm' | 'energetic';
  description: string;
}

export const ALARM_SOUND_LIST: AlarmSoundMeta[] = [
  {
    id: 'singing_bowl',
    name: 'Tibetan Singing Bowl',
    category: 'calm',
    description: '528Hz Solfeggio meditative frequency with warm reverberation',
  },
  {
    id: 'forest_chimes',
    name: 'Forest Morning Chimes',
    category: 'calm',
    description: 'Airy pentatonic windchimes floating on morning mist',
  },
  {
    id: 'zen_droplets',
    name: 'Zen Water Droplets',
    category: 'calm',
    description: 'Rhythmic, gentle water ripple impulses',
  },
  {
    id: 'golden_dawn',
    name: 'Golden Dawn Sunrise',
    category: 'energetic',
    description: 'Bright ascending major arpeggio celebrating the new day',
  },
  {
    id: 'energetic_pulse',
    name: 'Celestial Pulsar',
    category: 'energetic',
    description: 'Rhythmic upbeat dual-oscillator motivating tempo',
  },
  {
    id: 'harmonic_wake',
    name: 'Harmonic Awakening',
    category: 'energetic',
    description: 'Vibrant, joyful chime melody that invites alert action',
  },
];

class CalmSoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private volume: number = 0.25;
  private lastHoverTime: number = 0;
  private activeAlarmTimer: number | null = null;
  private activeAlarmNodes: { oscs: OscillatorNode[]; gains: GainNode[] } | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const savedMute = localStorage.getItem('timeverse_muted');
      if (savedMute !== null) {
        this.isMuted = savedMute === 'true';
      }
      const savedVol = localStorage.getItem('timeverse_volume');
      if (savedVol !== null) {
        this.volume = parseFloat(savedVol) || 0.25;
      }
    }
  }

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) {
        this.ctx = new AudioCtxClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (typeof window !== 'undefined') {
      localStorage.setItem('timeverse_muted', String(muted));
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (typeof window !== 'undefined') {
      localStorage.setItem('timeverse_volume', String(this.volume));
    }
  }

  // Gentle raindrop / soft tap click
  public playClick() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(540, now + 0.04);

      gain.gain.setValueAtTime(this.volume * 0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.06);
    } catch {
      // fallback
    }
  }

  // Subtle airy breath on hover
  public playHover() {
    if (this.isMuted) return;
    const nowMs = Date.now();
    if (nowMs - this.lastHoverTime < 120) return;
    this.lastHoverTime = nowMs;

    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.03);

      gain.gain.setValueAtTime(this.volume * 0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.03);
    } catch {
      // fallback
    }
  }

  // Serene transition chord
  public playTransition() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.15);

      gain.gain.setValueAtTime(this.volume * 0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.18);
    } catch {
      // fallback
    }
  }

  // Peaceful harmonic bell chime (Zen singing bowl)
  public playChime() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const frequencies = [528, 1056, 1584];
      const weights = [0.25, 0.1, 0.04];

      frequencies.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(this.volume * weights[idx], now);
        gain.gain.exponentialRampToValueAtTime(0.00001, now + 2.4);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 2.4);
      });
    } catch {
      // fallback
    }
  }

  // Harmonic warm triad (Success)
  public playSuccess() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const notes = [440, 554.37, 659.25, 880];
      const now = this.ctx.currentTime;

      notes.forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const start = now + i * 0.08;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(this.volume * 0.16, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.6);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(start);
        osc.stop(start + 0.6);
      });
    } catch {
      // fallback
    }
  }

  // Soft wooden clock escapement tick
  public playTick(isTock: boolean = false) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(isTock ? 320 : 380, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.025);

      gain.gain.setValueAtTime(this.volume * 0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.025);
    } catch {
      // fallback
    }
  }

  // Gentle reminder tone (Error / Warning)
  public playError() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.setValueAtTime(220, now + 0.1);

      gain.gain.setValueAtTime(this.volume * 0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.25);
    } catch {
      // fallback
    }
  }

  // --- ALARM SOUND GENERATORS ---

  // 1. Tibetan Singing Bowl (Calm)
  public playSingleAlarm(soundId: AlarmSoundId) {
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const vol = Math.max(0.1, this.volume * 1.2);

    if (soundId === 'singing_bowl') {
      const freqs = [528, 1056, 1584];
      freqs.forEach((f, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);
        gain.gain.setValueAtTime(vol * (0.3 / (i + 1)), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 2.5);
      });
    } else if (soundId === 'forest_chimes') {
      const notes = [659.25, 830.61, 987.77, 1318.51, 1661.22];
      notes.forEach((f, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t = now + i * 0.18;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(vol * 0.22, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 1.2);
      });
    } else if (soundId === 'zen_droplets') {
      const drops = [520, 680, 840, 620];
      drops.forEach((f, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t = now + i * 0.22;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 1.3, t + 0.05);
        gain.gain.setValueAtTime(vol * 0.25, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.12);
      });
    } else if (soundId === 'golden_dawn') {
      // Ascending C Major 9 energetic fanfare
      const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
      notes.forEach((f, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t = now + i * 0.12;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(vol * 0.28, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.7);
      });
    } else if (soundId === 'energetic_pulse') {
      // Uplifting dual pulse
      const beats = [440, 554, 440, 659, 880];
      beats.forEach((f, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t = now + i * 0.15;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(vol * 0.3, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.14);
      });
    } else if (soundId === 'harmonic_wake') {
      // Joyful bell chords
      const chords = [
        [523.25, 659.25],
        [587.33, 698.46],
        [659.25, 783.99],
        [783.99, 1046.5],
      ];
      chords.forEach((chord, i) => {
        chord.forEach((f) => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          const t = now + i * 0.25;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, t);
          gain.gain.setValueAtTime(vol * 0.18, t);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(t);
          osc.stop(t + 0.8);
        });
      });
    }
  }

  // Continuous looping alarm when an alarm is actively ringing!
  public startContinuousAlarm(soundId: AlarmSoundId) {
    this.stopContinuousAlarm();
    this.playSingleAlarm(soundId);

    // Loop interval based on sound duration
    const intervalMs = soundId === 'singing_bowl' ? 3200 : 2500;
    this.activeAlarmTimer = window.setInterval(() => {
      this.playSingleAlarm(soundId);
    }, intervalMs);
  }

  public stopContinuousAlarm() {
    if (this.activeAlarmTimer !== null) {
      clearInterval(this.activeAlarmTimer);
      this.activeAlarmTimer = null;
    }
  }
}

export const soundEngine = new CalmSoundEngine();
