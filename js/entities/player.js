import { EntityBase } from "./entityBase.js";

export class Player extends EntityBase {
  constructor(x, y) {
    super({ x, y, width: 60, height: 120, maxHealth: 100 });
    this.swingTimer = 0;
    this.swordColor = "#c9d6df";
  }

  triggerSwing() {
    this.swingTimer = 0.25;
  }

  update(dt) {
    super.update(dt);
    if (this.swingTimer > 0) this.swingTimer = Math.max(0, this.swingTimer - dt);
  }

  // handX/handY = where the tip of the sword should be, driven by hand/mouse input.
  render(ctx, handX, handY) {
    const flashing = this.flashTimer > 0;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.fillStyle = flashing ? "#ffffff" : "#3a6ea5";
    ctx.fillRect(-20, -this.height, 40, this.height);
    ctx.beginPath();
    ctx.arc(0, -this.height - 15, 18, 0, Math.PI * 2);
    ctx.fillStyle = flashing ? "#ffffff" : "#f2c299";
    ctx.fill();
    ctx.restore();

    const swingBoost = this.swingTimer > 0 ? 1.4 : 1;
    ctx.save();
    ctx.strokeStyle = this.swordColor;
    ctx.lineWidth = 6 * swingBoost;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(this.x, this.y - this.height * 0.6);
    ctx.lineTo(handX, handY);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(handX, handY, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#ffe08a";
    ctx.fill();
    ctx.restore();
  }
}
