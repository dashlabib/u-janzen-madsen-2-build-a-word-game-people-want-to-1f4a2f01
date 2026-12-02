// The compound-word dictionary: every pair the Lab accepts, as [first part, second part,
// one-line gloss]. A pair only counts in the order shown: SUN + LIGHT is SUNLIGHT, but
// LIGHT + SUN is nothing, and that order is the game's whole twist. The list is original
// everyday English; no entry copies a game's word list.

export const COMPOUNDS = [
  ['SUN', 'LIGHT', 'light from the sun'],
  ['SUN', 'FLOWER', 'a tall flower that turns to the sun'],
  ['SUN', 'SET', 'when the sun goes down'],
  ['SUN', 'RISE', 'when the sun comes up'],
  ['SUN', 'SHINE', 'bright sunny weather'],
  ['MOON', 'LIGHT', 'light from the moon'],
  ['MOON', 'BEAM', 'a shaft of moonlight'],
  ['MOON', 'WALK', 'a walk on the moon'],
  ['MOON', 'STONE', 'a pale shimmering gem'],
  ['MOON', 'SHINE', 'homemade strong drink'],
  ['STAR', 'FISH', 'a five-armed sea creature'],
  ['STAR', 'LIGHT', 'light from the stars'],
  ['STAR', 'SHIP', 'a ship that sails the stars'],
  ['STAR', 'DUST', 'cosmic dust, the stuff of stars'],
  ['RAIN', 'BOW', 'colours arched across the sky'],
  ['RAIN', 'COAT', 'a coat that keeps the rain off'],
  ['RAIN', 'DROP', 'a single drop of rain'],
  ['FIRE', 'WORK', 'rockets and sparks in the sky'],
  ['FIRE', 'FLY', 'a beetle that glows in the dark'],
  ['FIRE', 'BALL', 'a blazing ball of flame'],
  ['BOOK', 'WORM', 'someone who loves reading'],
  ['NOTE', 'BOOK', 'a book for writing notes in'],
  ['HOUSE', 'BOAT', 'a boat you live on'],
  ['BIRD', 'HOUSE', 'a small house for birds'],
  ['LIGHT', 'HOUSE', 'a tower that guides ships'],
  ['SEA', 'SHORE', 'the land at the edge of the sea'],
  ['SEA', 'FOOD', 'fish and shellfish to eat'],
  ['WATER', 'FALL', 'water falling over a cliff'],
  ['WATER', 'MELON', 'a big juicy green fruit'],
  ['SNOW', 'MAN', 'a man built out of snow'],
  ['SNOW', 'FLAKE', 'a single crystal of snow'],
  ['SNOW', 'BALL', 'a ball of packed snow'],
  ['SNOW', 'BOARD', 'a board for riding down snow'],
  ['BUTTER', 'FLY', 'a bright-winged insect'],
  ['DRAGON', 'FLY', 'a long-winged pond insect'],
  ['KEY', 'BOARD', 'the keys you type on'],
  ['KEY', 'CHAIN', 'a ring that holds your keys'],
  ['KEY', 'PAD', 'a small panel of keys'],
  ['BACK', 'PACK', 'a bag you carry on your back'],
  ['BACK', 'BONE', 'the spine that holds you up'],
  ['BACK', 'YARD', 'the yard behind a house'],
  ['FOOT', 'BALL', 'the game played with feet and a ball'],
  ['FOOT', 'PRINT', 'a mark a foot leaves behind'],
  ['BASE', 'BALL', 'the game of bats, balls and bases'],
  ['BASKET', 'BALL', 'the game of hoops and baskets'],
  ['TOOTH', 'BRUSH', 'a brush for cleaning teeth'],
  ['HAIR', 'CUT', 'a fresh trim for your hair'],
  ['DAY', 'DREAM', 'a pleasant dream while awake'],
  ['NIGHT', 'MARE', 'a frightening dream'],
  ['CUP', 'CAKE', 'a tiny cake in a cup'],
  ['PAN', 'CAKE', 'a flat cake from a pan'],
  ['POP', 'CORN', 'corn that pops into a snack'],
  ['GRASS', 'HOPPER', 'a jumping insect of the grass'],
  ['LADY', 'BUG', 'a red beetle with black spots'],
  ['SPACE', 'SHIP', 'a ship that flies through space'],
  ['WORK', 'SHOP', 'a room for making and mending'],
  ['PLAY', 'GROUND', 'a place with swings and slides'],
  ['SCHOOL', 'HOUSE', 'a house where children learn'],
  ['MAIL', 'BOX', 'a box where the post arrives'],
  ['POST', 'CARD', 'a card sent through the post'],
  ['EARTH', 'QUAKE', 'when the ground shakes'],
  ['THUNDER', 'STORM', 'a storm of thunder and lightning'],
  ['WIND', 'MILL', 'a mill turned by the wind'],
  ['WIND', 'SHIELD', 'the glass at the front of a car'],
  ['STRAW', 'BERRY', 'a sweet red berry'],
  ['BLACK', 'BERRY', 'a dark purple berry'],
  ['BLUE', 'BERRY', 'a small blue berry'],
  ['FINGER', 'PRINT', 'the pattern on a fingertip'],
  ['FINGER', 'NAIL', 'the nail on a fingertip'],
  ['EYE', 'BALL', 'the ball that lets you see'],
  ['JELLY', 'FISH', 'a drifting sea creature with a sting'],
  ['HONEY', 'BEE', 'a bee that makes honey'],
  ['HONEY', 'MOON', 'a trip after a wedding'],
  ['GINGER', 'BREAD', 'spiced biscuit, often a little man'],
  ['SKATE', 'BOARD', 'a board for skating on streets'],
  ['SURF', 'BOARD', 'a board for riding waves'],
  ['CHALK', 'BOARD', 'a board you write on with chalk'],
  ['WHITE', 'BOARD', 'a board you write on with markers'],
  ['BLACK', 'BOARD', 'a dark board in a classroom'],
  ['PAPER', 'CLIP', 'a clip that holds papers together'],
  ['PAPER', 'BACK', 'a book with a soft paper cover'],
  ['FRONT', 'YARD', 'the yard in front of a house'],
  ['PLAY', 'MATE', 'a friend to play with'],
  ['TEAM', 'MATE', 'someone on your team'],
  ['CLASS', 'MATE', 'someone in your class'],
  ['ROOM', 'MATE', 'someone you share a room with'],
  ['CHECK', 'MATE', 'the winning move in chess'],
  ['SOUL', 'MATE', 'a perfect match for your soul'],
  ['SHIP', 'MATE', 'a fellow sailor on your ship'],
  ['TEA', 'POT', 'a pot that pours tea'],
  ['TEA', 'CUP', 'a small cup for tea'],
  ['DOOR', 'BELL', 'a bell beside the door'],
  ['DOOR', 'KNOB', 'the knob you turn to open a door'],
  ['BED', 'ROOM', 'a room for sleeping in'],
  ['BATH', 'ROOM', 'a room for bathing in'],
  ['CLASS', 'ROOM', 'a room where a class meets'],
  ['HEAD', 'PHONE', 'phones you wear on your head'],
  ['ICE', 'BERG', 'a mountain of ice in the sea'],
  ['LILY', 'PAD', 'a flat leaf a frog sits on'],
  ['MOUSE', 'PAD', 'a pad your mouse slides on'],
  ['NOTE', 'PAD', 'a pad for jotting notes'],
  ['LAUNCH', 'PAD', 'where rockets lift off'],
];

/** "A|B" for every compound, so a pair can be looked up in either order's absence. */
export const COMPOUND_KEYS = new Set(COMPOUNDS.map(([a, b]) => `${a}|${b}`));

/** The gloss for a compound word, or '' when the pair is not a compound. */
export function glossFor(a, b) {
  for (const [first, second, gloss] of COMPOUNDS) {
    if (first === a && second === b) return gloss;
  }
  return '';
}

/**
 * Pick `count` compounds whose parts are all different from one another AND whose parts
 * never pair across compounds: STAR (of STARLIGHT) beside SHIP (of SPACESHIP) would make
 * STARSHIP, a second answer hiding in the tray, so such a pick is refused. The reverse
 * order of a compound must not be a compound either. Shuffled with the given random
 * function, so one tray never needs the same tile twice and never hides an extra word.
 */
export function pickCompounds(random, count) {
  const order = COMPOUNDS.map((_, index) => index);
  for (let index = order.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [order[index], order[other]] = [order[other], order[index]];
  }
  const picked = [];
  const usedParts = new Set();
  for (const index of order) {
    if (picked.length >= count) break;
    const [a, b] = COMPOUNDS[index];
    if (usedParts.has(a) || usedParts.has(b)) continue;
    if (COMPOUND_KEYS.has(`${b}|${a}`)) continue;
    let clean = true;
    for (const part of usedParts) {
      if (
        COMPOUND_KEYS.has(`${part}|${a}`) || COMPOUND_KEYS.has(`${a}|${part}`) ||
        COMPOUND_KEYS.has(`${part}|${b}`) || COMPOUND_KEYS.has(`${b}|${part}`)
      ) {
        clean = false;
        break;
      }
    }
    if (!clean) continue;
    usedParts.add(a);
    usedParts.add(b);
    picked.push(COMPOUNDS[index]);
  }
  return picked;
}

/**
 * Pick `count` decoy parts: words that appear in the dictionary but, paired with any part
 * already on the tray in either order, make no compound at all. A decoy is bait, never a
 * second answer.
 */
export function pickDecoys(random, count, trayParts) {
  const allParts = new Set();
  for (const [a, b] of COMPOUNDS) {
    allParts.add(a);
    allParts.add(b);
  }
  const candidates = [...allParts].filter((part) => !trayParts.has(part));
  for (let index = candidates.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [candidates[index], candidates[other]] = [candidates[other], candidates[index]];
  }
  const decoys = [];
  for (const part of candidates) {
    if (decoys.length >= count) break;
    let clean = true;
    for (const other of [...trayParts, ...decoys]) {
      if (COMPOUND_KEYS.has(`${part}|${other}`) || COMPOUND_KEYS.has(`${other}|${part}`)) {
        clean = false;
        break;
      }
    }
    if (clean) decoys.push(part);
  }
  return decoys;
}
