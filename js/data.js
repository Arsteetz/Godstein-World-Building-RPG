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
  Arcana: { passive: 'Artifacts cost you 1 action less. Your settlements on ley lines get +1 defense. A rift next to your settlement is bound to you: nothing comes through, and it gives you 1 Divine Power a round.', action: 'ley' },
  Chaos: { passive: 'Wild luck: your attacks roll a d10 instead of a d6. +1 Divine Power for every 2 different biomes your settlements stand in.', action: 'upheaval' },
  Commerce: { passive: '+1 Divine Power for every 4 of your settlements on a coast or river.', action: 'market' },
  Darkness: { passive: 'Attacks on your settlements roll −1. +1 Divine Power for each settlement you take from another god, by any means.', action: 'corrupt' },
  Death: { passive: '+1 to attacks on unwalled settlements. +1 Divine Power whenever a settlement within 3 hexes of yours is razed or taken from another god.', action: 'raise' },
  Forge: { passive: 'Artifacts cost you 1 action less. Fortifying on hills, mountains or volcanic land adds 2 walls.', action: 'hall' },
  Infernal: { passive: '+1 Divine Power for each of your settlements on volcanic land or within 2 hexes of a volcano, chasm or rift. A rift next to your settlement is bound to you: nothing comes through, and it gives you 1 Divine Power a round.', action: 'bargain' },
  Knowledge: { passive: 'Your settlements uncover wonders, ruins and thrones within 1 hex.', action: 'lore' },
  Life: { passive: 'Your peoples spread every round, and plague never razes your settlements.', action: 'bloom' },
  Light: { passive: '+2 to attacks on evils, monsters, rifts, would-be gods and gods of Darkness, Death or Infernal. +1 Divine Power for each evil, monster, rift or would-be god you help bring down.', action: 'dawn' },
  Nature: { passive: 'You pick the world. Your settlements in forest, taiga, jungle and swamp get +1 defense; settling jungle costs no extra. +1 Divine Power for every 6 hexes of forest, taiga, jungle or swamp your peoples live in.', action: 'beasts' },
  Order: { passive: 'Each of your states is worth 3 more Divine Power.', action: 'law' },
  Peace: { passive: 'Your settlements get +1 defense for each pact you hold (up to +2).', action: 'broker' },
  Prophecy: { passive: 'You learn what next round\'s event is and where it strikes. +1 Divine Power each time it strikes another god\'s settlement.', action: 'ward' },
  Spirit: { passive: '+1 Divine Power for every 2 landmarks you raise.', action: 'convert' },
  Tempest: { passive: 'Your coastal settlements get +1 defense, and your attacks on coastal settlements +1.', action: 'storm' },
  Time: { passive: 'Unspent actions are saved for later rounds (up to 3 saved).', action: 'erode' },
  Trickery: { passive: '+2 on clash roll-offs. +2 Divine Power for each artifact you steal or capture.', action: 'steal' },
  Twilight: { passive: 'Your settlements with no walls still get +1 defense. +1 Divine Power for each of your settlements within 2 hexes of another god\'s, and +1 each time one of your settlements holds against an attack, and for each evil, monster, rift or would-be god you help bring down.', action: 'sanctuary' },
  War: { passive: '+1 to all your attacks. +1 Divine Power for every 2 settlements you conquer.', action: 'warhost' },
  Astral: { passive: 'Your attacks always count as coming from next door (+1), however far they reach. Each of your settlements on a fallen star is worth 3 more Divine Power.', action: 'starfall' },
  Blood: { passive: 'Blood feud: +2 to your attacks on gods who attacked you in the last 2 rounds, and +2 Divine Power when you take a settlement from one.', action: 'bloodrite' },
  Draconic: { passive: 'Dragon\'s hoard: artifacts cost you 1 action less, each is worth 2 Divine Power however many you hold, and your settlements holding one get +1 defense.', action: 'dragonfire' },
  Earth: { passive: 'You may settle mountains. +1 Divine Power for every 4 of your settlements on hills or mountains.', action: 'upthrust' },
  Flame: { passive: '+1 Divine Power for every 5 woodland hexes you burn. +1 to your attacks on settlements with walls. When you conquer a settlement, every settlement next to it that isn\'t yours loses a wall.', action: 'wildfire' },
  Frost: { passive: 'Your settlements in tundra or taiga get +1 defense. +1 Divine Power for every 3 of your settlements in tundra or taiga.', action: 'glacier' },
  Grave: { passive: 'When one of your legends dies, it is laid in a tomb where it lived. Each of your tombs is worth 1 more Divine Power. The walking dead never harm your settlements on or next to a tomb.', action: 'inter' },
  Moon: { passive: 'Full moon (even rounds): +2 to your attacks. New moon (odd rounds): your peoples spread from every settlement.', action: 'madden' },
  Psychic: { passive: 'At the end of each round, you draw 1 Divine Power from the leading god if they lead you by 5 or more.', action: 'dream' },
  Travel: { passive: 'You may act in 4 hexes a round, not 3.', action: 'waystation' },
};

// Chosen-people builder: pick 2 traits from the shared ones and those of your domains. Effects live in game.js.
export const PEOPLE_TRAITS = {
  seafarers: { name: 'Seafarers', text: 'Coastal settlements get +1 defense.' },
  hardy: { name: 'Hardy', text: 'Settling desert or jungle costs no extra action.' },
  warlike: { name: 'Warlike', text: '+1 to all your attacks.' },
  masons: { name: 'Masons', text: 'New settlements start with 1 wall.' },
  fertile: { name: 'Fertile', text: 'Your people spread every round.' },
  devout: { name: 'Devout', text: '+1 Divine Power for every 4 settlements.' },
  mountainfolk: { name: 'Mountainfolk', text: 'Can settle mountains; +1 defense on hills and mountains.' },
  stealthy: { name: 'Stealthy', text: 'Attacks on your settlements roll −1.' },
  spellwrights: { name: 'Spellwrights', domain: 'Arcana', text: 'Settlements on a ley line are worth +1 Divine Power.' },
  shapechangers: { name: 'Shapechangers', domain: 'Chaos', text: 'Settle any land, mountains too, at the base cost.' },
  merchants: { name: 'Merchant clans', domain: 'Commerce', text: '+1 Divine Power for each pact you hold.' },
  underfolk: { name: 'Underfolk', domain: 'Darkness', text: 'Attacks on settlements in hills, mountains or next to a chasm roll −2.' },
  deathless: { name: 'Deathless', domain: 'Death', text: 'Plague, evils and beasts batter your settlements but never raze them.' },
  smiths: { name: 'Smiths', domain: 'Forge', text: 'Making an artifact costs 1 action less.' },
  hellborn: { name: 'Hellborn', domain: 'Infernal', text: '+1 defense in desert and volcanic land; eruptions don\'t harm you.' },
  loremasters: { name: 'Loremasters', domain: 'Knowledge', text: 'Your settlements uncover wonders, ruins and thrones within 1 hex.' },
  healers: { name: 'Healers', domain: 'Life', text: 'Plague and the walking dead never harm your settlements.' },
  sunborn: { name: 'Sunborn', domain: 'Light', text: '+2 to attacks on evils, monsters and would-be gods.' },
  wildfolk: { name: 'Wildfolk', domain: 'Nature', text: 'Settling jungle costs no extra; +1 defense in forest, taiga, jungle and swamp.' },
  lawbound: { name: 'Lawbound', domain: 'Order', text: 'Each of your states is worth 2 more Divine Power.' },
  gentle: { name: 'Gentlefolk', domain: 'Peace', text: 'Founding a settlement next to an independent one wins it over.' },
  augurs: { name: 'Augurs', domain: 'Prophecy', text: 'You learn what next round\'s event is and where it strikes.' },
  ancestral: { name: 'Ancestor-callers', domain: 'Spirit', text: 'Each of your landmarks is worth +1 Divine Power.' },
  stormriders: { name: 'Stormriders', domain: 'Tempest', text: '+1 to attacks on coastal settlements; coastal settlements +1 defense.' },
  longlived: { name: 'Long-lived', domain: 'Time', text: 'Your legends live 2 rounds longer.' },
  thieves: { name: 'Thieves', domain: 'Trickery', text: 'Attacking a settlement that holds an artifact steals one, even if the attack fails.' },
  wardens: { name: 'Wardens', domain: 'Twilight', text: 'Settlements with no walls still get +1 defense.' },
  berserkers: { name: 'Berserkers', domain: 'War', text: '+2 to all your attacks, but −1 defense.' },
  starsworn: { name: 'Starsworn', domain: 'Astral', text: '+3 to attacks on planar rifts and would-be gods.' },
  kinfolk: { name: 'Close kin', domain: 'Blood', text: 'Your settlements next to another of yours get +1 defense.' },
  dragonblooded: { name: 'Dragonblooded', domain: 'Draconic', text: 'Your settlements holding an artifact get +1 defense.' },
  delvers: { name: 'Delvers', domain: 'Earth', text: 'Your settlements on hills or mountains get +1 defense.' },
  firebrands: { name: 'Firebrands', domain: 'Flame', text: '+1 to attacks on settlements with walls.' },
  winterfolk: { name: 'Winterfolk', domain: 'Frost', text: '+1 defense in tundra, taiga, hills and mountains; storms don\'t harm you.' },
  tombkeepers: { name: 'Tomb-keepers', domain: 'Grave', text: 'Your settlements on or next to a tomb get +1 defense, and the walking dead never harm them.' },
  werefolk: { name: 'Werefolk', domain: 'Moon', text: '+2 to attacks on full moons (even rounds).' },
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
  underdark: { name: 'Underdark', race: 'Drow', text: 'Your settlements in hills or mountains get +1 defense, or +2 on or next to a chasm.' },
  raven: { name: 'The Raven\'s due', race: 'Shadar-kai', text: '+1 Divine Power each time one of your settlements is razed or taken from you.' },
  titans: { name: 'Giant strength', race: 'Giants', text: '+1 to attacks of strength 2 or more (stacked attacks or a warhost).' },
  tideriders: { name: 'Tide-riders', race: 'Merfolk', text: 'Your peoples spread every round from coastal settlements.' },
  devoted: { name: 'Bound by belief', race: 'A group (not a race)', text: 'Faith gives 1 Divine Power for every 4 hexes your people live in, not 5.' },
};
export const ALL_TRAITS = { ...PEOPLE_TRAITS, ...RACE_TRAITS };
// The race trait for a race as typed, e.g. 'Wood elves' finds the Elves trait. null if none fits.
export const raceTrait = (race) => {
  const r = String(race || '').toLowerCase();
  return Object.keys(RACE_TRAITS).find((k) => RACE_TRAITS[k].race.toLowerCase() === r)
    || Object.keys(RACE_TRAITS).find((k) => RACE_TRAITS[k].race !== 'A group (not a race)' && r.includes(RACE_TRAITS[k].race.toLowerCase())) || null;
};
export const RACES = ['Humans', 'Elves', 'Dwarves', 'Halflings', 'Gnomes', 'Orcs', 'Goblins', 'Tieflings', 'Aasimar', 'Dragonborn', 'Firbolgs',
  'Kenku', 'Tritons', 'Satyrs', 'Lizardfolk', 'Goliaths', 'Drow', 'Shadar-kai', 'Giants', 'Merfolk', 'A group (not a race)'];

// Artifact builder: one effect per artifact (PD section 6), shared or from the maker's domains. Effects live in game.js.
export const ARTIFACT_EFFECTS = {
  ward: { name: 'Ward', text: 'Its settlement gets +2 defense.' },
  banner: { name: 'Banner', text: '+1 to your attacks within 2 hexes of it.' },
  crown: { name: 'Crown', text: 'Worth 1 more Divine Power (3 in all).' },
  beacon: { name: 'Beacon', text: 'Each round, reveals hidden wonders, ruins and thrones within 3 hexes.' },
  harvest: { name: 'Harvest', text: 'Each round your people spread into a free hex next to it.' },
  orb: { name: 'Orb of the ley', domain: 'Arcana', text: 'Its hex and the hexes around it become ley lines; your settlements on ley lines are worth +1 Divine Power.' },
  dice: { name: 'Fate dice', domain: 'Chaos', text: 'Your attacks roll twice and keep the better roll.' },
  scales: { name: 'Golden scales', domain: 'Commerce', text: '+1 Divine Power for every pact you hold.' },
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
};

// Lesser powers (PD section 7): neutral beings that every god can court. 1 for every 3 gods; the patron (most favour, 3+) gets the boon.
export const POWER_FAVOR = { max: 5, patron: 3, power: 2, demand: 2, neglect: 3, defense: 4, slay: 4, apotheosis: 3, ascend: 6 };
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
  concord: { name: 'Concord', suits: 'Order, Peace, Commerce', claim: 'it rules 2 states, is bound by pacts to half the gods, and no god has attacked it in 3 rounds',
    text: 'Rule 2 states, hold pacts with at least half the other gods, and suffer no attack on your lands by a god for 3 rounds.',
    win: 'keeps the Concord for a full round: the gods choose its law and its peace!' },
  faith: { name: 'Faith', suits: 'Life, Spirit, Nature, Moon', claim: 'its peoples live on 15% of the land, it holds 3 temples, and its Devotion is 8 or more',
    text: 'Have your peoples (settlements and tribes) on 15% of the land, hold 3 temples, and keep Devotion at 8 or more.',
    win: 'keeps the Faith for a full round: the peoples of the world sing one god\'s name!' },
  wonders: { name: 'Wonders of the world', suits: 'Knowledge, Arcana, Travel', claim: 'it holds 4 wonders at once',
    text: 'Hold 4 wonders at once (a settlement on or next to each).',
    win: 'holds 4 wonders for a full round: the marvels of the world are its own!' },
  apotheosis: { name: 'Apotheosis', suits: 'Spirit, Light, Grave, Draconic', claim: 'it is patron of 3 lesser powers, or of a demigod risen from its own legend',
    text: 'Be the patron of 3 lesser powers at once, or the patron of a demigod that ascended from one of your own legends.',
    win: 'holds Apotheosis for a full round: the lesser powers kneel, and its name is sung among the gods\' own!' },
  legend: { name: 'Divine Power', suits: 'Everyone', claim: 'it has reached the Divine Power that ends an endless age',
    text: 'In an endless age, reach the Divine Power target and keep it for a round. In a game with a set length, the most Divine Power after the last round wins.',
    win: 'holds the Divine Power target for a full round and becomes the god above all gods!' },
};

// Choices for a god's domains: shared entries plus those of the given domains.
export const choicesFor = (table, domains) => Object.keys(table).filter((k) => !table[k].domain || domains.includes(table[k].domain));

export const ALIGNMENTS = ['Lawful Good', 'Neutral Good', 'Chaotic Good', 'Lawful Neutral', 'True Neutral', 'Chaotic Neutral',
  'Lawful Evil', 'Neutral Evil', 'Chaotic Evil'];

// Magic: The Gathering land types, as on the god sheet.

// Okabe-Ito palette: stays distinct for colour-blind players. Each god also gets a letter on the map.
export const GOD_COLORS = ['#E69F00', '#56B4E9', '#CC79A7', '#F0E442', '#D55E00', '#FFFFFF', '#009E73', '#BBCC33', '#B79FDD', '#A6761D'];

export const BIOMES = {
  deep: { name: 'Deep ocean', color: '#5f8aa6', terrain: 'island', defense: 0, water: true },
  coast: { name: 'Coastal sea', color: '#8fb3c8', terrain: 'island', defense: 0, water: true },
  lake: { name: 'Lake', color: '#9fc2d2', terrain: 'island', defense: 0, water: true },
  tundra: { name: 'Tundra', color: '#ece6d4', terrain: 'mountain', defense: 1, note: 'Slow growth; +1 defense' },
  taiga: { name: 'Taiga', color: '#7f9a6e', terrain: 'forest', defense: 1, note: '+1 defense; Nature bonus' },
  forest: { name: 'Temperate forest', color: '#6b9150', terrain: 'forest', defense: 1, note: '+1 defense; Nature bonus' },
  grassland: { name: 'Grassland', color: '#cdca86', terrain: 'plains', defense: 0, note: 'Peoples grow faster; easy to settle' },
  savanna: { name: 'Savanna', color: '#ddc67c', terrain: 'plains', defense: 0, note: 'Peoples grow faster; easy to settle' },
  desert: { name: 'Desert', color: '#ebdaac', terrain: 'plains', defense: 0, note: 'Settling costs 1 extra action unless on a river' },
  jungle: { name: 'Jungle', color: '#4f7a42', terrain: 'forest', defense: 1, note: '+1 defense; settling costs 1 extra action' },
  swamp: { name: 'Swamp', color: '#919072', terrain: 'swamp', defense: 1, note: 'Hard to attack; slow growth' },
  volcanic: { name: 'Volcanic land', color: '#8c5c4b', terrain: 'mountain', defense: 2, note: 'Infernal and Forge bonus; eruptions' },
};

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
  Commerce: { name: 'Ports and rivers', text: 'Hold settlements on a coast or river', steps: [5, 8, 12] },
  Darkness: { name: 'Shadow\'s reach', text: 'Take settlements from other gods, by any means', steps: [1, 2, 3] },
  Death: { name: 'City of the dead', text: 'Hold settlements on or next to ruins', steps: [1, 2, 4] },
  Forge: { name: 'Walls of stone', text: 'Have walls across your settlements', steps: [5, 10, 15] },
  Infernal: { name: 'Fire below', text: 'Hold settlements on volcanic land or within 2 hexes of a volcano, chasm or rift', steps: [1, 2, 4] },
  Knowledge: { name: 'Keeper of secrets', text: 'Learn secrets or discover wonders', steps: [2, 5, 8] },
  Life: { name: 'Fill the world', text: 'Have hexes where your peoples live', steps: [25, 45, 70] },
  Light: { name: 'Drive back the dark', text: 'Bring down evils, monsters, rifts or would-be gods', steps: [1, 2, 4] },
  Nature: { name: 'Wild places', text: 'Have forest, taiga, jungle or swamp hexes where your peoples live', steps: [10, 20, 30] },
  Order: { name: 'Rule of law', text: 'Hold settlements inside your states', steps: [3, 6, 10] },
  Peace: { name: 'Web of peace', text: 'Hold pacts with other gods', steps: [2, 3, 4] },
  Prophecy: { name: 'Fate foretold', text: 'Foresee events that strike other gods', steps: [2, 4, 7] },
  Spirit: { name: 'Sacred places', text: 'Raise landmarks', steps: [3, 5, 8] },
  Tempest: { name: 'Lords of the shore', text: 'Hold coastal settlements', steps: [4, 7, 10] },
  Time: { name: 'Old cities', text: 'Hold settlements founded 4 or more rounds ago', steps: [4, 7, 10] },
  Trickery: { name: 'Light fingers', text: 'Steal or capture artifacts', steps: [1, 2, 3] },
  Twilight: { name: 'Hold the border', text: 'Hold settlements within 2 hexes of another god\'s', steps: [1, 3, 5] },
  War: { name: 'Conqueror', text: 'Conquer settlements by attack', steps: [1, 3, 5] },
  Astral: { name: 'Fallen stars', text: 'Hold settlements on fallen stars or next to a planar rift', steps: [1, 2, 4] },
  Blood: { name: 'Blood price', text: 'Sacrifice tribes in blood rites', steps: [4, 8, 14] },
  Draconic: { name: 'Dragon\'s hoard', text: 'Hoard artifacts', steps: [2, 3, 5] },
  Earth: { name: 'Mountain halls', text: 'Hold settlements on hills or mountains', steps: [3, 5, 8] },
  Flame: { name: 'Burn it clean', text: 'Burn forest, taiga or jungle hexes with wildfire', steps: [2, 5, 9] },
  Frost: { name: 'Long winter', text: 'Hold settlements in tundra or taiga', steps: [2, 4, 7] },
  Grave: { name: 'Honored dead', text: 'Raise tombs', steps: [2, 5, 8] },
  Moon: { name: 'Tidewater', text: 'Have hexes by the sea, a lake or a river where your peoples live', steps: [8, 14, 22] },
  Psychic: { name: 'Many minds', text: 'Turn other gods\' tribes or draw Divine Power from them with your mind', steps: [2, 5, 9] },
  Travel: { name: 'Far horizons', text: 'Spread out: the hexes between your two farthest settlements', steps: [10, 15, 22] },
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
  'Land Beyond the North Wind': 'Your peoples spread every round from all your settlements in tundra and taiga.',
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
  'the Ember Chalice', 'a Precursor Lens', 'the Silent Horn',
  // From the Forgotten Realms books. Each ends in a noun that sets its relic type (see RELIC_TYPES).
  'the Crown of Horns', 'the Wyrmskull Throne', 'the Korolnor Scepter', 'the Ring of Winter', 'the Circlet of Madness', 'the Throne of the Coronal',
  'the Warhost Horn', 'the Horn of Valhalla', 'the Drum of Panic', 'the Bell of the Depths', 'the Sunglade Lyre',
  'a Chardalyn Blade', 'the Sword of Determination', 'a Sunforged Blade', 'the Dagger of Blindsight', 'the Winter Lord\'s Axe', 'the Stormking\'s Spear', 'the Hillking\'s Hammer',
  'the Shield of Missile Attraction', 'the Mantle of Eyes', 'the Dusk Aegis', 'the Cloak of the Bat',
  'the Tome of the Dragon', 'the Tablet of Fate', 'the Black Crystal Tablet', 'the Elder Rune Scroll', 'the Alcaith Grimoire',
  'the Cauldron of Floods', 'the Chalice of Angel\'s Blood', 'the Flask of the Dawn Titan', 'the Phylactery Urn', 'the Moonwell Cup',
  'the Staff of Flowers', 'the Rod of Rulership', 'the Harrow Rod', 'the Staff of the First Magus',
  'the Orb of Damara', 'the Weeping Orb', 'the Eye of the Oracle', 'the Moonfall Tear', 'the Calimemnon Crystal', 'the Pearl of Dread', 'the Gem of Brightness', 'the Heart of the Mythal',
  'the Mask of Orlgaun', 'the Idol of Scrap and Wire', 'the Weeping Idol', 'the Lantern of Honesty', 'the Mirror of Life Trapping', 'the Lantern of Nightfall',
  'the Gate Key', 'the Seal of Barriers', 'the Wyrm Rune Key', 'the Gavel Seal of Friendship', 'the Compass of the Wandering Isles'];

export const ANCIENT_EVILS = ['the Hollow King', 'the Worm Beneath', 'the Pale Choir', 'the Hunger in the Ice', 'the Ash Leviathan',
  // From the Forgotten Realms books. More are in docs/Lore_Ideas.md: seeded tests shift with this list's length, so it is held at 15.
  'the Rusting', 'the Bone Titan', 'the Three Who Died', 'the White Worm', 'the Rime Queen',
  'the Rotting War', 'the Five-Headed Queen', 'the Doom of the Sands', 'the Kraken Society', 'the Fire Primordial'];

// target: what the hex must hold (checked in game.js checkOrder). domain: only a god holding it may take the action.
export const ACTIONS = {
  settle: { name: 'Found a settlement', help: 'Found a settlement of your people on a land hex. Reveals wonders, ruins and thrones there.' },
  spawn: { name: 'Spawn a people', help: 'Create a new people (race or group) in a land hex.' },
  fortify: { name: 'Fortify a settlement', help: 'Add +1 wall to one of your settlements.' },
  attack: { name: 'Attack', help: 'Send armies at another god\'s settlement, a monster, a planar rift, a would-be god or an awakened evil. Stack attacks for strength; other gods\' attacks on the same evil add up.' },
  shape: { name: 'Shape terrain', help: 'Change a land hex\'s biome or relief.' },
  landmark: { name: 'Create a landmark', help: 'Raise a named landmark in a hex (1 Divine Power).' },
  court: { target: 'power', near: 3, name: 'Court a power', help: 'Win the favour of a lesser power within 3 hexes of your settlements (+1 favour, up to 5). The god with the most favour, 3 or more, is its patron: 2 Divine Power and its boon every round.' },
  state: { name: 'Found a state', help: 'Unite 3 or more of your settlements within reach of each other into a state with a border; this hex is its capital.' },
  artifact: { name: 'Make an artifact', help: 'Craft an artifact with one effect in one of your settlements.' },
  legend: { name: 'Raise a legend', help: 'A hero (fights evils and monsters), builder (walls and new towns), prophet (wins tribes, +1 power a round), archmage (wards its home, reveals secrets, founds a magic school) or tyrant (+2 to nearby attacks, conquers, may rebel), sage (wards its home, reveals secrets, +1 power a round), merchant prince (+1 power a round, +2 with a pact) or explorer (reveals far, founds a far town) rises among your people for 3 rounds.' },
  inspire: { target: 'own', name: 'Inspire your people', help: 'Your people raise the building you choose in this settlement (2 at most, 3 in a capital): a castle, temple, magic school, war camp, library, market hall, harbor (coast only) or barrow.' },
  cult: { target: 'cult', name: 'Answer a cult', help: 'In your own settlement, stamp out a cult. In another god\'s settlement whose cult worships you, call it to rise: the town turns to you on a 3+.' },
  claim: { name: 'Claim the throne', help: 'Take the empty throne in this hex: its domain becomes yours. You need a settlement on or next to it.' },
  ascend: { name: 'Ascension rite', help: 'Spend your whole turn in a settlement holding two of your artifacts or a living legend to reach for an unclaimed domain. The gods above answer on a 4+.' },
  ley: { domain: 'Arcana', target: 'land', name: 'Bind the ley', help: 'This hex and its neighbours become ley lines, and hidden things within 2 hexes are revealed.' },
  upheaval: { domain: 'Chaos', target: 'land', name: 'Upheaval', help: 'This hex and its neighbours change to random land, and settlements there lose a wall.' },
  market: { domain: 'Commerce', target: 'own', name: 'Open a market', help: 'Worth 1 Divine Power, plus 1 for every other settlement within 2 hexes (up to 3 in all).' },
  corrupt: { domain: 'Darkness', target: 'rival', near: 2, name: 'Corrupt', help: 'A settlement of another god within 2 hexes of yours (not a capital) turns to you on a 3+, plus 1 for each of its walls. No war, no broken pact.' },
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
  steal: { domain: 'Trickery', target: 'relic', near: 3, name: 'Steal an artifact', help: 'Take an artifact from a settlement within 3 hexes of yours on a 2+. No war, no broken pact.' },
  sanctuary: { domain: 'Twilight', target: 'town', name: 'Grant sanctuary', help: 'Any settlement gains 2 walls and can\'t be taken this round.' },
  warhost: { domain: 'War', target: 'attack', name: 'Muster a warhost', help: 'An attack that counts double.' },
  starfall: { domain: 'Astral', target: 'empty', near: 4, name: 'Call down a star', help: 'A star falls on an empty land hex within 4 hexes of yours: it leaves a fallen star (with a relic for whoever settles it), and settlements next to it that aren\'t yours lose a wall.' },
  bloodrite: { domain: 'Blood', target: 'own', name: 'Blood rite', help: 'Sacrifice 2 tribes of your people next to this settlement for 1 Divine Power.' },
  dragonfire: { domain: 'Draconic', target: 'rival', near: 2, name: 'Breathe fire', help: 'Costs 2 actions. A settlement within 2 hexes of yours that isn\'t yours loses all its walls; if it had none, it burns to ruin on a 4+.' },
  upthrust: { domain: 'Earth', target: 'land', near: 3, name: 'Raise the land', help: 'A land hex within 3 hexes of yours rises a step (lowland to hills, hills to mountains). Your settlement there gains a wall; anyone else\'s loses one.' },
  wildfire: { domain: 'Flame', target: 'land', near: 3, name: 'Set a wildfire', help: 'This hex and its neighbours burn: forest, taiga and jungle burn to grassland where your people take root, other peoples\' tribes there scatter, and settlements that aren\'t yours lose a wall.' },
  glacier: { domain: 'Frost', target: 'land', near: 2, name: 'Spread the ice', help: 'This hex and its neighbours freeze into tundra (forest, jungle and swamp into taiga), and settlements there that aren\'t yours lose a wall.' },
  inter: { domain: 'Grave', target: 'grave', name: 'Lay the dead to rest', help: 'Raise a tomb (worth 1 Divine Power) on ruins within 2 hexes of yours, claiming any relic there, or in one of your settlements, which gains a wall.' },
  madden: { domain: 'Moon', target: 'rival', near: 3, name: 'Moon-madness', help: 'Another god\'s settlement within 3 hexes of yours (not a capital) goes mad. On a full moon (even rounds) it breaks free as an independent settlement on a 3+; on a new moon it loses a wall.' },
  dream: { domain: 'Psychic', target: 'rival', near: 3, name: 'Invade dreams', help: 'Another god\'s settlement within 3 hexes of yours dreams of you: up to 3 of that god\'s tribes within 1 hex of it become your people, and it loses a wall.' },
  waystation: { domain: 'Travel', target: 'far', name: 'Found a waystation', help: 'Found a settlement on land 3 or more hexes from all of yours, mountains too. Terrain never costs extra.' },
  custom: { name: 'Something creative', help: 'Describe anything else. The table (or Arbiter) settles what it does.' },
};

export const MAX_DOMAINS = 3; // a god holds 2, and may claim one empty throne
export const LEGEND_ROUNDS = 3;

export const LEGEND_KINDS = ['hero', 'builder', 'prophet', 'archmage', 'tyrant', 'sage', 'merchant', 'explorer'];
export const LEGEND_NAMES = ['Aldric', 'Sefa', 'Morn', 'Ilya', 'Tamsin', 'Garrow', 'Odile', 'Rusk', 'Ysolde', 'Barnabus', 'Quill', 'Hesper', 'Corin', 'Mab', 'Thane', 'Wren',
  'Brisa', 'Caddoc', 'Delphine', 'Edric', 'Fenna', 'Gideon', 'Halvard', 'Isolde', 'Jory', 'Kestrel', 'Lucan', 'Maren', 'Nessa', 'Orrin', 'Perrin', 'Rhoswen',
  // From the Forgotten Realms books (some invented in their spirit).
  'Songal', 'Zengel', 'Saif', 'Calim', 'Memnon', 'Kendrick', 'Derid', 'Tristan', 'Araithe', 'Ulder', 'Dillar', 'Brevek', 'Karas', 'Manshoon',
  'Valindra', 'Akar', 'Lac', 'Eltargrim', 'Fjuran', 'Isarr', 'Duvessa', 'Echomorne', 'Sigora', 'Povari', 'Sizarak', 'Thulra', 'Kestra', 'Algar',
  'Mardon', 'Wendi', 'Folavani', 'Taydan', 'Shireen', 'Rendel', 'Raedra', 'Eldenser', 'Saerwyn', 'Mangan', 'Orrusk', 'Bruenor', 'Vajra', 'Jarant',
  'Hoch', 'Bryam', 'Jhesiyra', 'Durnan', 'Obaya', 'Wakanga', 'Esvele', 'Kressando', 'Jalester', 'Joroth', 'Helion', 'Wylynd', 'Wyllow', 'Yinark',
  'Muiral', 'Sylkress', 'Melith', 'Shunn', 'Nadia', 'Lurkana', 'Dumara', 'Drivvin', 'Erelal', 'Tendra', 'Mateen', 'Keresta', 'Fazrian', 'Valtagar',
  'Aximus', 'Xerrion', 'Dezmyr', 'Zalthar', 'Arandraya', 'Maelweene', 'Arcturia', 'Serakath', 'Fzoul', 'Ashemmi', 'Riviar', 'Velya', 'Jotan', 'Asbarode',
  'Cheiromara', 'Mortvenandi', 'Emiko', 'Meiristeena', 'Osklyn', 'Malanxa', 'Warl', 'Varkenbrand', 'Varalla', 'Endarakh', 'Gharraug', 'Athlogh', 'Roldrym', 'Harristor',
  'Alsen', 'Harlshoon', 'Calkontor', 'Sememmon', 'Quillathe', 'Brottor', 'Euphemia', 'Maurandyr', 'Callie', 'Enialis', 'Mogor', 'Jayde', 'Andegor', 'Kaladan',
  'Shabaka', 'Valmarath', 'Harshnag', 'Serissa', 'Mirran', 'Nym', 'Neri', 'Uthor', 'Guh', 'Kayalithica', 'Storvald', 'Zalto', 'Sansuri', 'Nirva',
  'Blagothkus', 'Gunvald', 'Wolvig', 'Stellok', 'Tysis', 'Wormblod', 'Vaasha', 'Lifferlas', 'Linene', 'Yarvik', 'Ossa', 'Brannoch', 'Ilsabet', 'Haldis',
  'Okoro', 'Ibrahet', 'Yseult', 'Kezmar', 'Anhuret', 'Sosselu', 'Thandrell', 'Ufemi', 'Zahrabet', 'Orik', 'Mirelle', 'Jorund', 'Vessarine', 'Telemnar',
  'Nasreen', 'Gwyddan'];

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

// Deeds a god's peoples do on their own, one a round (two when Fervent). Effects live in game.js (mortalDeed).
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
};

export const CULT_ROUNDS = 2; // a cult nobody answers rises after this many rounds
export const PEACEFUL = ['Peace']; // these gods' peoples never start wars

// Events rolled at the start of each round after the first. Effects live in game.js (applyEvent).
export const EVENTS = {
  flood: { name: 'Great Flood', text: 'Rivers burst their banks. Settlements nearby lose 1 fortification.' },
  monsters: { name: 'Monster Invasion', text: 'A monster horde makes its lair here. Neighbouring settlements lose 1 fortification until it is driven out.' },
  prophet: { name: 'A Prophet Speaks', text: 'A mortal prophet whispers the location of a hidden wonder to one god.' },
  newrace: { name: 'A New People Arises', text: 'An independent people appears, belonging to no god.' },
  quake: { name: 'Earthquake', text: 'The land heaves up into hills or mountains.' },
  harvest: { name: 'Golden Harvest', text: 'Settlements here and nearby grow strong (+1 fortification).' },
  rift: { name: 'Planar Rift', text: 'A rift to another plane tears open, and things come through until a god closes it.' },
  plague: { name: 'Plague', text: 'Disease sweeps the region. A settlement here is lost if it has no fortifications.' },
  eruption: { name: 'Eruption', text: 'A volcano erupts, burying the nearest settlement\'s defenses.' },
  civilwar: { name: 'Civil War', text: 'The largest state, if it has 4 or more settlements, splits in two; half becomes independent.' },
  godlike: { name: 'A Godlike Being', text: 'A dragon or kraken reaches for an empty throne. Slay it within 2 rounds, or it takes the domain.' },
  evil: { name: 'The Seals Weaken', text: 'A sealed ancient evil wakes.' },
  cataclysm: { name: 'Cataclysm', text: 'The land breaks. A hex sinks beneath the waves.' },
  undead: { name: 'The Dead Walk', text: 'Undead rise here and act like a monster horde.' },
  demigod: { name: 'A Demigod Is Born', text: 'A child of gods and mortals comes of age: a new lesser power, a demigod hero, that any god may court.' },
};

export const EVENT_DECKS = {
  early: ['flood', 'monsters', 'prophet', 'newrace', 'quake', 'harvest', 'rift'],
  middle: ['plague', 'eruption', 'civilwar', 'godlike', 'monsters', 'prophet', 'rift', 'newrace', 'demigod'],
  late: ['cataclysm', 'evil', 'godlike', 'civilwar', 'eruption', 'plague', 'monsters'],
};

// ---------- AI gods (PD section 8). Tune freely. ----------
// plan: intents in priority order (see INTENTS in ai.js); terrain: favored MTG land type; people: chosen-people table.
// 'power' means the domain's own action. legend: the kind of legend it raises.
export const AI_STRATEGY = {
  Arcana: { archetype: 'Seeker', terrain: 'island', people: 'Elves', legend: 'archmage', plan: ['settleMagic', 'artifact', 'power', 'fortify'] },
  Chaos: { archetype: 'Disruptor', terrain: 'swamp', people: 'Goblins', legend: 'tyrant', plan: ['attackNearest', 'power', 'settle', 'shape', 'landmark', 'spawn'] },
  Commerce: { archetype: 'Trader', terrain: 'island', people: 'Halflings', legend: 'merchant', plan: ['settleCoast', 'power', 'state', 'fortify'] },
  Darkness: { archetype: 'Lurker', terrain: 'swamp', people: 'Drow', legend: 'tyrant', plan: ['settleUnder', 'power', 'attackPeople', 'spawn'] },
  Death: { archetype: 'Reaper', terrain: 'swamp', people: 'Shadar-kai', legend: 'tyrant', plan: ['power', 'attackWeakest', 'settleRuins', 'legend'] },
  Forge: { archetype: 'Builder', terrain: 'mountain', people: 'Dwarves', legend: 'builder', plan: ['attackGrudge', 'artifact', 'power', 'fortify', 'settle'] },
  Infernal: { archetype: 'Tempter', terrain: 'mountain', people: 'Tieflings', legend: 'tyrant', plan: ['power', 'attackPeople', 'settle', 'artifact'] },
  Knowledge: { archetype: 'Scholar', terrain: 'island', people: 'Gnomes', legend: 'sage', plan: ['settleRuins', 'power', 'settleFar', 'landmark', 'state'] },
  Life: { archetype: 'Grower', terrain: 'plains', people: 'Halflings', legend: 'builder', plan: ['spawn', 'power', 'settle', 'fortify'] },
  Light: { archetype: 'Crusader', terrain: 'plains', people: 'Aasimar', legend: 'hero', plan: ['attackDark', 'attackMonster', 'power', 'legend', 'settle', 'fortify'] },
  Nature: { archetype: 'Warden', terrain: 'forest', people: 'Wood elves', legend: 'hero', plan: ['attackSprawl', 'power', 'shape', 'settle'] },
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
  Earth: { archetype: 'Delver', terrain: 'mountain', people: 'Deep gnomes', legend: 'builder', plan: ['settleHigh', 'power', 'fortify', 'settle'] },
  Flame: { archetype: 'Firebrand', terrain: 'plains', people: 'Fire giants', legend: 'tyrant', plan: ['power', 'settle', 'attackNearest', 'fortify'] },
  Frost: { archetype: 'Endurer', terrain: 'mountain', people: 'Goliaths', legend: 'hero', plan: ['settleCold', 'power', 'fortify', 'settle'] },
  Grave: { archetype: 'Mourner', terrain: 'swamp', people: 'Humans', legend: 'hero', plan: ['power', 'legend', 'settleRuins', 'fortify'] },
  Moon: { archetype: 'Huntress', terrain: 'forest', people: 'Moon elves', legend: 'hero', plan: ['power', 'attackWeakest', 'settleCoast', 'fortify'] },
  Psychic: { archetype: 'Dreamer', terrain: 'island', people: 'Kenku', legend: 'prophet', plan: ['power', 'settle', 'fortify', 'landmark'] },
  Travel: { archetype: 'Wanderer', terrain: 'plains', people: 'Halflings', legend: 'explorer', plan: ['power', 'settleFar', 'landmark', 'fortify'] },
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

export const AI_GOD_NAMES = ['Vaelith', 'Orsk', 'Mirrade', 'Tolvan', 'Seshet', 'Kauros', 'Ilmara', 'Brann', 'Zephine', 'Hadrel', 'Nyxa', 'Corvane',
  'Aurvane', 'Belmora', 'Calthus', 'Daravel', 'Eskarin', 'Fyrella', 'Gorvath', 'Halcyra', 'Isenmar', 'Jorvaska', 'Keshari', 'Lunthe',
  'Morwenn', 'Naxarin', 'Ostrava', 'Pyrrhane', 'Qelara', 'Rhovan', 'Sylvane', 'Ulmeth', 'Vorrel', 'Wyndra', 'Xandrel', 'Yselle',
  'Zorath', 'Ashkavar', 'Bryndolf', 'Cassivane', 'Drovenna', 'Elbrecht', 'Fenmora', 'Galdris', 'Harvethe', 'Ixmara', 'Jedrun', 'Kolvane',
  'Lirael', 'Morrigath', 'Nethrin', 'Orvane', 'Phelor', 'Quorin', 'Rasmeth', 'Sevrin', 'Tavorra', 'Uldane', 'Valkrae', 'Wenhaldt',
  'Yrsolde', 'Zhaelos'];
export const AI_EPITHETS = ['the Unseen', 'the Old', 'of the Long Road', 'the Bright-Eyed', 'Who Waits', 'the Many-Handed', 'of Salt and Ash', 'the Quiet', 'the Deep', 'of the First Fire', 'the Patient', 'the Hungry',
  // Original titles in the spirit of the Forgotten Realms books (none are a book god's own title).
  'the Winter-Veiled', 'Who Hides the Sun', 'the Bone-Crowned', 'Who Waits Below', 'of the Rusting Tide', 'Who Counts Teeth', 'of Broken Mirrors', 'the Unremembered',
  'the Moon-Tearful', 'Who Keeps the Horn', 'of the Last Dawn', 'the Clockwork Saint', 'the Silken Hunger', 'the Brass-Hearted', 'Who Drowns Quietly', 'the Many-Eyed',
  'of the Blood Night', 'the Hollow Crown', 'Who Bargains in Ink', 'the Ever-Watching', 'the Manyfaced', 'Who Lives in Many', 'of the Black Sun',
  'of Sealed Tongues', 'Who Pays Every Price', 'the Unsleeping', 'the Courteous Knife', 'of the Endless Stair', 'Who Listens in Shadows',
  'of the Third Harvest', 'Who Counts the Dead', 'of Rusted Iron', 'the Unforgetting', 'of Glass and Rain', 'the Last Lantern', 'Who Keeps the Wall',
  'of Ten Thousand Doors', 'the Patient Flood', 'Who Gnaws the Dark', 'the Seventh Bell', 'of Borrowed Light', 'Mother of Mists', 'the Unwritten', 'of the Long Winter',
  'Who Walks Behind', 'the Unanswering', 'Who Shattered Order', 'the Tidebound', 'of Salt and Thunder', 'the Hungering', 'Who Wears the Winter',
  'the Forge-Father', 'of Cinder and Oath', 'the Cloud-Crowned', 'Who Dreams in Stone', 'the Sleeping Titan', 'the Wyrm-Throned', 'of the Drowned Court', 'the Sundered Crown',
  'the Rimeheart', 'of the Hollow Halls', 'the Seventh Son', 'the Forgetful', 'the Twelve-Eyed'];
