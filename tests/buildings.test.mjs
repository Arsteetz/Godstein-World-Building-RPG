// The newer buildings (library, market hall, harbor, barrow), the sage, merchant prince and explorer, and the Faith win. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import { isLand, neighbors } from '../js/world.js';

function setup(seed = 'buildings') {
  const g = G.newGame({ names: ['Ana', 'Bo'], rounds: 10, seed });
  g.players.forEach((p, k) => { G.keepDomains(g, k, p.hand.slice(0, 2)); p.godName = `God ${p.name}`; p.people = { name: `${p.name}folk`, race: 'Humans' }; });
  G.finishKeep(g); G.resolveSwap(g); G.finishDraft(g); G.chooseMap(g, g.mapSeeds[0]);
  g.round = 2; g.phase = 'planning';
  return g;
}
const inland = (g) => g.world.cells.filter((c) => isLand(c) && c.relief === 'lowland' && !c.feature && !c.settlement && neighbors(g.world, c.i).every((n) => isLand(g.world.cells[n]) && !g.world.cells[n].settlement));
const town = (cell, pid, extra = {}) => { cell.settlement = { name: `T${cell.i}`, god: pid, people: 'humans-north', fort: 0, state: null, capital: false, founded: 1, buildings: [], ...extra }; return cell; };
const resolve = (g) => { g.clashes = G.findClashes(g); for (const c of g.clashes) c.winner = 'all'; return G.resolveRound(g).join('\n'); };

test('a capital holds 3 buildings, other settlements 2, and a harbor needs the coast', () => {
  const g = setup();
  const [a, b] = inland(g);
  town(a, 0, { buildings: ['castle', 'temple'] });
  assert.match(G.checkOrder(g, 0, 'inspire', a.i), /at most 2 buildings/);
  a.settlement.capital = true;
  assert.equal(G.checkOrder(g, 0, 'inspire', a.i), null);
  town(b, 0);
  assert.equal(G.buildingWeights(g, 0, b).harbor, 0, 'no harbor inland');
  G.addOrder(g, 0, 'inspire', b.i, 'harbor');
  assert.match(resolve(g), /a harbor needs the coast/);
});

test('a market hall is worth 1 Divine Power, and 1 more with a pact', () => {
  const g = setup('market');
  const [a] = inland(g);
  town(a, 0);
  const p0 = G.scores(g)[0].power;
  a.settlement.buildings = ['market'];
  assert.equal(G.scores(g)[0].power, p0 + 1);
  G.makePact(g, 0, 1);
  const withPact = G.scores(g)[0].power;
  a.settlement.buildings = [];
  assert.equal(withPact - G.scores(g)[0].power, 2);
});

test('sages, merchant princes and explorers act', () => {
  const g = setup('kinds');
  const [a] = inland(g);
  town(a, 0);
  for (const [kind, name] of [['sage', 'Odile'], ['merchant', 'Rusk'], ['explorer', 'Wren']]) g.legends.push({ name, kind, god: 0, hex: a.i, born: 1, dies: 9, alive: true });
  const out = resolve(g);
  assert.match(out, /The sage Odile counsels/);
  assert.match(out, /merchant prince Rusk come home .*\(\+1 Divine Power\)/);
  assert.match(out, /The explorer Wren (leads settlers|maps the lands)/);
});

test('Faith is claimed with peoples on enough of the land, 3 temples and Fervent Devotion', () => {
  const g = setup('faith');
  const land = g.world.cells.filter(isLand);
  inland(g).slice(0, 3).forEach((c) => town(c, 0, { buildings: ['temple'] }));
  for (const c of land.filter((x) => !x.settlement).slice(0, Math.ceil(land.length * G.FAITH.land))) c.people = 'humans-north';
  g.world.peoples.find((x) => x.id === 'humans-north').god = 0;
  g.players[0].devotion = 7;
  assert.ok(!G.claimPaths(g).some((c) => c.path === 'faith'), 'Devotion 7 is not enough');
  g.players[0].devotion = 8;
  assert.ok(G.claimPaths(g).some((c) => c.id === 0 && c.path === 'faith'));
});
