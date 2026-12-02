// Every tuning constant, the palette and the crop / season tables live here:
// one place to read the whole design of TILLSTONE.
export const W = 1280;
export const H = 720;

export const PALETTE = {
  sky: '#8ec9e8', skyNight: '#2a3550',
  grass: '#79b356', grassDark: '#5e9342',
  soilDry: '#a8815a', soilTilled: '#7a5a38', soilWet: '#5d4127',
  wood: '#8a5c33', woodDark: '#6b4423',
  gold: '#f2c14e', score: '#ffd76e',
  water: '#4aa7d8', leaf: '#a4d94e', leafDark: '#5e9342',
  frost: '#bfe6f2', ember: '#e2683a',
  ink: '#33241a', paper: '#f6e9cf',
  danger: '#d64545', good: '#59b76a',
};

// The garden bed grid: 9 x 5 tiles of 100px, plus the well at the bed's left.
export const GRID = { cols: 9, rows: 5, tile: 100, ox: 190, oy: 190 };
export const WELL = { x: 96, y: 430, r: 44 };

export const DAY = {
  start: 1, last: 24, energy: 24, waterMax: 8,
  wellCost: 0, dayBonusScore: 5,
};

export const TOOLS = [
  { id: 'hoe', name: 'Hoe', key: '1', cost: 1 },
  { id: 'can', name: 'Watering Can', key: '2', cost: 1 },
  { id: 'seed', name: 'Seed Pouch', key: '3', cost: 1 },
  { id: 'basket', name: 'Harvest Basket', key: '4', cost: 1 },
];

// Crops: name, days to mature, seed cost, sell value, thirst (extra dry-day risk),
// crow appeal, whether frost-hardy, regrow harvests after the first, season affinity.
export const CROPS = {
  lettuce:  { name: 'Dewdrop Lettuce', days: 2, cost: 4,  value: 12,  thirst: 1, crow: 0, hardy: false, regrow: 0, season: 'Spring',  color: '#a4e05f', leaf: '#c7ef8a' },
  tomato:   { name: 'Sunpear Tomato',  days: 4, cost: 9,  value: 26,  thirst: 1, crow: 1, hardy: false, regrow: 3, season: 'Spring',  color: '#e2683a', leaf: '#7db84e' },
  chili:    { name: 'Ember Chili',     days: 5, cost: 13, value: 44,  thirst: 2, crow: 1, hardy: false, regrow: 2, season: 'Summer',  color: '#d63f2f', leaf: '#5e9342' },
  melon:    { name: 'Moonmelon',       days: 7, cost: 22, value: 95,  thirst: 1, crow: 3, hardy: false, regrow: 0, season: 'Summer',  color: '#b8d8e8', leaf: '#6aa84f' },
  kale:     { name: 'Frostbloom Kale', days: 6, cost: 16, value: 62,  thirst: 1, crow: 1, hardy: true,  regrow: 1, season: 'Autumn',  color: '#3f8f6b', leaf: '#66b892' },
  goldroot: { name: 'Goldroot',        days: 9, cost: 30, value: 210, thirst: 2, crow: 2, hardy: false, regrow: 0, season: 'Autumn',  color: '#e8b83a', leaf: '#8a9440' },
  winterberry: { name: 'Winterberry',  days: 4, cost: 10, value: 38,  thirst: 1, crow: 1, hardy: true,  regrow: 2, season: 'Winter',  color: '#c4456a', leaf: '#4a7a5c' },
};
export const CROP_IDS = Object.keys(CROPS);

// Four seasons of six days each: what thrives, what withers, and the night risks.
export const SEASONS = [
  { name: 'Spring', days: 6, loves: ['lettuce', 'tomato'], frost: false, crows: false },
  { name: 'Summer', days: 6, loves: ['chili', 'melon'], frost: false, crows: true },
  { name: 'Autumn', days: 6, loves: ['kale', 'goldroot'], frost: false, crows: true, lateFrost: true },
  { name: 'Winter', days: 6, loves: ['winterberry'], frost: true, crows: false },
];
export const DAYS_PER_SEASON = 6;

// Weather each morning can bring: rain waters every bed and refills the can.
export const WEATHER = [
  { id: 'clear', name: 'Clear', weight: 5 },
  { id: 'cloudy', name: 'Cloudy', weight: 3 },
  { id: 'rain', name: 'Rain', weight: 2 },
  { id: 'heat', name: 'Scorching', weight: 2 },
];

// Shop stock: seeds plus the two permanent helpers.
export const SCARECROW_COST = 120;
export const CAN_UPGRADE_COST = 90;
export const CAN_UPGRADE_MAX = 14;
