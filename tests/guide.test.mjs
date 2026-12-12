// The Game Guide walks a first game. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import * as SIM from '../js/sim.js';
import { guideStep, startGuide, suggestHex, locked } from '../js/guide.js';

test('the guide leads round 1 planning from an empty map to a first town, and locks advanced actions until round 3', () => {
  const g = SIM.setupGame({ gods: 4, rounds: 8, seed: 'guide' });
  assert.equal(guideStep(g, 0), null, 'no guide unless started');
  startGuide(g);
  g.phase = 'planning'; g.planIndex = 0; g.orders = {};
  assert.equal(guideStep(g, 0).id, 'pick');
  const hex = suggestHex(g, 0);
  assert.notEqual(hex, null);
  assert.equal(G.checkOrder(g, 0, 'settle', hex), null, 'the suggested hex takes a settlement');
  assert.equal(G.ordersFor(g, 0).length, 0, 'suggesting plans on a copy, not the real game');
  assert.equal(guideStep(g, 0, hex).id, 'settle');
  assert.equal(G.addOrder(g, 0, 'settle', hex, 'Dawnhold'), null);
  assert.equal(guideStep(g, 0, hex).id, 'rest');
  assert.ok(locked(g, 'landmark', false) && !locked(g, 'settle', false) && !locked(g, 'ley', true));
  g.round = 3;
  assert.ok(!locked(g, 'landmark', false));
  g.states.push({ god: 1, fallen: null });
  g.phase = 'results';
  assert.equal(guideStep(g, 0).id, 'state');
  g.guide.seen.push('state');
  assert.equal(guideStep(g, 0), null, 'a tip shows once');
});
