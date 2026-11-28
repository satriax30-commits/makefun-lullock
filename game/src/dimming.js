// SPDX-License-Identifier: MIT
// The dimming: the lantern's light eases down one soft notch for every phase
// that settles, never in a jump. The light is a single number from 1 (fully
// lit) to the floor (near-dark), and the renderer and the hum both read it,
// so the picture and the sound always dim together.

import { LIGHT, PHASE_COUNT } from './config.js';

/** The light the room is heading for, given how many phases are home. */
export function targetLight(settledCount) {
  // Five phases home leaves the light at 0.575 — clearly dimmer than the
  // opening, still readable; eight leaves it at the 0.24 floor, near-dark.
  const dimmed = LIGHT.full - LIGHT.perPhase * settledCount;
  return Math.max(LIGHT.floor, dimmed);
}

/** Create the dimming state: the lantern starts fully lit. */
export function createDimming() {
  return { light: LIGHT.full, target: LIGHT.full };
}

/**
 * Ease the light toward its target for this many settled phases. The ease is
 * deliberately slow — about two seconds a notch — so the room never darkens
 * faster than a tired eye can follow.
 */
export function stepDimming(dimming, settledCount, dt) {
  dimming.target = targetLight(settledCount);
  const gap = dimming.target - dimming.light;
  dimming.light += gap * Math.min(1, LIGHT.ease * dt);
  return dimming.light;
}

/** How dark the night overlay is, from 0 (bright) to 1 (near-dark). */
export function darkness(dimming) {
  return 1 - dimming.light;
}

/** True once the light has nearly reached the floor the last phase brings. */
export function dimmingDone(dimming) {
  return dimming.light <= LIGHT.floor + 0.02;
}
