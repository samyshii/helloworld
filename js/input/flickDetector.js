import { eventBus } from "../core/eventBus.js";

// How far back (in ms) we look when measuring hand speed.
const BUFFER_MS = 140;
// Speed (in canvas pixels/second) a hand movement must exceed to count as a "flick".
const FLICK_THRESHOLD = 900;
// Minimum time between two flicks, so one fast swipe doesn't fire multiple hits.
const COOLDOWN_MS = 220;

class FlickDetector {
  constructor() {
    this.samples = [];
    this.lastFlickTime = 0;
    this.currentVelocity = 0;
  }

  // Called every time we get a new hand (or mouse) position.
  update(x, y, t) {
    this.samples.push({ x, y, t });
    while (this.samples.length && t - this.samples[0].t > BUFFER_MS) {
      this.samples.shift();
    }
    if (this.samples.length < 2) return;

    const first = this.samples[0];
    const last = this.samples[this.samples.length - 1];
    const dt = (last.t - first.t) / 1000;
    if (dt <= 0) return;

    const dist = Math.hypot(last.x - first.x, last.y - first.y);
    const velocity = dist / dt;
    this.currentVelocity = velocity;

    if (velocity >= FLICK_THRESHOLD && t - this.lastFlickTime > COOLDOWN_MS) {
      this.lastFlickTime = t;
      eventBus.emit("flick", {
        velocity,
        x: last.x,
        y: last.y,
        dx: last.x - first.x,
        dy: last.y - first.y,
      });
    }
  }

  getVelocity() {
    return this.currentVelocity;
  }

  // Lets us (the developer) simulate a swipe without a real webcam/hand,
  // used for automated testing of the combat/damage math.
  simulate(x0, y0, x1, y1, durationMs = 80, steps = 6) {
    const startT = performance.now();
    for (let i = 0; i <= steps; i++) {
      const t = startT + (durationMs * i) / steps;
      const x = x0 + ((x1 - x0) * i) / steps;
      const y = y0 + ((y1 - y0) * i) / steps;
      this.update(x, y, t);
    }
  }
}

export const flickDetector = new FlickDetector();
