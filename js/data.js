// Draft rules content from the Godstein Product Definition. Tune freely.

export const DOMAINS = ['Arcana', 'Chaos', 'Commerce', 'Darkness', 'Death', 'Forge', 'Infernal', 'Knowledge', 'Life', 'Light',
  'Nature', 'Order', 'Peace', 'Prophecy', 'Spirit', 'Tempest', 'Time', 'Trickery', 'Twilight', 'War'];

// Symbol and one-line portfolio for each domain card in the draft.
export const DOMAIN_INFO = {
  Arcana: ['✦', 'Magic, ley lines and spellcraft'], Chaos: ['✺', 'Change, upheaval and wild luck'], Commerce: ['⚖', 'Trade, coin and roads'],
  Darkness: ['☾', 'Night, shadow and hidden things'], Death: ['☠', 'The dead and what lies beyond'], Forge: ['⚒', 'Craft, metal and artifacts'],
  Infernal: ['♆', 'Fire below, pacts and demons'], Knowledge: ['❦', 'Lore, secrets and discovery'], Life: ['❀', 'Birth, growth and healing'],
  Light: ['☀', 'Sun, truth and revelation'], Nature: ['❧', 'Wild lands, beasts and the shape of the world'], Order: ['⚜', 'Law, oaths and pacts'],
  Peace: ['☮', 'Harmony, treaties and rest'], Prophecy: ['◉', 'Omens, fate and foresight'], Spirit: ['❖', 'Souls, ancestors and dreams'],
  Tempest: ['☈', 'Storms, seas and sky'], Time: ['⧗', 'Ages, mountains and memory'], Trickery: ['♠', 'Lies, luck and disguise'],
  Twilight: ['◐', 'Dusk, thresholds and balance'], War: ['⚔', 'Conquest, armies and glory'],
};

export const NATURAL_DOMAINS = ['Light', 'Darkness', 'Time', 'Tempest', 'Nature', 'Twilight'];

export const UNCLAIMED_EFFECTS = {
  Order: 'No law binds the gods: pacts can\'t be enforced, and the monthly god action is chosen at random.',
  Chaos: 'The world is rigid: events are milder, but taking new territory costs 1 extra action.',
  Life: 'Peoples grow slowly: spawning a people costs 1 extra action.',
  Death: 'The dead don\'t rest: undead events are added to the event deck.',
  Light: 'The world starts in shadow: underground and night-dwelling peoples get a head start.',
  Darkness: 'There is nowhere to hide: hidden settlements and secret orders are revealed sooner.',
  Nature: 'Terrain is wild: wild monsters roam unclaimed hexes.',
  Time: 'The world\'s age is unknown: the number of rounds was rolled.',
  Knowledge: 'Secrets stay buried: no action can reveal hidden information.',
  Commerce: 'There is no trade: peoples can\'t trade until a god claims the domain.',
  Forge: 'Crafting is hard: making an artifact costs 1 extra action.',
  Arcana: 'Magic is wild: roll for each artifact\'s effect when it is used.',
  Peace: 'Every round starts with one border clash.',
  War: 'Conflicts drag on: attacks need 2 actions to take a hex.',
};

export const ALIGNMENTS = ['Lawful Good', 'Neutral Good', 'Chaotic Good', 'Lawful Neutral', 'True Neutral', 'Chaotic Neutral',
  'Lawful Evil', 'Neutral Evil', 'Chaotic Evil'];

// Magic: The Gathering land types, as on the god sheet.
export const GOD_TERRAINS = ['plains', 'island', 'swamp', 'mountain', 'forest'];

// Okabe-Ito palette: stays distinct for colour-blind players. Each god also gets a letter on the map.
export const GOD_COLORS = ['#E69F00', '#56B4E9', '#CC79A7', '#F0E442', '#D55E00', '#FFFFFF'];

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

export const WONDERS = ['Weather Stone', 'Fountain of Youth', 'Healing Gardens', 'Dream Grove', 'Arcane Well'];

export const ANCIENT_ARTIFACTS = ['the Shattered Crown', 'the Ninth Key', 'a Starmetal Blade', 'the Drowned Bell', 'the Mirror of Ages',
  'the Ember Chalice', 'a Precursor Lens', 'the Silent Horn'];

export const ANCIENT_EVILS = ['the Hollow King', 'the Worm Beneath', 'the Pale Choir', 'the Hunger in the Ice', 'the Ash Leviathan'];

export const ACTIONS = {
  settle: { name: 'Found a settlement', help: 'Found a settlement of your people on a land hex. Reveals wonders and ruins there.' },
  spawn: { name: 'Spawn a people', help: 'Create a new people (race or group) in a land hex. Your first becomes your chosen people.' },
  fortify: { name: 'Fortify a settlement', help: 'Add +1 defense to one of your settlements.' },
  attack: { name: 'Attack', help: 'Send armies at another god\'s settlement, a monster or an awakened evil. Stack attacks for strength.' },
  shape: { name: 'Shape terrain', help: 'Change a land hex\'s biome or relief.' },
  landmark: { name: 'Create a landmark', help: 'Raise a named landmark in a hex.' },
  state: { name: 'Found a state', help: 'Unite your nearby settlements into a state with a border; this hex is its capital.' },
  artifact: { name: 'Make an artifact', help: 'Craft a named artifact in one of your settlements.' },
  legend: { name: 'Raise a legend', help: 'A hero, builder, prophet or tyrant rises among your people (2 actions).' },
  custom: { name: 'Something creative', help: 'Describe anything else. The table (or Arbiter) settles what it does.' },
};

export const LEGEND_KINDS = ['hero', 'builder', 'prophet', 'tyrant'];

// Events rolled at the start of each round after the first. Effects live in game.js (applyEvent).
export const EVENTS = {
  flood: { name: 'Great Flood', text: 'Rivers burst their banks. Settlements nearby lose 1 fortification.' },
  monsters: { name: 'Monster Invasion', text: 'A monster horde makes its lair here. Neighbouring settlements lose 1 fortification until it is driven out.' },
  prophet: { name: 'A Prophet Speaks', text: 'A mortal prophet whispers the location of a hidden wonder to one god.' },
  newrace: { name: 'A New People Arises', text: 'An independent people appears, belonging to no god.' },
  quake: { name: 'Earthquake', text: 'The land heaves up into hills or mountains.' },
  harvest: { name: 'Golden Harvest', text: 'Settlements here and nearby grow strong (+1 fortification).' },
  rift: { name: 'Planar Rift', text: 'A rift to another plane tears open.' },
  plague: { name: 'Plague', text: 'Disease sweeps the region. A settlement here is lost if it has no fortifications.' },
  eruption: { name: 'Eruption', text: 'A volcano erupts, burying the nearest settlement\'s defenses.' },
  civilwar: { name: 'Civil War', text: 'The largest state splits in two; half becomes independent.' },
  godlike: { name: 'A Godlike Being', text: 'A dragon or kraken claims to be a god. An empty throne beckons.' },
  evil: { name: 'The Seals Weaken', text: 'A sealed ancient evil wakes.' },
  cataclysm: { name: 'Cataclysm', text: 'The land breaks. A hex sinks beneath the waves.' },
  undead: { name: 'The Dead Walk', text: 'Undead rise here and act like a monster horde.' },
};

export const EVENT_DECKS = {
  early: ['flood', 'monsters', 'prophet', 'newrace', 'quake', 'harvest', 'rift'],
  middle: ['plague', 'eruption', 'civilwar', 'godlike', 'monsters', 'prophet', 'rift', 'newrace'],
  late: ['cataclysm', 'evil', 'godlike', 'civilwar', 'eruption', 'plague', 'monsters'],
};

// ---------- AI gods (PD section 8). Tune freely. ----------
// plan: intents in priority order (see INTENTS in ai.js); terrain: favored MTG land type; people: chosen-people table.
export const AI_STRATEGY = {
  Arcana: { archetype: 'Seeker', terrain: 'island', people: 'Elves', plan: ['settleMagic', 'artifact', 'fortify'] },
  Chaos: { archetype: 'Disruptor', terrain: 'swamp', people: 'Goblins', plan: ['attackNearest', 'settle', 'shape', 'landmark', 'spawn'] },
  Commerce: { archetype: 'Trader', terrain: 'island', people: 'Halflings', plan: ['settleCoast', 'state', 'fortify'] },
  Darkness: { archetype: 'Lurker', terrain: 'swamp', people: 'Drow', plan: ['settleUnder', 'attackPeople', 'spawn'] },
  Death: { archetype: 'Reaper', terrain: 'swamp', people: 'Shadar-kai', plan: ['attackWeakest', 'settleRuins', 'legend'] },
  Forge: { archetype: 'Builder', terrain: 'mountain', people: 'Dwarves', plan: ['attackGrudge', 'fortify', 'artifact', 'settle'] },
  Infernal: { archetype: 'Tempter', terrain: 'mountain', people: 'Tieflings', plan: ['attackPeople', 'settle', 'artifact'] },
  Knowledge: { archetype: 'Scholar', terrain: 'island', people: 'Gnomes', plan: ['settleRuins', 'settleFar', 'landmark', 'state'] },
  Life: { archetype: 'Grower', terrain: 'plains', people: 'Halflings', plan: ['spawn', 'settle', 'fortify'] },
  Light: { archetype: 'Crusader', terrain: 'plains', people: 'Aasimar', plan: ['attackDark', 'attackMonster', 'settle', 'fortify'] },
  Nature: { archetype: 'Warden', terrain: 'forest', people: 'Wood elves', plan: ['attackSprawl', 'shape', 'settle'] },
  Order: { archetype: 'Lawgiver', terrain: 'plains', people: 'Humans', plan: ['attackBetrayer', 'state', 'fortify', 'settle'] },
  Peace: { archetype: 'Mediator', terrain: 'plains', people: 'Firbolgs', plan: ['attackAggressor', 'state', 'fortify', 'settle'] },
  Prophecy: { archetype: 'Seer', terrain: 'mountain', people: 'Kenku', plan: ['fortifyEvent', 'settle', 'landmark'] },
  Spirit: { archetype: 'Shepherd', terrain: 'forest', people: 'Firbolgs', plan: ['landmark', 'spawn', 'settle'] },
  Tempest: { archetype: 'Stormcaller', terrain: 'island', people: 'Tritons', plan: ['settleCoast', 'attackCoast', 'fortify'] },
  Time: { archetype: 'Patient', terrain: 'mountain', people: 'Elves', plan: ['fortify', 'state', 'settle'], late: ['attackWeakest', 'legend', 'artifact'] },
  Trickery: { archetype: 'Deceiver', terrain: 'swamp', people: 'Kenku', plan: ['attackArtifact', 'settle', 'landmark'] },
  Twilight: { archetype: 'Guardian', terrain: 'forest', people: 'Satyrs', plan: ['fortifyBorder', 'attackMonster', 'state', 'settle'] },
  War: { archetype: 'Conqueror', terrain: 'plains', people: 'Orcs', plan: ['attackNearest', 'attackWeakest', 'settle'] },
};

// Domain pairs that make AI gods friendly or rivals (order doesn't matter). Everything else is neutral.
export const FRIENDLY_PAIRS = [['Life', 'Peace'], ['Life', 'Nature'], ['Life', 'Light'], ['Order', 'Peace'], ['Commerce', 'Peace'], ['Commerce', 'Forge'],
  ['Knowledge', 'Arcana'], ['Knowledge', 'Prophecy'], ['Forge', 'War'], ['Darkness', 'Trickery'], ['Death', 'Infernal'], ['Nature', 'Tempest'],
  ['Spirit', 'Life'], ['Twilight', 'Peace'], ['Time', 'Prophecy']];
export const RIVAL_PAIRS = [['Light', 'Darkness'], ['Light', 'Infernal'], ['Light', 'Death'], ['Life', 'Death'], ['Order', 'Chaos'], ['Peace', 'War'],
  ['Knowledge', 'Trickery'], ['Nature', 'Forge'], ['Spirit', 'Infernal'], ['Twilight', 'Darkness'], ['Commerce', 'Chaos']];

// These gods keep pacts always, or break them on a d6 roll of at least the number.
export const PACT_KEEPERS = ['Order', 'Peace'];
export const PACT_BREAKERS = { Trickery: 5, Infernal: 5, Chaos: 4 };

export const AI_GOD_NAMES = ['Vaelith', 'Orsk', 'Mirrade', 'Tolvan', 'Seshet', 'Kauros', 'Ilmara', 'Brann', 'Zephine', 'Hadrel', 'Nyxa', 'Corvane'];
export const AI_EPITHETS = ['the Unseen', 'the Old', 'of the Long Road', 'the Bright-Eyed', 'Who Waits', 'the Many-Handed', 'of Salt and Ash', 'the Quiet'];
