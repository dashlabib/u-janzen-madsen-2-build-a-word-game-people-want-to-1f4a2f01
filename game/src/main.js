// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The game moves between five screens: title, play, paused, round clear and game
// over.
//
// ?seed=N fixes the tray. ?shot=start|play|end (with &seed=N) stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  EVENT_CLEAR,
  EVENT_FIZZLE,
  EVENT_FUSE,
  EVENT_HINT,
  EVENT_OVER,
  EVENT_TIMEOUT,
  createWorld,
} from './world.js';
import { ACTION_CONFIRM, ACTION_HINT, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import {
  SCREEN_CLEAR,
  SCREEN_OVER,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
  createRenderer,
  hintButtonAt,
  tileAt,
} from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

/** One tiny beep, made with the Web Audio oscillator — no sound file, no network. */
let audio = null;
function beep(frequency, seconds, kind) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = kind ?? 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.08, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + seconds);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + seconds);
  } catch {
    // Sound is garnish: a browser without audio still plays the game.
  }
}

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each fuse.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Forge the hidden compound words before the clock runs out.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    announce(`Game over. Score ${world.state.score}. Best ${best}.`);
  }

  function handleEvents(events) {
    if (events & EVENT_FUSE) beep(660, 0.12, 'sine');
    if (events & EVENT_FIZZLE) beep(160, 0.18, 'square');
    if (events & EVENT_HINT) beep(520, 0.08, 'sine');
    if (events & EVENT_CLEAR) {
      beep(880, 0.15, 'sine');
      screen = SCREEN_CLEAR;
      announce(`Round ${world.state.round} clear. Score ${world.state.score}.`);
    }
    if (events & EVENT_TIMEOUT) {
      screen = SCREEN_CLEAR;
      announce(`Time up. The missed words are shown. Score ${world.state.score}.`);
    }
    if (events & EVENT_OVER) endGame();
  }

  function handleActions() {
    const { flags, tiles, clicks } = input.takeActions();
    // A click anywhere starts the game or moves on, just as Space does: the loop only
    // reads clicks as tile taps while a round is running.
    const confirm = flags | (clicks.length > 0 && screen !== SCREEN_PLAY ? ACTION_CONFIRM : 0);
    if (flags & ACTION_RESTART && screen === SCREEN_OVER) {
      startGame();
      return;
    }
    if (confirm & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) {
      startGame();
      return;
    }
    if (confirm & ACTION_CONFIRM && screen === SCREEN_CLEAR) {
      const events = world.nextRound();
      if (events & EVENT_OVER) endGame();
      else {
        screen = SCREEN_PLAY;
        announce(`Round ${world.state.round}. Forge ${world.state.compoundsTotal} compounds.`);
      }
      return;
    }
    if (flags & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
      return;
    }
    if (flags & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    if (flags & ACTION_HINT) handleEvents(world.hint());
    for (const index of tiles) handleEvents(world.selectTile(index));
    for (const click of clicks) {
      const point = renderer.toField(click.x, click.y);
      if (hintButtonAt(point.x, point.y)) {
        handleEvents(world.hint());
        continue;
      }
      const index = tileAt(point.x, point.y);
      if (index >= 0) handleEvents(world.selectTile(index));
    }
  }

  function step() {
    if (screen !== SCREEN_PLAY) return;
    const events = world.step(STEP);
    if (events & EVENT_TIMEOUT) handleEvents(events);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best);
  }

  // Leaving the tab pauses a running game rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Compound Lab. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
