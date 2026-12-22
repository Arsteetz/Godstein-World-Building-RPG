// Draft rules content from the Godstein Product Definition. Tune freely.

export const DOMAINS = ['Arcana', 'Chaos', 'Commerce', 'Darkness', 'Death', 'Forge', 'Infernal', 'Knowledge', 'Life', 'Light',
  'Nature', 'Order', 'Peace', 'Prophecy', 'Spirit', 'Tempest', 'Time', 'Trickery', 'Twilight', 'War',
  'Astral', 'Blood', 'Draconic', 'Earth', 'Flame', 'Frost', 'Grave', 'Moon', 'Psychic', 'Travel'];

// Symbol and one-line portfolio for each domain card in the draft.
export const DOMAIN_INFO = {
  Arcana: ['✦', 'Magic, ley lines and spellcraft'], Chaos: ['✺', 'Change, upheaval and wild luck'], Commerce: ['⚖', 'Trade, coin and roads'],
  Darkness: ['☾', 'Night, shadow and hidden things'], Death: ['☠', 'The dead and what lies beyond'], Forge: ['⚒', 'Craft, metal and artifacts'],
  Infernal: ['♆', 'Fire below, pacts and demons'], Knowledge: ['❦', 'Lore, secrets and discovery'], Life: ['❀', 'Birth, growth and healing'],
  Light: ['☀', 'Sun, truth and revelation'], Nature: ['❧', 'Wild lands, beasts and the shape of the world'], Order: ['⚜', 'Law, oaths and pacts'],
  Peace: ['☮', 'Harmony, treaties and rest'], Prophecy: ['◉', 'Omens, fate and foresight'], Spirit: ['❖', 'Souls, ancestors and dreams'],
  Tempest: ['☈', 'Storms, seas and sky'], Time: ['⧗', 'Ages, mountains and memory'], Trickery: ['♠', 'Lies, luck and disguise'],
  Twilight: ['◐', 'Dusk, thresholds and balance'], War: ['⚔', 'Conquest, armies and glory'],
  Astral: ['✧', 'Stars, the planes and the void between'], Blood: ['❥', 'Kinship, sacrifice and vengeance'], Draconic: ['⚶', 'Dragons, hoards and dragonfire'],
  Earth: ['▲', 'Stone, caverns and the deep earth'], Flame: ['♨', 'Fire, wildfire and renewal'], Frost: ['❄', 'Ice, winter and endurance'],
  Grave: ['⚱', 'Tombs, burial and the restful dead'], Moon: ['❍', 'Tides, phases and madness'], Psychic: ['◈', 'Minds, dreams and domination'],
  Travel: ['⇶', 'Roads, journeys and far places'],
};

export const NATURAL_DOMAINS = ['Light', 'Darkness', 'Time', 'Tempest', 'Nature', 'Twilight', 'Frost', 'Flame'];

// Every domain no god holds changes the world (PD section 3: absence). Effects live in game.js.
export const UNCLAIMED_EFFECTS = {
  Order: 'No law binds the gods: even gods sworn to keep pacts may break them (on a 6).',
  Chaos: 'The world is rigid: taking new territory costs 1 extra action.',
  Life: 'Peoples grow slowly: spawning a people costs 1 extra action.',
  Death: 'The dead don\'t rest: undead events are added to the event deck.',
  Light: 'The world lies in shadow: settlements of Darkness, Death and Infernal gods get +1 defense.',
  Darkness: 'There is nowhere to hide: every settlement uncovers wonders, ruins and thrones within 1 hex.',
  Nature: 'Terrain is wild: a beast lair appears in the wilds each round, and beasts batter settlements within 2 hexes.',
  Time: 'The world\'s age is unknown: the age runs 0 to 2 rounds longer than chosen (rolled at the start).',
  Knowledge: 'Secrets stay buried: prophets fall silent.',
  Commerce: 'There is no trade: pacts and markets earn no Divine Power.',
  Forge: 'Crafting is hard: making an artifact costs 1 extra action.',
  Arcana: 'Magic is wild: from round 2, each artifact has a 1 in 6 chance to fall dormant each round (at most one per god).',
  Peace: 'Every other round (even rounds) starts with a border clash: two gods\' nearest settlements skirmish, and the loser loses a wall (or 1 Divine Power to the winner, if it has none).',
  War: 'Conflicts drag on: attacks need 2 actions to take a hex.',
  Infernal: 'The pit is unguarded: every planar rift spews a demon horde beside it each round.',
  Spirit: 'Souls wander without a shepherd: landmarks earn no Divine Power.',
  Twilight: 'No one guards the weak: each round, dusk raiders strike the least-defended settlement.',
  Prophecy: 'Fate runs unchecked: each round has a 1 in 3 chance of a second event.',
  Tempest: 'Storms rage unbidden: each round a storm batters a coastal settlement.',
  Trickery: 'No lies are told: every god\'s domains are known to all.',
  Astral: 'The planes drift unwatched: planar rifts can tear open in every era, and more often.',
  Blood: 'Bloodlines run thin: peoples spread from a settlement only 1 round in 4, not 1 in 2.',
  Draconic: 'Dragons sleep unbound: from round 3, a wild dragon may lair (on a 6) beside the settlement holding the most artifacts.',
  Earth: 'The earth is restless: earthquakes can strike in every era, and each one knocks a wall from settlements within 1 hex.',
  Flame: 'Wildfires burn untamed: each round a forest, taiga or jungle hex beside a settlement burns to grassland, and that settlement loses a wall.',
  Frost: 'Winters never end: settling tundra or taiga costs 1 extra action.',
  Grave: 'The dead lie unburied: a legend that has died is worth 1 Divine Power, not 3.',
  Moon: 'The moon has no keeper: on full moons (even rounds), werebeasts make a lair in a forest near a settlement.',
  Psychic: 'Minds run wild: each round, a living legend may go mad (1 in 6) and is lost.',
  Travel: 'The roads are lost: after your first settlement, you can settle only within 4 hexes of your own.',
};

// What each held domain does in play (PD section 3): a passive, plus one unique action (its key in ACTIONS). Effects live in game.js.
export const DOMAIN_POWERS = {
  Arcana: { passive: 'Artifacts cost you 1 action less. Your settlements on ley lines get +1 defense and are worth 1 more Divine Power. A rift next to your settlement is bound to you: nothing comes through, and it gives you 1 Divine Power a round.', action: 'ley' },
  Chaos: { passive: 'Wild luck: your attacks roll a d10 instead of a d6. +1 Divine Power for every 2 different biomes your settlements stand in.', action: 'upheaval' },
  Commerce: { passive: '+1 Divine Power for every 6 of your settlements on a coast or river.', action: 'market' },
  Darkness: { passive: 'Attacks on your settlements roll −1. +2 Divine Power for each settlement you take from another god, by any means.', action: 'corrupt' },
  Death: { passive: '+1 to attacks on unwalled settlements. +1 Divine Power whenever a settlement within 3 hexes of yours is razed or taken from another god.', action: 'raise' },
  Forge: { passive: 'Artifacts cost you 1 action less. Fortifying on hills, mountains or volcanic land adds 2 walls.', action: 'hall' },
  Infernal: { passive: '+1 Divine Power for each of your settlements on volcanic land or within 2 hexes of a volcano, chasm or rift. A rift next to your settlement serves you: it gives you 1 Divine Power a round, and on a 4+ a demon horde comes through that spares your settlements.', action: 'bargain' },
  Knowledge: { passive: 'Your settlements uncover wonders, ruins and thrones within 1 hex, or 2 while Darkness is unclaimed.', action: 'lore' },
  Life: { passive: 'Your peoples spread every round, and plague never razes your settlements.', action: 'bloom' },
  Light: { passive: '+2 to attacks on evils, monsters, rifts, would-be gods and gods of Darkness, Death or Infernal. +1 Divine Power for each evil, monster, rift or would-be god you help bring down.', action: 'dawn' },
  Nature: { passive: 'You pick the world. Your settlements in forest, taiga, jungle and swamp get +1 defense; settling jungle costs no extra. +1 Divine Power for every 7 hexes of forest, taiga, jungle or swamp your peoples live in.', action: 'beasts' },
  Order: { passive: 'Each of your states is worth 4 more Divine Power (the halves of a split state count as one).', action: 'law' },
  Peace: { passive: 'Your settlements get +1 defense for each pact you hold (up to +2).', action: 'broker' },
  Prophecy: { passive: 'You learn what next round\'s event is and where it strikes. +1 Divine Power each time it strikes another god\'s settlement.', action: 'ward' },
  Spirit: { passive: '+1 Divine Power for every 2 landmarks you raise.', action: 'convert' },
  Tempest: { passive: 'Your coastal settlements get +1 defense, and your attacks on coastal settlements +1. +1 Divine Power for every 3 of your coastal settlements.', action: 'storm' },
  Time: { passive: 'Unspent actions are saved for later rounds (up to 3 saved).', action: 'erode' },
  Trickery: { passive: '+2 on clash roll-offs. +3 Divine Power for each artifact you steal or capture.', action: 'steal' },
  Twilight: { passive: 'Your settlements with no walls still get +1 defense. +1 Divine Power for each of your settlements within 2 hexes of another god\'s, and +1 each time one of your settlements holds against an attack, and for each evil, monster, rift or would-be god you help bring down.', action: 'sanctuary' },
  War: { passive: '+1 to all your attacks. +1 Divine Power for every 2 settlements you conquer.', action: 'warhost' },
  Astral: { passive: 'Your attacks always count as coming from next door (+1), however far they reach. Each of your settlements on a fallen star is worth 4 more Divine Power.', action: 'starfall' },
  Blood: { passive: 'Blood feud: +2 to your attacks on gods who attacked you in the last 2 rounds, and +3 Divine Power when you take a settlement from one.', action: 'bloodrite' },
  Draconic: { passive: 'Dragon\'s hoard: artifacts cost you 1 action less, each is worth 2 Divine Power however many you hold, and your settlements holding one get +1 defense.', action: 'dragonfire' },
  Earth: { passive: 'You may settle mountains. +1 Divine Power for every 3 of your settlements on hills or mountains.', action: 'upthrust' },
  Flame: { passive: '+1 Divine Power for every 3 woodland hexes you burn. +1 to your attacks on settlements with walls. When you conquer a settlement, every settlement next to it that isn\'t yours loses a wall.', action: 'wildfire' },
  Frost: { passive: 'Your settlements in tundra, taiga or ice get +1 defense, and settling ice costs no extra. +1 Divine Power for every 3 of your settlements in tundra, taiga or ice.', action: 'glacier' },
  Grave: { passive: 'When one of your legends dies, it is laid in a tomb where it lived. Each of your tombs is worth 2 more Divine Power. The walking dead never harm your settlements on or next to a tomb.', action: 'inter' },
  Moon: { passive: 'Full moon (even rounds): +2 to your attacks. New moon (odd rounds): your peoples spread from every settlement.', action: 'madden' },
  Psychic: { passive: 'At the end of each round, you draw 1 Divine Power from the leading god if they lead you by 8 or more.', action: 'dream' },
  Travel: { passive: 'You may act in 4 hexes a round, not 3. On even rounds, your first Fortify costs no action.', action: 'waystation' },
};

// Chosen-people builder: pick 2 traits from the shared ones and those of your domains. Effects live in game.js.
export const PEOPLE_TRAITS = {
  seafarers: { name: 'Seafarers', text: 'Coastal settlements get +1 defense.' },
  hardy: { name: 'Hardy', text: 'Settling desert or jungle costs no extra action.' },
  warlike: { name: 'Warlike', text: '+1 to all your attacks.' },
  masons: { name: 'Masons', text: 'New settlements start with 1 wall.' },
  fertile: { name: 'Fertile', text: 'Your people spread every round, or into 2 hexes if something else already makes them.' },
  devout: { name: 'Devout', text: '+1 Divine Power for every 4 settlements.' },
  mountainfolk: { name: 'Mountainfolk', text: 'Can settle mountains; +1 defense on hills and mountains.' },
  stealthy: { name: 'Stealthy', text: 'Attacks on your settlements roll −1.' },
  spellwrights: { name: 'Spellwrights', domain: 'Arcana', text: 'Settlements on a ley line are worth +1 Divine Power.' },
  shapechangers: { name: 'Shapechangers', domain: 'Chaos', text: 'Settle any land, mountains too, at the base cost.' },
  merchants: { name: 'Merchant clans', domain: 'Commerce', text: '+1 Divine Power for each pact you hold.' },
  underfolk: { name: 'Underfolk', domain: 'Darkness', text: 'Attacks on settlements in hills, mountains or next to a chasm roll −2.' },
  deathless: { name: 'Deathless', domain: 'Death', text: 'Plague, evils and beasts batter your settlements but never raze them.' },
  smiths: { name: 'Smiths', domain: 'Forge', text: 'When a settlement of yours falls, its artifacts are carried to your nearest other settlement, not captured or lost.' },
  hellborn: { name: 'Hellborn', domain: 'Infernal', text: '+1 defense in desert and volcanic land; eruptions don\'t harm you.' },
  loremasters: { name: 'Loremasters', domain: 'Knowledge', text: '+1 Divine Power for each hidden wonder or throne your settlements uncover.' },
  healers: { name: 'Healers', domain: 'Life', text: 'Plague and the walking dead never harm your settlements.' },
  sunborn: { name: 'Sunborn', domain: 'Light', text: 'Evils, monsters and beasts never harm your settlements.' },
  wildfolk: { name: 'Wildfolk', domain: 'Nature', text: 'Founding a settlement in forest, taiga, jungle or swamp also settles your people in every free woodland hex next to it.' },
  lawbound: { name: 'Lawbound', domain: 'Order', text: 'Each of your states is worth 2 more Divine Power.' },
  gentle: { name: 'Gentlefolk', domain: 'Peace', text: 'Founding a settlement within 2 hexes of an independent one wins it over.' },
  augurs: { name: 'Augurs', domain: 'Prophecy', text: 'When an event strikes one of your own settlements, you gain 2 Divine Power.' },
  ancestral: { name: 'Ancestor-callers', domain: 'Spirit', text: 'Each of your landmarks is worth +1 Divine Power.' },
  stormriders: { name: 'Stormriders', domain: 'Tempest', text: 'Once a round, attacking another god\'s coastal settlement gives 1 Divine Power, win or lose.' },
  longlived: { name: 'Long-lived', domain: 'Time', text: 'Your legends live 2 rounds longer.' },
  thieves: { name: 'Thieves', domain: 'Trickery', text: 'Attacking a settlement that holds an artifact steals one, even if the attack fails.' },
  wardens: { name: 'Wardens', domain: 'Twilight', text: 'An attack you repel never knocks down a wall.' },
  berserkers: { name: 'Berserkers', domain: 'War', text: '+2 to all your attacks, but −1 defense.' },
  starsworn: { name: 'Starsworn', domain: 'Astral', text: '+3 to attacks on planar rifts and would-be gods.' },
  kinfolk: { name: 'Close kin', domain: 'Blood', text: 'Your settlements next to another of yours get +1 defense.' },
  dragonblooded: { name: 'Dragonblooded', domain: 'Draconic', text: 'Breathing fire costs you 1 action, not 2.' },
  delvers: { name: 'Delvers', domain: 'Earth', text: 'Your settlements on hills or mountains can join in a state from up to 5 hexes apart, not 3.' },
  firebrands: { name: 'Firebrands', domain: 'Flame', text: 'When you attack a settlement, win or lose, one woodland hex next to it burns to grassland.' },
  winterfolk: { name: 'Winterfolk', domain: 'Frost', text: '+1 defense in tundra, taiga, ice, hills and mountains; storms don\'t harm you.' },
  tombkeepers: { name: 'Tomb-keepers', domain: 'Grave', text: 'Your settlements on or next to a tomb get +1 defense, and the walking dead never harm them.' },
  werefolk: { name: 'Werefolk', domain: 'Moon', text: 'When you conquer a settlement on a full moon (even rounds), the tribes next to it become your people.' },
  telepaths: { name: 'Mind-shielded', domain: 'Psychic', text: 'Corruption, dark bargains, theft, moon-madness and dream invasion never work on your settlements.' },
  wayfarers: { name: 'Wayfarers', domain: 'Travel', text: 'Founding a settlement 3 or more hexes from your others gives 1 Divine Power.' },
};
export const PEOPLE_TRAIT_COUNT = 2;

// Every race brings one trait of its own, on top of the 2 picked ones. They share PEOPLE_TRAITS' keys so trait() and the texts find them.
export const RACE_TRAITS = {
  founders: { name: 'Founders', race: 'Humans', text: 'A state needs only 2 of your settlements, not 3.' },
  elvish: { name: 'Long memory', race: 'Elves', text: 'Your legends live 1 round longer.' },
  stonecunning: { name: 'Stonecunning', race: 'Dwarves', text: 'Fortifying on hills or mountains adds 1 more wall.' },
  lucky: { name: 'Lucky', race: 'Halflings', text: 'Your attack rolls of 1 are rolled again.' },
  tinkerers: { name: 'Tinkerers', race: 'Gnomes', text: 'Your artifacts never fall dormant to wild magic.' },
  relentless: { name: 'Relentless', race: 'Orcs', text: '+1 to your attacks on walled settlements, and a repelled attack still knocks down 2 walls, not 1.' },
  raiders: { name: 'Raiders', race: 'Goblins', text: '+1 to attacks on independent settlements.' },
  hellish: { name: 'Hellish resistance', race: 'Tieflings', text: 'Eruptions and wildfires don\'t harm your settlements.' },
  celestial: { name: 'Celestial', race: 'Aasimar', text: '+1 to attacks on evils, monsters, rifts and would-be gods.' },
  breath: { name: 'Breath weapon', race: 'Dragonborn', text: '+1 to attacks on settlements with no walls.' },
  leafspeech: { name: 'Speech of beast and leaf', race: 'Firbolgs', text: 'Beast lairs never batter your settlements.' },
  mimics: { name: 'Mimicry', race: 'Kenku', text: '+1 on clash roll-offs.' },
  seaborn: { name: 'Sea guardians', race: 'Tritons', text: 'Your coastal settlements get +1 defense, and storms never harm your settlements.' },
  feycharm: { name: 'Fey charm', race: 'Satyrs', text: 'Each round, an independent settlement within 2 hexes of one of yours may join you (5+).' },
  swampborn: { name: 'Swamp-born', race: 'Lizardfolk', text: '+1 defense in swamp and jungle.' },
  powerful: { name: 'Powerful build', race: 'Goliaths', text: 'Your walled settlements get +1 defense.' },
  underdark: { name: 'Underdark', race: 'Drow', old: true, text: 'Your settlements in hills or mountains get +1 defense, or +2 on or next to a chasm.' },
  raven: { name: 'The Raven\'s due', race: 'Shadar-kai', text: '+1 Divine Power each time one of your settlements is razed or taken from you.' },
  titans: { name: 'Giant strength', race: 'Giants', text: '+1 to attacks of strength 2 or more (stacked attacks or a warhost).' },
  tideriders: { name: 'Tide-riders', race: 'Merfolk', text: 'Your peoples spread every round from coastal settlements.' },
  devoted: { name: 'Bound by belief', race: 'A group (not a race)', text: 'Faith gives 1 Divine Power for every 4 hexes your people live in, not 5.' },
};
// Lineages: when a state splits and a people stands on both sides, each side becomes a lineage of its race with one small trait on top of the race's.
// A race can hold `max` lineages in the whole world (2 splits).
export const LINEAGE = { max: 3, name: 40, belief: 200 };
export const LINEAGE_TRAITS = {
  homeland: { name: 'Homeland', text: 'Their settlements on the kind of land that shaped them get +1 defense.' },
  fierce: { name: 'Fierce', text: 'While you hold a settlement of theirs, your first attack each round gets +1.' },
  guarded: { name: 'Guarded', text: 'Their settlements with a temple get +1 defense.' },
  fruitful: { name: 'Fruitful', text: 'Every 3 rounds, each of their settlements spreads into one more free hex.' },
  wandering: { name: 'Wandering', text: 'While you hold a settlement of theirs, founding one 4 or more hexes from your others gives 1 Divine Power.' },
  unseen: { name: 'Unseen', text: 'The first attack on one of their settlements each round rolls −1.' },
  seeking: { name: 'Seeking', text: 'Every 4 rounds, a god who holds a settlement of theirs learns where one hidden thing lies.' },
  crafting: { name: 'Crafting', text: 'Making an artifact in one of their settlements gives 1 Divine Power.' },
};
export const ALL_TRAITS = { ...PEOPLE_TRAITS, ...RACE_TRAITS, ...LINEAGE_TRAITS };
// Two views of each domain, as [word, the trait that suits it]. A split over belief sets them against each other; a split over domains uses the first word of each.
export const DOMAIN_VIEWS = {
  Arcana: [['Rune', 'seeking'], ['Wildspell', 'fierce']], Astral: [['Star', 'wandering'], ['Void', 'unseen']], Blood: [['Crimson', 'fierce'], ['Oath', 'guarded']],
  Chaos: [['Wild', 'fierce'], ['Shifting', 'unseen']], Commerce: [['Gold', 'crafting'], ['Caravan', 'wandering']], Darkness: [['Shadow', 'unseen'], ['Deep', 'homeland']],
  Death: [['Pale', 'unseen'], ['Bone', 'crafting']], Draconic: [['Scale', 'fierce'], ['Hoard', 'crafting']], Earth: [['Stone', 'homeland'], ['Crystal', 'crafting']],
  Flame: [['Flame', 'fierce'], ['Ash', 'homeland']], Forge: [['Iron', 'crafting'], ['Bronze', 'fierce']], Frost: [['Frost', 'homeland'], ['Snow', 'unseen']],
  Grave: [['Barrow', 'guarded'], ['Mourning', 'seeking']], Infernal: [['Brimstone', 'fierce'], ['Pact', 'crafting']], Knowledge: [['Scroll', 'seeking'], ['Secret', 'unseen']],
  Life: [['Bloom', 'fruitful'], ['Harvest', 'homeland']], Light: [['Sun', 'guarded'], ['Dawn', 'seeking']], Moon: [['Silver', 'crafting'], ['Tide', 'fruitful']],
  Nature: [['Wood', 'homeland'], ['Thorn', 'fierce']], Order: [['Law', 'guarded'], ['Crown', 'crafting']], Peace: [['Hearth', 'guarded'], ['Dove', 'fruitful']],
  Prophecy: [['Omen', 'seeking'], ['Fate', 'guarded']], Psychic: [['Mind', 'seeking'], ['Dream', 'unseen']], Spirit: [['Ancestor', 'guarded'], ['Totem', 'homeland']],
  Tempest: [['Lightning', 'fierce'], ['Cloud', 'wandering']], Time: [['Elder', 'guarded'], ['Hourglass', 'seeking']], Travel: [['Road', 'wandering'], ['Wind', 'unseen']],
  Trickery: [['Mask', 'unseen'], ['Mist', 'seeking']], Twilight: [['Dusk', 'unseen'], ['Lantern', 'guarded']], War: [['Blade', 'fierce'], ['Banner', 'guarded']],
};
// The kinds of land that shape a people: word -> [what it is called in their story, the trait that suits it].
export const LANDS = {
  Highland: ['the high places', 'homeland'], Lowland: ['the open lowlands', 'fruitful'], Wood: ['the woods', 'unseen'], Jungle: ['the jungle', 'fierce'], Marsh: ['the marshes', 'unseen'],
  Sand: ['the desert', 'wandering'], Frost: ['the cold', 'homeland'], Ash: ['the ash lands', 'fierce'], Shore: ['the sea', 'wandering'], Deep: ['the deep places', 'crafting'],
};
// The race trait for a race as typed, e.g. 'Wood elves' finds the Elves trait. null if none fits.
export const raceTrait = (race) => {
  const r = String(race || '').toLowerCase();
  return Object.keys(RACE_TRAITS).find((k) => [r, `${r}s`].includes(RACE_TRAITS[k].race.toLowerCase()))
    || Object.keys(RACE_TRAITS).find((k) => RACE_TRAITS[k].race !== 'A group (not a race)' && r.includes(RACE_TRAITS[k].race.toLowerCase())) || null;
};
// The base race a typed race belongs to: 'Wood elves' are Elves. Anything unknown stays as typed.
export const baseRace = (race) => (/^drow$/i.test(race) ? 'Elves' : RACE_TRAITS[raceTrait(race)]?.race || race);
export const RACES = ['Humans', 'Elves', 'Dwarves', 'Halflings', 'Gnomes', 'Orcs', 'Goblins', 'Tieflings', 'Aasimar', 'Dragonborn', 'Firbolgs',
  'Kenku', 'Tritons', 'Satyrs', 'Lizardfolk', 'Goliaths', 'Shadar-kai', 'Giants', 'Merfolk', 'A group (not a race)'];

// Artifact builder: one effect per artifact (PD section 6), shared or from the maker's domains. Effects live in game.js.
export const ARTIFACT_EFFECTS = {
  ward: { name: 'Ward', text: 'Its settlement gets +2 defense.' },
  banner: { name: 'Banner', text: '+1 to your attacks within 2 hexes of it.' },
  crown: { name: 'Crown', text: 'Worth 1 more Divine Power (3 in all).' },
  beacon: { name: 'Beacon', text: 'Each round, reveals hidden wonders, ruins and thrones within 3 hexes.' },
  harvest: { name: 'Harvest', text: 'Each round your people spread into a free hex next to it.' },
  orb: { name: 'Orb of the ley', domain: 'Arcana', text: 'Its hex and the hexes around it become ley lines; your settlements on ley lines are worth +1 Divine Power.' },
  dice: { name: 'Fate dice', domain: 'Chaos', text: 'Your attacks roll twice and keep the better roll.' },
  scales: { name: 'Golden scales', domain: 'Commerce', text: '+1 Divine Power for each open road, trail or sea lane that ends at its settlement (up to 3).' },
  veil: { name: 'Veil of night', domain: 'Darkness', text: 'Attacks on your settlements within 2 hexes roll −2.' },
  bonebanner: { name: 'Bone banner', domain: 'Death', text: 'Each round, raises a ruin within 3 hexes into a settlement of yours.' },
  anvil: { name: 'Anvil', domain: 'Forge', text: 'Its settlement gains a wall every round (up to 5).' },
  brand: { name: 'Pact-brand', domain: 'Infernal', text: 'Each round, an unwalled settlement of another god next to it may turn to you (5+).' },
  codex: { name: 'Codex', domain: 'Knowledge', text: 'Each round, you learn where one hidden wonder, throne or evil lies.' },
  seed: { name: 'World-seed', domain: 'Life', text: 'Each round your people spread into two free hexes near it.' },
  sunblade: { name: 'Sunblade', domain: 'Light', text: '+3 to your attacks on evils, monsters and would-be gods.' },
  heartwood: { name: 'Heartwood', domain: 'Nature', text: 'Your settlements in forest, taiga, jungle and swamp get +1 defense.' },
  lawcode: { name: 'Code of law', domain: 'Order', text: 'Each of your states is worth 1 more Divine Power.' },
  olive: { name: 'Olive crown', domain: 'Peace', text: 'Each round, an independent settlement within 3 hexes may join you (4+).' },
  oracle: { name: 'Oracle stone', domain: 'Prophecy', text: 'Events don\'t harm your settlements within 2 hexes of it.' },
  totem: { name: 'Spirit totem', domain: 'Spirit', text: 'Each round, a tribe of another people within 2 hexes turns to you.' },
  horn: { name: 'Storm horn', domain: 'Tempest', text: 'Each round, a coastal settlement of another god within 3 hexes loses a wall.' },
  hourglass: { name: 'Hourglass', domain: 'Time', text: '+1 action each round (one extra action at most, however many you hold).' },
  mask: { name: 'Thief\'s mask', domain: 'Trickery', text: 'Each round, may steal an artifact from another god\'s settlement within 2 hexes (5+).' },
  lantern: { name: 'Dusk lantern', domain: 'Twilight', text: 'Your settlements within 2 hexes get +1 defense.' },
  warbanner: { name: 'War banner', domain: 'War', text: '+2 to your attacks within 3 hexes of it.' },
  planarkey: { name: 'Planar key', domain: 'Astral', text: 'A planar rift within 3 hexes of it is bound to you: nothing comes through, and it gives you 1 Divine Power a round.' },
  chalice: { name: 'Blood chalice', domain: 'Blood', text: 'Each round, on a 4+, sacrifices a tribe of yours next to it for 1 Divine Power.' },
  egg: { name: 'Dragon egg', domain: 'Draconic', text: 'It hatches 3 rounds after it is made, and the dragon guards its settlement: +3 defense.' },
  heartstone: { name: 'Heartstone', domain: 'Earth', text: 'Your settlements within 2 hexes of it are never razed: they keep standing with no walls.' },
  phoenix: { name: 'Phoenix feather', domain: 'Flame', text: 'If its settlement would be razed, it rises from the ashes instead (with no walls), and the feather burns away.' },
  winterheart: { name: 'Heart of winter', domain: 'Frost', text: 'Each round, turns a land hex within 2 of it to tundra (forest to taiga).' },
  urn: { name: 'Funeral urn', domain: 'Grave', text: 'Your tombs within 3 hexes of it are worth 1 more Divine Power.' },
  moonstone: { name: 'Moonstone', domain: 'Moon', text: 'On new moons (odd rounds), its settlement can\'t be taken.' },
  crystal: { name: 'Mind crystal', domain: 'Psychic', text: 'Each round, on a 4+, draws 1 Divine Power from another god with a settlement within 2 hexes of it.' },
  compass: { name: 'Wayfinder\'s compass', domain: 'Travel', text: 'You may act in 1 more hex each round.' },
};

// Relic types (PD section 6): every artifact is some kind of object, and each kind has a small power of its own on top of its one effect,
// the way each race brings its racial trait. nouns let a name like "the Blade of Dusk" find its type. Effects live in game.js.
export const RELIC_TYPES = {
  weapon: { name: 'Weapon', nouns: ['blade', 'sword', 'spear', 'axe', 'bow', 'hammer', 'scythe', 'lance', 'dagger'], text: '+1 to your attacks on hexes within 1 of it. A hero living with it fights at +2.' },
  armor: { name: 'Armor or shield', nouns: ['shield', 'aegis', 'helm', 'mail', 'mantle', 'armor', 'armour', 'cloak'], text: 'Its settlement gets +1 defense.' },
  regalia: { name: 'Regalia', nouns: ['crown', 'scepter', 'sceptre', 'diadem', 'circlet', 'throne', 'ring'], text: '+1 Divine Power while it sits in a state capital.' },
  tome: { name: 'Tome', nouns: ['codex', 'book', 'tome', 'scroll', 'tablet', 'grimoire'], text: 'Every 3 rounds, you learn where one hidden thing lies.' },
  vessel: { name: 'Vessel', nouns: ['chalice', 'cauldron', 'urn', 'cup', 'grail', 'bowl', 'flask'], text: 'Its settlement regains a wall each round, up to 2.' },
  instrument: { name: 'Instrument', nouns: ['horn', 'bell', 'drum', 'lyre', 'harp', 'flute', 'pipes'], text: '+1 to your clash roll-offs, and +1 to wars your peoples start from within 2 hexes of it.' },
  staff: { name: 'Staff or wand', nouns: ['staff', 'wand', 'rod'], text: 'Its hex is a ley line. An archmage living with it reveals 1 hex further.' },
  jewel: { name: 'Jewel', nouns: ['gem', 'jewel', 'lens', 'pearl', 'stone', 'eye', 'heart', 'orb', 'egg', 'feather'], text: '+1 Divine Power, but thieves get +1 to steal it.' },
  idol: { name: 'Idol', nouns: ['idol', 'totem', 'effigy', 'icon', 'mask', 'figure'], text: 'No cult takes root within 2 hexes of it in your settlements. A prophet living with it converts 1 more tribe.' },
  key: { name: 'Key', nouns: ['key', 'seal', 'sigil', 'compass'], text: '+2 to your attacks on rifts, evils, monsters and would-be gods within 3 hexes of it.' },
  mirror: { name: 'Mirror', nouns: ['mirror', 'glass', 'lantern', 'hourglass'], text: 'Every 3 rounds, it wards its settlement against the next harm, like Ward against fate.' },
};
// The type a name points to ("the Drowned Bell" is an instrument); a jewel when no word fits.
export const relicType = (name) => {
  const words = String(name || '').toLowerCase().split(/[^a-z]+/);
  return Object.keys(RELIC_TYPES).find((k) => RELIC_TYPES[k].nouns.some((n) => words.includes(n))) || 'jewel';
};
export const CURSE_TEXT = 'Cursed: its type power counts twice, but its god loses 1 Devotion each round unless a temple stands in its settlement.';
export const CURSE_CHANCE = 4; // one ancient relic in this many is cursed

// Prayers: each round a god's peoples ask for one thing, picked at random from what fits what is happening to them
// (a sign when nothing else does). game.js makes the ask and checks the orders that answer it.
export const PRAYER = { power: 1, devotion: 2, ignored: -1 };
export const PRAYERS = {
  walls: { name: 'Walls for a town', when: 'An enemy town, evil or lair stands within 2 hexes', answer: 'Fortify that town' },
  temple: { name: 'A temple', when: 'They have no temple, and a rival god\'s temple stands within 3 hexes', answer: 'Inspire a temple in any of your settlements' },
  vengeance: { name: 'Vengeance', when: 'A god attacked them this round', answer: 'Attack a settlement of that god' },
  home: { name: 'A new home', when: 'A town has no free land beside it', answer: 'Found a settlement within 3 hexes of it' },
  deliverance: { name: 'Deliverance', when: 'A lair, evil, rift or would-be god lies within 3 hexes', answer: 'Attack it' },
  peace: { name: 'Peace', when: 'Their own war on a god failed this round', answer: 'Swear a pact with that god' },
  sign: { name: 'A sign', when: 'Nothing else troubles them', answer: 'Raise a landmark or a legend anywhere' },
  cleanse: { name: 'Cleansing', when: 'A cult has taken root in one of their towns', answer: 'Answer the cult in that town' },
  bridge: { name: 'A bridge', when: 'A town of theirs stands on a river', answer: 'Create a landmark within 1 hex of that town' },
  rain: { name: 'Rain', when: 'A town of theirs lies in desert', answer: 'Fortify that town, or shape terrain within 2 hexes of it' },
  king: { name: 'A king', when: 'They hold 3 or more settlements but no state', answer: 'Found a state' },
  truce: { name: 'A truce', when: 'A town of a god they have no pact with stands within 2 hexes of theirs', answer: 'Swear a pact with that god, or fortify the town that borders it' },
  dead: { name: 'Their dead', when: 'One of their legends has died', answer: 'Create a landmark, or lay the dead to rest, within 2 hexes of where it fell' },
  harvest: { name: 'A harvest', when: 'This round\'s event struck within 2 hexes of their towns', answer: 'Fortify a town within 2 hexes of the event' },
  light: { name: 'Light', when: 'A town of a Darkness, Death or Infernal god stands within 3 hexes of theirs', answer: 'Attack that town, or create a landmark within 3 hexes of it' },
};

// Lesser powers (PD section 7): neutral beings that every god can court. 1 for every 2 gods; the patron (most favour, 3+) gets the boon.
export const POWER_FAVOR = { max: 5, patron: 3, power: 2, demand: 2, neglect: 3, defense: 4, slay: 4, apotheosis: 3, ascend: 12 };
// What a power asks of its suitors each round. Meeting it makes a court worth POWER_FAVOR.demand favour instead of 1 (game.js demandMet).
export const POWER_DEMANDS = {
  tribute: { name: 'Tribute', text: 'Any court pays it.' },
  temple: { name: 'A temple nearby', text: 'The suitor holds a temple within 3 hexes of the power.' },
  artifact: { name: 'An artifact shown', text: 'The suitor holds an artifact in a settlement within 3 hexes of the power.' },
  foe: { name: 'A foe attacked', text: 'The suitor attacked the named god\'s lands last round or this one.' },
  peace: { name: 'Peace', text: 'The suitor attacked no god last round or this one.' },
};
export const LESSER_POWERS = {
  river: { name: 'River spirit', title: 'the River Mother', site: 'A river source or lake shore', domains: ['Moon', 'Life', 'Nature'],
    boon: 'Its patron\'s river settlements within 4 hexes get +1 defense.' },
  titan: { name: 'Mountain titan', title: 'the Old Titan', site: 'Mountains', domains: ['Earth', 'Forge', 'Frost'],
    boon: 'Its patron\'s Fortify orders within 3 hexes add 1 more wall.' },
  fey: { name: 'Forest court', title: 'the Court of Thorns', site: 'Deep forest', domains: ['Nature', 'Trickery', 'Twilight'],
    boon: 'Each round, on a 4+, it wins an independent settlement within 3 hexes over to its patron, or else a free tribe there.' },
  sea: { name: 'Sea king', title: 'the Sea King', site: 'A coast', domains: ['Tempest', 'Travel', 'Commerce'],
    boon: 'Storms spare its patron\'s settlements, and its patron gets +1 to attacks on coastal settlements.' },
  dragon: { name: 'Dragon lord', title: 'the Ember Wyrm', site: 'Beside a volcano, or a peak', domains: ['Draconic', 'Flame', 'Arcana'],
    boon: 'Its patron\'s settlements within 3 hexes that hold an artifact get +1 defense.' },
  trickster: { name: 'Trickster spirit', title: 'the Crossroads Trickster', site: 'A river crossing', domains: ['Trickery', 'Chaos', 'Psychic'],
    boon: 'Its patron gets +2 on clash roll-offs.' },
  ancestors: { name: 'Ancestor host', title: 'the Ancestor Host', site: 'Beside ruins', domains: ['Grave', 'Death', 'Spirit'],
    boon: 'Its patron\'s dead legends are worth 1 more Divine Power each.' },
  genie: { name: 'Genie court', title: 'the Court of Winds', titles: ['the Court of Winds', 'the Court of Embers', 'the Court of Stone', 'the Court of Tides'], site: 'Desert',
    domains: ['Flame', 'Tempest', 'Earth'], boon: 'Its patron gets +1 to attacks within 3 hexes of it.' },
  moonpool: { name: 'Moonpool spirit', title: 'the Moonpool', site: 'A river through forest or taiga', domains: ['Moon', 'Life', 'Nature'],
    boon: 'Plague and the walking dead never harm its patron\'s settlements within 3 hexes.' },
  mother: { name: 'Land-mother spirit', title: 'the Mother of the Land', site: 'Grassland or savanna', domains: ['Life', 'Nature', 'Earth'],
    boon: 'Its patron\'s settlements within 3 hexes spread their people every round.' },
  isle: { name: 'Wandering isle', title: 'the Wandering Isle', site: 'A coast', domains: ['Nature', 'Trickery', 'Travel'],
    boon: 'Its patron may act on 1 more hex each round.' },
  mound: { name: 'Spirit mound', title: 'the Spirit Mound', site: 'Hills', domains: ['Spirit', 'Grave', 'Death'],
    boon: 'Its patron\'s landmarks within 3 hexes are worth 1 more Divine Power each.' },
  hive: { name: 'Alien colony', title: 'the Hive from Beyond', site: 'Tundra', domains: ['Astral', 'Psychic', 'Knowledge'],
    boon: 'Each round its patron learns where one hidden wonder, throne or evil lies.' },
  colossus: { name: 'Dragon-slayer colossus', title: 'the Wyrmbane Colossus', site: 'Lowland beside mountains', domains: ['Forge', 'War', 'Light'],
    boon: 'Evils, monsters and beasts within 3 hexes of it can\'t attack anyone.' },
  primordial: { name: 'Trapped primordial', title: 'the Chained Primordial', site: 'Volcanic land', domains: ['Flame', 'Earth', 'Chaos'],
    boon: 'Its patron gains 1 more Divine Power a round from it.' },
  // Never placed at world generation: born by event, or ascended from a legend (game.js).
  demigod: { name: 'Demigod hero', title: 'the demigod', site: 'Where a legend ascended, or the event A Demigod Is Born struck', domains: ['Light', 'War', 'Spirit'],
    boon: 'Each round it fights the nearest evil, monster or would-be god within 4 hexes for its patron, like a hero.' },
};

// Ways to win. Every path but Divine Power is an early win: claimed at the end of one round, won if it still holds at
// the end of the next (game.js claimPaths).
export const VICTORIES = {
  hegemony: { name: 'Hegemony', suits: 'War, Darkness, Travel', claim: 'it holds 30% of all settlements, or its states cover a quarter of the land',
    text: 'Hold 30% of all settlements in the world, independents included (at least 6, and a bigger share with fewer than 5 gods: 1.5 divided by the number of gods), or a quarter of the land in your states.',
    win: 'holds Hegemony for a full round: the world bends to one god!' },
  concord: { name: 'Concord', suits: 'Order, Peace, Commerce', claim: 'it rules 2 states, is bound by pacts to half the gods (one of them outside its pantheon), and no god has attacked it in 3 rounds',
    text: 'Rule 2 states (the halves of a split state count as one), hold pacts with at least half the other gods (at least one of them outside your pantheon), and suffer no attack on your lands by a god for 3 rounds.',
    win: 'keeps the Concord for a full round: the gods choose its law and its peace!' },
  faith: { name: 'Faith', suits: 'Life, Spirit, Nature, Moon', claim: 'its peoples live on 15% of the land, it holds 3 temples, and its Devotion is 8 or more',
    text: 'Have your peoples (settlements and tribes) on 15% of the land, hold 3 temples, and keep Devotion at 8 or more.',
    win: 'keeps the Faith for a full round: the peoples of the world sing one god\'s name!' },
  wonders: { name: 'Wonders of the world', suits: 'Knowledge, Arcana, Travel', claim: 'it holds 4 wonders at once',
    text: 'Hold 4 wonders at once (a settlement on or next to each).',
    win: 'holds 4 wonders for a full round: the marvels of the world are its own!' },
  apotheosis: { name: 'Apotheosis', suits: 'Spirit, Light, Grave, Draconic', claim: 'it is patron of 3 lesser powers (its own children aside), or of a demigod risen from its own legend',
    text: 'Be the patron of 3 lesser powers at once, not counting demigods you had yourself, or the patron of a demigod that ascended from one of your own legends.',
    win: 'holds Apotheosis for a full round: the lesser powers kneel, and its name is sung among the gods\' own!' },
  legend: { name: 'Divine Power', suits: 'Everyone', claim: 'it has reached the Divine Power that ends an endless age',
    text: 'In an endless age, reach the Divine Power target and keep it for a round. In a game with a set length, the most Divine Power after the last round wins.',
    win: 'holds the Divine Power target for a full round and becomes the god above all gods!' },
  dominion: { name: 'Dominion', suits: 'Pantheons', claim: 'its gods together hold enough of the world\'s settlements to rule it',
    text: 'For a pantheon that has stood 3 rounds, with at least one full god outside it: its gods and their children together hold half of all settlements, or 10 points more than its full gods\' even share if that is higher (at most 85%). Three gods of six need 60%. The whole pantheon wins together.',
    win: 'holds Dominion for a full round, and its gods win together' },
};

// Pantheons: 3 or more gods bound by pacts. share: how far past its members' even share of the settlements a pantheon must reach to win.
// Its parents' Divine Power: `child` for a godly child, `grown` for a full god (or a risen demigod), and `kin` more for each after the first.
// A godly child acts with fewer actions and can't win until it claims a throne. It senses hidden thrones within `sense` hexes of its towns, and 1 hex further each round it lives.
// Schisms: a state of `size` towns, or of `mixed` towns with 2 or more of another people, may start to quarrel at the end of a round (`chance`, twice that
// if mixed, `restless` more if Restless, half if Fervent). It splits `rounds` later unless a temple stands in one of the towns that would leave.
export const SCHISM = { size: 5, mixed: 4, chance: 1 / 3, restless: 1 / 4, rounds: 2 };
export const PANTHEON = { min: 3, children: 3, actions: 2, sense: 4, stand: 3, settlements: 0.5, share: 0.1, cap: 0.85, child: 3, grown: 5, kin: 2 };
// The quest a demigod walks the map for: `walk` hexes a round to a site at least `far` away, then a trial a round (d6, `need` or more) until it
// passes or fails `lives` times. Its patron's court that round adds `aid`; a lesser power as its other parent adds `blood`.
export const QUEST = { walk: 3, far: 5, need: 5, aid: 2, blood: 1, lives: 2 };
export const QUESTS = {
  labour: { name: 'The Labour', text: 'slay a monster, evil, rift or would-be god', trial: 'It fights when it comes within 4 hexes, and can try again until it wins.' },
  descent: { name: 'The Descent', text: 'go down among the dead, in ruins or a chasm', sites: ['ruins', 'chasm'] },
  fire: { name: 'The Theft of Fire', text: 'steal fire from a volcano or hot springs', sites: ['volcano', 'springs'] },
  champion: { name: 'The Contest', text: 'best the champion of another god\'s town' },
  shore: { name: 'The Far Shore', text: 'reach a far coast and answer what waits there' },
};
export const PANTHEON_NAMES = ['the Elder Court', 'the Dawn Host', 'the Ember Throne', 'the Storm House', 'the Silver Table', 'the Deep Council', 'the First Flame',
  'the Star Assembly', 'the Nine Gates', 'the High Hall', 'the Ashen Circle', 'the Golden Bough'];

// Choices for a god's domains: shared entries plus those of the given domains.
export const choicesFor = (table, domains) => Object.keys(table).filter((k) => !table[k].domain || domains.includes(table[k].domain));

export const ALIGNMENTS = ['Lawful Good', 'Neutral Good', 'Chaotic Good', 'Lawful Neutral', 'True Neutral', 'Chaotic Neutral',
  'Lawful Evil', 'Neutral Evil', 'Chaotic Evil'];

// Magic: The Gathering land types, as on the god sheet.

// Okabe-Ito palette: stays distinct for colour-blind players. Each god also gets a letter on the map.
export const GOD_COLORS = ['#E69F00', '#56B4E9', '#CC79A7', '#F0E442', '#D55E00', '#FFFFFF', '#009E73', '#BBCC33', '#B79FDD', '#A6761D',
  '#FFB3A1', '#7FE0D0', '#8C9EFF', '#D9C7A3', '#7AE64A', '#E8508F', '#3FD0E0', '#B84DFF']; // the last 8 only ever go to godly children, demigods and risen powers
// The colour of each god's twin, in the same order: near its original's, but clearly another shade, and light enough for the dark letter on it.
export const TWIN_COLORS = ['#FFD483', '#2F8FE8', '#FCAAF2', '#C4B400', '#FF8067', '#C9D3E6', '#25C986', '#809D00', '#997DA3', '#C99A6F',
  '#D67B74', '#6FAC9F', '#7080E8', '#FEF2C7', '#A6FFA0', '#FF9CB8', '#A8F2FF', '#D98CFF'];

export const BIOMES = {
  deep: { name: 'Deep ocean', color: '#5f8aa6', terrain: 'island', defense: 0, water: true },
  coast: { name: 'Coastal sea', color: '#8fb3c8', terrain: 'island', defense: 0, water: true },
  seaice: { name: 'Sea ice', color: '#dce8ee', terrain: 'island', defense: 0, water: true },
  lake: { name: 'Lake', color: '#3f9fa8', terrain: 'island', defense: 0, water: true },
  ice: { name: 'Ice cap', color: '#f7fafc', terrain: 'mountain', defense: 1, note: 'Polar ice: settling costs 1 extra action; +1 defense' },
  tundra: { name: 'Tundra', color: '#ece6d4', terrain: 'mountain', defense: 1, note: 'Slow growth; +1 defense' },
  taiga: { name: 'Taiga', color: '#7f9a6e', terrain: 'forest', defense: 1, note: '+1 defense; Nature bonus' },
  forest: { name: 'Temperate forest', color: '#6b9150', terrain: 'forest', defense: 1, note: '+1 defense; Nature bonus' },
  grassland: { name: 'Grassland', color: '#cdca86', terrain: 'plains', defense: 0, note: 'Peoples grow faster; easy to settle' },
  savanna: { name: 'Savanna', color: '#ddc67c', terrain: 'plains', defense: 0, note: 'Peoples grow faster; easy to settle' },
  desert: { name: 'Desert', color: '#ebdaac', terrain: 'plains', defense: 0, note: 'Settling costs 1 extra action unless on a river' },
  jungle: { name: 'Jungle', color: '#4f7a42', terrain: 'forest', defense: 1, note: '+1 defense; settling costs 1 extra action' },
  swamp: { name: 'Swamp', color: '#919072', terrain: 'swamp', defense: 1, note: 'Hard to attack; slow growth' },
  wastes: { name: 'Wastes', color: '#a9a197', terrain: 'plains', defense: 0, note: 'Blighted by an event: settling costs 1 extra action. Shape the terrain to heal it' },
  volcanic: { name: 'Volcanic land', color: '#8c5c4b', terrain: 'mountain', defense: 2, note: 'Infernal and Forge bonus; eruptions' },
};

// World test goals (js/worldtest.js). Share of the land each biome should cover on an average world, in percent (low, high).
// First guesses loosely after Earth, tuned for play: tune them along with the generator.
export const BIOME_GOALS = { ice: [1, 10], tundra: [5, 12], taiga: [8, 16], forest: [10, 18], grassland: [10, 18], savanna: [8, 16], desert: [8, 16], jungle: [8, 16], swamp: [2, 7], volcanic: [0, 1] };
// Biomes that look wrong side by side with no mountain between them.
export const BIOME_CLASHES = { desert: ['jungle', 'swamp', 'forest', 'taiga', 'ice'], jungle: ['tundra', 'taiga', 'ice'], savanna: ['tundra', 'taiga', 'ice'], swamp: ['ice'] };
// Highest acceptable world test scores. stripes: 1 is no stripes, 2 is biomes changing twice as often north to south as west to east.
export const WORLD_GOALS = { stripes: 1.5, clashes: 1, lone: 5 };

export const RELIEF = {
  lowland: { name: 'Lowland', defense: 0 },
  hills: { name: 'Hills', defense: 1 },
  mountains: { name: 'Mountains', defense: 2 },
};

export const WONDERS = ['Weather Stone', 'Fountain of Youth', 'Healing Gardens', 'Dream Grove', 'Arcane Well',
  'World Tree', 'Mountain at the Center of the World', 'River of the Dead', 'Bridge of Judgment', 'Hidden Kingdom',
  'Navel of the World', 'Hall of the Fallen', 'Fields of the Blessed', 'Well of Wisdom',
  'Garden of Golden Fruit', 'Drowned City', 'Palace Under the Sea', 'City of Gold', 'Lake of the Moon\'s Birth',
  'Gate of the Rising Sun', 'Ring of Standing Stones', 'Halls of the Hollow Earth', 'Mill of Plenty',
  'Isle of Apples', 'Gate of the Underworld', 'Land Beyond the North Wind', 'Oracle\'s Cleft', 'Forge Beneath the Mountain',
  'Labyrinth', 'Cauldron of Rebirth', 'Isle of the Immortals', 'Paradise of Rain', 'Place of Emergence'];
// A map gets this many wonders, plus 1 for every 2 gods, drawn from WONDERS. Each stands on its own kind of site (world.js).
export const WONDER_BASE = 5;
// Ambitions: each domain's goal in 3 steps. A god scores AMBITION_POWER for every step it reaches, and keeps a step once reached.
// steps are the counts to reach; the game measures each one (game.js, AMBITION_MEASURE).
export const AMBITION_POWER = 3;
export const AMBITIONS = {
  Arcana: { name: 'Hoard of wonders', text: 'Hold artifacts', steps: [1, 2, 4] },
  Chaos: { name: 'Many lands', text: 'Hold settlements in different biomes', steps: [2, 3, 4] },
  Commerce: { name: 'Ports and rivers', text: 'Hold settlements on a coast or river', steps: [6, 10, 14] },
  Darkness: { name: 'Shadow\'s reach', text: 'Take settlements from other gods, by any means', steps: [1, 2, 3] },
  Death: { name: 'City of the dead', text: 'Hold settlements on or next to ruins', steps: [1, 2, 4] },
  Forge: { name: 'Walls of stone', text: 'Have walls across your settlements', steps: [4, 8, 12] },
  Infernal: { name: 'Fire below', text: 'Hold settlements on volcanic land or within 2 hexes of a volcano, chasm or rift', steps: [1, 2, 3] },
  Knowledge: { name: 'Keeper of secrets', text: 'Learn secrets or discover wonders', steps: [1, 3, 6] },
  Life: { name: 'Fill the world', text: 'Have hexes where your peoples live', steps: [25, 45, 70] },
  Light: { name: 'Drive back the dark', text: 'Bring down evils, monsters, rifts or would-be gods', steps: [1, 2, 4] },
  Nature: { name: 'Wild places', text: 'Have forest, taiga, jungle or swamp hexes where your peoples live', steps: [10, 20, 30] },
  Order: { name: 'Rule of law', text: 'Hold settlements inside your states', steps: [3, 6, 10] },
  Peace: { name: 'Web of peace', text: 'Hold pacts with other gods', steps: [2, 3, 4] },
  Prophecy: { name: 'Fate foretold', text: 'Foresee events that strike other gods', steps: [3, 6, 9] },
  Spirit: { name: 'Sacred places', text: 'Raise landmarks', steps: [2, 4, 6] },
  Tempest: { name: 'Lords of the shore', text: 'Hold coastal settlements', steps: [3, 5, 8] },
  Time: { name: 'Old cities', text: 'Hold settlements founded 4 or more rounds ago', steps: [5, 9, 13] },
  Trickery: { name: 'Light fingers', text: 'Steal or capture artifacts', steps: [1, 2, 3] },
  Twilight: { name: 'Hold the border', text: 'Hold settlements within 2 hexes of another god\'s', steps: [2, 5, 8] },
  War: { name: 'Conqueror', text: 'Conquer settlements by attack', steps: [1, 3, 5] },
  Astral: { name: 'Fallen stars', text: 'Hold settlements on fallen stars or next to a planar rift', steps: [1, 2, 3] },
  Blood: { name: 'Blood price', text: 'Sacrifice tribes in blood rites', steps: [2, 6, 10] },
  Draconic: { name: 'Dragon\'s hoard', text: 'Hoard artifacts', steps: [2, 3, 5] },
  Earth: { name: 'Mountain halls', text: 'Hold settlements on hills or mountains', steps: [3, 5, 8] },
  Flame: { name: 'Burn it clean', text: 'Burn forest, taiga or jungle hexes with wildfire', steps: [2, 4, 7] },
  Frost: { name: 'Long winter', text: 'Hold settlements in tundra, taiga or ice', steps: [2, 4, 7] },
  Grave: { name: 'Honored dead', text: 'Raise tombs', steps: [1, 3, 6] },
  Moon: { name: 'Tidewater', text: 'Have hexes by the sea, a lake or a river where your peoples live', steps: [10, 18, 28] },
  Psychic: { name: 'Many minds', text: 'Turn other gods\' tribes or draw Divine Power from them with your mind', steps: [4, 8, 12] },
  Travel: { name: 'Far horizons', text: 'Spread out: the hexes between your two farthest settlements', steps: [12, 18, 26] },
};

// A wonder works for the god with a settlement on it or next to it, and scores for that god too.
export const WONDER_TEXT = {
  'Weather Stone': 'Your settlements within 3 hexes are spared storms, floods, eruptions and other disasters.',
  'Fountain of Youth': 'Legends you raise within 2 hexes live 2 rounds longer.',
  'Healing Gardens': 'Plague and the dead spare your settlements within 3 hexes, and those within 2 regain a wall each round (up to 2).',
  'Dream Grove': 'You learn what next round\'s event is and where it strikes.',
  'Arcane Well': 'Your artifacts within 3 hexes never fall dormant, and making an artifact within 3 hexes costs 1 action less.',
  'World Tree': 'Each round your peoples spread from your settlements within 3 hexes into a free hex beside them. Legends you raise within 2 hexes live 1 round longer.',
  'Mountain at the Center of the World': 'Your ascension rites within 2 hexes are answered on a 3+, not a 4+.',
  'River of the Dead': 'You gain 1 Divine Power each time a settlement within 3 hexes is razed.',
  'Bridge of Judgment': 'A god who breaks a pact loses 2 Divine Power, and you gain 1 (unless you broke it).',
  'Hidden Kingdom': 'Your settlements within 2 hexes can be attacked only by gods with a settlement within 3 hexes of them.',
  'Navel of the World': 'Your states whose capital is within 3 hexes are worth 2 more Divine Power, and a state founded there needs 1 settlement fewer.',
  'Hall of the Fallen': 'Your attacks on hexes within 3 get +1, and you gain 1 Divine Power whenever you lose a settlement within 3 hexes.',
  'Fields of the Blessed': 'Your legends that died within 3 hexes are worth 1 more Divine Power.',
  'Well of Wisdom': 'Each round you learn where one hidden thing lies.',
  'Garden of Golden Fruit': 'Every 3 rounds it bears a golden fruit, a regalia relic, while none of its fruit is left. A guardian serpent lairs beside it.',
  'Drowned City': 'The first god to hold it raises an ancient relic from the deep. A cataclysm never sinks your settlements within 3 hexes.',
  'Palace Under the Sea': 'Storms spare all your coastal settlements, and once a game the palace gives its holder a jewel relic.',
  'City of Gold': 'Worth 4 Divine Power instead of 2, but every god gets +1 to attacks on settlements within 1 hex of it.',
  'Lake of the Moon\'s Birth': 'Within 3 hexes, every round counts as a full moon for your attacks.',
  'Gate of the Rising Sun': 'Each round it reveals hidden things within 3 hexes to everyone, and your attacks on evils, monsters, rifts and would-be gods within 3 hexes get +2.',
  'Ring of Standing Stones': 'Its hex and the hexes around it are ley lines, and your landmarks within 3 hexes are worth 1 more Divine Power.',
  'Halls of the Hollow Earth': 'You may settle mountains within 3 hexes, and your settlements on mountains or hills within 3 hexes get +1 defense.',
  'Mill of Plenty': '+1 Divine Power each round. If two gods have settlements beside it, it grinds salt instead: both lose a wall each round.',
  'Isle of Apples': 'Your legends within 3 hexes don\'t die when their home falls: they sleep on the isle and wake in your nearest settlement.',
  'Gate of the Underworld': 'A legend of yours that dies within 3 hexes comes back once, for 2 more rounds. Now and then the dead walk out of it: an undead host lairs beside it.',
  'Land Beyond the North Wind': 'Your peoples spread every round from all your settlements in tundra, taiga and ice.',
  'Oracle\'s Cleft': 'Once per era, when next round\'s event would strike within 2 hexes of your settlements, the oracle turns it to a hex up to 4 away, clear of them. You learn where it went.',
  'Forge Beneath the Mountain': 'Each artifact you make within 3 hexes comes with a twin: a second artifact with another effect.',
  'Labyrinth': 'Attacks on your settlements within 1 hex fail unless they have strength 2 or more. A beast sleeps inside and wakes when the labyrinth changes hands.',
  'Cauldron of Rebirth': 'Once every 3 rounds, a settlement of yours razed within 3 hexes rises again as yours, with no walls.',
  'Isle of the Immortals': 'Every 3 rounds, an immortal sage comes to its holder unbidden, as an archmage.',
  'Paradise of Rain': 'Plague and the walking dead spare your settlements within 3 hexes, and their peoples spread every round.',
  'Place of Emergence': 'A people you spawn within 3 hexes founds a settlement at once where it emerges.',
};
// Where each wonder's idea comes from. The game uses only the generic names, with no gods or figures from living faiths.
export const WONDER_LORE = {
  'World Tree': 'Yggdrasil (Norse), and world trees in many cultures',
  'Mountain at the Center of the World': 'Mount Meru (Hindu, Buddhist, Jain), Kunlun (Chinese), Hara Berezaiti (Zoroastrian)',
  'River of the Dead': 'the Sanzu River (Japanese Buddhist), Gjöll (Norse)',
  'Bridge of Judgment': 'the Chinvat Bridge (Zoroastrian)',
  'Hidden Kingdom': 'Shambhala (Tibetan Buddhist)',
  'Navel of the World': 'the omphalos stone (Greek)',
  'Hall of the Fallen': 'Valhalla (Norse)',
  'Fields of the Blessed': 'Elysium and the Fortunate Isles (Greek)',
  'Well of Wisdom': 'Mímisbrunnr (Norse), the Well of Segais (Irish)',
  'Garden of Golden Fruit': 'the Garden of the Hesperides (Greek)',
  'Drowned City': 'Atlantis (Greek), Ys (Breton), Kitezh (Russian)',
  'Palace Under the Sea': 'Ryūgū-jō (Japanese)',
  'City of Gold': 'El Dorado (Muisca), Paititi (Inca), the Seven Cities of Gold',
  'Lake of the Moon\'s Birth': 'the sun and moon rising from Lake Titicaca (Inca)',
  'Gate of the Rising Sun': 'Fusang (Chinese), the Benben mound (Egyptian)',
  'Ring of Standing Stones': 'stone circles in British and Breton folklore',
  'Halls of the Hollow Earth': 'Agartha (19th-century legend)',
  'Mill of Plenty': 'the Sampo (Finnish), Grótti (Norse)',
  'Isle of Apples': 'Avalon (Arthurian), Emain Ablach (Irish)',
  'Gate of the Underworld': 'Irkalla (Babylonian), Xibalba (Maya), Yomi (Japanese)',
  'Land Beyond the North Wind': 'Hyperborea (Greek)',
  'Oracle\'s Cleft': 'the oracle at Delphi (Greek)',
  'Forge Beneath the Mountain': 'the smith-god\'s forge under a volcano (Greek and Roman)',
  'Labyrinth': 'the Cretan labyrinth (Greek)',
  'Cauldron of Rebirth': 'the cauldron of rebirth (Welsh), the Dagda\'s cauldron (Irish)',
  'Isle of the Immortals': 'Mount Penglai (Chinese), Hy-Brasil (Irish)',
  'Paradise of Rain': 'Tlālōcān (Aztec)',
  'Place of Emergence': 'Aztlán, the homeland the Mexica came from',
};

export const ANCIENT_ARTIFACTS = ['the Shattered Crown', 'the Ninth Key', 'a Starmetal Blade', 'the Drowned Bell', 'the Mirror of Ages',
  'the Ember Chalice', 'a Precursor Lens', 'the Silent Horn'];

export const ANCIENT_EVILS = ['the Hollow King', 'the Worm Beneath', 'the Pale Choir', 'the Hunger in the Ice', 'the Ash Leviathan'];

// target: what the hex must hold (checked in game.js checkOrder). domain: only a god holding it may take the action.
export const ACTIONS = {
  settle: { name: 'Found a settlement', help: 'Found a settlement of your people on a land hex, not next to another settlement. Reveals wonders, ruins and thrones there.' },
  spawn: { name: 'Spawn a people', help: 'Create a new people (race or group) in a land hex. Lineages cannot be spawned, so "Wood elves" come as Elves. By the end of next round it founds a town there (not on a mountain), and while it has a town of yours, you gain its race\'s trait.' },
  fortify: { name: 'Fortify a settlement', help: 'Add +1 wall to one of your settlements.' },
  attack: { name: 'Attack', help: 'Send armies at another god\'s settlement, a monster, a planar rift, a would-be god or an awakened evil. Stack attacks for strength; other gods\' attacks on the same evil add up.' },
  shape: { name: 'Shape terrain', help: 'Change a land hex\'s biome or relief.' },
  landmark: { name: 'Create a landmark', help: 'Raise a named landmark in a hex (1 Divine Power).' },
  court: { target: 'power', near: 3, name: 'Court a power', help: 'Win the favour of a lesser power within 3 hexes of your settlements (+1 favour, up to 5). The god with the most favour, 3 or more, is its patron: 2 Divine Power and its boon every round. A patron can court its own demigod from any distance, for +2 on its trial.' },
  state: { name: 'Found a state', help: 'Unite 3 or more of your settlements within reach of each other into a state with a border; this hex is its capital.' },
  join: { target: 'own', name: 'Join a partner\'s state', help: 'Your town, in no state yet, joins a pact partner\'s state within 3 hexes: 1 Divine Power to each god who shares it, while the pact holds.' },
  artifact: { name: 'Make an artifact', help: 'Craft an artifact with one effect in one of your settlements. It never costs less than 1 action: if you have a discount to spare, you gain 1 Divine Power instead.' },
  legend: { name: 'Raise a legend', help: 'A hero (fights evils and monsters), builder (walls and new towns), prophet (wins tribes, +1 power a round), archmage (wards its home, reveals secrets, founds a magic school) or tyrant (+2 to nearby attacks, conquers, may rebel), sage (wards its home, reveals secrets, +1 power a round), merchant prince (+1 power a round, +2 with a pact) or explorer (reveals far, founds a far town) rises among your people for 3 rounds.' },
  inspire: { target: 'own', name: 'Inspire your people', help: 'Your people raise the building you choose in this settlement (2 at most, 3 in a capital): a castle, temple, magic school, war camp, library, market hall, harbor (coast only) or barrow.' },
  cult: { target: 'cult', name: 'Answer a cult', help: 'In your own settlement, stamp out a cult. In another god\'s settlement whose cult worships you, call it to rise: the town turns to you on a 3+.' },
  beget: { target: 'cradle', name: 'Raise a godly child', help: 'With another god of your pantheon, bring a new AI god into the world, on empty land within 2 hexes of your settlements. It holds one of its parents\' domains and seeks a hidden throne. Once per god, 3 children to a pantheon. Costs 2 actions.' },
  sire: { target: 'sire', name: 'Raise a demigod', help: 'A hero is born to you and your people in one of your settlements, or to you and a lesser power you have courted (any favour will do). It walks the map on a quest: if it succeeds, it rises as a new AI god beside you; if it fails twice, it falls. Court it from anywhere to help with its trial. Each god may have one with its people and one with a lesser power.' },
  claim: { name: 'Claim the throne', help: 'Take the empty throne in this hex: its domain becomes yours. You need a settlement on or next to it. Already holding 3 domains? It gives 1 Divine Power and hides somewhere else.' },
  ascend: { name: 'Ascension rite', help: 'Spend your whole turn in a settlement holding two of your artifacts or a living legend to reach for an unclaimed domain. The gods above answer on a 4+.' },
  ley: { domain: 'Arcana', target: 'land', name: 'Bind the ley', help: 'This hex and its neighbours become ley lines, and hidden things within 2 hexes are revealed.' },
  upheaval: { domain: 'Chaos', target: 'land', name: 'Upheaval', help: 'This hex and its neighbours change to random land, and settlements there lose a wall.' },
  market: { domain: 'Commerce', target: 'own', name: 'Open a market', help: 'Worth 1 Divine Power, plus 1 if another settlement stands within 2 hexes.' },
  corrupt: { domain: 'Darkness', target: 'rival', near: 2, name: 'Corrupt', help: 'A settlement of another god within 2 hexes of yours (not a capital) turns to you on a 2+, plus 1 for each of its walls. No war, no broken pact.' },
  raise: { domain: 'Death', target: 'ruins', name: 'Raise the dead', help: 'Found a settlement with 1 wall on ruins.' },
  hall: { domain: 'Forge', target: 'own', name: 'Raise a mountain hall', help: 'Add 2 walls to one of your settlements.' },
  bargain: { domain: 'Infernal', target: 'rival', near: 3, name: 'Strike a dark bargain', help: 'A settlement within 3 hexes of yours (not a capital) turns to you at once. It costs you 1 Divine Power.' },
  lore: { domain: 'Knowledge', target: 'any', name: 'Seek lore', help: 'Learn in secret where the hidden wonders, thrones and evils nearest this hex lie, and explore ruins here.' },
  bloom: { domain: 'Life', target: 'own', name: 'Bloom', help: 'Your people fill every free land hex around this settlement, and it gains a wall.' },
  dawn: { domain: 'Light', target: 'any', name: 'Dawn', help: 'Reveal every hidden wonder, ruin, throne and evil within 3 hexes, to everyone.' },
  beasts: { domain: 'Nature', target: 'empty', name: 'Loose the beasts', help: 'A beast lair rises here. It batters settlements within 2 hexes that aren\'t yours, about every other round.' },
  law: { domain: 'Order', target: 'ownstate', name: 'Proclaim the law', help: 'The state claims all land within 2 hexes of this settlement.' },
  broker: { domain: 'Peace', target: 'godtown', name: 'Broker a peace', help: 'Swear a pact with this settlement\'s god at once; you both gain 1 Divine Power.' },
  ward: { domain: 'Prophecy', target: 'own', name: 'Ward against fate', help: 'The next harm from an event, evil, beast or storm to this settlement is turned aside.' },
  convert: { domain: 'Spirit', target: 'soul', name: 'Win hearts', help: 'A tribe of another people, or an independent settlement, within 2 hexes of yours turns to you.' },
  storm: { domain: 'Tempest', target: 'any', name: 'Call a storm', help: 'Every settlement within 1 hex that isn\'t yours loses a wall; unwalled ones may be razed (6).' },
  erode: { domain: 'Time', target: 'rival', near: 3, name: 'Weather the ages', help: 'A settlement within 3 hexes of yours that isn\'t yours loses 2 walls.' },
  steal: { domain: 'Trickery', target: 'relic', near: 4, name: 'Steal an artifact', help: 'Take an artifact from a settlement within 4 hexes of yours on a 2+. No war, no broken pact.' },
  sanctuary: { domain: 'Twilight', target: 'town', name: 'Grant sanctuary', help: 'Any settlement gains 2 walls and can\'t be taken this round.' },
  warhost: { domain: 'War', target: 'attack', name: 'Muster a warhost', help: 'An attack that counts double.' },
  starfall: { domain: 'Astral', target: 'empty', near: 4, name: 'Call down a star', help: 'A star falls on an empty land hex within 4 hexes of yours: it leaves a fallen star (with a relic for whoever settles it), and settlements next to it that aren\'t yours lose a wall.' },
  bloodrite: { domain: 'Blood', target: 'own', name: 'Blood rite', help: 'Sacrifice up to 2 tribes of your people next to this settlement: 1 Divine Power for each.' },
  dragonfire: { domain: 'Draconic', target: 'rival', near: 2, name: 'Breathe fire', help: 'Costs 2 actions (1 for Dragonblooded peoples). A settlement within 2 hexes of yours that isn\'t yours loses all its walls; if it had none, it burns to ruin on a 4+.' },
  upthrust: { domain: 'Earth', target: 'land', near: 3, name: 'Raise the land', help: 'A land hex within 3 hexes of yours rises a step (lowland to hills, hills to mountains). Your settlement there gains a wall; anyone else\'s loses one.' },
  wildfire: { domain: 'Flame', target: 'land', near: 3, name: 'Set a wildfire', help: 'This hex and its neighbours burn: forest, taiga and jungle burn to grassland where your people take root, other peoples\' tribes there scatter, and settlements that aren\'t yours lose a wall.' },
  glacier: { domain: 'Frost', target: 'land', near: 2, name: 'Spread the ice', help: 'This hex and its neighbours freeze into tundra (forest, jungle and swamp into taiga; ice stays ice), and settlements there that aren\'t yours lose a wall.' },
  inter: { domain: 'Grave', target: 'grave', name: 'Lay the dead to rest', help: 'Raise a tomb (worth 1 Divine Power) on ruins within 2 hexes of yours, claiming any relic there, or in one of your settlements, which gains a wall.' },
  madden: { domain: 'Moon', target: 'rival', near: 3, name: 'Moon-madness', help: 'Another god\'s settlement within 3 hexes of yours (not a capital) goes mad. On a full moon (even rounds) it breaks free as an independent settlement on a 3+; on a new moon it loses a wall.' },
  dream: { domain: 'Psychic', target: 'rival', near: 3, name: 'Invade dreams', help: 'Another god\'s settlement within 3 hexes of yours dreams of you: up to 3 of that god\'s tribes within 1 hex of it become your people, and it loses a wall.' },
  waystation: { domain: 'Travel', target: 'far', name: 'Found a waystation', help: 'Found a settlement on land 3 or more hexes from all of yours, mountains too. Terrain never costs extra.' },
  custom: { name: 'Something creative', help: 'Describe anything else. The table (or Arbiter) settles what it does.' },
};

export const MAX_DOMAINS = 3; // a god holds 2, and may claim one empty throne
export const HIDDEN_THRONES = 0.5; // share of the empty thrones hidden on the map at the start; the rest wait for rites, would-be gods, children and demigods
export const LEGEND_ROUNDS = 3;

export const LEGEND_KINDS = ['hero', 'builder', 'prophet', 'archmage', 'tyrant', 'sage', 'merchant', 'explorer'];
export const LEGEND_NAMES = ['Aldric', 'Sefa', 'Morn', 'Ilya', 'Tamsin', 'Garrow', 'Odile', 'Rusk', 'Ysolde', 'Barnabus', 'Quill', 'Hesper', 'Corin', 'Mab',
  'Thane', 'Wren', 'Brisa', 'Caddoc', 'Delphine', 'Edric', 'Fenna', 'Gideon', 'Halvard', 'Isolde', 'Jory', 'Kestrel', 'Lucan', 'Maren',
  'Nessa', 'Orrin', 'Perrin', 'Rhoswen', 'Songal', 'Zengel', 'Saif', 'Calvar', 'Memnon', 'Kendrick', 'Derid', 'Tristan', 'Araithe', 'Ulmar',
  'Dillar', 'Brevek', 'Karas', 'Mandrovar', 'Calindreth', 'Akar', 'Lac', 'Eltharos', 'Fjuran', 'Isarr', 'Duvanne', 'Echomorne', 'Sigora', 'Povari',
  'Sizarak', 'Thulra', 'Kestra', 'Algar', 'Mardon', 'Wendi', 'Folavani', 'Taydan', 'Shireen', 'Rendel', 'Raedra', 'Eldenser', 'Saerwyn', 'Mangan',
  'Orrusk', 'Brunthar', 'Vashri', 'Jarant', 'Hoch', 'Bryam', 'Jessaral', 'Durgal', 'Obarra', 'Wakesh', 'Esvira', 'Kressando', 'Jastren', 'Joroth',
  'Helion', 'Wylynd', 'Wenlow', 'Yinark', 'Murrowen', 'Sylkress', 'Melith', 'Shunn', 'Nadia', 'Lurkana', 'Dumara', 'Drivvin', 'Erelal', 'Tendra',
  'Mateen', 'Keresta', 'Fazrian', 'Valtagar', 'Aximus', 'Xerrion', 'Dezmyr', 'Zalthar', 'Arandraya', 'Maelweene', 'Arcavela', 'Serakath', 'Zhovul', 'Ashenne',
  'Riviar', 'Velya', 'Jotan', 'Asbarode', 'Cheiromara', 'Mortvenandi', 'Emiko', 'Meiristeena', 'Osklyn', 'Malanxa', 'Warl', 'Varkenbrand', 'Varalla', 'Endarakh',
  'Gharraug', 'Athlogh', 'Roldrym', 'Harristor', 'Alsen', 'Harlshoon', 'Calkontor', 'Semmerath', 'Quillathe', 'Brottor', 'Euphemia', 'Maurandyr', 'Callie', 'Enialis',
  'Mogor', 'Jayde', 'Andegor', 'Kaladan', 'Shabaka', 'Valmarath', 'Harkrag', 'Seravell', 'Mirrow', 'Nym', 'Neri', 'Uthor', 'Grubba', 'Kayavelle',
  'Stormund', 'Zarkol', 'Sanveri', 'Nirva', 'Blogvathar', 'Gunvald', 'Wolvig', 'Stellok', 'Tyrsa', 'Wormblod', 'Vaasha', 'Lifferen', 'Linnet', 'Yarvik',
  'Ossa', 'Brannoch', 'Ilsabet', 'Haldis', 'Okoro', 'Ibrahet', 'Yseult', 'Kezmar', 'Anhuret', 'Sosselu', 'Thandrell', 'Ufemi', 'Zahrabet', 'Orik',
  'Mirelle', 'Jorund', 'Vessarine', 'Telemnar', 'Nasreen', 'Gwyddan'];

// ---------- Mortal agency (PD section 5): what peoples do on their own each round. Effects live in game.js (mortalsAct). ----------
// domains and traits make a people more likely to raise a building; legend is the kind of legend that may rise from it unbidden.
export const BUILDINGS = {
  castle: { name: 'Castle', glyph: '♜', text: '+2 defense to its settlement.', legend: 'builder',
    domains: ['War', 'Forge', 'Order', 'Twilight', 'Earth', 'Frost', 'Draconic'], traits: ['masons', 'mountainfolk'] },
  temple: { name: 'Temple', glyph: '⌂', text: '+1 Divine Power. No cult takes root within 2 hexes of it in its god\'s settlements.', legend: 'prophet',
    domains: ['Spirit', 'Light', 'Life', 'Death', 'Prophecy', 'Peace', 'Grave', 'Moon', 'Astral'], traits: ['devout', 'ancestral'] },
  school: { name: 'Magic School', glyph: '✧', text: 'Making an artifact here costs 1 action less. Archmagi rise from it.', legend: 'archmage',
    domains: ['Arcana', 'Knowledge', 'Psychic', 'Astral', 'Draconic'], traits: ['spellwrights', 'loremasters'] },
  camp: { name: 'War Camp', glyph: '⚑', text: '+1 to its god\'s attacks within 2 hexes, and its people may start wars on their own.', legend: 'hero',
    domains: ['War', 'Chaos', 'Darkness', 'Infernal', 'Tempest', 'Blood', 'Flame'], traits: ['warlike', 'berserkers'] },
  library: { name: 'Library', glyph: '❦', text: 'Every 2 rounds its god learns where one hidden thing lies. Sages rise from it.', legend: 'sage',
    domains: ['Knowledge', 'Prophecy', 'Time'], traits: ['loremasters', 'augurs'] },
  market: { name: 'Market Hall', glyph: '⚖', text: '+1 Divine Power, and 1 more while its god holds a pact. Merchant princes rise from it.', legend: 'merchant',
    domains: ['Commerce', 'Travel', 'Peace'], traits: ['merchants', 'wayfarers'] },
  harbor: { name: 'Harbor', glyph: '⚓', text: 'Coast only. Each round its people spread into a free hex beside it. Explorers rise from it.', legend: 'explorer', coast: true,
    domains: ['Tempest', 'Moon', 'Travel', 'Commerce'], traits: ['seafarers', 'tideriders', 'stormriders'] },
  barrow: { name: 'Barrow', glyph: '☗', text: 'Its god\'s dead legends within 2 hexes are worth 1 more Divine Power, and the walking dead spare its settlement. Heroes rise from it.', legend: 'hero',
    domains: ['Death', 'Grave', 'Blood'], traits: ['tombkeepers', 'ancestral'] },
};
export const MAX_BUILDINGS = 2; // per settlement; a capital holds 1 more
export const maxBuildings = (s) => MAX_BUILDINGS + (s?.capital ? 1 : 0);
// Devotion (0 to 10): how a god's peoples feel about it. It tilts their deeds toward boons or troubles.
export const DEVOTION = { start: 5, max: 10, fervent: 8, restless: 3, apostasyReset: 3 };
// How many chances peoples get each round to raise a building and to march to war; their deeds are multiplied by it too.
export const MORTAL_MOVES = 2;
// A god's peoples do 1 deed a round, plus 1 for every `per` settlements (at most `max` in all), plus 1 more when Fervent, all times MORTAL_MOVES.
export const MORTAL_DEEDS = { per: 5, max: 3 };
// A god can't found a settlement within this many hexes of any other settlement. Peoples settling on their own can.
export const SETTLE_GAP = 1;

// Deeds a god's peoples do on their own (how many a round: MORTAL_DEEDS). Effects live in game.js (mortalDeed).
// domains and traits make a deed likelier; bad deeds are troubles, likelier when Restless.
export const DEEDS = {
  walls: { family: 'Build', name: 'Raise walls', text: 'The people raise walls in their least-defended town (+1 wall).', domains: ['Forge', 'Earth', 'Order', 'Twilight', 'Frost', 'War'], traits: ['masons', 'mountainfolk'] },
  migration: { family: 'Grow', name: 'Migration', text: 'A tribe settles down: a spawned people founds a hamlet where it lives, or the chosen people found one 2 to 3 hexes from their towns (at most once every 3 rounds).', domains: ['Life', 'Travel', 'Nature', 'Moon'], traits: ['fertile', 'hardy'] },
  boom: { family: 'Grow', name: 'A baby boom', text: 'The people spread into up to 2 free hexes beside their towns.', domains: ['Life', 'Nature', 'Moon', 'Blood'], traits: ['fertile', 'tideriders'] },
  pilgrimage: { family: 'Grow', name: 'Pilgrimage', text: 'Pilgrims travel to a wonder within 4 hexes of a town: +1 Divine Power, and the wonder is revealed.', domains: ['Spirit', 'Light', 'Travel', 'Knowledge'], traits: ['devout'] },
  expedition: { family: 'Seek', name: 'Expedition', text: 'Explorers reveal the hidden wonders, ruins, thrones and evils within 3 hexes of a town.', domains: ['Knowledge', 'Arcana', 'Travel', 'Astral', 'Tempest', 'Prophecy', 'Earth'], traits: ['loremasters', 'spellwrights'] },
  festival: { family: 'Faith', name: 'Festival', text: '+1 Divine Power and +1 Devotion.', domains: ['Peace', 'Life', 'Commerce', 'Spirit', 'Moon', 'Flame', 'Frost'], traits: ['devout'] },
  saint: { family: 'Faith', name: 'A saint', text: 'A holy mortal is honoured: +2 Devotion.', domains: ['Light', 'Spirit', 'Grave'], traits: ['devout', 'ancestral'] },
  tithes: { family: 'Faith', name: 'Tithes', text: 'The towns of its states pay tithes: +1 Divine Power.', domains: ['Order', 'Commerce', 'Time'], traits: ['lawbound', 'founders'] },
  spoils: { family: 'Strife', name: 'Spoils', text: 'Its warriors bring home spoils from a war camp, or from a town taken in the last 2 rounds: +1 Divine Power.', domains: ['War', 'Darkness', 'Infernal', 'Blood', 'Tempest', 'Flame'], traits: ['warlike', 'berserkers'] },
  intermarriage: { family: 'Bonds', name: 'Intermarriage', text: 'The people wed a neighbouring god\'s people within 3 hexes: both gods gain 1 Divine Power, and neither people starts a war on the other for 2 rounds.', domains: ['Peace', 'Life', 'Commerce', 'Twilight'], traits: ['gentle'] },
  caravan: { family: 'Bonds', name: 'Caravan', text: 'Traders travel a pact or a market: +1 Divine Power (not while Commerce is unclaimed).', domains: ['Commerce', 'Travel', 'Peace'], traits: ['merchants'] },
  petition: { family: 'Bonds', name: 'Petition', text: 'An independent settlement within 2 hexes of a town in one of its states asks to join it.', domains: ['Order', 'Peace'], traits: ['lawbound', 'founders'] },
  schism: { family: 'Faith', bad: true, name: 'Schism', text: 'A cult of a rival god, or of an awakened evil, takes root in one of its towns.', domains: [], traits: [] },
  feud: { family: 'Strife', bad: true, name: 'Feud', text: 'Two of its towns within 2 hexes quarrel: one loses a wall.', domains: ['Chaos', 'Blood', 'War'], traits: ['berserkers'] },
  bandits: { family: 'Strife', bad: true, name: 'Bandits', text: 'Bandits strike its least-defended town: it loses a wall, unless it has a castle.', domains: ['Darkness', 'Trickery', 'Chaos'], traits: [] },
  rebellion: { family: 'Strife', bad: true, name: 'Rebellion', text: 'Only when Restless: a town with fewer than 2 walls (not a capital) breaks free on a 5+.', domains: [], traits: [] },
  // only: done only by gods or peoples that lean toward it (domains or traits); the rest are likelier for them.
  hatchery: { family: 'Build', name: 'Hatchery', text: 'Hatched beasts guard the least-defended town (+1 wall).', domains: ['Draconic', 'Nature', 'Blood'], traits: ['dragonblooded'] },
  golems: { family: 'Build', only: true, name: 'Raise a Golem Legion', text: 'A town with a magic school or an artifact raises golems to guard it (+2 walls).', domains: ['Forge', 'Arcana', 'Earth'], traits: ['spellwrights', 'tinkerers', 'smiths'] },
  grove: { family: 'Grow', name: 'Plant a Grove', text: 'The people plant a sacred grove: they spread into a free hex beside a town, and +1 Devotion.', domains: ['Nature', 'Life', 'Moon'], traits: ['wildfolk'] },
  rebuild: { family: 'Build', name: 'Rebuild a Ruin', text: 'The people resettle explored ruins within 2 hexes of a town: a new hamlet rises there.', domains: ['Forge', 'Order', 'Grave', 'Death'], traits: ['masons', 'founders'] },
  bazaar: { family: 'Build', name: 'Found a Bazaar', text: 'A town with no market hall holds a bazaar: +1 Divine Power (not while Commerce is unclaimed).', domains: ['Commerce', 'Travel'], traits: ['merchants'] },
  hydra: { family: 'Grow', only: true, name: 'Tame a Hydra', text: 'A monster lair within 2 hexes of a town is tamed: from now on it spares this god\'s settlements.', domains: ['Nature', 'Draconic', 'Chaos'], traits: ['wildfolk'] },
  flyers: { family: 'Seek', name: 'Hire a Flying Corps', text: 'Sky riders scout far: hidden wonders, ruins, thrones and evils within 4 hexes of a town are revealed.', domains: ['Travel', 'Tempest', 'War'], traits: ['stormriders'] },
  tomb: { family: 'Seek', name: 'Tomb Expedition', text: 'Explorers delve unexplored ruins within 3 hexes of a town and bring home any relic they find.', domains: ['Grave', 'Death', 'Knowledge'], traits: ['tombkeepers', 'loremasters'] },
  moonpool: { family: 'Faith', name: 'Moonpool Discovery', text: 'A moonpool is found by a town: +1 Devotion, and the town is warded against the next harm.', domains: ['Moon', 'Nature', 'Life'], traits: [] },
  persona: { family: 'Seek', name: 'Spies Plant a Persona', text: 'Spies learn in secret where one hidden wonder, throne or evil lies.', domains: ['Trickery', 'Knowledge', 'Psychic', 'Darkness'], traits: ['thieves'] },
  adventurers: { family: 'Seek', name: 'Hire Adventurers', text: 'Adventurers attack a monster lair or planar rift within 3 hexes of a town (d6 + 3 against its defense).', domains: ['War', 'Light', 'Commerce'], traits: ['sunborn'] },
  letters: { family: 'Bonds', name: 'Letter Run', text: 'Couriers carry word to an ally: +1 Divine Power (needs a pact).', domains: ['Travel', 'Order', 'Peace'], traits: ['wayfarers'] },
  giantsplea: { family: 'Seek', name: 'Plea to the Giants', text: 'A town in the hills or mountains asks the giants for aid: +2 walls.', domains: ['Earth', 'Frost', 'Forge'], traits: ['mountainfolk', 'titans'] },
  pilgrims: { family: 'Faith', name: 'Pilgrim Caravan', text: 'Pilgrims visit their god\'s landmarks: +1 Divine Power and +1 Devotion (needs a landmark).', domains: ['Spirit', 'Light', 'Travel'], traits: ['devout'] },
  dawnclean: { family: 'Faith', name: 'Dawn Cleansing', text: 'A cult in one of its towns is burned away at dawn: the cult ends, and +1 Devotion.', domains: ['Light', 'Life', 'Order'], traits: [] },
  scion: { family: 'Faith', only: true, name: 'Sacrifice a Scion', text: 'A legend that rose unbidden is given up: it dies, for +1 Divine Power and +2 Devotion.', domains: ['Blood', 'Death', 'Infernal'], traits: [] },
  tribunal: { family: 'Faith', name: 'Lunar Tribunal', text: 'Judges sit under the moon: +1 Devotion, or +2 on a full moon (even rounds).', domains: ['Moon', 'Order'], traits: ['lawbound'] },
  summer: { family: 'Faith', name: 'Bottle the Summer', text: 'The people store summer against the cold: +1 Divine Power, and a town in tundra, taiga or ice gains a wall.', domains: ['Frost', 'Flame', 'Nature'], traits: ['winterfolk'] },
  stageschism: { family: 'Faith', only: true, name: 'Stage a Schism', text: 'Preachers plant a cult of this god in a rival god\'s town within 3 hexes (not a capital).', domains: ['Trickery', 'Chaos', 'Psychic', 'Spirit'], traits: [] },
  smuggling: { family: 'Strife', name: 'Smuggling Run', text: 'Smugglers slip goods past the law: +1 Divine Power (needs a coastal or river town).', domains: ['Trickery', 'Darkness', 'Commerce'], traits: ['seafarers'] },
  racket: { family: 'Strife', name: 'Protection Racket', text: 'An independent settlement within 2 hexes pays for protection: +1 Divine Power.', domains: ['Darkness', 'Trickery', 'War'], traits: [] },
  burglary: { family: 'Strife', only: true, name: 'Burglary', text: 'Burglars steal an artifact from a rival god\'s town within 2 hexes on a 5+ (d6). Mind-shielded peoples are immune.', domains: ['Trickery', 'Darkness'], traits: ['thieves', 'stealthy'] },
  assassination: { family: 'Strife', only: true, name: 'Assassination', text: 'Assassins strike a rival god\'s living legend within 3 hexes: it dies on a 4+ (d6).', domains: ['Darkness', 'Trickery', 'Blood', 'Death'], traits: [] },
  poison: { family: 'Strife', only: true, name: 'Poison the Well', text: 'A rival god\'s town within 2 hexes loses a wall.', domains: ['Death', 'Darkness', 'Infernal'], traits: [] },
  sabotage: { family: 'Strife', only: true, name: 'Sabotage a Shipment', text: 'A rival god with a market hall or harbor within 3 hexes loses 1 Divine Power.', domains: ['Trickery', 'Commerce', 'Chaos'], traits: [] },
  heist: { family: 'Strife', only: true, name: 'Festival Heist', text: 'Thieves rob a rival god\'s festival within 3 hexes: it loses 1 Divine Power and this god gains 1.', domains: ['Trickery'], traits: ['thieves'] },
  forgery: { family: 'Strife', only: true, name: 'Forge Documents', text: 'Forged deeds win over an independent settlement within 2 hexes on a 4+ (d6).', domains: ['Trickery', 'Order', 'Knowledge'], traits: [] },
  blackmail: { family: 'Strife', only: true, name: 'Blackmail', text: 'A rival god\'s people within 3 hexes are blackmailed: neither people starts a war on the other for 2 rounds, and that god loses 1 Devotion.', domains: ['Trickery', 'Darkness', 'Psychic'], traits: [] },
  mercenaries: { family: 'Strife', name: 'Hire Mercenaries', text: 'The people pay 1 Divine Power for sellswords: a town within 2 hexes of a rival god\'s gains 2 walls.', domains: ['War', 'Commerce'], traits: ['warlike'] },
  spelltheft: { family: 'Strife', only: true, name: 'Spell Theft', text: 'Mages steal a rival\'s spells: an artifact in a rival god\'s town within 3 hexes falls dormant until next round ends, and this god learns one hidden thing.', domains: ['Arcana', 'Trickery', 'Psychic'], traits: ['spellwrights'] },
  tribute: { family: 'Strife', name: 'Giants\' Tribute', text: 'Giants in the high country pay tribute: +1 Divine Power (needs a town in hills or mountains).', domains: ['Earth', 'Frost', 'Forge'], traits: ['titans'] },
  compact: { family: 'Bonds', name: 'Renew a Compact', text: 'A pact is sworn again before the people: this god and its ally each gain 1 Devotion.', domains: ['Order', 'Peace', 'Commerce'], traits: ['lawbound'] },
  escort: { family: 'Bonds', name: 'Caravan Escort', text: 'Guards ride with a caravan to an ally: its least-defended town gains a wall (needs a pact).', domains: ['Commerce', 'War', 'Travel'], traits: ['merchants'] },
  spellcaster: { family: 'Bonds', name: 'Hire a Spellcaster', text: 'A hired mage wards a town against the next harm.', domains: ['Arcana', 'Knowledge', 'Prophecy'], traits: ['spellwrights'] },
  egg: { family: 'Bonds', name: 'Hostage Egg', text: 'A dragon egg is given as hostage to a rival god\'s people within 3 hexes: +1 Divine Power, and neither people starts a war on the other for 3 rounds.', domains: ['Draconic', 'Blood'], traits: ['dragonblooded'] },
  wedding: { family: 'Bonds', name: 'Wedding of Two Houses', text: 'Two ruling houses wed with a rival god\'s people within 3 hexes: both gods gain 1 Devotion, and neither people starts a war on the other for 3 rounds.', domains: ['Peace', 'Life', 'Order'], traits: ['gentle'] },
  rescue: { family: 'Bonds', name: 'Mutual Rescue', text: 'Its people and a rival god\'s people within 3 hexes save each other from disaster: a town of each gains a wall.', domains: ['Peace', 'Life', 'Twilight'], traits: ['gentle'] },
  tolls: { family: 'Strife', bad: true, name: 'Toll Gang', text: 'A toll gang squeezes the roads: −1 Divine Power.', domains: ['Darkness', 'Chaos', 'Commerce'], traits: [] },
  sisters: { family: 'Strife', bad: true, name: 'Feud Between Sisters', text: 'Two ruling sisters quarrel: −1 Devotion, and the capital loses a wall.', domains: ['Blood', 'Chaos'], traits: [] },
  resurgence: { family: 'Faith', bad: true, name: 'Cult Resurgence', text: 'A forgotten faith stirs: its cult takes root in a town within 2 hexes of a ruin (not a capital). Unless answered, the town breaks away.', domains: ['Death', 'Grave', 'Darkness'], traits: [] },
  spores: { family: 'Faith', bad: true, name: 'Spore Cult Grove', text: 'A spore cult grows a fungal grove beside a forest, jungle or swamp town: a monster lair rises there.', domains: ['Nature', 'Death'], traits: [] },
  revenants: { family: 'Strife', bad: true, name: 'Revenants Overrun a Village', text: 'The dead rise in its least-defended town: it loses a wall, unless a barrow or tomb keeps them at rest.', domains: ['Death', 'Grave'], traits: [] },
  ranch: { family: 'Strife', bad: true, name: 'Ranch Rivalry', text: 'Two of its towns on grassland or savanna quarrel over grazing: −1 Devotion.', domains: ['War', 'Nature'], traits: [] },
  pirates: { family: 'Strife', bad: true, name: 'Pirates Seize a Lighthouse', text: 'Pirates take a coastal town\'s lighthouse: it loses a wall, and −1 Divine Power.', domains: ['Tempest', 'Trickery'], traits: [] },
  purge: { family: 'Faith', bad: true, name: 'Counter-Intel Purge', text: 'A hunt for spies turns on its own: −1 Devotion, but every cult in its towns is rooted out.', domains: ['Order', 'Darkness', 'Psychic'], traits: [] },
};

// The Lesser powers bot (a trial, off unless a game is started with it): one bot plays every lesser power in turn, one free move each at the end of a round.
// rethink: rounds a goal lasts. need: the might that lifts a power to the edge of godhood; it takes a throne a round later unless a god pulls it back under.
// flock: towns within `near` hexes that make a round of worship worth 1 more. reach: how far it looks for a god to have a child with. child and risen: might from
// a demigod born to it, and more when that demigod becomes a god. strike and bind: might a god's failed attack, or a court by its patron, takes from it. ward: the most it adds to its defense.
// fear: how close to `need` a power may come before AI gods try to hold it down.
export const POWER_WILL = { rethink: 3, need: 10, flock: 3, near: 3, reach: 6, child: 2, risen: 3, strike: 2, bind: 2, ward: 2, fear: 4 };
// domains (that suit the kind of power) make a goal likelier.
export const POWER_GOALS = {
  rise: { name: 'Reach for godhood', did: 'gathered worshippers', wants: 'gather worshippers and rise to godhood', text: `It draws worshippers: 1 might, or 2 with ${POWER_WILL.flock} or more towns within ${POWER_WILL.near} hexes.`, domains: ['War', 'Draconic', 'Flame', 'Tempest', 'Chaos', 'Astral', 'Death'] },
  child: { name: 'Seek a child', did: 'offered a god a child', wants: 'have a demigod child with a god', text: `It gives 1 favour to a god within ${POWER_WILL.reach} hexes that has no demigod by a lesser power, so that the two can raise one. Its wrath is set aside.`, domains: ['Life', 'Nature', 'Moon', 'Spirit', 'Trickery', 'Travel'] },
  ward: { name: 'Ward itself', did: 'warded themselves', wants: 'guard itself against the gods', text: `After a god strikes it, it adds 1 to its defense, up to ${POWER_WILL.ward} more.`, domains: ['Earth', 'Forge', 'Frost', 'Grave', 'Arcana'] },
};

export const CULT_ROUNDS = 2; // a cult nobody answers rises after this many rounds
export const PEACEFUL = ['Peace']; // these gods' peoples never start wars

// Events rolled at the start of each round after the first. Effects live in game.js (applyEvent).
export const EVENTS = {
  flood: { name: 'Great Flood', text: 'Rivers burst their banks. Settlements nearby lose 1 fortification, and the low land around turns to swamp.' },
  monsters: { name: 'Monster Invasion', text: 'A monster horde makes its lair here. Neighbouring settlements lose 1 fortification until it is driven out.' },
  prophet: { name: 'A Prophet Speaks', text: 'A mortal prophet whispers the location of a hidden wonder to one god.' },
  newrace: { name: 'A New People Arises', text: 'An independent people appears, belonging to no god.' },
  quake: { name: 'Earthquake', text: 'The land heaves up into hills or mountains.' },
  harvest: { name: 'Golden Harvest', text: 'Settlements here and nearby grow strong (+1 fortification).' },
  rift: { name: 'Planar Rift', text: 'A rift to another plane tears open, and things come through until a god closes it.' },
  plague: { name: 'Plague', text: 'Disease sweeps the region. A settlement here is lost if it has no fortifications.' },
  eruption: { name: 'Eruption', text: 'A volcano erupts, burying the nearest settlement\'s defenses, and ash turns the land around it to wastes.' },
  civilwar: { name: 'Civil War', text: 'The largest state, if it has 4 or more settlements, splits in two; half becomes independent.' },
  godlike: { name: 'A Godlike Being', text: 'A dragon or kraken reaches for an empty throne. Slay it within 2 rounds, or it takes the domain.' },
  evil: { name: 'The Seals Weaken', text: 'A sealed ancient evil wakes.' },
  cataclysm: { name: 'Cataclysm', text: 'The land breaks. A hex sinks beneath the waves.' },
  undead: { name: 'The Dead Walk', text: 'Undead rise here and act like a monster horde.' },
  demigod: { name: 'A Demigod Is Born', text: 'A child of gods and mortals comes of age: a new lesser power, a demigod hero, that any god may court.' },
  rusting: { name: 'The Rusting', text: 'The forest around the nearest ruin turns to scrap and dies back to grassland, and settlements within 1 hex of that ruin lose a wall.' },
  longwinter: { name: 'The Winter That Hid the Sun', text: 'Every settlement in tundra, taiga or ice loses a wall, and each god whose cold towns are struck loses 1 Divine Power as the farms fail.' },
  stars: { name: 'Stars Fall', text: 'Hidden things within 2 hexes are revealed, and a fallen star lands nearby: whoever settles it claims its relic.' },
  bonetitan: { name: 'The Bone Titan Marches', text: 'A walking necropolis rises. It lairs like a monster horde, but walks 1 hex a round toward the nearest settlement until it is slain.' },
  elffall: { name: 'The Fall of the Elf City', text: 'The ward on the nearest wonder fails: settlements within 1 hex of it lose a wall, and a monster horde spills out beside it.' },
  shaking: { name: 'The Shaking Plague', text: 'The nearest settlement falls sick and loses a wall each round, until a Life god holds a settlement within 3 hexes of it or it has no walls left.' },
  mirrormages: { name: 'War of the Mirror-Mages', text: 'Two gods of magic (Arcana, Spellwrights, or a magic school) fall out: they roll off, and the loser\'s town nearest the winner loses a wall.' },
  knives: { name: 'The Year of Knives', text: 'Treachery in the largest state: the legends in its capital die, and the capital passes to another of its towns.' },
  skycity: { name: 'The Fall of a Flying City', text: 'A flying city crashes. The settlement here is razed, and the hex becomes ruins that hold a relic for whoever settles them.' },
  geniewar: { name: 'Genie Court War', text: 'Two gods are drawn into a war of the genie courts: for this round and the next, they get +1 to attacks and −1 defense.' },
  hagflood: { name: 'The Hag\'s Flood', text: 'A hag drowns the low coast: every lowland coastal settlement within 2 hexes loses a wall.' },
  bloodnight: { name: 'Blood Night', text: 'The living legend nearest this hex dies, and its god loses 1 Devotion.' },
  teeth: { name: 'Tide of Teeth', text: 'Sea beasts swarm the coast: coastal settlements within 3 hexes lose a wall, unless a Tempest god or the Sea King guards them.' },
  treaty: { name: 'The Treaty Broken', text: 'Giants retake the nearest independent settlement: it loses its walls, and a giant war band lairs beside it.' },
  oldward: { name: 'The Old Ward Fails', text: 'The ancient ward on the most heavily walled settlement fails: it loses 2 walls.' },
  succession: { name: 'The Giants\' Succession', text: 'Gods of giant peoples (Giants, Goliaths) get +1 to attacks for 3 rounds, but each of their settlements loses a wall.' },
  giantrank: { name: 'The Giants\' Rank Shatters', text: 'Every god of a giant people gets +1 to attacks for this round and the next.' },
  dragon: { name: 'Dragon Reprisal', text: 'A dragon takes revenge: settlements within 1 hex lose a wall, and it lairs nearby as a monster.' },
  queen: { name: 'The Queen\'s Murder', text: 'Suspicion spreads: two pacts break at random (no one counts as a betrayer).' },
  hunt: { name: 'The Great Hunt', text: 'The herds are hunted out: settlements on grassland or savanna within 3 hexes lose a wall.' },
  crash: { name: 'Speculation Crash', text: 'Each Commerce god, and each god with Merchant clans, loses 1 Divine Power.' },
  blight: { name: 'The Spell Blight', text: 'Every artifact falls dormant this round, and each living legend dies on a 1 (d6).' },
  godswalk: { name: 'Gods Walk as Mortals', text: 'Every god has 1 fewer action this round, and one god, wounded in mortal flesh, loses 2 Divine Power on a 1 (d6).' },
  deadfaith: { name: 'A Dead Faith Rises', text: 'A cult of a forgotten faith takes root in the settlement nearest a ruin. Unless answered, the town breaks away.' },
  ash: { name: 'The Black Ash Rain', text: 'The settlement nearest a volcano loses a wall.' },
  gates: { name: 'Gates Reroute', text: 'Gates open between two distant settlements of different gods: trade flows, and both gods gain 1 Divine Power (not while Commerce is unclaimed).' },
  tithe: { name: 'The Sea Claims Its Tithe', text: 'Each god with a harbor pays 1 Divine Power; every other god\'s coastal settlement within 3 hexes loses a wall.' },
  breach: { name: 'Breach from Beyond', text: 'A rift tears open as for Planar Rift, and each god with a settlement within 2 hexes of it loses 1 Divine Power.' },
  greatrift: { name: 'The Great Rift', text: 'A canyon splits the land: the settlement here, or the nearest within 1 hex, is razed, and the hex becomes a chasm.' },
  plenty: { name: 'Meteor Shower of Plenty', text: 'Up to 2 empty land hexes nearby fill with star-ore: the first god to settle each gains 1 Divine Power.' },
  drought: { name: 'The Great Drought', text: 'The rains fail: land within 2 hexes turns to desert (river banks and the far cold are spared), and settlements there lose a wall.' },
  wasting: { name: 'The Wasting', text: 'A blight withers the land: everything within 2 hexes turns to wastes, settlements there lose a wall, and tribes with no settlement scatter.' },
  oathmeet: { name: 'Oathmeet', text: 'Every 4th round, on top of the round\'s event: each god holding a pact gains 1 Devotion, and the world forgives old betrayals.' },
};

export const EVENT_DECKS = {
  early: ['flood', 'monsters', 'prophet', 'newrace', 'quake', 'harvest', 'rift', 'stars', 'plenty', 'hunt', 'rusting', 'gates', 'hagflood', 'teeth', 'drought'],
  middle: ['plague', 'eruption', 'civilwar', 'godlike', 'monsters', 'prophet', 'rift', 'newrace', 'demigod', 'shaking', 'geniewar', 'mirrormages', 'bonetitan',
    'elffall', 'treaty', 'succession', 'giantrank', 'crash', 'deadfaith', 'ash', 'tithe', 'breach', 'queen', 'drought', 'wasting'],
  late: ['cataclysm', 'evil', 'godlike', 'civilwar', 'eruption', 'plague', 'monsters', 'longwinter', 'knives', 'skycity', 'bloodnight', 'oldward', 'dragon',
    'blight', 'godswalk', 'greatrift', 'wasting'],
};

// ---------- AI gods (PD section 8). Tune freely. ----------
// plan: intents in priority order (see INTENTS in ai.js); terrain: favored MTG land type; people: chosen-people table.
// 'power' means the domain's own action. legend: the kind of legend it raises.
export const AI_STRATEGY = {
  Arcana: { archetype: 'Seeker', terrain: 'island', people: 'Elves', legend: 'archmage', plan: ['settleMagic', 'artifact', 'power', 'fortify'] },
  Chaos: { archetype: 'Disruptor', terrain: 'swamp', people: 'Goblins', legend: 'tyrant', plan: ['attackNearest', 'power', 'settle', 'shape', 'landmark', 'spawn'] },
  Commerce: { archetype: 'Trader', terrain: 'island', people: 'Halflings', legend: 'merchant', plan: ['settleCoast', 'power', 'state', 'fortify'] },
  Darkness: { archetype: 'Lurker', terrain: 'swamp', people: 'Elves', legend: 'tyrant', plan: ['settleUnder', 'power', 'attackPeople', 'spawn'] },
  Death: { archetype: 'Reaper', terrain: 'swamp', people: 'Shadar-kai', legend: 'tyrant', plan: ['power', 'attackWeakest', 'settleRuins', 'legend'] },
  Forge: { archetype: 'Builder', terrain: 'mountain', people: 'Dwarves', legend: 'builder', plan: ['attackGrudge', 'artifact', 'power', 'fortify', 'settle'] },
  Infernal: { archetype: 'Tempter', terrain: 'mountain', people: 'Tieflings', legend: 'tyrant', plan: ['power', 'attackPeople', 'settle', 'artifact'] },
  Knowledge: { archetype: 'Scholar', terrain: 'island', people: 'Gnomes', legend: 'sage', plan: ['settleRuins', 'power', 'settleFar', 'landmark', 'state'] },
  Life: { archetype: 'Grower', terrain: 'plains', people: 'Halflings', legend: 'builder', plan: ['spawn', 'power', 'settle', 'fortify'] },
  Light: { archetype: 'Crusader', terrain: 'plains', people: 'Aasimar', legend: 'hero', plan: ['attackDark', 'attackMonster', 'power', 'legend', 'settle', 'fortify'] },
  Nature: { archetype: 'Warden', terrain: 'forest', people: 'Elves', legend: 'hero', plan: ['attackSprawl', 'power', 'shape', 'settle'] },
  Order: { archetype: 'Lawgiver', terrain: 'plains', people: 'Humans', legend: 'builder', plan: ['attackBetrayer', 'state', 'power', 'fortify', 'settle'] },
  Peace: { archetype: 'Mediator', terrain: 'plains', people: 'Firbolgs', legend: 'prophet', plan: ['attackAggressor', 'power', 'state', 'fortify', 'settle'] },
  Prophecy: { archetype: 'Seer', terrain: 'mountain', people: 'Kenku', legend: 'prophet', plan: ['fortifyEvent', 'power', 'settle', 'landmark'] },
  Spirit: { archetype: 'Shepherd', terrain: 'forest', people: 'Firbolgs', legend: 'prophet', plan: ['power', 'landmark', 'legend', 'spawn', 'settle'] },
  Tempest: { archetype: 'Stormcaller', terrain: 'island', people: 'Tritons', legend: 'hero', plan: ['settleCoast', 'power', 'attackCoast', 'fortify'] },
  Time: { archetype: 'Patient', terrain: 'mountain', people: 'Elves', legend: 'hero', plan: ['fortify', 'power', 'state', 'settle'], late: ['power', 'attackWeakest', 'legend', 'artifact'] },
  Trickery: { archetype: 'Deceiver', terrain: 'swamp', people: 'Kenku', legend: 'hero', plan: ['power', 'attackArtifact', 'settle', 'landmark'] },
  Twilight: { archetype: 'Guardian', terrain: 'forest', people: 'Satyrs', legend: 'hero', plan: ['fortifyBorder', 'attackMonster', 'power', 'state', 'settle'] },
  War: { archetype: 'Conqueror', terrain: 'plains', people: 'Orcs', legend: 'tyrant', plan: ['attackNearest', 'power', 'legend', 'attackWeakest', 'settle'] },
  Astral: { archetype: 'Stargazer', terrain: 'mountain', people: 'Aasimar', legend: 'prophet', plan: ['power', 'settleStar', 'attackMonster', 'settle'] },
  Blood: { archetype: 'Avenger', terrain: 'swamp', people: 'Lizardfolk', legend: 'tyrant', plan: ['attackGrudge', 'power', 'spawn', 'settle', 'fortify'] },
  Draconic: { archetype: 'Hoarder', terrain: 'mountain', people: 'Dragonborn', legend: 'tyrant', plan: ['artifact', 'power', 'settle', 'fortify'] },
  Earth: { archetype: 'Delver', terrain: 'mountain', people: 'Gnomes', legend: 'builder', plan: ['settleHigh', 'power', 'fortify', 'settle'] },
  Flame: { archetype: 'Firebrand', terrain: 'plains', people: 'Giants', legend: 'tyrant', plan: ['power', 'settle', 'attackNearest', 'fortify'] },
  Frost: { archetype: 'Endurer', terrain: 'mountain', people: 'Goliaths', legend: 'hero', plan: ['settleCold', 'power', 'fortify', 'settle'] },
  Grave: { archetype: 'Mourner', terrain: 'swamp', people: 'Humans', legend: 'hero', plan: ['power', 'legend', 'settleRuins', 'fortify'] },
  Moon: { archetype: 'Huntress', terrain: 'forest', people: 'Elves', legend: 'hero', plan: ['power', 'attackWeakest', 'settleCoast', 'fortify'] },
  Psychic: { archetype: 'Dreamer', terrain: 'island', people: 'Kenku', legend: 'prophet', plan: ['power', 'settle', 'fortify', 'landmark'] },
  Travel: { archetype: 'Wanderer', terrain: 'plains', people: 'Halflings', legend: 'explorer', plan: ['power', 'settleFar', 'landmark', 'fortify'] },
};

// Tarot: each AI god is dealt one card in secret, a second ambition that steers its orders and scores nothing. Shown when the game ends.
// by: what is counted (a domain's AMBITION_MEASURE, a scores() field, or TAROT_MEASURE in game.js); target: how many fulfil it by the end
// (half as many again in long games, unless fixed); plan: intents in ai.js, tried in order.
export const TAROT = {
  fool: { name: 'The Fool', text: 'Wander far: hexes between its two farthest settlements', by: 'Travel', target: 18, plan: ['settleSpan'] },
  magician: { name: 'The Magician', text: 'Hold artifacts', by: 'artifacts', target: 4, plan: ['artifact', 'attackArtifact'] },
  priestess: { name: 'The High Priestess', text: 'Win favour with lesser powers', by: 'courted', target: 2, plan: ['court', 'settlePower'] },
  empress: { name: 'The Empress', text: 'See its peoples raise buildings', by: 'buildings', target: 9, plan: ['inspire', 'settle'] },
  emperor: { name: 'The Emperor', text: 'Rule states', by: 'states', target: 2, plan: ['state', 'settleRealm'] },
  hierophant: { name: 'The Hierophant', text: 'Raise landmarks', by: 'landmarks', target: 5, plan: ['landmark'] },
  lovers: { name: 'The Lovers', text: 'Hold pacts with other gods', by: 'Peace', target: 4, fixed: true, plan: [] },
  chariot: { name: 'The Chariot', text: 'Conquer settlements by attack', by: 'War', target: 2, plan: ['attackWeakest', 'settle'] },
  strength: { name: 'Strength', text: 'Have walls across its settlements', by: 'Forge', target: 10, plan: ['fortify', 'settle'] },
  hermit: { name: 'The Hermit', text: 'Hold settlements more than 2 hexes from any other god\'s', by: 'alone', target: 9, plan: ['settleAlone'] },
  wheel: { name: 'Wheel of Fortune', text: 'Claim an empty throne', by: 'thrones', target: 1, fixed: true, plan: ['claimThrone', 'ascend', 'legend'] },
  justice: { name: 'Justice', text: 'Strike back at gods who struck it first', by: 'justice', target: 1, plan: ['attackWronged', 'settleFoe'] },
  hanged: { name: 'The Hanged Man', text: 'Serve its own peoples: Devotion', by: 'devotion', target: 10, fixed: true, plan: ['prayer', 'landmark'] },
  death: { name: 'Death', text: 'Hold settlements on or next to ruins', by: 'Death', target: 2, plan: ['settleRuins'] },
  temperance: { name: 'Temperance', text: 'Hold settlements in different biomes', by: 'Chaos', target: 5, plan: ['settleNew'] },
  devil: { name: 'The Devil', text: 'Steal or capture artifacts', by: 'Trickery', target: 1, plan: ['attackArtifact', 'settleLoot'] },
  tower: { name: 'The Tower', text: 'Strike other gods\' settlements', by: 'strikes', target: 3, plan: ['attackSprawl', 'attackNearest'] },
  star: { name: 'The Star', text: 'Hold wonders', by: 'wonders', target: 2, plan: ['settleWonder', 'settleFar'] },
  moon: { name: 'The Moon', text: 'Hold settlements on a coast or river', by: 'Commerce', target: 9, plan: ['settleCoast'] },
  sun: { name: 'The Sun', text: 'Raise legends', by: 'legends', target: 4, plan: ['legend'] },
  judgement: { name: 'Judgement', text: 'Bring down evils, monsters, rifts or would-be gods', by: 'Light', target: 2, plan: ['attackMonster'] },
  world: { name: 'The World', text: 'Hold settlements', by: 'settlements', target: 12, plan: ['settle'] },
};

// Domain pairs that make AI gods friendly or rivals (order doesn't matter). Everything else is neutral.
export const FRIENDLY_PAIRS = [['Life', 'Peace'], ['Life', 'Nature'], ['Life', 'Light'], ['Order', 'Peace'], ['Commerce', 'Peace'], ['Commerce', 'Forge'],
  ['Knowledge', 'Arcana'], ['Knowledge', 'Prophecy'], ['Forge', 'War'], ['Darkness', 'Trickery'], ['Death', 'Infernal'], ['Nature', 'Tempest'],
  ['Spirit', 'Life'], ['Twilight', 'Peace'], ['Time', 'Prophecy'], ['Grave', 'Spirit'], ['Astral', 'Arcana'], ['Psychic', 'Knowledge'], ['Travel', 'Commerce'],
  ['Flame', 'Forge'], ['Frost', 'Time'], ['Blood', 'War'], ['Earth', 'Forge'], ['Moon', 'Twilight'], ['Draconic', 'Chaos'], ['Earth', 'Nature']];
export const RIVAL_PAIRS = [['Light', 'Darkness'], ['Light', 'Infernal'], ['Light', 'Death'], ['Life', 'Death'], ['Order', 'Chaos'], ['Peace', 'War'],
  ['Knowledge', 'Trickery'], ['Nature', 'Forge'], ['Spirit', 'Infernal'], ['Twilight', 'Darkness'], ['Commerce', 'Chaos'], ['Grave', 'Death'], ['Flame', 'Frost'],
  ['Flame', 'Nature'], ['Astral', 'Infernal'], ['Moon', 'Light'], ['Blood', 'Life'], ['Psychic', 'Trickery'], ['Draconic', 'Light'], ['Travel', 'Order']];

// These gods keep pacts always, or break them on a d6 roll of at least the number.
export const PACT_KEEPERS = ['Order', 'Peace'];
export const PACT_BREAKERS = { Trickery: 5, Infernal: 5, Chaos: 4, Blood: 5 };

export const AI_GOD_NAMES = ['Vaelith', 'Orsk', 'Mirrade', 'Tolvan', 'Seshet', 'Kauros', 'Ilmara', 'Brann', 'Zephine', 'Hadrel', 'Nyxa', 'Corvane', 'Aurvane', 'Belmora',
  'Calthus', 'Daravel', 'Eskarin', 'Fyrella', 'Gorvath', 'Halcyra', 'Isenmar', 'Jorvaska', 'Keshari', 'Lunthe', 'Morwenn', 'Naxarin', 'Ostrava', 'Pyrrhane',
  'Qelara', 'Rhovan', 'Sylvane', 'Ulmeth', 'Vorrel', 'Wyndra', 'Xandrel', 'Yselle', 'Zorath', 'Ashkavar', 'Bryndolf', 'Cassivane', 'Drovenna', 'Elbrecht',
  'Fenmora', 'Galdris', 'Harvethe', 'Ixmara', 'Jedrun', 'Kolvane', 'Lirasel', 'Morrigath', 'Nethrin', 'Orvane', 'Phelor', 'Quorin', 'Rasmeth', 'Sevrin',
  'Tavorra', 'Uldane', 'Valkrae', 'Wenhaldt', 'Yrsolde', 'Zhaelos'];
// An AI god's title joins a word from each of its two drafted thrones: the first throne's [0] and the second's [1], as in "the Ember-Smith".
// A claimed third throne adds its [1]: "the Ember-Smith and Warlord".
export const DOMAIN_TITLES = {
  Arcana: ['Spell', 'Mage'], Chaos: ['Havoc', 'Breaker'], Commerce: ['Coin', 'Merchant'], Darkness: ['Shadow', 'Shade'], Death: ['Bone', 'Reaper'],
  Forge: ['Iron', 'Smith'], Infernal: ['Hell', 'Fiend'], Knowledge: ['Lore', 'Sage'], Life: ['Bloom', 'Healer'], Light: ['Sun', 'Lantern'],
  Nature: ['Thorn', 'Hunter'], Order: ['Oath', 'Judge'], Peace: ['Calm', 'Dove'], Prophecy: ['Omen', 'Oracle'], Spirit: ['Soul', 'Shepherd'],
  Tempest: ['Storm', 'Thunderer'], Time: ['Hour', 'Elder'], Trickery: ['Mask', 'Trickster'], Twilight: ['Dusk', 'Gatekeeper'], War: ['Battle', 'Warlord'],
  Astral: ['Star', 'Voidwalker'], Blood: ['Crimson', 'Avenger'], Draconic: ['Dragon', 'Wyrm'], Earth: ['Stone', 'Titan'], Flame: ['Ember', 'Firebrand'],
  Frost: ['Ice', 'Winterlord'], Grave: ['Tomb', 'Gravewarden'], Moon: ['Lunar', 'Moonchild'], Psychic: ['Mind', 'Dreamer'], Travel: ['Road', 'Wanderer'],
};
