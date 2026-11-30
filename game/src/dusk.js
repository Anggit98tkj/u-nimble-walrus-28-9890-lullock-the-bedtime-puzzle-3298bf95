// The dimming and the quieting: one slow curve both follow, so light and sound
// always fall together and never jump. The target dim grows with the stars that
// have come to rest; the actual dim eases toward it a little at a time, a few
// percent a second, so the room darkens the way evening does. The sound level
// is the same curve read backwards: as the light falls, the hum softens with it.
import { PETALS } from './config.js';

/** Where the dim starts (a soft evening) and where it ends (near night). */
const DIM_START = 0.10;
const DIM_END = 0.86;
/** How fast the dim is allowed to move, per second: slow enough to never notice. */
const DIM_RATE = 0.045;
/** The quietest the hum ever gets: a whisper, never silence, never a cut. */
const QUIET_FLOOR = 0.08;

export function createDusk() {
  const state = { dim: DIM_START, target: DIM_START };

  function targetFor(settledCount, elapsedSeconds) {
    // The stars do most of the dimming; lingering a while deepens it a touch
    // more, the way a room darkens when you sit in it quietly.
    const lingering = Math.min(0.06, elapsedSeconds * 0.0004);
    return DIM_START + (DIM_END - DIM_START) * (settledCount / PETALS) + lingering;
  }

  function step(dt, settledCount, elapsedSeconds) {
    state.target = targetFor(settledCount, elapsedSeconds || 0);
    const gap = state.target - state.dim;
    const move = Math.max(-DIM_RATE * dt, Math.min(DIM_RATE * dt, gap));
    state.dim += move;
  }

  /** The sound level for this dim: full at evening, a whisper at night. */
  function soundLevel() {
    return 1 - (1 - QUIET_FLOOR) * (state.dim - DIM_START) / (DIM_END - DIM_START);
  }

  /** For screenshots: hold the dim exactly where a scene needs it. */
  function hold(dim) {
    state.dim = dim;
    state.target = dim;
  }

  return { state, step, soundLevel, hold };
}
