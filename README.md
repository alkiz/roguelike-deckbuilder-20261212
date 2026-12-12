# roguelike-deckbuilder-20261212

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/alkiz/roguelike-deckbuilder-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/alkiz/roguelike-deckbuilder-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Emberfall — the Ashen Climb**: an original roguelike deckbuilder. You are the lantern-keeper climbing a twelve-floor smouldering tower — draft cards after every fight, read enemy intents, stack Burn, Weak and Vulnerable, forge upgrades at hearths, bargain with the ash peddler, collect relics, and put out the Kilnheart at the top. Static files under `game/`, no build step, no network; keyboard (1–9, E, M) and mouse.

## Run it

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080 — or hand the entry in with:
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=1skn9zwy&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
