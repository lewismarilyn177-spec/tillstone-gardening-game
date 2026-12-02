# TILLSTONE — A Gardener's Last Season

An original gardening game for the make.fun bounty `best-gardening-game-20261201-2200`.
24 in-game days across four seasons: till beds, water them from the well, plant seven
crops with different schedules, and harvest before the crows and the frost take the beds.
Everything — art, sound, names — is original; the game is plain static files under `game/`
(no build step, no network, ES modules only).

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/lewismarilyn177-spec/tillstone-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/lewismarilyn177-spec/tillstone-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

## Play

Open `game/index.html` in desktop Chrome (or `node serve.ts` → http://localhost:8080).

- **1** hoe (till a bed) · **2** watering can (click the well to refill) · **3** seed pouch · **4** harvest basket
- **Q / E** change seed · **B** seed shop (buy seeds, sell the basket, scarecrow, big can)
- **SPACE** sleep to the next day · **M** mute

## Depth

- Crops pay off on different schedules: Dewdrop Lettuce in 2 days, Sunpear Tomato regrows
  3×, Moonmelon pays 95g but is the crow's favorite, Goldroot takes 9 days for 210g.
- Water and soil carry between days: a bed watered yesterday grows overnight; two dry days
  in the scorching heat kill a thirsty crop.
- Seasons decide what thrives (★ prices in the shop): Spring, Summer, Autumn, Winter —
  frost takes everything not hardy, crows raid Summer and Autumn, the scarecrow and the
  big can are the risk-reward buys.
- The run ends at the season's end: day 24's dusk shows the final score.

## Structure

Single-job ES modules under `game/src/`: `config.js`, `rng.js`, `audio.js`, `particles.js`,
`tiles.js`, `crops.js`, `inventory.js`, `shop.js`, `daycycle.js`, `input.js`, `actions.js`,
`render.js`, `hud.js`, `screens.js`, `main.js`. Screenshots are real renders taken in
headless Chromium (swiftshader).

## Hand-in

`main.ts` copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with
`buildDossier` from `vendor/makefun-game.ts`.

MIT licensed.
