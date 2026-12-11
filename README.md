# Godstein

A browser game for 3 to 6 players, or solo against AI gods. Each player is a god shaping a generated hex world over 400 to 500 years of history, and every game ends with a setting your group can run a D&D campaign in. Nothing to install: it's a web page.

This is the **first playable version**. It runs in one browser: play **solo** against 2 to 5 AI gods, or with a group that passes the device around ("hot-seat").

## What's in this version

- **Solo mode.** You against 2 to 5 AI gods. Each AI god keeps 2 of its 3 domain cards in secret and plays the strategy the Product Definition gives those domains: its primary domain picks 2 actions and its secondary 1, it picks targets by its goal, then its favored terrain, then the nearest hex, and every AI god aims an action at a god who pulls clearly ahead. In diplomacy you see each god's mood toward you and can propose or accept a pact (a 2d6 reaction roll decides). Order and Peace gods always keep pacts; Trickery, Chaos and Infernal gods may break them. The game settles every clash roll, so nobody has to be the Arbiter. Solo games have no timers. A **Let the AI plan for me** button makes quick test runs easy, and group games have a **Skip timers** option.
- **Domain draft, swap pool and god sheets.** Each player draws 3 domain cards in secret and keeps 2. The discards form a shared pool, and each god may secretly swap one domain for a pool card. If two gods reach for the same card, both lose it "to the world": its throne is hidden somewhere on the map. Then each player fills in a god sheet with a **chosen-people builder** (name, race and 2 traits: shared ones plus ones from your domains) and an **artifact builder** (one effect: shared ones plus ones from your domains). A "pass the device" screen hides each player's cards and orders.
- **Domains matter.** Every domain has a passive and its own action (Arcana binds ley lines, Darkness corrupts towns, Nature looses beasts, Order proclaims laws, Trickery steals artifacts, War musters a warhost, and so on). Hover a card or open "Your powers" while planning to read them.
- **Empty thrones.** Every unclaimed domain is a throne. Claim one (up to 3 domains per god) by finding a hidden throne and settling beside it, by slaying a would-be god that reaches for one, or by an Ascension rite in a settlement holding one of your artifacts or a living legend.
- **Legends, artifacts and evils do things.** Heroes fight monsters and evils, builders found towns, prophets win tribes and power, tyrants conquer (and may rebel). Each artifact has one effect for whoever holds it. Gods who attack the same awakened evil fight it together, and even a failed strike wounds it. Monster lairs batter nearby towns until driven out.
- **Unclaimed domains.** All 20 domains change the world when no god holds them (wild beasts, storms, dusk raids, dormant artifacts, a second event, visible domains and more).
- **Seeded world generation.** Three candidate worlds are generated from seeds; the Nature god picks, otherwise the table votes. The same seed always makes the same world. Worlds have continents and islands, mountains and hills, oceans, lakes and rivers that run downhill, nine biomes, volcanoes, chasms, reefs, ley lines, ruins, five hidden wonders and 1 to 3 sealed ancient evils. Held natural domains push the terrain (Tempest makes more sea, Time more mountains, and so on).
- **The round loop.** Event (from early, middle or late era decks; none in round 1), diplomacy timer, then secret planning: up to 3 actions in up to 3 hexes. Orders resolve at the same time. Hexes that two gods targeted are flagged as clashes, settled by a roll-off or by agreement.
- **Actions:** found a settlement, spawn a people, fortify, attack, shape terrain, create a landmark, found a state (with borders and a capital), make an artifact, raise a legend, or something creative that the table rules on.
- **Scoring:** Divine Power from settlements, states, artifacts, wonders, landmarks, legends and defeated evils. Holding a quarter of the land wins early by dominance.
- **Setting export:** a Markdown setting document (pantheon, history by 50-year step, peoples and states, places, artifacts and legends, adventure hooks), the full game as JSON, and the map as an SVG image.
- **Autosave:** the game saves in the browser after every step, so a reload doesn't lose it. "Save game file" makes a copy you can load on another computer.
- Works with a keyboard (arrow keys move over the map, Enter selects), announces hexes to screen readers, uses colour-blind-safe god colours with letters, and fits a phone screen.

## Not in this version yet (follow-ups)

- Networked multiplayer (each player on their own device), with the architecture comparison asked for in section 9 of the Product Definition.
- Fog of war, AI gods filling seats in a group game, the Council of the Gods pop-up, the tarot system, era map snapshots and campaign mode.
- Balance: point values, attack strength and map size per player count are first guesses to tune in playtests.

---

## How to play it (no command line needed)

The repository stays private, and the game runs straight from your own computer. No website or internet connection is needed.

### 1. Download the game

1. Open the repository on github.com, signed in.
2. Click the green **Code** button, then **Download ZIP**.
3. Find the ZIP in your Downloads folder and unzip it. On Windows, right-click it and pick **Extract All**. On a Mac, double-click it.

### 2. Start it

1. Open the unzipped folder (it's called something like `Godstein-World-Building-RPG-main`).
2. Double-click **index.html**. It opens in your web browser and shows the Godstein start screen.
3. If it opens in another program instead, right-click **index.html**, choose **Open with**, and pick Chrome, Edge, Firefox or Safari.

The game saves itself in that browser as you play. If you move or rename the folder, that browser may not find the save. Click **Save game file** at a break to keep a copy, and use **Load a saved game file** on the start screen to pick it up again on any computer.

### 3. Playing solo

On the start screen, keep **Mode** on "Solo", type your name, pick how many AI gods you face, and click **Start the domain draft**.

### 4. Playing with your group

Pick **Group** as the mode. Everyone plays on **one** device and passes it when the game says "Pass the device to …". A laptop or tablet on the table works well. To play on another computer, copy the folder over (a USB stick or a shared drive works).

### 5. Getting updates

When a new pull request is merged, download the ZIP again (step 1) and use the new folder. Save your game to a file first if one is in progress, then load it in the new version.

### If you later want a private link

GitHub Pages can't make a private link: on personal accounts, Pages sites are public even with GitHub Pro. If you want a link only your group can open, a host with a sign-in gate (for example Cloudflare Pages with Cloudflare Access) can serve this same folder. Ask when you want it.

---

## For developers

Plain HTML, CSS and JavaScript modules. No build step and no dependencies.

- `index.html`, `css/style.css`: the page.
- `js/world.js`: seeded hex world generator.
- `js/ai.js`: AI gods for solo play (strategy table in `js/data.js`). They use domain powers, fight evils, chase thrones and build their people and artifacts too.
- `js/game.js`: rules, order resolution, events and scoring (no DOM).
- `js/data.js`: domains (powers, unclaimed effects), people traits, artifact effects, biomes, events and other tunable rules content. All values are first guesses to tune in playtests.
- `js/map.js`: SVG map renderer. `js/main.js`: the UI. `js/export.js`: setting export.
- `js/godstein.js`: generated by `scripts/build.mjs`; don't edit it by hand.

The page loads `js/godstein.js`, a single generated script, so it works when opened from disk (browsers block JavaScript modules on `file://` pages). After editing anything in `js/`, run `npm run build` (Node 18 or newer) to regenerate it; `npm test` fails if you forget.
