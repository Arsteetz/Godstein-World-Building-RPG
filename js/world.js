// Seeded hex world generation. Pointy-top hexes in "odd-r" offset layout: odd rows shift right half a hex.
import { makeRng, hashString } from './rng.js';
import { makeName, styleOf } from './names.js';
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

// How well a people lives on a hex: farmland and fresh water draw them, mountains, ice, sand and marsh hold them back.
const LIVING = { grassland: 4, savanna: 4, forest: 3, jungle: 2, taiga: 2 };
export function habitability(world, cell) {
  if (!isLand(cell)) return 0;
  const v = (LIVING[cell.biome] ?? 1) + (cell.river ? 2 : 0) + (neighbors(world, cell.i).some((n) => world.cells[n].water) ? 1 : 0)
    - (cell.relief === 'mountains' ? 2 : cell.relief === 'hills' ? 1 : 0);
  return Math.max(0.5, v);
}

// What it costs a faith to cross a land hex: rivers carry it, high and harsh land slows it. Water stops it.
const HARSH = ['desert', 'tundra', 'swamp', 'jungle', 'wastes', 'volcanic'];
export const travelCost = (cell) => 1 + (cell.relief === 'mountains' ? 2 : cell.relief === 'hills' ? 1 : 0) + (HARSH.includes(cell.biome) ? 1 : 0) - (cell.river ? 0.5 : 0);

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
  const en = makeNoise(rng), mn = makeNoise(rng), tn = makeNoise(rng), wn = makeNoise(rng);
  const ox = rng.int(1000), oy = rng.int(1000);

  // Continents: 2 to 4 landmasses, each a warped blob around its own centre, kept apart by sea.
  // Each gets a mountain range: a ridge line through it, so mountains run in chains.
  const W = w, H = h * 0.866;
  const k = 2 + rng.int(2) + (players >= 6 ? 1 : 0);
  const R = Math.sqrt((W * H * 0.5) / (k * Math.PI));
  const conts = [];
  for (let n = 0; n < k; n++) {
    let best = null;
    for (let t = 0; t < 30; t++) { // farthest-point sampling spreads the centres out
      const x = W * (0.12 + rng.next() * 0.76), y = H * (0.18 + rng.next() * 0.64);
      const d = Math.min(99, ...conts.map((q) => Math.hypot(x - q.x, y - q.y)));
      if (!best || d > best.d) best = { x, y, d };
    }
    const r = R * (0.8 + rng.next() * 0.45), a = rng.next() * Math.PI, len = r * (0.45 + rng.next() * 0.35);
    const off = (rng.next() - 0.5) * r * 0.5;
    const mx = best.x - Math.sin(a) * off, my = best.y + Math.cos(a) * off;
    conts.push({ x: best.x, y: best.y, r, ridge: [mx - Math.cos(a) * len, my - Math.sin(a) * len, mx + Math.cos(a) * len, my + Math.sin(a) * len] });
  }
  const segDist = (px, py, [ax, ay, bx, by]) => {
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  };

  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      const px = c + (r & 1) * 0.5, py = r * 0.866;
      const x = px + ox, y = py + oy;
      const nx = (c + 0.5) / w, ny = (r + 0.5) / h;
      const falloff = Math.min(1, Math.min(nx, 1 - nx, ny, 1 - ny) * 9);
      // Warp the coordinates so coastlines wander instead of tracing circles.
      const qx = px + (wn.fbm(x / 7, y / 7, 3) - 0.5) * R * 0.9, qy = py + (wn.fbm(x / 7 + 50, y / 7 + 50, 3) - 0.5) * R * 0.9;
      const v = conts.map((o) => 1 - Math.hypot(qx - o.x, qy - o.y) / o.r).sort((a, b) => b - a);
      // Where two continents meet, the land dips into a strait.
      const base = v[0] - (v.length > 1 ? Math.max(0, 0.25 - (v[0] - v[1])) * 3 : 0);
      const ridge = Math.max(...conts.map((o) => Math.max(0, 1 - segDist(qx, qy, o.ridge) / 2.6))) * (0.6 + 0.8 * en.fbm(x / 4, y / 4, 2));
      const elev = (0.6 * Math.max(-0.4, base) + 0.4 * en.fbm(x / 5, y / 5, 4) + 0.35 * ridge * Math.max(0, Math.min(1, base * 4))) * falloff;
      cells.push({ i: cells.length, c, r, elev, water: null, relief: 'lowland', biome: null, river: false, down: null, flow: 0, feature: null, ley: false,
        people: null, faith: null, settlement: null, state: null, landmark: null, _x: x, _y: y, _ny: ny });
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

  // Hexes from the ocean: lakes sit inland, and the interior is drier.
  const inland = cells.map((c) => (c.water === 'ocean' ? 0 : Infinity));
  const queue = cells.filter((c) => c.water === 'ocean').map((c) => c.i);
  for (let q = 0; q < queue.length; q++) {
    for (const n of neighbors(world, queue[q])) if (inland[n] === Infinity) { inland[n] = inland[queue[q]] + 1; queue.push(n); }
  }

  // Lakes fill inland hollows: from a spot 3 or more hexes from the sea, roll downhill and pool where it stops.
  const spots = rng.shuffle(cells.filter((c) => isLand(c) && c.relief === 'lowland' && inland[c.i] >= 3 && inland[c.i] < Infinity));
  for (let c of spots.slice(0, 3 + rng.int(4))) {
    for (let low; (low = neighbors(world, c.i).map((x) => cells[x]).filter((x) => isLand(x) && inland[x.i] >= 2).sort((a, b) => a.elev - b.elev)[0]) && low.elev < c.elev;) c = low;
    c.water = 'lake'; c.relief = 'lowland';
    const shore = rng.shuffle(neighbors(world, c.i).map((x) => cells[x]).filter((x) => isLand(x) && x.relief === 'lowland'));
    for (const n of shore.slice(0, rng.int(4))) n.water = 'lake';
  }

  // Temperature: latitude sets it and height cools it.
  for (const cell of cells) {
    const lat = Math.abs(cell._ny - 0.5) * 2;
    let t = 1.05 - lat * 1.1 + (tn.fbm(cell._x / 6, cell._y / 6, 2) - 0.5) * 0.25;
    t -= cell.relief === 'mountains' ? 0.22 : cell.relief === 'hills' ? 0.08 : 0;
    t += (has('Light') ? 0.08 : 0) - (has('Darkness') ? 0.06 : 0) - (has('Frost') ? 0.1 : 0) + (has('Flame') ? 0.05 : 0);
    cell.temp = +t.toFixed(3);
  }

  // Rain: prevailing winds pick up moisture over water and drop it over land, most on windward slopes,
  // so the lee of a range lies in a rain shadow. Trade winds and polar easterlies blow west, westerlies east.
  const rain = new Float32Array(cells.length);
  for (let r = 0; r < h; r++) {
    const lat = Math.abs((r + 0.5) / h - 0.5) * 2;
    const east = lat > 0.33 && lat < 0.67;
    let air = 0.5;
    for (let k = 0; k < w; k++) {
      const cell = cells[r * w + (east ? k : w - 1 - k)];
      if (cell.water) { air = Math.min(1, air + (cell.water === 'ocean' ? 0.3 : 0.15)); rain[cell.i] = air; continue; }
      const lift = cell.relief === 'mountains' ? 0.5 : cell.relief === 'hills' ? 0.25 : 0.1;
      rain[cell.i] = air * (0.75 + lift);
      air *= 1 - lift;
    }
  }

  // Rivers rise in the wettest highlands and run downhill to a lake or the sea; they merge where they meet.
  // A dead end becomes a lake.
  const sources = cells.filter((c) => isLand(c) && c.relief !== 'lowland')
    .map((c) => [c, rain[c.i] + (c.relief === 'mountains' ? 0.3 : 0) + rng.next() * 0.5]).sort((a, b) => b[1] - a[1])
    .slice(0, Math.round(land.length / 36) + 3).map(([c]) => c);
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

  // Every lake drains: a river leaves its lowest shore and heads for the sea, joining whatever it meets.
  const outlet = new Map(); // lake hex → the hex its water leaves by
  for (const lake of cells.filter((c) => c.water === 'lake')) {
    if (outlet.has(lake.i)) continue;
    const body = new Set([lake.i]);
    for (const i of body) for (const n of neighbors(world, i)) if (cells[n].water === 'lake') body.add(n);
    const shore = [...new Set([...body].flatMap((i) => neighbors(world, i)))].map((n) => cells[n])
      .filter((c) => isLand(c) && !(c.river && body.has(c.down)))
      .sort((a, b) => a.elev - b.elev);
    if (!shore.length) continue;
    for (const i of body) outlet.set(i, shore[0].i);
    const seen = new Set();
    const intoLake = (n) => { for (let k = 0; n && n.river && k < 300; k++) { if (body.has(n.down)) return true; n = cells[n.down]; } return false; };
    for (let cur = shore[0], step = 0; cur && step < 300; step++) {
      if (cur.river && cur.down !== null) break; // already runs somewhere
      seen.add(cur.i);
      cur.river = true;
      const ns = neighbors(world, cur.i).filter((n) => !body.has(n) && !seen.has(n)).map((n) => cells[n]);
      const next = ns.find((n) => n.water) || ns.find((n) => n.river && !intoLake(n))
        || ns.filter((n) => inland[n.i] < inland[cur.i]).sort((a, b) => a.elev - b.elev)[0]
        || ns.sort((a, b) => inland[a.i] - inland[b.i])[0];
      if (!next) break;
      cur.down = next.i;
      if (next.water || next.river) break;
      cur = next;
    }
  }

  // Flow: how many river hexes feed each one, lakes passing theirs on to their outlet. Wider downstream.
  for (const src of cells.filter((c) => c.river)) {
    const been = new Set();
    for (let cur = src; cur && !been.has(cur.i);) {
      been.add(cur.i);
      if (cur.water === 'lake') { cur = cells[outlet.get(cur.i)]; continue; }
      if (cur.water || !cur.river) break;
      cur.flow = (cur.flow || 0) + 1;
      cur = cur.down === null ? null : cells[cur.down];
    }
  }

  // A big river fans out into a delta: one or two more mouths through the flat land beside it, rich and wet.
  const delta = new Set();
  for (const m of cells.filter((c) => c.river && c.flow >= 6 && cells[c.down]?.water === 'ocean')) {
    delta.add(m.i);
    const arms = neighbors(world, m.i).map((n) => cells[n]).filter((n) => isLand(n) && !n.river && n.relief === 'lowland');
    for (const a of arms.slice(0, 2)) {
      const sea = neighbors(world, a.i).find((n) => cells[n].water === 'ocean');
      if (sea === undefined) continue;
      Object.assign(a, { river: true, down: sea, flow: Math.ceil(m.flow / 2) });
      (m.delta ||= []).push(a.i); // the arms the mouth splits into
      delta.add(a.i);
    }
  }

  // Moisture: the rain, wetter at the equator and around 60°, drier around 30° and at the poles, plus nearby water.
  for (const cell of cells) {
    const lat = Math.abs(cell._ny - 0.5) * 2;
    let m = rain[cell.i] * 0.8 + 0.2 * Math.cos(lat * Math.PI * 3) + (mn.fbm(cell._x / 6, cell._y / 6, 3) - 0.5) * 0.7 + 0.08;
    if (neighbors(world, cell.i).some((n) => cells[n].water) || cell.river) m += 0.12;
    if (delta.has(cell.i)) m += 0.3;
    m += (has('Nature') ? 0.1 : 0) + (has('Twilight') ? 0.06 : 0) - (has('Light') ? 0.05 : 0);
    cell.moist = +m.toFixed(3);
  }

  // The shelf: shallow sea along the coast and over drowned land just below sea level.
  const shelf = sorted[Math.floor((0.9 - landFrac) * sorted.length)];
  for (const cell of cells) {
    if (cell.water === 'ocean') cell.biome = cell.temp < -0.02 ? 'seaice' : cell.elev >= shelf || neighbors(world, cell.i).some((n) => isLand(cells[n])) ? 'coast' : 'deep';
    else if (cell.water) cell.biome = 'lake';
    else cell.biome = cell.temp < 0.02 ? 'ice' : biomeFor(cell.temp, cell.moist, has('Twilight'));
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
  // Each homeland is one of the most livable spots in its band, and its first tribes take the best land beside it.
  const seedPeople = (id, name, rows, culture) => {
    const spots = free((c) => isLand(c) && rows(c.r) && c.relief !== 'mountains').sort((a, b) => habitability(world, b) - habitability(world, a));
    const start = rng.pick(spots.slice(0, 5)) || free(isLand)[0];
    world.peoples.push({ id, name, race: 'Human', culture, god: null, origin: start.i, round: 0 });
    start.people = id;
    neighbors(world, start.i).map((n) => cells[n]).filter((n) => isLand(n) && !n.people).sort((a, b) => habitability(world, b) - habitability(world, a)).slice(0, 2).forEach((n) => { n.people = id; });
  };
  seedPeople('humans-north', 'Northern Humans', (r) => r < h / 3, 'northern');
  seedPeople('humans-south', 'Southern Humans', (r) => r >= (2 * h) / 3, 'southern');
  nameGeography(world);
  // Hot springs well up in the high country, most of all beside volcanoes. Placed last so earlier placements keep their seeds.
  place(1 + rng.int(3), (c) => isLand(c) && !c.people && c.relief !== 'lowland' && neighbors(world, c.i).some((n) => cells[n].feature?.type === 'volcano' || cells[n].relief === 'mountains'), () => ({ type: 'springs' }));

  for (const cell of cells) { delete cell._x; delete cell._y; delete cell._ny; cell.elev = +cell.elev.toFixed(4); }
  return world;
}

// Names continents, isles, seas, the open ocean, mountain ranges, lakes and rivers: world.regions = [{ kind, name, hexes, at }].
// Each place is named in the style of the people whose homeland is nearest (names.js), so cultures can restyle it.
// Its own rng, so naming never shifts the rest of the world.
// shortcut: names are fixed at generation; land an event raises or drowns keeps its old region, rename on reshape if it jars.
export function nameGeography(world) {
  const rng = makeRng(hashString(`${world.seed}:names`)), taken = new Set(), cells = world.cells;
  const nearest = (i) => world.peoples.reduce((a, b) => (distance(world, i, b.origin) < distance(world, i, a.origin) ? b : a), world.peoples[0]);
  const groups = (test) => {
    const seen = new Set(), out = [];
    for (const c of cells) {
      if (seen.has(c.i) || !test(c)) continue;
      const g = [c.i];
      seen.add(c.i);
      for (let k = 0; k < g.length; k++) for (const n of neighbors(world, g[k])) if (!seen.has(n) && test(cells[n])) { seen.add(n); g.push(n); }
      out.push(g);
    }
    return out;
  };
  const xy = (i) => [cells[i].c + 0.5 * (cells[i].r & 1), cells[i].r * 0.866];
  // The hex nearest the middle of a group, so its label sits on it.
  const middle = (g) => {
    const m = g.map(xy).reduce(([a, b], [x, y]) => [a + x / g.length, b + y / g.length], [0, 0]);
    return g.reduce((best, i) => (Math.hypot(xy(i)[0] - m[0], xy(i)[1] - m[1]) < Math.hypot(xy(best)[0] - m[0], xy(best)[1] - m[1]) ? i : best));
  };
  const regions = (world.regions = []);
  const add = (kind, hexes, at = middle(hexes)) => regions.push({ kind, name: makeName(rng, styleOf(nearest(at)), kind, taken), hexes, at });

  const lands = groups(isLand).filter((g) => g.length >= 3).sort((a, b) => b.length - a.length);
  const continents = lands.filter((g) => g.length >= 15);
  for (const g of lands) add(g.length >= 15 ? 'continent' : 'isle', g);
  // Each continent's coastal waters, out to 3 hexes, are its sea; water farther out is the open ocean.
  const near = new Map(), queue = [];
  continents.forEach((g, k) => g.forEach((i) => { near.set(i, [k, 0]); queue.push(i); }));
  for (let q = 0; q < queue.length; q++) {
    const [k, d] = near.get(queue[q]);
    if (d < 3) for (const n of neighbors(world, queue[q])) if (cells[n].water === 'ocean' && !near.has(n)) { near.set(n, [k, d + 1]); queue.push(n); }
  }
  continents.forEach((_, k) => {
    const sea = cells.filter((c) => c.water === 'ocean' && near.get(c.i)?.[0] === k).map((c) => c.i);
    if (sea.length) add('sea', sea);
  });
  const open = cells.filter((c) => c.water === 'ocean' && !near.has(c.i)).map((c) => c.i);
  if (open.length) add('ocean', open);
  for (const g of groups((c) => isLand(c) && c.relief === 'mountains')) if (g.length >= 3) add('range', g);
  for (const g of groups((c) => c.water === 'lake')) if (g.length >= 2) add('lake', g);
  // A river is every river hex that drains to the same mouth.
  const mouth = (i) => { for (let s = 0; s < 300 && cells[i].down !== null && cells[cells[i].down].river; s++) i = cells[i].down; return i; };
  const rivers = new Map();
  for (const c of cells) if (c.river && isLand(c)) { const m = mouth(c.i); rivers.set(m, [...(rivers.get(m) || []), c.i]); }
  for (const g of rivers.values()) if (g.length >= 3) add('river', g);
}

// The names of every region a hex lies in, biggest first: e.g. ['Skarvald', 'the Grimdal Mountains'].
export const placeNames = (world, i) => (world.regions || []).filter((r) => r.hexes.includes(i)).map((r) => r.name);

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

// ---------- Routes and provinces (recomputed by the game after each event and each round) ----------

// What it costs to walk into a land hex; Infinity where no road can go.
const STEP = { lowland: 1, hills: 2, mountains: 4 };
const WILD = ['swamp', 'jungle', 'wastes'];
const blocked = (c, round) => (c.cut ?? -1) >= round || ['monster', 'rift', 'pretender'].includes(c.feature?.type) || (c.feature?.type === 'evil' && c.feature.awake);
const walk = (c, round, open) => (c.water ? Infinity : !open && blocked(c, round) ? Infinity : STEP[c.relief] + (WILD.includes(c.biome) ? 1 : 0));

// Cheapest paths from one hex, up to max. Costs are small integers, so a bucket queue does.
function reach(world, from, cost, max) {
  const dist = new Float64Array(world.cells.length).fill(Infinity), prev = new Int32Array(world.cells.length), buckets = [[from]];
  dist[from] = 0;
  for (let d = 0; d < buckets.length && d <= max; d++) {
    for (const i of buckets[d] || []) {
      if (dist[i] !== d) continue;
      for (const n of neighbors(world, i)) {
        const nd = d + cost(world.cells[n]);
        if (nd > max || nd >= dist[n]) continue;
        dist[n] = nd; prev[n] = i;
        (buckets[nd] ||= []).push(n);
      }
    }
  }
  return { dist, path: (to) => { const p = [to]; while (p[0] !== from) p.unshift(prev[p[0]]); return p; } };
}

// Each town links to its 2 nearest towns by land (a road between towns of one god, a trail otherwise)
// and each port to its 2 nearest ports by sea when no land route joins them. A route whose way is
// blocked (an event cut it, or a monster lairs on it) is kept, marked cut, until it opens again.
export function findRoutes(world, round) {
  const cells = world.cells, towns = cells.filter((c) => c.settlement);
  const routes = new Map();
  const add = (a, b, kind, path, cut) => { const key = a < b ? `${a}-${b}` : `${b}-${a}`; if (!routes.has(key)) routes.set(key, { key, kind, a, b, path, cut }); };
  const LAND = 14, SEA = 16;
  for (const t of towns) {
    const open = reach(world, t.i, (c) => walk(c, round, true), LAND);
    const near = towns.filter((o) => o !== t && open.dist[o.i] < Infinity).sort((x, y) => open.dist[x.i] - open.dist[y.i]).slice(0, 2);
    for (const o of near) {
      const same = t.settlement.god !== null && t.settlement.god === o.settlement.god;
      const path = open.path(o.i);
      // Towns themselves never block; only the way between them can. A blocked way looks for a detour first.
      if (!path.slice(1, -1).some((i) => blocked(cells[i], round))) { add(t.i, o.i, same ? 'road' : 'trail', path, false); continue; }
      const now = reach(world, t.i, (c) => (c === o ? walk(c, round, true) : walk(c, round, false)), Math.ceil(open.dist[o.i] * 1.5) + 3);
      const cut = now.dist[o.i] === Infinity;
      add(t.i, o.i, same ? 'road' : 'trail', cut ? path : now.path(o.i), cut);
    }
  }
  const ocean = (c, open) => (c.water === 'ocean' && (open || (c.cut ?? -1) < round) ? 1 : Infinity);
  const ports = towns.filter((t) => neighbors(world, t.i).some((n) => cells[n].water === 'ocean'));
  const port = new Set(ports);
  for (const t of ports) {
    const cost = (open) => (c) => (port.has(c) ? 1 : ocean(c, open));
    const open = reach(world, t.i, cost(true), SEA);
    const near = ports.filter((o) => o !== t && open.dist[o.i] > 2 && open.dist[o.i] < Infinity).sort((x, y) => open.dist[x.i] - open.dist[y.i]).slice(0, 2);
    for (const o of near) {
      const path = open.path(o.i);
      if (path.slice(1, -1).some((i) => cells[i].settlement)) continue; // it calls at another port first
      add(t.i, o.i, 'sea', path, path.some((i) => (cells[i].cut ?? -1) >= round));
    }
  }
  return [...routes.values()];
}

// Splits each state into provinces, one per town in it. Each hex joins the town it is cheapest to reach,
// and crossing a river or climbing a ridge costs a lot, so borders tend to follow rivers and mountains.
export function findProvinces(world) {
  const cells = world.cells;
  for (const c of cells) c.province = null;
  const seeds = cells.filter((c) => c.settlement && c.state !== null && c.settlement.state === c.state);
  const best = new Map();
  for (const s of seeds) {
    const { dist } = reach(world, s.i, (c) => (c.state !== s.state || c.water ? Infinity : c.relief === 'mountains' ? 5 : c.relief === 'hills' ? 2 : c.river ? 3 : 1), 40);
    dist.forEach((d, i) => { if (d < Infinity && (!best.has(i) || d < best.get(i).d)) best.set(i, { d, s }); });
  }
  const names = new Map(seeds.map((s) => [s, provinceName(world, s, [...best].filter(([, v]) => v.s === s).map(([i]) => cells[i]))]));
  for (const [i, { s }] of best) cells[i].province = names.get(s);
  return seeds.length;
}

// "<town> <lay of the land>", from what most of the province is.
function provinceName(world, seat, own) {
  const share = (f) => own.filter(f).length / own.length;
  const kind = share((c) => c.relief !== 'lowland') >= 0.5 ? 'Highlands'
    : share((c) => neighbors(world, c.i).some((n) => world.cells[n].water === 'ocean')) >= 0.5 ? 'Coast'
      : share((c) => ['forest', 'jungle', 'taiga'].includes(c.biome)) >= 0.5 ? 'Weald'
        : share((c) => ['desert', 'wastes', 'tundra'].includes(c.biome)) >= 0.5 ? 'Reach'
          : share((c) => c.biome === 'swamp') >= 0.5 ? 'Fens' : 'Vale';
  return `${seat.settlement.name} ${kind}`;
}
