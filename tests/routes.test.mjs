// Roads, trails, sea lanes, provinces and the places battles and eruptions leave. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWorld, findRoutes, findProvinces, isLand, neighbors, distance } from '../js/world.js';

const town = (c, god, name = `T${c.i}`) => { c.settlement = { name, god, state: null, capital: false, fort: 0 }; return c; };
// Two flat land hexes 4 apart, joined by flat land.
function pair(w) {
  const flat = w.cells.filter((c) => isLand(c) && c.relief === 'lowland' && !c.feature);
  for (const a of flat) for (const b of flat) if (distance(w, a.i, b.i) === 4 && findRoutes({ ...w, cells: w.cells.map((c) => ({ ...c, settlement: c === a || c === b ? {} : null })) }, 1).length) return [a, b];
  throw new Error('no pair');
}

test('towns of one god get a road, of different gods a trail, and an event cuts it for a while', () => {
  const w = generateWorld('routes', 4);
  const [a, b] = pair(w);
  town(a, 0); town(b, 0);
  let [r] = findRoutes(w, 3);
  assert.equal(r.kind, 'road');
  assert.equal(r.cut, false);
  assert.ok(r.path[0] === a.i || r.path[0] === b.i);
  b.settlement.god = 1;
  assert.equal(findRoutes(w, 3)[0].kind, 'trail');
  for (const c of w.cells) if (isLand(c) && c !== a && c !== b) c.cut = 4; // cut through round 4
  [r] = findRoutes(w, 4);
  assert.equal(r.cut, true);
  assert.equal(findRoutes(w, 5)[0].cut, false, 'open again once the cut runs out');
});

test('a state splits into one province per town, named for the town', () => {
  const w = generateWorld('provinces', 4);
  const [a, b] = pair(w);
  town(a, 0, 'Ardor'); town(b, 0, 'Belmere');
  for (const c of w.cells) if (isLand(c) && Math.min(distance(w, c.i, a.i), distance(w, c.i, b.i)) <= 2) c.state = 0;
  a.settlement.state = 0; b.settlement.state = 0;
  assert.equal(findProvinces(w), 2);
  assert.match(a.province, /^Ardor /);
  assert.match(b.province, /^Belmere /);
  assert.ok(w.cells.filter((c) => c.state === 0).every((c) => c.province), 'every hex of the state has a province');
  assert.ok(w.cells.filter((c) => c.state === null).every((c) => !c.province));
});

test('worlds have hot springs in the high country', () => {
  for (const seed of ['a', 'b', 'c']) {
    const w = generateWorld(seed, 4);
    const springs = w.cells.filter((c) => c.feature?.type === 'springs');
    assert.ok(springs.length >= 1, seed);
    assert.ok(springs.every((c) => c.relief !== 'lowland' && neighbors(w, c.i).some((n) => w.cells[n].relief === 'mountains' || w.cells[n].feature?.type === 'volcano')));
  }
});
