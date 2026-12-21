# Godstein

A browser game for 3 to 10 players, or solo against AI gods. Each player is a god shaping a generated hex world over 400 to 500 years of history, and every game ends with a setting your group can run a D&D campaign in. Nothing to install: it's a web page.

This is the **first playable version**. It runs in one browser: play **solo** against 2 to 9 AI gods, or with a group that passes the device around ("hot-seat").

## What's in this version

- **Solo mode.** You against 2 to 9 AI gods. The 30-card domain deck lets every god draw 3 and keep 2, up to 10 gods. Each AI god keeps 2 of its 3 domain cards in secret and plays the strategy the Product Definition gives those domains: its primary domain picks 2 actions and its secondary 1, it picks targets by its goal, then its favored terrain, then the nearest hex, and every AI god aims an action at a god who pulls clearly ahead. In diplomacy you see each god's mood toward you and can propose or accept a pact (a 2d6 reaction roll decides). Order and Peace gods always keep pacts; Trickery, Chaos and Infernal gods may break them. The game settles every clash roll, so nobody has to be the Arbiter. Solo games have no timers. A **Let the AI plan for me** button makes quick test runs easy, and group games have a **Skip timers** option.
- **See where an action can go.** While planning, pick an action in **Show where I can** (or in the order form). The map shades every hex it can't target, and the hex card says why, for example "Too close: a god can't found a settlement within 1 hex of another".
- **Game Guide for first-time players.** Press **First game? Play with the Guide** on the start screen to play a solo game against 3 AI gods. A Guide card gives one instruction at a time and moves on when you act. It points at what to use, can pick a good first hex and fill in your god sheet, and keeps the less common actions locked until round 3. After round 3 it speaks only the first time a clash, cult, legend or state appears. You can hide it (Escape) or skip it at any time, and your place in it is kept in the save.
- **Domain draft, swap pool and god sheets.** Each player draws 3 domain cards in secret and keeps 2. The discards form a shared pool, and each god may secretly swap one domain for a pool card. If two gods reach for the same card, both lose it "to the world": its throne is hidden somewhere on the map. Then each player fills in a god sheet with a **chosen-people builder** (name, race and 2 traits: shared ones plus ones from your domains) and an **artifact builder** (one effect: shared ones plus ones from your domains). A "pass the device" screen hides each player's cards and orders.
- **Domains matter.** Every domain has a passive and its own action (Arcana binds ley lines, Darkness corrupts towns, Nature looses beasts, Order proclaims laws, Trickery steals artifacts, War musters a warhost, and so on). Hover a card or open "Your powers" while planning to read them.
- **Empty thrones.** Every unclaimed domain is a throne. Claim one (up to 3 domains per god) by finding a hidden throne and settling beside it, by slaying a would-be god that reaches for one, or by an Ascension rite in a settlement holding one of your artifacts or a living legend.
- **Legends, artifacts and evils do things.** Heroes fight monsters and evils, builders found towns, prophets win tribes and power, archmagi ward their homes, uncover secrets and found magic schools, tyrants conquer (and may rebel).
- **Peoples act on their own.** Each round, with no god's order, peoples raise castles, temples, magic schools and war camps (each with an effect), legends rise unbidden from them, cults take root near rival temples or awakened evils and rise up if nobody answers them, and warlike peoples march on weak neighbours. Gods steer it with **Inspire your people** and **Answer a cult**. It all shows on the map, in the hover cards and map key, in the chronicle and in the setting export. Each artifact has one effect for whoever holds it. Gods who attack the same awakened evil fight it together, and even a failed strike wounds it. Monster lairs batter nearby towns until driven out.
- **Unclaimed domains.** All 30 domains change the world when no god holds them (wild beasts, storms, dusk raids, dormant artifacts, a second event, visible domains and more).
- **Seeded world generation.** Three candidate worlds are generated from seeds; the Nature god picks, otherwise the table votes. The same seed always makes the same world. Worlds are Earth-like: 2 to 4 continents split by sea, each with a mountain range running through it, inland lakes, rivers that run from the mountains down to the sea, wet coasts and dry interiors, nine biomes, volcanoes, chasms, reefs, ley lines, ruins, five hidden wonders and 1 to 3 sealed ancient evils. Held natural domains push the terrain (Tempest makes more sea, Time more mountains, and so on).
- **Events change the land.** The Great Drought turns the land around it to desert (river banks spared), The Wasting turns it to wastes (hard to settle until a god shapes it back), a Great Flood leaves swamp behind, and an eruption buries the land around the volcano in ash wastes.
- **Roads, landmarks and provinces.** Towns of one god are joined by roads, towns of different gods by trails, and ports by sea lanes. Floods, earthquakes, eruptions, plague and other events cut nearby routes for two rounds, sea events cut sea lanes, a monster lair or rift on the way cuts a route until it is cleared, and Gates Reroute opens every cut route. Every town in a state holds a province named for it, with borders that follow rivers and ridges. Hot springs well up in the high country (and beside erupting volcanoes), and conquests and border clashes leave battlefields behind. All of it shows on the map, in the hover card, map key, wiki and setting export.
- **The round loop.** Event (from early, middle or late era decks; none in round 1), diplomacy timer, then secret planning: up to 3 actions in up to 3 hexes. Orders resolve at the same time. Hexes that two gods targeted are flagged as clashes, settled by a roll-off or by agreement.
- **Actions:** found a settlement, spawn a people, fortify, attack, shape terrain, create a landmark, found a state (with borders and a capital), make an artifact, raise a legend, or something creative that the table rules on.
- **Endless mode:** pick "No limit" for Rounds. The age runs until a god rules a quarter of the land, reaches 60 Divine Power, or the table clicks **End the Age of Gods now** after any round (the most Divine Power wins).
- **AI Player Mode:** pick it in the Mode list on the start screen to have only AI gods play. Choose how many gods, type how many games (1–500) and rounds (0 for endless), and add a seed if you like, then read the report: run time for the batch and for each game, win rate per domain, win rate per race with how often its trait changed an outcome, how often each order, event, legend, artifact, wonder and evil came up, and which orders or events did nothing. **Watch** replays any game so you can step through it phase by phase; **Log** downloads that game's full Markdown log; **Download summary** saves the whole report. While it runs, the page shows each game's seed, round, phase and latest log line. A watchdog stops any game that goes 40 steps without a new round or runs over 2 minutes, and lists it in the report with its seed, where it stopped and its last log lines. If the tab ever freezes mid-run, the start screen says which game, round and phase it froze in and offers to replay it. Test games never overwrite your saved game.
- **Scoring:** Divine Power from settlements, states, artifacts, wonders, landmarks, legends and defeated evils. Holding a quarter of the land wins early by dominance.
- **Setting export:** a Markdown setting document (pantheon, history by 50-year step, peoples and states, places, artifacts and legends, adventure hooks), the full game as JSON, and the map as an SVG image.
- **Autosave:** the game saves in the browser after every step, so a reload doesn't lose it. "Save game file" makes a copy you can load on another computer.
- **In-game wiki:** the **Wiki** button (bottom right, on every screen, mid-game too) opens a searchable guide: how a round runs, every action, the win conditions and how Divine Power is earned, and every domain (passive, action, unclaimed effect, Ambition, traits and artifact effects), race, trait, artifact, legend, event, evil, throne, wonder and terrain. It is built from the rules tables, so it changes when they do.
- Works with a keyboard (arrow keys move over the map, Enter selects), announces hexes to screen readers, uses colour-blind-safe god colours with letters, and fits a phone screen.

## Not in this version yet (follow-ups)

- Networked multiplayer (each player on their own device), with the architecture comparison asked for in section 9 of the Product Definition.
- Fog of war, AI gods filling seats in a group game, the Council of the Gods pop-up, the tarot system, era map snapshots and campaign mode.
- Balance: point values, attack strength and map size per player count are first guesses to tune in playtests.

---

## For developers

Plain HTML, CSS and JavaScript modules. No build step and no dependencies.

- `index.html`, `css/style.css`: the page.
- `js/world.js`: seeded hex world generator.
- `js/ai.js`: AI gods for solo play (strategy table in `js/data.js`). They use domain powers, fight evils, chase thrones and build their people and artifacts too.
- `js/game.js`: rules, order resolution, events and scoring (no DOM).
- `js/data.js`: domains (powers, unclaimed effects), people traits, artifact effects, biomes, events and other tunable rules content. All values are first guesses to tune in playtests.
- `js/wiki.js`: the in-game wiki, generated from the rules tables. A new rules table needs one section added there.
- `js/guide.js`: the Game Guide's steps, read from the game state (no DOM).
- `js/map.js`: SVG map renderer. `js/main.js`: the UI. `js/export.js`: setting export.
- `js/godstein.js`: generated by `scripts/build.mjs`; don't edit it by hand.

The page loads `js/godstein.js`, a single generated script, so it works when opened from disk (browsers block JavaScript modules on `file://` pages). After editing anything in `js/`, run `npm run build` (Node 18 or newer) to regenerate it; `npm test` fails if you forget.
