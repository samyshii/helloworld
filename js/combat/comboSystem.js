import { eventBus } from "../core/eventBus.js";

export class ComboSystem {
  constructor({ windowMs = 1500 } = {}) {
    this.count = 0;
    this.lastHitTime = 0;
    this.windowMs = windowMs;
    eventBus.on("enemyHit", () => this.registerHit());
  }

  registerHit() {
    const now = performance.now();
    this.count = now - this.lastHitTime < this.windowMs ? this.count + 1 : 1;
    this.lastHitTime = now;
    eventBus.emit("comboChanged", { count: this.count });
  }

  reset() {
    this.count = 0;
    eventBus.emit("comboChanged", { count: 0 });
  }
}
