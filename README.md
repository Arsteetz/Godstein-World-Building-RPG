# Godstein

A browser game for 3 to 6 players. Each player is a god shaping a generated hex world over 400 to 500 years of history, and every game ends with a setting your group can run a D&D campaign in. Nothing to install: it's a web page.

This is the **first playable version**. It runs in one browser that the table passes around ("hot-seat").

## What's in this version

- **Domain draft and god sheets.** Each player draws 3 domain cards in secret, keeps 2, and fills in a short god sheet. A "pass the device" screen hides each player's cards and orders.
- **Unclaimed domains.** Domains no god holds are listed with their effects, and the rule-based ones apply (extra action costs, undead events, rolled game length, border clashes).
- **Seeded world generation.** Three candidate worlds are generated from seeds; the Nature god picks, otherwise the table votes. The same seed always makes the same world. Worlds have continents and islands, mountains and hills, oceans, lakes and rivers that run downhill, nine biomes, volcanoes, chasms, reefs, ley lines, ruins, five hidden wonders and 1 to 3 sealed ancient evils. Held natural domains push the terrain (Tempest makes more sea, Time more mountains, and so on).
- **The round loop.** Event (from early, middle or late era decks; none in round 1), diplomacy timer, then secret planning: up to 3 actions in up to 3 hexes. Orders resolve at the same time. Hexes that two gods targeted are flagged as clashes, settled by a roll-off or by agreement.
- **Actions:** found a settlement, spawn a people, fortify, attack, shape terrain, create a landmark, found a state (with borders and a capital), make an artifact, raise a legend, or something creative that the table rules on.
- **Scoring:** Divine Power from settlements, states, artifacts, wonders, landmarks, legends and defeated evils. Holding a quarter of the land wins early by dominance.
- **Setting export:** a Markdown setting document (pantheon, history by 50-year step, peoples and states, places, artifacts and legends, adventure hooks), the full game as JSON, and the map as an SVG image.
- **Autosave:** the game saves in the browser after every step, so a reload doesn't lose it. "Save game file" makes a copy you can load on another computer.
- Works with a keyboard (arrow keys move over the map, Enter selects), announces hexes to screen readers, uses colour-blind-safe god colours with letters, and fits a phone screen.

## Not in this version yet (follow-ups)

- Networked multiplayer (each player on their own device), with the architecture comparison asked for in section 9 of the Product Definition.
- Fog of war, AI gods and solo play, the Council of the Gods pop-up, the tarot system, era map snapshots and campaign mode.
- Balance: point values, attack strength and map size per player count are first guesses to tune in playtests.

---

## How to launch the game (no command line needed)

You only do steps 1 and 2 once. After that, every change merged into `main` goes live by itself within a few minutes.

### 1. Review and merge the pull request

A pull request ("PR") is a proposed change. Merging it puts the change into your main copy of the code.

1. Open your repository on github.com and click the **Pull requests** tab near the top.
2. Click the pull request named **"First playable Godstein web player"**.
3. Read the description. To see the code, click the **Files changed** tab. You don't need to read every line.
4. Go back to the **Conversation** tab, scroll down and click the green **Merge pull request** button, then **Confirm merge**.
5. GitHub may offer **Delete branch**. It's safe to click: the code is already in `main`.

### 2. Turn on GitHub Pages (this gives the game a public link)

1. In your repository, click **Settings** (the gear tab at the top; you need to be the owner).
2. In the left sidebar, under **Code and automation**, click **Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Under **Branch**, choose **main** and the folder **/ (root)**, then click **Save**.
5. Wait 1 to 3 minutes and refresh the page. A box at the top will say **"Your site is live at …"** with a link. That link is your game.

The link looks like `https://<your-github-username>.github.io/Godstein-World-Building-RPG/`.

If the repository is private, GitHub Pages needs a paid GitHub plan. On a free account, make the repository public first: **Settings → General → Danger Zone → Change visibility → Make public**.

### 3. Open and share the game

1. Click the link from step 2. The Godstein start screen opens.
2. To share it, copy the link from your browser's address bar and send it to your group. Anyone can open it; there is no install and no account.
3. In this version all players sit around **one** device and pass it when the game says "Pass the device to …".

### 4. Making changes later

Each change comes as a new pull request. Merge it as in step 1, wait a few minutes, and refresh the game link. To check that the update has gone out, open the **Actions** tab: the newest "pages build and deployment" run shows a green tick when it's done.

---

## For developers

Plain HTML, CSS and JavaScript modules. No build step and no dependencies.

- `index.html`, `css/style.css`: the page.
- `js/world.js`: seeded hex world generator.
- `js/game.js`: rules, order resolution, events and scoring (no DOM).
- `js/data.js`: domains, biomes, events and other tunable rules content.
- `js/map.js`: SVG map renderer. `js/main.js`: the UI. `js/export.js`: setting export.

Run it locally with any static server, for example `python3 -m http.server`, then open http://localhost:8000. Run the tests with `npm test` (Node 18 or newer).
