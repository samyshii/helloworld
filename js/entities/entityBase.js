// Shared behavior for anything that has a position, health, and can be hit.
export class EntityBase {
  constructor({ x, y, width, height, maxHealth }) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.maxHealth = maxHealth;
    this.health = maxHealth;
    this.alive = true;
    this.flashTimer = 0; // brief white flash when hit
  }

  takeDamage(amount) {
    if (!this.alive) return;
    this.health = Math.max(0, this.health - amount);
    this.flashTimer = 0.15;
    if (this.health <= 0) this.alive = false;
  }

  isDead() {
    return !this.alive;
  }

  update(dt) {
    if (this.flashTimer > 0) this.flashTimer = Math.max(0, this.flashTimer - dt);
  }
}
