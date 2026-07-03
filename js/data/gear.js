export const GEAR = [
  {
    id: "starter_sword",
    slot: "weapon",
    name: "Training Sword",
    tier: 0,
    cost: 0,
    damageMult: 1.0,
    description: "Your starting blade.",
  },
  {
    id: "iron_sword",
    slot: "weapon",
    name: "Iron Sword",
    tier: 1,
    cost: 80,
    damageMult: 1.25,
    description: "+25% swing damage.",
  },
  {
    id: "steel_sword",
    slot: "weapon",
    name: "Steel Sword",
    tier: 2,
    cost: 220,
    damageMult: 1.55,
    description: "+55% swing damage.",
  },
  {
    id: "flame_sword",
    slot: "weapon",
    name: "Flaming Sword",
    tier: 3,
    cost: 500,
    damageMult: 2.0,
    description: "+100% swing damage.",
  },
  {
    id: "starter_armor",
    slot: "armor",
    name: "Cloth Tunic",
    tier: 0,
    cost: 0,
    maxHealthBonus: 0,
    damageReduction: 0,
    description: "Basic clothing.",
  },
  {
    id: "leather_armor",
    slot: "armor",
    name: "Leather Armor",
    tier: 1,
    cost: 80,
    maxHealthBonus: 25,
    damageReduction: 0.1,
    description: "+25 max HP, -10% damage taken.",
  },
  {
    id: "chain_armor",
    slot: "armor",
    name: "Chainmail",
    tier: 2,
    cost: 220,
    maxHealthBonus: 55,
    damageReduction: 0.2,
    description: "+55 max HP, -20% damage taken.",
  },
  {
    id: "plate_armor",
    slot: "armor",
    name: "Plate Armor",
    tier: 3,
    cost: 500,
    maxHealthBonus: 100,
    damageReduction: 0.32,
    description: "+100 max HP, -32% damage taken.",
  },
];

export function getGearById(id) {
  return GEAR.find((g) => g.id === id);
}

export function getGearBySlot(slot) {
  return GEAR.filter((g) => g.slot === slot);
}

export function resolvePlayerStats(equipped) {
  const weapon = getGearById(equipped.weapon) || GEAR[0];
  const armor = getGearById(equipped.armor) || getGearById("starter_armor");
  return {
    damageMult: weapon.damageMult,
    maxHealthBonus: armor.maxHealthBonus,
    damageReduction: armor.damageReduction,
  };
}
