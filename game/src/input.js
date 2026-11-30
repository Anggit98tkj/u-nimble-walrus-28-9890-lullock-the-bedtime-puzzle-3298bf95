// Keyboard and pointer input, kept gentle on purpose. Held arrow keys turn the
// selected petal at the capped turn speed; dragging a petal turns it by the
// angle your pointer travels around the moon, damped so a fast flick can never
// whip a petal around. One-shot presses (begin, begin again, mute) are queued
// as bit flags and taken once by the loop, so a press between two frames is
// never lost and never counted twice.
import { CENTRE_X, CENTRE_Y } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_MUTE = 2;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const MUTE = new Set(['KeyM']);

export function createInput(canvas, puzzle) {
  let left = false;
  let right = false;
  let actions = 0;
  let dragging = false;
  let lastAngle = 0;
  let dragMoved = false;

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    // The canvas letterboxes the 1280x720 field: undo the scale and the
    // centring offset, so a drag turns the petal under your pointer exactly.
    const scale = Math.min(rect.width / 1280, rect.height / 720);
    const offsetX = (rect.width - 1280 * scale) / 2;
    const offsetY = (rect.height - 720 * scale) / 2;
    const x = (event.clientX - rect.left - offsetX) / scale;
    const y = (event.clientY - rect.top - offsetY) / scale;
    return { x, y, angle: Math.atan2(y - CENTRE_Y, x - CENTRE_X) };
  }

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
  });
  window.addEventListener('blur', () => {
    left = false;
    right = false;
    dragging = false;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = pointerAngle(event);
    const near = puzzle.petalNear(point.x, point.y);
    if (near >= 0) {
      puzzle.state.selected = near;
      dragging = true;
      dragMoved = false;
      lastAngle = point.angle;
      canvas.setPointerCapture(event.pointerId);
    } else {
      actions |= ACTION_CONFIRM;
    }
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const point = pointerAngle(event);
    let delta = point.angle - lastAngle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    if (Math.abs(delta) > 0.001) dragMoved = true;
    // Damp the drag so the petal follows your hand at half speed: unhurried.
    puzzle.turnSelected(delta * 0.5, 1 / 60);
    lastAngle = point.angle;
  });
  canvas.addEventListener('pointerup', () => {
    dragging = false;
  });
  canvas.addEventListener('pointercancel', () => {
    dragging = false;
  });

  return {
    /** -1 for left, 1 for right, 0 for neither or both. */
    direction() {
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    dragging: () => dragging,
    dragMoved: () => dragMoved,
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
