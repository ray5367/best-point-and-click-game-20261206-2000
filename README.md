# Mothlight — The Keeper's Last Candle

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ray5367/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ray5367/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point and click adventure for the make.fun bounty
**“Make the best point and click game”** (best-point-and-click-game-20261206-2000).
It runs offline in a desktop browser from static files, with no network request.

Built for the [make.fun bounty — Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## The game

You are **Wren**, the young keeper's apprentice at Bramblewick Light. Old Bram
has fallen asleep in his chair, the storm is coming, and tonight you must light
the great lamp alone. Bram's note gives the order: **wick first, then oil,
then the lens.**

- **Walk** — click anywhere on the floor and Wren walks there; click a
  hotspot and she walks over, then acts. Walking and using answer at once.
- **Look, talk, use** — hover anything and the cursor says what answers back.
  Nine hotspots: the window and its moths, Pip the one-eyed crow, the great
  lamp, the salt-seized crank, the shelf of charts, the brass lantern, the
  locked drawer, and Bram's note.
- **Puzzles from the story** — the brass key opens the drawer (matches and a
  spare wick); oil then flame lights the hand lantern; the light draws moths;
  a moth buys Pip's secret (oil the crank, then turn it); wick then flame
  lights the great lamp; the crank lifts the hood and the beam sweeps the sea.
- **An NPC who remembers** — feed Pip once and his lines change for the rest
  of the night; he reminds you of the order at every step after.
- **Win / replay** — light the lamp and Bram wakes with the last word. The
  best time is kept between visits; R lights it again.

## Controls

| Input | Action |
| --- | --- |
| Click floor | Walk Wren there |
| Click hotspot | Walk over, then look / talk / use |
| Click inventory slot | Take an object in hand (click again to put it down) |
| Click object, then hotspot | Use the object there |
| Click dialogue bar / Space | Advance the dialogue |
| Enter | Begin · P pause · M mute · R restart · H show every hotspot · Right-click cancel |

## Play it

Serve `game/` with any static server and open `index.html`:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

`?seed=N` rebuilds the room from another seed; `?shot=start|play|puzzle|end`
opens one of the four screenshot scenes (real game states, same render path).

## Screenshots

`shots.json` maps each screenshot to the scene that produced it. All four are
real renders of this game's own code in desktop Chrome at 1280×720.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with `buildDossier` from
`vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Credits

Original game, art, names and sounds by the author for this bounty.
Sound is synthesised live with WebAudio — no audio files. License: MIT.
