// Shakes the camera briefly on big hits, for impact.
export class ScreenShake {
  constructor() {
    this.time = 0;
    this.duration = 0;
    this.intensity = 0;
  }

  trigger(intensity, duration) {
    this.intensity = Math.max(this.intensity, intensity);
    this.duration = Math.max(this.duration, duration);
    this.time = this.duration;
  }

  update(dt) {
    if (this.time > 0) this.time = Math.max(0, this.time - dt);
  }

  getOffset() {
    if (this.time <= 0) return { x: 0, y: 0 };
    const power = this.intensity * (this.time / this.duration);
    return {
      x: (Math.random() * 2 - 1) * power,
      y: (Math.random() * 2 - 1) * power,
    };
  }
}
