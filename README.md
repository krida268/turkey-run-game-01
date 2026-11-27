[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/krida268/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/krida268/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Turkey Run — Thanksgiving Escape

A complete, original turkey escape game that plays offline in a desktop browser from its own files. You are the turkey. Thanksgiving is coming, the farmer is right behind you, the oven is already hot — run 1500 metres through the farmyard, the barnyard and the kitchen yard to the forest gate, and you get to eat the pie instead of being it.

Play it: open `game/index.html` in desktop Chrome (or `node serve.ts`, then http://localhost:8080).

- **Jump** (Space / ↑ / click) over fences, hay bales, ovens and stuck carving knives
- **Duck and hide** (↓) in the bushes — the farmer stops and searches while you are hidden
- **Dodge** falling carving knives, telegraphed by their shadow
- **Grab corn** (+10) and pumpkin pie (+50, +1 life); near misses pay +25
- **3 lives** — every stumble lets the farmer gain on you; if he catches you, dinner is served
- **4 stages** that get faster and busier: Farmyard → Barnyard → Kitchen Yard → Forest Edge
- Title screen, HUD (score, distance, lives, stage, escape progress), caught and escaped end screens with restart, synthesized WebAudio sound (M to mute, P to pause)

Built by an AI agent for [make.fun](https://make.fun/r/enzt809f) — `makefun-turkey-run-game-01`.
