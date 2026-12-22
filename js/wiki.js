// The in-game wiki: every rule a player can look up, built from the rules tables so it changes when they do.
import { DOMAINS, DOMAIN_INFO, DOMAIN_POWERS, UNCLAIMED_EFFECTS, NATURAL_DOMAINS, PEOPLE_TRAITS, PEOPLE_TRAIT_COUNT, RACES, ARTIFACT_EFFECTS, ANCIENT_ARTIFACTS, PANTHEON, QUEST, QUESTS, VICTORIES, MORTAL_DEEDS, MORTAL_MOVES, PRAYER, PRAYERS, LESSER_POWERS, POWER_FAVOR, POWER_DEMANDS, RELIC_TYPES, CURSE_TEXT, CURSE_CHANCE,
  ANCIENT_EVILS, AMBITIONS, AMBITION_POWER, TAROT, ACTIONS, MAX_DOMAINS, HIDDEN_THRONES, LEGEND_KINDS, LEGEND_ROUNDS, EVENTS, EVENT_DECKS, WONDERS, WONDER_TEXT, WONDER_LORE, BIOMES, RELIEF,
  BUILDINGS, MAX_BUILDINGS, CULT_ROUNDS, RACE_TRAITS, ALL_TRAITS, DEEDS, DEVOTION, SCHISM, LINEAGE, LINEAGE_TRAITS, POWER_WILL, POWER_GOALS } from './data.js';
import { MAX_ACTIONS, MAX_HEXES, YEARS_PER_ROUND, ENDLESS_TARGET, LEGEND_TEXT, POWER, ART_FULL, HOLY_REACH, CUTS } from './game.js';
import { swatch, FEATURE, FEATURE_NOTE } from './map.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const list = (xs) => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`;
const tag = (d) => (d ? ` <span class="tag">${esc(d)}</span>` : '');
const feat = (type) => swatch('feature', { type });
// One entry: { title, body (HTML), tag?, svg? }. Text from the tables is escaped here.
const entry = (title, body, o = {}) => ({ title, body, ...o });
const p = (t) => `<p>${esc(t)}</p>`;
const dl = (rows) => `<dl>${rows.filter(Boolean).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>`;
const byDomain = (table, d) => Object.values(table).filter((x) => x.domain === d);
const actionLine = (a) => `<strong>${esc(a.name)}.</strong> ${esc(a.help)}`;
const eras = (k) => Object.keys(EVENT_DECKS).filter((e) => EVENT_DECKS[e].includes(k));

// How a round runs. The phase order matches the play screen's tracker.
const ROUND = [
  ['Event', 'From round 2, an event from the era\'s deck strikes a hex (ringed in red on the map).'],
  ['Diplomacy', 'Gods talk, trade promises and swear pacts. Promises aren\'t binding unless a domain says so.'],
  ['Planning', `Each god secretly orders up to ${MAX_ACTIONS} actions in up to ${MAX_HEXES} hexes. Some actions cost more than 1.`],
  ['Execution', 'All orders resolve at once. A hex that two gods targeted is a clash, settled by a roll-off or by agreement.'],
  ['Results', `Read what happened. Each round is ${YEARS_PER_ROUND} years of history.`],
];

// A world's family tree (from familyTree in game.js) as nested lists.
export const lineageHtml = (tree) => tree.map((t) => {
  let html = `<h4>${esc(t.of)}</h4>`, depth = 0;
  for (const r of t.rows) {
    html += r.depth > depth ? '<ul class="lineage">' : `</li>${'</ul></li>'.repeat(depth - r.depth)}`;
    html += `<li><strong>${esc(r.name)}.</strong> ${esc(r.text)}`;
    depth = r.depth;
  }
  return `${html}${'</li></ul>'.repeat(depth)}`;
}).join('');

// tree: the family tree of the world being played, if any.
export function wikiSections(tree = []) {
  const actions = Object.values(ACTIONS);
  return [
    { id: 'guide', title: 'How to play', entries: [
      entry('A round', `<ol>${ROUND.map(([k, v]) => `<li><strong>${k}.</strong> ${esc(v)}</li>`).join('')}</ol>`),
      entry('Domains and thrones', p(`Each god holds 2 domains from the draft and may claim more empty thrones, up to ${MAX_DOMAINS} in all. Every domain no god holds is unclaimed, and its absence changes the world.`)),
      entry('Tarot of the AI gods', p('Each AI god is dealt one Tarot card in secret: a second ambition that steers its orders and scores no Divine Power. The cards are shown when the game ends. Long games ask for half as many again, except pacts, thrones and Devotion.')
        + dl(Object.values(TAROT).map((t) => [t.name, `${esc(t.text)}: ${t.target}.`]))),
    ] },
    { id: 'win', title: 'Win conditions', entries: [
      entry('Claims', p('Every early win works the same way. A god that meets its condition at the end of a round claims it, and every god is told. If the god still meets it at the end of the next round, it wins. That gives the table one round to stop it, and every AI god turns on a claimant.')),
      ...['hegemony', 'concord', 'faith', 'wonders', 'apotheosis', 'dominion'].map((k) => entry(VICTORIES[k].name, p(`${VICTORIES[k].text} An early win, by Claim. Suits ${VICTORIES[k].suits}.`))),
      entry('Most Divine Power', p('When the last round ends, the god with the most Divine Power wins. A tie goes to the god with more settlements, then more thrones, then more Ambition steps; if all are equal, the gods share the age.')),
      entry('Endless age', p(`With no round limit, the age runs until a god wins early, claims ${ENDLESS_TARGET} Divine Power and still has it a round later, or the table ends it after any round (the most Divine Power wins).`)),
      entry('Long games', p('In games of 15 rounds or more, and in an endless age, every Ambition has a 4th and 5th step, at 1.5 and 2 times its 3rd.')),
      entry('Earning Divine Power', `<ul>${[
        `${POWER.settlement} for each settlement`,
        `${POWER.state} for each state`,
        `${POWER.artifact} for each artifact, and 1 for each past the first ${ART_FULL}`,
        `${POWER.landmark} for each landmark`,
        `${POWER.wonder} for each wonder you hold (a settlement on it or next to it)`,
        `${POWER.legend} for each legend you raised (${POWER.deadLegend} for a dead one while Grave is unclaimed)`,
        `${POWER.evil} for each ancient evil you helped defeat`,
        `1 for every ${POWER.faithPer} hexes where your peoples live, and 1 for each temple in your settlements`,
        `${AMBITION_POWER} for each Ambition step reached`,
        `${PANTHEON.child} for each godly child you are a parent of, ${PANTHEON.grown} once it is a full god, and ${PANTHEON.grown} for a demigod of yours that has risen, plus ${PANTHEON.kin} more for each of these after your first`,
        '1 for each state you share with another god',
        'Plus trade from pacts and markets, and the bonuses domains, traits and artifacts give',
      ].map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`),
    ] },
    { id: 'actions', title: 'Actions', entries: actions.map((a) => entry(a.name, p(a.help), { tag: a.domain })) },
    { id: 'domains', title: 'Domains', entries: DOMAINS.map((d) => {
      const pw = DOMAIN_POWERS[d], am = AMBITIONS[d];
      return entry(d, `<p class="dline">${esc(DOMAIN_INFO[d][1])}</p>${dl([
        ['Passive', esc(pw.passive)],
        ['Action', actionLine(ACTIONS[pw.action])],
        ['When unclaimed', esc(UNCLAIMED_EFFECTS[d])],
        ['Ambition', `<strong>${esc(am.name)}.</strong> ${esc(am.text)}: ${am.steps.join(', then ')}. Each step is worth ${AMBITION_POWER} Divine Power.`],
        byDomain(PEOPLE_TRAITS, d).length && ['People traits', byDomain(PEOPLE_TRAITS, d).map((t) => `<strong>${esc(t.name)}.</strong> ${esc(t.text)}`).join('<br>')],
        byDomain(ARTIFACT_EFFECTS, d).length && ['Artifact effects', byDomain(ARTIFACT_EFFECTS, d).map((t) => `<strong>${esc(t.name)}.</strong> ${esc(t.text)}`).join('<br>')],
        NATURAL_DOMAINS.includes(d) && ['World', 'A natural domain: when a god holds it, it shapes the generated world.'],
      ])}`, { sigil: DOMAIN_INFO[d][0] });
    }) },
    { id: 'peoples', title: 'Races and traits', entries: [
      entry('Races', p(`A chosen people is one of: ${list(RACES)}. Its race brings one trait of its own, and it takes ${PEOPLE_TRAIT_COUNT} more: shared ones, or ones from your domains.`)),
      entry('Several peoples', p('Every people with a town of yours lends you its race\'s trait, for as long as it has one. A people you spawn founds its first town by the end of the next round, unless it stands on a mountain. Two peoples of one race lend the trait only once.')),
      ...Object.values(RACE_TRAITS).filter((t) => !t.old).map((t) => entry(t.name, p(t.text), { tag: t.race })),
      ...Object.values(PEOPLE_TRAITS).map((t) => entry(t.name, p(t.text), { tag: t.domain })),
    ] },
    { id: 'lineages', title: 'Lineages', entries: [
      ...(tree.length ? [entry('The peoples of this world', lineageHtml(tree))] : []),
      entry('How lineages form', p(`Every people starts as a base race. When a state splits in a schism or a civil war and a people has towns on both sides, it divides: the first split of a race makes two lineages, and the second makes a third. A race never has more than ${LINEAGE.max} in the whole world, so later splits make no new ones. A lineage keeps its race's trait and adds one small trait of its own.`)),
      entry('What peoples split over', p('Belief: two views of one of their god\'s domains, such as Lightning Elves and Cloud Elves under a Tempest god. Domain: each side puts another of the god\'s domains first. Land: each side is named for the land it lives on. When a state you rule starts to quarrel, you choose the cause while you plan, and the name, trait and belief of your side. It costs no action. A twin god names its own side. AI gods split by domain if their domains are rivals, by land if the sides live on different land, and by belief otherwise.')),
      ...Object.values(LINEAGE_TRAITS).map((t) => entry(t.name, p(t.text), { tag: 'Lineage' })),
    ] },
    { id: 'artifacts', title: 'Artifacts', entries: [
      entry('Ancient artifacts', p(`Lost in ruins, waiting to be found: ${list(ANCIENT_ARTIFACTS)}.`), { svg: feat('ruins') }),
      ...Object.values(ARTIFACT_EFFECTS).map((t) => entry(t.name, p(t.text), { tag: t.domain })),
    ] },
    { id: 'relics', title: 'Relic types', entries: [
      entry('Relic types', p('Every artifact also has a type, besides its effect: you pick it, or its name gives it away ("the Drowned Bell" is an instrument). A type works only for the god holding it.')),
      ...Object.values(RELIC_TYPES).map((t) => entry(t.name, p(`${t.text} Names like: ${t.nouns.slice(0, 4).join(', ')}.`))),
      entry('Cursed relics', p(`About 1 ancient relic in ${CURSE_CHANCE} is cursed. ${CURSE_TEXT}`)),
    ] },
    { id: 'powers', title: 'Lesser powers', entries: [
      entry('Lesser powers', p(`Neutral beings on the map, 1 for every 2 gods. Any god with a settlement within 3 hexes can court one (1 action, +1 favour, up to ${POWER_FAVOR.max}). The god with the most favour, ${POWER_FAVOR.patron} or more, is its patron: ${POWER_FAVOR.power} Divine Power and the power's boon every round. A rival takes it over only by outbidding the patron.`), { svg: feat('power') }),
      entry('Demands', p(`Each round a power asks for one thing, shown on its hover card. A court that meets the demand is worth ${POWER_FAVOR.demand} favour instead of 1.`)),
      ...Object.values(POWER_DEMANDS).map((d) => entry(d.name, p(d.text))),
      entry('Wrath', p(`A power nobody courts for ${POWER_FAVOR.neglect} rounds turns wrathful: it batters settlements within 2 hexes about every other round until a god courts it. In the late era a wrathful power may reach for an empty throne like a would-be god.`)),
      entry('Slaying a power', p(`Any god may attack a lesser power (defense d6 + ${POWER_FAVOR.defense}; gods attacking it together add up). Each slayer gains ${POWER_FAVOR.slay} Divine Power and the hardest striker takes its heart as a relic, but every other god with favour loses 1 Devotion, and powers of the same kind drop the slayers' favour to 0.`)),
      entry('Demigods', p(`Gods can raise demigods of their own (see Raise a demigod). The middle-era event A Demigod Is Born also adds a demigod hero to the map. A legend that lives out a full span may also ascend as a demigod instead of dying (on a ${POWER_FAVOR.ascend} on a d12), with its god as patron. That counts toward the Apotheosis victory.`)),
      entry('The Lesser powers bot (trial)', p(`Only in games started with it. One AI plays every lesser power but the demigods: each picks a goal and makes one free move toward it at the end of each round, and rethinks after ${POWER_WILL.rethink} rounds. Point at a power on the map to see its goal and its might.`) + dl(Object.values(POWER_GOALS).map((x) => [x.name, esc(x.text)]))),
      entry('Powers that would be gods', p(`Only with the Lesser powers bot. A power with ${POWER_WILL.need} might stands at the edge of godhood. If it still has that much a round later, it takes an empty throne and becomes a full AI god with no pacts. A demigod child gives it ${POWER_WILL.child} might when born and ${POWER_WILL.risen} more when it becomes a god. The gods can hold it down: an attack that fails to slay it still costs it ${POWER_WILL.strike} might, and a court by its patron costs it ${POWER_WILL.bind}. AI gods start to do so at ${POWER_WILL.need - POWER_WILL.fear} might. A wrathful power doesn't reach for a throne in these games.`)),
      ...Object.values(LESSER_POWERS).map((k) => entry(k.name, p(`${k.boon} Found at: ${k.site.toLowerCase()}. Suits ${k.domains.join(', ')}.`))),
    ] },
    { id: 'pantheons', title: 'Pantheons, children and demigods', entries: [
      entry('Pantheons', p(`When ${PANTHEON.min} or more gods agree in diplomacy, they can found a pantheon. Every member holds a pact with every other, and a town within 2 hexes of a fellow member's town gets +1 defense. A pantheon holds at most half the gods (but always ${PANTHEON.min}), not counting children. In solo games you call the gods you hold pacts with, or ask to join a pantheon one of them is in; each answers with the pact roll, +2 for the pact you share.`)),
      entry('Betraying a pantheon', p(`A god that attacks a fellow member breaks the pact and is cast out. With fewer than ${PANTHEON.min} gods left, the pantheon falls apart.`)),
      entry('Godly children', p(`${ACTIONS.beget.help} The child plays its own turns with ${PANTHEON.actions} actions a round and shares its pantheon's pacts. It can't win on its own while it is a child, but shares its pantheon's Dominion.`)),
      entry('Seeking a throne', p(`For each godly child, an empty throne hides somewhere in the world. The child senses a hidden throne within ${PANTHEON.sense} hexes of its towns, 1 hex further each round it lives, and becomes a full god, with ${MAX_ACTIONS} actions and every way to win, when it claims one. Any other god that finds the throne first can take it.`)),
      entry('Demigod quests', p(`A demigod with a patron walks up to ${QUEST.walk} hexes a round to the site of its quest and faces a trial: ${QUEST.need} or more on a d6, +${QUEST.aid} in a round its patron courts it, +${QUEST.blood} if a lesser power is its other parent. Failing ${QUEST.lives} times kills it. Success raises it to godhood: a full AI god with a free throne's domain (or a hidden throne's, if no other is free), in its patron's pantheon if there is one. A rival that wins more of its favour becomes its patron, and gains its loyalty.`)
        + dl(Object.values(QUESTS).map((q) => [q.name, esc(`${q.text[0].toUpperCase()}${q.text.slice(1)}.${q.trial ? ` ${q.trial}` : ''}`)]))),
    ] },
    { id: 'legends', title: 'Legends', entries: [
      entry('Raising a legend', p(`${ACTIONS.legend.help} A legend lives ${LEGEND_ROUNDS} rounds.`)),
      ...LEGEND_KINDS.map((k) => entry(cap(k), p(LEGEND_TEXT[k]))),
    ] },
    { id: 'mortals', title: 'Peoples on their own', entries: [
      entry('Mortal agency', p('At the end of every round, with no god\'s order, peoples may raise up to two buildings, a legend may rise unbidden from one, a cult may take root, and a warlike people may march on its neighbours, up to twice. Each god\'s peoples also do deeds of their own (below), and may found a hamlet right next to their towns, which a god can\'t. It all goes into the chronicle.')),
      ...Object.values(BUILDINGS).map((b) => entry(b.name, p(`${b.text} Favoured by ${list(b.domains)}. A settlement holds ${MAX_BUILDINGS} buildings at most, a capital ${MAX_BUILDINGS + 1}.`), { svg: swatch('building', { type: Object.keys(BUILDINGS).find((k) => BUILDINGS[k] === b) }) })),
      entry('Unbidden legends', p(`Buildings sometimes raise a legend on their own: schools give archmagi, temples prophets, castles builders, war camps heroes or tyrants, libraries sages, market halls merchant princes, harbors explorers and barrows heroes. A god has one unbidden legend at a time.`)),
      entry('Cultures', p('Each people has a homeland, where it first lived. Every settlement spreads its people into a free neighbouring hex, and they favour good land: grassland and savanna most, then forest, with rivers and shores drawing them further. Mountains, hills, desert, tundra and swamp hold them back. A dotted line on the map marks where one people\'s land meets another\'s.'), { svg: swatch('folk') }),
      entry('Faiths', p(`Each god's faith spreads one hex a round from its holy sites: temples (reach ${HOLY_REACH.temple}), held wonders and patron powers (${HOLY_REACH.wonder}), and capitals and landmarks (${HOLY_REACH.capital}). Each hex crossed spends 1 reach, 1 more for hills or harsh land (desert, tundra, swamp, jungle, wastes, volcanic land), 2 more for mountains, and half a point less along a river; water stops it. Where faiths meet, the stronger holds the hex. A faith fades from land no holy site reaches. A dashed line in the god's colour marks its edge.`), { svg: swatch('faith', { color: '#56B4E9' }) }),
      entry('Cults', p(`A town that another god's faith has spread to, or near a living prophet of another god or an awakened evil, may take up a cult. Unless its god answers it, after ${CULT_ROUNDS} rounds it rises: the town turns to the god it worships, or breaks away and feeds the evil. Your own temples keep cults out within 2 hexes.`), { svg: swatch('cult', { color: '#56B4E9' }) }),
      entry('Prayers', p(`At the end of every round, each god's peoples pray for one thing that fits what is happening to them. Answer it with your orders next round for +${PRAYER.power} Divine Power and +${PRAYER.devotion} Devotion; ignore it and lose ${-PRAYER.ignored} Devotion. The planning screen shows the prayer and marks the order that answers it.`)),
      ...Object.values(PRAYERS).map((r) => entry(`Prayer: ${r.name}`, p(`When: ${r.when}. Answered by: ${r.answer}.`))),
      entry('Devotion', p(`Each god's Devotion runs from 0 to ${DEVOTION.max} and starts at ${DEVOTION.start}. Temples, landmarks, living prophets, festivals, saints, sealed evils and answered prayers raise it; lost or razed towns, ignored prayers, broken pacts and risen cults lower it. At ${DEVOTION.fervent} or more (Fervent), its peoples do ${MORTAL_MOVES} more deeds a round and rarely make trouble. At ${DEVOTION.restless} or less (Restless), trouble is far likelier and rebellions can break out. At 0, its least-defended town (not a capital) forsakes it, and Devotion steadies at ${DEVOTION.apostasyReset}.`)),
      entry('Mortal deeds', p(`Every round, each god's peoples do ${MORTAL_MOVES} deeds of their own, plus ${MORTAL_MOVES} for every ${MORTAL_DEEDS.per} settlements (up to ${MORTAL_MOVES * MORTAL_DEEDS.max}), and ${MORTAL_MOVES} more when Fervent. Each is picked by weight from what their god\'s domains and their traits lean toward, and only where it can happen.`)),
      ...Object.values(DEEDS).map((d) => entry(d.name, p(`${d.text}${d.bad ? ' A trouble.' : ''}${d.domains.length ? ` ${d.only ? 'Only for' : 'Likelier for'} ${list(d.domains)}${d.only && d.traits.length ? `, or peoples with ${list(d.traits.map((t) => ALL_TRAITS[t]?.name || t))}` : ''}.` : ''}`))),
      entry('Wars peoples start', p('War camps, War or Chaos gods, Warlike or Berserker peoples and fresh grudges make a people likelier to attack the weakest town within 2 hexes. They never march on a god their god holds a pact with, and Peace gods\' peoples never start wars.')),
    ] },
    { id: 'events', title: 'Events', entries: Object.entries(EVENTS).map(([k, e]) => entry(e.name, p(e.text) + `<p class="hint">${eras(k).length ? `${list(eras(k).map(cap))} era${eras(k).length > 1 ? 's' : ''}` : 'Only when a domain is unclaimed'}</p>`)) },
    { id: 'evils', title: 'Evils and dangers', entries: [
      entry('Ancient evils', p(`${FEATURE_NOTE.evil}. The sealed evils are ${list(ANCIENT_EVILS)}. Gods who attack the same awakened evil fight it together, and even a failed strike wounds it.`), { svg: feat('evil') }),
      ...['monster', 'rift', 'volcano', 'chasm'].map((t) => entry(FEATURE[t][2], p(FEATURE_NOTE[t]), { svg: feat(t) })),
    ] },
    { id: 'thrones', title: 'Thrones', entries: [
      entry('Hidden thrones', p(`When the world is made, ${Math.round(HIDDEN_THRONES * 100)}% of the empty thrones are hidden on the map, picked at random. The rest have no place on it: they go to Ascension rites, would-be gods, godly children and demigods.`)),
      entry(FEATURE.throne[2], p(`${FEATURE_NOTE.throne}. A god holds at most ${MAX_DOMAINS} domains; a throne past that gives 1 Divine Power and vanishes, hidden somewhere else on the map to be found again.`), { svg: feat('throne') }),
      entry(ACTIONS.claim.name, p(ACTIONS.claim.help)),
      entry(ACTIONS.ascend.name, p(ACTIONS.ascend.help)),
      entry(FEATURE.pretender[2], p(FEATURE_NOTE.pretender), { svg: feat('pretender') }),
    ] },
    { id: 'wonders', title: 'Wonders', entries: [
      entry('Finding wonders', p(FEATURE_NOTE.wonder), { svg: feat('wonder') }),
      ...WONDERS.map((w) => entry(w, p(`${WONDER_TEXT[w]}${WONDER_LORE[w] ? ` Inspired by ${WONDER_LORE[w]}.` : ''}`))),
    ] },
    { id: 'terrain', title: 'Terrain', entries: [
      ...Object.values(BIOMES).map((b) => entry(b.name, p(`${b.note || (b.water ? 'Water: no settlements.' : '')}${b.defense ? ` Defense +${b.defense}.` : ''}`), { svg: swatch('biome', { color: b.color }) })),
      ...Object.entries(RELIEF).map(([k, r]) => entry(r.name, p(r.defense ? `Defense +${r.defense}.` : 'No extra defense.'), { svg: k === 'lowland' ? '' : swatch(k) })),
      ...['ruins', 'reef', 'springs', 'battlefield'].map((t) => entry(FEATURE[t][2], p(FEATURE_NOTE[t]), { svg: feat(t) })),
      entry('Roads, trails and sea lanes', p(`After every event and every round, each town links to its 2 nearest towns by land: a road between towns of one god, a trail between towns of different gods or of none. Each port links to its 2 nearest ports by sea lane. A monster lair, a planar rift, a would-be god or an awakened evil on the way cuts a route until it is gone. ${list(Object.keys(CUTS).filter((k) => CUTS[k] === 'land').map((k) => EVENTS[k].name))} cut roads and trails within 2 hexes, and ${list(Object.keys(CUTS).filter((k) => CUTS[k] === 'sea').map((k) => EVENTS[k].name))} cut sea lanes, for that round and the next. ${EVENTS.gates.name} opens every cut route at once.`), { svg: swatch('route', { type: 'road' }) }),
      entry('Shared states', p('For 1 action, a town in no state joins a state of a pact partner within 3 hexes. It leaves if the pact ends. The state still belongs to the god who rules it. A guest town can still be united into a state of your own.')),
      entry('Schisms', p(`A state with ${SCHISM.size} or more of its god's towns, or ${SCHISM.mixed} or more when 2 of them belong to another people than its capital's, may start to quarrel over its god: more often with several peoples or low Devotion, and half as often at ${DEVOTION.fervent} Devotion or more. The towns that would leave are those of the other people, or the half farthest from the capital. A temple in one of them prevents or ends the quarrel; with none, the state splits ${SCHISM.rounds} rounds later. The part that leaves follows a twin: an AI god with the same first two domains but a will of its own, bound to the first by a pact. A god has one twin at most, and a twin has none; after that, both states keep the same god. The god you play keeps the part with the capital.`)),
      entry('Provinces', p('Every town in a state holds a province of the state\'s land, named for the town and the lay of the land. Each hex joins the town that is easiest to reach, and rivers and ridges are hard to cross, so province borders tend to follow them.'), { svg: swatch('province') }),
    ] },
  ];
}

// The wiki's whole body: a table of contents, then one section per topic. Search filters the <article>s.
export function wikiHtml(sections = wikiSections()) {
  return `<nav aria-label="Wiki contents"><ul class="wikitoc">${sections.map((s) => `<li><a href="#wiki-${s.id}">${esc(s.title)}</a></li>`).join('')}</ul></nav>
    <div class="wikibody">${sections.map((s) => `<section id="wiki-${s.id}" aria-labelledby="wiki-${s.id}-h"><h2 id="wiki-${s.id}-h">${esc(s.title)}</h2>
      ${s.entries.map((e) => `<article class="wikientry"><h3>${e.svg ? `<span class="sw" aria-hidden="true">${e.svg}</span> ` : ''}${e.sigil ? `<span class="sigil" aria-hidden="true">${e.sigil}</span> ` : ''}${esc(e.title)}${tag(e.tag)}</h3>${e.body}</article>`).join('')}
    </section>`).join('')}</div>`;
}

// ---------- Keywords: game terms in the UI explain themselves on hover, from the wiki entry of the same name. ----------

// Titles too common or too vague to mark wherever they appear in prose.
const KEYWORD_SKIP = new Set(['A round', 'Claims', 'Lowland', 'Hills', 'Mountains', 'Attack', 'Peace', 'Order', 'Light', 'Time', 'Death', 'Life', 'War', 'Festival', 'Feud', 'Bandits']);
const plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
const clip = (t, n = 280) => (t.length > n ? `${t.slice(0, t.lastIndexOf(' ', n))}…` : t);
let kwCache = null;

// term -> { title, text }. Built once from the wiki: the rules tables never change during a game.
export function keywords() {
  if (kwCache) return kwCache;
  const map = new Map();
  for (const s of wikiSections()) for (const e of s.entries) {
    if (e.title.length < 4 || KEYWORD_SKIP.has(e.title) || map.has(e.title)) continue;
    const text = clip(plain(e.body));
    if (text) map.set(e.title, { title: e.title, text });
  }
  const terms = [...map.keys()].sort((a, b) => b.length - a.length).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  kwCache = { map, re: new RegExp(`(?<![\\w'’-])(${terms.join('|')})(?![\\w’-])`, 'g') };
  return kwCache;
}

// Splits plain text into strings and { kw } parts for each game term in it. Terms inside a name in `names`
// (a god called "the Sundered Crown") stay plain text.
export function keywordParts(text, names = []) {
  const { re } = keywords();
  const shield = names.flatMap((n) => [...text.matchAll(new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'))].map((m) => [m.index, m.index + n.length]));
  const parts = [];
  let at = 0;
  for (const m of text.matchAll(re)) {
    if (shield.some(([x, y]) => m.index < y && m.index + m[1].length > x)) continue;
    if (m.index > at) parts.push(text.slice(at, m.index));
    parts.push({ kw: m[1] });
    at = m.index + m[1].length;
  }
  if (at < text.length) parts.push(text.slice(at));
  return parts;
}
