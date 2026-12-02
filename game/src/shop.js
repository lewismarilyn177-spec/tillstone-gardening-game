// The seed shop: buy seeds at list price, sell the whole basket with the
// season's market bonus, and buy the scarecrow or the bigger can once.
import { CROPS, CROP_IDS, SEASONS, DAYS_PER_SEASON, SCARECROW_COST, CAN_UPGRADE_COST, CAN_UPGRADE_MAX, DAY } from './config.js';
import { basketTotal, basketClear, basketCount } from './inventory.js';
import { sfx } from './audio.js';

export function marketBonus(game, id) {
  const season = SEASONS[Math.min(3, Math.floor((game.day - 1) / DAYS_PER_SEASON))];
  return season.loves.includes(id) ? 1.25 : 1;
}

/** Sell every basket item at the market's price; returns gold earned. */
export function sellBasket(game) {
  const inv = game.inv;
  let earned = 0;
  for (const b of inv.basket) {
    earned += Math.round(b.value * marketBonus(game, b.id));
  }
  game.gold += earned;
  game.score += earned;
  basketClear(inv);
  return earned;
}

export function buySeed(game, id) {
  const def = CROPS[id];
  if (game.gold < def.cost) { sfx.error(); return false; }
  game.gold -= def.cost;
  game.inv.seeds[id] = (game.inv.seeds[id] || 0) + 1;
  sfx.coin();
  return true;
}

export function buyScarecrow(game) {
  if (game.inv.scarecrow || game.gold < SCARECROW_COST) { sfx.error(); return false; }
  game.gold -= SCARECROW_COST;
  game.inv.scarecrow = true;
  sfx.coin();
  return true;
}

export function buyCanUpgrade(game) {
  if (game.inv.canUpgraded || game.gold < CAN_UPGRADE_COST) { sfx.error(); return false; }
  game.gold -= CAN_UPGRADE_COST;
  game.inv.canUpgraded = true;
  game.canMax = CAN_UPGRADE_MAX;
  game.can = CAN_UPGRADE_MAX;
  sfx.coin();
  return true;
}

// Shop layout (drawn by hud.js, hit-tested here).
export const SHOP_LAYOUT = {
  x: 340, y: 110, w: 600, h: 500,
  rowH: 46, seedY0: 178,
};

export function shopClick(game, x, y) {
  const L = SHOP_LAYOUT;
  if (x < L.x || x > L.x + L.w || y < L.y || y > L.y + L.h) return 'none';
  // Seed rows
  const row = Math.floor((y - L.seedY0) / L.rowH);
  if (row >= 0 && row < CROP_IDS.length) {
    const col = Math.floor((x - (L.x + 40)) / 180);
    if (col === 0) { buySeed(game, CROP_IDS[row]); return 'seed'; }
    return 'none';
  }
  // Bottom buttons: sell, scarecrow, can
  const by = L.y + L.h - 58;
  if (y >= by && y <= by + 44) {
    if (x >= L.x + 20 && x <= L.x + 180) {
      const earned = sellBasket(game);
      if (earned > 0) { sfx.coin(); return 'sell'; }
      sfx.error();
      return 'sell';
    }
    if (x >= L.x + 200 && x <= L.x + 380 && buyScarecrow(game)) return 'scarecrow';
    if (x >= L.x + 400 && x <= L.x + 580 && buyCanUpgrade(game)) return 'can';
  }
  return 'none';
}
