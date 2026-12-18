// The rival's mind: it reads your garden, picks the lane that hurts most, counters the suit
// you show, and says in plain words what it will do next. The intent is chosen when the round
// opens and shown face up on the table, so you always get a turn to answer it.
//
// Habits are real: each grower weighs one family of cards above the rest, and the Judge of the
// Prism Harvest weighs the counter wheel above everything.

import { countersSuit, COUNTER_BONUS, weatherPowerFor } from './comboAndCounterWheel.js';
import { strikePowerOf } from './duelEngine.js';

const HABIT_WEIGHTS = {
  mira: { shield: 4, mend: 2 },
  corbin: { draw: 3, sap: 2 },
  sable: { mend: 4, grow: 4 },
  otto: { frost: 5 },
  wren: { scorch: 5 },
  pomeline: { counter: 4 },
};

/** What the rival can see of your garden: each lane's suit, grit and the power it would strike for. */
export function readPlayerBoard(duel) {
  return duel.player.lanes.map((card, laneIndex) => {
    if (card === null) return { laneIndex, empty: true, suit: null, grit: 0, power: 0 };
    return {
      laneIndex,
      empty: false,
      suit: card.suit,
      grit: card.grit,
      frozen: card.frozen,
      power: strikePowerOf(duel, 'player', laneIndex),
      card,
    };
  });
}

/** The suit the player shows most across garden and hand, which is what a counter should answer. */
export function dominantPlayerSuit(duel) {
  const tally = { sun: 0, rain: 0, bloom: 0, root: 0 };
  for (const card of duel.player.lanes) if (card !== null) tally[card.suit] += 2;
  for (const card of duel.player.hand) tally[card.suit] += 1;
  let best = 'sun';
  for (const suit of ['sun', 'rain', 'bloom', 'root']) if (tally[suit] > tally[best]) best = suit;
  return best;
}

function habitWeight(duel, card) {
  const habit = HABIT_WEIGHTS[duel.rivalDef.id] ?? {};
  let weight = habit[card.effect] ?? 0;
  if (duel.rivalDef.id === 'pomeline' && habit.counter > 0) weight += 0;
  return weight;
}

/** How much a single card into a single lane is worth to the rival right now. */
export function scoreIntentOption(duel, card, laneIndex) {
  const board = readPlayerBoard(duel);
  const target = board[laneIndex];
  const weather = weatherPowerFor(duel.wheel, card.suit);
  let score = 0;

  if (!target.empty) {
    const power = card.power + weather + (countersSuit(card.suit, target.suit) ? COUNTER_BONUS : 0);
    if (countersSuit(card.suit, target.suit)) score += 9;
    if (power >= target.grit) score += 7 + (power - target.grit);
    else score += 2 + power * 0.4;
    score += Math.min(6, target.power * 0.5);
    if (duel.rivalDef.id === 'otto' && card.effect === 'frost' && target.power >= 5) score += 6;
    if (duel.rivalDef.id === 'pomeline' && countersSuit(card.suit, target.suit)) score += 4;
  } else {
    score += card.power * 1.15 + weather;
    if (card.effect === 'scorch') score += 2;
    if (duel.rivalDef.id === 'corbin') score += 3;
  }

  switch (card.effect) {
    case 'draw':
      score += 1.6 * card.amount;
      break;
    case 'shield':
      score += 1.2 * card.amount + 1;
      break;
    case 'mend':
      score += duel.rival.heartwood <= duel.rival.maxHeartwood * 0.6 ? card.amount * 1.4 : 0.6 * card.amount;
      break;
    case 'scorch':
      score += 2.2 * card.amount;
      break;
    case 'frost':
      score += target.empty ? 0 : 2.5 * card.amount;
      break;
    case 'sap':
      score += 1.5 * card.amount;
      break;
    case 'grow':
      score += 3 + card.amount;
      break;
    case 'echo':
      score += 2;
      break;
    default:
      break;
  }
  score += habitWeight(duel, card);
  return score;
}

/** The rival's committed plan for the round: one card, one lane, one plain sentence. */
export function chooseRivalIntent(duel) {
  const affordable = duel.rival.hand.filter((card) => card.cost <= duel.rival.sap);
  const board = readPlayerBoard(duel);
  const openLanes = board.filter((lane) => lane.empty).map((lane) => lane.laneIndex);
  const fallbackLanes = openLanes.length > 0 ? openLanes : [0, 1, 2];

  if (affordable.length === 0) {
    return {
      card: null,
      laneIndex: fallbackLanes[0],
      line: 'It holds its sap this round and watches your rows.',
      score: 0,
    };
  }

  if (duel.difficulty.aiDepth === 'simple') {
    const card = affordable.slice().sort((a, b) => b.power - a.power)[0];
    const laneIndex = fallbackLanes[duel.round % fallbackLanes.length];
    return {
      card,
      laneIndex,
      line: `It will plant ${card.name} in lane ${laneIndex + 1}, straight at your weakest row.`,
      score: card.power,
    };
  }

  let best = null;
  for (const card of affordable) {
    for (let laneIndex = 0; laneIndex < 3; laneIndex += 1) {
      let score = scoreIntentOption(duel, card, laneIndex);
      if (duel.difficulty.aiDepth === 'sharp' && board[laneIndex].empty === false) {
        score += 1.5;
      }
      score += duel.random() * 0.6;
      if (best === null || score > best.score) best = { card, laneIndex, score };
    }
  }

  return {
    card: best.card,
    laneIndex: best.laneIndex,
    line: intentLineFor(duel, best.card, best.laneIndex),
    score: best.score,
  };
}

/** The intent in plain words, naming the lane, the card and the reason it was picked. */
export function intentLineFor(duel, card, laneIndex) {
  const board = readPlayerBoard(duel);
  const target = board[laneIndex];
  const dominant = dominantPlayerSuit(duel);
  if (target.empty === false) {
    if (countersSuit(card.suit, target.suit)) {
      return `It will plant ${card.name} in lane ${laneIndex + 1}: that counters your ${target.suitName ?? suitName(target.suit)} row and blocks ${target.power} power.`;
    }
    return `It will plant ${card.name} in lane ${laneIndex + 1} to block your ${suitName(target.suit)} row, then swing.`;
  }
  if (countersSuit(card.suit, dominant)) {
    return `It will plant ${card.name} in the open lane ${laneIndex + 1} and counter your ${suitName(dominant)} cards.`;
  }
  return `It will plant ${card.name} in the open lane ${laneIndex + 1} and strike your heartwood.`;
}

function suitName(suit) {
  return { sun: 'Sun', rain: 'Rain', bloom: 'Bloom', root: 'Root' }[suit] ?? 'garden';
}

/**
 * A second, cheaper card after the telegraphed one, if sap is left. It prefers an empty rival
 * lane so the follow up is not a wasted replant.
 */
export function chooseFollowUpCard(duel) {
  if (duel.rival.sap <= 0) return null;
  const affordable = [];
  duel.rival.hand.forEach((card, handIndex) => {
    if (card.cost <= duel.rival.sap) affordable.push({ handIndex, card });
  });
  if (affordable.length === 0) return null;
  affordable.sort((a, b) => b.card.power - a.card.power);
  const pick = affordable[0];
  if (pick.card.cost > duel.rival.sap) return null;
  const emptyLane = duel.rival.lanes.findIndex((card) => card === null);
  const laneIndex = emptyLane === -1 ? 0 : emptyLane;
  return { handIndex: pick.handIndex, card: pick.card, laneIndex };
}
