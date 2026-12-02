// Full-screen states drawn over the world: the title card, the seed shop
// overlay, the sleep fade, and the season's end — the game over with the
// final score, the garden's ledger and a one-click restart.
import { PALETTE, W, H, CROPS, CROP_IDS, SCARECROW_COST, CAN_UPGRADE_COST, DAY } from './config.js';
import { SHOP_LAYOUT, marketBonus } from './shop.js';
import { basketCount, basketTotal } from './inventory.js';
import { seasonOf } from './crops.js';

export function drawTitle(g, time) {
  g.fillStyle = '#2a3550';
  g.fillRect(0, 0, W, H);
  // starfield
  g.fillStyle = '#e8e8d0';
  for (let i = 0; i < 90; i++) {
    const x = (i * 137) % W, y = (i * 311) % (H - 160);
    g.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(time * 1.5 + i));
    g.fillRect(x, y, 2, 2);
  }
  g.globalAlpha = 1;
  // rising moon over a bed silhouette
  g.fillStyle = '#d8dce8';
  g.beginPath(); g.arc(W / 2 + 250, 200, 64, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#1e2a1e';
  g.beginPath(); g.ellipse(W / 2, H - 60, 700, 140, 0, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 12; i++) {
    const x = 180 + i * 80, h = 30 + (i % 3) * 22;
    g.fillStyle = i % 2 ? '#25402a' : '#2f5433';
    g.fillRect(x, H - 100, 46, h);
  }

  g.textAlign = 'center';
  g.fillStyle = PALETTE.leaf;
  g.font = 'bold 72px "Trebuchet MS", sans-serif';
  g.fillText('TILLSTONE', W / 2, 250);
  g.fillStyle = PALETTE.paper;
  g.font = '22px "Trebuchet MS", sans-serif';
  g.fillText("A Gardener's Last Season", W / 2, 292);
  g.font = '16px "Trebuchet MS", sans-serif';
  g.fillStyle = 'rgba(246,233,207,0.85)';
  g.fillText('24 days. Four seasons. One garden between the frost and the crows.', W / 2, 356);
  g.fillText('Till, water, plant and harvest — sell what thrives, outgrow what kills it.', W / 2, 382);
  const pulse = 0.6 + 0.4 * Math.sin(time * 3);
  g.fillStyle = `rgba(242,193,78,${pulse})`;
  g.font = 'bold 24px "Trebuchet MS", sans-serif';
  g.fillText('CLICK TO TAKE UP THE HOE', W / 2, 470);
  g.font = '13px "Trebuchet MS", sans-serif';
  g.fillStyle = 'rgba(246,233,207,0.55)';
  g.fillText('1 hoe · 2 water · 3 seeds · 4 harvest · Q/E seed · B shop · SPACE sleep · M mute', W / 2, 620);
  g.textAlign = 'left';
}

export function drawShop(g, game, inv) {
  g.fillStyle = 'rgba(20,14,8,0.6)';
  g.fillRect(0, 0, W, H);
  const L = SHOP_LAYOUT;
  g.fillStyle = PALETTE.paper;
  g.beginPath(); g.roundRect(L.x, L.y, L.w, L.h, 14); g.fill();
  g.strokeStyle = PALETTE.woodDark; g.lineWidth = 4; g.stroke();
  g.fillStyle = PALETTE.ink;
  g.font = 'bold 26px "Trebuchet MS", sans-serif'; g.textAlign = 'center';
  g.fillText('STONEBLOOM SEED STAND', L.x + L.w / 2, L.y + 44);
  g.textAlign = 'left';
  g.font = 'bold 14px "Trebuchet MS", sans-serif';
  g.fillText('BUY SEED', L.x + 44, L.y + 66);
  g.fillText('SEASON', L.x + 240, L.y + 66);
  g.fillText('SELLS FOR', L.x + 420, L.y + 66);

  CROP_IDS.forEach((id, i) => {
    const def = CROPS[id];
    const y = L.seedY0 + i * L.rowH + L.rowH / 2 + 4;
    g.fillStyle = def.color;
    g.beginPath(); g.roundRect(L.x + 20, L.seedY0 + i * L.rowH + 6, 120, L.rowH - 14, 6); g.fill();
    g.fillStyle = '#1c1410';
    g.font = 'bold 13px "Trebuchet MS", sans-serif';
    g.fillText(`Buy ${def.cost}g`, L.x + 34, y + 2);
    g.fillStyle = PALETTE.ink;
    g.font = '13px "Trebuchet MS", sans-serif';
    g.fillText(def.name, L.x + 158, y - 4);
    g.font = '11px sans-serif';
    g.fillStyle = '#6b5a44';
    g.fillText(`${def.days}d · ${def.season} · regrow ${def.regrow || 0}`, L.x + 158, y + 12);
    const bonus = marketBonus(game, id);
    g.fillStyle = bonus > 1 ? PALETTE.good : PALETTE.ink;
    g.font = 'bold 13px "Trebuchet MS", sans-serif';
    g.fillText(`${Math.round(def.value * bonus)}g${bonus > 1 ? ' ★' : ''}`, L.x + 420, y + 2);
  });

  const by = L.y + L.h - 58;
  // sell button
  g.fillStyle = PALETTE.good;
  g.beginPath(); g.roundRect(L.x + 20, by, 160, 44, 8); g.fill();
  g.fillStyle = '#fff';
  g.font = 'bold 15px "Trebuchet MS", sans-serif';
  g.fillText(`SELL ${basketCount(inv)} (${basketTotal(inv)}g)`, L.x + 34, by + 27);
  // scarecrow
  g.fillStyle = inv.scarecrow ? '#9aa' : PALETTE.wood;
  g.beginPath(); g.roundRect(L.x + 200, by, 180, 44, 8); g.fill();
  g.fillStyle = '#fff';
  g.fillText(inv.scarecrow ? 'SCARECROW ✓' : `SCARECROW ${SCARECROW_COST}g`, L.x + 214, by + 27);
  // can upgrade
  g.fillStyle = inv.canUpgraded ? '#9aa' : PALETTE.water;
  g.beginPath(); g.roundRect(L.x + 400, by, 180, 44, 8); g.fill();
  g.fillStyle = '#fff';
  g.fillText(inv.canUpgraded ? 'BIG CAN ✓' : `BIG CAN ${CAN_UPGRADE_COST}g`, L.x + 414, by + 27);
}

export function drawGameOver(g, game, time) {
  g.fillStyle = 'rgba(16,13,22,0.95)';
  g.fillRect(0, 0, W, H);
  g.textAlign = 'center';
  g.fillStyle = seasonOf(DAY.last - 1).pip;
  g.font = 'bold 54px "Trebuchet MS", sans-serif';
  g.fillText("THE SEASON'S END", W / 2, 200);
  g.fillStyle = PALETTE.paper;
  g.font = '18px "Trebuchet MS", sans-serif';
  g.fillText('Twenty-four days of weather, crows and frost are behind the garden.', W / 2, 244);

  g.fillStyle = PALETTE.score;
  g.font = 'bold 76px "Trebuchet MS", sans-serif';
  g.fillText(String(game.score), W / 2, 350);
  g.fillStyle = 'rgba(246,233,207,0.7)';
  g.font = 'bold 16px "Trebuchet MS", sans-serif';
  g.fillText('FINAL SCORE', W / 2, 382);

  g.fillStyle = PALETTE.paper;
  g.font = '17px "Trebuchet MS", sans-serif';
  g.fillText(`Gold kept: ${game.gold}g    Harvests sold: ${game.soldCount}    Beds lost: ${game.lostCount}`, W / 2, 440);
  const pulse = 0.6 + 0.4 * Math.sin(time * 3);
  g.fillStyle = `rgba(164,217,94,${pulse})`;
  g.font = 'bold 22px "Trebuchet MS", sans-serif';
  g.fillText('CLICK TO GARDEN AGAIN', W / 2, 540);
  g.textAlign = 'left';
}

export function drawSleepFade(g, phase) {
  g.fillStyle = `rgba(8,10,20,${0.7 * phase})`;
  g.fillRect(0, 0, W, H);
  if (phase > 0.5) {
    g.fillStyle = `rgba(246,233,207,${(phase - 0.5) * 2})`;
    g.textAlign = 'center';
    g.font = 'bold 30px "Trebuchet MS", sans-serif';
    g.fillText('…the garden sleeps…', W / 2, H / 2);
    g.textAlign = 'left';
  }
}
