// The screenshot scenes behind ?shot=start|dusk|night|breath. Each one stages
// the real session at a different point of the evening, through the same state
// the game itself uses, and holds the dim exactly where the scene needs it so
// the frame is stable: no stars resting and the room still evening-bright,
// three stars resting and the room half dark, five stars resting and the room
// nearly night, then the closing breathing cue with its circle wide. The same
// seed always gives the same frame.
import { SCREEN_BREATH, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * Stage `name` on the live puzzle, dusk and breath, and return the screen to
 * draw over them. Any other name is the start scene.
 */
export function stageShot(name, puzzle, dusk, breath) {
  puzzle.reset();
  breath.reset();
  if (name === 'dusk') {
    puzzle.restFirst(3);
    dusk.hold(0.48);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'night') {
    puzzle.restFirst(5);
    dusk.hold(0.84);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'breath') {
    puzzle.restFirst(6);
    dusk.hold(0.86);
    breath.holdMidBreath();
    return { screen: SCREEN_BREATH };
  }
  dusk.hold(0.10);
  return { screen: SCREEN_TITLE };
}
