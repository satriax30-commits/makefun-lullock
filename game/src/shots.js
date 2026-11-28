// SPDX-License-Identifier: MIT
// The screenshot scenes behind ?shot=start|dim|breath. Each one plays the real
// rules forward from a fresh puzzle for a fixed number of steps — turning the
// ring until the wanted phases settle, then easing the light down — so the
// frame is what a real night looks like at that point, and the same seed
// always gives the same frame.

import { BREATH, STEP, TURN } from './config.js';
import { angleGap, stepPuzzle, tileAngle } from './puzzle.js';
import { stepDimming } from './dimming.js';
import { startBreathing, stepBreathing } from './breathing.js';
import { SCREEN_BREATH, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Steps of dimming to run after settling, so the light fully catches up. */
const DIM_STEPS = 600;

/**
 * The ease the stager turns with: the ring's speed is its gap times its ease,
 * and the widest gap is pi, so an ease of 0.3 keeps every crossing under the
 * gentle limit (1 radian a second) however far the ring has to travel.
 */
const SLOW_EASE = 0.3;

/** Turn the ring until `tile` drifts into its cradle and settles. */
function settleTile(puzzle, tile) {
  const twoPi = Math.PI * 2;
  let wanted = tile.home - tile.slotAngle;
  // Pick the equivalent turn nearest the ring's current angle: never spin far.
  while (wanted - puzzle.angle > Math.PI) wanted -= twoPi;
  while (wanted - puzzle.angle < -Math.PI) wanted += twoPi;
  puzzle.targetAngle = wanted;
  // Ease slowly: a phase only settles while the ring drifts gently, and the
  // ring's speed is its gap times its ease — so a small ease keeps every
  // crossing under the gentle limit, however far the ring has to travel.
  for (let i = 0; i < 4000 && !tile.settled; i += 1) {
    stepPuzzle(puzzle, STEP, SLOW_EASE);
  }
  // If easing stopped a hair short, nudge the ring the last little way.
  if (!tile.settled) {
    puzzle.angle = wanted;
    puzzle.targetAngle = wanted;
    stepPuzzle(puzzle, STEP, TURN.ease);
  }
  return tile.settled;
}

/** Settle the first `count` phases, nearest cradle first, then let the light catch up. */
function settleCount(game, count) {
  // Turning to the nearest cradle each time keeps the ring's sweeps short, so
  // a phase almost never drifts through another cradle on the way: the shot
  // settles exactly the phases it means to, no more.
  while (game.puzzle.settledCount < count) {
    let nearest = null;
    let nearestGap = Infinity;
    for (const tile of game.puzzle.tiles) {
      if (tile.settled) continue;
      const gap = angleGap(tile.home - tile.slotAngle, game.puzzle.angle);
      if (gap < nearestGap) {
        nearestGap = gap;
        nearest = tile;
      }
    }
    if (nearest === null) break;
    if (!settleTile(game.puzzle, nearest)) break;
  }
  for (let i = 0; i < DIM_STEPS; i += 1) {
    stepDimming(game.dimming, game.puzzle.settledCount, STEP);
  }
  return game.puzzle.settledCount;
}

/**
 * Set `game` to the named scene (start, dim or breath; any other name is
 * start) and return the screen to draw over it.
 */
export function stageShot(name, game) {
  if (name === 'dim') {
    settleCount(game, 5);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'breath') {
    settleCount(game, 8);
    startBreathing(game.breathing);
    // Walk through the pause and halfway into the first breath in, so the
    // glowing ring is caught mid-grow with the words "Breathe in…" showing.
    const pauseSteps = Math.ceil(BREATH.settlePause / STEP);
    for (let i = 0; i < pauseSteps; i += 1) stepBreathing(game.breathing, STEP);
    const halfInhale = Math.ceil(BREATH.inhale / 2 / STEP);
    for (let i = 0; i < halfInhale; i += 1) stepBreathing(game.breathing, STEP);
    return { screen: SCREEN_BREATH };
  }
  return { screen: SCREEN_TITLE };
}
