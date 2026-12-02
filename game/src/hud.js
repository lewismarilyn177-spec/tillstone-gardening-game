// The in-canvas HUD: gold and score on the top bar, the 24-day season calendar
// with day and weather, tool hotbar, seed pouch, basket, watering-can and
// energy meters, frost warnings and the morning report. The beds stay the hero.
import { PALETTE, CROPS, CROP_IDS, TOOLS, SEASONS, DAYS_PER_SEASON, DAY, W } from './config.js';
import { seasonOf } from './crops.js';
import { frostTonight } from './daycycle.js';
import { basketCount, basketTotal } from './inventory.js';

function panel(g, x, y, w, h) {
  g.fillStyle = 'rgba(38,26,16,0.82)';
  g.beginPath(); g.roundRect(x, y, w, h, 8); g.fill();
  g.strokeStyle = 'rgba(242,193,78,0.35)';
  g.lineWidth = 1.5; g.stroke();
}

function weatherIcon(g, id, x, y) {
  if (id === 'rain') { g.fillStyle = '#6fb3d8'; g.fillRect(x, y, 18, 7); g.fillStyle = '#a8d8f0'; g.fillRect(x + 3, y + 9, 3, 6); g.fillRect(x + 9, y + 9, 3, 6); }
  else if (id === 'heat') { g.fillStyle = '#f2a54e'; g.beginPath(); g.arc(x + 9, y + 7, 8, 0, Math.PI * 2); g.fill(); }
  else if (id === 'cloudy') { g.fillStyle = '#b9c2cc'; g.beginPath(); g.arc(x + 6, y + 7, 6, 0, Math.PI * 2); g.arc(x + 13, y + 8, 5, 0, Math.PI * 2); g.fill(); }
  else { g.fillStyle = '#f2d54e'; g.beginPath(); g.arc(x + 9, y + 7, 8, 0, Math.PI * 2); g.fill(); }
}

/** Top bar: gold left, calendar centre, score right. */
export function drawTopBar(g, game, time) {
  g.fillStyle = 'rgba(38,26,16,0.88)';
  g.fillRect(0, 0, W, 58);
  g.fillStyle = 'rgba(242,193,78,0.3)';
  g.fillRect(0, 56, W, 2);

  g.font = 'bold 20px "Trebuchet MS", sans-serif';
  g.fillStyle = PALETTE.gold;
  g.fillText('◉ ' + game.gold + 'g', 24, 36);
  g.fillStyle = 'rgba(246,233,207,0.6)';
  g.font = 'bold 11px "Trebuchet MS", sans-serif';
  g.fillText('GOLD', 26, 14);

  g.textAlign = 'right';
  g.font = 'bold 20px "Trebuchet MS", sans-serif';
  g.fillStyle = PALETTE.score;
  g.fillText(String(game.score).padStart(6, '0'), W - 24, 36);
  g.fillStyle = 'rgba(246,233,207,0.6)';
  g.font = 'bold 11px "Trebuchet MS", sans-serif';
  g.fillText('SCORE', W - 26, 14);
  g.textAlign = 'left';

  // season calendar: 24 day pips grouped by season
  const cw = 14, gap = 3, total = DAY.last;
  const calW = total * (cw + gap) - gap;
  const cx0 = W / 2 - calW / 2, cy = 14;
  for (let i = 0; i < total; i++) {
    const sIdx = Math.floor(i / DAYS_PER_SEASON);
    const done = game.day > i + 1;
    const today = game.day === i + 1;
    g.fillStyle = done ? PALETTE.good : (today ? PALETTE.gold : SEASONS[sIdx].pip);
    g.globalAlpha = done ? 0.55 : 1;
    g.beginPath(); g.roundRect(cx0 + i * (cw + gap), cy, cw, 9, 3); g.fill();
    g.globalAlpha = 1;
  }
  g.textAlign = 'center';
  g.fillStyle = PALETTE.paper;
  g.font = 'bold 15px "Trebuchet MS", sans-serif';
  const season = seasonOf(game.day);
  g.fillText(`Day ${game.day} / ${DAY.last} — ${season.name}`, W / 2, 42);
  g.font = 'bold 12px "Trebuchet MS", sans-serif';
  g.fillStyle = '#dfeaf2';
  const names = { clear: 'Clear', cloudy: 'Cloudy', rain: 'Rain', heat: 'Scorching' };
  g.fillText(names[game.weather] ?? '', W / 2 + 158, 42);
  weatherIcon(g, game.weather, W / 2 + 250, 30);
  g.textAlign = 'left';
}

/** Bottom bar: tool hotbar, seed pouch, basket, can, energy. */
export function drawBottomBar(g, game, tool, seedId) {
  const y = 646;
  g.fillStyle = 'rgba(38,26,16,0.88)';
  g.fillRect(0, y - 10, W, 84);

  // tools
  let x = 20;
  for (const t of TOOLS) {
    const sel = tool === t.id;
    panel(g, x, y, 96, 56);
    if (sel) { g.strokeStyle = PALETTE.gold; g.lineWidth = 2.5; g.stroke(); }
    g.fillStyle = sel ? PALETTE.gold : 'rgba(246,233,207,0.65)';
    g.font = 'bold 13px "Trebuchet MS", sans-serif';
    g.fillText(t.key + ' ' + t.name.split(' ')[0], x + 10, y + 22);
    drawToolGlyph(g, t.id, x + 48, y + 38);
    x += 104;
  }

  // watering can meter
  panel(g, x, y, 110, 56);
  g.fillStyle = PALETTE.water;
  g.fillRect(x + 10, y + 12, 90 * (game.can / game.canMax), 10);
  g.strokeStyle = 'rgba(255,255,255,0.4)'; g.strokeRect(x + 10, y + 12, 90, 10);
  g.fillStyle = PALETTE.paper;
  g.font = 'bold 11px "Trebuchet MS", sans-serif';
  g.fillText(`CAN ${game.can}/${game.canMax}`, x + 10, y + 40);
  x += 118;

  // energy
  panel(g, x, y, 130, 56);
  g.fillStyle = PALETTE.good;
  g.fillRect(x + 10, y + 12, 110 * (game.energy / DAY.energy), 10);
  g.strokeStyle = 'rgba(255,255,255,0.4)'; g.strokeRect(x + 10, y + 12, 110, 10);
  g.fillStyle = PALETTE.paper;
  g.fillText(`ENERGY ${game.energy}/${DAY.energy}`, x + 10, y + 40);
  g.fillText('SPACE = sleep', x + 10, y + 52);
  x += 138;

  // seed pouch (Q/E cycles)
  panel(g, x, y, 250, 56);
  g.fillStyle = PALETTE.paper;
  g.font = 'bold 11px "Trebuchet MS", sans-serif';
  g.fillText('POUCH  Q/E = change seed', x + 10, y + 14);
  let sx = x + 10;
  for (const id of CROP_IDS) {
    const n = game.inv.seeds[id] || 0;
    const sel = seedId === id;
    g.fillStyle = sel ? CROPS[id].color : 'rgba(246,233,207,0.5)';
    g.beginPath(); g.arc(sx + 8, y + 32, sel ? 11 : 7, 0, Math.PI * 2); g.fill();
    if (n > 0) {
      g.fillStyle = sel ? '#33241a' : PALETTE.paper;
      g.font = 'bold 10px sans-serif'; g.textAlign = 'center';
      g.fillText(String(n), sx + 8, y + 36); g.textAlign = 'left';
    }
    sx += 28;
  }
  x += 258;

  // basket
  panel(g, x, y, 130, 56);
  g.fillStyle = PALETTE.paper;
  g.fillText(`BASKET ${basketCount(game.inv)} — ${basketTotal(game.inv)}g`, x + 10, y + 24);
  g.fillStyle = 'rgba(246,233,207,0.6)';
  g.fillText('B = shop', x + 10, y + 42);
}

function drawToolGlyph(g, id, x, y) {
  g.strokeStyle = PALETTE.paper; g.lineWidth = 3; g.fillStyle = PALETTE.paper;
  if (id === 'hoe') { g.beginPath(); g.moveTo(x - 12, y + 10); g.lineTo(x + 8, y - 10); g.stroke(); g.fillRect(x + 6, y - 16, 10, 8); }
  else if (id === 'can') { g.fillRect(x - 10, y - 6, 16, 12); g.beginPath(); g.arc(x + 10, y - 2, 6, -1.2, 1.2); g.stroke(); }
  else if (id === 'seed') { g.beginPath(); g.arc(x, y, 8, 0, Math.PI * 2); g.fill(); g.fillStyle = '#33241a'; g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.fill(); }
  else { g.fillRect(x - 10, y - 6, 20, 12); }
}

/** Frost warning ribbon and the morning report, under the top bar. */
export function drawAlerts(g, game, reportAge) {
  const warn = frostTonight(game.day);
  if (warn) {
    g.fillStyle = 'rgba(120,170,200,0.85)';
    g.beginPath(); g.roundRect(W / 2 - 190, 66, 380, 26, 6); g.fill();
    g.fillStyle = '#1a2836'; g.font = 'bold 13px "Trebuchet MS", sans-serif'; g.textAlign = 'center';
    g.fillText('❄ ' + warn, W / 2, 84); g.textAlign = 'left';
  }
  if (game.report && reportAge < 6) {
    const lines = [];
    if (game.report.matured) lines.push(`${game.report.matured} crop${game.report.matured > 1 ? 's' : ''} ripened overnight`);
    if (game.report.eaten.length) lines.push(`A crow took ${game.report.eaten.map((e) => e.name).join(', ')}!`);
    for (const d of game.report.diedIds) lines.push(`Lost: ${d}`);
    let yy = 100;
    for (const line of lines) {
      g.fillStyle = 'rgba(38,26,16,0.8)';
      g.beginPath(); g.roundRect(W / 2 - 190, yy, 380, 24, 6); g.fill();
      g.fillStyle = line.includes('crow') || line.includes('Lost') ? '#f0b0a0' : '#cfe0b0';
      g.font = '12px "Trebuchet MS", sans-serif'; g.textAlign = 'center';
      g.fillText(line, W / 2, yy + 17); g.textAlign = 'left';
      yy += 28;
    }
  }
}

export const SEASON_PIP_COLORS = ['#8fd45f', '#f2b04e', '#d88a4e', '#9fc4e8'];
// attach pip colors to SEASONS once
for (let i = 0; i < SEASONS.length; i++) SEASONS[i].pip = SEASON_PIP_COLORS[i];
