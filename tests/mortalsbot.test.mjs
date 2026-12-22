// The Mortals bot (trial): states with goals of their own. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import { startGame, stepGame } from '../js/sim.js';
import { GOALS, MORTALS } from '../js/data.js';

const play = (mortals, seed = 'will', each = () => {}) => {
  const run = startGame({ gods: 6, rounds: 8, seed, mortals });
  while (stepGame(run)) each(run.g);
  return run.g;
};

test('states follow goals of their own, and the results sum them up in at most two lines', () => {
  const seen = new Set();
  const g = play(true, 'will', (x) => {
    for (const st of x.states) if (st.goal && st.fallen === null) { seen.add(st.goal.kind); assert.ok(st.goal.until <= x.round + MORTALS.rethink); }
    if (x.phase === 'results') {
      const at = x.lastResults.map((t, k) => (/^The mortals' round: |^Mortal conquests: /.test(t) ? k : -1)).filter((k) => k >= 0);
      assert.ok(at.length <= 2 && at.every((k) => k < 2), 'the summary leads the results');
      assert.ok(!x.lastResults.some((t) => / spreads: settlers from | trades with /.test(t)), 'single moves stay in the chronicle');
    }
  });
  assert.ok(seen.size >= 2 && [...seen].every((k) => GOALS[k]));
  assert.ok(g.log.some((e) => e.text.startsWith('The mortals\' round: ')));
});

test('games without the bot have none of it, and the same seed with it plays the same', () => {
  const off = play(false);
  assert.ok(!off.states.some((s) => s.goal) && !off.log.some((e) => e.text.startsWith('The mortals\' round: ')));
  assert.deepEqual(play(true).log, play(true).log);
});

test('a state never weighs more places than the cap, and never marches on a partner or a god of its own', () => {
  let looked = 0;
  play(true, 'cap4', (g) => {
    if (g.phase !== 'results') return;
    const all = g.world.cells.filter((c) => c.settlement);
    for (const st of g.states.filter((s) => s.fallen === null && s.god !== null)) {
      const towns = all.filter((c) => c.settlement.state === st.id && c.settlement.god === st.god);
      if (!towns.length) continue;
      const moves = G.mortalMoves(g, st, towns, all);
      for (const list of Object.values(moves)) assert.ok(list.length <= MORTALS.weigh);
      for (const c of moves.fight) assert.ok(c.settlement.god !== st.god && !(c.settlement.god !== null && G.hasPact(g, st.god, c.settlement.god)));
      looked++;
    }
  });
  assert.ok(looked > 5);
});
