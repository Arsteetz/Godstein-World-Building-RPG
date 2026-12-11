// Seeded hex world generation. Pointy-top hexes in "odd-r" offset layout: odd rows shift right half a hex.
import { makeRng, hashString } from './rng.js';
import { WONDERS, WONDER_BASE, LESSER_POWERS, ANCIENT_ARTIFACTS, ANCIENT_EVILS } from './data.js';

// shortcut: map size per player count is a guess (PD open question), tune after playtests.
export function mapSize(players) {
  // Each side is ×1.22 of the old size, so about 50% more hexes.
  return { w: Math.round((22 + players * 4) * 1.225), h: Math.round((14 + players * 2) * 1.225) };
}

export function neighbors(world, i) {
  const { w, h } = world;
  const c = i % w, r = Math.floor(i / w);
  const d = r & 1
    ? [[1, 0], [-1, 0], [0, -1], [1, -1], [0, 1], [1, 1]]
    : [[1, 0], [-1, 0], [-1, -1], [0, -1], [-1, 1], [0, 1]];
  const out = [];
  for (const [dc, dr] of d) {
    const nc = c + dc, nr = r + dr;
    if (nc >= 0 && nc < w && nr >= 0 && nr < h) out.push(nr * w + nc);
  }
  return out;
}

export function distance(world, a, b) {
  const cube = (i) => {
    const c = i % world.w, r = Math.floor(i / world.w);
    const x = c - (r - (r & 1)) / 2;
    return [x, r, -x - r];
  };
  const [ax, ay, az] = cube(a), [bx, by, bz] = cube(b);
  return Math.max(Math.abs(ax - bx), Math.abs(ay - by), Math.abs(az - bz));
}

export const isLand = (cell) => !cell.water;

function makeNoise(rng) {
  const perm = new Uint8Array(512), vals = new Float32Array(256);
  const p = rng.shuffle([...Array(256).keys()]);
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  for (let i = 0; i < 256; i++) vals[i] = rng.next();
  const lat = (x, y) => vals[perm[(perm[x & 255] + y) & 255]];
  const s = (t) => t * t * (3 - 2 * t);
  const value = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = s(x - ix), fy = s(y - iy);
    const a = lat(ix, iy), b = lat(ix + 1, iy), c = lat(ix, iy + 1), d = lat(ix + 1, iy + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
  return {
    fbm(x, y, oct) {
      let sum = 0, amp = 1, norm = 0, f = 1;
      for (let o = 0; o < oct; o++) { sum += value(x * f, y * f) * amp; norm += amp; amp *= 0.5; f *= 2; }
      return sum / norm;
    },
  };
}

// held: domains any god holds. Natural domains push generation (PD section 4).
export function generateWorld(seed, players, held = []) {
  const has = (d) => held.includes(d);
  const rng = makeRng(hashString(String(seed)));
  const { w, h } = mapSize(players);
  const world = { seed: String(seed), w, h, cells: [], peoples: [] };
  const cells = world.cells;
  const en = makeNoise(rng), mn = makeNoise(rng), tn = makeNoise(rng);
  const ox = rng.int(1000), oy = rng.int(1000);

  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      const x = c + (r & 1) * 0.5 + ox, y = r * 0.866 + oy;
      const nx = (c + 0.5) / w, ny = (r + 0.5) / h;
      const edge = Math.min(nx, 1 - nx, ny, 1 - ny);
      const falloff = Math.min(1, edge * 6);
      const elev = (0.65 * en.fbm(x / 9, y / 9, 4) + 0.35 * en.fbm(x / 3.5, y / 3.5, 3)) * (0.35 + 0.65 * falloff);
      cells.push({ i: cells.length, c, r, elev, water: null, relief: 'lowland', biome: null, river: false, down: null, feature: null, ley: false,
        people: null, settlement: null, state: null, landmark: null, _x: x, _y: y, _ny: ny });
    }
  }

  // Sea level by percentile so every seed gets a playable amount of land.
  const landFrac = has('Tempest') ? 0.36 : 0.45;
  const sorted = cells.map((c) => c.elev).sort((a, b) => a - b);
  const sea = sorted[Math.floor((1 - landFrac) * sorted.length)];
  for (const cell of cells) if (cell.elev < sea) cell.water = 'sea';

  const land = cells.filter(isLand).sort((a, b) => b.elev - a.elev);
  const mtn = Math.round(land.length * (has('Time') ? 0.14 : 0.08));
  const hil = Math.round(land.length * 0.15);
  land.forEach((cell, k) => { cell.relief = k < mtn ? 'mountains' : k < mtn + hil ? 'hills' : 'lowland'; });

  // Water connected to the map edge is ocean; the rest are lakes and inland seas.
  const ocean = new Set();
  const stack = cells.filter((c) => c.water && (c.c === 0 || c.r === 0 || c.c === w - 1 || c.r === h - 1)).map((c) => c.i);
  while (stack.length) {
    const i = stack.pop();
    if (ocean.has(i)) continue;
    ocean.add(i);
    for (const n of neighbors(world, i)) if (cells[n].water && !ocean.has(n)) stack.push(n);
  }
  for (const cell of cells) if (cell.water) cell.water = ocean.has(cell.i) ? 'ocean' : 'lake';

  // Rivers run downhill from high ground to a lake or the sea. A dead end becomes a lake.
  const sources = rng.shuffle(cells.filter((c) => isLand(c) && c.relief !== 'lowland')).slice(0, Math.round(land.length / 45) + 2);
  for (const src of sources) {
    let cur = src;
    for (let step = 0; step < 300 && cur && isLand(cur); step++) {
      cur.river = true;
      const ns = neighbors(world, cur.i).map((n) => cells[n]);
      const wet = ns.find((n) => n.water);
      if (wet) { cur.down = wet.i; break; }
      const low = ns.reduce((a, b) => (b.elev < a.elev ? b : a));
      if (low.elev >= cur.elev) {
        if (cur !== src) { cur.water = 'lake'; cur.river = false; cur.relief = 'lowland'; }
        break;
      }
      cur.down = low.i;
      if (low.river) break;
      cur = low;
    }
  }

  // Climate: latitude and height set temperature; noise plus nearby water set moisture.
  for (const cell of cells) {
    const lat = Math.abs(cell._ny - 0.5) * 2;
    let t = 1.05 - lat * 1.1 + (tn.fbm(cell._x / 6, cell._y / 6, 2) - 0.5) * 0.25;
    t -= cell.relief === 'mountains' ? 0.22 : cell.relief === 'hills' ? 0.08 : 0;
    t += (has('Light') ? 0.08 : 0) - (has('Darkness') ? 0.06 : 0) - (has('Frost') ? 0.1 : 0) + (has('Flame') ? 0.05 : 0);
    let m = (mn.fbm(cell._x / 6, cell._y / 6, 3) - 0.5) * 1.9 + 0.5;
    if (neighbors(world, cell.i).some((n) => cells[n].water) || cell.river) m += 0.15;
    m += (has('Nature') ? 0.1 : 0) + (has('Twilight') ? 0.06 : 0) - (has('Light') ? 0.05 : 0);
    cell.temp = +t.toFixed(3);
    cell.moist = +m.toFixed(3);
  }

  for (const cell of cells) {
    if (cell.water === 'ocean') cell.biome = neighbors(world, cell.i).some((n) => isLand(cells[n])) ? 'coast' : 'deep';
    else if (cell.water) cell.biome = 'lake';
    else cell.biome = biomeFor(cell.temp, cell.moist, has('Twilight'));
  }

  // Features. Wonders, ruin contents and sealed evils start hidden.
  const free = (pred) => rng.shuffle(cells.filter((c) => !c.feature && pred(c)));
  const place = (n, pred, make) => free(pred).slice(0, n).forEach((c, k) => { c.feature = make(c, k); });
  place(1 + (has('Flame') ? 1 : 0) + rng.int(2), (c) => c.relief === 'mountains', (c) => { c.biome = 'volcanic'; return { type: 'volcano' }; });
  place(1 + (has('Darkness') ? 2 : 0) + rng.int(2), (c) => isLand(c) && c.relief !== 'mountains', () => ({ type: 'chasm' }));
  place(3 + (has('Tempest') ? 3 : 0), (c) => c.biome === 'coast' && c.temp > 0.5, () => ({ type: 'reef' }));
  const arts = rng.shuffle(ANCIENT_ARTIFACTS);
  place(2 + rng.int(3), isLand, (c, k) => ({ type: 'ruins', artifact: rng.next() < 0.6 ? arts[k] : null, explored: false }));
  const evils = rng.shuffle(ANCIENT_EVILS);
  place(1 + rng.int(3), (c) => isLand(c) && !c.river, (c, k) => ({ type: 'evil', name: evils[k], hidden: true, awake: false, threat: 0 }));
  // Each wonder needs its own kind of site; one with none left on this map is skipped for the next.
  const site = {
    'World Tree': (c) => c.biome === 'forest',
    'Mountain at the Center of the World': (c) => c.relief === 'mountains',
    'River of the Dead': (c) => c.river,
    'Hidden Kingdom': (c) => c.relief !== 'mountains' && neighbors(world, c.i).some((n) => cells[n].relief === 'mountains' && isLand(cells[n])),
    'Navel of the World': (c) => c.biome === 'grassland',
    'Hall of the Fallen': (c) => c.relief === 'hills',
    'Fields of the Blessed': (c) => c.biome === 'grassland' || c.biome === 'savanna',
    'Well of Wisdom': (c) => neighbors(world, c.i).some((n) => cells[n].water === 'lake'),
    'Garden of Golden Fruit': (c) => c.biome === 'grassland' && neighbors(world, c.i).some((n) => isLand(cells[n]) && !cells[n].feature),
    'Drowned City': (c) => neighbors(world, c.i).some((n) => cells[n].water === 'ocean'),
    'Palace Under the Sea': (c) => neighbors(world, c.i).some((n) => cells[n].feature?.type === 'reef'),
    'City of Gold': (c) => c.biome === 'jungle',
    'Lake of the Moon\'s Birth': (c) => neighbors(world, c.i).some((n) => cells[n].water === 'lake'),
    'Gate of the Rising Sun': (c) => c.c >= w * 0.6 && neighbors(world, c.i).some((n) => cells[n].water === 'ocean'),
    'Ring of Standing Stones': (c) => c.biome === 'grassland' || c.biome === 'tundra',
    'Halls of the Hollow Earth': (c) => c.relief === 'mountains',
    'Mill of Plenty': (c) => c.river,
    'Isle of Apples': (c) => neighbors(world, c.i).filter((n) => cells[n].water).length >= 3,
    'Gate of the Underworld': (c) => neighbors(world, c.i).some((n) => cells[n].feature?.type === 'chasm'),
    'Land Beyond the North Wind': (c) => c.biome === 'tundra',
    'Oracle\'s Cleft': (c) => c.relief === 'hills',
    'Forge Beneath the Mountain': (c) => neighbors(world, c.i).some((n) => cells[n].feature?.type === 'volcano'),
    'Labyrinth': (c) => c.relief === 'hills',
    'Isle of the Immortals': (c) => neighbors(world, c.i).filter((n) => cells[n].water === 'ocean').length >= 4,
    'Paradise of Rain': (c) => c.biome === 'jungle',
    'Place of Emergence': (c) => c.relief === 'hills',
  };
  let wanted = WONDER_BASE + Math.floor(players / 2);
  for (const name of rng.shuffle(WONDERS)) {
    if (!wanted) break;
    const c = free((x) => isLand(x) && (!site[name] || site[name](x)))[0];
    if (!c) continue;
    c.feature = { type: 'wonder', name, hidden: true };
    wanted--;
    // The garden's guardian serpent lairs beside it; the standing stones gather the ley.
    if (name === 'Garden of Golden Fruit') { const n = neighbors(world, c.i).map((i) => cells[i]).find((x) => isLand(x) && !x.feature); if (n) n.feature = { type: 'monster', name: 'guardian serpent' }; }
    if (name === 'Ring of Standing Stones') for (const i of [c.i, ...neighbors(world, c.i)]) if (isLand(cells[i])) cells[i].ley = true;
  }

  // Lesser powers: 1 for every 3 gods, each kind on its own kind of site.
  const powerSite = {
    river: (c) => (c.river && c.relief !== 'lowland') || neighbors(world, c.i).some((n) => cells[n].water === 'lake'),
    titan: (c) => c.relief === 'mountains',
    fey: (c) => c.biome === 'forest' && neighbors(world, c.i).every((n) => cells[n].biome === 'forest' || cells[n].biome === 'taiga' || cells[n].biome === 'jungle'),
    sea: (c) => neighbors(world, c.i).some((n) => cells[n].water === 'ocean'),
    dragon: (c) => neighbors(world, c.i).some((n) => cells[n].feature?.type === 'volcano') || (c.relief === 'mountains' && c.temp < 0.4),
    trickster: (c) => c.river && neighbors(world, c.i).filter((n) => cells[n].river).length >= 2,
    ancestors: (c) => neighbors(world, c.i).some((n) => cells[n].feature?.type === 'ruins'),
    genie: (c) => c.biome === 'desert',
    moonpool: (c) => c.river && ['forest', 'taiga'].includes(c.biome),
    mother: (c) => ['grassland', 'savanna'].includes(c.biome),
    isle: (c) => neighbors(world, c.i).some((n) => cells[n].water === 'ocean'),
    mound: (c) => c.relief === 'hills',
    hive: (c) => c.biome === 'tundra',
    colossus: (c) => c.relief === 'lowland' && neighbors(world, c.i).some((n) => cells[n].relief === 'mountains'),
    primordial: (c) => c.biome === 'volcanic',
  };
  let powers = Math.max(1, Math.floor(players / 3));
  for (const kind of rng.shuffle(Object.keys(powerSite))) {
    if (!powers) break;
    const c = free((x) => isLand(x) && powerSite[kind](x))[0];
    if (c) { c.feature = { type: 'power', kind, name: LESSER_POWERS[kind].titles ? rng.pick(LESSER_POWERS[kind].titles) : LESSER_POWERS[kind].title, favor: {}, patron: null }; powers--; }
  }

  for (let l = 0; l < 2; l++) {
    const [a, b] = free(isLand);
    if (!a || !b) break;
    let cur = a.i;
    for (let s = 0; s < 200 && cur !== b.i; s++) {
      cells[cur].ley = true;
      cur = neighbors(world, cur).reduce((x, y) => (distance(world, y, b.i) < distance(world, x, b.i) ? y : x));
    }
    cells[b.i].ley = true;
  }

  // Starting state: only humans, a northern and a southern population (3 tribe hexes each).
  const seedPeople = (id, name, rows) => {
    const start = free((c) => isLand(c) && rows(c.r) && c.relief !== 'mountains')[0] || free(isLand)[0];
    world.peoples.push({ id, name, race: 'Human', god: null, origin: start.i, round: 0 });
    start.people = id;
    neighbors(world, start.i).map((n) => cells[n]).filter((n) => isLand(n) && !n.people).slice(0, 2).forEach((n) => { n.people = id; });
  };
  seedPeople('humans-north', 'Northern Humans', (r) => r < h / 3);
  seedPeople('humans-south', 'Southern Humans', (r) => r >= (2 * h) / 3);

  for (const cell of cells) { delete cell._x; delete cell._y; delete cell._ny; cell.elev = +cell.elev.toFixed(4); }
  return world;
}

function biomeFor(t, m, twilight) {
  const swampAt = twilight ? 0.72 : 0.8;
  if (t < 0.18) return 'tundra';
  if (t < 0.35) return m > 0.4 ? 'taiga' : 'tundra';
  if (t < 0.7) return m < 0.2 ? 'desert' : m < 0.48 ? 'grassland' : m < swampAt ? 'forest' : 'swamp';
  return m < 0.25 ? 'desert' : m < 0.45 ? 'savanna' : m < swampAt ? 'jungle' : 'swamp';
}

export function hexLabel(world, i) {
  const c = world.cells[i];
  return `(${c.c + 1}, ${c.r + 1})`;
}
