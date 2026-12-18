// The 80 orchard cards of PRISM HARVEST.
//
// Four suits of 20 named cards each, all generated from one readable table: every card
// carries a name, a sap cost (1 to 5), a power, and exactly one of eight effect families.
// Suits are told apart by colour and by shape: Sun amber circle, Rain blue drop, Bloom
// pink flower, Root green diamond. The counter wheel runs Sun over Root, Root over Bloom,
// Bloom over Rain, Rain over Sun.

export const SUITS = {
  sun: { key: 'sun', name: 'Sun', color: '#F2A31C', deep: '#B26A00', pale: '#FFE9B8', shape: 'circle', beats: 'root', motto: 'amber circle' },
  rain: { key: 'rain', name: 'Rain', color: '#2C7FD6', deep: '#17538F', pale: '#CFE4FB', shape: 'drop', beats: 'sun', motto: 'blue drop' },
  bloom: { key: 'bloom', name: 'Bloom', color: '#EE5C90', deep: '#AC2C5C', pale: '#FFD6E4', shape: 'flower', beats: 'rain', motto: 'pink flower' },
  root: { key: 'root', name: 'Root', color: '#2E9B57', deep: '#1A6336', pale: '#CDEFD8', shape: 'diamond', beats: 'bloom', motto: 'green diamond' },
};

export const SUIT_ORDER = ['sun', 'rain', 'bloom', 'root'];

export const EFFECT_FAMILIES = {
  draw: { key: 'draw', name: 'Draw', motif: 'fan', describe: (n) => `Draw ${n} card${n === 1 ? '' : 's'}` },
  shield: { key: 'shield', name: 'Shield', motif: 'shield', describe: (n) => `Shield ${n}, grit +1` },
  mend: { key: 'mend', name: 'Mend', motif: 'can', describe: (n) => `Mend ${n} heartwood` },
  scorch: { key: 'scorch', name: 'Scorch', motif: 'beam', describe: (n) => `Scorch rival ${n}` },
  frost: { key: 'frost', name: 'Frost', motif: 'flake', describe: (n) => `Freeze opposite ${n}` },
  sap: { key: 'sap', name: 'Sap', motif: 'drip', describe: (n) => `Gain ${n} sap, rival -1` },
  grow: { key: 'grow', name: 'Grow', motif: 'vine', describe: (n) => `Grows +${n} a round` },
  echo: { key: 'echo', name: 'Echo', motif: 'rings', describe: (n) => `+${n} per suit mate` },
};

export const EFFECT_ORDER = ['draw', 'shield', 'mend', 'scorch', 'frost', 'sap', 'grow', 'echo'];

// Twenty archetypes: cost, power, effect, amount. Each suit renames all twenty, so the
// numbers stay balanced across suits while the flavour stays in the orchard.
export const CARD_ARCHETYPES = [
  { slot: 0, cost: 1, power: 2, effect: 'draw', amount: 1 },
  { slot: 1, cost: 1, power: 2, effect: 'shield', amount: 2 },
  { slot: 2, cost: 1, power: 3, effect: 'sap', amount: 1 },
  { slot: 3, cost: 2, power: 3, effect: 'draw', amount: 1 },
  { slot: 4, cost: 2, power: 4, effect: 'shield', amount: 2 },
  { slot: 5, cost: 2, power: 3, effect: 'mend', amount: 3 },
  { slot: 6, cost: 2, power: 4, effect: 'frost', amount: 1 },
  { slot: 7, cost: 3, power: 5, effect: 'draw', amount: 2 },
  { slot: 8, cost: 3, power: 5, effect: 'shield', amount: 3 },
  { slot: 9, cost: 3, power: 4, effect: 'scorch', amount: 3 },
  { slot: 10, cost: 3, power: 6, effect: 'sap', amount: 2 },
  { slot: 11, cost: 4, power: 6, effect: 'mend', amount: 4 },
  { slot: 12, cost: 4, power: 7, effect: 'grow', amount: 1 },
  { slot: 13, cost: 4, power: 6, effect: 'echo', amount: 1 },
  { slot: 14, cost: 5, power: 8, effect: 'scorch', amount: 4 },
  { slot: 15, cost: 5, power: 8, effect: 'grow', amount: 2 },
  { slot: 16, cost: 1, power: 2, effect: 'frost', amount: 1 },
  { slot: 17, cost: 2, power: 3, effect: 'echo', amount: 1 },
  { slot: 18, cost: 4, power: 7, effect: 'draw', amount: 2 },
  { slot: 19, cost: 5, power: 9, effect: 'shield', amount: 4 },
];

// One readable name table: suit, then twenty names in archetype order.
export const CARD_NAMES = {
  sun: [
    'First Light Sprout', 'Amber Lantern', 'Honey Dipper', 'Sunwheel Cart',
    'Beeswax Buckler', 'Noon Kettle', 'Heat Haze Fan', 'Goldglean Basket',
    'Copper Parasol', 'Lens of Noon', 'Wax Ledger', 'Honey Jar',
    'Sunflower Ladder', 'Amber Echo Chime', 'Midsummer Forge', 'Solstice Crown',
    'Shade Cloth', 'Amber Twin Cup', 'Harvest Cart', 'Amber Bastion',
  ],
  rain: [
    'Dew Cup', 'Drizzle Flask', 'Puddle Ladle', 'Rain Barrel',
    'Mist Cloak', 'Cloud Net', 'Sleet Pin', 'Downpour Drum',
    'Silver Awning', 'Storm Sling', 'Cistern Key', 'River Harp',
    'Floodgate Wheel', 'Mist Echo Bell', 'Monsoon Bellows', 'Rain Crown',
    'Chill Flask', 'Twin Rain Gauge', 'Cistern Cart', 'Monsoon Wall',
  ],
  bloom: [
    'Petal Pin', 'Blossom Chime', 'Nectar Thimble', 'Bud Wreath',
    'Petal Fan', 'Rose Cup', 'Frost Petal', 'Bouquet Cart',
    'Pink Parasol', 'Thorn Sling', 'Honey Tongue', 'Orchard Posy',
    'Blossom Ladder', 'Petal Echo Harp', 'Rose Forge', 'Bloom Crown',
    'Frost Nap', 'Twin Petal Pin', 'Petal Cart', 'Rose Bastion',
  ],
  root: [
    'Root Thread', 'Taproot Plate', 'Sap Tap', 'Vine Basket',
    'Moss Buckler', 'Deepwell Cup', 'Cold Root', 'Burrow Cart',
    'Bark Parasol', 'Graft Knife', 'Cellar Key', 'Old Vine Harp',
    'Green Ladder', 'Root Echo Drum', 'Granite Root', 'Root Crown',
    'Cold Cellar Jar', 'Twin Root Ring', 'Cellar Cart', 'Oak Bulwark',
  ],
};

/** The 80 card definitions, keyed by id such as "sun-04". */
export const CARDS = buildCardTable();

function buildCardTable() {
  const table = {};
  for (const suitKey of SUIT_ORDER) {
    const suit = SUITS[suitKey];
    CARD_ARCHETYPES.forEach((archetype, index) => {
      const id = `${suitKey}-${String(index + 1).padStart(2, '0')}`;
      table[id] = {
        id,
        slot: index,
        name: CARD_NAMES[suitKey][index],
        suit: suitKey,
        suitName: suit.name,
        color: suit.color,
        shape: suit.shape,
        cost: archetype.cost,
        power: archetype.power,
        effect: archetype.effect,
        amount: archetype.amount,
        effectText: EFFECT_FAMILIES[archetype.effect].describe(archetype.amount),
      };
    });
  }
  return table;
}

export const CARD_IDS = Object.keys(CARDS);

/** A card definition by id, with a clear failure if a deck recipe names a card that is not there. */
export function cardById(id) {
  const card = CARDS[id];
  if (card === undefined) throw new Error(`unknown card id: ${id}`);
  return card;
}

/** Grit is the card's staying power in a lane: a shield of 3 plus its sap cost. */
export function gritOf(card) {
  return 3 + card.cost;
}

/** Deck recipes are lists of [suit, archetype index] pairs, so every deck is real cards. */
export function deckFromRecipe(recipe) {
  return recipe.map(([suit, slot]) => cardById(`${suit}-${String(slot + 1).padStart(2, '0')}`));
}

// The player's 24 card orchard deck: every effect family appears, costs run 1 to 5, all four
// suits are represented so the counter wheel and the rainbow combo are both reachable, and the
// four newest archetypes are in the deck so they turn up in real duels.
export const PLAYER_DECK_RECIPE = [
  ['sun', 0], ['sun', 8], ['sun', 14], ['sun', 4], ['sun', 12], ['sun', 17],
  ['rain', 2], ['rain', 6], ['rain', 10], ['rain', 14], ['rain', 16],
  ['bloom', 1], ['bloom', 5], ['bloom', 9], ['bloom', 13], ['bloom', 15], ['bloom', 18],
  ['root', 3], ['root', 7], ['root', 11], ['root', 12], ['root', 15], ['root', 1], ['root', 19],
];

/** Suit counts of a recipe, for the deck panel and for honest rival habits. */
export function recipeSuitCounts(recipe) {
  const counts = { sun: 0, rain: 0, bloom: 0, root: 0 };
  for (const [suit] of recipe) counts[suit] += 1;
  return counts;
}
