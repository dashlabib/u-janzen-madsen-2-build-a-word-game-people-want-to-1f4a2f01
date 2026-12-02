// Keyboard and pointer input. One-shot presses (confirm, pause, hint, restart, tile taps)
// are queued and taken once by the loop, so a press between two frames is never lost and
// never counted twice. Pointer taps carry their client coordinates; the loop maps them onto
// the playfield.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_HINT = 4;
export const ACTION_RESTART = 8;

const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const TILE_KEYS = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8'];

export function createInput(target) {
  let actions = 0;
  const tiles = [];
  const clicks = [];

  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (event.code === 'KeyH') {
      if (!event.repeat) actions |= ACTION_HINT;
    } else if (event.code === 'KeyR') {
      if (!event.repeat) actions |= ACTION_RESTART;
    } else if (TILE_KEYS.includes(event.code)) {
      if (!event.repeat) tiles.push(TILE_KEYS.indexOf(event.code));
    } else return;
    event.preventDefault();
  });
  target.addEventListener('pointerdown', (event) => {
    clicks.push({ x: event.clientX, y: event.clientY });
  });

  return {
    /** The one-shot presses since the last call, as ACTION_* flags, plus queued taps. */
    takeActions() {
      const taken = actions;
      actions = 0;
      const takenTiles = tiles.splice(0, tiles.length);
      const takenClicks = clicks.splice(0, clicks.length);
      return { flags: taken, tiles: takenTiles, clicks: takenClicks };
    },
  };
}
