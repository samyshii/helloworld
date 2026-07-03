// All sound effects are synthesized with the Web Audio API -- no sound files
// to download or license, and it works completely offline.
class AudioManager {
  constructor() {
    this.ctx = null;
  }

  _ensure() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  }

  _tone(freq, duration, type = "sine", gainStart = 0.2, freqEnd = null) {
    const ctx = this._ensure();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, ctx.currentTime + duration);
    gain.gain.setValueAtTime(gainStart, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  hit() {
    this._tone(180, 0.12, "square", 0.25, 90);
  }

  clash() {
    this._tone(600, 0.08, "sawtooth", 0.15, 300);
  }

  coin() {
    this._tone(1200, 0.12, "triangle", 0.15, 1800);
  }

  playerHit() {
    this._tone(120, 0.25, "sawtooth", 0.25, 60);
  }

  victory() {
    [523, 659, 784, 1046].forEach((freq, i) => {
      setTimeout(() => this._tone(freq, 0.25, "triangle", 0.2), i * 120);
    });
  }

  defeat() {
    this._tone(220, 0.6, "sawtooth", 0.25, 80);
  }

  // Buying new gear -- a bright rising "ka-ching" upgrade chime.
  purchase() {
    [784, 1046, 1568].forEach((freq, i) => {
      setTimeout(() => this._tone(freq, 0.16, "triangle", 0.18), i * 70);
    });
  }

  // Equipping already-owned gear -- a short metallic confirm click.
  equip() {
    this._tone(660, 0.09, "square", 0.14, 990);
  }

  // Can't afford it -- a low denied buzz.
  denied() {
    this._tone(160, 0.2, "sawtooth", 0.18, 110);
  }
}

export const audioManager = new AudioManager();
