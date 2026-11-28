// SPDX-License-Identifier: MIT
// Drawing only: the puzzle's state in, pixels out. The 1280x720 playfield is
// scaled to fit the window and centred, the margin filled with the backdrop
// colour. Everything is drawn in code — stars, the lantern, the moon-phase
// tiles, the breathing ring — no images anywhere. The dimming is one dark
// overlay whose depth follows the lantern's light, so the picture and the
// sound always darken together, and the words are painted after it, so they
// stay readable as the room goes dark.

import { FONT, FONT_UI, LANTERN, PALETTE, PHASE_COUNT, RING, STORY } from './config.js';
import { createRandom } from './random.js';
import { tileAngle, tilePosition } from './puzzle.js';
import { breathingWords } from './breathing.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATH = 'breath';
export const SCREEN_DONE = 'done';

const FIELD = { width: 1280, height: 720 };
const STAR_COUNT = 90;

/** How much of the moon is lit, and on which side, for each of the eight phases. */
const MOON_LIT = [0, 0.28, 0.5, 0.78, 1, 0.78, 0.5, 0.28];
const MOON_WAXING = [true, true, true, true, true, false, false, false];

/** Number words, so the progress line reads like a lullaby, not a score. */
const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];

/** The moon phases' names, for the small caption under the tile nearest the top. */
function phaseCaption(tile) {
  return tile.phase;
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const stars = [];
  const starRandom = createRandom(7);
  for (let i = 0; i < STAR_COUNT; i += 1) {
    stars.push({
      x: starRandom() * FIELD.width,
      y: starRandom() * FIELD.height * 0.9,
      r: 0.6 + starRandom() * 1.4,
      twinkle: starRandom() * Math.PI * 2,
    });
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

  /** One moon phase, drawn as a disc with a lit slice: waxing lights the right side. */
  function drawMoon(x, y, radius, phaseIndex, light) {
    const lit = MOON_LIT[phaseIndex];
    const waxing = MOON_WAXING[phaseIndex];
    context.save();
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = '#232a47';
    context.fill();
    context.clip();
    if (lit > 0) {
      context.fillStyle = '#e8d9ae';
      context.globalAlpha = 0.35 + 0.65 * light;
      const edge = waxing ? x + radius - 2 * radius * lit : x - radius + 2 * radius * (1 - lit);
      if (waxing) context.fillRect(edge, y - radius, x + radius - edge, radius * 2);
      else context.fillRect(x - radius, y - radius, edge - (x - radius), radius * 2);
      // Carve the crescent back out of the lit side for the two crescent phases.
      if (lit > 0 && lit < 0.5) {
        context.globalAlpha = 1;
        context.fillStyle = '#232a47';
        context.beginPath();
        const carveX = waxing ? x + radius * 0.55 : x - radius * 0.55;
        context.arc(carveX, y, radius * 0.95, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.restore();
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.strokeStyle = 'rgba(233, 226, 207, 0.35)';
    context.lineWidth = 1.5;
    context.stroke();
  }

  function drawStars(light, time) {
    for (const star of stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(time * 0.5 + star.twinkle);
      context.globalAlpha = (0.25 + 0.55 * light) * twinkle;
      context.fillStyle = PALETTE.star;
      context.beginPath();
      context.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function drawLantern(light) {
    const { x, y, radius } = LANTERN;
    const glowRadius = radius * (2.1 + 0.9 * light);
    const glow = context.createRadialGradient(x, y, radius * 0.3, x, y, glowRadius);
    glow.addColorStop(0, `rgba(232, 185, 106, ${0.5 * light + 0.08})`);
    glow.addColorStop(1, 'rgba(232, 185, 106, 0)');
    context.fillStyle = glow;
    context.beginPath();
    context.arc(x, y, glowRadius, 0, Math.PI * 2);
    context.fill();
    // The lantern body: a warm rounded lamp with a little cap and a flame.
    context.fillStyle = '#3a2f22';
    context.beginPath();
    context.roundRect(x - radius * 0.62, y - radius * 0.72, radius * 1.24, radius * 1.44, 18);
    context.fill();
    context.fillStyle = `rgba(242, 205, 120, ${0.25 + 0.75 * light})`;
    context.beginPath();
    context.roundRect(x - radius * 0.45, y - radius * 0.52, radius * 0.9, radius * 1.04, 12);
    context.fill();
    context.fillStyle = '#e8b96a';
    context.beginPath();
    context.ellipse(x, y + radius * 0.05, radius * 0.16, radius * 0.3, 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#3a2f22';
    context.lineWidth = 5;
    context.beginPath();
    context.arc(x, y - radius * 0.72, radius * 0.3, Math.PI, 0);
    context.stroke();
  }

  function drawRing(puzzle, light) {
    context.strokeStyle = `rgba(154, 161, 184, ${0.25 + 0.35 * light})`;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(LANTERN.x, LANTERN.y, RING.radius, 0, Math.PI * 2);
    context.stroke();
    // The cradles: small warm notches fixed to the night sky, one per phase.
    for (const tile of puzzle.tiles) {
      const cx = LANTERN.x + Math.cos(tile.home) * RING.radius;
      const cy = LANTERN.y + Math.sin(tile.home) * RING.radius;
      context.strokeStyle = tile.settled ? PALETTE.settled : PALETTE.cradle;
      context.globalAlpha = tile.settled ? 0.95 : 0.6;
      context.lineWidth = tile.settled ? 3 : 2;
      context.beginPath();
      context.arc(cx, cy, RING.tileRadius + 7, 0, Math.PI * 2);
      context.stroke();
    }
    context.globalAlpha = 1;
    for (const tile of puzzle.tiles) {
      const angle = tile.settled ? tile.home : tileAngle(puzzle, tile);
      const pos = tilePosition(tile, angle);
      const settledGlow = tile.settled ? 0.5 + 0.5 * Math.min(1, tile.glow) : 0;
      if (tile.settled) {
        const glow = context.createRadialGradient(pos.x, pos.y, 10, pos.x, pos.y, RING.tileRadius + 26);
        glow.addColorStop(0, `rgba(232, 201, 138, ${0.4 * settledGlow})`);
        glow.addColorStop(1, 'rgba(232, 201, 138, 0)');
        context.fillStyle = glow;
        context.beginPath();
        context.arc(pos.x, pos.y, RING.tileRadius + 26, 0, Math.PI * 2);
        context.fill();
      }
      context.fillStyle = PALETTE.tile;
      context.beginPath();
      context.arc(pos.x, pos.y, RING.tileRadius, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = tile.settled ? PALETTE.settled : PALETTE.tileEdge;
      context.lineWidth = tile.settled ? 3 : 2;
      context.stroke();
      drawMoon(pos.x, pos.y, RING.tileRadius - 12, tile.phaseIndex, light);
    }
  }

  function drawBreathingRing(breathing, light) {
    if (breathing.phase === 'waiting') return;
    const min = 70;
    const max = 190;
    const radius = min + (max - min) * breathing.size;
    const alpha = breathing.phase === 'done' ? 0.25 : 0.35 + 0.45 * breathing.size;
    context.strokeStyle = `rgba(232, 185, 106, ${alpha})`;
    context.lineWidth = 4;
    context.beginPath();
    context.arc(LANTERN.x, LANTERN.y, radius, 0, Math.PI * 2);
    context.stroke();
    context.strokeStyle = 'rgba(233, 226, 207, 0.25)';
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(LANTERN.x, LANTERN.y, max, 0, Math.PI * 2);
    context.stroke();
  }

  /** Paint one frame: night sky, lantern, ring, then the dimming, then the words. */
  function draw(state, screen) {
    const { puzzle, dimming, breathing, time } = state;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdropDeep;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    const sky = context.createLinearGradient(0, 0, 0, FIELD.height);
    sky.addColorStop(0, PALETTE.backdrop);
    sky.addColorStop(1, PALETTE.backdropDeep);
    context.fillStyle = sky;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    drawStars(dimming.light, time);
    drawLantern(dimming.light);
    drawRing(puzzle, dimming.light);
    if (screen === SCREEN_BREATH || screen === SCREEN_DONE) drawBreathingRing(breathing, dimming.light);
    // The dimming: one dark veil over the scene, never over the words.
    const dark = 1 - dimming.light;
    if (dark > 0.01) {
      context.fillStyle = `rgba(8, 10, 24, ${dark * 0.72})`;
      context.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    const settled = puzzle.settledCount;
    // Title block sits high so the subtitle always clears the ring's top tile:
    // subtitle baseline y=88 (glyphs end ~y=88), the highest a cradle ever
    // reaches is y=101 and a tile y=108, at any ring rotation.
    text('Lullock', FIELD.width / 2, 56, 44, PALETTE.text, 'center', FONT);
    text('the bedtime puzzle that dims you to sleep', FIELD.width / 2, 88, 19, PALETTE.muted, 'center', FONT_UI);
    if (screen === SCREEN_TITLE) {
      text(STORY, FIELD.width / 2, 672, 18, PALETTE.muted, 'center', FONT_UI);
      text('Drag, or use ← → — turn slowly, so each moon settles gently home', FIELD.width / 2, 700, 18, PALETTE.text, 'center', FONT_UI);
    } else if (screen === SCREEN_PLAY) {
      const words = settled === 0
        ? 'Turn the ring gently…'
        : settled === PHASE_COUNT
          ? 'All eight moons are home.'
          : `${NUMBER_WORDS[settled]} ${settled === 1 ? 'moon' : 'moons'} home — the lantern dims a little more`;
      text(words, FIELD.width / 2, 672, 20, PALETTE.text, 'center', FONT_UI);
      const nearest = puzzle.tiles.filter((t) => !t.settled).sort((a, b) => {
        const gapA = Math.abs(((tileAngle(puzzle, a) - a.home + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
        const gapB = Math.abs(((tileAngle(puzzle, b) - b.home + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
        return gapA - gapB;
      })[0];
      if (nearest) text(`Nearest the cradle: ${phaseCaption(nearest)}`, FIELD.width / 2, 700, 16, PALETTE.muted, 'center', FONT_UI);
    } else {
      text(breathingWords(breathing), FIELD.width / 2, 672, 22, PALETTE.text, 'center', FONT_UI);
      if (screen === SCREEN_DONE) text('Press any key or click to begin another night', FIELD.width / 2, 700, 16, PALETTE.muted, 'center', FONT_UI);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
