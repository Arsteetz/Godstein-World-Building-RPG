// The wonders from world myth: where they stand and what they do. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import { WONDERS, WONDER_TEXT } from '../js/data.js';
import { generateWorld, isLand, neighbors, distance } from '../js/world.js';

function setup(seed = 'wonders') {
  const g = G.newGame({ names: ['Ana', 'Bo', 'Cy'], rounds: 10, seed });
  g.players.forEach((p, k) => { G.keepDomains(g, k, p.hand.slice(0, 2)); p.godName = `God ${p.name}`; p.people = { name: `${p.name}folk`, race: 'Humans' }; });
  G.finishKeep(g); G.resolveSwap(g); G.finishDraft(g); G.chooseMap(g, g.mapSeeds[0]);
  g.phase = 'planning';
  return g;
}
const lowland = (g) => g.world.cells.filter((c) => isLand(c) && c.relief === 'lowland' && !c.feature && !c.settlement && !c.river && neighbors(g.world, c.i).every((n) => isLand(g.world.cells[n])));
const town = (cell, pid, name = `T${cell.i}`) => { cell.settlement = { name, god: pid, people: 'humans-north', fort: 0, state: null, capital: false, founded: 1, buildings: [] }; return cell; };
// Puts a found wonder next to a god's town, so that god holds it.
const wonderBy = (g, name, cell, pid) => { const t = g.world.cells[neighbors(g.world, cell.i).find((n) => isLand(g.world.cells[n]) && !g.world.cells[n].settlement)]; t.feature = { type: 'wonder', name, hidden: false }; town(cell, pid); return t; };

test('every wonder has text, and maps place each myth wonder on its own kind of site', () => {
  for (const w of WONDERS) assert.ok(WONDER_TEXT[w], w);
  for (let s = 0; s < 30; s++) {
    const w = generateWorld(`site-${s}`, 6);
    for (const c of w.cells.filter((x) => x.feature?.type === 'wonder')) {
      if (c.feature.name === 'World Tree') assert.equal(c.biome, 'forest');
      if (c.feature.name === 'Hall of the Fallen') assert.equal(c.relief, 'hills');
      if (c.feature.name === 'River of the Dead') assert.ok(c.river);
    }
  }
});

test('the Bridge of Judgment punishes an oath-breaker and pays its holder', () => {
  const g = setup();
  wonderBy(g, 'Bridge of Judgment', lowland(g)[0], 2);
  G.makePact(g, 0, 1);
  const p0 = G.scores(g).map((x) => x.power);
  G.breakPact(g, 0, 1);
  const p1 = G.scores(g).map((x) => x.power);
  assert.equal(p1[0] - p0[0], -2);
  assert.equal(p1[2] - p0[2], 1);
});

test('the Hidden Kingdom turns away attacks from far-off gods', () => {
  const g = setup('hidden');
  const land = lowland(g);
  wonderBy(g, 'Hidden Kingdom', land[0], 1);
  const far = land.find((c) => !c.settlement && distance(g.world, c.i, land[0].i) > 5);
  town(far, 0);
  assert.match(G.checkOrder(g, 0, 'attack', land[0].i) || '', /Hidden Kingdom/);
});

test('the Garden bears golden fruit, the Mill grinds salt between two gods, and the City of Gold is worth 4', () => {
  const g = setup('batch2');
  const land = lowland(g);
  const garden = wonderBy(g, 'Garden of Golden Fruit', land[0], 0);
  g.round = 3;
  g.clashes = [];
  const out = G.resolveRound(g).join('\n');
  assert.match(out, /bears a golden apple for God Ana/);
  assert.equal(g.artifacts.at(-1).type, 'regalia');
  assert.equal(g.artifacts.at(-1).id, garden.feature.fruit);
  const far = land.filter((c) => !c.settlement && distance(g.world, c.i, land[0].i) > 4);
  const mill = wonderBy(g, 'Mill of Plenty', far[0], 1);
  const other = g.world.cells[neighbors(g.world, mill.i).find((n) => isLand(g.world.cells[n]) && !g.world.cells[n].settlement && !g.world.cells[n].feature)];
  other.settlement = { name: 'Rival', god: 2, people: 'humans-north', fort: 2, state: null, capital: false, founded: 1, buildings: [] };
  g.phase = 'planning'; g.round = 4;
  assert.match(G.resolveRound(g).join('\n'), /grinds salt/);
  const gold = wonderBy(g, 'City of Gold', far.find((c) => !c.settlement && distance(g.world, c.i, mill.i) > 3), 2);
  const withGold = G.scores(g)[2].power;
  gold.feature = null;
  assert.equal(withGold - G.scores(g)[2].power, 4);
});

test('holding 4 wonders is a claim to Wonders of the world', () => {
  const g = setup('four');
  const land = lowland(g).filter((c, k, all) => all.slice(0, k).every((x) => distance(g.world, x.i, c.i) > 2)).slice(0, 4);
  for (const c of land) wonderBy(g, 'Weather Stone', c, 1);
  assert.ok(G.claimPaths(g).some((c) => c.id === 1 && c.path === 'wonders'));
});

test('batch 3 wonders stand on their own kinds of site', () => {
  for (let s = 0; s < 30; s++) {
    const w = generateWorld(`site3-${s}`, 6);
    for (const c of w.cells.filter((x) => x.feature?.type === 'wonder')) {
      if (c.feature.name === 'Land Beyond the North Wind') assert.equal(c.biome, 'tundra');
      if (c.feature.name === 'Paradise of Rain') assert.equal(c.biome, 'jungle');
      if (['Labyrinth', 'Oracle\'s Cleft', 'Place of Emergence'].includes(c.feature.name)) assert.equal(c.relief, 'hills');
      if (c.feature.name === 'Forge Beneath the Mountain') assert.ok(neighbors(w, c.i).some((n) => w.cells[n].feature?.type === 'volcano'));
    }
  }
});

test('the Labyrinth turns back weak attacks, and the Forge Beneath the Mountain strikes a twin', () => {
  const g = setup('batch3');
  const land = lowland(g);
  wonderBy(g, 'Labyrinth', land[0], 1);
  const near = land.find((c) => !c.settlement && distance(g.world, c.i, land[0].i) === 2);
  town(near, 0);
  g.round = 2; g.clashes = [];
  G.addOrder(g, 0, 'attack', land[0].i);
  assert.match(G.resolveRound(g).join('\n'), /lost in the Labyrinth/);
  assert.equal(land[0].settlement.god, 1);
  const far = land.find((c) => !c.settlement && distance(g.world, c.i, land[0].i) > 4);
  wonderBy(g, 'Forge Beneath the Mountain', far, 2);
  g.phase = 'planning'; g.round = 3; g.clashes = [];
  assert.equal(G.addOrder(g, 2, 'artifact', far.i, 'Aegis'), null);
  const n = g.artifacts.length;
  assert.match(G.resolveRound(g).join('\n'), /strikes a twin: the Twin of /);
  assert.equal(g.artifacts.length, n + 2);
});

test('the Gate of the Underworld sends a dying legend back once', () => {
  const g = setup('gate');
  const land = lowland(g);
  wonderBy(g, 'Gate of the Underworld', land[0], 0);
  land[0].settlement.fort = 9;
  g.unclaimed = [];
  g.legends.push({ name: 'Orfeo', kind: 'builder', god: 0, hex: land[0].i, born: 1, dies: 2, alive: true, unbidden: false }); // raised, so no deed can sacrifice it first
  g.round = 2; g.clashes = [];
  assert.match(G.resolveRound(g).join('\n'), /Orfeo dies, and walks back out of the Gate of the Underworld/);
  const l = g.legends.find((x) => x.name === 'Orfeo');
  assert.ok(l.alive && l.returned);
  assert.equal(l.dies, 4);
});
