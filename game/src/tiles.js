// The garden's ground: a fixed grid of tiles, each grass / tilled / planted,
// with moisture that carries the day's watering into the night's growth step.
import { GRID, WELL } from './config.js';

export function makeGrid(rng) {
  const tiles = [];
  for (let r = 0; r < GRID.rows; r++) {
    for (let c = 0; c < GRID.cols; c++) {
      tiles.push({
        col: c, row: r,
        x: GRID.ox + c * GRID.tile,
        y: GRID.oy + r * GRID.tile,
        tiled: false,
        moist: false,          // watered today
        crop: null,            // { id, progress, stage, harvests, dryStreak, dead }
        wobble: rng() * Math.PI * 2,
      });
    }
  }
  return tiles;
}

export function tileAt(tiles, x, y) {
  for (const t of tiles) {
    if (x >= t.x && x < t.x + GRID.tile && y >= t.y && y < t.y + GRID.tile) return t;
  }
  return null;
}

export function overWell(x, y) {
  const dx = x - WELL.x, dy = y - WELL.y;
  return dx * dx + dy * dy < (WELL.r + 14) * (WELL.r + 14);
}

// What stage a crop shows: 0 seed mound, 1 sprout, 2 young plant, 3 mature.
export function stageOf(tile) {
  const def = CROPS_SAFE[tile.crop.id];
  const p = tile.crop.progress;
  if (p >= def.days) return 3;
  if (p >= def.days * 0.66) return 2;
  if (p >= def.days * 0.33) return 1;
  return 0;
}

// config.js is imported lazily here to keep the import graph shallow for tiles.
import { CROPS } from './config.js';
const CROPS_SAFE = CROPS;
