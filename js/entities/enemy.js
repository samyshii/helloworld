import { EntityBase } from "./entityBase.js";
import { eventBus } from "../core/eventBus.js";

export const ENEMY_STATES = {
  IDLE: "idle",
  WINDUP: "windup", // telegraphs an incoming attack -- flick now to parry it
  STRIKE: "strike",
  RECOVER: "recover",
};

export class Enemy extends EntityBase {
  constructor(x, y, config) {
    super({ x, y, width: 60, height: 120, maxHealth: config.maxHealth });
    this.attackDamage = config.attackDamage;
    this.coinReward = config.coinReward;
    this.windupDuration = config.windupDuration ?? 0.65;
    this.state = ENEMY_STATES.IDLE;
    this.stateTimer = randRange(1.0, 1.8);
    this.parriedThisCycle = false;
  }

  notifyParried() {
    this.parriedThisCycle = true;
  }

  update(dt) {
    super.update(dt);
    if (this.isDead()) return;

    this.stateTimer -= dt;
    if (this.stateTimer > 0) return;

    switch (this.state) {
      case ENEMY_STATES.IDLE:
        this.state = ENEMY_STATES.WINDUP;
        this.stateTimer = this.windupDuration;
        this.parriedThisCycle = false;
        eventBus.emit("enemyWindup", {});
        break;
      case ENEMY_STATES.WINDUP:
        this.state = ENEMY_STATES.STRIKE;
        this.stateTimer = 0.15;
        eventBus.emit("enemyStrike", {
          parried: this.parriedThisCycle,
          damage: this.attackDamage,
        });
        break;
      case ENEMY_STATES.STRIKE:
        this.state = ENEMY_STATES.RECOVER;
        this.stateTimer = 0.5;
        break;
      case ENEMY_STATES.RECOVER:
        this.state = ENEMY_STATES.IDLE;
        this.stateTimer = randRange(1.0, 2.0);
        break;
    }
  }

  render(ctx) {
    const flashing = this.flashTimer > 0;
    ctx.save();
    ctx.translate(this.x, this.y);

    let bodyColor = "#a53a3a";
    if (this.state === ENEMY_STATES.WINDUP) bodyColor = "#e0972f";
    if (this.state === ENEMY_STATES.STRIKE) bodyColor = "#ff4d4d";
    if (flashing) bodyColor = "#ffffff";

    ctx.fillStyle = bodyColor;
    ctx.fillRect(-20, -this.height, 40, this.height);
    ctx.beginPath();
    ctx.arc(0, -this.height - 15, 18, 0, Math.PI * 2);
    ctx.fillStyle = flashing ? "#ffffff" : "#e0b28a";
    ctx.fill();

    ctx.strokeStyle = "#888";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-10, -this.height * 0.6);
    const swordOut = this.state === ENEMY_STATES.STRIKE;
    ctx.lineTo(swordOut ? -70 : -40, -this.height * 0.6 - (swordOut ? 30 : 10));
    ctx.stroke();

    ctx.restore();
  }
}

function randRange(min, max) {
  return min + Math.random() * (max - min);
}
