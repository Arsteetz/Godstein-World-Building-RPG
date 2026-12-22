// Abilities that used to repeat another one, and overlaps that add up. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import { isLand, neighbors, distance } from '../js/world.js';
import { MORTAL_DEEDS } from '../js/data.js';

MORTAL_DEEDS.max = 0; // peoples do no deeds here: a random wall or migration would blur the ability under test

function setup(seed, domains, traits = [], round = 3) {
  const g = G.newGame({ names: ['Ana', 'Bo', 'Cy'], rounds: 12, seed });
  g.players.forEach((p, k) => { G.keepDomains(g, k, domains[k] || ['Commerce', 'Spirit']); p.godName = `God ${p.name}`; p.people = { name: `${p.name}folk`, race: 'Humans' }; p.traits = traits[k] || []; });
  G.finishKeep(g); G.resolveSwap(g); G.finishDraft(g);
  g.players.forEach((p, k) => { p.domains = domains[k] || ['Commerce', 'Spirit']; });
  G.chooseMap(g, g.mapSeeds[0]);
  g.unclaimed = [];
  g.artifacts = [];
  for (const c of g.world.cells) { c.feature = null; c.people = null; c.settlement = null; c.ley = false; }
  g.phase = 'planning';
  g.round = round;
  return g;
}
const nbrs = (g, c) => neighbors(g.world, c.i).map((n) => g.world.cells[n]);
const spots = (g) => g.world.cells.filter((c) => isLand(c) && nbrs(g, c).length === 6 && nbrs(g, c).every(isLand));
const coast = (g) => g.world.cells.filter((c) => G.coastal(g.world, c));
const town = (g, pid, c, fort = 0) => { c.relief = 'lowland'; c.biome = 'grassland'; c.settlement = { name: `T${c.i}`, god: pid, people: 'x', fort, state: null, capital: false, founded: 1 }; return c; };
const order = (g, pid, type, hex, detail = '', n = 1) => { (g.orders[pid] ||= []).push(...Array.from({ length: n }, () => ({ type, hex, detail, cost: 1 }))); };
const resolve = (g) => { g.clashes = []; const out = G.resolveRound(g); g.phase = 'planning'; return out.join(' '); };
const relic = (g, pid, c, effect) => g.artifacts.push({ id: g.artifacts.length, name: `the ${effect}`, effect, type: 'armor', god: pid, hex: c.i, origin: 'Made', round: 1 });
const lair = (c, more = {}) => { c.feature = { type: 'monster', name: 'beast lair', ...more }; };

test('Wardens keep their walls when they repel an attack', () => {
  for (const [traits, fort] of [[['wardens'], 9], [[], 8]]) {
    const g = setup('wardens', [], [[], traits]);
    const c = town(g, 1, spots(g)[0], 9);
    order(g, 0, 'attack', c.i);
    assert.match(resolve(g), /is repelled/);
    assert.equal(c.settlement.fort, fort);
  }
});

test('Stormriders plunder a rival coast once a round, even when repelled', () => {
  const g = setup('riders', [], [['stormriders']]);
  const [a, b] = [coast(g)[0], coast(g).find((c) => distance(g.world, c.i, coast(g)[0].i) > 4)];
  town(g, 1, a, 9); town(g, 1, b, 9);
  order(g, 0, 'attack', a.i); order(g, 0, 'attack', b.i);
  assert.equal(resolve(g).match(/plunder the coast/g).length, 1);
});

test('Firebrands burn a woodland hex beside the town they attack', () => {
  const g = setup('brands', [], [['firebrands']]);
  const c = town(g, 1, spots(g)[0], 9);
  for (const n of nbrs(g, c)) n.biome = 'grassland';
  nbrs(g, c)[0].biome = 'forest';
  order(g, 0, 'attack', c.i);
  resolve(g);
  assert.equal(nbrs(g, c)[0].biome, 'grassland');
  assert.equal(g.players[0].tally.burned, 1);
});

test('Werefolk turn the tribes around a town they conquer, on a full moon only', () => {
  for (const [round, bitten] of [[4, true], [3, false]]) {
    const g = setup('were', [], [['werefolk']], round);
    const c = town(g, 1, spots(g)[0]);
    nbrs(g, c).forEach((n) => { n.people = 'x'; });
    order(g, 0, 'attack', c.i, '', 9);
    const text = resolve(g);
    assert.match(text, /conquers/);
    assert.equal(/The bite spreads/.test(text), bitten);
  }
});

test('Smiths carry artifacts out of a town that falls', () => {
  for (const [traits, keeper] of [[['smiths'], 1], [[], 0]]) {
    const g = setup('smiths', [], [[], traits]);
    const a = town(g, 1, spots(g)[0]);
    const b = town(g, 1, spots(g).find((c) => distance(g.world, c.i, a.i) > 4));
    relic(g, 1, a, 'crown');
    order(g, 0, 'attack', a.i, '', 9);
    assert.match(resolve(g), /conquers/);
    assert.equal(g.artifacts[0].god, keeper);
    assert.equal(g.artifacts[0].hex, keeper === 1 ? b.i : a.i);
  }
});

test('Dragonblooded peoples breathe fire for 1 action', () => {
  const g = setup('blooded', [['Draconic', 'Spirit'], ['Draconic', 'Spirit']], [['dragonblooded']]);
  assert.equal(G.actionCost(g, 0, 'dragonfire', 0), 1);
  assert.equal(G.actionCost(g, 1, 'dragonfire', 0), 2);
});

test('Delvers join high towns in a state from 5 hexes apart', () => {
  const g = setup('delvers', [], [['delvers']]);
  const w = g.world;
  const a = spots(g)[0], b = spots(g).find((c) => distance(w, c.i, a.i) === 5);
  town(g, 0, a); town(g, 0, b);
  assert.equal(G.stateMembers(g, a.i, 0).length, 1);
  a.relief = b.relief = 'hills';
  assert.equal(G.stateMembers(g, a.i, 0).length, 2);
  g.players[0].traits = [];
  assert.equal(G.stateMembers(g, a.i, 0).length, 1);
});

test('Wildfolk fill the free woods around a new woodland town', () => {
  const g = setup('wild', [], [['wildfolk']]);
  const c = spots(g)[0];
  for (const n of [c, ...nbrs(g, c)]) { n.biome = 'forest'; n.relief = 'lowland'; }
  order(g, 0, 'settle', c.i);
  resolve(g);
  assert.ok(nbrs(g, c).every((n) => n.people === g.players[0].chosen));
});

test('Loremasters earn Divine Power for what they uncover, and Knowledge sees 2 hexes while Darkness is unclaimed', () => {
  const g = setup('lore', [['Knowledge', 'Spirit']], [['loremasters']]);
  g.unclaimed = ['Darkness'];
  const c = spots(g)[0];
  const far = g.world.cells.find((x) => isLand(x) && distance(g.world, x.i, c.i) === 2);
  Object.assign(c, { biome: 'grassland', relief: 'lowland' });
  far.feature = { type: 'wonder', name: 'Weather Stone', hidden: true };
  order(g, 0, 'settle', c.i);
  assert.match(resolve(g), /loremasters write it down/);
  assert.equal(far.feature.hidden, false);
});

test('Augurs gain 2 Divine Power when an event strikes their own town', () => {
  const g = setup('augurs', [], [['augurs']]);
  const c = town(g, 0, spots(g)[0], 5);
  g.omen = { round: g.round, id: 'plenty', hex: c.i };
  G.rollEvent(g);
  assert.ok(g.event.outcome.some((t) => /augurs had read the signs/.test(t)));
});

test('Beasts spare Sunborn towns, and a colossus with a patron pins them', () => {
  const hits = (traits, colossus) => {
    let n = 0;
    for (let k = 0; k < 12; k++) {
      const g = setup(`beast${k}`, [], [traits]);
      const c = town(g, 0, spots(g)[0], 5);
      lair(nbrs(g, c)[0]);
      if (colossus) nbrs(g, c)[3].feature = { type: 'power', kind: 'colossus', name: 'the Colossus', favor: { 1: 3 }, patron: 1, born: 3 };
      n += (resolve(g).match(/beast lair at .*? batters/g) || []).length;
    }
    return n;
  };
  assert.ok(hits([], false) > 0);
  assert.equal(hits(['sunborn'], false), 0);
  assert.equal(hits([], true), 0);
});

test('Golden scales pay for open routes at their settlement, 3 at most', () => {
  const g = setup('scales', [['Commerce', 'Spirit']]);
  const c = town(g, 0, spots(g)[0]);
  const trade = () => G.scores(g)[0].bonus?.trade ?? G.scores(g)[0].power;
  relic(g, 0, c, 'scales');
  g.world.routes = [];
  const base = trade();
  const r = (b, cut = false) => ({ key: `${b}`, a: c.i, b, cut, kind: 'road' });
  g.world.routes = [r(1), r(2, true)];
  assert.equal(trade() - base, 1);
  g.world.routes = [r(1), r(2), r(3), r(4)];
  assert.equal(trade() - base, 3);
});

test('An Infernal rift pays and lets out hordes that spare its god; an Arcana rift stays shut', () => {
  const hordes = (domain) => {
    const found = [];
    for (let k = 0; k < 12; k++) {
      const g = setup(`rift${k}`, [[domain, 'Spirit']]);
      const c = town(g, 0, spots(g)[0], 3);
      nbrs(g, c)[0].feature = { type: 'rift', name: 'planar rift' };
      assert.match(resolve(g), /holds the rift/);
      found.push(...g.world.cells.filter((x) => x.feature?.type === 'monster'));
    }
    return found;
  };
  const mine = hordes('Infernal');
  assert.ok(mine.length > 0 && mine.every((c) => c.feature.tamer === 0));
  assert.equal(hordes('Arcana').length, 0);
});

test('Tempest and Seafarers both defend the coast', () => {
  const d = (domain, traits) => { const g = setup('coast', [[domain, 'Spirit']], [traits]); return G.defense(g, town(g, 0, coast(g)[0]).i); };
  const plain = d('Commerce', []);
  assert.equal(d('Tempest', []) - plain, 1);
  assert.equal(d('Tempest', ['seafarers']) - plain, 2);
});

test('A second reason to spread reaches a second hex', () => {
  const grown = (domain, traits) => {
    const g = setup('spread', [[domain, 'Spirit']], [traits]);
    const c = town(g, 0, spots(g)[0]);
    for (const n of nbrs(g, c)) Object.assign(n, { biome: 'grassland', relief: 'lowland' });
    resolve(g);
    return nbrs(g, c).filter((n) => n.people === 'x').length;
  };
  assert.equal(grown('Life', []), 1);
  assert.equal(grown('Life', ['fertile']), 2);
});

test('A spare artifact discount pays 1 Divine Power', () => {
  const g = setup('spare', [['Forge', 'Spirit']]);
  const c = town(g, 0, spots(g)[0]);
  order(g, 0, 'artifact', c.i, 'crown|the Plain Crown');
  assert.doesNotMatch(resolve(g), /came so easily/);
  c.settlement.buildings = ['school'];
  assert.equal(G.actionCost(g, 0, 'artifact', c.i), 1);
  g.orders = {};
  order(g, 0, 'artifact', c.i, 'crown|the Spare Crown');
  assert.match(resolve(g), /came so easily/);
});
