// SPDX-License-Identifier: MIT
// A tiny seeded random source (mulberry32) so the night is the same every time:
// the same seed always shuffles the phases into the same cradles, and no
// output or control flow ever reads the wall clock or Math.random.

/**
 * Create a deterministic random function from a 32-bit seed. Every call returns
 * a number in [0, 1), and the same seed always returns the same sequence.
 */
export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Shuffle a copy of `items` using `random`, and return the copy.
 * The Fisher-Yates shuffle, so every ordering is equally likely for its seed —
 * and the same seed always deals the same night.
 */
export function shuffle(items, random) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const held = copy[i];
    copy[i] = copy[j];
    copy[j] = held;
  }
  return copy;
}
