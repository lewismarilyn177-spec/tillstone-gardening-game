// The day cycle: weather roll each morning, the sleep transition that waters
// the beds from the rain, sends the crows, applies frost, then opens the next
// day with its report. Day 24's dusk is the season's end and the game's close.
import { DAY, WEATHER, DAYS_PER_SEASON } from './config.js';
import { growStep, crowStep, seasonOf } from './crops.js';
import { sfx } from './audio.js';

export function pickWeather(rng) {
  const total = WEATHER.reduce((s, w) => s + w.weight, 0);
  let r = rng() * total;
  for (const w of WEATHER) { r -= w.weight; if (r <= 0) return w.id; }
  return 'clear';
}

/** Roll tomorrow's weather; rain watered every bed and refilled the can. */
export function morning(tiles, game, rng) {
  game.weather = pickWeather(rng);
  if (game.weather === 'rain') {
    for (const t of tiles) if (t.tiled) t.moist = true;
    game.can = game.canMax;
  }
  if (game.weather === 'heat') {
    // scorching: beds dry out fast, watering is urgent
  }
}

/**
 * Sleep: resolve the night (growth from the day's watering, crows, frost),
 * advance the day, then open the new morning. Returns the night report.
 */
export function sleepNight(tiles, game, rng) {
  sfx.sleep();
  const report = { grew: 0, matured: 0, died: 0, diedIds: [], eaten: [] };

  const growth = growStep(tiles, game, rng);
  report.grew = growth.grew; report.matured = growth.matured;
  report.died = growth.died; report.diedIds = growth.diedIds;
  if (report.died > 0 && growth.diedIds.some((s) => s.includes('frost'))) sfx.frost();

  const crows = crowStep(tiles, game, rng);
  report.eaten = crows.eaten;
  if (crows.eaten.length) sfx.crow();

  // reset the day's watering, move the calendar
  for (const t of tiles) t.moist = false;
  game.day++;
  game.score += DAY.dayBonusScore;
  game.energy = DAY.energy;
  game.can = game.canMax;
  game.report = report;

  if (game.day > DAY.last) { game.over = true; sfx.bell(); }
  else morning(tiles, game, rng);
  return report;
}

/** Frost warning text for tonight, shown on the HUD. */
export function frostTonight(day) {
  const season = seasonOf(day);
  if (season.frost) return 'Frost tonight — hardy crops only';
  if (season.lateFrost && (day % DAYS_PER_SEASON) >= DAYS_PER_SEASON - 2) return 'Frost likely tonight';
  return null;
}
