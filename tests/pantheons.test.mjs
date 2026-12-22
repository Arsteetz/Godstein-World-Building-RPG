// Pantheons, godly children and the shared Dominion win. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import * as AI from '../js/ai.js';
import * as SIM from '../js/sim.js';
import { godTree, godTreeText } from '../js/tree.js';
import { toMarkdown } from '../js/export.js';
import { isLand, distance } from '../js/world.js';
import { PANTHEON } from '../js/data.js';

const start = (gods = 6) => { const g = SIM.setupGame({ gods, rounds: 8, seed: 'pantheon' }); g.pacts = []; g.pantheons = []; g.orders = {}; for (const c of G.powers(g)) c.feature = null; return g; }; // no lesser powers: they act on their own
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

test('two gods raise a godly child: a weaker AI god in their pantheon, worth power to both, that cannot win alone', () => {
  const g = start();
  assert.match(G.begetBlock(g, 0), /pantheon/);
  const child = bear(g, '1');
  assert.equal(g.players.length, 7);
  assert.deepEqual(child.parents, [0, 1]);
  assert.ok(child.child && child.ai && child.domains.length === 1);
  assert.ok([...g.players[0].domains, ...g.players[1].domains].includes(child.domains[0]));
  assert.ok(G.pantheonOf(g, child.id).members.includes(2) && G.hasPact(g, 2, child.id));
  assert.equal(G.maxActions(g, child.id), PANTHEON.actions + (child.domains[0] === 'Time' ? child.banked : 0));
  assert.deepEqual(G.scores(g).slice(0, 3).map((s) => s.children), [PANTHEON.child, PANTHEON.child, 0]);
  child.favor = 999;
  assert.ok(!G.claimPaths(g).some((c) => c.id === child.id));
  G.endAge(g);
  assert.notEqual(g.winner.id, child.id);
  assert.match(G.begetBlock(g, 0), /already raised/);
  assert.match(toMarkdown(g), /\*\*Parents:\*\*/);
  assert.doesNotMatch(toMarkdown(g), /undefined|NaN/);
});

test('a child has a throne hidden in the world for it, senses it near its towns and becomes a full god by claiming it', () => {
  const g = start();
  const child = bear(g, '1');
  child.favor = 999;
  const throne = g.world.cells.find((c) => c.feature?.type === 'throne' && c.feature.domain === child.seeks);
  assert.ok(throne.feature.hidden && g.unclaimed.includes(throne.feature.domain));
  assert.equal(child.child, true, 'Divine Power alone is not enough');
  const near = g.world.cells.find((c) => isLand(c) && c !== throne && !c.settlement && distance(g.world, c.i, throne.i) === 1);
  town(g, child.id, near.i, 9);
  G.resolveRound(g);
  assert.ok(child.known.includes(throne.i) || !throne.feature.hidden);
  const d = throne.feature.domain;
  assert.equal(G.addOrder(g, child.id, 'claim', throne.i), null);
  G.resolveRound(g);
  assert.equal(child.child, false);
  assert.ok(child.domains.includes(d) && child.domains.length === 2 && !g.unclaimed.includes(d));
  assert.ok(G.fullGods(g).includes(child));
  assert.equal(G.scores(g)[0].children, PANTHEON.grown);
});

test('each child or demigod after the first is worth more to its parent', () => {
  const g = start(), child = bear(g, '1');
  g.players.push({ ...structuredClone(child), id: 7, child: false, demigod: true, parents: [0] });
  assert.equal(G.scores(g)[0].children, PANTHEON.child + PANTHEON.grown + PANTHEON.kin);
  assert.equal(G.scores(g)[1].children, PANTHEON.child);
});

test('a god may have one demigod with its people and one with a lesser power it has courted, and both show on the family tree', () => {
  const g = start();
  const [a] = spots(g);
  town(g, 0, a);
  const c = g.world.cells.find((x) => isLand(x) && !x.feature && !x.settlement && distance(g.world, x.i, a) > 4);
  c.feature = { type: 'power', kind: 'river', name: 'the River Mother', favor: {}, patron: null, courted: g.round };
  assert.deepEqual(G.sireMates(g, 0).map(([k]) => k), ['people']);
  c.feature.favor[0] = 1;
  assert.equal(G.addOrder(g, 0, 'sire', a, `power:${c.i}`), null);
  G.resolveRound(g);
  const hero = G.powers(g, 'demigod').find((x) => x.feature.parent === 0).feature;
  assert.deepEqual([hero.blood, hero.mate], [true, 'the River Mother']);
  assert.deepEqual(G.sireMates(g, 0).map(([k]) => k), ['people'], 'its people may still give it one');
  const svg = godTree(g), text = godTreeText(g).join('\n');
  assert.match(svg, /River spirit/);
  assert.ok(svg.includes(hero.name));
  assert.match(text, /demigod on a quest, born of .* and the River Mother/);
  assert.equal(svg.match(/tcard kin/g).length, 2);
  G.powers(g).forEach((x) => { if (x.feature.kind !== 'demigod') x.feature = null; });
  assert.match(godTree(g), /River spirit/, 'a slain parent stays on the tree');
});

test('with no other throne free, a demigod takes a hidden one, but never one a godly child seeks', () => {
  const g = start(), c = heroAt(g);
  const spare = g.world.cells.filter((x) => isLand(x) && !x.feature && !x.settlement);
  for (const x of g.world.cells) if (x.feature?.type === 'throne') x.feature = null;
  const [d, e] = g.unclaimed;
  g.unclaimed = [d, e];
  spare[0].feature = { type: 'throne', domain: d, hidden: true };
  spare[1].feature = { type: 'throne', domain: e, hidden: true };
  g.players[5].child = true; g.players[5].seeks = d;
  c.feature.quest.done = true;
  G.resolveRound(g);
  const god = g.players.find((p) => p.demigod);
  assert.deepEqual(god.domains, [e]);
  assert.ok(!g.world.cells.some((x) => x.feature?.type === 'throne' && x.feature.domain === e));
});

// A demigod of god 0 beside a site of the descent, ready for its trial.
const heroAt = (g) => {
  const [a] = spots(g);
  town(g, 0, a);
  assert.equal(G.addOrder(g, 0, 'sire', a, 'people'), null);
  G.resolveRound(g);
  const c = G.powers(g, 'demigod').find((x) => x.feature.parent === 0);
  const site = g.world.cells.find((x) => distance(g.world, x.i, c.i) === 1 && isLand(x) && !x.settlement);
  site.feature = { type: 'ruins', explored: true };
  c.feature.quest = { key: 'descent', site: site.i, fails: 0 };
  return c;
};

test('any god can raise one demigod: a hero on the map with a quest, not yet a god', () => {
  const g = start();
  const c = heroAt(g);
  assert.equal(g.players.length, 6);
  assert.deepEqual([c.feature.patron, c.feature.blood], [0, false]);
  assert.match(G.sireBlock(g, 0), /already/);
  assert.match(G.questText(g, c), /The Descent/);
  assert.equal(G.checkOrder(g, 0, 'court', c.i), null);
  assert.doesNotMatch(toMarkdown(g), /undefined|NaN/);
});

test('a demigod that passes its trial rises as a full god; one that fails twice falls', () => {
  let rose = 0, fell = 0;
  for (let k = 0; k < 24 && !(rose && fell); k++) {
    const g = start();
    const { name } = heroAt(g).feature;
    assert.equal(G.unite(g, [0, 1, 2]), null);
    g.rng = 1000 + k * 7919;
    for (let n = 0; n < 3; n++) G.resolveRound(g);
    const god = g.players[6];
    if (god) {
      rose++;
      assert.ok(god.godName.startsWith(`${name} the `) && god.demigod && !god.child && god.domains.length === 1);
      assert.ok(!g.unclaimed.includes(god.domains[0]) && G.pantheonOf(g, god.id) && G.hasPact(g, 0, god.id));
      assert.equal(G.maxActions(g, god.id), 3 + (god.domains[0] === 'Time' ? god.banked : 0));
      assert.match(toMarkdown(g), /Once a demigod/);
    } else if (!G.powers(g, 'demigod').some((c) => c.feature.parent === 0)) { fell++; assert.equal(G.sireBlock(g, 0), null, 'it may try again'); }
  }
  assert.ok(rose && fell, `${rose} rose, ${fell} fell`);
});

test('a pantheon that holds enough settlements for a round wins together, children included', () => {
  const g = start();
  const child = bear(g, '1');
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
