// SPDX-License-Identifier: MIT
// The puzzle itself: one slow ring of eight moon-phase tiles around the lantern.
// Each phase has a cradle fixed to the night sky; the player turns the ring
// gently until a phase drifts home, and it settles with a soft click. There is
// no score, no timer and no fail state — settling is the whole game, and the
// ring never punishes a wrong turn: a phase simply waits for its cradle.

import { LANTERN, PHASES, PHASE_COUNT, RING, SETTLE_TOLERANCE, TURN } from './config.js';
import { shuffle } from './random.js';

/** The smallest absolute angle between two angles, in radians. */
export function angleGap(a, b) {
  let gap = (a - b) % (Math.PI * 2);
  if (gap > Math.PI) gap -= Math.PI * 2;
  if (gap < -Math.PI) gap += Math.PI * 2;
  return Math.abs(gap);
}

/**
 * Create the puzzle for a seed. The cradles sit evenly around the ring; the
 * phases are shuffled onto them, so each phase settles at a different turn of
 * the ring and the player finds them one by one, never all at once.
 */
export function createPuzzle(random) {
  const order = shuffle(PHASES.map((name, index) => index), random);
  const tiles = order.map((phaseIndex, slot) => {
    const home = (slot / PHASE_COUNT) * Math.PI * 2 - Math.PI / 2;
    return {
      phase: PHASES[phaseIndex],
      phaseIndex,
      /** Where the tile sits on the ring, before the ring turns. */
      slotAngle: (phaseIndex / PHASE_COUNT) * Math.PI * 2 - Math.PI / 2,
      /** The fixed cradle angle this phase belongs to. */
      home,
      settled: false,
      /** Seconds since this tile settled, for its soft glow fade. */
      glow: 0,
    };
  });
  return {
    tiles,
    /** The ring's current turn, in radians. */
    angle: 0,
    /** The turn the ring is easing toward. */
    targetAngle: 0,
    settledCount: 0,
  };
}

/** Where a tile is drawn right now: its slot angle plus the ring's turn. */
export function tileAngle(puzzle, tile) {
  return tile.slotAngle + puzzle.angle;
}

/** The tile's centre on the canvas, from its current angle. */
export function tilePosition(tile, angle) {
  return {
    x: LANTERN.x + Math.cos(angle) * RING.radius,
    y: LANTERN.y + Math.sin(angle) * RING.radius,
  };
}

/**
 * Ease the ring toward its target and settle any phase that has drifted into
 * its cradle. A phase only settles when the ring is drifting gently as it
 * crosses — whip the ring round and the moons slip past their cradles, and
 * the player must turn back slowly to catch them. Returns the phases that
 * settled on this step, if any.
 */
export function stepPuzzle(puzzle, dt, ease) {
  const settled = [];
  const before = puzzle.angle;
  const gap = puzzle.targetAngle - puzzle.angle;
  puzzle.angle += gap * Math.min(1, ease * dt);
  // How fast the ring actually turned this step, in radians per second.
  const speed = Math.abs(puzzle.angle - before) / dt;
  const gentle = speed <= TURN.gentle;
  for (const tile of puzzle.tiles) {
    if (tile.settled) {
      tile.glow = Math.min(1, tile.glow + dt * 0.8);
      continue;
    }
    if (gentle && angleGap(tileAngle(puzzle, tile), tile.home) <= SETTLE_TOLERANCE) {
      tile.settled = true;
      tile.glow = 0.001;
      puzzle.settledCount += 1;
      settled.push(tile);
    }
  }
  return settled;
}

/** True once every phase has found its cradle and the puzzle is done. */
export function puzzleComplete(puzzle) {
  return puzzle.settledCount >= PHASE_COUNT;
}
