// The bright table: every screen of PRISM HARVEST drawn as markup.
//
// Cream paper, teal boards, coral and amber trim. The duel screen keeps the whole rule set in
// view at once: both heartwoods, both hands face up, three lanes with their grit and power,
// the counter wheel, the season and weather wheel with its forecast, the rival's telegraphed
// intent, the combo banner and the hint panel. Cards are big, their cost and power badges are
// bigger, and every suit is a colour and a shape.

import { CARDS, CARD_IDS, EFFECT_FAMILIES, SUITS, SUIT_ORDER } from './cards80Data.js';
import { CHARMS, RIVAL_GROWERS, SEASONS, CAMPAIGN_ORDER, DIFFICULTIES, nextRivalOf, rivalById, seasonIndexOfRival } from './campaignSeasons.js';
import { COUNTER_WHEEL, SEASON_WHEEL } from './comboAndCounterWheel.js';
import { charmGlyph, counterWheelSvg, effectMotif, leafSprig, rivalPortrait, seasonWheelSvg, suitGlyph } from './cardArtwork.js';
import { strikePowerOf } from './duelEngine.js';

const esc = (text) =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const TITLE_TEXT = 'PRISM HARVEST';

/**
 * One card face. Cost and power are the two biggest things on it, the suit is a colour and a
 * shape in the corner, and the effect family gets its own illustrated motif in the middle.
 */
export function renderCardFace(card, options = {}) {
  const suit = SUITS[card.suit];
  const size = options.size ?? 'hand';
  const power = options.power ?? card.power;
  const grit = options.grit ?? card.grit ?? 3 + card.cost;
  const classes = ['card', `card-${size}`, `suit-${card.suit}`];
  if (options.className) classes.push(options.className);
  if (options.dim) classes.push('is-dim');
  if (options.selected) classes.push('is-selected');
  if (options.hinted) classes.push('is-hinted');
  if (options.justPlayed) classes.push('is-played');
  if (options.frozen) classes.push('is-frozen');
  const attrs = [];
  if (options.handIndex !== undefined) attrs.push(`data-hand-index="${options.handIndex}"`);
  if (options.laneIndex !== undefined) attrs.push(`data-lane="${options.laneIndex}"`);
  if (options.side !== undefined) attrs.push(`data-side="${options.side}"`);
  if (options.cardUid !== undefined) attrs.push(`data-card-uid="${options.cardUid}"`);
  if (options.title) attrs.push(`title="${esc(options.title)}"`);
  const tag = options.asButton === false ? 'div' : 'button';
  return `<${tag} class="${classes.join(' ')}" style="--suit:${suit.color};--suit-deep:${suit.deep};--suit-pale:${suit.pale}" ${attrs.join(' ')}>
    <span class="card-cost"><b>${card.cost}</b><i>sap</i></span>
    <span class="card-power"><b>${power}</b><i>pow</i></span>
    <span class="card-suit" aria-label="${suit.name} ${suit.shape}">${suitGlyph(card.suit)}</span>
    <span class="card-art">${effectMotif(card.effect, card.suit)}</span>
    <span class="card-name">${esc(card.name)}</span>
    <span class="card-effect">${esc(card.effectText)}</span>
    <span class="card-grit" title="grit shield">${grit}</span>
    ${card.frozen ? `<span class="card-frozen">frozen ${card.frozen}</span>` : ''}
    ${options.growBonus > 0 ? `<span class="card-grow">+${options.growBonus} grown</span>` : ''}
    ${options.combo ? `<span class="card-combo">${esc(options.combo)}</span>` : ''}
  </${tag}>`;
}

function heartwoodBar(side, colour) {
  const percent = Math.max(0, Math.min(100, (side.heartwood / side.maxHeartwood) * 100));
  return `<div class="hw-bar" style="--bar:${colour}"><i style="width:${percent.toFixed(1)}%"></i></div>`;
}

function renderTopBar(state) {
  const duel = state.duel;
  const seed = duel === null ? state.campaign.seed : duel.seed;
  return `<header class="top-bar">
    <div class="brand-block">
      <span class="brand-leaf">${leafSprig('#2E9B57')}</span>
      <div>
        <h1>${TITLE_TEXT}</h1>
        <p>80 illustrated orchard cards</p>
      </div>
    </div>
    <div class="top-stats">
      <div class="stat-pill"><span>Round</span><b>${duel === null ? 1 : duel.round}</b><i>${duel === null ? 'season 1' : esc(duel.wheel.segment.name)}</i></div>
      <div class="stat-pill sap"><span>Sap</span><b>${duel === null ? 3 : duel.player.sap}</b><i>/ ${duel === null ? 3 : duel.player.budget}</i></div>
      <div class="stat-pill score"><span>Score</span><b>${duel === null ? state.campaign.score : duel.player.score}</b></div>
      <div class="stat-pill seed"><span>Seed</span><b>${seed}</b></div>
    </div>
    <div class="top-actions">
      <button class="pill-btn" data-action="hint">Hint</button>
      <button class="pill-btn" data-action="codex">Codex</button>
      <button class="pill-btn" data-action="end-turn">End turn</button>
      <button class="pill-btn sound" data-action="mute">${state.muted ? 'Sound off' : 'Sound on'}</button>
    </div>
  </header>`;
}

function renderRivalBand(state) {
  const duel = state.duel;
  const rival = duel.rivalDef;
  const side = duel.rival;
  const hand = side.hand
    .map((card, index) => renderCardFace(card, { size: 'rival-hand', dim: true, title: `${card.name}: ${card.effectText}` }))
    .join('');
  const intent = duel.intent ?? { card: null, line: 'It is still reading your rows.' };
  const intentCard =
    intent.card === null
      ? `<div class="intent-empty">no card committed</div>`
      : renderCardFace(intent.card, { size: 'intent', className: 'intent-card', title: intent.card.effectText });
  return `<section class="rival-band">
    <div class="rival-card">
      <div class="portrait portrait-rival">${rivalPortrait(rival)}</div>
      <div class="rival-meta">
        <h2>${esc(rival.name)}</h2>
        <p class="habit">${esc(rival.habit)}</p>
        <div class="hw-row">
          <span class="hw-label">Heartwood</span>
          <b class="hw-number">${side.heartwood}</b>
          <span class="hw-max">/ ${side.maxHeartwood}</span>
          ${side.shield > 0 ? `<span class="shield-chip">shield ${side.shield}</span>` : ''}
          <span class="sap-chip">sap ${side.sap}/${side.budget}</span>
        </div>
        ${heartwoodBar(side, '#EE5C90')}
      </div>
    </div>
    <div class="rival-hand-block">
      <span class="block-label">Rival hand, face up</span>
      <div class="rival-hand">${hand}</div>
    </div>
    <div class="intent-panel">
      <span class="block-label">Telegraphed intent</span>
      <div class="intent-body">
        ${intentCard}
        <div class="intent-copy">
          <p class="intent-line">${esc(intent.line)}</p>
          <p class="intent-habit">Habit: ${esc(rival.habit.toLowerCase())}. It follows with more if sap allows.</p>
        </div>
      </div>
    </div>
  </section>`;
}

function renderLane(state, laneIndex) {
  const duel = state.duel;
  const rivalCard = duel.rival.lanes[laneIndex];
  const playerCard = duel.player.lanes[laneIndex];
  const hintLane = state.hint !== null && state.hint.best !== null && state.hint.best.laneIndex === laneIndex;
  const rivalSlot =
    rivalCard === null
      ? `<div class="lane-empty rival-empty">open row</div>`
      : renderCardFace(rivalCard, {
          size: 'lane',
          side: 'rival',
          laneIndex,
          power: strikePowerOf(duel, 'rival', laneIndex),
          grit: rivalCard.grit,
          frozen: rivalCard.frozen > 0,
          growBonus: rivalCard.growBonus,
          title: `${rivalCard.name}: grit ${rivalCard.grit}`,
        });
  const playerSlot =
    playerCard === null
      ? `<div class="lane-empty player-empty${hintLane ? ' is-hint-lane' : ''}">plant here</div>`
      : renderCardFace(playerCard, {
          size: 'lane',
          side: 'player',
          laneIndex,
          power: strikePowerOf(duel, 'player', laneIndex),
          grit: playerCard.grit,
          frozen: playerCard.frozen > 0,
          growBonus: playerCard.growBonus,
          hinted: hintLane && state.hint?.best?.laneIndex === laneIndex,
          title: `${playerCard.name}: grit ${playerCard.grit}`,
        });
  const clash =
    rivalCard !== null && playerCard !== null
      ? `<span class="clash-line">${strikePowerOf(duel, 'player', laneIndex)} into ${rivalCard.grit} grit</span>`
      : `<span class="clash-line muted">${playerCard !== null ? 'strikes heartwood' : 'no clash yet'}</span>`;
  return `<div class="lane${hintLane ? ' is-hint' : ''}" data-lane="${laneIndex}">
    <div class="lane-head"><span>Lane ${laneIndex + 1}</span>${clash}</div>
    <div class="lane-slot rival-slot">${rivalSlot}</div>
    <div class="lane-mid"><span class="lane-vs">strikes</span></div>
    <div class="lane-slot player-slot">${playerSlot}</div>
  </div>`;
}

/** The four suits in the order the wheel beats them, sun first, so the chain reads as the rule. */
function counterChain() {
  const chain = ['sun'];
  while (chain.length < 4) chain.push(COUNTER_WHEEL[chain[chain.length - 1]]);
  return chain;
}

function renderTableBand(state) {
  const duel = state.duel;
  const wheel = duel.wheel;
  const dominant = state.hint?.best?.card?.suit ?? null;
  return `<section class="table-band">
    <aside class="wheel-panel counter-panel">
      <span class="block-label">Counter wheel</span>
      ${counterWheelSvg(dominant)}
      <p class="counter-chain">
        ${counterChain().map((suitKey) => `<span class="chain-suit suit-${suitKey}">${suitGlyph(suitKey)}</span>`).join('<i>beats</i>')}
      </p>
      <span class="wheel-foot">plus 2 power into the suit it beats</span>
    </aside>
    <div class="lanes">${[0, 1, 2].map((lane) => renderLane(state, lane)).join('')}</div>
    <aside class="wheel-panel season-panel">
      <span class="block-label">Season and weather</span>
      ${seasonWheelSvg(wheel)}
      <div class="season-readout">
        <b>${esc(wheel.segment.name)}</b>
        <span>${esc(wheel.segment.weather)}</span>
        <em>${esc(wheel.segment.note)}</em>
        <p class="forecast">${esc(wheel.forecastLine)}</p>
      </div>
    </aside>
  </section>`;
}

function renderRunCharms(duel) {
  const owned = CHARMS.filter((charm) => duel.charmKeys.has(charm.id));
  if (owned.length === 0) return '';
  return `<div class="run-charms"><span class="run-charms-label">Charms</span>${owned
    .map((charm) => `<span class="run-charm" title="${esc(charm.name)}: ${esc(charm.text)}">${charmGlyph(charm)}</span>`)
    .join('')}</div>`;
}

function renderSapPips(side) {
  const pips = [];
  for (let i = 0; i < side.budget; i += 1) {
    pips.push(`<i class="${i < side.sap ? 'lit' : ''}"></i>`);
  }
  return `<div class="sap-pips">${pips.join('')}</div>`;
}

function renderPlayerBand(state) {
  const duel = state.duel;
  const side = duel.player;
  const hint = state.hint;
  const hintedUid = hint?.best?.card?.uid ?? null;
  const hand = side.hand
    .map((card, index) => {
      const cost = card.cost;
      return renderCardFace(card, {
        size: 'hand',
        handIndex: index,
        side: 'player',
        dim: duel.phase !== 'player' || cost > side.sap,
        hinted: hintedUid === card.uid,
        selected: state.selectedHandIndex === index,
        title: `${card.name}: ${card.effectText}`,
      });
    })
    .join('');
  const hintLine = hint === null ? 'Press Hint for a one ply search over every legal play.' : hint.reason;
  return `<footer class="player-band">
    <div class="player-card">
      <div class="portrait portrait-player">${leafSprig('#2E9B57')}</div>
      <div class="player-meta">
        <h2>Your garden</h2>
        <div class="hw-row">
          <span class="hw-label">Heartwood</span>
          <b class="hw-number">${side.heartwood}</b>
          ${side.shield > 0 ? `<span class="shield-chip">shield ${side.shield}</span>` : ''}
        </div>
        ${heartwoodBar(side, '#2E9B57')}
        <div class="sap-row"><span class="sap-label">Sap</span>${renderSapPips(side)}<b>${side.sap}</b></div>
        <div class="stock-row">
          <span class="stock-chip">deck <b>${side.deck.length}</b></span>
          <span class="stock-chip">discard <b>${side.discard.length}</b></span>
          <span class="stock-chip">garden power <b>${side.lanes.reduce((sum, card) => sum + (card === null ? 0 : card.power), 0)}</b></span>
        </div>
        ${renderRunCharms(duel)}
      </div>
    </div>
    <div class="player-hand-block">
      <span class="block-label">Your hand, keys 1 to ${side.hand.length}, Enter to plant</span>
      <div class="player-hand">${hand}</div>
    </div>
    <div class="hint-panel">
      <span class="block-label">${hint === null ? 'Hint panel' : 'Best play, one ply'}</span>
      <p class="hint-line">${esc(hintLine)}</p>
      <div class="hint-actions">
        <button class="pill-btn" data-action="hint">Search again</button>
        <button class="pill-btn" data-action="end-turn">End turn, Space</button>
      </div>
      <p class="tutorial">${esc(state.tutorial)}</p>
    </div>
  </footer>`;
}

export function renderDuelScreen(state) {
  const duel = state.duel;
  const banner =
    duel.comboBanner === null
      ? ''
      : `<div class="combo-banner"><span class="combo-kicker">${duel.comboBanner.side === 'player' ? 'Your combo' : 'Rival combo'}</span><b>${esc(duel.comboBanner.line)}</b><span class="combo-bonus">${esc(duel.comboBanner.combos.map((combo) => combo.bonus).join(' and '))}</span></div>`;
  const phase =
    duel.phase === 'player'
      ? 'Your turn'
      : duel.phase === 'rival'
        ? 'Rival turn'
        : 'Harvest over';
  return `<section class="screen screen-duel${duel.phase === 'rival' ? ' is-rival-turn' : ''}">
    ${renderTopBar(state)}
    ${renderRivalBand(state)}
    <div class="table-wrap">
      ${renderTableBand(state)}
      ${banner}
      <div class="phase-flag">${phase}</div>
    </div>
    ${renderPlayerBand(state)}
    <div class="float-layer" aria-hidden="true"></div>
  </section>`;
}

export function renderCharmCard(charm, options = {}) {
  return `<button class="charm-card${options.owned ? ' is-owned' : ''}${options.pick ? ' is-pick' : ''}" data-charm="${charm.id}" style="--charm:${charm.colour}">
    <span class="charm-glyph">${charmGlyph(charm)}</span>
    <b>${esc(charm.name)}</b>
    <p>${esc(charm.text)}</p>
    ${options.owned ? '<span class="charm-owned">in the run</span>' : ''}
    ${options.pick ? '<span class="charm-pick">draft this</span>' : ''}
  </button>`;
}

export function renderCharmRow(campaign) {
  return `<div class="charm-row">
    ${CHARMS.map((charm) => renderCharmCard(charm, { owned: campaign.charms.includes(charm.id) })).join('')}
  </div>`;
}

export function renderSeasonMap(campaign) {
  const currentSeason = seasonIndexOfRival(campaign.currentRivalId);
  return `<div class="season-map">
    ${SEASONS.map((season, index) => {
      const rivals = season.rivals.map((id) => rivalById(id));
      const cleared = rivals.every((rival) => campaign.defeated.includes(rival.id));
      const active = index === currentSeason;
      return `<div class="season-node${cleared ? ' is-cleared' : ''}${active ? ' is-active' : ''}">
        <span class="season-index">Season ${index + 1}</span>
        <b>${esc(season.name)}</b>
        <em>${esc(season.weather)}</em>
        <div class="season-rivals">
          ${rivals
            .map(
              (rival) => `<span class="season-rival${campaign.defeated.includes(rival.id) ? ' is-beaten' : ''}">
                <i>${rivalPortrait(rival, { mark: false })}</i>
                <span>${esc(rival.name.split(' ')[0])}</span>
              </span>`,
            )
            .join('')}
        </div>
        <p class="season-blurb">${esc(season.blurb)}</p>
        <span class="season-state">${cleared ? 'cleared' : active ? 'you are here' : 'ahead'}</span>
      </div>`;
    }).join('')}
  </div>`;
}

export function renderRivalRow(campaign) {
  return `<div class="rival-row">
    ${RIVAL_GROWERS.map((rival) => {
      const beaten = campaign.defeated.includes(rival.id);
      const next = campaign.currentRivalId === rival.id;
      return `<div class="rival-tile${beaten ? ' is-beaten' : ''}${next ? ' is-next' : ''}">
        <div class="rival-tile-art">${rivalPortrait(rival)}</div>
        <b>${esc(rival.name)}</b>
        <span>${esc(rival.title)}</span>
        <em>${rival.heartwood} heartwood</em>
        <p>${esc(rival.habit)}</p>
        <i class="rival-state">${beaten ? 'beaten' : next ? 'next duel' : 'waiting'}</i>
      </div>`;
    }).join('')}
  </div>`;
}

export function renderDifficultyPicker(selected) {
  return `<div class="difficulty-picker">
    ${DIFFICULTIES.map(
      (entry) => `<button class="difficulty${entry.id === selected ? ' is-active' : ''}" data-difficulty="${entry.id}">
        <b>${esc(entry.name)}</b>
        <span>${esc(entry.text)}</span>
      </button>`,
    ).join('')}
  </div>`;
}

export function renderTitleScreen(state) {
  const campaign = state.campaign;
  const rival = rivalById(campaign.currentRivalId);
  const season = SEASONS[Math.max(0, seasonIndexOfRival(campaign.currentRivalId))];
  return `<section class="screen screen-title">
    <div class="title-hero">
      <div class="title-copy">
        <span class="title-kicker">A bright daylight orchard duel</span>
        <h1 class="game-title">${TITLE_TEXT}</h1>
        <p class="title-sub">80 illustrated orchard cards, 6 rival growers, 5 season campaign, 16 draft charms, counter wheel, weather forecast, telegraphed intents, hint search.</p>
        <div class="title-actions">
          <button class="big-btn play" data-action="play">Play the harvest</button>
          <button class="big-btn" data-action="codex">Open the codex</button>
          <button class="big-btn" data-action="showcase">Showcase</button>
          <button class="big-btn" data-action="mute">${state.muted ? 'Sound off' : 'Sound on'}</button>
        </div>
        <div class="title-next">
          <span class="next-kicker">Next duel</span>
          <b>${esc(rival.name)}</b>
          <span>${esc(rival.title)}</span>
          <em>${esc(season.name)}: ${esc(rival.habit)}</em>
        </div>
      </div>
      <div class="title-art">
        <div class="hero-card-stack">
          ${['sun-16', 'bloom-15', 'rain-13', 'root-14']
            .map((id, index) => renderCardFace(CARDS[id], { size: 'hero', className: `hero-card hero-${index}` }))
            .join('')}
        </div>
      </div>
    </div>
    <div class="title-panels">
      <section class="panel season-panel-title">
        <h3>Campaign map, 5 seasons</h3>
        ${renderSeasonMap(campaign)}
      </section>
      <section class="panel rival-panel-title">
        <h3>6 rival growers</h3>
        ${renderRivalRow(campaign)}
      </section>
    </div>
    <section class="panel charm-panel-title">
      <h3>16 draft charms</h3>
      ${renderCharmRow(campaign)}
    </section>
    <section class="panel title-footer">
      <div>
        <h3>Difficulty</h3>
        ${renderDifficultyPicker(campaign.difficulty)}
      </div>
      <div class="tutorial-block">
        <h3>Tutorial</h3>
        <ul>
          <li>Click a card, then a lane, or press 1 to 5 and Enter.</li>
          <li>End the turn with Space so your garden strikes.</li>
          <li>Sun beats Root, Root beats Bloom, Bloom beats Rain, Rain beats Sun.</li>
          <li>The wheel shows next round's weather before you spend sap.</li>
        </ul>
      </div>
      <div class="title-stats">
        <h3>Run</h3>
        <p><b>${campaign.duelsWon}</b> duels won</p>
        <p><b>${campaign.charms.length}</b> charms drafted</p>
        <p><b>${campaign.score}</b> harvest score</p>
        <p class="seed-note">seed ${campaign.seed}</p>
      </div>
    </section>
  </section>`;
}

function renderRivalDeckPanel(rival) {
  const counts = { sun: 0, rain: 0, bloom: 0, root: 0 };
  const effects = {};
  for (const [suit, slot] of rival.deckRecipe) {
    counts[suit] += 1;
    const card = CARDS[`${suit}-${String(slot + 1).padStart(2, '0')}`];
    effects[card.effect] = (effects[card.effect] ?? 0) + 1;
  }
  return `<div class="deck-panel">
    <h3>${esc(rival.name)} brings a deck of ${rival.deckRecipe.length} cards</h3>
    <div class="deck-suits">
      ${SUIT_ORDER.map((suit) => `<span class="deck-suit" style="--suit:${SUITS[suit].color}"><i>${suitGlyph(suit)}</i><b>${counts[suit]}</b><em>${SUITS[suit].name}</em></span>`).join('')}
    </div>
    <div class="deck-effects">
      ${Object.entries(effects).sort((a, b) => b[1] - a[1]).map(([effect, count]) => `<span class="deck-effect"><b>${count}</b> ${EFFECT_FAMILIES[effect].name}</span>`).join('')}
    </div>
  </div>`;
}

export function renderStatsGrid(stats) {
  return `<div class="stats-grid">
    <div><span>Rounds</span><b>${stats.rounds}</b></div>
    <div><span>Cards played</span><b>${stats.cardsPlayed}</b></div>
    <div><span>Damage dealt</span><b>${stats.damageDealt}</b></div>
    <div><span>Damage taken</span><b>${stats.damageTaken}</b></div>
    <div><span>Combos made</span><b>${stats.combosMade}</b></div>
    <div><span>Growers uprooted</span><b>${stats.cardsUprooted}</b></div>
    <div><span>Strikes landed</span><b>${stats.strikes}</b></div>
    <div><span>Harvest score</span><b>${stats.score}</b></div>
  </div>`;
}

/** A compact five notch season strip for the result screens, so the run's place is visible at a glance. */
function renderSeasonStrip(campaign) {
  if (campaign === undefined || campaign === null) return '';
  const currentSeason = seasonIndexOfRival(campaign.currentRivalId);
  return `<h3>Season map</h3>
    <div class="season-strip">
      ${SEASONS.map((season, index) => {
        const cleared = season.rivals.every((id) => campaign.defeated.includes(id));
        const active = index === currentSeason;
        return `<div class="season-chip${cleared ? ' is-cleared' : ''}${active ? ' is-active' : ''}">
          <span>Season ${index + 1}</span>
          <b>${esc(season.name)}</b>
          <em>${cleared ? 'cleared' : active ? 'here now' : 'ahead'}</em>
        </div>`;
      }).join('')}
    </div>`;
}

/** An uprooted lane in a result board: a drawn leaf and a word, so a gap still reads as part of the table. */
function emptyLaneTile(side) {
  return `<div class="lane-empty lane-empty-${side}">${leafSprig(side === 'player' ? '#2E9B57' : '#C4682B')}<span>uprooted</span></div>`;
}

function renderFinalBoard(duel) {
  return `<div class="final-board">
    ${[0, 1, 2]
      .map((laneIndex) => {
        const rivalCard = duel.rival.lanes[laneIndex];
        const playerCard = duel.player.lanes[laneIndex];
        return `<div class="final-lane">
          <span class="final-lane-label">Lane ${laneIndex + 1}</span>
          ${rivalCard === null ? emptyLaneTile('rival') : renderCardFace(rivalCard, { size: 'final', asButton: false, power: strikePowerOf(duel, 'rival', laneIndex), grit: rivalCard.grit })}
          ${playerCard === null ? emptyLaneTile('player') : renderCardFace(playerCard, { size: 'final', asButton: false, power: strikePowerOf(duel, 'player', laneIndex), grit: playerCard.grit })}
        </div>`;
      })
      .join('')}
  </div>`;
}

export function renderVictoryScreen(state) {
  const duel = state.duel;
  const rival = duel.rivalDef;
  const owned = CHARMS.filter((charm) => duel.charmKeys.has(charm.id));
  const nextId = nextRivalOf(state.campaign);
  const nextRival = nextId === null ? rival : rivalById(nextId);
  return `<section class="screen screen-result screen-victory">
    <div class="result-banner">
      <span class="result-kicker">Harvest won</span>
      <h1>Your prism is full</h1>
      <p>${esc(rival.name)} steps back from the rows with ${Math.max(0, duel.rival.heartwood)} heartwood left.</p>
    </div>
    <div class="result-body">
      <div class="result-left">
        <h3>Final board</h3>
        ${renderFinalBoard(duel)}
        <div class="result-rival">
          <div class="portrait">${rivalPortrait(rival, { mark: false })}</div>
          <div>
            <b>${esc(rival.name)}</b>
            <span>${esc(rival.title)}</span>
            <p>${esc(rival.line)}</p>
          </div>
        </div>
        <div class="next-panel">
          <div class="portrait">${rivalPortrait(nextRival, { mark: false })}</div>
          <div>
            <b>Next: ${esc(nextRival.name)}</b>
            <span>${esc(nextRival.title)}</span>
            <em>${esc(nextRival.habit)}</em>
          </div>
        </div>
        <div class="match-notes">
          <h3>Match notes</h3>
          <ul>
            <li>Best combo: ${esc(duel.stats.bestCombo === '' ? 'none this duel' : duel.stats.bestCombo)}</li>
            <li>Charms in the run: ${owned.length === 0 ? 'none yet' : owned.map((charm) => esc(charm.name)).join(', ')}</li>
            <li>Seed ${duel.seed}, ${esc(duel.rivalDef.name)} at ${duel.rival.maxHeartwood} heartwood</li>
          </ul>
        </div>
      </div>
      <div class="result-right">
        <h3>Stats</h3>
        ${renderStatsGrid(duel.stats)}
        <h3>Rewards</h3>
        <div class="reward-line">
          <span>+${40 + duel.stats.combosMade * 6} harvest score</span>
          <span>one charm drafted into the run</span>
        </div>
        <h3>Draft one charm, it stays for the run</h3>
        <div class="draft-row">
          ${state.draft.map((charm) => renderCharmCard(charm, { pick: true })).join('')}
        </div>
        <h3>Charms carried into the run</h3>
        <div class="run-charm-list">
          ${owned.length === 0 ? '<p class="run-empty">No charms yet. This is the first duel of the run.</p>' : owned.map((charm) => `<span class="run-charm-item" style="--charm:${charm.colour}">${charmGlyph(charm)}<b>${esc(charm.name)}</b><em>${esc(charm.text)}</em></span>`).join('')}
        </div>
        <h3>The run so far</h3>
        <div class="run-summary">
          <div><span>Duels won</span><b>${state.campaign?.duelsWon ?? 0}</b></div>
          <div><span>Charms drafted</span><b>${state.campaign?.charms.length ?? 0}</b></div>
          <div><span>Harvest score</span><b>${state.campaign?.score ?? 0}</b></div>
        </div>
        ${renderRivalDeckPanel(rival)}
        ${renderSeasonStrip(state.campaign)}
        <div class="result-actions">
          <button class="big-btn play" data-action="take-charm">Draft a charm</button>
          <button class="big-btn" data-action="codex">Codex</button>
          <button class="big-btn" data-action="campaign">Back to the map</button>
        </div>
      </div>
    </div>
  </section>`;
}

export function renderDefeatScreen(state) {
  const duel = state.duel;
  const rival = duel.rivalDef;
  const runCharms = CHARMS.filter((charm) => (state.campaign?.charms ?? []).includes(charm.id) || duel.charmKeys.has(charm.id));
  return `<section class="screen screen-result screen-defeat">
    <div class="result-banner lost">
      <span class="result-kicker">Harvest lost</span>
      <h1>Your heartwood gives out</h1>
      <p>${esc(rival.name)} keeps the rows this season.</p>
    </div>
    <div class="result-body">
      <div class="result-left">
        <h3>The rival who beat you</h3>
        <div class="result-rival big">
          <div class="portrait">${rivalPortrait(rival)}</div>
          <div>
            <b>${esc(rival.name)}</b>
            <span>${esc(rival.title)}</span>
            <p class="rival-line">${esc(rival.line)}</p>
            <em>${esc(rival.habit)}</em>
          </div>
        </div>
        <h3>Final board</h3>
        ${renderFinalBoard(duel)}
        <div class="tips-box">
          <h3>Turn it around next time</h3>
          <ul>
            <li>Read the intent line and replant the lane it means to block.</li>
            <li>Keep one cheap card for the turn after the wheel turns.</li>
            <li>Sun beats Root, Root beats Bloom, Bloom beats Rain, Rain beats Sun.</li>
          </ul>
        </div>
        ${renderSeasonStrip(state.campaign)}
      </div>
      <div class="result-right">
        <h3>Stats</h3>
        ${renderStatsGrid(duel.stats)}
        <h3>Codex strip, sixteen of the 80 cards</h3>
        <div class="codex-strip">
          ${['sun-14', 'rain-14', 'bloom-14', 'root-14', 'sun-08', 'bloom-09', 'rain-10', 'root-12', 'sun-01', 'rain-04', 'bloom-06', 'root-07', 'sun-11', 'rain-13', 'bloom-16', 'root-15']
            .map((id) => renderCardFace(CARDS[id], { size: 'strip', asButton: false }))
            .join('')}
        </div>
        <h3>Charms carried into the run</h3>
        <div class="run-charm-list">
          ${runCharms.length === 0 ? '<p class="run-empty">No charms yet. Win a duel to draft one.</p>' : runCharms.map((charm) => `<span class="run-charm-item" style="--charm:${charm.colour}">${charmGlyph(charm)}<b>${esc(charm.name)}</b><em>${esc(charm.text)}</em></span>`).join('')}
        </div>
        <h3>The run so far</h3>
        <div class="run-summary">
          <div><span>Duels won</span><b>${state.campaign?.duelsWon ?? 0}</b></div>
          <div><span>Charms drafted</span><b>${state.campaign?.charms.length ?? 0}</b></div>
          <div><span>Harvest score</span><b>${state.campaign?.score ?? 0}</b></div>
        </div>
        ${renderRivalDeckPanel(rival)}
        <div class="match-notes tight">
          <b>Match notes</b>
          <span>Best combo: ${esc(duel.stats.bestCombo === '' ? 'none this duel' : duel.stats.bestCombo)}. ${duel.stats.rounds} rounds, ${duel.stats.cardsPlayed} cards played, seed ${duel.seed}.</span>
        </div>
        <div class="result-actions">
          <button class="big-btn play" data-action="rematch">Rematch</button>
          <button class="big-btn" data-action="campaign">Campaign map</button>
          <button class="big-btn" data-action="codex">Codex</button>
        </div>
      </div>
    </div>
  </section>`;
}

export function renderCodexScreen(state) {
  const filter = state.codexSuit ?? 'sun';
  const ids = CARD_IDS.filter((id) => CARDS[id].suit === filter);
  return `<section class="screen screen-codex">
    <header class="codex-head">
      <div>
        <h1>Codex, 80 illustrated cards</h1>
        <p>Four suits of twenty named cards. Cost in sap, power, grit and one effect family each.</p>
      </div>
      <div class="codex-actions">
        <div class="codex-tabs">
          ${SUIT_ORDER.map(
            (suit) => `<button class="codex-tab${suit === filter ? ' is-active' : ''}" data-codex-suit="${suit}" style="--suit:${SUITS[suit].color}">
              <i>${suitGlyph(suit)}</i><span>${SUITS[suit].name}</span><em>${SUITS[suit].motto}</em>
            </button>`,
          ).join('')}
        </div>
        <button class="big-btn" data-action="close-codex">Back to the table</button>
      </div>
    </header>
    <div class="codex-grid">
      ${ids.map((id) => renderCardFace(CARDS[id], { size: 'codex', asButton: false, title: CARDS[id].effectText })).join('')}
    </div>
    <footer class="codex-foot">
      <div class="codex-legend">
        ${Object.values(EFFECT_FAMILIES)
          .map((family) => `<span class="legend-item">${effectMotif(family.key, filter)}<b>${family.name}</b><em>${family.describe(2)}</em></span>`)
          .join('')}
      </div>
      <div class="codex-suits">
        ${SUIT_ORDER.map((suit) => `<span class="legend-item suit-legend">${suitGlyph(suit)}<b>${SUITS[suit].name}</b><em>${SUITS[suit].motto}, beats ${SUITS[COUNTER_WHEEL[suit]].name}</em></span>`).join('')}
      </div>
    </footer>
  </section>`;
}

export function renderCampaignScreen(state) {
  const campaign = state.campaign;
  return renderTitleScreen(state);
}

export { CAMPAIGN_ORDER, SEASON_WHEEL };
