import test from 'node:test';
import assert from 'node:assert/strict';
import * as SIM from '../js/sim.js';

test('AI Player Mode replays the same game from a seed and sums up a batch', () => {
  const opts = { gods: 4, rounds: 8 };
  const a = SIM.runGame({ ...opts, seed: 'sim-1' });
  const b = SIM.runGame({ ...opts, seed: 'sim-1' });
  assert.equal(a.g.stage, 'end');
  assert.deepEqual(a.g.log.map((e) => e.text), b.g.log.map((e) => e.text));
  const runs = [a, SIM.runGame({ ...opts, seed: 'sim-2' }), SIM.runGame({ gods: 3, rounds: 0, seed: 'sim-3' })];
  const s = SIM.summarize(runs);
  assert.equal(s.games, 3);
  assert.equal(s.games_.length, 3);
  assert.ok(Object.values(s.actions).reduce((x, y) => x + y, 0) > 0);
  const md = SIM.summaryMarkdown(s, opts);
  for (const h of ['Domains', 'did nothing', 'Orders given']) assert.match(md, new RegExp(h));
});
