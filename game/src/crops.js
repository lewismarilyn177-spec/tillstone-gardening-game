// Crop growth: the morning step that advances every planted tile. Growth needs
// yesterday's watering; the season decides how fast, and winter freezes all but
// the hardy. Two dry days in the scorching heat kill a thirsting crop.
import { CROPS, SEASONS, DAYS_PER_SEASON } from './config.js';
import { stageOf } from './tiles.js';

export function seasonOf(day) {
  return SEASONS[Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

/** One morning's growth over every tile. Returns a report for the day banner. */
export function growStep(tiles, game, rng) {
  const season = seasonOf(game.day);
  const report = { grew: 0, died: 0, diedIds: [], matured: 0 };
  for (const t of tiles) {
    if (!t.crop) continue;
    const def = CROPS[t.crop.id];
    if (t.crop.dead) continue;
    // Winter freezes everything the frost cannot stand; autumn's late nights do too.
    const frozen = season.frost && !def.hardy;
    if (frozen) { killCrop(t, def, report, 'frost'); continue; }
    if (!t.moist) {
      t.crop.dryStreak++;
      const dryDeath = (game.weather === 'heat' ? 1.5 : 1) * (def.thirst >= 2 ? 2 : 3);
      if (t.crop.dryStreak >= dryDeath) killCrop(t, def, report, 'thirst');
      continue;
    }
    t.crop.dryStreak = 0;
    const loved = season.loves.includes(t.crop.id);
    const speed = loved ? 1 : 0.5;
    const before = t.crop.progress;
    t.crop.progress = Math.min(def.days, t.crop.progress + speed);
    if (Math.floor(before) !== Math.floor(t.crop.progress) && t.crop.progress < def.days) report.grew++;
    if (before < def.days && t.crop.progress >= def.days) report.matured++;
  }
  return report;
}

function killCrop(t, def, report, why) {
  t.crop.dead = true;
  t.crop.deathWhy = why;
  report.died++;
  report.diedIds.push(def.name + (why === 'frost' ? ' (frost)' : ' (thirst)'));
}

/** Pick a mature crop clean: regrowing kinds reset to 2/3 grown and give again. */
export function harvestTile(t, game) {
  const def = CROPS[t.crop.id];
  const quality = t.moist ? 1 : 0.85;                 // a dry harvest sells for less
  const loved = seasonOf(game.day).loves.includes(t.crop.id);
  const value = Math.round(def.value * quality * (loved ? 1.25 : 1));
  if (def.regrow > t.crop.harvests) {
    t.crop.harvests++;
    t.crop.progress = def.days * 0.66;
    return { id: t.crop.id, value };
  }
  t.crop = null;
  t.moist = false;
  return { id: t.crop.id, value };
}

/** Night: crows take appealing ripe crops; the scarecrow frightens most away. */
export function crowStep(tiles, game, rng) {
  const season = seasonOf(game.day);
  if (!season.crows) return { eaten: [] };
  const eaten = [];
  for (const t of tiles) {
    if (!t.crop || t.crop.progress < CROPS[t.crop.id].days) continue;
    const def = CROPS[t.crop.id];
    if (def.crow === 0) continue;
    let risk = 0.10 * def.crow;
    if (game.inv && game.inv.scarecrow) risk *= 0.25;
    if (rng() < risk) {
      eaten.push({ tile: t, name: def.name });
      t.crop = null;
    }
  }
  return { eaten };
}
