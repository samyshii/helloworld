const KEY = "swordflick_save_v1";

const DEFAULT_SAVE = {
  version: 1,
  coins: 0,
  unlockedLevel: 0,
  ownedGear: {
    starter_sword: true,
    starter_armor: true,
  },
  equipped: {
    weapon: "starter_sword",
    armor: "starter_armor",
  },
};

function cloneDefaults() {
  return JSON.parse(JSON.stringify(DEFAULT_SAVE));
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return cloneDefaults();
    const parsed = JSON.parse(raw);
    return {
      ...cloneDefaults(),
      ...parsed,
      ownedGear: { ...DEFAULT_SAVE.ownedGear, ...parsed.ownedGear },
      equipped: { ...DEFAULT_SAVE.equipped, ...parsed.equipped },
    };
  } catch {
    return cloneDefaults();
  }
}

class SaveSystem {
  constructor() {
    this.data = load();
  }

  save() {
    localStorage.setItem(KEY, JSON.stringify(this.data));
  }

  getCoins() {
    return this.data.coins;
  }

  addCoins(n) {
    this.data.coins += n;
    this.save();
  }

  spendCoins(n) {
    if (this.data.coins < n) return false;
    this.data.coins -= n;
    this.save();
    return true;
  }

  getUnlockedLevel() {
    return this.data.unlockedLevel;
  }

  unlockNextLevel(index) {
    if (index > this.data.unlockedLevel) {
      this.data.unlockedLevel = index;
      this.save();
    }
  }

  ownsGear(id) {
    return !!this.data.ownedGear[id];
  }

  buyGear(id, cost) {
    if (this.ownsGear(id) || !this.spendCoins(cost)) return false;
    this.data.ownedGear[id] = true;
    this.save();
    return true;
  }

  equipGear(slot, id) {
    this.data.equipped[slot] = id;
    this.save();
  }

  getEquipped() {
    return { ...this.data.equipped };
  }

  resetAll() {
    this.data = cloneDefaults();
    this.save();
  }
}

export const saveSystem = new SaveSystem();
