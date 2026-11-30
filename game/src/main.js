// Boot and the one loop: input is read every frame, the puzzle and the dusk
// advance in fixed 1/60 s steps, and the renderer paints what is there. The
// session moves through four screens, always in this order and never backwards
// in a hurry: title, play, breathing, goodnight. There is no score, no timer,
// no fail state and no fast action anywhere in the loop.
//
// ?seed=N fixes the night sky. ?shot=start|dusk|night|breath (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BREATH_DELAY_SECONDS, STEP, TURN_SPEED } from './config.js';
import { createRandom } from './random.js';
import { createPuzzle, EVENT_ALL_RESTING, EVENT_SETTLED } from './puzzle.js';
import { createDusk } from './dusk.js';
import { createBreath } from './breath.js';
import { createSound } from './sound.js';
import { ACTION_CONFIRM, ACTION_MUTE, createInput } from './input.js';
import { createRenderer, SCREEN_BREATH, SCREEN_GOODNIGHT, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const random = createRandom(seed);
const puzzle = createPuzzle(createRandom(seed + 1));
const dusk = createDusk();
const breath = createBreath();
const sound = createSound();
const renderer = createRenderer(canvas, random);

function runShot(name) {
  const scene = stageShot(name, puzzle, dusk, breath);
  let painted = 0;
  function paint() {
    renderer.draw(puzzle, dusk, breath, scene.screen, 12, false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, puzzle);
  let screen = SCREEN_TITLE;
  let breathDelay = 0;
  let time = 0;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function beginSession() {
    puzzle.reset();
    dusk.hold(0.10);
    breath.reset();
    breathDelay = 0;
    screen = SCREEN_PLAY;
    sound.ensure();
    announce('Playing. Turn a star gently into its outline.');
  }

  function openBreath() {
    screen = SCREEN_BREATH;
    breath.reset();
    announce('All six stars are resting. Three slow breaths now.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = sound.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE || screen === SCREEN_GOODNIGHT) beginSession();
    }
  }

  function step() {
    time += STEP;
    if (screen !== SCREEN_PLAY) return;
    const direction = input.direction();
    if (direction !== 0) puzzle.turnSelected(direction * TURN_SPEED * STEP, STEP);
    const events = puzzle.step(STEP);
    if (events & EVENT_SETTLED) {
      sound.chime(puzzle.state.settledCount - 1);
      announce(`${puzzle.state.settledCount} of six stars resting.`);
    }
    dusk.step(STEP, puzzle.state.settledCount, puzzle.state.elapsed);
    sound.setLevel(dusk.soundLevel());
    if (events & EVENT_ALL_RESTING) breathDelay = BREATH_DELAY_SECONDS;
    if (breathDelay > 0) {
      breathDelay -= STEP;
      if (breathDelay <= 0) openBreath();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP) {
        step();
        accumulator -= STEP;
      }
    } else if (screen === SCREEN_BREATH) {
      while (accumulator >= STEP) {
        breath.step(STEP);
        accumulator -= STEP;
        time += STEP;
      }
      if (breath.state.done) {
        screen = SCREEN_GOODNIGHT;
        announce('Goodnight. The stars are resting, and so are you.');
      }
    } else {
      accumulator = 0;
      time += 1 / 60;
    }
    renderer.draw(puzzle, dusk, breath, screen, time, sound.isMuted());
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sound.setLevel(dusk.soundLevel());
  });

  announce('Lullock. Press Space or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
