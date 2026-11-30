// Drawing only: the night sky and the moon dial in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred. The sky is a gradient that
// deepens with the dim, the stars brighten as the room darkens, the moon glows
// softly at the centre, and six petals turn on their ring: each one a soft
// teardrop with a star at its tip, each faint outline waiting at home. Nothing
// flashes, nothing is high contrast; the palette stays low and warm all the way
// from evening to night, and the words on screen are always the calmest thing.
import { CENTRE_X, CENTRE_Y, FIELD, FONT, FONT_SOFT, MOON_RADIUS, PALETTE, PETALS, REST_WORDS, RING_RADIUS } from './config.js';
import { BREATHS_TOTAL } from './breath.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATH = 'breath';
export const SCREEN_GOODNIGHT = 'goodnight';

const CENTRE = { x: CENTRE_X, y: CENTRE_Y };

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hexToRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

function mixHex(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return `rgb(${Math.round(lerp(ca[0], cb[0], t))}, ${Math.round(lerp(ca[1], cb[1], t))}, ${Math.round(lerp(ca[2], cb[2], t))})`;
}

function drawStar(context, x, y, radius, color) {
  context.fillStyle = color;
  context.beginPath();
  for (let point = 0; point < 10; point += 1) {
    const angle = (point / 10) * Math.PI * 2 - Math.PI / 2;
    const r = point % 2 === 0 ? radius : radius * 0.45;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (point === 0) context.moveTo(px, py);
    else context.lineTo(px, py);
  }
  context.closePath();
  context.fill();
}

export function createRenderer(canvas, random) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  // One fixed night sky: eighty stars and a dozen fireflies, placed once.
  const stars = [];
  for (let index = 0; index < 80; index += 1) {
    stars.push({ x: random() * FIELD.width, y: random() * FIELD.height, r: 0.8 + random() * 1.8, phase: random() * Math.PI * 2, speed: 0.2 + random() * 0.4 });
  }
  const fireflies = [];
  for (let index = 0; index < 12; index += 1) {
    fireflies.push({ x: random() * FIELD.width, y: random() * FIELD.height, phase: random() * Math.PI * 2, speed: 0.05 + random() * 0.08, drift: 8 + random() * 16 });
  }

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, font) {
    const key = `${size}:${font}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function drawSky(dim, time) {
    const gradient = context.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, mixHex(PALETTE.skyTop, PALETTE.skyTopDim, dim));
    gradient.addColorStop(1, mixHex(PALETTE.skyBottom, PALETTE.skyBottomDim, dim));
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    for (const star of stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(time * star.speed + star.phase);
      const alpha = (0.25 + 0.65 * dim) * twinkle;
      context.globalAlpha = alpha;
      context.fillStyle = PALETTE.star;
      context.beginPath();
      context.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function drawMoon(dim, time) {
    const glow = context.createRadialGradient(CENTRE.x, CENTRE.y, MOON_RADIUS * 0.4, CENTRE.x, CENTRE.y, MOON_RADIUS * 2.1);
    glow.addColorStop(0, `rgba(232, 217, 168, ${0.28 - dim * 0.12})`);
    glow.addColorStop(1, 'rgba(232, 217, 168, 0)');
    context.fillStyle = glow;
    context.beginPath();
    context.arc(CENTRE.x, CENTRE.y, MOON_RADIUS * 2.1, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.moon;
    context.beginPath();
    context.arc(CENTRE.x, CENTRE.y, MOON_RADIUS, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = 'rgba(190, 170, 130, 0.35)';
    context.beginPath();
    context.arc(CENTRE.x - 28, CENTRE.y - 18, 16, 0, Math.PI * 2);
    context.arc(CENTRE.x + 22, CENTRE.y + 26, 11, 0, Math.PI * 2);
    context.arc(CENTRE.x + 34, CENTRE.y - 30, 8, 0, Math.PI * 2);
    context.fill();
    // The moon's face: two closed eyes and a small smile, asleep already.
    context.strokeStyle = 'rgba(120, 100, 70, 0.55)';
    context.lineWidth = 3;
    context.lineCap = 'round';
    for (const eyeX of [CENTRE.x - 32, CENTRE.x + 32]) {
      context.beginPath();
      context.arc(eyeX, CENTRE.y - 6, 11, Math.PI * 0.15, Math.PI * 0.85);
      context.stroke();
    }
    context.beginPath();
    context.arc(CENTRE.x, CENTRE.y + 26, 14, Math.PI * 0.2, Math.PI * 0.8);
    context.stroke();
  }

  function petalPoint(angle, radius) {
    return { x: CENTRE.x + Math.cos(angle) * radius, y: CENTRE.y + Math.sin(angle) * radius };
  }

  function drawPetal(petal, dim, time, selected) {
    const tip = petalPoint(petal.angle, RING_RADIUS);
    const base = petalPoint(petal.angle, MOON_RADIUS + 14);
    const side = petal.angle + Math.PI / 2;
    const halfWidth = 34;
    const left = { x: base.x + Math.cos(side) * halfWidth, y: base.y + Math.sin(side) * halfWidth };
    const right = { x: base.x - Math.cos(side) * halfWidth, y: base.y - Math.sin(side) * halfWidth };
    const settled = petal.settled;
    const glow = petal.glow + (petal.settling > 0 ? petal.settling * 0.6 : 0);
    // A resting petal warms from lavender to gold as its glow grows in.
    context.fillStyle = settled
      ? mixHex(PALETTE.petal, PALETTE.petalSettled, Math.min(1, glow))
      : PALETTE.petal;
    context.globalAlpha = settled ? 0.95 : 0.55 + 0.1 * Math.sin(time * 0.6 + petal.home);
    context.beginPath();
    context.moveTo(tip.x, tip.y);
    context.quadraticCurveTo(left.x, left.y, base.x, base.y);
    context.quadraticCurveTo(right.x, right.y, tip.x, tip.y);
    context.closePath();
    context.fill();
    context.globalAlpha = 1;
    if (selected && !settled) {
      context.strokeStyle = 'rgba(239, 233, 216, 0.8)';
      context.lineWidth = 2;
      context.beginPath();
      context.arc(tip.x, tip.y, 26, 0, Math.PI * 2);
      context.stroke();
    }
    const starRadius = settled ? 15 : 11;
    const starColor = settled ? PALETTE.star : 'rgba(255, 246, 216, 0.9)';
    if (settled) {
      const halo = context.createRadialGradient(tip.x, tip.y, 2, tip.x, tip.y, 44);
      halo.addColorStop(0, 'rgba(242, 217, 140, 0.5)');
      halo.addColorStop(1, 'rgba(242, 217, 140, 0)');
      context.fillStyle = halo;
      context.beginPath();
      context.arc(tip.x, tip.y, 44, 0, Math.PI * 2);
      context.fill();
    }
    drawStar(context, tip.x, tip.y, starRadius, starColor);
  }

  function drawOutlines(puzzle) {
    for (const petal of puzzle.state.petals) {
      if (petal.settled) continue;
      const tip = petalPoint(petal.home, RING_RADIUS);
      context.strokeStyle = 'rgba(141, 148, 184, 0.65)';
      context.setLineDash([6, 8]);
      context.lineWidth = 2;
      context.beginPath();
      context.arc(tip.x, tip.y, 20, 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);
      drawStar(context, tip.x, tip.y, 8, 'rgba(141, 148, 184, 0.5)');
    }
  }

  function drawFireflies(dim, time) {
    for (const fly of fireflies) {
      const x = fly.x + Math.sin(time * fly.speed + fly.phase) * fly.drift;
      const y = fly.y + Math.cos(time * fly.speed * 0.8 + fly.phase) * fly.drift * 0.6;
      const alpha = (0.25 + 0.5 * dim) * (0.5 + 0.5 * Math.sin(time * 0.9 + fly.phase * 2));
      context.globalAlpha = Math.max(0, alpha);
      context.fillStyle = PALETTE.firefly;
      context.beginPath();
      context.arc(x, y, 3.2, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function drawDimVeil(dim) {
    context.fillStyle = `rgba(6, 8, 20, ${dim * 0.55})`;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function drawHeader(dim, muted) {
    text('Lullock', 48, 62, 34, PALETTE.text, 'left', FONT);
    text('a bedtime puzzle', 48, 92, 17, PALETTE.muted, 'left', FONT_SOFT);
    const right = muted ? 'sound off · press M' : 'sound on · press M';
    text(right, FIELD.width - 48, 62, 16, PALETTE.muted, 'right', FONT_SOFT);
    // The dimming, shown as a small moon that slowly fills: no numbers, no bar.
    const cx = FIELD.width - 72;
    const cy = 108;
    context.strokeStyle = 'rgba(239, 233, 216, 0.5)';
    context.lineWidth = 2;
    context.beginPath();
    context.arc(cx, cy, 13, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = 'rgba(239, 233, 216, 0.75)';
    context.beginPath();
    context.moveTo(cx, cy);
    context.arc(cx, cy, 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * dim);
    context.closePath();
    context.fill();
    text('the room darkens', cx - 26, cy + 5, 15, PALETTE.muted, 'right', FONT_SOFT);
  }

  function drawFooter(line, subline) {
    text(line, FIELD.width / 2, FIELD.height - 52, 22, PALETTE.text, 'center', FONT);
    if (subline) text(subline, FIELD.width / 2, FIELD.height - 24, 16, PALETTE.muted, 'center', FONT_SOFT);
  }

  function drawTitlePanel() {
    // A heavy veil here: the words must sit on quiet dark, with the moon and
    // the petals only faintly behind them, never fighting the text.
    context.fillStyle = 'rgba(10, 13, 28, 0.85)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    text('Lullock', FIELD.width / 2, 190, 72, PALETTE.text, 'center', FONT);
    text('the bedtime puzzle that dims you to sleep', FIELD.width / 2, 232, 22, PALETTE.muted, 'center', FONT_SOFT);
    text('Turn each star gently into its faint outline.', FIELD.width / 2, 300, 20, PALETTE.text, 'center', FONT);
    text('As the stars rest, the room darkens and the hum softens.', FIELD.width / 2, 330, 20, PALETTE.text, 'center', FONT);
    text('Then three slow breaths, and goodnight.', FIELD.width / 2, 360, 20, PALETTE.text, 'center', FONT);
    text('drag a star · or click one, then turn it with ← →', FIELD.width / 2, 428, 17, PALETTE.muted, 'center', FONT_SOFT);
    text('no score · no timer · nothing to win · nothing to lose', FIELD.width / 2, 458, 17, PALETTE.muted, 'center', FONT_SOFT);
    text('press Space or click anywhere to begin', FIELD.width / 2, 540, 22, PALETTE.breath, 'center', FONT);
  }

  function drawBreath(breath, dim) {
    context.fillStyle = 'rgba(8, 10, 24, 0.72)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    const fullness = breath.fullness();
    const radius = 60 + fullness * 110;
    const halo = context.createRadialGradient(CENTRE.x, CENTRE.y, radius * 0.4, CENTRE.x, CENTRE.y, radius * 1.5);
    halo.addColorStop(0, `rgba(216, 201, 163, ${0.22 + fullness * 0.12})`);
    halo.addColorStop(1, 'rgba(216, 201, 163, 0)');
    context.fillStyle = halo;
    context.beginPath();
    context.arc(CENTRE.x, CENTRE.y, radius * 1.5, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = 'rgba(216, 201, 163, 0.85)';
    context.lineWidth = 2.5;
    context.beginPath();
    context.arc(CENTRE.x, CENTRE.y, radius, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = 'rgba(216, 201, 163, 0.12)';
    context.beginPath();
    context.arc(CENTRE.x, CENTRE.y, radius, 0, Math.PI * 2);
    context.fill();
    const [main, sub] = breath.words();
    // The words sit above the circle, clear of its rim even at full breath.
    text(main, FIELD.width / 2, 118, 46, PALETTE.text, 'center', FONT);
    text(sub, FIELD.width / 2, 152, 19, PALETTE.muted, 'center', FONT_SOFT);
    text(`breath ${breath.breathNumber()} of ${BREATHS_TOTAL}`, FIELD.width / 2, FIELD.height - 64, 17, PALETTE.muted, 'center', FONT_SOFT);
    text('follow the circle · in as it grows, out as it shrinks', FIELD.width / 2, FIELD.height - 34, 16, PALETTE.muted, 'center', FONT_SOFT);
  }

  function drawGoodnight() {
    context.fillStyle = 'rgba(6, 8, 20, 0.82)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    drawStar(context, CENTRE.x, 190, 26, PALETTE.star);
    text('goodnight', FIELD.width / 2, 300, 64, PALETTE.text, 'center', FONT);
    text('the stars are resting, and so are you', FIELD.width / 2, 344, 21, PALETTE.muted, 'center', FONT_SOFT);
    text('sleep well', FIELD.width / 2, 380, 21, PALETTE.muted, 'center', FONT_SOFT);
    text('press Space or click to begin again, whenever you like', FIELD.width / 2, 520, 19, PALETTE.breath, 'center', FONT);
  }

  /** Paint one frame of the session. */
  function draw(puzzle, dusk, breath, screen, time, muted) {
    const dim = dusk.state.dim;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawSky(dim, time);
    if (screen === SCREEN_BREATH) {
      drawBreath(breath, dim);
      return;
    }
    if (screen === SCREEN_GOODNIGHT) {
      drawGoodnight();
      return;
    }
    drawMoon(dim, time);
    drawOutlines(puzzle);
    for (let index = 0; index < PETALS; index += 1) {
      drawPetal(puzzle.state.petals[index], dim, time, screen === SCREEN_PLAY && index === puzzle.state.selected);
    }
    drawFireflies(dim, time);
    drawDimVeil(dim);
    drawHeader(dim, muted);
    if (screen === SCREEN_TITLE) {
      drawTitlePanel();
    } else {
      const count = puzzle.state.settledCount;
      const line = count === 0
        ? 'turn a star gently into its outline'
        : count < PETALS
          ? `${REST_WORDS[count - 1]} · the room grows darker`
          : 'all six stars resting · the room is nearly night';
      drawFooter(line, 'drag a star, or click one and turn it with ← → · M for sound');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
