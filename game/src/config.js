export const WIDTH = 1280;
export const HEIGHT = 720;
export const SKY_HEIGHT = 84;
export const FOOTER_HEIGHT = 28;

export const DAY = Object.freeze({
  number: 3,
  name: 'The Big Tide',
  start: 6 * 60,
  end: 18 * 60,
  bellInterval: 2 * 60,
  secondsPerMinute: 1,
});

export const LOADOUT = Object.freeze({
  rod: 'Greenheart Rod',
  reel: 'Bronze Reel',
  cooler: 'Ice Chest 6',
  rig: 'Steel Leader',
  coolerCapacity: 6,
});

export const LINE = Object.freeze({
  maxHP: 100,
  snapHP: 40,
  redlineDamagePerSecond: 10,
  feedFray: 6,
  steelLeaderFray: 3,
  biteWindow: 0.4,
  strikeWindow: 0.18,
  predatorApproachMin: 1.5,
  predatorApproachMax: 3,
});

export const DERBY = Object.freeze({
  stake: 1000,
  priorGearCost: 630,
  priorEarnings: 45,
  dawnNightcrawlers: 8,
  repairCostPerHP: 1,
});

export const STARTING_PURSE = DERBY.stake - DERBY.priorGearCost + DERBY.priorEarnings;

export const WATER = Object.freeze({
  bay: ['#1E7A8C', '#155E73', '#0D3F55'],
  trench: ['#0A2E44', '#071F30', '#04131F'],
});
