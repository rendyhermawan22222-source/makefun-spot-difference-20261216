# makefun-spot-difference-20261216

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/rendyhermawan22222-source/makefun-spot-difference-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/rendyhermawan22222-source/makefun-spot-difference-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Semburat Fajar — Spot the Difference.** A dawn tour of eight named scenes (Pasar Terapung floating market, Rumah Kaca greenhouse, Pelabuhan Lentera Padam harbour, Atap Menara Jam clocktower rooftops, Terumbu Pagi coral shallows, Kereta Fajar dawn train, Teras Teh Berkabut misty tea terraces, Observatorium Subuh observatory), 7 fair differences each = 56 total. Two near-identical procedurally-drawn canvas pictures side by side, numbered green markers on both pictures for every find, a big "x/7 FOUND · y REMAIN" counter, a 2.2× magnifier lens, paid hints with pulsing rings, streaks, a ticking clock with par times, wrong-click penalty, an on-screen score formula, full keyboard play (arrows + Enter crosshair, H hint, M lens, N next, 1–8 jump, R restart, P pause, S sound), WebAudio bleeps, scene-complete stars and a graded dawn-tour finale. No network, no assets — all art is vector canvas code split into art primitives, scene painters and the game engine.

Score: +300 per find, +50 per streak step, −50 wrong click, −150 hint, time bonus up to +900 per scene.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/game, out/screenshots, out/dossier.json
python3 -m http.server -d game 8080                    # then open http://localhost:8080
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
