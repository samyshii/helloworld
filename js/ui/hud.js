import { COLORS, FONT, roundRectPath, vGradient, drawCoin } from "./theme.js";

export function renderHUD(ctx, { player, enemy, coins, width, combo = 0 }) {
  drawHealthBar(ctx, 28, 26, 300, 26, player.health / player.maxHealth, "YOU", false);
  drawHealthBar(ctx, width - 328, 26, 300, 26, enemy.health / enemy.maxHealth, "ENEMY", true);

  drawCoinPill(ctx, width / 2, 40, coins);

  if (combo >= 2) {
    drawComboBadge(ctx, width / 2, 96, combo);
  }
}

function drawHealthBar(ctx, x, y, w, h, pct, label, rightAlign) {
  pct = Math.max(0, Math.min(1, pct));

  // Track
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = "rgba(10,14,26,0.85)";
  ctx.fill();
  ctx.restore();

  // Fill
  if (pct > 0) {
    ctx.save();
    roundRectPath(ctx, x + 2, y + 2, (w - 4) * pct, h - 4, (h - 4) / 2);
    ctx.clip();
    const top = rightAlign ? COLORS.enemyTop : COLORS.hpTop;
    const bot = rightAlign ? COLORS.enemyBottom : COLORS.hpBottom;
    ctx.fillStyle = vGradient(ctx, x, y + 2, h - 4, top, bot);
    ctx.fillRect(x + 2, y + 2, (w - 4) * pct, h - 4);
    // gloss
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fillRect(x + 2, y + 2, (w - 4) * pct, (h - 4) * 0.4);
    ctx.restore();
  }

  // Border
  roundRectPath(ctx, x + 0.5, y + 0.5, w - 1, h - 1, h / 2);
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Label
  ctx.font = FONT.display(14, 700);
  ctx.fillStyle = COLORS.textBright;
  ctx.textBaseline = "alphabetic";
  ctx.shadowColor = "rgba(0,0,0,0.7)";
  ctx.shadowBlur = 4;
  if (rightAlign) {
    ctx.textAlign = "right";
    ctx.fillText(label, x + w, y - 8);
  } else {
    ctx.textAlign = "left";
    ctx.fillText(label, x, y - 8);
  }
  ctx.shadowBlur = 0;
  ctx.textAlign = "left";
}

function drawCoinPill(ctx, cx, cy, coins) {
  const text = `${coins}`;
  ctx.font = FONT.body(20, 700);
  const textW = ctx.measureText(text).width;
  const pillW = textW + 54;
  const pillH = 34;
  const x = cx - pillW / 2;
  const y = cy - pillH / 2;

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 3;
  roundRectPath(ctx, x, y, pillW, pillH, pillH / 2);
  ctx.fillStyle = vGradient(ctx, x, y, pillH, "#232c4d", "#141a30");
  ctx.fill();
  ctx.restore();

  roundRectPath(ctx, x + 0.5, y + 0.5, pillW - 1, pillH - 1, pillH / 2);
  ctx.strokeStyle = "rgba(255,209,92,0.5)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  drawCoin(ctx, x + 18, cy, 11);

  ctx.fillStyle = COLORS.accent;
  ctx.font = FONT.body(20, 700);
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + 34, cy + 1);
  ctx.textBaseline = "alphabetic";
}

function drawComboBadge(ctx, cx, cy, combo) {
  const t = performance.now() / 1000;
  const scale = 1 + Math.sin(t * 8) * 0.04;
  const text = `${combo}x COMBO`;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.font = FONT.display(22, 900);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(255,150,40,0.8)";
  ctx.shadowBlur = 16;
  ctx.fillStyle = "#ff9e2c";
  ctx.fillText(text, 0, 0);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffe0a0";
  ctx.fillText(text, 0, 0);
  ctx.restore();
}
