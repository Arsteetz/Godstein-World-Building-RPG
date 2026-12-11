// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWorld, isLand } from '../js/world.js';

test('same seed gives the same world, different seeds differ', () => {
  assert.equal(JSON.stringify(generateWorld('ash-oak-1', 4)), JSON.stringify(generateWorld('ash-oak-1', 4)));
  assert.notEqual(JSON.stringify(generateWorld('ash-oak-1', 4)), JSON.stringify(generateWorld('ash-oak-2', 4)));
});

test('worlds have the features the PD asks for', () => {
  for (let s = 0; s < 20; s++) {
    const w = generateWorld(`seed-${s}`, 3 + (s % 4));
    const land = w.cells.filter(isLand);
    assert.ok(land.length > w.cells.length * 0.3, 'enough land');
    assert.ok(w.cells.some((c) => c.water === 'ocean'));
    assert.ok(land.some((c) => c.relief === 'mountains'));
    assert.equal(w.cells.filter((c) => c.feature?.type === 'wonder').length, 5 + Math.floor((3 + (s % 4)) / 2), '5 wonders and 1 for every 2 gods');
    assert.ok(w.cells.some((c) => c.feature?.type === 'evil'));
    assert.equal(w.peoples.length, 2);
    // Every river either flows on or ends in water.
    for (const c of w.cells.filter((c) => c.river)) {
      if (c.down === null) continue;
      const d = w.cells[c.down];
      assert.ok(d.water || d.river, `river at ${c.i} flows somewhere`);
    }
  }
});

test('Tempest makes a wetter world', () => {
  const plain = generateWorld('x', 4).cells.filter(isLand).length;
  const storm = generateWorld('x', 4, ['Tempest']).cells.filter(isLand).length;
  assert.ok(storm < plain);
});
