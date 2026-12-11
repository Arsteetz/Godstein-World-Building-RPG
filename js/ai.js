// AI gods for solo play (PD section 8): hidden domains, a 2+1 action split from the domain priority table,
// target order (goal, favored terrain, nearest), diplomacy stances, honesty rolls and the anti-runaway rule. No DOM here.
import { makeRng } from './rng.js';
import * as G from './game.js';
import { AI_STRATEGY, FRIENDLY_PAIRS, RIVAL_PAIRS, PACT_KEEPERS, PACT_BREAKERS, AI_GOD_NAMES, AI_EPITHETS, ALIGNMENTS, GOD_TERRAINS, BIOMES, LEGEND_KINDS } from './data.js';
import { neighbors, distance, isLand } from './world.js';

const FALLBACK = ['settle', 'fortify', 'state', 'landmark'];
const OFFERS_PACTS = ['Peace', 'Order', 'Commerce', 'Trickery', 'Infernal']; // Trickery and Infernal offer pacts they may not keep
const TERRAIN_BIOME = { forest: 'forest', plains: 'grassland', swamp: 'swamp', island: 'grassland', mountain: 'hills' };
const ARTIFACT_NOUNS = ['Crown', 'Blade', 'Chalice', 'Lantern', 'Horn', 'Mirror', 'Spear', 'Tome'];
const HERO_NAMES = ['Aldric', 'Sefa', 'Morn', 'Ilya', 'Tamsin', 'Garrow', 'Odile', 'Rusk'];

// Each AI god keeps 2 of its 3 dealt cards at random (the first is its primary domain) and fills its god sheet from the table.
export function setupAis(g) {
  const rng = makeRng(g.rng);
  const used = new Set(g.players.filter((p) => !p.ai).map((p) => p.letter));
  const names = rng.shuffle(AI_GOD_NAMES);
  const epithets = rng.shuffle(AI_EPITHETS);
  for (const p of g.players.filter((x) => x.ai)) {
    const keep = rng.shuffle(p.hand).slice(0, 2);
    const name = names.find((n) => !used.has(n[0])) || names[0];
    names.splice(names.indexOf(name), 1);
    used.add(name[0]);
    const [a, b] = keep.map((d) => AI_STRATEGY[d]);
    Object.assign(p, {
      domains: keep, discarded: p.hand.find((d) => !keep.includes(d)), godName: `${name} ${epithets.pop()}`, letter: name[0],
      alignment: rng.pick(ALIGNMENTS), followers: a.people, artifact: '', strong: a.terrain,
      weak: rng.pick(GOD_TERRAINS.filter((t) => t !== a.terrain && t !== b.terrain)), lore: `${a.archetype} and ${b.archetype}.`,
    });
  }
  g.rng = rng.state();
}

// Skips AI turns in the draft (call after changing draftIndex).
export function skipAiDraft(g) {
  while (g.players[g.draftIndex]?.ai) g.draftIndex++;
  if (g.draftIndex >= g.players.length) G.finishDraft(g);
}

// With Nature, an AI god picks the world with the most hexes of its favored terrain.
export function pickMap(g, p) {
  const fit = (seed) => G.previewWorld(g, seed).cells.filter((c) => isLand(c) && favored(p, c)).length;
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
export function proposePact(g, from, to) {
  const rng = makeRng(g.rng);
  const st = stance(g, to, from);
  const mod = (st === 'friendly' ? 3 : st === 'rival' ? -3 : 0) + (g.players[to].domains.some((d) => PACT_KEEPERS.includes(d)) ? 1 : 0);
  const roll = rng.die(6) + rng.die(6);
  g.rng = rng.state();
  (g.asked ||= []).push(to);
  const accepted = roll + mod >= 8;
  if (accepted) G.makePact(g, from, to);
  return { accepted, roll, mod, stance: st };
}

function startDiplomacy(g) {
  g.asked = [];
  g.offers = [];
  const ais = g.players.filter((p) => p.ai);
  const humans = g.players.filter((p) => !p.ai);
  for (const a of ais) {
    for (const h of humans) {
      const liar = a.domains.some((d) => d === 'Trickery' || d === 'Infernal');
      if (!G.hasPact(g, a.id, h.id) && a.domains.some((d) => OFFERS_PACTS.includes(d)) && (liar || stance(g, a.id, h.id) !== 'rival')) g.offers.push({ from: a.id, to: h.id });
    }
  }
  // AI gods that like each other try for a pact too.
  for (const a of ais) for (const b of ais) {
    if (a.id < b.id && !G.hasPact(g, a.id, b.id) && stance(g, a.id, b.id) === 'friendly' && stance(g, b.id, a.id) === 'friendly') proposePact(g, a.id, b.id);
  }
  g.asked = [];
}

// ---------- Planning ----------

const favored = (p, c) => BIOMES[c.biome].terrain === p.strong || (p.strong === 'mountain' && c.relief !== 'lowland') || (p.strong === 'island' && !!c.coastal);

export function leader(g) {
  const s = G.scores(g).sort((a, b) => b.power - a.power);
  if (s.length < 2) return null;
  const [top, next] = s;
  return top.power >= 4 && top.power - next.power >= 3 && top.power >= next.power * 1.5 ? top.id : null;
}

function context(g, pid, rng) {
  const w = g.world;
  const p = g.players[pid];
  for (const c of w.cells) c.coastal = isLand(c) && (c.river || neighbors(w, c.i).some((n) => w.cells[n].water === 'ocean'));
  const own = w.cells.filter((c) => c.settlement?.god === pid);
  if (p.home === undefined) {
    const others = w.cells.filter((c) => c.settlement || g.players.some((q) => q.home === c.i)).map((c) => c.i);
    const spot = (c) => (favored(p, c) ? 3 : 0) + Math.min(8, ...others.map((o) => distance(w, o, c.i)));
    p.home = rng.shuffle(w.cells.filter((c) => isLand(c) && c.relief !== 'mountains')).slice(0, 60).reduce((a, b) => (spot(b) > spot(a) ? b : a)).i;
  }
  const anchors = own.length ? own.map((c) => c.i) : [p.home];
  const breaker = Math.min(7, ...p.domains.map((d) => PACT_BREAKERS[d] || 7));
  const breaksPacts = !p.domains.some((d) => PACT_KEEPERS.includes(d)) && breaker <= 6 && rng.die(6) >= breaker;
  const ctx = {
    g, w, p, pid, rng, own, breaksPacts,
    dist: (i) => Math.min(...anchors.map((a) => distance(w, a, i))),
    orderedHexes: () => new Set(G.ordersFor(g, pid).map((o) => o.hex)),
  };
  // Settlements this god may attack: not its own, within reach, not guarded by a pact it keeps this round.
  ctx.targets = own.length ? w.cells.filter((c) => c.settlement && c.settlement.god !== pid && ctx.dist(c.i) <= 6 && G.defense(g, c.i) <= 4
    && !(c.settlement.god !== null && G.hasPact(g, pid, c.settlement.god) && !breaksPacts)) : [];
  ctx.of = (gods) => ctx.targets.filter((c) => gods.includes(c.settlement.god));
  return ctx;
}

const recent = (g, f) => (g.grudges || []).filter((x) => x.round >= g.round - 2 && f(x));

// Each intent returns { type, cands, goal(cell), detail(cell) }; goal is "serves the domain's goal", higher is better.
const INTENTS = {
  settle: (x) => settleIntent(x, () => 0),
  settleMagic: (x) => settleIntent(x, (c) => ([c, ...neighbors(x.w, c.i).map((n) => x.w.cells[n])].some((y) => y.ley || ['ruins', 'volcano', 'chasm', 'rift'].includes(y.feature?.type)) ? 3 : 0)),
  settleCoast: (x) => settleIntent(x, (c) => (c.coastal ? 3 : 0)),
  settleUnder: (x) => settleIntent(x, (c) => (c.relief === 'hills' || c.feature?.type === 'chasm' || neighbors(x.w, c.i).some((n) => x.w.cells[n].relief === 'mountains') ? 3 : 0)),
  settleRuins: (x) => settleIntent(x, (c) => (c.feature?.type === 'ruins' && !c.feature.explored ? 5 : neighbors(x.w, c.i).some((n) => x.w.cells[n].feature?.type === 'ruins') ? 2 : 0)),
  settleFar: (x) => settleIntent(x, (c) => Math.min(6, x.dist(c.i))),
  spawn: (x) => ({
    type: 'spawn', cands: x.p.chosen === null || (x.p.domains.includes('Life') && x.g.round % 2) ? x.w.cells.filter((c) => isLand(c) && !c.settlement && !c.people && !x.orderedHexes().has(c.i)) : [],
    goal: (c) => (x.dist(c.i) <= 2 ? 1 : 0), detail: () => (x.p.chosen === null ? x.p.followers : ''),
  }),
  fortify: (x) => ({ type: 'fortify', cands: x.own, goal: (c) => (x.targetsNear(c, 2) ? 2 : 0) - c.settlement.fort }),
  fortifyBorder: (x) => ({ type: 'fortify', cands: x.own, goal: (c) => x.targetsNear(c, 3) * 2 - c.settlement.fort }),
  fortifyEvent: (x) => ({ type: 'fortify', cands: x.own, goal: (c) => -Math.min(...dangers(x).map((d) => distance(x.w, d, c.i)), 9) - c.settlement.fort }),
  state: (x) => ({ type: 'state', cands: x.own.filter((c) => c.settlement.state === null), goal: (c) => x.own.filter((o) => o.settlement.state === null && distance(x.w, o.i, c.i) <= 3).length }),
  artifact: (x) => ({ type: 'artifact', cands: x.own, goal: (c) => G.defense(x.g, c.i), detail: () => `${x.rng.pick(ARTIFACT_NOUNS)} of ${x.p.godName.split(' ')[0]}` }),
  legend: (x) => ({ type: 'legend', cands: x.own, goal: () => 0, detail: () => `${x.rng.pick(LEGEND_KINDS)}: ${x.rng.pick(HERO_NAMES)}` }),
  landmark: (x) => ({ type: 'landmark', cands: x.own.flatMap((c) => [c, ...neighbors(x.w, c.i).map((n) => x.w.cells[n])]).filter((c) => !c.landmark && isLand(c)),
    goal: (c) => (c.settlement ? 1 : 0), detail: () => `Temple of ${x.p.godName.split(' ')[0]}` }),
  shape: (x) => {
    const to = x.p.domains.includes('Chaos') ? x.rng.pick(['hills', 'swamp', 'desert', 'forest']) : TERRAIN_BIOME[x.p.strong];
    return { type: 'shape', cands: x.own.flatMap((c) => [c, ...neighbors(x.w, c.i).map((n) => x.w.cells[n])]).filter((c) => isLand(c) && c.biome !== to && (to !== 'hills' || c.relief === 'lowland')),
      goal: () => 0, detail: () => to };
  },
  attackNearest: (x) => attack(x, x.targets),
  attackWeakest: (x) => attack(x, x.targets, (c) => -G.defense(x.g, c.i)),
  attackLeader: (x) => attack(x, x.of([leader(x.g)])),
  attackDark: (x) => attack(x, x.of(x.g.players.filter((q) => q.domains.some((d) => ['Darkness', 'Infernal', 'Death'].includes(d))).map((q) => q.id))),
  attackPeople: (x) => attack(x, x.targets.filter((c) => c.settlement.god !== null), (c) => (x.g.players.some((q) => q.chosen === c.settlement.people) ? 2 : 0)),
  attackSprawl: (x) => {
    const counts = x.g.players.map((q) => x.w.cells.filter((c) => c.settlement?.god === q.id).length);
    const big = counts.indexOf(Math.max(...counts));
    return attack(x, big !== x.pid && counts[big] >= 5 && counts[big] >= counts[x.pid] + 2 ? x.of([big]) : []);
  },
  attackGrudge: (x) => attack(x, x.of(recent(x.g, (r) => r.on === x.pid).map((r) => r.by))),
  attackBetrayer: (x) => attack(x, x.of((x.g.betrayers || []).filter((b) => b !== x.pid))),
  attackAggressor: (x) => {
    const n = {};
    for (const r of recent(x.g, (r) => r.by !== x.pid)) n[r.by] = (n[r.by] || 0) + 1;
    const worst = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
    return attack(x, worst && worst[1] >= 2 ? x.of([+worst[0]]) : []);
  },
  attackCoast: (x) => attack(x, x.targets.filter((c) => c.coastal)),
  attackArtifact: (x) => attack(x, x.targets.filter((c) => x.g.artifacts.some((a) => a.hex === c.i))),
  attackMonster: (x) => attack(x, x.own.length ? x.w.cells.filter((c) => (c.feature?.type === 'monster' || (c.feature?.type === 'evil' && c.feature.awake)) && x.dist(c.i) <= 6) : []),
};

function settleIntent(x, extra) {
  const nearFoe = (c) => neighbors(x.w, c.i).some((n) => { const s = x.w.cells[n].settlement; return s && s.god !== x.pid; });
  const mine = x.orderedHexes();
  return {
    type: 'settle',
    cands: x.w.cells.filter((c) => isLand(c) && !c.settlement && c.relief !== 'mountains' && !mine.has(c.i)),
    goal: (c) => extra(c) + (x.own.length && x.dist(c.i) >= 2 ? 1 : 0) - (nearFoe(c) ? 2 : 0) - (G.actionCost(x.g, x.pid, 'settle', c.i) - 1) * 2,
  };
}

const attack = (x, cands, goal = () => 0) => ({ type: 'attack', cands, goal });

function dangers(x) {
  const out = x.w.cells.filter((c) => c.feature?.type === 'monster' || (c.feature?.type === 'evil' && c.feature.awake)).map((c) => c.i);
  if (x.g.event) out.push(x.g.event.hex);
  return out;
}

function tryIntent(x, name) {
  const it = INTENTS[name](x);
  const fav = (c) => (favored(x.p, c) ? 1 : 0);
  // Target order: the domain's goal, then the god's favored terrain, then the nearest hex.
  const pick = it.cands.filter((c) => !G.checkOrder(x.g, x.pid, it.type, c.i))
    .map((c) => ({ c, k: [it.goal(c), fav(c), -x.dist(c.i)] }))
    .sort((a, b) => b.k[0] - a.k[0] || b.k[1] - a.k[1] || b.k[2] - a.k[2])[0];
  if (!pick) return false;
  return G.addOrder(x.g, x.pid, it.type, pick.c.i, it.detail ? it.detail(pick.c) : '') === null;
}

function plan(x, domain) {
  const st = AI_STRATEGY[domain];
  if (st.late && G.era(x.g) === 'late') return st.late;
  return domain === 'Chaos' ? x.rng.shuffle(st.plan) : st.plan; // Chaos picks its aim by a random roll each round
}

// Primary domain picks 2 actions, secondary 1. Anti-runaway: aim one action at a clear leader first.
export function planTurn(g, pid) {
  const rng = makeRng(g.rng);
  const x = context(g, pid, rng);
  x.targetsNear = (c, r) => x.targets.filter((t) => distance(x.w, t.i, c.i) <= r).length;
  const p = g.players[pid];
  const slots = [p.domains[0], p.domains[0], p.domains[1]];
  const lead = leader(g);
  if (lead !== null && lead !== pid) tryIntent(x, 'attackLeader');
  for (let used = G.budget(g, pid).actions; used < G.MAX_ACTIONS; used = G.budget(g, pid).actions) {
    if (![...plan(x, slots[used]), ...FALLBACK].some((name) => tryIntent(x, name))) break;
  }
  for (const c of x.w.cells) delete c.coastal;
  g.rng = rng.state();
}
