// World test: measures the biomes of many generated worlds against goals, to tune the generator. No DOM here.
import { BIOMES, BIOME_GOALS, BIOME_CLASHES, WORLD_GOALS } from './data.js';
import { isLand, neighbors } from './world.js';

const pct = (a, b) => (b ? (100 * a) / b : 0);
const mean = (list) => list.reduce((t, x) => t + x, 0) / list.length;

// One freshly generated world. A border is a pair of touching land hexes.
export function measureWorld(world) {
  const land = world.cells.filter(isLand), hexes = {}, pairs = {};
  const row = { all: 0, change: 0 }, across = { all: 0, change: 0 }; // borders within a row, and between rows
  let lone = 0;
  for (const c of land) {
    hexes[c.biome] = (hexes[c.biome] || 0) + 1;
    const near = neighbors(world, c.i).map((n) => world.cells[n]).filter(isLand);
    if (near.length && !near.some((n) => n.biome === c.biome) && c.biome !== 'volcanic') lone++;
    for (const n of near) {
      if (n.i < c.i) continue; // count each border once
      const dir = n.r === c.r ? row : across;
      dir.all++;
      if (n.biome === c.biome) continue;
      dir.change++;
      const [a, b] = BIOME_CLASHES[c.biome]?.includes(n.biome) ? [c.biome, n.biome] : [n.biome, c.biome];
      if (BIOME_CLASHES[a]?.includes(b) && c.relief !== 'mountains' && n.relief !== 'mountains') pairs[`${a}/${b}`] = (pairs[`${a}/${b}`] || 0) + 1;
    }
  }
  const borders = row.all + across.all;
  for (const k of Object.keys(pairs)) pairs[k] = pct(pairs[k], borders);
  return {
    seed: world.seed, pairs, clashes: Object.values(pairs).reduce((t, x) => t + x, 0), lone: pct(lone, land.length),
    shares: Object.fromEntries(Object.keys(BIOME_GOALS).map((b) => [b, pct(hexes[b] || 0, land.length)])),
    // How much more often the biome changes going north to south than west to east.
    stripes: row.change ? pct(across.change, across.all) / pct(row.change, row.all) : 1,
  };
}

const LAYOUT = [
  ['stripes', 'Stripes', 'How much more often biomes change going north to south than west to east. 1 is no stripes.',
    'Biomes lie in east to west stripes. Look at the rain, which is worked out one row at a time, and at the wet and dry latitude bands in the moisture step (generateWorld in js/world.js).'],
  ['clashes', 'Clashing borders (%)', 'Borders between biomes that look wrong side by side, such as desert and jungle, with no mountain there.',
    'Too many clashing biomes touch. Smooth the moisture so a dry biome passes through grassland or savanna first (js/world.js).'],
  ['lone', 'Lone hexes (%)', 'Land hexes with no neighbour of their own biome.',
    'Biomes are speckled. Use smoother temperature and moisture noise (js/world.js).'],
];

// Averages over the worlds, each held against its goal, and what to fix in plain words.
export function summarizeWorlds(rows) {
  const biomes = Object.entries(BIOME_GOALS).map(([id, goal]) => {
    const v = rows.map((r) => r.shares[id]), avg = mean(v);
    return { id, name: BIOMES[id].name, goal, avg, min: Math.min(...v), max: Math.max(...v), missing: v.filter((x) => !x).length, verdict: avg < goal[0] ? 'too little' : avg > goal[1] ? 'too much' : '' };
  });
  const layout = LAYOUT.map(([id, name, about, fix]) => {
    const v = rows.map((r) => r[id]), avg = mean(v);
    return { name, about, fix, goal: WORLD_GOALS[id], avg, worst: Math.max(...v), verdict: avg > WORLD_GOALS[id] ? 'too high' : '' };
  });
  const pairs = {};
  for (const r of rows) for (const [k, n] of Object.entries(r.pairs)) pairs[k] = (pairs[k] || 0) + n / rows.length;
  return {
    worlds: rows.length, biomes, layout, striped: [...rows].sort((a, b) => b.stripes - a.stripes),
    pairs: Object.entries(pairs).sort((a, b) => b[1] - a[1]).map(([k, n]) => [k.split('/').map((b) => BIOMES[b].name).join(' beside '), n]),
    findings: [
      ...layout.filter((m) => m.verdict).map((m) => `${m.name} average ${m.avg.toFixed(2)}, goal up to ${m.goal}. ${m.fix}`),
      ...biomes.filter((b) => b.verdict).map((b) => `${b.name}: ${b.verdict}, ${b.avg.toFixed(1)}% of the land, goal ${b.goal.join(' to ')}%. Its limits are in biomeFor and the biome step of generateWorld (js/world.js).`),
    ],
  };
}

// The summary as Markdown, for the download button.
export function worldTestMarkdown(s, opts) {
  return ['# Godstein world test', '', `${s.worlds} worlds · map size for ${opts.gods} gods · domains held: ${opts.held.join(', ') || 'none'} · seed ${opts.seed}`, '',
    '## What to fix', '', ...(s.findings.length ? s.findings.map((t) => `- ${t}`) : ['Every measure is within its goal.']), '',
    '## Biomes (percent of the land)', '', '| Biome | Average | Goal | Lowest | Highest | Worlds without it |', '| --- | --- | --- | --- | --- | --- |',
    ...s.biomes.map((b) => `| ${b.name} | ${b.avg.toFixed(1)} | ${b.goal.join(' to ')} | ${b.min.toFixed(1)} | ${b.max.toFixed(1)} | ${b.missing} |`), '',
    '## Layout', '', '| Measure | Average | Goal | Worst |', '| --- | --- | --- | --- |', ...s.layout.map((m) => `| ${m.name} | ${m.avg.toFixed(2)} | up to ${m.goal} | ${m.worst.toFixed(2)} |`), '',
    '## Clashing borders (percent of land borders)', '', ...(s.pairs.length ? s.pairs.map(([k, n]) => `- ${k}: ${n.toFixed(2)}`) : ['None']), '',
    '## Worlds, most striped first', '', '| Seed | Stripes | Clashing borders | Lone hexes |', '| --- | --- | --- | --- |',
    ...s.striped.map((r) => `| ${r.seed} | ${r.stripes.toFixed(2)} | ${r.clashes.toFixed(1)} | ${r.lone.toFixed(1)} |`), ''].join('\n');
}
