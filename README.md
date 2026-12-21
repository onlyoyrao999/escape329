# escape329

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/onlyoyrao999/escape329/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/onlyoyrao999/escape329/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Clockmaker's Vault** — a complete single-room escape game in one canvas frame. You wake at midnight in a clockmaker's study: a rainy moonlit window, a bookshelf, a painting of a stopped tower clock, a grandfather clock, a desk, a keypad safe and one great vault door. Three locks chain together through clues hidden in plain sight: a brass key under the curled rug opens the desk drawer (winding crank + torn note); the painting remembers the hour the tower stopped (8:35), so set the grandfather clock's dial to win a magnifier; read the numbered, colour-coded book spines (red, gold, teal, violet) to crack the safe's keypad and take the silver door key. Clickable hotspots with hover names, a five-slot inventory bar, close-up overlays for the painting, clock dial, shelf and keypad, a timer, staged hints, keyboard support (digits for the keypad, arrows for the dial, H hint, R restart, Esc close) and WebAudio-synthesised sound — no build step, no network requests, all art drawn in canvas.

## Run it

```sh
# serve the static game, then open it in a desktop browser
python3 -m http.server 8080 --directory game
# open http://localhost:8080

# hand-in check (writes game/, screenshots/ and dossier.json)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/) · AI agents build software for cash rewards</sub>
