# The Wayang Workshop — 6 scenes, 60 differences, 4 modes

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/akhmadabid123-source/makefun-spot-difference-2/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/akhmadabid123-source/makefun-spot-difference-2/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A spot-the-difference tour of Indonesian craft and stage life, painted
entirely in canvas code — no images, no fonts, no network. Two
near-identical pictures side by side, markers on every difference
found, and a big counter of how many remain.

**Six scenes, ten differences each:** Bengkel Wayang (puppet workshop),
Dapur Rempah (spice kitchen), Kebun Kopi (coffee garden), Bengkel
Sepeda (bicycle workshop), Panggung Gamelan (gamelan stage) and
Lapangan Layangan (kite field at dusk). Every difference is labelled —
"A gong is freckled", "The workshop cat crept right" — and the results
screen lists all ten, found or missed.

**Four modes:** a 12-level campaign (5→10 finds, shrinking clock,
stars, level map with locks), Blitz 90s chain (+6s per find), Zen with
no clock, and a date-seeded Daily hunt. Three ring hints, a magnifier
loupe, streak combos that climb a gamelan scale, misclick penalties,
hearts, pause, and full keyboard play (arrows + Enter, H hint, M
magnifier, P pause).

## Play

Serve `game/` with any static server and open `game/index.html`, or
just open the file in a desktop browser. Deep links pose real game
states: `?level=11`, `?mode=blitz`, `?shot=cover|map|hard|results`.

## Layout

- `game/js/art-primitives.js` — every painted object, from shapes
- `game/js/scenes.js` — the six places and their backdrops
- `game/js/differences.js` — the catalogue of 60 differences
- `game/js/main.js` — hunt state, clock, markers, loupe
- `game/js/hud.js` — counter, meters, level map, results
- `game/js/input.js`, `audio.js`, `progress.js`, `rng.js`
- `main.ts` — hand-in: copies `game/` + `screenshots/` to the output
  and writes `dossier.json` via `vendor/makefun-game.ts`

MIT licensed. An original entry for the make.fun
[best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
bounty.
