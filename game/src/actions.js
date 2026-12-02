// Tool actions on a tile: till, water, plant, harvest — every one answers at
// once with sound, particles and floating text, and each costs one energy.
import { CROPS, GRID, DAY } from './config.js';
import { overWell } from './tiles.js';
import { harvestTile } from './crops.js';
import { takeSeed, addSeed, basketAdd } from './inventory.js';
import { sfx } from './audio.js';

export function canAct(game) {
  return game.energy > 0;
}

export function spendEnergy(game) { game.energy--; }

/** Use the current tool on a tile (or the well). Returns true when it landed. */
export function useTool(game, tiles, t, particles, tool, seedId, x, y) {
  if (!t) return false;

  if (tool === 'hoe') {
    if (t.tiled) { sfx.error(); return false; }
    if (!canAct(game)) { sfx.error(); return false; }
    t.tiled = true;
    spendEnergy(game);
    sfx.dig();
    particles.spawn(t.x + GRID.tile / 2, t.y + GRID.tile / 2, 'dust', 10);
    return true;
  }

  if (tool === 'can') {
    if (overWell(x, y)) { game.can = game.canMax; sfx.water(); particles.spawn(x, y, 'droplet', 10); return true; }
    if (!t.tiled) { sfx.error(); return false; }
    if (game.can <= 0) { sfx.error(); return false; }
    if (!canAct(game)) { sfx.error(); return false; }
    if (t.moist) { sfx.error(); return false; }
    t.moist = true;
    game.can--;
    spendEnergy(game);
    sfx.water();
    particles.spawn(t.x + GRID.tile / 2, t.y + GRID.tile / 2, 'droplet', 14);
    return true;
  }

  if (tool === 'seed') {
    if (!t.tiled) { sfx.error(); return false; }
    if (t.crop) { sfx.error(); return false; }
    if (!canAct(game)) { sfx.error(); return false; }
    if (!takeSeed(game.inv, seedId)) { sfx.error(); return false; }
    t.crop = { id: seedId, progress: 0, harvests: 0, dryStreak: 0, dead: false };
    spendEnergy(game);
    sfx.plant();
    particles.spawn(t.x + GRID.tile / 2, t.y + GRID.tile / 2, 'leaf', 8);
    return true;
  }

  if (tool === 'basket') {
    if (!t.crop || t.crop.dead) { sfx.error(); return false; }
    const def = CROPS[t.crop.id];
    if (t.crop.progress < def.days) { sfx.error(); return false; }
    if (!canAct(game)) { sfx.error(); return false; }
    const pick = harvestTile(t, game);
    basketAdd(game.inv, pick);
    spendEnergy(game);
    sfx.harvest();
    game.score += pick.value;
    particles.float(t.x + GRID.tile / 2, t.y + 30, '+' + pick.value, '#ffe08a');
    particles.spawn(t.x + GRID.tile / 2, t.y + GRID.tile / 2, 'spark', 14);
    return true;
  }

  return false;
}

/** Pull a dead crop out (free — clearing ruin is its own reward). */
export function clearDead(game, t, particles) {
  if (!t.crop || !t.crop.dead) return false;
  const why = t.crop.deathWhy;
  t.crop = null;
  sfx.dig();
  particles.spawn(t.x + GRID.tile / 2, t.y + GRID.tile / 2, 'dust', 8);
  particles.float(t.x + GRID.tile / 2, t.y + 40, why === 'frost' ? 'frosted' : 'withered', '#d64545');
  return true;
}
