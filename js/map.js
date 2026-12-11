// Renders a world as an SVG string. Pointy-top hexes, odd rows shifted right.
import { BIOMES, RELIEF } from './data.js';
import { hexLabel } from './world.js';

const S = 10, HW = Math.sqrt(3) * S;
const center = (c) => [HW * (c.c + 0.5 * (c.r & 1)) + HW / 2, S + 1.5 * S * c.r];
const CORNERS = [...Array(6)].map((_, k) => { const a = (Math.PI / 180) * (60 * k - 30); return [S * Math.cos(a), S * Math.sin(a)]; });
const poly = ([x, y], k = 1) => CORNERS.map(([dx, dy]) => `${(x + dx * k).toFixed(1)},${(y + dy * k).toFixed(1)}`).join(' ');

const GLYPH = { volcano: ['▲', '#c0392b'], chasm: ['✕', '#2b1d0e'], reef: ['❋', '#b0537a'], ruins: ['Ω', '#3b2f2f'], wonder: ['★', '#b07d12'],
  evil: ['☠', '#a3261b'], monster: ['⚔', '#a3261b'], rift: ['◎', '#7d4ab0'], pretender: ['♛', '#b35c00'] };

export const visibleFeature = (f, reveal) => f && !(f.hidden && !reveal) ? f : null;

// opts: { players, reveal, selected, cursor, marked:Set, event }
export function renderMap(world, opts = {}) {
  const { players = [], reveal = false, selected = null, cursor = null, marked = new Set(), event = null, states = [] } = opts;
  const vw = HW * (world.w + 0.5), vh = 1.5 * S * (world.h - 1) + 2 * S;
  const godColor = (id) => (id === null || id === undefined ? '#9a9a9a' : players[id]?.color || '#9a9a9a');
  const base = [], rivers = [], marks = [], tops = [];
  for (const c of world.cells) {
    const p = center(c);
    const owner = c.state !== null && c.state !== undefined ? states[c.state]?.god : undefined;
    base.push(`<polygon data-i="${c.i}" points="${poly(p)}" fill="${BIOMES[c.biome].color}" />`);
    if (owner !== undefined) marks.push(`<polygon points="${poly(p, 0.86)}" fill="none" stroke="${godColor(owner)}" stroke-width="1.6" opacity="0.9" />`);
    if (c.relief !== 'lowland') tops.push(`<text x="${p[0]}" y="${p[1] + 3.5}" class="g relief">${c.relief === 'mountains' ? '▲' : '∩'}</text>`);
    if (c.ley) tops.push(`<circle cx="${p[0] - 5}" cy="${p[1] - 4}" r="1.4" fill="#7d4ab0" />`);
    if (c.river && c.down !== null) { const q = center(world.cells[c.down]); rivers.push(`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" />`); }
    const f = visibleFeature(c.feature, reveal);
    if (f && GLYPH[f.type] && !(f.type === 'volcano' && c.settlement)) tops.push(`<text x="${p[0] + (c.settlement ? 5 : 0)}" y="${p[1] + (c.settlement ? -3 : 3.5)}" class="g" fill="${GLYPH[f.type][1]}">${GLYPH[f.type][0]}</text>`);
    if (c.landmark) tops.push(`<text x="${p[0] - 5}" y="${p[1] + 7}" class="g small" fill="#2b1d0e">♜</text>`);
    if (c.settlement) {
      const s = c.settlement;
      const col = godColor(s.god);
      tops.push(s.capital
        ? `<rect x="${p[0] - 5}" y="${p[1] - 5}" width="10" height="10" fill="${col}" stroke="#111" stroke-width="1" />`
        : `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${col}" stroke="#111" stroke-width="${0.8 + s.fort * 0.6}" />`);
      tops.push(`<text x="${p[0]}" y="${p[1] + 2.6}" class="letter">${s.god === null ? '·' : players[s.god]?.letter || '?'}</text>`);
    } else if (c.people) {
      const god = world.peoples.find((x) => x.id === c.people)?.god;
      tops.push(`<circle cx="${p[0]}" cy="${p[1] + 4}" r="1.8" fill="${godColor(god)}" stroke="#111" stroke-width="0.4" />`);
    }
    if (marked.has(c.i)) marks.push(`<polygon points="${poly(p, 0.92)}" fill="none" stroke="#8b2e1f" stroke-width="1.5" stroke-dasharray="2 1.5" />`);
  }
  // Black halo under each ring so one of the two colours reaches 3:1 on every biome.
  const ring = (i, cls) => { if (i === null || i === undefined) return ''; const pts = poly(center(world.cells[i]), 1); return `<polygon class="halo" points="${pts}" /><polygon class="${cls}" points="${pts}" />`; };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw.toFixed(1)} ${vh.toFixed(1)}" class="map" aria-hidden="true">
<style>.map polygon[data-i]{stroke:rgba(60,40,20,.22);stroke-width:.5}.map .g{font:7px serif;text-anchor:middle}.map .relief{fill:rgba(60,35,15,.6)}.map .small{font-size:5px}
.map .letter{font:bold 6.5px serif;text-anchor:middle;fill:#111;pointer-events:none}.map .riv line{stroke:#4d7590;stroke-width:1.8;stroke-linecap:round}
.map .sel{fill:none;stroke:#fff;stroke-width:2}.map .cur{fill:none;stroke:#fff;stroke-width:1.2;stroke-dasharray:2 2}.map .evt{fill:none;stroke:#a3261b;stroke-width:1.6}
.map .halo{fill:none;stroke:#000;stroke-width:3.2}
.map text,.map circle,.map rect,.map line{pointer-events:none}</style>
<g>${base.join('')}</g><g class="riv">${rivers.join('')}</g><g>${marks.join('')}</g><g>${tops.join('')}</g>
${ring(event, 'evt')}${ring(cursor, 'cur')}${ring(selected, 'sel')}
</svg>`;
}

export function describeHex(world, i, { players = [], states = [], reveal = false } = {}) {
  const c = world.cells[i];
  const god = (id) => (id === null || id === undefined ? 'no god' : players[id]?.godName || players[id]?.name);
  const parts = [`Hex ${hexLabel(world, i)}: ${BIOMES[c.biome].name}`];
  if (c.relief !== 'lowland') parts.push(RELIEF[c.relief].name.toLowerCase());
  if (c.river) parts.push('river');
  if (c.ley) parts.push('ley line');
  let text = parts.join(', ') + '.';
  if (BIOMES[c.biome].note) text += ` ${BIOMES[c.biome].note}.`;
  const f = visibleFeature(c.feature, reveal);
  if (f) {
    const names = { volcano: 'A volcano', chasm: 'A chasm', reef: 'A reef', ruins: f.explored ? 'Explored ruins' : 'Unexplored ruins', wonder: `The ${f.name} (a wonder)`,
      evil: `${f.name}${f.awake ? `, AWAKE, threat ${f.threat}` : f.sealed ? ', sealed' : ' (sealed evil)'}`, monster: `A ${f.name}`, rift: 'A planar rift', pretender: `${f.name}, a would-be god` };
    text += ` ${names[f.type] || f.type}.`;
  }
  if (c.settlement) {
    const s = c.settlement;
    text += ` ${s.capital ? 'Capital' : 'Settlement'} ${s.name} of ${god(s.god)}, walls ${s.fort}.`;
  } else if (c.people) text += ` ${world.peoples.find((p) => p.id === c.people)?.name || 'A people'} live here as tribes.`;
  if (c.state !== null && states[c.state]) text += ` Inside ${states[c.state].name}.`;
  if (c.landmark) text += ` Landmark: ${c.landmark.name}.`;
  return text;
}
