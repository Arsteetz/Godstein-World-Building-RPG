// Renders a world as an SVG string. Pointy-top hexes, odd rows shifted right.
// Visual layers, bottom to top: biome fill → state territory wash → routes → rivers and ley lines → culture and faith edges → state and province borders → relief texture → markers.
// Every marker is drawn by one function (MARK) so the map, the map key and the hex card all show the same symbol.
import { BIOMES, RELIEF, ARTIFACT_EFFECTS, ALL_TRAITS, WONDER_TEXT, BUILDINGS, CULT_ROUNDS, SCHISM, LESSER_POWERS, POWER_DEMANDS, QUESTS, POWER_WILL, POWER_GOALS } from './data.js';
import { hexLabel, neighbors, placeNames } from './world.js';

// How near a lesser power is to godhood and what it wants now, in games with the Lesser powers bot.
export const willText = (f) => `Might ${f.might || 0} of ${POWER_WILL.need} toward godhood.${(f.might || 0) >= POWER_WILL.need ? ' It takes a throne as soon as it can: strike it, or court it as its patron, to pull it back.' : f.goal ? ` It wants to ${POWER_GOALS[f.goal.kind].wants}.` : ''}`;

const S = 10, HW = Math.sqrt(3) * S;
const INK = '#2b1d0e', PAPER = '#f5ecd7', NOGOD = '#a39a8a';
const center = (c) => [HW * (c.c + 0.5 * (c.r & 1)) + HW / 2, S + 1.5 * S * c.r];
const CORNERS = [...Array(6)].map((_, k) => { const a = (Math.PI / 180) * (60 * k - 30); return [S * Math.cos(a), S * Math.sin(a)]; });
const pt = ([x, y], k, j) => `${(x + CORNERS[j][0] * k).toFixed(1)},${(y + CORNERS[j][1] * k).toFixed(1)}`;
const poly = (p, k = 1) => CORNERS.map((_, j) => pt(p, k, j)).join(' ');
// Neighbour across edge j (corner j to j+1): E, SE, SW, W, NW, NE. Odd rows are shifted right.
const EDGE = [[[1, 0], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]], [[1, 0], [1, 1], [0, 1], [-1, 0], [0, -1], [1, -1]]];

export const FEATURE = { volcano: ['▲', '#b3261e', 'Volcano'], chasm: ['✕', INK, 'Chasm'], reef: ['❋', '#a8466f', 'Reef'], ruins: ['Ω', '#4a3b2a', 'Ruins'],
  wonder: ['★', '#9a6b00', 'Wonder'], evil: ['☠', '#a3261b', 'Ancient evil'], monster: ['⚔', '#a3261b', 'Monster lair'], rift: ['◎', '#6b3fa0', 'Planar rift'],
  pretender: ['♛', '#a34f00', 'Would-be god'], throne: ['♔', '#5a3d8a', 'Empty throne'], power: ['✺', '#1f6b5a', 'Lesser power'],
  springs: ['♨', '#a4471c', 'Hot springs'], battlefield: ['⚑', '#5c4630', 'Battlefield'] };

// Marker drawers, each centred on (x, y). col = god colour.
export const MARK = {
  settlement: (x, y, col, letter, fort = 0) => `<circle cx="${x}" cy="${y}" r="4.6" fill="${col}" stroke="${INK}" stroke-width="${0.8 + fort * 0.5}" />`
    + `<text x="${x}" y="${y + 2.2}" class="letter">${letter}</text>`,
  capital: (x, y, col, letter) => `<rect x="${x - 4.8}" y="${y - 4.8}" width="9.6" height="9.6" rx="1" fill="${col}" stroke="${INK}" stroke-width="1.1" />`
    + `<path d="M${x - 3} ${y - 4.8}l1-2 1 1.2 1-1.8 1 1.8 1-1.2 1 2z" fill="${PAPER}" stroke="${INK}" stroke-width=".5" /><text x="${x}" y="${y + 2.4}" class="letter">${letter}</text>`,
  tribe: (x, y, col) => `<path d="M${x} ${y - 2.6}l2.6 4.4h-5.2z" fill="${col}" stroke="${INK}" stroke-width=".6" stroke-linejoin="round" />`,
  feature: (x, y, type) => `<circle cx="${x}" cy="${y}" r="3.9" fill="${PAPER}" stroke="${FEATURE[type][1]}" stroke-width=".7" />`
    + `<text x="${x}" y="${y + 2}" class="g" fill="${FEATURE[type][1]}">${FEATURE[type][0]}</text>`,
  landmark: (x, y) => `<rect x="${x - 2.3}" y="${y - 2.3}" width="4.6" height="4.6" fill="${PAPER}" stroke="${INK}" stroke-width=".5" transform="rotate(45 ${x} ${y})" />`
    + `<circle cx="${x}" cy="${y}" r="1" fill="${INK}" />`,
  mountains: (x, y) => `<path d="M${x - 4} ${y + 2}l2.4-4 2.4 4M${x - .6} ${y + 2}l2.6-5 2.6 5" class="relief" />`,
  hills: (x, y) => `<path d="M${x - 4} ${y + 1.6}q2-3 4 0q2-3 4 0" class="relief" />`,
  relic: (x, y) => `<path d="M${x} ${y - 2.6}l1.8 2.6-1.8 2.6-1.8-2.6z" fill="#d9a521" stroke="${INK}" stroke-width=".5" />`,
  building: (x, y, type) => `<rect x="${x - 2.1}" y="${y - 2.1}" width="4.2" height="4.2" rx=".6" fill="${PAPER}" stroke="${INK}" stroke-width=".45" />`
    + `<text x="${x}" y="${y + 1.25}" class="bld">${BUILDINGS[type].glyph}</text>`,
  cult: (x, y, col = NOGOD) => `<circle cx="${x}" cy="${y}" r="2.1" fill="${col}" stroke="#6b1f5a" stroke-width=".9" stroke-dasharray=".9 .6" />`
    + `<text x="${x}" y="${y + 1.2}" class="bld" fill="#3b0f30">✶</text>`,
  legend: (x, y, col = PAPER) => `<path d="M${x} ${y - 2.8}l.8 1.9 2 .1-1.6 1.3.6 2-1.8-1.1-1.8 1.1.6-2-1.6-1.3 2-.1z" fill="${col}" stroke="${INK}" stroke-width=".45" />`,
};

export const visibleFeature = (f, reveal) => f && !(f.hidden && !reveal) ? f : null;
const letterOf = (players, god) => (god === null || god === undefined ? '·' : ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[players[god]?.letter] || players[god]?.letter || '?');

// opts: { players, states, artifacts, legends, reveal, selected, cursor, marked:Set, event }
export function renderMap(world, opts = {}) {
  const { players = [], reveal = false, selected = null, cursor = null, marked = new Set(), dim = null, event = null, states = [], artifacts = [], legends = [] } = opts;
  const relicAt = new Set(artifacts.filter((a) => a.hex !== null && !a.lost).map((a) => a.hex));
  const legendAt = new Map(legends.filter((l) => l.alive).map((l) => [l.hex, l.god]));
  const vw = HW * (world.w + 0.5), vh = 1.5 * S * (world.h - 1) + 2 * S;
  const godColor = (id) => (id === null || id === undefined ? NOGOD : players[id]?.color || NOGOD);
  const base = [], wash = [], lines = [], borders = [], edges = [], relief = [], tops = [], marks = [], shade = [];
  const folk = (c) => c.settlement?.people ?? c.people ?? null;
  for (const c of world.cells) {
    const p = center(c), [x, y] = p;
    const owner = c.state !== null && c.state !== undefined ? states[c.state]?.god : undefined;
    base.push(`<polygon data-i="${c.i}" points="${poly(p)}" fill="${BIOMES[c.biome].color}" />`);
    if (owner !== undefined) {
      const col = godColor(owner);
      wash.push(`<polygon points="${poly(p)}" fill="${col}" />`);
      // Border only on edges facing another state, so a state reads as one shape.
      EDGE[c.r & 1].forEach(([dc, dr], j) => {
        const nc = c.c + dc, nr = c.r + dr;
        const n = nc >= 0 && nc < world.w && nr >= 0 && nr < world.h ? world.cells[nr * world.w + nc] : null;
        if (n?.state !== c.state) borders.push(`<path d="M${pt(p, 0.9, j)}L${pt(p, 0.9, (j + 1) % 6)}" stroke="${col}" />`);
        else if (n.province !== c.province && n.i > c.i) borders.push(`<path class="prov" d="M${pt(p, 1, j)}L${pt(p, 1, (j + 1) % 6)}" />`);
      });
    }
    // Culture edges (dotted ink) where one people's land meets another's; faith edges (dashed, god colour) where a faith ends.
    EDGE[c.r & 1].forEach(([dc, dr], j) => {
      const nc = c.c + dc, nr = c.r + dr;
      const n = nc >= 0 && nc < world.w && nr >= 0 && nr < world.h ? world.cells[nr * world.w + nc] : null;
      if (folk(c) && n && folk(n) && folk(n) !== folk(c)) edges.push(`<path class="folk" d="M${pt(p, 1, j)}L${pt(p, 1, (j + 1) % 6)}" />`);
      if (c.faith !== null && c.faith !== undefined && n?.faith !== c.faith) edges.push(`<path class="faith" d="M${pt(p, 0.74, j)}L${pt(p, 0.74, (j + 1) % 6)}" stroke="${godColor(c.faith)}" />`);
    });
    if (c.river && c.down !== null) { const q = center(world.cells[c.down]); lines.push(`<line class="river" x1="${x}" y1="${y}" x2="${q[0]}" y2="${q[1]}" stroke-width="${(1.2 + Math.min(2.6, Math.sqrt(c.flow || 1) * 0.6)).toFixed(1)}" />`); }
    for (const a of c.delta || []) { const q = center(world.cells[a]); lines.push(`<line class="river" x1="${x}" y1="${y}" x2="${q[0]}" y2="${q[1]}" stroke-width="1.6" />`); }
    if (c.ley) for (const n of neighbors(world, c.i)) if (n > c.i && world.cells[n].ley) { const q = center(world.cells[n]); lines.push(`<line class="ley" x1="${x}" y1="${y}" x2="${q[0]}" y2="${q[1]}" />`); }
    const f = visibleFeature(c.feature, reveal);
    const s = c.settlement;
    const busy = s || (f && FEATURE[f.type]);
    // Relief is texture: drawn only where no marker sits on top of it.
    if (c.relief !== 'lowland' && !busy) relief.push(MARK[c.relief](x, y + 1));
    if (s) (s.buildings || []).forEach((b, k, all) => tops.push(MARK.building(x - 7, y + (k - (all.length - 1) / 2) * 4.8, b)));
    if (s?.cult) tops.push(MARK.cult(x + 7, y, godColor(s.cult.god)));
    if (s) tops.push(s.capital ? MARK.capital(x, y, godColor(s.god), letterOf(players, s.god)) : MARK.settlement(x, y, godColor(s.god), letterOf(players, s.god), s.fort));
    if (f && FEATURE[f.type]) tops.push(s ? MARK.feature(x + 5, y - 4.5, f.type) : MARK.feature(x, y, f.type));
    if (!s && c.people) tops.push(MARK.tribe(x + (f ? -4.5 : 0), y + (f ? 4 : 0), godColor(world.peoples.find((q) => q.id === c.people)?.god)));
    if (c.landmark) tops.push(MARK.landmark(x - 5, y + 4.5));
    if (relicAt.has(c.i)) tops.push(MARK.relic(x + 5, y + 4.5));
    if (legendAt.has(c.i)) tops.push(MARK.legend(x - 5, y - 4.5, godColor(legendAt.get(c.i))));
    if (dim?.has(c.i)) shade.push(`<polygon points="${poly(p)}" />`);
    if (marked.has(c.i)) marks.push(`<polygon points="${poly(p, 0.92)}" fill="none" stroke="#8b2e1f" stroke-width="1.5" stroke-dasharray="2 1.5" />`);
  }
  const routes = (world.routes || []).map((r) => `<polyline class="route ${r.kind}${r.cut ? ' cut' : ''}" points="${r.path.map((i) => center(world.cells[i]).map((v) => v.toFixed(1)).join(',')).join(' ')}" />`);
  // Black halo under each ring so one of the two colours reaches 3:1 on every biome.
  // Place names over everything but the rings; big regions centred on their hex, small ones under its markers.
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  // A small label that would crowd one already placed is left to the hex card.
  const placed = [];
  const labels = (world.regions || []).map((g) => {
    const [x, y] = center(world.cells[g.at]), big = ['continent', 'sea', 'ocean'].includes(g.kind), ly = big ? y + 3 : y + 8.5;
    if (!big && placed.some(([px, py]) => Math.abs(px - x) < 40 && Math.abs(py - ly) < 9)) return '';
    placed.push([x, ly]);
    return `<text class="nm ${g.kind}" x="${x}" y="${ly}">${esc(g.name)}</text>`;
  });
  const ring = (i, cls) => { if (i === null || i === undefined) return ''; const pts = poly(center(world.cells[i]), 1); return `<polygon class="halo" points="${pts}" /><polygon class="${cls}" points="${pts}" />`; };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw.toFixed(1)} ${vh.toFixed(1)}" class="map" aria-hidden="true">
<style>${MAP_CSS}</style>
<g>${base.join('')}</g><g class="wash">${wash.join('')}</g><g>${routes.join('')}</g><g>${lines.join('')}</g><g>${edges.join('')}</g><g class="borders">${borders.join('')}</g><g>${relief.join('')}</g><g class="shade">${shade.join('')}</g><g>${marks.join('')}</g><g>${tops.join('')}</g><g>${labels.join('')}</g>
${ring(event, 'evt')}${ring(cursor, 'cur')}${ring(selected, 'sel')}
</svg>`;
}

const MAP_CSS = `.map polygon[data-i]{stroke:rgba(60,40,20,.22);stroke-width:.5}.map .g{font:5.6px serif;text-anchor:middle}
.map .relief{fill:none;stroke:rgba(50,30,12,.45);stroke-width:.8;stroke-linejoin:round;stroke-linecap:round}
.map .bld{font:3.4px serif;text-anchor:middle;fill:#2b1d0e}.map .letter{font:bold 6px serif;text-anchor:middle;fill:#111}.map .river{stroke:#4d7590;stroke-linecap:round}
.map .ley{stroke:#7d4ab0;stroke-width:.9;stroke-dasharray:1.2 1.6;stroke-linecap:round;opacity:.85}
.map .wash{opacity:.32}.map .folk{stroke:rgba(43,29,14,.7);stroke-width:.7;stroke-dasharray:.4 1;stroke-linecap:round;fill:none}.map .faith{stroke-width:1;stroke-dasharray:1.6 1.1;fill:none}.map .borders path{stroke-width:1.4;stroke-linecap:round;fill:none}
.map .borders .prov{stroke:rgba(43,29,14,.55);stroke-width:.7;stroke-dasharray:1.6 1.2}
.map .route{fill:none;stroke-linecap:round;stroke-linejoin:round}.map .road{stroke:#6e4a24;stroke-width:1.2}.map .trail{stroke:#6e4a24;stroke-width:.8;stroke-dasharray:2.2 1.6}
.map .sea{stroke:#1d3a57;stroke-width:.8;stroke-dasharray:.4 1.8;opacity:.8}.map .route.cut{stroke:#a3261b;opacity:.55;stroke-dasharray:1 3}
.map .sel{fill:none;stroke:#fff;stroke-width:2}.map .cur{fill:none;stroke:#fff;stroke-width:1.2;stroke-dasharray:2 2}.map .evt{fill:none;stroke:#a3261b;stroke-width:1.6}
.map .nm{text-anchor:middle;font-family:Georgia,serif;font-style:italic;paint-order:stroke;stroke:rgba(245,236,215,.8);stroke-width:1.4px;stroke-linejoin:round}
.map .nm.continent{font-size:10px;font-style:normal;letter-spacing:2px;text-transform:uppercase;fill:#2b1d0e;opacity:.6}
.map .nm.isle,.map .nm.range{font-size:4.6px;fill:#3b2a14}.map .nm.sea,.map .nm.ocean{font-size:7px;fill:#1d4466;stroke:rgba(220,235,245,.6);letter-spacing:1px}
.map .nm.lake,.map .nm.river{font-size:4.2px;fill:#1d4466}
.map .halo{fill:none;stroke:#000;stroke-width:3.2}.map .shade{fill:#1b1208;opacity:.45}
.map g+g *,.map .halo,.map .sel,.map .cur,.map .evt{pointer-events:none}`;

// A small SVG of one marker, for the map key and the hex card. It borrows the map's <style>, so use it on a page that shows the map.
const big = (svg) => `<g transform="translate(6 6) scale(2.4) translate(-6 -6)">${svg}</g>`; // small map markers, drawn larger in the key and card
export function swatch(kind, { color = NOGOD, letter = '', type } = {}) {
  const body = {
    settlement: () => MARK.settlement(6, 6, color, letter), capital: () => MARK.capital(6, 7, color, letter), tribe: () => MARK.tribe(6, 6.5, color),
    feature: () => MARK.feature(6, 6, type), landmark: () => MARK.landmark(6, 6), relic: () => MARK.relic(6, 6), building: () => big(MARK.building(6, 6, type)), cult: () => big(MARK.cult(6, 6, color)), legend: () => MARK.legend(6, 6.3, color), mountains: () => MARK.mountains(6.6, 6.5), hills: () => MARK.hills(6, 6.5),
    river: () => '<line class="river" x1="1" y1="9" x2="11" y2="3" stroke-width="1.8" />', ley: () => '<line class="ley" x1="1" y1="9" x2="11" y2="3" />',
    faith: () => `<polygon points="${poly([6, 6], 0.55)}" fill="none" stroke="${color}" stroke-width="1.1" stroke-dasharray="1.6 1.1" />`,
    folk: () => '<path class="folk" d="M1 9L11 3" />',
    route: () => `<polyline class="route ${type}" points="1,9 11,3" />`,
    province: () => `<path class="prov" d="M1 9L11 3" style="fill:none;stroke:rgba(43,29,14,.55);stroke-width:.7;stroke-dasharray:1.6 1.2" />`,
    state: () => `<polygon points="${poly([6, 6], 0.55)}" fill="${color}" fill-opacity=".32" stroke="${color}" stroke-width="1.4" />`,
    biome: () => `<polygon points="${poly([6, 6], 0.55)}" fill="${color}" stroke="rgba(60,40,20,.4)" stroke-width=".5" />`,
  }[kind]();
  return `<svg class="map sw" viewBox="0 0 12 12" width="20" height="20" aria-hidden="true">${body}</svg>`;
}

// The map key, as grouped tables: every symbol drawn by the same code as the map, so the key can't drift.
export const FEATURE_NOTE = { volcano: 'May erupt', chasm: 'A deep crack in the land', reef: 'Shallows at sea', ruins: 'May hold an ancient artifact',
  wonder: 'Hidden until a settlement is founded on it; works for the god settled on or next to it', evil: 'Sealed; may awaken', monster: 'Attack to drive it out',
  rift: 'Things come through until a god attacks it to close it, or an Infernal or Arcana god binds it',
  pretender: 'Reaches for an empty throne; slay it to take the domain', throne: 'Settle on or next to it, then claim its domain',
  power: 'A neutral being: court it to win its favour; the god with the most favour, 3 or more, is its patron',
  springs: 'Warm water from deep in the earth; an eruption may raise more', battlefield: 'Left where a town was conquered or a border clash was won' };
const sym = (kind, label, note, o = {}) => ({ svg: swatch(kind, { color: NOGOD, ...o }), label, note });
export const MAP_KEY = [
  { group: 'Peoples and powers', items: [
    sym('settlement', 'Settlement', 'Letter and colour show its god; a thicker ring means stronger walls', { letter: 'A', color: '#E69F00' }),
    sym('capital', 'Capital', 'Seat of a state', { letter: 'A', color: '#E69F00' }),
    sym('tribe', 'Tribe', 'A people with no town yet; colour shows its god', { color: '#E69F00' }),
    sym('tribe', 'Unclaimed tribe', 'Follows no god'),
    sym('folk', 'Culture edge', 'Where one people\'s land meets another\'s. Peoples spread first into good land: grassland, savanna, forest, rivers and shores'),
    sym('faith', 'Faith', 'Edge of a god\'s faith, in its colour. It spreads a hex a round from temples, capitals, landmarks, held wonders and patron powers, farther over open land and along rivers; a rival faith can seed cults', { color: '#E69F00' }),
    sym('state', 'State', 'Shaded in its god\'s colour, outlined at the border', { color: '#E69F00' }),
    sym('landmark', 'Landmark', 'A named place raised by a god'),
    sym('relic', 'Artifact', 'Held here; each has one effect'),
    sym('legend', 'Living legend', 'A hero, builder, prophet, archmage or tyrant; colour shows its god', { color: '#E69F00' }),
    sym('cult', 'Cult', 'Worships the god of its colour (grey: an ancient evil); rises in 2 rounds unless answered', { color: '#56B4E9' })] },
  { group: 'Buildings', items: Object.entries(BUILDINGS).map(([type, b]) => sym('building', b.name, `${b.text} Raised by its people, or by a god's Inspire order.`, { type })) },
  { group: 'Land', items: [
    sym('mountains', 'Mountains', `+${RELIEF.mountains.defense} defense`), sym('hills', 'Hills', `+${RELIEF.hills.defense} defense`),
    sym('river', 'River', 'Widens downstream. Lets desert hexes be settled normally'), sym('ley', 'Ley line', 'A current of magic')] },
  { group: 'Routes and provinces', items: [
    sym('route', 'Road', 'Joins nearby towns of one god', { type: 'road' }), sym('route', 'Trail', 'Joins nearby towns of different gods, or of none', { type: 'trail' }),
    sym('route', 'Sea lane', 'Joins nearby ports across the sea', { type: 'sea' }), sym('route', 'Cut route', 'Closed by an event or a lair on the way; opens again when it passes', { type: 'trail cut' }),
    sym('province', 'Province border', 'Each town of a state holds a province; borders follow rivers and ridges')] },
  { group: 'Places and dangers', items: Object.entries(FEATURE).map(([type, [, , name]]) => sym('feature', name, FEATURE_NOTE[type], { type })) },
  { group: 'Terrain colours', items: Object.values(BIOMES).map((b) => sym('biome', b.name, b.note || (b.water ? 'Water' : ''), { color: b.color })) },
];

// Everything known about a hex, as structured rows: { title, sub, rows: [{ svg, head, text }] }. Text is plain (escape before use).
export function hexFacts(world, i, { players = [], states = [], artifacts = [], legends = [], reveal = false } = {}) {
  const c = world.cells[i], b = BIOMES[c.biome];
  const god = (id) => (id === null || id === undefined ? 'no god' : players[id]?.godName || players[id]?.name);
  const col = (id) => (id === null || id === undefined ? NOGOD : players[id]?.color || NOGOD);
  const rows = [];
  const terrain = [b.name, c.relief !== 'lowland' && RELIEF[c.relief].name.toLowerCase(), c.river && 'river', c.ley && 'ley line'].filter(Boolean).join(', ');
  const s = c.settlement;
  if (s) rows.push({ svg: swatch(s.capital ? 'capital' : 'settlement', { color: col(s.god), letter: letterOf(players, s.god) }), head: `${s.capital ? 'Capital' : 'Settlement'} ${s.name}`, text: `Of ${god(s.god)}. Walls ${s.fort}.${s.market ? ' A market town.' : ''}${s.ward ? ' Warded against fate.' : ''}${traitText(world, s.people)}` });
  else if (c.people) {
    const pe = world.peoples.find((p) => p.id === c.people);
    rows.push({ svg: swatch('tribe', { color: col(pe?.god) }), head: pe?.name || 'A people', text: `Tribes live here${pe?.god !== null && pe?.god !== undefined ? `, followers of ${god(pe.god)}` : ', bound to no god'}.${traitText(world, c.people)}` });
  }
  const home = world.peoples.find((x) => x.origin === i);
  if (home) rows.push({ svg: swatch('tribe', { color: col(home.god) }), head: `Homeland of the ${home.name}`, text: 'Where this people first lived. Peoples spread outward into the best land nearby.' });
  if (c.faith !== null && c.faith !== undefined) rows.push({ svg: swatch('faith', { color: col(c.faith) }), head: `Faith of ${god(c.faith)}`, text: `The faith of ${god(c.faith)} has spread here from its holy sites.${s && !s.capital && s.god !== c.faith ? ` It may seed a cult in ${s.name}.` : ''}` });
  if (c.state !== null && states[c.state]) rows.push({ svg: swatch('state', { color: col(states[c.state].god) }), head: states[c.state].name, text: `A state of ${god(states[c.state].god)}.${stateText(world, states[c.state], god)}${c.province ? ` Province: ${c.province}.` : ''}` });
  for (const r of (world.routes || []).filter((x) => x.path.includes(i)).slice(0, 3)) {
    rows.push({ svg: swatch('route', { type: `${r.kind}${r.cut ? ' cut' : ''}` }), head: `${{ road: 'Road', trail: 'Trail', sea: 'Sea lane' }[r.kind]} between ${world.cells[r.a].settlement?.name || 'a lost town'} and ${world.cells[r.b].settlement?.name || 'a lost town'}`, text: r.cut ? 'Cut for now.' : '' });
  }
  const f = visibleFeature(c.feature, reveal);
  if (f) {
    const names = { volcano: 'A volcano', chasm: 'A chasm', reef: 'A reef', ruins: f.explored ? 'Explored ruins' : 'Unexplored ruins', wonder: `The ${f.name} (a wonder)`,
      evil: `${f.name}${f.awake ? `, AWAKE, threat ${f.threat}` : f.sealed ? ', sealed' : ' (sealed evil)'}`, monster: `A ${f.name}`, rift: 'A planar rift', pretender: `${f.name}, a would-be god`, throne: `The empty throne of ${f.domain}`,
      power: `${f.name} (${(LESSER_POWERS[f.kind]?.name || 'lesser power').toLowerCase()})${f.wrath ? ', WRATHFUL' : ''}`, springs: 'Hot springs', battlefield: `The ${f.name}` };
    const notes = { evil: f.awake ? 'Attack it, alone or with other gods: attacks add up.' : '', monster: `Batters settlements within 2 hexes, about every other round${f.tamer !== undefined ? `, sparing ${god(f.tamer)}` : ''}.`,
      pretender: f.domain ? (f.ascended ? `Has seized ${f.domain}. Slay it to take the domain.` : `Reaches for ${f.domain}; ascends at the end of round ${f.ascends} unless slain.`) : '',
      throne: 'A god with a settlement on or next to it may claim this domain.', wonder: `${WONDER_TEXT[f.name] || ''} It works for the god with a settlement on or next to it.`,
      power: `${f.quest ? `On a quest: ${QUESTS[f.quest.key].name}. ` : ''}${LESSER_POWERS[f.kind]?.boon || ''} Patron: ${f.patron === null || f.patron === undefined ? 'none yet' : god(f.patron)}. Favour: ${Object.entries(f.favor || {}).filter(([, v]) => v).map(([k, v]) => `${god(+k)} ${v}`).join(', ') || 'none'}. Demands: ${POWER_DEMANDS[f.demand?.kind || 'tribute'].name.toLowerCase()}${f.demand?.kind === 'foe' ? ` (${god(f.demand.foe)})` : ''}.${f.wrath ? ' Wrathful: it batters settlements within 2 hexes until a god courts or slays it.' : ''}${f.might === undefined ? '' : ` ${willText(f)}`}`,
      battlefield: `Fought over in round ${f.round}.`,
      rift: 'Demons, strange peoples or lost relics may come through each round. Attack it to close it (3 Divine Power), or settle beside it as an Infernal or Arcana god to bind it.' };
    rows.push({ svg: FEATURE[f.type] ? swatch('feature', { type: f.type }) : '', head: names[f.type] || f.type, text: notes[f.type] || '' });
  }
  if (c.landmark) rows.push({ svg: swatch('landmark'), head: `Landmark: ${c.landmark.name}`, text: '' });
  if (c.ore) rows.push({ svg: swatch('relic'), head: 'Star-ore', text: 'The first god to settle here gains 1 Divine Power.' });
  if (s?.sick) rows.push({ svg: swatch('cult', { color: '#888888' }), head: 'The Shaking Plague', text: 'Loses a wall each round until a Life god holds a settlement within 3 hexes.' });
  for (const a of artifacts.filter((x) => x.hex === i && !x.lost)) {
    const e = ARTIFACT_EFFECTS[a.effect];
    rows.push({ svg: swatch('relic'), head: `Artifact: ${a.name}`, text: `${e ? `${e.name}: ${e.text}` : ''}${a.dormant ? ' (dormant this round)' : ''} Held by ${god(a.god)}.` });
  }
  for (const b of s?.buildings || []) rows.push({ svg: swatch('building', { type: b }), head: BUILDINGS[b].name, text: BUILDINGS[b].text });
  if (s?.cult) rows.push({ svg: swatch('cult', { color: col(s.cult.god) }), head: `Cult of ${s.cult.name}`, text: `Took root in round ${s.cult.round}. It rises at the end of round ${s.cult.round + CULT_ROUNDS} unless ${god(s.god)} answers it${s.cult.god !== null ? `, or ${god(s.cult.god)} may call it to rise sooner` : ''}.` });
  for (const l of legends.filter((x) => x.alive && x.hex === i)) rows.push({ svg: swatch('legend', { color: col(l.god) }), head: `The ${l.kind} ${l.name}`, text: `A legend of ${god(l.god)}'s people${l.unbidden ? ' who rose unbidden' : ''}, until round ${l.dies}.` });
  const where = placeNames(world, i).join(', ');
  return { title: s ? s.name : b.name, sub: `Hex ${hexLabel(world, i)} · ${terrain}${where ? ` · ${where}` : ''}`, note: b.note || '', biome: swatch('biome', { color: b.color }), rows };
}

// Who shares a state, and whether it is about to split.
const stateText = (world, st, god) => {
  const towns = world.cells.filter((c) => c.settlement?.state === st.id).map((c) => c.settlement);
  const names = (key, name) => [...new Set(towns.map((s) => s[key]))].map(name).join(', ');
  return `${new Set(towns.map((s) => s.people)).size > 1 ? ` Peoples: ${names('people', (id) => world.peoples.find((p) => p.id === id)?.name)}.` : ''}${new Set(towns.map((s) => s.god)).size > 1 ? ` Gods who share it: ${names('god', god)}.` : ''}${
    st.quarrel ? ` It quarrels over its god, and splits at the end of round ${st.quarrel.round + SCHISM.rounds} unless a temple rises in one of the towns that would leave: ${st.quarrel.towns.map((i) => world.cells[i].settlement?.name).filter(Boolean).join(', ')}.` : ''}`;
};

const traitText = (world, id) => {
  const people = world.peoples.find((p) => p.id === id), t = people?.traits || [];
  return `${people?.lineage ? ` ${people.lineage.belief}` : ''}${t.length ? ` Traits: ${t.map((k) => ALL_TRAITS[k]?.name).filter(Boolean).join(', ')}.` : ''}`;
};

// One-sentence version, for screen readers.
export function describeHex(world, i, opts = {}) {
  const f = hexFacts(world, i, opts);
  return [`${f.sub.replace(' · ', ': ')}.`, f.note && `${f.note}.`, ...f.rows.map((r) => `${r.head}.${r.text ? ` ${r.text}` : ''}`)].filter(Boolean).join(' ');
}
