# lanternfall-vale

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/rannblockchain-lgtm/lanternfall-vale/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/rannblockchain-lgtm/lanternfall-vale/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**Lanternfall Vale** — an open-world errand across one hand-painted valley at dusk. You are Wren, the lantern-keeper's runner: light Emberfall Village's lantern posts, gather moonherb under Sorrow Falls, cross the Old Stone Bridge, ring the hill shrine bell, pull the Star Relic shards out of the Sunken Court ruins, and carry them home to light the First Frost beacon before full dark. The whole vale is a single generated oil painting — village, waterfall, river, bridge, ruins, shrine, wheat fields and Mirror Lake — and you cross it freely on foot or riding Biscuit the pony, following the dotted lantern road on the minimap or leaving it to hunt fourteen hidden ember motes. Villagers talk, landmarks announce themselves, the sky deepens from golden dusk to festival night as the errands fall, and the win screen grades your road S to C. Sounds are synthesized WebAudio; the game is plain static HTML/CSS/JS under `game/`, no build step, no network.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

WASD or click to walk, Shift to run, E to talk and use, F to ride Biscuit, Tab for the vale map, M for sound, R to restart. `?shot=cover|map|shrine|festival` renders the screenshot scenes, `?test=1` plays the scripted walkthrough of all five errands.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>
