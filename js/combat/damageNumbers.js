import { FONT } from "../ui/theme.js";

// Floating "-12" / "PARRY!" text popups with a pop-in and rise.
export class DamageNumberManager {
  constructor() {
    this.items = [];
  }

  spawn(x, y, text, color = "#ffffff", big = false) {
    this.items.push({
      x,
      y,
      text,
      color,
      age: 0,
      life: big ? 1.1 : 0.85,
      big,
      vx: (Math.random() - 0.5) * 30,
    });
  }

  update(dt) {
    for (const item of this.items) {
      item.age += dt;
      item.y -= 46 * dt;
      item.x += item.vx * dt;
      item.vx *= 0.9;
    }
    this.items = this.items.filter((item) => item.age < item.life);
  }

  render(ctx) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const item of this.items) {
      const p = item.age / item.life;
      const alpha = Math.max(0, 1 - p);
      // pop-in scale that settles to 1
      const pop = item.age < 0.12 ? 0.5 + (item.age / 0.12) * 0.7 : 1.2 - Math.min(0.2, (item.age - 0.12) * 0.5);
      const size = (item.big ? 34 : 22) * pop;
      ctx.globalAlpha = alpha;
      ctx.font = FONT.display(size, 900);

      // outline
      ctx.lineWidth = item.big ? 5 : 4;
      ctx.strokeStyle = "rgba(0,0,0,0.75)";
      ctx.lineJoin = "round";
      ctx.strokeText(item.text, item.x, item.y);

      ctx.fillStyle = item.color;
      ctx.fillText(item.text, item.x, item.y);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }
}
