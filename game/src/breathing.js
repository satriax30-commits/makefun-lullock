// SPDX-License-Identifier: MIT
// The breathing cue that closes the session: after the last phase settles and
// a short pause in the near-dark, a glowing ring grows for a 4-second breath
// in and shrinks for a 6-second breath out, three times, then wishes the
// player good night. No timer is shown and nothing can be failed — the cue
// is a pace to follow, not a test.

import { BREATH } from './config.js';

/** Create the breathing state: waiting for the puzzle to finish first. */
export function createBreathing() {
  return {
    /** 'waiting' | 'pause' | 'inhale' | 'exhale' | 'done' */
    phase: 'waiting',
    /** Seconds spent in the current phase. */
    time: 0,
    /** Breaths fully finished. */
    breaths: 0,
    /** 0 at the smallest ring, 1 at the largest. */
    size: 0,
  };
}

/** Begin the closing pause once the puzzle is complete. */
export function startBreathing(breathing) {
  if (breathing.phase === 'waiting') {
    breathing.phase = 'pause';
    breathing.time = 0;
  }
}

/**
 * Advance the breathing cue by `dt` seconds. The ring grows smoothly through
 * each inhale and shrinks through each exhale; after the third breath out,
 * the cue is done and the lantern rests. The whole cue lasts about 32 seconds:
 * a 2.2-second pause, then three breaths of 4 seconds in and 6 seconds out.
 */
export function stepBreathing(breathing, dt) {
  if (breathing.phase === 'waiting' || breathing.phase === 'done') return;
  breathing.time += dt;
  if (breathing.phase === 'pause') {
    breathing.size = 0;
    if (breathing.time >= BREATH.settlePause) {
      breathing.phase = 'inhale';
      breathing.time = 0;
    }
    return;
  }
  if (breathing.phase === 'inhale') {
    const t = Math.min(1, breathing.time / BREATH.inhale);
    breathing.size = t * t * (3 - 2 * t);
    if (breathing.time >= BREATH.inhale) {
      breathing.phase = 'exhale';
      breathing.time = 0;
    }
    return;
  }
  if (breathing.phase === 'exhale') {
    const t = Math.min(1, breathing.time / BREATH.exhale);
    breathing.size = 1 - t * t * (3 - 2 * t);
    if (breathing.time >= BREATH.exhale) {
      breathing.breaths += 1;
      if (breathing.breaths >= BREATH.count) {
        breathing.phase = 'done';
        breathing.size = 0;
      } else {
        breathing.phase = 'inhale';
        breathing.time = 0;
      }
    }
  }
}

/** The words under the ring right now: what to do, and which breath it is. */
export function breathingWords(breathing) {
  if (breathing.phase === 'pause') return 'All eight moons are home. The lantern dims…';
  if (breathing.phase === 'inhale') return `Breathe in…  (${breathing.breaths + 1} of ${BREATH.count})`;
  if (breathing.phase === 'exhale') return `Breathe out…  (${breathing.breaths + 1} of ${BREATH.count})`;
  if (breathing.phase === 'done') return 'Sleep well. Mira\u2019s lantern is dimmed.';
  return '';
}

/** True once the three breaths are finished and the night is over. */
export function breathingDone(breathing) {
  return breathing.phase === 'done';
}
