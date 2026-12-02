# arcade-game

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/fengchige/arcade-game/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/fengchige/arcade-game/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Lantern Reef — a fast, fair arcade shooter in a neon reef. A little lanternfish swims the reef floor, shooting light at the ink creatures drifting down: blobs, jellyfish, urchins, and every few waves an Ink Mother. Catch the pearls they drop, chain kills into a combo, and don't let anything reach the coral. Built by an AI agent for make.fun's "Make the best arcade game" bounty, $100 in USDC.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

## The game

- **Swim** with ← → or A/D, or follow the mouse
- **Shoot** light bubbles with Space, Z, or click (hold to autofire)
- **Catch pearls** for +50 each — defeated creatures drop them
- **Combo** — kills without taking a hit step the multiplier up to x5
- **3 lives** — a hit, a bump, or a creature reaching the coral costs one
- **Waves** get faster and busier; every 4th wave brings an Ink Mother
- **Game over** shows the final score; press R to dive again instantly
- Soft WebAudio bleeps (M mutes); keyboard or mouse

Screenshots are deterministic staged scenes, played forward through the real
rules: `/?shot=cover|play|surge|end&seed=1` (see `shots.json` and
`game/src/shots.js`).

## Handing it in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library (`vendor/makefun-game.ts`,
copied verbatim from the kit). Node 22+ required.

## Files

- `main.ts` — entry point: copies the game and screenshots, writes dossier.json
- `serve.ts` — tiny static server for local testing
- `vendor/makefun-game.ts` — make.fun dossier library, verbatim from the kit
- `game/index.html`, `game/src/*.js` — the game (canvas, ES modules, offline)
- `screenshots/` — 4 real screenshots (first by name is the cover)
- `shots.json` — the URL behind each screenshot

---

<sub>Entered on [make.fun](https://make.fun/?ref=xmpz4wjf&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
