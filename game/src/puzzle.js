// The puzzle itself, with no drawing and no browser in it: six star petals on a
// ring around the moon. Each petal has a faint outline waiting at its home angle.
// The player turns a petal slowly, by dragging it or with the arrow keys; when a
// petal drifts close to its outline it eases itself the rest of the way in and
// rests there, glowing warm. A rested petal never moves again. There is no wrong
// move, no hurry and no way to fail: every turn brings a star closer to rest.
import { CENTRE_X, CENTRE_Y, MOON_RADIUS, PETALS, RING_RADIUS, SETTLE_EASE_SECONDS, SETTLE_TOLERANCE, TURN_SPEED } from './config.js';

export const EVENT_SETTLED = 1;
export const EVENT_ALL_RESTING = 2;

function wrapAngle(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

function petalDistance(a, b) {
  return Math.abs(wrapAngle(a - b));
}

export function createPuzzle(random) {
  const petals = [];
  for (let index = 0; index < PETALS; index += 1) {
    petals.push({
      home: (index / PETALS) * Math.PI * 2 - Math.PI / 2,
      angle: 0,
      settled: false,
      settling: 0,
      settleFrom: 0,
      glow: 0,
    });
  }
  const state = { petals, selected: 0, settledCount: 0, elapsed: 0 };

  function reset() {
    for (let index = 0; index < PETALS; index += 1) {
      const petal = petals[index];
      // Start each petal a gentle, uneven turn away from home: never opposite,
      // never already resting, always a short slow turn from done.
      let offset = 0.55 + random() * 0.85;
      if (random() < 0.5) offset = -offset;
      petal.angle = wrapAngle(petal.home + offset);
      petal.settled = false;
      petal.settling = 0;
      petal.settleFrom = petal.angle;
      petal.glow = 0;
    }
    state.selected = 0;
    state.settledCount = 0;
    state.elapsed = 0;
  }

  /** The petal nearest a point on the ring, for clicks and drags. */
  function petalNear(x, y) {
    const dx = x - CENTRE_X;
    const dy = y - CENTRE_Y;
    const distance = Math.hypot(dx, dy);
    if (distance < MOON_RADIUS + 30 || distance > RING_RADIUS + 90) return -1;
    const angle = Math.atan2(dy, dx);
    let best = -1;
    let bestDistance = Infinity;
    for (let index = 0; index < PETALS; index += 1) {
      const d = petalDistance(angle, petals[index].angle);
      if (d < bestDistance) {
        bestDistance = d;
        best = index;
      }
    }
    return bestDistance < 0.55 ? best : -1;
  }

  /** Turn the selected petal by `delta` radians, capped at the gentle turn speed. */
  function turnSelected(delta, dt) {
    const petal = petals[state.selected];
    if (petal.settled || petal.settling > 0) return;
    const capped = Math.max(-TURN_SPEED * dt, Math.min(TURN_SPEED * dt, delta));
    petal.angle = wrapAngle(petal.angle + capped);
  }

  function selectNext() {
    for (let step = 1; step <= PETALS; step += 1) {
      const next = (state.selected + step) % PETALS;
      if (!petals[next].settled && petals[next].settling === 0) {
        state.selected = next;
        return;
      }
    }
  }

  function step(dt) {
    let events = 0;
    state.elapsed += dt;
    for (let index = 0; index < PETALS; index += 1) {
      const petal = petals[index];
      if (petal.settled) {
        petal.glow = Math.min(1, petal.glow + dt * 0.4);
        continue;
      }
      if (petal.settling > 0) {
        petal.settling = Math.min(1, petal.settling + dt / SETTLE_EASE_SECONDS);
        // Ease from where the petal was when it started settling, so the last
        // little turn is one smooth glide, never a snap or a wobble.
        const ease = 1 - (1 - petal.settling) * (1 - petal.settling);
        petal.angle = wrapAngle(petal.settleFrom + wrapAngle(petal.home - petal.settleFrom) * ease);
        if (petal.settling >= 1) {
          petal.angle = petal.home;
          petal.settled = true;
          petal.settling = 0;
          state.settledCount += 1;
          events |= EVENT_SETTLED;
          if (state.settledCount === PETALS) events |= EVENT_ALL_RESTING;
          if (state.selected === index) selectNext();
        }
        continue;
      }
      if (petalDistance(petal.angle, petal.home) < SETTLE_TOLERANCE) {
        petal.settleFrom = petal.angle;
        petal.settling = dt / SETTLE_EASE_SECONDS;
      }
    }
    return events;
  }

  /** For screenshots: rest the first `count` petals exactly where they belong. */
  function restFirst(count) {
    for (let index = 0; index < PETALS; index += 1) {
      const petal = petals[index];
      if (index < count) {
        petal.angle = petal.home;
        petal.settled = true;
        petal.settling = 0;
        petal.settleFrom = petal.home;
        petal.glow = 1;
      } else {
        petal.settled = false;
        petal.settling = 0;
        petal.settleFrom = petal.angle;
        petal.glow = 0;
      }
    }
    state.settledCount = count;
    state.selected = Math.min(count, PETALS - 1);
  }

  reset();
  return { state, reset, step, turnSelected, petalNear, selectNext, restFirst };
}
