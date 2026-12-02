// Logic test for Compound Lab's world: run with `node test-world.mjs` from the repo root.
// No browser, no DOM: it imports only world.js (via config.js and words.js).
import { createRandom } from './game/src/random.js';
import { COMPOUND_KEYS } from './game/src/words.js';
import {
  EVENT_CLEAR,
  EVENT_FIZZLE,
  EVENT_FUSE,
  EVENT_OVER,
  EVENT_TIMEOUT,
  createWorld,
} from './game/src/world.js';

let failures = 0;
function check(condition, message) {
  if (!condition) {
    failures += 1;
    console.error(`FAIL: ${message}`);
  }
}

function tileIndexOf(state, text) {
  for (let i = 0; i < state.tiles.length; i += 1) {
    if (state.tiles[i].text === text && !state.tiles[i].fused) return i;
  }
  return -1;
}

// 1. Round generation: 2000 seeds, every round of a full game.
for (let seed = 1; seed <= 2000; seed += 1) {
  const world = createWorld(createRandom(seed));
  for (let round = 1; round <= 5; round += 1) {
    const { tiles } = world.state;
    check(tiles.length === 8, `seed ${seed} round ${round}: tray is ${tiles.length}, not 8`);
    const texts = tiles.map((t) => t.text);
    check(new Set(texts).size === 8, `seed ${seed} round ${round}: duplicate tile texts ${texts}`);
    check(
      world.state.compoundsTotal === [3, 4, 4, 4, 4][round - 1],
      `seed ${seed} round ${round}: only ${world.state.compoundsTotal} compounds picked`,
    );
    // Every ordered pair of tray tiles that is a compound must be one of the round's own.
    const wanted = new Set(world.roundCompounds().map((c) => `${c.a}|${c.b}`));
    for (const a of texts) {
      for (const b of texts) {
        if (a === b) continue;
        if (COMPOUND_KEYS.has(`${a}|${b}`)) {
          check(wanted.has(`${a}|${b}`), `seed ${seed} round ${round}: accidental compound ${a}+${b} on the tray`);
        }
      }
    }
    // Fuse every compound of the round and confirm the round clears.
    let events = 0;
    for (const compound of world.roundCompounds()) {
      const first = tileIndexOf(world.state, compound.a);
      const second = tileIndexOf(world.state, compound.b);
      check(first >= 0 && second >= 0, `seed ${seed} round ${round}: ${compound.word} parts not on tray`);
      events = world.fuse(first, second);
      check(events & EVENT_FUSE, `seed ${seed} round ${round}: fusing ${compound.word} did not report FUSE`);
    }
    check(events & EVENT_CLEAR, `seed ${seed} round ${round}: clearing did not report CLEAR`);
    check(world.state.found.length === world.state.compoundsTotal, `seed ${seed} round ${round}: found count mismatch`);
    events = world.nextRound();
    if (round < 5) check(!(events & EVENT_OVER), `seed ${seed} round ${round}: game ended early`);
    else check(events & EVENT_OVER, `seed ${seed} round 5: game did not end`);
  }
}

// 2. A wrong fuse fizzles, costs 2 seconds and breaks the streak; the reverse order is wrong.
{
  const world = createWorld(createRandom(7));
  const [compound] = world.roundCompounds();
  const first = tileIndexOf(world.state, compound.a);
  const second = tileIndexOf(world.state, compound.b);
  const before = world.state.timeLeft;
  const events = world.fuse(second, first);
  check(events & EVENT_FIZZLE, 'reverse order did not fizzle');
  check(world.state.timeLeft === before - 2, 'fizzle did not cost 2 seconds');
  check(world.state.streak === 0, 'fizzle did not reset the streak');
  const good = world.fuse(first, second);
  check(good & EVENT_FUSE, 'correct order after a fizzle did not fuse');
}

// 3. Selecting the same tile twice does nothing; a fused tile cannot be selected again.
{
  const world = createWorld(createRandom(11));
  const [compound] = world.roundCompounds();
  const first = tileIndexOf(world.state, compound.a);
  check(world.selectTile(first) === 0, 'first select should not fuse');
  check(world.selectTile(first) === 0, 'tapping the selected tile again should deselect, not fuse');
  check(world.state.tiles[first].selected === false, 'tile should be deselected after a second tap');
  const second = tileIndexOf(world.state, compound.b);
  world.selectTile(first);
  const events = world.selectTile(second);
  check(events & EVENT_FUSE, 'two-tile tap did not fuse');
  check(world.selectTile(first) === 0, 'fused tile should not select');
}

// 4. Hints: three a round, each highlights a tile of an unforged compound and costs 10 points.
{
  const world = createWorld(createRandom(13));
  world.state.score = 50;
  for (let n = 0; n < 3; n += 1) {
    const events = world.hint();
    check(events === 32, `hint ${n + 1} did not report HINT`);
    check(world.state.tiles.some((t) => t.hinted), `hint ${n + 1} highlighted no tile`);
    check(world.state.score === 50 - 10 * (n + 1), `hint ${n + 1} did not cost 10 points`);
  }
  check(world.hint() === 0, 'a fourth hint in the round should be refused');
  check(world.state.hintsLeft === 0, 'hintsLeft should be 0 after three hints');
}

// 5. The clock: stepping 75 seconds times the round out and reveals the missed words.
{
  const world = createWorld(createRandom(17));
  let timedOut = false;
  // 76 seconds: 75 on the clock, plus a frame of floating-point slack in the sum.
  for (let step = 0; step < 76 * 60; step += 1) {
    if (world.step(1 / 60) & EVENT_TIMEOUT) timedOut = true;
  }
  check(timedOut, '75 seconds of play did not time out');
  check(world.state.timeLeft === 0, 'timeLeft should be 0 after a timeout');
  check(
    world.state.found.length === world.state.compoundsTotal,
    'a timeout should reveal every missed compound',
  );
  check(world.state.found.every((f) => f.missed), 'revealed compounds should be marked missed');
}

// 6. Scoring: a 9-letter word with no streak pays 90 points; a second fuse adds a streak bonus.
{
  const world = createWorld(createRandom(19));
  const compounds = world.roundCompounds();
  const long = compounds.find((c) => c.word.length >= 8) ?? compounds[0];
  const first = tileIndexOf(world.state, long.a);
  const second = tileIndexOf(world.state, long.b);
  world.fuse(first, second);
  check(world.state.score === 10 * long.word.length, `first fuse paid ${world.state.score}, expected ${10 * long.word.length}`);
  const other = compounds.find((c) => c.word !== long.word);
  const f2 = tileIndexOf(world.state, other.a);
  const s2 = tileIndexOf(world.state, other.b);
  world.fuse(f2, s2);
  check(
    world.state.score === 10 * long.word.length + 10 * other.word.length + 5,
    `second fuse missed the +5 streak bonus (score ${world.state.score})`,
  );
}

if (failures === 0) console.log('All Compound Lab world checks passed.');
else console.log(`${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
