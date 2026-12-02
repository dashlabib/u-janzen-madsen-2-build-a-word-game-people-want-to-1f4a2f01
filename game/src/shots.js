// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh world, fusing real compounds from the tray, so the frame is what a short game
// really looks like and the same seed always gives the same frame.
import { EVENT_CLEAR, EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function tileIndexOf(state, text) {
  for (let index = 0; index < state.tiles.length; index += 1) {
    if (state.tiles[index].text === text && !state.tiles[index].fused) return index;
  }
  return -1;
}

/** Fuse one whole compound of the current round, by its two parts. */
function fuseCompound(world) {
  const compounds = world.roundCompounds();
  for (const compound of compounds) {
    const first = tileIndexOf(world.state, compound.a);
    const second = tileIndexOf(world.state, compound.b);
    if (first >= 0 && second >= 0) return world.fuse(first, second);
  }
  return 0;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return the
 * screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  // The play scene: two compounds forged, the clock partway down, the banner showing the
  // last forge — a round in progress, mid-game.
  fuseCompound(world);
  fuseCompound(world);
  world.state.timeLeft = 47;
  if (name === 'play') return { screen: SCREEN_PLAY, best: world.state.score };

  // The end scene: finish this round, then forge every compound of every round after it,
  // and stop on the game-over screen with the real total.
  let events = 0;
  for (let guard = 0; guard < 8 && !(events & EVENT_OVER); guard += 1) {
    let cleared = false;
    for (const compound of world.roundCompounds()) {
      const first = tileIndexOf(world.state, compound.a);
      const second = tileIndexOf(world.state, compound.b);
      if (first < 0 || second < 0) continue;
      const result = world.fuse(first, second);
      if (result & EVENT_CLEAR) {
        cleared = true;
        break;
      }
    }
    if (!cleared) break;
    events = world.nextRound();
  }
  return { screen: SCREEN_OVER, best: world.state.score };
}
