// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWorld, isLand, neighbors, habitability } from '../js/world.js';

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

test('worlds are Earth-like: several continents, mountain ranges, lakes and long rivers', () => {
  for (let s = 0; s < 20; s++) {
    const w = generateWorld(`earth-${s}`, 3 + (s % 6));
    const land = w.cells.filter(isLand);
    // Landmasses: flood-fill the land.
    const seen = new Set(), sizes = [];
    for (const c of land) {
      if (seen.has(c.i)) continue;
      let n = 0;
      const st = [c.i];
      seen.add(c.i);
      while (st.length) { const i = st.pop(); n++; for (const x of neighbors(w, i)) if (isLand(w.cells[x]) && !seen.has(x)) { seen.add(x); st.push(x); } }
      sizes.push(n);
    }
    assert.ok(sizes.filter((n) => n >= land.length * 0.12).length >= 2, `seed ${s}: at least 2 continents (${sizes.sort((a, b) => b - a).slice(0, 4)})`);
    // Mountains run in chains: most mountain hexes touch another.
    const mtn = land.filter((c) => c.relief === 'mountains');
    assert.ok(mtn.filter((c) => neighbors(w, c.i).some((n) => w.cells[n].relief === 'mountains')).length >= mtn.length * 0.8, `seed ${s}: mountain ranges`);
    assert.ok(w.cells.some((c) => c.water === 'lake'), `seed ${s}: a lake`);
    assert.ok(w.cells.filter((c) => c.river).length >= land.length / 12, `seed ${s}: rivers`);
  }
});

test('climate: rain shadows, growing rivers, draining lakes and polar ice', () => {
  let shadowDry = 0, shadowWet = 0;
  for (let s = 0; s < 20; s++) {
    const w = generateWorld(`climate-${s}`, 4);
    const at = (c, r) => w.cells[r * w.w + c];
    // Rivers grow: flow never drops going downstream, and big rivers exist.
    for (const c of w.cells.filter((x) => x.river && x.down !== null && w.cells[x.down].river)) assert.ok(w.cells[c.down].flow >= c.flow, `seed ${s}: flow grows at ${c.i}`);
    assert.ok(w.cells.some((c) => c.flow >= 5), `seed ${s}: a river with tributaries`);
    // Every lake has a river leaving it.
    for (const c of w.cells.filter((x) => x.water === 'lake')) {
      const body = new Set([c.i]);
      for (const i of body) for (const n of neighbors(w, i)) if (w.cells[n].water === 'lake') body.add(n);
      assert.ok([...body].some((i) => neighbors(w, i).some((n) => w.cells[n].river && !body.has(w.cells[n].down))), `seed ${s}: lake at ${c.i} drains`);
    }
    // Ice sits at the poles, never near the equator.
    for (const c of w.cells.filter((x) => x.biome === 'ice' || x.biome === 'seaice')) assert.ok(Math.abs((c.r + 0.5) / w.h - 0.5) > 0.3, `seed ${s}: ice at row ${c.r}`);
    assert.ok(w.cells.some((c) => c.biome === 'seaice'), `seed ${s}: sea ice`);
    // Rain shadow: in the westerlies (wind blowing east), land just east of a mountain is drier than just west.
    for (let r = 0; r < w.h; r++) {
      const lat = Math.abs((r + 0.5) / w.h - 0.5) * 2;
      if (lat <= 0.4 || lat >= 0.6) continue;
      for (let c = 1; c < w.w - 1; c++) {
        if (at(c, r).relief !== 'mountains') continue;
        const west = at(c - 1, r), east = at(c + 1, r);
        if (isLand(west) && isLand(east) && west.relief !== 'mountains' && east.relief !== 'mountains') { shadowWet += west.moist; shadowDry += east.moist; }
      }
    }
  }
  assert.ok(shadowDry < shadowWet, `lee sides are drier (${shadowDry.toFixed(1)} vs ${shadowWet.toFixed(1)})`);
});

test('starting peoples have their homelands on good land', () => {
  let home = 0, land = 0, n = 0;
  for (let s = 0; s < 20; s++) {
    const w = generateWorld(`home-${s}`, 4);
    const all = w.cells.filter(isLand);
    for (const p of w.peoples) { home += habitability(w, w.cells[p.origin]); n++; }
    land += all.reduce((t, c) => t + habitability(w, c), 0) / all.length;
  }
  assert.ok(home / n > (land / 20) + 1, `homelands average ${(home / n).toFixed(2)}, all land ${(land / 20).toFixed(2)}`);
});

test('worlds name their continents, seas, ranges, lakes and rivers, each in its nearest people\'s style', () => {
  for (const seed of ['ash-oak-1', 'tide-moon-7', 'iron-vale-42']) {
    const w = generateWorld(seed, 4);
    const kinds = new Set(w.regions.map((r) => r.kind));
    for (const k of ['continent', 'sea', 'range', 'river']) assert.ok(kinds.has(k), `${seed} has a named ${k}`);
    const names = w.regions.map((r) => r.name);
    assert.equal(new Set(names).size, names.length, 'names are unique');
    for (const r of w.regions) {
      assert.ok(r.hexes.includes(r.at), 'label sits on its own region');
      const ok = { continent: isLand, isle: isLand, range: (c) => c.relief === 'mountains', river: (c) => c.river, lake: (c) => c.water === 'lake', sea: (c) => c.water === 'ocean', ocean: (c) => c.water === 'ocean' }[r.kind];
      assert.ok(r.hexes.every((i) => ok(w.cells[i])), `${r.name} covers only ${r.kind} hexes`);
    }
    assert.deepEqual(generateWorld(seed, 4).regions, w.regions, 'same seed, same names');
  }
});
