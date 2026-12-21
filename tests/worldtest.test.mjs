import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWorld } from '../js/world.js';
import { measureWorld, summarizeWorlds, worldTestMarkdown } from '../js/worldtest.js';

// A 12 by 12 all-land world with the biome of each hex picked by fn(column, row).
const made = (fn, relief = 'lowland') => ({ seed: 'made', w: 12, h: 12, cells: Array.from({ length: 144 }, (_, i) => ({ i, c: i % 12, r: Math.floor(i / 12), water: null, relief, biome: fn(i % 12, Math.floor(i / 12)) })) });

test('the world test tells stripes from blocks', () => {
  const bands = measureWorld(made((c, r) => (((r >> 1) + (c > 5)) % 2 ? 'forest' : 'grassland')));
  const blocks = measureWorld(made((c, r) => (((r >> 2) + (c >> 2)) % 2 ? 'forest' : 'grassland')));
  assert.ok(bands.stripes > 3 && blocks.stripes < 1.7, `${bands.stripes} vs ${blocks.stripes}`);
  assert.equal(blocks.shares.forest + blocks.shares.grassland, 100);
});

test('the world test finds clashing neighbours and lone hexes, and lets mountains part them', () => {
  const split = (c) => (c < 6 ? 'desert' : 'jungle');
  const clash = measureWorld(made(split));
  assert.ok(clash.clashes > 0);
  assert.deepEqual(Object.keys(clash.pairs), ['desert/jungle']);
  assert.equal(measureWorld(made(split, 'mountains')).clashes, 0);
  assert.equal(measureWorld(made((c, r) => (c === 5 && r === 5 ? 'swamp' : 'forest'))).lone, 100 / 144);
});

test('a batch of real worlds is held against the goals', () => {
  const rows = Array.from({ length: 5 }, (_, k) => measureWorld(generateWorld(`wt-${k}`, 4)));
  for (const r of rows) assert.ok(Math.abs(Object.values(r.shares).reduce((a, b) => a + b, 0) - 100) < 1e-6, 'every land biome has a goal');
  const s = summarizeWorlds(rows);
  assert.equal(s.findings.length, [...s.biomes, ...s.layout].filter((x) => x.verdict).length);
  const flat = summarizeWorlds([measureWorld(made(() => 'desert'))]);
  assert.ok(flat.findings.some((t) => /^Desert: too much/.test(t)));
  const md = worldTestMarkdown(s, { gods: 4, held: [], seed: 'wt' });
  for (const h of ['What to fix', 'Layout', 'wt-3']) assert.ok(md.includes(h));
});
