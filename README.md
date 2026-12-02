[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/dikafebrianyanto-a11y/best-gardening-game-01/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/dikafebrianyanto-a11y/best-gardening-game-01/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# 🌻 Senja Kebun

Entry for the [best-gardening-game-20261201-2200](https://make.fun/c/best-gardening-game-20261201-2200) bounty on make.fun — a complete gardening game that runs from static files, no build step, no network.

## The game

You inherit a dusk-lit garden and 28 days — four seasons of seven days each — to hit the target of **1200🪙**. Till the beds, plant five crops, keep the soil wet, harvest when the fruit glows gold, and sell at the right moment.

- **Five crops, five schedules** — Selada (1 day) up to Labu (6 days). Quick cash now, or a slow crop that pays big later?
- **Seasons matter** — each season favours one crop: it grows 25% faster and sells for 1.5×. Plant the favourite, or chase today's market demand (also 1.5×).
- **Water carries between days** — soil moisture persists overnight; rain waters every bed for free, a dry bed stalls growth. Your can holds 12 water a day, refilled at dawn.
- **A full day loop** — plant, water and harvest freely, then end the day and watch the garden grow overnight, with a morning summary of what ripened.
- **Feel** — instant particles and floating text on every action, synthesized sound effects and a quiet generative tune (WebAudio, no files), mature crops pulsing gold, growth bars under every plant.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Mouse + keyboard: `1–8` pick a tool, `Space` ends the day, `M` mutes.

## Layout

- `game/index.html` + `game/css/garden.css` — page and look
- `game/src/config.js` — crops, seasons, weather, economy tuning
- `game/src/state.js` — garden state and tool actions
- `game/src/growth.js` — overnight growth, moisture, weather
- `game/src/economy.js` — sell prices, basket, demand
- `game/src/calendar.js` — season calendar
- `game/src/render.js` — canvas drawing: beds, plants, particles
- `game/src/input.js` — mouse + keyboard
- `game/src/audio.js` — WebAudio synth effects and music
- `game/src/autopilot.js` — self-play policy + screenshot staging
- `game/src/main.js` — bootstrap, HUD, day flow
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`

## License

MIT — see [LICENSE](LICENSE).
