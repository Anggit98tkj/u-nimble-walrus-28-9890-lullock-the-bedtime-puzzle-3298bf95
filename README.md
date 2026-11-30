# Lullock — the bedtime puzzle that dims you to sleep

[![Lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Anggit98tkj/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Anggit98tkj/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

One slow session, one moon, six stars. Turn each star petal gently into its
faint outline and it rests there, glowing warm. As the stars rest, the room
darkens and the soft hum quiets with it, a little at a time, never a jump.
When all six stars are resting, three slow breaths close the session, and
then: goodnight.

There is no score, no timer, no fail state and no fast action. Lullock is a
wind-down for an adult who plays to switch off. The small moon at the top
right slowly fills as the room darkens, so you can see the evening deepen
without ever seeing a number.

## How to open it

No install, no network. Serve the `game/` folder with any static server and
open `index.html` in desktop Chrome:

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve `game/` with any static file server of your choice and open
`index.html`.

## How to play

- Press **Space** or click anywhere to begin.
- **Drag a star** around the moon to turn its petal, or click a star to
  select it and turn it with **← →** (or **A D**). Petals turn slowly, at
  most half a radian a second, and a petal that drifts close to its outline
  eases itself the rest of the way in and rests.
- **M** turns the sound on or off.
- When the last star rests, the room holds its breath for a moment, then
  three slow breaths follow the circle: in as it grows, out as it shrinks.
  Press **Space** or click to begin again, whenever you like.

## What is inside

- `game/index.html` — the page; a single canvas, no network requests.
- `game/src/config.js` — every tuning number and colour in one place.
- `game/src/puzzle.js` — the six-petal moon puzzle: turning, settling, rest.
- `game/src/dusk.js` — the dimming and the quieting, one slow shared curve.
- `game/src/sound.js` — the hum and the resting bells, made with WebAudio.
- `game/src/breath.js` — the closing breathing cue: three slow breaths.
- `game/src/render.js` — drawing only: night sky, moon, petals, breath.
- `game/src/input.js` — gentle keyboard and pointer input.
- `game/src/shots.js` — the four screenshot scenes.
- `game/src/main.js` — boot and the one loop.
- `screenshots/` — four real renders: evening, half dark, nearly night,
  and the breathing cue.

An entry for the [Lullock bounty on make.fun](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).
