import { Button } from "./menu.js";
import {
  COLORS,
  FONT,
  TIER_COLORS,
  TIER_NAMES,
  roundRectPath,
  vGradient,
  glowText,
  drawCoin,
  drawVignette,
} from "./theme.js";

const buttons = new Map(); // gearId -> Button
const CARD_W = 200;
const CARD_H = 158;
const GAP = 20;

export function renderShop(ctx, { width, height = 540, gear, coins, owned, equipped, hovered }) {
  ctx.fillStyle = "rgba(8,11,22,0.95)";
  ctx.fillRect(0, 0, width, height);
  drawVignette(ctx, width, height, 0.45);

  glowText(ctx, "ARMORY", width / 2, 58, {
    font: FONT.display(38, 900),
    fill: COLORS.textBright,
    glow: COLORS.accentGlow,
    glowBlur: 16,
    letterSpacing: 4,
  });

  // Coin balance chip (top-right, clear of the Back button on the left)
  drawBalance(ctx, width - 150, 40, coins);

  buttons.clear();
  const weapons = gear.filter((g) => g.slot === "weapon");
  const armor = gear.filter((g) => g.slot === "armor");

  drawRow(ctx, "WEAPONS", weapons, 96, width, { owned, equipped, hovered });
  drawRow(ctx, "ARMOR", armor, 300, width, { owned, equipped, hovered });
}

function drawRow(ctx, title, items, rowY, width, ctxState) {
  const totalW = items.length * CARD_W + (items.length - 1) * GAP;
  const startX = (width - totalW) / 2;

  ctx.fillStyle = COLORS.textMuted;
  ctx.font = FONT.display(16, 700);
  ctx.textAlign = "left";
  ctx.fillText(title, startX + 2, rowY - 8);

  items.forEach((g, i) => {
    drawCard(ctx, startX + i * (CARD_W + GAP), rowY + 6, g, ctxState);
  });
}

function drawCard(ctx, x, y, g, { owned, equipped, hovered }) {
  const tierColor = TIER_COLORS[g.tier] || TIER_COLORS[0];
  const isOwned = owned[g.id];
  const isEquipped = equipped[g.slot] === g.id;
  const cardHover = hovered && pointIn(hovered, x, y, CARD_W, CARD_H);

  // Body
  ctx.save();
  ctx.shadowColor = cardHover ? hexA(tierColor, 0.45) : "rgba(0,0,0,0.5)";
  ctx.shadowBlur = cardHover ? 22 : 14;
  ctx.shadowOffsetY = 6;
  roundRectPath(ctx, x, y, CARD_W, CARD_H, 14);
  ctx.fillStyle = vGradient(ctx, x, y, CARD_H, "#232c4d", "#121734");
  ctx.fill();
  ctx.restore();

  // Rarity top strip
  ctx.save();
  roundRectPath(ctx, x, y, CARD_W, CARD_H, 14);
  ctx.clip();
  ctx.fillStyle = tierColor;
  ctx.globalAlpha = 0.9;
  ctx.fillRect(x, y, CARD_W, 5);
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = tierColor;
  ctx.fillRect(x, y, CARD_W, 42);
  ctx.restore();

  // Name + rarity label
  ctx.fillStyle = COLORS.textBright;
  ctx.font = FONT.display(17, 700);
  ctx.textAlign = "left";
  ctx.fillText(g.name, x + 14, y + 28);
  ctx.fillStyle = tierColor;
  ctx.font = FONT.body(11, 600);
  ctx.fillText((TIER_NAMES[g.tier] || "").toUpperCase(), x + 14, y + 44);

  // Stats
  ctx.font = FONT.body(13, 500);
  const stats = statLines(g);
  stats.forEach((line, i) => {
    ctx.fillStyle = line.color;
    ctx.fillText(line.text, x + 14, y + 68 + i * 18);
  });

  // Footer: badge or price + button
  if (isEquipped) {
    drawBadge(ctx, x + 14, y + CARD_H - 40, CARD_W - 28, "EQUIPPED", COLORS.success);
  } else if (isOwned) {
    const btn = new Button(x + 14, y + CARD_H - 42, CARD_W - 28, 32, "Equip", "ghost");
    buttons.set(g.id, btn);
    btn.render(ctx, hovered && btn.contains(hovered.mx, hovered.my));
  } else {
    // price on left, buy button on right
    drawCoin(ctx, x + 22, y + CARD_H - 26, 9);
    ctx.fillStyle = COLORS.accent;
    ctx.font = FONT.body(15, 700);
    ctx.textAlign = "left";
    ctx.fillText(`${g.cost}`, x + 34, y + CARD_H - 21);

    const btn = new Button(x + 92, y + CARD_H - 42, CARD_W - 106, 32, "Buy", "primary");
    buttons.set(g.id, btn);
    btn.render(ctx, hovered && btn.contains(hovered.mx, hovered.my));
  }

  // Border
  roundRectPath(ctx, x + 0.5, y + 0.5, CARD_W - 1, CARD_H - 1, 14);
  ctx.strokeStyle = isEquipped ? hexA(COLORS.success, 0.6) : hexA(tierColor, 0.4);
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = "left";
}

function statLines(g) {
  if (g.slot === "weapon") {
    const pct = Math.round((g.damageMult - 1) * 100);
    return [
      { text: pct > 0 ? `+${pct}% sword damage` : "Baseline damage", color: pct > 0 ? COLORS.success : COLORS.textMuted },
      { text: g.description, color: COLORS.textMuted },
    ];
  }
  const lines = [];
  if (g.maxHealthBonus > 0) lines.push({ text: `+${g.maxHealthBonus} max health`, color: COLORS.success });
  if (g.damageReduction > 0)
    lines.push({ text: `-${Math.round(g.damageReduction * 100)}% damage taken`, color: COLORS.success });
  if (lines.length === 0) lines.push({ text: "No bonuses", color: COLORS.textMuted });
  lines.push({ text: g.description, color: COLORS.textMuted });
  return lines.slice(0, 2);
}

function drawBadge(ctx, x, y, w, text, color) {
  roundRectPath(ctx, x, y, w, 30, 8);
  ctx.fillStyle = hexA(color, 0.18);
  ctx.fill();
  roundRectPath(ctx, x + 0.5, y + 0.5, w - 1, 29, 8);
  ctx.strokeStyle = hexA(color, 0.7);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = FONT.body(13, 700);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + w / 2, y + 16);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

function drawBalance(ctx, cx, cy, coins) {
  const text = `${coins}`;
  ctx.font = FONT.body(18, 700);
  const w = ctx.measureText(text).width + 50;
  const x = cx - w / 2;
  roundRectPath(ctx, x, cy - 18, w, 36, 18);
  ctx.fillStyle = vGradient(ctx, x, cy - 18, 36, "#232c4d", "#141a30");
  ctx.fill();
  roundRectPath(ctx, x + 0.5, cy - 17.5, w - 1, 35, 18);
  ctx.strokeStyle = "rgba(255,209,92,0.55)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  drawCoin(ctx, x + 18, cy, 11);
  ctx.fillStyle = COLORS.accent;
  ctx.font = FONT.body(18, 700);
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + 34, cy + 1);
  ctx.textBaseline = "alphabetic";
}

function pointIn(h, x, y, w, ht) {
  return h.mx >= x && h.mx <= x + w && h.my >= y && h.my <= y + ht;
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${a})`;
}

// Returns 'equipped' | 'bought' | 'denied' when a card button was clicked,
// or false when the click missed every button. main.js uses this to pick a SFX.
export function handleShopClick(mx, my, { gear, saveSystem, onGearChanged }) {
  for (const g of gear) {
    const btn = buttons.get(g.id);
    if (btn && btn.contains(mx, my)) {
      let result;
      if (saveSystem.ownsGear(g.id)) {
        saveSystem.equipGear(g.slot, g.id);
        result = "equipped";
      } else {
        result = saveSystem.buyGear(g.id, g.cost) ? "bought" : "denied";
      }
      onGearChanged?.();
      return result;
    }
  }
  return false;
}
