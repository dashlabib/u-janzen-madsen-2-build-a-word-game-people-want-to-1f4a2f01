// Drawing only: the world's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred, the margin filled with the backdrop
// colour. Flat rounded rectangles and canvas text for the HUD, the tiles and the panels.
// Text that holds a number is rebuilt only when the number changes, so a frame allocates
// nothing.
import { FIELD, FONT, FOUND_STRIP, HINT_BUTTON, PALETTE, ROUNDS, TRAY } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CLEAR = 'clear';
export const SCREEN_OVER = 'over';

const PANEL = { width: 780, top: 128, line: 32, bottom: 64 };

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) {
      value = next;
      text = prefix + next;
    }
    return text;
  };
}

/** The tray tile at field coordinates (x, y), or -1 when the point is on no tile. */
export function tileAt(x, y) {
  const relX = x - TRAY.x;
  const relY = y - TRAY.y;
  if (relX < 0 || relY < 0) return -1;
  const col = Math.floor(relX / (TRAY.tileW + TRAY.gapX));
  const row = Math.floor(relY / (TRAY.tileH + TRAY.gapY));
  if (col >= TRAY.cols || row >= TRAY.rows) return -1;
  const inTileX = relX - col * (TRAY.tileW + TRAY.gapX);
  const inTileY = relY - row * (TRAY.tileH + TRAY.gapY);
  if (inTileX > TRAY.tileW || inTileY > TRAY.tileH) return -1;
  return row * TRAY.cols + col;
}

/** Whether field coordinates (x, y) land on the hint button. */
export function hintButtonAt(x, y) {
  return (
    x >= HINT_BUTTON.x && x <= HINT_BUTTON.x + HINT_BUTTON.w &&
    y >= HINT_BUTTON.y && y <= HINT_BUTTON.y + HINT_BUTTON.h
  );
}

function tileRect(index) {
  const col = index % TRAY.cols;
  const row = Math.floor(index / TRAY.cols);
  return {
    x: TRAY.x + col * (TRAY.tileW + TRAY.gapX),
    y: TRAY.y + row * (TRAY.tileH + TRAY.gapY),
    w: TRAY.tileW,
    h: TRAY.tileH,
  };
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const scoreLabel = cachedLabel('Score ');
  const roundLabel = cachedLabel('Round ');
  const bestLabel = cachedLabel('Best ');
  const finalLabel = cachedLabel('Score ');

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align) {
    if (!fonts.has(size)) fonts.set(size, `${size}px ${FONT}`);
    context.font = fonts.get(size);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  /** A font size that fits `value` inside `maxWidth` pixels, starting from `size`. */
  function fittedSize(value, size, maxWidth) {
    if (!fonts.has(size)) fonts.set(size, `${size}px ${FONT}`);
    context.font = fonts.get(size);
    const width = context.measureText(value).width;
    if (width <= maxWidth) return size;
    return Math.max(12, Math.floor((size * maxWidth) / width));
  }

  function roundRect(x, y, w, h, radius) {
    context.beginPath();
    context.moveTo(x + radius, y);
    context.arcTo(x + w, y, x + w, y + h, radius);
    context.arcTo(x + w, y + h, x, y + h, radius);
    context.arcTo(x, y + h, x, y, radius);
    context.arcTo(x, y, x + w, y, radius);
    context.closePath();
  }

  function drawTiles(state) {
    context.textBaseline = 'middle';
    for (let index = 0; index < state.tiles.length; index += 1) {
      const tile = state.tiles[index];
      const rect = tileRect(index);
      const size = fittedSize(tile.text, 36, rect.w - 24);
      roundRect(rect.x, rect.y, rect.w, rect.h, 12);
      if (tile.fused) {
        context.fillStyle = PALETTE.fused;
        context.fill();
        context.strokeStyle = PALETTE.fusedText;
      } else if (tile.selected) {
        context.fillStyle = PALETTE.tile;
        context.fill();
        context.lineWidth = 4;
        context.strokeStyle = PALETTE.selected;
        context.stroke();
      } else if (tile.hinted) {
        context.fillStyle = PALETTE.tile;
        context.fill();
        context.lineWidth = 4;
        context.strokeStyle = PALETTE.hinted;
        context.stroke();
      } else {
        context.fillStyle = PALETTE.tile;
        context.fill();
        context.lineWidth = 2;
        context.strokeStyle = PALETTE.tileEdge;
        context.stroke();
      }
      text(tile.text, rect.x + rect.w / 2, rect.y + rect.h / 2 + 2, size, tile.fused ? PALETTE.fusedText : PALETTE.text, 'center');
      // The key number sits in the tile's corner, so keyboard players see it too.
      text(String(index + 1), rect.x + 12, rect.y + 16, 14, PALETTE.muted, 'left');
      if (tile.fused) text('✓', rect.x + rect.w - 14, rect.y + 16, 16, PALETTE.fusedText, 'right');
    }
  }

  function drawHud(state) {
    context.textBaseline = 'top';
    text(scoreLabel(state.score), 24, 18, 28, PALETTE.text, 'left');
    text(`${roundLabel(state.round)} / ${ROUNDS}`, FIELD.width / 2, 18, 28, PALETTE.text, 'center');
    const seconds = Math.ceil(state.timeLeft);
    text(`Time ${seconds}s`, FIELD.width - 24, 18, 28, seconds <= 10 ? PALETTE.timerLow : PALETTE.text, 'right');
    context.textBaseline = 'alphabetic';
    text(
      `Forge ${state.compoundsTotal} compound words — order matters: SUN + LIGHT works, LIGHT + SUN does not.`,
      FIELD.width / 2, 92, 21, PALETTE.muted, 'center',
    );
  }

  function drawBanner(state) {
    if (state.banner === '') return;
    context.textBaseline = 'alphabetic';
    text(state.banner, FIELD.width / 2, 392, 24, state.bannerGood ? PALETTE.bannerGood : PALETTE.bannerBad, 'center');
  }

  function drawFound(state) {
    context.textBaseline = 'alphabetic';
    text('FORGED', FOUND_STRIP.x, FOUND_STRIP.y, 18, PALETTE.muted, 'left');
    let x = FOUND_STRIP.x;
    let y = FOUND_STRIP.y + 30;
    for (const entry of state.found) {
      const label = entry.missed ? `${entry.word}  (missed)` : `${entry.word}  +${entry.points}`;
      const size = 20;
      if (!fonts.has(size)) fonts.set(size, `${size}px ${FONT}`);
      context.font = fonts.get(size);
      const width = context.measureText(label).width + 24;
      if (x + width > FOUND_STRIP.x + FOUND_STRIP.w) {
        x = FOUND_STRIP.x;
        y += FOUND_STRIP.chipH + 8;
      }
      roundRect(x, y, width, FOUND_STRIP.chipH, 10);
      context.fillStyle = entry.missed ? PALETTE.panel : PALETTE.fused;
      context.fill();
      text(label, x + 12, y + 24, size, entry.missed ? PALETTE.muted : PALETTE.fusedText, 'left');
      x += width + FOUND_STRIP.gap;
    }
  }

  function drawBottomBar(state) {
    context.textBaseline = 'alphabetic';
    text('Click two tiles (or keys 1–8) to fuse them · H hint · P pause', 104, 682, 19, PALETTE.muted, 'left');
    roundRect(HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 10);
    context.fillStyle = state.hintsLeft > 0 ? PALETTE.accent : PALETTE.panel;
    context.fill();
    text(
      `HINT (H) · ${state.hintsLeft} left`,
      HINT_BUTTON.x + HINT_BUTTON.w / 2, HINT_BUTTON.y + 30, 19,
      state.hintsLeft > 0 ? '#0b1520' : PALETTE.muted, 'center',
    );
  }

  function drawPanel(title, lines, prompt, titleColor, yOffset) {
    const height = PANEL.top + lines.length * PANEL.line + PANEL.bottom;
    const x = (FIELD.width - PANEL.width) / 2;
    const y = (FIELD.height - height) / 2 + (yOffset ?? 0);
    roundRect(x, y, PANEL.width, height, 16);
    context.fillStyle = PALETTE.panel;
    context.fill();
    context.lineWidth = 2;
    context.strokeStyle = PALETTE.panelEdge;
    context.stroke();
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 76, 46, titleColor ?? PALETTE.text, 'center');
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], FIELD.width / 2, y + PANEL.top + index * PANEL.line, 21, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 36, 23, PALETTE.selected, 'center');
  }

  const TITLE_LINES = [
    'Fuse two word tiles into a real compound word.',
    'SUN + LIGHT = SUNLIGHT. LIGHT + SUN = nothing — order matters.',
    'Find every hidden compound before the clock runs out.',
    'A wrong fuse costs 2 seconds. A streak of good fuses pays extra.',
    'Click tiles, or press keys 1–8. H hints at a word (3 a round, −10 pts).',
    'Five rounds, 75 seconds each. How many can you forge?',
    '',
  ];
  const PAUSED_LINES = ['The clock is stopped. The words will wait for you.'];
  const OVER_LINES = ['', '', ''];

  /** Paint one frame: the tray, then the HUD or a panel for the screen the game is on. */
  function draw(state, screen, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    context.fillStyle = PALETTE.sky;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    drawTiles(state);
    if (screen === SCREEN_TITLE) {
      TITLE_LINES[6] = best > 0 ? bestLabel(best) : 'A fresh twist on wordplay: forge words from words.';
      drawPanel('COMPOUND LAB', TITLE_LINES, 'Press Space or click to start');
      return;
    }
    drawHud(state);
    drawBanner(state);
    drawFound(state);
    drawBottomBar(state);
    if (screen === SCREEN_PAUSED) {
      drawPanel('Paused', PAUSED_LINES, 'Press P to resume');
    } else if (screen === SCREEN_CLEAR) {
      const lines = [
        `Round ${state.round} clear — every compound forged.`,
        finalLabel(state.score),
        best > 0 ? bestLabel(best) : '',
      ];
      drawPanel('Round clear!', lines, state.round >= ROUNDS ? 'Press Space for your score' : 'Press Space for the next round', undefined, -60);
    } else if (screen === SCREEN_OVER) {
      OVER_LINES[0] = finalLabel(state.score);
      OVER_LINES[1] = bestLabel(best);
      OVER_LINES[2] = `${state.found.length} words forged in the last round.`;
      drawPanel('Game over', OVER_LINES, 'Press Space or click to play again', undefined, -60);
    }
  }

  /** Map client (mouse) coordinates onto the 1280x720 playfield. */
  function toField(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    const scaleX = (view.scale / ratio);
    const offsetX = view.x / ratio;
    const offsetY = view.y / ratio;
    return {
      x: (clientX - rect.left - offsetX) / scaleX,
      y: (clientY - rect.top - offsetY) / scaleX,
    };
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toField };
}
