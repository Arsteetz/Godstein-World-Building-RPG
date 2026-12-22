// Schisms and twin gods, states shared by pact partners, and what each people brings. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import * as AI from '../js/ai.js';
import * as SIM from '../js/sim.js';
import { toMarkdown } from '../js/export.js';
import { hexFacts } from '../js/map.js';
import { isLand, distance } from '../js/world.js';
import { SCHISM, GOD_COLORS, TWIN_COLORS } from '../js/data.js';

// A game with god 0 ruling one state of n towns in a clump, on a map cleared of beasts so that nothing else strikes them.
function realm(n, seed = 'schism') {
  const g = SIM.setupGame({ gods: 4, rounds: 0, seed });
  g.pacts = []; g.orders = {};
  for (const c of g.world.cells) if (c.feature) c.feature = null;
  const land = g.world.cells.filter((c) => isLand(c) && c.relief !== 'mountains');
  const seat = land.find((c) => land.filter((x) => distance(g.world, x.i, c.i) <= 2).length >= 15);
  const towns = land.filter((x) => distance(g.world, x.i, seat.i) <= 2).sort((a, b) => distance(g.world, a.i, seat.i) - distance(g.world, b.i, seat.i)).slice(0, n);
  g.world.peoples.push({ id: 'home', name: 'Home folk', race: 'Elves', god: 0, origin: seat.i, round: 0 });
  g.players[0].chosen = 'home';
  g.states.push({ id: 0, name: 'the Realm', god: 0, capital: seat.i, people: 'home', founded: 0, fallen: null });
  for (const c of towns) {
    c.settlement = { name: `T${c.i}`, god: 0, people: 'home', fort: 9, state: 0, capital: c === seat, founded: 0 };
    c.people = 'home'; c.state = 0;
  }
  return { g, st: g.states[0], towns };
}
const secede = (g, st) => { st.quarrel = { round: g.round - SCHISM.rounds, towns: G.schismatics(g, st)?.towns.map((c) => c.i) || [] }; G.resolveRound(g); };

test('a state splits over its god, and the part that leaves follows an allied twin with its own Tarot card', () => {
  const { g, st } = realm(8);
  const p = g.players[0];
  secede(g, st);
  const q = g.players[4];
  assert.equal(q.twin, 0);
  assert.equal(q.letter, g.players[0].letter);
  assert.ok(q.ai && !q.child);
  assert.deepEqual(q.domains.toSorted(), p.domains.slice(0, 2).toSorted());
  assert.ok(q.tarot && q.tarot !== p.tarot);
  assert.ok(G.hasPact(g, 0, q.id), 'they start with a pact');
  assert.equal(st.god, 0);
  assert.equal(g.world.cells[st.capital].settlement.god, 0, 'the first god keeps the capital');
  const own = g.states.find((s) => s.god === q.id);
  const left = g.world.cells.filter((c) => c.settlement?.state === own.id);
  assert.ok(left.length >= 4 && left.every((c) => c.settlement.god === q.id));
  assert.ok(left.some((c) => c.i === own.capital && c.settlement.capital));
  assert.equal(g.world.peoples.find((x) => x.id === q.chosen).race, 'Elves', 'still the same race');
  assert.match(toMarkdown(g), /\*\*Twin of:\*\*/);
  g.phase = 'results';
  for (let k = 0; k < 10; k++) AI.advance(g);
  assert.ok(g.round > 1, 'the game plays on');
});

test('a twin wears its original\'s twin shade, and a save can\'t give it another', () => {
  assert.equal(TWIN_COLORS.length, GOD_COLORS.length);
  assert.equal(new Set([...TWIN_COLORS, ...GOD_COLORS]).size, 2 * GOD_COLORS.length);
  const { g, st } = realm(8);
  secede(g, st);
  assert.equal(g.players[4].color, TWIN_COLORS[0]);
  g.players[4].color = '"><script>';
  assert.equal(G.migrate(g).players[4].color, TWIN_COLORS[0]);
  g.players[4].twin = 'x';
  assert.equal(G.migrate(g).players[4].color, GOD_COLORS[4]);
});

test('a second schism, or one with no room for a god, leaves two states under the same god', () => {
  for (const full of [false, true]) {
    const { g, st } = realm(8);
    if (full) while (g.players.length < GOD_COLORS.length) g.players.push({ ...structuredClone(g.players[3]), id: g.players.length });
    else g.players[3].twin = 0;
    const n = g.players.length;
    secede(g, st);
    assert.equal(g.players.length, n);
    assert.equal(g.states.filter((s) => s.god === 0 && s.fallen === null).length, 2);
    assert.equal(G.scores(g)[0].states, 1, 'the halves of a split state score as one');
  }
});

test('another people leaves first, a temple among them prevents it, and a small state never splits', () => {
  const { g, st, towns } = realm(4);
  assert.equal(G.schismatics(g, st), null);
  g.world.peoples.push({ id: 'kin', name: 'Hill folk', race: 'Dwarves', god: 0, origin: towns[2].i, round: 0 });
  for (const c of towns.slice(2)) c.settlement.people = c.people = 'kin';
  assert.deepEqual(G.schismatics(g, st).towns, towns.slice(2));
  const h = structuredClone(g);
  secede(h, h.states[0]);
  assert.equal(h.players[4].chosen, 'kin', 'the twin takes that people whole');
  assert.equal(h.world.peoples.find((x) => x.id === 'kin').god, 4);
  st.quarrel = { round: g.round - SCHISM.rounds, towns: towns.slice(2).map((c) => c.i) };
  assert.match(hexFacts(g.world, towns[0].i, { players: g.players, states: g.states }).rows.map((r) => r.text).join(' '), /It quarrels over its god/);
  towns[3].settlement.buildings = ['temple'];
  G.resolveRound(g);
  assert.equal(g.players.length, 4);
  assert.equal(st.quarrel, undefined, 'reconciled');
});

test('a town joins a pact partner\'s state for an action, both gain power, and it leaves when the pact ends', () => {
  const { g, st, towns } = realm(3);
  const spot = g.world.cells.find((c) => isLand(c) && !c.settlement && towns.some((t) => distance(g.world, t.i, c.i) <= 2));
  spot.settlement = { name: 'Guest', god: 1, people: null, fort: 9, state: null, capital: false, founded: 0 };
  assert.match(G.checkOrder(g, 1, 'join', spot.i), /pact partner/);
  G.makePact(g, 0, 1);
  assert.equal(G.addOrder(g, 1, 'join', spot.i), null);
  G.resolveRound(g);
  assert.equal(spot.settlement.state, st.id);
  assert.equal(st.god, 0);
  const alone = structuredClone(g);
  alone.world.cells[spot.i].settlement.state = null;
  for (const pid of [0, 1]) assert.equal(G.scores(g)[pid].trade - G.scores(alone)[pid].trade, 1);
  assert.match(hexFacts(g.world, spot.i, { players: g.players, states: g.states }).rows.map((r) => r.text).join(' '), /Gods who share it/);
  G.breakPact(g, 1, 0);
  G.resolveRound(g);
  assert.notEqual(spot.settlement.state, st.id);
});

test('a spawned people founds a town by the next round and lends its race\'s trait while it holds one', () => {
  const { g } = realm(3);
  const hex = g.world.cells.find((c) => isLand(c) && !c.settlement && !c.people && !c.feature && c.relief !== 'mountains').i;
  g.players[0].people.race = 'Elves';
  assert.equal(G.trait(g, 0, 'lucky'), false);
  assert.equal(G.addOrder(g, 0, 'spawn', hex, 'Halflings'), null);
  G.resolveRound(g);
  g.round++;
  G.resolveRound(g);
  assert.equal(g.world.cells[hex].settlement.god, 0);
  assert.ok(G.trait(g, 0, 'lucky'));
  const kin = g.world.cells[hex].settlement.people;
  for (const c of g.world.cells) { if (c.settlement?.people === kin) c.settlement = null; if (c.people === kin) c.people = null; }
  G.resolveRound(g);
  assert.equal(G.trait(g, 0, 'lucky'), false);
});
