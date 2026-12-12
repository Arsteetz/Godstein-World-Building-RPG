// Every event, deed, prayer and lesser power can happen without breaking a game. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import * as SIM from '../js/sim.js';
import { EVENTS, DEEDS, PRAYERS, LESSER_POWERS } from '../js/data.js';
import { isLand } from '../js/world.js';

test('every event strikes a game in progress, and the game plays on', () => {
  for (const id of Object.keys(EVENTS)) {
    const run = SIM.startGame({ gods: 6, rounds: 12, seed: `ev-${id}` });
    while (run.g.round < 5 && SIM.stepGame(run));
    const g = run.g;
    g.phase = 'results';
    const hex = g.world.cells.find((c) => c.settlement && c.settlement.god !== null)?.i ?? g.world.cells.find(isLand).i;
    g.round++; g.phase = 'event'; g.omen = { round: g.round, id, hex };
    G.rollEvent(g);
    assert.equal(g.event.id, id);
    while (SIM.stepGame(run));
    assert.equal(g.stage, 'end', `${id}: the game plays on to the end`);
  }
});

test('new deeds, prayers and powers turn up in AI games', () => {
  const deeds = {}, prayers = new Set(), patrons = new Set();
  for (let k = 0; k < 12; k++) {
    const run = SIM.startGame({ gods: 6, rounds: 16, seed: `content-${k}` });
    while (SIM.stepGame(run)) for (const p of run.g.players) if (p.prayer) prayers.add(p.prayer.kind);
    for (const [d, n] of Object.entries(run.g.deedsDone || {})) deeds[d] = (deeds[d] || 0) + n;
    for (const c of G.powers(run.g)) if (c.feature.patron !== null) patrons.add(c.feature.kind);
  }
  const missing = Object.keys(DEEDS).filter((d) => !deeds[d]);
  console.log(`deeds: ${JSON.stringify(deeds)}\nprayers: ${[...prayers]}\npatrons: ${[...patrons]}`);
  assert.ok(missing.length <= 8, `deeds never done: ${missing.join(', ')}`);
  const unasked = Object.keys(PRAYERS).filter((p) => !prayers.has(p));
  assert.ok(unasked.length <= 2, `prayers never asked: ${unasked.join(', ')}`);
  assert.ok(patrons.size >= 4, `powers with a patron: ${[...patrons].join(', ')} of ${Object.keys(LESSER_POWERS).length}`);
});
