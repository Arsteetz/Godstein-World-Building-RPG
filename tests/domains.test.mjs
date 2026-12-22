// The ten domains added with the 30-card deck. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import { DOMAINS, AMBITIONS } from '../js/data.js';
import { isLand, neighbors, distance } from '../js/world.js';

function setup(seed, domains) {
  const g = G.newGame({ names: ['Ana', 'Bo', 'Cy'], rounds: 8, seed });
  g.players.forEach((p, k) => { G.keepDomains(g, k, domains[k]); p.godName = `God ${p.name}`; p.people = { name: `${p.name}folk`, race: 'Elves' }; });
  G.finishKeep(g); G.resolveSwap(g); G.finishDraft(g);
  G.chooseMap(g, g.mapSeeds[0]);
  g.unclaimed = []; // no wild effects: each test looks at one domain at a time
  for (const c of g.world.cells) if (['evil', 'monster', 'power'].includes(c.feature?.type)) c.feature = null;
  g.phase = 'planning';
  return g;
}
const town = (g, pid, cell, fort = 0) => { cell.settlement = { name: `T${cell.i}`, god: pid, people: 'humans-north', fort, state: null, capital: false, founded: 1 }; return cell; };
const flat = (g) => g.world.cells.filter((c) => isLand(c) && c.relief === 'lowland' && !c.feature && !c.settlement && !c.people && !c.river && neighbors(g.world, c.i).every((n) => isLand(g.world.cells[n]) && !g.world.cells[n].feature));
const ring = (g, c) => neighbors(g.world, c.i).map((n) => g.world.cells[n]);
const resolve = (g) => { g.clashes = []; const out = G.resolveRound(g); g.phase = 'planning'; return out.join(' '); };

test('30 domains: every god up to 10 draws 3 and keeps 2, with a swap pool', () => {
  assert.equal(DOMAINS.length, 30);
  for (const d of DOMAINS) assert.ok(AMBITIONS[d] && G.AMBITION_MEASURE[d], `${d} has an Ambition`);
  const g = G.newGame({ names: Array.from({ length: 10 }, (_, k) => `P${k}`), seed: 'ten' });
  assert.equal(g.stage, 'draft');
  assert.equal(new Set(g.players.flatMap((p) => p.hand)).size, 30);
});

test('Travel acts in 4 hexes, and a waystation must stand apart', () => {
  const g = setup('travel', [['Travel', 'Peace'], ['Life', 'Peace'], ['Life', 'Peace']]);
  const [a] = flat(g);
  town(g, 0, a);
  assert.equal(G.maxHexes(g, 0), 4);
  assert.match(G.checkOrder(g, 0, 'waystation', ring(g, a)[0].i), /3 or more hexes/);
  const far = g.world.cells.find((c) => isLand(c) && !c.feature && distance(g.world, c.i, a.i) === 4);
  assert.equal(G.addOrder(g, 0, 'waystation', far.i), null);
  resolve(g);
  assert.equal(far.settlement?.god, 0);
});

test('Travel fortifies once for free on even rounds, on top of its 3 actions', () => {
  const g = setup('travel', [['Travel', 'Peace'], ['Life', 'Peace'], ['Life', 'Peace']]);
  const [a, b] = flat(g);
  town(g, 0, a);
  town(g, 1, b);
  g.round = 3;
  assert.equal(G.actionCost(g, 0, 'fortify', a.i), 1);
  g.round = 4;
  assert.equal(G.actionCost(g, 1, 'fortify', b.i), 1, 'only for Travel');
  assert.equal(G.addOrder(g, 0, 'fortify', a.i), null);
  assert.equal(G.actionCost(g, 0, 'fortify', a.i), 1, 'only the first');
  for (let k = 0; k < 3; k++) assert.equal(G.addOrder(g, 0, 'waystation', g.world.cells.find((c) => G.checkOrder(g, 0, 'waystation', c.i) === null).i), null);
  const { actions, hexes } = G.budget(g, 0);
  assert.deepEqual([actions, hexes], [3, 4]);
});

test('Grave lays ruins to rest as a tomb, and a dead legend gets one', () => {
  const g = setup('grave', [['Grave', 'Peace'], ['Life', 'Peace'], ['Life', 'Peace']]);
  const [a] = flat(g);
  town(g, 0, a);
  const r = ring(g, a)[0];
  r.feature = { type: 'ruins', artifact: 'the Old Cup', explored: false };
  assert.equal(G.addOrder(g, 0, 'inter', r.i, 'Barrow'), null);
  resolve(g);
  assert.ok(r.landmark?.tomb && !r.feature);
  assert.ok(g.artifacts.some((x) => x.name === 'the Old Cup' && x.god === 0));
  g.legends.push({ name: 'Ysolde', kind: 'hero', god: 0, hex: a.i, born: 1, dies: g.round, alive: true });
  resolve(g);
  assert.equal(a.landmark?.name, 'Tomb of Ysolde');
  assert.equal(G.ambitions(g, 0).find((x) => x.domain === 'Grave').now, 2);
});

test('Moon madness frees a town on a full moon; Psychic dreams turn tribes', () => {
  const g = setup('moon', [['Moon', 'Psychic'], ['Life', 'Peace'], ['Life', 'Peace']]);
  const [a] = flat(g);
  town(g, 0, a);
  const b = g.world.cells.find((c) => isLand(c) && !c.feature && !c.settlement && distance(g.world, c.i, a.i) === 3);
  town(g, 1, b);
  g.players[1].chosen = 'humans-north';
  g.world.peoples.find((x) => x.id === 'humans-north').god = 1;
  const tribe = ring(g, b).find((c) => isLand(c) && !c.settlement);
  tribe.people = 'humans-north';
  g.round = 3; // new moon: madness only tears down a wall
  b.settlement.fort = 1;
  G.addOrder(g, 0, 'madden', b.i);
  G.addOrder(g, 0, 'dream', b.i);
  const out = resolve(g);
  assert.equal(b.settlement.god, 1);
  assert.match(out, /tears down its own wall/); // by the log: a people's deed may raise a wall again that round
  assert.notEqual(tribe.people, 'humans-north', 'the tribe dreams of another god');
});

test('Flame burns woodland, Frost freezes it, Earth raises it', () => {
  const g = setup('elements', [['Flame', 'Frost'], ['Earth', 'Peace'], ['Life', 'Peace']]);
  const [a] = flat(g);
  town(g, 0, a);
  const f = ring(g, a)[1];
  f.biome = 'forest';
  G.addOrder(g, 0, 'wildfire', f.i);
  resolve(g);
  assert.equal(f.biome, 'grassland');
  assert.ok(g.players[0].tally.burned >= 1);
  G.addOrder(g, 0, 'glacier', a.i);
  resolve(g);
  assert.equal(a.biome, 'tundra');
  const b = g.world.cells.find((c) => isLand(c) && c.relief === 'lowland' && !c.settlement && distance(g.world, c.i, a.i) === 3);
  town(g, 1, b);
  G.addOrder(g, 1, 'upthrust', b.i);
  resolve(g);
  assert.equal(b.relief, 'hills');
  assert.ok(b.settlement.fort >= 1, 'upthrust raises a wall (a deed may add one more)');
});

test('Astral calls down a star; Blood sacrifices tribes; Draconic burns walls', () => {
  const g = setup('stars', [['Astral', 'Blood'], ['Draconic', 'Peace'], ['Life', 'Peace']]);
  const [a] = flat(g);
  town(g, 0, a);
  const [t1, t2] = ring(g, a);
  t1.people = t2.people = 'humans-north';
  g.world.peoples.find((x) => x.id === 'humans-north').god = 0;
  const star = g.world.cells.find((c) => isLand(c) && !c.feature && !c.settlement && distance(g.world, c.i, a.i) === 3);
  G.addOrder(g, 0, 'starfall', star.i);
  G.addOrder(g, 0, 'bloodrite', a.i);
  const out = resolve(g);
  assert.ok(star.feature?.star);
  assert.match(out, /2 tribes are sacrificed \(\+1 Divine Power\)/);
  const c = g.world.cells.find((x) => isLand(x) && !x.settlement && !x.feature && distance(g.world, x.i, a.i) === 2);
  town(g, 1, c);
  a.settlement.fort = 3;
  assert.equal(G.actionCost(g, 1, 'dragonfire', a.i), 2);
  G.addOrder(g, 1, 'dragonfire', a.i);
  assert.match(resolve(g), /breathes fire on T\d+: all 3 walls burn/); // the town's own people may rebuild after

});

test('a phoenix feather saves its town once', () => {
  const g = setup('phoenix', [['Flame', 'Peace'], ['Life', 'Peace'], ['Life', 'Peace']]);
  const [a] = flat(g);
  town(g, 0, a);
  g.artifacts.push({ id: 50, name: 'Feather', effect: 'phoenix', god: 0, hex: a.i, origin: 'test', round: 1 });
  g.world.cells[a.i].settlement.fort = 0;
  g.players[1].domains = ['Draconic', 'Peace'];
  const c = g.world.cells.find((x) => isLand(x) && !x.settlement && !x.feature && distance(g.world, x.i, a.i) === 2);
  town(g, 1, c);
  for (let k = 0; k < 20 && a.settlement; k++) { G.addOrder(g, 1, 'dragonfire', a.i); resolve(g); }
  assert.ok(g.log.some((l) => /rises from the ashes/.test(l.text)));
});

test('sanctuary works on your own town, and a held town can\'t be taken by bargain, corruption, cult or march', () => {
  const g = setup('held', [['Infernal', 'Darkness'], ['Twilight', 'Moon'], ['Life', 'Peace']]);
  const [a] = flat(g);
  const b = g.world.cells.find((c) => isLand(c) && !c.settlement && !c.feature && distance(g.world, c.i, a.i) === 2);
  town(g, 1, a); town(g, 0, b);
  assert.equal(G.addOrder(g, 1, 'sanctuary', a.i), null);
  a.settlement.cult = { god: 0, name: 'God Ana', round: g.round };
  for (const type of ['bargain', 'corrupt', 'cult']) (g.orders[0] ||= []).push({ type, hex: a.i, detail: '', cost: 1 });
  const said = resolve(g);
  assert.equal(a.settlement.god, 1);
  assert.match(said, /grants sanctuary to/);
  assert.equal(said.match(/but it can't be taken this round/g)?.length, 3);
  // A moonstone holds its town on odd rounds against everything, a people's own march included.
  delete a.settlement.cult;
  g.artifacts.push({ id: 60, name: 'Moonstone', effect: 'moonstone', god: 1, hex: a.i, origin: 'test', round: 1 });
  g.players[0].traits = ['warlike'];
  g.round = 5;
  assert.match(G.checkOrder(g, 0, 'bargain', a.i), /can't be taken/);
  for (let k = 0; k < 40; k++) { a.settlement.fort = 0; b.settlement.buildings = ['camp']; g.orders = {}; resolve(g); g.round = 5; assert.equal(a.settlement.god, 1); }
  g.round = 6;
  assert.equal(G.checkOrder(g, 0, 'bargain', a.i), null, 'on a full moon it can be taken');
});

test('thieves never rob a mind-shielded people', () => {
  const g = setup('shield', [['Trickery', 'War'], ['Psychic', 'Peace'], ['Life', 'Peace']]);
  const [a] = flat(g);
  town(g, 1, a, 30);
  town(g, 0, g.world.cells.find((c) => isLand(c) && !c.settlement && !c.feature && distance(g.world, c.i, a.i) === 3));
  g.players[0].traits = ['thieves']; g.players[1].traits = ['telepaths'];
  g.artifacts.push({ id: 61, name: 'Ward', effect: 'ward', god: 1, hex: a.i, origin: 'test', round: 1 });
  G.addOrder(g, 0, 'attack', a.i);
  assert.match(resolve(g), /mind-shielded/);
  assert.equal(g.artifacts.at(-1).god, 1);
});

test('Gentlefolk win over an independent town 2 hexes from a new settlement', () => {
  const g = setup('gentle', [['Peace', 'War'], ['Life', 'Forge'], ['Life', 'Forge']]);
  const [a] = flat(g);
  town(g, null, a);
  const at = (n) => g.world.cells.find((c) => isLand(c) && c.relief === 'lowland' && !c.settlement && !c.feature && distance(g.world, c.i, a.i) === n);
  const spot = at(2);
  g.players[0].traits = ['gentle'];
  assert.equal(G.addOrder(g, 0, 'settle', spot.i), null);
  resolve(g);
  assert.equal(a.settlement.god, 0);
});

test('Frost is at home on the ice, and never melts it', () => {
  const g = setup('ice', [['Frost', 'Peace'], ['Life', 'Peace'], ['Life', 'Peace']]);
  const [a] = flat(g);
  town(g, 0, a);
  const near = [a, ...ring(g, a)];
  a.biome = 'grassland';
  const plain = G.defense(g, a.i);
  for (const c of near) c.biome = 'ice';
  assert.ok(G.defense(g, a.i) > plain);
  assert.equal(G.AMBITION_MEASURE.Frost(g, 0), 1);
  assert.equal(G.actionCost(g, 0, 'settle', near[1].i), 1);
  assert.equal(G.actionCost(g, 1, 'settle', near[1].i), 2);
  G.addOrder(g, 0, 'glacier', a.i);
  resolve(g);
  assert.ok(near.every((c) => c.biome === 'ice'));
});
