// Early wins by Claim (Hegemony, Concord), long-game Ambitions and the AI's answer to a claimant. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import { leader } from '../js/ai.js';
import { isLand } from '../js/world.js';

function setup(seed = 'victory', rounds = 10) {
  const g = G.newGame({ names: ['Ana', 'Bo'], rounds, seed });
  g.players.forEach((p, k) => { G.keepDomains(g, k, p.hand.slice(0, 2)); p.godName = `God ${p.name}`; p.people = { name: `${p.name}folk`, race: 'Humans' }; });
  G.finishKeep(g); G.resolveSwap(g); G.finishDraft(g); G.chooseMap(g, g.mapSeeds[0]);
  g.rounds = rounds; g.phase = 'planning';
  return g;
}
const resolve = (g) => { g.clashes = G.findClashes(g); for (const c of g.clashes) c.winner = 'all'; return G.resolveRound(g).join('\n'); };
// The next round starts the way nextPhase starts it, after the victory check.
const next = (g) => { g.round++; g.phase = 'planning'; };
const towns = (g, pid, n) => g.world.cells.filter((c) => isLand(c) && !c.settlement && !c.feature).slice(0, n)
  .map((c, k) => { c.settlement = { name: `H${pid}-${k}`, god: pid, people: 'humans-north', fort: 3, state: null, capital: false, founded: 1, buildings: [] }; return c; });

test('Hegemony is claimed at the end of one round and won at the end of the next', () => {
  const g = setup();
  towns(g, 0, 12);
  assert.match(resolve(g), /God Ana claims Hegemony/);
  assert.equal(G.checkVictory(g), null, 'a fresh claim does not win yet');
  assert.equal(leader(g), 0, 'AI gods turn on the claimant');
  next(g);
  assert.match(resolve(g), /held Hegemony for a full round/);
  const win = G.checkVictory(g);
  assert.equal(win.path, 'hegemony');
  assert.equal(win.id, 0);
});

test('a claim that no longer holds is broken, and wins nothing', () => {
  const g = setup('broken');
  const mine = towns(g, 0, 12);
  resolve(g);
  assert.equal(g.claims.length, 1);
  next(g);
  for (const c of mine.slice(0, 9)) c.settlement = null;
  assert.match(resolve(g), /claim to Hegemony is broken/);
  assert.equal(G.checkVictory(g), null);
});

test('Concord needs 2 states, pacts with half the gods and 3 quiet rounds', () => {
  const g = setup('concord');
  g.round = 5;
  const s = [{ id: 0, settlements: 0, share: 0, states: 2, power: 0 }, { id: 1, settlements: 0, share: 0, states: 0, power: 0 }];
  assert.deepEqual(G.claimPaths(g, s), [], 'no pact yet');
  g.pacts = [{ a: 0, b: 1, round: 1 }];
  assert.deepEqual(G.claimPaths(g, s), [{ id: 0, path: 'concord' }]);
  g.grudges = [{ by: 1, on: 0, round: 3 }];
  assert.deepEqual(G.claimPaths(g, s), [], 'attacked 2 rounds ago');
  g.grudges[0].round = 2;
  assert.deepEqual(G.claimPaths(g, s), [{ id: 0, path: 'concord' }], 'attacked 3 rounds ago is long enough');
});

test('Ambitions get a 4th and 5th step in long and endless games', () => {
  assert.equal(G.ambitions(setup('short', 10), 0)[0].steps.length, 3);
  const long = G.ambitions(setup('long', 20), 0)[0];
  assert.equal(long.steps.length, 5);
  assert.deepEqual(long.steps.slice(3), [Math.ceil(long.steps[2] * 1.5), long.steps[2] * 2]);
  assert.equal(G.ambitions(setup('endless', 0), 0)[0].steps.length, 5);
});
