// The end screen's family tree of the gods, as an SVG string: one frame per pantheon, one row per generation, lines from parents down to children.
import { godName, powers, standing, tarot } from './game.js';
import { LESSER_POWERS } from './data.js';

const W = 144, GAP = 16, PAD = 12, HEAD = 30, LANE = 8;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const FAMILY = ['#2b1d0e', '#1f5a7a', '#2d6a4f', '#6b3fa0']; // so crossing lines can be told apart
const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
// At most two lines of up to n letters.
const wrap = (s, n) => { if (s.length <= n) return s ? [s] : []; const k = s.lastIndexOf(' ', n); return k > 0 ? [s.slice(0, k), clip(s.slice(k + 1), n)] : [clip(s, n)]; };

// Lays out nodes { id, group, parents: [ids], split, twin: id it stands beside }, drawn as cards of height H, in rows by generation, group by group. Returns { at: Map(id → { x, y, row }), boxes, lines, width, height }.
export function layoutTree(nodes, H = 72) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const row = (n) => (n.twin !== undefined ? row(byId.get(n.twin)) : n.parents.length ? 1 + Math.max(...n.parents.map((q) => row(byId.get(q)))) : 0);
  const at = new Map(nodes.map((n) => [n.id, { row: row(n) }]));
  const rows = 1 + Math.max(...nodes.map((n) => at.get(n.id).row));

  // Columns, in steps of half a card: gods who share a child stand together, and children under their parents.
  const boxes = [];
  let left = 0;
  for (const group of new Set(nodes.map((n) => n.group))) {
    const mine = nodes.filter((n) => n.group === group), lines = [...Array(rows)].map((_, r) => mine.filter((n) => at.get(n.id).row === r));
    const cols = Math.max(...lines.map((l) => l.length));
    const seen = new Set();
    const visit = (n) => { if (seen.has(n)) return; seen.add(n); for (const c of nodes) if (c.parents.includes(n.id)) for (const q of c.parents) if (lines[0].includes(byId.get(q))) visit(byId.get(q)); };
    lines[0].forEach(visit);
    lines[0] = [...seen];
    lines.forEach((all, r) => {
      const beside = (n) => all.find((o) => o.id === n.twin); // a twin whose original is in this frame goes right after it
      const line = all.filter((n) => !beside(n)).flatMap((n) => (r ? [n] : [n, ...all.filter((o) => o.twin === n.id)]));
      const want = (n) => { const xs = n.parents.map((q) => at.get(q).col).filter((c) => c !== undefined); return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length - left : 0; };
      const placed = line.map((n, k) => ({ n, c: r ? Math.round(Math.min(cols - 1, Math.max(0, want(n))) * 2) / 2 : k + (cols - line.length) / 2 }));
      if (r) { placed.sort((a, b) => a.c - b.c); for (const n of all.filter(beside)) { const k = placed.findIndex((p) => p.n.id === n.twin); placed.splice(k + 1, 0, { n, c: placed[k].c + 1 }); } }
      placed.forEach((p, k) => { if (k) p.c = Math.max(p.c, placed[k - 1].c + 1); });
      for (let k = placed.length - 1; k >= 0; k--) placed[k].c = Math.min(placed[k].c, k === placed.length - 1 ? cols - 1 : placed[k + 1].c - 1);
      for (const { n, c } of placed) Object.assign(at.get(n.id), { col: left + c, x: PAD + boxes.length * (2 * PAD) + (left + c) * (W + GAP) });
    });
    boxes.push({ group, x: boxes.length * 2 * PAD + left * (W + GAP), w: cols * (W + GAP) - GAP + 2 * PAD });
    left += cols;
  }

  // Children of the same parents hang from one line. A line that passes a row goes between its cards.
  const mid = (id) => at.get(id).x + W / 2;
  const families = new Map();
  for (const n of nodes.filter((x) => x.parents.length)) {
    const key = `${[...n.parents].sort((a, b) => a - b)}|${!!n.split}|${at.get(n.id).row}`;
    if (!families.has(key)) families.set(key, { parents: n.parents, split: !!n.split, row: at.get(n.id).row, kids: [] });
    families.get(key).kids.push(n.id);
  }
  const taken = nodes.filter((n) => n.parents.length).map((n) => mid(n.id)); // the x of every upright line, so that no two run together
  const free = (x, from, to) => taken.every((t) => Math.abs(t - x) >= 5) && nodes.every((n) => { const a = at.get(n.id); return a.row <= from || a.row >= to || x < a.x - 3 || x > a.x + W + 3; });
  const near = (x, from, to, reach = Infinity) => { for (let d = 0; d <= reach; d += 2) for (const s of [x + d, x - d]) if (free(s, from, to)) { taken.push(s); return s; } return x; };
  const lanes = [...Array(rows + 1)].map(() => []); // the level lines in the gap above each row, and below the last
  const lane = (r, xs) => { const s = { from: Math.min(...xs) - 6, to: Math.max(...xs) + 6 }; s.k = 0; while (lanes[r].some((o) => o.k === s.k && o.from < s.to && s.from < o.to)) s.k++; lanes[r].push(s); return s; };
  for (const f of families.values()) {
    f.drops = f.parents.map((id) => {
      const r = at.get(id).row;
      if (f.parents.length + f.kids.length === 2 && r + 1 === f.row && mid(id) === mid(f.kids[0])) return { id, port: mid(id), x: mid(id), jog: null }; // straight down
      const port = near(mid(id) + 12, r, r + 1, W / 2 - 20);
      const x = r + 1 === f.row || free(port, r, f.row) ? port : near(port, r, f.row);
      return { id, port, x, jog: x === port ? null : lane(r + 1, [port, x]) };
    });
    f.bus = lane(f.row, [...f.drops.map((d) => d.x), ...f.kids.map(mid)]);
  }

  // Twins are joined side to side, or under the cards that stand between them.
  const twins = nodes.filter((n) => n.twin !== undefined).map((n) => {
    const r = at.get(n.id).row, [a, b] = [n.id, n.twin].sort((p, q) => at.get(p).x - at.get(q).x);
    if (nodes.every((o) => at.get(o.id).row !== r || at.get(o.id).x <= at.get(a).x || at.get(o.id).x >= at.get(b).x)) return { r, from: at.get(a).x + W, to: at.get(b).x };
    const from = near(mid(a) - 12, r, r + 1, W / 2 - 20), to = near(mid(b) - 12, r, r + 1, W / 2 - 20);
    return { r, from, to, under: lane(r + 1, [from, to]) };
  });

  const top = [HEAD];
  for (let r = 1; r < rows; r++) top[r] = top[r - 1] + H + 24 + LANE * (1 + Math.max(0, ...lanes[r].map((s) => s.k)));
  for (const a of at.values()) a.y = top[a.row];
  const level = (r, s) => top[r - 1] + H + 12 + LANE * s.k;
  const lines = [...families.values()].map((f) => {
    const y = level(f.row, f.bus), xs = [...f.drops.map((d) => d.x), ...f.kids.map(mid)];
    return { split: f.split, d: [`M${Math.min(...xs)} ${y}H${Math.max(...xs)}`,
      ...f.drops.map((d) => { const r = at.get(d.id).row; return `M${d.port} ${top[r] + H}${d.jog ? `V${level(r + 1, d.jog)}H${d.x}` : ''}V${y}`; }),
      ...f.kids.map((id) => `M${mid(id)} ${y}V${top[f.row]}`)].join('') };
  });
  for (const { r, from, to, under } of twins) lines.push({ split: true, d: under ? `M${from} ${top[r] + H}V${level(r + 1, under)}H${to}V${top[r] + H}` : `M${from} ${top[r] + H / 2}H${to}` });
  const last = boxes.at(-1);
  return { at, boxes, lines, width: last.x + last.w, height: top[rows - 1] + H + PAD + (lanes[rows].length ? 12 + LANE * Math.max(...lanes[rows].map((s) => s.k)) : 0) };
}

// How a god came to be, in a few words; '' for the gods who were there at the start.
const origin = (p) => (p.twin !== undefined ? `Twin, round ${p.born}` : p.demigod ? `Risen demigod, round ${p.born}` : p.risen ? `Risen lesser power, round ${p.born}` : p.parents ? `${p.child ? 'Godly' : 'Grown'} child, round ${p.born}` : '');

// A god belongs to the pantheon it is in, or else to the last one that fell with it inside, or else to none (null).
const home = (g, pid) => standing(g).find((x) => x.members.includes(pid)) || (g.pantheons || []).filter((x) => x.members.includes(pid)).sort((a, b) => b.fallen - a.fallen)[0] || null;

const tarotText = (g, pid) => { const t = tarot(g, pid); return t ? `. Tarot: ${t.name}, ${t.done ? 'fulfilled' : 'not fulfilled'}` : ''; };

// Those on the tree who are not gods: demigods a god raised that still walk the map, and the lesser powers that had a child with a god, slain or not.
// Each takes an id after the gods' and stands in the frame of the child's first parent.
function godlyKin(g) {
  const heroes = powers(g, 'demigod').map((c) => c.feature).filter((f) => f.parent !== undefined);
  const mates = new Map(), kin = [];
  const add = (x) => { kin.push({ id: g.players.length + kin.length, ...x }); return kin.at(-1).id; };
  const born = (parent, blood, name) => [parent, ...(blood ? [g.players.find((q) => q.risen === name)?.id ?? mates.get(name) ?? mates.set(name, add({ first: name, by: parent, parents: [], notes: [Object.values(LESSER_POWERS).find((k) => k.title === name || k.titles?.includes(name))?.name, 'Lesser power'].filter(Boolean) })).get(name)] : [])];
  const parents = new Map(g.players.map((p) => [p.id, p.demigod ? born(p.parents[0], p.blood, p.mate) : [...new Set(p.parents || [])]]));
  for (const f of heroes) add({ first: f.name, by: f.parent, parents: born(f.parent, f.blood, f.mate), mate: f.mate, notes: [`Demigod, born round ${f.born}`, 'On a quest'] });
  return { kin, parents };
}

export function godTree(g) {
  const homes = g.players.map((p) => home(g, p.id));
  const { kin, parents } = godlyKin(g);
  const groups = [...new Set(homes)].sort((a, b) => !a - !b || (a && (a.fallen ?? -1) - (b.fallen ?? -1)) || 0);
  const nodes = groups.flatMap((x) => [...g.players.filter((p) => homes[p.id] === x).map((p) => ({ id: p.id, group: x, parents: parents.get(p.id), twin: p.twin })),
    ...kin.filter((k) => homes[k.by] === x).map((k) => ({ id: k.id, group: x, parents: k.parents }))]);
  const text = new Map(g.players.map((p) => {
    // A twin is named after its town: "Tolvan of Sariawold, the Star-Elder".
    const name = godName(g, p.id), [, first, title] = name.match(p.twin !== undefined ? /^(.+?) (of .+)$/ : /^(.+?),? (the .+)$/) || [0, name, ''];
    return [p.id, { first, lines: [...wrap(title, 21).map((s) => [s, 'tline']), ...wrap(p.domains.join(', '), 21).map((s) => [s, 'tline']), ...(tarot(g, p.id) ? [[`Tarot: ${tarot(g, p.id).name}`, 'tline tarot']] : []), ...(origin(p) ? [[origin(p), 'tnote']] : [])] }];
  }));
  for (const k of kin) { const [a, ...rest] = wrap(k.first, 17); text.set(k.id, { first: a, lines: [...rest.map((s) => [s, 'tname']), ...k.notes.map((s) => [s, 'tnote'])] }); }
  const H = 27 + 15 * Math.max(...[...text.values()].map((x) => x.lines.length));
  const t = layoutTree(nodes, H);
  const winners = g.winner?.id === undefined && !g.winner?.ids ? [] : g.winner.ids || [g.winner.id];
  const frame = ({ group: x, x: left, w }) => `<g><title>${esc(x ? x.name : 'In no pantheon')}</title><rect class="tbox${x ? '' : ' none'}${x && x.fallen !== null ? ' fallen' : ''}" x="${left + 1}" y="1" width="${w - 2}" height="${t.height - 2}" rx="5" />
    <text class="thead" x="${left + PAD}" y="19">${esc(clip(x ? `${x.name[0].toUpperCase()}${x.name.slice(1)}${x.fallen === null ? '' : `, fell in round ${x.fallen}`}` : 'In no pantheon', Math.floor((w - 2 * PAD) / 7.4)))}</text></g>`;
  const card = (p) => {
    const { x, y } = t.at.get(p.id), name = godName(g, p.id), won = winners.includes(p.id);
    const { first, lines } = text.get(p.id);
    return `<g><title>${esc(`${name}: ${p.domains.join(' and ')}${tarotText(g, p.id)}${won ? '. Winner' : ''}`)}</title>
      <rect class="tcard${won ? ' won' : ''}" x="${x}" y="${y}" width="${W}" height="${H}" rx="4" /><rect x="${x + 1}" y="${y + 1}" width="6" height="${H - 2}" rx="2" fill="${esc(p.color)}" />
      <text class="tname" x="${x + 13}" y="${y + 17}">${esc(clip(`${won ? '♛ ' : ''}${first}`, 17))}</text>${lines.map(([s, cls], k) => `<text class="${cls}" x="${x + 13}" y="${y + 32 + 15 * k}">${esc(s)}</text>`).join('')}</g>`;
  };
  const other = (k) => {
    const { x, y } = t.at.get(k.id), { first, lines } = text.get(k.id);
    return `<g><title>${esc(`${k.first}: ${k.notes.join(', ')}`)}</title><rect class="tcard kin" x="${x}" y="${y}" width="${W}" height="${H}" rx="16" />
      <text class="tname" x="${x + 13}" y="${y + 17}">${esc(first)}</text>${lines.map(([s, cls], n) => `<text class="${cls}" x="${x + 13}" y="${y + 32 + 15 * n}">${esc(s)}</text>`).join('')}</g>`;
  };
  return `<svg class="tree" viewBox="0 0 ${t.width} ${t.height}" style="width:${t.width}px;min-width:${Math.round(t.width * 0.85)}px" aria-hidden="true">${t.boxes.map(frame).join('')}
    ${t.lines.map((l, k) => `<path class="tlink${l.split ? ' split' : ''}" stroke="${l.split ? '#8b2e1f' : FAMILY[k % FAMILY.length]}" d="${l.d}" />`).join('')}${g.players.map(card).join('')}${kin.map(other).join('')}</svg>`;
}

// The same tree in sentences, for screen readers.
export function godTreeText(g) {
  const { kin } = godlyKin(g);
  return [...g.players.map((p) => {
    const x = home(g, p.id), from = p.twin !== undefined ? `, twin of ${godName(g, p.twin)}` : p.parents ? `, ${p.demigod ? 'risen demigod born of' : 'child of'} ${[...p.parents.map((q) => godName(g, q)), ...(p.mate ? [p.mate] : [])].join(' and ')}` : p.risen ? ', once a lesser power' : '';
    return `${godName(g, p.id)}${from}: ${x ? `${x.fallen === null ? 'in' : 'once in'} ${x.name}` : 'in no pantheon'}${tarotText(g, p.id)}.`;
  }), ...kin.map((k) => `${k.first}: ${k.parents.length ? `demigod on a quest, born of ${godName(g, k.by)} and ${k.mate}` : 'lesser power, parent of a demigod'}.`)];
}

// The family tree of the peoples, from familyTree in game.js: one frame per race that split, with the lineages under the people they left.
export function peopleTree(tree) {
  const H = 57, nodes = [], cards = [];
  const add = (group, parents, name, lines) => { nodes.push({ id: nodes.length, group, parents, split: true }); cards.push({ name, lines }); return nodes.length - 1; };
  for (const t of tree) {
    const path = [add(t.of, [], t.of, ['Base race'])];
    for (const r of t.rows) path[r.depth] = add(t.of, [path[r.depth - 1]], r.name, [r.trait, `Split, round ${r.round}`]);
  }
  const t = layoutTree(nodes, H);
  return `<svg class="tree" viewBox="0 0 ${t.width} ${t.height}" style="width:${t.width}px;min-width:${Math.round(t.width * 0.85)}px" aria-hidden="true">${t.boxes.map((b) => `<rect class="tbox" x="${b.x + 1}" y="1" width="${b.w - 2}" height="${t.height - 2}" rx="5" /><text class="thead" x="${b.x + PAD}" y="19">${esc(clip(b.group, Math.floor((b.w - 2 * PAD) / 7.4)))}</text>`).join('')}
    ${t.lines.map((l) => `<path class="tlink split" stroke="#8b2e1f" d="${l.d}" />`).join('')}${cards.map((c, id) => { const { x, y } = t.at.get(id);
    return `<g><title>${esc(c.name)}</title><rect class="tcard" x="${x}" y="${y}" width="${W}" height="${H}" rx="4" /><text class="tname" x="${x + 8}" y="${y + 17}">${esc(clip(c.name, 18))}</text>${c.lines.map((s, k) => `<text class="${k ? 'tnote' : 'tline'}" x="${x + 8}" y="${y + 32 + 15 * k}">${esc(s)}</text>`).join('')}</g>`; }).join('')}</svg>`;
}
