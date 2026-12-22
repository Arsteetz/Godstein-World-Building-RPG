// Racial traits: every race brings one trait of its own. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import { RACES, RACE_TRAITS, raceTrait } from '../js/data.js';
import { isLand, neighbors, distance } from '../js/world.js';

test('every race has a trait, and typed races find theirs', () => {
  for (const r of RACES) assert.ok(raceTrait(r), `${r} has a trait`);
  assert.equal(raceTrait('Wood elves'), 'elvish');
  assert.equal(raceTrait('Fire giants'), 'titans');
  assert.equal(raceTrait('Something else'), null);
  assert.equal(new Set(Object.keys(RACE_TRAITS).filter((k) => !RACE_TRAITS[k].old).map((k) => RACE_TRAITS[k].race)).size, RACES.length);
});

function setup(race) {
  const g = G.newGame({ names: ['Ana', 'Bo'], rounds: 8, seed: `race-${race}` });
  g.players.forEach((p, k) => { G.keepDomains(g, k, ['Life', 'Peace']); p.godName = `God ${p.name}`; p.people = { name: `${p.name}folk`, race: k ? 'Elves' : race }; });
  G.finishKeep(g); G.resolveSwap(g); G.finishDraft(g);
  G.chooseMap(g, g.mapSeeds[0]);
  g.unclaimed = [];
  g.phase = 'planning';
  return g;
}

test('Humans found a state with 2 settlements; others need 3', () => {
  const g = setup('Humans');
  const [a] = g.world.cells.filter((c) => isLand(c) && !c.feature && c.relief !== 'mountains');
  const b = g.world.cells.find((c) => isLand(c) && !c.feature && distance(g.world, c.i, a.i) === 2);
  for (const [c, pid] of [[a, 0], [b, 0]]) c.settlement = { name: `T${c.i}`, god: pid, people: 'humans-north', fort: 0, state: null, capital: false, founded: 1 };
  assert.equal(G.checkOrder(g, 0, 'state', a.i), null);
  for (const c of [a, b]) c.settlement.god = 1;
  assert.match(G.checkOrder(g, 1, 'state', a.i), /3 or more/);
});

test('the chosen people carry their racial trait, and a group counts faith by 4', () => {
  const g = setup('A group (not a race)');
  const land = g.world.cells.filter((c) => isLand(c) && !c.feature && !c.settlement && c.relief !== 'mountains');
  G.addOrder(g, 0, 'settle', land[0].i, 'Home');
  g.clashes = []; G.resolveRound(g);
  assert.ok(g.world.peoples.find((x) => x.id === g.players[0].chosen).traits.includes('devoted'));
  const id = g.players[0].chosen;
  for (const c of land.slice(1, 8)) c.people = id;
  const own = g.world.cells.filter((c) => c.settlement?.god === 0 || c.people === id).length;
  assert.equal(G.scores(g)[0].faith, Math.floor(own / 4));
});

test('Drow hold the hills, Tritons the coast, Goliaths any walls', () => {
  const town = (g, c, race) => { g.players[0].people.race = race; c.settlement = { name: 'T', god: 0, people: 'p', fort: 1, state: null, capital: false, founded: 1 }; };
  const base = (g, c) => { g.players[0].people.race = 'Elves'; return G.defense(g, c.i); };
  const g = setup('Drow');
  const hill = g.world.cells.find((c) => isLand(c) && c.relief === 'hills' && !c.feature && !G.coastal(g.world, c));
  const shore = g.world.cells.find((c) => G.coastal(g.world, c) && c.relief === 'lowland' && !c.feature);
  for (const [c, race, more] of [[hill, 'Drow', 1], [shore, 'Tritons', 1], [hill, 'Goliaths', 1]]) {
    town(g, c, race);
    const d = G.defense(g, c.i);
    assert.equal(d - base(g, c), more, race);
    c.settlement = null;
  }
});
