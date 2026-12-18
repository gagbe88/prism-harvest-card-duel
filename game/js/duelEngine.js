// The duel engine: the whole rule set of PRISM HARVEST, with no rendering in it.
//
// Two growers stand at 30 heartwood over three garden lanes. Sap grows from 3 to 8 across
// the rounds and pays for cards. A card planted in a lane keeps a grit shield and strikes at
// the end of its owner's turn: it hits the card opposite, or the rival heartwood when that
// lane is empty, and damage past a card's grit spills into the heartwood. Shields on the
// heartwood soak the spill. Every rule here is mirrored on the table by the renderer.

import { deckFromRecipe, gritOf, PLAYER_DECK_RECIPE, SUITS } from './cards80Data.js';
import { createSeededRandom, shuffled } from './seededRandom.js';
import {
  comboBonuses,
  COUNTER_BONUS,
  countersSuit,
  detectCombos,
  seasonMendsBoth,
  seasonWheelFor,
  weatherPowerFor,
} from './comboAndCounterWheel.js';
import { DIFFICULTIES } from './campaignSeasons.js';
import { chooseFollowUpCard, chooseRivalIntent } from './rivalIntentAi.js';

export const LANES = 3;
export const START_HEARTWOOD = 30;
export const MAX_SAP = 8;
export const HAND_SIZE = 5;

let nextUid = 1;
function freshUid() {
  nextUid += 1;
  return `c${nextUid}`;
}

export function instantiateCard(definition) {
  const grit = gritOf(definition);
  return {
    ...definition,
    uid: freshUid(),
    grit,
    maxGrit: grit,
    growBonus: 0,
    growAmount: definition.effect === 'grow' ? definition.amount : 0,
    echoAmount: definition.effect === 'echo' ? definition.amount : 0,
    frozen: 0,
  };
}

function createSide(key, heartwood, deck, handSize) {
  return {
    key,
    heartwood,
    maxHeartwood: heartwood,
    shield: 0,
    sap: 0,
    budget: 3,
    hand: [],
    deck,
    discard: [],
    lanes: new Array(LANES).fill(null),
    handSize,
    nextSapPenalty: 0,
    firstPlayFree: false,
    score: 0,
  };
}

/**
 * A full duel, ready for the player's first turn. `charms` are charm ids from the campaign;
 * `wheelStart` turns the season wheel to a chosen notch, so showcase states are repeatable.
 */
export function createDuel(options) {
  const seed = options.seed >>> 0;
  const random = createSeededRandom(seed);
  const rival = options.rival;
  const difficulty = DIFFICULTIES.find((entry) => entry.id === (options.difficulty ?? 'grower')) ?? DIFFICULTIES[1];
  const charmKeys = new Set(options.charms ?? []);
  const playerHandSize = HAND_SIZE + (charmKeys.has('petal-ledger') ? 1 : 0);
  const playerHeartwood = START_HEARTWOOD + (options.playerHeartwoodDelta ?? 0);
  const rivalHeartwood = Math.max(12, rival.heartwood + difficulty.rivalHeartwoodDelta);

  const duel = {
    seed,
    random,
    rivalDef: rival,
    difficulty,
    charmKeys,
    round: 1,
    phase: 'player',
    wheelStart: options.wheelStart ?? 0,
    wheel: null,
    player: createSide('player', playerHeartwood, shuffled(deckFromRecipe(PLAYER_DECK_RECIPE).map(instantiateCard), random), playerHandSize),
    rival: createSide('rival', rivalHeartwood, shuffled(deckFromRecipe(rival.deckRecipe).map(instantiateCard), random), HAND_SIZE),
    plays: [],
    rivalPlays: [],
    lastCombos: [],
    comboBanner: null,
    intent: null,
    events: [],
    log: [],
    winner: null,
    stats: {
      damageDealt: 0,
      damageTaken: 0,
      cardsPlayed: 0,
      cardsUprooted: 0,
      combosMade: 0,
      bestCombo: '',
      rounds: 1,
      strikes: 0,
      score: 0,
    },
  };
  duel.player.rivalSapDelta = difficulty.rivalSapDelta;
  duel.player.score = 0;
  if (charmKeys.has('dew-locket')) duel.player.shield += 6;

  startRound(duel, { silent: true });
  return duel;
}

/** Both sides get their sap, the wheel turns, hands refill, and the rival commits to an intent. */
export function startRound(duel, options = {}) {
  duel.wheel = seasonWheelFor(duel.round, duel.wheelStart);
  duel.plays = [];
  duel.rivalPlays = [];
  duel.lastCombos = [];
  duel.comboBanner = null;

  const baseSap = Math.min(MAX_SAP, 2 + duel.round);
  const playerSapBonus = duel.charmKeys.has('amber-thimble') ? 1 : 0;
  duel.player.budget = Math.min(MAX_SAP + 1, baseSap + playerSapBonus);
  duel.rival.budget = Math.min(MAX_SAP + 1, baseSap + duel.difficulty.rivalSapDelta);

  duel.player.sap = Math.max(0, duel.player.budget - duel.player.nextSapPenalty);
  duel.rival.sap = Math.max(0, duel.rival.budget - duel.rival.nextSapPenalty);
  duel.player.nextSapPenalty = 0;
  duel.rival.nextSapPenalty = 0;
  duel.player.firstPlayFree = duel.charmKeys.has('kindling');
  if (duel.charmKeys.has('orchard-wall')) {
    duel.player.shield += 2;
    pushEvent(duel, { type: 'effect', side: 'player', effect: 'shield', laneIndex: null, amount: 2, card: null, charm: 'orchard-wall' });
  }

  refillHand(duel, 'player');
  refillHand(duel, 'rival');
  duel.stats.rounds = duel.round;

  if (seasonMendsBoth(duel.wheel)) {
    mend(duel, 'player', 1, { quiet: options.silent });
    mend(duel, 'rival', 1, { quiet: options.silent });
  }
  duel.intent = chooseRivalIntent(duel);
  if (options.silent !== true) {
    pushEvent(duel, { type: 'round', round: duel.round, season: duel.wheel.segment.name });
  }
}

/** Draws only the cards a hand is short of its size, so a refill never overfills it. */
export function refillHand(duel, sideKey) {
  const side = sideKey === 'player' ? duel.player : duel.rival;
  return drawCards(duel, sideKey, Math.max(0, side.handSize - side.hand.length));
}

export function drawCards(duel, sideKey, count) {
  const side = sideKey === 'player' ? duel.player : duel.rival;
  const drawn = [];
  for (let i = 0; i < count; i += 1) {
    if (side.deck.length === 0) {
      if (side.discard.length === 0) break;
      side.deck = shuffled(side.discard, duel.random);
      side.discard = [];
    }
    const card = side.deck.pop();
    side.hand.push(card);
    drawn.push(card);
  }
  if (drawn.length > 0) pushEvent(duel, { type: 'draw', side: sideKey, count: drawn.length });
  return drawn;
}

function pushEvent(duel, event) {
  duel.events.push(event);
}

export function takeEvents(duel) {
  const events = duel.events;
  duel.events = [];
  return events;
}

export function sapCostOf(duel, sideKey, card) {
  const side = sideKey === 'player' ? duel.player : duel.rival;
  if (sideKey === 'player' && side.firstPlayFree && duel.plays.length === 0) return 0;
  return card.cost;
}

/** Every play the player may make right now: a card, a lane, and what it costs. */
export function legalPlays(duel) {
  if (duel.phase !== 'player' || duel.winner !== null) return [];
  const plays = [];
  duel.player.hand.forEach((card, handIndex) => {
    const cost = sapCostOf(duel, 'player', card);
    if (cost > duel.player.sap) return;
    for (let laneIndex = 0; laneIndex < LANES; laneIndex += 1) {
      plays.push({
        handIndex,
        laneIndex,
        card,
        cost,
        replaces: duel.player.lanes[laneIndex] ?? null,
      });
    }
  });
  return plays;
}

export function canPlay(duel, handIndex, laneIndex) {
  return legalPlays(duel).some((play) => play.handIndex === handIndex && play.laneIndex === laneIndex);
}

/**
 * Plants a card from a hand into a lane. A lane already holding your card is replanted: the
 * old grower is uprooted and takes one parting strike on the way out. Returns the events it
 * made so the table can animate them.
 */
export function playCard(duel, sideKey, handIndex, laneIndex, options = {}) {
  if (duel.winner !== null) return [];
  if (sideKey === 'player' && duel.phase !== 'player') return [];
  const side = sideKey === 'player' ? duel.player : duel.rival;
  const card = side.hand[handIndex];
  if (card === undefined) return [];
  const cost = sapCostOf(duel, sideKey, card);
  if (cost > side.sap) return [];
  const before = duel.events.length;

  side.hand.splice(handIndex, 1);
  side.sap -= cost;
  if (sideKey === 'player' && duel.player.firstPlayFree && duel.plays.length === 0) duel.player.firstPlayFree = false;

  const outgoing = side.lanes[laneIndex];
  if (outgoing !== null) {
    uproot(duel, sideKey, laneIndex, 'replant');
    strikeWithCard(duel, sideKey, outgoing, laneIndex, 'parting');
    if (sideKey === 'player' && duel.charmKeys.has('pruning-knife')) {
      side.sap = Math.min(side.budget, side.sap + 1);
      pushEvent(duel, { type: 'effect', side: 'player', effect: 'sap', laneIndex, amount: 1, card, charm: 'pruning-knife' });
    }
  }

  const planted = instantiateCard(card);
  if (duel.charmKeys.has('root-anchor') && sideKey === 'player') {
    planted.grit += 1;
    planted.maxGrit += 1;
  }
  side.lanes[laneIndex] = planted;

  const play = { uid: planted.uid, card: planted, laneIndex, side: sideKey, cost, order: (sideKey === 'player' ? duel.plays : duel.rivalPlays).length };
  if (sideKey === 'player') {
    duel.plays.push(play);
    duel.stats.cardsPlayed += 1;
  } else {
    duel.rivalPlays.push(play);
  }
  pushEvent(duel, { type: 'play', side: sideKey, card: planted, laneIndex, cost, free: cost === 0 && card.cost > 0 });

  applyOnPlayEffect(duel, sideKey, planted, laneIndex);

  const combos = detectCombos(sideKey === 'player' ? duel.plays : duel.rivalPlays);
  const fresh = combos.filter((combo) => !duel.lastCombos.some((old) => old.key === combo.key && old.suit === combo.suit));
  if (fresh.length > 0) {
    duel.lastCombos = combos;
    const label = fresh.map((combo) => `${combo.name} ${combo.bonus}`).join(' and ');
    duel.comboBanner = { line: label, side: sideKey, combos: fresh, at: Date.now() };
    if (sideKey === 'player') {
      duel.stats.combosMade += fresh.length;
      duel.stats.bestCombo = label;
      duel.player.score += 6 * fresh.length;
      duel.stats.score = duel.player.score;
    }
    pushEvent(duel, { type: 'combo', side: sideKey, combos: fresh, line: label });
  }

  checkWinner(duel);
  return duel.events.slice(before);
}

function applyOnPlayEffect(duel, sideKey, card, laneIndex) {
  const side = sideKey === 'player' ? duel.player : duel.rival;
  const otherKey = sideKey === 'player' ? 'rival' : 'player';
  const other = otherKey === 'player' ? duel.player : duel.rival;
  switch (card.effect) {
    case 'draw': {
      const drawn = drawCards(duel, sideKey, card.amount);
      pushEvent(duel, { type: 'effect', side: sideKey, effect: 'draw', laneIndex, amount: drawn.length, card });
      break;
    }
    case 'shield': {
      side.shield += card.amount;
      card.grit += 1;
      card.maxGrit += 1;
      pushEvent(duel, { type: 'effect', side: sideKey, effect: 'shield', laneIndex, amount: card.amount, card });
      break;
    }
    case 'mend': {
      const bonus = sideKey === 'player' && duel.charmKeys.has('mending-cup') ? 2 : 0;
      mend(duel, sideKey, card.amount + bonus, { card, laneIndex });
      break;
    }
    case 'scorch': {
      damageHeartwood(duel, otherKey, card.amount, { source: 'scorch', laneIndex, card });
      pushEvent(duel, { type: 'effect', side: sideKey, effect: 'scorch', laneIndex, amount: card.amount, card });
      break;
    }
    case 'frost': {
      const opposite = other.lanes[laneIndex];
      if (opposite !== null) {
        opposite.frozen += card.amount;
        pushEvent(duel, { type: 'effect', side: sideKey, effect: 'frost', laneIndex, amount: card.amount, card, target: opposite.uid });
      }
      break;
    }
    case 'sap': {
      side.sap += card.amount;
      other.nextSapPenalty += 1;
      pushEvent(duel, { type: 'effect', side: sideKey, effect: 'sap', laneIndex, amount: card.amount, card });
      break;
    }
    case 'grow':
      pushEvent(duel, { type: 'effect', side: sideKey, effect: 'grow', laneIndex, amount: card.amount, card });
      break;
    case 'echo':
      pushEvent(duel, { type: 'effect', side: sideKey, effect: 'echo', laneIndex, amount: card.amount, card });
      break;
    default:
      break;
  }
}

function mend(duel, sideKey, amount, options = {}) {
  const side = sideKey === 'player' ? duel.player : duel.rival;
  const before = side.heartwood;
  side.heartwood = Math.min(side.maxHeartwood, side.heartwood + amount);
  const healed = side.heartwood - before;
  if (healed > 0) pushEvent(duel, { type: 'mend', side: sideKey, amount: healed, card: options.card ?? null, laneIndex: options.laneIndex ?? null });
  return healed;
}

/** Damage to a heartwood: the shield soaks it first, the rest comes off the total. */
export function damageHeartwood(duel, sideKey, amount, options = {}) {
  if (amount <= 0) return 0;
  const side = sideKey === 'player' ? duel.player : duel.rival;
  let remaining = amount;
  let soaked = 0;
  if (side.shield > 0) {
    soaked = Math.min(side.shield, remaining);
    side.shield -= soaked;
    remaining -= soaked;
  }
  side.heartwood = Math.max(0, side.heartwood - remaining);
  if (sideKey === 'player') {
    duel.stats.damageTaken += remaining;
  } else {
    duel.stats.damageDealt += remaining;
    duel.player.score += remaining;
    duel.stats.score = duel.player.score;
  }
  pushEvent(duel, {
    type: 'heartwood',
    side: sideKey,
    amount: remaining,
    soaked,
    source: options.source ?? 'strike',
    laneIndex: options.laneIndex ?? null,
    card: options.card ?? null,
  });
  checkWinner(duel);
  return remaining;
}

function uproot(duel, sideKey, laneIndex, reason) {
  const side = sideKey === 'player' ? duel.player : duel.rival;
  const card = side.lanes[laneIndex];
  if (card === null) return null;
  side.lanes[laneIndex] = null;
  side.discard.push(card);
  if (sideKey === 'player') {
    duel.stats.cardsUprooted += 1;
    duel.player.score += 4;
    duel.stats.score = duel.player.score;
  }
  pushEvent(duel, { type: 'uproot', side: sideKey, laneIndex, card, reason });
  return card;
}

/** The power a planted card would strike for right now, with every bonus it is owed. */
export function strikePowerOf(duel, sideKey, laneIndex, bonuses = null) {
  const side = sideKey === 'player' ? duel.player : duel.rival;
  const other = sideKey === 'player' ? duel.rival : duel.player;
  const card = side.lanes[laneIndex];
  if (card === null) return 0;
  const combo = bonuses ?? comboBonuses(
    detectCombos(sideKey === 'player' ? duel.plays : duel.rivalPlays),
    sideKey === 'player' && duel.charmKeys.has('combo-fan'),
  );
  let power = card.power + card.growBonus;
  power += combo.powerByUid.get(card.uid) ?? 0;
  power += combo.allPower;
  power += weatherPowerFor(duel.wheel, card.suit);
  if (sideKey === 'player') power += suitCharmBonus(duel, card.suit);
  const opposite = other.lanes[laneIndex];
  if (opposite !== null && countersSuit(card.suit, opposite.suit)) {
    power += COUNTER_BONUS + (sideKey === 'player' && duel.charmKeys.has('prism-lens') ? 1 : 0);
  }
  if (card.echoAmount > 0) {
    const echoStep = card.echoAmount + (sideKey === 'player' && duel.charmKeys.has('echo-horn') ? 1 : 0);
    power += echoStep * echoMateCount(side, card);
  }
  return power;
}

function echoMateCount(side, card) {
  return side.lanes.filter((laneCard) => laneCard !== null && laneCard.uid !== card.uid && laneCard.suit === card.suit).length;
}

export function suitCharmBonus(duel, suit) {
  const key = { sun: 'sun-dial', rain: 'rain-chime', bloom: 'bloom-ribbon', root: 'root-bell' }[suit];
  return duel.charmKeys.has(key) ? 1 : 0;
}

/** One card strikes its lane's opposite. Shared by the end of turn and by a replant. */
export function strikeWithCard(duel, sideKey, card, laneIndex, kind) {
  const otherKey = sideKey === 'player' ? 'rival' : 'player';
  const other = otherKey === 'player' ? duel.player : duel.rival;
  if (card.frozen > 0 && kind !== 'parting') {
    card.frozen -= 1;
    pushEvent(duel, { type: 'frozen', side: sideKey, laneIndex, card });
    return;
  }
  const power = strikePowerOf(duel, sideKey, laneIndex);
  duel.stats.strikes += 1;
  const target = other.lanes[laneIndex];
  pushEvent(duel, { type: 'strike', side: sideKey, laneIndex, card, power, kind, targetUid: target?.uid ?? null });
  if (target !== null) {
    const thorns = sideKey === 'player' && duel.charmKeys.has('thorn-hedge') ? 1 : 0;
    target.grit -= power + thorns;
    pushEvent(duel, { type: 'hit', side: otherKey, laneIndex, card: target, amount: power, fromSuit: card.suit });
    if (target.grit <= 0) {
      const spill = -target.grit;
      uproot(duel, otherKey, laneIndex, 'struck');
      if (spill > 0) damageHeartwood(duel, otherKey, spill, { source: 'spill', laneIndex, card });
    }
  } else {
    damageHeartwood(duel, otherKey, power, { source: 'open lane', laneIndex, card });
  }
  checkWinner(duel);
}

/** The player's end of turn: combos, every garden card strikes, grow ticks, then the rival moves. */
export function endPlayerTurn(duel) {
  if (duel.phase !== 'player' || duel.winner !== null) return;
  resolveSideStrikes(duel, 'player');
  if (duel.winner !== null) return;
  duel.phase = 'rival';
  pushEvent(duel, { type: 'phase', phase: 'rival' });
  runRivalTurn(duel);
}

export function resolveSideStrikes(duel, sideKey) {
  const side = sideKey === 'player' ? duel.player : duel.rival;
  const plays = sideKey === 'player' ? duel.plays : duel.rivalPlays;
  const bonuses = comboBonuses(detectCombos(plays), sideKey === 'player' && duel.charmKeys.has('combo-fan'));
  if (bonuses.shield > 0) {
    side.shield += bonuses.shield;
    pushEvent(duel, { type: 'effect', side: sideKey, effect: 'shield', laneIndex: null, amount: bonuses.shield, card: null, combo: true });
  }
  if (bonuses.draw > 0) drawCards(duel, sideKey, bonuses.draw);

  for (let laneIndex = 0; laneIndex < LANES; laneIndex += 1) {
    const card = side.lanes[laneIndex];
    if (card === null) continue;
    strikeWithCard(duel, sideKey, card, laneIndex, 'end');
    if (duel.winner !== null) return;
  }
  for (const card of side.lanes) {
    if (card !== null && card.growAmount > 0) {
      card.growBonus += card.growAmount;
      pushEvent(duel, { type: 'grow', side: sideKey, card, amount: card.growAmount, laneIndex: side.lanes.indexOf(card) });
    }
  }
}

function runRivalTurn(duel) {
  const intent = duel.intent ?? chooseRivalIntent(duel);
  let playsMade = 0;
  if (intent !== null && intent.card !== null) {
    const handIndex = duel.rival.hand.findIndex((card) => card.uid === intent.card.uid);
    const laneIndex = intent.laneIndex;
    if (handIndex >= 0 && intent.card.cost <= duel.rival.sap) {
      playCard(duel, 'rival', handIndex, laneIndex);
      playsMade += 1;
    } else {
      const fallback = cheapestAffordable(duel);
      if (fallback !== null) {
        playCard(duel, 'rival', fallback.handIndex, fallback.laneIndex);
        playsMade += 1;
      }
      pushEvent(duel, { type: 'improvise', side: 'rival', reason: 'short on sap' });
    }
  }
  if (playsMade > 0) {
    for (let extra = 0; extra < 2; extra += 1) {
      const followUp = chooseFollowUpCard(duel);
      if (followUp === null) break;
      playCard(duel, 'rival', followUp.handIndex, followUp.laneIndex);
    }
  }
  if (duel.winner !== null) return;
  resolveSideStrikes(duel, 'rival');
  if (duel.winner !== null) return;
  duel.phase = 'player';
  duel.round += 1;
  pushEvent(duel, { type: 'phase', phase: 'player' });
  startRound(duel);
}

function cheapestAffordable(duel) {
  let best = null;
  duel.rival.hand.forEach((card, handIndex) => {
    if (card.cost > duel.rival.sap) return;
    if (best === null || card.cost < best.card.cost) best = { handIndex, card, laneIndex: 0 };
  });
  if (best === null) return null;
  best.laneIndex = chooseFollowUpCard(duel)?.laneIndex ?? 0;
  return best;
}

export function checkWinner(duel) {
  if (duel.winner !== null) return duel.winner;
  if (duel.rival.heartwood <= 0) {
    duel.winner = 'player';
    duel.phase = 'over';
    duel.player.score += 40;
    duel.stats.score = duel.player.score;
    pushEvent(duel, { type: 'win', side: 'player' });
  } else if (duel.player.heartwood <= 0) {
    duel.winner = 'rival';
    duel.phase = 'over';
    pushEvent(duel, { type: 'win', side: 'rival' });
  }
  return duel.winner;
}

/** A plain readout of the two gardens, used by the rival AI and the hint search. */
export function boardSummary(duel, sideKey) {
  const side = sideKey === 'player' ? duel.player : duel.rival;
  return side.lanes.map((card, laneIndex) => ({
    laneIndex,
    empty: card === null,
    suit: card?.suit ?? null,
    power: card === null ? 0 : strikePowerOf(duel, sideKey, laneIndex),
    grit: card?.grit ?? 0,
    frozen: card?.frozen ?? 0,
  }));
}

export function suitOf(card) {
  return SUITS[card.suit];
}
