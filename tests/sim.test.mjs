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
  assert.ok(s.ms > 0 && s.games_.every((x) => x.ms > 0));
  assert.equal(Object.values(s.races).reduce((x, r) => x + r.played, 0), runs.reduce((x, r) => x + r.g.players.length, 0)); // gods born in play count too
  const md = SIM.summaryMarkdown(s, opts);
  for (const h of ['Domains', 'Races', 'Run time', 'did nothing', 'Orders given']) assert.match(md, new RegExp(h));
});

test('lineages count under every domain of the god whose state split', () => {
  const run = SIM.runGame({ gods: 3, rounds: 1, seed: 'kin' });
  const [a, b] = run.g.players[0].domains;
  run.g.splits = [{ cause: 'belief', domains: [a, b], stay: {}, leave: {} }, { cause: 'land', domains: [a], stay: null, leave: {} }, { cause: 'land', domains: [], stay: null, leave: {} }];
  const s = SIM.summarize([run]), made = (d) => SIM.lineageRows(s).find((x) => x.domain === d).made;
  assert.deepEqual(s.lineages, { total: 4, games: 1, godless: 1, causes: { belief: 2, land: 2 }, domains: { [a]: 3, [b]: 2 } });
  assert.deepEqual([made(a), made(b)], [3, 2]);
  assert.equal(SIM.lineageRows(s).length, Object.keys(s.domains).length, 'a domain with no lineages still has a row');
  assert.match(SIM.summaryMarkdown(s, { gods: 3, rounds: 1, seed: 'kin' }), /## Lineages\n\n4 lineages in 1 of 1 games/);
});

test('race traits count only when they change a rolled outcome', () => {
  const runs = Array.from({ length: 6 }, (_, k) => SIM.runGame({ gods: 6, rounds: 8, seed: `fire-${k}` }));
  const fired = runs.reduce((n, r) => n + Object.values(r.g.fired || {}).reduce((x, y) => x + y, 0), 0);
  assert.ok(fired > 0);
  assert.ok(!runs.some((r) => r.g.fired?.devoted));
});

test('the watchdog stops a game that goes in circles and keeps where it was', () => {
  const run = SIM.startGame({ gods: 3, rounds: 8, seed: 'stall-1' });
  run.g.phase = 'nowhere'; // no phase follows this one, so the game can never reach a new round
  let steps = 0;
  while (SIM.stepGame(run)) steps++;
  assert.equal(steps, SIM.STALL_STEPS);
  assert.match(run.stuck.why, /no new round/);
  assert.match(run.stuck.where, /round 1, nowhere/);
  assert.ok(run.stuck.last.length > 0);
  const s = SIM.summarize([run]);
  assert.equal(s.stuck[0].seed, 'stall-1');
  assert.equal(s.games_[0].winner, 'stopped');
  assert.match(SIM.summaryMarkdown(s, { gods: 3, rounds: 8, seed: 'stall' }), /Stopped by the watchdog/);
});
