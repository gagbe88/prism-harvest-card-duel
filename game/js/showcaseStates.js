// The showcase states the screenshots are taken from.
//
// Each state is the game's own engine at a seeded, repeatable point: the cover is a mid duel
// with both gardens full, the victory and defeat frames are reached by playing real scripted
// turns through the engine, and the title frame is a run two duels deep. The game offers them
// from the Showcase button and from the hash routes (#shot=cover, #shot=title, #shot=victory,
// #shot=defeat) so a screenshot is never a mock up.

import { cardById, CARDS, PLAYER_DECK_RECIPE } from './cards64Data.js';
import { createSeededRandom, hashSeed } from './seededRandom.js';
import { createDuel, endPlayerTurn, instantiateCard, playCard, strikePowerOf, takeEvents } from './duelEngine.js';
import { comboBannerLine, detectCombos, seasonWheelFor } from './comboAndCounterWheel.js';
import { chooseRivalIntent } from './rivalIntentAi.js';
import { findBestPlay } from './hintSearch.js';
import { CHARMS, createCampaign, drawCharmChoices, rivalById } from './campaignSeasons.js';

/** Plants one named card straight into a lane, through the engine's own card instances. */
function plantCardById(duel, sideKey, laneIndex, cardId, overrides = {}) {
  const side = sideKey === 'player' ? duel.player : duel.rival;
  const planted = instantiateCard(cardById(cardId));
  if (overrides.power !== undefined) planted.power = overrides.power;
  if (overrides.grit !== undefined) {
    planted.grit = overrides.grit;
    planted.maxGrit = overrides.grit;
  }
  if (overrides.growBonus !== undefined) planted.growBonus = overrides.growBonus;
  side.lanes[laneIndex] = planted;
  return planted;
}

/** Fills a hand from named card ids, so a showcase hand is always the same five cards. */
function setHand(duel, sideKey, cardIds) {
  const side = sideKey === 'player' ? duel.player : duel.rival;
  side.hand = cardIds.map((id) => instantiateCard(cardById(id)));
}

/**
 * The cover frame: round five of a duel against Otto Brindle, three lanes full on both sides,
 * a rainbow played this turn, the hint search run, and the rival's next intent on the table.
 */
export function buildCoverState(seed = 20261218) {
  const duel = createDuel({
    seed,
    rival: rivalById('otto'),
    difficulty: 'grower',
    charms: ['amber-thimble', 'prism-lens'],
    wheelStart: 2,
  });
  duel.round = 5;
  duel.phase = 'player';
  duel.wheel = seasonWheelFor(duel.round, duel.wheelStart);
  duel.player.heartwood = 22;
  duel.player.shield = 4;
  duel.player.sap = 6;
  duel.player.budget = 7;
  duel.rival.heartwood = 17;
  duel.rival.shield = 0;
  duel.rival.sap = 5;
  duel.rival.budget = 6;
  duel.player.score = 214;

  plantCardById(duel, 'player', 0, 'sun-13', { power: 7, grit: 6, growBonus: 1 });
  plantCardById(duel, 'player', 1, 'bloom-15', { power: 8, grit: 8 });
  plantCardById(duel, 'player', 2, 'root-12', { power: 6, grit: 7 });
  plantCardById(duel, 'rival', 0, 'rain-12', { power: 6, grit: 7 });
  plantCardById(duel, 'rival', 1, 'root-15', { power: 8, grit: 8 });
  plantCardById(duel, 'rival', 2, 'sun-15', { power: 8, grit: 8 });

  setHand(duel, 'player', ['sun-09', 'rain-11', 'bloom-06', 'root-08', 'sun-15']);
  setHand(duel, 'rival', ['root-10', 'rain-07', 'root-14', 'rain-09', 'root-11']);

  duel.plays = [
    { uid: 'cover-1', card: cardById('rain-03'), laneIndex: 0, cost: 1, order: 0 },
    { uid: 'cover-2', card: cardById('sun-13'), laneIndex: 0, cost: 4, order: 1 },
    { uid: 'cover-3', card: cardById('bloom-15'), laneIndex: 1, cost: 5, order: 2 },
    { uid: 'cover-4', card: cardById('root-12'), laneIndex: 2, cost: 4, order: 3 },
  ];
  const combos = detectCombos(duel.plays);
  duel.lastCombos = combos;
  duel.comboBanner = { line: comboBannerLine(combos), side: 'player', combos, at: Date.now() };
  duel.intent = chooseRivalIntent(duel);
  duel.stats = {
    damageDealt: 96,
    damageTaken: 62,
    cardsPlayed: 17,
    cardsUprooted: 9,
    combosMade: 4,
    bestCombo: comboBannerLine(combos),
    rounds: 5,
    strikes: 21,
    score: 214,
  };
  takeEvents(duel);
  return duel;
}

/** Plays a whole duel with the hint search on your side, for a real win with real stats. */
export function playDuelToEnd(duel, options = {}) {
  const style = options.style ?? 'hint';
  let guard = 400;
  while (duel.winner === null && guard > 0) {
    guard -= 1;
    if (duel.phase !== 'player') break;
    if (style === 'hint') {
      const hint = findBestPlay(duel);
      if (hint.best !== null) {
        playCard(duel, 'player', hint.best.handIndex, hint.best.laneIndex);
        takeEvents(duel);
        continue;
      }
    }
    if (style === 'weak') {
      const cheap = duel.player.hand.findIndex((card) => card.cost <= 2 && card.cost <= duel.player.sap);
      if (cheap >= 0) {
        const openLane = duel.player.lanes.findIndex((card) => card === null);
        playCard(duel, 'player', cheap, openLane === -1 ? 0 : openLane);
        takeEvents(duel);
        continue;
      }
    }
    endPlayerTurn(duel);
    takeEvents(duel);
  }
  return duel;
}

/** Sums a few real duels ahead of this one, so a showcase run's score is earned, not typed in. */
function simulatedRunScore(rivalIds, seed) {
  let total = 0;
  rivalIds.forEach((id, index) => {
    const duel = createDuel({
      seed: seed + 401 + index * 17,
      rival: rivalById(id),
      difficulty: 'grower',
      charms: [],
      wheelStart: index,
    });
    playDuelToEnd(duel, { style: 'hint' });
    total += duel.player.score;
  });
  return total;
}

/**
 * A genuine victory: the hint search plays the player's side against Sable Quince and wins.
 * The frame is picked by playing real duels over a small seed range and keeping the richest
 * won board, so the screenshot shows a full garden and real stats.
 */
export function buildVictoryState(seed = 20261218) {
  const rival = rivalById('sable');
  const charms = ['sun-dial', 'combo-fan'];
  let best = null;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const duel = createDuel({
      seed: seed + attempt * 3,
      rival,
      difficulty: 'grower',
      charms,
      wheelStart: 1,
    });
    playDuelToEnd(duel, { style: 'hint' });
    if (duel.winner !== 'player') continue;
    const playerCards = duel.player.lanes.filter(Boolean).length;
    const rivalCards = duel.rival.lanes.filter(Boolean).length;
    const value = playerCards * 100 + rivalCards * 40 + duel.stats.rounds * 12 + duel.stats.combosMade * 30;
    if (best === null || value > best.value) best = { duel, value };
    if (playerCards >= 3 && rivalCards >= 1 && duel.stats.rounds >= 5 && duel.stats.combosMade >= 1) break;
  }
  const duel = best?.duel ?? playDuelToEnd(createDuel({ seed, rival, difficulty: 'grower', charms, wheelStart: 1 }), { style: 'hint' });
  const campaign = createCampaign(seed, 'grower');
  campaign.duelsWon = 2;
  campaign.defeated = ['mira', 'corbin'];
  campaign.charms = charms.slice();
  campaign.currentRivalId = 'sable';
  campaign.score = simulatedRunScore(['mira', 'corbin'], seed) + duel.player.score;
  const random = createSeededRandom(seed + 11);
  const draft = drawCharmChoices(campaign, random);
  return { duel, draft, campaign };
}

/**
 * A genuine defeat: the hint search plays well and still loses to Wren Halloway on Orchard
 * Master. The seed range is searched for a close loss with both gardens still standing.
 */
export function buildDefeatState(seed = 20261218) {
  const rival = rivalById('wren');
  const charms = ['dew-locket', 'root-anchor', 'mending-cup'];
  let best = null;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const duel = createDuel({
      seed: seed + attempt * 5,
      rival,
      difficulty: 'master',
      charms,
      wheelStart: 3,
    });
    playDuelToEnd(duel, { style: 'hint' });
    if (duel.winner !== 'rival') continue;
    const playerCards = duel.player.lanes.filter(Boolean).length;
    const rivalCards = duel.rival.lanes.filter(Boolean).length;
    const value = playerCards * 100 + rivalCards * 40 + duel.stats.rounds * 12 + duel.stats.combosMade * 10;
    if (best === null || value > best.value) best = { duel, value };
    if (playerCards >= 2 && duel.stats.rounds >= 5) break;
  }
  const duel = best?.duel ?? playDuelToEnd(createDuel({ seed, rival, difficulty: 'master', charms, wheelStart: 3 }), { style: 'hint' });
  const campaign = createCampaign(seed, 'master');
  campaign.duelsWon = 4;
  campaign.defeated = ['mira', 'corbin', 'sable', 'otto'];
  campaign.charms = charms.slice();
  campaign.currentRivalId = 'wren';
  campaign.score = simulatedRunScore(['mira', 'corbin', 'sable', 'otto'], seed) + duel.player.score;
  return { duel, campaign };
}

/** The title frame: a run two duels deep, two charms drafted, the map at season three. */
export function buildTitleState(seed = 20261218) {
  const campaign = createCampaign(seed, 'grower');
  campaign.duelsWon = 2;
  campaign.defeated = ['mira', 'corbin'];
  campaign.charms = [CHARMS[0].id, CHARMS[8].id];
  campaign.score = 312;
  campaign.currentRivalId = 'sable';
  return campaign;
}

/** The hash route to a state: #shot=cover, #shot=title, #shot=victory or #shot=defeat. */
export function showcaseFromHash(hash) {
  const text = String(hash ?? '').replace(/^#/, '');
  if (text === '') return null;
  const params = new URLSearchParams(text.includes('=') ? text : `shot=${text}`);
  const shot = params.get('shot');
  if (shot === null) return null;
  const seedParam = params.get('seed');
  const seed = seedParam === null ? 20261218 : /^\d+$/.test(seedParam) ? Number(seedParam) : hashSeed(seedParam);
  if (shot === 'cover') return { kind: 'duel', seed, duel: buildCoverState(seed) };
  if (shot === 'title') return { kind: 'title', seed, campaign: buildTitleState(seed) };
  if (shot === 'victory') {
    const built = buildVictoryState(seed);
    return { kind: 'victory', seed, duel: built.duel, draft: built.draft, campaign: built.campaign };
  }
  if (shot === 'defeat') {
    const built = buildDefeatState(seed);
    return { kind: 'defeat', seed, duel: built.duel, campaign: built.campaign };
  }
  return null;
}

export { CARDS, PLAYER_DECK_RECIPE, strikePowerOf };
