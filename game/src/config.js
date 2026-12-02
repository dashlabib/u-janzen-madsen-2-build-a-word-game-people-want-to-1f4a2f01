// Every tuning number, colour and layout figure in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends on
// the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Five rounds; a round asks for this many hidden compounds (round 1 is gentler). */
export const ROUNDS = 5;
export const COMPOUNDS_PER_ROUND = [3, 4, 4, 4, 4];

/** Seconds on the clock when a round starts; a wrong fuse costs FIZZLE_SECONDS. */
export const ROUND_SECONDS = 75;
export const FIZZLE_SECONDS = 2;

/** Points: 10 per letter of the forged word, plus 5 per fuse in the current streak. */
export const POINTS_PER_LETTER = 10;
export const STREAK_BONUS = 5;
/** Points left on the clock are worth this much each when a round is cleared. */
export const TIME_BONUS_PER_SECOND = 5;
/** A hint costs this many points (never below zero) and highlights one tile. */
export const HINT_COST = 10;
export const HINTS_PER_ROUND = 3;

/** The word-tile tray: 4 columns by 2 rows of tiles. */
export const TRAY = { x: 104, y: 130, cols: 4, rows: 2, tileW: 250, tileH: 92, gapX: 24, gapY: 20 };

/** Where the hint button sits (field coordinates), and the found-words strip. */
export const HINT_BUTTON = { x: 1016, y: 648, w: 160, h: 46 };
export const FOUND_STRIP = { x: 104, y: 452, w: 1072, chipH: 36, gap: 12 };

export const PALETTE = {
  backdrop: '#141a24',
  sky: '#1c2433',
  panel: '#252e40',
  panelEdge: '#3a4a66',
  text: '#eef1f5',
  muted: '#9aa5b8',
  tile: '#2e3a52',
  tileEdge: '#4a5d84',
  selected: '#f2c94c',
  hinted: '#7ee0a3',
  fused: '#2f6b4a',
  fusedText: '#bfe9cd',
  bannerGood: '#7ee0a3',
  bannerBad: '#e5534b',
  timerLow: '#e5534b',
  accent: '#4fc3f7',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'compound-lab.best';
