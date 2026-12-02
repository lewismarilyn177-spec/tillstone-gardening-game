// Seeds and the harvest basket: what the pouch holds and what the basket sells.
import { CROPS } from './config.js';

export function makeInventory() {
  const seeds = {};
  for (const id of Object.keys(CROPS)) seeds[id] = 0;
  return { seeds, basket: [], scarecrow: false, canUpgraded: false };
}

export function addSeed(inv, id, n = 1) { inv.seeds[id] = (inv.seeds[id] || 0) + n; }

export function takeSeed(inv, id) {
  if ((inv.seeds[id] || 0) <= 0) return false;
  inv.seeds[id]--;
  return true;
}

export function basketAdd(inv, pick) {
  const found = inv.basket.find((b) => b.id === pick.id);
  if (found) { found.n++; found.value += pick.value; }
  else inv.basket.push({ id: pick.id, n: 1, value: pick.value });
}

export function basketTotal(inv) {
  return inv.basket.reduce((s, b) => s + b.value, 0);
}

export function basketCount(inv) {
  return inv.basket.reduce((s, b) => s + b.n, 0);
}

export function basketClear(inv) { inv.basket = []; }
