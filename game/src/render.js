// The garden's look: ground, beds, the well, every crop silhouette at each
// stage, the scarecrow, weather, and the cursor. Plants stay recognisable at
// every stage and the bed is the hero of the frame.
import { PALETTE, GRID, WELL, CROPS, W, H } from './config.js';
import { stageOf } from './tiles.js';

function tileBg(g, t) {
  if (!t.tiled) {
    g.fillStyle = PALETTE.grass;
    g.fillRect(t.x, t.y, GRID.tile, GRID.tile);
    // grass tufts
    g.fillStyle = PALETTE.grassDark;
    const s = t.wobble;
    g.fillRect(t.x + 14 + (s * 3) % 30, t.y + 16, 8, 3);
    g.fillRect(t.x + 40 + (s * 7) % 40, t.y + 52, 8, 3);
    g.fillRect(t.x + 22 + (s * 11) % 50, t.y + 78, 8, 3);
    return;
  }
  g.fillStyle = t.moist ? PALETTE.soilWet : PALETTE.soilTilled;
  g.fillRect(t.x + 2, t.y + 2, GRID.tile - 4, GRID.tile - 4);
  g.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 3; i++) g.fillRect(t.x + 10, t.y + 18 + i * 26, GRID.tile - 20, 3);
  g.strokeStyle = 'rgba(0,0,0,0.25)';
  g.strokeRect(t.x + 2, t.y + 2, GRID.tile - 4, GRID.tile - 4);
}

// One crop, drawn per stage: mound → sprout → young plant → ripe, distinct per kind.
function drawCrop(g, t, time) {
  const crop = t.crop;
  if (!crop) return;
  const def = CROPS[crop.id];
  const cx = t.x + GRID.tile / 2;
  const cy = t.y + GRID.tile - 26;
  if (crop.dead) {
    g.fillStyle = '#8a7a5a';
    g.fillRect(cx - 3, cy - 26, 6, 26);
    g.beginPath(); g.arc(cx, cy - 30, 9, 0, Math.PI * 2); g.fillStyle = '#a89878'; g.fill();
    g.fillStyle = 'rgba(0,0,0,0.5)';
    g.font = 'bold 12px sans-serif'; g.textAlign = 'center';
    g.fillText('✕', cx, cy - 48);
    g.textAlign = 'left';
    return;
  }
  const stage = stageOf(t);
  const sway = Math.sin(time * 1.6 + t.wobble) * 2;
  g.save();
  g.translate(cx + (stage > 1 ? sway : 0), cy);
  if (stage === 0) {
    g.fillStyle = '#6b4423';
    g.beginPath(); g.ellipse(0, 0, 12, 5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = def.color;
    g.beginPath(); g.arc(0, -2, 3, 0, Math.PI * 2); g.fill();
  } else if (stage === 1) {
    g.strokeStyle = '#5e9342'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -16); g.stroke();
    g.fillStyle = def.leaf;
    g.beginPath(); g.ellipse(-6, -14, 7, 4, -0.6, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(6, -12, 7, 4, 0.6, 0, Math.PI * 2); g.fill();
  } else {
    // young (2) and mature (3): a stem with kind-coloured fruit / head
    const mature = stage === 3;
    const s = mature ? 1 : 0.7;
    g.strokeStyle = def.leaf; g.lineWidth = 4 * s;
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-3, -18 * s, 0, -34 * s); g.stroke();
    g.fillStyle = def.leaf;
    g.beginPath(); g.ellipse(-11 * s, -22 * s, 10 * s, 5 * s, -0.5, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(11 * s, -18 * s, 10 * s, 5 * s, 0.5, 0, Math.PI * 2); g.fill();
    if (crop.id === 'lettuce' || crop.id === 'kale') {
      g.fillStyle = def.color;
      g.beginPath(); g.arc(0, -36 * s, mature ? 15 : 10, 0, Math.PI * 2); g.fill();
      g.fillStyle = def.leaf;
      g.beginPath(); g.arc(-4, -38 * s, 5, 0, Math.PI * 2); g.fill();
    } else if (crop.id === 'melon') {
      g.fillStyle = def.color;
      g.beginPath(); g.arc(0, -10, mature ? 16 : 10, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#7fa8c0';
      g.fillRect(-6, -16, 3, 12); g.fillRect(2, -12, 3, 12);
    } else if (crop.id === 'goldroot') {
      g.fillStyle = def.color;
      g.beginPath(); g.moveTo(0, -14); g.lineTo(-9, -30 * (mature ? 1.4 : 1)); g.lineTo(9, -30 * (mature ? 1.4 : 1)); g.closePath(); g.fill();
      g.fillStyle = '#fff3c0';
      g.beginPath(); g.arc(0, -32 * (mature ? 1.4 : 1), 4, 0, Math.PI * 2); g.fill();
    } else {
      // tomato / chili / winterberry: hanging fruit
      const n = mature ? 3 : 1;
      for (let i = 0; i < n; i++) {
        const fx = (i - 1) * 13, fy = -20 - (i % 2) * 10;
        g.fillStyle = def.color;
        if (crop.id === 'chili') g.fillRect(fx - 2, fy - 10, 5, 16);
        else { g.beginPath(); g.arc(fx, fy, mature ? 7 : 5, 0, Math.PI * 2); g.fill(); }
      }
    }
    if (mature) {
      g.strokeStyle = 'rgba(255,224,138,' + (0.5 + 0.3 * Math.sin(time * 3)) + ')';
      g.lineWidth = 2;
      g.strokeRect(t.x + 4, t.y + 4, GRID.tile - 8, GRID.tile - 8);
    }
  }
  g.restore();
}

function drawWell(g, time) {
  g.fillStyle = '#9aa3ad';
  g.beginPath(); g.arc(WELL.x, WELL.y, WELL.r, 0, Math.PI * 2); g.fill();
  g.fillStyle = PALETTE.water;
  g.beginPath(); g.arc(WELL.x, WELL.y, WELL.r - 8, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.4)';
  const wr = (time * 20) % 20 - 10;
  g.beginPath(); g.ellipse(WELL.x - wr, WELL.y - 4, 12, 4, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = PALETTE.woodDark;
  g.fillRect(WELL.x - 34, WELL.y - 66, 6, 60);
  g.fillRect(WELL.x + 28, WELL.y - 66, 6, 60);
  g.fillStyle = PALETTE.wood;
  g.beginPath();
  g.moveTo(WELL.x - 44, WELL.y - 62);
  g.lineTo(WELL.x, WELL.y - 92 + Math.sin(time) * 0);
  g.lineTo(WELL.x + 44, WELL.y - 62);
  g.closePath(); g.fill();
  g.fillStyle = '#333';
  g.font = 'bold 11px "Trebuchet MS", sans-serif'; g.textAlign = 'center';
  g.fillText('WELL', WELL.x, WELL.y + WELL.r + 16);
  g.textAlign = 'left';
}

function drawScarecrow(g, game) {
  if (!game.inv.scarecrow) return;
  const x = 96, y = 210;
  g.fillStyle = PALETTE.wood;
  g.fillRect(x - 4, y - 20, 8, 74);
  g.fillRect(x - 26, y + 6, 52, 6);
  g.fillStyle = '#e8d8a0';
  g.beginPath(); g.arc(x, y - 30, 14, 0, Math.PI * 2); g.fill();
  g.fillStyle = PALETTE.ink;
  g.fillRect(x - 8, y - 34, 4, 4); g.fillRect(x + 4, y - 34, 4, 4);
  g.fillStyle = PALETTE.danger;
  g.beginPath(); g.moveTo(x - 16, y - 42); g.lineTo(x, y - 58); g.lineTo(x + 16, y - 42); g.closePath(); g.fill();
}

function drawWeather(g, game, time) {
  if (game.weather === 'rain') {
    g.fillStyle = 'rgba(70,110,150,0.25)';
    g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(160,210,240,0.5)';
    g.lineWidth = 1.5;
    for (let i = 0; i < 60; i++) {
      const x = (i * 173 + time * 320) % W;
      const y = (i * 251 + time * 560) % H;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + 14); g.stroke();
    }
  } else if (game.weather === 'heat') {
    g.fillStyle = 'rgba(240,160,60,0.13)';
    g.fillRect(0, 0, W, H);
  } else if (game.weather === 'cloudy') {
    g.fillStyle = 'rgba(120,130,150,0.10)';
    g.fillRect(0, 0, W, H);
  }
}

/** Draw one full play frame: ground, well, beds, scarecrow, weather, cursor. */
export function drawWorld(g, game, time, cursorTile) {
  // sky band and grass field
  const grad = g.createLinearGradient(0, 0, 0, 130);
  grad.addColorStop(0, '#a7d5ec'); grad.addColorStop(1, '#cfe8d8');
  g.fillStyle = grad; g.fillRect(0, 0, W, 130);
  g.fillStyle = PALETTE.grass; g.fillRect(0, 130, W, H - 130);
  g.fillStyle = PALETTE.grassDark;
  for (let i = 0; i < 40; i++) {
    const gx = (i * 331) % W, gy = 140 + (i * 97) % (H - 150);
    g.fillRect(gx, gy, 6, 2);
  }
  // fence
  g.fillStyle = PALETTE.wood;
  for (let x = 20; x < W; x += 60) g.fillRect(x, 136, 8, 26);
  g.fillRect(0, 142, W, 6);

  drawWell(g, time);
  drawScarecrow(g, game);
  for (const t of game.tiles) { tileBg(g, t); drawCrop(g, t, time); }
  drawWeather(g, game, time);

  // cursor highlight
  if (cursorTile) {
    g.strokeStyle = 'rgba(255,255,255,0.9)';
    g.lineWidth = 3;
    g.strokeRect(cursorTile.x + 3, cursorTile.y + 3, GRID.tile - 6, GRID.tile - 6);
  }
}
