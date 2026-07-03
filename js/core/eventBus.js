// Tiny publish/subscribe hub. Every game system talks to every other system
// through this instead of calling each other directly -- e.g. the combat
// system fires "enemyHit" and doesn't need to know that particles, sound,
// and the damage-number popups all react to it.
class EventBus {
  constructor() {
    this.listeners = new Map();
  }

  on(event, callback) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event).add(callback);
    return () => this.off(event, callback);
  }

  off(event, callback) {
    this.listeners.get(event)?.delete(callback);
  }

  emit(event, payload) {
    this.listeners.get(event)?.forEach((callback) => callback(payload));
  }
}

export const eventBus = new EventBus();
