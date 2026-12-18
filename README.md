# PRISM HARVEST: 80 illustrated orchard cards, 6 rival growers, 5 season campaign, 16 draft charms, counter wheel, weather forecast, telegraphed intents, hint search

An entry for the make.fun contest `best-card-game-20261218-0000`. This is a bright daylight orchard duel built from scratch for this session: 80 cards generated from one readable data table (4 suits of 20 named cards, cost 1 to 5 sap, one of 8 effect families each, and every face drawn in code with one big effect motif, a suit colour band and a huge cost badge and power badge), a three lane duel against a rival grower who telegraphs its next intent face up, a counter wheel of Sun beats Root beats Bloom beats Rain beats Sun, combos for a pair, a triple, a rainbow and a rising sequence, a season and weather wheel that turns each round, a one ply hint search, and a 5 season campaign against 6 rival growers where each win drafts 1 of 16 charms that persist for the run. Everything is drawn in code with inline SVG and CSS, there are no images, no fonts and no network requests, and the sounds are made with WebAudio.

[![make.fun contest](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![contest rank](https://make.fun/badge/best-card-game-20261218-0000/gagbe88/prism-harvest-card-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![contest reward](https://make.fun/badge/best-card-game-20261218-0000/gagbe88/prism-harvest-card-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

## Play it

Serve `game/` with any static server and open `game/index.html` in desktop Chrome:

```
npx serve game
```

Click a card in your hand, then click a garden lane to plant it. Or press 1 to 5 to choose a card, the arrow keys to choose a lane, Enter to plant and Space to end your turn. C opens the codex, H asks for a hint, M mutes the sound. `#shot=cover`, `#shot=title`, `#shot=victory` and `#shot=defeat` open the seeded showcase frames, and the Showcase button on the title screen reaches the same four states.

## How it is built

  * `main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
  * `game/js/cards80Data.js` holds the 80 card table, the 4 suits and the 8 effect families.
  * `game/js/duelEngine.js` runs rounds, sap, planting, strikes, grit, shields, effects and the win check.
  * `game/js/rivalIntentAi.js` reads the player board, picks the intent it shows face up and blocks the strongest lane.
  * `game/js/comboAndCounterWheel.js` holds the counter wheel, the four combos and the season and weather wheel.
  * `game/js/campaignSeasons.js` holds the 6 rival growers, the 5 seasons and the 16 charms.
  * `game/js/hintSearch.js` scores every legal play one ply deep and explains the best one.
  * `game/js/renderBrightTable.js`, `cardArtwork.js` and `styles.css` draw the table, the card faces and the animations.
  * `game/js/soundAndParticles.js` makes the WebAudio sounds and the floating labels.
  * `game/js/showcaseStates.js` builds the four screenshot frames by playing real duels with the hint search.

Run `MAKEFUN_OUTPUT_DIR=out node main.ts --check` to copy the entry and print a hand-in check: the dossier size, the game file count and every screenshot's pixel size and byte size.

## Screenshots

`screenshots/01-cover-duel.jpg`, `02-title-campaign.jpg`, `03-victory-draft.jpg` and `04-defeat-rematch.jpg` are real renders of this game at 1280 by 800, taken in headless Chromium from the game's own showcase states.

## Licence

MIT. See `LICENSE`.
