// The campaign: six rival growers, five seasons, sixteen draft charms.
//
// A run walks the season map in order. Each duel is one rival; a win drafts one charm from
// three, and the charm stays with the run. Rival heartwood climbs, their decks change, and
// each one has a stated habit the intent line calls back to.

export const RIVAL_GROWERS = [
  {
    id: 'mira',
    name: 'Mira Tallow',
    title: 'Keeper of the Amber Rows',
    habit: 'Shields first, then swings with Sun',
    line: 'Warm rows win slow, dear. You will learn patience or you will learn shade.',
    heartwood: 30,
    favoured: ['sun', 'bloom'],
    deckRecipe: [
      ['sun', 0], ['sun', 1], ['sun', 4], ['sun', 8], ['sun', 12], ['sun', 9],
      ['bloom', 0], ['bloom', 1], ['bloom', 5], ['bloom', 8], ['bloom', 13],
      ['sun', 3], ['bloom', 3], ['sun', 6], ['bloom', 6], ['sun', 10],
      ['bloom', 10], ['sun', 14], ['bloom', 11], ['bloom', 12],
      ['sun', 16], ['bloom', 17],
    ],
    portrait: { skin: '#F3C9A4', hair: '#7A4A1F', hat: '#F2A31C', shirt: '#EE5C90', accent: '#FFF3D0' },
  },
  {
    id: 'corbin',
    name: 'Corbin Reed',
    title: 'Ditchwright of the Low Fields',
    habit: 'Floods the lane you leave open',
    line: 'Every dry lane is a promise, and I do collect promises.',
    heartwood: 34,
    favoured: ['rain', 'root'],
    deckRecipe: [
      ['rain', 2], ['rain', 3], ['rain', 6], ['rain', 7], ['rain', 11], ['rain', 12],
      ['root', 0], ['root', 3], ['root', 5], ['root', 7], ['root', 12],
      ['rain', 0], ['root', 1], ['rain', 9], ['root', 9], ['rain', 10],
      ['root', 10], ['rain', 14], ['root', 11], ['root', 13],
      ['rain', 16], ['root', 17],
    ],
    portrait: { skin: '#D8A47A', hair: '#22303C', hat: '#2C7FD6', shirt: '#2E9B57', accent: '#D9ECFF' },
  },
  {
    id: 'sable',
    name: 'Sable Quince',
    title: 'Grafter of the Petal Terraces',
    habit: 'Mends and grows, refusing to die',
    line: 'Cut me back and I come up thicker. Ask the terraces.',
    heartwood: 38,
    favoured: ['bloom', 'root'],
    deckRecipe: [
      ['bloom', 1], ['bloom', 4], ['bloom', 5], ['bloom', 11], ['bloom', 12], ['bloom', 15],
      ['root', 1], ['root', 4], ['root', 5], ['root', 11], ['root', 12],
      ['bloom', 0], ['root', 0], ['bloom', 8], ['root', 8], ['bloom', 13],
      ['root', 13], ['bloom', 14], ['root', 14], ['bloom', 10],
      ['bloom', 17], ['root', 18],
    ],
    portrait: { skin: '#B97C55', hair: '#2B1B14', hat: '#EE5C90', shirt: '#F2A31C', accent: '#FFE1EC' },
  },
  {
    id: 'otto',
    name: 'Otto Brindle',
    title: 'Frostwarden of the North Wall',
    habit: 'Freezes your best lane, then walks past it',
    line: 'Cold is only a long patience. Your best row will wait in it.',
    heartwood: 42,
    favoured: ['root', 'rain'],
    deckRecipe: [
      ['root', 6], ['root', 9], ['root', 12], ['root', 15], ['root', 10], ['root', 8],
      ['rain', 6], ['rain', 9], ['rain', 12], ['rain', 15], ['rain', 10],
      ['root', 0], ['rain', 0], ['root', 3], ['rain', 3], ['root', 14],
      ['rain', 14], ['root', 13], ['rain', 13], ['rain', 8],
      ['root', 16], ['rain', 18],
    ],
    portrait: { skin: '#E7C3A6', hair: '#C9D6DE', hat: '#2E9B57', shirt: '#2C7FD6', accent: '#E4F3EC' },
  },
  {
    id: 'wren',
    name: 'Wren Halloway',
    title: 'Sunbroker of the Amber Rush',
    habit: 'Scorches heartwood, ignoring your lanes',
    line: 'I do not need your rows. I need a clear noon and a lens.',
    heartwood: 46,
    favoured: ['sun', 'rain'],
    deckRecipe: [
      ['sun', 9], ['sun', 14], ['sun', 10], ['sun', 13], ['sun', 15], ['sun', 12],
      ['rain', 9], ['rain', 14], ['rain', 10], ['rain', 13], ['rain', 15],
      ['sun', 0], ['rain', 0], ['sun', 3], ['rain', 3], ['sun', 8],
      ['rain', 8], ['sun', 6], ['rain', 6], ['rain', 12],
      ['sun', 18], ['rain', 19],
    ],
    portrait: { skin: '#F0C7A0', hair: '#8A3B12', hat: '#FFB020', shirt: '#EE5C90', accent: '#FFF0C7' },
  },
  {
    id: 'pomeline',
    name: 'Pomeline Ash',
    title: 'Judge of the Prism Harvest',
    habit: 'Counters the suit you show most',
    line: 'Show me a colour and I will show you its wheel. Every harvest is judged.',
    heartwood: 50,
    favoured: ['sun', 'rain', 'bloom', 'root'],
    deckRecipe: [
      ['sun', 14], ['rain', 14], ['bloom', 14], ['root', 14],
      ['sun', 13], ['rain', 13], ['bloom', 13], ['root', 13],
      ['sun', 11], ['rain', 11], ['bloom', 11], ['root', 11],
      ['sun', 9], ['rain', 9], ['bloom', 9], ['root', 9],
      ['sun', 7], ['rain', 7], ['bloom', 7], ['root', 7],
      ['sun', 19], ['rain', 19], ['bloom', 19], ['root', 19],
    ],
    portrait: { skin: '#8C5A3C', hair: '#1B1B1B', hat: '#7B4BD6', shirt: '#2E9B57', accent: '#EDE4FF' },
  },
];

export const SEASONS = [
  { id: 'first-bloom', name: 'First Bloom', weather: 'Petal Wind', boost: 'bloom', rivals: ['mira'], blurb: 'Warm rain and open rows' },
  { id: 'long-sun', name: 'Long Sun', weather: 'Amber Noon', boost: 'sun', rivals: ['corbin'], blurb: 'Long light, long ledgers' },
  { id: 'rain-market', name: 'Rain Market', weather: 'Steady Drizzle', boost: 'rain', rivals: ['sable', 'otto'], blurb: 'Two growers share one stall' },
  { id: 'amber-rush', name: 'Amber Rush', weather: 'Hot Haze', boost: 'sun', rivals: ['wren'], blurb: 'The lens is out and the sap runs thin' },
  { id: 'first-frost', name: 'First Frost', weather: 'Cold Dew', boost: 'root', rivals: ['pomeline'], blurb: 'The last duel of the harvest' },
];

export const CHARMS = [
  { id: 'amber-thimble', name: 'Amber Thimble', text: 'Gain 1 extra sap every round.', tag: 'sap', colour: '#F2A31C' },
  { id: 'dew-locket', name: 'Dew Locket', text: 'Start every duel with 6 heartwood shield.', tag: 'shield', colour: '#2C7FD6' },
  { id: 'petal-ledger', name: 'Petal Ledger', text: 'Your hand holds 6 cards instead of 5.', tag: 'hand', colour: '#EE5C90' },
  { id: 'root-anchor', name: 'Root Anchor', text: 'Every card you plant gains 1 grit.', tag: 'grit', colour: '#2E9B57' },
  { id: 'sun-dial', name: 'Sun Dial', text: 'Your Sun cards strike for 1 more.', tag: 'sun', colour: '#F2A31C' },
  { id: 'rain-chime', name: 'Rain Chime', text: 'Your Rain cards strike for 1 more.', tag: 'rain', colour: '#2C7FD6' },
  { id: 'bloom-ribbon', name: 'Bloom Ribbon', text: 'Your Bloom cards strike for 1 more.', tag: 'bloom', colour: '#EE5C90' },
  { id: 'root-bell', name: 'Root Bell', text: 'Your Root cards strike for 1 more.', tag: 'root', colour: '#2E9B57' },
  { id: 'combo-fan', name: 'Combo Fan', text: 'Every combo bonus gives 1 more power.', tag: 'combo', colour: '#7B4BD6' },
  { id: 'kindling', name: 'Kindling', text: 'Your first card each round costs 0 sap.', tag: 'sap', colour: '#F2A31C' },
  { id: 'mending-cup', name: 'Mending Cup', text: 'Mend effects heal 2 more.', tag: 'mend', colour: '#EE5C90' },
  { id: 'prism-lens', name: 'Prism Lens', text: 'The counter wheel gives 3 power, not 2.', tag: 'wheel', colour: '#2C7FD6' },
  { id: 'orchard-wall', name: 'Orchard Wall', text: 'Start every round with 2 heartwood shield.', tag: 'shield', colour: '#2E9B57' },
  { id: 'echo-horn', name: 'Echo Horn', text: 'Your Echo cards count one extra suit mate.', tag: 'echo', colour: '#EE5C90' },
  { id: 'thorn-hedge', name: 'Thorn Hedge', text: 'Your strikes take 1 more grit from the card opposite.', tag: 'grit', colour: '#7B4BD6' },
  { id: 'pruning-knife', name: 'Pruning Knife', text: 'Replanting your own lane gives 1 sap back.', tag: 'sap', colour: '#F2A31C' },
];

export function rivalById(id) {
  const rival = RIVAL_GROWERS.find((entry) => entry.id === id);
  if (rival === undefined) throw new Error(`unknown rival: ${id}`);
  return rival;
}

export function seasonOfRival(rivalId) {
  return SEASONS.find((season) => season.rivals.includes(rivalId)) ?? SEASONS[0];
}

/** The campaign order of rival ids, season by season, so the map and the duel order never drift apart. */
export const CAMPAIGN_ORDER = SEASONS.flatMap((season) => season.rivals);

/** A fresh run: season 1, first rival, no charms, seed kept for the whole run. */
export function createCampaign(seed, difficulty = 'grower') {
  return {
    seed,
    difficulty,
    charms: [],
    defeated: [],
    score: 0,
    currentRivalId: CAMPAIGN_ORDER[0],
    duelsWon: 0,
  };
}

export function charmById(id) {
  return CHARMS.find((charm) => charm.id === id) ?? null;
}

/** Three charms the run does not own yet, drawn with the run's own seeded generator. */
export function drawCharmChoices(campaign, random) {
  const owned = new Set(campaign.charms);
  const pool = CHARMS.filter((charm) => !owned.has(charm.id));
  const choices = [];
  const bag = pool.slice();
  while (choices.length < 3 && bag.length > 0) {
    const index = Math.floor(random() * bag.length);
    choices.push(bag.splice(index, 1)[0]);
  }
  return choices;
}

export function nextRivalOf(campaign) {
  const index = CAMPAIGN_ORDER.indexOf(campaign.currentRivalId);
  return CAMPAIGN_ORDER[index + 1] ?? null;
}

export function seasonIndexOfRival(rivalId) {
  return SEASONS.findIndex((season) => season.rivals.includes(rivalId));
}

export const DIFFICULTIES = [
  { id: 'sprout', name: 'Sprout', text: 'Rival has 4 less heartwood and 1 less sap', rivalHeartwoodDelta: -4, rivalSapDelta: -1, aiDepth: 'simple' },
  { id: 'grower', name: 'Grower', text: 'The intended duel, both sides even', rivalHeartwoodDelta: 0, rivalSapDelta: 0, aiDepth: 'normal' },
  { id: 'master', name: 'Orchard Master', text: 'Rival has 6 more heartwood and 1 more sap', rivalHeartwoodDelta: 6, rivalSapDelta: 1, aiDepth: 'sharp' },
];
