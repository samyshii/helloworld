// Shared visual language for the whole UI: palette, fonts, and canvas helpers.

export const COLORS = {
  bgDeep: "#0a0e1a",
  panelTop: "#242e52",
  panelBottom: "#131934",
  panelBorder: "#5566a0",
  accent: "#ffd15c",
  accentDark: "#e0a63a",
  accentGlow: "rgba(255,209,92,0.55)",
  textBright: "#f5f7ff",
  textMuted: "#9aa6c8",
  danger: "#ff5d6c",
  success: "#57d98a",
  hpTop: "#66e79a",
  hpBottom: "#2f9e5c",
  enemyTop: "#ff8a8a",
  enemyBottom: "#c02f3f",
  coin: "#ffd15c",
};

// Rarity colors indexed by gear tier (0..3).
export const TIER_COLORS = ["#9aa6c8", "#5bd98a", "#4aa3ff", "#ff9d3c"];
export const TIER_NAMES = ["Common", "Uncommon", "Rare", "Epic"];

export const FONT = {
  display: (size, weight = 700) => `${weight} ${size}px "Cinzel", Georgia, serif`,
  body: (size, weight = 500) =>
    `${weight} ${size}px "Rubik", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
};

export function now() {
  return performance.now() / 1000;
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function vGradient(ctx, x, y, h, top, bottom) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  return g;
}

// Draw a filled rounded panel with border + soft outer shadow + inner top highlight.
export function drawPanel(ctx, x, y, w, h, opts = {}) {
  const {
    radius = 14,
    top = COLORS.panelTop,
    bottom = COLORS.panelBottom,
    border = COLORS.panelBorder,
    borderWidth = 2,
    shadow = "rgba(0,0,0,0.5)",
    shadowBlur = 24,
    glow = null,
  } = opts;

  ctx.save();
  if (glow) {
    ctx.shadowColor = glow;
    ctx.shadowBlur = 30;
  } else {
    ctx.shadowColor = shadow;
    ctx.shadowBlur = shadowBlur;
    ctx.shadowOffsetY = 8;
  }
  roundRectPath(ctx, x, y, w, h, radius);
  ctx.fillStyle = vGradient(ctx, x, y, h, top, bottom);
  ctx.fill();
  ctx.restore();

  // Inner top highlight
  ctx.save();
  roundRectPath(ctx, x + 1, y + 1, w - 2, h - 2, radius - 1);
  ctx.clip();
  const hl = ctx.createLinearGradient(x, y, x, y + h * 0.5);
  hl.addColorStop(0, "rgba(255,255,255,0.14)");
  hl.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = hl;
  ctx.fillRect(x, y, w, h * 0.5);
  ctx.restore();

  // Border
  roundRectPath(ctx, x + 0.5, y + 0.5, w - 1, h - 1, radius);
  ctx.strokeStyle = border;
  ctx.lineWidth = borderWidth;
  ctx.stroke();
}

// Text with a soft glow halo.
export function glowText(ctx, text, x, y, opts = {}) {
  const {
    font = FONT.display(40),
    fill = COLORS.textBright,
    glow = COLORS.accentGlow,
    glowBlur = 18,
    align = "center",
    baseline = "alphabetic",
    letterSpacing = 0,
  } = opts;
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (ctx.letterSpacing !== undefined) ctx.letterSpacing = `${letterSpacing}px`;
  if (glow) {
    ctx.shadowColor = glow;
    ctx.shadowBlur = glowBlur;
  }
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  // second pass sharpens the letters over their own halo
  ctx.shadowBlur = 0;
  ctx.fillText(text, x, y);
  ctx.restore();
}

// Dark radial vignette to add depth over any scene.
export function drawVignette(ctx, w, h, strength = 0.55) {
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, h * 0.85);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

// A little gold coin glyph drawn with primitives (no emoji font dependency).
export function drawCoin(ctx, cx, cy, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.2, cx, cy, r);
  g.addColorStop(0, "#ffe9a0");
  g.addColorStop(1, "#e0a63a");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = "#c8892a";
  ctx.lineWidth = Math.max(1, r * 0.15);
  ctx.stroke();
  ctx.fillStyle = "#b8781f";
  ctx.font = FONT.display(r * 1.3, 700);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("C", cx, cy + r * 0.08);
  ctx.restore();
}

// Draws a star (filled for difficulty pips).
export function drawStar(ctx, cx, cy, r, filled, color) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (Math.PI / 2) * -1 + (i * 2 * Math.PI) / 5;
    const a2 = a + Math.PI / 5;
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.lineTo(cx + Math.cos(a2) * r * 0.45, cy + Math.sin(a2) * r * 0.45);
  }
  ctx.closePath();
  if (filled) {
    ctx.fillStyle = color;
    ctx.fill();
  } else {
    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

// Floating ambient dust/embers to make static menu screens feel alive.
export class AmbientMotes {
  constructor(count, w, h, color = "rgba(255,209,92,0.5)") {
    this.w = w;
    this.h = h;
    this.color = color;
    this.lastT = performance.now();
    this.motes = Array.from({ length: count }, () => this._make(Math.random() * h));
  }

  _make(y) {
    return {
      x: Math.random() * this.w,
      y,
      r: 0.8 + Math.random() * 2.4,
      vy: -8 - Math.random() * 22,
      drift: (Math.random() - 0.5) * 12,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.15 + Math.random() * 0.45,
    };
  }

  render(ctx) {
    const t = performance.now();
    const dt = Math.min(0.05, (t - this.lastT) / 1000);
    this.lastT = t;
    ctx.save();
    for (const m of this.motes) {
      m.y += m.vy * dt;
      m.phase += dt * 1.5;
      m.x += Math.sin(m.phase) * m.drift * dt;
      if (m.y < -5) {
        Object.assign(m, this._make(this.h + 5));
      }
      ctx.globalAlpha = m.alpha;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
