export const LEVELS = [
  {
    id: 0,
    name: "Village Outskirts",
    mapConfig: {
      skyTop: "#8ecae6",
      skyBottom: "#c9e4a4",
      ground: "#7fb069",
      groundHeight: 90,
      decor: "trees",
    },
    enemyConfig: { maxHealth: 100, attackDamage: 14, coinReward: 60, windupDuration: 0.65 },
  },
  {
    id: 1,
    name: "Mountain Pass",
    mapConfig: {
      skyTop: "#5b7ea3",
      skyBottom: "#9db4c0",
      ground: "#8a8a7a",
      groundHeight: 100,
      decor: "rocks",
    },
    enemyConfig: { maxHealth: 160, attackDamage: 20, coinReward: 100, windupDuration: 0.55 },
  },
  {
    id: 2,
    name: "Frozen Keep",
    mapConfig: {
      skyTop: "#274472",
      skyBottom: "#c7d9e8",
      ground: "#e8eef2",
      groundHeight: 90,
      decor: "snow",
    },
    enemyConfig: { maxHealth: 230, attackDamage: 27, coinReward: 150, windupDuration: 0.45 },
  },
  {
    id: 3,
    name: "Dragon's Throne",
    mapConfig: {
      skyTop: "#2b0a10",
      skyBottom: "#7a1f1f",
      ground: "#3a1414",
      groundHeight: 90,
      decor: "fire",
    },
    enemyConfig: { maxHealth: 320, attackDamage: 34, coinReward: 250, windupDuration: 0.35 },
  },
];

export function getLevel(index) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, index))];
}
