// Pantheons, divine children and the shared Dominion win. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import * as AI from '../js/ai.js';
import * as SIM from '../js/sim.js';
import { toMarkdown } from '../js/export.js';
import { isLand, distance } from '../js/world.js';
import { PANTHEON } from '../js/data.js';

const start = (gods = 6) => { const g = SIM.setupGame({ gods, rounds: 8, seed: 'pantheon' }); g.pacts = []; g.pantheons = []; g.orders = {}; return g; };
const town = (g, pid, i, fort = 0) => { g.world.cells[i].settlement = { name: `T${i}`, god: pid, people: null, fort, state: null, capital: false, founded: 0 }; };
// An open spot with a legal cradle 2 hexes away.
const spots = (g) => {
  const open = g.world.cells.filter((c) => isLand(c) && !c.feature && !c.settlement && c.relief !== 'mountains');
  for (const a of open) { const b = open.find((c) => distance(g.world, a.i, c.i) === 2); if (b) return [a.i, b.i]; }
  throw new Error('no spot');
};
const family = (g) => { assert.equal(G.unite(g, [0, 1, 2], null, 'the Test Court'), null); const [a, b] = spots(g); town(g, 0, a); return b; };
const bear = (g, detail) => { const b = family(g); assert.equal(G.addOrder(g, 0, 'beget', b, detail), null); G.resolveRound(g); return g.players.at(-1); };

test('a pantheon takes 3 or more unaligned gods, up to half of them, and binds them with pacts', () => {
  const g = start(8);
  assert.match(G.unite(g, [0, 1]), /3 or more/);
  assert.match(G.unite(g, [0, 1, 2, 3, 4]), /at most 4/);
  assert.equal(G.unite(g, [0, 1, 2], null, ' the Test Court '), null);
  assert.equal(G.pantheonOf(g, 1).name, 'the Test Court');
  assert.ok(G.hasPact(g, 0, 1) && G.hasPact(g, 1, 2) && G.hasPact(g, 0, 2));
  assert.match(G.unite(g, [2, 3, 4]), /in no pantheon/);
  assert.equal(G.unite(g, [3], g.pantheons[0]), null);
  assert.match(G.unite(g, [4], g.pantheons[0]), /at most 4/);
});

test('breaking faith casts a god out, and a pantheon under 3 gods falls', () => {
  const g = start();
  G.unite(g, [0, 1, 2]);
  G.breakPact(g, 0, 1);
  assert.equal(G.pantheonOf(g, 0), undefined);
  assert.equal(g.pantheons[0].fallen, g.round);
  assert.equal(G.standing(g).length, 0);
});

test('a call to found a pantheon goes only to pact partners', () => {
  const g = start();
  for (const q of [1, 2, 3]) G.makePact(g, 0, q);
  const r = AI.callPantheon(g, 0, 'the Called');
  assert.deepEqual(r.rolls.map((x) => x.to), [1, 2, 3]);
  const yes = r.rolls.filter((x) => x.accepted).length;
  assert.equal(r.ok, yes >= 2);
  assert.equal(!!G.pantheonOf(g, 0), r.ok);
});

test('two gods raise a divine child: a weaker AI god in their pantheon, worth power to both, that cannot win alone', () => {
  const g = start();
  assert.match(G.begetBlock(g, 0), /pantheon/);
  const child = bear(g, 'god:1');
  assert.equal(g.players.length, 7);
  assert.deepEqual(child.parents, [0, 1]);
  assert.ok(child.child && child.ai && child.domains.length === 1);
  assert.ok([...g.players[0].domains, ...g.players[1].domains].includes(child.domains[0]));
  assert.ok(G.pantheonOf(g, child.id).members.includes(2) && G.hasPact(g, 2, child.id));
  assert.equal(G.maxActions(g, child.id), PANTHEON.actions + (child.domains[0] === 'Time' ? child.banked : 0));
  assert.deepEqual(G.scores(g).slice(0, 3).map((s) => s.children), [2, 2, 0]);
  child.favor = 999;
  assert.ok(!G.claimPaths(g).some((c) => c.id === child.id));
  G.endAge(g);
  assert.notEqual(g.winner.id, child.id);
  assert.match(G.begetBlock(g, 0), /already raised/);
  assert.match(toMarkdown(g), /\*\*Parents:\*\*/);
  assert.doesNotMatch(toMarkdown(g), /undefined|NaN/);
});

test('a demigod with a god as patron joins the pantheon as the child itself', () => {
  const g = start();
  const c = g.world.cells.filter((x) => isLand(x) && !x.feature).at(-1);
  c.feature = { type: 'power', kind: 'demigod', name: 'Herra', favor: { 0: 3 }, patron: 0, raised: null, born: 0 };
  const child = bear(g, `power:${c.i}`);
  assert.match(child.godName, /^Herra the /);
  assert.deepEqual([child.parents, child.mate, c.feature], [[0], 'Herra', null]);
});

test('a child that comes into its power takes a throne and becomes a full god', () => {
  const g = start();
  const child = bear(g, 'god:1');
  child.born = g.round - PANTHEON.age;
  child.favor = 50;
  const free = g.unclaimed.length;
  G.resolveRound(g);
  assert.equal(child.child, false);
  assert.equal(child.domains.length, 2);
  assert.ok(g.unclaimed.length < free);
  assert.ok(G.fullGods(g).includes(child));
  assert.equal(G.scores(g)[0].children, PANTHEON.grown);
});

test('a pantheon that holds enough settlements for a round wins together, children included', () => {
  const g = start();
  const child = bear(g, 'god:1');
  g.pantheons[0].founded = g.round - PANTHEON.stand;
  for (const c of g.world.cells.filter((x) => isLand(x) && !x.settlement).slice(0, 30)) town(g, c.i % 3, c.i);
  const claim = G.claimPaths(g).find((c) => c.path === 'dominion');
  assert.equal(claim.pantheon, 0);
  g.claims = [{ ...claim, round: g.round - 1 }];
  const w = G.checkVictory(g);
  assert.deepEqual(w.ids, [0, 1, 2, child.id]);
  assert.match(w.text, /^The Test Court holds Dominion .* win together: /);
  assert.ok(!G.claimPaths({ ...g, pantheons: [{ ...g.pantheons[0], members: g.players.map((p) => p.id) }] }).some((c) => c.path === 'dominion'), 'no shared win with nobody left outside');
});

test('a save from before pantheons still opens and plays', () => {
  const g = start();
  delete g.pantheons;
  G.migrate(g);
  for (let n = 0; n < 6; n++) AI.advance(g);
  assert.ok(Array.isArray(g.pantheons));
});
