// Turns a game into a TTRPG setting a GM can build on (PD section 9, "Setting export").
import { BIOMES, RELIEF, UNCLAIMED_EFFECTS } from './data.js';
import { hexLabel } from './world.js';
import { godName, scores, years } from './game.js';

export function toMarkdown(g) {
  const w = g.world;
  const at = (i) => hexLabel(w, i);
  const place = (c) => `${BIOMES[c.biome].name.toLowerCase()}${c.relief !== 'lowland' ? `, ${RELIEF[c.relief].name.toLowerCase()}` : ''}${c.river ? ', on a river' : ''}`;
  const people = (id) => w.peoples.find((p) => p.id === id)?.name || 'unknown people';
  const sc = scores(g);
  const L = [];
  L.push(`# The World of ${w.seed}`, '', `A Godstein setting. ${g.round} rounds of ${50} years: about ${g.round * 50} years of history. Map seed: \`${w.seed}\` (${w.w}×${w.h} hexes). Hex coordinates are (column, row).`, '');
  if (g.winner) L.push(`**Outcome:** ${g.winner.text}`, '');

  L.push('## Pantheon', '');
  for (const p of g.players) {
    const s = sc[p.id];
    L.push(`### ${p.godName || p.name}`, '',
      `- **Played by:** ${p.name}`,
      `- **Domains:** ${p.domains.join(' and ')}`,
      `- **Alignment:** ${p.alignment || 'unknown'}`,
      `- **Followers:** ${p.followers || 'unknown'}${p.chosen ? ` (chosen people: ${people(p.chosen)})` : ''}`,
      `- **Signature artifact:** ${p.artifact || 'none'}`,
      `- **Strongest terrain:** ${p.strong || '?'} · **Weakest:** ${p.weak || '?'}`,
      `- **Divine Power:** ${s.power} (${s.settlements} settlements, ${s.states} states, ${s.artifacts} artifacts, ${s.wonders} wonders, ${s.legends} legends)`);
    if (p.lore) L.push('', p.lore);
    L.push('');
  }
  if (g.unclaimed.length) {
    L.push('### Unclaimed domains (empty thrones)', '');
    for (const d of g.unclaimed) L.push(`- **${d}**${UNCLAIMED_EFFECTS[d] ? `: ${UNCLAIMED_EFFECTS[d]}` : ''}`);
    L.push('');
  }

  L.push('## History', '');
  const rounds = [...new Set(g.log.map((e) => e.round))];
  for (const r of rounds) {
    L.push(r === 0 ? '### Before time' : `### Round ${r} (years ${years(r)})`, '');
    for (const e of g.log.filter((x) => x.round === r)) L.push(`- ${e.text}`);
    L.push('');
  }

  L.push('## Peoples and states', '');
  for (const p of w.peoples) L.push(`- **${p.name}**: ${p.god === null ? 'belong to no god' : `made by ${godName(g, p.god)}`}, first seen at ${at(p.origin)}${p.round ? ` in round ${p.round}` : ' at the dawn of the world'}.`);
  L.push('');
  for (const s of g.states) L.push(`- **${s.name}** (state of the ${people(s.people)}): founded round ${s.founded} ${s.god === null ? 'as an independent state' : `under ${godName(g, s.god)}`}, capital at ${at(s.capital)}${s.fallen ? `; fell in round ${s.fallen}` : ''}.`);
  L.push('');

  L.push('## Places', '');
  for (const c of w.cells.filter((x) => x.settlement)) {
    const s = c.settlement;
    L.push(`- **${s.name}** ${at(c.i)}: ${place(c)}. ${s.capital ? 'A capital. ' : ''}${s.god === null ? 'Independent' : `Holds to ${godName(g, s.god)}`}; people: ${people(s.people)}; founded round ${s.founded}; ${s.fort} wall${s.fort === 1 ? "" : "s"} of fortification.`);
  }
  for (const c of w.cells.filter((x) => x.landmark)) L.push(`- **${c.landmark.name}** ${at(c.i)}: a landmark raised by ${godName(g, c.landmark.god)} in round ${c.landmark.round}.`);
  for (const c of w.cells.filter((x) => x.feature?.type === 'wonder' && !x.feature.hidden)) L.push(`- **The ${c.feature.name}** ${at(c.i)}: a wonder, found by ${godName(g, c.feature.foundBy)}.`);
  for (const c of w.cells.filter((x) => x.feature?.type === 'ruins')) L.push(`- **Ruins${c.feature.of ? ` of ${c.feature.of}` : ''}** ${at(c.i)}: ${place(c)}.`);
  L.push('');

  L.push('## Artifacts and legends', '');
  for (const a of g.artifacts) L.push(`- **${a.name}**: ${a.origin}. ${a.lost ? 'Lost when its home fell.' : a.hex === null ? 'Never brought into the world.' : `Now held by ${godName(g, a.god)} at ${at(a.hex)}.`}`);
  for (const l of g.legends) L.push(`- **${l.name}**, a ${l.kind} of ${godName(g, l.god)}'s people, rose in round ${l.born} at ${at(l.hex)}${l.alive ? ' and still lives' : ' and is now a myth'}.`);
  L.push('');

  L.push('## Unfinished business (adventure hooks)', '');
  for (const c of w.cells.filter((x) => x.feature?.type === 'evil')) {
    const e = c.feature;
    L.push(`- **${e.name}** ${at(c.i)}: ${e.awake ? `awake, threat ${e.threat}` : e.sealed ? 'sealed again by the gods, for now' : 'still sealed and unknown to mortals'}.`);
  }
  for (const c of w.cells.filter((x) => x.feature?.type === 'wonder' && x.feature.hidden)) L.push(`- **The ${c.feature.name}** lies undiscovered at ${at(c.i)}.`);
  for (const c of w.cells.filter((x) => x.feature?.type === 'ruins' && !x.feature.explored)) L.push(`- Unexplored ruins at ${at(c.i)}${c.feature.artifact ? ` hide ${c.feature.artifact}` : ''}.`);
  for (const c of w.cells.filter((x) => ['monster', 'pretender', 'rift'].includes(x.feature?.type))) L.push(`- A ${c.feature.name} at ${at(c.i)}.`);
  L.push('');
  return L.join('\n');
}

export function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
