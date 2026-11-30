// The closing breathing cue: three slow breaths, paced the way a tired body
// breathes on its own. Each breath is in for four seconds, a short hold, out
// for six, a short hold. No numbers, no countdown, no hurry: one circle that
// grows as you breathe in and shrinks as you breathe out, and two words at a
// time. When the third breath ends, the session closes on goodnight.
export const BREATHS_TOTAL = 3;
const IN_SECONDS = 4;
const HOLD_SECONDS = 1;
const OUT_SECONDS = 6;
const CYCLE_SECONDS = IN_SECONDS + HOLD_SECONDS + OUT_SECONDS + HOLD_SECONDS;

export function createBreath() {
  const state = { elapsed: 0, done: false };

  function reset() {
    state.elapsed = 0;
    state.done = false;
  }

  function step(dt) {
    if (state.done) return;
    state.elapsed += dt;
    if (state.elapsed >= BREATHS_TOTAL * CYCLE_SECONDS) {
      state.elapsed = BREATHS_TOTAL * CYCLE_SECONDS;
      state.done = true;
    }
  }

  /** 0 to 1: how full the breath circle is right now, eased so it never jerks. */
  function fullness() {
    const within = state.elapsed % CYCLE_SECONDS;
    if (within < IN_SECONDS) {
      const t = within / IN_SECONDS;
      return 0.35 + 0.65 * (t * t * (3 - 2 * t));
    }
    if (within < IN_SECONDS + HOLD_SECONDS) return 1;
    if (within < IN_SECONDS + HOLD_SECONDS + OUT_SECONDS) {
      const t = (within - IN_SECONDS - HOLD_SECONDS) / OUT_SECONDS;
      return 1 - 0.65 * (t * t * (3 - 2 * t));
    }
    return 0.35;
  }

  function words() {
    const within = state.elapsed % CYCLE_SECONDS;
    if (within < IN_SECONDS) return ['breathe in', 'slowly, through your nose'];
    if (within < IN_SECONDS + HOLD_SECONDS) return ['hold', 'softly'];
    if (within < IN_SECONDS + HOLD_SECONDS + OUT_SECONDS) return ['breathe out', 'long and slow, let it all go'];
    return ['rest', 'let the next breath find you'];
  }

  function breathNumber() {
    return Math.min(BREATHS_TOTAL, Math.floor(state.elapsed / CYCLE_SECONDS) + 1);
  }

  /** For screenshots: hold the cue mid-breath, circle wide, words on screen. */
  function holdMidBreath() {
    state.elapsed = IN_SECONDS * 0.8;
    state.done = false;
  }

  return { state, reset, step, fullness, words, breathNumber, holdMidBreath };
}
