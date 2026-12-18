// The hint search: one ply over every legal play.
//
// For each card and lane it can be planted in, the search works out what that play would do by
// the end of the turn: the strike it lands, the counter bonus it earns, the combo it completes,
// the effect it fires, the grit it gives up by replanting, and whether it is lethal. The best
// play is highlighted on the table and the panel says why in one plain sentence.

import {
  COUNTER_BONUS,
  countersSuit,
  detectCombos,
  comboBonuses,
  weatherPowerFor,
} from './comboAndCounterWheel.js';
import { legalPlays, suitCharmBonus } from './duelEngine.js';

/** The power a hand card would strike for in a given lane, with weather, counter and combos. */
export function projectedStrikePower(duel, play) {
  const card = play.card;
  let power = card.power + weatherPowerFor(duel.wheel, card.suit) + suitCharmBonus(duel, card.suit);
  const target = duel.rival.lanes[play.laneIndex];
  if (target !== null && countersSuit(card.suit, target.suit)) {
    power += COUNTER_BONUS + (duel.charmKeys.has('prism-lens') ? 1 : 0);
  }
  if (card.effect === 'echo') {
    const mates = duel.player.lanes.filter(
      (laneCard, index) => laneCard !== null && index !== play.laneIndex && laneCard.suit === card.suit,
    ).length;
    power += card.amount * mates;
  }
  const probe = { uid: 'probe', card, laneIndex: play.laneIndex, cost: play.cost };
  const combos = detectCombos([...duel.plays, probe]);
  const bonuses = comboBonuses(combos, duel.charmKeys.has('combo-fan'));
  power += bonuses.powerByUid.get('probe') ?? 0;
  power += bonuses.allPower;
  return { power, combos, bonuses };
}

function effectValue(duel, play, combos) {
  const card = play.card;
  let value = 0;
  switch (card.effect) {
    case 'draw':
      value += 2.2 * card.amount;
      break;
    case 'shield':
      value += 1.4 * card.amount + 1;
      break;
    case 'mend':
      value += Math.min(card.amount + (duel.charmKeys.has('mending-cup') ? 2 : 0), duel.player.maxHeartwood - duel.player.heartwood) * 1.1;
      break;
    case 'scorch':
      value += 2.4 * card.amount;
      break;
    case 'frost': {
      const opposite = duel.rival.lanes[play.laneIndex];
      value += opposite === null ? 0 : Math.min(6, 2 + opposite.power);
      break;
    }
    case 'sap':
      value += 1.8 * card.amount;
      break;
    case 'grow':
      value += 3 + card.amount * 1.5;
      break;
    case 'echo':
      value += 2.5;
      break;
    default:
      break;
  }
  for (const combo of combos) {
    if (combo.key === 'rainbow') value += 4;
    if (combo.key === 'rising') value += 3;
  }
  return value;
}

/** Every legal play scored, best first, each with the sentence that explains it. */
export function scoreEveryPlay(duel) {
  const plays = legalPlays(duel);
  return plays.map((play) => scoreOnePlay(duel, play)).sort((a, b) => b.score - a.score);
}

function scoreOnePlay(duel, play) {
  const { power, combos, bonuses } = projectedStrikePower(duel, play);
  const target = duel.rival.lanes[play.laneIndex];
  let damageToHeartwood = 0;
  let damageToCard = 0;
  if (target === null) {
    damageToHeartwood = power;
  } else {
    damageToCard = Math.min(power, target.grit);
    damageToHeartwood = Math.max(0, power - target.grit);
  }
  const spareShield = duel.rival.shield;
  const heartwoodAfter = Math.max(0, duel.rival.heartwood - Math.max(0, damageToHeartwood - spareShield));

  let score = damageToHeartwood * 2.2 + damageToCard * 1.1;
  score += effectValue(duel, play, combos);
  score += bonuses.shield * 0.8 + bonuses.draw * 1.5;
  if (target !== null && countersSuit(play.card.suit, target.suit)) score += 2.5;
  if (play.replaces !== null) score -= 1.2 + play.replaces.grit * 0.25;
  if (heartwoodAfter <= 0) score += 100;
  score += play.card.grit * 0.12;
  score -= play.cost * 0.15;

  return {
    ...play,
    score,
    power,
    combos,
    damageToCard,
    damageToHeartwood,
    lethal: heartwoodAfter <= 0,
    reason: explainPlay(duel, play, { power, combos, damageToCard, damageToHeartwood, lethal: heartwoodAfter <= 0 }),
  };
}

/** The hint's sentence: what the play does, why it is the best one, and what it sets up. */
function explainPlay(duel, play, facts) {
  const lane = play.laneIndex + 1;
  const target = duel.rival.lanes[play.laneIndex];
  const parts = [];
  if (facts.lethal) {
    parts.push(`Plant ${play.card.name} in lane ${lane}: it is lethal this turn.`);
  } else if (target === null) {
    parts.push(`Plant ${play.card.name} in open lane ${lane} for ${facts.power} straight into their heartwood.`);
  } else {
    parts.push(`Plant ${play.card.name} in lane ${lane}: ${facts.power} power against their ${target.grit} grit ${target.name}.`);
    if (facts.damageToHeartwood > 0) parts.push(`${facts.damageToHeartwood} spills through to their heartwood.`);
  }
  if (target !== null && countersSuit(play.card.suit, target.suit)) {
    parts.push(`The wheel adds ${COUNTER_BONUS + (duel.charmKeys.has('prism-lens') ? 1 : 0)} for ${play.card.suitName} over ${target.suitName}.`);
  }
  if (facts.combos.length > 0) {
    parts.push(`It completes ${facts.combos.map((combo) => combo.name).join(' and ')}.`);
  }
  parts.push(`Effect: ${play.card.effectText.toLowerCase()}.`);
  return parts.join(' ');
}

/** The hint the panel shows: the best play, or the reason there is none. */
export function findBestPlay(duel) {
  if (duel.winner !== null) return { best: null, reason: 'The duel is over. Read the harvest.' };
  const scored = scoreEveryPlay(duel);
  if (scored.length === 0) {
    return { best: null, reason: 'No card fits your sap. End the turn with Space and let the garden strike.' };
  }
  const best = scored[0];
  return { best, reason: best.reason, alternatives: scored.slice(1, 3) };
}
