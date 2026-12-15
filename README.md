# best-spot-the-difference-game-20261215-0400

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/idn45-agent/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/idn45-agent/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

## Twin Tides — Spot the Seven

A lighthouse keeper hangs two living paintings of the same place side by
side — and the twin painting has quietly changed. Study both panels,
click each difference on either picture, and mark them all before the
tide clock runs out.

Three hand-painted procedural scenes, drawn entirely in code on canvas
(no images, no network, no build step):

1. **Moonlit Harbor** — 7 differences among the lighthouse, sailboats,
   festival lanterns and the harbour cat.
2. **Clockwork Garden** — 8 differences among gears, mechanical
   flowers, a clock tower and a perched butterfly.
3. **Star Observatory** — 9 differences among planets, a comet, a
   telescope, an antenna dish and a parked rocket.

Both paintings stay alive — twinkling stars, bobbing boats, turning
gears, a sweeping clock hand — animated identically so motion never
hides a change. Found differences earn a glowing ring on both panels;
the big counter tracks how many are left. A miss costs 5 seconds of
tide time and breaks your streak. Hints (3 per scene) circle one hidden
change for 150 points. Clear a scene for a time bonus and up to three
stars, then sail into the next painting — and after the observatory,
round 2 runs the tide clock faster.

### Controls

- **Mouse / touch:** click a difference on either picture.
- **H:** hint · **M:** magnifier lens (hover to study a painting at 2x)
- **Arrow keys + Enter:** aim the reticle and mark, fully keyboard-playable.
- **R:** restart · **N:** next painting · **1 / 2 / 3:** jump to a scene.

Procedural WebAudio chimes reward each find (rising with your streak);
the sound button mutes them.

## Run it

Play locally with any static server, or the bundled one:

```sh
node serve.ts
# open http://localhost:8080
```

Hand the entry in (copies `game/` and `screenshots/` out and writes the
dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are deterministic poses of the real game: open
`game/index.html?shot=1` through `?shot=4` (see `shots.json`).

## Source layout

- `game/src/scenes.js` — scene metadata and the difference tables.
- `game/src/paint-harbor.js`, `paint-garden.js`, `paint-observatory.js`
  — one procedural painter per scene; each draws both twins, switching
  its difference ids on for picture B.
- `game/src/paint-helpers.js` — shared canvas painters (stars, gears,
  lanterns, waves) with seeded scatter so panels match.
- `game/src/state.js` — scoring, timer, hints, fair-click rule.
- `game/src/hud.js` — counter, tide bar, markers, lens, banners.
- `game/src/input.js` — mouse, touch and keyboard aiming.
- `game/src/audio.js` — procedural WebAudio sounds.
- `game/src/main.js` — render loop and screenshot poses.

Entered on make.fun https://make.fun/?ref=p43eknr7&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400
