// SPDX-License-Identifier: MIT
// Lullock — Moonphase Lantern: every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size. Nothing here is a score,
// a timer or a fail state: the only numbers are the eight moon phases, the
// lantern's light, and the three slow breaths that close the night.

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The eight moon phases, in the order they cross the sky in one night. */
export const PHASES = [
  'new',
  'waxing crescent',
  'first quarter',
  'waxing gibbous',
  'full',
  'waning gibbous',
  'last quarter',
  'waning crescent',
];

/** How many phases the ring holds; settling all eight ends the puzzle. */
export const PHASE_COUNT = 8;

/** The fixed seed, so the same night always opens the same way. */
export const SEED = 47;

/** The lantern at the centre of the ring, and the ring itself, in logical pixels.
 * The ring is sized so its highest tile (top edge y = 360 - radius - tileRadius)
 * always clears the subtitle line, whatever angle the ring is turned to. */
export const LANTERN = { x: 640, y: 360, radius: 92 };
export const RING = { radius: 208, tileRadius: 44 };

/** How far, in radians, a phase may sit from its cradle and still settle. */
export const SETTLE_TOLERANCE = 0.09;

/** Ring turning speed: slow on purpose — a tired hand should never hurry. */
export const TURN = {
  /** Radians per second from the arrow keys. */
  keys: 0.55,
  /** Radians per pixel of horizontal drag. */
  drag: 0.006,
  /** How quickly the ring eases toward its target angle (per second). */
  ease: 3.2,
  /** The fastest the ring may drift when a phase crosses its cradle and still settle. */
  gentle: 1.0,
};

/** The light: 1 is the lantern fully lit, 0.22 is the near-dark before sleep. */
export const LIGHT = {
  full: 1,
  /** Light lost per settled phase, on top of the gentle base dimming. */
  perPhase: 0.085,
  /** The floor the lantern reaches once all eight phases are home. */
  floor: 0.24,
  /** How quickly the light eases toward its target (per second). */
  ease: 0.55,
};

/** The breathing cue that closes the session: three slow breaths. */
export const BREATH = {
  /** Seconds to breathe in, while the ring grows. */
  inhale: 4,
  /** Seconds to breathe out, while the ring shrinks. */
  exhale: 6,
  /** How many breaths before the lantern wishes the player good night. */
  count: 3,
  /** Seconds of near-dark pause between the last settle and the first breath. */
  settlePause: 2.2,
};

/** The soft hum: its volume follows the light, never louder than this. */
export const HUM = { baseGain: 0.05, frequency: 110, chimeFrequency: 660 };

/** Low-contrast, sleepy palette: deep indigo night, warm amber lantern glow, muted slate. */
export const PALETTE = {
  backdrop: '#171c33',
  backdropDeep: '#10142a',
  glow: '#e8b96a',
  glowSoft: '#c99a52',
  tile: '#2b3358',
  tileEdge: '#4a5578',
  cradle: '#5a6488',
  settled: '#e8c98a',
  text: '#e9e2cf',
  muted: '#9aa1b8',
  star: '#cdd3e6',
  breathRing: '#e8b96a',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** The story beat on the title line: one named person, one number, one concrete night. */
export const STORY = 'Mira, the lighthouse keeper\u2019s daughter, on her 47th night shift';
