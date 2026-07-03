// A brief full-screen white flash, used for big moments like a successful parry.
export class ScreenFlash {
  constructor() {
    this.alpha = 0;
  }

  trigger(strength = 0.5) {
    this.alpha = Math.max(this.alpha, strength);
  }

  update(dt) {
    this.alpha = Math.max(0, this.alpha - dt * 2.5);
  }

  render(ctx, width, height) {
    if (this.alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}
