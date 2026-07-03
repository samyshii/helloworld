import { COLORS, FONT, roundRectPath, vGradient, glowText, drawVignette } from "./theme.js";

// A polished button with gradient fill, glow, and hover feedback.
// variant: "primary" (gold, for the main call-to-action) or "ghost" (slate).
export class Button {
  constructor(x, y, w, h, label, variant = "primary") {
    Object.assign(this, { x, y, w, h, label, variant });
  }

  contains(px, py) {
    return px >= this.x && px <= this.x + this.w && py >= this.y && py <= this.y + this.h;
  }

  render(ctx, hover = false) {
    const { x, y, w, h } = this;
    const lift = hover ? 2 : 0;
    const primary = this.variant === "primary";

    ctx.save();

    // Drop shadow / glow
    ctx.shadowColor = hover
      ? primary
        ? "rgba(255,209,92,0.65)"
        : "rgba(120,150,220,0.5)"
      : "rgba(0,0,0,0.45)";
    ctx.shadowBlur = hover ? 26 : 14;
    ctx.shadowOffsetY = hover ? 6 : 5;

    roundRectPath(ctx, x, y - lift, w, h, 12);
    if (primary) {
      ctx.fillStyle = vGradient(ctx, x, y - lift, h, hover ? "#ffdf82" : "#ffd15c", hover ? "#eaad3c" : "#d9992e");
    } else {
      ctx.fillStyle = vGradient(ctx, x, y - lift, h, hover ? "#31406e" : "#28335a", hover ? "#1b2340" : "#161d38");
    }
    ctx.fill();
    ctx.restore();

    // Inner top highlight
    ctx.save();
    roundRectPath(ctx, x + 1, y - lift + 1, w - 2, (h - 2) * 0.5, 11);
    ctx.clip();
    const hl = ctx.createLinearGradient(x, y - lift, x, y - lift + h * 0.5);
    hl.addColorStop(0, primary ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.16)");
    hl.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = hl;
    ctx.fillRect(x, y - lift, w, h * 0.5);
    ctx.restore();

    // Border
    roundRectPath(ctx, x + 0.5, y - lift + 0.5, w - 1, h - 1, 12);
    ctx.strokeStyle = primary ? "#ffe9ad" : "rgba(150,170,230,0.55)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Label
    ctx.fillStyle = primary ? "#3a2a06" : COLORS.textBright;
    ctx.font = FONT.body(Math.min(22, h * 0.42), 700);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = "0.5px";
    ctx.fillText(this.label, x + w / 2, y - lift + h / 2 + 1);
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = "0px";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }
}

// Full-screen dimmed backdrop + centered title/subtitle. Used by menu-like states.
export function drawOverlayPanel(ctx, width, height, title, subtitle) {
  ctx.save();
  ctx.fillStyle = "rgba(8,11,22,0.62)";
  ctx.fillRect(0, 0, width, height);
  drawVignette(ctx, width, height, 0.5);
  ctx.restore();

  const t = performance.now() / 1000;
  const pulse = 14 + Math.sin(t * 2) * 6;

  glowText(ctx, title, width / 2, height / 2 - 44, {
    font: FONT.display(58, 900),
    fill: COLORS.accent,
    glow: COLORS.accentGlow,
    glowBlur: pulse,
    letterSpacing: 2,
  });

  if (subtitle) {
    glowText(ctx, subtitle, width / 2, height / 2 - 2, {
      font: FONT.body(20, 500),
      fill: COLORS.textMuted,
      glow: null,
    });
  }
}
