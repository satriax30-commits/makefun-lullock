// SPDX-License-Identifier: MIT
// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer
// paints what is there. The night moves between four screens: title, play,
// the breathing cue, and done. A click or a key starts the night; settling
// all eight moons opens the breathing cue; after the third breath out, any
// key or click begins another night.
//
// ?seed=N fixes the night's shuffle. ?shot=start|dim|breath (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { SEED, STEP, TURN } from './config.js';
import { createRandom } from './random.js';
import { createPuzzle, puzzleComplete, stepPuzzle } from './puzzle.js';
import { createDimming, stepDimming } from './dimming.js';
import { createBreathing, startBreathing, stepBreathing, breathingDone } from './breathing.js';
import { createSound, ensureSound, playChime, resumeSound, stepSound } from './sound.js';
import { ACTION_CONFIRM, createInput } from './input.js';
import { createRenderer, SCREEN_BREATH, SCREEN_DONE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : SEED;

const canvas = document.getElementById('game');
const status = document.getElementById('status');

/** One whole night: puzzle, light, breathing and sound, all fresh. */
function createNight() {
  const random = createRandom(seed);
  return {
    puzzle: createPuzzle(random),
    dimming: createDimming(),
    breathing: createBreathing(),
    sound: createSound(),
    time: 0,
  };
}

let night = createNight();
const renderer = createRenderer(canvas);

/** Announce screen changes for screen readers (and anyone reading the page's text). */
function announce(message) {
  status.textContent = message;
}

/** Advance the night by one fixed step: ring, light, hum and breathing. */
function stepNight(dt, direction) {
  const { puzzle, dimming, breathing, sound } = night;
  if (direction !== 0) puzzle.targetAngle += direction * TURN.keys * dt;
  const settled = stepPuzzle(puzzle, dt, TURN.ease);
  for (const tile of settled) playChime(sound);
  stepDimming(dimming, puzzle.settledCount, dt);
  stepSound(sound, dimming.light, dt);
  if (puzzleComplete(puzzle) && breathing.phase === 'waiting') {
    startBreathing(breathing);
    announce('All eight moons are home. Breathe in…');
  }
  stepBreathing(breathing, dt);
  night.time += dt;
}

function runShot(name) {
  const scene = stageShot(name, night);
  let painted = 0;
  function paint() {
    renderer.draw(night, scene.screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, (radians) => {
    night.puzzle.targetAngle += radians;
  });
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  function beginNight() {
    night = createNight();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Lullock. Turn the ring gently; settle each moon into its cradle.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM) {
      ensureSound(night.sound);
      resumeSound(night.sound);
      if (screen === SCREEN_TITLE || screen === SCREEN_DONE) beginNight();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    // The longest frame the loop catches up on is MAX_FRAME: a hidden tab's
    // lost minutes are dropped, never replayed in a rush when it returns.
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    const direction = screen === SCREEN_PLAY ? input.direction() : 0;
    if (screen === SCREEN_TITLE) {
      // The title screen idles: the lantern glows, the stars twinkle, nothing moves.
      night.time += Math.min(accumulator, STEP);
      accumulator = 0;
    } else {
      while (accumulator >= STEP) {
        stepNight(STEP, direction);
        accumulator -= STEP;
        if (breathingDone(night.breathing) && screen !== SCREEN_DONE) {
          screen = SCREEN_DONE;
          announce('Sleep well. Mira\u2019s lantern is dimmed.');
        } else if (night.breathing.phase !== 'waiting' && screen === SCREEN_PLAY) {
          screen = SCREEN_BREATH;
        }
      }
    }
    renderer.draw(night, screen);
  }

  // Leaving the tab quiets a running night rather than letting the hum play unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      accumulator = 0;
      resumeSound(night.sound);
    }
  });

  announce('Lullock. Press Space or click to begin the night.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
