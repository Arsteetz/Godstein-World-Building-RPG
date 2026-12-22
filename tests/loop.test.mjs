// Fairness fixes, rifts and wonders (the first batch of core-loop fixes). Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import { isLand, neighbors, distance } from '../js/world.js';
import { MORTAL_DEEDS } from '../js/data.js';

function setup(seed, domains) {
  const g = G.newGame({ names: ['Ana', 'Bo', 'Cy'], rounds: 8, seed });
  g.players.forEach((p, k) => { G.keepDomains(g, k, domains?.[k] || ['Peace', 'Life']); p.godName = `God ${p.name}`; p.people = { name: `${p.name}folk`, race: 'Elves' }; });
  G.finishKeep(g); G.resolveSwap(g); G.finishDraft(g);
  G.chooseMap(g, g.mapSeeds[0]);
  g.phase = 'planning';
  return g;
}
const town = (g, pid, cell, fort = 0) => { cell.settlement = { name: `T${cell.i}`, god: pid, people: 'humans-north', fort, state: null, capital: false, founded: 1 }; return cell; };
const flat = (g) => g.world.cells.filter((c) => isLand(c) && c.relief === 'lowland' && !c.feature && !c.settlement && !c.people && !c.river && neighbors(g.world, c.i).every((n) => isLand(g.world.cells[n]) && !g.world.cells[n].feature));
const ring = (g, c) => neighbors(g.world, c.i).map((n) => g.world.cells[n]);
const resolve = (g) => { g.clashes = G.findClashes(g); for (const c of g.clashes) c.winner = 'all'; const out = G.resolveRound(g); g.phase = 'planning'; return out.join(' '); };

test('a first settlement never wakes an evil, and a woken evil strikes only from the next round', () => {
  const g = setup('wake1');
  const land = flat(g);
  const [a] = land;
  const b = land.find((c) => distance(g.world, c.i, a.i) === 4); // far from the Hunger, yet in reach if Travel is unclaimed
  ring(g, a)[0].feature = { type: 'evil', name: 'the Hunger', hidden: true };
  g.unclaimed = []; // no beast lairs or dusk raids to raze the new town
  g.players[0].hamlet = 1e9; // no hamlet of its peoples' own next to Home: this test is about the god's first settlement
  G.addOrder(g, 0, 'settle', a.i, 'Home');
  assert.doesNotMatch(resolve(g), /WAKES/);
  const evil = ring(g, b)[0];
  evil.feature = { type: 'evil', name: 'the Worm', hidden: true };
  G.addOrder(g, 0, 'settle', b.i, 'Second');
  const out = resolve(g);
  assert.match(out, /Worm WAKES/);
  assert.match(out, /Worm stirs/);
  assert.ok(b.settlement, 'the new town still stands');
});

test('a razed home carries the signature artifact to the god\'s nearest settlement', (t) => {
  const { max } = MORTAL_DEEDS;
  t.after(() => { MORTAL_DEEDS.max = max; });
  MORTAL_DEEDS.max = 0; // no deeds: a new wall could save the home
  const g = setup('relic', [['Twilight', 'Peace']]); // Twilight held: no dusk raid razes the home before the evil does
  const [a, b] = flat(g);
  G.addOrder(g, 0, 'settle', a.i, 'Home');
  resolve(g);
  town(g, 0, b, 2); // walled, so dusk raiders or lairs can't raze it too
  const relic = g.artifacts.find((x) => x.god === 0);
  assert.equal(relic.hex, a.i);
  a.feature = null;
  a.settlement.fort = 0;
  ring(g, a).find((c) => isLand(c) && !c.settlement).feature = { type: 'evil', name: 'the Worm', awake: true, threat: 3 };
  assert.match(resolve(g), /razes Home/, 'the home falls'); // its peoples may found a new town on the ruins the same round
  assert.equal(relic.hex, b.i);
  assert.ok(!relic.lost);
});

test('a state needs 3 settlements, and repeated names are told apart', () => {
  const g = setup('state');
  const home = town(g, 0, flat(g)[0]);
  assert.match(G.checkOrder(g, 0, 'state', home.i), /3 or more/);
  for (const c of ring(g, home).filter((x) => isLand(x)).slice(0, 2)) town(g, 0, c);
  assert.equal(G.addOrder(g, 0, 'state', home.i), null);
  resolve(g);
  const far = flat(g).find((c) => c.c > home.c + 8 || c.c < home.c - 8);
  town(g, 0, far);
  for (const c of ring(g, far).filter((x) => isLand(x)).slice(0, 2)) town(g, 0, c);
  G.addOrder(g, 0, 'state', far.i);
  resolve(g);
  assert.equal(g.states.length, 2);
  assert.notEqual(g.states[0].name, g.states[1].name);
});

test('a planar rift can be closed by attack, or bound by an Arcana god beside it', () => {
  const g = setup('rift1', [['Arcana', 'Order'], ['War', 'Peace']]);
  const [a, b] = flat(g);
  town(g, 1, a);
  const rift = ring(g, a).find((c) => isLand(c));
  rift.feature = { type: 'rift', name: 'planar rift' };
  assert.equal(G.checkOrder(g, 1, 'settle', rift.i) !== null, true, 'nobody settles on an open rift');
  let tries = 0, log = '';
  while (rift.feature && tries++ < 20) { g.orders = {}; for (let k = 0; k < 3; k++) G.addOrder(g, 1, 'attack', rift.i); log += resolve(g); }
  assert.equal(rift.feature, null);
  assert.match(log, /closes the planar rift! That is worth 3 Divine Power/); // by the log: a people's deed may also move favour that round
  const bound = ring(g, b).find((c) => isLand(c));
  bound.feature = { type: 'rift', name: 'planar rift' };
  town(g, 0, b, 3);
  const favor = g.players[0].favor;
  assert.match(resolve(g), /holds the rift .* bound/);
  assert.ok(g.players[0].favor >= favor + 1, 'binding it is worth 1'); // >=: a people's own deed may add more this round
});

test('a wonder scores and works for the god settled on or next to it', () => {
  const g = setup('wonder');
  const [a] = flat(g);
  const stone = ring(g, a).find((c) => isLand(c));
  stone.feature = { type: 'wonder', name: 'Weather Stone', hidden: false };
  const before = G.scores(g)[0].power;
  town(g, 0, a);
  assert.equal(G.scores(g)[0].wonders, 1);
  assert.equal(G.scores(g)[0].power, before + 1 + 2, 'a settlement and a wonder');
  g.players[1].domains = ['Tempest', 'Peace'];
  G.addOrder(g, 1, 'storm', a.i);
  a.settlement.fort = 2;
  assert.match(resolve(g), /Weather Stone shields/);
});

test('wild magic never stills artifacts in round 1', () => {
  const g = setup('wild', [['Peace', 'Life'], ['Peace', 'Life'], ['Peace', 'Life']]);
  assert.ok(g.unclaimed.includes('Arcana'));
  for (const [k, c] of flat(g).slice(0, 3).entries()) G.addOrder(g, k, 'settle', c.i, `Home ${k}`);
  assert.doesNotMatch(resolve(g), /Wild magic/);
});

test('an Ambition step scores once reached, and is kept', () => {
  const g = setup('ambition', [['Spirit', 'Peace']]);
  const [a, b, c] = flat(g);
  town(g, 0, a);
  const base = G.scores(g)[0].power;
  for (const x of [a, b, c]) x.landmark = { name: 'Stone', god: 0, round: 1 };
  assert.equal(G.ambitions(g, 0).find((x) => x.domain === 'Spirit').now, 3);
  assert.match(resolve(g), /step 1 of 3 of the Spirit Ambition/);
  assert.equal(G.scores(g)[0].ambition, 3);
  for (const x of [a, b, c]) x.landmark = null;
  assert.equal(G.scores(g)[0].ambition, 3, 'a step stays reached');
  assert.ok(G.scores(g)[0].power >= base + 3 - 1);
});

test('an order preview shows the Divine Power and Ambition progress it would bring, without changing the game', () => {
  const g = setup('preview', [['Spirit', 'Peace']]);
  const [a, b] = flat(g);
  town(g, 0, a);
  const before = JSON.stringify(g);
  const r = G.previewOrder(g, 0, 'landmark', b.i, 'Stone');
  assert.equal(JSON.stringify(g), before);
  assert.equal(r.power, 1);
  const spirit = r.ambitions.find((x) => x.domain === 'Spirit');
  assert.deepEqual([spirit.from, spirit.to], [0, 1]);
  const foe = town(g, 1, flat(g)[5]);
  assert.ok(G.previewOrder(g, 0, 'attack', foe.i).power >= 2, 'a won attack takes a settlement and 1 Divine Power');
});
