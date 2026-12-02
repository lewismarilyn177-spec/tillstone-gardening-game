// The main loop: title / play / shop / sleep / gameover state machine wiring
// tiles, crops, day cycle, inventory, shop, particles, HUD, screens and audio,
// with a window handle the screenshot driver uses to stage known states.
import { W, H, TOOLS, CROP_IDS, GRID } from './config.js';
import { makeRng } from './rng.js';
import { makeGrid, tileAt } from './tiles.js';
import { makeInventory, addSeed, basketClear } from './inventory.js';
import { morning, sleepNight } from './daycycle.js';
import { useTool, clearDead } from './actions.js';
import { shopClick } from './shop.js';
import { Particles } from './particles.js';
import { drawWorld } from './render.js';
import { drawTopBar, drawBottomBar, drawAlerts } from './hud.js';
import { drawTitle, drawShop, drawGameOver, drawSleepFade } from './screens.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('garden');
const g = canvas.getContext('2d');

const game = {
  state: 'title',
  tiles: null, inv: null, particles: new Particles(),
  gold: 20, score: 0, day: 1, weather: 'clear',
  energy: 24, can: 8, canMax: 8,
  tool: 'hoe', seedId: 'lettuce',
  report: null, reportAge: 99,
  scarecrow: false, soldCount: 0, lostCount: 0,
  over: false, time: 0, sleepPhase: 0, sleepDone: false,
};

function newGame(seed = 7) {
  game.rng = makeRng(seed);
  game.tiles = makeGrid(game.rng);
  game.inv = makeInventory();
  addSeed(game.inv, 'lettuce', 6);
  addSeed(game.inv, 'tomato', 2);
  game.gold = 20; game.score = 0; game.day = 1;
  game.energy = 24; game.can = 8; game.canMax = 8;
  game.tool = 'hoe'; game.seedId = 'lettuce';
  game.report = null; game.reportAge = 99;
  game.over = false; game.soldCount = 0; game.lostCount = 0;
  game.particles.list.length = 0;
  game.particles.floats.length = 0;
  morning(game.tiles, game, game.rng);
}

newGame();

// ---- input ----
import { Input } from './input.js';
const input = new Input(canvas);

function frame() {
  const dt = 1 / 60;
  game.time += dt;
  game.reportAge += dt;
  game.particles.update(dt);

  if (input.takeKey('m')) sfx.mute(true);

  if (game.state === 'title') {
    if (input.takeClick()) { sfx.click(); newGame(); game.state = 'play'; }
  } else if (game.state === 'play') {
    handlePlayInput();
  } else if (game.state === 'shop') {
    if (input.takeKey('b', 'Escape')) { game.state = 'play'; sfx.click(); }
    else if (input.takeClick()) {
      const act = shopClick(game, input.mouse.x, input.mouse.y);
      if (act === 'sell') game.soldCount += 1;
      if (act === 'none') game.state = 'play';
    }
  } else if (game.state === 'sleep') {
    game.sleepPhase += dt * 1.4;
    if (game.sleepPhase >= 1 && !game.sleepDone) {
      sleepNight(game.tiles, game, game.rng);
      game.sleepDone = true;
    }
    if (game.sleepPhase >= 2) {
      if (game.over) game.state = 'gameover';
      else { game.state = 'play'; game.reportAge = 0; }
    }
  } else if (game.state === 'gameover') {
    if (input.takeClick()) { sfx.click(); newGame(); game.state = 'play'; }
  }

  draw();
  input.endFrame();
  requestAnimationFrame(frame);
}

function handlePlayInput() {
  // tool selection
  if (input.takeKey('1')) game.tool = 'hoe';
  if (input.takeKey('2')) game.tool = 'can';
  if (input.takeKey('3')) game.tool = 'seed';
  if (input.takeKey('4')) game.tool = 'basket';
  if (input.takeKey('q')) {
    const i = CROP_IDS.indexOf(game.seedId);
    game.seedId = CROP_IDS[(i - 1 + CROP_IDS.length) % CROP_IDS.length];
  }
  if (input.takeKey('e')) {
    const i = CROP_IDS.indexOf(game.seedId);
    game.seedId = CROP_IDS[(i + 1) % CROP_IDS.length];
  }
  if (input.takeKey('b')) { game.state = 'shop'; sfx.click(); return; }
  if (input.takeKey(' ')) { game.state = 'sleep'; game.sleepPhase = 0; game.sleepDone = false; return; }

  const cursorTile = tileAt(game.tiles, input.mouse.x, input.mouse.y);
  if (input.takeClick()) {
    const t = tileAt(game.tiles, input.mouse.x, input.mouse.y);
    if (t && t.crop && t.crop.dead) clearDead(game, t, game.particles);
    else useTool(game, game.tiles, t, game.particles, game.tool, game.seedId, input.mouse.x, input.mouse.y);
  }
  void cursorTile;
}

function draw() {
  g.clearRect(0, 0, W, H);
  if (game.state === 'title') { drawTitle(g, game.time); return; }
  const cursorTile = tileAt(game.tiles, input.mouse.x, input.mouse.y);
  drawWorld(g, game, game.time, cursorTile);
  drawTopBar(g, game, game.time);
  drawBottomBar(g, game, game.tool, game.seedId);
  if (game.state !== 'gameover') drawAlerts(g, game, game.reportAge);
  if (game.state === 'shop') drawShop(g, game, game.inv);
  if (game.state === 'sleep') drawSleepFade(g, Math.min(1, game.sleepPhase));
  if (game.state === 'gameover') drawGameOver(g, game, game.time);
}

frame();

// ---- screenshot driver handle: stage the exact states the shots need ----
window.__garden = {
  game,
  stage(name) {
    if (name === 'title') { game.state = 'title'; return; }
    if (name === 'gameover') { game.state = 'gameover'; return; }
    if (name === 'shop') { game.state = 'shop'; return; }
    game.state = 'play';
  },
  reset(seed) { newGame(seed ?? 7); game.state = 'play'; },
  plant(id, col, row, progress) {
    const t = game.tiles[row * GRID.cols + col];
    t.tiled = true;
    t.crop = { id, progress, harvests: 0, dryStreak: 0, dead: false };
    if (progress >= 1) t.moist = true;
  },
  splash(col, row) {
    const t = game.tiles[row * GRID.cols + col];
    this.game.particles.spawn(t.x + GRID.tile / 2, t.y + GRID.tile / 2, 'droplet', 16);
  },
  kill(col, row, why = 'frost') {
    const t = game.tiles[row * GRID.cols + col];
    if (t.crop) { t.crop.dead = true; t.crop.deathWhy = why; }
  },
};
