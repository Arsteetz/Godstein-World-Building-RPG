# Godstein: Product Definition

Dec 11, 2026 · @Andrew

## What changed since the Dec 10 draft

This version brings the definition in line with the web player on main (pull requests 1 to 21). Each item points to the section that now holds its rules. Resolved questions (initiative, the end of the Braunstein, how players choose domains, the domain list, how chosen peoples work, and what wonders do) have moved out of section 12 into those sections.

- **Web player (section 9):** browser-only and hot-seat, it opens straight from a file. It has an illuminated-codex look, keyboard and screen-reader support, colour-blind-safe god colours, hover cards and a map key on the map, an in-game wiki, autosave, save files and a setting export.
- **Modes (sections 2 and 8):** group play for 3 to 10 players, solo against 2 to 9 AI gods with no timers, endless mode with no round limit, and AI Player Mode for batch test games.
- **God creation (section 3):** draw 3 and keep 2, then a secret swap from the pool of discards (a card two gods reach for goes to neither and becomes an empty throne), then the god sheet with the chosen-people and artifact builders. The strongest and weakest terrain fields are gone.
- **30 domains (section 3):** each has a passive, a unique action, an unclaimed effect, a people trait, an artifact effect, an AI archetype and an Ambition. The 10 new ones are Astral, Blood, Draconic, Earth, Flame, Frost, Grave, Moon, Psychic and Travel.
- **Ambitions (section 2):** a public 3-step goal for each domain a god holds, worth 3 Divine Power a step, with order previews on the planning screen.
- **Peoples (section 5):** every race has a trait of its own. Peoples act on their own each round: they raise buildings, legends rise unbidden, cults take root and peoples start wars. The Archmage is a fifth kind of legend.
- **Thrones, legends, artifacts and threats (sections 3, 5, 6 and 7):** empty thrones can be claimed three ways, legends act every round, every artifact has one effect, wonders have effects, gods fight evils together, and planar rifts stay open until closed or bound.
- **Fairness and balance (sections 2 and 3):** these come from AI test runs. Wild magic is rarer, a god's first settlement can't wake an evil, a signature artifact survives its home being razed, states need 3 settlements, conquests take 1 Divine Power, and scoring was tuned domain by domain. In 400 AI test games (6 gods, 10 rounds), every domain wins between 8% and 30% of the time (a fair share is about 17%).
- **Bigger worlds (section 4):** maps are about 50% larger, and they grow with the number of gods.

## 1. Overview

Godstein is a competitive strategy game for 3 to 10 players (it plays best with 3 to 6), played to the finish in one 4 to 6 hour sitting, like Catan or a Civilization game. It can also be played solo against 2 to 9 AI gods. Each player is a god in a fast, diplomacy-heavy war game (a Braunstein) on a generated hex world, shaping peoples, states and history. A browser-based web player, with nothing to install, generates the world and resolves orders. An optional campaign mode carries the finished world into D&D 5e.

**Core promise:** every game produces a TTRPG setting with real, lived-in lore. Its world, peoples, places and history come from what the players did, so a GM can build on it.

These are draft base rules to build on. All numbers are first guesses to tune in playtests. The format comes from Harmony Ginger's "Godstein" video series ([1](https://www.youtube.com/watch?v=PsYOjfkcWaw), [2](https://www.youtube.com/watch?v=pQLWeH3KVho), [3](https://www.youtube.com/watch?v=wCvailWLnKI)).

**Inspirations:**

- **Braunstein games:** rules-light, Arbiter-run play that rests on diplomacy.
- **The "Godstein" series:** the gods-build-the-world format this game starts from.
- **Civilization VI:** peoples with unique abilities, territory spreading across a hex map, and history that piles up over eras.
- **Settlers of Catan:** settlements placed on hexes, terrain that produces resources, and trading between players.

### Who it's for

- Groups with war-game experience.
- Players who are fine with PvP, secret agendas and possible lying between players.
- Solo players who want to explore the game, or generate a setting, against AI gods.
- **Not a fit:** groups who only know story-driven D&D and don't want conflict between players. Pick players carefully.

### Roles

- **Arbiter / DM:** settles conflicts and rolls, keeps the map up to date and runs the random events. In the web player, the app does all of this; a human Arbiter only rules on "something creative" orders.
- **Players:** each one plays a god. In the optional campaign mode, each also plays a character.
- **AI gods:** fill seats in solo play, and play every seat in AI Player Mode (section 8).
- **More DMs:** the finished world can support several DMs, each running a region under the same rules.

## 2. Game flow and victory

| Phase | Format | Output |
| --- | --- | --- |
| 0. Setup | Domain draft, swap pool and god sheets (about 30 minutes) | Pantheon, unclaimed domains, hidden thrones |
| 1. World generation | The web player generates 3 candidate worlds; the Nature god picks one, or the players vote | Starting map, peoples and hidden ancient sites |
| 2. Age of Gods | No limit by default (endless mode), or 8 to 10 rounds; each round is 50 in-world years | World history, states, artifacts, legends |
| 3. End and scoring | After the last round, or when a god's Claim to an early win holds for a round | A winner and a setting export |
| Optional: campaign mode | D&D 5e in 1:1 time, with monthly god actions | Play inside the world the players built |

### Pacing and victory

A full game runs 4 to 6 hours and is played to a finish in one sitting.

- **Setup (about 30 minutes):** draft domains and fill in short god sheets. Players can write long lore ahead of time if they want, but it isn't required.
- **Rounds:** the lobby starts on Endless (no limit) and also offers 8, 9 or 10 rounds. The guided first game is always 8 rounds, and AI Player Mode starts on 8. AI Player Mode takes any number from 0 (endless) to 60. If Time is unclaimed, the age runs 0 to 2 rounds longer than chosen (rolled after the draft; not in endless games). Each round takes 20 to 30 minutes in a group game.
- **Timers:** group games time diplomacy (5 minutes by default) and planning (3 minutes by default); the lobby can change both or skip timers. Solo games have no timers.
- **Eras:** the rounds split into early, middle and late thirds. Each era has its own event deck, and the stakes rise as the game goes on.
- **End:** the game ends after the last round, or when a god wins early by holding a Claim for a full round (see Victory). Endless games end as described below.
- **Endless mode:** the default for a new game: "Endless (no limit)" under Rounds in the lobby. The Age of Gods goes on until a god wins early or claims **120 Divine Power** and still has it a round later, or until a player clicks "End the Age of Gods now" after any round (it asks to confirm), in which case the god with the most Divine Power wins. Eras last 3 rounds each, and the game stays in the late era after round 6. An unclaimed Time doesn't roll the number of rounds. Autosave and save files carry a long game across sittings, which suits long solo worlds and growing a setting over several sessions.

### Victory

- **Claims (built):** every early win works the same way. A god that meets its condition at the end of a round claims it, the claim is announced and shown under the round header, and if the god still meets it at the end of the next round, it wins. Every AI god treats a claimant as the leader and attacks it (twice if it can). If two claims hold at once, the higher Divine Power wins.
- **Hegemony (built, replaces dominance):** hold 30% of all settlements in the world, independents included (at least 6, and 1.5 ÷ the number of gods when that is higher, so 50% with 3 gods), or a quarter of the land in your states. Suits War, Darkness and Travel.
- **Concord (built):** rule 2 states (the halves of a split state count as one), hold pacts with at least half the other gods (rounded up, at least 1), and suffer no attack on your lands by a god for 3 rounds. Suits Order, Peace and Commerce.
- **Faith (built):** have your peoples (settlements and tribes) on 15% of the land (10% ended most 20-round test games), hold 3 temples, and keep Devotion at 8 or more. Suits Life, Spirit, Nature and Moon.
- **Wonders of the world (built):** hold 4 wonders at once. Suits Knowledge, Arcana and Travel.
- **Apotheosis (built):** be the patron of 3 lesser powers at once (demigods the god had itself don't count), or of a demigod risen from one of your own legends (see Lesser powers). Suits Spirit, Light, Grave and Draconic.
- **Divine Power (built):** otherwise, the god with the most Divine Power after the last round wins. A tie goes to more settlements, then more thrones, then more Ambition steps; if all are equal, the gods share the age.
- **The god above all gods (endless mode only):** claim 120 Divine Power and still have it at the end of the next round. (It was 60, but with Mortal Agency every endless game ended by round 9.)
- **In AI test games (6 gods):** early wins end about 5% of 10-round games and 12% of 20-round games, and about half of all claims are broken. Endless games last 15 to 18 rounds.
- **Faith, legacy and secret goals (not built yet):** followers already count toward Divine Power through faith, and artifacts, wonders and legends through their points. Separate win paths for them, and secret goals, are still to design. Ambitions (below) are public goals for each god based on its domains.

### Ambitions (as built)

Each domain a god holds gives it an Ambition: one thing to grow, in 3 steps (5 in games of 15 rounds or more and in endless games, the 4th and 5th at 1.5 and 2 times the 3rd). A god scores **3 Divine Power for each step** it reaches, checked at the end of every round, and keeps a step once reached even if it later loses ground. A claimed third domain brings its Ambition too. Ambitions are open: they tell each player, and their rivals, what that god is playing for.

**Each round, in short:** read the omen and the threats on the map, check how far each Ambition has come, talk, then spend 3 actions on what moves an Ambition or protects it. On the planning screen, every order shows what it would bring if it works, for example "If it works: +2 Divine Power now · Commerce Ambition 4 → 5 (next step at 5), a step reached".

| Domain | Ambition | Steps |
| --- | --- | --- |
| Arcana | **Hoard of wonders:** Hold artifacts | 1, 2, 4 |
| Chaos | **Many lands:** Hold settlements in different biomes | 2, 3, 4 |
| Commerce | **Ports and rivers:** Hold settlements on a coast or river | 5, 8, 12 |
| Darkness | **Shadow's reach:** Take settlements from other gods, by any means | 1, 2, 3 |
| Death | **City of the dead:** Hold settlements on or next to ruins | 1, 2, 4 |
| Forge | **Walls of stone:** Have walls across your settlements | 5, 10, 15 |
| Infernal | **Fire below:** Hold settlements on volcanic land or within 2 hexes of a volcano, chasm or rift | 1, 2, 4 |
| Knowledge | **Keeper of secrets:** Learn secrets or discover wonders | 2, 5, 8 |
| Life | **Fill the world:** Have hexes where your peoples live | 25, 45, 70 |
| Light | **Drive back the dark:** Bring down evils, monsters, rifts or would-be gods | 1, 2, 4 |
| Nature | **Wild places:** Have forest, taiga, jungle or swamp hexes where your peoples live | 10, 20, 30 |
| Order | **Rule of law:** Hold settlements inside your states | 3, 6, 10 |
| Peace | **Web of peace:** Hold pacts with other gods | 2, 3, 4 |
| Prophecy | **Fate foretold:** Foresee events that strike other gods | 2, 4, 7 |
| Spirit | **Sacred places:** Raise landmarks | 3, 5, 8 |
| Tempest | **Lords of the shore:** Hold coastal settlements | 4, 7, 10 |
| Time | **Old cities:** Hold settlements founded 4 or more rounds ago | 4, 7, 10 |
| Trickery | **Light fingers:** Steal or capture artifacts | 1, 2, 3 |
| Twilight | **Hold the border:** Hold settlements within 2 hexes of another god's | 1, 3, 5 |
| War | **Conqueror:** Conquer settlements by attack | 1, 3, 5 |
| Astral | **Fallen stars:** Hold settlements on fallen stars or next to a planar rift | 1, 2, 4 |
| Blood | **Blood price:** Sacrifice tribes in blood rites | 4, 8, 14 |
| Draconic | **Dragon's hoard:** Hoard artifacts | 2, 3, 5 |
| Earth | **Mountain halls:** Hold settlements on hills or mountains | 3, 5, 8 |
| Flame | **Burn it clean:** Burn forest, taiga or jungle hexes with wildfire | 2, 5, 9 |
| Frost | **Long winter:** Hold settlements in tundra, taiga or ice | 2, 4, 7 |
| Grave | **Honored dead:** Raise tombs | 2, 5, 8 |
| Moon | **Tidewater:** Have hexes by the sea, a lake or a river where your peoples live | 8, 14, 22 |
| Psychic | **Many minds:** Turn other gods' tribes or draw Divine Power from them with your mind | 2, 5, 9 |
| Travel | **Far horizons:** Spread out: the hexes between your two farthest settlements | 10, 15, 22 |

The step targets are first guesses, tuned so that AI gods of every domain reach about 1 to 2 steps of each Ambition in a 10-round game.

### Divine Power (draft values, as built)

| Source | Divine Power |
| --- | --- |
| Settlement | 1 each |
| State | 3 each (Order +2, Lawbound people +2, a Code of law +1) |
| Artifact held in your settlement | 2 each for the first 2, then 1 each (a Crown is worth 1 more; a Draconic god's are all worth 2) |
| Landmark or tomb | 1 each (a Funeral urn adds 1 to tombs near it) (+1 for Ancestor-callers; 0 while Spirit is unclaimed); a Spirit god gets 1 more for every 3 |
| Wonder you hold (a settlement on or next to it) | 2 each |
| Legend raised | 3 each, living or dead (a dead one is worth 1 while Grave is unclaimed) |
| Ancient evil sealed | 3 for each god who fought in the winning strike |
| Throne claimed (a third domain) | 3 |
| Ambition step reached | 3 each, kept once reached |
| Pacts | 1 per pact (+1 for Merchant clans), and with Golden scales 1 for each open route that ends at its settlement, up to 3; none while Commerce is unclaimed |
| Markets | 1 per market, +1 for each other settlement within 2 hexes, up to 3; none while Commerce is unclaimed |
| Faith | 1 for every 5 hexes your people live in, +1 for each temple in your settlements |
| Domain bonuses | Arcana, Chaos, Commerce, Darkness, Earth, Flame, Frost, Infernal, Light, Nature, Prophecy, Psychic, Spirit, Trickery, Twilight, Blood rites, Astral's fallen stars, and some traits, races and artifacts (see sections 3 and 5) |
| Favor | Won or lost during play: prophets, brokered peace, dark bargains (−1), Death's harvest, border clashes, conquests (+1 to the winner, −1 to the loser), closing a rift (+3), binding a rift (+1 a round), Light, Prophecy and Twilight payoffs (section 3), a throne taken by a god who already holds 3 domains (+3) |

### Round rules

Each round covers **50 in-world years (400 to 500 years of history in a full game)** and has four phases:

1. **Event:** skipped in round 1. The web player rolls an event from the era's deck and a hex for it (section 4). The event is drawn one round ahead as an omen, so Prophecy gods can learn it early.
2. **Diplomacy:** open, free-form talk. A second voice channel (the "Betrayal Garden") is for private side talks. Promises aren't binding. In solo play, the player sees each AI god's mood and can propose or accept a pact, which a 2d6 reaction roll decides.
3. **Planning:** each player takes up to **3 actions** in up to **3 hexes**, on one hex or spread across several. Orders are secret: a "pass the device" screen hides each player's orders from the others, and orders may contradict what the player said in diplomacy.
4. **Execution:** the web player resolves every order at once (see Initiative below), then legends, artifacts, evils, monsters, would-be gods and unclaimed domains act, then peoples act on their own (section 5), and peoples spread.

**Actions (as built):**

| Action | Cost | What it does |
| --- | --- | --- |
| Found a settlement | 1 (+1 in jungle, or desert off a river) | A settlement of your chosen people on a land hex. Reveals wonders, ruins and thrones there. Mountains can't be settled without a trait. |
| Spawn a people | 1 | A new people in a land hex. Your first spawn or settlement places your chosen people. Later spawns are a new people, which founds a town of its own there by the end of the next round (not on a mountain) and lends you its racial trait while it has a town of yours. |
| Fortify a settlement | 1 | +1 wall. |
| Attack | 1 per attack | Armies against another god's or an independent settlement, a monster lair, a would-be god or an awakened evil. Attacks stack for strength. |
| Shape terrain | 1 | Change a land hex's biome or relief. |
| Create a landmark | 1 | A named landmark (1 Divine Power). |
| Found a state | 1 | Unites 3 or more of your settlements within reach of each other into a state with a border; this hex is its capital. |
| Join a partner's state | 1 | Your town, in no state yet, joins a pact partner's state within 3 hexes (section 5). |
| Make an artifact | 2 (see section 6) | An artifact with one effect in one of your settlements. |
| Raise a legend | 2 | A hero, builder, prophet, archmage or tyrant for 3 rounds (section 5). |
| Inspire your people | 1 | Your people raise the building you choose in one of your settlements (2 at most per settlement; section 5). |
| Answer a cult | 1 | Stamp out a cult in your own settlement, or call a cult that worships you in another god's settlement to rise: it turns to you on a 3+ (not a capital). |
| Claim the throne | 1 | Take a known empty throne on or next to one of your settlements (section 3). |
| Ascension rite | 3 | Your whole turn, in a settlement holding two of your artifacts or a living legend: claim an unclaimed domain on a 4+ (section 3). |
| Domain action | 1 | Each held domain adds its own action (section 3). The same domain action can't be ordered twice on one hex in a round (a War warhost can). |
| Something creative | 1 | Anything else, written out. The table rules on what it does. |

**Combat:** an attack rolls a d6 (a d10 for a Chaos god), adds its strength (1 per attack, a War warhost counts 2), +1 if one of the attacker's settlements is next to the target, and every bonus that applies. The defender rolls a d6 and adds its defense: biome, relief, walls, +1 on a river, and its bonuses. The attacker wins on a higher total, takes the settlement, knocks its walls to 0, captures its artifacts, kills any legend there, and takes 1 Divine Power from the god it conquered. A repelled attack still knocks down one wall. Attacking a god you hold a pact with breaks the pact.

**Initiative (resolved):** orders resolve in a fixed order by action type, so building comes before attacking: thrones and rites first, then spawning, settling and walls, then terrain, crafting, states and legends, then domain actions, and attacks last. A hex that two or more gods target is a **clash**. Clashing gods settle it by agreement (one god prevails, or every order stands) or by a d6 roll-off with ties rerolled (Trickery gods add 2). The loser's orders in that hex fail. Gods who only attack the same evil, monster or would-be god don't clash: they fight it together.

**Starting state:** only humans exist at first, as independent peoples in the north and the south, each with its homeland on one of the most livable spots in its band (open farmland, rivers and shores) and its first tribes on the best land beside it. A god's chosen people appear where it first settles or spawns. Every settlement spreads its people into a free neighbouring hex each round, picked in proportion to how livable it is: grassland and savanna 4, forest 3, jungle and taiga 2, other land 1, +2 on a river, +1 beside water, −1 on hills and −2 on mountains (at least ½).

## 3. Gods and domains

### Domain draft (as built)

**Domain deck (30 cards, drawn without replacement):** Arcana, Astral, Blood, Chaos, Commerce, Darkness, Death, Draconic, Earth, Flame, Forge, Frost, Grave, Infernal, Knowledge, Life, Light, Moon, Nature, Order, Peace, Prophecy, Psychic, Spirit, Tempest, Time, Travel, Trickery, Twilight, War. The cards come from the PHB, other 5e books and some homebrew. With 30 cards, every god in a game of up to 10 draws 3 and keeps 2, so the swap pool always works.

1. **Draw 3, keep 2.** Each player draws 3 domain cards in secret and keeps 2. The third is discarded.
2. **Swap pool.** The discards form a shared pool. Each god may secretly offer one of its kept domains for one pool card. Picks are revealed at the same time. If two or more gods reach for the same card, nobody gets it, and it becomes an empty throne. Traded-away cards go back into the pool.
3. **God sheet.** Each player fills in the god sheet below.
4. **Any pair is allowed.** Odd pairs are encouraged as creative challenges (for example, Chaos and Order as a Jekyll-and-Hyde god or a god of balance).
5. **Hidden-information rule:** players may *tell* each other their domains but may never *show* their cards. This means a player can lie about their domains. (If Trickery is unclaimed, every god's domains are known to all.)

**God sheet (each player fills it in):**

- Name
- Domains (2)
- Alignment (some limits, but alignment isn't tied to domains)
- Art
- **Chosen people (builder):** a name, a race (or "a group, not a race"), which brings its own **racial trait** (section 5), and **2 more traits**, picked from the 8 shared traits plus the traits of the god's domains.
- **Signature artifact (builder):** a name and **1 effect**, picked from the 5 shared effects plus the effects of the god's domains. It is enshrined in the god's first settlement.
- Extra lore, in any amount

**Shared people traits:** Seafarers (coastal settlements +1 defense), Hardy (settling desert or jungle costs no extra action), Warlike (+1 to all your attacks), Masons (new settlements start with 1 wall), Fertile (your people spread every round, or into 2 hexes if something else already makes them), Devout (+1 Divine Power for every 4 settlements), Mountainfolk (can settle mountains; +1 defense on hills and mountains), Stealthy (attacks on your settlements roll −1).

**Shared artifact effects:** Ward (its settlement +2 defense), Banner (+1 to your attacks within 2 hexes), Crown (worth 3 Divine Power instead of 2), Beacon (each round, reveals hidden wonders, ruins and thrones within 3 hexes), Harvest (each round your people spread into a free hex next to it).

### Unclaimed domains and empty thrones

Any domain that no god holds shapes the world from round 1 (its **unclaimed effect**, listed for every domain below). The web player lists the unclaimed domains on the map screen and in the export. An unclaimed domain can affect the game as an **absence** (the world lacks what it governs) or an **imbalance** (a held domain whose opposite is unclaimed grows stronger, as Light's absence strengthens Darkness, Death and Infernal gods).

Every unclaimed domain is also an **empty throne**. A god can hold up to **3 domains** and can claim a throne three ways:

- **Find a hidden throne:** when the map is chosen, about half of the empty thrones, picked at random, are hidden on random land hexes. Settling on or next to it (or revealing it with Knowledge, Light, Arcana or a Beacon) uncovers it, and a god with a settlement on or next to it may **Claim the throne** for 1 action.
- **Slay a would-be god:** the "Godlike Being" event raises a dragon or kraken that reaches for an empty throne. Gods can attack it together (defense d6 + 4). If it falls within 2 rounds, the god with the strongest roll takes the domain. Otherwise it ascends: the domain counts as held, and only the god who slays it (now defense d6 + 6) can take it.
- **Ascension rite:** a god spends its whole turn (3 actions) in one of its settlements that holds two of its artifacts or a living legend, and reaches for an unclaimed domain whose throne isn't on the map. The gods above answer on a 4+ (d6); otherwise the turn is spent for nothing.

A claimed domain gives its passive and action at once, ends its unclaimed effect. It is worth no Divine Power by itself: its worth is what its passive and action earn. A god that already holds 3 domains and takes a throne gains 1 Divine Power instead, and the throne vanishes to a hidden spot elsewhere on the map, to be found and claimed again.

### Domain reference

Each domain has a **passive**, a **unique action** (1 action, only for a god who holds the domain) and an **unclaimed effect** that applies while no god holds it.

| Domain | Portfolio | Passive | Unique action | Unclaimed effect |
| --- | --- | --- | --- | --- |
| ✦ Arcana | Magic, ley lines and spellcraft | Artifacts cost you 1 action less. Your settlements on ley lines get +1 defense and are worth 1 more Divine Power. A rift next to your settlement is bound to you: nothing comes through, and it gives you 1 Divine Power a round. | **Bind the ley:** This hex and its neighbours become ley lines, and hidden things within 2 hexes are revealed. | Magic is wild: from round 2, each artifact has a 1 in 6 chance to fall dormant each round (at most one per god). |
| ✺ Chaos | Change, upheaval and wild luck | Wild luck: your attacks roll a d10 instead of a d6. +1 Divine Power for every 2 different biomes your settlements stand in. | **Upheaval:** This hex and its neighbours change to random land, and settlements there lose a wall. | The world is rigid: taking new territory costs 1 extra action. |
| ⚖ Commerce | Trade, coin and roads | +1 Divine Power for every 4 of your settlements on a coast or river. | **Open a market:** Worth 1 Divine Power, plus 1 for every other settlement within 2 hexes (up to 3 in all). | There is no trade: pacts and markets earn no Divine Power. |
| ☾ Darkness | Night, shadow and hidden things | Attacks on your settlements roll −1. +1 Divine Power for each settlement you take from another god, by any means. | **Corrupt:** A settlement of another god within 2 hexes of yours (not a capital) turns to you on a 3+, plus 1 for each of its walls. No war, no broken pact. | There is nowhere to hide: every settlement uncovers wonders, ruins and thrones within 1 hex. |
| ☠ Death | The dead and what lies beyond | +1 to attacks on unwalled settlements. +1 Divine Power whenever a settlement within 3 hexes of yours is razed. | **Raise the dead:** Found a settlement with 1 wall on ruins. | The dead don't rest: undead events are added to the event deck. |
| ⚒ Forge | Craft, metal and artifacts | Artifacts cost you 1 action less. Fortifying on hills, mountains or volcanic land adds 2 walls. | **Raise a mountain hall:** Add 2 walls to one of your settlements. | Crafting is hard: making an artifact costs 1 extra action. |
| ♆ Infernal | Fire below, pacts and demons | +1 Divine Power for each of your settlements on volcanic land or within 2 hexes of a volcano, chasm or rift. A rift next to your settlement serves you: it gives you 1 Divine Power a round, and on a 4+ a demon horde comes through that spares your settlements. | **Strike a dark bargain:** A settlement within 3 hexes of yours (not a capital) turns to you at once. It costs you 1 Divine Power. | The pit is unguarded: every planar rift spews a demon horde beside it each round. |
| ❦ Knowledge | Lore, secrets and discovery | Your settlements uncover wonders, ruins and thrones within 1 hex, or 2 while Darkness is unclaimed. | **Seek lore:** Learn in secret where the hidden wonders, thrones and evils nearest this hex lie, and explore ruins here. | Secrets stay buried: prophets fall silent. |
| ❀ Life | Birth, growth and healing | Your peoples spread every round, and plague never razes your settlements. | **Bloom:** Your people fill every free land hex around this settlement, and it gains a wall. | Peoples grow slowly: spawning a people costs 1 extra action. |
| ☀ Light | Sun, truth and revelation | +2 to attacks on evils, monsters, rifts, would-be gods and gods of Darkness, Death or Infernal. +1 Divine Power for each evil, monster, rift or would-be god you help bring down. | **Dawn:** Reveal every hidden wonder, ruin, throne and evil within 3 hexes, to everyone. | The world lies in shadow: settlements of Darkness, Death and Infernal gods get +1 defense. |
| ❧ Nature | Wild lands, beasts and the shape of the world | You pick the world. Your settlements in forest, taiga, jungle and swamp get +1 defense; settling jungle costs no extra. +1 Divine Power for every 4 hexes of forest, taiga, jungle or swamp your peoples live in. | **Loose the beasts:** A beast lair rises here. It batters settlements within 2 hexes that aren't yours, about every other round. | Terrain is wild: a beast lair appears in the wilds each round, and beasts batter settlements within 2 hexes. |
| ⚜ Order | Law, oaths and pacts | Each of your states is worth 4 more Divine Power (the halves of a split state count as one). | **Proclaim the law:** The state claims all land within 2 hexes of this settlement. | No law binds the gods: even gods sworn to keep pacts may break them (on a 6). |
| ☮ Peace | Harmony, treaties and rest | Your settlements get +1 defense for each pact you hold (up to +2). | **Broker a peace:** Swear a pact with this settlement's god at once; you both gain 1 Divine Power. | Every other round starts with a border clash: two gods' nearest settlements skirmish, and the loser loses a wall (or 1 Divine Power to the winner, if it has none). |
| ◉ Prophecy | Omens, fate and foresight | You learn what next round's event is and where it strikes. +1 Divine Power each time it strikes another god's settlement. | **Ward against fate:** The next harm from an event, evil, beast or storm to this settlement is turned aside. | Fate runs unchecked: each round has a 1 in 3 chance of a second event. |
| ❖ Spirit | Souls, ancestors and dreams | +1 Divine Power for every 3 landmarks you raise. | **Win hearts:** A tribe of another people, or an independent settlement, within 2 hexes of yours turns to you. | Souls wander without a shepherd: landmarks earn no Divine Power. |
| ☈ Tempest | Storms, seas and sky | Your coastal settlements get +1 defense, and your attacks on coastal settlements +1. | **Call a storm:** Every settlement within 1 hex that isn't yours loses a wall; unwalled ones may be razed (6). | Storms rage unbidden: each round a storm batters a coastal settlement. |
| ⧗ Time | Ages, mountains and memory | Unspent actions are saved for later rounds (up to 3 saved). | **Weather the ages:** A settlement within 3 hexes of yours that isn't yours loses 2 walls. | The world's age is unknown: the age runs 0 to 2 rounds longer than chosen. |
| ♠ Trickery | Lies, luck and disguise | +2 on clash roll-offs. +1 Divine Power for each artifact you steal or capture. | **Steal an artifact:** Take an artifact from a settlement within 3 hexes of yours on a 3+. No war, no broken pact. | No lies are told: every god's domains are known to all. |
| ◐ Twilight | Dusk, thresholds and balance | Your settlements with no walls still get +1 defense. +1 Divine Power for each of your settlements within 2 hexes of another god's, and +1 each time one of your settlements holds against an attack, and for each evil, monster, rift or would-be god you help bring down. | **Grant sanctuary:** Any settlement gains 2 walls and can't be taken this round. | No one guards the weak: each round, dusk raiders strike the least-defended settlement. |
| ⚔ War | Conquest, armies and glory | +1 to all your attacks. | **Muster a warhost:** An attack that counts double. | Conflicts drag on: attacks need 2 actions to take a hex. |
| ✧ Astral | Stars, the planes and the void between | Your attacks always count as coming from next door (+1), however far they reach. Each of your settlements on a fallen star is worth 2 more Divine Power. | **Call down a star:** A star falls on an empty land hex within 4 hexes of yours: it leaves a fallen star (with a relic for whoever settles it), and settlements next to it that aren't yours lose a wall. | The planes drift unwatched: planar rifts can tear open in every era, and more often. |
| ❥ Blood | Kinship, sacrifice and vengeance | Blood feud: +2 to your attacks on gods who attacked you in the last 2 rounds. | **Blood rite:** Sacrifice 2 tribes of your people next to this settlement for 1 Divine Power. | Bloodlines run thin: peoples spread from a settlement only 1 round in 4, not 1 in 2. |
| ⚶ Draconic | Dragons, hoards and dragonfire | Dragon's hoard: artifacts cost you 1 action less, each is worth 2 Divine Power however many you hold, and your settlements holding one get +1 defense. | **Breathe fire:** Costs 2 actions (1 for Dragonblooded peoples). A settlement within 2 hexes of yours that isn't yours loses all its walls; if it had none, it burns to ruin on a 4+. | Dragons sleep unbound: from round 3, a wild dragon may lair (on a 6) beside the settlement holding the most artifacts. |
| ▲ Earth | Stone, caverns and the deep earth | You may settle mountains. +1 Divine Power for every 4 of your settlements on hills or mountains. | **Raise the land:** A land hex within 3 hexes of yours rises a step (lowland to hills, hills to mountains). Your settlement there gains a wall; anyone else's loses one. | The earth is restless: earthquakes can strike in every era, and each one knocks a wall from settlements within 1 hex. |
| ♨ Flame | Fire, wildfire and renewal | +1 Divine Power for every 6 woodland hexes you burn. +1 to your attacks on settlements with walls. When you conquer a settlement, every settlement next to it that isn't yours loses a wall. | **Set a wildfire:** This hex and its neighbours burn: forest, taiga and jungle burn to grassland where your people take root, other peoples' tribes there scatter, and settlements that aren't yours lose a wall. | Wildfires burn untamed: each round a forest, taiga or jungle hex beside a settlement burns to grassland, and that settlement loses a wall. |
| ❄ Frost | Ice, winter and endurance | Your settlements in tundra, taiga or ice get +1 defense, and settling ice costs no extra. +1 Divine Power for every 3 of your settlements in tundra, taiga or ice. | **Spread the ice:** This hex and its neighbours freeze into tundra (forest, jungle and swamp into taiga; ice stays ice), and settlements there that aren't yours lose a wall. | Winters never end: settling tundra or taiga costs 1 extra action. |
| ⚱ Grave | Tombs, burial and the restful dead | When one of your legends dies, it is laid in a tomb where it lived. The walking dead never harm your settlements on or next to a tomb. | **Lay the dead to rest:** Raise a tomb (worth 1 Divine Power) on ruins within 2 hexes of yours, claiming any relic there, or in one of your settlements, which gains a wall. | The dead lie unburied: a legend that has died is worth 1 Divine Power, not 3. |
| ❍ Moon | Tides, phases and madness | Full moon (even rounds): +2 to your attacks. New moon (odd rounds): your peoples spread from every settlement. | **Moon-madness:** Another god's settlement within 3 hexes of yours (not a capital) goes mad. On a full moon (even rounds) it breaks free as an independent settlement on a 3+; on a new moon it loses a wall. | The moon has no keeper: on full moons (even rounds), werebeasts make a lair in a forest near a settlement. |
| ◈ Psychic | Minds, dreams and domination | At the end of each round, you draw 1 Divine Power from the leading god if they lead you by 5 or more. | **Invade dreams:** Another god's settlement within 3 hexes of yours dreams of you: up to 3 of that god's tribes within 1 hex of it become your people, and it loses a wall. | Minds run wild: each round, a living legend may go mad (1 in 6) and is lost. |
| ⇶ Travel | Roads, journeys and far places | You may act in 4 hexes a round, not 3. On even rounds, your first Fortify costs no action. | **Found a waystation:** Found a settlement on land 3 or more hexes from all of yours, mountains too. Terrain never costs extra. | The roads are lost: after your first settlement, you can settle only within 4 hexes of your own. |

**Natural domains** (Light, Darkness, Time, Tempest, Nature, Twilight, Frost and Flame) also push world generation when a god holds them (section 4): Frost makes the world colder, and Flame adds a volcano.

### Domain people traits, artifact effects and AI archetypes

Each domain adds one people trait and one artifact effect to the builders of any god who holds it, on top of the shared ones. The AI archetype is the strategy an AI god plays when the domain is its primary or secondary (section 8).

| Domain | People trait | Artifact effect | AI archetype and priorities |
| --- | --- | --- | --- |
| Arcana | **Spellwrights:** settlements on a ley line are worth +1 Divine Power. | **Orb of the ley:** its hex and the hexes around it become ley lines; your settlements on ley lines are worth +1 Divine Power. | **Seeker:** settles near magic sites, makes artifacts, binds ley lines, fortifies, raises archmagi. |
| Chaos | **Shapechangers:** settle any land, mountains too, at the base cost. | **Fate dice:** your attacks roll twice and keep the better roll. | **Disruptor:** shuffles its priorities each round; attacks the nearest god, unleashes upheaval, settles and reshapes land. Breaks pacts on a 4+. |
| Commerce | **Merchant clans:** +1 Divine Power for each pact you hold. | **Golden scales:** +1 Divine Power for each open road, trail or sea lane that ends at its settlement (up to 3). | **Trader:** settles coasts and rivers, opens markets, founds states, offers pacts. |
| Darkness | **Underfolk:** attacks on settlements in hills, mountains or next to a chasm roll −2. | **Veil of night:** attacks on your settlements within 2 hexes roll −2. | **Lurker:** settles hills, mountains and chasms, corrupts towns, attacks other gods' chosen peoples. |
| Death | **Deathless:** plague, evils and beasts batter your settlements but never raze them. | **Bone banner:** each round, raises a ruin within 3 hexes into a settlement of yours. | **Reaper:** raises the dead, attacks the weakest settlements, settles ruins, raises tyrants. |
| Forge | **Smiths:** when a settlement of yours falls, its artifacts are carried to your nearest other settlement, not captured or lost. | **Anvil:** its settlement gains a wall every round (up to 5). | **Builder:** strikes back at whoever attacked it, makes artifacts, raises mountain halls, fortifies. |
| Infernal | **Hellborn:** +1 defense in desert and volcanic land; eruptions don't harm you. | **Pact-brand:** each round, an unwalled settlement of another god next to it may turn to you (5+). | **Tempter:** strikes dark bargains, attacks other gods' chosen peoples, makes artifacts. Offers pacts and breaks them on a 5+. |
| Knowledge | **Loremasters:** +1 Divine Power for each hidden wonder or throne your settlements uncover. | **Codex:** each round, you learn where one hidden wonder, throne or evil lies. | **Scholar:** settles ruins, seeks lore, explores far afield, raises landmarks. |
| Life | **Healers:** plague and the walking dead never harm your settlements. | **World-seed:** each round your people spread into two free hexes near it. | **Grower:** spawns peoples, blooms, settles, defends. |
| Light | **Sunborn:** evils, monsters and beasts never harm your settlements. | **Sunblade:** +3 to your attacks on evils, monsters and would-be gods. | **Crusader:** attacks Darkness, Infernal and Death gods and monsters, brings the dawn, raises heroes. |
| Nature | **Wildfolk:** founding a settlement in forest, taiga, jungle or swamp also settles your people in every free woodland hex next to it. | **Heartwood:** your settlements in forest, taiga, jungle and swamp get +1 defense. | **Warden:** attacks gods who sprawl too far, looses beasts, shapes terrain. |
| Order | **Lawbound:** each of your states is worth 2 more Divine Power. | **Code of law:** each of your states is worth 1 more Divine Power. | **Lawgiver:** punishes pact-breakers, founds states, proclaims the law. Always keeps pacts. |
| Peace | **Gentlefolk:** founding a settlement within 2 hexes of an independent one wins it over. | **Olive crown:** each round, an independent settlement within 3 hexes may join you (4+). | **Mediator:** attacks repeat aggressors, brokers peace, founds states. Always keeps pacts. |
| Prophecy | **Augurs:** when an event strikes one of your own settlements, you gain 2 Divine Power. | **Oracle stone:** events don't harm your settlements within 2 hexes of it. | **Seer:** fortifies where the next event will strike, wards its towns, raises landmarks. |
| Spirit | **Ancestor-callers:** each of your landmarks is worth +1 Divine Power. | **Spirit totem:** each round, a tribe of another people within 2 hexes turns to you. | **Shepherd:** raises landmarks (temples), wins hearts, raises prophets. |
| Tempest | **Stormriders:** once a round, attacking another god's coastal settlement gives 1 Divine Power, win or lose. | **Storm horn:** each round, a coastal settlement of another god within 3 hexes loses a wall. | **Stormcaller:** settles coasts, calls storms, attacks coastal settlements. |
| Time | **Long-lived:** your legends live 2 rounds longer. | **Hourglass:** +1 action each round (one extra action at most, however many you hold). | **Patient:** fortifies, founds states and saves an action each round, then in the late era spends its savings on attacks, legends and artifacts. |
| Trickery | **Thieves:** attacking a settlement that holds an artifact steals one, even if the attack fails. | **Thief's mask:** each round, may steal an artifact from another god's settlement within 2 hexes (5+). | **Deceiver:** steals artifacts and attacks the settlements that hold them. Offers pacts and breaks them on a 5+. |
| Twilight | **Wardens:** an attack you repel never knocks down a wall. | **Dusk lantern:** your settlements within 2 hexes get +1 defense. | **Guardian:** fortifies its border, fights monsters, grants sanctuary, founds states. |
| War | **Berserkers:** +2 to all your attacks, but −1 defense. | **War banner:** +2 to your attacks within 3 hexes of it. | **Conqueror:** attacks the nearest god every round, musters warhosts, raises tyrants. |
| Astral | **Starsworn:** +3 to attacks on planar rifts and would-be gods. | **Planar key:** A planar rift within 3 hexes of it is bound to you: nothing comes through, and it gives you 1 Divine Power a round. | **Stargazer:** calls down stars, settles fallen stars and rifts, fights monsters. |
| Blood | **Close kin:** Your settlements next to another of yours get +1 defense. | **Blood chalice:** Each round, on a 4+, sacrifices a tribe of yours next to it for 1 Divine Power. | **Avenger:** strikes back at whoever attacked it, holds blood rites, spawns peoples. Breaks pacts on a 5+. |
| Draconic | **Dragonblooded:** breathing fire costs you 1 action, not 2. | **Dragon egg:** It hatches 3 rounds after it is made, and the dragon guards its settlement: +3 defense. | **Hoarder:** makes artifacts, breathes fire on walled towns, fortifies. |
| Earth | **Delvers:** your settlements on hills or mountains can join in a state from up to 5 hexes apart, not 3. | **Heartstone:** Your settlements within 2 hexes of it are never razed: they keep standing with no walls. | **Delver:** settles hills and mountains, raises the land, fortifies. |
| Flame | **Firebrands:** when you attack a settlement, win or lose, one woodland hex next to it burns to grassland. | **Phoenix feather:** If its settlement would be razed, it rises from the ashes instead (with no walls), and the feather burns away. | **Firebrand:** sets wildfires, settles the burned land, attacks the nearest god. |
| Frost | **Winterfolk:** +1 defense in tundra, taiga, ice, hills and mountains; storms don't harm you. | **Heart of winter:** Each round, turns a land hex within 2 of it to tundra (forest to taiga). | **Endurer:** settles tundra and taiga, spreads the ice, fortifies. |
| Grave | **Tomb-keepers:** Your settlements on or next to a tomb get +1 defense, and the walking dead never harm them. | **Funeral urn:** Your tombs within 3 hexes of it are worth 1 more Divine Power. | **Mourner:** lays ruins to rest as tombs, raises heroes, settles ruins. |
| Moon | **Werefolk:** when you conquer a settlement on a full moon (even rounds), the tribes next to it become your people. | **Moonstone:** On new moons (odd rounds), its settlement can't be taken. | **Huntress:** drives towns mad (most on full moons), attacks the weakest, settles coasts. |
| Psychic | **Mind-shielded:** Corruption, dark bargains, theft, moon-madness and dream invasion never work on your settlements. | **Mind crystal:** Each round, on a 4+, draws 1 Divine Power from another god with a settlement within 2 hexes of it. | **Dreamer:** invades the dreams of nearby towns, settles, raises landmarks. |
| Travel | **Wayfarers:** Founding a settlement 3 or more hexes from your others gives 1 Divine Power. | **Wayfinder's compass:** You may act in 1 more hex each round. | **Wanderer:** founds waystations far afield, settles, raises landmarks. |

## 4. The world

### Setup

1. **Map:** the web player generates 3 candidate worlds from random seeds (see Map generation below), and the table can reroll them. If a player holds Nature, that player picks one. If not, the players vote.
2. **Natural domains** (Light, Darkness, Time, Tempest, Nature, Twilight, Frost and Flame) each push the starting terrain if a player holds them. For example, Tempest makes more sea, Time more mountains, Frost a colder world and Flame a volcano.
3. **Map tools:** the web player shows the hex map and updates it as orders resolve. For tabletop play without the app, use a hex overlay in a virtual tabletop such as Roll20.
4. **Hidden sites:** world generation hides 5 wonders plus 1 for every 2 gods, ruins (some holding ancient artifacts) and 1 to 3 sealed ancient evils. Thrones lost in the swap are hidden when the map is chosen.
5. **Events:** each era has its own event deck. One event, and where it strikes, is rolled at the start of every round except the first.

### Map generation (as built)

The web player generates a new world on a hex grid for every game. The same seed always makes the same world, so a world can be shared and replayed.

- **Size:** (22 + 4 per god) × (14 + 2 per god) hexes, each side then scaled by 1.225 (about 50% more hexes), with at least 3 gods' worth. For example, 3 gods get 42×25 hexes, 6 gods 56×32 and 10 gods 76×42, which keeps about the same land per god. A first guess to tune.
- **Landmasses:** continents and islands.
- **Elevation:** mountains, hills and lowlands.
- **Water:** deep and coastal ocean, lakes, and rivers that run downhill to a lake or the sea.
- **Biomes** set by temperature and moisture: tundra, taiga, temperate forest, grassland, savanna, desert, jungle, swamp and volcanic land.
- **Features:** volcanoes, chasms, reefs, ley lines, wonder sites, ancient ruins and sealed ancient-evil sites.
- **Live editing:** terrain-shaping actions and events (earthquakes, cataclysms, upheaval) change the map during play.
- **Not built yet:** inland seas, archipelagos as a separate landform, and fog of war (what each god can see).

**Biome and feature effects (as built):** each biome also maps to one of five terrain types (plains, island, swamp, mountain, forest), which AI gods use to pick the land their archetype favors. Defense values add to a settlement's defense roll.

| Biome or feature | Terrain type | Effect |
| --- | --- | --- |
| Grassland, savanna | Plains | Easy to settle |
| Temperate forest, taiga | Forest | +1 defense; Nature bonus |
| Jungle | Forest | +1 defense; settling costs 1 extra action |
| Swamp | Swamp | +1 defense |
| Desert | Plains | Settling costs 1 extra action unless on a river |
| Tundra | Mountain | +1 defense |
| Volcanic land | Mountain | +2 defense; Infernal and Forge bonus; eruptions |
| Hills | Mountain | +1 defense |
| Mountains | Mountain | +2 defense; can't be settled without Mountainfolk, Shapechangers, Earth or a Travel waystation (or shaping the terrain first) |
| Coast | Island | Seafarers, Tempest and Commerce bonuses |
| Ocean, lake | Island | Can't be settled |
| River | Any | +1 defense; desert on a river settles at the base cost; Commerce bonus |
| Ley line | Any | Arcana bonuses |
| Ruins | Any | May hold an ancient artifact (and some are seals on an evil); Death can raise the dead there |
| Volcano, chasm, planar rift | Any | Infernal bonus; an open rift lets things through (section 7) |
| Chasm | Any | Underfolk defense |

### Events (as built)

| Era | Event deck |
| --- | --- |
| Early | Great Flood, Monster Invasion, A Prophet Speaks, A New People Arises, Earthquake, Golden Harvest, Planar Rift, Stars Fall, Meteor Shower of Plenty, The Great Hunt, The Rusting, Gates Reroute, The Hag's Flood, Tide of Teeth |
| Middle | Plague, Eruption, Civil War, A Godlike Being, Monster Invasion, A Prophet Speaks, Planar Rift, A New People Arises, A Demigod Is Born, The Shaking Plague, Genie Court War, War of the Mirror-Mages, The Bone Titan Marches, The Fall of the Elf City, The Treaty Broken, The Giants' Succession, The Giants' Rank Shatters, Speculation Crash, A Dead Faith Rises, The Black Ash Rain, The Sea Claims Its Tithe, Breach from Beyond, The Queen's Murder |
| Late | Cataclysm, The Seals Weaken, A Godlike Being, Civil War, Eruption, Plague, Monster Invasion, The Winter That Hid the Sun, The Year of Knives, The Fall of a Flying City, Blood Night, The Old Ward Fails, Dragon Reprisal, The Spell Blight, Gods Walk as Mortals, The Great Rift |

If Death is unclaimed, The Dead Walk joins every deck. If Astral is unclaimed, Planar Rift does, and if Earth is unclaimed, Earthquake does (and each quake knocks a wall from settlements within 1 hex). Monster hordes and undead hosts make a lair that batters settlements until it is driven out (section 7). Civil War splits the largest state, if it has 4 or more settlements.

Oathmeet is not in a deck: it comes on top of the event every 4th round. A few events linger: the Bone Titan walks 1 hex a round toward the nearest settlement until slain; a town with the Shaking Plague loses a wall each round until a Life god holds a settlement within 3 hexes or its walls are gone; Genie Court War and the giants' events give +1 to attacks (and −1 defense for the genie war) for a set number of rounds; Gods Walk as Mortals takes 1 action from every god that round; star-ore gives 1 Divine Power to the first god who settles it; and a cult of the Forgotten Faith, if nobody answers it, makes its town independent.

| Event | What it does |
| --- | --- |
| The Rusting | The forest around the nearest ruin turns to scrap and dies back to grassland, and settlements within 1 hex of that ruin lose a wall. |
| The Winter That Hid the Sun | Every settlement in tundra, taiga or ice loses a wall, and each god whose cold towns are struck loses 1 Divine Power as the farms fail. |
| Stars Fall | Hidden things within 2 hexes are revealed, and a fallen star lands nearby: whoever settles it claims its relic. |
| The Bone Titan Marches | A walking necropolis rises. It lairs like a monster horde, but walks 1 hex a round toward the nearest settlement until it is slain. |
| The Fall of the Elf City | The ward on the nearest wonder fails: settlements within 1 hex of it lose a wall, and a monster horde spills out beside it. |
| The Shaking Plague | The nearest settlement falls sick and loses a wall each round, until a Life god holds a settlement within 3 hexes of it or it has no walls left. |
| War of the Mirror-Mages | Two gods of magic (Arcana, Spellwrights, or a magic school) fall out: they roll off, and the loser's town nearest the winner loses a wall. |
| The Year of Knives | Treachery in the largest state: the legends in its capital die, and the capital passes to another of its towns. |
| The Fall of a Flying City | A flying city crashes. The settlement here is razed, and the hex becomes ruins that hold a relic for whoever settles them. |
| Genie Court War | Two gods are drawn into a war of the genie courts: for this round and the next, they get +1 to attacks and −1 defense. |
| The Hag's Flood | A hag drowns the low coast: every lowland coastal settlement within 2 hexes loses a wall. |
| Blood Night | The living legend nearest this hex dies, and its god loses 1 Devotion. |
| Tide of Teeth | Sea beasts swarm the coast: coastal settlements within 3 hexes lose a wall, unless a Tempest god or the Sea King guards them. |
| The Treaty Broken | Giants retake the nearest independent settlement: it loses its walls, and a giant war band lairs beside it. |
| The Old Ward Fails | The ancient ward on the most heavily walled settlement fails: it loses 2 walls. |
| The Giants' Succession | Gods of giant peoples (Giants, Fire giants, Goliaths) get +1 to attacks for 3 rounds, but each of their settlements loses a wall. |
| The Giants' Rank Shatters | Every god of a giant people gets +1 to attacks for this round and the next. |
| Dragon Reprisal | A dragon takes revenge: settlements within 1 hex lose a wall, and it lairs nearby as a monster. |
| The Queen's Murder | Suspicion spreads: two pacts break at random (no one counts as a betrayer). |
| The Great Hunt | The herds are hunted out: settlements on grassland or savanna within 3 hexes lose a wall. |
| Speculation Crash | Each Commerce god, and each god with Merchant clans, loses 1 Divine Power. |
| The Spell Blight | Every artifact falls dormant this round, and each living legend dies on a 1 (d6). |
| Gods Walk as Mortals | Every god has 1 fewer action this round, and one god, wounded in mortal flesh, loses 2 Divine Power on a 1 (d6). |
| A Dead Faith Rises | A cult of a forgotten faith takes root in the settlement nearest a ruin. Unless answered, the town breaks away. |
| The Black Ash Rain | The settlement nearest a volcano loses a wall. |
| Gates Reroute | Gates open between two distant settlements of different gods: trade flows, and both gods gain 1 Divine Power (not while Commerce is unclaimed). |
| The Sea Claims Its Tithe | Each god with a harbor pays 1 Divine Power; every other god's coastal settlement within 3 hexes loses a wall. |
| Breach from Beyond | A rift tears open as for Planar Rift, and each god with a settlement within 2 hexes of it loses 1 Divine Power. |
| The Great Rift | A canyon splits the land: the settlement here, or the nearest within 1 hex, is razed, and the hex becomes a chasm. |
| Meteor Shower of Plenty | Up to 2 empty land hexes nearby fill with star-ore: the first god to settle each gains 1 Divine Power. |
| Oathmeet | Every 4th round, on top of the round's event: each god holding a pact gains 1 Devotion, and the world forgives old betrayals. |

### Wonders

**Wonder list:** 33 wonders: the 5 starters (Weather Stone, Fountain of Youth, Healing Gardens, Dream Grove, Arcane Well) and 28 drawn from world myth. A map gets 5 wonders plus 1 for every 2 gods (8 with 6 gods), drawn at random, and each myth wonder stands only on its own kind of site. The game uses generic names only, and the wiki says where each idea comes from. A wonder is hidden until a people settles on it (or next to it, with Knowledge or Loremasters) or a god reveals it, and it works for, and is worth 2 Divine Power to, the god with a settlement on it or next to it, so wonders are worth fighting over.

| Wonder | Effect for the god holding it |
| --- | --- |
| Weather Stone | Its settlements within 3 hexes are spared storms, floods, eruptions and other disasters. |
| Fountain of Youth | Legends it raises within 2 hexes live 2 rounds longer. |
| Healing Gardens | Plague and the dead spare its settlements within 3 hexes, and those within 2 regain a wall each round (up to 2). |
| Dream Grove | It learns what next round's event is and where it strikes. |
| Arcane Well | Its artifacts within 3 hexes never fall dormant, and making an artifact within 3 hexes costs 1 action less. |
| World Tree (site: forest; from Yggdrasil (Norse), world trees in many cultures) | Each round its peoples spread from its settlements within 3 hexes into a free hex beside them; legends it raises within 2 hexes live 1 round longer. |
| Mountain at the Center of the World (site: mountains; from Mount Meru, Kunlun, Hara Berezaiti) | Its ascension rites within 2 hexes are answered on a 3+, not a 4+. |
| River of the Dead (site: river; from the Sanzu River, Gjöll) | +1 Divine Power each time a settlement within 3 hexes is razed. |
| Bridge of Judgment (site: any land; from the Chinvat Bridge) | A god who breaks a pact loses 2 Divine Power, and the holder gains 1. |
| Hidden Kingdom (site: beside mountains; from Shambhala) | Its settlements within 2 hexes can be attacked only by gods with a settlement within 3 hexes of them. |
| Navel of the World (site: grassland; from the omphalos (Greek)) | Its states whose capital is within 3 hexes are worth 2 more Divine Power, and a state founded there needs 1 settlement fewer. |
| Hall of the Fallen (site: hills; from Valhalla (Norse)) | Its attacks on hexes within 3 get +1, and it gains 1 Divine Power whenever it loses a settlement within 3 hexes. |
| Fields of the Blessed (site: grassland or savanna; from Elysium, the Fortunate Isles) | Its legends that died within 3 hexes are worth 1 more Divine Power. |
| Well of Wisdom (site: beside a lake; from Mímisbrunnr, the Well of Segais) | Each round it learns where one hidden thing lies. |
| Garden of Golden Fruit (site: grassland; from the Garden of the Hesperides) | Every 3 rounds it bears a golden apple (a regalia relic with the Crown effect) while none of its fruit is left. A guardian serpent lairs beside it from the start. |
| Drowned City (site: coast; from Atlantis, Ys, Kitezh) | The first god to hold it raises an ancient relic. A cataclysm never sinks the holder's settlements within 3 hexes. |
| Palace Under the Sea (site: beside a reef; from Ryūgū-jō) | Storms spare all the holder's coastal settlements; once a game it gives a jewel relic. |
| City of Gold (site: jungle; from El Dorado, Paititi) | Worth 4 Divine Power instead of 2, but every god gets +1 to attacks on settlements within 1 hex of it. |
| Lake of the Moon's Birth (site: beside a lake; from Lake Titicaca (Inca)) | Within 3 hexes, every round counts as a full moon for the holder's attacks. |
| Gate of the Rising Sun (site: east coast; from Fusang, the Benben mound) | Reveals hidden things within 3 hexes to all each round; the holder's attacks on evils, monsters, rifts and would-be gods within 3 hexes get +2. |
| Ring of Standing Stones (site: grassland or tundra; from British and Breton stone circles) | Its hex and the hexes around it are ley lines; the holder's landmarks within 3 hexes are worth 1 more Divine Power. |
| Halls of the Hollow Earth (site: mountains; from Agartha) | The holder may settle mountains within 3 hexes, and its settlements on mountains or hills there get +1 defense. |
| Mill of Plenty (site: river; from the Sampo, Grótti) | +1 Divine Power a round; if two gods have settlements beside it, it grinds salt and both lose a wall a round. |
| Isle of Apples (site: a coast with water on 3 sides; from Avalon, Emain Ablach) | The holder's legends within 3 hexes don't die when their home falls: they sleep and wake in the holder's nearest settlement. |
| Gate of the Underworld (site: beside a chasm; from Irkalla, Xibalba, Yomi) | A legend of the holder's that dies within 3 hexes comes back once, for 2 more rounds. On a 6 each round, an undead host lairs beside it. |
| Land Beyond the North Wind (site: tundra; from Hyperborea) | The holder's peoples spread every round from all its settlements in tundra, taiga and ice. |
| Oracle's Cleft (site: hills; from Delphi) | Once per era, an event that would strike within 2 hexes of the holder's settlements is turned to a hex up to 4 away, clear of them; the holder is told where. |
| Forge Beneath the Mountain (site: beside a volcano; from the smith-god's forge) | Each artifact the holder makes within 3 hexes comes with a twin that has another effect. |
| Labyrinth (site: hills; from the Cretan labyrinth) | Attacks on the holder's settlements within 1 hex fail unless they have strength 2. When it changes hands, the beast inside wakes and lairs beside it. |
| Cauldron of Rebirth (site: any land; from the Welsh cauldron of rebirth, the Dagda's cauldron) | Once every 3 rounds, a settlement of the holder's razed within 3 hexes rises again as the holder's, with no walls. |
| Isle of the Immortals (site: a sea island, ocean on 4 sides; from Mount Penglai, Hy-Brasil) | Every 3 rounds an immortal sage comes to the holder, as an unbidden archmage. |
| Paradise of Rain (site: jungle; from Tlālōcān) | Plague and the walking dead spare the holder's settlements within 3 hexes, and their peoples spread every round. |
| Place of Emergence (site: hills; from Aztlán) | A people the holder spawns within 3 hexes founds a settlement at once. |

Knowledge about a wonder can be split between gods: one god learns where it is and another learns what it does, which creates bargaining.

## 5. Peoples, states and legends

### Chosen peoples (as built)

Each god builds one chosen people on its god sheet: a name, a race (or a group, such as the magically gifted, mothers or blacksmiths), the racial trait that race brings, and 2 picked traits (section 3). The chosen people cost no action: they appear where the god first settles or spawns. Every settlement spreads its people into a free neighbouring hex each round, favouring good land, and those hexes count toward the god's faith. On the map a dotted line marks where one people's land meets another's.

**Faiths.** Each god's faith spreads one hex a round from its holy sites: temples (reach 5), wonders it holds and lesser powers it patrons (4), and its capitals and landmarks (3). Each hex crossed spends 1 reach, +1 for hills or harsh land (desert, tundra, swamp, jungle, wastes, volcanic land), +2 for mountains, −½ along a river; water stops it. Where faiths meet the stronger holds the hex, and a faith fades from land no holy site reaches. A dashed line in the god's colour marks its edge. A rival faith in a god's town can seed a cult there. Gods can win over or corrupt other peoples through Spirit, Darkness, Infernal, Peace and some artifacts. In the campaign, the chosen peoples become the playable races.

**Racial traits (as built).** Every race brings one trait of its own, on top of the 2 the god picks. A race typed for an AI god (for example "Wood elves") takes the trait of the race it names.

| Race | Racial trait |
| --- | --- |
| Humans | **Founders:** A state needs only 2 of your settlements, not 3. |
| Elves | **Long memory:** Your legends live 1 round longer. |
| Dwarves | **Stonecunning:** Fortifying on hills or mountains adds 1 more wall. |
| Halflings | **Lucky:** Your attack rolls of 1 are rolled again. |
| Gnomes | **Tinkerers:** Your artifacts never fall dormant to wild magic. |
| Orcs | **Relentless:** When your attack is repelled, it still knocks down 2 walls, not 1. |
| Goblins | **Raiders:** +1 to attacks on independent settlements. |
| Tieflings | **Hellish resistance:** Eruptions and wildfires don't harm your settlements. |
| Aasimar | **Celestial:** +1 to attacks on evils, monsters, rifts and would-be gods. |
| Dragonborn | **Breath weapon:** +1 to attacks on settlements with no walls. |
| Firbolgs | **Speech of beast and leaf:** Beast lairs never batter your settlements. |
| Kenku | **Mimicry:** +1 on clash roll-offs. |
| Tritons | **Sea guardians:** Storms never harm your settlements. |
| Satyrs | **Fey charm:** Each round, an independent settlement next to one of yours may join you (6). |
| Lizardfolk | **Swamp-born:** +1 defense in swamp and jungle. |
| Goliaths | **Powerful build:** Your settlements with 2 or more walls get +1 defense. |
| Drow | **Underdark:** Your settlements on or next to a chasm get +2 defense. |
| Shadar-kai | **The Raven's due:** +1 Divine Power each time one of your settlements is razed. |
| Giants | **Giant strength:** +1 to attacks of strength 2 or more (stacked attacks or a warhost). |
| Merfolk | **Tide-riders:** Your peoples spread every round from coastal settlements. |
| A group (not a race) | **Bound by belief:** Faith gives 1 Divine Power for every 4 hexes your people live in, not 5. |

**Several peoples (as built):** every people with a town under a god lends that god its race's trait, for as long as it has one. It can be spawned, conquered or won over. Two peoples of one race lend the trait only once.

### States and borders

Chosen peoples exist as tribes or as states, and the web player draws state borders on the map.

- **Tribes:** a people starts as settlements and scattered tribes with no borders.
- **Founding a state:** a god spends an action in one of its settlements to unite every settlement of its within reach (3 hexes, chained) into a state. It needs 3 or more settlements, and a name already in use gets its capital's name added. The state claims the land around each member settlement, gets a capital, and is worth 3 Divine Power.
- **Growth:** new settlements within 2 hexes of a state join it. Order can claim more land with Proclaim the law.
- **Civil war:** the Civil War event splits the largest state in two, and the breakaway half becomes independent. A state needs 4 or more settlements to split.
- **Shared states (as built):** for 1 action, a town in no state joins a pact partner's state within 3 hexes, as a guest. The state still belongs to the god who rules it. Each god with a town in a shared state gains 1 Divine Power. Guests leave when the pact ends, and can still be united into a state of their own.
- **Schism (as built):** at the end of a round, a state with 5 or more of its god's towns, or 4 or more when at least 2 belong to another people than its capital's, may start to quarrel over its god: 1 in 3, twice that with another people, 1 in 4 more when Restless, and half when Fervent. The towns that would leave are those of the other people, or the half farthest from the capital. A temple in one of them prevents or ends the quarrel. With none, the state splits 2 rounds later.
- **Twin gods (as built):** the part that leaves follows a second version of its god: an AI god with the same first two domains, its own Tarot card and a pact with the first god. It can win alone. It takes the leaving people whole if the first god spawned them; otherwise its people is a new branch of the same race. A human's state can schism too, and the human keeps the capital's part. The twin's colour is another shade of its original's, and the end screen names both halves of the split with their Tarot cards. A god has one twin at most, and a twin has none. After that, or with 14 gods in the world, both states keep the same god.
- **Lineages (as built):** every people starts as a base race ("Wood elves" are spawned as Elves), and lineages come only from play. When a state splits in a schism or the Civil War event, and a people has towns on both sides, the people divides over one cause: *belief* (two views of one of the god's domains, such as Lightning Elves and Cloud Elves under Tempest), *domain* (which of the god's two domains comes first) or *land* (Highland, Frost, Shore and so on). The first split of a race names both sides, the second only those who leave, and a race never has more than 3 lineages in the world. A lineage keeps its race's trait and adds one of 8 small ones: Homeland, Fierce, Guarded, Fruitful, Wandering, Unseen, Seeking or Crafting.
- **Choosing a split (as built):** while a state quarrels, its god sees a form in planning: the cause, and the name, trait (1 of 3) and belief of its side. It costs no action, and if it is left alone the game decides as an AI god would: rival domains split by domain, different lands by land, and anything else by belief. A twin names its own side. When both states keep the same god, that god names both. A civil war splits by land where it can. The family tree of the peoples is in the wiki, the export and the end screen, where a twin's Tarot card joins its people's belief.
- **Collapse:** a state that loses its capital breaks back into tribes.
- **Not built yet:** merging two states.
- **Independent states:** settlements with no god stay neutral; gods can conquer them or win them over.

### Mythic heroes and legends (as built)

Legendary mortals can rise and reshape the world. A god spends **2 actions** in a hex where its chosen people live to raise one. A legend raised among tribes, away from any settlement, makes its home in the god's nearest settlement, and a god with no settlement can't raise one. A legend lives for **3 rounds** (5 for Long-lived peoples), acts at the end of each round, and is worth 3 Divine Power.

- **Hero:** fights the nearest evil, monster or would-be god within 3 hexes (d6 + 3, +2 for Light), and wounds an evil even when beaten. With no foe near, trains the walls (+1). When a hero dies at home, they leave a blade behind: an artifact with the Ward effect.
- **Builder:** adds a wall each round and founds a new town next to its home.
- **Prophet:** brings 1 Divine Power each round and wins over up to 2 nearby tribes.
- **Archmage:** each round shields its home from the next harm (like Ward against fate) and reveals hidden wonders, ruins, thrones and evils within 3 hexes to everyone. The first time, it founds a magic school in its home if there is room. When it dies at home, it leaves a staff behind: an artifact with the Beacon effect.
- **Tyrant:** adds +2 to the god's attacks within 3 hexes and conquers a neighbouring settlement each round, but on a 1 in 6 turns on its god (**hubris**), and its home breaks away as an independent realm.
- **Sage (as built):** each round wards its home, reveals hidden things within 3 hexes and brings 1 Divine Power. Rises from libraries; Knowledge AI gods raise sages.
- **Merchant prince (as built):** each round its caravans bring 1 Divine Power, and 1 more while its god holds a pact. Rises from market halls; Commerce AI gods raise them.
- **Explorer (as built):** each round reveals hidden things within 4 hexes, and the first time founds a settlement 3 to 5 hexes away. Rises from harbors; Travel AI gods raise them.
- **Death:** a legend dies with its home if the settlement falls, and otherwise leaves a myth behind.
- **Ascension:** a living legend can carry its god's Ascension rite (section 3).
- **Unbidden legends:** legends also rise from buildings with no god's order (see Mortal agency below). They are worth the same 3 Divine Power and show "rose unbidden" in the hover card and export.
- **Not built yet:** legends arising from events or tarot cards, and a legend ascending to claim a domain for itself.

### Mortal agency (as built)

The peoples the gods make have a life of their own. At the end of every round, after legends, artifacts, evils and unclaimed domains act, each god's peoples may do the following, with no order from their god:

| What happens | When | Effect |
| --- | --- | --- |
| **Raise a building** | Two even chances a round, each in the god's oldest settlement that is 2 or more rounds old and has room (2 buildings at most, 3 in a capital) | Picks a building by weight: 3 for each of the god's domains that favours it, 2 for each of its people's traits that favours it, plus the place (walls favour a castle, a landmark or wonder nearby a temple, ley lines, artifacts, ruins or a rift a school or library, rival towns nearby a war camp, a pact a market hall, the coast a harbor, a tomb or a dead legend nearby a barrow). |
| **A legend rises unbidden** | 6% a round for each settlement with a building and no living legend, up to 30%; one unbidden legend per god at a time | Schools give archmagi, temples prophets, castles builders, war camps heroes (or tyrants, 1 in 3). It lives 3 rounds (Long-lived doesn't stretch unbidden legends). |
| **A cult takes root** | 30% a round, in one of the god's settlements (not a capital, and not within 2 hexes of one of its own temples) that another god's faith has spread to, or that lies within 3 hexes of another god's living prophet or within 4 of an awakened evil | If nobody answers it, after 2 rounds the cult rises: the settlement turns to the god it worships, or breaks away as independent and raises the evil's threat by 1 (if the evil was sealed meanwhile, the cult withers). |
| **A people starts a war** | Two chances a round, each 1 in 12, +1 in 6 with a war camp, +1 in 6 for a War or Chaos god or a Warlike or Berserker people, +1 in 6 if another god attacked it last round | Its nearest settlement (a war camp first) attacks the weakest settlement of another god, or an independent one, within 2 hexes, preferring whoever wronged it. It rolls like a god's attack of strength 1 with all the god's bonuses. A win takes the settlement for its god and counts as a conquest for the War Ambition, but moves no Divine Power. It leaves a grudge either way. Peoples never march on a god their god holds a pact with, and Peace gods' peoples never start wars. |

**Devotion and deeds (as built):** each god has a Devotion score from 0 to 10, starting at 5, shown on the scoreboard. Temples (+1), landmarks (+1), a living prophet (+1 a round), festivals (+1), saints (+2), sealed evils (+1) and answered prayers (+2) raise it. A lost or razed settlement (−1), a broken pact (−1), an ignored prayer (−1) and a risen cult (−2 in all) lower it. Every round, after the deeds above, each god's peoples do 2 deeds of their own, plus 2 for every 5 settlements (up to 6), and 2 more at 8 or more (Fervent). Deeds are picked by weight from the god's domains and its people's traits, and only where they can happen. Troubles are four times likelier at 3 or less (Restless) and a quarter as likely when Fervent. At 0, the god's least-defended settlement that isn't a capital forsakes it and becomes independent, and Devotion steadies at 3.

| Deed | Effect | Likelier for ("Only": no one else does it) |
| --- | --- | --- |
| Raise walls | The least-defended town gains a wall | Forge, Earth, Order, Twilight, Frost, War; Masons, Mountainfolk |
| Migration | A spawned people's tribe settles into a hamlet of its own, or the chosen people found a hamlet 2 to 3 hexes from their towns (at most once every 3 rounds) | Life, Travel, Nature, Moon; Fertile, Hardy |
| A baby boom | The people spread into up to 2 free hexes | Life, Nature, Moon, Blood; Fertile, Tide-riders |
| Pilgrimage | +1 Divine Power, and a wonder within 4 hexes is revealed | Spirit, Light, Travel, Knowledge; Devout |
| Expedition | Reveals hidden things within 3 hexes of a town | Knowledge, Arcana, Travel, Astral, Tempest, Prophecy, Earth; Loremasters, Spellwrights |
| Festival | +1 Divine Power and +1 Devotion | Peace, Life, Commerce, Spirit, Moon, Flame, Frost; Devout |
| A saint | +2 Devotion | Light, Spirit, Grave; Devout, Ancestor-callers |
| Tithes | +1 Divine Power, with a state | Order, Commerce, Time; Lawbound, Founders |
| Spoils | +1 Divine Power, with a war camp or a town taken in the last 2 rounds | War, Darkness, Infernal, Blood, Tempest, Flame; Warlike, Berserkers |
| Intermarriage | Both gods +1 Divine Power; neither people starts a war on the other for 2 rounds | Peace, Life, Commerce, Twilight; Gentlefolk |
| Caravan | +1 Divine Power, with a pact or a market (not while Commerce is unclaimed) | Commerce, Travel, Peace; Merchant clans |
| Petition | An independent settlement within 2 hexes of a town in your state joins you | Order, Peace; Lawbound, Founders |
| Schism (trouble) | A cult of a rival god or an awakened evil takes root (not when Fervent) | Low Devotion |
| Feud (trouble) | One of two towns within 2 hexes loses a wall | Chaos, Blood, War; Berserkers |
| Bandits (trouble) | The least-defended town loses a wall, unless it has a castle | Darkness, Trickery, Chaos |
| Rebellion (trouble) | Only when Restless: a town with fewer than 2 walls breaks free on a 5+ | Low Devotion |
| Hatchery | Hatched beasts guard the least-defended town (+1 wall). | Draconic, Nature, Blood; Dragonblooded |
| Raise a Golem Legion | A town with a magic school or an artifact raises golems to guard it (+2 walls). | Only Forge, Arcana, Earth; Spellwrights, Tinkerers, Smiths |
| Plant a Grove | The people plant a sacred grove: they spread into a free hex beside a town, and +1 Devotion. | Nature, Life, Moon; Wildfolk |
| Rebuild a Ruin | The people resettle explored ruins within 2 hexes of a town: a new hamlet rises there. | Forge, Order, Grave, Death; Masons, Founders |
| Found a Bazaar | A town with no market hall holds a bazaar: +1 Divine Power (not while Commerce is unclaimed). | Commerce, Travel; Merchant clans |
| Tame a Hydra | A monster lair within 2 hexes of a town is tamed: from now on it spares this god's settlements. | Only Nature, Draconic, Chaos; Wildfolk |
| Hire a Flying Corps | Sky riders scout far: hidden wonders, ruins, thrones and evils within 4 hexes of a town are revealed. | Travel, Tempest, War; Stormriders |
| Tomb Expedition | Explorers delve unexplored ruins within 3 hexes of a town and bring home any relic they find. | Grave, Death, Knowledge; Tomb-keepers, Loremasters |
| Moonpool Discovery | A moonpool is found by a town: +1 Devotion, and the town is warded against the next harm. | Moon, Nature, Life |
| Spies Plant a Persona | Spies learn in secret where one hidden wonder, throne or evil lies. | Trickery, Knowledge, Psychic, Darkness; Thieves |
| Hire Adventurers | Adventurers attack a monster lair or planar rift within 3 hexes of a town (d6 + 3 against its defense). | War, Light, Commerce; Sunborn |
| Letter Run | Couriers carry word to an ally: +1 Divine Power (needs a pact). | Travel, Order, Peace; Wayfarers |
| Plea to the Giants | A town in the hills or mountains asks the giants for aid: +2 walls. | Earth, Frost, Forge; Mountainfolk, Giant strength |
| Pilgrim Caravan | Pilgrims visit their god's landmarks: +1 Divine Power and +1 Devotion (needs a landmark). | Spirit, Light, Travel; Devout |
| Dawn Cleansing | A cult in one of its towns is burned away at dawn: the cult ends, and +1 Devotion. | Light, Life, Order |
| Sacrifice a Scion | A legend that rose unbidden is given up: it dies, for +1 Divine Power and +2 Devotion. | Only Blood, Death, Infernal |
| Lunar Tribunal | Judges sit under the moon: +1 Devotion, or +2 on a full moon (even rounds). | Moon, Order; Lawbound |
| Bottle the Summer | The people store summer against the cold: +1 Divine Power, and a town in tundra, taiga or ice gains a wall. | Frost, Flame, Nature; Winterfolk |
| Stage a Schism | Preachers plant a cult of this god in a rival god's town within 3 hexes (not a capital). | Only Trickery, Chaos, Psychic, Spirit |
| Smuggling Run | Smugglers slip goods past the law: +1 Divine Power (needs a coastal or river town). | Trickery, Darkness, Commerce; Seafarers |
| Protection Racket | An independent settlement within 2 hexes pays for protection: +1 Divine Power. | Darkness, Trickery, War |
| Burglary | Burglars steal an artifact from a rival god's town within 2 hexes on a 5+ (d6). Mind-shielded peoples are immune. | Only Trickery, Darkness; Thieves, Stealthy |
| Assassination | Assassins strike a rival god's living legend within 3 hexes: it dies on a 4+ (d6). | Only Darkness, Trickery, Blood, Death |
| Poison the Well | A rival god's town within 2 hexes loses a wall. | Only Death, Darkness, Infernal |
| Sabotage a Shipment | A rival god with a market hall or harbor within 3 hexes loses 1 Divine Power. | Only Trickery, Commerce, Chaos |
| Festival Heist | Thieves rob a rival god's festival within 3 hexes: it loses 1 Divine Power and this god gains 1. | Only Trickery; Thieves |
| Forge Documents | Forged deeds win over an independent settlement within 2 hexes on a 4+ (d6). | Only Trickery, Order, Knowledge |
| Blackmail | A rival god's people within 3 hexes are blackmailed: neither people starts a war on the other for 2 rounds, and that god loses 1 Devotion. | Only Trickery, Darkness, Psychic |
| Hire Mercenaries | The people pay 1 Divine Power for sellswords: a town within 2 hexes of a rival god's gains 2 walls. | War, Commerce; Warlike |
| Spell Theft | Mages steal a rival's spells: an artifact in a rival god's town within 3 hexes falls dormant until next round ends, and this god learns one hidden thing. | Only Arcana, Trickery, Psychic; Spellwrights |
| Giants' Tribute | Giants in the high country pay tribute: +1 Divine Power (needs a town in hills or mountains). | Earth, Frost, Forge; Giant strength |
| Renew a Compact | A pact is sworn again before the people: this god and its ally each gain 1 Devotion. | Order, Peace, Commerce; Lawbound |
| Caravan Escort | Guards ride with a caravan to an ally: its least-defended town gains a wall (needs a pact). | Commerce, War, Travel; Merchant clans |
| Hire a Spellcaster | A hired mage wards a town against the next harm. | Arcana, Knowledge, Prophecy; Spellwrights |
| Hostage Egg | A dragon egg is given as hostage to a rival god's people within 3 hexes: +1 Divine Power, and neither people starts a war on the other for 3 rounds. | Draconic, Blood; Dragonblooded |
| Wedding of Two Houses | Two ruling houses wed with a rival god's people within 3 hexes: both gods gain 1 Devotion, and neither people starts a war on the other for 3 rounds. | Peace, Life, Order; Gentlefolk |
| Mutual Rescue | Its people and a rival god's people within 3 hexes save each other from disaster: a town of each gains a wall. | Peace, Life, Twilight; Gentlefolk |
| Toll Gang (trouble) | A toll gang squeezes the roads: −1 Divine Power. | Darkness, Chaos, Commerce |
| Feud Between Sisters (trouble) | Two ruling sisters quarrel: −1 Devotion, and the capital loses a wall. | Blood, Chaos |
| Cult Resurgence (trouble) | A forgotten faith stirs: its cult takes root in a town within 2 hexes of a ruin (not a capital). Unless answered, the town breaks away. | Death, Grave, Darkness |
| Spore Cult Grove (trouble) | A spore cult grows a fungal grove beside a forest, jungle or swamp town: a monster lair rises there. | Nature, Death |
| Revenants Overrun a Village (trouble) | The dead rise in its least-defended town: it loses a wall, unless a barrow or tomb keeps them at rest. | Death, Grave |
| Ranch Rivalry (trouble) | Two of its towns on grassland or savanna quarrel over grazing: −1 Devotion. | War, Nature |
| Pirates Seize a Lighthouse (trouble) | Pirates take a coastal town's lighthouse: it loses a wall, and −1 Divine Power. | Tempest, Trickery |
| Counter-Intel Purge (trouble) | A hunt for spies turns on its own: −1 Devotion, but every cult in its towns is rooted out. | Order, Darkness, Psychic |

**Buildings:**

| Building | Favoured by | Effect |
| --- | --- | --- |
| Castle ♜ | War, Forge, Order, Twilight, Time, Earth, Frost, Draconic; Masons, Mountainfolk | +2 defense to its settlement. Builders rise from it. |
| Temple ⌂ | Spirit, Light, Life, Death, Prophecy, Peace, Grave, Moon, Astral; Devout, Ancestor-callers | +1 Divine Power (faith). No cult takes root within 2 hexes of it in its god's settlements, but its god's cults spread to rival towns within 3 hexes. Prophets rise from it. |
| Magic School ✧ | Arcana, Knowledge, Psychic, Astral, Draconic; Spellwrights, Loremasters | Making an artifact here costs 1 action less. Archmagi rise from it. |
| War Camp ⚑ | War, Chaos, Darkness, Infernal, Tempest, Blood, Flame; Warlike, Berserkers | +1 to its god's attacks within 2 hexes, and its people are likelier to start wars. Heroes and tyrants rise from it. |
| Library ❦ | Knowledge, Prophecy, Time; Loremasters, Augurs | Every 2 rounds its god learns where one hidden thing lies. Sages rise from it. |
| Market Hall ⚖ | Commerce, Travel, Peace; Merchant clans, Wayfarers | +1 Divine Power, and 1 more while its god holds a pact. Merchant princes rise from it. |
| Harbor ⚓ (coast only) | Tempest, Moon, Travel, Commerce; Seafarers, Tide-riders, Stormriders | Each round its people spread into a free hex beside it. Explorers rise from it. |
| Barrow ☗ | Death, Grave, Blood; Tomb-keepers, Ancestor-callers | Its god's dead legends within 2 hexes are worth 1 more Divine Power, and the walking dead spare it. Heroes rise from it. |

A building stays with its settlement when the settlement changes hands, so a conquered castle defends its new god.

**How gods steer it:** Inspire your people (raise the building you want, where you want it), Answer a cult (stamp out your own, or call a rival's that worships you), Broker a peace or any pact (holds peoples back from war), and temples, landmarks and prophets of your own (which seed cults in rival towns nearby). AI gods stamp out cults in their lands first, call cults that worship them half the time, inspire the building their people lean toward about one round in four, and raise a legend of their primary domain's kind about one round in three when they have none.

**Prayers (as built):** at the end of every round, each god with a settlement gets one prayer from its peoples, picked at random from those that fit (a sign when none does). Answering it with next round's orders (or, for peace or a truce, holding the pact when orders resolve) gives +1 Divine Power and +2 Devotion; ignoring it costs 1 Devotion. The planning screen shows the prayer, marks the order that answers it, and adds it to the order preview. AI gods answer their prayer two times in three.

| Prayer | Comes up when | Answered by |
| --- | --- | --- |
| Walls for a town | An enemy town, evil or lair stands within 2 hexes of a town | Fortify that town |
| A temple | No temple of their own, and a rival god's temple within 3 hexes | Inspire a temple in any settlement |
| Vengeance | A god attacked them this round | Attack a settlement of that god |
| A new home | A town has no free land beside it | Found a settlement within 3 hexes of it |
| Deliverance | A lair, evil, rift or would-be god within 3 hexes | Attack it |
| Peace | Their own war on a god failed this round | Swear a pact with that god in diplomacy |
| A sign | Nothing else troubles them | Raise a landmark or a legend anywhere |
| Cleansing | A cult has taken root in one of their towns | Answer the cult in that town |
| A bridge | A town of theirs stands on a river | Create a landmark within 1 hex of that town |
| Rain | A town of theirs lies in desert | Fortify that town, or shape terrain within 2 hexes of it |
| A king | They hold 3 or more settlements but no state | Found a state |
| A truce | A town of a god they have no pact with stands within 2 hexes of theirs | Swear a pact with that god, or fortify the town that borders it |
| Their dead | One of their legends has died | Create a landmark, or lay the dead to rest, within 2 hexes of where it fell |
| A harvest | This round's event struck within 2 hexes of their towns | Fortify a town within 2 hexes of the event |
| Light | A town of a Darkness, Death or Infernal god stands within 3 hexes of theirs | Attack that town, or create a landmark within 3 hexes of it |

**Where it shows:** every mortal deed is written in the chronicle and the setting export's history, buildings and cults have their own map symbols and map-key rows, the hover card lists a hex's buildings and any cult (with the round it will rise), and the export lists each settlement's buildings, its cult, and which legends rose unbidden, with festering cults among the adventure hooks. AI Player Mode counts buildings, unbidden legends, cults and wars peoples started.

## 6. Artifacts

Artifacts are powerful items tied to a chosen people. Gods can make them, find them or take them, and they carry into the campaign as legendary items.

- **Starting artifact:** each god's signature artifact, built on the god sheet, is enshrined in the god's first settlement.
- **Making an artifact:** 2 actions in one of the god's settlements. Forge, Arcana or Draconic makes it 1 cheaper (once), a Magic School there and the Arcane Well each 1 more, and an unclaimed Forge 1 dearer. It never costs less than 1: a spare discount gives 1 Divine Power instead.
- **One effect each:** every artifact has exactly one effect, picked from the shared effects and those of the maker's domains (section 3). An artifact works only while it sits in a settlement of the god who holds it, and it is worth 2 Divine Power, or 1 past a god's second artifact (a Crown 1 more). An Hourglass gives at most one extra action, however many a god holds.
- **Finding an artifact:** a people that settles on ruins (or explores them with Knowledge) may unearth an ancient artifact with a random shared effect. One in three ancient artifacts was a seal, and taking it wakes an ancient evil.
- **Losing and stealing:** an army that takes the hex captures the artifact, and it serves its new holder. Trickery can steal artifacts without war. While Arcana is unclaimed, from round 2 one artifact of each god may fall dormant for a round (1 in 6). A god's signature artifact whose home is razed is carried to the god's nearest settlement; other artifacts are lost in the ruins.
- **AI gods:** Arcana, Forge and Trickery AI gods treat getting artifacts as a top priority.
- **In the campaign:** artifacts become legendary items and quest hooks. Players whose gods held them know their lore.
- **Relic types (as built):** besides its effect, every artifact has one of 11 types, like a race's trait. The maker picks it (on the god sheet or in the order), or its name gives it away ("the Drowned Bell" is an instrument); a name with no telling word makes a jewel. A type works only for the god holding it. AI gods lean to types that suit their domains.

| Type | Names like | Power |
|---|---|---|
| Weapon | blade, sword, spear, axe, scythe | +1 to attacks on hexes within 1; a hero living with it fights at +2 |
| Armor or shield | shield, aegis, helm, mantle | its settlement gets +1 defense |
| Regalia | crown, scepter, diadem, ring | +1 Divine Power while it sits in a state capital |
| Tome | codex, book, scroll, tablet | every 3 rounds, learn where one hidden thing lies |
| Vessel | chalice, cauldron, urn, grail | its settlement regains a wall each round, up to 2 |
| Instrument | horn, bell, drum, lyre | +1 to clash roll-offs, and +1 to mortal wars started within 2 hexes |
| Staff or wand | staff, wand, rod | its hex is a ley line; an archmage living with it reveals 1 hex further |
| Jewel | gem, pearl, orb, eye, heart | +1 Divine Power, but thieves get +1 to steal it (the default type) |
| Idol | idol, totem, mask, icon | no cult takes root within 2 hexes; a prophet living with it converts 1 more tribe |
| Key | key, seal, sigil, compass | +2 to attacks on rifts, evils, monsters and would-be gods within 3 hexes |
| Mirror | mirror, glass, lantern | every 3 rounds, wards its settlement against the next harm |

- **Cursed relics (as built):** about 1 ancient relic in 4 (from ruins or grave goods) is cursed. Its type power counts twice, but its god loses 1 Devotion each round unless a temple stands in its settlement.
- **Still to decide:** whether a god's artifact count should be capped.

## 7. Ancient evils and other threats

Ancient evils are threats older than the gods that make the gods choose between cooperating and competing.

- **Placement:** world generation places 1 to 3 sealed evils in hidden sites.
- **Triggers (as built):** an evil wakes when a people settles on or next to its site (but never from a god's first settlement), when someone takes an ancient artifact that was its seal, or when "The Seals Weaken" is drawn in the late era.
- **Once awake:** the evil stirs for the rest of the round it wakes, then from the next round has a threat that rises by 1 each round (up to 8). Each round it batters the least-defended settlement within 2 hexes: it knocks down a wall, or razes the settlement if it has none.
- **Fighting it together:** gods who attack the same evil in a round add their attack rolls together, and it doesn't count as a clash. The evil defends with a d6 + 2 + its threat. If the gods win, it is sealed again and every god who fought gains 3 Divine Power. If they lose, the strike still wounds it, lowering its threat by half the attackers' total strength.
- **Free riders:** a god who holds back keeps its actions for its own plans, but the evil may raze its towns next, and only the gods who fought score.
- **Would-be gods:** see Empty thrones in section 3.
- **Monsters and beast lairs:** monster hordes, undead hosts, demon hordes and beast lairs batter settlements until a god drives them out (defense d6 + 2). A lair strikes about every other round (on a 4+ on a d6) at the weakest settlement within 2 hexes, and wild lairs from an unclaimed Nature rise 2 to 3 hexes from a town, not right beside one.
- **Planar rifts (as built):** the Planar Rift event opens a rift that stays open. Each round, on a 4+, something comes through within 2 hexes: a demon horde, a new people's tribes that belong to no god, or a lost relic lying in ruins for the first settlers. While Infernal is unclaimed, a demon horde comes through every round. Any god can attack a rift to close it (defense d6 + 3), and every god in the winning strike gains 3 Divine Power. An Infernal or Arcana god with a settlement next to a rift binds it instead and gains 1 Divine Power a round. Nothing comes through for Arcana; for Infernal, a demon horde comes through on a 4+ and spares that god's settlements.
- **Council of the Gods (not built yet):** a pop-up where every god must agree on a response when an evil wakes (fight it, seal it, appease it or give it territory) and secretly commits actions or power to it.
- **Solo play:** AI gods fight any evil or would-be god within 4 hexes of their lands, and Light and Twilight gods commit twice.

### Lesser powers (as built)

Neutral beings that every god can court. World generation places 1 for every 2 gods, each on a fitting site. Any god with a settlement within 3 hexes can **Court a power** (1 action): +1 favour, up to 5. The god with the most favour, 3 or more, becomes its **patron** and gets 2 Divine Power and the power's boon every round. A rival takes it over only by outbidding the patron. Peace, Spirit and Order AI gods court every round, others now and then, and they favour kinds that suit their domains.

| Kind | Found at | Boon to its patron |
| --- | --- | --- |
| River spirit | A river source or lake shore | The patron's river settlements within 4 hexes get +1 defense |
| Mountain titan | Mountains | The patron's Fortify orders within 3 hexes add 1 more wall |
| Forest court | Deep forest | Each round on a 4+, wins an independent settlement within 3 hexes over to the patron, or else a free tribe |
| Sea king | A coast | Storms spare the patron's settlements; +1 to the patron's attacks on coastal settlements |
| Dragon lord | Beside a volcano, or a cold peak | The patron's settlements within 3 hexes that hold an artifact get +1 defense |
| Trickster spirit | A river crossing | +2 to the patron's clash roll-offs |
| Ancestor host | Beside ruins | The patron's dead legends are worth 1 more Divine Power each |
| Genie court | Desert | Its patron gets +1 to attacks within 3 hexes of it. |
| Moonpool spirit | A river through forest or taiga | Plague and the walking dead never harm its patron's settlements within 3 hexes. |
| Land-mother spirit | Grassland or savanna | Its patron's settlements within 3 hexes spread their people every round. |
| Wandering isle | A coast | Its patron may act on 1 more hex each round. |
| Spirit mound | Hills | Its patron's landmarks within 3 hexes are worth 1 more Divine Power each. |
| Alien colony | Tundra | Each round its patron learns where one hidden wonder, throne or evil lies. |
| Dragon-slayer colossus | Lowland beside mountains | While it has a patron, evils, monsters and beasts within 3 hexes of it can't attack anyone. |
| Trapped primordial | Volcanic land | Its patron gains 1 more Divine Power a round from it. |
| Demigod hero | Where a legend ascended, or the event struck | Each round fights the nearest evil, monster or would-be god within 4 hexes for the patron, like a hero |

- **Demands:** each round a power asks for one thing, shown on its hover card: tribute (any court pays it), a temple within 3 hexes, an artifact held within 3 hexes, an attack on a named god (last round or this one), or peace (no attack on any god last round or this one). A court that meets the demand is worth 2 favour instead of 1. AI gods prefer powers whose demand they meet.
- **Wrath:** a power nobody courts for 3 rounds turns wrathful. It counts as a beast and batters the weakest settlement within 2 hexes on a 4+. Any court calms it.
- **Slaying:** any god may attack a lesser power (defense d6 + 4; gods attacking together add up, with no clash). Each slayer gains 4 Divine Power and the hardest striker takes its heart as a relic (a crown). Every other god with favour loses 1 Devotion, and powers of the same kind drop the slayers' favour to 0.
- **Demigods:** the middle-era event A Demigod Is Born adds a demigod hero with no patron. A legend its god raised that lives out a full span of 3 rounds or more ascends as a demigod on a 12 on a d12 instead of dying, with its god as patron (favour 3). Unbidden legends don't ascend. Any god can also raise 2 demigods itself: one with its people, and one with a lesser power it has courted.
- **Apotheosis victory:** be the patron of 3 lesser powers at once (demigods the god had itself don't count), or the patron of a demigod risen from one of your own legends. Claimed and won like the other early wins. In AI test games it ends about 1 game in 12 at 10 rounds and 1 in 5 at 20.

**Lesser powers bot (built):** in every game, one AI plays every lesser power except demigods, one free move each at the end of a round. A power keeps a goal for 3 rounds, picked by what is possible and what suits its kind:

| Goal | Move |
| --- | --- |
| Reach for godhood | +1 might, or +2 with 3 or more towns within 3 hexes |
| Seek a child | Gives 1 favour to the nearest god within 6 hexes that has no demigod by a lesser power, so that the two can raise one; sets its wrath aside |
| Ward itself | After a god strikes it, +1 defense, up to +2 |

- **Children:** a power gains 2 might when its demigod is born and 3 more when that demigod becomes a god.
- **Rising:** at 10 might a power stands at the edge of godhood. If it still has 10 a round later, it takes an empty throne (one of its own domains if it can) and becomes a full AI god with no pacts and no patron. It waits if no throne is free or the game already has 18 gods.
- **Holding it down:** an attack that fails to slay it costs it 2 might, and a court by its patron costs it 2. AI gods do so from 6 might, and before anything else once a power stands at the edge. They also keep courting a power that favours them and has no patron, to bind it to their service. Until it stands at the edge they spare a power they could still have a child with, and one that serves a pantheon fellow.
- **Test runs:** a power became a god in 2 of 40 games with 4 gods over 10 rounds, and in 7 of 20 endless games with 6 gods. Children between gods and powers more than doubled.

## 8. Solo play and AI gods

AI-controlled gods let the game run with one player. Each AI god plays a strategy set by its two domains.

**Modes:**

- **Solo (built):** one player against 2 to 9 AI gods. The web player settles every roll, so nobody has to be the Arbiter, and there are no timers. A "Let the AI plan for me" button makes quick test runs easy.
- **AI Player Mode (built, a testing tool):** only AI gods play. Pick 3 to 10 gods, type the number of games (1 to 500) and rounds (0 for endless, up to 60), and add a seed if you like. The report shows each domain's win rate and average Divine Power, how many lineages each kind of split made and in which rounds, how often each order and event happened, the legends, artifact effects, wonders, evils, thrones, buildings, cults and peoples' wars, and which orders or events did nothing (repelled attacks, lost clashes, empty ruins and so on). Every game in the table can be watched phase by phase from its seed, or downloaded as a Markdown log, and the whole report downloads as Markdown. Test games are never autosaved, so they don't overwrite a game in progress.
- **Mixed (not built yet):** AI gods fill empty seats in a group game.

**AI god setup (as built):** an AI god gets a name and a random alignment. After the swap it gets a title with a word from each of its two thrones, such as "the Ember-Smith" for Flame and Forge, and claiming a third adds one more ("the Ember-Smith and Warlord"). Titles are clues to the hidden domains. It draws 3 cards and keeps 2 at random, keeps them hidden, and in the swap reaches for a pool card that pairs well with its first domain (or, now and then, any card). It builds its chosen people and artifact from its domains' traits and effects, and takes its favored terrain and race from its primary domain.

**AI turn, each round:**

1. **Threats and prizes first:** claim a known empty throne or settle beside one, fight an evil or would-be god near its lands, and clear a lair beside its towns. From the middle era it sometimes performs an Ascension rite.
2. **Mortal agency:** stamp out cults in its own settlements, sometimes call a cult that worships it, inspire a building, or raise a legend (section 5).
3. **Anti-runaway rule:** if one god clearly leads (at least 4 Divine Power, 3 ahead of second place and half as much again), every other AI god aims an attack at the leader.
4. **Domain plan:** the primary domain picks 2 actions and the secondary domain picks 1, each from that domain's priorities (section 3). A claimed third domain takes the second slot every other round. Before all of this, the first order each round is the unique action of one of its domains, each in turn, if any is worth doing.
5. **Targets:** pick the hex that serves the domain's goal, then the god's favored terrain, then the nearest hex. It avoids settling where an evil or lair would batter the town. It weighs each choice from the map alone, never from orders still secret: it keeps the towns it founds in one round apart, takes 1 off a site for each other god with a town within 3 hexes, leaves an empty throne to a god already beside it or to 2 others who live closer (a godly child keeps going), and attacks a town or lair only with an even chance or better, sending 2 or more attacks on one hex if that is what it takes. It strikes a god who is about to win even at poor odds.
6. **Diplomacy:** the AI's stance toward each god follows from domain pairs: friendly (such as Life and Peace), rival (such as Light and Darkness) or neutral. A 2d6 reaction roll decides whether it accepts a pact. Peace, Order, Commerce, Trickery and Infernal gods offer pacts.
7. **Honesty:** Order and Peace gods keep pacts (unless Order is unclaimed). Trickery and Infernal gods break a pact on a 5+, Chaos gods on a 4+.

### Tarot of the AI gods (as built)

Each AI god is dealt one of the 22 Major Arcana in secret when it fills in its god sheet. No two gods share a card, and no god gets one that repeats its own domains' Ambitions. The card is a second ambition: until the card is fulfilled, the god gives its next order after its domain's action every round to it, before threats, prayers and its domains, and its first two orders in the late era. If it loses ground later, it takes the card up again. A card that needs something out of reach (a rival's artifact, a lesser power, a god that struck first) makes the god settle toward it. The Lovers works in diplomacy instead, by offering pacts to every god that isn't a rival.

Cards score **no Divine Power**, because the human player has none. They stay hidden during the game. The end screen and the Markdown export show each god's card, how far it came and whether it was fulfilled. Long games (15 rounds or more, or endless) ask for half as many again, except for The Lovers, Wheel of Fortune and The Hanged Man.

| Card | Secret ambition | Target |
| --- | --- | --- |
| The Fool | Wander far: hexes between its two farthest settlements | 18 |
| The Magician | Hold artifacts | 4 |
| The High Priestess | Win favour with lesser powers | 2 |
| The Empress | See its peoples raise buildings | 9 |
| The Emperor | Rule states | 2 |
| The Hierophant | Raise landmarks | 5 |
| The Lovers | Hold pacts with other gods | 4 |
| The Chariot | Conquer settlements by attack | 2 |
| Strength | Have walls across its settlements | 10 |
| The Hermit | Hold settlements more than 2 hexes from any other god's | 9 |
| Wheel of Fortune | Claim an empty throne | 1 |
| Justice | Strike back at gods who struck it first | 1 |
| The Hanged Man | Serve its own peoples: Devotion | 10 |
| Death | Hold settlements on or next to ruins | 2 |
| Temperance | Hold settlements in different biomes | 5 |
| The Devil | Steal or capture artifacts | 1 |
| The Tower | Strike other gods' settlements | 3 |
| The Star | Hold wonders | 2 |
| The Moon | Hold settlements on a coast or river | 9 |
| The Sun | Raise legends | 4 |
| Judgement | Bring down evils, monsters, rifts or would-be gods | 2 |
| The World | Hold settlements | 12 |

The targets are first guesses, tuned on AI games of 6 gods and 10 rounds, where bots fulfil about 3 cards in 4.

**Tarot tie-in (idea):** with a round-by-round tarot system, a drawn card could also override the AI's plan for that round.

## 9. Web player: UI, setting export and architecture

The game is browser-only: there is nothing to install, and it plays in any modern browser. The web player is a single page that loads fast, so a group can open it and start playing within minutes.

### What is built

- **Opens from a file:** the page loads one generated script, so it works when opened straight from disk (file://) as well as from a web server.
- **Hot-seat play:** one device passed around the table, with a "pass the device" screen that hides each player's cards and orders. Solo play against AI gods (section 8).
- **Illuminated codex look:** parchment and ink, with the map first and the god, orders and round beside it.
- **Readable map:** territory washes in each god's colour, clear markers for settlements, walls, buildings, cults, artifacts, legends, lairs, evils, thrones, wonders and ruins, a **hover card** that says what is on any hex, and a **map key** of grouped symbol tables with a short meaning for each symbol.
- **Moon phase:** the round header shows whether it is a full moon (even rounds) or a new moon (odd rounds).
- **Domain powers in the UI:** hover a domain card, or open "Your powers" while planning, to read a domain's passive and action. The planning screen shows "Your Ambitions" and a preview of what each order would bring.
- **In-game wiki:** a Wiki button on every screen, mid-game too, opens a searchable guide: how to play, win conditions, actions, domains, races and traits, artifacts, legends, peoples on their own, events, evils and dangers, thrones, wonders and terrain. It is built from the rules tables, so it changes when they do.
- **Accessible:** playable with a keyboard (arrow keys move over the map, Enter selects), announces hexes to screen readers, uses colour-blind-safe god colours (10, one per god) with a letter for each god, and fits a phone screen.
- **Autosave and save files:** the game saves in the browser after every step, so a reload doesn't lose it, and a save file can be loaded on another computer.

**Screens:**

- **Lobby:** the mode (solo, group or AI Player Mode), players (3 to 10) or AI gods (2 to 9), rounds (8, 9, 10 or no limit) and timers.
- **AI Player Mode report:** the test results, with Watch and Log for each game (section 8).
- **Draft:** keep 2, the swap pool, then the god sheet with the people and artifact builders.
- **Map choice:** 3 candidate worlds, with a reroll.
- **Main game:** the map, your god and powers, the round's event, diplomacy, planning and results.
- **End of game:** the outcome and the exports first, then a ranking with one line per god that opens to its domains, followers, legacy and Tarot card. The family tree of the gods, pantheons, the chronicle and the map key start folded. The family tree draws one frame per pantheon and one row per generation, with solid lines to godly children and demigods and dashed lines between twins made by a schism, who stand on the same row. A lesser power that had a child with a god stands beside it in a rounded box, as does a demigod still on its quest. Each god's box also names its Tarot card. A twin has its original's letter in its own shade.
- **Not built yet:** the Council of the Gods pop-up.

### Setting export (as built)

The game's end product is a TTRPG setting a GM can build on. The web player records everything that happens and turns it into a setting:

- **Pantheon:** each god's domains, domain powers, alignment, chosen people and traits, signature artifact, Ambitions, lore and Divine Power, plus the unclaimed domains and their effects.
- **History:** a timeline of every round, in 50-year steps, with its events.
- **Peoples and states:** origins, states and their fates.
- **Places:** cities (with the buildings their peoples raised and any cult festering there), wonders, ruins and landmarks, with what happened at each.
- **Artifacts and legends:** where they are now and the stories behind them.
- **Unfinished business:** living or sealed evils, open rivalries and lost artifacts, as adventure hooks.
- **Formats:** a Markdown setting document, the full game as JSON, and the final map as an SVG image.
- **Not built yet:** a PDF, and map snapshots for each era.

### Technical approach

- **Lightweight first:** plain HTML, CSS and JavaScript with no dependencies and no game engine. It runs entirely in the browser, with no downloads, plugins or accounts.
- **Any browser, any device:** it works in current browsers on desktop, tablet and phone, with a layout that adapts to the screen.
- **Architecture options (to do before networked play):** prepare a short comparison of recommended system architectures for multiplayer, all within the browser-only, nothing-to-install constraint. Cover running everything in the browser versus a small game server, how multiplayer sync and hidden orders work, and where saved games and setting exports live. End it with a recommendation.

## 10. Optional: campaign mode

Campaign mode is optional and isn't part of the core game. After a game ends, the group can play D&D 5e in the world they built, in 1:1 time (one real day equals one game day), while the gods keep acting once a month.

- **Monthly god action:** each month, one god gets one action. It can be anything a Braunstein action could do.
- **Default selection:** a die roll picks the god each month, and the same god can be picked twice in a row. Tie the reason to the lore where possible (for example, an unclaimed Order domain; see section 3).
- **Divine Council (optional):** the players can vote to form a council. If they do, they nominate and vote on which god acts each month. The council could also vote on rule changes, such as extra votes for gods with high-level clerics or paladins in the world.
- **Absent players:** a player who can't attend sends orders for their god or character to the DM.
- **Chosen peoples:** they become the playable races. A character from a god's chosen people could add to that god's chances in the monthly god-action roll or in Divine Council votes.

## 11. Design notes

- **Rules system for the campaign:** 5e is the default because most groups know it. An OSR system fits the Braunstein's roots better but adds new rules all at once.
- **Lore volume:** players may write far more lore than the DM can use. Decide in advance how lore becomes canon.
- **Alignment balance:** with free choice, the pantheon can end up with no good gods. Decide whether to require a mix of alignments.
- **Turtling:** a god who only fortifies stays out of the game. Evils, beasts, storms and the anti-runaway rule push gods to engage, but a cost for pure turtling may still be needed.
- **Arbiter framing:** how the Arbiter describes a wonder or event can tilt what players do. Describe them neutrally.
- **Attendance:** let absent players send written orders for their god or character.
- **Domain choice (settled for now):** draw 3, keep 2, then the swap pool. Alternatives to playtest against it: a snake or pack draft from an open pool, one pick and one draw, or bidding. Domain choice and unclaimed-domain effects work together: a draft lets players decide what the world will lack.
- **Domain list (settled for now):** the 30 domains in section 3. Still to do for each: how it carries into 5e.
- **Tarot system (idea):** use a tarot deck as the game's fate engine:
  - The 22 Major Arcana replace the random-event tables, with one card drawn at the start of each round. A reversed card brings the event's dark side.
  - The four suits map to kinds of action or resource: Wands for creation and war, Cups for followers and diplomacy, Swords for conflict, and Pentacles for building and trade.
  - A short three-card reading at the start of each round gives omens or prophecies the gods can act on.
  - Gods could hold a small hand of tarot cards as divine favor, to play for bonus or extra actions.
- **Playtest notes (the world of seed 378894, 8 rounds, 1 player against 4 AI gods):** the game ran from draft to export. Scores were very close: three gods tied on 20 Divine Power, and Tolvan Who Waits won only because it came first in the list, so the game needs a tiebreaker. Every god claimed a throne, only one god (Brann) sealed an evil, and no legends were raised. Watch whether legends and evils are worth their cost.

## 12. Open questions

- **Endless mode:** whether 120 Divine Power is the right target, whether the late-era deck should escalate in very long games, and whether ending the age in a group game should take a vote instead of one player's click.
- **Ties:** a tiebreaker for equal Divine Power at the end (for example, most settlements, then most thrones).
- **Victory paths:** whether faith, legacy and per-god secret goals become separate ways to win, and their thresholds.
- **Long games:** in 20-round AI games, Life and Order fall behind the other domains, and most gods finish every Ambition step, so Ambitions stop separating them. Options include more steps in long or endless games, or step targets that scale with the number of rounds.
- **Balance:** point values, attack and defense numbers, artifact strength and map size per player count are first guesses to tune in playtests.
- **Wonders:** a longer random-wonders table beyond the 5 starter wonders.
- **Events:** a fuller event table for each era, and what reversed tarot cards would do if the tarot system replaces it.
- **Council of the Gods:** how the vote and secret commitments work in the web player.
- **Networked multiplayer:** the architecture comparison in section 9, plus fog of war and AI gods filling seats in a group game.
- **AI-only test games:** early wins end only a few AI games, and part of each domain's win rate comes from how the AI picks its moves, so balance numbers from AI Player Mode need checking against human playtests.
- **Campaign mode:** how god results turn into 5e rules (cleric domains, divine intervention, artifacts and wonders in play), and how the Divine Council's voting and rule changes work.
- **Hidden claims:** whether secret territory claims that all land on the same area need a rule beyond clashes.
