// Map drawing. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as SIM from '../js/sim.js';
import { renderMap } from '../js/map.js';

test('the map shades exactly the hexes it is told an action cannot target', () => {
  const g = SIM.setupGame({ gods: 3, rounds: 8, seed: 'shade' });
  const svg = renderMap(g.world, { dim: new Set([0, 1, 2]) });
  assert.equal(svg.match(/<g class="shade">(.*?)<\/g>/)[1].match(/<polygon/g).length, 3);
  assert.match(renderMap(g.world), /<g class="shade"><\/g>/);
});
