# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/satriax30-commits/lullock-the-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/satriax30-commits/lullock-the-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

**Moonphase Lantern** — one slow ring of eight moon-phase tiles around a lantern.
Turn the ring gently (drag, or ← →) until each phase drifts into its cradle and
settles with a soft chime — a moon only settles when the ring is drifting
slowly, so a fast spin slips straight past and you turn back, unhurried.
Every settled phase dims the lantern one notch and quiets the hum one notch. When all eight moons are home, the room fades to
near-dark and three slow breaths close the night: breathe in for 4 seconds,
out for 6, while a glowing ring grows and shrinks.

No score, no timer, no fail state, no fast action anywhere. The lantern belongs
to Mira, the lighthouse keeper's daughter, on her 47th night shift.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — serve `game/` with any static server and open
`index.html`. No build step, no network, no audio files: the hum and chime are
synthesized in code with WebAudio, and all art is drawn on canvas.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22 or later, standard library only. The program copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=kssgyf66&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
