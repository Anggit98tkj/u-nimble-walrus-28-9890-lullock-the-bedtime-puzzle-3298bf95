// Lullock tuning: every number and colour in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size. Nothing here rushes: the fastest thing in the game
// is a petal turning at half a radian a second, and the dimming eases slower still.

export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;
/** The moon sits at the centre of the playfield; the ring turns around it. */
export const CENTRE_X = 640;
export const CENTRE_Y = 350;

/** Six star petals around the moon, one slow puzzle, one session. */
export const PETALS = 6;
/** Radius of the ring the petals travel on, and of the moon at its centre. */
export const RING_RADIUS = 218;
export const MOON_RADIUS = 92;
/** How close a petal must drift to its outline before it softly settles. */
export const SETTLE_TOLERANCE = 0.11;
/** The gentlest turn: the fastest a petal is ever allowed to move, radians a second. */
export const TURN_SPEED = 0.5;
/** Seconds a settling petal takes to ease into its outline. */
export const SETTLE_EASE_SECONDS = 1.4;
/** Seconds of stillness after the last star rests before the breathing cue opens. */
export const BREATH_DELAY_SECONDS = 3.0;

export const PALETTE = {
  backdrop: '#141a2e',
  skyTop: '#2b3355',
  skyTopDim: '#0b0e1d',
  skyBottom: '#4a4a6e',
  skyBottomDim: '#12162a',
  moon: '#f4e9c8',
  moonGlow: '#e8d9a8',
  petal: '#c9b8e8',
  petalSettled: '#f2d98c',
  outline: '#8d94b8',
  star: '#fff6d8',
  text: '#efe9d8',
  muted: '#a9aec9',
  breath: '#d8c9a3',
  firefly: '#ffe9a8',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_SOFT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** The words the session speaks, in order, as stars come to rest. */
export const REST_WORDS = [
  'one star resting',
  'two stars resting',
  'three stars resting',
  'four stars resting',
  'five stars resting',
  'all six stars resting',
];
