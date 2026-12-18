// The counter wheel, the season and weather wheel, and the four combos.
//
// Counter wheel: Sun beats Root, Root beats Bloom, Bloom beats Rain, Rain beats Sun. A card
// facing the suit it beats strikes for 2 more (3 with the Prism Lens charm). The wheel is
// drawn on the table so the answer is always in view.
//
// Season wheel: five named seasons turn one notch every round. The season in the pointer
// boosts one suit by 1 power for that round (Harvest Moon boosts every suit and mends both
// growers), and the panel shows next round's forecast before you commit your sap.

export const COUNTER_WHEEL = {
  sun: 'root',
  root: 'bloom',
  bloom: 'rain',
  rain: 'sun',
};

export const COUNTER_BONUS = 2;

export function countersSuit(attackerSuit, defenderSuit) {
  return COUNTER_WHEEL[attackerSuit] === defenderSuit;
}

export const COUNTER_LINES = [
  'Sun beats Root',
  'Root beats Bloom',
  'Bloom beats Rain',
  'Rain beats Sun',
];

export const SEASON_WHEEL = [
  { id: 'first-bloom', name: 'First Bloom', weather: 'Petal Wind', boost: 'bloom', colour: '#EE5C90', note: 'Bloom strikes +1' },
  { id: 'long-sun', name: 'Long Sun', weather: 'Amber Noon', boost: 'sun', colour: '#F2A31C', note: 'Sun strikes +1' },
  { id: 'rain-market', name: 'Rain Market', weather: 'Steady Drizzle', boost: 'rain', colour: '#2C7FD6', note: 'Rain strikes +1' },
  { id: 'root-fair', name: 'Root Fair', weather: 'Deep Soil', boost: 'root', colour: '#2E9B57', note: 'Root strikes +1' },
  { id: 'harvest-moon', name: 'Harvest Moon', weather: 'Pale Moon', boost: 'all', colour: '#7B4BD6', note: 'All suits +1, both mend 1' },
];

/** Where the wheel points this round, and where it will point next. */
export function seasonWheelFor(round, wheelStart = 0) {
  const index = (wheelStart + round - 1) % SEASON_WHEEL.length;
  const nextIndex = (index + 1) % SEASON_WHEEL.length;
  const segment = SEASON_WHEEL[index];
  const next = SEASON_WHEEL[nextIndex];
  return {
    index,
    nextIndex,
    segment,
    next,
    forecastLine: `Next round: ${next.name}, ${next.note.toLowerCase()}`,
  };
}

/** The extra power a suit gets from the season wheel this round. */
export function weatherPowerFor(wheel, suit) {
  if (wheel === null || wheel === undefined) return 0;
  if (wheel.segment.boost === 'all') return 1;
  return wheel.segment.boost === suit ? 1 : 0;
}

/** True when this round's season mends both growers at the start of the round. */
export function seasonMendsBoth(wheel) {
  return wheel !== null && wheel !== undefined && wheel.segment.boost === 'all';
}

export const COMBOS = {
  pair: { key: 'pair', name: 'Suit Pair', bonus: '+1 power to both' },
  triple: { key: 'triple', name: 'Suit Triple', bonus: '+3 power each' },
  rainbow: { key: 'rainbow', name: 'Prism Rainbow', bonus: '+2 power all, +3 shield' },
  rising: { key: 'rising', name: 'Rising Harvest', bonus: '+2 power and draw 1' },
};

/**
 * Reads the cards a side played this turn, in play order, and returns every combo it made.
 * Pair and triple are counted per suit; the rainbow needs all four suits; the rising harvest
 * needs three plays whose costs climb by one each.
 */
export function detectCombos(plays) {
  const combos = [];
  const bySuit = new Map();
  for (const play of plays) {
    const list = bySuit.get(play.card.suit) ?? [];
    list.push(play);
    bySuit.set(play.card.suit, list);
  }
  for (const [suit, list] of bySuit) {
    if (list.length >= 3) {
      combos.push({ ...COMBOS.triple, suit, uids: list.map((play) => play.uid), count: list.length });
    } else if (list.length === 2) {
      combos.push({ ...COMBOS.pair, suit, uids: list.map((play) => play.uid), count: 2 });
    }
  }
  if (bySuit.size === 4) {
    combos.push({ ...COMBOS.rainbow, suit: null, uids: plays.map((play) => play.uid), count: 4 });
  }
  const rising = findRisingRun(plays);
  if (rising !== null) {
    combos.push({ ...COMBOS.rising, suit: null, uids: rising.map((play) => play.uid), count: 3 });
  }
  return combos;
}

/** The first three plays, in order, whose sap costs climb by one each. */
function findRisingRun(plays) {
  for (let start = 0; start < plays.length; start += 1) {
    const run = [plays[start]];
    for (let next = start + 1; next < plays.length && run.length < 3; next += 1) {
      const wanted = run[run.length - 1].card.cost + 1;
      if (plays[next].card.cost === wanted) run.push(plays[next]);
    }
    if (run.length === 3) return run;
  }
  return null;
}

/**
 * What the combos add up to: power for named cards, power for every garden card, shield and
 * draws. `comboFan` is the charm that makes every combo bonus one point stronger.
 */
export function comboBonuses(combos, hasComboFan = false) {
  const powerByUid = new Map();
  const bonuses = { powerByUid, allPower: 0, shield: 0, draw: 0, combos, hasComboFan };
  const fan = hasComboFan ? 1 : 0;
  for (const combo of combos) {
    if (combo.key === 'pair') {
      for (const uid of combo.uids) powerByUid.set(uid, (powerByUid.get(uid) ?? 0) + 1 + fan);
    } else if (combo.key === 'triple') {
      for (const uid of combo.uids) powerByUid.set(uid, (powerByUid.get(uid) ?? 0) + 3 + fan);
    } else if (combo.key === 'rainbow') {
      bonuses.allPower += 2 + fan;
      bonuses.shield += 3;
    } else if (combo.key === 'rising') {
      const last = combo.uids[combo.uids.length - 1];
      powerByUid.set(last, (powerByUid.get(last) ?? 0) + 2 + fan);
      bonuses.draw += 1;
    }
  }
  return bonuses;
}

/** The one line the combo banner shows. */
export function comboBannerLine(combos) {
  if (combos.length === 0) return '';
  const named = combos.map((combo) => combo.name);
  return named.join(' + ');
}
