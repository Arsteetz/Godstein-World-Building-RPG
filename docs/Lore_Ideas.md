# Lore ideas from the Forgotten Realms books

Raw material for later: events, mortal deeds, wonders, peoples, buildings and more, mined from *Adventures in Faerûn*, *Darkhold: Secrets of the Zhent*, *Dungeon of the Mad Mage*, *Storm King's Thunder* and *Heroes of Faerûn*. Nothing here is wired into the game. Each list needs code before it does anything (a new event needs an `applyEvent` case, a new deed a `mortalDeed` case, and so on), so it lives here instead of in `js/data.js`.

Rules used throughout: ideas are paraphrased, written in the game's own terms (Divine Power, walls, Devotion, settlements, artifacts), and **no god's name or title from the books is used**. Where a source had a deity, the idea says "a winter goddess" or "a god of thieves".

Already added to `js/data.js` (pure name lists, no code needed): `LEGEND_NAMES`, `AI_GOD_NAMES` (original names only), `AI_EPITHETS` (original titles only), `ANCIENT_ARTIFACTS` (each ends in a noun that sets its relic type), and `ANCIENT_EVILS` (held at 15, see below).

## More ancient evils (held back)

`ANCIENT_EVILS` stays at 15 because the seeded tests move with its length. These are ready to add whenever the tests are loosened.

the Sleeping Balor (a fiend asleep in a lost dwarf mine) · the Lich Queen (rebuilding her flesh in a bricked-up tomb) · the Death Tyrant (a beholder that dreamed itself undead) · the Elder Brain (a hive-mind under the earth) · the Weeping Eye (an ooze cult around a leaking orb) · the Knot in the Weave (a permanent wound in magic that breeds obsession) · the Lamia Court (rulers of a flying ruin) · the Shadow Parliament (fiends on a city council) · the Silken Stewards (spider-cult egg hosts) · the Beast of the Hunt (a beast cult's avatar) · the Spore Mother (a rot spirit reborn as fungus) · the Seven-Fold Lich (seven shard-liches fused) · the Ghost Giants (a dead empire's dead heirs) · the Shattered Ordning (the curse that makes every giant ambitious) · the Wyrmskull Whispers (dragon spirits steering a throne's holder) · the Phaerimm (burrowing aberrant mages) · the Far Realm Breach (a portal of madness) · the Dracolich of Orogoth.

## World events

Format: name, then the effect on a hex map of settlements, walls, peoples and Divine Power. Early/middle/late is a suggested deck.

| Event | Effect idea | Deck |
|---|---|---|
| The Rusting | A curse turns forest to rust: forest hexes near a ruin become scrap, settlements there lose a wall | middle |
| The Winter That Hid the Sun | A winter power veils the sun: every settlement in the far north loses a wall to frost, farms fail | middle |
| Stars Fall | Meteors scatter starmetal: reveal 2 hexes; a Forge god may make an artifact there for 1 action less | early |
| The Bone Titan Marches | A walking necropolis crosses 1 hex a round toward the nearest town until a god slays it | late |
| Second Fall of an Elf City | A wonder's ward fails: monsters spill out of it for 2 rounds | late |
| The Shaking Plague | A drug-borne tremor sickness: one settlement loses a wall each round until a Life god answers | middle |
| Clone Wars | Copies of a dead wizard wake and hunt each other: two nearby wizard-peoples fight, loser loses a wall | middle |
| Year of High Treachery | Half a council dies at once: one state's capital passes to a rival people | middle |
| The Fall of a Flying City | A floating city crashes: one hex is destroyed and becomes a ruin and wonder | late |
| Genie Court War | Two elemental courts declare war: two peoples within 6 hexes each gain +1 attack and −1 defense for 2 rounds | middle |
| The Hag's Flood | Three hags drown a valley: one low coastal settlement loses a wall each round, spreading 1 hex a round | middle |
| Blood Night | A murder cult culls a city's leader: one legend dies, and the god loses 1 Devotion | middle |
| Tide of Teeth | Sea monsters strike harbors: coastal settlements lose a wall unless a storm or sea power answers | early |
| The Treaty Broken | An old giant-and-small-folk pact fails: giants retake the nearest independent settlement | middle |
| Mythal Failure | A city-wide ward collapses: the largest walled settlement loses 2 walls | late |
| The Giants' Succession | A giant emperor is murdered; his heirs war. Giant peoples gain +1 attack for 3 rounds, lose a wall each | middle |
| The Ordning Shatters | All giant peoples rise in rank at once and attack: every Giants-race people gets +1 attack for 2 rounds | late |
| Dragon Reprisal | Dragons strike giant holds: walls break, treasure scatters (an artifact moves 1 hex) | late |
| The Queen's Murder | A beloved ruler is killed and blame spreads: two pacts break at random | middle |
| The Great Hunt | A beast cult raids ranches: herd-peoples lose a wall; Nature gods may answer | early |
| Speculation Crash | Merchants lose their wealth: each Commerce god loses 1 Divine Power; thieves gain 1 | middle |
| Spellplague | Magic stutters: every artifact is dormant 1 round; archmagi may go mad (a legend dies on a 1) | late |
| Gods Walk as Mortals | The gods are cast down: each god's next round is played with 1 fewer action, and one god may die | late |
| A Dead Faith Rises | A dead god's cult returns to a ruin: a cult appears beside a ruin hex | middle |
| The Black Ash Rain | Volcanoes smother the soil: one settlement near a volcano loses a wall, farms fail | middle |
| Gates Reroute | Magic gates reroute: two distant settlements become neighbors for 2 rounds | middle |
| The Sea Claims Its Tithe | A sea power demands gems: each coastal god pays 1 Divine Power or loses a harbor wall | early |
| Far Realm Breach | A portal of madness opens: nearby peoples lose 1 Divine Power until closed | late |
| The Great Rift | A canyon splits a hex: it becomes a chasm and its settlement is lost | late |
| Meteor Shower of Plenty | New ore hexes appear: +1 Divine Power for the first god to settle each | early |
| Shieldmeet | Every 4 rounds leaders renew treaties: pacts last another 2 rounds, broken ones may be mended | any |

## Wonders and sites

For `WONDERS`, each needs a site rule in `world.js` and a line in `WONDER_TEXT`.

| Site | Idea |
|---|---|
| The Yawning Portal | A wide well that leads down into everything; a hex adjacent to it counts as adjacent to any ruin |
| Skullport | A smugglers' port under a mountain; thieves' trait peoples gain +1 Divine Power here |
| The Invisible Vault | A force-dome treasury; one artifact held here can't be stolen |
| The Chamber of Secrets | An archive of dossiers on everyone; once a round, learn one rival's next order |
| The Endless Stair | A tower whose staircase loops; a hero who climbs it is gone 2 rounds then returns with a relic |
| The Lichwood | A mist-forest where the executed gather; ghosts drain walls near it, witches foretell events |
| An Inverted Tomb | A hidden pyramid with a sleeping lich queen; wake her and she becomes an evil |
| The Well of Dragons | A caldera where dragons go to die; a summoning site that breeds a dragon on a 6 |
| The Shimmering Oasis | A brass genie city in the desert; trade here is worth +1 Divine Power |
| The Surfacing Coral City | A coral city that rises on full moons (even rounds) and sinks on new |
| A Floating Wizard Tower Cluster | Towers drifting over the land; an archmage here sees 2 hexes further |
| A Hidden Elf City | A mythal-ward city; settlements within 2 hexes can't be attacked until the ward fails |
| A Drowned Elf Capital | A city sunk in a lake; a prophet there hears the dead |
| A Moonwell | A sacred spring ringed by standing stones; heals a wall a round for a nature god |
| The Weeping Idol | A statue that eats joy and memory; devotion within 2 hexes falls 1 a round |
| Spirit Mounds | A tribe's ancestor shrine: +1 Divine Power for an Ancestor-callers people, +1 attack for the tribe's god |
| The Eye of the Oracle | A divine oracle behind a mist-portal; ask once: learn all hidden things within 5 hexes |
| A Cloud Castle | A drifting fortress; moves 1 hex a round, any settlement it passes gets −1 output |
| An Iceberg Fortress | A giant ancestral hold in the north sea; frost peoples there get +2 defense |
| A Giant Forge | An adamantine forge never hot enough; artifacts made here are worth +1 Divine Power |
| An Undersea Palace | A storm king's seat under a whirlpool; a sea god holding it ends storms against its coast |
| A Glass Desert | Sand fused into mirrors by a god's sun; the hex hurts sight: no scouting within 2 hexes |
| A Plain of Standing Stones | A plateau that drinks mana; no spells or artifacts work within 1 hex |
| The Smokeholes | Lava vents that keep dragon-haunted grottoes warm; a fire god gets a wall here for free |
| A Singing Mountain | Tunnels that hum; reveals what is hidden in the mountain hexes |
| A City in a Demiplane | A city that returns to the world every few rounds and takes its place on any empty hex |
| A Half-Sunk City | Half a city under the sea: ruins on land, a drowned district below |
| A Floating Garden | Gardens on air currents; +1 harvest in the hex it floats over |
| The Starmetal Hills | Meteor knolls haunted by tribes; artifacts made here count as starmetal |
| An Ancient Throne Room Bazaar | Goblin market in a fallen king's hall; +1 trade, draws raiders |
| The Lost Level | A place cut off from all maps; only a hero who knows the way can reach it |
| The Cradlelands | The forgotten homeland of one people; their god gets +2 Devotion for visiting |
| An Obstacle Course | A trapped gauntlet with a mocking announcer; a hero who beats it earns a relic |

## Mortal deeds

Fits `DEEDS` (family, name, text, domains, traits). Bad deeds are troubles, likelier when Restless.

**Build / Grow**
- *Hatchery* — a temple becomes a nursery; the people gain 1 stack next round. Domains: Nature, Blood.
- *Raise a Golem Legion* — three guards that can't pass wards; +1 wall. Traits: smiths.
- *Plant a Grove* — a magical forest: +1 growth, hides a hex from scouts. Domains: Nature, Life.
- *Rebuild a Ruin* — refugees resettle a ruined settlement: restore it with no walls. Domains: Life, Peace.
- *Found a Bazaar* — +1 trade and Divine Power for Commerce, but draws raiders.
- *Tame a Hydra* — a beast becomes a town guard: +1 wall.
- *Hire a Flying Corps* — tame winged mounts: scouts reveal hexes at range.

**Seek**
- *Tomb Expedition* — adventurers enter a tomb: reveal a relic hex. Traits: loremasters.
- *Moonwell Discovery* — reveal a hex; nature gods gain 1 Divine Power.
- *Spies Plant a Cover Persona* — reveal one adjacent hex. Domains: Trickery, Knowledge.
- *Hire Adventurers* — a noble pays delvers: clear a monster or reveal a hex.
- *Letter Run* — a plea for help reaches a distant god: open a pact.
- *Deliver a Plea to the Giants* — a small folk asks for aid: a giant people becomes neutral for 2 rounds.

**Faith**
- *Pilgrim Caravan to a Priory* — +1 Divine Power for the god, raiders may strike.
- *Dawn Cleansing* — a temple purges undead from a hex. Domains: Light, Life.
- *Sacrifice a Scion* — a priestess gives a child to the god: +2 Divine Power, lose a legend.
- *Hold a Lunar Tribunal* — druids punish a rogue: remove a cult. Domains: Moon, Nature.
- *Bottle the Summer* — a ceremony keeps harvests in winter; ignore one cold-event hex. Domains: Frost, Life.
- *Stage a Schism* — turn a rival's priesthood to your god (a cult rises there).

**Strife**
- *Smuggling Run* — +1 Divine Power, but a wall guard is lost if caught. Domains: Trickery, Commerce.
- *Protection Racket* — take 1 Divine Power from a neighboring god's richest town. Traits: thieves.
- *Burglary* — steal one artifact from a settlement within 3 hexes. Traits: thieves.
- *Assassination* — slay a rival legend. Domains: Darkness, Trickery.
- *Poison the Well* — a rival town loses a wall to plague.
- *Sabotage a Shipment* — a rival's trade route is cut for a round.
- *Stage a Heist at a Festival* — steal a prize and reveal a hex.
- *Forge Documents* — discredit a rival ruler: break one pact.
- *Blackmail* — a rival god skips its next clash roll-off.
- *Hire Mercenaries* — spend 1 Divine Power for +2 attack this round.
- *Spell Theft* — steal one effect of a rival's artifact for a round.
- *Giants' Tribute* — hill giants bring food: +1 growth, but a nearby people loses a wall.

**Bonds**
- *Dalefolk Renew a Compact* — peoples within 3 hexes share a wall for 2 rounds.
- *Caravan Escort* — protect trade: +1 Divine Power; a bad roll loses the convoy.
- *Hire a Spellcaster* — one archmage-level effect for a round.
- *Hostage Egg* — keep a dragon egg to bind a wyrm: the dragon will not attack for 3 rounds.
- *A Wedding of Two Houses* — two peoples marry: pact for 3 rounds.
- *Mutual Rescue* — giants and small folk fight a common foe: both gain +1 Divine Power.

**Troubles**
- *Toll Gang* — bandits dressed as monsters demand coin: lose 1 Divine Power or a wall.
- *Feud Between Sisters* — a house's output halved for 2 rounds.
- *Cult Resurgence* — survivors regroup in a new hex; a cult appears there.
- *Spore Cult Plants a Grove* — an adjacent hex is blighted.
- *Revenants Overrun a Village* — lose a small settlement with no walls.
- *Ranch Rivalry* — a settlement splits in two.
- *Pirates Seize a Lighthouse* — a coastal town loses its harbor wall.
- *Counter-Intel Purge* — all hidden effects on your hexes are revealed.

## Peoples and traits

For `RACES` (needs a `RACE_TRAITS` entry each, or `races.test.mjs` fails) and `PEOPLE_TRAITS`.

**New races to consider:** Duergar, Genasi, Githyanki, Githzerai, Kuo-toa, Yuan-ti, Bullywugs, Kobolds, Myconids, Minotaurs, Beholders, Eladrin, Wood elves, Hobgoblins, Bugbears, Gnolls, Troglodytes, Fire giants, Frost giants, Hill giants, Stone giants, Cloud giants, Storm giants.

| People | Trait idea |
|---|---|
| Duergar | Mine a hill hex dry for +1 Divine Power, then it is depleted; infighting loses a wall on a 1 |
| Genasi | Mediators: end a war between two neighbors once per 3 rounds |
| Githyanki | Astral raiders: +1 attack on settlements; ignore the first wall |
| Githzerai | Monk-sages: +1 defense, ignore the first raid each 3 rounds |
| Kuo-toa | Build idols: +1 Divine Power while an idol-landmark stands |
| Yuan-ti | Mind-control a neighbor's hero for a round |
| Bullywugs | Spread through swamps: +1 growth in swamp |
| Myconids | Spread in blight hexes; harmless unless burned |
| Minotaurs | Maze-masters: a hex adjacent to your settlement can't be entered by enemy orders |
| Beholders | Paranoid tyrants: you see all hexes adjacent to your settlements |
| Mind flayers | Steal one trait from a neighboring people for 3 rounds |
| Hobgoblins | Disciplined warbands: +1 attack, but a legend must lead them |
| Gnolls | Raiders: attacks on independent settlements roll twice |
| Wood elves | Slow growth, strong wards: +1 defense in forest |
| Eladrin | Seasonal buffs: +1 attack in even rounds, +1 defense in odd |
| Fire giants | Smiths of adamantine: artifacts cost 1 action less; −1 on anything touching ice |
| Frost giants | Raiders by sea: +1 attack against coastal settlements |
| Cloud giants | Sky lords: a cloud-castle moves 1 hex a round and can't be attacked |
| Storm giants | Sea kings: coastal settlements +2 defense, storms never harm them |
| Hill giants | Gluttons: strip a hex of harvest for +1 Divine Power |
| Stone giants | Dreamers: ignore diplomacy; walls +1 on hills and mountains |
| Bedine-style desert nomads | +1 move on dry hexes; reveal oases |
| Reghed-style steppe tribes | Move freely in cold hexes |
| Lantan-style gnome inventors | Gunpowder: attacks +1 when walls are present |
| Skymages | Strike from the air with no retaliation (needs a flying mount) |
| Hathran-style witch-seers | Guard monoliths: each landmark is worth +1 Divine Power |
| Sea-reaver Norlanders | +1 attack by sea; fatalist: no Devotion loss from defeat |
| Shapeshifting wererats | Hidden settlements: attacks on them roll −2 |

## Factions and orders (for peoples' own movements)

Harpers (spies who protect the weak), Zhentarim (mercenary network with travel stations), Lords' Alliance (a compact of city-states), Emerald Enclave (nature guardians), Order of the Gauntlet (holy knights), Red Wizards (a mage cabal with enclaves), Cult of the Dragon (undead-dragon doomsayers), Flaming Fist (mercenary city army), Purple Dragon Knights (royal knights with dragon partners), Eternal Order Knights (undead hunters), Everwatch Knights (guardians of a god of watchfulness), Fire Knives (assassins), Shadow Thieves, Xanathar Guild (beholder crime empire), Arcane Brotherhood, Kraken Society (sea-cult assassins), Dales Council, Night Masks (masked vampire guild), Black Cloaks (founding wizard cabal), Umberwatch (internal spy-police), Iron Ninth (wall guards), Gray Feathers (scout archers), We Six (a doomed adventuring band).

## Buildings

For `BUILDINGS` (needs code). Ideas: Harper Hideout (+1 intel, reveal a hex), Zhentarim Travel Station (roads cost 1 less), Red Wizard Enclave (+1 trade, an artifact a round), Wind-up Workshop (+1 construction speed), Moonwell Shrine (heals a wall a round), Scrimshaw Hall (+1 trade), Sea-Tower Fortress (+3 defense, coastal only), Shadow Bazaar (steal a secret per round), Vent Camp (+1 Divine Power over a rift), Priory of Dawn (cleanses a hex of undead), Flood-Cauldron Cavern (a hag's trap that floods a hex), Hatchery (spawns a stack), Idol Workshop (builds a landmark), Creche (raises a hero), Rune Vault (holds one artifact safe), Tollhouse (+1 Divine Power per route), Throne Room (a state capital holds 1 more building), Prison Citadel (holds a captured legend), Phylactery Vault (undead can't be slain).

## Lesser powers (neutral beings gods can court)

Ideas for `LESSER_POWERS`: the Genie Courts (four: fire, water, earth, wind; each boon matches its element), a Moonwell Spirit (heals), a mother-of-the-land spirit (no temples, only moonwells), a Wandering Isle of the fey, a Spirit Mound host (ancestor shrine), a Beholder Tyrant, an Elder Brain, a Mind Flayer Colony, a Dragon-Slayer Colossus (slays dragons within 4 hexes), a Primordial (a trapped elemental titan under a city: boon is +1 wall on fire or earth, but frees it if the city falls), a Storm King's Court (storms spare its patron), a Ghost Host of a dead giant empire.

## Prayers

For `PRAYERS` (needs code). Ideas: *Cleanse* (a plague or undead nearby: answer by Life or Light action), *A bridge* (a river blocks them: answer by creating a landmark), *Rain* (drought: answer with a Tempest or Nature action), *A king* (no state: answer by founding one), *Truce* (a war with a neighbor drags on: answer with a pact), *Their dead* (a tomb is desecrated: answer by raising a landmark), *Harvest* (a famine: answer by fertile growth), *Light* (a long night: answer by a Light or Flame action).

## Calendar and festivals

Months: Hammer, Alturiak, Ches, Tarsakh, Mirtul, Kythorn, Flamerule, Eleasis, Eleint, Marpenoth, Uktar, Nightal. Festivals: Midwinter, Greengrass, Midsummer, Shieldmeet (every 4 years, renew treaties), Highharvestide, Feast of the Moon (honor the dead), Feast of the Stags (a hunt), Wild Ride, Grand Revel, Song of Dawn. A round could name its season, and a festival could trigger the Festival deed.

## Mechanic seeds worth borrowing

- **Rune deck** (from the Mad Mage): draw a card with a boon and a bane, applied to one people.
- **Secrets deck**: rumors reveal facts about hidden things.
- **Renown track** (from Darkhold): a faction's rank rises with success, each rank adding a bonus.
- **Contested job**: three successes before three failures.
- **Dossier chance**: the higher a legend's level, the likelier an enemy has a dossier on it.
- **Mythic encounter**: a boss with a second form (a spirit takeover).
- **Circle magic**: many casters join one spell, a joint ritual.
- **Mythal zones**: a region where one magic rule holds (no teleporting, no scrying).
- **Warp effects table**: mutations from a cursed relic.
- **Giant ordning**: a strict social ladder that a god may shatter, making every giant restless.
- **Hand of the Mad Mage**: roll what a mad ruler wants this round (clean house, destroy a lich, strike fear, take a city, find an apprentice).
- **Regional effect tied to a ruler**: it ends when the ruler dies.
- **Servant debt trap**: wages minus inflated prices leaves workers in debt, so growth comes with unrest.
- **Redeeming characteristic**: an evil legend rolls a soft spot (a child, an elder, animals).
