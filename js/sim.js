// AI Player Mode: runs whole games with only AI gods and sums up what happened, to spot rules to tune. No DOM here.
import * as G from './game.js';
import * as AI from './ai.js';
import { ACTIONS } from './data.js';

const ENDLESS_CAP = 60; // an endless test game that nobody wins is stopped here

// Sets up an all-AI game up to round 1. The same seed always gives the same game, so a batch game can be replayed to watch it.
export function setupGame({ gods, rounds, seed }) {
  const g = G.newGame({ names: [], ais: gods, rounds, skipTimers: true, seed });
  g.watch = true;
  AI.setupAis(g);
  AI.skipAiDraft(g);
  const nature = G.mapPicker(g);
  G.chooseMap(g, nature ? AI.pickMap(g, nature) : g.mapSeeds[0]);
  AI.afterPhase(g);
  return g;
}

// Plays one game to the end. Returns the finished game and the orders the gods gave, by action.
export function runGame(opts) {
  const g = setupGame(opts);
  const orders = {};
  while (g.stage === 'play') {
    if (g.phase === 'execution') for (const o of Object.values(g.orders).flat()) orders[o.type] = (orders[o.type] || 0) + 1;
    if (!g.rounds && g.round >= ENDLESS_CAP && g.phase === 'results') { G.endAge(g); break; }
    AI.advance(g);
  }
  return { g, orders, seed: opts.seed };
}

// Log lines where an order or event did nothing, grouped so the same kind of dud is counted together.
export const DUDS = [
  ['An order found nothing to act on', /has nothing to act on|finds nothing to act on|finds nothing to fight|finds no one to win over|beasts find no lair/],
  ['An order lost a clash', /fails: lost the clash/],
  ['Settling failed: the hex was taken', /fails: the hex is taken/],
  ['An attack was repelled', /is repelled|thrown back/],
  ['Proclaim the law claimed no land', /claims 0 more hex/],
  ['Seek lore or Dawn found nothing', /nothing hidden remains|Nothing hidden lies there/],
  ['Bloom found no free land', /fill 0 hexes/],
  ['Corrupt failed', /tries to corrupt/],
  ['A theft was caught', /thieves are caught/],
  ['A bargain was refused', /refuses .*bargain/],
  ['An ascension rite found no throne', /finds no throne to climb/],
  ['A throne went to a god who already had 3 domains', /already holds \d+ domains/],
  ['A prophet\'s words were lost', /prophet's words are lost/],
  ['A civil war fizzled', /no state is large enough/],
  ['A godlike being found no place or throne', /finds no place to stand|every throne is taken/],
  ['A border clash ended in a draw', /neither side gives way/],
  ['Ruins held only dust', /hold only dust/],
];

// Log lines where peoples acted on their own, or gods answered them.
export const MORTAL = [
  ['Buildings raised by peoples', /raise a [\w ]+, with no god's word/], ['Buildings inspired by gods', /inspires the people of .* to raise/],
  ['Legends risen unbidden', /^Unbidden, a /], ['Cults formed', /a cult of .* takes root/], ['Cults that rose', /^The cult of .* rises in/],
  ['Cults stamped out', /stamps out the cult/], ['Cults called to rise by their god', /calls the faithful of/],
  ['Wars started by peoples, won', /^With no god's word, .* and take it/], ['Wars started by peoples, lost', /^With no god's word, .* are driven back/],
];

const count = (obj, k, n = 1) => { obj[k] = (obj[k] || 0) + n; };
const sorted = (obj) => Object.entries(obj).sort((a, b) => b[1] - a[1]);

// Totals across games: who wins, what gets used, and what fizzles.
export function summarize(runs) {
  const s = { games: runs.length, rounds: 0, paths: {}, domains: {}, actions: {}, events: {}, legends: {}, legendDeeds: {}, artifacts: {}, mortal: {},
    wonders: 0, evilsWoken: 0, evilsSealed: 0, thrones: {}, pretenders: { rose: 0, slain: 0, ascended: 0 }, duds: {}, games_: [] };
  for (const { g, orders, seed } of runs) {
    const sc = G.scores(g);
    s.rounds += g.round;
    count(s.paths, g.winner?.path || 'none');
    for (const p of g.players) for (const d of p.domains) {
      s.domains[d] ||= { played: 0, won: 0, power: 0 };
      s.domains[d].played++;
      s.domains[d].power += sc[p.id].power;
      if (g.winner?.id === p.id) s.domains[d].won++;
    }
    for (const [k, n] of Object.entries(orders)) count(s.actions, k, n);
    for (const l of g.legends) count(s.legends, l.kind);
    for (const a of g.artifacts) count(s.artifacts, a.effect || 'none');
    s.wonders += g.world.cells.filter((c) => c.feature?.foundBy !== undefined).length;
    s.evilsSealed += new Set(g.evilsDefeated.map((e) => `${e.name}:${e.round}`)).size;
    for (const e of g.log) {
      const t = e.text;
      if (t.startsWith('Event: ')) count(s.events, t.slice(7).replace(/ at \(.*$/, ''));
      if (/ WAKES at /.test(t)) s.evilsWoken++;
      for (const [label, re] of MORTAL) if (re.test(t)) count(s.mortal, label);
      if (/^The (hero|builder|prophet|archmage|tyrant) /.test(t) && !/dies|is lost/.test(t)) count(s.legendDeeds, t.match(/^The (\w+)/)[1]);
      if (/^Hubris!/.test(t)) count(s.legendDeeds, 'tyrant rebelled');
      const th = t.match(/claims the empty throne of (\w+) (at|through|by)/);
      if (th) count(s.thrones, { at: 'found on the map', through: 'ascension rite', by: 'slaying a would-be god' }[th[2]]);
      if (/reaches for the empty throne/.test(t)) s.pretenders.rose++;
      if (/the would-be god!/.test(t)) s.pretenders.slain++;
      if (/ascends and seizes the throne/.test(t)) s.pretenders.ascended++;
      for (const [label, re] of DUDS) if (re.test(t)) count(s.duds, label);
    }
    const w = g.winner && g.players[g.winner.id];
    s.games_.push({ seed, rounds: g.round, winner: w ? w.godName : 'nobody', domains: w ? w.domains : [], power: w ? sc[w.id].power : 0, path: g.winner?.path || '' });
  }
  return s;
}

// The summary as Markdown, for the download button.
export function summaryMarkdown(s, opts) {
  const pct = (a, b) => (b ? `${Math.round((100 * a) / b)}%` : '–');
  const L = [`# Godstein AI test run`, '', `${s.games} games · ${opts.gods} AI gods · ${opts.rounds || 'endless'} rounds · seed ${opts.seed}`, '',
    `Average length: ${(s.rounds / s.games).toFixed(1)} rounds. Win paths: ${sorted(s.paths).map(([k, n]) => `${k} ${n}`).join(', ')}.`, '',
    '## Domains', '', '| Domain | Games held | Wins | Win rate | Avg power |', '| --- | --- | --- | --- | --- |',
    ...Object.entries(s.domains).sort((a, b) => b[1].won / b[1].played - a[1].won / a[1].played).map(([d, x]) => `| ${d} | ${x.played} | ${x.won} | ${pct(x.won, x.played)} | ${(x.power / x.played).toFixed(1)} |`), '',
    '## Orders given', '', ...sorted(s.actions).map(([k, n]) => `- ${ACTIONS[k]?.name || k}: ${n}`), '',
    '## Events', '', ...sorted(s.events).map(([k, n]) => `- ${k}: ${n}`), '',
    '## Legends, artifacts, wonders, evils and thrones', '',
    `- Legends raised: ${sorted(s.legends).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}. Legend deeds: ${sorted(s.legendDeeds).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}.`,
    `- Artifact effects: ${sorted(s.artifacts).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}.`,
    `- Wonders found: ${s.wonders}. Evils woken: ${s.evilsWoken}, sealed again: ${s.evilsSealed}.`,
    `- Peoples on their own: ${MORTAL.map(([k]) => `${k.toLowerCase()} ${s.mortal[k] || 0}`).join(', ')}.`,
    `- Thrones claimed: ${sorted(s.thrones).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}. Would-be gods: ${s.pretenders.rose} rose, ${s.pretenders.slain} slain, ${s.pretenders.ascended} ascended.`, '',
    '## Orders and events that did nothing', '', ...sorted(s.duds).map(([k, n]) => `- ${k}: ${n}`), '',
    '## Games', '', '| Seed | Rounds | Winner | Domains | Power | Path |', '| --- | --- | --- | --- | --- | --- |',
    ...s.games_.map((x) => `| ${x.seed} | ${x.rounds} | ${x.winner} | ${x.domains.join(', ')} | ${x.power} | ${x.path} |`), ''];
  return L.join('\n');
}
