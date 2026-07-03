import { eventBus } from "./core/eventBus.js";
import { StateMachine } from "./core/stateMachine.js";
import { saveSystem } from "./core/saveSystem.js";
import { initHandTracking, InputState } from "./input/handTracking.js";
import { flickDetector } from "./input/flickDetector.js";
import { Player } from "./entities/player.js";
import { Enemy } from "./entities/enemy.js";
import { CombatSystem } from "./combat/combatSystem.js";
import { ComboSystem } from "./combat/comboSystem.js";
import { DamageNumberManager } from "./combat/damageNumbers.js";
import { ParticleSystem } from "./fx/particles.js";
import { ScreenShake } from "./fx/screenShake.js";
import { ScreenFlash } from "./fx/hitFlash.js";
import { renderHUD } from "./ui/hud.js";
import { Button, drawOverlayPanel } from "./ui/menu.js";
import { renderShop, handleShopClick } from "./ui/shop.js";
import { renderLevelSelect, handleLevelSelectClick } from "./ui/levelSelect.js";
import { audioManager } from "./audio/audioManager.js";
import { GEAR, resolvePlayerStats } from "./data/gear.js";
import { LEVELS, getLevel } from "./data/levels.js";
import { drawVignette, AmbientMotes } from "./ui/theme.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const menuMotes = new AmbientMotes(46, WIDTH, HEIGHT);

const addCoins = (n) => {
  saveSystem.addCoins(n);
  audioManager.coin();
  eventBus.emit("coinsGained", { amount: n });
};

let currentLevelIndex = 0;
const player = new Player(200, 460);
let enemy = new Enemy(740, 460, getLevel(currentLevelIndex).enemyConfig);

function applyPlayerGearStats() {
  const stats = resolvePlayerStats(saveSystem.getEquipped());
  player.maxHealth = 100 + stats.maxHealthBonus;
  return stats;
}
let playerStats = applyPlayerGearStats();

const particles = new ParticleSystem();
const screenShake = new ScreenShake();
const screenFlash = new ScreenFlash();
const damageNumbers = new DamageNumberManager();
const combat = new CombatSystem({ player, enemy, addCoins, getPlayerStats: () => playerStats });
const comboSystem = new ComboSystem();

let inputStatusText = "Starting camera...";
window.addEventListener("inputstatus", (e) => {
  inputStatusText = e.detail;
});

let handX = player.x;
let handY = player.y - 80;

// ---- Wire up "juice": every system below just reacts to events, none of
// them know anything about combat math. ----
eventBus.on("enemyHit", ({ damage, x, y, isParry }) => {
  particles.spawnBurst(x, y, isParry ? "#ffe08a" : "#ffffff", isParry ? 22 : 12);
  damageNumbers.spawn(x, y - 10, `-${damage}`, isParry ? "#ffd54f" : "#ffffff", isParry);
  screenShake.trigger(isParry ? 14 : 6, 0.25);
  if (isParry) {
    screenFlash.trigger(0.35);
    audioManager.clash();
  }
  audioManager.hit();
});

eventBus.on("playerHit", ({ damage }) => {
  particles.spawnBurst(player.x, player.y - 80, "#ff5252", 16);
  damageNumbers.spawn(player.x, player.y - 100, `-${damage}`, "#ff5252", true);
  screenShake.trigger(18, 0.3);
  audioManager.playerHit();
});

eventBus.on("parrySuccess", () => {
  damageNumbers.spawn(player.x + 100, player.y - 140, "PARRY!", "#ffd54f", true);
});

eventBus.on("enemyWindup", () => {
  screenFlash.trigger(0.12);
});

eventBus.on("comboChanged", ({ count }) => {
  if (count >= 3 && count % 3 === 0) {
    damageNumbers.spawn(enemy.x, enemy.y - 200, `${count}x COMBO!`, "#ff9e2c", true);
  }
});

eventBus.on("enemyDefeated", ({ coins: reward }) => {
  audioManager.victory();
  damageNumbers.spawn(enemy.x, enemy.y - 160, `+${reward} coins`, "#ffd54f", true);
  setTimeout(() => stateMachine.setState("LEVEL_COMPLETE"), 900);
});

eventBus.on("playerDefeated", () => {
  audioManager.defeat();
  setTimeout(() => stateMachine.setState("GAME_OVER"), 600);
});

// ---- Buttons ----
const startButton = new Button(WIDTH / 2 - 110, HEIGHT / 2 + 20, 220, 56, "Start Game");
const shopButtonMenu = new Button(WIDTH / 2 - 110, HEIGHT / 2 + 90, 220, 56, "Shop");
const nextLevelButton = new Button(WIDTH / 2 - 170, HEIGHT / 2 + 40, 160, 56, "Next Level");
const levelSelectButton = new Button(WIDTH / 2 + 10, HEIGHT / 2 + 40, 160, 56, "Levels");
const retryButton = new Button(WIDTH / 2 - 110, HEIGHT / 2 + 40, 220, 56, "Try Again");
const shopBackButton = new Button(20, 20, 100, 36, "Back");
const shopButtonLevelSelect = new Button(WIDTH - 190, 30, 140, 44, "Shop");
const shopButtonLevelComplete = new Button(WIDTH / 2 - 80, HEIGHT / 2 + 110, 160, 48, "Shop");
let hovered = null;
let shopReturnState = "MENU";

canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  hovered = {
    mx: (e.clientX - rect.left) * (WIDTH / rect.width),
    my: (e.clientY - rect.top) * (HEIGHT / rect.height),
  };
});

canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (WIDTH / rect.width);
  const my = (e.clientY - rect.top) * (HEIGHT / rect.height);
  audioManager._ensure(); // unlock audio on first user gesture

  const state = stateMachine.current;
  if (state === "MENU" && startButton.contains(mx, my)) {
    stateMachine.setState("LEVEL_SELECT");
  } else if (state === "MENU" && shopButtonMenu.contains(mx, my)) {
    shopReturnState = "MENU";
    stateMachine.setState("SHOP");
  } else if (state === "LEVEL_SELECT" && shopButtonLevelSelect.contains(mx, my)) {
    shopReturnState = "LEVEL_SELECT";
    stateMachine.setState("SHOP");
  } else if (state === "LEVEL_SELECT") {
    handleLevelSelectClick(mx, my, {
      unlockedLevel: saveSystem.getUnlockedLevel(),
      onSelect: (index) => {
        startLevel(index);
        stateMachine.setState("CALIBRATION");
      },
    });
  } else if (state === "SHOP") {
    if (shopBackButton.contains(mx, my)) {
      stateMachine.setState(shopReturnState);
    } else {
      const result = handleShopClick(mx, my, {
        gear: GEAR,
        saveSystem,
        onGearChanged: () => {
          playerStats = applyPlayerGearStats();
        },
      });
      if (result === "bought") audioManager.purchase();
      else if (result === "equipped") audioManager.equip();
      else if (result === "denied") audioManager.denied();
    }
  } else if (state === "LEVEL_COMPLETE" && nextLevelButton.contains(mx, my) && currentLevelIndex + 1 < LEVELS.length) {
    startLevel(currentLevelIndex + 1);
    stateMachine.setState("CALIBRATION");
  } else if (state === "LEVEL_COMPLETE" && levelSelectButton.contains(mx, my)) {
    stateMachine.setState("LEVEL_SELECT");
  } else if (state === "LEVEL_COMPLETE" && shopButtonLevelComplete.contains(mx, my)) {
    shopReturnState = "LEVEL_COMPLETE";
    stateMachine.setState("SHOP");
  } else if (state === "GAME_OVER" && retryButton.contains(mx, my)) {
    resetFight();
    stateMachine.setState("GAMEPLAY");
  }
});

function startLevel(index) {
  currentLevelIndex = index;
  const level = getLevel(index);
  enemy = new Enemy(740, 460, level.enemyConfig);
  combat.setEnemy(enemy);
  playerStats = applyPlayerGearStats();
  player.health = player.maxHealth;
  player.alive = true;
  combat.setEnabled(true);
  comboSystem.reset();
}

function resetFight() {
  startLevel(currentLevelIndex);
}

function drawBackground() {
  const map = getLevel(currentLevelIndex).mapConfig;
  const groundY = HEIGHT - map.groundHeight;

  // Sky
  const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  grad.addColorStop(0, map.skyTop);
  grad.addColorStop(1, map.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Celestial glow (sun/moon) high on the left
  const glow = ctx.createRadialGradient(230, 130, 10, 230, 130, 190);
  glow.addColorStop(0, "rgba(255,255,255,0.5)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Distant parallax hills for depth
  drawHills(groundY, map);

  // Ground with a soft top edge
  const gg = ctx.createLinearGradient(0, groundY, 0, HEIGHT);
  gg.addColorStop(0, shade(map.ground, 1.12));
  gg.addColorStop(1, shade(map.ground, 0.8));
  ctx.fillStyle = gg;
  ctx.fillRect(0, groundY, WIDTH, map.groundHeight);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillRect(0, groundY, WIDTH, 3);

  drawDecor(map.decor, map.groundHeight);
  drawAtmosphere(map.decor);

  drawVignette(ctx, WIDTH, HEIGHT, 0.4);
}

function drawHills(groundY, map) {
  const back = shade(map.ground, 0.7);
  const front = shade(map.ground, 0.85);
  ctx.fillStyle = back;
  hill(120, groundY, 260, 90);
  hill(760, groundY, 320, 110);
  ctx.fillStyle = front;
  hill(420, groundY, 380, 70);
}

function hill(cx, baseY, halfW, height) {
  ctx.beginPath();
  ctx.moveTo(cx - halfW, baseY);
  ctx.quadraticCurveTo(cx, baseY - height, cx + halfW, baseY);
  ctx.closePath();
  ctx.fill();
}

function drawDecor(kind, groundHeight) {
  const groundY = HEIGHT - groundHeight;
  if (kind === "trees") {
    [80, 860].forEach((tx) => {
      ctx.fillStyle = "#6b4a2e";
      ctx.fillRect(tx - 5, groundY - 46, 10, 46);
      ctx.fillStyle = "#4f8248";
      [0, -22, -40].forEach((oy, i) => {
        const spread = 34 - i * 8;
        ctx.beginPath();
        ctx.moveTo(tx, groundY - 66 + oy);
        ctx.lineTo(tx - spread, groundY - 24 + oy);
        ctx.lineTo(tx + spread, groundY - 24 + oy);
        ctx.closePath();
        ctx.fill();
      });
    });
  } else if (kind === "rocks") {
    [100, 300, 820].forEach((rx, i) => {
      const size = 30 + (i % 2) * 15;
      const g = ctx.createLinearGradient(rx, groundY - size, rx, groundY);
      g.addColorStop(0, "#83837a");
      g.addColorStop(1, "#55554d");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(rx - size, groundY);
      ctx.lineTo(rx - size * 0.4, groundY - size);
      ctx.lineTo(rx + size * 0.5, groundY - size * 0.7);
      ctx.lineTo(rx + size, groundY);
      ctx.closePath();
      ctx.fill();
    });
  } else if (kind === "snow") {
    [70, 400, 870].forEach((sx) => {
      const g = ctx.createLinearGradient(sx, groundY - 20, sx, groundY);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(1, "#cdd9e6");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(sx, groundY - 5, 45, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (kind === "fire") {
    ctx.fillStyle = "#1a0808";
    [90, 850].forEach((fx) => {
      ctx.beginPath();
      ctx.moveTo(fx - 20, groundY);
      ctx.lineTo(fx, groundY - 70);
      ctx.lineTo(fx + 20, groundY);
      ctx.closePath();
      ctx.fill();
    });
    const lava = ctx.createLinearGradient(0, groundY - 10, 0, groundY + 40);
    lava.addColorStop(0, "rgba(255,150,50,0.6)");
    lava.addColorStop(1, "rgba(180,40,20,0)");
    ctx.fillStyle = lava;
    ctx.fillRect(0, groundY - 10, WIDTH, 50);
  }
}

// Animated per-biome particle layer (snowfall, embers).
function drawAtmosphere(kind) {
  const t = performance.now() / 1000;
  if (kind === "snow") {
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = 0; i < 60; i++) {
      const sx = (i * 137.5 + t * 22 * (0.5 + (i % 3) * 0.2)) % WIDTH;
      const sy = (i * 91.3 + t * 42) % HEIGHT;
      const r = 1 + (i % 3) * 0.7;
      ctx.globalAlpha = 0.5 + (i % 4) * 0.12;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (kind === "fire") {
    for (let i = 0; i < 40; i++) {
      const ex = (i * 211.7 + Math.sin(t + i) * 20) % WIDTH;
      const ey = HEIGHT - ((i * 53.1 + t * 60 * (0.6 + (i % 3) * 0.3)) % HEIGHT);
      ctx.globalAlpha = Math.max(0, 0.7 - ey / HEIGHT);
      ctx.fillStyle = i % 2 ? "#ff8a3c" : "#ffd15c";
      ctx.beginPath();
      ctx.arc(ex, ey, 1.5 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

// Soft ground shadows anchor the fighters to the arena.
function drawEntityShadows() {
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  [player, enemy].forEach((e) => {
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + 2, 42, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

// Lighten/darken a hex color by a multiplier.
function shade(hex, mult) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * mult));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * mult));
  const b = Math.min(255, Math.round((n & 255) * mult));
  return `rgb(${r},${g},${b})`;
}

const states = {
  MENU: {
    enter() {
      canvas.classList.remove("hide-cursor");
    },
    render(ctx) {
      drawBackground();
      menuMotes.render(ctx);
      drawEntityShadows();
      enemy.render(ctx);
      player.render(ctx, player.x + 90, player.y - 90);
      drawOverlayPanel(ctx, WIDTH, HEIGHT, "SWORD FLICK", "Flick your hand to strike down the enemy!");
      startButton.render(ctx, hovered && startButton.contains(hovered.mx, hovered.my));
      shopButtonMenu.render(ctx, hovered && shopButtonMenu.contains(hovered.mx, hovered.my));
    },
  },
  LEVEL_SELECT: {
    enter() {
      canvas.classList.remove("hide-cursor");
    },
    render(ctx) {
      renderLevelSelect(ctx, {
        width: WIDTH,
        levels: LEVELS,
        unlockedLevel: saveSystem.getUnlockedLevel(),
        hovered,
      });
      shopButtonLevelSelect.render(
        ctx,
        hovered && shopButtonLevelSelect.contains(hovered.mx, hovered.my)
      );
    },
  },
  SHOP: {
    enter() {
      canvas.classList.remove("hide-cursor");
    },
    render(ctx) {
      renderShop(ctx, {
        width: WIDTH,
        height: HEIGHT,
        gear: GEAR,
        coins: saveSystem.getCoins(),
        owned: saveSystem.data.ownedGear,
        equipped: saveSystem.getEquipped(),
        hovered,
      });
      shopBackButton.render(ctx, hovered && shopBackButton.contains(hovered.mx, hovered.my));
    },
  },
  CALIBRATION: {
    enter() {
      canvas.classList.add("hide-cursor");
      initHandTracking(canvas);
      this.timer = 0;
      this.ready = false;
    },
    update(dt) {
      this.timer += dt;
      if (InputState.active || InputState.mode === "mouse") this.ready = true;
      if (this.ready && this.timer > 1.2) {
        stateMachine.setState("GAMEPLAY");
      }
    },
    render(ctx) {
      drawBackground();
      drawOverlayPanel(ctx, WIDTH, HEIGHT, "GET READY", inputStatusText);
    },
  },
  GAMEPLAY: {
    enter() {
      canvas.classList.add("hide-cursor");
    },
    update(dt) {
      handX = InputState.x || handX;
      handY = InputState.y || handY;
      player.update(dt);
      enemy.update(dt);
      particles.update(dt);
      damageNumbers.update(dt);
      screenShake.update(dt);
      screenFlash.update(dt);
    },
    render(ctx) {
      const shake = screenShake.getOffset();
      ctx.save();
      ctx.translate(shake.x, shake.y);
      drawBackground();
      drawEntityShadows();
      enemy.render(ctx);
      player.render(ctx, handX, handY);
      particles.render(ctx);
      damageNumbers.render(ctx);
      ctx.restore();
      screenFlash.render(ctx, WIDTH, HEIGHT);
      renderHUD(ctx, { player, enemy, coins: saveSystem.getCoins(), width: WIDTH, combo: comboSystem.count });
    },
  },
  LEVEL_COMPLETE: {
    enter() {
      canvas.classList.remove("hide-cursor");
      combat.setEnabled(false);
      saveSystem.unlockNextLevel(currentLevelIndex + 1);
      screenFlash.trigger(0.5);
    },
    render(ctx) {
      drawBackground();
      drawEntityShadows();
      enemy.render(ctx);
      player.render(ctx, handX, handY);
      drawOverlayPanel(
        ctx,
        WIDTH,
        HEIGHT,
        "VICTORY!",
        `Total coins: ${saveSystem.getCoins()}`
      );
      if (currentLevelIndex + 1 < LEVELS.length) {
        nextLevelButton.render(ctx, hovered && nextLevelButton.contains(hovered.mx, hovered.my));
      }
      levelSelectButton.render(ctx, hovered && levelSelectButton.contains(hovered.mx, hovered.my));
      shopButtonLevelComplete.render(
        ctx,
        hovered && shopButtonLevelComplete.contains(hovered.mx, hovered.my)
      );
    },
  },
  GAME_OVER: {
    enter() {
      canvas.classList.remove("hide-cursor");
      combat.setEnabled(false);
    },
    render(ctx) {
      drawBackground();
      drawEntityShadows();
      enemy.render(ctx);
      player.render(ctx, handX, handY);
      drawOverlayPanel(ctx, WIDTH, HEIGHT, "DEFEATED", "The soldier proved too strong... try again!");
      retryButton.render(ctx, hovered && retryButton.contains(hovered.mx, hovered.my));
    },
  },
};

const stateMachine = new StateMachine(states, "MENU");

let lastT = performance.now();
function loop(t) {
  const dt = Math.min(0.05, (t - lastT) / 1000);
  lastT = t;
  stateMachine.update(dt);
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  stateMachine.render(ctx);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Debug hooks used by automated testing (harmless during normal play).
window.__game = {
  stateMachine,
  player,
  combat,
  flickDetector,
  eventBus,
  getEnemy: () => enemy,
  getCoins: () => saveSystem.getCoins(),
  simulateFlick: () => flickDetector.simulate(handX, handY, handX + 260, handY - 40, 70),
  goToLevel: (i) => {
    startLevel(i);
    stateMachine.setState("GAMEPLAY");
  },
  grantCoins: (n) => addCoins(n),
  buyGear: (id) => saveSystem.buyGear(id, GEAR.find((g) => g.id === id)?.cost ?? Infinity),
  equipGear: (slot, id) => {
    saveSystem.equipGear(slot, id);
    playerStats = applyPlayerGearStats();
  },
  resetSave: () => saveSystem.resetAll(),
  getSave: () => saveSystem.data,
};
