// AI gods for solo play (PD section 8): hidden domains, a 2+1 action split from the domain priority table,
// target order (goal, favored terrain, nearest), diplomacy stances, honesty rolls and the anti-runaway rule. No DOM here.
import { makeRng } from './rng.js';
import * as G from './game.js';
import { RELIC_TYPES, LESSER_POWERS, POWER_WILL, AI_STRATEGY, FRIENDLY_PAIRS, RIVAL_PAIRS, PACT_KEEPERS, PACT_BREAKERS, AI_GOD_NAMES, DOMAIN_TITLES, ALIGNMENTS, BIOMES, ACTIONS,
  DOMAIN_POWERS, RACES, PEOPLE_TRAITS, ARTIFACT_EFFECTS, PEOPLE_TRAIT_COUNT, MAX_DOMAINS, SETTLE_GAP, maxBuildings, choicesFor, raceTrait, TAROT } from './data.js';
import { neighbors, distance, isLand } from './world.js';

const RIVAL_REACH = 3; // a town this near a hex may well settle there too
const RACERS = 2; // a god leaves an empty throne to this many others who live closer
const FAIR_FIGHT = 0.5; // the least chance of winning it attacks at
const FALLBACK = ['settle', 'fortify', 'state', 'landmark'];
const OFFERS_PACTS = ['Peace', 'Order', 'Commerce', 'Trickery', 'Infernal']; // Trickery and Infernal offer pacts they may not keep
const TERRAIN_BIOME = { forest: 'forest', plains: 'grassland', swamp: 'swamp', island: 'grassland', mountain: 'hills' };
// The kind of relic each domain's AI god likes to make (relic types, PD section 6).
const RELIC_PREFS = { War: 'weapon', Blood: 'weapon', Flame: 'weapon', Forge: 'weapon', Order: 'regalia', Infernal: 'regalia', Commerce: 'jewel', Draconic: 'jewel', Trickery: 'jewel',
  Knowledge: 'tome', Prophecy: 'mirror', Time: 'mirror', Psychic: 'mirror', Moon: 'mirror', Darkness: 'mirror', Arcana: 'staff', Astral: 'staff', Spirit: 'idol', Grave: 'idol',
  Death: 'idol', Nature: 'idol', Life: 'vessel', Peace: 'vessel', Light: 'key', Twilight: 'key', Travel: 'key', Earth: 'armor', Frost: 'armor', Tempest: 'instrument', Chaos: 'instrument' };
// A relic type and a name for it, e.g. ['weapon', 'Spear of Vaelith'].
function relicFor(p, rng) {
  const type = rng.die(3) > 1 ? RELIC_PREFS[rng.pick(p.domains)] || rng.pick(Object.keys(RELIC_TYPES)) : rng.pick(Object.keys(RELIC_TYPES));
  const noun = rng.pick(RELIC_TYPES[type].nouns);
  return [type, `${noun[0].toUpperCase() + noun.slice(1)} of ${p.godName.split(' ')[0]}`];
}


// Names each AI god; its title waits until its thrones are settled (the sheet step). Its cards are kept, swapped and its sheet filled in as the draft reaches it (skipAiDraft).
export function setupAis(g) {
  const rng = makeRng(g.rng);
  const used = new Set(g.players.filter((p) => !p.ai).map((p) => p.letter));
  const names = rng.shuffle(AI_GOD_NAMES);
  for (const p of g.players.filter((x) => x.ai)) {
    const name = names.find((n) => !used.has(n[0])) || names[0];
    names.splice(names.indexOf(name), 1);
    used.add(name[0]);
    Object.assign(p, { godName: name, letter: name[0], alignment: rng.pick(ALIGNMENTS) });
  }
  g.rng = rng.state();
}

// One AI god's turn at the current draft stage: keep 2 at random, maybe swap from the pool, then fill its sheet from the table.
function aiDraftStep(g, p, rng) {
  if (g.stage === 'draft') G.keepDomains(g, p.id, rng.shuffle(p.hand).slice(0, 2));
  else if (g.stage === 'swap') {
    // Swap its second domain for a pool card that pairs well with its first, or now and then on a whim.
    const fits = g.pool.filter((d) => !p.domains.includes(d) && pairIn(FRIENDLY_PAIRS, d, p.domains[0]));
    const take = fits.length ? rng.pick(fits) : rng.die(3) === 1 ? rng.pick(g.pool.filter((d) => !p.domains.includes(d))) : null;
    p.swap = take ? { take, give: p.domains[1] } : null;
  } else if (g.stage === 'sheet') {
    const [a, b] = p.domains.map((d) => AI_STRATEGY[d]);
    const traits = choicesFor(PEOPLE_TRAITS, p.domains);
    const own = traits.filter((t) => PEOPLE_TRAITS[t].domain);
    const pick1 = rng.pick(own);
    const effects = choicesFor(ARTIFACT_EFFECTS, p.domains).filter((e) => ARTIFACT_EFFECTS[e].domain);
    const effect = rng.pick(effects);
    const [artifactType, artifact] = relicFor(p, rng);
    Object.assign(p, {
      godName: `${p.godName} the ${DOMAIN_TITLES[p.domains[0]][0]}-${DOMAIN_TITLES[p.domains[1]][1]}`,
      followers: a.people, people: { name: a.people, race: a.people }, traits: [pick1, rng.pick(traits.filter((t) => t !== pick1))].slice(0, PEOPLE_TRAIT_COUNT),
      artifact, artifactType, artifactEffect: effect, lore: `${a.archetype} and ${b.archetype}.`,
      // One Tarot card each, never one that repeats its own domains' Ambitions.
      tarot: rng.pick(Object.keys(TAROT).filter((k) => !p.domains.includes(TAROT[k].by) && !g.players.some((q) => q.tarot === k))),
    });
  }
}

// Plays AI turns in the draft until a human is up (call after changing draftIndex), moving through keep, swap and sheet.
export function skipAiDraft(g) {
  const rng = makeRng(g.rng);
  while (['draft', 'swap', 'sheet'].includes(g.stage)) {
    const p = g.players[g.draftIndex];
    if (p && !p.ai) break;
    if (p) { aiDraftStep(g, p, rng); g.draftIndex++; continue; }
    if (g.stage === 'draft') G.finishKeep(g);
    else if (g.stage === 'swap') G.resolveSwap(g);
    else G.finishDraft(g);
  }
  g.rng = rng.state();
}

// With Nature, an AI god picks the world with the most hexes of its favored terrain.
export function pickMap(g, p) {
  const fit = (seed) => { const w = G.previewWorld(g, seed); return w.cells.filter((c) => isLand(c) && favored(w, p, c)).length; };
  return g.mapSeeds.reduce((best, s) => (fit(s) > fit(best) ? s : best));
}

// Call after any phase change: plays AI planning turns, opens diplomacy and settles clashes in solo games.
export function advance(g) {
  G.nextPhase(g);
  afterPhase(g);
}

export function afterPhase(g) {
  if (g.stage !== 'play') return;
  while (g.phase === 'planning' && g.players[g.planIndex]?.ai) { planTurn(g, g.planIndex); G.nextPhase(g); }
  if (g.phase === 'diplomacy' && g.solo) startDiplomacy(g);
  if (g.phase === 'execution' && g.solo) for (const c of g.clashes) G.rollOff(g, c); // the app is the Arbiter
}

// ---------- Diplomacy ----------

const pairIn = (list, a, b) => list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

// How god a feels about god b. shortcut: reads b's true domains, so a human's lies don't fool the AI yet.
export function stance(g, a, b) {
  let s = 0;
  for (const x of g.players[a].domains) for (const y of g.players[b].domains) s += pairIn(FRIENDLY_PAIRS, x, y) - pairIn(RIVAL_PAIRS, x, y);
  if ((g.betrayers || []).includes(b)) s--;
  return s > 0 ? 'friendly' : s < 0 ? 'rival' : 'neutral';
}

// Reaction roll: 2d6 + stance (+3 friendly, -3 rival) + 1 for Order or Peace; 8 or more accepts.
function react(g, from, to, extra = 0) {
  const rng = makeRng(g.rng);
  const st = stance(g, to, from);
  const mod = extra + (st === 'friendly' ? 3 : st === 'rival' ? -3 : 0) + (g.players[to].domains.some((d) => PACT_KEEPERS.includes(d)) ? 1 : 0);
  const roll = rng.die(6) + rng.die(6);
  g.rng = rng.state();
  return { accepted: roll + mod >= 8, roll, mod, stance: st };
}
export function proposePact(g, from, to) {
  const r = react(g, from, to);
  (g.asked ||= []).push(to);
  if (r.accepted) G.makePact(g, from, to);
  return r;
}

// The gods this god could call into its pantheon: full gods in no pantheon that already hold a pact with it.
export const callable = (g, from) => G.unaligned(g).filter((p) => p.id !== from && G.hasPact(g, from, p.id));

// Calls every pact partner in no pantheon to found one with this god, or to join the one it is in. A pact already sworn is worth +2.
// Each god makes one call a round. Returns { ok, rolls: [{ to, accepted, roll, mod }] }.
export function callPantheon(g, from, name = '', partners = callable(g, from)) {
  (g.called ||= []).push(from);
  const pan = G.pantheonOf(g, from);
  const rolls = partners.map((p) => ({ to: p.id, ...react(g, from, p.id, 2) }));
  // The warmest take the places there are.
  const yes = rolls.filter((r) => r.accepted).sort((a, b) => b.roll + b.mod - a.roll - a.mod).slice(0, G.pantheonRoom(g, pan) - (pan ? 0 : 1)).map((r) => r.to);
  return { ok: G.unite(g, pan ? yes : [from, ...yes], pan, name) === null, rolls };
}

// Asks a pantheon to take this god in: the member it knows best (a pact partner) answers for them all.
export function askToJoin(g, from, pan) {
  (g.called ||= []).push(from);
  const rank = { friendly: 2, neutral: 1, rival: 0 };
  const friend = pan.members.filter((m) => !g.players[m].child && G.hasPact(g, from, m)).sort((a, b) => rank[stance(g, b, from)] - rank[stance(g, a, from)])[0];
  const r = { to: friend, ...react(g, from, friend, 2) };
  return { ok: r.accepted && G.unite(g, [from], pan) === null, rolls: [r] };
}

function startDiplomacy(g) {
  g.asked = [];
  g.offers = [];
  g.called = [];
  g.invites = [];
  const ais = G.fullGods(g).filter((p) => p.ai); // a godly child leaves talks to its elders
  const humans = g.players.filter((p) => !p.ai);
  for (const a of ais) {
    for (const h of humans) {
      const liar = a.domains.some((d) => d === 'Trickery' || d === 'Infernal');
      if (!G.hasPact(g, a.id, h.id) && (a.tarot === 'lovers' || a.domains.some((d) => OFFERS_PACTS.includes(d))) && (liar || stance(g, a.id, h.id) !== 'rival')) g.offers.push({ from: a.id, to: h.id });
    }
  }
  // AI gods that like each other try for a pact too, and The Lovers woo any god that isn't a rival.
  const keen = (a, b) => stance(g, a.id, b.id) === 'friendly' || (a.tarot === 'lovers' && stance(g, a.id, b.id) === 'neutral');
  for (const a of ais) for (const b of ais) {
    if (a.id === b.id || G.hasPact(g, a.id, b.id)) continue;
    if (a.tarot === 'lovers' ? keen(a, b) : a.id < b.id && b.tarot !== 'lovers' && keen(a, b) && keen(b, a)) proposePact(g, a.id, b.id);
  }
  g.asked = [];
  // One time in two, an AI god with pact partners calls a pantheon together, or calls them into the one it is in. A human gets an invitation instead.
  for (const a of ais) {
    const pan = G.pantheonOf(g, a.id);
    const partners = callable(g, a.id);
    if (!partners.length || G.pantheonRoom(g, pan) < 1) continue;
    const rng = makeRng(g.rng);
    const willing = rng.die(2) === 1;
    g.rng = rng.state();
    if (!willing) continue;
    const kin = partners.filter((p) => p.ai);
    if (kin.length >= (pan ? 1 : 2)) callPantheon(g, a.id, '', kin);
    const now = G.pantheonOf(g, a.id);
    if (now && G.pantheonRoom(g, now) > 0) for (const h of partners.filter((p) => !p.ai)) if (stance(g, a.id, h.id) !== 'rival' && !g.invites.some((v) => v.to === h.id && v.pantheon === now.id)) g.invites.push({ from: a.id, to: h.id, pantheon: now.id });
  }
}

// ---------- Planning ----------

// An AI god favors the terrain its primary domain's archetype calls home (AI_STRATEGY in data.js).
const home = (p) => AI_STRATEGY[p.domains[0]].terrain;
// On the coast or a river: where island and trader gods like to be (wider than G.coastal, which is ocean only).
const nearWater = (w, c) => isLand(c) && (c.river || neighbors(w, c.i).some((n) => w.cells[n].water === 'ocean'));
const favored = (w, p, c) => BIOMES[c.biome].terrain === home(p) || (home(p) === 'mountain' && c.relief !== 'lowland') || (home(p) === 'island' && nearWater(w, c));

// A god with a Claim on an early win is the leader, whatever its Divine Power.
// Scores don't change while the gods plan, so the leader is worked out once a phase, not once a god.
const leaders = new WeakMap();
export function leader(g) {
  if (g.claims?.length) return g.claims[0].id;
  const key = `${g.round}:${g.phase}`, hit = leaders.get(g);
  if (g.phase === 'planning' && hit?.key === key) return hit.id;
  const s = G.scores(g).sort((a, b) => b.power - a.power);
  const [top, next] = s;
  const id = next && top.power >= 4 && top.power - next.power >= 3 && top.power >= next.power * 1.5 ? top.id : null;
  leaders.set(g, { key, id });
  return id;
}

function context(g, pid, rng) {
  const w = g.world;
  const p = g.players[pid];
  const own = w.cells.filter((c) => c.settlement?.god === pid);
  if (p.home === undefined) {
    const others = w.cells.filter((c) => c.settlement || g.players.some((q) => q.home === c.i)).map((c) => c.i);
    const spot = (c) => (favored(w, p, c) ? 3 : 0) + Math.min(8, ...others.map((o) => distance(w, o, c.i)));
    p.home = rng.shuffle(w.cells.filter((c) => isLand(c) && c.relief !== 'mountains')).slice(0, 60).reduce((a, b) => (spot(b) > spot(a) ? b : a)).i;
  }
  const anchors = own.length ? own.map((c) => c.i) : [p.home];
  const breaker = Math.min(7, ...p.domains.map((d) => PACT_BREAKERS[d] || 7));
  const keeper = p.domains.some((d) => PACT_KEEPERS.includes(d));
  const roll = rng.die(6);
  const breaksPacts = keeper ? g.unclaimed.includes('Order') && roll === 6 : (breaker <= 6 && roll >= breaker) || (g.unclaimed.includes('Order') && roll === 6);
  // Betraying its own pantheon takes more: 1 time in 3 that it would break a pact, and never while they are about to win together.
  const pan = G.pantheonOf(g, pid);
  const breaksFaith = !!pan && breaksPacts && !g.claims?.some((c) => c.pantheon === pan.id) && rng.die(3) === 1;
  const crowd = new Map();
  const ctx = {
    g, w, p, pid, rng, own, breaksPacts,
    dist: (i) => Math.min(...anchors.map((a) => distance(w, a, i))),
    // Other gods' towns, as [god, hex]. Towns don't change hands while the gods plan.
    rivals: () => (ctx.towns ||= w.cells.filter((c) => c.settlement && c.settlement.god !== null && c.settlement.god !== pid).map((c) => [c.settlement.god, c.i])),
    // How many other gods have a town close enough to want this hex, or the one beside it, this round too.
    contested: (i) => {
      if (!crowd.has(i)) crowd.set(i, new Set(ctx.rivals().filter(([, r]) => distance(w, r, i) <= RIVAL_REACH).map(([god]) => god)).size);
      return crowd.get(i);
    },
    orderedHexes: () => new Set(G.ordersFor(g, pid).map((o) => o.hex)),
  };
  // Settlements this god may attack: not its own, within reach, not guarded by a pact it keeps this round.
  ctx.targets = own.length ? w.cells.filter((c) => c.settlement && c.settlement.god !== pid && ctx.dist(c.i) <= 6 && G.defense(g, c.i) <= 4
    && !(c.settlement.god !== null && G.hasPact(g, pid, c.settlement.god) && !(G.allied(g, pid, c.settlement.god) ? breaksFaith : breaksPacts))) : [];
  ctx.of = (gods) => ctx.targets.filter((c) => gods.includes(c.settlement.god));
  return ctx;
}

const recent = (g, f) => (g.grudges || []).filter((x) => x.round >= g.round - 2 && f(x));

// Each intent returns { type, cands, goal(cell), detail(cell) }; goal is "serves the domain's goal", higher is better.
const INTENTS = {
  settle: (x) => settleIntent(x, () => 0),
  settleMagic: (x) => settleIntent(x, (c) => ([c, ...neighbors(x.w, c.i).map((n) => x.w.cells[n])].some((y) => y.ley || ['ruins', 'volcano', 'chasm', 'rift'].includes(y.feature?.type)) ? 3 : 0)),
  settleCoast: (x) => settleIntent(x, (c) => (nearWater(x.w, c) ? 3 : 0)),
  settleUnder: (x) => settleIntent(x, (c) => (c.relief === 'hills' || c.feature?.type === 'chasm' || neighbors(x.w, c.i).some((n) => x.w.cells[n].relief === 'mountains') ? 3 : 0)),
  settleRuins: (x) => settleIntent(x, (c) => (c.feature?.type === 'ruins' && !c.feature.explored ? 5 : neighbors(x.w, c.i).some((n) => x.w.cells[n].feature?.type === 'ruins') ? 2 : 0)),
  settleFar: (x) => settleIntent(x, (c) => Math.min(6, x.dist(c.i))),
  settleStar: (x) => settleIntent(x, (c) => (c.feature?.star ? 6 : neighbors(x.w, c.i).some((n) => x.w.cells[n].feature?.type === 'rift') ? 3 : 0)),
  settleHigh: (x) => settleIntent(x, (c) => (c.relief !== 'lowland' ? 3 : 0)),
  settleCold: (x) => settleIntent(x, (c) => (['tundra', 'taiga', 'ice'].includes(c.biome) ? 3 : 0)),
  settleNew: (x) => { const have = new Set(x.own.map((c) => c.biome)); return settleIntent(x, (c) => (have.has(c.biome) ? 0 : 5)); },
  settleAlone: (x) => settleIntent(x, (c) => (x.w.cells.some((y) => y.settlement && y.settlement.god !== null && y.settlement.god !== x.pid && distance(x.w, y.i, c.i) <= 3) ? 0 : 5)),
  settlePower: (x) => settleToward(x, G.powers(x.g), 3),
  settleLoot: (x) => settleToward(x, x.w.cells.filter((c) => c.settlement && c.settlement.god !== x.pid && x.g.artifacts.some((a) => a.hex === c.i)), 3),
  settleFoe: (x) => settleToward(x, x.w.cells.filter((c) => (x.g.grudges || []).some((r) => r.on === x.pid && r.by === c.settlement?.god)), 3),
  settleSpan: (x) => settleIntent(x, (c) => Math.max(0, ...x.own.map((o) => distance(x.w, o.i, c.i)))),
  // Towns that can unite into a new state: near its stateless towns, but clear of its states' land, which would take them in.
  settleRealm: (x) => { const free = x.own.filter((o) => o.settlement.state === null), mine = x.w.cells.filter((c) => x.g.states[c.state]?.god === x.pid && x.g.states[c.state].fallen === null);
    return settleIntent(x, (c) => (mine.some((m) => distance(x.w, m.i, c.i) <= 2) ? 0 : free.some((o) => distance(x.w, o.i, c.i) <= 3) ? 9 : 5)); },
  settleWonder: (x) => ({ ...settleIntent(x, (c) => ([c.i, ...neighbors(x.w, c.i)].some((n) => isSeen(x, x.w.cells[n], 'wonder') && G.wonderHolder(x.g, x.w.cells[n]) !== x.pid) ? 8 : 0)), min: 4 }),
  spawn: (x) => ({
    type: 'spawn', cands: x.p.chosen === null || (x.p.domains.includes('Life') && x.g.round % 2) || x.g.round % 3 === 0 ? x.w.cells.filter((c) => isLand(c) && !c.settlement && !c.people && !x.orderedHexes().has(c.i)) : [],
    goal: (c) => (x.dist(c.i) <= 2 ? 1 : 0), detail: () => (x.p.chosen === null ? x.p.followers : x.rng.pick(RACES.slice(0, -1))),
  }),
  // A people of a race it doesn't have yet, near home, for the trait it brings.
  newKin: (x) => ({
    type: 'spawn', cands: x.w.cells.filter((c) => isLand(c) && !c.settlement && !c.people && !c.feature && c.relief !== 'mountains' && !x.orderedHexes().has(c.i)),
    goal: (c) => (x.dist(c.i) <= 2 ? 2 : 0), detail: () => x.rng.pick(RACES.slice(0, -1).filter((r) => !G.trait(x.g, x.pid, raceTrait(r)))),
  }),
  fortify: (x) => ({ type: 'fortify', cands: x.own, goal: (c) => (x.targetsNear(c, 2) ? 2 : 0) - c.settlement.fort }),
  fortifyBorder: (x) => ({ type: 'fortify', cands: x.own, goal: (c) => x.targetsNear(c, 3) * 2 - c.settlement.fort }),
  fortifyEvent: (x) => ({ type: 'fortify', cands: x.own, goal: (c) => -Math.min(...dangers(x).map((d) => distance(x.w, d, c.i)), 9) - c.settlement.fort }),
  state: (x) => ({ type: 'state', cands: x.own.filter((c) => c.settlement.state === null), goal: (c) => (G.trait(x.g, x.pid, 'delvers') ? G.stateMembers(x.g, c.i, x.pid).length : x.own.filter((o) => o.settlement.state === null && distance(x.w, o.i, c.i) <= 3).length) }),
  join: (x) => ({ type: 'join', cands: x.own.filter((c) => c.settlement.state === null), goal: () => 0 }),
  // Safe towns first, but only where some effect would do something there.
  artifact: (x) => ({ type: 'artifact', cands: x.own, goal: (c) => (pickEffect(x, c) ? 10 + G.defense(x.g, c.i) : 0), min: 1,
    detail: (c) => { const e = pickEffect(x, c); const [type, nm] = relicFor(x.p, x.rng); return `${e}|${nm}|${type}`; } }),
  legend: (x) => ({ type: 'legend', cands: x.own.filter((c) => !x.g.legends.some((l) => l.alive && l.hex === c.i)), goal: (c) => -c.settlement.fort,
    detail: () => `${AI_STRATEGY[x.p.domains[0]].legend || 'hero'}: ${G.legendName(x.g, x.rng)}` }),
  power: (x, d) => powerIntent(x, d),
  clearLair: (x) => attack(x, x.w.cells.filter((c) => c.feature?.type === 'monster' && c.feature.tamer !== x.pid && x.own.some((o) => distance(x.w, o.i, c.i) <= 2))),
  fightEvil: (x) => attack(x, x.w.cells.filter((c) => G.isBeast(c) && c.feature.type !== 'monster' && x.dist(c.i) <= 5), (c) => -x.dist(c.i)),
  // A rival's Apotheosis claim breaks if a power it is patron of falls.
  breakApotheosis: (x) => attack(x, G.powers(x.g).filter((c) => x.g.claims?.some((k) => k.path === 'apotheosis' && k.id !== x.pid && c.feature.patron === k.id))),
  // No god wants a lesser power to reach true godhood. Its patron courts it to keep it in service; the others strike it, but until it stands at the edge
  // they spare one they could still have a child with, and one that serves a fellow member of their pantheon.
  bindPower: (x) => ({ type: 'court', cands: G.willful(x.g).filter((c) => c.feature.patron === x.pid && feared(c)), goal: (c) => c.feature.might }),
  curbPower: (x) => attack(x, G.willful(x.g).filter((c) => x.dist(c.i) <= 4 && c.feature.patron !== x.pid && (G.atBrink(c)
    || (feared(c) && !(c.feature.patron !== null && G.allied(x.g, x.pid, c.feature.patron)) && !(c.feature.favor[x.pid] > 0 && !G.sired(x.g, x.pid, true))))), (c) => c.feature.might),
  // A child's first town: near its parent, on good ground with room to grow.
  beget: (x) => ({ type: 'beget', cands: x.w.cells.filter((c) => isLand(c) && x.dist(c.i) <= 2 && !besideNew(x, c)), goal: (c) => neighbors(x.w, c.i).filter((n) => isLand(x.w.cells[n]) && !x.w.cells[n].settlement).length,
    detail: () => x.rng.pick(G.mates(x.g, x.pid))[0] }),
  sire: (x) => ({ type: 'sire', cands: x.own, goal: () => 0, detail: () => G.sireMates(x.g, x.pid).at(-1)[0] }), // with a lesser power if one favours it
  // Helps its own demigod through a trial.
  aid: (x) => ({ type: 'court', cands: G.powers(x.g, 'demigod').filter((c) => c.feature.patron === x.pid && c.feature.quest && !c.feature.quest.done && c.feature.quest.key !== 'labour' && distance(x.w, c.i, c.feature.quest.site) <= 1), goal: () => 0 }),
  claimThrone: (x) => ({ type: 'claim', cands: x.w.cells.filter((c) => c.feature?.type === 'throne'), goal: () => 5 }),
  seekThrone: (x) => settleToward(x, x.w.cells.filter((c) => isThrone(x, c) && inRace(x, c)), 1),
  settleThrone: (x) => {
    const thrones = x.w.cells.filter((c) => isThrone(x, c)), open = thrones.filter((t) => inRace(x, t)), lost = thrones.filter((t) => !open.includes(t));
    const by = (list, c) => list.some((t) => distance(x.w, t.i, c.i) <= 1);
    return settleIntent(x, (c) => (by(open, c) ? 8 : by(lost, c) ? -4 : 0));
  },
  ascend: (x) => ({ type: 'ascend', cands: x.own, goal: () => 0, detail: () => pickRite(x) }),
  landmark: (x) => ({ type: 'landmark', cands: x.own.flatMap((c) => [c, ...neighbors(x.w, c.i).map((n) => x.w.cells[n])]).filter((c) => !c.landmark && isLand(c)),
    goal: (c) => (c.settlement ? 1 : 0), detail: () => `Temple of ${x.p.godName.split(' ')[0]}` }),
  shape: (x) => {
    const to = x.p.domains.includes('Chaos') ? x.rng.pick(['hills', 'swamp', 'desert', 'forest']) : TERRAIN_BIOME[home(x.p)];
    return { type: 'shape', cands: x.own.flatMap((c) => [c, ...neighbors(x.w, c.i).map((n) => x.w.cells[n])]).filter((c) => isLand(c) && c.biome !== to && (to !== 'hills' || c.relief === 'lowland')),
      goal: () => 0, detail: () => to };
  },
  attackNearest: (x) => attack(x, x.targets),
  attackWeakest: (x) => attack(x, x.targets, (c) => -G.defense(x.g, c.i)),
  // A god about to win is struck even at poor odds.
  attackLeader: (x) => (x.g.claims?.length ? { ...attack(x, x.of(x.g.claims.flatMap((c) => G.claimGods(x.g, c)))), times: (c) => hostFor(x, c) || 1 } : attack(x, x.of([leader(x.g)]))),
  attackDark: (x) => attack(x, x.of(x.g.players.filter((q) => q.domains.some((d) => ['Darkness', 'Infernal', 'Death'].includes(d))).map((q) => q.id))),
  attackPeople: (x) => attack(x, x.targets.filter((c) => c.settlement.god !== null), (c) => (x.g.players.some((q) => q.chosen === c.settlement.people) ? 2 : 0)),
  attackSprawl: (x) => {
    const counts = x.g.players.map((q) => x.w.cells.filter((c) => c.settlement?.god === q.id).length);
    const big = counts.indexOf(Math.max(...counts));
    return attack(x, big !== x.pid && counts[big] >= 5 && counts[big] >= counts[x.pid] + 2 ? x.of([big]) : []);
  },
  attackGrudge: (x) => attack(x, x.of(recent(x.g, (r) => r.on === x.pid).map((r) => r.by))),
  attackWronged: (x) => attack(x, x.of((x.g.grudges || []).filter((r) => r.on === x.pid).map((r) => r.by))),
  attackBetrayer: (x) => attack(x, x.of((x.g.betrayers || []).filter((b) => b !== x.pid))),
  attackAggressor: (x) => {
    const n = {};
    for (const r of recent(x.g, (r) => r.by !== x.pid)) n[r.by] = (n[r.by] || 0) + 1;
    const worst = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
    return attack(x, worst && worst[1] >= 2 ? x.of([+worst[0]]) : []);
  },
  attackCoast: (x) => attack(x, x.targets.filter((c) => nearWater(x.w, c))),
  raidCoast: (x) => ({ ...attack(x, x.targets.filter((c) => c.settlement.god !== null && G.coastal(x.w, c)), (c) => -G.defense(x.g, c.i)), times: () => 1 }), // pays win or lose
  attackArtifact: (x) => attack(x, x.targets.filter((c) => x.g.artifacts.some((a) => a.hex === c.i))),
  stampCult: (x) => ({ type: 'cult', cands: x.own.filter((c) => c.settlement.cult), goal: (c) => (c.settlement.state !== null ? 2 : 1) }),
  callCult: (x) => ({ type: 'cult', cands: x.w.cells.filter((c) => c.settlement?.cult?.god === x.pid), goal: () => 1 }),
  // Blesses the building its people lean toward most, in an older town with room.
  inspire: (x) => {
    const best = (c) => Object.entries(G.buildingWeights(x.g, x.pid, c)).sort((a, b) => b[1] - a[1])[0];
    return { type: 'inspire', cands: x.own.filter((c) => (c.settlement.buildings || []).length < maxBuildings(c.settlement) && c.settlement.founded <= x.g.round - 1),
      goal: (c) => best(c)[1] - (c.settlement.buildings || []).length * 2, detail: (c) => best(c)[0] };
  },
  attackMonster: (x) => attack(x, x.own.length ? x.w.cells.filter((c) => G.isBeast(c) && x.dist(c.i) <= 6) : []),
  // Courts the nearest lesser power, most of all one whose kind suits its domains or that it is close to winning.
  court: (x) => ({ type: 'court', cands: G.powers(x.g).filter((c) => x.own.some((o) => distance(x.w, o.i, c.i) <= 3)),
    goal: (c) => (LESSER_POWERS[c.feature.kind].domains.some((d) => x.p.domains.includes(d)) ? 3 : 0) + (c.feature.favor[x.pid] || 0) + (G.demandMet(x.g, x.pid, c) ? 2 : 0) + (c.feature.wrath ? 2 : 0) - (c.feature.favor[x.pid] >= 5 ? 9 : 0) }),
  woo: (x) => { const it = INTENTS.court(x); return { ...it, cands: it.cands.filter((c) => c.feature.kind !== 'demigod') }; },
  // Answers its peoples' prayer (peace is answered in diplomacy instead).
  prayer: (x) => {
    const pr = x.p.prayer?.round === x.g.round ? x.p.prayer : null;
    const at = pr && pr.hex !== undefined ? [x.w.cells[pr.hex]] : [];
    switch (pr?.kind) {
      case 'walls': return { type: 'fortify', cands: at, goal: () => 0 };
      case 'deliverance': return attack(x, at);
      case 'vengeance': return attack(x, x.of([pr.foe]), (c) => -G.defense(x.g, c.i));
      case 'temple': return { ...INTENTS.inspire(x), detail: () => 'temple' };
      case 'home': return { ...settleIntent(x, (c) => (distance(x.w, c.i, pr.hex) <= 3 ? 5 : -99)), min: -20 };
      case 'sign': return INTENTS.landmark(x);
      case 'cleanse': return { type: 'cult', cands: at, goal: () => 0 };
      case 'rain': case 'truce': return { type: 'fortify', cands: at, goal: () => 0 };
      case 'harvest': return { type: 'fortify', cands: x.own.filter((c) => distance(x.w, c.i, pr.hex) <= 2), goal: () => 0 };
      case 'king': return INTENTS.state(x);
      case 'light': return attack(x, at);
      case 'bridge': case 'dead': { const r = pr.kind === 'bridge' ? 1 : 2; const lm = INTENTS.landmark(x); return { ...lm, cands: x.w.cells.filter((c) => isLand(c) && !c.landmark && distance(x.w, c.i, pr.hex) <= r) }; }
      default: return { type: 'fortify', cands: [] };
    }
  },
};

// Too close to a town this god founds this same round: only the first of the two would stand.
const besideNew = (x, c) => G.ordersFor(x.g, x.pid).some((o) => ['settle', 'beget'].includes(o.type) && distance(x.w, o.hex, c.i) <= SETTLE_GAP);

function settleIntent(x, extra) {
  const nearFoe = (c) => neighbors(x.w, c.i).some((n) => { const s = x.w.cells[n].settlement; return s && s.god !== x.pid; });
  const evils = x.w.cells.filter((c) => G.isBeast(c)).map((c) => c.i);
  const doomed = (c) => evils.some((e) => distance(x.w, e, c.i) <= 2);
  const mine = x.orderedHexes();
  return {
    type: 'settle',
    cands: x.w.cells.filter((c) => isLand(c) && !c.settlement && c.relief !== 'mountains' && !mine.has(c.i) && !besideNew(x, c) && !doomed(c)),
    goal: (c) => extra(c) + (G.trait(x.g, x.pid, 'wildfolk') && ['forest', 'taiga', 'jungle', 'swamp'].includes(c.biome) ? 2 : 0) + (x.own.length && x.dist(c.i) >= 2 ? 1 : 0) - (nearFoe(c) ? 2 : 0) - x.contested(c.i) - (G.actionCost(x.g, x.pid, 'settle', c.i) - 1) * 2,
  };
}

// Settles as close as it can to the nearest of these hexes, until a town of its own stands within reach of one.
function settleToward(x, cells, reach) {
  const near = (i) => Math.min(...cells.map((c) => distance(x.w, c.i, i)));
  return cells.length && !x.own.some((o) => near(o.i) <= reach) ? settleIntent(x, (c) => 30 - near(c.i)) : { type: 'settle', cands: [] };
}

const feared = (c) => c.feature.might >= POWER_WILL.need - POWER_WILL.fear;

// The attack orders it takes to win a fight at least half the time, or 0 if this god can't muster that many this round.
// A failed strike on an evil or a lesser power still wears it down, so those are always worth one order.
function hostFor(x, c) {
  if (!c.settlement && (c.feature?.threat !== undefined || c.feature?.might !== undefined)) return 1;
  const sent = G.ordersFor(x.g, x.pid).filter((o) => o.type === 'attack' && o.hex === c.i).length;
  const b = G.budget(x.g, x.pid), room = Math.floor((b.max - b.actions) / G.actionCost(x.g, x.pid, 'attack', c.i));
  for (let n = 1; n <= room; n++) if (G.attackChance(x.g, x.pid, c.i, sent + n) >= FAIR_FIGHT) return n;
  return 0;
}

const attack = (x, cands, goal = () => 0) => ({ type: 'attack', cands, goal, times: (c) => hostFor(x, c) });

function dangers(x) {
  const out = x.w.cells.filter((c) => c.feature?.type === 'monster' || (c.feature?.type === 'evil' && c.feature.awake)).map((c) => c.i);
  if (x.g.event) out.push(x.g.event.hex);
  return out;
}

const isSeen = (x, c, type) => c.feature?.type === type && (!c.feature.hidden || x.p.known.includes(c.i));
const isThrone = (x, c) => isSeen(x, c, 'throne');
// Is an empty throne still worth settling beside? Not once another god's town stands there (it claims first), nor when RACERS other gods live closer.
const inRace = (x, t) => {
  const reach = {};
  for (const [god, i] of x.rivals()) reach[god] = Math.min(reach[god] ?? Infinity, distance(x.w, i, t.i));
  const near = Object.values(reach);
  return !near.some((d) => d <= 1) && (x.p.child || near.filter((d) => d < x.dist(t.i)).length < RACERS);
};

// Effects that work once per god however many it holds, so a second copy is wasted.
const ONCE_EFFECTS = ['hourglass', 'compass', 'dice', 'lawcode', 'orb', 'sunblade', 'heartwood'];

// How much an artifact effect would do in this town; 0 means it would be wasted there.
function effectUse(x, e, c) {
  const mine = x.g.artifacts.filter((a) => a.god === x.pid && !a.lost && a.hex !== null);
  if (mine.some((a) => a.effect === e && (a.hex === c.i || ONCE_EFFECTS.includes(e)))) return 0;
  const ring = (r, f) => x.w.cells.filter((y) => y.i !== c.i && distance(x.w, y.i, c.i) <= r && f(y)).length;
  const foe = (y) => y.settlement && y.settlement.god !== null && y.settlement.god !== x.pid;
  switch (e) {
    case 'anvil': return Math.max(0, 5 - c.settlement.fort);
    case 'brand': return ring(1, (y) => foe(y) && !y.settlement.capital);
    case 'olive': return ring(3, (y) => y.settlement?.god === null);
    case 'mask': return ring(2, (y) => foe(y) && x.g.artifacts.some((a) => a.hex === y.i));
    case 'horn': return ring(3, (y) => foe(y) && G.coastal(x.w, y));
    case 'crystal': return ring(2, foe);
    case 'bonebanner': return ring(3, (y) => y.feature?.type === 'ruins' && !y.settlement);
    case 'scales': return Math.min(3, G.routesAt(x.w, c.i));
    case 'planarkey': return ring(3, (y) => y.feature?.type === 'rift');
    case 'harvest': case 'seed': return ring(1, (y) => isLand(y) && !y.settlement && !y.people) ? 1 : 0;
    default: return 1;
  }
}

// The most useful effect for this town: its own domains' effects two times in three, else a common one; null if all would be wasted.
function pickEffect(x, c) {
  const own = Object.keys(ARTIFACT_EFFECTS).filter((e) => x.p.domains.includes(ARTIFACT_EFFECTS[e].domain));
  const common = ['ward', 'banner', 'crown', 'harvest'];
  const best = (list) => list.map((e) => [e, effectUse(x, e, c)]).filter(([, u]) => u > 0).sort((a, b) => b[1] - a[1])[0]?.[0];
  return (x.rng.die(3) > 1 && best(x.rng.shuffle(own))) || best(x.rng.shuffle(common)) || best(own) || null;
}

// The rite reaches for a domain that sits well with the god's own, else any.
function pickRite(x) {
  const opts = G.riteDomains(x.g);
  return opts.find((d) => x.p.domains.some((m) => pairIn(FRIENDLY_PAIRS, d, m))) || x.rng.pick(opts) || '';
}

// How much each domain action is worth on a hex; 0 or less means "don't bother".
const POWER_GOAL = {
  ley: (x, c) => (c.settlement?.god === x.pid && !c.ley ? 2 : 0),
  upheaval: (x, c) => [c, ...neighbors(x.w, c.i).map((n) => x.w.cells[n])].filter((y) => y.settlement && y.settlement.god !== x.pid && y.settlement.fort > 0).length
    - [c, ...neighbors(x.w, c.i).map((n) => x.w.cells[n])].filter((y) => y.settlement?.god === x.pid).length * 2,
  market: (x, c) => x.w.cells.filter((y) => y.settlement && distance(x.w, y.i, c.i) <= 2).length - 1,
  corrupt: (x, c) => 3 - c.settlement.fort, bargain: (x, c) => (x.p.favor > -4 && x.g.round % 2 ? (c.settlement.god === null ? 3 : 2) : 0), raise: (x, c) => 3 - x.dist(c.i) / 2,
  hall: (x, c) => (x.targetsNear(c, 2) || dangers(x).some((d) => distance(x.w, d, c.i) <= 2) ? 3 : 0) - c.settlement.fort,
  lore: (x, c) => (c.settlement?.god === x.pid && x.g.round % 2 ? 1 : 0),
  bloom: (x, c) => neighbors(x.w, c.i).filter((n) => isLand(x.w.cells[n]) && !x.w.cells[n].people).length - 1,
  dawn: (x, c) => (c.settlement?.god === x.pid ? x.w.cells.filter((y) => y.feature?.hidden && distance(x.w, y.i, c.i) <= 3).length : 0),
  beasts: (x, c) => neighbors(x.w, c.i).filter((n) => { const s = x.w.cells[n].settlement; return s && s.god !== x.pid && s.god !== null; }).length,
  law: (x, c) => x.w.cells.filter((y) => isLand(y) && y.state === null && distance(x.w, y.i, c.i) <= 2).length - 2,
  broker: (x, c) => (stance(x.g, x.pid, c.settlement.god) !== 'rival' ? 2 : 0),
  ward: (x, c) => (c.settlement.ward ? 0 : dangers(x).some((d) => distance(x.w, d, c.i) <= 2) ? 3 : 0),
  convert: (x, c) => (c.settlement ? 3 : 1),
  storm: (x, c) => [c, ...neighbors(x.w, c.i).map((n) => x.w.cells[n])].filter((y) => y.settlement && y.settlement.god !== x.pid).length
    - ([c, ...neighbors(x.w, c.i).map((n) => x.w.cells[n])].some((y) => y.settlement?.god === x.pid) ? 9 : 0),
  erode: (x, c) => c.settlement.fort, steal: () => 3,
  sanctuary: (x, c) => (c.settlement.god === x.pid && (x.targetsNear(c, 2) || dangers(x).some((d) => distance(x.w, d, c.i) <= 2)) ? 2 : 0),
  warhost: (x, c) => (x.targets.includes(c) ? 2 - G.defense(x.g, c.i) / 3 : 0),
  starfall: (x, c) => (x.w.cells.some((y) => y.feature?.star && !y.settlement && x.dist(y.i) <= 3) ? 0 : (x.dist(c.i) <= 2 ? 2 : 1)
    + neighbors(x.w, c.i).filter((n) => { const s = x.w.cells[n].settlement; return s && s.god !== x.pid && s.fort > 0; }).length),
  bloodrite: (x, c) => neighbors(x.w, c.i).filter((n) => { const y = x.w.cells[n]; return !y.settlement && y.people && x.w.peoples.find((q) => q.id === y.people)?.god === x.pid; }).length - 1,
  dragonfire: (x, c) => (c.settlement.god === null ? 0 : Math.max(1, c.settlement.fort)),
  upthrust: (x, c) => (c.relief === 'mountains' || !c.settlement ? 0 : c.settlement.god === x.pid ? 2 : c.settlement.fort > 0 ? 1 : 0),
  wildfire: (x, c) => { const area = [c, ...neighbors(x.w, c.i).map((n) => x.w.cells[n])]; return area.filter((y) => y.settlement && y.settlement.god !== x.pid && y.settlement.fort > 0).length + Math.floor(area.filter((y) => ['forest', 'taiga', 'jungle'].includes(y.biome)).length / 2); },
  glacier: (x, c) => [c, ...neighbors(x.w, c.i).map((n) => x.w.cells[n])].reduce((t, y) => t + (y.settlement?.god === x.pid && !['tundra', 'taiga', 'ice', 'volcanic'].includes(y.biome) ? 2 : y.settlement && y.settlement.fort > 0 && y.settlement.god !== x.pid ? 1 : 0), 0),
  inter: (x, c) => (c.feature?.type === 'ruins' ? 3 : 1),
  madden: (x, c) => (G.fullMoon(x.g) ? 3 : c.settlement.fort > 0 ? 1 : 0),
  dream: (x, c) => [c, ...neighbors(x.w, c.i).map((n) => x.w.cells[n])].filter((y) => !y.settlement && y.people && x.w.peoples.find((q) => q.id === y.people)?.god === c.settlement.god).length,
  waystation: () => 2,
};

function powerIntent(x, domain) {
  const type = DOMAIN_POWERS[domain].action;
  const near = x.own.length ? x.w.cells.filter((c) => x.dist(c.i) <= 4 && !(['rival', 'relic'].includes(ACTIONS[type].target) && c.settlement && G.allied(x.g, x.pid, c.settlement.god))) : [];
  return { type, cands: near, goal: (c) => POWER_GOAL[type](x, c), min: 1 };
}

function tryIntent(x, name, domain) {
  const it = INTENTS[name](x, domain);
  const fav = (c) => (favored(x.w, x.p, c) ? 1 : 0);
  // Target order: the domain's goal, then the god's favored terrain, then the nearest hex.
  // Rank first, then check legality only until one passes: checkOrder scans the map, so checking every hex made AI turns slow.
  // A goal may read a settlement an illegal hex doesn't have; such a hex ranks last and fails the check anyway.
  const goal = (c) => { try { return it.goal(c); } catch { return -Infinity; } };
  const pick = it.cands
    .map((c) => ({ c, k: [goal(c), fav(c), -x.dist(c.i)] }))
    .filter((e) => it.min === undefined || e.k[0] >= it.min)
    .sort((a, b) => b.k[0] - a.k[0] || b.k[1] - a.k[1] || b.k[2] - a.k[2])
    .find((e) => !G.checkOrder(x.g, x.pid, it.type, e.c.i) && (!it.times || it.times(e.c)));
  if (!pick) return false;
  for (let n = it.times ? it.times(pick.c) : 1; n > 1; n--) G.addOrder(x.g, x.pid, it.type, pick.c.i);
  return G.addOrder(x.g, x.pid, it.type, pick.c.i, it.detail ? it.detail(pick.c) : '') === null;
}

function plan(x, domain) {
  const st = AI_STRATEGY[domain];
  if (st.late && G.era(x.g) === 'late') return st.late;
  return domain === 'Chaos' ? x.rng.shuffle(st.plan) : st.plan; // Chaos picks its aim by a random roll each round
}

// Before its domain plan, every AI god answers threats and prizes: an evil or would-be god near its lands, a known empty throne,
// and (from the middle era) the ascension rite. Then the primary domain picks 2 actions and the secondary 1; a claimed third domain
// takes the second slot every other round. Anti-runaway: aim one action at a clear leader first.
export function planTurn(g, pid) {
  const rng = makeRng(g.rng);
  const x = context(g, pid, rng);
  x.targetsNear = (c, r) => x.targets.filter((t) => distance(x.w, t.i, c.i) <= r).length;
  const p = g.players[pid];
  const used = () => G.budget(g, pid).actions;
  const max = G.budget(g, pid).max;
  const slots = [p.domains[0], p.domains[2] && g.round % 2 ? p.domains[2] : p.domains[0], p.domains[1] || p.domains[0], p.domains[0], p.domains[1]];
  // A Time god saves an action in the early and middle eras, then spends its savings.
  const spend = p.domains[0] === 'Time' && G.era(g) !== 'late' ? max - 1 : max;
  const room = p.domains.length < MAX_DOMAINS;
  // Nothing comes before a lesser power at the edge of godhood: it gets up to two orders.
  const brink = G.willful(g).some(G.atBrink), curb = () => tryIntent(x, 'bindPower') || tryIntent(x, 'curbPower');
  if (brink && curb()) curb();
  // Its first order each round is the action of one of its domains, each in turn, if any is worth doing.
  if (x.own.length && G.freeFortify(g, pid)) tryIntent(x, 'fortify');
  if (x.own.length) tryIntent(x, 'power', p.domains[g.round % p.domains.length]);
  // Until its secret Tarot card is fulfilled, an AI god gives its next order every round to the card, and its next two in the late era.
  // A godly child looks for its throne before anything else, ranging far until it senses one.
  if (p.child) tryIntent(x, 'claimThrone') || tryIntent(x, 'seekThrone') || tryIntent(x, 'settleFar');
  const card = G.tarot(g, pid);
  if (card && !card.done) {
    for (let n = G.era(g) === 'late' ? 2 : 1; n > 0; n--) TAROT[p.tarot].plan.some((name) => tryIntent(x, name));
  }
  if (room && G.era(g) !== 'early' && x.own.length && G.riteDomains(g).length && rng.die(6) === 1) tryIntent(x, 'ascend');
  if (room) tryIntent(x, 'claimThrone') || tryIntent(x, 'settleThrone');
  const threat = x.w.cells.filter((c) => G.isBeast(c) && c.feature.type !== 'monster' && x.dist(c.i) <= 4);
  if (threat.length) { tryIntent(x, 'fightEvil'); if (threat.some((c) => x.dist(c.i) <= 2) || ['Light', 'Twilight'].some((d) => p.domains.includes(d))) tryIntent(x, 'fightEvil'); }
  if (g.round >= 2 && !G.begetBlock(g, pid)) tryIntent(x, 'beget');
  tryIntent(x, 'aid');
  // Until a lesser power favours it, a god courts one it can reach, so that it can have a child with it.
  const suitor = x.own.length > 0 && !p.child && !G.sired(g, pid, true) && !G.powers(g).some((c) => c.feature.kind !== 'demigod' && c.feature.favor[pid] > 0) && !tryIntent(x, 'woo');
  // It has a child with a lesser power as soon as one favours it, and now and then with its people.
  if (g.round >= 2 && x.own.length && !G.sireBlock(g, pid) && (G.sireMates(g, pid).at(-1)[0] !== 'people' || rng.die(6) === 1)) tryIntent(x, 'sire');
  // It holds down a lesser power that nears godhood.
  if (!brink) curb();
  // A lair next to its towns is cleared with two attacks, not walls that it knocks down again.
  if (tryIntent(x, 'clearLair')) tryIntent(x, 'clearLair');
  // Mortal agency: answer a cult in its own lands, now and then call a cult that worships it, bless a building or raise a legend.
  tryIntent(x, 'stampCult');
  // Two times in three, it answers its peoples' prayer.
  if (rng.die(3) > 1) tryIntent(x, 'prayer');
  // Peace, Spirit and Order gods court lesser powers every round, as does a god that one with no patron favours, to bind it to its service; the rest now and then.
  if (p.domains.some((d) => ['Peace', 'Spirit', 'Order'].includes(d)) || G.willful(g).some((c) => c.feature.patron === null && c.feature.favor[pid] > 0) || rng.die(3) === 1) tryIntent(x, 'court');
  if (rng.die(2) === 1) tryIntent(x, 'callCult');
  if (g.round >= 2 && rng.die(4) === 1) tryIntent(x, 'inspire');
  if (g.round >= 2 && x.own.length >= 2 && !g.legends.some((l) => l.alive && l.god === pid && !l.unbidden) && rng.die(6) <= 2) tryIntent(x, 'legend');
  // Now and then a god of one or two peoples makes another.
  if (g.round >= 2 && x.own.length >= 2 && new Set(x.own.map((c) => c.settlement.people)).size < 3 && rng.die(4) === 1) tryIntent(x, 'newKin');
  // A god with towns outside any state unites them: its first state, or another once it has 6 or more towns.
  const unstated = x.own.filter((c) => c.settlement.state === null).length;
  if (unstated >= 2 && (x.own.length >= 6 || !g.states.some((st) => st.god === pid && st.fallen === null))) tryIntent(x, 'state');
  if (unstated && g.pacts.length) tryIntent(x, 'join');
  // Far from every power that could, it moves closer to one now and then.
  if (suitor && rng.die(3) === 1) tryIntent(x, 'settlePower');
  // Stormriders gain Divine Power from one coastal raid a round, win or lose.
  if (G.trait(g, pid, 'stormriders') && !g.unclaimed.includes('War') && rng.die(2) === 1) tryIntent(x, 'raidCoast');
  // Dragonblooded peoples breathe fire for 1 action, so their god does it far more often.
  if (G.trait(g, pid, 'dragonblooded') && rng.die(2) === 1) tryIntent(x, 'power', 'Draconic');
  const lead = leader(g);
  if (tryIntent(x, 'breakApotheosis')) tryIntent(x, 'breakApotheosis');
  if (lead !== null && (lead !== pid || g.claims?.length) && tryIntent(x, 'attackLeader') && g.claims?.length) tryIntent(x, 'attackLeader');
  while (used() < spend) {
    const d = slots[used()] || p.domains[0];
    if (![...plan(x, d), ...FALLBACK].some((name) => tryIntent(x, name, d))) break;
  }
  g.rng = rng.state();
}
