// AI Player Mode: runs whole games with only AI gods and sums up what happened, to spot rules to tune. No DOM here.
import * as G from './game.js';
import * as AI from './ai.js';
import { ACTIONS, RACE_TRAITS, raceTrait } from './data.js';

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

// Watchdog limits. A round takes about 4 steps (event, diplomacy, planning, execution, results), so 40 steps
// without a new round means the game is going in circles. Wall time is a backstop for a game that is only crawling.
export const STALL_STEPS = 40;
export const MAX_MS = 120000;

// Starts a game to be played a step at a time with stepGame, so a page can show progress between steps.
export function startGame(opts) {
  const t0 = performance.now();
  const g = setupGame(opts);
  return { g, orders: {}, seed: opts.seed, ms: performance.now() - t0, steps: 0, roundAt: 0, stuck: null };
}

// Where a game is, in one line: round, phase, and the god planning if any.
export const where = (g) => `round ${g.round}, ${g.phase}${g.phase === 'planning' && g.players[g.planIndex] ? ` (${g.players[g.planIndex].godName})` : ''}`;

// Plays one phase. Returns true while the game goes on. The watchdog stops a game that stalls or runs too long and
// keeps its seed, where it was and its last log lines in run.stuck, so it can be replayed with Watch.
export function stepGame(run) {
  const { g } = run, t0 = performance.now();
  if (g.phase === 'execution') for (const o of Object.values(g.orders).flat()) run.orders[o.type] = (run.orders[o.type] || 0) + 1;
  const round = g.round;
  if (!g.rounds && g.round >= ENDLESS_CAP && g.phase === 'results') G.endAge(g);
  else AI.advance(g);
  run.ms += performance.now() - t0;
  run.steps++;
  if (g.round !== round) run.roundAt = run.steps;
  if (g.stage !== 'play') return false;
  const why = run.steps - run.roundAt > STALL_STEPS ? `no new round in ${STALL_STEPS} steps` : run.ms > MAX_MS ? `ran over ${secs(MAX_MS)}` : '';
  if (why) run.stuck = { why, where: where(g), last: g.log.slice(-12).map((e) => e.text) };
  return !why;
}

// Plays one game to the end. Returns the finished game and the orders the gods gave, by action.
export function runGame(opts) {
  const run = startGame(opts);
  while (stepGame(run));
  return run;
}

// Log lines where an order or event did nothing, grouped so the same kind of dud is counted together.
export const DUDS = [
  ['An order found nothing to act on', /has nothing to act on|finds nothing to act on|finds nothing to fight|finds no one to win over|beasts find no lair/],
  ['An order lost a clash', /fails: lost the clash/],
  ['Settling failed: the hex was taken', /fails: the hex is taken/], ['Settling failed: another rose too close', /fails: another settlement rose too close/],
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
  ['Legends risen unbidden', /^Unbidden, an? /], ['Cults formed', /a cult of .* takes root/], ['Cults that rose', /^The cult of .* rises in/],
  ['Cults stamped out', /stamps out the cult/], ['Cults called to rise by their god', /calls the faithful of/],
  ['Wars started by peoples, won', /^With no god's word, .* and take it/], ['Wars started by peoples, lost', /^With no god's word, .* are driven back/],
  ['Deeds: raise walls', /raise new walls for/], ['Deeds: migration', /settle down and build|sets out and founds the hamlet/], ['Deeds: baby boom', /^A baby boom/],
  ['Deeds: pilgrimage', /^Pilgrims of/], ['Deeds: expedition', /^Explorers set out/], ['Deeds: festival', /holds a great festival/], ['Deeds: saint', /^A saint of/], ['Deeds: tithes', /pay tithes to/], ['Deeds: spoils', /bring home spoils/],
  ['Deeds: intermarriage', /people wed the people of/], ['Deeds: caravan', /^Caravans of/], ['Deeds: petition', /petitions to join/],
  ['Deeds: schism', /^A schism splits/], ['Deeds: feud', /^A feud breaks out/], ['Deeds: bandits', /^Bandits raid/], ['Deeds: rebellion', /^Rebellion!|^Unrest in/], ['Apostasy', /^Apostasy!/],
  ['Pantheons founded', / found a pantheon: /], ['Gods who joined a pantheon later', / joins? the .*\.$/], ['Gods cast out of a pantheon', /is cast out of/], ['Godly children born', /^A godly child is born to/], ['Godly children who became full gods', /^A child no longer/], ['Demigods raised by gods', /have a child: the demigod/], ['Demigods who fell', /fails its trial again and falls/], ['Demigods risen to godhood', /rises to godhood/],
  ['State quarrels over a god', /quarrel over the true will/], ['State quarrels healed', /are reconciled, and the state/], ['Schisms that made a twin god', /^Schism! .* another god/], ['Schisms under one god', /^Schism! .* under the same god/],
  ['Peoples that split in two', /are one people no longer/], ['Lineages that split off later', /^A new lineage parts from/], ['Towns that joined a partner\'s state', /two gods now share it/], ['Spawned peoples that built a town', /^The .* settle down and build/],
  ['Lesser powers: rounds of worship', / draws worshippers of its own /], ['Lesser powers: children offered to gods', / a child \(favour 1\)/], ['Lesser powers: powers that warded themselves', / wards itself against the gods/], ['Lesser powers: powers held back by their patron', / in its service \(might/], ['Lesser powers: powers weakened by a strike', / its might wanes /], ['Lesser powers: powers at the edge of godhood', / stands at the edge of godhood/], ['Lesser powers: powers risen to full godhood', / is a lesser power no longer/],
  ['Prayers answered', /answers its peoples' prayer/], ['Powers courted', /courts .* \(favour/], ['New patrons', /as its patron/], ['Powers wrathful', /turns wrathful/], ['Powers slain', /takes the Heart of/], ['Demigods', /ascends as a demigod|comes of age at/], ['Prayers ignored', /prayed for .* and heard nothing/],
];

const won = (g, pid) => !!g.winner && (g.winner.ids || [g.winner.id]).includes(pid);
const count = (obj, k, n = 1) => { obj[k] = (obj[k] || 0) + n; };
const sorted = (obj) => Object.entries(obj).sort((a, b) => b[1] - a[1]);

// Totals across games: who wins, what gets used, and what fizzles.
export function summarize(runs) {
  const s = { games: runs.length, rounds: 0, paths: {}, domains: {}, actions: {}, events: {}, legends: {}, legendDeeds: {}, artifacts: {}, mortal: {}, races: {}, lineages: { total: 0, games: 0, ways: {} }, ms: 0,
    wonders: 0, evilsWoken: 0, evilsSealed: 0, thrones: {}, pretenders: { rose: 0, slain: 0, ascended: 0 }, duds: {}, games_: [], stuck: [] };
  for (const { g, orders, seed, ms = 0, stuck } of runs) {
    if (stuck) s.stuck.push({ seed, ...stuck });
    const sc = G.scores(g);
    s.rounds += g.round;
    s.ms += ms;
    const seen = new Set();
    for (const p of g.players) {
      const race = p.people?.race || 'unknown', t = raceTrait(race);
      const r = (s.races[race] ||= { trait: t ? RACE_TRAITS[t].name : '', played: 0, won: 0, power: 0, fired: 0, firedGames: 0 });
      r.played++;
      r.power += sc[p.id].power;
      if (won(g, p.id)) r.won++;
      if (t && !seen.has(race)) { seen.add(race); r.fired += g.fired?.[t] || 0; if (g.fired?.[t]) r.firedGames++; }
    }
    count(s.paths, g.winner?.path || 'none');
    for (const p of g.players) for (const d of p.domains) {
      s.domains[d] ||= { played: 0, won: 0, power: 0 };
      s.domains[d].played++;
      s.domains[d].power += sc[p.id].power;
      if (won(g, p.id)) s.domains[d].won++;
    }
    if (g.splits?.length) s.lineages.games++;
    for (const x of g.splits || []) {
      const n = x.stay ? 2 : 1, way = (s.lineages.ways[`${x.how}:${x.cause}`] ||= { made: 0, rounds: [] }); // a race's first split names both sides, a later one only those who leave
      s.lineages.total += n;
      way.made += n;
      way.rounds.push(x.round);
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
    s.games_.push({ seed, rounds: g.round, ms, winner: stuck ? 'stopped' : g.winner?.ids ? g.pantheons.find((x) => x.members.includes(g.winner.id)).name : w ? w.godName : 'nobody', domains: w ? w.domains : [], power: w ? sc[w.id].power : 0, path: g.winner?.path || '', stuck: stuck?.why || '' });
  }
  return s;
}

// Run time as people read it: 0.42 s, 12.3 s, 2 min 5 s.
export const secs = (ms) => (ms < 60000 ? `${(ms / 1000).toFixed(ms < 10000 ? 2 : 1)} s` : `${Math.floor(ms / 60000)} min ${Math.round((ms % 60000) / 1000)} s`);
export const raceRows = (s) => Object.entries(s.races).sort((a, b) => b[1].won / b[1].played - a[1].won / a[1].played);
// Every way a lineage can come about: what split the state, then what its people parted over. Ways that never came up stay in, with 0.
const SPLIT_HOW = { twin: 'Schism that made a twin god', schism: 'Schism under one god', civilwar: 'Civil War event' };
const SPLIT_CAUSE = { belief: 'Belief', domain: 'Which domain comes first', land: 'Land' };
export const lineageRows = (s) => Object.entries(SPLIT_HOW).flatMap(([h, how]) => Object.entries(SPLIT_CAUSE).map(([c, cause]) => {
  const { made, rounds } = s.lineages.ways[`${h}:${c}`] || { made: 0, rounds: [] };
  return { how, cause, splits: rounds.length, made, avg: rounds.length ? (rounds.reduce((x, y) => x + y, 0) / rounds.length).toFixed(1) : '–', range: [...new Set(rounds.length ? [Math.min(...rounds), Math.max(...rounds)] : ['–'])].join(' to ') };
}));
export const lineageText = ({ lineages: l, games }) => `${l.total} lineages in ${l.games} of ${games} games.`;
export const LINEAGE_HINT = "A race's first split makes 2 lineages, a later one makes 1.";
// Bound by belief only adds to the score, so it is never counted as firing.
export const firedText = (x) => (x.trait === RACE_TRAITS.devoted.name ? 'score bonus' : x.trait ? String(x.fired) : '–');

// The summary as Markdown, for the download button.
export function summaryMarkdown(s, opts) {
  const pct = (a, b) => (b ? `${Math.round((100 * a) / b)}%` : '–');
  const L = [`# Godstein AI test run`, '', `${s.games} games · ${opts.gods} AI gods · ${opts.rounds || 'endless'} rounds · seed ${opts.seed}`, '',
    `Average length: ${(s.rounds / s.games).toFixed(1)} rounds. Run time: ${secs(s.ms)} in all, ${secs(s.ms / s.games)} a game. Win paths: ${sorted(s.paths).map(([k, n]) => `${k} ${n}`).join(', ')}.`, '',
    '## Domains', '', '| Domain | Games held | Wins | Win rate | Avg power |', '| --- | --- | --- | --- | --- |',
    ...Object.entries(s.domains).sort((a, b) => b[1].won / b[1].played - a[1].won / a[1].played).map(([d, x]) => `| ${d} | ${x.played} | ${x.won} | ${pct(x.won, x.played)} | ${(x.power / x.played).toFixed(1)} |`), '',
    '## Races', '', 'Fired: how many times the race trait changed an outcome, and in how many games.', '',
    '| Race | Trait | Gods | Wins | Win rate | Avg power | Fired | Games it fired |', '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...raceRows(s).map(([r, x]) => `| ${r} | ${x.trait || '–'} | ${x.played} | ${x.won} | ${pct(x.won, x.played)} | ${(x.power / x.played).toFixed(1)} | ${firedText(x)} | ${x.firedGames} |`), '',
    '## Lineages', '', lineageText(s), '', LINEAGE_HINT, '', '| What split the state | Parted over | Splits | Lineages | Average round | Rounds |', '| --- | --- | --- | --- | --- | --- |',
    ...lineageRows(s).map((x) => `| ${x.how} | ${x.cause} | ${x.splits} | ${x.made} | ${x.avg} | ${x.range} |`), '',
    '## Orders given', '', ...sorted(s.actions).map(([k, n]) => `- ${ACTIONS[k]?.name || k}: ${n}`), '',
    '## Events', '', ...sorted(s.events).map(([k, n]) => `- ${k}: ${n}`), '',
    '## Legends, artifacts, wonders, evils and thrones', '',
    `- Legends raised: ${sorted(s.legends).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}. Legend deeds: ${sorted(s.legendDeeds).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}.`,
    `- Artifact effects: ${sorted(s.artifacts).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}.`,
    `- Wonders found: ${s.wonders}. Evils woken: ${s.evilsWoken}, sealed again: ${s.evilsSealed}.`,
    `- Peoples on their own: ${MORTAL.map(([k]) => `${k.toLowerCase()} ${s.mortal[k] || 0}`).join(', ')}.`,
    `- Thrones claimed: ${sorted(s.thrones).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}. Would-be gods: ${s.pretenders.rose} rose, ${s.pretenders.slain} slain, ${s.pretenders.ascended} ascended.`, '',
    '## Orders and events that did nothing', '', ...sorted(s.duds).map(([k, n]) => `- ${k}: ${n}`), '',
    ...(s.stuck.length ? ['## Stopped by the watchdog', '', 'Replay one with its seed (Watch in the report) to see where it goes wrong.', '',
      ...s.stuck.flatMap((x) => [`### Seed ${x.seed}: ${x.why}, at ${x.where}`, '', ...x.last.map((t) => `- ${t}`), '']), ''] : []),
    '## Games', '', '| Seed | Rounds | Run time | Winner | Domains | Power | Path |', '| --- | --- | --- | --- | --- | --- | --- |',
    ...s.games_.map((x) => `| ${x.seed} | ${x.rounds} | ${secs(x.ms)} | ${x.winner} | ${x.domains.join(', ')} | ${x.power} | ${x.path} |`), ''];
  return L.join('\n');
}
