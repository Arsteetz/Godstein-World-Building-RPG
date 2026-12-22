// Game rules: setup, orders, simultaneous resolution, events and scoring. No DOM here.
import { makeRng, hashString } from './rng.js';
import { DOMAINS, NATURAL_DOMAINS, GOD_COLORS, TWIN_COLORS, BIOMES, RELIEF, ACTIONS, LEGEND_KINDS, EVENTS, EVENT_DECKS, DOMAIN_TITLES, MAX_DOMAINS, HIDDEN_THRONES, LEGEND_ROUNDS, ARTIFACT_EFFECTS, AMBITIONS, AMBITION_POWER, TAROT,
  BUILDINGS, MAX_BUILDINGS, maxBuildings, CULT_ROUNDS, PEACEFUL, LEGEND_NAMES, DEVOTION, MORTAL_DEEDS, MORTAL_MOVES, SETTLE_GAP, DEEDS, POWER_WILL, POWER_GOALS, VICTORIES, PRAYER, PRAYERS, LESSER_POWERS, POWER_FAVOR, POWER_DEMANDS, PANTHEON, SCHISM, LINEAGE, LINEAGE_TRAITS, DOMAIN_VIEWS, LANDS, RIVAL_PAIRS, baseRace, PANTHEON_NAMES, QUEST, QUESTS, AI_GOD_NAMES, PEOPLE_TRAITS, ALIGNMENTS, choicesFor, RELIC_TYPES, CURSE_CHANCE, ANCIENT_ARTIFACTS, relicType, raceTrait } from './data.js';
import { generateWorld, neighbors, distance, isLand, hexLabel, habitability, travelCost, findRoutes, findProvinces } from './world.js';

export const MAX_ACTIONS = 3;
export const MAX_HEXES = 3;
export const YEARS_PER_ROUND = 50;
const MAX_BANKED = 3; // Time gods save unspent actions up to this many
const MAX_THREAT = 8;
const STATE_MIN = 3; // settlements needed to found a state
const RITE_ROLL = 4; // an ascension rite is answered on this or more (d6)
export const ART_FULL = 2; // artifacts past this many are worth 1 Divine Power each, not 2
// Base Divine Power per thing a god holds (scores() adds domain, trait and artifact bonuses). The wiki reads these too.
export const POWER = { settlement: 1, state: 3, artifact: 2, landmark: 1, wonder: 2, legend: 3, deadLegend: 1, evil: 3, faithPer: 5 }; // a claimed domain scores nothing itself: only what its passive and action earn
// Hegemony: a share of all settlements (more with few gods, and at least MIN), or of the land in your states.
export const HEGEMONY = { settlements: 0.3, perGod: 1.5, min: 6, land: 0.25 };
export const hegemonyShare = (g) => Math.max(HEGEMONY.settlements, HEGEMONY.perGod / fullGods(g).length);
export const CONCORD = { states: 2, quiet: 3 }; // plus pacts with half the other gods
export const WONDERS_WIN = 4; // wonders held at once
export const FAITH = { land: 0.15, temples: 3 }; // plus Devotion at Fervent
export const concordPacts = (g) => Math.max(1, Math.ceil((fullGods(g).length - 1) / 2));
const FOREST = ['forest', 'taiga', 'jungle', 'swamp'];
const WOODS = ['forest', 'taiga', 'jungle']; // what burns
const COLD = ['tundra', 'taiga', 'ice'];
const TAKERS = ['corrupt', 'bargain', 'convert']; // orders that take a settlement without a fight
const SHIELDED = ['corrupt', 'bargain', 'steal', 'madden', 'dream']; // Mind-shielded peoples turn these aside

// Godly children don't count as gods for win conditions until they hold a throne.
export const fullGods = (g) => g.players.filter((p) => !p.child);

const rngOf = (g) => makeRng(g.rng); // callers write back g.rng = rng.state() so saves resume the same dice

const newPlayer = (id, name, ai) => ({ id, name, color: GOD_COLORS[id], letter: (name.trim()[0] || String(id + 1)).toUpperCase(),
  hand: [], domains: [], godName: '', alignment: '', followers: '', people: { name: '', race: '' }, traits: [], artifact: '', artifactEffect: '',
  lore: '', chosen: null, raceTraits: [], secrets: [], known: [], favor: 0, tally: {}, ambitions: {}, banked: 0, devotion: DEVOTION.start, swap: null, ai });

// ais: number of AI gods added after the human players (solo mode, PD section 8).
export function newGame({ names, ais = 0, rounds = 8, diplomacyMin = 5, planningMin = 3, skipTimers = false, seed }) {
  if (names.length + ais < 1 || names.length + ais > 10) throw new Error('Godstein needs 1 to 10 gods.');
  names = [...names, ...Array(ais).fill('AI')];
  const g = {
    version: 1, rng: hashString(seed || String(Date.now())), stage: 'draft', draftIndex: 0,
    rounds, diplomacyMin, planningMin, skipTimers, solo: ais > 0, pacts: [], pantheons: [], grudges: [], round: 0, phase: null, event: null, omen: null,
    players: names.map((name, id) => newPlayer(id, name, id >= names.length - ais)),
    pool: [], unclaimed: [], world: null, mapSeeds: [], orders: {}, planIndex: 0, clashes: [], log: [], artifacts: [], states: [], legends: [], evilsDefeated: [],
  };
  const rng = rngOf(g);
  const deck = rng.shuffle(DOMAINS);
  // 30 cards: every god, up to 10, draws 3 and keeps 2.
  for (const p of g.players) p.hand = deck.splice(0, 3);
  g.mapSeeds = [1, 2, 3].map(() => `${rng.int(1e6)}`);
  g.rng = rng.state();
  return g;
}

// Fills fields added after a save was made, so older save files still load.
export function migrate(g) {
  for (const p of g.players) {
    p.traits ||= []; p.known ||= []; p.favor ||= 0; p.tally ||= {}; p.ambitions ||= {}; p.banked ||= 0; p.secrets ||= []; p.raceTraits ||= []; p.devotion ??= DEVOTION.start;
    p.people ||= { name: p.followers || '', race: '' };
    // A save file is untrusted, and colours and letters go into HTML and SVG as they are: keep them to what newGame makes.
    p.color = TWIN_COLORS[p.twin] || GOD_COLORS[p.id]; p.letter = String(g.players[p.twin]?.letter || p.letter || p.id + 1).slice(0, 1); // a twin shares its original's letter
  }
  g.pool ||= []; g.pantheons ||= [];
  for (const a of g.artifacts || []) a.type ||= relicType(a.name);
  if (g.stage === 'draft' && g.players.every((p) => p.domains.length === 2 && p.godName)) g.stage = 'maps';
  return g;
}

// ---------- God creation: keep 2, swap from the shared pool, then the god sheet ----------

export function keepDomains(g, pid, picks) {
  const p = g.players[pid];
  Object.assign(p, { domains: [...picks], discarded: p.hand.find((d) => !picks.includes(d)) });
}

// After everyone keeps 2: the discarded cards form a shared pool any god may swap from.
export function finishKeep(g) {
  g.pool = g.players.map((p) => p.discarded).filter(Boolean);
  g.stage = 'swap';
  g.draftIndex = 0;
}

// Picks are secret and simultaneous. A pool domain picked by two or more gods goes to none of them and stays an empty throne.
export function resolveSwap(g) {
  const takes = g.players.map((p) => p.swap?.take).filter(Boolean);
  const lost = [...new Set(takes.filter((d) => takes.filter((x) => x === d).length > 1))];
  for (const p of g.players) {
    const sw = p.swap;
    if (!sw?.take || !g.pool.includes(sw.take) || !p.domains.includes(sw.give)) { p.swapNote = 'You kept your domains.'; continue; }
    if (lost.includes(sw.take)) { p.swapNote = `Another god also reached for ${sw.take}, so neither of you gets it. You keep ${p.domains.join(' and ')}.`; continue; }
    p.domains = p.domains.map((d) => (d === sw.give ? sw.take : d));
    g.pool = g.pool.filter((d) => d !== sw.take).concat(sw.give);
    p.swapNote = `You traded ${sw.give} for ${sw.take}.`;
  }
  g.pool = g.pool.filter((d) => !lost.includes(d));
  for (const d of lost) log(g, `Two gods reached for ${d} at once, and it slipped from them both. Its throne stands empty.`, 'throne');
  const traded = g.players.filter((p) => p.swapNote?.startsWith('You traded')).length;
  if (traded) log(g, `${traded} god${traded > 1 ? 's' : ''} traded a domain from the pool of discarded cards.`, 'note');
  g.stage = 'sheet';
  g.draftIndex = 0;
}

export function finishDraft(g) {
  const held = new Set(g.players.flatMap((p) => p.domains));
  g.unclaimed = DOMAINS.filter((d) => !held.has(d));
  if (g.unclaimed.includes('Time') && g.rounds) {
    const rng = rngOf(g);
    g.rounds += rng.die(3) - 1; // unclaimed Time stretches the age by 0–2 rounds
    g.rng = rng.state();
  }
  g.stage = 'maps';
}

export const heldNatural = (g) => g.players.flatMap((p) => p.domains).filter((d) => NATURAL_DOMAINS.includes(d));
export const previewWorld = (g, seed) => generateWorld(seed, Math.max(3, g.players.length), heldNatural(g));
export const mapPicker = (g) => g.players.find((p) => p.domains.includes('Nature'));

export function chooseMap(g, seed) {
  g.world = previewWorld(g, seed);
  g.stage = 'play';
  g.round = 1;
  g.phase = 'diplomacy'; // no event in round 1
  const rng = rngOf(g);
  const spots = rng.shuffle(g.world.cells.filter((c) => isLand(c) && !c.feature && c.relief !== 'mountains' && !c.people));
  for (const d of rng.shuffle(g.unclaimed).slice(0, Math.round(g.unclaimed.length * HIDDEN_THRONES))) spots.pop().feature = { type: 'throne', domain: d, hidden: true };
  g.rng = rng.state();
  for (const p of g.players) addArtifact(g, { name: p.artifact || `${p.godName}'s relic`, effect: p.artifactEffect || 'crown', type: p.artifactType, god: p.id, hex: null, origin: 'Starting artifact', round: 0 });
  log(g, `The world of seed "${seed}" is chosen. Humans stir in the north and the south.`, 'world');
}

// rounds 0 = endless: the age runs until a god wins or the table ends it. Its eras last 3 rounds each, then stay late.
export const ENDLESS_TARGET = 120;
const eraLength = (g) => (g.rounds ? g.rounds / 3 : 3);
export const era = (g, round = g.round) => (round <= Math.ceil(eraLength(g)) ? 'early' : round <= Math.ceil(2 * eraLength(g)) ? 'middle' : 'late');
export const years = (round) => `${(round - 1) * YEARS_PER_ROUND}–${round * YEARS_PER_ROUND}`;
export const godName = (g, id) => (id === null || id === undefined ? 'no god' : g.players[id].godName || g.players[id].name);
const unclaimed = (g, d) => g.unclaimed.includes(d);
export const has = (g, pid, d) => pid !== null && pid !== undefined && g.players[pid].domains.includes(d);
// Counts each time a race trait changes an outcome while the round is played (not when the AI weighs plans). Returns true so it can end a condition.
let live = 0;
const fire = (g, pid, t) => { if (live) { g.fired ||= {}; g.fired[t] = (g.fired[t] || 0) + 1; } return true; };
const playing = (f) => (...a) => { live++; try { return f(...a); } finally { live--; } };
export const trait = (g, pid, t) => pid !== null && pid !== undefined && ((g.players[pid].traits || []).includes(t) || raceTrait(g.players[pid].people?.race) === t || !!g.players[pid].raceTraits?.includes(t));
const stateMin = (g, pid, hex) => STATE_MIN - (trait(g, pid, 'founders') ? 1 : 0) - (wonderNear(g, pid, 'Navel of the World', hex, 3) ? 1 : 0);
export const coastal = (w, c) => isLand(c) && neighbors(w, c.i).some((n) => w.cells[n].water === 'ocean');
const DARK = ['Darkness', 'Death', 'Infernal'];
const isDark = (g, pid) => DARK.some((d) => has(g, pid, d));
// An awake evil, a monster lair, a would-be god or a planar rift: things any god may fight, together.
export const isBeast = (c) => (c.feature?.type === 'evil' && c.feature.awake) || ['monster', 'pretender', 'rift'].includes(c.feature?.type) || (c.feature?.type === 'power' && !!c.feature.wrath);
// Anything gods fight together rather than god by god: beasts, and any lesser power (a god may slay one it isn't courting).
const fightable = (c) => isBeast(c) || c.feature?.type === 'power';
const listed = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);
const cap = (t) => t[0].toUpperCase() + t.slice(1);

function log(g, text, kind = 'note') {
  g.log.push({ round: g.round, text: cap(text), kind });
}

function addArtifact(g, a) {
  g.artifacts.push({ id: g.artifacts.length, ...a, type: RELIC_TYPES[a.type] ? a.type : relicType(a.name) });
  if (a.effect === 'orb' && a.hex !== null) placeOrb(g, a.hex);
}

function placeOrb(g, hex) {
  for (const n of [hex, ...neighbors(g.world, hex)]) if (isLand(g.world.cells[n])) g.world.cells[n].ley = true;
}

// Artifacts that work for their god right now: held in one of that god's settlements, and not dormant.
const liveArts = (g, pid) => g.artifacts.filter((a) => a.god === pid && a.hex !== null && !a.dormant && g.world.cells[a.hex].settlement?.god === pid);
export const hasArt = (g, pid, effect) => pid !== null && pid !== undefined && liveArts(g, pid).some((a) => a.effect === effect);
// Relic types: the power of each live artifact of this type near a hex (a cursed one counts twice).
const relicPower = (g, pid, type, hex, r = 0) => (pid === null || pid === undefined ? 0
  : liveArts(g, pid).filter((a) => a.type === type && (hex === undefined || distance(g.world, a.hex, hex) <= r)).reduce((t, a) => t + (a.cursed ? 2 : 1), 0));
const artNear = (g, pid, effect, hex, r) => pid !== null && pid !== undefined && liveArts(g, pid).some((a) => a.effect === effect && distance(g.world, a.hex, hex) <= r);
const nearOwn = (g, pid, hex, r) => g.world.cells.some((c) => c.settlement?.god === pid && distance(g.world, c.i, hex) <= r);
// A wonder works for the god with a settlement on it, or else next to it.
export const wonderHolder = (g, c) => c.settlement?.god ?? neighbors(g.world, c.i).map((n) => g.world.cells[n].settlement?.god).find((x) => x !== null && x !== undefined) ?? null;
const wonders = (g, name) => g.world.cells.filter((c) => c.feature?.type === 'wonder' && !c.feature.hidden && (!name || c.feature.name === name));
const wonderNear = (g, pid, name, hex, r = Infinity) => pid !== null && pid !== undefined && wonders(g, name).some((c) => distance(g.world, c.i, hex) <= r && wonderHolder(g, c) === pid);
// Lesser powers and their patrons.
export const powers = (g, kind) => g.world.cells.filter((c) => c.feature?.type === 'power' && (!kind || c.feature.kind === kind));
const patronNear = (g, pid, kind, hex, r = Infinity) => pid !== null && pid !== undefined && powers(g, kind).some((c) => c.feature.patron === pid && distance(g.world, c.i, hex) <= r);
// A colossus with a patron holds evils, monsters and beasts within 3 hexes still.
const pinned = (g, hex) => powers(g, 'colossus').some((c) => c.feature.patron !== null && !c.feature.wrath && distance(g.world, c.i, hex) <= 3);
// Open roads, trails and sea lanes that end at a settlement.
export const routesAt = (w, hex) => (w.routes || []).filter((r) => !r.cut && (r.a === hex || r.b === hex)).length;
// Pacts with full gods: a godly child's word brings no trade and no Concord.
const pactCount = (g, pid) => (g.pacts || []).filter((x) => (x.a === pid && !g.players[x.b].child) || (x.b === pid && !g.players[x.a].child)).length;

// Domains a god may claim by the Ascension rite: unclaimed ones whose throne isn't on the map (hidden thrones and would-be gods hold the rest).
export const riteDomains = (g) => g.unclaimed.filter((d) => !g.world?.cells.some((c) => c.feature?.domain === d));

// ---------- Orders ----------

// An artifact's cost before the floor of 1. Below 1, the spare discount pays Divine Power instead.
const artifactCost = (g, pid, hex) => 2 + (unclaimed(g, 'Forge') ? 1 : 0) - (['Forge', 'Arcana', 'Draconic'].some((d) => has(g, pid, d)) ? 1 : 0)
  - (wonderNear(g, pid, 'Arcane Well', hex, 3) ? 1 : 0) - (hasBuilding(g.world.cells[hex], 'school') ? 1 : 0);

// Travel's passive: the first Fortify of every even round is free, so its 4th hex is usable with 3 actions.
export const freeFortify = (g, pid) => has(g, pid, 'Travel') && g.round % 2 === 0 && !ordersFor(g, pid).some((o) => o.type === 'fortify');

export function actionCost(g, pid, type, hex) {
  const cell = g.world.cells[hex];
  let cost = 1;
  if (type === 'settle') {
    const hard = cell.biome === 'jungle' ? !(has(g, pid, 'Nature') || trait(g, pid, 'hardy'))
      : cell.biome === 'ice' ? !(has(g, pid, 'Frost') || trait(g, pid, 'hardy'))
      : cell.biome === 'wastes' || (cell.biome === 'desert' && !cell.river) ? !trait(g, pid, 'hardy') : false;
    if (hard && !trait(g, pid, 'shapechangers')) cost++;
    if (unclaimed(g, 'Frost') && ['tundra', 'taiga'].includes(cell.biome)) cost++; // ice already costs extra
    if (unclaimed(g, 'Chaos')) cost++;
  }
  if (type === 'spawn' && unclaimed(g, 'Life')) cost++;
  if (type === 'artifact') cost = Math.max(1, artifactCost(g, pid, hex));
  if ((type === 'attack' || type === 'warhost') && unclaimed(g, 'War')) cost++;
  if (type === 'legend' || type === 'dragonfire') cost = type === 'dragonfire' && trait(g, pid, 'dragonblooded') ? 1 : 2;
  if (type === 'ascend') cost = baseActions(g, pid);
  if (type === 'beget') cost = 2;
  if (type === 'fortify' && freeFortify(g, pid)) cost = 0;
  return cost;
}

// Actions this god may spend this round: 3, plus an Hourglass, plus actions a Time god saved.
export const maxHexes = (g, pid) => MAX_HEXES + (has(g, pid, 'Travel') ? 1 : 0) + (hasArt(g, pid, 'compass') ? 1 : 0) + (patronNear(g, pid, 'isle') ? 1 : 0);
const baseActions = (g, pid) => (g.players[pid].child ? PANTHEON.actions : MAX_ACTIONS);
export const maxActions = (g, pid) => baseActions(g, pid) + (hasArt(g, pid, 'hourglass') ? 1 : 0) + (has(g, pid, 'Time') ? g.players[pid].banked || 0 : 0) - (g.godswalk === g.round ? 1 : 0);

export function ordersFor(g, pid) {
  return g.orders[pid] || (g.orders[pid] = []);
}

export function budget(g, pid) {
  const orders = ordersFor(g, pid);
  return { actions: orders.reduce((s, o) => s + o.cost, 0), hexes: new Set(orders.map((o) => o.hex)).size, max: maxActions(g, pid) };
}

// The actions this god can ever take (its domains' actions included).
export const actionsFor = (g, pid) => Object.keys(ACTIONS).filter((k) => !ACTIONS[k].domain || has(g, pid, ACTIONS[k].domain));

// Is there a settlement within SETTLE_GAP hexes of this one (itself excluded)?
const crowded = (g, hex) => g.world.cells.some((c) => c.settlement && c.i !== hex && distance(g.world, c.i, hex) <= SETTLE_GAP);

function attackable(g, pid, cell) {
  const s = cell.settlement;
  return (s && s.god !== pid) || fightable(cell);
}

// Returns an error message, or null when the order is allowed.
export function checkOrder(g, pid, type, hex) {
  const cell = g.world.cells[hex];
  const a = ACTIONS[type];
  if (!a) return 'Unknown action.';
  if (a.domain && !has(g, pid, a.domain)) return `Only a god of ${a.domain} can do that.`;
  if (a.domain && type !== 'warhost' && ordersFor(g, pid).some((o) => o.type === type && o.hex === hex)) return `You already ordered ${a.name.toLowerCase()} here this round.`;
  const p = g.players[pid];
  const cost = actionCost(g, pid, type, hex);
  const b = budget(g, pid);
  if (b.actions + cost > b.max) return `That costs ${cost} action${cost > 1 ? 's' : ''}; you have ${b.max - b.actions} left.`;
  if (b.hexes >= maxHexes(g, pid) && !ordersFor(g, pid).some((o) => o.hex === hex)) return `You already act in ${maxHexes(g, pid)} hexes.`;
  const s = cell.settlement;
  const own = s && s.god === pid;
  const reach = a.near ? nearOwn(g, pid, hex, a.near) : true;
  switch (a.target || type) {
    case 'settle': case 'spawn':
      if (!isLand(cell)) return 'Pick a land hex.';
      if (s) return 'There is already a settlement here.';
      if (isBeast(cell)) return 'Something terrible lairs here. Drive it out first.';
      if (cell.feature?.type === 'power') return 'A lesser power dwells here.';
      if (cell.relief === 'mountains' && type === 'settle' && !trait(g, pid, 'mountainfolk') && !trait(g, pid, 'shapechangers') && !has(g, pid, 'Earth') && !wonderNear(g, pid, 'Halls of the Hollow Earth', hex, 3)) return 'Mountains block settling (shape the terrain first).';
      if (type === 'settle' && unclaimed(g, 'Travel') && ownCells(g, pid).length && !nearOwn(g, pid, hex, 4)) return 'Travel is unclaimed: settle within 4 hexes of your own settlements.';
      if (type === 'settle' && crowded(g, hex)) return `Too close: a god can't found a settlement within ${SETTLE_GAP} hex${SETTLE_GAP > 1 ? 'es' : ''} of another. Only peoples settling on their own may.`;
      break;
    case 'sire': {
      const why = sireBlock(g, pid);
      if (why) return why;
      if (ordersFor(g, pid).some((o) => o.type === 'sire')) return 'You are already raising a demigod this round.';
      if (!own) return 'Pick one of your own settlements.';
      if (!heroSpot(g, hex)) return 'It needs an empty land hex next to the settlement.';
      break;
    }
    case 'cradle': {
      const why = begetBlock(g, pid);
      if (why) return why;
      if (ordersFor(g, pid).some((o) => o.type === 'beget')) return 'You are already raising a godly child this round.';
      if (!isLand(cell) || s || cell.feature || cell.relief === 'mountains') return 'Pick an empty land hex (not mountains).';
      if (!nearOwn(g, pid, hex, 2)) return 'It must be within 2 hexes of one of your settlements.';
      if (crowded(g, hex)) return 'Too close to another settlement.';
      break;
    }
    case 'far':
      if (!isLand(cell) || s) return 'Pick a land hex with no settlement.';
      if (isBeast(cell) || cell.feature?.type === 'power') return 'Something lairs here. Pick another hex.';
      if (nearOwn(g, pid, hex, 2)) return 'A waystation must be 3 or more hexes from all your settlements.';
      break;
    case 'grave':
      if (cell.landmark) return 'A landmark or tomb already stands here.';
      if (!own && !(cell.feature?.type === 'ruins' && !s && nearOwn(g, pid, hex, 2))) return 'Pick one of your settlements, or ruins within 2 hexes of yours.';
      break;
    case 'fortify': case 'artifact': case 'state': case 'own':
      if (!own) return 'Pick one of your own settlements.';
      if (type === 'state' && inOwnState(g, s)) return 'This settlement already belongs to a state.';
      if (type === 'join' && s.state !== null) return 'This settlement already belongs to a state.';
      if (type === 'join' && !partnerState(g, hex)) return 'No state of a pact partner lies within 3 hexes.';
      if (type === 'inspire' && (s.buildings || []).length >= maxBuildings(s)) return `This settlement holds at most ${maxBuildings(s)} buildings${s.capital ? '' : ' (a capital holds 1 more)'}.`;
      if (type === 'state' && stateMembers(g, hex, pid).length < stateMin(g, pid, hex)) return `A state needs ${stateMin(g, pid, hex)} or more of your settlements, each within 3 hexes of another${trait(g, pid, 'delvers') ? ' (5 between hills and mountains)' : ''}.`;
      break;
    case 'ownstate':
      if (!own || s.state === null) return 'Pick one of your settlements inside a state.';
      break;
    case 'cult':
      if (!s?.cult) return 'There is no cult here.';
      if (!own && s.cult.god !== pid) return 'You can only answer a cult in your own settlement, or one that worships you.';
      if (!own && held(g, hex)) return 'This settlement can\'t be taken this round.';
      break;
    case 'power':
      if (cell.feature?.type !== 'power') return 'Pick a lesser power.';
      if (!reach && !(cell.feature.kind === 'demigod' && cell.feature.patron === pid)) return `You need a settlement within ${a.near} hexes of it.`;
      break;
    case 'attack':
      if (!attackable(g, pid, cell)) return 'Attack another god\'s or an independent settlement, a monster lair, a would-be god, a lesser power or an awakened evil.';
      if (cell.settlement && wonderNear(g, cell.settlement.god, 'Hidden Kingdom', hex, 2) && !nearOwn(g, pid, hex, 3)) return 'The Hidden Kingdom hides this settlement: only a god with a settlement within 3 hexes can find it to attack.';
      break;
    case 'shape': case 'land':
      if (!isLand(cell)) return 'Pick a land hex.';
      if (!reach) return `It must be within ${a.near} hexes of one of your settlements.`;
      break;
    case 'empty':
      if (!isLand(cell) || s || cell.feature) return 'Pick an empty land hex.';
      if (!reach) return `It must be within ${a.near} hexes of one of your settlements.`;
      break;
    case 'ruins':
      if (cell.feature?.type !== 'ruins' || s) return 'Pick ruins with no settlement on them.';
      break;
    case 'rival':
      if (!s || own) return 'Pick a settlement that isn\'t yours.';
      if (!reach) return `It must be within ${a.near} hexes of one of your settlements.`;
      if (type === 'corrupt' && (s.god === null || s.capital)) return 'Corrupt works on a settlement of another god (not a capital).';
      if (type === 'bargain' && s.capital) return 'A capital won\'t bargain.';
      if (TAKERS.includes(type) && held(g, hex)) return 'This settlement can\'t be taken this round.';
      if (['madden', 'dream'].includes(type) && s.god === null) return 'Pick a settlement of another god.';
      if (type === 'madden' && s.capital) return 'A capital keeps its wits.';
      if (SHIELDED.includes(type) && trait(g, s.god, 'telepaths')) return 'Its people are mind-shielded.';
      break;
    case 'godtown':
      if (!s || own || s.god === null) return 'Pick a settlement of another god.';
      if (hasPact(g, pid, s.god)) return 'You already have a pact with that god.';
      break;
    case 'soul': {
      const tribe = !s && cell.people && g.world.peoples.find((x) => x.id === cell.people)?.god !== pid;
      if (!tribe && !(s && s.god === null)) return 'Pick a tribe of another people, or an independent settlement.';
      if (!nearOwn(g, pid, hex, 2)) return 'It must be within 2 hexes of one of your settlements.';
      break;
    }
    case 'relic':
      if (!s || own || !g.artifacts.some((x) => x.hex === hex)) return 'Pick another god\'s settlement that holds an artifact.';
      if (!reach) return `It must be within ${a.near} hexes of one of your settlements.`;
      if (trait(g, s.god, 'telepaths')) return 'Its people are mind-shielded.';
      break;
    case 'town':
      if (!s) return 'Pick a settlement.';
      break;
    case 'legend':
      if (!own && !(cell.people && g.world.peoples.find((x) => x.id === cell.people)?.god === pid)) return 'A legend rises only where your people live.';
      if (!own && !ownCells(g, pid).length) return 'A legend needs one of your settlements to call home.';
      break;
    case 'claim': {
      const f = cell.feature;
      if (f?.type !== 'throne' || (f.hidden && !p.known.includes(hex))) return 'There is no known empty throne here.';
      if (!nearOwn(g, pid, hex, 1)) return 'You need a settlement on or next to the throne.';
      break;
    }
    case 'ascend':
      if (!own) return 'Pick one of your own settlements.';
      if (p.domains.length >= MAX_DOMAINS) return `A god can hold at most ${MAX_DOMAINS} domains.`;
      if (!riteDomains(g).length) return 'No empty throne can be reached by ritual now.';
      if (g.artifacts.filter((x) => x.hex === hex && x.god === pid).length < 2 && !g.legends.some((l) => l.alive && l.god === pid && l.hex === hex)) return 'The rite needs two of your artifacts or a living legend in this settlement.';
      break;
  }
  return null;
}

export function addOrder(g, pid, type, hex, detail = '') {
  const err = checkOrder(g, pid, type, hex);
  if (err) return err;
  ordersFor(g, pid).push({ type, hex, detail: String(detail).slice(0, 200), cost: actionCost(g, pid, type, hex) });
  return null;
}

// Hexes targeted by more than one god this round. Gods who only attack the same evil, monster or would-be god fight it together: no clash.
export function findClashes(g) {
  const byHex = new Map();
  for (const [pid, orders] of Object.entries(g.orders)) {
    for (const o of orders) {
      if (!byHex.has(o.hex)) byHex.set(o.hex, { gods: new Set(), joint: true });
      const h = byHex.get(o.hex);
      h.gods.add(+pid);
      if (!(['attack', 'warhost'].includes(o.type) && fightable(g.world.cells[o.hex]))) h.joint = false;
    }
  }
  return [...byHex].filter(([, h]) => h.gods.size > 1 && !h.joint).map(([hex, h]) => ({ hex, players: [...h.gods], winner: undefined }));
}

export const rollOff = playing((g, clash) => {
  const rng = rngOf(g);
  let rolls, best;
  do {
    rolls = clash.players.map((p) => ({ p, roll: rng.die(6) + (has(g, p, 'Trickery') ? 2 : 0) + (trait(g, p, 'mimics') && fire(g, p, 'mimics') ? 1 : 0) + relicPower(g, p, 'instrument') + (patronNear(g, p, 'trickster') ? 2 : 0) }));
    best = Math.max(...rolls.map((r) => r.roll));
  } while (rolls.filter((r) => r.roll === best).length > 1);
  g.rng = rng.state();
  clash.winner = rolls.find((r) => r.roll === best).p;
  clash.rolls = rolls;
  return clash;
});

// ---------- Pacts (solo diplomacy) ----------

const samePact = (x, a, b) => (x.a === a && x.b === b) || (x.a === b && x.b === a);
export const hasPact = (g, a, b) => (g.pacts || []).some((x) => samePact(x, a, b));
export function makePact(g, a, b) {
  if (!hasPact(g, a, b)) (g.pacts ||= []).push({ a, b, round: g.round });
  log(g, `${godName(g, a)} and ${godName(g, b)} swear a pact not to attack each other.`, 'note');
}
export function breakPact(g, a, b) {
  g.pacts = g.pacts.filter((x) => !samePact(x, a, b));
  (g.betrayers ||= []).push(a);
  if (allied(g, a, b)) leavePantheon(g, a);
  devote(g, a, -1);
  for (const c of wonders(g, 'Bridge of Judgment')) {
    const judge = wonderHolder(g, c);
    if (judge === null || judge === a) continue;
    g.players[a].favor -= 2; g.players[judge].favor++;
    log(g, `The Bridge of Judgment weighs ${godName(g, a)}'s broken oath: −2 Divine Power, and ${godName(g, judge)} gains 1.`, 'note');
  }
}

// ---------- Pantheons and godly children ----------

// { id, name, members: [god ids, the head first], founded, fallen }: a god is in one standing pantheon at a time.
export const standing = (g) => (g.pantheons || []).filter((x) => x.fallen === null);
export const pantheonOf = (g, pid) => standing(g).find((x) => x.members.includes(pid));
export const allied = (g, a, b) => !!pantheonOf(g, a)?.members.includes(b);
const childrenIn = (g, pan) => pan.members.filter((m) => g.players[m].parents); // risen demigods too
// Half the full gods at most, but always room for 3. Children take no room, even once grown.
const pantheonCap = (g) => Math.max(PANTHEON.min, Math.ceil(g.players.filter((p) => !p.parents).length / 2));
export const pantheonRoom = (g, pan) => pantheonCap(g) - (pan ? pan.members.length - childrenIn(g, pan).length : 0);
export const unaligned = (g) => fullGods(g).filter((p) => !pantheonOf(g, p.id));

// Founds a pantheon of these gods (pan null), or brings them into a standing one. Every member swears a pact with every other.
// Returns an error message, or null when it is done.
export function unite(g, ids, pan = null, name = '') {
  if (!ids.length || ids.some((i) => !unaligned(g).some((p) => p.id === i))) return 'Pick full gods that are in no pantheon.';
  if (!pan && ids.length < PANTHEON.min) return `A pantheon needs ${PANTHEON.min} or more gods.`;
  if (ids.length > pantheonRoom(g, pan)) return `A pantheon holds at most ${pantheonCap(g)} gods in this game, children aside.`;
  const given = String(name).trim().slice(0, 60);
  const rng = rngOf(g);
  const free = PANTHEON_NAMES.filter((n) => !g.pantheons.some((x) => x.name === n));
  if (pan) pan.members.push(...ids);
  else {
    pan = { id: g.pantheons.length, name: given || (free.length ? rng.pick(free) : `the Pantheon of ${godName(g, ids[0])}`), members: [...ids], founded: g.round, fallen: null };
    g.pantheons.push(pan);
  }
  g.rng = rng.state();
  for (const a of ids) for (const b of pan.members) if (a !== b && !hasPact(g, a, b)) g.pacts.push({ a, b, round: g.round });
  const who = ids.map((i) => godName(g, i));
  log(g, pan.members.length === ids.length ? `${listed(who)} found a pantheon: ${pan.name}.` : `${listed(who)} ${who.length > 1 ? 'join' : 'joins'} ${pan.name}.`, 'pantheon');
  return null;
}

// A god that breaks its word to a fellow member is cast out; with fewer than 3 gods left, the pantheon falls.
function leavePantheon(g, pid) {
  const pan = pantheonOf(g, pid);
  pan.members = pan.members.filter((m) => m !== pid);
  log(g, `${godName(g, pid)} is cast out of ${pan.name}.`, 'pantheon');
  if (pan.members.length < PANTHEON.min) { pan.fallen = g.round; log(g, `Too few gods are left, and ${pan.name} falls apart.`, 'pantheon'); }
}

// Why this god can't raise a godly child now, or null.
export function begetBlock(g, pid) {
  const pan = pantheonOf(g, pid);
  if (!pan) return 'Only a god in a pantheon can raise a godly child.';
  if (g.players[pid].child) return 'A godly child must hold a throne before it raises children of its own.';
  if (g.players.some((p) => p.parents?.[0] === pid && !p.demigod)) return 'You have already raised a godly child.';
  if (childrenIn(g, pan).filter((m) => !g.players[m].demigod).length >= PANTHEON.children || g.players.length >= GOD_COLORS.length) return 'Your pantheon has no room for another child.';
  if (!mates(g, pid).length) return 'You need another full god in your pantheon.';
  return null;
}

// Who this god can have a child with: [order detail, name].
export const mates = (g, pid) => (pantheonOf(g, pid)?.members || []).filter((m) => m !== pid && !g.players[m].child).map((m) => [String(m), godName(g, m)]);

// A Tarot card nobody holds, and that doesn't repeat a domain's Ambition.
function dealCard(g, domains, rng) {
  const cards = Object.keys(TAROT).filter((k) => !domains.includes(TAROT[k].by) && !g.players.some((p) => p.tarot === k));
  return cards.length ? rng.pick(cards) : undefined;
}

// A new AI god born of others, or a risen lesser power (no parents, no patron), in its patron's pantheon if it has one, with a first town.
function newGod(g, first, d, title, extra, patron, hex, out, rng) {
  const town = extra.parents ? null : g.world.cells.filter((c) => c.settlement).sort((a, b) => distance(g.world, a.i, hex) - distance(g.world, b.i, hex))[0]; // a risen power's people are its nearest worshippers
  const race = (extra.parents ? g.players[rng.pick(extra.parents)].people?.race : folkOf(g, town?.settlement.people)?.race) || '';
  const traits = choicesFor(PEOPLE_TRAITS, [d]).filter((t) => PEOPLE_TRAITS[t].domain);
  const p = Object.assign(newPlayer(g.players.length, first, true), { name: 'AI', firstName: first, godName: `${first} the ${DOMAIN_TITLES[d][0]}-${title}`, domains: [d], alignment: rng.pick(ALIGNMENTS),
    followers: race, people: { name: `${first}'s kin`, race }, traits: traits.length ? [rng.pick(traits)] : [], tarot: dealCard(g, [d], rng), born: g.round, ...extra });
  g.players.push(p);
  const pan = pantheonOf(g, patron);
  for (const m of pan?.members || (patron === null ? [] : [patron])) g.pacts.push({ a: m, b: p.id, round: g.round });
  pan?.members.push(p.id);
  out(`${p.godName} ${pan ? `joins ${pan.name}` : patron === null ? 'stands alone' : `stands beside ${godName(g, patron)}`}.`, 'pantheon');
  foundSettlement(g, p.id, hex, placeName(rng, g), 1, out, rng);
  return p;
}

// A godly child: born of two gods, with one of their domains.
function bearChild(g, pid, detail, hex, out, rng) {
  const options = mates(g, pid);
  const [other, mateName] = options.find(([k]) => k === detail) || options[0];
  const parents = [pid, +other];
  const names = AI_GOD_NAMES.filter((n) => !g.players.some((p) => p.godName.startsWith(n)));
  const fresh = names.filter((n) => !g.players.some((p) => p.letter === n[0]));
  const d = rng.pick([...new Set(parents.flatMap((q) => g.players[q].domains))]);
  out(`A godly child is born to ${godName(g, pid)} and ${mateName}, and chooses ${d}.`, 'pantheon');
  newGod(g, rng.pick(fresh.length ? fresh : names), d, 'Born', { child: true, parents, lore: `Child of ${godName(g, pid)} and ${mateName}.` }, pid, hex, out, rng);
}

// While godly children seek thrones, each has one hidden in the world to find. A child senses one near its towns.
function childrenSeek(g, out, rng) {
  const w = g.world;
  const seekers = g.players.filter((p) => p.child);
  const senses = (p) => PANTHEON.sense + g.round - p.born;
  const thrones = () => w.cells.filter((c) => c.feature?.type === 'throne');
  for (const p of seekers) {
    const opts = riteDomains(g);
    if (opts.length && !thrones().some((c) => c.feature.domain === p.seeks)) {
      const gap = (c) => Math.min(...ownCells(g, p.id).map((o) => distance(w, o.i, c.i)));
      const free = w.cells.filter((c) => isLand(c) && !c.feature && !c.settlement && c.relief !== 'mountains');
      const near = free.filter((c) => gap(c) > PANTHEON.sense && gap(c) <= 2 * PANTHEON.sense + 1);
      const spot = rng.pick(near.length ? near : free);
      if (spot) { p.seeks = rng.pick(opts); spot.feature = { type: 'throne', domain: p.seeks, hidden: true }; out(`An empty throne hides itself somewhere in the world, and ${p.godName} sets out to find it.`, 'throne'); }
    }
    for (const c of thrones().filter((x) => x.feature.hidden && !p.known.includes(x.i) && nearOwn(g, p.id, x.i, senses(p)))) { learn(g, p.id, c); out(`${p.godName} senses a hidden throne not far from its towns.`, 'throne'); }
  }
}

// ---------- Demigods and their quests ----------

// Why this god can't raise a demigod now, or null.
export function sireBlock(g, pid) {
  if (g.players[pid].child) return 'A godly child must hold a throne before it raises a demigod.';
  if (!sireMates(g, pid).length) return sired(g, pid, true) ? 'You have already raised a demigod with your people, and one with a lesser power.' : 'You have already raised a demigod with your people. Court a lesser power to have another with it.';
  return null;
}
// Has this god a demigod by a lesser power (blood), or by its people? One that fell doesn't count.
export const sired = (g, pid, blood) => powers(g, 'demigod').some((c) => c.feature.parent === pid && !!c.feature.blood === blood) || g.players.some((p) => p.demigod && p.parents[0] === pid && !!p.blood === blood);
// Its other parent, one of each sort: [order detail, name]. Any lesser power that favours the god will do, patron or not.
export const sireMates = (g, pid) => [...(sired(g, pid, false) ? [] : [['people', 'the people of this settlement']]),
  ...(sired(g, pid, true) ? [] : powers(g).filter((c) => c.feature.favor[pid] > 0 && c.feature.kind !== 'demigod' && !c.feature.wrath).map((c) => [`power:${c.i}`, c.feature.name]))];

// Can this hex be the site of that quest, for a demigod of this patron?
const questSite = (g, key, c, pid) => (key === 'labour' ? isBeast(c) && c.feature.type !== 'power'
  : key === 'champion' ? !!c.settlement && c.settlement.god !== null && c.settlement.god !== pid && !allied(g, pid, c.settlement.god)
    : key === 'shore' ? coastal(g.world, c) : QUESTS[key].sites.includes(c.feature?.type));

// Steps over land from a hex to every land hex it can reach.
function landSteps(w, from) {
  const steps = new Map([[from, 0]]);
  for (const i of steps.keys()) for (const n of neighbors(w, i)) if (!steps.has(n) && isLand(w.cells[n])) steps.set(n, steps.get(i) + 1);
  return steps;
}

// A demigod's quest in a sentence, for the map, the panel and the export; '' if it has none.
export function questText(g, c) {
  const { quest: q, blood } = c.feature;
  if (!q) return '';
  const x = QUESTS[q.key];
  return `Quest: ${x.name}, to ${x.text} at ${hexLabel(g.world, q.site)}. ${q.done ? 'Fulfilled: it waits for a free throne. ' : x.trial ? `${x.trial} ` : `Trial: ${QUEST.need - (blood ? QUEST.blood : 0)}+ on a d6, +${QUEST.aid} in a round its patron courts it${q.fails ? '; it has failed once and has one try left' : ''}. `}`;
}

// The thrones a new god may take: with no other free, one hidden on the map, but never one a godly child seeks.
function openThrones(g) {
  const free = riteDomains(g), sought = g.players.filter((p) => p.child).map((p) => p.seeks);
  return free.length ? free : g.world.cells.filter((x) => x.feature?.type === 'throne' && x.feature.hidden && !sought.includes(x.feature.domain)).map((x) => x.feature.domain);
}
function takeThrone(g, d) {
  for (const x of g.world.cells) if (x.feature?.type === 'throne' && x.feature.domain === d) x.feature = null;
  g.unclaimed = g.unclaimed.filter((x) => x !== d);
}

// Each round every demigod with a patron walks toward its quest's site and faces its trial there. A demigod that succeeds takes a free throne and becomes a god.
function heroesQuest(g, out, rng) {
  const w = g.world;
  for (let c of powers(g, 'demigod').filter((x) => x.feature.patron !== null && !x.feature.wrath)) {
    const f = c.feature;
    let q = f.quest;
    if (!q?.done && (!q || (!questSite(g, q.key, w.cells[q.site], f.patron) && !(q.key === 'labour' && f.slew === g.round)))) {
      const steps = landSteps(w, c.i);
      const sites = (far) => Object.keys(QUESTS).map((key) => [key, [...steps].filter(([i, n]) => n >= far && questSite(g, key, w.cells[i], f.patron)).map(([i]) => i)]).filter(([, s]) => s.length);
      const opts = sites(QUEST.far).length ? sites(QUEST.far) : sites(1);
      if (!opts.length) continue;
      const [key, at] = rng.pick(opts);
      q = f.quest = { key, site: rng.pick(at), fails: q?.fails || 0 };
      out(`The demigod ${f.name} is given a quest, ${QUESTS[key].name}: ${QUESTS[key].text}, at ${hexLabel(w, q.site)}.`, 'pantheon');
    }
    if (!q.done && q.key === 'labour' && f.slew === g.round) { q.done = true; out(`${f.name} fulfils its quest, ${QUESTS.labour.name}!`, 'pantheon'); }
    if (!q.done) {
      if (distance(w, c.i, q.site) > 1) {
        const steps = landSteps(w, q.site);
        const [to] = w.cells.filter((x) => steps.has(x.i) && distance(w, x.i, c.i) <= QUEST.walk && !x.feature && !x.settlement && steps.get(x.i) < (steps.get(c.i) ?? Infinity)).sort((a, b) => steps.get(a.i) - steps.get(b.i));
        if (to) { to.feature = f; c.feature = null; c = to; out(`${f.name} walks to ${hexLabel(w, c.i)}.`, 'power'); }
      } else if (q.key !== 'labour') {
        const bonus = (f.courted === g.round && g.round > f.born ? QUEST.aid : 0) + (f.blood ? QUEST.blood : 0);
        const roll = rng.die(6);
        const told = `${QUESTS[q.key].name} (${roll}${bonus ? `+${bonus}` : ''}; it needs ${QUEST.need}+)`;
        if (roll + bonus >= QUEST.need) { q.done = true; out(`${f.name} fulfils its quest, ${told}!`, 'pantheon'); }
        else if (++q.fails >= QUEST.lives) { c.feature = null; out(`${f.name} fails its trial again and falls: ${told}. ${godName(g, f.patron)} mourns.`, 'pantheon'); continue; }
        else out(`${f.name} fails its trial, ${told}, and will try once more.`, 'pantheon');
      }
    }
    const thrones = openThrones(g);
    if (!q.done || !thrones.length || g.players.length >= GOD_COLORS.length) continue;
    const d = rng.pick(thrones);
    const first = cap(f.name.replace(/^the /, '').split(' the ')[0]);
    c.feature = null;
    takeThrone(g, d);
    out(`The demigod ${f.name} rises to godhood and takes the throne of ${d}! Its absence no longer shapes the world.`, 'pantheon');
    newGod(g, first, d, 'Risen', { child: false, demigod: true, parents: [f.parent ?? f.patron], mate: f.mate || null, blood: !!f.blood, lore: `Once a demigod, risen by ${QUESTS[q.key].name}.` }, f.patron, c.i, out, rng);
    if (f.blood) powerProud(g, f.mate, POWER_WILL.risen, out);
  }
}

// The share of all settlements a pantheon must hold to win together: more, the more of the gods it counts.
export const dominionShare = (g, pan) => Math.min(PANTHEON.cap, Math.max(PANTHEON.settlements, pan.members.filter((m) => !g.players[m].child).length / fullGods(g).length + PANTHEON.share));
// Whose claim it is: a god's, or a whole pantheon's.
export const claimant = (g, c) => (c.pantheon === undefined ? godName(g, c.id) : cap(g.pantheons[c.pantheon].name));
export const claimGods = (g, c) => (c.pantheon === undefined ? [c.id] : g.pantheons[c.pantheon].members);

// ---------- Resolution ----------

const ORDER_SEQUENCE = ['court', 'claim', 'ascend', 'spawn', 'settle', 'beget', 'sire', 'waystation', 'raise', 'fortify', 'inspire', 'sanctuary', 'cult', 'hall', 'ward', 'shape', 'upheaval', 'upthrust', 'glacier', 'ley',
  'landmark', 'inter', 'artifact', 'market', 'bloodrite', 'state', 'join', 'law', 'legend', 'lore', 'dawn', 'bloom', 'convert', 'corrupt', 'bargain', 'steal', 'madden', 'dream', 'erode',
  'dragonfire', 'wildfire', 'storm', 'starfall', 'beasts', 'broker', 'attack', 'warhost', 'custom'];

export const resolveRound = playing((g) => {
  const rng = rngOf(g);
  const w = g.world;
  const results = [];
  const out = (text, kind = 'action') => { results.push(cap(text)); log(g, text, kind); };
  const clashAt = new Map(g.clashes.map((c) => [c.hex, c]));
  for (const c of g.clashes) {
    const how = c.winner === 'all' ? 'agreed that every order stands' : c.rolls ? `rolled off; ${godName(g, c.winner)} won` : `agreed ${godName(g, c.winner)} prevails`;
    out(`Clash at ${hexLabel(w, c.hex)} between ${c.players.map((p) => godName(g, p)).join(', ')}: ${how}.`, 'clash');
  }

  answerPrayers(g, out);
  gatherTraits(g);

  // Time gods save what they don't spend, and pay back what they borrowed.
  for (const p of g.players.filter((q) => has(g, q.id, 'Time'))) {
    const base = baseActions(g, p.id) + (hasArt(g, p.id, 'hourglass') ? 1 : 0);
    const used = ordersFor(g, p.id).reduce((s, o) => s + o.cost, 0);
    const was = p.banked || 0;
    p.banked = Math.max(0, Math.min(MAX_BANKED, was + base - used));
    if (p.banked > was) out(`${godName(g, p.id)} lets time pass and saves ${p.banked - was} action${p.banked - was > 1 ? 's' : ''} (${p.banked} saved).`, 'note');
  }

  const all = [];
  for (const [pid, orders] of Object.entries(g.orders)) {
    for (const o of orders) {
      const c = clashAt.get(o.hex);
      if (c && c.winner !== 'all' && c.winner !== +pid) { out(`${godName(g, +pid)}'s ${ACTIONS[o.type].name.toLowerCase()} at ${hexLabel(w, o.hex)} fails: lost the clash.`); continue; }
      all.push({ ...o, pid: +pid });
    }
  }
  all.sort((a, b) => ORDER_SEQUENCE.indexOf(a.type) - ORDER_SEQUENCE.indexOf(b.type));

  const attacks = new Map();
  for (const o of all) {
    if (o.type === 'attack' || o.type === 'warhost') {
      const k = `${o.pid}:${o.hex}`;
      attacks.set(k, { ...o, strength: (attacks.get(k)?.strength || 0) + (o.type === 'warhost' ? 2 : 1) });
      continue;
    }
    resolveOrder(g, o, out, rng);
  }

  // Attacks on the same evil, monster or would-be god add up; everything else is fought god by god.
  const beasts = new Map();
  for (const a of attacks.values()) {
    if (fightable(w.cells[a.hex])) { if (!beasts.has(a.hex)) beasts.set(a.hex, []); beasts.get(a.hex).push(a); }
    else resolveAttack(g, a, out, rng);
  }
  for (const [hex, list] of beasts) fightBeast(g, hex, list, out, rng);
  powersBot(g, out, rng); // before endOfRound, so an offer counts before neglect turns a power wrathful
  endOfRound(g, out, rng);
  heroesQuest(g, out, rng);
  childrenSeek(g, out, rng);
  stakeClaims(g, out);
  mapRoutes(g, out);
  gatherTraits(g);
  for (const p of g.players) p.prayer = prayerFor(g, p.id, rng);
  g.rng = rng.state();
  g.orders = {};
  g.clashes = [];
  const sums = (t) => t.startsWith('The powers\' round: '); // the Lesser powers bot's summary leads, or it gets lost in a long list
  g.lastResults = [...results.filter(sums), ...results.filter((t) => !sums(t))];
  return results;
});

function resolveOrder(g, o, out, rng) {
  const w = g.world;
  // A target can change mid-resolution (e.g. two orders on one hex); recheck the basics.
  const cell = w.cells[o.hex];
  const name = godName(g, o.pid);
  const p = g.players[o.pid];
  const s = cell.settlement;
  const at = hexLabel(w, o.hex);
  const target = ACTIONS[o.type].target;
  if ((['fortify', 'artifact', 'state', 'ascend'].includes(o.type) || ['own', 'ownstate', 'sire'].includes(target)) && (!s || s.god !== o.pid)) { out(`${name}'s ${ACTIONS[o.type].name.toLowerCase()} at ${at} has nothing to act on.`); return; }
  if (['settle', 'spawn', 'raise', 'waystation', 'beget'].includes(o.type) && (s || !isLand(cell) || isBeast(cell))) { out(`${name}'s ${ACTIONS[o.type].name.toLowerCase()} at ${at} fails: the hex is taken.`); return; }
  if (o.type === 'settle' && crowded(g, o.hex)) { out(`${name}'s ${ACTIONS[o.type].name.toLowerCase()} at ${at} fails: another settlement rose too close.`); return; }
  if (['rival', 'godtown', 'relic', 'town'].includes(target) && (!s || (s.god === o.pid && target !== 'town') || (target === 'godtown' && s.god === null))) { out(`${name}'s ${ACTIONS[o.type].name.toLowerCase()} at ${at} finds nothing to act on.`); return; }
  if (SHIELDED.includes(o.type) && trait(g, s.god, 'telepaths')) { out(`${name} reaches for ${s.name}, but its people are mind-shielded.`); return; }
  const taking = TAKERS.includes(o.type) || (o.type === 'madden' && fullMoon(g)) || (o.type === 'cult' && s?.cult?.god === o.pid);
  if (taking && held(g, o.hex)) { out(`${name} reaches for ${s.name}, but it can't be taken this round.`); return; }
  switch (o.type) {
    case 'spawn': {
      const first = p.chosen === null;
      const kind = raceTrait(o.detail) || /^drow$/i.test(o.detail) ? baseRace(o.detail) : o.detail; // a lineage can't be spawned, only its race
      const people = first ? chosenPeople(g, o.pid, o.hex) : newPeople(g, kind || `Children of ${name}`, kind, o.pid, o.hex);
      cell.people = people;
      out(`${name} spawns the ${peopleName(g, people)} at ${at}.`);
      if (wonderNear(g, o.pid, 'Place of Emergence', o.hex, 3) && !cell.feature) { out(`From the Place of Emergence, they found a home at once.`); foundSettlement(g, o.pid, o.hex, placeName(rng, g), 0, out, rng); }
      break;
    }
    case 'settle':
      foundSettlement(g, o.pid, o.hex, o.detail || placeName(rng, g), trait(g, o.pid, 'masons') ? 1 : 0, out, rng);
      break;
    case 'sire': {
      const why = sireBlock(g, o.pid);
      const mates = sireMates(g, o.pid), [key, other] = mates.find(([k]) => k === o.detail) || mates[0] || [];
      const spot = why ? null : raiseDemigod(g, o.hex, legendName(g, rng), out, null);
      if (!spot) { out(`${name}'s demigod in ${s.name} is not to be: ${why || 'there is no land for it to walk.'}`); break; }
      Object.assign(spot.feature, { patron: o.pid, favor: { [o.pid]: POWER_FAVOR.patron }, parent: o.pid, mate: key === 'people' ? `the people of ${s.name}` : other, blood: key !== 'people', courted: g.round });
      out(`${name} and ${spot.feature.mate} have a child: the demigod ${spot.feature.name}, at ${hexLabel(w, spot.i)}.`, 'pantheon');
      if (spot.feature.blood) powerProud(g, other, POWER_WILL.child, out);
      break;
    }
    case 'beget': {
      const why = begetBlock(g, o.pid) || (crowded(g, o.hex) ? 'another settlement rose too close.' : null);
      if (why) { out(`${name}'s godly child at ${at} is not to be: ${why}`); break; }
      bearChild(g, o.pid, o.detail, o.hex, out, rng);
      break;
    }
    case 'raise':
      out(`${name} raises the dead from the ruins at ${at}.`);
      foundSettlement(g, o.pid, o.hex, o.detail || `${placeName(rng, g)} of the Dead`, 1, out, rng);
      break;
    case 'fortify': {
      const hard = has(g, o.pid, 'Forge') && (cell.relief !== 'lowland' || cell.biome === 'volcanic');
      s.fort += (hard ? 2 : 1) + (patronNear(g, o.pid, 'titan', o.hex, 3) ? 1 : 0) + (trait(g, o.pid, 'stonecunning') && cell.relief !== 'lowland' && fire(g, o.pid, 'stonecunning') ? 1 : 0);
      out(`${name} fortifies ${s.name}${hard ? ' with stone from the mountain (+2)' : ''} (defense ${defense(g, o.hex)}).`);
      break;
    }
    case 'hall':
      s.fort += 2;
      out(`${name} raises a mountain hall in ${s.name} (+2 walls, defense ${defense(g, o.hex)}).`);
      break;
    case 'ward':
      s.ward = true;
      out(`${name} wards ${s.name} against fate.`);
      break;
    case 'sanctuary':
      s.fort += 2; s.sanctuary = g.round;
      out(`${name} grants sanctuary to ${s.name}: +2 walls, and it can't be taken this round.`);
      break;
    case 'shape': {
      const to = o.detail;
      if (RELIEF[to]) cell.relief = to;
      else if (BIOMES[to] && !BIOMES[to].water) cell.biome = to;
      else { out(`${name} reshapes ${at}: ${o.detail || 'the land changes'}.`); break; }
      out(`${name} shapes ${at} into ${(RELIEF[to] || BIOMES[to]).name.toLowerCase()}.`);
      break;
    }
    case 'upheaval': {
      const lands = Object.keys(BIOMES).filter((b) => !BIOMES[b].water && b !== 'volcanic');
      for (const n of [o.hex, ...neighbors(w, o.hex)].map((i) => w.cells[i]).filter(isLand)) {
        n.biome = rng.pick(lands);
        if (n.settlement?.fort > 0) n.settlement.fort--;
      }
      out(`${name} unleashes upheaval at ${at}: the land around it twists into new shapes, and walls crack.`);
      break;
    }
    case 'ley':
      placeOrb(g, o.hex);
      out(`${name} binds the ley at ${at}: new ley lines run through the land.`);
      reveal(g, o.hex, 2, out, name);
      break;
    case 'landmark':
      cell.landmark = { name: o.detail || `${name}'s Mark`, god: o.pid, round: g.round };
      devote(g, o.pid, 1);
      out(`${name} raises ${cell.landmark.name} at ${at}.`);
      break;
    case 'artifact': {
      const [effect, nm, type] = splitDetail(o.detail, g, o.pid);
      addArtifact(g, { name: nm || `Relic of ${name}`, effect, type, god: o.pid, hex: o.hex, origin: `Made by ${name} in ${s.name}`, round: g.round });
      out(`${name} forges ${nm || `Relic of ${name}`} in ${s.name}. ${ARTIFACT_TEXT(effect, g.artifacts.at(-1))}`, 'artifact');
      if (lineageTrait(g, cell) === 'crafting') { g.players[o.pid].favor++; out(`The ${peopleName(g, s.people)} of ${s.name} are born makers (+1 Divine Power).`, 'artifact'); }
      if (artifactCost(g, o.pid, o.hex) < 1) { g.players[o.pid].favor++; out(`The making came so easily that ${name} gains 1 Divine Power.`, 'artifact'); }
      if (wonderNear(g, o.pid, 'Forge Beneath the Mountain', o.hex, 3)) {
        const twin = rng.pick(['ward', 'banner', 'crown', 'beacon', 'harvest'].filter((e) => e !== effect));
        addArtifact(g, { name: `the Twin of ${nm || `Relic of ${name}`}`, effect: twin, god: o.pid, hex: o.hex, origin: `Forged beside it under the mountain, in ${s.name}`, round: g.round });
        out(`The Forge Beneath the Mountain strikes a twin: ${g.artifacts.at(-1).name}. ${ARTIFACT_TEXT(twin, g.artifacts.at(-1))}`, 'artifact');
      }
      break;
    }
    case 'market':
      s.market = true;
      out(`${name} opens a market in ${s.name}.${unclaimed(g, 'Commerce') ? '' : ' Traders come from all around.'}`);
      break;
    case 'state':
      foundState(g, o.hex, o.pid, o.detail, out);
      break;
    case 'join': {
      const host = s.state === null && partnerState(g, o.hex);
      if (!host) { out(`${s.name} finds no partner's state to join.`); break; }
      s.state = host.id;
      claimAround(g, o.hex, host.id);
      out(`${name}'s ${s.name} joins ${host.name}, a state of ${godName(g, host.god)}: two gods now share it in peace.`, 'state');
      break;
    }
    case 'law': {
      let n = 0;
      for (const c of w.cells) if (isLand(c) && distance(w, c.i, o.hex) <= 2 && (c.state === null || c.state === s.state) && !(c.settlement && c.settlement.god !== o.pid)) { if (c.state === null) n++; c.state = s.state; }
      out(`${name} proclaims the law in ${s.name}: ${g.states[s.state].name} claims ${n} more hex${n === 1 ? '' : 'es'}.`, 'state');
      break;
    }
    case 'legend': {
      const [kind, ...rest] = o.detail.split(':');
      const k = LEGEND_KINDS.includes(kind.trim().toLowerCase()) ? kind.trim().toLowerCase() : rng.pick(LEGEND_KINDS);
      const lname = (rest.join(':') || (LEGEND_KINDS.includes(kind.trim().toLowerCase()) ? '' : kind)).trim() || `a nameless ${k}`;
      // A legend raised among tribes makes its home in the god's nearest settlement, since legends live and die with their home.
      const home = s?.god === o.pid ? cell : ownCells(g, o.pid).sort((a, b) => distance(w, a.i, o.hex) - distance(w, b.i, o.hex))[0];
      if (!home) { out(`${name}'s legend at ${at} finds no settlement to call home.`); break; }
      const life = LEGEND_ROUNDS + (trait(g, o.pid, 'longlived') ? 2 : 0) + (trait(g, o.pid, 'elvish') && fire(g, o.pid, 'elvish') ? 1 : 0) + (wonderNear(g, o.pid, 'Fountain of Youth', o.hex, 2) ? 2 : 0) + (wonderNear(g, o.pid, 'World Tree', o.hex, 2) ? 1 : 0);
      g.legends.push({ name: lname, kind: k, god: o.pid, hex: home.i, born: g.round, dies: g.round + life - 1, alive: true }); // it acts this round too
      out(`${/^[aeiou]/.test(k) ? 'An' : 'A'} ${k}, ${lname}, rises among ${name}'s people at ${at}${home === cell ? '' : ` and makes their home in ${home.settlement.name}`}, for ${life} rounds. ${LEGEND_TEXT[k]}`, 'legend');
      break;
    }
    case 'lore': {
      const found = hiddenThings(g, o.pid).sort((a, b) => distance(w, a.i, o.hex) - distance(w, b.i, o.hex)).slice(0, 2);
      for (const c of found) learn(g, o.pid, c);
      out(found.length ? `${name} seeks lore and learns ${found.length} secret${found.length > 1 ? 's' : ''}.` : `${name} seeks lore, but nothing hidden remains.`);
      break;
    }
    case 'dawn':
      out(`${name} brings the dawn over ${at}.`);
      if (!reveal(g, o.hex, 3, out, name)) out('Nothing hidden lies there.');
      break;
    case 'bloom': {
      const id = s.people;
      let n = 0;
      for (const c of neighbors(w, o.hex).map((i) => w.cells[i])) if (isLand(c) && !c.settlement && !isBeast(c)) { c.people = id; n++; }
      s.fort++;
      out(`${name} makes ${s.name} bloom: the ${peopleName(g, id)} fill ${n} hex${n === 1 ? '' : 'es'} around it, and it gains a wall.`);
      break;
    }
    case 'convert':
      if (s && s.god === null) { transfer(g, o.hex, o.pid); out(`${name} wins the hearts of ${s.name}: it joins ${name}.`); }
      else if (!s && cell.people) { const was = peopleName(g, cell.people); cell.people = chosenPeople(g, o.pid, o.hex); out(`${name} wins over the ${was} tribes at ${at}: they become ${peopleName(g, cell.people)}.`); }
      else out(`${name} finds no one to win over at ${at}.`);
      break;
    case 'corrupt': {
      const roll = rng.die(6);
      if (!s.capital && roll >= 2 + s.fort) { const was = s.god; transfer(g, o.hex, o.pid); out(`${name} corrupts ${godName(g, was)}'s ${s.name} from within (rolled ${roll}): it now serves ${name}.`, 'war'); }
      else out(`${name} tries to corrupt ${s.name} and fails (rolled ${roll}, needed ${2 + s.fort}+).`);
      break;
    }
    case 'bargain': {
      if (s.capital) { out(`${s.name} refuses ${name}'s bargain.`); break; }
      const was = s.god;
      transfer(g, o.hex, o.pid);
      p.favor -= 1;
      out(`${name} strikes a dark bargain: ${was === null ? 'independent' : `${godName(g, was)}'s`} ${s.name} now serves ${name}, at a price of 1 Divine Power.`, 'war');
      break;
    }
    case 'steal': {
      const roll = rng.die(6) + (g.artifacts.find((x) => x.hex === o.hex)?.type === 'jewel' ? 1 : 0);
      if (roll >= 2) stealArtifact(g, o.hex, o.pid, out, `${name} steals`);
      else out(`${name}'s thieves are caught in ${s.name} (rolled ${roll}).`);
      break;
    }
    case 'erode':
      s.fort = Math.max(0, s.fort - 2);
      out(`${name} lets the ages wear down ${s.name}'s walls (now ${s.fort}).`);
      break;
    case 'storm': {
      out(`${name} calls a storm over ${at}.`);
      for (const c of [o.hex, ...neighbors(w, o.hex)].map((i) => w.cells[i]).filter((c) => c.settlement && c.settlement.god !== o.pid)) batter(g, c, 'storm', `The storm`, out, rng, 6);
      break;
    }
    case 'beasts':
      if (cell.settlement || cell.feature) { out(`${name}'s beasts find no lair at ${at}.`); break; }
      cell.feature = { type: 'monster', name: 'beast lair', tamer: o.pid };
      out(`${name} looses the beasts: a beast lair rises at ${at}.`);
      break;
    case 'broker':
      makePact(g, o.pid, s.god);
      p.favor++; g.players[s.god].favor = (g.players[s.god].favor || 0) + 1;
      out(`${name} brokers a peace with ${godName(g, s.god)}. Both gain 1 Divine Power.`);
      break;
    case 'claim':
      if (cell.feature?.type !== 'throne') { out(`${name} reaches for a throne at ${at}, but it is gone.`); break; }
      const f = cell.feature;
      cell.feature = null; // cleared first, so a throne that flees can't land back here
      claimDomain(g, o.pid, f.domain, out, `at ${at}`, rng);
      break;
    case 'ascend': {
      const opts = riteDomains(g);
      const d = opts.includes(o.detail) ? o.detail : opts[0];
      if (!d || p.domains.length >= MAX_DOMAINS) { out(`${name}'s ascension rite in ${s.name} finds no throne to climb.`); break; }
      const roll = rng.die(6), need = RITE_ROLL - (wonderNear(g, o.pid, 'Mountain at the Center of the World', o.hex, 2) ? 1 : 0);
      if (roll < need) { out(`${name}'s ascension rite in ${s.name} goes unanswered (rolled ${roll}; it needs ${need}+).`, 'throne'); break; }
      claimDomain(g, o.pid, d, out, `through an ascension rite in ${s.name}`, rng);
      break;
    }
    case 'court': {
      const f = cell.feature;
      if (f?.type !== 'power') { out(`${name}'s envoys find no power at ${hexLabel(w, o.hex)}.`); break; }
      const met = demandMet(g, o.pid, cell);
      f.favor[o.pid] = Math.min(POWER_FAVOR.max, (f.favor[o.pid] || 0) + (met ? POWER_FAVOR.demand : 1));
      f.courted = g.round;
      out(`${name} courts ${f.name}${met && f.demand && f.demand.kind !== 'tribute' ? `, meeting its demand (${POWER_DEMANDS[f.demand.kind].name.toLowerCase()})` : ''} (favour ${f.favor[o.pid]} of ${POWER_FAVOR.max}).${f.wrath ? ' Its wrath is calmed.' : ''}`, 'power');
      f.wrath = false;
      if (f.patron === o.pid && f.might) { f.might = Math.max(0, f.might - POWER_WILL.bind); out(`${name} keeps ${f.name} in its service (might ${f.might} of ${POWER_WILL.need}).`, 'power'); }
      break;
    }
    case 'inspire': {
      const have = s.buildings || [];
      const b = BUILDINGS[o.detail] && !have.includes(o.detail) ? o.detail : Object.keys(BUILDINGS).find((k) => !have.includes(k));
      if (b && BUILDINGS[b].coast && !coastal(w, cell)) { out(`${name} inspires the people of ${s.name}, but a ${BUILDINGS[b].name.toLowerCase()} needs the coast.`); break; }
      if (!b || have.length >= maxBuildings(s)) { out(`${name} inspires the people of ${s.name}, but they have no room to build.`); break; }
      addBuilding(g, s, b);
      out(`${name} inspires the people of ${s.name} to raise a ${BUILDINGS[b].name.toLowerCase()}. ${BUILDINGS[b].text}`, 'mortal');
      break;
    }
    case 'cult': {
      const c = s.cult;
      if (!c) { out(`${name} answers a cult at ${at}, but it is already gone.`); break; }
      if (s.god === o.pid) { delete s.cult; out(`${name} stamps out the cult of ${c.name} in ${s.name}.`, 'mortal'); break; }
      if (c.god !== o.pid) { out(`${name} calls to the cult in ${s.name}, but it does not worship ${name}.`); break; }
      const roll = rng.die(6);
      if (roll >= 3 && !s.capital) { const was = s.god; transfer(g, o.hex, o.pid, out); out(`${name} calls the faithful of ${s.name} to rise (rolled ${roll}): it breaks from ${godName(g, was)} and turns to ${name}.`, 'mortal'); }
      else out(`${name} calls the cult in ${s.name} to rise, but the rising fails (rolled ${roll}${s.capital ? ', and a capital holds firm' : ''}).`, 'mortal');
      break;
    }
    case 'waystation':
      out(`${name}'s wanderers travel far and build a waystation at ${at}.`);
      foundSettlement(g, o.pid, o.hex, o.detail || `${placeName(rng, g)} Waystation`, 0, out, rng);
      break;
    case 'starfall': {
      if (cell.settlement || cell.feature) { out(`${name}'s star falls at ${at}, but something already stands there.`); break; }
      cell.feature = { type: 'ruins', artifact: 'a Fallen Star', explored: false, known: true, star: true };
      out(`${name} calls down a star: it falls at ${at}. Whoever settles there claims its relic.`);
      for (const c of neighbors(w, o.hex).map((i) => w.cells[i]).filter((c) => c.settlement && c.settlement.god !== o.pid && c.settlement.fort > 0)) { c.settlement.fort--; out(`${c.settlement.name} is shaken by the starfall (−1 wall).`); }
      break;
    }
    case 'bloodrite': {
      const mine = w.peoples.filter((x) => x.god === o.pid).map((x) => x.id);
      const tribes = neighbors(w, o.hex).map((i) => w.cells[i]).filter((c) => !c.settlement && mine.includes(c.people)).slice(0, 2);
      for (const c of tribes) c.people = null;
      const gain = tribes.length; // 1 Divine Power per tribe given
      p.favor += gain;
      tally(g, o.pid, 'blood', tribes.length);
      out(tribes.length ? `${name}'s people spill blood at ${s.name}: ${tribes.length} tribe${tribes.length > 1 ? 's are' : ' is'} sacrificed${gain ? ' (+1 Divine Power)' : ''}.` : `${name}'s blood rite at ${s.name} finds no tribes to give.`);
      break;
    }
    case 'dragonfire': {
      if (s.fort > 0) { tally(g, o.pid, 'burnt', s.fort); out(`${name}'s dragon breathes fire on ${s.name}: all ${s.fort} wall${s.fort > 1 ? 's' : ''} burn.`, 'war'); s.fort = 0; break; }
      const roll = rng.die(6);
      if (roll >= 4) { tally(g, o.pid, 'burnt'); razeSettlement(g, o.hex, `${name}'s dragonfire (rolled ${roll}) burns ${s.name}`, out); }
      else out(`${name}'s dragon scorches ${s.name}, but it stands (rolled ${roll}).`, 'war');
      break;
    }
    case 'upthrust': {
      if (cell.relief === 'mountains') { out(`${name} shakes ${at}, but it can rise no higher.`); break; }
      cell.relief = cell.relief === 'lowland' ? 'hills' : 'mountains';
      out(`${name} raises the land at ${at} into ${cell.relief}.`);
      if (s?.god === o.pid) s.fort++;
      else if (s?.fort > 0) { s.fort--; out(`${s.name} cracks as the ground heaves (−1 wall).`); }
      break;
    }
    case 'wildfire': {
      let burned = 0;
      out(`${name} sets a wildfire at ${at}.`);
      for (const c of [o.hex, ...neighbors(w, o.hex)].map((i) => w.cells[i]).filter(isLand)) {
        if (WOODS.includes(c.biome)) { c.biome = 'grassland'; burned++; if (!c.settlement) c.people = chosenPeople(g, o.pid, o.hex); }
        if (!c.settlement && c.people && w.peoples.find((x) => x.id === c.people)?.god !== o.pid) c.people = null;
        if (c.settlement && c.settlement.god !== o.pid && c.settlement.fort > 0 && !spared(g, c, 'fire', out)) { c.settlement.fort--; out(`The fire reaches ${c.settlement.name} (−1 wall).`); }
      }
      tally(g, o.pid, 'burned', burned);
      if (burned) out(`${burned} hex${burned > 1 ? 'es' : ''} of woodland burn to grassland.`);
      break;
    }
    case 'glacier':
      out(`${name} spreads the ice over ${at}.`);
      for (const c of [o.hex, ...neighbors(w, o.hex)].map((i) => w.cells[i]).filter((c) => isLand(c) && c.biome !== 'volcanic')) {
        if (c.biome !== 'ice') c.biome = ['forest', 'jungle', 'swamp', 'taiga'].includes(c.biome) ? 'taiga' : 'tundra';
        if (c.settlement && c.settlement.god !== o.pid && c.settlement.fort > 0) { c.settlement.fort--; out(`${c.settlement.name} freezes (−1 wall).`); }
      }
      break;
    case 'inter': {
      if (cell.landmark) { out(`A landmark already stands at ${at}.`); break; }
      if (s?.god === o.pid) s.fort++;
      else if (cell.feature?.type === 'ruins' && !s) {
        const f = cell.feature;
        const home = ownCells(g, o.pid).sort((a, b) => distance(w, a.i, o.hex) - distance(w, b.i, o.hex))[0];
        if (f.artifact && !f.explored && home) {
          addArtifact(g, { name: f.artifact, effect: rng.pick(['ward', 'banner', 'crown', 'beacon', 'harvest']), god: o.pid, hex: home.i, origin: 'Grave goods from a tomb', round: g.round, cursed: rng.die(CURSE_CHANCE) === 1 });
          out(`${name}'s mourners carry ${f.artifact} from the ruins to ${home.settlement.name}. ${ARTIFACT_TEXT(g.artifacts[g.artifacts.length - 1].effect, g.artifacts[g.artifacts.length - 1])}`, 'artifact');
        }
        cell.feature = null; // laid to rest: the dead here can't be raised
      } else { out(`${name}'s mourners find no one to lay to rest at ${at}.`); break; }
      cell.landmark = { name: o.detail || `Tomb of ${placeName(rng, g)}`, god: o.pid, round: g.round, tomb: true };
      out(`${name} lays the dead to rest at ${at}: ${cell.landmark.name} rises.`);
      break;
    }
    case 'madden':
      if (s.capital) { out(`${s.name} keeps its wits.`); break; }
      if (fullMoon(g)) {
        const roll = rng.die(6);
        if (roll >= 3) { const was = s.god; transfer(g, o.hex, null); tally(g, o.pid, 'freed'); out(`Under the full moon ${s.name} goes mad (rolled ${roll}) and breaks free of ${godName(g, was)}.`, 'war'); }
        else out(`${name}'s moon-madness passes over ${s.name} (rolled ${roll}).`);
      } else if (s.fort > 0) { s.fort--; out(`Under the new moon, ${s.name} tears down its own wall in a frenzy (−1 wall).`); }
      else out(`Under the new moon, ${s.name} stirs uneasily.`);
      break;
    case 'dream': {
      const theirs = w.peoples.filter((x) => x.god === s.god).map((x) => x.id);
      const tribes = [cell, ...neighbors(w, o.hex).map((i) => w.cells[i])].filter((c) => !c.settlement && theirs.includes(c.people)).slice(0, 3);
      const mine = chosenPeople(g, o.pid, o.hex);
      for (const c of tribes) c.people = mine;
      tally(g, o.pid, 'minds', tribes.length);
      if (s.fort > 0) s.fort--;
      out(`${name} walks in the dreams of ${s.name}: ${tribes.length ? `${tribes.length} tribe${tribes.length > 1 ? 's' : ''} wake as ${peopleName(g, mine)}` : 'no tribes follow'}, and the town's walls are left unmanned.`);
      break;
    }
    case 'custom':
      out(`${name} at ${at}: "${o.detail || 'a mysterious act'}". The table decides what it does.`, 'custom');
      break;
  }
}

// ---------- Ambitions ----------

const tally = (g, pid, k, n = 1) => { if (pid === null || pid === undefined) return; const p = g.players[pid]; (p.tally ||= {})[k] = (p.tally[k] || 0) + n; };
const ownCells = (g, pid) => g.world.cells.filter((c) => c.settlement?.god === pid);
const peopleCells = (g, pid) => { const w = g.world; const mine = w.peoples.filter((x) => x.god === pid).map((x) => x.id); return w.cells.filter((c) => c.settlement?.god === pid || mine.includes(c.people)); };
const nearInfernal = (g, c) => c.biome === 'volcanic' || g.world.cells.some((x) => ['volcano', 'chasm', 'rift'].includes(x.feature?.type) && distance(g.world, x.i, c.i) <= 2);
const onBorder = (g, pid, c) => g.world.cells.some((x) => x.settlement && x.settlement.god !== null && x.settlement.god !== pid && distance(g.world, x.i, c.i) <= 2);
const T = (k) => (g, pid) => g.players[pid].tally?.[k] || 0;
// How far a god has come toward each domain's Ambition (data.js, AMBITIONS).
export const AMBITION_MEASURE = {
  Arcana: (g, pid) => g.artifacts.filter((a) => a.god === pid && a.hex !== null && !a.lost).length,
  Chaos: (g, pid) => new Set(ownCells(g, pid).map((c) => c.biome)).size,
  Commerce: (g, pid) => ownCells(g, pid).filter((c) => c.river || coastal(g.world, c)).length,
  Darkness: T('taken'),
  Death: (g, pid) => ownCells(g, pid).filter((c) => [c, ...neighbors(g.world, c.i).map((n) => g.world.cells[n])].some((x) => x.feature?.type === 'ruins')).length,
  Forge: (g, pid) => ownCells(g, pid).reduce((s, c) => s + c.settlement.fort, 0),
  Infernal: (g, pid) => ownCells(g, pid).filter((c) => nearInfernal(g, c)).length,
  Knowledge: (g, pid) => g.players[pid].known.length + g.world.cells.filter((c) => c.feature?.foundBy === pid).length,
  Life: (g, pid) => peopleCells(g, pid).length,
  Light: T('foes'),
  Nature: (g, pid) => peopleCells(g, pid).filter((c) => FOREST.includes(c.biome)).length,
  Order: (g, pid) => ownCells(g, pid).filter((c) => c.settlement.state !== null && g.states[c.settlement.state]?.god === pid).length,
  Peace: (g, pid) => pactCount(g, pid),
  Prophecy: T('foreseen'),
  Spirit: (g, pid) => g.world.cells.filter((c) => c.landmark?.god === pid).length,
  Tempest: (g, pid) => ownCells(g, pid).filter((c) => coastal(g.world, c)).length,
  Time: (g, pid) => ownCells(g, pid).filter((c) => c.settlement.founded <= g.round - 4).length,
  Trickery: T('stolen'),
  Twilight: (g, pid) => ownCells(g, pid).filter((c) => onBorder(g, pid, c)).length,
  War: T('conquered'),
  Astral: (g, pid) => ownCells(g, pid).filter((c) => c.feature?.star || neighbors(g.world, c.i).some((n) => g.world.cells[n].feature?.type === 'rift')).length,
  Blood: T('blood'),
  Draconic: (g, pid) => g.artifacts.filter((a) => a.god === pid && a.hex !== null && !a.lost).length,
  Earth: (g, pid) => ownCells(g, pid).filter((c) => c.relief !== 'lowland').length,
  Flame: T('burned'),
  Frost: (g, pid) => ownCells(g, pid).filter((c) => COLD.includes(c.biome)).length,
  Grave: (g, pid) => g.world.cells.filter((c) => c.landmark?.tomb && c.landmark.god === pid).length,
  Moon: (g, pid) => peopleCells(g, pid).filter((c) => c.river || neighbors(g.world, c.i).some((n) => g.world.cells[n].water)).length,
  Psychic: T('minds'),
  Travel: (g, pid) => { const own = ownCells(g, pid); return Math.max(0, ...own.flatMap((a) => own.map((b) => distance(g.world, a.i, b.i)))); },
};

// Long games (15+ rounds, or endless) add a 4th and 5th step at 1.5 and 2 times the 3rd.
export const longGame = (g) => !g.rounds || g.rounds >= 15;
export const ambitionSteps = (g, steps) => (longGame(g) ? [...steps, Math.ceil(steps[2] * 1.5), steps[2] * 2] : steps);

// Where a god stands on each of its Ambitions: the count now, the steps reached (kept once reached) and the next target.
export function ambitions(g, pid) {
  const p = g.players[pid];
  return p.domains.map((d) => {
    const a = { ...AMBITIONS[d] };
    a.steps = ambitionSteps(g, a.steps);
    const now = AMBITION_MEASURE[d](g, pid);
    const reached = Math.max(p.ambitions?.[d] || 0, a.steps.filter((t) => now >= t).length);
    return { domain: d, ...a, now, reached, next: a.steps[reached] ?? null };
  });
}

// Counts for the Tarot cards that no domain Ambition or score already keeps.
const TAROT_MEASURE = {
  alone: (g, pid) => ownCells(g, pid).filter((c) => !onBorder(g, pid, c)).length,
  buildings: (g, pid) => ownCells(g, pid).reduce((s, c) => s + (c.settlement.buildings || []).length, 0),
  courted: (g, pid) => powers(g).reduce((s, c) => s + (c.feature.favor?.[pid] || 0), 0),
  devotion: (g, pid) => devotion(g, pid),
  justice: (g, pid) => (g.grudges || []).filter((x, k, all) => x.by === pid && all.slice(0, k).some((y) => y.by === x.on && y.on === pid)).length,
  strikes: (g, pid) => (g.grudges || []).filter((x) => x.by === pid).length,
};

// An AI god's secret Tarot card and how far it has come; null for a god with no card (humans, older saves).
export function tarot(g, pid) {
  const card = Object.hasOwn(TAROT, g.players[pid].tarot) ? TAROT[g.players[pid].tarot] : null;
  if (!card) return null;
  const measure = TAROT_MEASURE[card.by] || AMBITION_MEASURE[card.by];
  const now = measure ? measure(g, pid) : scores(g)[pid][card.by];
  const target = Math.min(longGame(g) && !card.fixed ? Math.ceil(card.target * 1.5) : card.target, card.by === 'Peace' ? fullGods(g).length - (g.players[pid].child ? 0 : 1) : Infinity);
  return { name: card.name, text: card.text, now, target, done: now >= target };
}

function checkAmbitions(g, out) {
  for (const p of g.players) for (const a of ambitions(g, p.id)) {
    const was = p.ambitions[a.domain] || 0;
    if (a.reached <= was) continue;
    p.ambitions[a.domain] = a.reached;
    out(`${godName(g, p.id)} reaches step ${a.reached} of ${a.steps.length} of the ${a.domain} Ambition, ${a.name} (${a.text.toLowerCase()}: ${a.steps[a.reached - 1]}). +${(a.reached - was) * AMBITION_POWER} Divine Power.`, 'ambition');
  }
}

// What an order would bring if it works: the change in Divine Power now (Ambition steps included) and in each Ambition.
// It plays the order on a copy of the game, assuming an attack wins and any roll goes its way.
export function previewOrder(g, pid, type, hex, detail = '') {
  const h = structuredClone(g);
  const rng = makeRng(1);
  const none = () => {};
  const before = ambitions(h, pid);
  const power0 = scores(h)[pid].power;
  try {
    const cell = h.world.cells[hex];
    if (type === 'attack' || type === 'warhost') {
      if (isBeast(cell)) beastFalls(h, hex, [{ pid, v: 99 }], none, '', rng);
      else if (cell.settlement && cell.settlement.god !== pid) { tally(h, pid, 'conquered'); if (cell.settlement.god !== null) { h.players[pid].favor++; h.players[cell.settlement.god].favor--; } cell.settlement.fort = 0; transfer(h, hex, pid); }
    } else if (['corrupt', 'steal'].includes(type)) {
      if (type === 'corrupt') transfer(h, hex, pid); else stealArtifact(h, hex, pid, none, '');
    } else resolveOrder(h, { type, hex, detail, pid, cost: 1 }, none, rng);
  } catch { return null; }
  const after = ambitions(h, pid);
  const steps = after.reduce((s, a, k) => s + Math.max(0, a.reached - before[k].reached), 0);
  return {
    power: scores(h)[pid].power - power0 + steps * AMBITION_POWER,
    ambitions: after.map((a, k) => ({ domain: a.domain, name: a.name, text: a.text, from: before[k].now, to: a.now, next: before[k].next, step: a.reached > before[k].reached })),
  };
}

export const LEGEND_TEXT = {
  hero: 'Each round the hero fights the nearest evil, monster or would-be god within 3 hexes, or trains the walls.',
  builder: 'Each round the builder adds a wall and founds a new town nearby.',
  prophet: 'Each round the prophet wins over nearby tribes and brings 1 Divine Power.',
  archmage: 'Each round the archmage shields its home from the next harm and reveals hidden things within 3 hexes; the first time, it founds a magic school.',
  tyrant: 'The tyrant adds +2 to attacks within 3 hexes and conquers a neighbour each round, but may rebel.',
  sage: 'Each round the sage shields its home from the next harm, reveals hidden things within 3 hexes and brings 1 Divine Power.',
  merchant: 'Each round the merchant prince\'s caravans bring 1 Divine Power, and 1 more while its god holds a pact.',
  explorer: 'Each round the explorer reveals hidden things within 4 hexes; the first time, they found a far settlement 3 to 5 hexes away.',
};

const ARTIFACT_TEXT = (effect, a) => (ARTIFACT_EFFECTS[effect] ? `(${ARTIFACT_EFFECTS[effect].name}: ${ARTIFACT_EFFECTS[effect].text}${a ? ` ${RELIC_TYPES[a.type].name}: ${RELIC_TYPES[a.type].text}${a.cursed ? ' It is cursed: its type power counts twice, but it drains its god\'s Devotion unless a temple stands with it.' : ''}` : ''})` : '');

// An artifact order's detail: "effect|name", or "effect|name|type".
function splitDetail(detail, g, pid) {
  const [a, ...rest] = String(detail || '').split('|');
  const effect = rest.length ? a : 'crown';
  const type = rest.length > 1 && RELIC_TYPES[rest.at(-1)] ? rest.pop() : undefined;
  return [effect, (rest.length ? rest.join('|') : a).trim(), type];
}

// A god already at MAX_DOMAINS gains 1 Divine Power instead, and the throne flees to a hidden spot elsewhere to be found again.
function claimDomain(g, pid, d, out, how, rng) {
  const p = g.players[pid];
  if (p.domains.includes(d)) return;
  if (p.domains.length >= MAX_DOMAINS) {
    p.favor += 1;
    const spot = rng.pick(g.world.cells.filter((c) => isLand(c) && !c.feature && !c.settlement && c.relief !== 'mountains'));
    if (spot) spot.feature = { type: 'throne', domain: d, hidden: true };
    out(`${godName(g, pid)} already holds ${MAX_DOMAINS} domains; the throne of ${d} gives 1 Divine Power and ${spot ? 'vanishes, to be found again somewhere else' : 'crumbles'}.`, 'throne');
    return;
  }
  p.domains.push(d);
  g.unclaimed = g.unclaimed.filter((x) => x !== d);
  out(`${godName(g, pid)} claims the empty throne of ${d} ${how}! Its power is theirs, and its absence no longer shapes the world.`, 'throne');
  if (p.child) {
    p.child = false;
    p.godName = `${p.firstName} the ${DOMAIN_TITLES[p.domains[0]][0]}-${DOMAIN_TITLES[d][1]}`;
    out(`A child no longer: ${p.godName} takes its place as a full god.`, 'pantheon');
  } else if (p.ai) p.godName += ` and ${DOMAIN_TITLES[d][1]}`; // a third throne joins the title; the old title stays readable in the log
}

function newPeople(g, name, race, god, hex) {
  const w = g.world;
  const people = { id: `people-${w.peoples.length}`, name, race: race || name, god, origin: hex, round: g.round, traits: [raceTrait(race || name)].filter(Boolean) };
  w.peoples.push(people);
  return people.id;
}

// Every people with a town under a god lends that god its race's trait, for as long as it has one.
function gatherTraits(g) {
  const race = new Map(g.world.peoples.map((x) => [x.id, raceTrait(x.race)]));
  for (const p of g.players) p.raceTraits = [...new Set(ownCells(g, p.id).map((c) => race.get(c.settlement.people)).filter(Boolean))];
}

// A people a god spawned founds its first town where it appeared, the round after.
function spawnedSettle(g, out, rng) {
  const w = g.world;
  for (const x of w.peoples.filter((y) => y.god !== null && y.round < g.round && !y.lineage && y.id !== g.players[y.god].chosen && !w.cells.some((c) => c.settlement?.people === y.id))) {
    const c = w.cells[x.origin];
    if (c.people !== x.id || c.settlement || !isLand(c) || c.relief === 'mountains' || isBeast(c) || c.feature?.type === 'power') continue;
    const hamlet = placeName(rng, g);
    out(`The ${x.name} settle down and build ${hamlet}.`, 'mortal');
    foundSettlement(g, x.god, c.i, hamlet, 0, out, rng, x.id);
  }
}

// A god's chosen people appear where it first settles or spawns (built on the god sheet).
function chosenPeople(g, pid, hex) {
  const p = g.players[pid];
  if (p.chosen === null) {
    p.chosen = newPeople(g, p.people?.name || p.followers || `Children of ${godName(g, pid)}`, p.people?.race, pid, hex);
    g.world.peoples.find((x) => x.id === p.chosen).traits = [...(p.traits || []), raceTrait(p.people?.race)].filter(Boolean);
  }
  return p.chosen;
}

function foundSettlement(g, pid, hex, sName, fort, out, rng, people = null) {
  const w = g.world;
  const cell = w.cells[hex];
  const name = godName(g, pid);
  people ??= chosenPeople(g, pid, hex);
  cell.settlement = { name: sName, god: pid, people, fort, state: null, capital: false, founded: g.round };
  cell.people = people;
  out(`${name} founds ${sName} at ${hexLabel(w, hex)} (${BIOMES[cell.biome].name.toLowerCase()}).`);
  if (trait(g, pid, 'wayfarers') && ownCells(g, pid).length > 1 && !ownCells(g, pid).some((c) => c.i !== hex && distance(w, c.i, hex) <= 2)) { g.players[pid].favor++; out(`${name}'s wayfarers reach far lands (+1 Divine Power).`); }
  if (kinTraits(g, pid).includes('wandering') && ownCells(g, pid).length > 1 && !ownCells(g, pid).some((c) => c.i !== hex && distance(w, c.i, hex) <= 3)) { g.players[pid].favor++; out(`${name}'s wanderers found ${sName} far from home (+1 Divine Power).`); }
  if (trait(g, pid, 'wildfolk') && FOREST.includes(cell.biome)) {
    const wild = neighbors(w, hex).map((i) => w.cells[i]).filter((c) => FOREST.includes(c.biome) && !c.people && !c.settlement && !isBeast(c));
    for (const c of wild) c.people = people;
    if (wild.length) out(`${name}'s wildfolk settle ${wild.length} woodland hex${wild.length > 1 ? 'es' : ''} around ${sName}.`);
  }
  const start = g.artifacts.find((a) => a.god === pid && a.hex === null && a.origin === 'Starting artifact');
  if (start) { start.hex = hex; if (start.effect === 'orb') placeOrb(g, hex); out(`${start.name} is enshrined in ${sName}.`, 'artifact'); }
  joinNearbyState(g, hex, pid);
  if (trait(g, pid, 'gentle')) for (const n of w.cells.filter((c) => c.settlement?.god === null && distance(w, c.i, hex) <= 2)) { transfer(g, n.i, pid); out(`The independent ${n.settlement.name} joins ${name}'s gentle folk.`); }
  if (cell.ore) { delete cell.ore; g.players[pid].favor++; out(`${name}'s people mine the star-ore at ${sName} (+1 Divine Power).`); }
  discover(g, hex, pid, out, rng);
}

const folkOf = (g, id) => g.world.peoples.find((p) => p.id === id);
const peopleName = (g, id) => folkOf(g, id)?.name || 'Unknown people';
const lineageTrait = (g, c) => folkOf(g, c.settlement?.people)?.lineage?.trait;
// The small traits of the lineages that hold a town under this god.
export const kinTraits = (g, pid) => [...new Set(ownCells(g, pid).map((c) => lineageTrait(g, c)).filter(Boolean))];
const SYL = [['Ar', 'Bel', 'Cor', 'Dun', 'El', 'Fen', 'Gal', 'Har', 'Ist', 'Kar', 'Lor', 'Mor', 'Nar', 'Os', 'Pel', 'Quel', 'Ros', 'Sar', 'Tor', 'Ul', 'Val', 'Wyn', 'Yr', 'Zan'],
  ['a', 'e', 'i', 'o', 'u', 'ae', 'ia', 'or', 'en', 'an'], ['dor', 'heim', 'mere', 'gard', 'hold', 'ford', 'vale', 'rith', 'mar', 'stead', 'thal', 'wick']];
// Re-rolls a few times so two towns rarely share a name.
function placeName(rng, g) {
  let n;
  for (let t = 0; t < 8; t++) { n = SYL.map((s) => rng.pick(s)).join(''); if (!g.world.cells.some((c) => c.settlement?.name === n)) break; }
  return n;
}
// A name no legend has carried yet, while the list lasts.
export function legendName(g, rng) {
  const fresh = LEGEND_NAMES.filter((n) => !g.legends.some((l) => l.name === n));
  return rng.pick(fresh.length ? fresh : LEGEND_NAMES);
}

// roll: this defense meets a die roll now, so race traits that add to it count as firing.
export function defense(g, hex, roll = false) {
  const fired = roll ? fire : () => true;
  const w = g.world;
  const c = w.cells[hex];
  const s = c.settlement;
  let d = BIOMES[c.biome].defense + RELIEF[c.relief].defense + (s?.fort || 0) + (c.river ? 1 : 0);
  const q = s?.god;
  if (q === null || q === undefined) return d;
  if (pantheonOf(g, q) && w.cells.some((x) => x.settlement && x.settlement.god !== q && distance(w, x.i, hex) <= 2 && allied(g, q, x.settlement.god))) d++;
  if (has(g, q, 'Arcana') && c.ley) d++;
  if (c.river && patronNear(g, q, 'river', hex, 4)) d++;
  if (patronNear(g, q, 'dragon', hex, 3) && g.artifacts.some((a) => a.hex === hex && a.god === q)) d++;
  if (c.relief !== 'lowland' && wonderNear(g, q, 'Halls of the Hollow Earth', hex, 3)) d++;
  if (FOREST.includes(c.biome)) d += (has(g, q, 'Nature') ? 1 : 0) + (hasArt(g, q, 'heartwood') ? 1 : 0);
  if (has(g, q, 'Peace')) d += Math.min(2, pactCount(g, q));
  if (coastal(w, c)) d += (has(g, q, 'Tempest') ? 1 : 0) + (trait(g, q, 'seafarers') ? 1 : 0);
  if (has(g, q, 'Twilight') && s.fort === 0) d++;
  if (unclaimed(g, 'Light') && isDark(g, q)) d++;
  if (trait(g, q, 'mountainfolk') && c.relief !== 'lowland') d++;
  if (trait(g, q, 'hellborn') && ['desert', 'volcanic'].includes(c.biome)) d++;
  if (trait(g, q, 'berserkers')) d--;
  if (g.players[q].exposed >= g.round) d--;
  const holds = g.artifacts.some((a) => a.hex === hex && a.god === q && !a.lost);
  if (holds && has(g, q, 'Draconic')) d++;
  if (g.artifacts.some((a) => a.hex === hex && a.god === q && a.effect === 'egg' && !a.dormant && a.round <= g.round - 3)) d += 3;
  if (has(g, q, 'Frost') && COLD.includes(c.biome)) d++;
  if (trait(g, q, 'winterfolk') && (COLD.includes(c.biome) || c.relief !== 'lowland')) d++;
  if (trait(g, q, 'kinfolk') && neighbors(w, hex).some((n) => w.cells[n].settlement?.god === q)) d++;
  if (trait(g, q, 'swampborn') && ['swamp', 'jungle'].includes(c.biome) && fired(g, q, 'swampborn')) d++;
  if (trait(g, q, 'powerful') && s.fort >= 1 && fired(g, q, 'powerful')) d++;
  if (trait(g, q, 'underdark') && (c.relief !== 'lowland' || c.feature?.type === 'chasm' || neighbors(w, hex).some((n) => w.cells[n].feature?.type === 'chasm')) && fired(g, q, 'underdark'))
    d += [hex, ...neighbors(w, hex)].some((n) => w.cells[n].feature?.type === 'chasm') ? 2 : 1;
  if (trait(g, q, 'seaborn') && coastal(w, c) && fired(g, q, 'seaborn')) d++;
  if (trait(g, q, 'tombkeepers') && nearTomb(g, hex)) d++;
  if (g.artifacts.some((a) => a.hex === hex && a.god === q && a.effect === 'ward' && !a.dormant)) d += 2;
  if (artNear(g, q, 'lantern', hex, 2)) d++;
  const kin = folkOf(g, s.people)?.lineage;
  if (kin && ((kin.trait === 'homeland' && kin.land === landOf(w, c)) || (kin.trait === 'guarded' && hasBuilding(c, 'temple')))) d++;
  if (hasBuilding(c, 'castle')) d += 2;
  d += relicPower(g, q, 'armor', hex, 0);
  return d;
}

const nearTomb = (g, hex) => [hex, ...neighbors(g.world, hex)].some((n) => g.world.cells[n].landmark?.tomb);
export const fullMoon = (g) => g.round % 2 === 0;
const moonlit = (g, pid, hex) => fullMoon(g) || wonderNear(g, pid, 'Lake of the Moon\'s Birth', hex, 3); // a full moon for this god's attacks there
const moonstoned = (g, hex, q) => !fullMoon(g) && g.artifacts.some((a) => a.hex === hex && a.god === q && a.effect === 'moonstone' && !a.dormant);
// Nobody can take this settlement this round, by force or any other way.
const held = (g, hex) => { const s = g.world.cells[hex].settlement; return !!s && (s.sanctuary === g.round || moonstoned(g, hex, s.god)); };

// One god's attack roll on a hex: a die, its strength and every bonus that applies.
function attackRoll(g, pid, hex, strength, rng) {
  const w = g.world;
  const cell = w.cells[hex];
  const s = cell.settlement;
  const die = has(g, pid, 'Chaos') ? 10 : 6;
  let v = rng.die(die);
  if (v === 1 && trait(g, pid, 'lucky') && fire(g, pid, 'lucky')) v = rng.die(die);
  if (hasArt(g, pid, 'dice')) v = Math.max(v, rng.die(die));
  if (trait(g, pid, 'titans') && strength >= 2 && fire(g, pid, 'titans')) v++;
  v += strength + (has(g, pid, 'Astral') || neighbors(w, hex).some((n) => w.cells[n].settlement?.god === pid) ? 1 : 0);
  if (has(g, pid, 'Moon') && moonlit(g, pid, hex)) v += 2;
  if (s && wonders(g, 'City of Gold').some((x) => distance(w, x.i, hex) <= 1)) v++;
  if (s && coastal(w, cell) && patronNear(g, pid, 'sea')) v++;
  if (patronNear(g, pid, 'genie', hex, 3)) v++;
  v += (has(g, pid, 'War') ? 1 : 0) + (trait(g, pid, 'warlike') ? 1 : 0) + (trait(g, pid, 'berserkers') ? 2 : 0) + (g.players[pid].fury >= g.round ? 1 : 0);
  if (g.players[pid].fierce !== g.round && kinTraits(g, pid).includes('fierce')) { if (live) g.players[pid].fierce = g.round; v++; }
  if (artNear(g, pid, 'banner', hex, 2)) v++;
  if (wonderNear(g, pid, 'Hall of the Fallen', hex, 3)) v++;
  if (artNear(g, pid, 'warbanner', hex, 3)) v += 2;
  v += relicPower(g, pid, 'weapon', hex, 1) + (isBeast(cell) ? 2 * relicPower(g, pid, 'key', hex, 3) : 0);
  if (w.cells.some((x) => x.settlement?.god === pid && hasBuilding(x, 'camp') && distance(w, x.i, hex) <= 2)) v++;
  if (g.legends.some((l) => l.alive && l.god === pid && l.kind === 'tyrant' && distance(w, l.hex, hex) <= 3)) v += 2;
  if (isBeast(cell)) {
    v += (has(g, pid, 'Light') ? 2 : 0) + (hasArt(g, pid, 'sunblade') ? 3 : 0) + (wonderNear(g, pid, 'Gate of the Rising Sun', hex, 3) ? 2 : 0);
    if (trait(g, pid, 'starsworn') && ['rift', 'pretender'].includes(cell.feature.type)) v += 3;
    if (trait(g, pid, 'celestial') && fire(g, pid, 'celestial')) v++;
  } else if (s) {
    const q = s.god, kin = folkOf(g, s.people)?.lineage;
    if (kin?.trait === 'unseen' && kin.hid !== g.round) { if (live) kin.hid = g.round; v--; }
    if (has(g, pid, 'Light') && q !== null && isDark(g, q)) v += 2;
    if (has(g, pid, 'Death') && s.fort === 0) v++;
    if (trait(g, pid, 'breath') && s.fort === 0 && fire(g, pid, 'breath')) v++;
    if (trait(g, pid, 'raiders') && q === null && fire(g, pid, 'raiders')) v++;
    if (trait(g, pid, 'relentless') && s.fort > 0 && fire(g, pid, 'relentless')) v++;
    if (s.fort > 0 && has(g, pid, 'Flame')) v++;
    if (has(g, pid, 'Blood') && q !== null && (g.grudges || []).some((x) => x.by === q && x.on === pid && x.round >= g.round - 2)) v += 2;
    if (has(g, pid, 'Tempest') && coastal(w, cell)) v++;
    if (q !== null) {
      v -= (has(g, q, 'Darkness') ? 1 : 0) + (trait(g, q, 'stealthy') ? 1 : 0) + (artNear(g, q, 'veil', hex, 2) ? 2 : 0);
      if (trait(g, q, 'underfolk') && (cell.relief !== 'lowland' || neighbors(w, hex).some((n) => w.cells[n].feature?.type === 'chasm'))) v -= 2;
    }
  }
  return v;
}

// The chance (0 to 1) that an attack of this strength wins, for a god weighing it up. Rerolls (Lucky, the dice artifact) are left out, so it can be a little low.
export function attackChance(g, pid, hex, strength = 1) {
  const die = has(g, pid, 'Chaos') ? 10 : 6, c = g.world.cells[hex];
  const edge = attackRoll(g, pid, hex, strength, { die: () => 0 }) - (fightable(c) ? beastDefense(c.feature) : defense(g, hex));
  let wins = 0;
  for (let a = 1; a <= die; a++) for (let d = 1; d <= 6; d++) if (a + edge > d) wins++;
  return wins / (die * 6);
}

function resolveAttack(g, a, out, rng) {
  const w = g.world;
  const cell = w.cells[a.hex];
  const name = godName(g, a.pid);
  const war = unclaimed(g, 'War') ? ' (War is unclaimed: each attack took 2 actions)' : '';
  const s = cell.settlement;
  if (!s || s.god === a.pid) { out(`${name}'s armies find nothing to fight at ${hexLabel(w, a.hex)}.`); return; }
  const atk = attackRoll(g, a.pid, a.hex, a.strength, rng);
  const def = rng.die(6) + defense(g, a.hex, true);
  const target = s.god === null ? 'independent' : godName(g, s.god) + '\'s';
  if (s.god !== null) {
    (g.grudges ||= []).push({ by: a.pid, on: s.god, round: g.round });
    if (hasPact(g, a.pid, s.god)) { breakPact(g, a.pid, s.god); out(`${name} breaks the pact with ${godName(g, s.god)}!`, 'war'); }
  }
  if (s.sanctuary === g.round) { out(`${name} attacks ${target} ${s.name}, but sanctuary holds it this round.`, 'war'); return; }
  if (moonstoned(g, a.hex, s.god)) { out(`${name} attacks ${target} ${s.name}, but under the new moon its moonstone hides it.`, 'war'); return; }
  if (s.god !== null && a.strength < 2 && wonderNear(g, s.god, 'Labyrinth', a.hex, 1)) { out(`${name}'s armies are lost in the Labyrinth before ${s.name}: only a host of strength 2 finds the way.`, 'war'); return; }
  if (trait(g, a.pid, 'stormriders') && s.god !== null && coastal(w, cell) && g.players[a.pid].plundered !== g.round) {
    g.players[a.pid].plundered = g.round; g.players[a.pid].favor++;
    out(`${name}'s stormriders plunder the coast of ${s.name} (+1 Divine Power).`, 'war');
  }
  if (trait(g, a.pid, 'firebrands')) {
    const wood = neighbors(w, a.hex).map((i) => w.cells[i]).find((c) => WOODS.includes(c.biome));
    if (wood) { wood.biome = 'grassland'; tally(g, a.pid, 'burned'); out(`${name}'s firebrands burn the woods at ${hexLabel(w, wood.i)}.`, 'war'); }
  }
  if (atk <= def) {
    const hits = s.god !== null && trait(g, s.god, 'wardens') ? 0 : Math.min(s.fort, trait(g, a.pid, 'relentless') && s.fort >= 2 && fire(g, a.pid, 'relentless') ? 2 : 1);
    s.fort -= hits;
    const wall = hits ? `, but knocks down ${hits > 1 ? `${hits} walls` : 'a wall'}` : '';
    out(`${name} attacks ${target} ${s.name} (${atk} vs ${def}) and is repelled${wall}.${war}`, 'war');
    if (s.god !== null && has(g, s.god, 'Twilight')) { g.players[s.god].favor++; out(`${s.name} holds the threshold: ${godName(g, s.god)} gains 1 Divine Power.`); }
    if (trait(g, a.pid, 'thieves') && g.artifacts.some((x) => x.hex === a.hex)) stealArtifact(g, a.hex, a.pid, out, `In the confusion, ${name}'s thieves steal`);
    return;
  }
  out(`${name} conquers ${target} ${s.name} (${atk} vs ${def}).${war}`, 'war');
  battlefield(g, a.hex, s.name, out);
  tally(g, a.pid, 'conquered');
  if (s.god !== null) { g.players[a.pid].favor++; g.players[s.god].favor--; out(`${name} takes 1 Divine Power from ${godName(g, s.god)} in the conquest.`); }
  if (s.god !== null && has(g, a.pid, 'Blood') && (g.grudges || []).some((x) => x.by === s.god && x.on === a.pid && x.round >= g.round - 2)) { g.players[a.pid].favor += 3; out(`The blood feud is paid: ${name} gains 3 more Divine Power.`); }
  s.fort = 0;
  for (const l of g.legends.filter((x) => x.alive && x.hex === a.hex && !wonderNear(g, x.god, 'Isle of Apples', a.hex, 3))) { l.alive = false; out(`The ${l.kind} ${l.name} falls with ${s.name}.`, 'legend'); }
  transfer(g, a.hex, a.pid, out);
  if (trait(g, a.pid, 'werefolk') && moonlit(g, a.pid, a.hex)) {
    const mine = chosenPeople(g, a.pid, a.hex);
    const bitten = neighbors(w, a.hex).map((i) => w.cells[i]).filter((c) => c.people && c.people !== mine && !c.settlement);
    for (const c of bitten) c.people = mine;
    if (bitten.length) out(`The bite spreads: ${bitten.length} tribe${bitten.length > 1 ? 's' : ''} around ${s.name} turn to ${name}'s werefolk.`, 'war');
  }
  if (has(g, a.pid, 'Flame')) for (const n of neighbors(w, a.hex).map((i) => w.cells[i]).filter((c) => c.settlement && c.settlement.god !== a.pid && c.settlement.fort > 0)) { n.settlement.fort--; out(`The fire spreads to ${n.settlement.name} (−1 wall).`, 'war'); }
}

// Smiths carry the artifacts of a falling settlement to their god's nearest other one.
function smithsCarry(g, hex, pid, out) {
  if (!trait(g, pid, 'smiths')) return;
  const w = g.world;
  const home = ownCells(g, pid).filter((c) => c.i !== hex).sort((a, b) => distance(w, a.i, hex) - distance(w, b.i, hex))[0];
  if (!home) return;
  for (const a of g.artifacts.filter((x) => x.hex === hex && x.god === pid && !x.lost)) {
    a.hex = home.i;
    if (a.effect === 'orb') placeOrb(g, home.i);
    out?.(`${godName(g, pid)}'s smiths carry ${a.name} to safety in ${home.settlement.name}.`, 'artifact');
  }
}

// Moves a settlement (and the artifacts in it) to another god, or to no god.
function transfer(g, hex, to, out) {
  const w = g.world;
  const s = w.cells[hex].settlement;
  if (s.state !== null) {
    const st = g.states[s.state];
    if (s.capital) collapseState(g, st, out || (() => {}));
    else { for (const c of w.cells) if (c.state === st.id && distance(w, c.i, hex) <= 1 && !c.settlement?.capital) c.state = null; }
  }
  if (to !== null && s.god !== null && s.god !== to) { tally(g, to, 'taken'); s.taken = g.round; }
  if (s.god !== null && s.god !== to) devote(g, s.god, -1);
  if (s.god !== null && s.god !== to) for (const p of g.players.filter((q) => q.id !== to && has(g, q.id, 'Death') && nearOwn(g, q.id, hex, 3))) { p.favor++; out?.(`${godName(g, p.id)} gathers the souls of the fallen of ${s.name} (+1 Divine Power).`, 'note'); }
  if (s.god !== null && s.god !== to && trait(g, s.god, 'raven') && fire(g, s.god, 'raven')) { g.players[s.god].favor++; out?.(`The Raven Queen takes her due from ${s.name}: ${godName(g, s.god)} gains 1 Divine Power.`, 'note'); }
  if (s.god !== null && s.god !== to && wonderNear(g, s.god, 'Hall of the Fallen', hex, 3)) { g.players[s.god].favor++; out?.(`The fallen of ${s.name} go to the Hall: ${godName(g, s.god)} gains 1 Divine Power.`, 'note'); }
  if (s.god !== to) smithsCarry(g, hex, s.god, out);
  for (const art of g.artifacts.filter((x) => x.hex === hex && x.god !== to)) { if (to !== null) tally(g, to, 'stolen'); art.god = to; if (out && to !== null) out(`${godName(g, to)} captures ${art.name}.`, 'war'); }
  s.god = to; s.state = null; s.capital = false;
  if (s.cult && s.cult.god === to) delete s.cult;
  if (to !== null) joinNearbyState(g, hex, to);
}

function stealArtifact(g, hex, pid, out, how) {
  const w = g.world;
  const art = g.artifacts.find((x) => x.hex === hex);
  const home = w.cells.filter((c) => c.settlement?.god === pid).sort((a, b) => distance(w, a.i, hex) - distance(w, b.i, hex))[0];
  if (!art || !home) return;
  const s = w.cells[hex].settlement;
  if (trait(g, s.god, 'telepaths')) { out(`Thieves of ${godName(g, pid)} come for ${art.name}, but the people of ${s.name} are mind-shielded.`); return; }
  art.god = pid; art.hex = home.i;
  tally(g, pid, 'stolen');
  if (art.effect === 'orb') placeOrb(g, home.i);
  out(`${how} ${art.name} from ${s.name}, carrying it to ${home.settlement.name}.`, 'artifact');
}

// Every god who attacked the same evil, monster or would-be god this round fights it together.
function fightBeast(g, hex, list, out, rng) {
  const w = g.world;
  const f = w.cells[hex].feature;
  const rolls = list.map((a) => ({ pid: a.pid, v: attackRoll(g, a.pid, hex, a.strength, rng) }));
  const total = rolls.reduce((s, r) => s + r.v, 0);
  const strength = list.reduce((s, a) => s + a.strength, 0);
  const who = rolls.map((r) => godName(g, r.pid)).join(' and ');
  const def = rng.die(6) + beastDefense(f);
  const together = list.length > 1 ? ' together' : '';
  const v = (one, many) => (list.length > 1 ? many : one);
  if (total > def) beastFalls(g, hex, rolls, out, `${who}${together} ${v('strikes', 'strike')} ${f.name} (${total} vs ${def})`, rng);
  else if (f.type === 'evil') {
    const was = f.threat;
    f.threat = Math.max(1, f.threat - Math.ceil(strength / 2));
    out(`${who}${together} ${v('attacks', 'attack')} ${f.name} (${total} vs ${def}) and ${v('is', 'are')} thrown back, but ${v('wounds', 'wound')} it (threat ${was} → ${f.threat}).`, 'evil');
  } else if (f.might !== undefined) {
    f.might = Math.max(0, f.might - POWER_WILL.strike); f.struck = g.round;
    out(`${who}${together} ${v('attacks', 'attack')} ${f.name} (${total} vs ${def}) and ${v('is', 'are')} thrown back, but its might wanes (${f.might} of ${POWER_WILL.need}).`, 'war');
  } else out(`${who}${together} ${v('attacks', 'attack')} ${f.name} (${total} vs ${def}) and ${v('is', 'are')} thrown back.`, f.type === 'pretender' ? 'throne' : 'war');
}

const beastDefense = (f) => (f.type === 'evil' ? 2 + f.threat : f.type === 'pretender' ? (f.ascended ? 6 : 4) : f.type === 'power' ? POWER_FAVOR.defense + (f.ward || 0) : f.type === 'rift' ? 3 : 2);

function beastFalls(g, hex, rolls, out, text, rng) {
  const w = g.world;
  const cell = w.cells[hex];
  const f = cell.feature;
  if (f.type === 'rift') {
    cell.feature = null;
    for (const r of rolls) g.players[r.pid].favor += 3;
    out(`${text} and ${rolls.length > 1 ? 'close' : 'closes'} the planar rift! ${rolls.length > 1 ? 'Each god who fought gains' : 'That is worth'} 3 Divine Power.`, 'war');
  } else if (f.type === 'evil') {
    f.awake = false; f.sealed = true;
    for (const r of rolls) { g.evilsDefeated.push({ name: f.name, god: r.pid, round: g.round }); devote(g, r.pid, 1); }
    out(`${text} and ${rolls.length > 1 ? 'seal' : 'seals'} it away again! ${rolls.length > 1 ? 'Each god who fought gains' : 'That is worth'} 3 Divine Power.`, 'evil');
  } else if (f.type === 'pretender') {
    const best = rolls.slice().sort((a, b) => b.v - a.v)[0].pid;
    cell.feature = null;
    out(`${text} and ${rolls.length > 1 ? 'slay' : 'slays'} the would-be god!`, 'throne');
    if (f.domain) claimDomain(g, best, f.domain, out, `by slaying ${f.name}`, rng);
  } else if (f.type === 'power') {
    slayPower(g, cell, rolls, out, text);
  } else {
    cell.feature = null;
    out(`${text} and ${rolls.length > 1 ? 'drive' : 'drives'} it from ${hexLabel(w, hex)}.`, 'war');
  }
  // After the fight line, so the reward reads as following it.
  for (const pid of new Set(rolls.map((r) => r.pid))) {
    tally(g, pid, 'foes');
    if (has(g, pid, 'Light')) { g.players[pid].favor++; out(`${godName(g, pid)}'s light drives back the dark (+1 Divine Power).`); }
    if (has(g, pid, 'Twilight')) { g.players[pid].favor++; out(`${godName(g, pid)} guards the threshold (+1 Divine Power).`); }
  }
}

// Hidden things a god doesn't know about yet: wonders, thrones, sealed evils.
const hiddenThings = (g, pid) => g.world.cells.filter((c) => ((c.feature?.type === 'wonder' || c.feature?.type === 'throne') && c.feature.hidden)
  || (c.feature?.type === 'evil' && c.feature.hidden && !c.feature.awake)).filter((c) => !g.players[pid].known.includes(c.i));

function learn(g, pid, c) {
  const p = g.players[pid];
  const f = c.feature;
  p.known.push(c.i);
  const what = f.type === 'wonder' ? `the ${f.name} (a wonder)` : f.type === 'throne' ? `the empty throne of ${f.domain}` : `${f.name}, a sealed evil`;
  p.secrets.push(`Round ${g.round}: ${what} lies at ${hexLabel(g.world, c.i)}.`);
}

// Reveals hidden things within r hexes to everyone. Returns how many.
function reveal(g, hex, r, out, by) {
  const w = g.world;
  let n = 0;
  for (const c of w.cells.filter((x) => x.feature?.hidden && distance(w, x.i, hex) <= r)) {
    c.feature.hidden = false; n++;
    const f = c.feature;
    out(f.type === 'wonder' ? `The ${f.name} is revealed at ${hexLabel(w, c.i)}.` : f.type === 'throne' ? `The empty throne of ${f.domain} is revealed at ${hexLabel(w, c.i)}! Settle beside it to claim it.`
      : `${f.name} is revealed, sealed beneath ${hexLabel(w, c.i)}.`, f.type === 'throne' ? 'throne' : 'wonder');
  }
  for (const c of w.cells.filter((x) => x.feature?.type === 'ruins' && !x.feature.known && distance(w, x.i, hex) <= r)) c.feature.known = true;
  return n;
}

function discover(g, hex, pid, out, rng) {
  const w = g.world;
  const name = godName(g, pid);
  const r = (has(g, pid, 'Knowledge') ? 1 : 0) + (unclaimed(g, 'Darkness') ? 1 : 0);
  const lore = () => { if (trait(g, pid, 'loremasters')) { g.players[pid].favor++; out(`${name}'s loremasters write it down (+1 Divine Power).`); } };
  const spots = w.cells.filter((c) => distance(w, c.i, hex) <= r).map((c) => c.i).sort((a, b) => distance(w, a, hex) - distance(w, b, hex));
  for (const i of spots) {
    const f = w.cells[i].feature;
    if (f?.type === 'wonder' && f.hidden) { f.hidden = false; f.foundBy = pid; out(`${name}'s people discover the ${f.name}!`, 'wonder'); lore(); }
    if (f?.type === 'throne' && f.hidden) { f.hidden = false; out(`${name}'s people find the hidden throne of ${f.domain} at ${hexLabel(w, i)}! A god with a settlement on or next to it may claim it.`, 'throne'); lore(); }
    if (f?.type === 'ruins' && !f.explored) {
      f.explored = true;
      if (f.artifact) {
        addArtifact(g, { name: f.artifact, effect: rng.pick(['ward', 'banner', 'crown', 'beacon', 'harvest']), god: pid, hex: w.cells[i].settlement?.god === pid ? i : hex, origin: 'Ancient artifact found in ruins', round: g.round, cursed: rng.die(CURSE_CHANCE) === 1 });
        out(`In the ruins, ${name}'s people unearth ${f.artifact}. ${ARTIFACT_TEXT(g.artifacts[g.artifacts.length - 1].effect, g.artifacts[g.artifacts.length - 1])}`, 'artifact');
        if (rng.next() < 0.34) { out(`${f.artifact} was a seal...`, 'evil'); wakeEvil(g, null, out, rng); }
      } else out(`The ruins at ${hexLabel(w, i)} hold only dust.`);
    }
  }
  // A god's first settlement never wakes an evil: nobody could have known it was there.
  if (w.cells.filter((c) => c.settlement?.god === pid).length === 1) return;
  for (const n of [hex, ...neighbors(w, hex)]) {
    const e = w.cells[n].feature;
    if (e?.type === 'evil' && !e.awake && !e.sealed) wakeEvil(g, n, out, rng);
  }
}

function wakeEvil(g, hex, out, rng) {
  const w = g.world;
  const cands = w.cells.filter((c) => c.feature?.type === 'evil' && !c.feature.awake && !c.feature.sealed);
  const cell = hex === null ? rng.pick(cands) : w.cells[hex];
  if (!cell) return;
  Object.assign(cell.feature, { awake: true, hidden: false, threat: 1, woke: g.round });
  out(`${cell.feature.name} WAKES at ${hexLabel(w, cell.i)}! From next round it grows each round and ravages towns within 2 hexes. Gods can attack it together: their attacks add up, and even a failed strike wounds it.`, 'evil');
}

// The settlements a state founded here would unite: this god's stateless settlements, each within 3 hexes of another.
const dugIn = (g, pid, a, b) => trait(g, pid, 'delvers') && [a, b].every((i) => g.world.cells[i].relief !== 'lowland'); // Delvers' tunnels
const inOwnState = (g, s) => s.state !== null && g.states[s.state].god === s.god; // a guest in a pact partner's state may still found one
export function stateMembers(g, hex, pid) {
  const w = g.world;
  const members = [hex];
  for (let k = 0; k < members.length; k++) {
    for (const c of w.cells) {
      if (c.settlement?.god === pid && !inOwnState(g, c.settlement) && !members.includes(c.i) && distance(w, c.i, members[k]) <= (dugIn(g, pid, c.i, members[k]) ? 5 : 3)) members.push(c.i);
    }
  }
  return members;
}

const stateName = (g, base, hex) => (g.states.some((x) => x.name === base) ? `${base} of ${g.world.cells[hex].settlement.name}` : base);
function foundState(g, hex, pid, detail, out) {
  const w = g.world;
  const members = stateMembers(g, hex, pid);
  if (members.length < stateMin(g, pid, hex)) { out(`${godName(g, pid)} tries to found a state at ${w.cells[hex].settlement.name}, but too few settlements stand near it.`); return; }
  if (members.length < STATE_MIN) fire(g, pid, 'founders');
  const base = detail || `Realm of ${peopleName(g, w.cells[hex].settlement.people)}`;
  const st = { id: g.states.length, name: stateName(g, base, hex), god: pid, capital: hex, people: w.cells[hex].settlement.people, founded: g.round, fallen: null };
  g.states.push(st);
  for (const m of members) {
    const s = w.cells[m].settlement;
    s.state = st.id; s.capital = m === hex;
    claimAround(g, m, st.id);
  }
  out(`${godName(g, pid)} unites ${members.length} settlement${members.length > 1 ? 's' : ''} into the state of ${st.name}, capital ${w.cells[hex].settlement.name}.`, 'state');
}

function claimAround(g, hex, stateId) {
  for (const n of [hex, ...neighbors(g.world, hex)]) {
    const c = g.world.cells[n];
    if (isLand(c) && (c.state === null || n === hex)) c.state = stateId;
  }
}

function joinNearbyState(g, hex, pid) {
  const w = g.world;
  const st = g.states.find((s) => s.god === pid && s.fallen === null && w.cells.some((c) => c.state === s.id && distance(w, c.i, hex) <= 2));
  if (!st) return;
  w.cells[hex].settlement.state = st.id;
  claimAround(g, hex, st.id);
}

function collapseState(g, st, out) {
  st.fallen = g.round;
  for (const c of g.world.cells) {
    if (c.state === st.id) c.state = null;
    if (c.settlement?.state === st.id) { c.settlement.state = null; c.settlement.capital = false; }
  }
  out(`${st.name} loses its capital and breaks apart into tribes.`, 'state');
}

// The towns of a state that hold to the god who rules it (it may have guests, see partnerState).
const ruledTowns = (g, st) => g.world.cells.filter((c) => c.settlement?.state === st.id && c.settlement.god === st.god);
// Towns that would leave together: up to half, the farthest from the capital first.
function farHalf(g, st, towns) {
  const rebels = towns.filter((c) => !c.settlement.capital).sort((a, b) => distance(g.world, b.i, st.capital) - distance(g.world, a.i, st.capital));
  return rebels.slice(0, Math.ceil(rebels.length / 2));
}

// These towns leave a state and form one of their own, with the land around them. The first is its capital.
function splitState(g, old, towns, name) {
  const w = g.world, seat = towns[0];
  const st = { id: g.states.length, name: stateName(g, name, seat.i), god: old.god, capital: seat.i, people: seat.settlement.people, founded: g.round, fallen: null, from: old.from ?? old.id };
  g.states.push(st);
  for (const c of towns) { c.settlement.state = st.id; c.settlement.capital = c === seat; }
  for (const c of w.cells) if (c.state === old.id && towns.some((t) => distance(w, t.i, c.i) <= 1) && !(c.settlement && c.settlement.state === old.id)) c.state = st.id;
  return st;
}
// The towns of a state turn to another god (or none) with all that is in them.
function giveState(g, st, towns, god) {
  st.god = god;
  for (const c of towns) {
    c.settlement.god = god;
    for (const a of g.artifacts.filter((x) => x.hex === c.i)) a.god = god;
    if (god !== null) for (const l of g.legends.filter((x) => x.alive && x.hex === c.i)) l.god = god;
  }
}

// Who would leave this state in a schism, or null: the towns of another people than the capital's, or the far half of a large state. A temple in any of them keeps the faith whole.
export function schismatics(g, st) {
  if (st.fallen !== null || st.god === null || g.players[st.god].child) return null;
  const towns = ruledTowns(g, st);
  const home = g.world.cells[st.capital].settlement?.people;
  const folk = new Map();
  for (const c of towns) if (c.settlement.people !== home && !c.settlement.capital) folk.set(c.settlement.people, [...(folk.get(c.settlement.people) || []), c]);
  const [other] = [...folk.values()].sort((a, b) => b.length - a.length);
  const mixed = towns.length >= SCHISM.mixed && other?.length >= 2;
  // Once they quarrel, the towns named then are the ones that leave.
  const leave = st.quarrel ? towns.filter((c) => st.quarrel.towns.includes(c.i) && !c.settlement.capital) : mixed ? other : towns.length >= SCHISM.size ? farHalf(g, st, towns) : [];
  return leave.length && !leave.some((c) => hasBuilding(c, 'temple')) ? { towns: leave, mixed } : null;
}

// Large states and states of several peoples quarrel over their god. If no temple rises among the towns that would leave, the state splits.
function schisms(g, out, rng) {
  for (const st of g.states.slice()) {
    const who = schismatics(g, st);
    if (!who) {
      if (st.quarrel && st.fallen === null) out(`The faithful of ${st.name} are reconciled, and the state holds together.`, 'state');
      delete st.quarrel;
      continue;
    }
    const pid = st.god, dv = devotion(g, pid);
    if (!st.quarrel) {
      if (rng.next() >= (SCHISM.chance * (who.mixed ? 2 : 1) + (dv <= DEVOTION.restless ? SCHISM.restless : 0)) * (dv >= DEVOTION.fervent ? 0.5 : 1)) continue;
      st.quarrel = { round: g.round, towns: who.towns.map((c) => c.i) };
      out(`${who.mixed ? `The ${peopleName(g, who.towns[0].settlement.people)}` : 'The far towns'} of ${st.name} quarrel over the true will of ${godName(g, pid)}. Unless a temple rises in ${who.towns.length > 1 ? 'one of ' : ''}${listed(who.towns.map((c) => c.settlement.name))}, the state splits at the end of round ${g.round + SCHISM.rounds}.`, 'state');
    } else if (g.round >= st.quarrel.round + SCHISM.rounds) {
      const { plan } = st.quarrel;
      delete st.quarrel;
      schism(g, st, who.towns, plan, out, rng);
    }
  }
}

// Only one twin per god, and only while there is room for another god.
const canTwin = (g, pid) => g.players[pid].twin === undefined && !g.players.some((q) => q.twin === pid) && g.players.length < GOD_COLORS.length;

// A state splits in two over its god. The seceding half follows a twin of that god with the same domains and its own Tarot card.
// With no room for another god, or a twin already in the world, both states keep the same god.
function schism(g, old, towns, plan, out, rng) {
  const w = g.world, pid = old.god, p = g.players[pid], seat = towns[0].settlement;
  const folk = folkOf(g, seat.people);
  const twin = canTwin(g, pid), split = decideSplit(g, old, towns, plan, rng);
  const st = splitState(g, old, towns, `Realm of ${split ? `the ${split.leave.name}` : twin && folk?.id === p.chosen ? `the ${folk.name} of ${seat.name}` : peopleName(g, seat.people)}`);
  devote(g, pid, -1);
  if (!twin) {
    out(`Schism! ${old.name} splits in two over how to worship ${godName(g, pid)}. ${st.name} breaks away under the same god, with its capital at ${seat.name}.`, 'state');
    if (split) partWays(g, folk, st, pid, split, 'schism', out);
    return;
  }
  const first = firstName(g, pid), race = folk?.race || p.people?.race || '', domains = p.domains.slice(0, 2);
  if (split?.cause === 'domain') domains.reverse(); // the twin puts the other domain first
  const q = Object.assign(newPlayer(g.players.length, first, true), { name: 'AI', letter: p.letter, twin: pid, born: g.round, color: TWIN_COLORS[pid], domains, alignment: rng.pick(ALIGNMENTS),
    godName: `${first} of ${seat.name}, the ${DOMAIN_TITLES[domains[0]][0]}-${DOMAIN_TITLES[domains.at(-1)][1]}`, traits: [...(p.traits || [])], tarot: dealCard(g, domains, rng),
    lore: `The ${first} that ${st.name} believes in, since its schism from ${old.name}.` });
  g.players.push(q);
  g.pacts.push({ a: pid, b: q.id, round: g.round });
  giveState(g, st, towns, q.id);
  out(`Schism! ${old.name} splits in two over the true will of ${godName(g, pid)}. ${st.name} breaks away with ${towns.length} town${towns.length > 1 ? 's' : ''}, and the ${first} it worships is another god: ${q.godName}, a twin with a will of its own. A pact still binds the two.`, 'state');
  // A people this god spawned follows the twin whole if none of it stays; any other people splits, and its towns and tribes in the new state are a people of their own.
  if (split) q.chosen = partWays(g, folk, st, q.id, split, 'twin', out);
  else if (folk && folk.god === pid && folk.id !== p.chosen) { folk.god = q.id; q.chosen = folk.id; }
  else q.chosen = leavers(g, folk, st, q.id, `${folk?.name || race} of ${seat.name}`, race);
  const kin = folkOf(g, q.chosen);
  kin.traits = [...new Set([...q.traits, raceTrait(race), kin.lineage?.trait].filter(Boolean))];
  q.people = { name: kin.name, race };
  q.followers = race;
}

// The towns and tribes of a people in a new state become a people of their own. A lineage stays the lineage it was.
function leavers(g, folk, st, god, name, race) {
  const id = newPeople(g, name, race, god, st.capital), kin = folkOf(g, id);
  if (folk?.culture) kin.culture = folk.culture;
  if (folk?.lineage) { kin.lineage = { ...folk.lineage }; kin.traits.push(kin.lineage.trait); }
  for (const c of g.world.cells.filter((x) => x.state === st.id && x.people === folk?.id)) { c.people = id; if (c.settlement?.state === st.id) c.settlement.people = id; }
  st.people = id;
  return id;
}

// ---------- Lineages: a people divided by a split state becomes two, each with a name, a belief and a small trait ----------

const firstName = (g, pid) => godName(g, pid).split(/ the |,| of /)[0];
// What a people's lineages are lineages of: its base race, or its own name for a group.
const kindOf = (folk) => folk.lineage?.of || (raceTrait(folk.race) === 'devoted' ? folk.name.replace(/^the /i, '') : baseRace(folk.race));
const lineageNames = (g, of) => (g.splits || []).filter((x) => x.of === of).flatMap((x) => [x.stay, x.leave]).filter(Boolean).map((x) => x.name);
const lineageName = (word, of) => (word === 'Deep' && of === 'Elves' ? 'Drow' : `${word} ${of}`);

// The kind of land a hex is, as its people would tell it (a key of LANDS).
export function landOf(w, c) {
  if ([c.i, ...neighbors(w, c.i)].some((n) => w.cells[n].feature?.type === 'chasm')) return 'Deep';
  if (['volcanic', 'wastes'].includes(c.biome)) return 'Ash';
  if (['tundra', 'ice'].includes(c.biome)) return 'Frost';
  if (c.relief !== 'lowland') return 'Highland';
  return { forest: 'Wood', taiga: 'Wood', jungle: 'Jungle', swamp: 'Marsh', desert: 'Sand' }[c.biome] || (coastal(w, c) ? 'Shore' : 'Lowland');
}
function mainLand(w, towns) {
  const n = {};
  for (const c of towns) { const k = landOf(w, c); n[k] = (n[k] || 0) + 1; }
  return Object.keys(n).sort((a, b) => n[b] - n[a])[0];
}

// What this split could be about, or [] if no people stands on both sides or its race can hold no more lineages.
// Each cause names both sides; `first` is false once the race has lineages, and then only the side that leaves gets a new name.
export function splitCauses(g, st, towns) {
  const w = g.world, folk = folkOf(g, towns[0]?.settlement.people);
  const home = w.cells.filter((c) => c.settlement && c.settlement.people === folk?.id && !towns.includes(c));
  if (!folk || !home.length) return [];
  const of = kindOf(folk), taken = lineageNames(g, of), first = !taken.length;
  if (taken.length >= LINEAGE.max) return [];
  const keys = Object.keys(LINEAGE_TRAITS);
  const lands = [mainLand(w, home), mainLand(w, towns.filter((c) => c.settlement.people === folk.id))];
  const side = ([word, suits], land, belief) => ({ name: lineageName(word, of), land, belief, traits: [0, 3, 5].map((k) => keys[(keys.indexOf(suits) + k) % keys.length]) });
  const causes = [];
  // Of the words the leaving side could take, the first that no lineage of this race has yet.
  const add = (key, label, a, words, believe) => {
    const b = words.find(([word]) => !taken.includes(lineageName(word, of)) && !(first && word === a[0]));
    if (b) causes.push({ key, cause: key.split(':')[0], label, first, of, folk: folk.id, stay: first ? side(a, lands[0], believe(a[0], 0)) : null, leave: side(b, lands[1], believe(b[0], 1)) });
  };
  if (st.god !== null) {
    const ds = g.players[st.god].domains.slice(0, 2);
    for (const d of ds) add(`belief:${d}`, `What ${d} means`, DOMAIN_VIEWS[d][0], [DOMAIN_VIEWS[d][1], DOMAIN_VIEWS[d][0]], (word) => `They call ${firstName(g, st.god)} the ${word} One.`);
    if (ds.length > 1) add('domain', `${ds[0]} or ${ds[1]} first`, DOMAIN_VIEWS[ds[0]][0], DOMAIN_VIEWS[ds[1]], (word, k) => `They put ${ds[k]} before ${ds[1 - k]}.`);
  }
  if (lands[0] !== lands[1]) add('land', 'The land each side calls home', [lands[0], LANDS[lands[0]][1]], [[lands[1], LANDS[lands[1]][1]]], (word) => `They say ${LANDS[word][0]} made them.`);
  return causes;
}

// Rival domains split by domain, different lands by land, and anything else by belief.
function likelyCause(g, st, causes) {
  const [a, b] = st.god === null ? [] : g.players[st.god].domains;
  const rivals = RIVAL_PAIRS.some((x) => x.includes(a) && x.includes(b) && a !== b);
  return (rivals && causes.find((x) => x.key === 'domain')) || causes.find((x) => x.key === 'land') || causes[0];
}

// What a quarrel in a state asks of the god who rules it: the causes, the one that stands now, and which sides that god names (a twin names its own).
export function splitChoice(g, st) {
  const who = st.quarrel && schismatics(g, st), causes = who ? splitCauses(g, st, who.towns) : [];
  if (!causes.length) return null;
  const now = causes.find((x) => x.key === st.quarrel.plan?.cause) || likelyCause(g, st, causes);
  return { causes, now, sides: [...(now.first ? ['stay'] : []), ...(canTwin(g, st.god) ? [] : ['leave'])], plan: st.quarrel.plan || {}, towns: who.towns };
}

// Records what the ruling god decided about a quarrel. Returns an error message or null.
export function planSplit(g, st, { cause, ...picked }) {
  const ask = splitChoice(g, st), about = ask?.causes.find((x) => x.key === cause);
  if (!about) return 'This quarrel can no longer make a lineage.';
  const plan = { cause };
  for (const k of ask.sides) {
    const x = picked[k] || {}, name = String(x.name || '').trim().slice(0, LINEAGE.name);
    if (name && nameTaken(g, name, about.first && about.folk)) return `A people is already called ${name}. Choose another name.`;
    plan[k] = { name, trait: about[k].traits.includes(x.trait) ? x.trait : about[k].traits[0], belief: String(x.belief || '').trim().slice(0, LINEAGE.belief) };
  }
  if (plan.stay?.name && plan.stay.name.toLowerCase() === (plan.leave?.name || about.leave.name).toLowerCase()) return 'The two sides need different names.';
  st.quarrel.plan = plan;
  return null;
}
const nameTaken = (g, name, but) => g.world.peoples.some((x) => x.id !== but && x.name.toLowerCase() === name.toLowerCase());

// Settles what a split is about: the ruling god's plan where it made one, else what an AI god would pick.
function decideSplit(g, st, towns, plan, rng) {
  const causes = splitCauses(g, st, towns);
  if (!causes.length) return null;
  const about = causes.find((x) => x.key === plan?.cause) || likelyCause(g, st, causes);
  const settle = (k) => {
    const mine = about.key === plan?.cause && plan[k], x = about[k];
    return x && { name: mine?.name && !nameTaken(g, mine.name, about.first && about.folk) ? mine.name : x.name, trait: mine?.trait || rng.pick(x.traits), belief: mine?.belief || x.belief, land: x.land };
  };
  return { cause: about.cause, of: about.of, stay: settle('stay'), leave: settle('leave') };
}

// Divides a people: those in the new state leave as a new lineage, and in a race's first split those who stay become one too. Returns the new people's id.
// `how` is what split the state: a twin god's schism, a schism under the same god, or the Civil War event.
function partWays(g, folk, st, god, split, how, out) {
  const { cause, of, stay, leave } = split, was = folk.name, told = /'s kin$/.test(was) ? of : was.replace(/^the /i, '');
  const mark = (x, side) => {
    x.name = side.name;
    x.lineage = { of, cause, trait: side.trait, belief: side.belief, land: side.land, was, round: g.round };
    x.traits = [...(x.traits || []).filter((t) => !LINEAGE_TRAITS[t]), side.trait];
  };
  const id = leavers(g, folk, st, god, leave.name, folk.race);
  mark(folkOf(g, id), leave);
  if (stay) {
    mark(folk, stay);
    for (const p of g.players) if (p.chosen === folk.id) p.people.name = stay.name;
  }
  const side = (x, people) => x && { name: x.name, trait: x.trait, belief: x.belief, people };
  (g.splits ||= []).push({ round: g.round, of, how, cause, from: was, stay: side(stay, folk.id), leave: side(leave, id) });
  out(stay ? `The ${told} are one people no longer. Those who stay are the ${stay.name}: ${stay.belief} Those who leave are the ${leave.name}: ${leave.belief}` : `A new lineage parts from the ${told}: the ${leave.name}. ${leave.belief}`, 'people');
  return id;
}

// Every race that split, as a tree: [{ of, rows: [{ depth, name, text }] }]. What a twin god secretly wanted joins its people's belief when the game ends.
export function familyTree(g) {
  const cause = { belief: 'over belief', domain: 'over which domain comes first', land: 'by the land they lived on' };
  return [...new Set((g.splits || []).map((x) => x.of))].map((of) => {
    const splits = g.splits.filter((x) => x.of === of), rows = [];
    const row = (x, split, depth) => {
      const folk = folkOf(g, x.people), n = g.world.cells.filter((c) => c.settlement?.people === x.people).length;
      const twin = g.stage === 'end' && g.players.find((p) => p.chosen === x.people && p.twin !== undefined), card = twin && tarot(g, twin.id);
      rows.push({ depth, name: x.name, trait: LINEAGE_TRAITS[x.trait].name, round: split.round, text: `Parted ${cause[split.cause]} in round ${split.round}. ${x.belief}${card ? ` Their god secretly wanted this: ${card.text.toLowerCase()} (${card.name}).` : ''} ${LINEAGE_TRAITS[x.trait].name}: ${LINEAGE_TRAITS[x.trait].text} ${n ? `${n} town${n > 1 ? 's' : ''} today${folk?.god != null ? `, first led by ${godName(g, folk.god)}` : ''}.` : 'No town of theirs still stands.'}` });
      for (const s of splits) if (s !== split && !s.stay && s.from === x.name) row(s.leave, s, depth + 1);
    };
    for (const s of splits) {
      if (s.stay) row(s.stay, s, 1);
      if (s.stay || !splits.some((o) => [o.stay?.name, o.leave.name].includes(s.from) && o !== s)) row(s.leave, s, 1);
    }
    return { of, was: splits[0].from, rows };
  });
}

// A pact partner's state within 3 hexes of this town, which it could join as a guest.
export const partnerState = (g, hex) => { const { god } = g.world.cells[hex].settlement; return g.states.find((x) => x.god !== null && x.god !== god && x.fallen === null && hasPact(g, god, x.god) && g.world.cells.some((y) => y.state === x.id && distance(g.world, y.i, hex) <= 3)); };
// Guests leave a state when their god's pact with its ruler ends.
function guestsLeave(g, out) {
  const w = g.world;
  for (const c of w.cells) {
    const s = c.settlement;
    if (!s || s.god === null) continue;
    const st = g.states[s.state];
    if (st && st.god !== s.god && !hasPact(g, s.god, st.god)) {
      s.state = null;
      if (c.state === st.id) c.state = null;
      out(`With no pact to bind them, ${godName(g, s.god)}'s ${s.name} leaves ${st.name}.`, 'state');
    }
  }
}

// Wards, oracle stones and some peoples turn harm aside. Returns true when the settlement is spared.
function spared(g, c, cause, out) {
  const s = c.settlement;
  if (s.ward) { s.ward = false; out(`A ward turns fate aside from ${s.name}.`); return true; }
  const q = s.god;
  if (q === null) return false;
  if (['event', 'plague', 'undead', 'eruption'].includes(cause) && artNear(g, q, 'oracle', c.i, 2)) { out(`The oracle stone shields ${s.name}.`); return true; }
  if (['plague', 'undead'].includes(cause) && patronNear(g, q, 'moonpool', c.i, 3)) { out(`The Moonpool keeps ${s.name} whole.`); return true; }
  if (['plague', 'undead'].includes(cause) && trait(g, q, 'healers')) { out(`${s.name}'s healers hold the sickness and the dead at bay.`); return true; }
  if (['storm', 'eruption', 'event'].includes(cause) && wonderNear(g, q, 'Weather Stone', c.i, 3)) { out(`The Weather Stone shields ${s.name}.`); return true; }
  if (['plague', 'undead'].includes(cause) && wonderNear(g, q, 'Healing Gardens', c.i, 3)) { out(`The Healing Gardens keep ${s.name} whole.`); return true; }
  if (['plague', 'undead'].includes(cause) && wonderNear(g, q, 'Paradise of Rain', c.i, 3)) { out(`The rains of paradise wash ${s.name} clean.`); return true; }
  if (['evil', 'beast'].includes(cause) && trait(g, q, 'sunborn')) { out(`${s.name}'s sunborn folk stand in the light, and no monster dares touch them.`); return true; }
  if (cause === 'eruption' && trait(g, q, 'hellborn')) { out(`${s.name}'s hellborn folk walk unharmed through the ash.`); return true; }
  if (cause === 'storm' && patronNear(g, q, 'sea')) { out(`The Sea King turns the storm from ${s.name}.`); return true; }
  if (cause === 'storm' && coastal(g.world, c) && wonderNear(g, q, 'Palace Under the Sea', c.i)) { out(`The Palace Under the Sea calms the storm over ${s.name}.`); return true; }
  if (cause === 'storm' && trait(g, q, 'seaborn') && fire(g, q, 'seaborn')) { out(`${s.name}'s sea guardians ride out the storm.`); return true; }
  if (['eruption', 'fire'].includes(cause) && trait(g, q, 'hellish') && fire(g, q, 'hellish')) { out(`${s.name}'s folk shrug off the flames.`); return true; }
  if (cause === 'storm' && trait(g, q, 'winterfolk')) { out(`${s.name}'s winterfolk weather the storm.`); return true; }
  if (cause === 'undead' && hasBuilding(c, 'barrow')) { out(`The barrow of ${s.name} keeps the dead at rest.`); return true; }
  if (cause === 'undead' && trait(g, q, 'tombkeepers') && nearTomb(g, c.i)) { out(`The tombs of ${s.name} keep the dead at rest.`); return true; }
  return false;
}

// Knocks down a wall; an unwalled settlement falls to ruin on razeOn or more (d6), unless its people are deathless.
function batter(g, c, cause, who, out, rng, razeOn = 7) {
  const s = c.settlement;
  if (spared(g, c, cause, out)) return;
  if (s.fort > 0) { s.fort--; out(`${who} batters ${s.name} (−1 wall, ${s.fort} left).`, cause === 'evil' ? 'evil' : 'war'); return; }
  const roll = rng.die(6);
  if (roll >= razeOn && !(s.god !== null && (trait(g, s.god, 'deathless') || (cause === 'plague' && has(g, s.god, 'Life'))))) razeSettlement(g, c.i, `${who} razes ${s.name}`, out);
}

function endOfRound(g, out, rng) {
  const w = g.world;
  legendsAct(g, out, rng);
  artifactsAct(g, out, rng);
  // Awakened evils grow and ravage what is near them.
  for (const c of w.cells.filter((x) => x.feature?.type === 'evil' && x.feature.awake)) {
    if (c.feature.woke === g.round) { out(`${c.feature.name} stirs at ${hexLabel(w, c.i)}; it will strike next round.`, 'evil'); continue; }
    if (pinned(g, c.i)) { out(`The colossus holds ${c.feature.name} at bay.`, 'evil'); continue; }
    c.feature.threat = Math.min(MAX_THREAT, c.feature.threat + 1);
    const victim = w.cells.filter((x) => x.settlement && distance(w, x.i, c.i) <= 2).sort((a, b) => a.settlement.fort - b.settlement.fort)[0];
    if (!victim) { out(`${c.feature.name} gathers strength (threat ${c.feature.threat}).`, 'evil'); continue; }
    batter(g, victim, 'evil', `${c.feature.name} (threat ${c.feature.threat})`, out, rng, 1);
  }
  // Beast lairs batter a settlement next to them half the time (sparing the god who loosed them).
  for (const c of w.cells.filter((x) => x.feature?.type === 'monster' && rng.die(6) >= 4 && !pinned(g, x.i))) {
    const victim = w.cells.filter((x) => x.settlement && x.settlement.god !== c.feature.tamer && distance(w, x.i, c.i) <= 2 && !(trait(g, x.settlement.god, 'leafspeech') && fire(g, x.settlement.god, 'leafspeech'))).sort((a, b) => a.settlement.fort - b.settlement.fort)[0];
    if (victim) batter(g, victim, 'beast', `The ${c.feature.name} at ${hexLabel(w, c.i)}`, out, rng, 6);
  }
  // The Bone Titan walks a hex a round toward the nearest settlement.
  for (const c of w.cells.filter((x) => x.feature?.walks)) {
    const goal = w.cells.filter((x) => x.settlement).sort((a, b) => distance(w, a.i, c.i) - distance(w, b.i, c.i))[0];
    const to = goal && neighbors(w, c.i).map((n) => w.cells[n]).filter((x) => isLand(x) && !x.settlement && !x.feature && distance(w, x.i, goal.i) < distance(w, c.i, goal.i))[0];
    if (to) { to.feature = c.feature; c.feature = null; out(`The ${to.feature.name} walks to ${hexLabel(w, to.i)}.`, 'war'); }
  }
  // The Shaking Plague takes a wall a round until a Life god is near or the walls are gone.
  for (const c of w.cells.filter((x) => x.settlement?.sick)) {
    const s = c.settlement;
    if (g.players.some((p) => has(g, p.id, 'Life') && nearOwn(g, p.id, c.i, 3)) || !s.fort) { delete s.sick; out(`The Shaking Plague leaves ${s.name}.`, 'mortal'); continue; }
    if (!spared(g, c, 'plague', out)) { s.fort--; out(`The Shaking Plague wears at ${s.name} (−1 wall).`, 'mortal'); }
  }
  // Would-be gods take their throne if no one slays them in time.
  for (const c of w.cells.filter((x) => x.feature?.type === 'pretender' && !x.feature.ascended && x.feature.domain && g.round >= x.feature.ascends)) {
    c.feature.ascended = true;
    g.unclaimed = g.unclaimed.filter((d) => d !== c.feature.domain);
    out(`${c.feature.name} ascends and seizes the throne of ${c.feature.domain}! Its absence no longer shapes the world, and only the god who slays ${c.feature.name} can take it.`, 'throne');
  }
  wondersAct(g, out, rng);
  powersAct(g, out, rng);
  buildingsAct(g, out);
  riftsAct(g, out, rng);
  unclaimedEffects(g, out, rng);
  psychicLeech(g, out);
  spreadFaith(g);
  mortalsAct(g, out, rng);
  spawnedSettle(g, out, rng);
  guestsLeave(g, out);
  schisms(g, out, rng);
  // Satyrs' fey charm draws in an independent settlement nearby now and then.
  for (const c of w.cells.filter((x) => x.settlement?.god === null && !held(g, x.i))) {
    const by = w.cells.filter((x) => x.settlement && distance(w, x.i, c.i) <= 2).map((x) => x.settlement.god).find((q) => q !== null && q !== undefined && trait(g, q, 'feycharm'));
    if (by !== undefined && rng.die(6) >= 5 && fire(g, by, 'feycharm')) { transfer(g, c.i, by); out(`Charmed by ${godName(g, by)}'s satyrs, the independent ${c.settlement.name} joins them.`); }
  }
  // Settlements of a people spread their tribes into neighbouring land.
  const spread = unclaimed(g, 'Blood') ? 0.25 : 0.5;
  for (const c of w.cells.filter((x) => x.settlement)) {
    // Tribes follow good land: a free neighbour is picked in proportion to how livable it is.
    const ns = neighbors(w, c.i).map((i) => w.cells[i]).filter((x) => isLand(x) && !x.people && !x.settlement);
    let roll = rng.next() * ns.reduce((t, x) => t + habitability(w, x), 0);
    const n = ns.find((x) => (roll -= habitability(w, x)) < 0) || ns[ns.length - 1];
    const q = c.settlement.god;
    // Each reason to spread every round; a second one reaches a second hex.
    const always = [has(g, q, 'Life'), trait(g, q, 'fertile'), has(g, q, 'Moon') && !fullMoon(g), trait(g, q, 'tideriders') && coastal(w, c) && fire(g, q, 'tideriders'),
      COLD.includes(c.biome) && wonderNear(g, q, 'Land Beyond the North Wind', c.i), wonderNear(g, q, 'Paradise of Rain', c.i, 3), patronNear(g, q, 'mother', c.i, 3), g.round % 3 === 0 && lineageTrait(g, c) === 'fruitful'].filter(Boolean).length;
    if (n && (always || rng.next() < spread)) n.people = c.settlement.people;
    const more = ns.filter((x) => x !== n);
    if (always > 1 && more.length) rng.pick(more).people = c.settlement.people;
  }
  if (g.round % 4 === 0) for (const p of g.players.filter((q) => kinTraits(g, q.id).includes('seeking'))) {
    const c = rng.pick(hiddenThings(g, p.id));
    if (c) { learn(g, p.id, c); out(`Seekers among ${godName(g, p.id)}'s peoples learn where something hidden lies.`, 'note'); }
  }
  checkAmbitions(g, out);
  if (!g.rounds || g.round < g.rounds) rollOmen(g, rng);
}

function legendsAct(g, out, rng) {
  const w = g.world;
  for (const l of g.legends.filter((x) => x.alive)) {
    const c = w.cells[l.hex];
    const s = c.settlement;
    const name = godName(g, l.god);
    if (s?.god !== l.god) {
      const isle = wonderNear(g, l.god, 'Isle of Apples', l.hex, 3) && ownCells(g, l.god).sort((a, b) => distance(w, a.i, l.hex) - distance(w, b.i, l.hex))[0];
      if (isle) { out(`The ${l.kind} ${l.name} sleeps on the Isle of Apples and wakes in ${isle.settlement.name}.`, 'legend'); l.hex = isle.i; continue; }
      l.alive = false; out(`The ${l.kind} ${l.name} is lost with the fall of their home.`, 'legend'); continue;
    }
    if (l.kind === 'hero') {
      const foe = w.cells.filter((x) => isBeast(x) && distance(w, x.i, l.hex) <= 3).sort((a, b) => distance(w, a.i, l.hex) - distance(w, b.i, l.hex))[0];
      if (foe) {
        const v = rng.die(6) + 3 + (has(g, l.god, 'Light') ? 2 : 0) + 2 * relicPower(g, l.god, 'weapon', l.hex, 0);
        const def = rng.die(6) + beastDefense(foe.feature);
        if (v > def) beastFalls(g, foe.i, [{ pid: l.god, v }], out, `The hero ${l.name} rides out against ${foe.feature.name} (${v} vs ${def})`, rng);
        else if (foe.feature.type === 'evil') { foe.feature.threat = Math.max(1, foe.feature.threat - 1); out(`The hero ${l.name} fights ${foe.feature.name} (${v} vs ${def}) and wounds it (threat ${foe.feature.threat}).`, 'legend'); }
        else out(`The hero ${l.name} fights ${foe.feature.name} (${v} vs ${def}) and barely escapes.`, 'legend');
      } else { s.fort++; out(`The hero ${l.name} trains the levies of ${s.name} (+1 wall).`, 'legend'); }
    } else if (l.kind === 'builder') {
      s.fort++;
      const spot = neighbors(w, l.hex).map((i) => w.cells[i]).find((x) => isLand(x) && !x.settlement && !x.feature && x.relief !== 'mountains');
      out(`The builder ${l.name} raises new walls in ${s.name} (+1 wall).`, 'legend');
      if (spot) foundSettlement(g, l.god, spot.i, placeName(rng, g), 0, out, rng);
    } else if (l.kind === 'prophet') {
      g.players[l.god].favor++;
      devote(g, l.god, 1);
      const tribes = w.cells.filter((x) => !x.settlement && x.people && x.people !== s.people && distance(w, x.i, l.hex) <= 2).slice(0, 2 + relicPower(g, l.god, 'idol', l.hex, 0));
      for (const t of tribes) t.people = s.people;
      out(`The prophet ${l.name} preaches ${name}'s word: +1 Divine Power${tribes.length ? `, and ${tribes.length} tribe${tribes.length > 1 ? 's' : ''} convert` : ''}.`, 'legend');
    } else if (l.kind === 'archmage') {
      s.ward = true;
      const school = !hasBuilding(c, 'school') && (s.buildings || []).length < maxBuildings(s);
      if (school) addBuilding(g, s, 'school');
      out(`The archmage ${l.name} weaves a ward over ${s.name}${school ? ' and founds a magic school there' : ''}.`, 'legend');
      reveal(g, l.hex, 3 + Math.min(1, relicPower(g, l.god, 'staff', l.hex, 0)), out, name);
    } else if (l.kind === 'sage') {
      s.ward = true;
      g.players[l.god].favor++;
      out(`The sage ${l.name} counsels ${s.name}: it is warded against the next harm (+1 Divine Power).`, 'legend');
      reveal(g, l.hex, 3, out, name);
    } else if (l.kind === 'merchant') {
      const n = 1 + (pactCount(g, l.god) ? 1 : 0);
      g.players[l.god].favor += n;
      out(`The caravans of the merchant prince ${l.name} come home to ${s.name} (+${n} Divine Power).`, 'legend');
    } else if (l.kind === 'explorer') {
      reveal(g, l.hex, 4, out, name);
      const far = !l.founded && rng.shuffle(w.cells.filter((x) => isLand(x) && !x.settlement && !x.feature && x.relief !== 'mountains' && distance(w, x.i, l.hex) >= 3 && distance(w, x.i, l.hex) <= 5))[0];
      if (far) { l.founded = true; out(`The explorer ${l.name} leads settlers far from ${s.name}.`, 'legend'); foundSettlement(g, l.god, far.i, placeName(rng, g), 0, out, rng); }
      else out(`The explorer ${l.name} maps the lands around ${s.name}.`, 'legend');
    } else if (l.kind === 'tyrant') {
      if (rng.die(6) === 1) {
        l.alive = false;
        transfer(g, l.hex, null);
        out(`Hubris! The tyrant ${l.name} turns on ${name}: ${s.name} breaks away as an independent realm.`, 'legend');
        continue;
      }
      const prey = w.cells.filter((x) => x.settlement && x.settlement.god !== l.god && distance(w, x.i, l.hex) <= 2 && !(x.settlement.god !== null && hasPact(g, l.god, x.settlement.god)))
        .sort((a, b) => defense(g, a.i) - defense(g, b.i))[0];
      if (prey) {
        const ps = prey.settlement;
        const atk = attackRoll(g, l.god, prey.i, 1, rng);
        const def = rng.die(6) + defense(g, prey.i, true);
        if (ps.god !== null) (g.grudges ||= []).push({ by: l.god, on: ps.god, round: g.round });
        if (atk > def && !held(g, prey.i)) { tally(g, l.god, 'conquered'); out(`The tyrant ${l.name} marches on ${ps.name} (${atk} vs ${def}) and takes it for ${name}.`, 'legend'); ps.fort = 0; transfer(g, prey.i, l.god, out); }
        else out(`The tyrant ${l.name} marches on ${ps.name} (${atk} vs ${def}) and is driven back.`, 'legend');
      } else out(`The tyrant ${l.name} drills the armies of ${s.name}.`, 'legend');
    }
  }
  for (const l of g.legends.filter((x) => x.alive && x.dies <= g.round)) {
    l.alive = false;
    const home = w.cells[l.hex].settlement;
    if (home?.god === l.god && !l.returned && wonderNear(g, l.god, 'Gate of the Underworld', l.hex, 3)) {
      l.alive = true; l.returned = true; l.dies = g.round + 2;
      out(`The ${l.kind} ${l.name} dies, and walks back out of the Gate of the Underworld for 2 more rounds.`, 'legend');
      continue;
    }
    // A legend its god raised that lived out a full span (3 deeds or more) may ascend as a demigod instead of dying.
    if (home?.god === l.god && !l.unbidden && l.dies - l.born >= 2 && rng.die(12) >= POWER_FAVOR.ascend) {
      const spot = raiseDemigod(g, l.hex, `${l.name} the Ascended`, out, l.god);
      if (spot) { l.ascended = true; out(`The ${l.kind} ${l.name} does not die, but ascends as a demigod at ${hexLabel(w, spot.i)}, with ${godName(g, l.god)} as patron!`, 'power'); continue; }
    }
    if (has(g, l.god, 'Grave') && home?.god === l.god && !w.cells[l.hex].landmark) { w.cells[l.hex].landmark = { name: `Tomb of ${l.name}`, god: l.god, round: g.round, tomb: true }; out(`${l.name} is laid to rest in a tomb in ${home.name}.`, 'legend'); }
    if (l.kind === 'hero' && home?.god === l.god) {
      addArtifact(g, { name: `the Blade of ${l.name}`, effect: 'ward', god: l.god, hex: l.hex, origin: `Left behind by the hero ${l.name}`, round: g.round });
      out(`The hero ${l.name} dies, leaving a myth and the Blade of ${l.name} behind (a ward: +2 defense to ${home.name}).`, 'legend');
    } else if (l.kind === 'archmage' && home?.god === l.god) {
      addArtifact(g, { name: `the Staff of ${l.name}`, effect: 'beacon', god: l.god, hex: l.hex, origin: `Left behind by the archmage ${l.name}`, round: g.round });
      out(`The archmage ${l.name} dies, leaving a myth and the Staff of ${l.name} behind (a beacon: reveals hidden things within 3 hexes each round).`, 'legend');
    } else out(`The ${l.kind} ${l.name} dies, leaving a myth behind.`, 'legend');
  }
}

// ---------- Mortal agency: peoples act on their own (PD section 5) ----------

export const hasBuilding = (c, b) => !!c.settlement?.buildings?.includes(b);
function addBuilding(g, s, b) { (s.buildings ||= []).push(b); if (b === 'temple') devote(g, s.god, 1); }
const peopleOf = (g, s) => peopleName(g, s.people);

// How much a god's people lean toward raising each building: their god's domains, their traits and the place.
export function buildingWeights(g, pid, c) {
  const w = g.world;
  const s = c.settlement;
  const lean = (b) => BUILDINGS[b].domains.filter((d) => has(g, pid, d)).length * 3 + BUILDINGS[b].traits.filter((t) => trait(g, pid, t)).length * 2;
  const rivals = w.cells.some((x) => x.settlement && x.settlement.god !== pid && distance(w, x.i, c.i) <= 2);
  const sacred = [c, ...neighbors(w, c.i).map((n) => w.cells[n])].some((x) => x.landmark || x.feature?.type === 'wonder');
  const magic = c.ley || g.artifacts.some((a) => a.hex === c.i) || neighbors(w, c.i).some((n) => ['rift', 'ruins'].includes(w.cells[n].feature?.type));
  const wt = { castle: 1 + lean('castle') + (s.fort >= 2 ? 2 : 0), temple: 1 + lean('temple') + (sacred ? 2 : 0),
    school: lean('school') + (magic ? 2 : 0), camp: lean('camp') + (rivals ? 1 : 0),
    library: lean('library') + (magic ? 1 : 0), market: lean('market') + (pactCount(g, pid) ? 2 : 0),
    harbor: coastal(w, c) ? lean('harbor') + 1 : 0, barrow: lean('barrow') + (nearTomb(g, c.i) || g.legends.some((l) => l.god === pid && !l.alive && distance(w, l.hex, c.i) <= 2) ? 2 : 0) };
  for (const b of s.buildings || []) wt[b] = 0;
  return wt;
}

function pickWeighted(rng, wt) {
  const total = Object.values(wt).reduce((a, b) => a + b, 0);
  if (total <= 0) return null;
  let r = rng.next() * total;
  for (const [k, v] of Object.entries(wt)) { r -= v; if (r < 0) return k; }
  return null;
}

// How many deeds a god's peoples do this round: more as its realm grows, and more when Fervent.
export const deedCount = (g, pid, towns) => MORTAL_MOVES * (Math.min(MORTAL_DEEDS.max, 1 + Math.floor(towns / MORTAL_DEEDS.per)) + (devotion(g, pid) >= DEVOTION.fervent ? 1 : 0));

// Each round, after gods, legends and the world have acted: every god's people may raise a building, a legend may rise from one unbidden,
// a cult may take root (and an old one rise up), and a warlike people may march on a neighbour without being told to.
function mortalsAct(g, out, rng) {
  const w = g.world;
  risingCults(g, out);
  for (const p of g.players) {
    const pid = p.id;
    const mine = w.cells.filter((c) => c.settlement?.god === pid);
    if (!mine.length) continue;
    // Buildings: MORTAL_MOVES even chances a round for an older town to build what its people lean toward.
    for (let k = MORTAL_MOVES; k > 0; k--) {
      const ready = mine.filter((c) => c.settlement.founded <= g.round - 2 && (c.settlement.buildings || []).length < maxBuildings(c.settlement));
      if (ready.length && rng.next() < 0.5) {
        const c = ready.sort((a, b) => a.settlement.founded - b.settlement.founded || (b.settlement.fort - a.settlement.fort))[0];
        const b = pickWeighted(rng, buildingWeights(g, pid, c));
        if (b) { addBuilding(g, c.settlement, b); out(`The ${peopleOf(g, c.settlement)} of ${c.settlement.name} raise a ${BUILDINGS[b].name.toLowerCase()}, with no god's word.`, 'mortal'); }
      }
    }
    // Legends rise unbidden from buildings, each building its own kind (BUILDINGS[b].legend); war camps sometimes give tyrants.
    const homes = mine.filter((c) => (c.settlement.buildings || []).length && !g.legends.some((l) => l.alive && l.hex === c.i));
    if (homes.length && !g.legends.some((l) => l.alive && l.god === pid && l.unbidden) && rng.next() < Math.min(0.3, 0.06 * homes.length)) {
      const c = rng.pick(homes);
      const b = rng.pick(c.settlement.buildings);
      const kind = b === 'camp' && rng.die(6) <= 2 ? 'tyrant' : BUILDINGS[b].legend;
      const lname = legendName(g, rng);
      const life = LEGEND_ROUNDS; // Long-lived stretches only the legends a god raises: Time ran away when it stretched these too
      g.legends.push({ name: lname, kind, god: pid, hex: c.i, born: g.round, dies: g.round + life, alive: true, unbidden: true });
      out(`Unbidden, ${/^[aeiou]/.test(kind) ? 'an' : 'a'} ${kind} rises from the ${BUILDINGS[b].name.toLowerCase()} of ${c.settlement.name}: ${lname} of the ${peopleOf(g, c.settlement)}, for ${life} rounds. ${LEGEND_TEXT[kind]}`, 'mortal');
    }
    newCult(g, pid, mine, out, rng);
    for (let k = MORTAL_MOVES; k > 0; k--) mortalWar(g, pid, mine, out, rng);
    apostasy(g, pid, out);
    for (let k = deedCount(g, pid, mine.length); k > 0; k--) mortalDeed(g, pid, out, rng);
  }
}

// ---------- Devotion and mortal deeds (PD section 5) ----------

export const devotion = (g, pid) => g.players[pid]?.devotion ?? DEVOTION.start;
function devote(g, pid, n) {
  const p = pid === null || pid === undefined ? null : g.players[pid];
  if (p) p.devotion = Math.max(0, Math.min(DEVOTION.max, (p.devotion ?? DEVOTION.start) + n));
}
const bonded = (g, a, b) => (g.bonds || []).some((x) => x.until >= g.round && ((x.a === a && x.b === b) || (x.a === b && x.b === a)));

// At 0 Devotion the least-defended town (not a capital) forsakes its god, and the rest of the faithful steady at 3.
function apostasy(g, pid, out) {
  if (devotion(g, pid) > 0) return;
  const c = ownCells(g, pid).filter((x) => !x.settlement.capital).sort((a, b) => defense(g, a.i) - defense(g, b.i))[0];
  if (c) { transfer(g, c.i, null, out); out(`Apostasy! The people of ${c.settlement.name} forsake ${godName(g, pid)} and stand alone.`, 'mortal'); }
  g.players[pid].devotion = DEVOTION.apostasyReset;
}

// Where each deed could happen for this god now; a deed with no place can't be rolled.
function deedPlaces(g, pid, rng) {
  const w = g.world;
  const mine = ownCells(g, pid);
  const near = (c, r) => mine.some((m) => distance(w, m.i, c.i) <= r);
  const free = (c) => isLand(c) && !c.settlement && !c.feature && !isBeast(c) && c.relief !== 'mountains';
  const spawned = w.peoples.filter((x) => x.god === pid && !x.lineage && x.id !== g.players[pid].chosen).map((x) => x.id);
  const weakest = mine.slice().sort((a, b) => a.settlement.fort - b.settlement.fort)[0];
  const rivals = w.cells.filter((c) => c.settlement && c.settlement.god !== null && c.settlement.god !== pid);
  const rival = (r, ok = () => true) => rivals.find((c) => ok(c) && near(c, r));
  const indie = w.cells.find((c) => c.settlement?.god === null && near(c, 2));
  const hasArtHere = (c) => g.artifacts.some((a) => a.hex === c.i && a.god === c.settlement.god && !a.lost);
  const pact = pactCount(g, pid) > 0;
  const nearRuin = (c, r) => w.cells.some((x) => x.feature?.type === 'ruins' && distance(w, x.i, c.i) <= r);
  return {
    walls: weakest,
    // A spawned people may settle down any round; the chosen people found a hamlet at most once every 3 rounds.
    migration: w.cells.find((c) => free(c) && spawned.includes(c.people)) || (g.round - (g.players[pid].hamlet ?? -9) >= 3 ? rng.pick(w.cells.filter((c) => free(c) && !c.people && near(c, 3))) : null),
    boom: mine.some((c) => neighbors(w, c.i).some((n) => isLand(w.cells[n]) && !w.cells[n].people && !w.cells[n].settlement)) ? mine : null,
    pilgrimage: w.cells.find((c) => c.feature?.type === 'wonder' && near(c, 4) && (c.feature.hidden || wonderHolder(g, c) !== pid)),
    expedition: mine.find((c) => w.cells.some((x) => x.feature?.hidden && distance(w, x.i, c.i) <= 3)),
    festival: mine[0], saint: mine[0],
    tithes: mine.find((c) => c.settlement.state !== null),
    spoils: mine.find((c) => hasBuilding(c, 'camp') || (c.settlement.taken ?? -9) >= g.round - 2),
    intermarriage: w.cells.filter((c) => c.settlement && c.settlement.god !== null && c.settlement.god !== pid && near(c, 3))[0],
    caravan: !unclaimed(g, 'Commerce') && (pactCount(g, pid) || mine.some((c) => c.settlement.market)) ? mine[0] : null,
    petition: w.cells.find((c) => c.settlement?.god === null && mine.some((m) => m.settlement.state !== null && distance(w, m.i, c.i) <= 2)),
    schism: devotion(g, pid) < DEVOTION.fervent ? mine.find((c) => !c.settlement.cult && !c.settlement.capital && cultSources(g, c, pid).length) : null,
    feud: mine.find((c) => mine.some((m) => m !== c && distance(w, m.i, c.i) <= 2) && c.settlement.fort > 0),
    bandits: weakest && !hasBuilding(weakest, 'castle') && weakest.settlement.fort > 0 ? weakest : null,
    rebellion: devotion(g, pid) <= DEVOTION.restless ? mine.filter((c) => !c.settlement.capital && c.settlement.fort < 2).sort((a, b) => defense(g, a.i) - defense(g, b.i))[0] : null,
    hatchery: weakest,
    golems: mine.find((c) => hasBuilding(c, 'school') || hasArtHere(c)),
    grove: mine.find((c) => neighbors(w, c.i).some((n) => free(w.cells[n]) && !w.cells[n].people)),
    rebuild: w.cells.find((c) => c.feature?.type === 'ruins' && c.feature.explored && !c.settlement && near(c, 2)),
    bazaar: !unclaimed(g, 'Commerce') ? mine.find((c) => !hasBuilding(c, 'market')) : null,
    hydra: w.cells.find((c) => c.feature?.type === 'monster' && !c.feature.walks && c.feature.tamer !== pid && near(c, 2)),
    flyers: mine.find((c) => w.cells.some((x) => x.feature?.hidden && distance(w, x.i, c.i) <= 4)),
    tomb: w.cells.find((c) => c.feature?.type === 'ruins' && !c.feature.explored && !c.feature.star && near(c, 3)),
    moonpool: mine.find((c) => !c.settlement.ward),
    persona: hiddenThings(g, pid).length ? mine[0] : null,
    adventurers: w.cells.find((c) => ['monster', 'rift'].includes(c.feature?.type) && near(c, 3)),
    letters: pact ? mine[0] : null,
    giantsplea: mine.find((c) => c.relief !== 'lowland'),
    pilgrims: w.cells.some((c) => c.landmark?.god === pid) ? mine[0] : null,
    dawnclean: mine.find((c) => c.settlement.cult),
    scion: g.legends.find((l) => l.alive && l.god === pid && l.unbidden),
    tribunal: mine[0],
    summer: mine[0],
    stageschism: rival(3, (c) => !c.settlement.cult && !c.settlement.capital),
    smuggling: mine.find((c) => c.river || coastal(w, c)),
    racket: indie,
    burglary: rival(2, (c) => hasArtHere(c) && !trait(g, c.settlement.god, 'telepaths')),
    assassination: g.legends.find((l) => l.alive && l.god !== null && l.god !== undefined && l.god !== pid && mine.some((m) => distance(w, m.i, l.hex) <= 3)),
    poison: rival(2, (c) => c.settlement.fort > 0),
    sabotage: rival(3, (c) => hasBuilding(c, 'market') || hasBuilding(c, 'harbor')),
    heist: rival(3),
    forgery: indie,
    blackmail: rival(3),
    mercenaries: mine.find((c) => rivals.some((x) => distance(w, x.i, c.i) <= 2)),
    spelltheft: rival(3, hasArtHere),
    tribute: mine.find((c) => c.relief !== 'lowland'),
    compact: pact ? mine[0] : null,
    escort: pact ? weakest : null,
    spellcaster: mine.find((c) => !c.settlement.ward),
    egg: rival(3), wedding: rival(3), rescue: rival(3),
    tolls: mine[0],
    sisters: mine.find((c) => c.settlement.capital && c.settlement.fort > 0),
    resurgence: mine.find((c) => !c.settlement.cult && !c.settlement.capital && nearRuin(c, 2)),
    spores: mine.find((c) => FOREST.includes(c.biome) && neighbors(w, c.i).some((n) => free(w.cells[n]))),
    revenants: weakest?.settlement.fort > 0 ? weakest : null,
    ranch: mine.filter((c) => ['grassland', 'savanna'].includes(c.biome)).length >= 2 ? mine[0] : null,
    pirates: mine.find((c) => coastal(w, c) && c.settlement.fort > 0),
    purge: mine[0],
  };
}

// How likely each deed is: its domains and traits, then Devotion (Fervent peoples rarely make trouble; Restless ones often do).
export function deedWeights(g, pid, places) {
  const dv = devotion(g, pid);
  const wt = {};
  for (const [k, d] of Object.entries(DEEDS)) {
    if (!places[k]) { wt[k] = 0; continue; }
    const lean = d.domains.filter((x) => has(g, pid, x)).length * 3 + d.traits.filter((t) => trait(g, pid, t)).length * 2;
    if (d.bad) wt[k] = (0.5 + lean / 2) * (dv >= DEVOTION.fervent ? 0.25 : dv <= DEVOTION.restless ? 4 : 1);
    else wt[k] = ((d.only ? 0 : 1) + lean) * (dv <= DEVOTION.restless ? 0.5 : 1);
  }
  return wt;
}

function mortalDeed(g, pid, out, rng) {
  const w = g.world;
  const p = g.players[pid];
  const name = godName(g, pid);
  const places = deedPlaces(g, pid, rng);
  const k = pickWeighted(rng, deedWeights(g, pid, places));
  if (!k) return;
  const c = places[k];
  const s = c.settlement;
  const say = (t) => out(t, 'mortal');
  tally(g, pid, 'deeds');
  (g.deedsDone ||= {})[k] = (g.deedsDone[k] || 0) + 1;
  switch (k) {
    case 'walls': s.fort++; say(`The people of ${s.name} raise new walls for ${name} (+1 wall).`); break;
    case 'migration': {
      const people = c.people && c.people !== p.chosen ? c.people : null;
      const hamlet = placeName(rng, g);
      if (!people) p.hamlet = g.round;
      say(people ? `The ${peopleName(g, people)} tribes settle down and build ${hamlet}.` : `A band of ${name}'s people sets out and founds the hamlet of ${hamlet}.`);
      foundSettlement(g, pid, c.i, hamlet, 0, out, rng, people);
      break;
    }
    case 'boom': {
      let n = 0;
      for (const t of c) for (const x of neighbors(w, t.i).map((i) => w.cells[i])) if (n < 2 && isLand(x) && !x.people && !x.settlement && !isBeast(x)) { x.people = t.settlement.people; n++; }
      say(`A baby boom: ${name}'s people spread into ${n} new hex${n === 1 ? '' : 'es'}.`);
      break;
    }
    case 'pilgrimage':
      p.favor++;
      if (c.feature.hidden) { c.feature.hidden = false; c.feature.foundBy ??= pid; }
      say(`Pilgrims of ${name} journey to the ${c.feature.name} at ${hexLabel(w, c.i)} (+1 Divine Power).`);
      break;
    case 'expedition': say(`Explorers set out from ${s.name}.`); reveal(g, c.i, 3, out, name); break;
    case 'festival': p.favor++; devote(g, pid, 1); say(`${s.name} holds a great festival for ${name} (+1 Divine Power, +1 Devotion).`); break;
    case 'saint': devote(g, pid, 2); say(`A saint of ${name}, ${legendName(g, rng)}, is honoured in ${s.name} (+2 Devotion).`); break;
    case 'tithes': p.favor++; say(`The towns of ${g.states[s.state].name} pay tithes to ${name} (+1 Divine Power).`); break;
    case 'spoils': p.favor++; say(`${name}'s warriors bring home spoils to ${s.name} (+1 Divine Power).`); break;
    case 'intermarriage': {
      const q = s.god;
      p.favor++; g.players[q].favor++;
      (g.bonds ||= []).push({ a: pid, b: q, until: g.round + 2 });
      say(`${name}'s people wed the people of ${s.name}: ${name} and ${godName(g, q)} each gain 1 Divine Power, and their peoples keep the peace for 2 rounds.`);
      break;
    }
    case 'caravan': p.favor++; say(`Caravans of ${name}'s people ply the trade roads (+1 Divine Power).`); break;
    case 'petition': say(`The independent ${s.name} petitions to join ${name}'s realm.`); transfer(g, c.i, pid, out); break;
    case 'schism': say(`A schism splits ${name}'s people.`); newCult(g, pid, ownCells(g, pid), out, rng, true); break;
    case 'feud': s.fort--; say(`A feud breaks out between ${name}'s towns: ${s.name} loses a wall.`); break;
    case 'bandits': s.fort--; say(`Bandits raid ${s.name} (−1 wall).`); break;
    case 'rebellion': {
      const roll = rng.die(6);
      if (roll >= 5) { say(`Rebellion! ${s.name} rises against ${name} (rolled ${roll}) and breaks free.`); transfer(g, c.i, null, out); }
      else say(`Unrest in ${s.name}: a rebellion against ${name} is put down (rolled ${roll}).`);
      break;
    }
    case 'hatchery': s.fort++; say(`${name}'s people hatch beasts to guard ${s.name} (+1 wall).`); break;
    case 'golems': s.fort += 2; say(`A golem legion rises to guard ${s.name} for ${name} (+2 walls).`); break;
    case 'grove': {
      const n = neighbors(w, c.i).map((i) => w.cells[i]).find((x) => isLand(x) && !x.settlement && !x.feature && !x.people && x.relief !== 'mountains');
      if (n) n.people = s.people;
      devote(g, pid, 1);
      say(`The people of ${s.name} plant a sacred grove to ${name} (+1 Devotion).`);
      break;
    }
    case 'rebuild': c.feature = null; say(`${name}'s people rebuild the ruins at ${hexLabel(w, c.i)}.`); foundSettlement(g, pid, c.i, placeName(rng, g), 0, out, rng); break;
    case 'bazaar': p.favor++; say(`A bazaar fills the streets of ${s.name} (+1 Divine Power).`); break;
    case 'hydra': c.feature.tamer = pid; say(`${name}'s people tame the ${c.feature.name} at ${hexLabel(w, c.i)}: it spares them now.`); break;
    case 'flyers': say(`A flying corps scouts out from ${s.name}.`); reveal(g, c.i, 4, out, name); break;
    case 'tomb': {
      const f = c.feature;
      const home = ownCells(g, pid).sort((a, b) => distance(w, a.i, c.i) - distance(w, b.i, c.i))[0];
      f.explored = true; f.known = true;
      if (!f.artifact) { say(`${name}'s explorers delve the ruins at ${hexLabel(w, c.i)} and find only dust.`); break; }
      addArtifact(g, { name: f.artifact, effect: rng.pick(['ward', 'banner', 'crown', 'beacon', 'harvest']), god: pid, hex: home.i, origin: 'Ancient artifact found in ruins', round: g.round, cursed: rng.die(CURSE_CHANCE) === 1 });
      say(`${name}'s explorers bring ${f.artifact} home from the ruins at ${hexLabel(w, c.i)} to ${home.settlement.name}.`);
      f.artifact = null;
      break;
    }
    case 'moonpool': s.ward = true; devote(g, pid, 1); say(`A moonpool is found by ${s.name}: it is warded, and ${name}'s people rejoice (+1 Devotion).`); break;
    case 'persona': { const h = hiddenThings(g, pid)[0]; learn(g, pid, h); say(`${name}'s spies plant a false persona and learn a secret.`); break; }
    case 'adventurers': {
      const f = c.feature, v = rng.die(6) + 3, def = rng.die(6) + beastDefense(f);
      if (v > def) beastFalls(g, c.i, [{ pid, v }], out, `Adventurers hired by ${name} strike ${f.name || 'the beast'} (${v} vs ${def})`, rng);
      else say(`Adventurers hired by ${name} attack ${f.name || 'the beast'} at ${hexLabel(w, c.i)} (${v} vs ${def}) and are driven off.`);
      break;
    }
    case 'letters': p.favor++; say(`Couriers carry ${name}'s letters to its allies (+1 Divine Power).`); break;
    case 'giantsplea': s.fort += 2; say(`Giants answer the plea of ${s.name} and raise its walls (+2 walls).`); break;
    case 'pilgrims': p.favor++; devote(g, pid, 1); say(`Pilgrim caravans visit ${name}'s landmarks (+1 Divine Power, +1 Devotion).`); break;
    case 'dawnclean': { const cult = s.cult.name; delete s.cult; devote(g, pid, 1); say(`At dawn, ${s.name} burns away the cult of ${cult} (+1 Devotion).`); break; }
    case 'scion': c.alive = false; p.favor++; devote(g, pid, 2); say(`${name}'s people give up the ${c.kind} ${c.name} as a sacrifice (+1 Divine Power, +2 Devotion).`); break;
    case 'tribunal': devote(g, pid, fullMoon(g) ? 2 : 1); say(`A lunar tribunal sits for ${name} (+${fullMoon(g) ? 2 : 1} Devotion).`); break;
    case 'summer': {
      p.favor++;
      const cold = ownCells(g, pid).find((x) => COLD.includes(x.biome));
      if (cold) cold.settlement.fort++;
      say(`${name}'s people bottle the summer (+1 Divine Power${cold ? `, and ${cold.settlement.name} gains a wall` : ''}).`);
      break;
    }
    case 'stageschism': s.cult = { god: pid, name, round: g.round }; say(`${name}'s preachers plant a cult in ${godName(g, s.god)}'s ${s.name}. Unless answered, it rises in ${CULT_ROUNDS} rounds.`); break;
    case 'smuggling': p.favor++; say(`Smugglers of ${s.name} run goods for ${name} (+1 Divine Power).`); break;
    case 'racket': p.favor++; say(`The independent ${s.name} pays ${name}'s people for protection (+1 Divine Power).`); break;
    case 'burglary': {
      const roll = rng.die(6);
      if (roll >= 5) stealArtifact(g, c.i, pid, out, `Burglars of ${name} (rolled ${roll}) steal`);
      else say(`Burglars of ${name} are caught in ${s.name} (rolled ${roll}).`);
      break;
    }
    case 'assassination': {
      const roll = rng.die(6);
      if (roll >= 4) { c.alive = false; say(`Assassins of ${name} slay ${godName(g, c.god)}'s ${c.kind} ${c.name} (rolled ${roll}).`); }
      else say(`Assassins of ${name} fail to reach ${c.name} (rolled ${roll}).`);
      break;
    }
    case 'poison': s.fort--; say(`${name}'s agents poison the wells of ${godName(g, s.god)}'s ${s.name} (−1 wall).`); break;
    case 'sabotage': g.players[s.god].favor--; say(`${name}'s people sabotage a shipment from ${s.name}: ${godName(g, s.god)} loses 1 Divine Power.`); break;
    case 'heist': g.players[s.god].favor--; p.favor++; say(`Thieves of ${name} rob the festival of ${s.name}: 1 Divine Power passes from ${godName(g, s.god)} to ${name}.`); break;
    case 'forgery': {
      const roll = rng.die(6);
      if (roll >= 4 && !held(g, c.i)) { say(`Forged deeds bind the independent ${s.name} to ${name} (rolled ${roll}).`); transfer(g, c.i, pid, out); }
      else say(`Forged deeds are found out in ${s.name} (rolled ${roll}).`);
      break;
    }
    case 'blackmail': (g.bonds ||= []).push({ a: pid, b: s.god, until: g.round + 2 }); devote(g, s.god, -1); say(`${name}'s people blackmail the leaders of ${s.name}: ${godName(g, s.god)} loses 1 Devotion, and neither people marches on the other for 2 rounds.`); break;
    case 'mercenaries': p.favor--; s.fort += 2; say(`${name}'s people hire mercenaries for ${s.name} (−1 Divine Power, +2 walls).`); break;
    case 'spelltheft': {
      const a = g.artifacts.find((x) => x.hex === c.i && x.god === s.god && !x.lost);
      a.dormant = true;
      const h = hiddenThings(g, pid)[0];
      if (h) learn(g, pid, h);
      say(`${name}'s mages steal the spells of ${a.name} in ${s.name}: it falls dormant${h ? ', and a secret is learned' : ''}.`);
      break;
    }
    case 'tribute': p.favor++; say(`Giants of the high country pay tribute to ${name} at ${s.name} (+1 Divine Power).`); break;
    case 'compact': { const x = g.pacts.find((y) => y.a === pid || y.b === pid); const q = x.a === pid ? x.b : x.a; devote(g, pid, 1); devote(g, q, 1); say(`${name} and ${godName(g, q)} renew their compact before their peoples (+1 Devotion each).`); break; }
    case 'escort': s.fort++; say(`Caravan guards of ${name} settle in ${s.name} (+1 wall).`); break;
    case 'spellcaster': s.ward = true; say(`A hired spellcaster wards ${s.name} for ${name}.`); break;
    case 'egg': case 'wedding': {
      const q = s.god;
      (g.bonds ||= []).push({ a: pid, b: q, until: g.round + 3 });
      if (k === 'egg') { p.favor++; say(`${name}'s people give a dragon egg as hostage to ${godName(g, q)}'s ${s.name} (+1 Divine Power); their peoples keep the peace for 3 rounds.`); }
      else { devote(g, pid, 1); devote(g, q, 1); say(`A house of ${name}'s people weds a house of ${s.name}: ${name} and ${godName(g, q)} gain 1 Devotion each, and their peoples keep the peace for 3 rounds.`); }
      break;
    }
    case 'rescue': {
      const home = ownCells(g, pid).sort((a, b) => distance(w, a.i, c.i) - distance(w, b.i, c.i))[0];
      home.settlement.fort++; s.fort++;
      say(`${name}'s people of ${home.settlement.name} and ${godName(g, s.god)}'s people of ${s.name} save each other from disaster (+1 wall each).`);
      break;
    }
    case 'tolls': p.favor--; say(`A toll gang squeezes ${name}'s roads (−1 Divine Power).`); break;
    case 'sisters': s.fort--; devote(g, pid, -1); say(`The ruling sisters of ${s.name} quarrel: it loses a wall, and ${name}'s people lose heart (−1 Devotion).`); break;
    case 'resurgence': s.cult = { god: null, dead: true, name: 'the Forgotten Faith', round: g.round }; say(`An old faith stirs in ${name}'s ${s.name}: a cult of the Forgotten Faith takes root. Unless answered, the town breaks away in ${CULT_ROUNDS} rounds.`); break;
    case 'spores': {
      const n = neighbors(w, c.i).map((i) => w.cells[i]).find((x) => isLand(x) && !x.settlement && !x.feature && !isBeast(x) && x.relief !== 'mountains');
      n.feature = { type: 'monster', name: 'spore grove' };
      say(`A spore cult grows a fungal grove beside ${s.name}, at ${hexLabel(w, n.i)}.`);
      break;
    }
    case 'revenants': if (!spared(g, c, 'undead', say)) { s.fort--; say(`Revenants overrun ${s.name} (−1 wall).`); } break;
    case 'ranch': devote(g, pid, -1); say(`${name}'s ranchers quarrel over grazing (−1 Devotion).`); break;
    case 'pirates': s.fort--; p.favor--; say(`Pirates seize the lighthouse of ${s.name} (−1 wall, −1 Divine Power).`); break;
    case 'purge': {
      devote(g, pid, -1);
      const cults = ownCells(g, pid).filter((x) => x.settlement.cult);
      for (const x of cults) delete x.settlement.cult;
      say(`A purge of spies shakes ${name}'s people (−1 Devotion)${cults.length ? `, rooting out ${cults.length} cult${cults.length > 1 ? 's' : ''}` : ''}.`);
      break;
    }
  }
}

// Religions: each god's faith spreads from its holy sites, one ring of hexes a round. A site's reach is spent faster over
// hills, mountains and harsh land, and rivers carry it; water stops it. A hex keeps its faith until a stronger one arrives,
// and loses it once no holy site reaches it.
export const HOLY_REACH = { temple: 5, wonder: 4, power: 4, capital: 3, landmark: 3 }; // on open lowland a site reaches 1 hex less than this
export function holySites(g) {
  const w = g.world, out = [];
  const add = (pid, hex, kind, name) => { if (pid !== null && pid !== undefined) out.push({ pid, hex, reach: HOLY_REACH[kind], kind, name }); };
  for (const c of w.cells) {
    const s = c.settlement;
    if (s && hasBuilding(c, 'temple')) add(s.god, c.i, 'temple', `the temple of ${s.name}`);
    else if (s?.capital) add(s.god, c.i, 'capital', s.name);
    if (c.landmark) add(c.landmark.god, c.i, 'landmark', c.landmark.name);
    if (c.feature?.type === 'wonder' && !c.feature.hidden) add(wonderHolder(g, c), c.i, 'wonder', `the ${c.feature.name}`);
    if (c.feature?.type === 'power') add(c.feature.patron, c.i, 'power', c.feature.name);
  }
  return out;
}

// For each god with holy sites, the faith's strength left on every hex (0 where it doesn't reach).
function faithStrength(g, sites) {
  const w = g.world, by = new Map();
  for (const x of sites) {
    if (!by.has(x.pid)) by.set(x.pid, new Float64Array(w.cells.length));
    const str = by.get(x.pid);
    if (x.reach <= str[x.hex]) continue;
    str[x.hex] = x.reach;
    for (const queue = [x.hex]; queue.length;) {
      const i = queue.pop();
      for (const n of neighbors(w, i)) {
        const v = str[i] - travelCost(w.cells[n]);
        if (isLand(w.cells[n]) && v > str[n]) { str[n] = v; queue.push(n); }
      }
    }
  }
  return by;
}

export function spreadFaith(g) {
  const w = g.world, sites = holySites(g), by = faithStrength(g, sites);
  const at = (pid, i) => (pid === null || pid === undefined ? 0 : by.get(pid)?.[i] || 0);
  const holy = new Set(sites.map((x) => `${x.pid}:${x.hex}`));
  const next = w.cells.map((c) => {
    let top = at(c.faith, c.i) > 0 ? c.faith : null, v = at(top, c.i);
    for (const [pid, str] of by) {
      if (str[c.i] > v && (holy.has(`${pid}:${c.i}`) || neighbors(w, c.i).some((n) => w.cells[n].faith === pid))) { top = pid; v = str[c.i]; }
    }
    return top;
  });
  w.cells.forEach((c, k) => { c.faith = next[k]; });
}

// What may draw a town into a cult: another god's faith having spread to it, a prophet within 3 hexes, or an awakened evil within 4.
function cultSources(g, c, pid) {
  const w = g.world;
  const d = (x) => distance(w, x, c.i);
  const src = [];
  if (c.faith !== null && c.faith !== undefined && c.faith !== pid) {
    const from = holySites(g).filter((x) => x.pid === c.faith).sort((a, b) => d(a.hex) - d(b.hex))[0];
    src.push({ god: c.faith, name: godName(g, c.faith), why: `the faith of ${godName(g, c.faith)}${from ? `, spreading from ${from.name}` : ''}` });
  }
  for (const x of w.cells) {
    if (x.feature?.type === 'evil' && x.feature.awake && d(x.i) <= 4) src.push({ god: null, evil: x.i, name: x.feature.name, why: `whispers from ${x.feature.name}` });
  }
  for (const l of g.legends.filter((y) => y.alive && y.kind === 'prophet' && y.god !== pid && d(y.hex) <= 3)) src.push({ god: l.god, name: godName(g, l.god), why: `the prophet ${l.name}` });
  return src;
}

function newCult(g, pid, mine, out, rng, sure = false) {
  const w = g.world;
  if (!sure && rng.next() >= 0.3) return false;
  const guarded = (c) => w.cells.some((x) => x.settlement?.god === pid && hasBuilding(x, 'temple') && distance(w, x.i, c.i) <= 2) || relicPower(g, pid, 'idol', c.i, 2) > 0;
  const cands = mine.filter((c) => !c.settlement.cult && !c.settlement.capital && !guarded(c)).map((c) => ({ c, src: cultSources(g, c, pid) })).filter((x) => x.src.length);
  if (!cands.length) return false;
  const { c, src } = rng.pick(cands);
  const s = c.settlement;
  const from = rng.pick(src);
  s.cult = { god: from.god, evil: from.evil, name: from.name, round: g.round };
  out(`Drawn by ${from.why}, a cult of ${from.name} takes root in ${godName(g, pid)}'s ${s.name}. Unless answered, it rises in ${CULT_ROUNDS} rounds.`, 'mortal');
  return true;
}

// Cults nobody answered rise up: the town turns to the god they worship, or breaks away in an evil's name and feeds it.
function risingCults(g, out) {
  const w = g.world;
  for (const c of w.cells.filter((x) => x.settlement?.cult && g.round - x.settlement.cult.round >= CULT_ROUNDS && !held(g, x.i))) {
    const s = c.settlement;
    const cult = s.cult;
    const was = s.god;
    delete s.cult;
    if (cult.dead) { transfer(g, c.i, null, out); devote(g, was, -1); out(`The Forgotten Faith rises in ${s.name}: it casts off ${godName(g, was)} and stands alone.`, 'mortal'); continue; }
    if (cult.god !== null) {
      transfer(g, c.i, cult.god, out);
      devote(g, was, -1);
      out(`The cult of ${cult.name} rises in ${s.name}: it casts off ${godName(g, was)} and turns to ${cult.name}.`, 'mortal');
      continue;
    }
    const evil = w.cells[cult.evil]?.feature;
    if (!evil?.awake) { out(`With ${cult.name} sealed away, its cult in ${s.name} withers.`, 'mortal'); continue; }
    transfer(g, c.i, null, out);
    evil.threat = Math.min(MAX_THREAT, evil.threat + 1);
    out(`The cult of ${cult.name} rises in ${s.name}: it breaks from ${godName(g, was)}, and ${cult.name} feeds on its worship (threat ${evil.threat}).`, 'mortal');
  }
}

// A people may march to war on its own: more often with a war camp, a warlike god or people, or a fresh grudge. Pacts hold them back.
function mortalWar(g, pid, mine, out, rng) {
  const w = g.world;
  if (PEACEFUL.some((d) => has(g, pid, d))) return;
  const camps = mine.filter((c) => hasBuilding(c, 'camp'));
  const grudge = (g.grudges || []).filter((x) => x.on === pid && x.by !== pid && x.round >= g.round - 1).map((x) => x.by);
  const chance = 1 / 12 + (camps.length ? 1 / 6 : 0) + (has(g, pid, 'War') || has(g, pid, 'Chaos') || trait(g, pid, 'warlike') || trait(g, pid, 'berserkers') ? 1 / 6 : 0) + (grudge.length ? 1 / 6 : 0);
  if (rng.next() >= chance) return;
  const near = (c) => mine.filter((m) => distance(w, m.i, c.i) <= 2);
  const prey = w.cells.filter((c) => c.settlement && c.settlement.god !== pid && !held(g, c.i) && near(c).length
    && !(c.settlement.god !== null && (hasPact(g, pid, c.settlement.god) || bonded(g, pid, c.settlement.god))))
    .sort((a, b) => grudge.includes(b.settlement.god) - grudge.includes(a.settlement.god) || defense(g, a.i) - defense(g, b.i))[0];
  if (!prey) return;
  const from = near(prey).sort((a, b) => hasBuilding(b, 'camp') - hasBuilding(a, 'camp'))[0];
  march(g, pid, from, prey, 1, grudge.includes(prey.settlement.god) ? ' to avenge an old wrong' : hasBuilding(from, 'camp') ? ' from their war camp' : '', out, rng);
}

// The people of one town attack another town. Returns true when they take it.
function march(g, pid, from, prey, strength, why, out, rng) {
  const ps = prey.settlement, fs = from.settlement;
  const whose = ps.god === null ? 'independent' : `${godName(g, ps.god)}'s`;
  const atk = attackRoll(g, pid, prey.i, strength, rng) + relicPower(g, pid, 'instrument', from.i, 2);
  const def = rng.die(6) + defense(g, prey.i, true);
  const told = `With no god's word, the ${peopleOf(g, fs)} of ${fs.name} march${why} on ${whose} ${ps.name} (${atk} vs ${def})`;
  if (ps.god !== null) (g.grudges ||= []).push({ by: pid, on: ps.god, round: g.round });
  if (atk <= def) { if (ps.god !== null) g.players[pid].lostWar = { foe: ps.god, round: g.round }; out(`${told} and are driven back.`, 'mortal'); return false; }
  tally(g, pid, 'conquered');
  ps.fort = 0;
  for (const l of g.legends.filter((x) => x.alive && x.hex === prey.i)) { l.alive = false; out(`The ${l.kind} ${l.name} falls with ${ps.name}.`, 'legend'); }
  out(`${told} and take it for ${godName(g, pid)}.`, 'mortal');
  transfer(g, prey.i, pid, out);
  return true;
}

// ---------- The Lesser powers bot: every lesser power has a will of its own ----------

// The powers it plays. Demigods walk their own road to godhood (heroesQuest).
export const willful = (g) => powers(g).filter((c) => c.feature.kind !== 'demigod');
export const atBrink = (c) => (c.feature.might || 0) >= POWER_WILL.need;

// What a power could do for each goal: whether it can gather worship or ward itself, and the gods it could offer a child, nearest first.
export function powerMoves(g, c) {
  const w = g.world, f = c.feature;
  const gap = (p) => Math.min(...ownCells(g, p.id).map((o) => distance(w, o.i, c.i)));
  return {
    rise: atBrink(c) ? [] : [c],
    child: fullGods(g).filter((p) => !(f.favor[p.id] > 0) && !sired(g, p.id, true) && gap(p) <= POWER_WILL.reach).sort((a, b) => gap(a) - gap(b)),
    ward: f.struck >= g.round - 1 && (f.ward || 0) < POWER_WILL.ward ? [c] : [],
  };
}

// One bot moves every power once a round. The chronicle gets each move; the round's results get one line, and whatever a player must know.
function powersBot(g, out, rng) {
  const w = g.world, done = {};
  for (const c of willful(g)) {
    const f = c.feature;
    f.might ??= 0;
    if (!atBrink(c)) f.brink = false;
    else if (f.brink && powerRises(g, c, out, rng)) continue;
    const moves = powerMoves(g, c);
    if (!f.goal || g.round >= f.goal.until || !moves[f.goal.kind].length) {
      const kind = pickWeighted(rng, Object.fromEntries(Object.entries(POWER_GOALS).map(([k, x]) => [k, moves[k].length ? 2 + x.domains.filter((d) => LESSER_POWERS[f.kind].domains.includes(d)).length : 0])));
      if (!kind) { delete f.goal; continue; }
      f.goal = { kind, until: g.round + POWER_WILL.rethink };
    }
    const { kind } = f.goal;
    if (kind === 'rise') {
      const n = w.cells.filter((x) => x.settlement && distance(w, x.i, c.i) <= POWER_WILL.near).length >= POWER_WILL.flock ? 2 : 1;
      f.might += n;
      log(g, `${f.name} draws worshippers of its own (might ${f.might} of ${POWER_WILL.need}).`, 'power');
    } else if (kind === 'child') {
      const p = moves.child[0];
      const calm = f.wrath ? ' Its wrath is calmed.' : '';
      f.favor[p.id] = 1; f.wrath = false; f.courted = g.round;
      (p.ai ? (t, k) => log(g, t, k) : out)(`${f.name} offers ${godName(g, p.id)} a child (favour 1): with Raise a demigod, the two can have one.${calm}`, 'power');
    } else {
      f.ward = (f.ward || 0) + 1;
      log(g, `${f.name} wards itself against the gods (defense +${f.ward}).`, 'power');
    }
    (done[kind] ||= []).push(f.name);
    if (atBrink(c) && !f.brink) { f.brink = true; out(`${f.name} stands at the edge of godhood! Unless a god strikes it, or its patron courts it, it takes a throne next round.`, 'throne'); }
  }
  const lines = Object.keys(POWER_GOALS).filter((k) => done[k]).map((k) => `${listed(done[k])} ${POWER_GOALS[k].did}`);
  if (lines.length) out(`The powers' round: ${lines.join('; ')}.`, 'power');
}

// A power takes a throne, of one of its own domains if it can, and becomes a god that owes nothing to any other. False if there is no throne or no room.
function powerRises(g, c, out, rng) {
  const f = c.feature, thrones = openThrones(g), own = thrones.filter((d) => LESSER_POWERS[f.kind].domains.includes(d));
  if (!thrones.length || g.players.length >= GOD_COLORS.length) return false;
  const d = rng.pick(own.length ? own : thrones);
  c.feature = null;
  takeThrone(g, d);
  out(`${f.name} is a lesser power no longer! It rises to full godhood and takes the throne of ${d}. Its absence no longer shapes the world.`, 'throne');
  newGod(g, cap(f.name.replace(/^the /, '')), d, 'Risen', { child: false, risen: f.name, lore: `Once ${f.name}, a lesser power that rose against the will of the gods.` }, null, c.i, out, rng);
  return true;
}

// A demigod is born to a lesser power, or becomes a god: its parent grows in might.
function powerProud(g, name, n, out) {
  const f = willful(g).find((c) => c.feature.name === name)?.feature;
  if (f) { f.might = (f.might || 0) + n; out(`${f.name} grows in might through its child (${f.might} of ${POWER_WILL.need}).`, 'power'); }
}

// What a relic's type does each round (a cursed relic doubles it, and drains Devotion unless a temple holds the curse).
function relicAct(g, a, s, out) {
  const w = g.world, pid = a.god, cell = w.cells[a.hex];
  const age = g.round - (a.round || 0), every = a.cursed ? 2 : 3;
  if (a.type === 'vessel' && s.fort < (a.cursed ? 4 : 2)) { s.fort++; out(`${a.name} restores the walls of ${s.name} (+1 wall).`, 'artifact'); }
  if (a.type === 'staff') cell.ley = true;
  if (a.type === 'tome' && age > 0 && age % every === 0) { const h = hiddenThings(g, pid)[0]; if (h) { learn(g, pid, h); out(`${a.name} reveals a secret to ${godName(g, pid)}.`, 'artifact'); } }
  if (a.type === 'mirror' && age > 0 && age % every === 0 && !s.ward) { s.ward = true; out(`${a.name} shows ${s.name} what is coming: it is warded against the next harm.`, 'artifact'); }
  if (a.cursed && !hasBuilding(cell, 'temple')) { devote(g, pid, -1); out(`The curse on ${a.name} gnaws at the faith of ${godName(g, pid)}'s people (−1 Devotion).`, 'artifact'); }
}

function artifactsAct(g, out, rng) {
  const w = g.world;
  const dormant = new Set(); // wild magic stills at most one artifact per god a round
  for (const a of g.artifacts) {
    a.dormant = false;
    if (a.hex === null || a.god === null || a.lost) continue;
    if (unclaimed(g, 'Arcana') && g.round > 1 && !dormant.has(a.god) && !wonderNear(g, a.god, 'Arcane Well', a.hex, 3) && rng.die(6) === 1 && !(trait(g, a.god, 'tinkerers') && fire(g, a.god, 'tinkerers'))) { dormant.add(a.god); a.dormant = true; out(`Wild magic: ${a.name} falls dormant this round.`, 'artifact'); continue; }
    const pid = a.god;
    if (w.cells[a.hex].settlement?.god !== pid) continue;
    const s = w.cells[a.hex].settlement;
    const free = (r) => w.cells.filter((c) => isLand(c) && !c.settlement && !c.people && !isBeast(c) && distance(w, c.i, a.hex) <= r);
    relicAct(g, a, s, out);
    switch (a.effect) {
      case 'beacon': reveal(g, a.hex, 3, out, godName(g, pid)); break;
      case 'harvest': case 'seed': {
        const spots = free(a.effect === 'seed' ? 2 : 1).slice(0, a.effect === 'seed' ? 2 : 1);
        for (const c of spots) c.people = s.people;
        if (spots.length) out(`${a.name} spreads the ${peopleName(g, s.people)} into ${spots.length} new hex${spots.length > 1 ? 'es' : ''}.`, 'artifact');
        break;
      }
      case 'anvil': if (s.fort < 5) { s.fort++; out(`${a.name} strengthens ${s.name} (+1 wall).`, 'artifact'); } break;
      case 'chalice': {
        const t = neighbors(w, a.hex).map((i) => w.cells[i]).find((c) => !c.settlement && c.people && w.peoples.find((x) => x.id === c.people)?.god === pid);
        if (t && rng.die(6) >= 4) { t.people = null; g.players[pid].favor++; tally(g, pid, 'blood'); out(`${a.name} drinks: a tribe is given up (+1 Divine Power).`, 'artifact'); }
        break;
      }
      case 'crystal': {
        const t = w.cells.find((c) => c.settlement && c.settlement.god !== null && c.settlement.god !== pid && distance(w, c.i, a.hex) <= 2);
        if (t && rng.die(6) >= 4) { g.players[t.settlement.god].favor--; g.players[pid].favor++; tally(g, pid, 'minds'); out(`${a.name} draws 1 Divine Power from ${godName(g, t.settlement.god)}.`, 'artifact'); }
        break;
      }
      case 'winterheart': {
        const t = w.cells.find((c) => isLand(c) && !COLD.includes(c.biome) && c.biome !== 'volcanic' && distance(w, c.i, a.hex) <= 2);
        if (t) { t.biome = ['forest', 'jungle', 'swamp'].includes(t.biome) ? 'taiga' : 'tundra'; out(`${a.name} freezes ${hexLabel(w, t.i)}.`, 'artifact'); }
        break;
      }
      case 'codex': { const h = hiddenThings(g, pid)[0]; if (h) { learn(g, pid, h); out(`${a.name} reveals a secret to ${godName(g, pid)}.`, 'artifact'); } break; }
      case 'bonebanner': {
        const r = w.cells.find((c) => c.feature?.type === 'ruins' && !c.settlement && isLand(c) && distance(w, c.i, a.hex) <= 3);
        if (r) { out(`${a.name} calls the dead from the ruins at ${hexLabel(w, r.i)}.`, 'artifact'); foundSettlement(g, pid, r.i, `${placeName(rng, g)} of Bones`, 1, out, rng); }
        break;
      }
      case 'brand': case 'olive': case 'mask': case 'horn': case 'totem': {
        const r = { brand: 1, olive: 3, mask: 2, horn: 3, totem: 2 }[a.effect];
        const near = w.cells.filter((c) => distance(w, c.i, a.hex) <= r && c.i !== a.hex);
        const pick = {
          brand: () => near.find((c) => c.settlement && c.settlement.god !== null && c.settlement.god !== pid && c.settlement.fort === 0 && !c.settlement.capital && !held(g, c.i) && !trait(g, c.settlement.god, 'telepaths')),
          olive: () => near.find((c) => c.settlement?.god === null && !held(g, c.i)),
          mask: () => near.find((c) => c.settlement && c.settlement.god !== pid && g.artifacts.some((x) => x.hex === c.i) && !trait(g, c.settlement.god, 'telepaths')),
          horn: () => near.find((c) => c.settlement && c.settlement.god !== pid && c.settlement.god !== null && c.settlement.fort > 0 && coastal(w, c)),
          totem: () => near.find((c) => !c.settlement && c.people && c.people !== s.people),
        }[a.effect]();
        if (!pick) break;
        const roll = rng.die(6);
        if (a.effect === 'brand' && roll >= 5) { const was = pick.settlement.god; transfer(g, pick.i, pid); out(`${a.name} brands ${godName(g, was)}'s ${pick.settlement.name}: it turns to ${godName(g, pid)}.`, 'artifact'); }
        if (a.effect === 'olive' && roll >= 4) { transfer(g, pick.i, pid); out(`Under ${a.name}, the independent ${pick.settlement.name} joins ${godName(g, pid)} in peace.`, 'artifact'); }
        if (a.effect === 'mask' && roll >= 5) stealArtifact(g, pick.i, pid, out, `Wearing ${a.name}, ${godName(g, pid)}'s thieves steal`);
        if (a.effect === 'horn') { pick.settlement.fort--; out(`${a.name} sounds: a storm strikes ${pick.settlement.name} (−1 wall).`, 'artifact'); }
        if (a.effect === 'totem') { pick.people = s.people; out(`${a.name} calls the tribes at ${hexLabel(w, pick.i)} to ${godName(g, pid)}.`, 'artifact'); }
        break;
      }
    }
  }
}

// The Healing Gardens mend the walls of their god's settlements nearby.
// What the newer buildings do each round: libraries learn secrets every 2 rounds, harbors spread their people.
function buildingsAct(g, out) {
  const w = g.world;
  for (const c of w.cells.filter((x) => x.settlement && x.settlement.god !== null && (hasBuilding(x, 'library') || hasBuilding(x, 'harbor')))) {
    const s = c.settlement, pid = s.god;
    const h = hasBuilding(c, 'library') && g.round % 2 === 0 ? hiddenThings(g, pid)[0] : null;
    if (h) { learn(g, pid, h); out(`The scholars of ${s.name}'s library uncover a secret for ${godName(g, pid)}.`, 'mortal'); }
    const spot = hasBuilding(c, 'harbor') && neighbors(w, c.i).map((i) => w.cells[i]).find((x) => isLand(x) && !x.settlement && !x.people && !isBeast(x));
    if (spot) spot.people = s.people;
  }
}

// Does this god's court meet the power's demand this round? (Attacks are judged on last round and this one.)
export function demandMet(g, pid, c) {
  const w = g.world;
  const d = c.feature.demand;
  const hit = (r) => r.by === pid && r.on !== pid && r.round >= g.round - 1;
  switch (d?.kind) {
    case 'temple': return w.cells.some((x) => x.settlement?.god === pid && hasBuilding(x, 'temple') && distance(w, x.i, c.i) <= 3);
    case 'artifact': return liveArts(g, pid).some((a) => distance(w, a.hex, c.i) <= 3);
    case 'foe': return (g.grudges || []).some((r) => hit(r) && r.on === d.foe);
    case 'peace': return !(g.grudges || []).some(hit);
    case 'tribute': return true;
    default: return false; // no demand yet
  }
}

// A slain power: each slayer gains Divine Power, the hardest striker takes a relic, its friends lose Devotion and its kin turn away.
function slayPower(g, cell, rolls, out, text) {
  const w = g.world;
  const f = cell.feature;
  const slayers = [...new Set(rolls.map((r) => r.pid))];
  const best = rolls.slice().sort((a, b) => b.v - a.v)[0].pid;
  cell.feature = null;
  for (const pid of slayers) g.players[pid].favor += POWER_FAVOR.slay;
  out(`${text} and ${slayers.length > 1 ? 'slay' : 'slays'} ${f.name}! ${slayers.length > 1 ? 'Each god who fought gains' : 'That is worth'} ${POWER_FAVOR.slay} Divine Power.`, 'power');
  const home = ownCells(g, best).sort((a, b) => distance(w, a.i, cell.i) - distance(w, b.i, cell.i))[0];
  addArtifact(g, { name: `the Heart of ${f.name.replace(/^the /, '')}`, effect: 'crown', god: best, hex: home ? home.i : null, origin: `Taken from ${f.name}, slain at ${hexLabel(w, cell.i)}`, round: g.round });
  out(`${godName(g, best)} takes the Heart of ${f.name.replace(/^the /, '')} as a relic.`, 'artifact');
  for (const [q, v] of Object.entries(f.favor)) if (v > 0 && !slayers.includes(+q)) { devote(g, +q, -1); out(`${godName(g, +q)}'s peoples mourn ${f.name} (−1 Devotion).`, 'power'); }
  for (const k of powers(g, f.kind)) for (const pid of slayers) if (k.feature.favor[pid]) { k.feature.favor[pid] = 0; out(`${k.feature.name} turns from ${godName(g, pid)}, who slew its kin.`, 'power'); }
}

// Each power takes the god with the most favour (3 or more) as patron; a rival must outbid the patron, not match it.
// Then it acts: boons, wrath when nobody has courted it for a while, and next round's demand.
function powersAct(g, out, rng) {
  const w = g.world;
  for (const c of powers(g)) {
    const f = c.feature;
    if (f?.type !== 'power') continue; // slain earlier this round
    if (!f.wrath && !(f.kind === 'demigod' && f.patron !== null) && g.round - (f.courted ?? f.born ?? 0) >= POWER_FAVOR.neglect) { f.wrath = true; out(`${f.name} has gone ${POWER_FAVOR.neglect} rounds uncourted and turns wrathful! Court it to calm it, or slay it.`, 'power'); }
    if (f.wrath) {
      const victim = w.cells.filter((x) => x.settlement && distance(w, x.i, c.i) <= 2).sort((a, b) => a.settlement.fort - b.settlement.fort)[0];
      if (victim && rng.die(6) >= 4 && !pinned(g, c.i)) batter(g, victim, 'beast', `The wrathful ${f.name}`, out, rng, 6);
    }
    const [top, next] = Object.entries(f.favor).map(([k, v]) => [+k, v]).sort((a, b) => b[1] - a[1]);
    if (top && top[1] >= POWER_FAVOR.patron && top[0] !== f.patron && (!next || top[1] > next[1]) && top[1] > (f.favor[f.patron] ?? -1)) { f.patron = top[0]; out(`${f.name} takes ${godName(g, top[0])} as its patron.`, 'power'); }
    if (f.kind === 'fey' && f.patron !== null && rng.die(6) >= 4) {
      const free = w.cells.find((x) => x.settlement?.god === null && !held(g, x.i) && distance(w, x.i, c.i) <= 3);
      const home = w.cells.find((x) => x.settlement?.god === f.patron);
      if (free) { out(`${f.name} beguiles ${free.settlement.name}: it turns to ${godName(g, f.patron)}.`, 'power'); transfer(g, free.i, f.patron, out); }
      else if (home) {
        const tribe = w.cells.find((x) => !x.settlement && x.people && w.peoples.find((p) => p.id === x.people)?.god !== f.patron && distance(w, x.i, c.i) <= 3);
        if (tribe) { tribe.people = home.settlement.people; out(`${f.name} leads a tribe to ${godName(g, f.patron)}'s people.`, 'power'); }
      }
    }
    if (f.kind === 'hive' && f.patron !== null && !f.wrath) { const h = hiddenThings(g, f.patron)[0]; if (h) { learn(g, f.patron, h); out(`${cap(f.name)} whispers a secret to ${godName(g, f.patron)}.`, 'power'); } }
    if (f.kind === 'demigod' && f.patron !== null && !f.wrath) {
      const foe = w.cells.filter((x) => x !== c && isBeast(x) && distance(w, x.i, c.i) <= 4).sort((a, b) => distance(w, a.i, c.i) - distance(w, b.i, c.i))[0];
      if (foe) {
        const v = rng.die(6) + 3, def = rng.die(6) + beastDefense(foe.feature);
        if (v > def) f.slew = g.round;
        if (v > def) beastFalls(g, foe.i, [{ pid: f.patron, v }], out, `${cap(f.name)} fights ${foe.feature.name} for ${godName(g, f.patron)} (${v} vs ${def})`, rng);
        else out(`${cap(f.name)} fights ${foe.feature.name} (${v} vs ${def}) and is thrown back.`, 'power');
      }
    }
    const kinds = Object.keys(POWER_DEMANDS);
    const foes = [...new Set(w.cells.filter((x) => x.settlement && x.settlement.god !== null && distance(w, x.i, c.i) <= 4).map((x) => x.settlement.god))];
    const kind = rng.pick(foes.length >= 2 ? kinds : kinds.filter((k) => k !== 'foe'));
    f.demand = kind === 'foe' ? { kind, foe: rng.pick(foes) } : { kind };
  }
}

// A demigod: a lesser power born of an event or ascended from a legend, on an empty land hex at or beside the given one.
const heroSpot = (g, hex) => [hex, ...neighbors(g.world, hex)].map((i) => g.world.cells[i]).find((x) => isLand(x) && !x.settlement && !x.feature);
function raiseDemigod(g, hex, name, out, raised = null) {
  const spot = heroSpot(g, hex);
  if (!spot) return null;
  spot.feature = { type: 'power', kind: 'demigod', name, favor: raised === null ? {} : { [raised]: POWER_FAVOR.patron }, patron: raised, raised, born: g.round };
  return spot;
}

function wondersAct(g, out, rng) {
  const w = g.world;
  // The holder's settlement on or next to a wonder, where its relics are kept.
  const keep = (c, pid) => [c.i, ...neighbors(w, c.i)].map((i) => w.cells[i]).find((x) => x.settlement?.god === pid);
  const gift = (c, pid, a) => { const at = keep(c, pid); if (at) addArtifact(g, { ...a, god: pid, hex: at.i, round: g.round }); return !!at; };
  const live = (id) => g.artifacts.some((a) => a.id === id && a.god !== null && !a.lost);
  for (const c of wonders(g, 'Gate of the Underworld')) {
    const spot = rng.die(6) === 6 && neighbors(w, c.i).map((i) => w.cells[i]).find((x) => isLand(x) && !x.settlement && !x.feature);
    if (spot) { spot.feature = { type: 'monster', name: 'undead host' }; out(`The dead walk out of the Gate of the Underworld: an undead host lairs at ${hexLabel(w, spot.i)}.`, 'war'); }
  }
  for (const c of wonders(g, 'Labyrinth')) {
    const pid = wonderHolder(g, c);
    const spot = c.feature.holder !== undefined && pid !== c.feature.holder && neighbors(w, c.i).map((i) => w.cells[i]).find((x) => isLand(x) && !x.settlement && !x.feature);
    if (spot) { spot.feature = { type: 'monster', name: 'beast of the labyrinth' }; out(`The Labyrinth changes hands, and the beast inside wakes: it lairs at ${hexLabel(w, spot.i)}.`, 'war'); }
    c.feature.holder = pid;
  }
  for (const c of wonders(g, 'Isle of the Immortals')) {
    const pid = wonderHolder(g, c);
    if (pid === null || g.round % 3 || g.legends.some((l) => l.alive && l.immortal)) continue;
    const at = keep(c, pid);
    if (!at) continue;
    const name = legendName(g, rng);
    g.legends.push({ name, kind: 'archmage', god: pid, hex: at.i, born: g.round, dies: g.round + LEGEND_ROUNDS, alive: true, unbidden: true, immortal: true });
    out(`An immortal sage, ${name}, comes from the Isle of the Immortals to ${at.settlement.name} for ${godName(g, pid)}. ${LEGEND_TEXT.archmage}`, 'legend');
  }
  for (const c of wonders(g, 'Garden of Golden Fruit')) {
    const pid = wonderHolder(g, c);
    if (pid === null || g.round % 3 || live(c.feature.fruit)) continue;
    const id = g.artifacts.length;
    if (gift(c, pid, { name: 'a Golden Apple', effect: 'crown', type: 'regalia', origin: 'Borne by the Garden of Golden Fruit' })) { c.feature.fruit = id; out(`The Garden of Golden Fruit bears a golden apple for ${godName(g, pid)}.`); }
  }
  for (const c of wonders(g, 'Drowned City')) {
    const pid = wonderHolder(g, c);
    if (pid === null || c.feature.raised) continue;
    const name = rng.pick(ANCIENT_ARTIFACTS.filter((n) => !g.artifacts.some((a) => a.name === n))) || 'the Tide Crown';
    if (gift(c, pid, { name, effect: rng.pick(['ward', 'banner', 'crown', 'beacon', 'harvest']), origin: 'Raised from the Drowned City' })) { c.feature.raised = true; out(`${godName(g, pid)}'s divers raise ${name} from the Drowned City.`, 'artifact'); }
  }
  for (const c of wonders(g, 'Palace Under the Sea')) {
    const pid = wonderHolder(g, c);
    if (pid === null || c.feature.given) continue;
    if (gift(c, pid, { name: 'the Pearl of the Sea Palace', effect: rng.pick(['ward', 'banner', 'crown', 'beacon', 'harvest']), type: 'jewel', origin: 'A gift of the Palace Under the Sea' })) { c.feature.given = true; out(`The Palace Under the Sea sends ${godName(g, pid)} a great pearl.`, 'artifact'); }
  }
  for (const c of wonders(g, 'Gate of the Rising Sun')) reveal(g, c.i, 3, out, 'The Gate of the Rising Sun');
  for (const c of wonders(g, 'Mill of Plenty')) {
    const gods = new Set([c.i, ...neighbors(w, c.i)].map((i) => w.cells[i].settlement?.god).filter((q) => q !== null && q !== undefined));
    if (gods.size >= 2) {
      const walls = [c.i, ...neighbors(w, c.i)].map((i) => w.cells[i]).filter((x) => x.settlement && x.settlement.god !== null && x.settlement.fort > 0);
      for (const x of walls) x.settlement.fort--;
      out(`Two gods quarrel over the Mill of Plenty, and it grinds salt: ${walls.length ? `${walls.map((x) => x.settlement.name).join(', ')} lose a wall` : 'nothing grows'}.`);
    } else if (gods.size === 1) { const pid = [...gods][0]; g.players[pid].favor++; out(`The Mill of Plenty grinds out riches for ${godName(g, pid)} (+1 Divine Power).`); }
  }
  for (const c of wonders(g, 'Healing Gardens')) {
    const pid = wonderHolder(g, c);
    const mended = pid === null ? [] : w.cells.filter((x) => x.settlement?.god === pid && x.settlement.fort < 2 && distance(w, x.i, c.i) <= 2);
    for (const x of mended) x.settlement.fort++;
    if (mended.length) out(`The Healing Gardens mend ${mended.map((x) => x.settlement.name).join(', ')} (+1 wall).`);
  }
  for (const c of wonders(g, 'World Tree')) {
    const pid = wonderHolder(g, c);
    if (pid === null) continue;
    let n = 0;
    for (const t of w.cells.filter((x) => x.settlement?.god === pid && distance(w, x.i, c.i) <= 3)) {
      const spot = neighbors(w, t.i).map((i) => w.cells[i]).find((x) => isLand(x) && !x.settlement && !x.people && !isBeast(x));
      if (spot) { spot.people = t.settlement.people; n++; }
    }
    if (n) out(`The roots of the World Tree carry ${godName(g, pid)}'s peoples into ${n} new hex${n > 1 ? 'es' : ''}.`);
  }
  for (const c of wonders(g, 'Well of Wisdom')) {
    const pid = wonderHolder(g, c);
    const h = pid === null ? null : hiddenThings(g, pid)[0];
    if (h) { learn(g, pid, h); out(`${godName(g, pid)} drinks from the Well of Wisdom and learns a secret.`); }
  }
}

// An open rift lets things through until a god closes it (attack it) or an Infernal or Arcana god binds it (a settlement next to it).
const RIFT_SPAWNS = ['demons', 'people', 'artifact'];
function riftsAct(g, out, rng) {
  const w = g.world;
  for (const r of w.cells.filter((c) => c.feature?.type === 'rift')) {
    const at = hexLabel(w, r.i);
    const binder = g.players.find((p) => ((has(g, p.id, 'Infernal') || has(g, p.id, 'Arcana')) && nearOwn(g, p.id, r.i, 1)) || artNear(g, p.id, 'planarkey', r.i, 3));
    if (binder) {
      binder.favor++;
      out(`${godName(g, binder.id)} holds the rift at ${at} bound (+1 Divine Power).`);
      // An Infernal god lets demons through, and they spare its settlements.
      const spot = has(g, binder.id, 'Infernal') && nearOwn(g, binder.id, r.i, 1) && rng.die(6) >= 4 && !neighbors(w, r.i).some((n) => w.cells[n].feature?.type === 'monster')
        && rng.pick(w.cells.filter((x) => isLand(x) && !x.settlement && !x.feature && distance(w, x.i, r.i) === 1));
      if (spot) { spot.feature = { type: 'monster', name: 'demon horde', tamer: binder.id }; out(`A demon horde answers ${godName(g, binder.id)} and pours into ${hexLabel(w, spot.i)}.`, 'war'); }
      continue;
    }
    const wild = unclaimed(g, 'Infernal');
    if (!wild && rng.die(6) < 4) continue;
    const spots = w.cells.filter((x) => isLand(x) && !x.settlement && !x.feature && x.i !== r.i && distance(w, x.i, r.i) <= 2);
    const c = rng.pick(spots);
    if (!c) continue;
    const what = wild ? 'demons' : rng.pick(RIFT_SPAWNS);
    if (what === 'demons') {
      if (neighbors(w, r.i).some((n) => w.cells[n].feature?.type === 'monster')) continue;
      c.feature = { type: 'monster', name: 'demon horde' };
      out(`${wild ? 'Infernal is unclaimed: a' : 'A'} demon horde pours from the rift at ${at} into ${hexLabel(w, c.i)}.`, 'war');
    } else if (what === 'people') {
      const nm = rng.pick(['Star-touched', 'Fey wanderers', 'Shadowfolk', 'Ember-born']);
      const id = newPeople(g, nm, nm, null, c.i);
      for (const x of [c, ...neighbors(w, c.i).map((n) => w.cells[n]).filter((y) => isLand(y) && !y.settlement && !y.people && !y.feature).slice(0, 2)]) x.people = id;
      out(`The ${nm} step through the rift at ${at} and wander into ${hexLabel(w, c.i)}. Their tribes belong to no god yet.`);
    } else {
      c.feature = { type: 'ruins', artifact: rng.pick(['a Shard from Beyond', 'the Glass Crown', 'the Ever-burning Lamp', 'the Outsider\'s Key']), explored: false, known: true };
      out(`Something falls from the rift at ${at} and lies in ${hexLabel(w, c.i)}: the first people to settle there may claim it.`);
    }
  }
}

function unclaimedEffects(g, out, rng) {
  const w = g.world;
  const empty = () => w.cells.filter((c) => isLand(c) && !c.settlement && !c.feature && c.relief !== 'mountains');
  if (unclaimed(g, 'Nature') && w.cells.filter((c) => c.feature?.type === 'monster' && c.feature.wild).length < 4) {
    // Wild lairs rise in the open, 2 to 3 hexes from a town: a threat to deal with, not an instant siege.
    const towns = w.cells.filter((x) => x.settlement).map((x) => x.i);
    const c = rng.pick(empty().filter((x) => { const d = Math.min(...towns.map((t) => distance(w, t, x.i))); return d >= 2 && d <= 3; }));
    if (c) { c.feature = { type: 'monster', name: 'wild beast lair', wild: true }; out(`Nature is unclaimed: wild beasts make a lair at ${hexLabel(w, c.i)}.`, 'war'); }
  }
  const towns = w.cells.filter((c) => c.settlement);
  if (unclaimed(g, 'Tempest')) {
    const c = rng.pick(towns.filter((x) => coastal(w, x)));
    if (c) batter(g, c, 'storm', 'Tempest is unclaimed: a wild storm', out, rng);
  }
  if (unclaimed(g, 'Twilight') && towns.length) {
    const low = Math.min(...towns.map((c) => defense(g, c.i)));
    const c = rng.pick(towns.filter((x) => defense(g, x.i) === low));
    batter(g, c, 'raid', 'Twilight is unclaimed: a dusk raid', out, rng, 6);
  }
  if (unclaimed(g, 'Flame')) {
    const c = rng.pick(w.cells.filter((x) => x.settlement).filter((x) => neighbors(w, x.i).some((n) => WOODS.includes(w.cells[n].biome))));
    if (c) {
      const f = rng.pick(neighbors(w, c.i).map((n) => w.cells[n]).filter((x) => WOODS.includes(x.biome)));
      f.biome = 'grassland';
      batter(g, c, 'fire', `Flame is unclaimed: a wildfire sweeps ${hexLabel(w, f.i)} and`, out, rng);
    }
  }
  if (unclaimed(g, 'Moon') && fullMoon(g) && w.cells.filter((c) => c.feature?.type === 'monster' && c.feature.wild).length < 4) {
    const towns = w.cells.filter((x) => x.settlement);
    const c = rng.pick(empty().filter((x) => FOREST.includes(x.biome) && towns.some((t) => distance(w, t.i, x.i) === 2)));
    if (c) { c.feature = { type: 'monster', name: 'werebeast lair', wild: true }; out(`Moon is unclaimed: under the full moon, werebeasts make a lair at ${hexLabel(w, c.i)}.`, 'war'); }
  }
  if (unclaimed(g, 'Draconic') && g.round >= 3 && rng.die(6) === 6 && !w.cells.some((c) => c.feature?.name === 'wild dragon')) {
    const hoard = w.cells.filter((x) => x.settlement).map((c) => ({ c, n: g.artifacts.filter((a) => a.hex === c.i && !a.lost).length })).filter((x) => x.n).sort((a, b) => b.n - a.n)[0];
    const spot = hoard && rng.pick(neighbors(w, hoard.c.i).map((n) => w.cells[n]).filter((x) => isLand(x) && !x.settlement && !x.feature));
    if (spot) { spot.feature = { type: 'monster', name: 'wild dragon' }; out(`Draconic is unclaimed: a wild dragon smells the hoard of ${hoard.c.settlement.name} and lairs at ${hexLabel(w, spot.i)}.`, 'war'); }
  }
  if (unclaimed(g, 'Psychic') && rng.die(6) === 1) {
    const l = rng.pick(g.legends.filter((x) => x.alive));
    if (l) { l.alive = false; out(`Psychic is unclaimed: the ${l.kind} ${l.name} goes mad and wanders off, lost.`, 'legend'); }
  }
}

// Psychic gods draw Divine Power from a leader near them.
function psychicLeech(g, out) {
  const s = scores(g);
  const top = s.slice().sort(rank)[0];
  for (const p of g.players.filter((q) => has(g, q.id, 'Psychic') && q.id !== top.id)) {
    if (top.power - s[p.id].power < 8) continue;
    g.players[top.id].favor--; p.favor++; tally(g, p.id, 'minds');
    out(`${godName(g, p.id)} draws 1 Divine Power from the mind of ${godName(g, top.id)}.`);
  }
}

// sure: nothing can save it (the land itself is gone).
function razeSettlement(g, hex, text, out, sure = false) {
  const w = g.world;
  const c = w.cells[hex];
  const s = c.settlement;
  const q = s.god;
  const feather = !sure && q !== null && g.artifacts.find((a) => a.hex === hex && a.god === q && a.effect === 'phoenix' && !a.dormant);
  if (feather) { s.fort = 0; feather.god = null; feather.lost = true; out(`${text}, but ${s.name} rises from the ashes as ${feather.name} burns away.`, 'war'); return; }
  if (!sure && q !== null && artNear(g, q, 'heartstone', hex, 2)) { s.fort = 0; out(`${text}, but the Heartstone holds ${s.name} standing.`, 'war'); return; }
  if (s.capital && s.state !== null) collapseState(g, g.states[s.state], out);
  smithsCarry(g, hex, q, out);
  for (const a of g.artifacts.filter((x) => x.hex === hex)) {
    // A god's signature artifact is carried to its nearest settlement; others are lost in the ruins.
    const home = a.origin === 'Starting artifact' && a.god !== null && w.cells.filter((x) => x.settlement?.god === a.god && x.i !== hex).sort((p, q) => distance(w, p.i, hex) - distance(w, q.i, hex))[0];
    if (home) { a.hex = home.i; if (a.effect === 'orb') placeOrb(g, home.i); out(`${a.name} is carried to safety in ${home.settlement.name}.`, 'artifact'); }
    else { a.god = null; a.lost = true; }
  }
  for (const l of g.legends.filter((x) => x.alive && x.hex === hex && !wonderNear(g, x.god, 'Isle of Apples', hex, 3))) l.alive = false;
  if (q !== null) devote(g, q, -1);
  c.settlement = null;
  c.feature = c.feature || { type: 'ruins', artifact: null, explored: true, of: s.name };
  out(`${text}; it falls to ruin.`, 'war');
  if (trait(g, q, 'raven') && fire(g, q, 'raven')) { g.players[q].favor++; out(`The Raven Queen takes her due from ${s.name}: ${godName(g, q)} gains 1 Divine Power.`, 'note'); }
  for (const p of g.players.filter((q) => has(g, q.id, 'Death') && nearOwn(g, q.id, hex, 3))) { p.favor++; out(`${godName(g, p.id)} gathers the souls of ${s.name} (+1 Divine Power).`, 'note'); }
  for (const p of g.players.filter((q) => wonderNear(g, q.id, 'River of the Dead', hex, 3))) { p.favor++; out(`The souls of ${s.name} cross the River of the Dead: ${godName(g, p.id)} gains 1 Divine Power.`, 'note'); }
  const pot = q !== null && wonders(g, 'Cauldron of Rebirth').find((x) => wonderHolder(g, x) === q && distance(w, x.i, hex) <= 3 && g.round - (x.feature.used ?? -9) >= 3);
  if (pot) {
    pot.feature.used = g.round;
    if (c.feature?.type === 'ruins' && c.feature.of === s.name) c.feature = null;
    c.settlement = { ...s, fort: 0, state: null, capital: false, buildings: [], cult: null };
    out(`The Cauldron of Rebirth boils: ${s.name} rises again for ${godName(g, q)}, with no walls.`, 'war');
  }
}

// ---------- Events ----------

function rollOmen(g, rng, next = g.round + 1) {
  const w = g.world;
  const deck = [...EVENT_DECKS[era(g, next)], ...(unclaimed(g, 'Death') ? ['undead'] : []), ...(unclaimed(g, 'Astral') ? ['rift'] : []), ...(unclaimed(g, 'Earth') ? ['quake'] : [])];
  const land = w.cells.filter(isLand);
  const settled = land.filter((c) => c.settlement);
  const cell = settled.length && rng.next() < 0.6 ? rng.pick(settled) : rng.pick(land);
  g.omen = { round: next, id: rng.pick(deck), hex: cell.i };
  // The Oracle's Cleft turns a coming event away from its holder's lands, once per era.
  for (const o of wonders(g, 'Oracle\'s Cleft')) {
    const q = wonderHolder(g, o);
    if (q === null || o.feature.used === era(g, next) || g.omen.id === 'harvest' || !nearOwn(g, q, g.omen.hex, 2)) continue;
    const to = rng.pick(land.filter((c) => distance(w, c.i, g.omen.hex) <= 4 && !nearOwn(g, q, c.i, 2)));
    if (!to) continue;
    o.feature.used = era(g, next);
    g.omen.hex = to.i;
    g.players[q].secrets.push(`Omen for round ${next}: the Oracle's Cleft turns ${EVENTS[g.omen.id].name} from your lands to ${hexLabel(w, to.i)}.`);
  }
  for (const p of g.players.filter((q) => has(g, q.id, 'Prophecy') || wonderNear(g, q.id, 'Dream Grove', cell.i))) {
    p.secrets.push(`Omen for round ${next}: ${EVENTS[g.omen.id].name} will strike at ${hexLabel(w, cell.i)}.`);
  }
}

export const rollEvent = playing((g) => {
  const rng = rngOf(g);
  const w = g.world;
  if (g.omen?.round !== g.round || !isLand(w.cells[g.omen.hex])) rollOmen(g, rng, g.round);
  const { id, hex } = g.omen;
  g.event = { id, name: EVENTS[id].name, text: EVENTS[id].text, hex, round: g.round, outcome: [] };
  const out = (text) => { g.event.outcome.push(cap(text)); log(g, text, 'event'); };
  log(g, `Event: ${EVENTS[id].name} at ${hexLabel(w, hex)}.`, 'event');
  const struck = w.cells.filter((c) => c.settlement && c.settlement.god !== null && distance(w, c.i, hex) <= 1).map((c) => c.settlement.god);
  applyEvent(g, id, w.cells[hex], out, rng);
  for (const p of g.players.filter((q) => has(g, q.id, 'Prophecy') && struck.some((x) => x !== q.id))) { p.favor++; tally(g, p.id, 'foreseen'); out(`${godName(g, p.id)} foresaw it (+1 Divine Power).`); }
  for (const p of g.players.filter((q) => trait(g, q.id, 'augurs') && struck.includes(q.id))) { p.favor += 2; out(`${godName(g, p.id)}'s augurs had read the signs (+2 Divine Power).`); }
  if (unclaimed(g, 'Prophecy') && rng.die(3) === 1) {
    const id2 = rng.pick(EVENT_DECKS[era(g)].filter((x) => x !== id));
    const cell2 = rng.pick(w.cells.filter(isLand));
    out(`Prophecy is unclaimed and fate runs wild: a second event, ${EVENTS[id2].name}, strikes at ${hexLabel(w, cell2.i)}.`);
    applyEvent(g, id2, cell2, out, rng);
  }
  if (unclaimed(g, 'Peace') && g.round % 2 === 0) borderClash(g, out, rng); // every other round
  if (g.round % 4 === 0) { out(`${EVENTS.oathmeet.name}: ${EVENTS.oathmeet.text}`); applyEvent(g, 'oathmeet', w.cells[hex], out, rng); }
  mapRoutes(g, out);
  g.rng = rng.state();
});

function borderClash(g, out, rng, among = g.players, who = 'Peace is unclaimed') {
  const w = g.world;
  const gods = among.filter((p) => w.cells.some((c) => c.settlement?.god === p.id));
  if (gods.length < 2) return;
  const [a, b] = rng.shuffle(gods);
  const mine = (p) => w.cells.filter((c) => c.settlement?.god === p.id);
  let best = null;
  for (const x of mine(a)) for (const y of mine(b)) { const d = distance(w, x.i, y.i); if (!best || d < best.d) best = { x, y, d }; }
  const ra = rng.die(6), rb = rng.die(6);
  if (ra === rb) { out(`${who}: ${godName(g, a.id)} and ${godName(g, b.id)} skirmish at the border (${ra} vs ${rb}); neither side gives way.`); return; }
  const [loser, winner, town] = ra < rb ? [a, b, best.x] : [b, a, best.y];
  if (town.settlement.fort > 0) { town.settlement.fort--; out(`${who}: a border clash between ${godName(g, a.id)} and ${godName(g, b.id)} (${ra} vs ${rb}). ${town.settlement.name} loses a wall.`); }
  else { loser.favor--; winner.favor++; out(`${who}: a border clash between ${godName(g, a.id)} and ${godName(g, b.id)} (${ra} vs ${rb}). ${godName(g, winner.id)} takes 1 Divine Power from ${godName(g, loser.id)}.`); }
  battlefield(g, town.i, town.settlement.name, out);
  (g.grudges ||= []).push({ by: winner.id, on: loser.id, round: g.round });
}

// A battle leaves its field on an empty hex beside the town, unless one lies within 2 hexes already.
function battlefield(g, hex, town, out) {
  const w = g.world;
  if (w.cells.some((c) => c.feature?.type === 'battlefield' && distance(w, c.i, hex) <= 2)) return;
  const c = neighbors(w, hex).map((n) => w.cells[n]).find((x) => isLand(x) && !x.settlement && !x.feature && !x.landmark);
  if (!c) return;
  c.feature = { type: 'battlefield', name: `Field of ${town}`, round: g.round };
  out(`The dead of the fight for ${town} lie on the ${c.feature.name} at ${hexLabel(w, c.i)}.`, 'war');
}

// Events that close roads and trails (land) or sea lanes (sea) within 2 hexes, for this round and the next.
export const CUTS = { flood: 'land', quake: 'land', eruption: 'land', cataclysm: 'land', wasting: 'land', ash: 'land', plague: 'land', longwinter: 'land', hagflood: 'land', teeth: 'sea', tithe: 'sea' };
function cutRoutes(g, id, cell) {
  const w = g.world;
  for (const c of w.cells) if (distance(w, c.i, cell.i) <= 2 && (CUTS[id] === 'sea' ? c.water === 'ocean' : isLand(c))) c.cut = g.round + 1;
}

// Redraws the roads, trails, sea lanes and provinces, and tells of routes that were cut or opened again.
function mapRoutes(g, out) {
  const w = g.world;
  const was = new Map((w.routes || []).map((r) => [r.key, r]));
  w.routes = findRoutes(w, g.round);
  findProvinces(w);
  const name = (r) => `${{ road: 'road', trail: 'trail', sea: 'sea lane' }[r.kind]} between ${w.cells[r.a].settlement.name} and ${w.cells[r.b].settlement.name}`;
  for (const r of w.routes) {
    const old = was.get(r.key);
    if (r.cut && !old?.cut) out(`The ${name(r)} is cut.`, 'note');
    else if (!r.cut && old?.cut) out(`The ${name(r)} is open again.`, 'note');
  }
}

// The Great Flood drowns the low land within 1 hex into swamp.
function swampify(g, cell, out) {
  const w = g.world;
  const wet = [cell, ...neighbors(w, cell.i).map((n) => w.cells[n])].filter((c) => isLand(c) && c.relief === 'lowland' && !['swamp', 'volcanic', ...COLD].includes(c.biome));
  for (const c of wet) c.biome = 'swamp';
  if (wet.length) out(`The floodwater lingers: ${wet.length} hex${wet.length > 1 ? 'es' : ''} around ${hexLabel(w, cell.i)} turn to swamp.`);
}

function applyEvent(g, id, cell, out, rng) {
  const w = g.world;
  if (CUTS[id] && id !== 'eruption') cutRoutes(g, id, cell);
  const near = (r) => w.cells.filter((c) => c.settlement && distance(w, c.i, cell.i) <= r);
  const wallLoss = (c) => { if (!spared(g, c, id === 'undead' ? 'undead' : 'event', out) && c.settlement.fort > 0) { c.settlement.fort--; out(`${c.settlement.name} loses a fortification.`); } };
  const nearest = (type) => w.cells.filter((c) => c.feature?.type === type).sort((a, b) => distance(w, a.i, cell.i) - distance(w, b.i, cell.i))[0];
  const emptyNear = (r, at = cell) => w.cells.filter((c) => isLand(c) && !c.settlement && !c.feature && distance(w, c.i, at.i) <= r).sort((a, b) => distance(w, a.i, at.i) - distance(w, b.i, at.i))[0];
  switch (id) {
    case 'flood': case 'monsters': case 'undead':
      for (const c of near(1)) wallLoss(c);
      if (id === 'flood') swampify(g, cell, out);
      if (id !== 'flood' && !cell.settlement && !cell.feature && isLand(cell)) { cell.feature = { type: 'monster', name: id === 'undead' ? 'undead host' : 'monster horde' }; out(`A ${cell.feature.name} lairs at ${hexLabel(w, cell.i)}. It batters settlements within 2 hexes until driven out.`); }
      break;
    case 'demigod': {
      const spot = raiseDemigod(g, cell.i, `${legendName(g, rng)} the Twice-Born`, out);
      if (spot) { g.event.hex = spot.i; out(`A demigod, ${spot.feature.name}, comes of age at ${hexLabel(w, spot.i)}. Any god may court them.`); } else out('A demigod is born, but finds no place to stand and wanders off.');
      break;
    }
    case 'harvest':
      for (const c of near(1)) { c.settlement.fort++; out(`${c.settlement.name} prospers (+1 fortification).`); }
      break;
    case 'prophet': {
      const p = rng.pick(g.players);
      const hidden = hiddenThings(g, p.id);
      if (!hidden.length || unclaimed(g, 'Knowledge')) { out(unclaimed(g, 'Knowledge') ? 'Knowledge is unclaimed: the prophet\'s words are lost.' : 'The prophet\'s words are lost.'); break; }
      learn(g, p.id, rng.pick(hidden));
      out(`A prophet speaks to ${godName(g, p.id)} alone.`);
      break;
    }
    case 'newrace': {
      if (cell.settlement || !isLand(cell) || isBeast(cell)) break;
      const names = ['Lizardfolk', 'Goliaths', 'Tieflings', 'Halflings', 'Gnolls', 'Firbolgs', 'Kenku', 'Tritons'];
      const nm = rng.pick(names);
      const people = newPeople(g, nm, nm, null, cell.i);
      cell.people = people;
      cell.settlement = { name: `${nm} hold`, god: null, people, fort: unclaimed(g, 'Twilight') ? 0 : 1, state: null, capital: false, founded: g.round };
      out(`The ${nm} found an independent hold at ${hexLabel(w, cell.i)}.`);
      break;
    }
    case 'quake':
      if (!isLand(cell)) break;
      cell.relief = cell.relief === 'lowland' ? 'hills' : 'mountains';
      out(`${hexLabel(w, cell.i)} rises into ${cell.relief}.`);
      if (unclaimed(g, 'Earth')) for (const c of near(1)) wallLoss(c);
      break;
    case 'rift': {
      const spot = !cell.settlement && !cell.feature && isLand(cell) ? cell : rng.pick(neighbors(w, cell.i).map((n) => w.cells[n]).filter((x) => isLand(x) && !x.settlement && !x.feature));
      if (!spot) { out('The sky shudders, but the rift closes before anything comes through.'); break; }
      spot.feature = { type: 'rift', name: 'planar rift' };
      g.event.hex = spot.i;
      out(`A rift tears open at ${hexLabel(w, spot.i)}. Demons, strange peoples or lost relics may come through each round until a god attacks it to close it, or an Infernal or Arcana god settles beside it to bind it.`);
      break;
    }
    case 'godlike': {
      const d = rng.pick(riteDomains(g));
      const name = rng.pick(['the Red Wyrm', 'the Kraken Below', 'the Storm Roc', 'the Pale Stag', 'the Brass Colossus']);
      const spot = cell.settlement || cell.feature || !isLand(cell) ? rng.pick(neighbors(w, cell.i).map((n) => w.cells[n]).filter((x) => isLand(x) && !x.settlement && !x.feature)) || null : cell;
      if (!spot) { out(`${name} roars from afar, but finds no place to stand.`); break; }
      if (!d) { spot.feature = { type: 'monster', name }; out(`${name} claims divinity, but every throne is taken. It lairs at ${hexLabel(w, spot.i)} as a monster.`); break; }
      spot.feature = { type: 'pretender', name, domain: d, ascends: g.round + 2 };
      g.event.hex = spot.i;
      out(`${name} rises at ${hexLabel(w, spot.i)} and reaches for the empty throne of ${d}. Slay it before round ${g.round + 2} ends, and the god who strikes hardest takes ${d}; otherwise it ascends.`);
      break;
    }
    case 'plague':
      for (const c of near(1)) {
        if (spared(g, c, 'plague', out)) continue;
        const lifeSafe = c.settlement.god !== null && (has(g, c.settlement.god, 'Life') || trait(g, c.settlement.god, 'deathless'));
        if (c.settlement.fort === 0 && ['jungle', 'swamp'].includes(c.biome) && !lifeSafe) razeSettlement(g, c.i, `Plague empties ${c.settlement.name}`, out);
        else { c.settlement.fort = Math.max(0, c.settlement.fort - 1); out(`${c.settlement.name} suffers (−1 fortification).`); }
      }
      break;
    case 'eruption': {
      let v = w.cells.filter((c) => c.feature?.type === 'volcano').sort((a, b) => distance(w, a.i, cell.i) - distance(w, b.i, cell.i))[0];
      if (!v) { v = cell; cell.feature = cell.feature || { type: 'volcano' }; cell.biome = 'volcanic'; }
      g.event.hex = v.i;
      for (const c of w.cells.filter((x) => x.settlement && distance(w, x.i, v.i) <= 1)) if (!spared(g, c, 'eruption', out)) { c.settlement.fort = 0; out(`Ash buries ${c.settlement.name}'s walls.`); }
      const ash = neighbors(w, v.i).map((n) => w.cells[n]).filter((c) => isLand(c) && !['volcanic', 'wastes'].includes(c.biome));
      for (const c of ash) c.biome = 'wastes';
      if (ash.length) out(`Ash turns ${ash.length} hex${ash.length > 1 ? 'es' : ''} around the volcano to wastes.`);
      cutRoutes(g, id, v);
      const spring = !w.cells.some((c) => c.feature?.type === 'springs' && distance(w, c.i, v.i) <= 3) && ash.find((c) => !c.settlement && !c.feature && !c.landmark);
      if (spring) { spring.feature = { type: 'springs' }; out(`Hot springs well up at ${hexLabel(w, spring.i)}.`); }
      break;
    }
    case 'drought': case 'wasting': {
      const to = id === 'drought' ? 'desert' : 'wastes';
      const hit = w.cells.filter((c) => isLand(c) && distance(w, c.i, cell.i) <= 2 && !['volcanic', to].includes(c.biome) && !(id === 'drought' && (c.river || COLD.includes(c.biome))));
      if (!hit.length) { out(id === 'drought' ? 'The rains fail, but the land here was dry already.' : 'A blight passes over, but finds nothing left to wither.'); break; }
      for (const c of hit) c.biome = to;
      out(`${hit.length} hex${hit.length > 1 ? 'es' : ''} around ${hexLabel(w, cell.i)} turn to ${BIOMES[to].name.toLowerCase()}.`);
      for (const c of hit.filter((x) => x.settlement)) wallLoss(c);
      if (id === 'wasting') for (const c of hit.filter((x) => !x.settlement && x.people)) c.people = null;
      break;
    }
    case 'civilwar': {
      const sizes = g.states.filter((s) => s.fallen === null).map((s) => ({ s, members: ruledTowns(g, s) }));
      const big = sizes.filter((x) => x.members.length >= 4).sort((a, b) => b.members.length - a.members.length)[0];
      if (!big) { out('Unrest simmers, but no state is large enough to split.'); break; }
      const half = farHalf(g, big.s, big.members), folk = folkOf(g, half[0].settlement.people), split = decideSplit(g, big.s, half, null, rng);
      const st = splitState(g, big.s, half, `Free ${split ? split.leave.name : peopleName(g, big.s.people)}`);
      giveState(g, st, half, null);
      g.event.hex = half[0].i;
      out(`${big.s.name} splits! ${st.name} breaks away as an independent state.`);
      if (split) partWays(g, folk, st, null, split, 'civilwar', out);
      break;
    }
    case 'evil':
      wakeEvil(g, null, out, rng);
      break;
    case 'cataclysm':
      if (cell.settlement && wonderNear(g, cell.settlement.god, 'Drowned City', cell.i, 3)) { out(`The land shudders, but the Drowned City remembers the sea's hunger: ${cell.settlement.name} does not sink.`); break; }
      if (cell.settlement) razeSettlement(g, cell.i, `The sea swallows ${cell.settlement.name}`, out, true);
      if (cell.feature?.type === 'throne') { const t = cell.feature; const to = rng.pick(w.cells.filter((c) => isLand(c) && !c.feature && c !== cell)); if (to) to.feature = t; }
      Object.assign(cell, { water: 'ocean', biome: 'coast', relief: 'lowland', river: false, people: null, state: null, landmark: null, feature: null });
      out(`${hexLabel(w, cell.i)} sinks beneath the waves.`);
      break;
    case 'rusting': {
      const ruin = nearest('ruins');
      if (!ruin) { out('Iron rot creeps through the woods, but finds no ruin to feed on.'); break; }
      g.event.hex = ruin.i;
      for (const c of [ruin, ...neighbors(w, ruin.i).map((n) => w.cells[n])].filter((x) => WOODS.includes(x.biome))) c.biome = 'grassland';
      out(`The woods around the ruins at ${hexLabel(w, ruin.i)} rust to scrap.`);
      for (const c of w.cells.filter((x) => x.settlement && distance(w, x.i, ruin.i) <= 1)) wallLoss(c);
      break;
    }
    case 'longwinter': {
      const hit = new Set();
      for (const c of w.cells.filter((x) => x.settlement && COLD.includes(x.biome))) { wallLoss(c); if (c.settlement.god !== null) hit.add(c.settlement.god); }
      for (const q of hit) { g.players[q].favor--; out(`The farms of ${godName(g, q)}'s cold lands fail (−1 Divine Power).`); }
      if (!hit.size) out('The sun hides, but no god\'s people live in the far cold to suffer it.');
      break;
    }
    case 'stars': {
      if (!reveal(g, cell.i, 2, out, 'the falling stars')) out('Falling stars light up the land for a night.');
      const spot = emptyNear(2);
      if (spot) { spot.feature = { type: 'ruins', artifact: 'a Fallen Star', explored: false, known: true, star: true }; out(`A star falls at ${hexLabel(w, spot.i)}. Whoever settles there claims its relic.`); }
      break;
    }
    case 'bonetitan': case 'dragon': case 'treaty': {
      const at = id === 'treaty' ? w.cells.filter((c) => c.settlement?.god === null).sort((a, b) => distance(w, a.i, cell.i) - distance(w, b.i, cell.i))[0] : cell;
      if (id === 'treaty') { if (!at) { out('The giants find no free town to retake.'); break; } at.settlement.fort = 0; out(`Giants retake ${at.settlement.name}: its walls are thrown down.`); }
      if (id === 'dragon') for (const c of near(1)) wallLoss(c);
      const name = { bonetitan: 'Bone Titan', dragon: 'vengeful dragon', treaty: 'giant war band' }[id];
      const spot = !at.settlement && !at.feature && isLand(at) ? at : emptyNear(1, at);
      if (!spot) { out(`The ${name} finds no place to lair.`); break; }
      spot.feature = { type: 'monster', name, ...(id === 'bonetitan' ? { walks: true } : {}) };
      g.event.hex = spot.i;
      out(`A ${name} lairs at ${hexLabel(w, spot.i)}.${id === 'bonetitan' ? ' It walks 1 hex a round toward the nearest settlement until slain.' : ''}`);
      break;
    }
    case 'elffall': {
      const wd = w.cells.filter((c) => c.feature?.type === 'wonder').sort((a, b) => distance(w, a.i, cell.i) - distance(w, b.i, cell.i))[0];
      if (!wd) break;
      wd.feature.hidden = false;
      g.event.hex = wd.i;
      out(`The ward of the ${wd.feature.name} at ${hexLabel(w, wd.i)} fails.`);
      for (const c of w.cells.filter((x) => x.settlement && distance(w, x.i, wd.i) <= 1)) wallLoss(c);
      const spot = emptyNear(1, wd);
      if (spot) { spot.feature = { type: 'monster', name: 'monster horde' }; out(`A monster horde spills out at ${hexLabel(w, spot.i)}.`); }
      break;
    }
    case 'shaking': {
      const c = near(9).sort((a, b) => distance(w, a.i, cell.i) - distance(w, b.i, cell.i))[0];
      if (!c || spared(g, c, 'plague', out)) break;
      c.settlement.sick = true;
      g.event.hex = c.i;
      out(`The Shaking Plague grips ${c.settlement.name}: it loses a wall each round until a Life god holds a settlement within 3 hexes.`);
      break;
    }
    case 'mirrormages': {
      const mages = g.players.filter((p) => has(g, p.id, 'Arcana') || trait(g, p.id, 'spellwrights') || ownCells(g, p.id).some((c) => hasBuilding(c, 'school')));
      if (mages.length < 2) { out('The mirror-mages find no rival worth a war.'); break; }
      borderClash(g, out, rng, mages, 'The mirror-mages');
      break;
    }
    case 'knives': {
      const st = g.states.filter((x) => x.fallen === null).map((x) => ({ x, m: ruledTowns(g, x) })).filter((y) => y.m.length >= 2).sort((a, b) => b.m.length - a.m.length)[0];
      if (!st) { out('Knives are drawn in the dark, but no state is large enough to be torn.'); break; }
      const old = w.cells[st.x.capital], heir = st.m.filter((c) => c !== old).sort((a, b) => b.settlement.fort - a.settlement.fort)[0];
      for (const l of g.legends.filter((x) => x.alive && x.hex === old.i)) { l.alive = false; out(`The ${l.kind} ${l.name} is murdered in ${old.settlement.name}.`); }
      if (old.settlement) old.settlement.capital = false;
      heir.settlement.capital = true; st.x.capital = heir.i;
      g.event.hex = heir.i;
      out(`Half the council of ${st.x.name} is slain: its capital passes from ${old.settlement?.name || 'the old seat'} to ${heir.settlement.name}.`);
      break;
    }
    case 'skycity': case 'greatrift': {
      const c = cell.settlement ? cell : id === 'greatrift' ? near(1)[0] : null;
      if (c) razeSettlement(g, c.i, id === 'skycity' ? `A flying city crashes onto ${c.settlement.name}` : `The earth splits beneath ${c.settlement.name}`, out, true);
      const at = c || cell;
      if (!isLand(at)) break;
      g.event.hex = at.i;
      if (at.feature && at.feature.type !== 'ruins') break; // a wonder or throne outlasts the fall
      if (id === 'greatrift') { at.feature = { type: 'chasm' }; at.people = null; out(`A canyon opens at ${hexLabel(w, at.i)}.`); }
      else { at.feature = { type: 'ruins', artifact: 'the Sky-City\'s Keel', explored: false, known: true }; out(`The wreck of a flying city lies at ${hexLabel(w, at.i)}: whoever settles there claims its relic.`); }
      break;
    }
    case 'geniewar': case 'succession': case 'giantrank': {
      const giants = g.players.filter((p) => /giant|goliath/i.test(p.people?.race || ''));
      const who = id === 'geniewar' ? rng.shuffle(g.players).slice(0, 2) : giants;
      if (!who.length) { out('The giants stir, but no god\'s people are giants.'); break; }
      const until = g.round + (id === 'succession' ? 2 : 1);
      for (const p of who) {
        p.fury = Math.max(p.fury || 0, until);
        if (id === 'geniewar') p.exposed = Math.max(p.exposed || 0, until);
        out(`${godName(g, p.id)}'s people are swept up in it: +1 to attacks${id === 'geniewar' ? ' and −1 defense' : ''} until round ${until} ends.`);
        if (id === 'succession') for (const c of ownCells(g, p.id)) wallLoss(c);
      }
      break;
    }
    case 'hagflood':
      for (const c of near(2).filter((x) => x.relief === 'lowland' && coastal(w, x))) wallLoss(c);
      break;
    case 'bloodnight': {
      const l = g.legends.filter((x) => x.alive).sort((a, b) => distance(w, a.hex, cell.i) - distance(w, b.hex, cell.i))[0];
      if (!l) { out('The moon runs red, but no legend walks the world.'); break; }
      l.alive = false; devote(g, l.god, -1);
      g.event.hex = l.hex;
      out(`On the Blood Night, the ${l.kind} ${l.name} dies, and ${godName(g, l.god)}'s peoples despair (−1 Devotion).`);
      break;
    }
    case 'teeth':
      for (const c of near(3).filter((x) => coastal(w, x))) if (!has(g, c.settlement.god, 'Tempest') && !spared(g, c, 'storm', out)) wallLoss(c);
      break;
    case 'oldward': {
      const c = near(99).sort((a, b) => b.settlement.fort - a.settlement.fort)[0];
      if (!c || !c.settlement.fort || spared(g, c, 'event', out)) break;
      c.settlement.fort = Math.max(0, c.settlement.fort - 2);
      g.event.hex = c.i;
      out(`The old ward over ${c.settlement.name} fails (−2 walls).`);
      break;
    }
    case 'queen': {
      const broken = rng.shuffle((g.pacts || []).filter((x) => !allied(g, x.a, x.b))).slice(0, 2);
      g.pacts = (g.pacts || []).filter((x) => !broken.includes(x));
      for (const x of broken) out(`The pact between ${godName(g, x.a)} and ${godName(g, x.b)} breaks.`);
      if (!broken.length) out('A queen is murdered, but there are no pacts left to sour.');
      break;
    }
    case 'hunt':
      for (const c of near(3).filter((x) => ['grassland', 'savanna'].includes(x.biome))) wallLoss(c);
      break;
    case 'crash':
      for (const p of g.players.filter((q) => has(g, q.id, 'Commerce') || trait(g, q.id, 'merchants'))) { p.favor--; out(`${godName(g, p.id)} loses 1 Divine Power in the crash.`); }
      break;
    case 'blight':
      for (const a of g.artifacts.filter((x) => x.hex !== null && !x.lost)) a.dormant = true;
      out('Every artifact in the world falls dormant this round.');
      for (const l of g.legends.filter((x) => x.alive)) if (rng.die(6) === 1) { l.alive = false; out(`The ${l.kind} ${l.name} is unmade by the blight.`); }
      break;
    case 'godswalk': {
      g.godswalk = g.round;
      const p = rng.pick(g.players);
      if (rng.die(6) === 1) { p.favor -= 2; out(`${godName(g, p.id)} is wounded in mortal flesh (−2 Divine Power).`); }
      out('Every god has 1 fewer action this round.');
      break;
    }
    case 'deadfaith': {
      const ruin = nearest('ruins');
      const c = ruin && w.cells.filter((x) => x.settlement && x.settlement.god !== null && !x.settlement.cult && !x.settlement.capital && distance(w, x.i, ruin.i) <= 2)[0];
      if (!c) { out('A dead faith whispers in the ruins, but no town listens.'); break; }
      c.settlement.cult = { god: null, dead: true, name: 'the Forgotten Faith', round: g.round };
      g.event.hex = c.i;
      out(`A cult of the Forgotten Faith takes root in ${c.settlement.name}. Unless answered, the town breaks away in ${CULT_ROUNDS} rounds.`);
      break;
    }
    case 'ash': {
      const v = nearest('volcano');
      const c = v && w.cells.filter((x) => x.settlement).sort((a, b) => distance(w, a.i, v.i) - distance(w, b.i, v.i))[0];
      if (!c || spared(g, c, 'eruption', out)) break;
      g.event.hex = c.i;
      if (c.settlement.fort > 0) { c.settlement.fort--; out(`Black ash buries a wall of ${c.settlement.name}.`); }
      break;
    }
    case 'gates': {
      if (w.cells.some((c) => (c.cut ?? -1) >= g.round)) { for (const c of w.cells) c.cut = null; out('The gates open new ways: every cut road, trail and sea lane is open again.'); }
      if (unclaimed(g, 'Commerce')) { out('Gates flicker open, but Commerce is unclaimed and no trade flows.'); break; }
      const a = near(99).filter((x) => x.settlement.god !== null).sort((x, y) => distance(w, x.i, cell.i) - distance(w, y.i, cell.i))[0];
      const b = a && near(99).filter((x) => x.settlement.god !== null && x.settlement.god !== a.settlement.god).sort((x, y) => distance(w, y.i, a.i) - distance(w, x.i, a.i))[0];
      if (!b) { out('Gates flicker open, but lead nowhere.'); break; }
      for (const q of [a.settlement.god, b.settlement.god]) g.players[q].favor++;
      out(`Gates join ${a.settlement.name} and far ${b.settlement.name}: ${godName(g, a.settlement.god)} and ${godName(g, b.settlement.god)} each gain 1 Divine Power.`);
      break;
    }
    case 'tithe':
      for (const p of g.players) {
        if (ownCells(g, p.id).some((c) => hasBuilding(c, 'harbor'))) { p.favor--; out(`${godName(g, p.id)}'s harbors pay the sea its tithe (−1 Divine Power).`); continue; }
        for (const c of near(3).filter((x) => x.settlement.god === p.id && coastal(w, x))) wallLoss(c);
      }
      break;
    case 'breach': {
      applyEvent(g, 'rift', cell, out, rng);
      const r = g.event.hex;
      if (w.cells[r].feature?.type !== 'rift') break;
      for (const p of g.players.filter((q) => nearOwn(g, q.id, r, 2))) { p.favor--; out(`Things from beyond drain ${godName(g, p.id)} (−1 Divine Power).`); }
      break;
    }
    case 'plenty': {
      const spots = rng.shuffle(w.cells.filter((c) => isLand(c) && !c.settlement && !c.feature && distance(w, c.i, cell.i) <= 2)).slice(0, 2);
      for (const c of spots) { c.ore = true; out(`Star-ore falls at ${hexLabel(w, c.i)}: the first god to settle it gains 1 Divine Power.`); }
      break;
    }
    case 'oathmeet':
      for (const p of g.players.filter((q) => pactCount(g, q.id))) { devote(g, p.id, 1); out(`${godName(g, p.id)}'s pacts are renewed (+1 Devotion).`); }
      g.betrayers = [];
      out('Old betrayals are forgiven.');
      break;
  }
}

// ---------- Flow ----------

export const nextPhase = playing((g) => {
  if (g.phase === 'event') g.phase = 'diplomacy';
  else if (g.phase === 'diplomacy') { g.phase = 'planning'; g.planIndex = 0; g.orders = {}; }
  else if (g.phase === 'planning') {
    g.planIndex++;
    if (g.planIndex >= g.players.length) { g.phase = 'execution'; g.clashes = findClashes(g); }
  } else if (g.phase === 'execution') { resolveRound(g); g.phase = 'results'; }
  else if (g.phase === 'results') {
    const win = checkVictory(g);
    if (win || (g.rounds && g.round >= g.rounds)) { g.stage = 'end'; g.winner = win; log(g, win ? win.text : 'The Age of Gods ends.', 'end'); return; }
    g.round++;
    g.phase = 'event';
    rollEvent(g);
  }
});

// Divine Power, with every source broken out so the scoreboard and export can show where it comes from.
export function scores(g) {
  const w = g.world;
  const land = w.cells.filter(isLand).length;
  const noTrade = unclaimed(g, 'Commerce');
  // One pass over the map, bucketed by god: the per-god filters below made big games slow.
  const peopleGod = new Map(w.peoples.map((x) => [x.id, x.god]));
  const by = g.players.map(() => ({ mine: [], territory: 0, marks: [], followers: 0 }));
  const shared = new Map(); // state id -> gods with towns in it
  for (const c of w.cells) {
    const sg = c.settlement?.god;
    if (by[sg]) by[sg].mine.push(c);
    if (by[sg] && c.settlement.state !== null) { const st = c.settlement.state; if (!shared.has(st)) shared.set(st, new Set()); shared.get(st).add(sg); }
    if (c.state !== null && by[g.states[c.state].god]) by[g.states[c.state].god].territory++;
    if (by[c.landmark?.god]) by[c.landmark.god].marks.push(c);
    const pg = c.people ? peopleGod.get(c.people) : undefined;
    if (by[sg]) by[sg].followers++;
    if (by[pg] && pg !== sg) by[pg].followers++;
  }
  return g.players.map((p) => {
    const pid = p.id;
    const { mine, territory, followers } = by[pid];
    const settlements = mine.length;
    const states = g.states.filter((s) => s.god === pid && s.fallen === null);
    const realms = new Set(states.map((s) => s.from ?? s.id)).size; // the halves of a split state count as one
    const arts = g.artifacts.filter((a) => a.god === pid && a.hex !== null && !a.lost);
    const artifacts = arts.length;
    const landmarks = by[pid].marks.length;
    const held = wonders(g).filter((c) => wonderHolder(g, c) === pid).length;
    const patronage = powers(g).filter((c) => c.feature.patron === pid).length * POWER_FAVOR.power + powers(g, 'primordial').filter((c) => c.feature.patron === pid).length
      + (patronNear(g, pid, 'ancestors') ? g.legends.filter((l) => l.god === pid && !l.alive).length : 0);
    const gold = wonders(g, 'City of Gold').filter((c) => wonderHolder(g, c) === pid).length * 2;
    const legendPower = g.legends.filter((l) => l.god === pid).reduce((t, l) => t + (l.alive || !unclaimed(g, 'Grave') ? POWER.legend : POWER.deadLegend), 0);
    const legends = g.legends.filter((l) => l.god === pid).length;
    const blessed = g.legends.filter((l) => l.god === pid && !l.alive && wonderNear(g, pid, 'Fields of the Blessed', l.hex, 3)).length
      + g.legends.filter((l) => l.god === pid && !l.alive && mine.some((c) => hasBuilding(c, 'barrow') && distance(w, c.i, l.hex) <= 2)).length;
    const halls = mine.filter((c) => hasBuilding(c, 'market')).length * (1 + (pactCount(g, pid) ? 1 : 0));
    const navel = states.filter((st) => wonderNear(g, pid, 'Navel of the World', st.capital, 3)).length * 2;
    const evils = g.evilsDefeated.filter((e) => e.god === pid).length;
    const thrones = Math.max(0, p.domains.length - 2);
    const pacts = pactCount(g, pid);
    const landmarkValue = unclaimed(g, 'Spirit') ? 0 : POWER.landmark + (trait(g, pid, 'ancestral') ? 1 : 0);
    const marks = by[pid].marks.reduce((t, c) => t + landmarkValue + (c.landmark.tomb && artNear(g, pid, 'urn', c.i, 3) ? 1 : 0) + (wonderNear(g, pid, 'Ring of Standing Stones', c.i, 3) ? 1 : 0) + (patronNear(g, pid, 'mound', c.i, 3) ? 1 : 0), 0);
    const high = mine.filter((c) => c.relief !== 'lowland').length;
    const stateValue = POWER.state + (has(g, pid, 'Order') ? 4 : 0) + (trait(g, pid, 'lawbound') ? 2 : 0) + (hasArt(g, pid, 'lawcode') ? 1 : 0);
    const markets = noTrade ? 0 : mine.filter((c) => c.settlement.market).reduce((s, c) => s + Math.min(2, 1 + w.cells.filter((x) => x.settlement && x.i !== c.i && distance(w, x.i, c.i) <= 2).length), 0);
    const leagues = [...shared.values()].filter((gods) => gods.size > 1 && gods.has(pid)).length;
    const trade = noTrade ? 0 : pacts * (1 + (trait(g, pid, 'merchants') ? 1 : 0))
      + liveArts(g, pid).filter((a) => a.effect === 'scales').reduce((t, a) => t + Math.min(3, routesAt(w, a.hex)), 0);
    const ley = has(g, pid, 'Arcana') || trait(g, pid, 'spellwrights') || hasArt(g, pid, 'orb') ? mine.filter((c) => c.ley).length : 0;
    const mythic = w.peoples.filter((x) => x.god === pid).map((x) => x.id);
    const domain = (has(g, pid, 'Commerce') ? Math.floor(mine.filter((c) => c.river || coastal(w, c)).length / 6) : 0)
      + (has(g, pid, 'Spirit') && !unclaimed(g, 'Spirit') ? Math.floor(landmarks / 2) : 0)
      + (has(g, pid, 'Twilight') ? mine.filter((c) => onBorder(g, pid, c)).length : 0)
      + (has(g, pid, 'Nature') ? Math.floor(w.cells.filter((c) => FOREST.includes(c.biome) && mythic.includes(c.people)).length / 7) : 0)
      + (has(g, pid, 'Infernal') ? mine.filter((c) => c.biome === 'volcanic' || w.cells.some((x) => ['volcano', 'chasm', 'rift'].includes(x.feature?.type) && distance(w, x.i, c.i) <= 2)).length : 0)
      + (has(g, pid, 'Astral') ? mine.filter((c) => c.feature?.star).length * 4 : 0)
      + (has(g, pid, 'Tempest') ? Math.floor(mine.filter((c) => coastal(w, c)).length / 3) : 0)
      + (has(g, pid, 'Earth') ? Math.floor(high / 3) : 0)
      + (has(g, pid, 'Chaos') ? Math.floor(new Set(mine.map((c) => c.biome)).size / 2) : 0) 
      + (has(g, pid, 'Darkness') ? 2 * (p.tally?.taken || 0) : 0) + (has(g, pid, 'Trickery') ? 3 * (p.tally?.stolen || 0) : 0)
      + (has(g, pid, 'War') ? Math.floor((p.tally?.conquered || 0) / 2) : 0)
      + (has(g, pid, 'Grave') ? 2 * w.cells.filter((c) => c.landmark?.tomb && c.landmark.god === pid).length : 0)
      + (has(g, pid, 'Flame') ? Math.floor((p.tally?.burned || 0) / 3) : 0)
      + (has(g, pid, 'Frost') ? Math.floor(mine.filter((c) => COLD.includes(c.biome)).length / 3) : 0)
      + (trait(g, pid, 'devout') ? Math.floor(settlements / 4) : 0) + ley;
    const faith = Math.floor(followers / (POWER.faithPer - (trait(g, pid, 'devoted') ? 1 : 0))) + mine.filter((c) => hasBuilding(c, 'temple')).length;
    const ambition = Object.values(p.ambitions || {}).reduce((s, n) => s + n, 0) * AMBITION_POWER;
    const kin = g.players.filter((q) => q.parents?.includes(pid));
    const children = kin.reduce((t, q, k) => t + (q.child ? PANTHEON.child : PANTHEON.grown) + (k ? PANTHEON.kin : 0), 0);
    const bonus = { trade: trade + markets + halls + leagues, domain, faith, favor: p.favor || 0, ambition, children };
    // shortcut: draft point values from PD section 2 and first-guess bonuses; balance after playtests.
    const artPower = has(g, pid, 'Draconic') ? artifacts * POWER.artifact : Math.min(artifacts, ART_FULL) * POWER.artifact + Math.max(0, artifacts - ART_FULL);
    const relics = liveArts(g, pid).reduce((t, a) => t + (a.cursed ? 2 : 1) * ((a.type === 'jewel' ? 1 : 0) + (a.type === 'regalia' && w.cells[a.hex].settlement.capital ? 1 : 0)), 0);
    const power = settlements * POWER.settlement + realms * stateValue + artPower + relics + arts.filter((a) => a.effect === 'crown' && !a.dormant).length + marks
      + held * POWER.wonder + gold + patronage + legendPower + blessed + navel + evils * POWER.evil + bonus.trade + bonus.domain + bonus.faith + bonus.favor + ambition + children;
    return { id: pid, settlements, states: realms, territory, share: territory / land, artifacts, landmarks, wonders: held, legends, evils, thrones, followers, ...bonus, power };
  });
}

// The table ends an endless age by hand: the god with the most Divine Power wins.
export function endAge(g) {
  g.ended = true;
  g.stage = 'end';
  g.winner = checkVictory(g);
  log(g, g.winner.text, 'end');
}

// Most Divine Power first; a tie goes to more settlements, then thrones, then Ambition steps, never to seat order.
const TIEBREAKS = [['settlements', 'settlements'], ['thrones', 'thrones'], ['ambition', 'Ambition steps']];
export const rank = (a, b) => b.power - a.power || TIEBREAKS.reduce((d, [k]) => d || b[k] - a[k], 0);

// ---------- Prayers ----------

// What a god's peoples pray for next round, or null with no settlement. Built at the end of a round, answered by the next one's orders.
export function prayerFor(g, pid, rng) {
  const w = g.world;
  const own = ownCells(g, pid);
  if (!own.length) return null;
  const town = (c) => c.settlement.name;
  const asks = [];
  const lost = g.players[pid].lostWar;
  if (lost?.round === g.round && !hasPact(g, pid, lost.foe)) asks.push({ kind: 'peace', foe: lost.foe, text: `peace with ${godName(g, lost.foe)}` });
  const wrong = (g.grudges || []).find((x) => x.on === pid && x.by !== pid && x.round === g.round && ownCells(g, x.by).length);
  if (wrong) asks.push({ kind: 'vengeance', foe: wrong.by, text: `vengeance on ${godName(g, wrong.by)}` });
  const threat = own.find((c) => w.cells.some((x) => distance(w, x.i, c.i) <= 2 && ((x.settlement && x.settlement.god !== pid && x.settlement.god !== null) || isBeast(x))));
  if (threat) asks.push({ kind: 'walls', hex: threat.i, text: `walls for ${town(threat)}` });
  const beast = w.cells.find((x) => isBeast(x) && own.some((c) => distance(w, x.i, c.i) <= 3));
  if (beast) asks.push({ kind: 'deliverance', hex: beast.i, text: `deliverance from the ${beast.feature.name || beast.feature.type} at ${hexLabel(w, beast.i)}` });
  if (!own.some((c) => hasBuilding(c, 'temple')) && w.cells.some((x) => x.settlement && x.settlement.god !== pid && x.settlement.god !== null && hasBuilding(x, 'temple') && own.some((c) => distance(w, x.i, c.i) <= 3)))
    asks.push({ kind: 'temple', text: 'a temple of their own' });
  const crowded = own.find((c) => !neighbors(w, c.i).some((n) => isLand(w.cells[n]) && !w.cells[n].settlement && !w.cells[n].feature));
  if (crowded) asks.push({ kind: 'home', hex: crowded.i, text: `a new home near ${town(crowded)}` });
  const cult = own.find((c) => c.settlement.cult);
  if (cult) asks.push({ kind: 'cleanse', hex: cult.i, text: `the cleansing of ${town(cult)}` });
  const river = own.find((c) => c.river);
  if (river) asks.push({ kind: 'bridge', hex: river.i, text: `a bridge at ${town(river)}` });
  const dry = own.find((c) => c.biome === 'desert');
  if (dry) asks.push({ kind: 'rain', hex: dry.i, text: `rain for ${town(dry)}` });
  if (own.length >= 3 && !g.states.some((st) => st.god === pid && st.fallen === null)) asks.push({ kind: 'king', text: 'a king' });
  const border = own.map((c) => ({ c, x: w.cells.find((x) => x.settlement && x.settlement.god !== null && x.settlement.god !== pid && !hasPact(g, pid, x.settlement.god) && distance(w, x.i, c.i) <= 2) })).find((y) => y.x);
  if (border) asks.push({ kind: 'truce', hex: border.c.i, foe: border.x.settlement.god, text: `a truce with ${godName(g, border.x.settlement.god)}` });
  const fallen = g.legends.find((l) => l.god === pid && !l.alive && !w.cells.some((x) => x.landmark && distance(w, x.i, l.hex) <= 2));
  if (fallen) asks.push({ kind: 'dead', hex: fallen.hex, text: `a resting place for ${fallen.name}` });
  if (g.event?.round === g.round && own.some((c) => distance(w, c.i, g.event.hex) <= 2)) asks.push({ kind: 'harvest', hex: g.event.hex, text: 'a harvest after the troubles' });
  const dark = w.cells.find((x) => x.settlement && x.settlement.god !== pid && isDark(g, x.settlement.god) && own.some((c) => distance(w, x.i, c.i) <= 3));
  if (dark) asks.push({ kind: 'light', hex: dark.i, text: `light against ${town(dark)}` });
  const ask = asks.length ? rng.pick(asks) : { kind: 'sign', text: 'a sign of their god' };
  return { ...ask, round: g.round + 1 };
}

// Does this order answer the prayer?
export function answers(g, pid, pr, o) {
  if (!pr) return false;
  const c = g.world.cells[o.hex];
  const attack = o.type === 'attack' || o.type === 'warhost';
  switch (pr.kind) {
    case 'walls': return o.type === 'fortify' && o.hex === pr.hex;
    case 'vengeance': return attack && c.settlement?.god === pr.foe;
    case 'deliverance': return attack && o.hex === pr.hex;
    case 'temple': return o.type === 'inspire' && o.detail === 'temple';
    case 'home': return o.type === 'settle' && distance(g.world, o.hex, pr.hex) <= 3;
    case 'sign': return o.type === 'landmark' || o.type === 'legend';
    case 'cleanse': return o.type === 'cult' && o.hex === pr.hex;
    case 'bridge': return o.type === 'landmark' && distance(g.world, o.hex, pr.hex) <= 1;
    case 'rain': return (o.type === 'fortify' && o.hex === pr.hex) || (o.type === 'shape' && distance(g.world, o.hex, pr.hex) <= 2);
    case 'king': return o.type === 'state';
    case 'truce': return o.type === 'fortify' && o.hex === pr.hex;
    case 'dead': return (o.type === 'landmark' || o.type === 'inter') && distance(g.world, o.hex, pr.hex) <= 2;
    case 'harvest': return o.type === 'fortify' && distance(g.world, o.hex, pr.hex) <= 2;
    case 'light': return (attack && o.hex === pr.hex) || (o.type === 'landmark' && distance(g.world, o.hex, pr.hex) <= 3);
    default: return false;
  }
}

function answerPrayers(g, out) {
  for (const p of g.players) {
    const pr = p.prayer;
    if (!pr || pr.round !== g.round) continue;
    const ok = (['peace', 'truce'].includes(pr.kind) && hasPact(g, p.id, pr.foe)) || ordersFor(g, p.id).some((o) => answers(g, p.id, pr, o));
    if (ok) { p.favor += PRAYER.power; devote(g, p.id, PRAYER.devotion); out(`${godName(g, p.id)} answers its peoples' prayer for ${pr.text} (+${PRAYER.power} Divine Power, +${PRAYER.devotion} Devotion).`, 'mortal'); }
    else { devote(g, p.id, PRAYER.ignored); out(`${godName(g, p.id)}'s peoples prayed for ${pr.text} and heard nothing (−${-PRAYER.ignored} Devotion).`, 'mortal'); }
    p.prayer = null;
  }
}

// Early wins. A god that meets a path at the end of a round claims it for all to see; if it still meets it at the end
// of the next round, it wins. The table (and every AI god) has that round to stop it.
export function claimPaths(g, s = scores(g)) {
  const w = g.world;
  const towns = w.cells.filter((c) => c.settlement).length;
  const land = w.cells.filter(isLand).length;
  const dominion = standing(g).filter((pan) => g.round - pan.founded >= PANTHEON.stand && fullGods(g).some((p) => !pan.members.includes(p.id))
    && pan.members.reduce((t, m) => t + s[m].settlements, 0) >= towns * dominionShare(g, pan)).map((pan) => ({ id: pan.members[0], path: 'dominion', pantheon: pan.id }));
  return dominion.concat(s.filter((x) => !g.players[x.id].child).flatMap((x) => {
    const paths = [];
    if ((x.settlements >= HEGEMONY.min && x.settlements >= towns * hegemonyShare(g)) || x.share >= HEGEMONY.land) paths.push('hegemony');
    if (g.round >= CONCORD.quiet && x.states >= CONCORD.states && pactCount(g, x.id) >= concordPacts(g)
      && fullGods(g).some((q) => hasPact(g, x.id, q.id) && !allied(g, x.id, q.id))
      && !(g.grudges || []).some((r) => r.on === x.id && r.by !== x.id && r.round > g.round - CONCORD.quiet)) paths.push('concord');
    if (x.followers >= land * FAITH.land && w.cells.filter((c) => c.settlement?.god === x.id && hasBuilding(c, 'temple')).length >= FAITH.temples && devotion(g, x.id) >= DEVOTION.fervent) paths.push('faith');
    if (x.wonders >= WONDERS_WIN) paths.push('wonders');
    const patron = powers(g).filter((c) => c.feature.patron === x.id);
    if (patron.filter((c) => c.feature.parent !== x.id).length >= POWER_FAVOR.apotheosis || patron.some((c) => c.feature.raised === x.id)) paths.push('apotheosis');
    if (!g.rounds && x.power >= ENDLESS_TARGET) paths.push('legend');
    return paths.map((path) => ({ id: x.id, path }));
  }));
}

function stakeClaims(g, out) {
  const old = g.claims || [];
  const same = (o, c) => o.path === c.path && (c.pantheon === undefined ? o.id === c.id : o.pantheon === c.pantheon);
  g.claims = claimPaths(g).map((c) => old.find((o) => same(o, c)) || { ...c, round: g.round });
  for (const c of g.claims) {
    const v = VICTORIES[c.path];
    if (c.round === g.round) out(`${claimant(g, c)} claims ${v.name}: ${v.claim}. If it still holds at the end of next round, ${claimant(g, c)} wins.`, 'claim');
    else out(`${claimant(g, c)} has held ${v.name} for a full round!`, 'claim');
  }
  for (const o of old.filter((o) => !g.claims.some((c) => same(o, c)))) out(`${claimant(g, o)}'s claim to ${VICTORIES[o.path].name} is broken.`, 'claim');
}

export function checkVictory(g) {
  const s = scores(g);
  if (!g.ended) {
    const held = (g.claims || []).filter((c) => c.round < g.round).map((c) => ({ ...c, ...s[c.id] })).sort(rank)[0];
    if (held?.path === 'dominion') {
      const ids = g.pantheons[held.pantheon].members;
      return { id: ids[0], ids: [...ids], path: held.path, text: `${claimant(g, held)} ${VICTORIES.dominion.win}: ${listed(ids.map((i) => godName(g, i)))}.` };
    }
    if (held) return { id: held.id, path: held.path, text: `${godName(g, held.id)} ${VICTORIES[held.path].win}` };
  }
  const field = s.filter((x) => !g.players[x.id].child);
  const [best, next] = field.slice().sort(rank);
  if (!g.ended && (!g.rounds || g.round < g.rounds)) return null;
  if (next && !rank(best, next)) {
    const tied = field.filter((x) => !rank(best, x)).map((x) => godName(g, x.id));
    return { id: null, path: 'tie', text: `${tied.join(' and ')} end the Age of Gods tied on Divine Power (${best.power}), settlements, thrones and Ambitions: they share the age.` };
  }
  const by = next?.power === best.power ? `, tied on Divine Power but ahead on ${TIEBREAKS.find(([k]) => best[k] !== next[k])[1]}` : '';
  return { id: best.id, path: 'divine power', text: `${godName(g, best.id)} ends the Age of Gods with the most Divine Power (${best.power}${by}).` };
}
