// Turns a game into a TTRPG setting a GM can build on (PD section 9, "Setting export").
import { BIOMES, RELIEF, UNCLAIMED_EFFECTS, DOMAIN_POWERS, PEOPLE_TRAITS, ARTIFACT_EFFECTS, RELIC_TYPES, LESSER_POWERS, WONDER_TEXT, BUILDINGS, ALL_TRAITS, RACE_TRAITS, raceTrait } from './data.js';
import { hexLabel } from './world.js';
import { godName, scores, years, ambitions, questText, tarot, familyTree } from './game.js';

export function toMarkdown(g) {
  const w = g.world;
  const at = (i) => hexLabel(w, i);
  const place = (c) => `${BIOMES[c.biome].name.toLowerCase()}${c.relief !== 'lowland' ? `, ${RELIEF[c.relief].name.toLowerCase()}` : ''}${c.river ? ', on a river' : ''}`;
  const people = (id) => w.peoples.find((p) => p.id === id)?.name || 'unknown people';
  const sc = scores(g);
  const provinces = (id) => { const n = [...new Set(w.cells.filter((c) => c.state === id && c.province).map((c) => c.province))]; return n.length > 1 ? ` Provinces: ${n.join(', ')}.` : ''; };
  const town = (i) => w.cells[i].settlement?.name || `a lost town at ${at(i)}`;
  const L = [];
  L.push(`# The World of ${w.seed}`, '', `A Godstein setting. ${g.round} rounds of ${50} years: about ${g.round * 50} years of history. Map seed: \`${w.seed}\` (${w.w}×${w.h} hexes). Hex coordinates are (column, row).`, '');
  if (g.winner) L.push(`**Outcome:** ${g.winner.text}`, '');

  L.push('## Gods', '');
  for (const p of g.players) {
    const s = sc[p.id];
    L.push(`### ${p.godName || p.name}`, '',
      `- **Played by:** ${p.name}`,
      `- **Domains:** ${p.domains.join(' and ')}`,
      ...(p.parents ? [`- **${p.demigod ? 'Born of' : 'Parents'}:** ${[...p.parents.map((q) => godName(g, q)), ...(p.mate ? [p.mate] : [])].join(' and ')}. ${p.demigod ? `Once a demigod, risen to godhood in round ${p.born}` : p.child ? `A godly child, born in round ${p.born}, still seeking a throne` : `Born a godly child in round ${p.born}, now a full god`}.`] : []),
      ...(p.risen ? [`- **Once:** ${p.risen}, a lesser power that rose to full godhood in round ${p.born}`] : []),
      ...(p.twin !== undefined ? [`- **Twin of:** ${godName(g, p.twin)}, since a schism in round ${p.born}`] : []),
      `- **Alignment:** ${p.alignment || 'unknown'}`,
      `- **Domain powers:** ${p.domains.map((d) => `${d}: ${DOMAIN_POWERS[d].passive}`).join(' ')}`,
      `- **Chosen people:** ${p.people?.name || p.followers || 'unknown'}${p.people?.race ? ` (${p.people.race})` : ''}${RACE_TRAITS[raceTrait(p.people?.race)] ? `. Racial trait: ${RACE_TRAITS[raceTrait(p.people.race)].name} (${RACE_TRAITS[raceTrait(p.people.race)].text})` : ''}${p.traits?.length ? `. Traits: ${p.traits.map((t) => `${PEOPLE_TRAITS[t].name} (${PEOPLE_TRAITS[t].text})`).join('; ')}` : ''}`,
      ...(p.parents || p.risen || p.twin !== undefined ? [] : [`- **Signature artifact:** ${p.artifact || `${p.godName}'s relic`}${RELIC_TYPES[p.artifactType] ? `, ${RELIC_TYPES[p.artifactType].name.toLowerCase()}` : ''}${ARTIFACT_EFFECTS[p.artifactEffect] ? ` (${ARTIFACT_EFFECTS[p.artifactEffect].name}: ${ARTIFACT_EFFECTS[p.artifactEffect].text})` : ''}`]),
      `- **Ambitions:** ${ambitions(g, p.id).map((a) => `${a.domain}, ${a.name} (${a.text.toLowerCase()}: ${a.steps.join(', ')}): ${a.reached} of ${a.steps.length} steps`).join('; ')}`,
      `- **Divine Power:** ${s.power} (${s.settlements} settlements, ${s.states} states, ${s.artifacts} artifacts, ${s.wonders} wonders, ${s.legends} legends, ${s.evils} evils fought down, ${s.thrones} thrones claimed, ${s.ambition} from Ambitions, ${s.trade + s.domain + s.faith + s.favor + s.children} from trade, domains, faith, favor and godly children)`);
    const card = g.stage === 'end' && tarot(g, p.id); // secret until the game ends
    if (card) L.push(`- **Tarot:** ${card.name} (${card.text}: ${card.now} of ${card.target}), ${card.done ? 'fulfilled' : 'not fulfilled'}`);
    if (p.lore) L.push('', p.lore);
    L.push('');
  }
  if (g.pantheons?.length) {
    L.push('## Pantheons', '');
    for (const x of g.pantheons) L.push(`- **${x.name}**, founded in round ${x.founded}${x.fallen === null ? '' : ` and fallen in round ${x.fallen}`}: ${x.members.map((m) => godName(g, m)).join(', ')}.`);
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
  for (const p of w.peoples) L.push(`- **${p.name}**: ${p.god === null ? 'belong to no god' : `made by ${godName(g, p.god)}`}, first seen at ${at(p.origin)}${p.round ? ` in round ${p.round}` : ' at the dawn of the world'}.${p.traits?.length ? ` Traits: ${p.traits.map((t) => ALL_TRAITS[t]?.name).join(', ')}.` : ''}`);
  L.push('');
  for (const s of g.states) L.push(`- **${s.name}** (state of the ${people(s.people)}): founded round ${s.founded} ${s.god === null ? 'as an independent state' : `under ${godName(g, s.god)}`}, capital at ${at(s.capital)}${s.fallen ? `; fell in round ${s.fallen}` : ''}.${provinces(s.id)}`);
  L.push('');

  const tree = familyTree(g);
  if (tree.length) {
    L.push('## Lineages', '');
    for (const t of tree) L.push(`### ${t.of}`, '', ...t.rows.map((r) => `${'  '.repeat(r.depth - 1)}- **${r.name}.** ${r.text}`), '');
  }

  L.push('## Places', '');
  for (const c of w.cells.filter((x) => x.settlement)) {
    const s = c.settlement;
    L.push(`- **${s.name}** ${at(c.i)}: ${place(c)}. ${s.capital ? 'A capital. ' : ''}${s.god === null ? 'Independent' : `Holds to ${godName(g, s.god)}`}; people: ${people(s.people)}; founded round ${s.founded}; ${s.fort} wall${s.fort === 1 ? "" : "s"} of fortification.${s.buildings?.length ? ` Its people built ${s.buildings.map((b) => `a ${BUILDINGS[b].name.toLowerCase()}`).join(' and ')}.` : ''}${s.cult ? ` A cult of ${s.cult.name} festers here.` : ''}`);
  }
  for (const c of w.cells.filter((x) => x.landmark)) L.push(`- **${c.landmark.name}** ${at(c.i)}: a landmark raised by ${godName(g, c.landmark.god)} in round ${c.landmark.round}.`);
  for (const c of w.cells.filter((x) => x.feature?.type === 'wonder' && !x.feature.hidden)) L.push(`- **The ${c.feature.name}** ${at(c.i)}: a wonder, found by ${godName(g, c.feature.foundBy)}. ${WONDER_TEXT[c.feature.name] || ''}`);
  for (const c of w.cells.filter((x) => x.feature?.type === 'power')) L.push(`- **${c.feature.name}** ${at(c.i)}: a ${LESSER_POWERS[c.feature.kind].name.toLowerCase()}, a lesser power${c.feature.patron !== null ? `, patron of ${godName(g, c.feature.patron)}` : ' with no patron'}. ${questText(g, c)}${LESSER_POWERS[c.feature.kind].boon}`);
  for (const c of w.cells.filter((x) => x.feature?.type === 'ruins')) L.push(`- **Ruins${c.feature.of ? ` of ${c.feature.of}` : ''}** ${at(c.i)}: ${place(c)}.`);
  for (const c of w.cells.filter((x) => x.feature?.type === 'springs')) L.push(`- **Hot springs** ${at(c.i)}: ${place(c)}.`);
  for (const c of w.cells.filter((x) => x.feature?.type === 'battlefield')) L.push(`- **The ${c.feature.name}** ${at(c.i)}: a battlefield from round ${c.feature.round}.`);
  L.push('');
  if (w.routes?.length) {
    L.push('## Roads and sea lanes', '');
    for (const r of w.routes) L.push(`- ${{ road: 'Road', trail: 'Trail', sea: 'Sea lane' }[r.kind]} from **${town(r.a)}** to **${town(r.b)}**, ${r.path.length - 1} hexes${r.cut ? ' (cut for now)' : ''}.`);
    L.push('');
  }

  L.push('## Artifacts and legends', '');
  for (const a of g.artifacts) L.push(`- **${a.name}**${RELIC_TYPES[a.type] ? ` (${RELIC_TYPES[a.type].name}${a.cursed ? ', cursed' : ''})` : ''}: ${a.origin}.${ARTIFACT_EFFECTS[a.effect] ? ` ${ARTIFACT_EFFECTS[a.effect].name}: ${ARTIFACT_EFFECTS[a.effect].text}` : ''} ${a.lost ? 'Lost when its home fell.' : a.hex === null ? 'Never brought into the world.' : `Now held by ${godName(g, a.god)} at ${at(a.hex)}.`}`);
  for (const l of g.legends) L.push(`- **${l.name}**, a ${l.kind} of ${godName(g, l.god)}'s people, rose${l.unbidden ? ' unbidden, with no god\'s word,' : ''} in round ${l.born} at ${at(l.hex)}${l.alive ? ' and still lives' : ' and is now a myth'}.`);
  L.push('');

  L.push('## Unfinished business (adventure hooks)', '');
  for (const c of w.cells.filter((x) => x.feature?.type === 'evil')) {
    const e = c.feature;
    L.push(`- **${e.name}** ${at(c.i)}: ${e.awake ? `awake, threat ${e.threat}` : e.sealed ? 'sealed again by the gods, for now' : 'still sealed and unknown to mortals'}.`);
  }
  for (const c of w.cells.filter((x) => x.settlement?.cult)) L.push(`- A cult of **${c.settlement.cult.name}** festers in ${c.settlement.name} ${at(c.i)}, a town of ${godName(g, c.settlement.god)}, and is close to rising.`);
  for (const c of w.cells.filter((x) => x.feature?.type === 'wonder' && x.feature.hidden)) L.push(`- **The ${c.feature.name}** lies undiscovered at ${at(c.i)}.`);
  for (const c of w.cells.filter((x) => x.feature?.type === 'ruins' && !x.feature.explored)) L.push(`- Unexplored ruins at ${at(c.i)}${c.feature.artifact ? ` hide ${c.feature.artifact}` : ''}.`);
  for (const c of w.cells.filter((x) => ['monster', 'rift'].includes(x.feature?.type))) L.push(`- A ${c.feature.name} at ${at(c.i)}.`);
  for (const c of w.cells.filter((x) => x.feature?.type === 'pretender')) L.push(`- **${c.feature.name}** ${at(c.i)}: a would-be god${c.feature.domain ? (c.feature.ascended ? ` that seized the throne of ${c.feature.domain}` : ` reaching for the throne of ${c.feature.domain}`) : ''}.`);
  for (const c of w.cells.filter((x) => x.feature?.type === 'throne')) L.push(`- The empty throne of **${c.feature.domain}** ${c.feature.hidden ? 'lies hidden' : 'stands unclaimed'} at ${at(c.i)}.`);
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
