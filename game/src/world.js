// The game's rules and state, with no drawing and no browser in it: the rounds, the tile
// tray, fusing, hints, streaks and the clock. step() advances one fixed step and returns
// what happened as bit flags, so the caller can react without the world knowing about
// screens or sound. Nothing here allocates after createWorld returns.
import {
  COMPOUNDS_PER_ROUND,
  FIZZLE_SECONDS,
  HINTS_PER_ROUND,
  HINT_COST,
  POINTS_PER_LETTER,
  ROUNDS,
  ROUND_SECONDS,
  STREAK_BONUS,
  TIME_BONUS_PER_SECOND,
} from './config.js';
import { COMPOUND_KEYS, glossFor, pickCompounds, pickDecoys } from './words.js';

export const EVENT_FUSE = 1;
export const EVENT_FIZZLE = 2;
export const EVENT_CLEAR = 4;
export const EVENT_TIMEOUT = 8;
export const EVENT_OVER = 16;
export const EVENT_HINT = 32;

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_CLEAR = 'clear';
export const PHASE_OVER = 'over';

const TRAY_SIZE = 8;

/** Shuffle `list` in place with the world's random function. */
function shuffle(random, list) {
  for (let index = list.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [list[index], list[other]] = [list[other], list[index]];
  }
}

export function createWorld(random) {
  const tiles = [];
  for (let index = 0; index < TRAY_SIZE; index += 1) {
    tiles.push({ text: '', selected: false, fused: false, hinted: false });
  }
  const found = [];
  const state = {
    tiles,
    found,
    round: 1,
    score: 0,
    streak: 0,
    hintsLeft: HINTS_PER_ROUND,
    timeLeft: ROUND_SECONDS,
    compoundsTotal: 0,
    banner: '',
    bannerGood: true,
    bannerUntil: 0,
    elapsed: 0,
  };
  let compounds = [];

  function buildRound() {
    const wanted = COMPOUNDS_PER_ROUND[state.round - 1];
    compounds = pickCompounds(random, wanted).map(([a, b, gloss]) => ({
      a,
      b,
      word: a + b,
      gloss,
      found: false,
    }));
    const parts = new Set();
    for (const compound of compounds) {
      parts.add(compound.a);
      parts.add(compound.b);
    }
    const decoys = pickDecoys(random, TRAY_SIZE - parts.size, parts);
    const texts = [...parts, ...decoys];
    shuffle(random, texts);
    for (let index = 0; index < TRAY_SIZE; index += 1) {
      tiles[index].text = texts[index];
      tiles[index].selected = false;
      tiles[index].fused = false;
      tiles[index].hinted = false;
    }
    found.length = 0;
    state.compoundsTotal = compounds.length;
    state.streak = 0;
    state.hintsLeft = HINTS_PER_ROUND;
    state.timeLeft = ROUND_SECONDS;
    state.banner = '';
    state.bannerUntil = 0;
  }

  function reset() {
    state.round = 1;
    state.score = 0;
    buildRound();
  }

  function showBanner(text, good, seconds) {
    state.banner = text;
    state.bannerGood = good;
    state.bannerUntil = state.elapsed + seconds;
  }

  /** The two selected tiles, in the order they were picked (first, second). */
  function selectedPair() {
    const picked = [];
    for (let index = 0; index < TRAY_SIZE; index += 1) {
      if (tiles[index].selected) picked.push(index);
    }
    return picked;
  }

  function clearSelection() {
    for (const tile of tiles) tile.selected = false;
  }

  /**
   * Fuse the tiles at `first` and `second`, in that order. A compound scores 10 points per
   * letter plus a streak bonus; a wrong pair fizzles, costs two seconds and breaks the streak.
   * Returns an event flag.
   */
  function fuse(first, second) {
    if (tiles[first].fused || tiles[second].fused || first === second) return 0;
    const a = tiles[first].text;
    const b = tiles[second].text;
    const word = a + b;
    clearSelection();
    if (!COMPOUND_KEYS.has(`${a}|${b}`)) {
      state.timeLeft = Math.max(0, state.timeLeft - FIZZLE_SECONDS);
      state.streak = 0;
      showBanner(`${a} + ${b} is not a word — order matters!  −${FIZZLE_SECONDS}s`, false, 2.5);
      return EVENT_FIZZLE;
    }
    const compound = compounds.find((entry) => entry.word === word && !entry.found);
    if (!compound) {
      showBanner(`${word} is already forged.`, false, 2);
      return EVENT_FIZZLE;
    }
    compound.found = true;
    tiles[first].fused = true;
    tiles[second].fused = true;
    tiles[first].hinted = false;
    tiles[second].hinted = false;
    const points = POINTS_PER_LETTER * word.length + STREAK_BONUS * state.streak;
    state.score += points;
    state.streak += 1;
    found.push({ word, gloss: compound.gloss, points });
    showBanner(`${a} + ${b} = ${word}!  +${points}  —  ${compound.gloss}`, true, 3);
    if (found.length === compounds.length) {
      const bonus = Math.ceil(state.timeLeft) * TIME_BONUS_PER_SECOND;
      state.score += bonus;
      showBanner(`Round ${state.round} clear! Time bonus +${bonus}`, true, 4);
      return EVENT_FUSE | EVENT_CLEAR;
    }
    return EVENT_FUSE;
  }

  /** Tap a tile: select it, or fuse it with the tile already selected. */
  function selectTile(index) {
    if (index < 0 || index >= TRAY_SIZE) return 0;
    const tile = tiles[index];
    if (tile.fused) return 0;
    if (tile.selected) {
      tile.selected = false;
      return 0;
    }
    const picked = selectedPair();
    tile.selected = true;
    if (picked.length === 1) return fuse(picked[0], index);
    return 0;
  }

  /** Highlight one tile of a compound not yet forged. Costs points; three hints a round. */
  function hint() {
    if (state.hintsLeft <= 0) return 0;
    const remaining = compounds.filter((entry) => !entry.found);
    if (remaining.length === 0) return 0;
    const compound = remaining[Math.floor(random() * remaining.length)];
    const want = random() < 0.5 ? compound.a : compound.b;
    for (const tile of tiles) tile.hinted = false;
    for (const tile of tiles) {
      if (!tile.fused && tile.text === want) {
        tile.hinted = true;
        break;
      }
    }
    state.hintsLeft -= 1;
    state.score = Math.max(0, state.score - HINT_COST);
    showBanner(`Hint: ${want} belongs to a word still hiding here.  −${HINT_COST} pts`, true, 2.5);
    return EVENT_HINT;
  }

  /** Move on from a cleared or timed-out round; the last round ends the game. */
  function nextRound() {
    if (state.round >= ROUNDS) return EVENT_OVER;
    state.round += 1;
    buildRound();
    return 0;
  }

  /** Reveal the compounds a timed-out round missed, so the player sees what hid there. */
  function revealMissed() {
    for (const compound of compounds) {
      if (!compound.found) {
        compound.found = true;
        found.push({ word: compound.word, gloss: compound.gloss, points: 0, missed: true });
      }
    }
  }

  /** One fixed step. Only the clock moves here; fusing happens on taps, not on time. */
  function step(dt) {
    state.elapsed += dt;
    if (state.banner !== '' && state.elapsed >= state.bannerUntil) state.banner = '';
    if (state.timeLeft <= 0) return 0;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      revealMissed();
      return EVENT_TIMEOUT;
    }
    return 0;
  }

  reset();
  return {
    state,
    reset,
    buildRound,
    selectTile,
    fuse,
    hint,
    nextRound,
    step,
    /** The compounds of the current round, for the screenshot scenes. */
    roundCompounds() {
      return compounds.map((entry) => ({ a: entry.a, b: entry.b, word: entry.word }));
    },
    glossFor,
  };
}
