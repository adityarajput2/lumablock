// Web Audio API Sound Effects & Procedural Ambient Music Engine
// Zero external audio assets required. Never autoplays before user gesture.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.unlocked = false;

    this.soundEnabled = true;
    this.musicEnabled = true;
    this.sfxVolume = 0.8;
    this.musicVolume = 0.45;

    this.musicTimer = null;
    this.musicStep = 0;
    this.isMusicPlaying = false;
  }

  _ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Master compressor to prevent clipping on big combos
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.005, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.15, this.ctx.currentTime);
      this.compressor.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.soundEnabled ? this.sfxVolume : 0;
      this.sfxGain.connect(this.compressor);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? this.musicVolume * 0.35 : 0;
      this.musicGain.connect(this.compressor);
    }
    return this.ctx;
  }

  unlock() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    if (this.musicEnabled && !this.isMusicPlaying) {
      this._startMusicLoop();
    }
  }

  configure({ soundEnabled, musicEnabled, sfxVolume, musicVolume }) {
    if (typeof soundEnabled === 'boolean') this.soundEnabled = soundEnabled;
    if (typeof musicEnabled === 'boolean') this.musicEnabled = musicEnabled;
    if (typeof sfxVolume === 'number') this.sfxVolume = sfxVolume;
    if (typeof musicVolume === 'number') this.musicVolume = musicVolume;

    if (this.ctx && this.sfxGain && this.musicGain) {
      const now = this.ctx.currentTime;
      this.sfxGain.gain.setTargetAtTime(
        this.soundEnabled ? this.sfxVolume : 0,
        now,
        0.02
      );
      this.musicGain.gain.setTargetAtTime(
        this.musicEnabled ? this.musicVolume * 0.35 : 0,
        now,
        0.06
      );
    }

    if (this.unlocked) {
      if (this.musicEnabled && !this.isMusicPlaying) {
        this._startMusicLoop();
      } else if (!this.musicEnabled && this.isMusicPlaying) {
        this._stopMusicLoop();
      }
    }
  }

  _canPlaySfx() {
    return this.soundEnabled && this.unlocked && this._ensureContext();
  }

  _playTone({
    freq = 440,
    endFreq = null,
    type = 'sine',
    duration = 0.12,
    delay = 0,
    gain = 0.2,
    attack = 0.008,
    dest = null,
  }) {
    const ctx = this.ctx;
    if (!ctx) return;
    const target = dest || this.sfxGain;
    if (!target) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq && endFreq > 0) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration);
    }

    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(gain, start + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(env);
    env.connect(target);

    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  _playFilteredNoise({ duration = 0.14, delay = 0, gain = 0.12, filterFreq = 1800 }) {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain) return;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, ctx.currentTime + delay);
    filter.Q.setValueAtTime(1.5, ctx.currentTime + delay);

    const env = ctx.createGain();
    const start = ctx.currentTime + delay;
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(gain, start + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    noise.connect(filter);
    filter.connect(env);
    env.connect(this.sfxGain);

    noise.start(start);
    noise.stop(start + duration + 0.02);
  }

  playClick() {
    this.unlock();
    if (!this._canPlaySfx()) return;
    this._playTone({
      freq: 640,
      endFreq: 480,
      type: 'triangle',
      duration: 0.055,
      gain: 0.14,
      attack: 0.003,
    });
  }

  playPickup() {
    this.unlock();
    if (!this._canPlaySfx()) return;
    this._playTone({
      freq: 380,
      endFreq: 660,
      type: 'sine',
      duration: 0.085,
      gain: 0.16,
      attack: 0.004,
    });
    this._playTone({
      freq: 760,
      endFreq: 980,
      type: 'triangle',
      duration: 0.06,
      delay: 0.015,
      gain: 0.08,
    });
  }

  playPlace(cellCount = 3) {
    this.unlock();
    if (!this._canPlaySfx()) return;
    // Soft tactile pop + tonal wood/glass click
    const baseFreq = Math.max(150, 260 - cellCount * 8);
    this._playTone({
      freq: baseFreq,
      endFreq: 88,
      type: 'sine',
      duration: 0.11,
      gain: 0.28,
      attack: 0.004,
    });
    this._playTone({
      freq: 520 + cellCount * 18,
      endFreq: 420,
      type: 'triangle',
      duration: 0.08,
      delay: 0.008,
      gain: 0.12,
      attack: 0.003,
    });
  }

  playInvalid() {
    this.unlock();
    if (!this._canPlaySfx()) return;
    this._playTone({
      freq: 170,
      endFreq: 120,
      type: 'sawtooth',
      duration: 0.11,
      gain: 0.09,
      attack: 0.005,
    });
    this._playTone({
      freq: 130,
      endFreq: 95,
      type: 'triangle',
      duration: 0.14,
      delay: 0.07,
      gain: 0.13,
      attack: 0.005,
    });
  }

  playLineClear(lineCount = 1) {
    this.unlock();
    if (!this._canPlaySfx()) return;
    const notes =
      lineCount >= 3
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : lineCount === 2
        ? [523.25, 659.25, 783.99, 1046.5]
        : [440, 554.37, 659.25, 880];

    notes.forEach((freq, idx) => {
      this._playTone({
        freq,
        endFreq: freq * 1.03,
        type: 'triangle',
        duration: 0.24,
        delay: idx * 0.045,
        gain: 0.16,
        attack: 0.006,
      });
      this._playTone({
        freq: freq * 2,
        type: 'sine',
        duration: 0.18,
        delay: idx * 0.045 + 0.01,
        gain: 0.06,
        attack: 0.008,
      });
    });

    this._playFilteredNoise({
      duration: 0.22,
      delay: 0.02,
      gain: 0.1,
      filterFreq: 2400 + lineCount * 400,
    });
  }

  playCombo(comboCount = 2) {
    this.unlock();
    if (!this._canPlaySfx()) return;
    const semitoneBoost = Math.min(10, (comboCount - 1) * 2);
    const mult = Math.pow(2, semitoneBoost / 12);
    const arp = [523.25, 659.25, 783.99, 1046.5];

    arp.forEach((f, idx) => {
      this._playTone({
        freq: f * mult,
        type: 'sine',
        duration: 0.22,
        delay: 0.08 + idx * 0.05,
        gain: 0.15,
        attack: 0.005,
      });
    });
  }

  playScoreReward() {
    this.unlock();
    if (!this._canPlaySfx()) return;
    this._playTone({
      freq: 880,
      type: 'sine',
      duration: 0.12,
      gain: 0.12,
      attack: 0.004,
    });
    this._playTone({
      freq: 1174.66,
      type: 'sine',
      duration: 0.18,
      delay: 0.06,
      gain: 0.14,
      attack: 0.004,
    });
  }

  playNewRecord() {
    this.unlock();
    if (!this._canPlaySfx()) return;
    const fanfare = [
      { freq: 523.25, delay: 0, dur: 0.18 },
      { freq: 659.25, delay: 0.09, dur: 0.18 },
      { freq: 783.99, delay: 0.18, dur: 0.18 },
      { freq: 1046.5, delay: 0.28, dur: 0.42 },
      { freq: 1318.51, delay: 0.36, dur: 0.44 },
    ];
    fanfare.forEach((n) => {
      this._playTone({
        freq: n.freq,
        type: 'triangle',
        duration: n.dur,
        delay: n.delay,
        gain: 0.18,
        attack: 0.008,
      });
      this._playTone({
        freq: n.freq * 0.5,
        type: 'sine',
        duration: n.dur,
        delay: n.delay,
        gain: 0.1,
        attack: 0.01,
      });
    });
  }

  playGameOver() {
    this.unlock();
    if (!this._canPlaySfx()) return;
    const notes = [440, 392, 349.23, 261.63];
    notes.forEach((freq, idx) => {
      this._playTone({
        freq,
        endFreq: freq * 0.96,
        type: 'triangle',
        duration: 0.34,
        delay: idx * 0.14,
        gain: 0.15,
        attack: 0.012,
      });
    });
  }

  _startMusicLoop() {
    if (this.isMusicPlaying || !this.musicEnabled || !this.ctx) return;
    this.isMusicPlaying = true;

    // Gentle chill cosmic chord progression (Cmaj9 -> Am9 -> Fmaj9 -> G6)
    const chords = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 329.63],
    ];
    const melody = [523.25, 659.25, 587.33, 493.88, 523.25, 659.25, 783.99, 659.25];

    const playStep = () => {
      if (!this.isMusicPlaying || !this.musicEnabled || !this.ctx) return;
      if (this.ctx.state === 'suspended') return;
      if (typeof document !== 'undefined' && document.hidden) return;

      const step = this.musicStep;
      const chordIdx = Math.floor(step / 2) % chords.length;

      // Play soft ambient pad every 2 steps (approx 2.4s per chord)
      if (step % 2 === 0) {
        const chord = chords[chordIdx];
        chord.forEach((freq) => {
          this._playTone({
            freq: freq * 0.5,
            type: 'sine',
            duration: 2.3,
            gain: 0.075,
            attack: 0.45,
            dest: this.musicGain,
          });
        });
      }

      // Play delicate bell/marimba shimmer note
      const melFreq = melody[step % melody.length];
      this._playTone({
        freq: melFreq,
        type: 'sine',
        duration: 0.85,
        delay: 0.05,
        gain: 0.05,
        attack: 0.02,
        dest: this.musicGain,
      });

      this.musicStep = (this.musicStep + 1) % 16;
    };

    playStep();
    this.musicTimer = window.setInterval(playStep, 1200);
  }

  _stopMusicLoop() {
    this.isMusicPlaying = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  dispose() {
    this._stopMusicLoop();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const SoundManager = new SoundEngine();
