import { eventBus } from "../core/eventBus.js";
import { ENEMY_STATES } from "../entities/enemy.js";

const BASE_DAMAGE = 4;
const VELOCITY_SCALE = 0.028; // extra damage per pixel/second of hand speed
const MAX_DAMAGE = 45;
const PARRY_MULTIPLIER = 1.6;

// Turns raw "flick" events + the enemy's attack cycle into damage, coins,
// and the events (enemyHit, playerHit, enemyDefeated...) everything else reacts to.
export class CombatSystem {
  constructor({ player, enemy, addCoins, getPlayerStats }) {
    this.player = player;
    this.enemy = enemy;
    this.addCoins = addCoins;
    this.getPlayerStats = getPlayerStats || (() => ({ damageMult: 1, damageReduction: 0 }));
    this.enabled = false;

    eventBus.on("flick", (payload) => this.handleFlick(payload));
    eventBus.on("enemyStrike", (payload) => this.handleEnemyStrike(payload));
  }

  setEnabled(value) {
    this.enabled = value;
  }

  setEnemy(enemy) {
    this.enemy = enemy;
  }

  handleFlick({ velocity, x, y }) {
    if (!this.enabled || this.enemy.isDead() || this.player.isDead()) return;

    const { damageMult } = this.getPlayerStats();

    let damage = BASE_DAMAGE + velocity * VELOCITY_SCALE;
    damage *= 0.85 + Math.random() * 0.3; // +/-15% variance for game feel
    damage *= damageMult;

    let isParry = false;
    if (this.enemy.state === ENEMY_STATES.WINDUP) {
      isParry = true;
      damage *= PARRY_MULTIPLIER;
      this.enemy.notifyParried();
    }
    damage = Math.min(MAX_DAMAGE * damageMult, Math.max(1, Math.round(damage)));

    this.player.triggerSwing();
    this.enemy.takeDamage(damage);
    eventBus.emit("enemyHit", { damage, x, y, isParry, velocity });

    if (this.enemy.isDead()) {
      const reward = this.enemy.coinReward;
      this.addCoins(reward);
      eventBus.emit("enemyDefeated", { coins: reward });
    }
  }

  handleEnemyStrike({ parried, damage }) {
    if (!this.enabled || this.player.isDead()) return;

    if (parried) {
      eventBus.emit("parrySuccess", {});
      return;
    }

    const { damageReduction } = this.getPlayerStats();
    const finalDamage = Math.max(1, Math.round(damage * (1 - (damageReduction || 0))));
    this.player.takeDamage(finalDamage);
    eventBus.emit("playerHit", { damage: finalDamage });

    if (this.player.isDead()) {
      eventBus.emit("playerDefeated", {});
    }
  }
}
