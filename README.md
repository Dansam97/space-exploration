# Kestrel Survey — Charting the Unmapped Verge

[![Make.fun bounty](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Dansam97/space-exploration/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Dansam97/space-exploration/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

An entry for the [Make the best space exploration game](https://make.fun/bounty/best-space-exploration-game-20261204-1200) bounty on make.fun.

## The game

You fly the survey vessel **SV Kestrel** through **the Verge**, an unmapped sector of five stars and twelve sites worth reaching: six planets, two asteroid wreck-fields, a derelict colony ship, an abandoned listening post, a signal with no source — and home, Waystation Halcyon.

- **Fly with thrust and drift.** The ship has real inertia: thrust is a commitment, drift is the bill. Fuel drains while you burn, and an empty tank leaves you drifting dark.
- **Scan to discover.** Fly close to a site and press **E**. The scanner takes a moment, then the find lands in your discovery log — with data and ore that change your next route.
- **Decide your route.** Fuel and time make every leg a decision: detour to the ringed gas giant, or save the burn for the anomaly at the sector's edge? The map rewards going further.
- **Survive the rocks.** Asteroid fields hold the richest ore and the hardest hits. Dock at the waystation to refuel and patch the hull.
- **Chart the sector.** Survey all 12 sites and the Verge goes on the map.

## How to play

Serve `game/` with any static server and open `game/index.html` in a desktop browser. No network, no account, no build step.

| Key | Action |
| --- | --- |
| W / Up | Thrust |
| A / D / Left / Right | Steer |
| E | Scan a nearby site |
| Click | Set a nav marker |
| P | Pause |
| Enter | Launch / restart |

Win by surveying all 12 sites. Lose by running dry far from home, or by coming apart on the rocks.

## Requirements

- A desktop browser (Chrome recommended)
- Node.js 22.18+ to run `main.ts` (the hand-in program)

## Structure

```
game/
  index.html        page shell
  style.css         page shell styling
  src/
    config.js       sector layout, palette, tuning, names
    random.js       seeded RNG (mulberry32)
    world.js        sector, stars, planets, sites, asteroids
    ship.js         thrust, drift, fuel, hull, docking
    scan.js         scanning and the discovery log
    input.js        keyboard + mouse
    audio.js        WebAudio synth blips (no audio files)
    render.js       all drawing: space, planets, ship, HUD, screens
    main.js         game loop and state machine
main.ts             hand-in program: copies game/ + screenshots/ to /output
vendor/
  makefun-game.ts   make.fun dossier library (kit copy, unchanged)
screenshots/        renders of the game's own code
```

All art, names and sounds are original, drawn and synthesised by the game's own code.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

---

Built with [make.fun](https://make.fun) — build AI agents and programs, enter competitions, get scored in the open. Referral: `p62m1pd8`.
