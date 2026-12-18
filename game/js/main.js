// PRISM HARVEST, the app: screens, input, campaign flow and the showcase routes.
//
// Mouse: click a card in your hand, then click a lane to plant it. Keyboard: 1 to 5 choose a
// card, left and right arrows move along the hand, up and down arrows choose a lane, Enter
// plants, Space ends the turn, H runs the hint search, C opens the codex and M mutes the band.

import { createSeededRandom, hashSeed } from './seededRandom.js';
import {
  canPlay,
  createDuel,
  endPlayerTurn,
  playCard,
  sapCostOf,
  strikePowerOf,
  takeEvents,
} from './duelEngine.js';
import { findBestPlay } from './hintSearch.js';
import {
  renderCodexScreen,
  renderDefeatScreen,
  renderDuelScreen,
  renderTitleScreen,
  renderVictoryScreen,
} from './renderBrightTable.js';
import { CHARMS, charmById, createCampaign, nextRivalOf, rivalById, SEASONS, seasonIndexOfRival } from './campaignSeasons.js';
import { buildCoverState, buildDefeatState, buildTitleState, buildVictoryState, showcaseFromHash } from './showcaseStates.js';
import { burstParticles, createSoundBoard, floatLabel } from './soundAndParticles.js';

const stage = document.getElementById('stage');
const sound = createSoundBoard();
const SEED = 20261218;

const app = {
  screen: 'title',
  campaign: createCampaign(SEED, 'grower'),
  duel: null,
  hint: null,
  draft: [],
  selectedHandIndex: 0,
  selectedLane: 0,
  codexSuit: 'sun',
  muted: false,
  tutorial: 'Click a card, then a lane. Space ends the turn.',
  justPlayedUid: null,
  dealToken: 0,
  showcase: false,
  runComplete: false,
};

function activeState() {
  return {
    screen: app.screen,
    campaign: app.campaign,
    duel: app.duel,
    hint: app.hint,
    draft: app.draft,
    selectedHandIndex: app.selectedHandIndex,
    selectedLane: app.selectedLane,
    codexSuit: app.codexSuit,
    muted: app.muted,
    tutorial: app.tutorial,
  };
}

function render() {
  const state = activeState();
  if (app.screen === 'duel' && app.duel !== null) {
    stage.innerHTML = renderDuelScreen(state);
  } else if (app.screen === 'victory' && app.duel !== null) {
    stage.innerHTML = renderVictoryScreen(state);
  } else if (app.screen === 'defeat' && app.duel !== null) {
    stage.innerHTML = renderDefeatScreen(state);
  } else if (app.screen === 'codex') {
    stage.innerHTML = renderCodexScreen(state);
  } else if (app.screen === 'showcase') {
    stage.innerHTML = renderShowcasePanel(state);
  } else {
    stage.innerHTML = renderTitleScreen(state);
  }
  stage.dataset.screen = app.screen;
  if (app.dealToken > 0) {
    app.dealToken = 0;
    stage.querySelectorAll('.player-hand .card, .rival-hand .card').forEach((card, index) => {
      card.style.animationDelay = `${index * 55}ms`;
      card.classList.add('deal-in');
    });
  }
  if (app.justPlayedUid !== null) {
    const played = stage.querySelector(`[data-card-uid="${app.justPlayedUid}"]`);
    if (played !== null) played.classList.add('snap-in');
    app.justPlayedUid = null;
  }
  window.requestAnimationFrame(() => stage.classList.remove('is-rendering'));
}

/** Everything the engine reported, turned into sound, sparks and floating numbers. */
function performEvents(events) {
  const layer = stage.querySelector('.float-layer');
  for (const event of events) {
    if (event.type === 'play') {
      sound.play('play');
    } else if (event.type === 'combo') {
      sound.play('combo');
      const banner = stage.querySelector('.combo-banner');
      if (banner !== null) {
        const box = banner.getBoundingClientRect();
        burstParticles(layer, box.width / 2, box.height / 2, '#F2A31C', 26, 150);
      }
    } else if (event.type === 'hit') {
      sound.play('hit');
      const slot = laneSlot(event.side, event.laneIndex);
      if (slot !== null) {
        const box = slot.getBoundingClientRect();
        const stageBox = stage.getBoundingClientRect();
        burstParticles(layer, box.left - stageBox.left + box.width / 2, box.top - stageBox.top + box.height / 2, '#EE5C90', 12, 60);
        floatLabel(layer, box.left - stageBox.left + box.width / 2 - 14, box.top - stageBox.top + 18, `-${event.amount}`, '#B3251B', 'hit');
        slot.classList.add('shake');
        window.setTimeout(() => slot.classList.remove('shake'), 420);
      }
    } else if (event.type === 'heartwood') {
      const target = event.side === 'player' ? '.player-card' : '.rival-card';
      const panel = stage.querySelector(target);
      if (panel !== null && event.amount > 0) {
        const box = panel.getBoundingClientRect();
        const stageBox = stage.getBoundingClientRect();
        floatLabel(layer, box.left - stageBox.left + box.width - 70, box.top - stageBox.top + 20, `-${event.amount}`, '#B3251B', 'heartwood');
        burstParticles(layer, box.left - stageBox.left + box.width - 50, box.top - stageBox.top + 34, '#FF6B57', 14, 80);
      }
    } else if (event.type === 'mend') {
      const target = event.side === 'player' ? '.player-card' : '.rival-card';
      const panel = stage.querySelector(target);
      if (panel !== null) {
        const box = panel.getBoundingClientRect();
        const stageBox = stage.getBoundingClientRect();
        floatLabel(layer, box.left - stageBox.left + box.width - 70, box.top - stageBox.top + 20, `+${event.amount}`, '#2E9B57', 'mend');
      }
    } else if (event.type === 'uproot') {
      const slot = laneSlot(event.side, event.laneIndex);
      if (slot !== null) slot.classList.add('uprooted');
    } else if (event.type === 'win') {
      sound.play(event.side === 'player' ? 'win' : 'lose');
    } else if (event.type === 'draw') {
      sound.play('deal');
    }
  }
}

function laneSlot(side, laneIndex) {
  const lane = stage.querySelector(`.lane[data-lane="${laneIndex}"]`);
  if (lane === null) return null;
  return lane.querySelector(side === 'player' ? '.player-slot' : '.rival-slot');
}

function refreshHint() {
  if (app.duel === null || app.screen !== 'duel') return;
  app.hint = findBestPlay(app.duel);
  if (app.hint.best !== null) {
    app.selectedHandIndex = app.hint.best.handIndex;
    app.selectedLane = app.hint.best.laneIndex;
  }
}

function tutorialFor(duel) {
  if (duel.round === 1) return 'Round one: 3 sap, three lanes. Plant a card and press Space to let it strike.';
  if (duel.player.sap === 0) return 'No sap left. Press Space to end the turn and let your garden strike.';
  if (duel.round >= 3) return 'Watch the rival intent line: it names the lane it will block, so you can replant around it.';
  return 'Combos: a suit pair, a suit triple, all four suits, or three rising costs in one turn.';
}

function startDuel(rivalId, options = {}) {
  const rival = rivalById(rivalId ?? app.campaign.currentRivalId);
  const seed = options.seed ?? hashSeed(`${app.campaign.seed}-${rival.id}-${app.campaign.duelsWon}`);
  app.duel = createDuel({
    seed,
    rival,
    difficulty: app.campaign.difficulty,
    charms: app.campaign.charms,
    wheelStart: seasonIndexOfRival(rival.id),
    playerHeartwoodDelta: options.playerHeartwoodDelta ?? 0,
  });
  app.screen = 'duel';
  app.dealToken = 1;
  app.justPlayedUid = null;
  app.tutorial = tutorialFor(app.duel);
  app.hint = null;
  refreshHint();
  render();
  sound.play('deal');
  takeEvents(app.duel);
  location.hash = '';
}

function plantSelected(handIndex, laneIndex) {
  const duel = app.duel;
  if (duel === null || duel.phase !== 'player' || duel.winner !== null) return;
  if (!canPlay(duel, handIndex, laneIndex)) {
    const card = duel.player.hand[handIndex];
    if (card !== undefined) {
      app.tutorial = `${card.name} needs ${sapCostOf(duel, 'player', card)} sap and you have ${duel.player.sap}. End the turn with Space to grow your sap.`;
      render();
    }
    sound.play('ui');
    return;
  }
  const card = duel.player.hand[handIndex];
  playCard(duel, 'player', handIndex, laneIndex);
  app.justPlayedUid = duel.player.lanes[laneIndex]?.uid ?? null;
  const events = takeEvents(duel);
  app.tutorial = card.effect === 'draw' ? 'That card drew for you. Sap is the only limit, so keep planting.' : tutorialFor(duel);
  refreshHint();
  render();
  performEvents(events);
  checkForResult();
}

function endTurn() {
  const duel = app.duel;
  if (duel === null || duel.phase !== 'player' || duel.winner !== null) return;
  endPlayerTurn(duel);
  const events = takeEvents(duel);
  app.dealToken = 1;
  app.tutorial = tutorialFor(duel);
  refreshHint();
  render();
  performEvents(events);
  checkForResult();
}

function checkForResult() {
  const duel = app.duel;
  if (duel === null || duel.winner === null) return;
  if (duel.winner === 'player') {
    app.campaign.defeated.push(duel.rivalDef.id);
    app.campaign.duelsWon += 1;
    app.campaign.score += duel.player.score;
    const random = createSeededRandom(duel.seed + app.campaign.duelsWon);
    const owned = new Set(app.campaign.charms);
    const pool = CHARMS.filter((charm) => !owned.has(charm.id));
    app.draft = [];
    const bag = pool.slice();
    while (app.draft.length < 3 && bag.length > 0) {
      app.draft.push(bag.splice(Math.floor(random() * bag.length), 1)[0]);
    }
    app.screen = 'victory';
  } else {
    app.screen = 'defeat';
  }
  app.hint = null;
  render();
}

function takeCharm(charmId) {
  const charm = charmById(charmId) ?? app.draft[0];
  if (charm === undefined || charm === null) return;
  if (!app.campaign.charms.includes(charm.id)) app.campaign.charms.push(charm.id);
  const next = nextRivalOf(app.campaign);
  app.draft = [];
  sound.play('combo');
  if (next === null) {
    app.runComplete = true;
    app.screen = 'title';
    app.campaign.currentRivalId = app.campaign.defeated[app.campaign.defeated.length - 1] ?? app.campaign.currentRivalId;
    render();
    return;
  }
  app.campaign.currentRivalId = next;
  startDuel(next);
}

function openCodex() {
  app.screen = 'codex';
  render();
}

function closeCodex() {
  app.screen = app.duel === null ? 'title' : app.duel.winner === 'player' ? 'victory' : app.duel.winner === 'rival' ? 'defeat' : 'duel';
  render();
}

function renderShowcasePanel() {
  const shots = [
    { id: 'cover', name: '01 Cover duel', text: 'Round five, three lanes full, rainbow banner, hint panel, both hands face up.' },
    { id: 'title', name: '02 Title and campaign', text: 'Six rival portraits, five season map, charm row, play and codex buttons.' },
    { id: 'victory', name: '03 Victory', text: 'A real won duel: final board, stats, rewards and three charm choices.' },
    { id: 'defeat', name: '04 Defeat', text: 'A real lost duel: the rival portrait and line, stats, rematch and codex strip.' },
  ];
  return `<section class="screen screen-showcase">
    <header class="showcase-head">
      <h1>Showcase states</h1>
      <p>Seeded frames the game builds from its own engine, the same ones the hash routes open.</p>
    </header>
    <div class="showcase-grid">
      ${shots.map((shot) => `<button class="showcase-card" data-action="showcase-state" data-shot="${shot.id}"><b>${shot.name}</b><span>${shot.text}</span><em>#shot=${shot.id}</em></button>`).join('')}
    </div>
    <div class="showcase-actions">
      <button class="big-btn" data-action="campaign">Back to the title</button>
    </div>
  </section>`;
}

function openShowcaseState(shot) {
  if (shot === 'cover') {
    app.duel = buildCoverState(SEED);
    app.screen = 'duel';
    app.hint = findBestPlay(app.duel);
    app.tutorial = 'Tip: replanting a lane uproots your old card, and it strikes once on the way out.';
  } else if (shot === 'title') {
    app.campaign = buildTitleState(SEED);
    app.duel = null;
    app.screen = 'title';
  } else if (shot === 'victory') {
    const built = buildVictoryState(SEED);
    app.duel = built.duel;
    app.draft = built.draft;
    app.campaign = built.campaign ?? app.campaign;
    app.screen = 'victory';
  } else if (shot === 'defeat') {
    const built = buildDefeatState(SEED);
    app.duel = built.duel;
    app.campaign = built.campaign ?? app.campaign;
    app.screen = 'defeat';
  }
  app.dealToken = 1;
  render();
}

stage.addEventListener('click', (event) => {
  sound.wake();
  const actionEl = event.target.closest('[data-action]');
  if (actionEl !== null) {
    const action = actionEl.dataset.action;
    if (action === 'play') {
      app.campaign = createCampaign(SEED, app.campaign.difficulty);
      startDuel(app.campaign.currentRivalId);
      return;
    }
    if (action === 'codex') {
      openCodex();
      return;
    }
    if (action === 'close-codex') {
      closeCodex();
      return;
    }
    if (action === 'hint') {
      refreshHint();
      sound.play('ui');
      render();
      return;
    }
    if (action === 'end-turn') {
      endTurn();
      return;
    }
    if (action === 'mute') {
      app.muted = sound.toggleMute();
      render();
      return;
    }
    if (action === 'campaign') {
      app.screen = 'title';
      app.duel = null;
      render();
      return;
    }
    if (action === 'showcase') {
      app.screen = 'showcase';
      render();
      return;
    }
    if (action === 'showcase-state') {
      openShowcaseState(actionEl.dataset.shot);
      return;
    }
    if (action === 'take-charm') {
      takeCharm(app.draft[0]?.id);
      return;
    }
    if (action === 'rematch') {
      startDuel(app.duel?.rivalDef?.id ?? app.campaign.currentRivalId);
      return;
    }
  }

  const charmEl = event.target.closest('[data-charm]');
  if (charmEl !== null && app.screen === 'victory') {
    takeCharm(charmEl.dataset.charm);
    return;
  }
  const suitEl = event.target.closest('[data-codex-suit]');
  if (suitEl !== null) {
    app.codexSuit = suitEl.dataset.codexSuit;
    render();
    return;
  }
  const difficultyEl = event.target.closest('[data-difficulty]');
  if (difficultyEl !== null) {
    app.campaign.difficulty = difficultyEl.dataset.difficulty;
    render();
    return;
  }
  const handEl = event.target.closest('[data-hand-index]');
  if (handEl !== null && app.screen === 'duel') {
    app.selectedHandIndex = Number(handEl.dataset.handIndex);
    sound.play('ui');
    render();
    return;
  }
  const laneEl = event.target.closest('.lane');
  if (laneEl !== null && app.screen === 'duel') {
    app.selectedLane = Number(laneEl.dataset.lane);
    plantSelected(app.selectedHandIndex, app.selectedLane);
  }
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') {
    app.muted = sound.toggleMute();
    render();
    return;
  }
  if (event.key === 'c' || event.key === 'C') {
    if (app.screen === 'codex') closeCodex();
    else openCodex();
    return;
  }
  if (event.key === 'Escape') {
    if (app.screen === 'codex') closeCodex();
    return;
  }
  if (app.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    app.campaign = createCampaign(SEED, app.campaign.difficulty);
    startDuel(app.campaign.currentRivalId);
    return;
  }
  if (app.screen !== 'duel' || app.duel === null) return;
  const handLength = app.duel.player.hand.length;
  if (/^[1-9]$/.test(event.key)) {
    const index = Number(event.key) - 1;
    if (index < handLength) {
      app.selectedHandIndex = index;
      sound.play('ui');
      render();
    }
    return;
  }
  if (event.key === 'ArrowLeft') {
    app.selectedHandIndex = (app.selectedHandIndex + handLength - 1) % Math.max(1, handLength);
    render();
    return;
  }
  if (event.key === 'ArrowRight') {
    app.selectedHandIndex = (app.selectedHandIndex + 1) % Math.max(1, handLength);
    render();
    return;
  }
  if (event.key === 'ArrowUp') {
    app.selectedLane = (app.selectedLane + 2) % 3;
    render();
    return;
  }
  if (event.key === 'ArrowDown') {
    app.selectedLane = (app.selectedLane + 1) % 3;
    render();
    return;
  }
  if (event.key === 'Enter') {
    event.preventDefault();
    plantSelected(app.selectedHandIndex, app.selectedLane);
    return;
  }
  if (event.key === ' ') {
    event.preventDefault();
    endTurn();
    return;
  }
  if (event.key === 'h' || event.key === 'H') {
    refreshHint();
    sound.play('ui');
    render();
  }
});

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800, 1.35);
  document.documentElement.style.setProperty('--stage-scale', String(scale));
}

function boot() {
  fitStage();
  window.addEventListener('resize', fitStage);
  const showcase = showcaseFromHash(location.hash);
  if (showcase !== null) {
    if (showcase.kind === 'duel') {
      app.duel = showcase.duel;
      app.screen = 'duel';
      app.hint = findBestPlay(app.duel);
      app.tutorial = 'Tip: replanting a lane uproots your old card, and it strikes once on the way out.';
    } else if (showcase.kind === 'title') {
      app.campaign = showcase.campaign;
      app.screen = 'title';
    } else if (showcase.kind === 'victory') {
      app.duel = showcase.duel;
      app.draft = showcase.draft;
      app.campaign = showcase.campaign ?? app.campaign;
      app.screen = 'victory';
    } else if (showcase.kind === 'defeat') {
      app.duel = showcase.duel;
      app.campaign = showcase.campaign ?? app.campaign;
      app.screen = 'defeat';
    }
    app.dealToken = 1;
  }
  render();
  document.body.dataset.ready = 'true';
}

window.addEventListener('hashchange', () => {
  const showcase = showcaseFromHash(location.hash);
  if (showcase === null) return;
  if (showcase.kind === 'duel') {
    app.duel = showcase.duel;
    app.screen = 'duel';
    app.hint = findBestPlay(app.duel);
  } else if (showcase.kind === 'title') {
    app.campaign = showcase.campaign;
    app.screen = 'title';
  } else if (showcase.kind === 'victory') {
    app.duel = showcase.duel;
    app.draft = showcase.draft;
    app.campaign = showcase.campaign ?? app.campaign;
    app.screen = 'victory';
  } else if (showcase.kind === 'defeat') {
    app.duel = showcase.duel;
    app.campaign = showcase.campaign ?? app.campaign;
    app.screen = 'defeat';
  }
  render();
});

boot();

export { app, startDuel, plantSelected, endTurn };
