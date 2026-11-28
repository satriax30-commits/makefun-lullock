// SPDX-License-Identifier: MIT
// The sound: everything is synthesized in code with WebAudio — a soft low hum
// that follows the lantern's light, and one faint chime when a phase settles.
// No audio files, no network. The hum starts only after the player's first
// gesture, so the page never makes a sound uninvited.

import { HUM } from './config.js';

/** Create the sound state. The audio context is built lazily, on first use. */
export function createSound() {
  return {
    context: null,
    humOscillator: null,
    humGain: null,
    started: false,
    /** The hum's current volume, eased toward its target like the light. */
    volume: 0,
  };
}

/** Build the hum (two detuned sine waves, barely there) inside `sound`. */
export function ensureSound(sound) {
  if (sound.started) return;
  try {
    const context = new (window.AudioContext || window.webkitAudioContext)();
    const gain = context.createGain();
    gain.gain.value = 0;
    gain.connect(context.destination);
    const first = context.createOscillator();
    first.type = 'sine';
    first.frequency.value = HUM.frequency;
    first.connect(gain);
    const second = context.createOscillator();
    second.type = 'sine';
    second.frequency.value = HUM.frequency * 1.5;
    const secondGain = context.createGain();
    secondGain.gain.value = 0.35;
    second.connect(secondGain);
    secondGain.connect(gain);
    first.start();
    second.start();
    sound.context = context;
    sound.humOscillator = first;
    sound.humGain = gain;
    sound.started = true;
  } catch {
    // No audio on this machine: the game stays silent and plays on.
    sound.started = false;
  }
}

/**
 * Ease the hum's volume toward the light: full light, full hum; near-dark,
 * barely a breath of sound. Called every frame with the lantern's light.
 */
export function stepSound(sound, light, dt) {
  if (!sound.started || !sound.humGain) return;
  const target = HUM.baseGain * light;
  sound.volume += (target - sound.volume) * Math.min(1, 0.6 * dt);
  sound.humGain.gain.setTargetAtTime(sound.volume, sound.context.currentTime, 0.4);
}

/** One faint chime, the sound of a phase finding its cradle. */
export function playChime(sound) {
  // A single soft sine at 660 Hz, fading out over 1.4 seconds: bright enough
  // to notice in the dark, quiet enough never to startle.
  if (!sound.started) return;
  try {
    const context = sound.context;
    const oscillator = context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = HUM.chimeFrequency;
    const gain = context.createGain();
    const now = context.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 1.5);
  } catch {
    // A chime that cannot play is simply skipped.
  }
}

/** Resume the audio context after the tab was hidden, if the browser paused it. */
export function resumeSound(sound) {
  if (sound.started && sound.context && sound.context.state === 'suspended') {
    sound.context.resume().catch(() => {});
  }
}
