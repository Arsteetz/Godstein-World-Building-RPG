// Every event, deed, prayer and lesser power can happen without breaking a game. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import * as SIM from '../js/sim.js';
import { EVENTS, DEEDS, PRAYERS, LESSER_POWERS } from '../js/data.js';
import { isLand, neighbors } from '../js/world.js';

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

test('drought, the wasting, floods and eruptions change the land', () => {
  const strike = (id) => {
    const run = SIM.startGame({ gods: 4, rounds: 12, seed: `land-${id}` });
    while (run.g.round < 3 && SIM.stepGame(run));
    const g = run.g;
    const hex = g.world.cells.find((c) => isLand(c) && c.relief === 'lowland' && !c.river && !['tundra', 'taiga', 'volcanic', 'swamp'].includes(c.biome)).i;
    g.phase = 'results'; g.round++; g.phase = 'event'; g.omen = { round: g.round, id, hex };
    G.rollEvent(g);
    return { g, cell: g.world.cells[hex] };
  };
  assert.equal(strike('drought').cell.biome, 'desert');
  assert.equal(strike('wasting').cell.biome, 'wastes');
  assert.equal(strike('flood').cell.biome, 'swamp');
  const { g } = strike('eruption');
  const v = g.world.cells[g.event.hex];
  assert.ok(neighbors(g.world, v.i).some((n) => g.world.cells[n].biome === 'wastes'), 'ash wastes around the volcano');
  assert.equal(G.actionCost(g, 0, 'settle', g.world.cells.find((c) => c.biome === 'wastes').i) >= 2, true, 'wastes are hard to settle');
});

test('new deeds, prayers and powers turn up in AI games', () => {
  const deeds = {}, prayers = new Set(), patrons = new Set();
  for (let k = 0; k < 20; k++) { // few powers find a patron in 16 rounds, so it takes about 20 games to see 4 kinds reliably
    const run = SIM.startGame({ gods: 6, rounds: 16, seed: `content-b-${k}` });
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
