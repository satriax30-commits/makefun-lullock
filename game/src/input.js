// SPDX-License-Identifier: MIT
// Keyboard and pointer input. Held keys turn the ring slowly; a horizontal
// drag turns it by hand; one-shot presses (start, restart) are queued as bit
// flags and taken once by the loop, so a press between two frames is never
// lost and never counted twice. Nothing here is fast: the ring's speed lives
// in config.js, and the keys only ever ask for the gentle turn.

import { TURN } from './config.js';

export const ACTION_CONFIRM = 1;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);

export function createInput(target, onTurn) {
  let left = false;
  let right = false;
  let actions = 0;
  let dragging = false;
  let lastX = 0;

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
  });
  // A key released while the tab is hidden never sends keyup: let go of everything on blur.
  window.addEventListener('blur', () => {
    left = false;
    right = false;
    dragging = false;
  });

  // Dragging anywhere turns the ring: the angle follows the hand, not the
  // lantern's centre, so a tired player never has to aim precisely.
  target.addEventListener('pointerdown', (event) => {
    dragging = true;
    lastX = event.clientX;
    target.setPointerCapture(event.pointerId);
    actions |= ACTION_CONFIRM;
  });
  target.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const dx = event.clientX - lastX;
    lastX = event.clientX;
    // Dragging right turns the ring clockwise; the sign feels like turning a dial.
    onTurn(dx * TURN.drag);
  });
  const endDrag = () => {
    dragging = false;
  };
  target.addEventListener('pointerup', endDrag);
  target.addEventListener('pointercancel', endDrag);

  return {
    /** -1 for left, 1 for right, 0 for neither or both. */
    direction() {
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
