// Prayers: what peoples ask for, and what answering or ignoring them does. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import { isLand, neighbors } from '../js/world.js';

function setup(seed = 'prayers') {
  const g = G.newGame({ names: ['Ana', 'Bo'], rounds: 10, seed });
  g.players.forEach((p, k) => { G.keepDomains(g, k, p.hand.slice(0, 2)); p.godName = `God ${p.name}`; p.people = { name: `${p.name}folk`, race: 'Humans' }; });
  G.finishKeep(g); G.resolveSwap(g); G.finishDraft(g); G.chooseMap(g, g.mapSeeds[0]);
  g.round = 2; g.phase = 'planning';
  return g;
}
const town = (g, pid) => {
  const c = g.world.cells.find((x) => isLand(x) && x.relief === 'lowland' && !x.feature && !x.settlement && neighbors(g.world, x.i).every((n) => isLand(g.world.cells[n]) && !g.world.cells[n].settlement));
  c.settlement = { name: `T${c.i}`, god: pid, people: 'humans-north', fort: 0, state: null, capital: false, founded: 1, buildings: [] };
  return c;
};
const resolve = (g) => { g.clashes = G.findClashes(g); for (const c of g.clashes) c.winner = 'all'; return G.resolveRound(g).join('\n'); };

test('a god with no settlement has no prayer; with one, a calm people asks for a sign', () => {
  const g = setup();
  assert.equal(G.prayerFor(g, 0, { pick: (a) => a[0] }), null);
  town(g, 0);
  const pr = G.prayerFor(g, 0, { pick: (a) => a[0] });
  assert.equal(pr.kind, 'sign');
  assert.equal(pr.round, g.round + 1);
});

test('a lair beside a town brings prayers for walls or deliverance, and the right orders answer them', () => {
  const g = setup('lair');
  const t = town(g, 0);
  const lair = g.world.cells[neighbors(g.world, t.i)[0]];
  lair.feature = { type: 'monster', name: 'horde' };
  const kinds = new Set();
  for (let k = 0; k < 2; k++) kinds.add(G.prayerFor(g, 0, { pick: (a) => a[k % a.length] }).kind);
  assert.deepEqual([...kinds].sort(), ['deliverance', 'walls']);
  const walls = { kind: 'walls', hex: t.i };
  assert.ok(G.answers(g, 0, walls, { type: 'fortify', hex: t.i }));
  assert.ok(!G.answers(g, 0, walls, { type: 'landmark', hex: t.i }));
  assert.ok(G.answers(g, 0, { kind: 'deliverance', hex: lair.i }, { type: 'attack', hex: lair.i }));
});

test('an answered prayer gives Divine Power and Devotion; an ignored one costs Devotion', () => {
  const g = setup('answer1');
  const t = town(g, 0);
  const p = g.players[0];
  p.prayer = { kind: 'walls', hex: t.i, text: `walls for ${t.settlement.name}`, round: g.round };
  G.addOrder(g, 0, 'fortify', t.i);
  const fav = p.favor, dev = p.devotion;
  assert.match(resolve(g), /answers its peoples' prayer for walls/);
  assert.equal(p.favor - fav >= 1, true);
  assert.ok(p.devotion >= dev + 1, 'answered: Devotion rises (deeds may move it a little too)');
  g.round++; g.phase = 'planning';
  p.prayer = { kind: 'walls', hex: t.i, text: 'walls', round: g.round };
  assert.match(resolve(g), /prayed for walls and heard nothing \(−1 Devotion\)/);
});
