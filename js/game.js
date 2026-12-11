// Game rules: setup, orders, simultaneous resolution, events and scoring. No DOM here.
import { makeRng, hashString } from './rng.js';
import { DOMAINS, NATURAL_DOMAINS, GOD_COLORS, BIOMES, RELIEF, ACTIONS, LEGEND_KINDS, EVENTS, EVENT_DECKS } from './data.js';
import { generateWorld, neighbors, distance, isLand, hexLabel } from './world.js';

export const MAX_ACTIONS = 3;
export const MAX_HEXES = 3;
export const YEARS_PER_ROUND = 50;

const rngOf = (g) => makeRng(g.rng); // callers write back g.rng = rng.state() so saves resume the same dice

// ais: number of AI gods added after the human players (solo mode, PD section 8).
export function newGame({ names, ais = 0, rounds = 8, diplomacyMin = 5, planningMin = 3, skipTimers = false, seed }) {
  if (names.length + ais < 1 || names.length + ais > 6) throw new Error('Godstein needs 1 to 6 gods.');
  names = [...names, ...Array(ais).fill('AI')];
  const g = {
    version: 1, rng: hashString(seed || String(Date.now())), stage: 'draft', draftIndex: 0,
    rounds, diplomacyMin, planningMin, skipTimers, solo: ais > 0, pacts: [], grudges: [], round: 0, phase: null, event: null,
    players: names.map((name, id) => ({ id, name, color: GOD_COLORS[id], letter: (name.trim()[0] || String(id + 1)).toUpperCase(),
      hand: [], domains: [], godName: '', alignment: '', followers: '', artifact: '', strong: '', weak: '', lore: '',
      chosen: null, secrets: [], ai: id >= names.length - ais })),
    unclaimed: [], world: null, mapSeeds: [], orders: {}, planIndex: 0, clashes: [], log: [], artifacts: [], states: [], legends: [], evilsDefeated: [],
  };
  const rng = rngOf(g);
  const deck = rng.shuffle(DOMAINS);
  for (const p of g.players) p.hand = deck.splice(0, 3);
  g.mapSeeds = [1, 2, 3].map(() => `${rng.int(1e6)}`);
  g.rng = rng.state();
  return g;
}

export function finishDraft(g) {
  const held = new Set(g.players.flatMap((p) => p.domains));
  g.unclaimed = DOMAINS.filter((d) => !held.has(d));
  if (g.unclaimed.includes('Time')) {
    const rng = rngOf(g);
    g.rounds = 7 + rng.die(3);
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
  for (const p of g.players) addArtifact(g, { name: p.artifact || `${p.godName}'s relic`, god: p.id, hex: null, origin: 'Starting artifact', round: 0 });
  log(g, `The world of seed "${seed}" is chosen. Humans stir in the north and the south.`, 'world');
}

export const era = (g, round = g.round) => (round <= Math.ceil(g.rounds / 3) ? 'early' : round <= Math.ceil((2 * g.rounds) / 3) ? 'middle' : 'late');
export const years = (round) => `${(round - 1) * YEARS_PER_ROUND}–${round * YEARS_PER_ROUND}`;
export const godName = (g, id) => (id === null || id === undefined ? 'no god' : g.players[id].godName || g.players[id].name);
const unclaimed = (g, d) => g.unclaimed.includes(d);

function log(g, text, kind = 'note') {
  g.log.push({ round: g.round, text, kind });
}

function addArtifact(g, a) {
  g.artifacts.push({ id: g.artifacts.length, ...a });
}

// ---------- Orders ----------

export function actionCost(g, pid, type, hex) {
  const p = g.players[pid];
  const cell = g.world.cells[hex];
  let cost = 1;
  if (type === 'settle') {
    if (cell.biome === 'jungle' || (cell.biome === 'desert' && !cell.river)) cost++;
    if (unclaimed(g, 'Chaos')) cost++;
  }
  if (type === 'spawn' && unclaimed(g, 'Life')) cost++;
  if (type === 'artifact') cost = 2 + (unclaimed(g, 'Forge') ? 1 : 0) - (p.domains.some((d) => d === 'Forge' || d === 'Arcana') ? 1 : 0);
  if (type === 'attack' && unclaimed(g, 'War')) cost++;
  if (type === 'legend') cost = 2;
  return cost;
}

export function ordersFor(g, pid) {
  return g.orders[pid] || (g.orders[pid] = []);
}

export function budget(g, pid) {
  const orders = ordersFor(g, pid);
  return { actions: orders.reduce((s, o) => s + o.cost, 0), hexes: new Set(orders.map((o) => o.hex)).size };
}

// Returns an error message, or null when the order is allowed.
export function checkOrder(g, pid, type, hex) {
  const cell = g.world.cells[hex];
  if (!ACTIONS[type]) return 'Unknown action.';
  const cost = actionCost(g, pid, type, hex);
  const b = budget(g, pid);
  if (b.actions + cost > MAX_ACTIONS) return `That costs ${cost} action${cost > 1 ? 's' : ''}; you have ${MAX_ACTIONS - b.actions} left.`;
  if (b.hexes >= MAX_HEXES && !ordersFor(g, pid).some((o) => o.hex === hex)) return `You already act in ${MAX_HEXES} hexes.`;
  const s = cell.settlement;
  const own = s && s.god === pid;
  const evil = cell.feature?.type === 'evil' && cell.feature.awake;
  switch (type) {
    case 'settle': case 'spawn':
      if (!isLand(cell)) return 'Pick a land hex.';
      if (s) return 'There is already a settlement here.';
      if (cell.relief === 'mountains' && type === 'settle') return 'Mountains block settling (shape the terrain first).';
      break;
    case 'fortify': case 'artifact': case 'state':
      if (!own) return 'Pick one of your own settlements.';
      if (type === 'state' && s.state !== null) return 'This settlement already belongs to a state.';
      break;
    case 'attack':
      if (!(s && !own) && cell.feature?.type !== 'monster' && !evil) return 'Attack another god\'s or an independent settlement, a monster lair or an awakened evil.';
      break;
    case 'shape':
      if (!isLand(cell)) return 'Pick a land hex.';
      break;
    case 'legend':
      if (!own && !(cell.people && g.world.peoples.find((x) => x.id === cell.people)?.god === pid)) return 'A legend rises only where your people live.';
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

// Hexes targeted by more than one god this round.
export function findClashes(g) {
  const byHex = new Map();
  for (const [pid, orders] of Object.entries(g.orders)) {
    for (const o of orders) {
      if (!byHex.has(o.hex)) byHex.set(o.hex, new Set());
      byHex.get(o.hex).add(+pid);
    }
  }
  return [...byHex].filter(([, s]) => s.size > 1).map(([hex, s]) => ({ hex, players: [...s], winner: undefined }));
}

export function rollOff(g, clash) {
  const rng = rngOf(g);
  let rolls, best;
  do {
    rolls = clash.players.map((p) => ({ p, roll: rng.die(6) }));
    best = Math.max(...rolls.map((r) => r.roll));
  } while (rolls.filter((r) => r.roll === best).length > 1);
  g.rng = rng.state();
  clash.winner = rolls.find((r) => r.roll === best).p;
  clash.rolls = rolls;
  return clash;
}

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
}

// ---------- Resolution ----------

const ORDER_SEQUENCE = ['spawn', 'settle', 'fortify', 'shape', 'landmark', 'artifact', 'state', 'legend', 'attack', 'custom'];

export function resolveRound(g) {
  const rng = rngOf(g);
  const w = g.world;
  const results = [];
  const out = (text, kind = 'action') => { results.push(text); log(g, text, kind); };
  const clashAt = new Map(g.clashes.map((c) => [c.hex, c]));
  for (const c of g.clashes) {
    const how = c.winner === 'all' ? 'agreed that every order stands' : c.rolls ? `rolled off; ${godName(g, c.winner)} won` : `agreed ${godName(g, c.winner)} prevails`;
    out(`Clash at ${hexLabel(w, c.hex)} between ${c.players.map((p) => godName(g, p)).join(', ')}: ${how}.`, 'clash');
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
    if (o.type === 'attack') {
      const k = `${o.pid}:${o.hex}`;
      attacks.set(k, { ...o, strength: (attacks.get(k)?.strength || 0) + 1 });
      continue;
    }
    // A target can change mid-resolution (e.g. two orders on one hex); recheck the basics.
    const cell = w.cells[o.hex];
    const name = godName(g, o.pid);
    const p = g.players[o.pid];
    const s = cell.settlement;
    if (['fortify', 'artifact', 'state'].includes(o.type) && (!s || s.god !== o.pid)) { out(`${name}'s ${o.type} at ${hexLabel(w, o.hex)} has nothing to act on.`); continue; }
    if (['settle', 'spawn'].includes(o.type) && (s || !isLand(cell))) { out(`${name}'s ${o.type} at ${hexLabel(w, o.hex)} fails: the hex is taken.`); continue; }
    switch (o.type) {
      case 'spawn': {
        const people = { id: `people-${w.peoples.length}`, name: o.detail || p.followers || `Children of ${name}`, race: o.detail || p.followers, god: o.pid, origin: o.hex, round: g.round };
        w.peoples.push(people);
        cell.people = people.id;
        if (p.chosen === null) p.chosen = people.id;
        out(`${name} spawns the ${people.name} at ${hexLabel(w, o.hex)}.`);
        break;
      }
      case 'settle': {
        const people = p.chosen || cell.people || (cell.r < w.h / 2 ? 'humans-north' : 'humans-south');
        const sName = o.detail || placeName(rng);
        cell.settlement = { name: sName, god: o.pid, people, fort: 0, state: null, capital: false, founded: g.round };
        cell.people = people;
        out(`${name} founds ${sName} at ${hexLabel(w, o.hex)} (${BIOMES[cell.biome].name.toLowerCase()}).`);
        const start = g.artifacts.find((a) => a.god === o.pid && a.hex === null && a.origin === 'Starting artifact');
        if (start) { start.hex = o.hex; out(`${start.name} is enshrined in ${sName}.`); }
        joinNearbyState(g, o.hex, o.pid);
        discover(g, o.hex, o.pid, out, rng);
        break;
      }
      case 'fortify':
        s.fort++;
        out(`${name} fortifies ${s.name} (defense ${defense(g, o.hex)}).`);
        break;
      case 'shape': {
        const to = o.detail;
        if (RELIEF[to]) cell.relief = to;
        else if (BIOMES[to] && !BIOMES[to].water) cell.biome = to;
        else { out(`${name} reshapes ${hexLabel(w, o.hex)}: ${o.detail || 'the land changes'}.`); break; }
        out(`${name} shapes ${hexLabel(w, o.hex)} into ${(RELIEF[to] || BIOMES[to]).name.toLowerCase()}.`);
        break;
      }
      case 'landmark':
        cell.landmark = { name: o.detail || `${name}'s Mark`, god: o.pid, round: g.round };
        out(`${name} raises ${cell.landmark.name} at ${hexLabel(w, o.hex)}.`);
        break;
      case 'artifact':
        addArtifact(g, { name: o.detail || `Relic of ${name}`, god: o.pid, hex: o.hex, origin: `Made by ${name} in ${s.name}`, round: g.round });
        out(`${name} forges ${o.detail || `Relic of ${name}`} in ${s.name}.`);
        break;
      case 'state':
        foundState(g, o.hex, o.pid, o.detail, out);
        break;
      case 'legend': {
        const [kind, ...rest] = o.detail.split(':');
        const k = LEGEND_KINDS.includes(kind.trim().toLowerCase()) ? kind.trim().toLowerCase() : rng.pick(LEGEND_KINDS);
        const lname = (rest.join(':') || (LEGEND_KINDS.includes(kind.trim().toLowerCase()) ? '' : kind)).trim() || `a nameless ${k}`;
        g.legends.push({ name: lname, kind: k, god: o.pid, hex: o.hex, born: g.round, dies: g.round + 3, alive: true });
        out(`A ${k}, ${lname}, rises among ${name}'s people at ${hexLabel(w, o.hex)}.`, 'legend');
        break;
      }
      case 'custom':
        out(`${name} at ${hexLabel(w, o.hex)}: "${o.detail || 'a mysterious act'}". The table decides what it does.`, 'custom');
        break;
    }
  }

  for (const a of attacks.values()) resolveAttack(g, a, out, rng);
  endOfRound(g, out, rng);
  g.rng = rng.state();
  g.orders = {};
  g.clashes = [];
  g.lastResults = results;
  return results;
}

const peopleName = (g, id) => g.world.peoples.find((p) => p.id === id)?.name || 'Unknown people';
const SYL = [['Ar', 'Bel', 'Cor', 'Dun', 'El', 'Fen', 'Gal', 'Har', 'Ist', 'Kar', 'Lor', 'Mor', 'Nar', 'Os', 'Pel', 'Quel', 'Ros', 'Sar', 'Tor', 'Ul', 'Val', 'Wyn', 'Yr', 'Zan'],
  ['a', 'e', 'i', 'o', 'u', 'ae', 'ia', 'or', 'en', 'an'], ['dor', 'heim', 'mere', 'gard', 'hold', 'ford', 'vale', 'rith', 'mar', 'stead', 'thal', 'wick']];
const placeName = (rng) => SYL.map((s) => rng.pick(s)).join('');

export function defense(g, hex) {
  const c = g.world.cells[hex];
  return BIOMES[c.biome].defense + RELIEF[c.relief].defense + (c.settlement?.fort || 0) + (c.river ? 1 : 0);
}

function resolveAttack(g, a, out, rng) {
  const w = g.world;
  const cell = w.cells[a.hex];
  const name = godName(g, a.pid);
  const war = unclaimed(g, 'War') ? ' (War is unclaimed: each attack took 2 actions)' : '';
  const near = neighbors(w, a.hex).some((n) => w.cells[n].settlement?.god === a.pid) ? 1 : 0;
  const atk = rng.die(6) + a.strength + near;
  const evil = cell.feature?.type === 'evil' && cell.feature.awake ? cell.feature : null;
  if (evil) {
    const def = rng.die(6) + 3 + evil.threat;
    if (atk > def) {
      evil.awake = false; evil.sealed = true;
      g.evilsDefeated.push({ name: evil.name, god: a.pid, round: g.round });
      out(`${name} strikes ${evil.name} (${atk} vs ${def}) and seals it away again!${war}`, 'evil');
    } else out(`${name} attacks ${evil.name} (${atk} vs ${def}) and is thrown back.${war}`, 'evil');
    return;
  }
  if (cell.feature?.type === 'monster') {
    const def = rng.die(6) + 2;
    if (atk > def) { out(`${name} drives the ${cell.feature.name} from ${hexLabel(w, a.hex)} (${atk} vs ${def}).${war}`); cell.feature = null; }
    else out(`${name}'s armies fail against the ${cell.feature.name} (${atk} vs ${def}).${war}`);
    return;
  }
  const s = cell.settlement;
  if (!s || s.god === a.pid) { out(`${name}'s armies find nothing to fight at ${hexLabel(w, a.hex)}.`); return; }
  const def = rng.die(6) + defense(g, a.hex);
  const target = s.god === null ? 'independent' : godName(g, s.god) + '\'s';
  if (s.god !== null) {
    (g.grudges ||= []).push({ by: a.pid, on: s.god, round: g.round });
    if (hasPact(g, a.pid, s.god)) { breakPact(g, a.pid, s.god); out(`${name} breaks the pact with ${godName(g, s.god)}!`, 'war'); }
  }
  if (atk <= def) { out(`${name} attacks ${target} ${s.name} (${atk} vs ${def}) and is repelled.${war}`, 'war'); return; }
  out(`${name} conquers ${target} ${s.name} (${atk} vs ${def}).${war}`, 'war');
  for (const art of g.artifacts.filter((x) => x.hex === a.hex)) { art.god = a.pid; out(`${name} captures ${art.name}.`, 'war'); }
  if (s.state !== null) {
    const st = g.states[s.state];
    if (s.capital) collapseState(g, st, out);
    else { for (const c of w.cells) if (c.state === st.id && distance(w, c.i, a.hex) <= 1 && !c.settlement?.capital) c.state = null; }
  }
  s.god = a.pid; s.fort = 0; s.state = null; s.capital = false;
  joinNearbyState(g, a.hex, a.pid);
}

function discover(g, hex, pid, out, rng) {
  const w = g.world;
  const f = w.cells[hex].feature;
  const name = godName(g, pid);
  if (f?.type === 'wonder' && f.hidden) { f.hidden = false; f.foundBy = pid; out(`${name}'s people discover the ${f.name}!`, 'wonder'); }
  if (f?.type === 'ruins' && !f.explored) {
    f.explored = true;
    if (f.artifact) {
      addArtifact(g, { name: f.artifact, god: pid, hex, origin: 'Ancient artifact found in ruins', round: g.round });
      out(`In the ruins, ${name}'s people unearth ${f.artifact}.`, 'wonder');
      if (rng.next() < 0.34) { out(`${f.artifact} was a seal...`, 'evil'); wakeEvil(g, null, out, rng); }
    } else out(`The ruins at ${hexLabel(w, hex)} hold only dust.`);
  }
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
  Object.assign(cell.feature, { awake: true, hidden: false, threat: 1 });
  out(`${cell.feature.name} WAKES at ${hexLabel(w, cell.i)}! The gods must decide: fight it (attack its hex), or let it spread.`, 'evil');
}

function foundState(g, hex, pid, detail, out) {
  const w = g.world;
  const members = [hex];
  for (let k = 0; k < members.length; k++) {
    for (const c of w.cells) {
      if (c.settlement?.god === pid && c.settlement.state === null && !members.includes(c.i) && distance(w, c.i, members[k]) <= 3) members.push(c.i);
    }
  }
  const st = { id: g.states.length, name: detail || `Realm of ${peopleName(g, w.cells[hex].settlement.people)}`, god: pid, capital: hex, people: w.cells[hex].settlement.people, founded: g.round, fallen: null };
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

function endOfRound(g, out, rng) {
  const w = g.world;
  for (const l of g.legends.filter((x) => x.alive && x.dies <= g.round)) {
    l.alive = false;
    out(`The ${l.kind} ${l.name} dies, leaving a myth behind.`, 'legend');
  }
  // Awakened evils grow and ravage what is near them.
  for (const c of w.cells.filter((x) => x.feature?.type === 'evil' && x.feature.awake)) {
    c.feature.threat++;
    const victim = w.cells.filter((x) => x.settlement && distance(w, x.i, c.i) <= 2).sort((a, b) => a.settlement.fort - b.settlement.fort)[0];
    if (!victim) { out(`${c.feature.name} gathers strength (threat ${c.feature.threat}).`, 'evil'); continue; }
    if (victim.settlement.fort > 0) { victim.settlement.fort--; out(`${c.feature.name} batters ${victim.settlement.name} (threat ${c.feature.threat}).`, 'evil'); }
    else razeSettlement(g, victim.i, `${c.feature.name} razes ${victim.settlement.name}`, out);
  }
  // Settlements of a people spread their tribes into neighbouring land.
  for (const c of w.cells.filter((x) => x.settlement)) {
    const n = rng.pick(neighbors(w, c.i).map((i) => w.cells[i]).filter((x) => isLand(x) && !x.people));
    if (n && rng.next() < 0.5) n.people = c.settlement.people;
  }
}

function razeSettlement(g, hex, text, out) {
  const c = g.world.cells[hex];
  const s = c.settlement;
  if (s.capital && s.state !== null) collapseState(g, g.states[s.state], out);
  for (const a of g.artifacts.filter((x) => x.hex === hex)) { a.god = null; a.lost = true; }
  c.settlement = null;
  c.feature = c.feature || { type: 'ruins', artifact: null, explored: true, of: s.name };
  out(`${text}; it falls to ruin.`, 'war');
}

// ---------- Events ----------

export function rollEvent(g) {
  const rng = rngOf(g);
  const w = g.world;
  const deck = [...EVENT_DECKS[era(g)], ...(unclaimed(g, 'Death') ? ['undead'] : [])];
  const id = rng.pick(deck);
  const land = w.cells.filter(isLand);
  const settled = land.filter((c) => c.settlement);
  // Events favour places where something lives, so they disrupt the game.
  const cell = settled.length && rng.next() < 0.6 ? rng.pick(settled) : rng.pick(land);
  g.event = { id, name: EVENTS[id].name, text: EVENTS[id].text, hex: cell.i, round: g.round, outcome: [] };
  const out = (text) => { g.event.outcome.push(text); log(g, text, 'event'); };
  log(g, `Event: ${EVENTS[id].name} at ${hexLabel(w, cell.i)}.`, 'event');
  const near = (r) => w.cells.filter((c) => c.settlement && distance(w, c.i, cell.i) <= r);
  switch (id) {
    case 'flood': case 'monsters': case 'undead':
      for (const c of near(1)) { c.settlement.fort = Math.max(0, c.settlement.fort - 1); out(`${c.settlement.name} loses a fortification.`); }
      if (id !== 'flood' && !cell.settlement && !cell.feature) { cell.feature = { type: 'monster', name: id === 'undead' ? 'undead host' : 'monster horde' }; out(`A ${cell.feature.name} lairs at ${hexLabel(w, cell.i)}.`); }
      break;
    case 'harvest':
      for (const c of near(1)) { c.settlement.fort++; out(`${c.settlement.name} prospers (+1 fortification).`); }
      break;
    case 'prophet': {
      const hidden = w.cells.filter((c) => c.feature?.type === 'wonder' && c.feature.hidden);
      if (!hidden.length || unclaimed(g, 'Knowledge')) { out('The prophet\'s words are lost.'); break; }
      const p = rng.pick(g.players);
      const wonder = rng.pick(hidden);
      p.secrets.push(`Round ${g.round}: a prophet told you the ${wonder.feature.name} lies at ${hexLabel(w, wonder.i)}.`);
      out(`A prophet speaks to ${godName(g, p.id)} alone.`);
      break;
    }
    case 'newrace': {
      if (cell.settlement) break;
      const names = ['Lizardfolk', 'Goliaths', 'Tieflings', 'Halflings', 'Gnolls', 'Firbolgs', 'Kenku', 'Tritons'];
      const people = { id: `people-${w.peoples.length}`, name: rng.pick(names), god: null, origin: cell.i, round: g.round };
      w.peoples.push(people);
      cell.people = people.id;
      cell.settlement = { name: `${people.name} hold`, god: null, people: people.id, fort: 1, state: null, capital: false, founded: g.round };
      out(`The ${people.name} found an independent hold at ${hexLabel(w, cell.i)}.`);
      break;
    }
    case 'quake':
      cell.relief = cell.relief === 'lowland' ? 'hills' : 'mountains';
      out(`${hexLabel(w, cell.i)} rises into ${cell.relief}.`);
      break;
    case 'rift': case 'godlike':
      if (!cell.feature) cell.feature = { type: id === 'rift' ? 'rift' : 'pretender', name: id === 'rift' ? 'planar rift' : rng.pick(['the Red Wyrm', 'the Kraken Below', 'the Storm Roc']) };
      out(id === 'rift' ? 'Strange things may come through.' : `${cell.feature.name || 'A great beast'} claims divinity. Any unclaimed domain is its prize.`);
      break;
    case 'plague':
      for (const c of near(1)) {
        if (c.settlement.fort === 0 && ['jungle', 'swamp'].includes(c.biome)) razeSettlement(g, c.i, `Plague empties ${c.settlement.name}`, out);
        else { c.settlement.fort = Math.max(0, c.settlement.fort - 1); out(`${c.settlement.name} suffers (−1 fortification).`); }
      }
      break;
    case 'eruption': {
      let v = w.cells.filter((c) => c.feature?.type === 'volcano').sort((a, b) => distance(w, a.i, cell.i) - distance(w, b.i, cell.i))[0];
      if (!v) { v = cell; cell.feature = cell.feature || { type: 'volcano' }; cell.biome = 'volcanic'; }
      g.event.hex = v.i;
      for (const c of w.cells.filter((x) => x.settlement && distance(w, x.i, v.i) <= 1)) { c.settlement.fort = 0; out(`Ash buries ${c.settlement.name}'s walls.`); }
      break;
    }
    case 'civilwar': {
      const sizes = g.states.filter((s) => s.fallen === null).map((s) => ({ s, members: w.cells.filter((c) => c.settlement?.state === s.id) }));
      const big = sizes.filter((x) => x.members.length >= 2).sort((a, b) => b.members.length - a.members.length)[0];
      if (!big) { out('Unrest simmers, but no state is large enough to split.'); break; }
      const rebels = big.members.filter((c) => !c.settlement.capital).sort((a, b) => distance(w, b.i, big.s.capital) - distance(w, a.i, big.s.capital));
      const half = rebels.slice(0, Math.ceil(rebels.length / 2));
      const st = { id: g.states.length, name: `Free ${peopleName(g, big.s.people)}`, god: null, capital: half[0].i, people: big.s.people, founded: g.round, fallen: null };
      g.states.push(st);
      for (const c of half) { c.settlement.god = null; c.settlement.state = st.id; c.settlement.capital = c === half[0]; }
      for (const c of w.cells) if (c.state === big.s.id && half.some((h) => distance(w, h.i, c.i) <= 1)) c.state = st.id;
      g.event.hex = half[0].i;
      out(`${big.s.name} splits! ${st.name} breaks away as an independent state.`);
      break;
    }
    case 'evil':
      wakeEvil(g, null, out, rng);
      break;
    case 'cataclysm':
      if (cell.settlement) razeSettlement(g, cell.i, `The sea swallows ${cell.settlement.name}`, out);
      Object.assign(cell, { water: 'ocean', biome: 'coast', relief: 'lowland', river: false, people: null, state: null, landmark: null });
      out(`${hexLabel(w, cell.i)} sinks beneath the waves.`);
      break;
  }
  if (unclaimed(g, 'Peace')) {
    const gods = g.players.filter((p) => w.cells.some((c) => c.settlement?.god === p.id));
    if (gods.length >= 2) { const [a, b] = rng.shuffle(gods); out(`Peace is unclaimed: a border clash flares between ${godName(g, a.id)} and ${godName(g, b.id)}.`); }
  }
  g.rng = rng.state();
}

// ---------- Flow ----------

export function nextPhase(g) {
  if (g.phase === 'event') g.phase = 'diplomacy';
  else if (g.phase === 'diplomacy') { g.phase = 'planning'; g.planIndex = 0; g.orders = {}; }
  else if (g.phase === 'planning') {
    g.planIndex++;
    if (g.planIndex >= g.players.length) { g.phase = 'execution'; g.clashes = findClashes(g); }
  } else if (g.phase === 'execution') { resolveRound(g); g.phase = 'results'; }
  else if (g.phase === 'results') {
    const win = checkVictory(g);
    if (win || g.round >= g.rounds) { g.stage = 'end'; g.winner = win; log(g, win ? win.text : 'The Age of Gods ends.', 'end'); return; }
    g.round++;
    g.phase = 'event';
    rollEvent(g);
  }
}

export function scores(g) {
  const w = g.world;
  const land = w.cells.filter(isLand).length;
  return g.players.map((p) => {
    const settlements = w.cells.filter((c) => c.settlement?.god === p.id).length;
    const states = g.states.filter((s) => s.god === p.id && s.fallen === null);
    const territory = w.cells.filter((c) => c.state !== null && g.states[c.state].god === p.id).length;
    const artifacts = g.artifacts.filter((a) => a.god === p.id && a.hex !== null).length;
    const landmarks = w.cells.filter((c) => c.landmark?.god === p.id).length;
    const wonders = w.cells.filter((c) => c.feature?.foundBy === p.id).length;
    const legends = g.legends.filter((l) => l.god === p.id).length;
    const evils = g.evilsDefeated.filter((e) => e.god === p.id).length;
    const followers = w.cells.filter((c) => c.settlement?.god === p.id || (c.people && w.peoples.find((x) => x.id === c.people)?.god === p.id)).length;
    // shortcut: draft point values from PD section 2; balance after playtests.
    const power = settlements + states.length * 3 + artifacts * 2 + landmarks + wonders * 2 + legends * 2 + evils * 3;
    return { id: p.id, settlements, states: states.length, territory, share: territory / land, artifacts, landmarks, wonders, legends, evils, followers, power };
  });
}

// Dominance ends the game early; faith, legacy and power are compared at the end.
export function checkVictory(g) {
  const s = scores(g);
  const dom = s.find((x) => x.share >= 0.25);
  if (dom) return { id: dom.id, path: 'dominance', text: `${godName(g, dom.id)} rules a quarter of the land: victory by dominance!` };
  if (g.round < g.rounds) return null;
  const best = s.slice().sort((a, b) => b.power - a.power)[0];
  return { id: best.id, path: 'divine power', text: `${godName(g, best.id)} ends the Age of Gods with the most Divine Power (${best.power}).` };
}
