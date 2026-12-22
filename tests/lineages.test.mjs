// Lineages: peoples that divide when their state splits. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import * as SIM from '../js/sim.js';
import { toMarkdown } from '../js/export.js';
import { wikiHtml, wikiSections, lineageHtml } from '../js/wiki.js';
import { peopleTree } from '../js/tree.js';
import { isLand, distance } from '../js/world.js';
import { SCHISM, LINEAGE, LINEAGE_TRAITS, DOMAIN_INFO, DOMAIN_VIEWS, RACES, baseRace, raceTrait } from '../js/data.js';

// God 0 rules one state of ten Elf towns, on a map cleared of beasts so that nothing else strikes them.
function realm({ gods = 4, domains = ['Tempest', 'War'] } = {}) {
  const g = SIM.setupGame({ gods, rounds: 0, seed: 'lineages' });
  g.pacts = []; g.orders = {};
  for (const c of g.world.cells) if (c.feature) c.feature = null;
  const land = g.world.cells.filter((c) => isLand(c) && c.relief !== 'mountains');
  const near = (a, n) => land.filter((x) => distance(g.world, x.i, a.i) <= n);
  const seat = land.find((c) => near(c, 2).length >= 15);
  g.world.peoples.push({ id: 'home', name: 'Elves', race: 'Elves', god: 0, origin: seat.i, round: 0 });
  Object.assign(g.players[0], { chosen: 'home', domains, people: { name: 'Elves', race: 'Elves' } });
  g.states.push({ id: 0, name: 'the Realm', god: 0, capital: seat.i, people: 'home', founded: 0, fallen: null });
  for (const c of near(seat, 2).sort((a, b) => distance(g.world, a.i, seat.i) - distance(g.world, b.i, seat.i)).slice(0, 10)) {
    c.settlement = { name: `T${c.i}`, god: 0, people: 'home', fort: 9, state: 0, capital: c === seat, founded: 0 };
    c.people = 'home'; c.state = 0;
  }
  return { g, st: g.states[0], folk: g.world.peoples.at(-1) };
}
const quarrel = (g, st) => { st.quarrel = { round: g.round - SCHISM.rounds, towns: G.schismatics(g, st).towns.map((c) => c.i) }; };

test('a first split makes two lineages, and the player decides the cause, name, trait and belief of the side that stays', () => {
  const { g, st, folk } = realm();
  quarrel(g, st);
  const ask = G.splitChoice(g, st), belief = ask.causes.find((c) => c.key === 'belief:Tempest');
  assert.deepEqual(ask.sides, ['stay'], 'the twin names its own side');
  assert.equal(belief.stay.name, 'Lightning Elves');
  assert.equal(belief.leave.name, 'Cloud Elves');
  assert.match(G.planSplit(g, st, { cause: 'nonsense' }), /no longer/);
  assert.match(G.planSplit(g, st, { cause: belief.key, stay: { name: 'cloud elves' } }), /different names/);
  const trait = belief.stay.traits[1];
  assert.equal(G.planSplit(g, st, { cause: belief.key, stay: { name: 'Thunderborn', trait, belief: 'The storm is a promise.' } }), null);
  G.resolveRound(g);
  const twin = g.players.at(-1), kin = g.world.peoples.find((p) => p.id === twin.chosen);
  assert.equal(folk.name, 'Thunderborn');
  assert.deepEqual(g.splits[0].domains, ['Tempest', 'War'], 'a split remembers the domains of the god it happened under');
  assert.deepEqual([folk.lineage.of, folk.lineage.trait, folk.lineage.belief], ['Elves', trait, 'The storm is a promise.']);
  assert.equal(kin.name, 'Cloud Elves');
  assert.equal(kin.race, 'Elves', 'a lineage keeps its race');
  assert.ok(kin.traits.includes(raceTrait('Elves')) && LINEAGE_TRAITS[kin.lineage.trait]);
  assert.ok(G.kinTraits(g, 0).includes(trait));
  assert.equal(g.players[0].people.name, 'Thunderborn');
});

test('a skipped choice still makes lineages, and a trait the split does not offer is replaced', () => {
  const { g, st, folk } = realm();
  quarrel(g, st);
  G.resolveRound(g);
  assert.ok(folk.lineage && LINEAGE_TRAITS[folk.lineage.trait]);
  const b = realm();
  quarrel(b.g, b.st);
  const c = G.splitChoice(b.g, b.st).causes[0];
  G.planSplit(b.g, b.st, { cause: c.key, stay: { trait: 'ages', name: 'x'.repeat(99) } });
  assert.equal(b.st.quarrel.plan.stay.trait, c.stay.traits[0]);
  assert.equal(b.st.quarrel.plan.stay.name.length, LINEAGE.name);
});

test('later splits name only the side that leaves, and a race stops at three lineages', () => {
  const { g, st, folk } = realm();
  quarrel(g, st);
  G.resolveRound(g);
  // The twin already exists, so a second split of the first god's state keeps the same god, who names those who leave.
  const kept = folk.name;
  for (const c of g.world.cells.filter((x) => isLand(x) && !x.settlement && x.relief !== 'mountains').sort((a, b) => distance(g.world, a.i, st.capital) - distance(g.world, b.i, st.capital)).slice(0, 6)) {
    c.settlement = { name: `N${c.i}`, god: 0, people: 'home', fort: 9, state: 0, capital: false, founded: 0 }; c.people = 'home'; c.state = 0;
  }
  quarrel(g, st);
  const ask = G.splitChoice(g, st);
  assert.deepEqual(ask.sides, ['leave']);
  assert.match(G.planSplit(g, st, { cause: ask.now.key, leave: { name: kept } }), /already called/);
  assert.equal(G.planSplit(g, st, { cause: ask.now.key, leave: { name: 'The Third Way' } }), null);
  G.resolveRound(g);
  assert.equal(folk.name, kept, 'those who stay keep their name');
  assert.equal(g.world.peoples.filter((p) => p.lineage).length, LINEAGE.max);
  const own = g.world.cells.filter((c) => c.settlement?.people === 'home');
  assert.deepEqual(G.splitCauses(g, st, own.slice(0, 1)), [], 'the race can hold no more');
  // The third lineage sits under the one it left, in the wiki, the export and the end screen.
  const tree = G.familyTree(g);
  assert.deepEqual(tree.map((t) => t.of), ['Elves']);
  assert.equal(tree[0].rows.length, 3);
  assert.equal(tree[0].rows.find((r) => r.name === 'The Third Way').depth, 2);
  assert.match(wikiHtml(wikiSections(tree)), /The Third Way/);
  assert.match(toMarkdown(g), / {2}- \*\*The Third Way\.\*\*/);
  assert.match(peopleTree(tree), /The Third Way/);
  const html = lineageHtml(tree);
  for (const tag of ['ul', 'li']) assert.equal(html.split(`<${tag}`).length, html.split(`</${tag}>`).length, `${tag} tags balance`);
});

test("a twin god's Tarot card stays secret until the game ends", () => {
  const { g, st } = realm();
  quarrel(g, st);
  G.resolveRound(g);
  const text = () => G.familyTree(g)[0].rows.map((r) => r.text).join(' ');
  assert.doesNotMatch(text(), /secretly wanted/);
  g.stage = 'end';
  assert.match(text(), /secretly wanted/);
});

test('what players type in a name is escaped in the tree', () => {
  const tree = [{ of: '<b>', rows: [{ depth: 1, name: '<img src=x>', text: '<b>', trait: 'Fierce', round: 3 }] }];
  assert.doesNotMatch(lineageHtml(tree) + peopleTree(tree), /<img|<b>/);
});

test('every domain gives two views, and every race starts as a base race with a trait', () => {
  assert.deepEqual(Object.keys(DOMAIN_VIEWS).sort(), Object.keys(DOMAIN_INFO).sort());
  for (const [d, v] of Object.entries(DOMAIN_VIEWS)) {
    assert.equal(v.length, 2, d);
    assert.notEqual(v[0][0], v[1][0], d);
    for (const [, t] of v) assert.ok(LINEAGE_TRAITS[t], `${d} ${t}`);
  }
  assert.deepEqual(RACES.map(baseRace), RACES);
  assert.deepEqual(['Wood Elves', 'drow', 'Mushroom folk'].map(baseRace), ['Elves', 'Elves', 'Mushroom folk']);
  assert.equal(raceTrait('Human'), raceTrait('Humans'));
});

test('small traits: homeland and guarded add defense', () => {
  const { g } = realm();
  const c = g.world.cells.find((x) => x.settlement?.people === 'home'), folk = g.world.peoples.at(-1), base = G.defense(g, c.i);
  folk.lineage = { of: 'Elves', trait: 'homeland', land: G.landOf(g.world, c) };
  assert.equal(G.defense(g, c.i), base + 1);
  folk.lineage.trait = 'guarded';
  assert.equal(G.defense(g, c.i), base, 'guarded needs a temple');
});
