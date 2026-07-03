import { Button } from "./menu.js";
import {
  COLORS,
  FONT,
  roundRectPath,
  vGradient,
  glowText,
  drawStar,
  drawVignette,
} from "./theme.js";

const buttons = new Map(); // level index -> Button
const CARD_W = 200;
const CARD_H = 268;
const GAP = 24;

function layout(width, count) {
  const totalW = count * CARD_W + (count - 1) * GAP;
  const startX = (width - totalW) / 2;
  return { startX, startY: 128 };
}

export function renderLevelSelect(ctx, { width, height = 540, levels, unlockedLevel, hovered }) {
  // Backdrop
  ctx.fillStyle = "rgba(8,11,22,0.92)";
  ctx.fillRect(0, 0, width, height);
  drawVignette(ctx, width, height, 0.45);

  glowText(ctx, "SELECT YOUR BATTLE", width / 2, 74, {
    font: FONT.display(40, 900),
    fill: COLORS.textBright,
    glow: COLORS.accentGlow,
    glowBlur: 16,
    letterSpacing: 3,
  });

  const { startX, startY } = layout(width, levels.length);
  buttons.clear();

  levels.forEach((level, i) => {
    const x = startX + i * (CARD_W + GAP);
    const y = startY;
    const locked = i > unlockedLevel;
    const cardHover = hovered && pointIn(hovered, x, y, CARD_W, CARD_H);

    // Card body
    ctx.save();
    ctx.shadowColor = cardHover && !locked ? "rgba(255,209,92,0.4)" : "rgba(0,0,0,0.5)";
    ctx.shadowBlur = cardHover && !locked ? 26 : 16;
    ctx.shadowOffsetY = 8;
    roundRectPath(ctx, x, y, CARD_W, CARD_H, 16);
    ctx.fillStyle = vGradient(ctx, x, y, CARD_H, "#232c4d", "#121734");
    ctx.fill();
    ctx.restore();

    // Thumbnail
    const thumbH = 132;
    drawMapThumb(ctx, x + 12, y + 12, CARD_W - 24, thumbH, level.mapConfig, locked);

    // Name
    ctx.fillStyle = locked ? COLORS.textMuted : COLORS.textBright;
    ctx.font = FONT.display(18, 700);
    ctx.textAlign = "center";
    ctx.fillText(level.name, x + CARD_W / 2, y + thumbH + 40);

    // Difficulty stars
    const stars = i + 1;
    const starR = 8;
    const starGap = 22;
    const starsW = 4 * starGap;
    const sx = x + CARD_W / 2 - starsW / 2 + starGap / 2;
    for (let s = 0; s < 4; s++) {
      drawStar(ctx, sx + s * starGap, y + thumbH + 62, starR, s < stars, "#ff9e2c");
    }

    // Border
    roundRectPath(ctx, x + 0.5, y + 0.5, CARD_W - 1, CARD_H - 1, 16);
    ctx.strokeStyle = locked ? "rgba(90,100,140,0.4)" : "rgba(255,209,92,0.35)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (locked) {
      drawLock(ctx, x + CARD_W / 2, y + thumbH / 2 + 12);
    } else {
      const btn = new Button(x + 24, y + CARD_H - 56, CARD_W - 48, 42, "FIGHT", "primary");
      buttons.set(i, btn);
      btn.render(ctx, hovered && btn.contains(hovered.mx, hovered.my));
    }

    ctx.textAlign = "left";
  });
}

function drawMapThumb(ctx, x, y, w, h, map, locked) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.clip();

  // Sky
  const sky = vGradient(ctx, x, y, h, map.skyTop, map.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // Ground
  const gh = h * 0.28;
  ctx.fillStyle = map.ground;
  ctx.fillRect(x, y + h - gh, w, gh);

  // Simple decor silhouette
  const groundY = y + h - gh;
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  if (map.decor === "trees") {
    [0.2, 0.8].forEach((p) => triangle(ctx, x + w * p, groundY, 14, 26));
  } else if (map.decor === "rocks") {
    [0.25, 0.7].forEach((p) => triangle(ctx, x + w * p, groundY, 18, 16));
  } else if (map.decor === "snow") {
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    [0.25, 0.75].forEach((p) => {
      ctx.beginPath();
      ctx.ellipse(x + w * p, groundY, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (map.decor === "fire") {
    [0.2, 0.82].forEach((p) => triangle(ctx, x + w * p, groundY, 12, 30));
    ctx.fillStyle = "rgba(255,120,40,0.4)";
    ctx.fillRect(x, groundY - 4, w, gh + 4);
  }

  // Enemy silhouette
  ctx.fillStyle = "rgba(20,10,10,0.55)";
  ctx.fillRect(x + w * 0.62, groundY - 34, 14, 34);
  ctx.beginPath();
  ctx.arc(x + w * 0.62 + 7, groundY - 40, 7, 0, Math.PI * 2);
  ctx.fill();

  if (locked) {
    ctx.fillStyle = "rgba(6,8,16,0.62)";
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

function triangle(ctx, cx, baseY, halfW, height) {
  ctx.beginPath();
  ctx.moveTo(cx, baseY - height);
  ctx.lineTo(cx - halfW, baseY);
  ctx.lineTo(cx + halfW, baseY);
  ctx.closePath();
  ctx.fill();
}

function drawLock(ctx, cx, cy) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 8;
  ctx.fillStyle = "rgba(220,225,240,0.9)";
  ctx.fillRect(cx - 12, cy - 2, 24, 20);
  ctx.strokeStyle = "rgba(220,225,240,0.9)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy - 2, 9, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = "#2a2f45";
  ctx.beginPath();
  ctx.arc(cx, cy + 7, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function pointIn(h, x, y, w, ht) {
  return h.mx >= x && h.mx <= x + w && h.my >= y && h.my <= y + ht;
}

export function handleLevelSelectClick(mx, my, { unlockedLevel, onSelect }) {
  for (const [index, btn] of buttons) {
    if (index <= unlockedLevel && btn.contains(mx, my)) {
      onSelect(index);
      return true;
    }
  }
  return false;
}
