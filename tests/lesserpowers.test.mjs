// Lesser powers: placement, courting, patrons, boons, demands, wrath, slaying, demigods and Apotheosis. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import { generateWorld, isLand, neighbors, distance } from '../js/world.js';
import { POWER_FAVOR } from '../js/data.js';

function setup(seed = 'powers-a') {
  const g = G.newGame({ names: ['Ana', 'Bo', 'Cy'], rounds: 10, seed });
  g.players.forEach((p, k) => { G.keepDomains(g, k, p.hand.slice(0, 2)); p.godName = `God ${p.name}`; p.people = { name: `${p.name}folk`, race: 'Humans' }; });
  G.finishKeep(g); G.resolveSwap(g); G.finishDraft(g); G.chooseMap(g, g.mapSeeds[0]);
  g.round = 2; g.phase = 'planning';
  return g;
}
const resolve = (g) => { g.clashes = G.findClashes(g); for (const c of g.clashes) c.winner = 'all'; const out = G.resolveRound(g).join('\n'); g.round++; g.phase = 'planning'; return out; };
// A titan on a hex, and a walled town of the god beside it.
function titanBeside(g, pid) {
  const c = g.world.cells.find((x) => isLand(x) && x.relief === 'lowland' && !x.feature && !x.settlement && neighbors(g.world, x.i).every((n) => isLand(g.world.cells[n]) && !g.world.cells[n].settlement && !g.world.cells[n].feature));
  c.feature = { type: 'power', kind: 'titan', name: 'the Old Titan', favor: {}, patron: null };
  const t = g.world.cells[neighbors(g.world, c.i)[0]];
  t.settlement = { name: 'Foot', god: pid, people: 'humans-north', fort: 3, state: null, capital: false, founded: 1, buildings: [] };
  return [c, t];
}

test('maps get 1 lesser power for every 2 gods', () => {
  for (let s = 0; s < 10; s++) assert.equal(generateWorld(`p-${s}`, 6).cells.filter((c) => c.feature?.type === 'power').length, 3);
});

test('courting raises favour; at 3 the god becomes patron, gains 2 Divine Power and the boon', () => {
  const g = setup();
  const [titan, foot] = titanBeside(g, 0);
  assert.match(G.checkOrder(g, 1, 'court', titan.i) || '', /settlement within 3/);
  for (let k = 0; k < 3; k++) { titan.feature.demand = null; G.addOrder(g, 0, 'court', titan.i); var out = resolve(g); } // no demand: +1 a court
  assert.equal(titan.feature.favor[0], 3);
  assert.match(out, /takes God Ana as its patron/);
  const p0 = G.scores(g)[0].power;
  titan.feature.patron = null;
  assert.equal(p0 - G.scores(g)[0].power, 2);
  titan.feature.patron = 0;
  const walls = foot.settlement.fort;
  G.addOrder(g, 0, 'fortify', foot.i);
  const log = resolve(g);
  // Lairs and deeds may move the walls later in the round: count them out.
  const lost = (log.match(/batters Foot \(−1 wall/g) || []).length, gained = (log.match(/Foot raise new walls/g) || []).length;
  assert.equal(foot.settlement.fort, walls + 2 - lost + gained, 'the titan adds a wall to Fortify');
});

test('a rival must outbid the patron, not match it', () => {
  const g = setup('outbid');
  const [titan] = titanBeside(g, 0);
  titan.feature.favor = { 0: 3 }; titan.feature.patron = 0;
  titan.feature.favor[1] = 3;
  resolve(g);
  assert.equal(titan.feature.patron, 0);
  titan.feature.favor[1] = 4;
  assert.match(resolve(g), /takes God Bo as its patron/);
});

test('a court that meets the power\'s demand is worth 2 favour', () => {
  const g = setup('demand');
  const [titan, foot] = titanBeside(g, 0);
  titan.feature.demand = { kind: 'temple' };
  assert.equal(G.demandMet(g, 0, titan), false);
  foot.settlement.buildings = ['temple'];
  assert.equal(G.demandMet(g, 0, titan), true);
  G.addOrder(g, 0, 'court', titan.i);
  assert.match(resolve(g), /meeting its demand \(a temple nearby\) \(favour 2 of 5\)/);
  assert.ok(titan.feature.demand.kind, 'it makes a new demand for next round');
});

test('a power nobody courts turns wrathful, and a court calms it', () => {
  const g = setup('wrath');
  const [titan] = titanBeside(g, 0);
  titan.feature.courted = g.round - 3;
  titan.feature.goal = { kind: 'rise', until: 99 }; // or it might offer a god a child, which calms it
  assert.match(resolve(g), /Old Titan has gone 3 rounds uncourted and turns wrathful/);
  assert.ok(G.isBeast(titan), 'a wrathful power can be fought like a beast');
  G.addOrder(g, 0, 'court', titan.i);
  assert.match(resolve(g), /Its wrath is calmed/);
  assert.equal(titan.feature.wrath, false);
});

test('slaying a power gives Divine Power and a relic, costs its friends Devotion and turns its kin away', () => {
  const g = setup('slay');
  const [titan, foot] = titanBeside(g, 0);
  const kin = g.world.cells.find((x) => isLand(x) && !x.feature && !x.settlement && distance(g.world, x.i, titan.i) > 3);
  kin.feature = { type: 'power', kind: 'titan', name: 'the Second Titan', favor: { 0: 2 }, patron: null };
  titan.feature.favor = { 1: 2 };
  const dev = G.devotion(g, 1);
  let out = '';
  for (let k = 0; k < 20 && titan.feature?.type === 'power'; k++) { titan.feature.courted = g.round; foot.settlement.fort = 3; G.addOrder(g, 0, 'attack', titan.i); out += resolve(g); }
  assert.match(out, /slays the Old Titan! That is worth 4 Divine Power/);
  assert.ok(g.artifacts.some((a) => a.name === 'the Heart of Old Titan' && a.god === 0));
  assert.match(out, /God Bo's peoples mourn the Old Titan/);
  assert.ok(G.devotion(g, 1) < dev + 3, 'Bo lost Devotion');
  assert.equal(kin.feature.favor[0], 0);
});

test('Apotheosis: patron of 3 powers, or of a demigod risen from its own legend', () => {
  const g = setup('apotheosis');
  const free = g.world.cells.filter((x) => isLand(x) && !x.feature && !x.settlement);
  const claims = () => G.claimPaths(g).filter((c) => c.path === 'apotheosis').map((c) => c.id);
  free[0].feature = { type: 'power', kind: 'demigod', name: 'Ira the Ascended', favor: { 1: 3 }, patron: 1, raised: 1 };
  assert.deepEqual(claims(), [1]);
  free[0].feature.raised = 2;
  assert.deepEqual(claims(), []);
  for (const c of [free[1], free[2], free[3]]) c.feature = { type: 'power', kind: 'river', name: 'a river', favor: { 2: 3 }, patron: 2 };
  assert.deepEqual(claims(), [2]);
  free[1].feature.parent = 2;
  assert.deepEqual(claims(), [], 'its own children do not count');
});

test('a legend that lives out a full span may ascend as a demigod', () => {
  const g = setup('ascend');
  const home = g.world.cells.find((x) => isLand(x) && !x.feature && !x.settlement && neighbors(g.world, x.i).filter((n) => isLand(g.world.cells[n])).length >= 4);
  home.settlement = { name: 'Cradle', god: 0, people: 'humans-north', fort: 9, state: null, capital: true, founded: 1, buildings: [] };
  let out = '';
  const ascend = POWER_FAVOR.ascend;
  POWER_FAVOR.ascend = 1; // every roll ascends, so the test does not hang on the die
  for (let k = 0; k < 5 && !/ascends as a demigod/.test(out); k++) {
    g.legends.push({ name: `Hero ${k}`, kind: 'builder', god: 0, hex: home.i, born: g.round - 2, dies: g.round, alive: true });
    out += resolve(g);
  }
  POWER_FAVOR.ascend = ascend;
  assert.match(out, /ascends as a demigod at .*, with God Ana as patron/);
  const d = G.powers(g, 'demigod').find((c) => c.feature.raised === 0);
  assert.equal(d.feature.patron, 0);
});
