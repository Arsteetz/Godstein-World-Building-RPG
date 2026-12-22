// The web player UI: lobby, domain draft, map vote, round loop and export. Hot-seat: one device is passed around.
import * as G from './game.js';
import * as AI from './ai.js';
import { PANTHEON, RELIC_TYPES, VICTORIES, PRAYER, PRAYERS, BUILDINGS, DEVOTION, AMBITIONS, AMBITION_POWER, ALIGNMENTS, ACTIONS, BIOMES, RELIEF, UNCLAIMED_EFFECTS, LEGEND_KINDS, DOMAIN_INFO, DOMAIN_POWERS, PEOPLE_TRAITS, PEOPLE_TRAIT_COUNT,
  ARTIFACT_EFFECTS, RACES, choicesFor, RACE_TRAITS, ALL_TRAITS, SCHISM, LINEAGE, LINEAGE_TRAITS, raceTrait, NATURAL_DOMAINS } from './data.js';
import { renderMap, describeHex, hexFacts, MAP_KEY, willText } from './map.js';
import { hexLabel, generateWorld } from './world.js';
import { toMarkdown, download } from './export.js';
import { godTree, godTreeText, peopleTree } from './tree.js';
import { randomSeed } from './rng.js';
import * as SIM from './sim.js';
import * as WT from './worldtest.js';
import { guideStep, startGuide, suggestHex, locked, LOCKED } from './guide.js';
import { wikiHtml, wikiSections, lineageHtml, keywords, keywordParts } from './wiki.js';

const KEY = 'godstein-save-v1';
const app = document.getElementById('app');
const live = document.getElementById('live');
let g = null;
const ui = { selected: null, cursor: null, curtain: true, timer: null, zoom: 200, previews: {}, msg: '', dip: '', confirmNew: false };

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const god = (id) => esc(G.godName(g, id));
const chip = (p) => `<span class="chip" style="--c:${p.color}">${esc(p.letter)}</span>`;

function save() {
  try { if (g && !g.watch) localStorage.setItem(KEY, JSON.stringify(g)); } catch (e) { ui.msg = 'Could not autosave (browser storage full or blocked). Use "Save game file" to keep your game.'; }
}

function loadSaved() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}

const validSave = (x) => x && x.version === 1 && Array.isArray(x.players) && typeof x.stage === 'string';

const say = (t) => { live.textContent = t; };
const TITLES = { draft: 'Domain draft', swap: 'Swap a domain', sheet: 'God sheet', maps: 'Choose a world', play: 'Age of Gods', end: 'The Age of Gods is over' };

function render() {
  const was = document.activeElement?.id;
  if (!g) (ui.sim ? renderSim : ui.worldTest ? renderWorldTest : renderLobby)();
  else ({ draft: renderDraft, swap: renderSwap, sheet: renderSheet, maps: renderMaps, play: renderPlay, end: renderEnd })[g.stage]();
  addGuide();
  document.title = g ? `${TITLES[g.stage]}${g.round && g.stage === 'play' ? `, round ${g.round}` : ''} · Godstein` : 'Godstein';
  // innerHTML drops focus to <body>: put it back on the same control, or on the new screen's heading so it is announced.
  if (!document.activeElement || document.activeElement === document.body) {
    const el = (was && document.getElementById(was)) || app.querySelector('#phase h2') || app.querySelector('h1, h2');
    if (el) { if (!el.matches('button, input, select, textarea, a[href], [tabindex]')) el.tabIndex = -1; el.focus(); }
  }
  markKeywords(app);
  save();
}

// ---------- Game Guide: one step at a time, on top of whatever screen is open ----------

function addGuide() {
  const me = g?.phase === 'planning' ? g.planIndex : g?.players.find((p) => !p.ai)?.id;
  const step = g ? guideStep(g, me, ui.selected) : null;
  // A solo game skips the pass-the-device screen by calling render() inside render(): the inner call already added the card.
  if (!step || app.querySelector('.guide')) return;
  const html = ui.guideHidden ? '<p class="guide hidden"><button id="guideshow" class="ghost">Show guide</button></p>'
    : `<section class="card tight guide" aria-labelledby="guidehead"><h2 id="guidehead" tabindex="-1">Guide</h2><p>${esc(step.text)}</p>
      <p class="row">${step.suggest ? '<button id="guidepick" class="primary">Pick a hex for me</button>' : ''}${step.fill ? '<button id="guidefill" class="primary">Fill this in for me</button>' : ''}${step.tip ? '<button id="guideok">Got it</button>' : ''}
      <button id="guidehide" class="ghost">Hide guide</button><button id="guideskip" class="ghost">Skip the guide</button></p></section>`;
  const at = app.querySelector('.roundbar');
  if (at) at.insertAdjacentHTML('afterend', html);
  else if (app.querySelector('.side')) app.querySelector('.side').insertAdjacentHTML('afterbegin', html);
  else app.querySelector('h1')?.insertAdjacentHTML('afterend', html);
  if (!ui.guideHidden && step.target) for (const el of app.querySelectorAll(step.target)) el.classList.add('guide-target');
  if (!ui.guideHidden && ui.guideSaid !== step.text) { ui.guideSaid = step.text; say(`Guide: ${step.text}`); }
  const on = (id, f) => document.getElementById(id)?.addEventListener('click', f);
  on('guideshow', () => { ui.guideHidden = false; ui.guideSaid = null; render(); document.getElementById('guidehead')?.focus(); });
  on('guidehide', () => { ui.guideHidden = true; render(); document.getElementById('guideshow').focus(); });
  on('guideskip', () => { g.guide = null; render(); });
  on('guideok', () => { g.guide.seen.push(step.id); render(); });
  on('guidepick', () => {
    const hex = suggestHex(g, me);
    if (hex === null) return say('The Guide found no good hex. Click any land hex.');
    ui.selected = ui.cursor = hex; ui.action = 'settle'; render(); centerOn(hex);
    say(`The Guide picked ${hexLabel(g.world, hex)}.`);
  });
  on('guidefill', () => {
    const f = document.getElementById('sheet'), set = (n, v) => { if (!f.elements[n].value.trim()) f.elements[n].value = v; };
    set('godName', 'Aurel the Dawnbringer'); set('pname', 'the Aurelians');
    const traits = [...f.querySelectorAll('input[name=trait]')];
    traits.forEach((t, k) => { t.checked = k < PEOPLE_TRAIT_COUNT; });
    say('Filled in. Change anything you like, then press Done.');
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.getElementById('guidehide') && !document.querySelector('dialog[open]')) document.getElementById('guidehide').click();
});

// ---------- Keywords: game terms explain themselves on hover or focus; a click opens the wiki at them. ----------

const NO_KW = 'a, button, summary, select, option, input, textarea, label, svg, script, style, .kw, .map, .hextip, dialog, #mapkey';
function markKeywords(root) {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue.trim().length > 3 && !n.parentElement.closest(NO_KW) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
  const nodes = [];
  const names = (g?.players || []).map((p) => p.godName).filter(Boolean);
  while (walk.nextNode()) nodes.push(walk.currentNode);
  for (const n of nodes) {
    const parts = keywordParts(n.nodeValue, names);
    if (parts.length === 1 && typeof parts[0] === 'string') continue;
    const frag = document.createDocumentFragment();
    for (const x of parts) {
      if (typeof x === 'string') { frag.append(x); continue; }
      const k = document.createElement('span');
      k.className = 'kw'; k.tabIndex = 0; k.dataset.kw = x.kw; k.setAttribute('aria-describedby', 'kwtip'); k.textContent = x.kw;
      frag.append(k);
    }
    n.replaceWith(frag);
  }
}

function bindKeywords() {
  const tip = document.createElement('div');
  tip.id = 'kwtip'; tip.className = 'kwtip card tight'; tip.setAttribute('role', 'tooltip'); tip.hidden = true;
  document.body.append(tip);
  const show = (el) => {
    const k = keywords().map.get(el.dataset.kw);
    if (!k) return;
    tip.innerHTML = `<strong>${esc(k.title)}</strong><br>${esc(k.text)} <span class="hint">Click for the wiki.</span>`;
    tip.hidden = false;
    const r = el.getBoundingClientRect();
    const below = r.bottom + 8 + tip.offsetHeight <= window.innerHeight;
    tip.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - tip.offsetWidth - 8))}px`;
    tip.style.top = `${below ? r.bottom + 6 : Math.max(8, r.top - 6 - tip.offsetHeight)}px`;
  };
  const hide = () => { tip.hidden = true; };
  // Any pointer move off a term hides the tip, even when a re-render removed the term under it.
  for (const ev of ['mouseover', 'focusin']) document.addEventListener(ev, (e) => { const el = e.target.closest?.('.kw'); if (el) show(el); else if (ev === 'mouseover') hide(); });
  for (const ev of ['mouseout', 'focusout']) document.addEventListener(ev, (e) => { if (e.target.closest?.('.kw')) hide(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  const open = (el) => { hide(); const q = document.getElementById('wikiq'); document.getElementById('wikiopen').click(); q.value = el.dataset.kw; q.dispatchEvent(new Event('input')); };
  document.addEventListener('click', (e) => { const el = e.target.closest?.('.kw'); if (el) open(el); });
  document.addEventListener('keydown', (e) => { const el = e.target.closest?.('.kw'); if (el && e.key === 'Enter') open(el); });
}

// ---------- Lobby ----------

function renderLobby() {
  const saved = loadSaved();
  const n = +(app.dataset.players || 4);
  const mode = app.dataset.mode || 'solo';
  const solo = mode === 'solo';
  const aiOnly = mode === 'ai';
  const frozen = Array.isArray(lastSim()?.last) ? lastSim() : null;
  const ais = +(app.dataset.ais || 3);
  app.innerHTML = `
  <section class="card narrow">
    <h1>Godstein</h1>
    <p class="lead">You are gods. Shape a hex world over centuries of history, then take home a setting for your next campaign.</p>
    ${frozen ? `<div class="card" role="alert"><p><strong>The last AI test run stopped responding</strong> in game ${frozen.game} (seed <code>${esc(frozen.seed)}</code>), at ${esc(frozen.where)}. Its last log lines:</p>
      <ul>${frozen.last.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><p class="row"><button id="frozenwatch">Watch that game</button><button id="frozenok" class="ghost">Dismiss</button></p></div>` : ''}
    ${validSave(saved) ? `<p><button id="resume" class="primary">Resume saved game${saved.round ? ` (round ${saved.round})` : ''}</button></p>` : ''}
    ${aiOnly ? '' : '<p class="loadrow"><button id="guided" type="button">First game? Play with the Guide</button><br><span class="hint">You against 3 AI gods for 8 rounds, one step at a time.</span></p>'}
    <form id="lobby">
      <h2>New game</h2>
      <label>Mode <select id="mode"><option value="solo" ${solo ? 'selected' : ''}>Solo: you against AI gods</option><option value="group" ${mode === 'group' ? 'selected' : ''}>Group: pass one device around</option><option value="ai" ${aiOnly ? 'selected' : ''}>AI Player Mode: run test games</option></select></label>
      ${aiOnly ? `<p class="hint">Only AI gods play. Run many games at once, then see who wins, what gets used and what does nothing, so you can spot rules to change. Run just 1 game to watch it play out live on the map.</p>
        <div class="row"><label>AI gods <select name="gods">${[3, 4, 5, 6, 7, 8, 9, 10].map((k) => `<option ${k === 4 ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
        <label>Games <input name="games" type="number" min="1" max="500" value="20" required></label>
        <label>Rounds (0 = endless) <input name="rounds" type="number" min="0" max="60" value="0" required></label></div>
        <label>Seed (optional: the same seed replays the same games) <input name="seed" maxlength="40" autocomplete="off"></label>
        <button class="primary">Run the games</button>`
      : solo ? `<div class="row"><label>Your name <input name="p0" required maxlength="24" value="${esc(app.dataset.p0 || '')}" autocomplete="off"></label>
        <label>AI gods <select id="ais">${[2, 3, 4, 5, 6, 7, 8, 9].map((k) => `<option ${k === ais ? 'selected' : ''}>${k}</option>`).join('')}</select></label></div>
        <p class="hint">Each AI god draws its domains in secret and plays a strategy set by them. The game settles every roll and clash for you.</p>`
      : `<label>Players <select id="count">${[3, 4, 5, 6, 7, 8, 9, 10].map((k) => `<option ${k === n ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
      <fieldset class="names"><legend>Player names</legend>
        ${[...Array(n)].map((_, k) => `<label>Player ${k + 1} <input name="p${k}" required maxlength="24" value="${esc(app.dataset[`p${k}`] || '')}" autocomplete="off"></label>`).join('')}
      </fieldset>`}
      ${aiOnly ? '' : `<div class="row">
        <label>Rounds <select name="rounds"><option value="0">Endless (no limit)</option>${[8, 9, 10].map((k) => `<option>${k}</option>`).join('')}</select></label>
        ${solo ? '' : `<label>Diplomacy (min) <input name="dip" type="number" min="1" max="30" value="5"></label>
        <label>Planning (min) <input name="plan" type="number" min="1" max="30" value="3"></label>`}
      </div>
      ${solo ? '' : '<label class="check"><input type="checkbox" name="skip"> Skip timers (for quick testing)</label>'}
      ${solo ? '' : '<p class="hint">Hot-seat: pass one device around the table. Each player\'s cards and orders stay hidden behind a "pass the device" screen.</p>'}
      <button class="primary">Start the domain draft</button>`}
    </form>
    ${aiOnly ? `<form id="worldform">
      <h2>Test the world generator</h2>
      <p class="hint">Makes many worlds without playing them, then measures their biomes: how much land each covers, whether they lie in stripes, and which ones clash side by side. After changing the generator, run the same seed again to compare.</p>
      <div class="row"><label>Worlds <input name="worlds" type="number" min="1" max="500" value="100" required></label>
      <label>Gods (sets map size) <select name="gods">${[3, 4, 5, 6, 7, 8, 9, 10].map((k) => `<option ${k === 4 ? 'selected' : ''}>${k}</option>`).join('')}</select></label></div>
      <fieldset><legend>Natural domains held (they push the terrain)</legend><div class="row">${NATURAL_DOMAINS.map((d) => `<label class="check"><input type="checkbox" name="held" value="${d}"> ${d}</label>`).join('')}</div></fieldset>
      <label>Seed (optional: the same seed makes the same worlds) <input name="seed" maxlength="40" autocomplete="off"></label>
      <button class="primary">Test the worlds</button>
    </form>` : ''}
    <p class="loadrow"><label class="filebtn">Load a saved game file <input type="file" id="loadfile" class="sr-only" accept=".json,application/json"></label></p>
    ${ui.msg ? `<p class="error" role="alert">${esc(ui.msg)}</p>` : ''}
  </section>`;
  const keep = (key) => (e) => {
    for (const inp of app.querySelectorAll('input[name^=p]')) app.dataset[inp.name] = inp.value;
    app.dataset[key] = e.target.value;
    render();
  };
  document.getElementById('mode').onchange = keep('mode');
  document.getElementById('guided')?.addEventListener('click', () => {
    const name = app.querySelector('input[name=p0]')?.value.trim() || 'You';
    g = startGuide(G.newGame({ names: [name], ais: 3, rounds: 8, skipTimers: true, seed: randomSeed() }));
    AI.setupAis(g); ui.curtain = true; ui.msg = ''; ui.guideHidden = false;
    render();
  });
  for (const [id, key] of [['count', 'players'], ['ais', 'ais']]) { const el = document.getElementById(id); if (el) el.onchange = keep(key); }
  document.getElementById('frozenok')?.addEventListener('click', () => { markSim(null); render(); });
  document.getElementById('frozenwatch')?.addEventListener('click', () => { markSim(null); g = SIM.setupGame({ ...frozen.opts, seed: frozen.seed }); ui.selected = ui.cursor = null; render(); });
  document.getElementById('resume')?.addEventListener('click', () => { g = G.migrate(saved); ui.curtain = true; render(); });
  document.getElementById('loadfile').onchange = async (e) => {
    try {
      const data = JSON.parse(await e.target.files[0].text());
      if (!validSave(data)) throw new Error();
      g = G.migrate(data); ui.msg = ''; render();
    } catch { ui.msg = 'That file is not a Godstein save.'; render(); }
  };
  document.getElementById('worldform')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    runWorldTest({ worlds: +f.get('worlds'), gods: +f.get('gods'), held: f.getAll('held'), seed: f.get('seed').trim() || randomSeed() });
  });
  document.getElementById('lobby').onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    if (aiOnly) return runSims({ gods: +f.get('gods'), games: +f.get('games'), rounds: +f.get('rounds'), seed: f.get('seed').trim() || randomSeed() });
    const names = [...Array(solo ? 1 : n)].map((_, k) => f.get(`p${k}`).trim());
    g = G.newGame({ names, ais: solo ? ais : 0, rounds: +f.get('rounds'), diplomacyMin: +f.get('dip') || 5, planningMin: +f.get('plan') || 3, skipTimers: solo || !!f.get('skip'), seed: randomSeed() });
    if (solo) AI.setupAis(g);
    ui.curtain = true; ui.msg = '';
    render();
  };
}

// ---------- AI Player Mode ----------

// Where the running batch is, kept in browser storage at every step: if the tab freezes inside one step, the start
// screen can still say which game, round and phase it froze in, and replay it.
const SIM_KEY = 'godstein-ai-run';
const lastSim = () => { try { return JSON.parse(localStorage.getItem(SIM_KEY)); } catch { return null; } };
const markSim = (v) => { try { v ? localStorage.setItem(SIM_KEY, JSON.stringify(v)) : localStorage.removeItem(SIM_KEY); } catch { /* storage blocked: no breadcrumb */ } };

// Runs the batch a phase at a time, yielding to the page every ~50 ms so it can show live progress.
function runSims(opts) {
  if (opts.games === 1) return watchGame(opts, `${opts.seed}-1`, true); // one game: play it live on the map
  ui.sim = { opts, runs: [], summary: null, run: null };
  const step = () => {
    const sim = ui.sim;
    if (!sim || sim.opts !== opts) return markSim(null);
    const t0 = performance.now();
    while (performance.now() - t0 < 50 && sim.runs.length < opts.games) {
      sim.run ||= SIM.startGame({ ...opts, seed: `${opts.seed}-${sim.runs.length + 1}` });
      const { g: sg } = sim.run;
      markSim({ opts, game: sim.runs.length + 1, seed: sim.run.seed, where: SIM.where(sg), last: sg.log.slice(-5).map((e) => e.text) });
      if (!SIM.stepGame(sim.run)) { sim.runs.push(sim.run); sim.run = null; }
    }
    if (sim.runs.length < opts.games) { renderSim(); setTimeout(step, 0); return; }
    markSim(null);
    sim.summary = SIM.summarize(sim.runs);
    render();
    say(`Finished ${opts.games} games${sim.summary.stuck.length ? `, ${sim.summary.stuck.length} stopped by the watchdog` : ''}.`);
  };
  render();
  setTimeout(step, 0);
}

function renderSim() {
  const { opts, runs, summary: s } = ui.sim;
  if (!s) {
    app.innerHTML = `<section class="card narrow"><h1 class="screen">Running AI games</h1>
      <p role="status">Game ${runs.length + 1} of ${opts.games}…</p><progress max="${opts.games}" value="${runs.length}"></progress>
      ${ui.sim.run ? `<p>Seed <code>${esc(ui.sim.run.seed)}</code> · ${esc(SIM.where(ui.sim.run.g))} · ${SIM.secs(ui.sim.run.ms)} so far</p>
      <p class="hint">${esc(ui.sim.run.g.log.at(-1)?.text || '')}</p>` : ''}
      ${runs.some((r) => r.stuck) ? `<p class="hint">${runs.filter((r) => r.stuck).length} game(s) stopped by the watchdog so far.</p>` : ''}
      <p class="hint">A game that goes in circles or runs over ${SIM.secs(SIM.MAX_MS)} is stopped and listed in the report.</p></section>`;
    return;
  }
  const pct = (a, b) => (b ? `${Math.round((100 * a) / b)}%` : '–');
  const list = (obj, name = (k) => k) => Object.entries(obj).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<li>${esc(name(k))}: <strong>${n}</strong></li>`).join('') || '<li class="hint">None</li>';
  const doms = Object.entries(s.domains).sort((a, b) => b[1].won / b[1].played - a[1].won / a[1].played);
  app.innerHTML = `<section class="card simrep">
    <h1 class="screen">AI test run: ${s.games} game${s.games > 1 ? 's' : ''}</h1>
    <p>${opts.gods} AI gods · ${opts.rounds ? `${opts.rounds} rounds` : 'endless'} · seed <code>${esc(opts.seed)}</code> · average length ${(s.rounds / s.games).toFixed(1)} rounds · run time ${SIM.secs(s.ms)} (${SIM.secs(s.ms / s.games)} a game) · wins by ${Object.entries(s.paths).map(([k, n]) => `${esc(k)} ${n}`).join(', ')}</p>
    <p class="row"><button id="simsum" class="primary">Download summary (Markdown)</button><button id="simagain">Run again with a new seed</button><button id="simback" class="ghost">Back to the start screen</button></p>
    <div class="simgrid">
      <section><h2>Domains</h2><p class="hint">With ${opts.gods} gods, a domain that does nothing special would win about ${pct(1, opts.gods)} of the games it is in.</p>
        <table class="scores"><thead><tr><th scope="col">Domain</th><th scope="col">Held</th><th scope="col">Won</th><th scope="col">Win rate</th><th scope="col">Avg power</th></tr></thead><tbody>
        ${doms.map(([d, x]) => `<tr><th scope="row">${esc(d)}</th><td>${x.played}</td><td>${x.won}</td><td>${pct(x.won, x.played)}</td><td>${(x.power / x.played).toFixed(1)}</td></tr>`).join('')}</tbody></table></section>
      <section><h2>Races</h2><p class="hint">Fired: how many times the race's trait changed an outcome (in how many games).</p>
        <table class="scores"><thead><tr><th scope="col">Race</th><th scope="col">Gods</th><th scope="col">Won</th><th scope="col">Win rate</th><th scope="col">Avg power</th><th scope="col">Fired</th></tr></thead><tbody>
        ${SIM.raceRows(s).map(([r, x]) => `<tr><th scope="row">${esc(r)}${x.trait ? `<br><span class="hint">${esc(x.trait)}</span>` : ''}</th><td>${x.played}</td><td>${x.won}</td><td>${pct(x.won, x.played)}</td><td>${(x.power / x.played).toFixed(1)}</td><td>${esc(SIM.firedText(x))}${x.trait && x.firedGames ? ` (${x.firedGames})` : ''}</td></tr>`).join('')}</tbody></table></section>
      <section><h2>Lineages</h2><p>${esc(SIM.lineageText(s))}</p><p class="hint">${SIM.LINEAGE_HINT}</p>
        <table class="scores"><thead><tr><th scope="col">Split by</th><th scope="col">Splits</th><th scope="col">Lineages</th><th scope="col">Avg round</th><th scope="col">Rounds</th></tr></thead><tbody>
        ${SIM.lineageRows(s).map((x) => `<tr><th scope="row">${esc(x.how)}<br><span class="hint">${esc(x.cause)}</span></th><td>${x.splits}</td><td>${x.made}</td><td>${x.avg}</td><td>${x.range}</td></tr>`).join('')}</tbody></table></section>
      <section><h2>Did nothing</h2><p class="hint">Orders and events that had no effect, across all games.</p><ul>${list(s.duds)}</ul></section>
      <section><h2>Orders given</h2><ul>${list(s.actions, (k) => ACTIONS[k]?.name || k)}</ul></section>
      <section><h2>Events</h2><ul>${list(s.events)}</ul></section>
      <section><h2>Legends, artifacts and more</h2><ul>
        <li>Legends raised: ${Object.entries(s.legends).map(([k, n]) => `${esc(k)} ${n}`).join(', ') || 'none'}</li>
        <li>Legend deeds: ${Object.entries(s.legendDeeds).map(([k, n]) => `${esc(k)} ${n}`).join(', ') || 'none'}</li>
        <li>Artifact effects: ${Object.entries(s.artifacts).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${esc(ARTIFACT_EFFECTS[k]?.name || k)} ${n}`).join(', ') || 'none'}</li>
        <li>Wonders found: ${s.wonders}</li><li>Evils woken: ${s.evilsWoken}, sealed again: ${s.evilsSealed}</li>
        <li>Thrones claimed: ${Object.entries(s.thrones).map(([k, n]) => `${esc(k)} ${n}`).join(', ') || 'none'}</li>
        <li>Peoples on their own: ${SIM.MORTAL.map(([k]) => `${esc(k.toLowerCase())} ${s.mortal[k] || 0}`).join(', ')}</li>
        <li>Would-be gods: ${s.pretenders.rose} rose, ${s.pretenders.slain} slain, ${s.pretenders.ascended} ascended</li></ul></section>
    </div>
    ${s.stuck.length ? `<section class="card"><h2>Stopped by the watchdog</h2><p class="hint">These games went in circles or ran too long. Watch replays one from its seed; Log downloads its full log.</p>
      ${s.stuck.map((x) => `<h3>Seed <code>${esc(x.seed)}</code>: ${esc(x.why)}, at ${esc(x.where)}</h3><ul>${x.last.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`).join('')}</section>` : ''}
    <h2>Games</h2><p class="hint">Watch a game to step through it round by round, phase by phase. It replays the same game from its seed.</p>
    <table class="scores"><thead><tr><th scope="col">Seed</th><th scope="col">Rounds</th><th scope="col">Run time</th><th scope="col">Winner</th><th scope="col">Domains</th><th scope="col">Power</th><th scope="col">Path</th><th scope="col">Open</th></tr></thead><tbody>
    ${s.games_.map((x, k) => `<tr><td><code>${esc(x.seed)}</code></td><td>${x.rounds}</td><td>${SIM.secs(x.ms)}</td><th scope="row">${esc(x.winner)}</th><td>${x.domains.map(esc).join(', ')}</td><td>${x.power}</td><td>${esc(x.path)}</td>
      <td><button data-watch="${k}">Watch</button> <button data-log="${k}">Log</button></td></tr>`).join('')}</tbody></table></section>`;
  document.getElementById('simsum').onclick = () => download(`godstein-ai-run-${opts.seed}.md`, SIM.summaryMarkdown(s, opts), 'text/markdown');
  document.getElementById('simagain').onclick = () => runSims({ ...opts, seed: randomSeed() });
  document.getElementById('simback').onclick = () => { ui.sim = null; app.dataset.mode = 'ai'; render(); };
  for (const b of app.querySelectorAll('[data-log]')) b.onclick = () => { const run = runs[+b.dataset.log]; download(`godstein-${run.seed}.md`, toMarkdown(run.g), 'text/markdown'); };
  for (const b of app.querySelectorAll('[data-watch]')) b.onclick = () => watchGame(opts, runs[+b.dataset.watch].seed, false);
}

// Generates the worlds a few at a time, yielding to the page every ~50 ms.
function runWorldTest(opts) {
  const test = ui.worldTest = { opts, rows: [], summary: null };
  const step = () => {
    if (ui.worldTest !== test) return;
    const t0 = performance.now();
    while (performance.now() - t0 < 50 && test.rows.length < opts.worlds) test.rows.push(WT.measureWorld(generateWorld(`${opts.seed}-${test.rows.length + 1}`, opts.gods, opts.held)));
    if (test.rows.length < opts.worlds) { renderWorldTest(); setTimeout(step, 0); return; }
    test.summary = WT.summarizeWorlds(test.rows);
    render();
    say(`Tested ${opts.worlds} worlds: ${test.summary.findings.length} things to fix.`);
  };
  render();
  setTimeout(step, 0);
}

function renderWorldTest() {
  const { opts, rows, summary: s } = ui.worldTest;
  if (!s) {
    app.innerHTML = `<section class="card narrow"><h1 class="screen">Testing the world generator</h1>
      <p role="status">World ${rows.length + 1} of ${opts.worlds}…</p><progress max="${opts.worlds}" value="${rows.length}"></progress></section>`;
    return;
  }
  const map = (r) => `<figure>${renderMap(generateWorld(r.seed, opts.gods, opts.held))}<figcaption>Seed <code>${esc(r.seed)}</code> · stripes ${r.stripes.toFixed(2)} · clashing borders ${r.clashes.toFixed(1)}%</figcaption></figure>`;
  app.innerHTML = `<section class="card simrep">
    <h1 class="screen">World test: ${rows.length} world${rows.length > 1 ? 's' : ''}</h1>
    <p>Map size for ${opts.gods} gods · domains held: ${opts.held.map(esc).join(', ') || 'none'} · seed <code>${esc(opts.seed)}</code></p>
    <p class="row"><button id="wtsum" class="primary">Download summary (Markdown)</button><button id="wtagain">Run again with a new seed</button><button id="wtback" class="ghost">Back to the start screen</button></p>
    <h2>What to fix</h2>${s.findings.length ? `<ul>${s.findings.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '<p>Every measure is within its goal.</p>'}
    <div class="simgrid">
      <section><h2>Biomes</h2><p class="hint">Percent of the land. Goals are first guesses, set in BIOME_GOALS in js/data.js.</p>
        <table class="scores"><thead><tr><th scope="col">Biome</th><th scope="col">Average</th><th scope="col">Goal</th><th scope="col">Lowest to highest</th><th scope="col">Worlds without it</th></tr></thead><tbody>
        ${s.biomes.map((b) => `<tr><th scope="row"><span class="biomechip" style="background:${BIOMES[b.id].color}"></span>${esc(b.name)}</th><td>${b.avg.toFixed(1)}${b.verdict ? ` <strong>${b.verdict}</strong>` : ''}</td><td>${b.goal.join(' to ')}</td><td>${b.min.toFixed(0)} to ${b.max.toFixed(0)}</td><td>${b.missing}</td></tr>`).join('')}</tbody></table></section>
      <section><h2>Layout</h2>
        <table class="scores"><thead><tr><th scope="col">Measure</th><th scope="col">Average</th><th scope="col">Goal</th><th scope="col">Worst</th></tr></thead><tbody>
        ${s.layout.map((m) => `<tr><th scope="row">${esc(m.name)}<br><span class="hint">${esc(m.about)}</span></th><td>${m.avg.toFixed(2)}${m.verdict ? ` <strong>${m.verdict}</strong>` : ''}</td><td>up to ${m.goal}</td><td>${m.worst.toFixed(2)}</td></tr>`).join('')}</tbody></table>
        <h3>Clashing borders by pair</h3><ul>${s.pairs.map(([k, n]) => `<li>${esc(k)}: <strong>${n.toFixed(2)}%</strong> of land borders</li>`).join('') || '<li class="hint">None</li>'}</ul></section>
    </div>
    <h2>Most striped worlds${rows.length > 3 ? ', then the least striped' : ''}</h2><div class="maps">${[...s.striped.slice(0, 3), ...(rows.length > 3 ? s.striped.slice(-1) : [])].map(map).join('')}</div></section>`;
  document.getElementById('wtsum').onclick = () => download(`godstein-world-test-${opts.seed}.md`, WT.worldTestMarkdown(s, opts), 'text/markdown');
  document.getElementById('wtagain').onclick = () => runWorldTest({ ...opts, seed: randomSeed() });
  document.getElementById('wtback').onclick = () => { ui.worldTest = null; app.dataset.mode = 'ai'; render(); };
}

// Watch replays an all-AI game from its seed. Autoplay steps it one phase every WATCH_MS; Pause hands control back.
const WATCH_MS = 1500;
function watchGame(opts, seed, autoplay) {
  g = SIM.setupGame({ ...opts, seed });
  ui.selected = ui.cursor = null;
  ui.autoplay = autoplay;
  render();
}
function scheduleWatch() {
  clearTimeout(ui.autoTimer);
  if (g?.watch && g.stage === 'play' && ui.autoplay) ui.autoTimer = setTimeout(() => { if (g?.watch && ui.autoplay) nextPhase(); }, WATCH_MS);
}
const watchBack = () => (ui.sim ? 'Back to test results' : 'Back to the start screen');
const leaveWatch = () => { g = null; ui.autoplay = false; clearTimeout(ui.autoTimer); if (!ui.sim) app.dataset.mode = 'ai'; stopTimer(); render(); };

function curtain(name, what, onGo) {
  if (g.solo) { ui.curtain = false; return onGo(); } // nobody to hide from
  app.innerHTML = `<section class="card narrow curtain">
    <h1 class="screen">Pass the device to ${esc(name)}</h1><p>Everyone else, look away. ${what}</p>
    <button class="primary" id="go">I'm ${esc(name)}: show me</button></section>`;
  const b = document.getElementById('go');
  b.focus();
  b.onclick = () => { ui.curtain = false; onGo(); };
}

// ---------- Domain draft and god sheet ----------

const domainCard = (d, input) => `<label class="domain">${input}<span class="sigil" aria-hidden="true">${DOMAIN_INFO[d]?.[0] || '✦'}</span><span class="dname">${esc(d)}</span><span class="dline">${esc(DOMAIN_INFO[d]?.[1] || '')}</span>
  <span class="dpower"><strong>Ambition:</strong> ${esc(AMBITIONS[d].text)}: ${AMBITIONS[d].steps.join(', then ')} (+${AMBITION_POWER} Divine Power a step)<br><strong>Passive:</strong> ${esc(DOMAIN_POWERS[d].passive)}<br><strong>${esc(ACTIONS[DOMAIN_POWERS[d].action].name)}:</strong> ${esc(ACTIONS[DOMAIN_POWERS[d].action].help)}</span></label>`;

// Step 1: keep 2 of 3 cards. The discards form a shared pool.
function renderDraft() {
  const p = g.players[g.draftIndex];
  if (ui.curtain) return curtain(p.name, 'You will draw 3 domain cards in secret and keep 2.', render);
  app.innerHTML = `<section class="card narrow wide">
    <h1 class="screen">${esc(p.name)}: your domains</h1>
    <form id="sheet">
      <fieldset><legend>Your cards: keep 2, discard 1</legend>
        <div class="cards">${p.hand.map((d) => domainCard(d, `<input type="checkbox" name="d" value="${esc(d)}" ${p.domains.includes(d) ? 'checked' : ''}>`)).join('')}</div>
        <p class="hint">Your discarded card goes into a shared pool. Next, every god may swap one domain for one in the pool. You may tell others your domains, but never show your cards. You may lie.</p>
      </fieldset>
      <p class="error" id="err" role="alert"></p>
      <button class="primary">Keep these two</button>
    </form></section>`;
  document.getElementById('sheet').onsubmit = (e) => {
    e.preventDefault();
    const picks = new FormData(e.target).getAll('d');
    if (picks.length !== 2) { document.getElementById('err').textContent = 'Keep exactly 2 domains.'; return; }
    G.keepDomains(g, p.id, picks);
    nextDrafter();
  };
}

function nextDrafter() {
  g.draftIndex++;
  ui.curtain = true;
  AI.skipAiDraft(g);
  render();
}

// Step 2: swap one domain for one in the pool, in secret. Two gods picking the same card both lose it to the world.
function renderSwap() {
  const p = g.players[g.draftIndex];
  if (ui.curtain) return curtain(p.name, 'You may swap one of your domains for one from the pool of discarded cards.', render);
  const pool = g.pool.filter((d) => !p.domains.includes(d));
  app.innerHTML = `<section class="card narrow wide">
    <h1 class="screen">${esc(p.name)}: swap a domain?</h1>
    <p>You hold <strong>${p.domains.map(esc).join(' and ')}</strong>. These cards were discarded by the gods. Take one in place of one of yours, or keep what you have.</p>
    <p class="hint"><strong>Beware:</strong> picks are secret. If another god reaches for the same card, neither of you gets it: it becomes an empty throne, and you keep your own domains.</p>
    <form id="swap">
      <fieldset><legend>Take from the pool</legend>
        <div class="cards">${['', ...pool].map((d) => d ? domainCard(d, `<input type="radio" name="take" value="${esc(d)}">`)
          : '<label class="domain"><input type="radio" name="take" value="" checked><span class="sigil" aria-hidden="true">✋</span><span class="dname">Keep mine</span><span class="dline">No swap</span></label>').join('')}</div>
      </fieldset>
      <fieldset id="givewrap"><legend>Give up</legend>${p.domains.map((d, k) => `<label class="check"><input type="radio" name="give" value="${esc(d)}" ${k === 1 ? 'checked' : ''}> ${esc(d)}</label>`).join('')}</fieldset>
      <button class="primary">Done: hide my choice</button>
    </form></section>`;
  document.getElementById('swap').onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    p.swap = f.get('take') ? { take: f.get('take'), give: f.get('give') } : null;
    nextDrafter();
  };
}

// Step 3: the god sheet, with the chosen-people and artifact builders.
function renderSheet() {
  const p = g.players[g.draftIndex];
  if (ui.curtain) return curtain(p.name, 'Fill in your god sheet.', render);
  const opt = (list, v) => list.map((x) => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('');
  const traits = choicesFor(PEOPLE_TRAITS, p.domains);
  const effects = choicesFor(ARTIFACT_EFFECTS, p.domains);
  const tag = (x) => (x.domain ? ` <span class="tag">${esc(x.domain)}</span>` : '');
  app.innerHTML = `<section class="card narrow wide">
    <h1 class="screen">${esc(p.name)}: your god</h1>
    ${p.swapNote ? `<p role="status"><strong>${esc(p.swapNote)}</strong></p>` : ''}
    <p>Your domains: <strong>${p.domains.map(esc).join(' and ')}</strong>.</p>
    <form id="sheet">
      <label>God's name <input name="godName" required maxlength="40" value="${esc(p.godName)}"></label>
      <label>Alignment <select name="alignment">${opt(ALIGNMENTS, p.alignment || 'True Neutral')}</select></label>
      <fieldset><legend>Your chosen people</legend>
        <div class="row"><label>Their name <input name="pname" required maxlength="40" value="${esc(p.people?.name || '')}" placeholder="e.g. the Duskens"></label>
        <label>They are <select name="race" id="race">${opt(RACES, p.people?.race || 'Humans')}</select></label></div>
        <p id="racetrait" role="status"></p>
        <p class="hint">Every people starts as a base race, and may split into lineages such as Lightning Elves during the game. Their race brings its own trait. Pick ${PEOPLE_TRAIT_COUNT} more. Shared traits suit any god; tagged ones come from your domains. They appear where you first settle or spawn a people.</p>
        <div class="picks">${traits.map((t) => `<label class="pick"><input type="checkbox" name="trait" value="${t}" ${p.traits.includes(t) ? 'checked' : ''}><span><strong>${esc(PEOPLE_TRAITS[t].name)}</strong>${tag(PEOPLE_TRAITS[t])}<br><span class="hint">${esc(PEOPLE_TRAITS[t].text)}</span></span></label>`).join('')}</div>
      </fieldset>
      <fieldset><legend>Your signature artifact</legend>
        <div class="row"><label>Its name <input name="artifact" maxlength="60" value="${esc(p.artifact)}" placeholder="e.g. the Scythe of Dusk"></label>
        <label>Its type <select name="atype" id="atype">${Object.entries(RELIC_TYPES).map(([k, t]) => `<option value="${k}" ${(p.artifactType || 'weapon') === k ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label></div>
        <p id="atypetext" class="hint" role="status"></p>
        <p class="hint">Pick its one effect. It is enshrined in your first settlement; whoever holds it gets the effect.</p>
        <div class="picks">${effects.map((k, n) => `<label class="pick"><input type="radio" name="effect" value="${k}" ${(p.artifactEffect || (n === 0 ? k : '')) === k ? 'checked' : ''}><span><strong>${esc(ARTIFACT_EFFECTS[k].name)}</strong>${tag(ARTIFACT_EFFECTS[k])}<br><span class="hint">${esc(ARTIFACT_EFFECTS[k].text)}</span></span></label>`).join('')}</div>
      </fieldset>
      <label>Lore (optional, any length) <textarea name="lore" rows="3">${esc(p.lore)}</textarea></label>
      <p class="error" id="err" role="alert"></p>
      <button class="primary">Done: hide my sheet</button>
    </form></section>`;
  const raceSel = document.getElementById('race');
  const showRace = () => { const t = RACE_TRAITS[raceTrait(raceSel.value)]; document.getElementById('racetrait').innerHTML = t ? `Racial trait: <strong>${esc(t.name)}.</strong> ${esc(t.text)}` : ''; };
  raceSel.onchange = showRace;
  showRace();
  const typeSel = document.getElementById('atype');
  const showType = () => { document.getElementById('atypetext').textContent = `${RELIC_TYPES[typeSel.value].name}: ${RELIC_TYPES[typeSel.value].text}`; };
  typeSel.onchange = showType;
  showType();
  document.getElementById('sheet').onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const picked = f.getAll('trait');
    if (picked.length !== PEOPLE_TRAIT_COUNT) { document.getElementById('err').textContent = `Pick exactly ${PEOPLE_TRAIT_COUNT} traits for your people.`; return; }
    for (const k of ['godName', 'alignment', 'artifact', 'lore']) p[k] = String(f.get(k)).trim();
    p.people = { name: String(f.get('pname')).trim(), race: f.get('race') };
    p.followers = p.people.name;
    p.traits = picked;
    p.artifactEffect = f.get('effect') || 'crown';
    p.artifactType = RELIC_TYPES[f.get('atype')] ? f.get('atype') : 'weapon';
    nextDrafter();
  };
}

// ---------- Map vote ----------

function renderMaps() {
  const picker = G.mapPicker(g);
  const nat = G.heldNatural(g);
  const prev = (seed) => (ui.previews[seed] ||= G.previewWorld(g, seed));
  app.innerHTML = `<section class="card">
    <h1 class="screen">The pantheon is formed</h1>
    <p>${g.players.map((p) => `${chip(p)} <strong>${esc(p.godName)}</strong> (${esc(p.name)})`).join(' · ')}</p>
    <h3>Unclaimed domains shape the world</h3>
    <ul class="unclaimed">${g.unclaimed.map((d) => `<li><strong>${esc(d)}</strong>: ${esc(UNCLAIMED_EFFECTS[d] || '')}</li>`).join('')}</ul>
    <p class="hint">Every unclaimed domain is an empty throne, and about half of them are hidden on the map. A god can claim one (up to 3 domains) by finding a hidden throne and settling beside it, by slaying a would-be god that reaches for one, or by an Ascension rite in a settlement holding an artifact or a living legend.</p>
    ${g.unclaimed.includes('Time') && g.rounds ? `<p><strong>Time is unclaimed:</strong> this Age of Gods lasts ${g.rounds} rounds.</p>` : ''}
    <h3>Choose a world</h3>
    <p>${picker?.ai ? `${esc(picker.godName)} holds Nature and has chosen a world. <button class="primary" id="aipick">See the chosen world</button>`
      : picker ? `${esc(picker.name)} holds Nature and picks the map.` : g.solo ? 'No god holds Nature: click the world you want.' : 'No one holds Nature: vote, then click the winner.'}
      ${nat.length ? ` Held natural domains (${nat.map(esc).join(', ')}) have pushed the terrain.` : ''}</p>
    <div class="maps">${g.mapSeeds.map((s, k) => `<figure><button class="mapbtn" data-seed="${esc(s)}" aria-labelledby="cap${k}">${renderMap(prev(s))}</button>
      <figcaption id="cap${k}">Choose world ${k + 1} · seed ${esc(s)}</figcaption></figure>`).join('')}</div>
    <p class="row"><button id="reroll">Roll 3 new worlds</button>
      <label>Or replay a seed <input id="seed" maxlength="40"></label><button id="useseed">Use seed</button></p>
  </section>`;
  const choose = (seed) => { G.chooseMap(g, seed); AI.afterPhase(g); ui.previews = {}; render(); };
  document.getElementById('aipick')?.addEventListener('click', () => choose(AI.pickMap(g, picker)));
  for (const b of app.querySelectorAll('.mapbtn')) b.onclick = () => { if (!picker?.ai) choose(b.dataset.seed); };
  document.getElementById('reroll').onclick = () => { g.mapSeeds = [1, 2, 3].map(() => randomSeed()); render(); };
  document.getElementById('useseed').onclick = () => { const s = document.getElementById('seed').value.trim(); if (s && !picker?.ai) choose(s); };
}

// ---------- Main game ----------

function mapPanel(opts = {}) {
  return `<div class="mapwrap" tabindex="0" id="map" role="application" aria-label="World map. Arrow keys move, Enter selects a hex." aria-describedby="hexinfo">
    <div style="width:${ui.zoom}%">${renderMap(g.world, { ...hexOpts(), selected: ui.selected, cursor: ui.cursor, event: g.phase === 'event' ? g.event?.hex : null, dim: aimDim(), ...opts })}</div></div>
    <div class="maptools"><label>Zoom <input type="range" id="zoom" min="100" max="300" step="25" value="${ui.zoom}"></label>
    <details class="legend" id="mapkey" ${(g.stage === 'end' ? ui.endKeyOpen : !ui.keyClosed) ? 'open' : ''}><summary>Map key</summary><div class="keygrid">${MAP_KEY.map((g) => `<table class="keytable"><caption>${esc(g.group)}</caption><thead><tr><th scope="col">Symbol</th><th scope="col">Meaning</th></tr></thead><tbody>${g.items.map((k) => `<tr><td>${k.svg}</td><th scope="row">${esc(k.label)}${k.note ? `<span class="hint">${esc(k.note)}</span>` : ''}</th></tr>`).join('')}</tbody></table>`).join('')}</div></details></div>
    <div class="hextip card tight" id="hextip" hidden></div>`;
}

// Planning: the action the player is aiming (picked in "Show where I can" or the order form). The map shades every
// hex it can't target, and the hex card says why, so the rules show before a click.
const aiming = () => g.phase === 'planning' && ACTIONS[ui.action] ? ui.action : null;
const aimWhy = (i) => (aiming() ? G.checkOrder(g, g.planIndex, ui.action, i) || (locked(g, ui.action, !!ACTIONS[ui.action].domain) ? LOCKED : null) : null);
const aimText = (i) => { if (!aiming() || i === null) return ''; const why = aimWhy(i); return `${ACTIONS[ui.action].name}: ${why ? `not here. ${why}` : 'you can do it here.'}`; };
const aimDim = () => (aiming() ? new Set(g.world.cells.filter((c) => aimWhy(c.i)).map((c) => c.i)) : null);
const planMarks = () => new Set(g.phase === 'planning' ? G.ordersFor(g, g.planIndex).map((o) => o.hex) : []);
function drawMap() {
  document.getElementById('map').firstElementChild.innerHTML = renderMap(g.world, { ...hexOpts(), selected: ui.selected, cursor: ui.cursor, marked: planMarks(), event: g.phase === 'event' ? g.event?.hex : null, dim: aimDim() });
}

const hexOpts = () => ({ players: g.players, states: g.states, artifacts: g.artifacts, legends: g.legends, reveal: g.stage === 'end' });

// What is on a hex, as a card: title, terrain line, then one row per thing with the same marker the map draws.
function hexCard(i) {
  const f = hexFacts(g.world, i, hexOpts());
  const aim = aimText(i);
  return `${aim ? `<p class="aimline${aimWhy(i) ? ' no' : ''}">${esc(aim)}</p>` : ''}<div class="hexhead">${f.biome}<div><strong>${esc(f.title)}</strong><div class="hint">${esc(f.sub)}</div></div></div>
    ${f.note ? `<p class="hexnote">${esc(f.note)}</p>` : ''}
    ${f.rows.length ? `<ul class="hexrows">${f.rows.map((r) => `<li>${r.svg || '<span class="sw"></span>'}<span><strong>${esc(r.head)}</strong>${r.text ? ` <span class="hint">${esc(r.text)}</span>` : ''}</span></li>`).join('')}</ul>` : '<p class="hint">Nothing has been built or found here yet.</p>'}`;
}

function bindMap(onSelect) {
  const m = document.getElementById('map');
  m.onclick = (e) => {
    const el = e.target.closest('[data-i]');
    if (el) { ui.selected = ui.cursor = +el.dataset.i; onSelect(); }
  };
  m.onkeydown = (e) => {
    const w = g.world;
    let i = ui.cursor ?? ui.selected ?? Math.floor(w.cells.length / 2) + Math.floor(w.w / 2);
    const c = i % w.w, r = Math.floor(i / w.w);
    const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (mv) {
      e.preventDefault();
      const nc = Math.min(w.w - 1, Math.max(0, c + mv[0])), nr = Math.min(w.h - 1, Math.max(0, r + mv[1]));
      ui.cursor = nr * w.w + nc;
      live.textContent = `${describeHex(w, ui.cursor, hexOpts())} ${aimText(ui.cursor)}`;
      onSelect(true);
    } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ui.selected = i; onSelect(); }
  };
  // Hover card: shows what is on the hex under the pointer, so nobody has to decode the symbols.
  const tip = document.getElementById('hextip');
  let tipAt = null;
  m.onpointermove = (e) => {
    if (e.pointerType === 'touch') return;
    const el = e.target.closest('[data-i]');
    if (!el) { tip.hidden = true; tipAt = null; return; }
    if (+el.dataset.i !== tipAt) { tipAt = +el.dataset.i; tip.innerHTML = hexCard(tipAt); tip.hidden = false; }
    const right = e.clientX + 16 + tip.offsetWidth > window.innerWidth, below = e.clientY + 16 + tip.offsetHeight > window.innerHeight;
    tip.style.left = `${right ? e.clientX - 12 - tip.offsetWidth : e.clientX + 16}px`;
    tip.style.top = `${below ? Math.max(8, e.clientY - 12 - tip.offsetHeight) : e.clientY + 16}px`;
  };
  m.onpointerleave = () => { tip.hidden = true; tipAt = null; };
  document.getElementById('mapkey').ontoggle = (e) => { if (g.stage === 'end') ui.endKeyOpen = e.target.open; else ui.keyClosed = !e.target.open; };
  document.getElementById('zoom').oninput = (e) => {
    const fx = (m.scrollLeft + m.clientWidth / 2) / m.scrollWidth, fy = (m.scrollTop + m.clientHeight / 2) / m.scrollHeight;
    ui.zoom = +e.target.value; m.firstElementChild.style.width = `${ui.zoom}%`;
    m.scrollLeft = fx * m.scrollWidth - m.clientWidth / 2; m.scrollTop = fy * m.scrollHeight - m.clientHeight / 2;
  };
  // Every render rebuilds the map: keep where the player had scrolled, or start on their lands.
  if (ui.scroll?.g === g) [m.scrollLeft, m.scrollTop] = ui.scroll.at;
  else centerOn(homeHex());
  m.onscroll = () => { ui.scroll = { g, at: [m.scrollLeft, m.scrollTop] }; };
}

// The hex to open the map on: the viewing god's capital or first settlement, else the middle of the world.
function homeHex() {
  const me = g.phase === 'planning' ? g.planIndex : g.players.find((p) => !p.ai)?.id ?? 0;
  const mine = g.world.cells.map((c, i) => [c.settlement, i]).filter(([s]) => s?.god === me);
  const w = g.world;
  return (mine.find(([s]) => s.capital) || mine[0])?.[1] ?? Math.floor(w.h / 2) * w.w + Math.floor(w.w / 2);
}

function centerOn(i) {
  const m = document.getElementById('map'), el = m?.querySelector(`[data-i="${i}"]`);
  if (!el) return;
  const r = el.getBoundingClientRect(), mr = m.getBoundingClientRect();
  m.scrollLeft += r.left + r.width / 2 - mr.left - m.clientWidth / 2;
  m.scrollTop += r.top + r.height / 2 - mr.top - m.clientHeight / 2;
}

// The hex a result line is about: its coordinates if it gives them, else the longest settlement name it mentions.
function resultHex(text) {
  const w = g.world, at = text.match(/\((\d+), (\d+)\)/);
  if (at && +at[1] <= w.w && +at[2] <= w.h) return (+at[2] - 1) * w.w + (+at[1] - 1);
  let best = null;
  w.cells.forEach((c, i) => { const n = c.settlement?.name; if (n && text.includes(n) && (best === null || n.length > w.cells[best].settlement.name.length)) best = i; });
  return best;
}

function renderPlay() {
  const planning = g.phase === 'planning';
  const pid = g.planIndex;
  if (planning && ui.curtain) return curtain(g.players[pid].name, 'Plan your orders in secret.', () => { if (!g.skipTimers) startTimer(g.planningMin); render(); });
  const era = G.era(g);
  app.innerHTML = `<div class="game">
    <section class="mapcol" aria-label="World map">${mapPanel({ marked: planMarks() })}
      ${planning ? '' : `<div class="below">${scoreboard()}<div>${pantheons()}${chronicle()}</div></div>`}</section>
    <aside class="side">
      <header class="card tight roundbar"><h1 class="sr-only">Godstein, round ${g.round}</h1><div><strong>Round ${g.round}${g.rounds ? ` of ${g.rounds}` : ' (endless)'}</strong> · Years ${G.years(g.round)} · ${era[0].toUpperCase() + era.slice(1)} era · ${G.fullMoon(g) ? '<span aria-hidden="true">●</span> Full moon' : '<span aria-hidden="true">○</span> New moon'}
        <span id="timer" class="timer" aria-live="off"></span>${g.watch ? ` <button id="autoplay" class="ghost">${ui.autoplay ? 'Pause' : 'Play'}</button>` : ''}</div>${(g.claims || []).map((c) => `<p class="claim"><strong>${esc(G.claimant(g, c))} claims ${esc(VICTORIES[c.path].name)}</strong>: ${esc(VICTORIES[c.path].claim)}. ${c.round === g.round ? 'Unless it is broken by the end of next round' : 'Unless it is broken by the end of this round'}, ${esc(G.claimant(g, c))} wins.</p>`).join('')}${phaseTracker()}</header>
      <section class="card phase" id="phase">${phasePanel()}</section>
      <section class="card tight" id="hexinfo">${ui.selected === null ? '<p class="hint">Point at a hex to see what is there; click to select it.</p>' : hexCard(ui.selected)}</section>
      ${menu(`<button id="newgame" class="ghost">${g.watch ? watchBack() : ui.confirmNew ? 'Really abandon this game?' : 'New game'}</button>`)}
    </aside></div>`;
  bindMap((cursorOnly) => {
    if (cursorOnly) { drawMap(); document.getElementById('hexinfo').innerHTML = hexCard(ui.cursor); return; }
    render();
    document.getElementById('map').focus();
  });
  bindPhase();
  bindExports();
  document.getElementById('autoplay')?.addEventListener('click', () => { ui.autoplay = !ui.autoplay; render(); });
  scheduleWatch();
  document.getElementById('newgame').onclick = () => {
    if (g.watch) return leaveWatch();
    if (!ui.confirmNew) { ui.confirmNew = true; return render(); }
    localStorage.removeItem(KEY); g = null; ui.confirmNew = false; stopTimer(); render();
  };
}

const PHASES = ['event', 'diplomacy', 'planning', 'execution', 'results'];
function phaseTracker() {
  const at = PHASES.indexOf(g.phase);
  return `<ol class="tracker" aria-label="Round phases">${PHASES.map((ph, k) => `<li class="${k < at ? 'done' : k === at ? 'now' : ''}"${k === at ? ' aria-current="step"' : ''}>${ph[0].toUpperCase() + ph.slice(1)}</li>`).join('')}</ol>`;
}

function phasePanel() {
  switch (g.phase) {
    case 'event': {
      const e = g.event;
      return `<h2>Event: ${esc(e.name)}</h2><p>${esc(e.text)}</p><p>Where: ${hexLabel(g.world, e.hex)} (ringed in red).</p>
        ${e.outcome.length ? `<ul>${e.outcome.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        <button class="primary" data-next>Begin diplomacy</button>`;
    }
    case 'diplomacy':
      if (g.solo) return soloDiplomacy();
      return `<h2>Diplomacy</h2><p>Talk openly. Take private side talks to the Betrayal Garden. Promises aren't binding.</p>
        ${g.skipTimers ? '' : `<p><button id="starttimer">Start ${g.diplomacyMin}-minute timer</button></p>`}
        ${tablePantheons()}
        <button class="primary" data-next>End diplomacy: start planning</button>`;
    case 'planning': return planningPanel();
    case 'execution': {
      const open = g.clashes.filter((c) => c.winner === undefined);
      return `<h2>Execution</h2>
        ${g.clashes.length ? `<p>These hexes were targeted by more than one god. Settle each clash by talking or by a roll.</p>
        <ul class="clashes">${g.clashes.map((c, k) => `<li><strong>${hexLabel(g.world, c.hex)}</strong>: ${c.players.map(god).join(' vs ')}
          ${c.winner === undefined ? `<div class="row"><button data-roll="${k}">Roll off</button>${c.players.map((p) => `<button data-win="${k}:${p}">${god(p)} wins</button>`).join('')}<button data-win="${k}:all">All orders stand</button></div>`
          : `<div>${c.rolls ? `Rolls: ${c.rolls.map((r) => `${god(r.p)} ${r.roll}`).join(', ')}. ` : ''}<strong>${c.winner === 'all' ? 'All orders stand' : `${god(c.winner)} prevails`}</strong></div>`}</li>`).join('')}</ul>`
        : '<p>No clashes this round.</p>'}
        <button class="primary" data-next ${open.length ? 'disabled' : ''}>Resolve all orders</button>`;
    }
    case 'results':
      return `<h2>What happened</h2><ul class="results">${(g.lastResults || []).map((t) => { const i = resultHex(t); return `<li>${esc(t)}${i === null ? '' : ` <button class="ghost show" data-show="${i}" aria-label="Show ${esc(hexLabel(g.world, i))} on the map">Show</button>`}</li>`; }).join('') || '<li>The gods rested.</li>'}</ul>
        <p class="row"><button class="primary" data-next>${g.rounds && g.round >= g.rounds ? 'End the Age of Gods' : `Begin round ${g.round + 1}`}</button>
        ${g.rounds ? '' : `<button id="endage">${ui.confirmEnd ? 'Really end it? The most Divine Power wins' : 'End the Age of Gods now'}</button>`}</p>
        ${g.rounds ? '' : `<p class="hint">Endless age: it goes on until a god wins early, holds ${G.ENDLESS_TARGET} Divine Power for a round, or you end it.</p>`}`;
  }
  return '';
}

// The standing pantheons and who is in them, children with their parents.
function pantheons(folded) {
  const all = G.standing(g);
  const heroes = G.powers(g, 'demigod').filter((c) => c.feature.quest);
  const seekers = g.players.filter((p) => p.child), wills = G.willful(g);
  if (!all.length && !heroes.length && !seekers.length && !wills.length) return '';
  const member = (m) => { const p = g.players[m]; return `<li>${chip(p)} ${god(m)}${p.parents ? ` <span class="hint">${p.demigod ? 'risen demigod, born of' : p.child ? 'godly child of' : 'grown child of'} ${[...p.parents.map(god), ...(p.mate ? [esc(p.mate)] : [])].join(' and ')}</span>` : ''}</li>`; };
  const body = `${all.length ? '<h3>Pantheons</h3>' : ''}${all.map((x) => `<h4>${esc(x.name)} <span class="hint">since round ${x.founded}</span></h4><ul class="pacts">${x.members.map(member).join('')}</ul>`).join('')}${heroes.length + seekers.length + wills.length ? `<h3>Roads to godhood</h3><ul class="pacts">${seekers.map((p) => `<li>${chip(p)} <strong>${god(p.id)}</strong>, a godly child, seeks a hidden throne.</li>`).join('')}${heroes.map((c) => `<li><strong>${esc(c.feature.name)}</strong>, demigod of ${god(c.feature.patron)}, at ${hexLabel(g.world, c.i)}. ${esc(G.questText(g, c))}</li>`).join('')}${wills.map((c) => `<li><strong>${esc(c.feature.name)}</strong>, a lesser power, at ${hexLabel(g.world, c.i)}. ${willText(c.feature)}</li>`).join('')}</ul>` : ''}`;
  return folded ? `<details class="card tight" id="pantheons"><summary>Pantheons and roads to godhood</summary>${body}</details>` : `<section class="card tight" id="pantheons">${body}</section>`;
}

// Solo: call your pact partners together, accept an invitation, or ask to join a pantheon.
function soloPantheon(me) {
  const mine = G.pantheonOf(g, me);
  const partners = AI.callable(g, me);
  const called = (g.called || []).includes(me);
  const names = partners.map((p) => god(p.id)).join(', ');
  const invites = mine ? [] : (g.invites || []).filter((v) => v.to === me && G.standing(g).some((x) => x.id === v.pantheon) && G.pantheonRoom(g, g.pantheons[v.pantheon]) > 0);
  const open = mine ? [] : G.standing(g).filter((x) => !invites.some((v) => v.pantheon === x.id) && G.pantheonRoom(g, x) > 0 && x.members.some((m) => !g.players[m].child && G.hasPact(g, me, m)));
  const call = mine ? (partners.length && G.pantheonRoom(g, mine) > 0 ? `<p>${names} could join you.</p><button data-call>Invite your pact partners</button>` : '')
    : partners.length >= PANTHEON.min - 1 ? `<p>You could call ${names} together. Each decides alone, and ${PANTHEON.min - 1} must accept.</p><label>Its name <input id="panname" maxlength="60" placeholder="the Dawn Host"></label> <button data-call>Found a pantheon</button>`
      : `<p class="hint">With pacts with ${PANTHEON.min - 1} gods who are in no pantheon, you can found one. You have ${partners.length}.</p>`;
  return `<h3>Pantheon</h3>${mine ? `<p>You belong to <strong>${esc(mine.name)}</strong> with ${mine.members.filter((m) => m !== me).map(god).join(', ')}.</p>` : ''}
    ${invites.map((v) => `<p>${god(v.from)} invites you into <strong>${esc(g.pantheons[v.pantheon].name)}</strong>. <button data-join="${v.pantheon}">Accept</button></p>`).join('')}
    ${called ? '<p class="hint">You have made your call for this round.</p>' : call + open.map((x) => `<p><button data-askjoin="${x.id}">Ask to join ${esc(x.name)}</button></p>`).join('')}
    <p class="hint">A pantheon's gods hold pacts with each other, their towns near each other get +1 defense, they can raise godly children, and they can win together (Dominion). Attack a fellow member and you are cast out.</p>`;
}

// Group games: the gods agree out loud, and the table records it.
function tablePantheons() {
  const free = G.unaligned(g), open = G.standing(g).filter((x) => G.pantheonRoom(g, x) > 0);
  if (free.length < PANTHEON.min && !(free.length && open.length)) return '';
  return `<details${ui.panErr ? ' open' : ''}><summary>Found or join a pantheon</summary><form id="unite"><p class="hint">When ${PANTHEON.min} or more gods agree, tick them here. They swear pacts with each other, can raise godly children and can win together (Dominion).</p>
    <fieldset><legend>Gods who agree</legend>${free.map((p) => `<label><input type="checkbox" name="god" value="${p.id}"> ${chip(p)} ${god(p.id)}</label>`).join('')}</fieldset>
    <label>Pantheon <select name="pan"><option value="">A new one</option>${open.map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label>
    <label>Name, if new <input name="name" maxlength="60" placeholder="the Dawn Host"></label>
    <p class="error" role="alert">${esc(ui.panErr || '')}</p><p><button>Agree</button></p></form></details>`;
}

function soloDiplomacy() {
  if (g.watch) return `<h2>Diplomacy</h2><p>The AI gods make their pacts.</p>${g.pacts.length ? `<ul>${g.pacts.map((x) => `<li>${god(x.a)} and ${god(x.b)} (since round ${x.round})</li>`).join('')}</ul>` : ''}${pantheons()}<button class="primary" data-next>Start planning</button>`;
  const me = g.players.find((p) => !p.ai).id;
  const mood = { friendly: 'seems friendly', neutral: 'is wary of you', rival: 'is hostile' };
  const row = (a) => {
    const offer = (g.offers || []).some((o) => o.from === a.id);
    const act = G.hasPact(g, me, a.id) ? '<em>pact sworn</em>'
      : offer ? `<button data-accept="${a.id}">Accept their pact offer</button>`
      : (g.asked || []).includes(a.id) ? '<span class="hint">refused this round</span>'
      : `<button data-pact="${a.id}">Propose a pact</button>`;
    return `<li>${chip(a)} <strong>${god(a.id)}</strong>${g.unclaimed.includes('Trickery') ? ` (${a.domains.map(esc).join(' & ')})` : ''} ${mood[AI.stance(g, a.id, me)]}.${G.pantheonOf(g, a.id) ? ` Of ${esc(G.pantheonOf(g, a.id).name)}.` : ''} ${act}</li>`;
  };
  return `<h2>Diplomacy</h2><p>${g.unclaimed.includes('Trickery') ? 'Trickery is unclaimed, so no god can hide its domains.' : 'The AI gods\' domains are hidden. Their titles and their mood toward you are the only clues.'}</p>
    <ul class="pacts">${g.players.filter((p) => p.ai).map(row).join('')}</ul>
    ${ui.dip ? `<p role="status">${esc(ui.dip)}</p>` : ''}
    <p class="hint">In a pact, neither god attacks the other. Some gods always keep their word; some break it when it suits them. Breaking one yourself makes enemies.</p>
    ${soloPantheon(me)}
    <button class="primary" data-next>End diplomacy: start planning</button>`;
}

// One-tap choices: radio buttons drawn as buttons (arrow keys move within a group). items: [value, label HTML, reason it can't be picked].
function picker(name, legend, items, id, want) {
  const pick = items.find(([v, , why]) => v === want && !why) || items.find(([, , why]) => !why);
  return `<fieldset class="picks"${id ? ` id="${id}" hidden` : ''}><legend>${legend}</legend>${items.map(([v, label, why]) => `<label class="pick${why ? ' no' : ''}"><input type="radio" name="${name}" value="${esc(v)}"${why ? ' disabled' : ''}${v === pick?.[0] ? ' checked' : ''}><span>${label}</span>${why ? `<span class="why">${esc(why)}</span>` : ''}</label>`).join('')}</fieldset>`;
}

// A state that is about to split asks its god what the quarrel is about, which names the lineages it makes.
function quarrels(pid) {
  return g.states.filter((st) => st.god === pid && st.quarrel).map((st) => {
    const ask = G.splitChoice(g, st);
    if (!ask) return '';
    const { now, plan } = ask, names = { stay: 'Those who stay with you', leave: 'Those who leave' };
    const side = (k) => { const x = now[k], mine = plan[k] || {};
      return `<fieldset><legend>${names[k]}</legend><label>Their name <input name="${k}-name" maxlength="${LINEAGE.name}" value="${esc(mine.name || x.name)}"></label>
        <div class="picks" role="radiogroup" aria-label="Their trait">${x.traits.map((t, i) => `<label class="pick"><input type="radio" name="${k}-trait" value="${t}" ${(x.traits.includes(mine.trait) ? t === mine.trait : !i) ? 'checked' : ''}><span>${esc(LINEAGE_TRAITS[t].name)}</span><span class="hint">${esc(LINEAGE_TRAITS[t].text)}</span></label>`).join('')}</div>
        <label>What they believe <input name="${k}-belief" maxlength="${LINEAGE.belief}" value="${esc(mine.belief || x.belief)}"></label></fieldset>`; };
    return `<details class="quarrel" open><summary><strong>${esc(st.name)} is about to split</strong></summary><form data-quarrel="${st.id}">
      <p>${esc(ask.towns.map((c) => c.settlement.name).join(', '))} will leave at the end of round ${st.quarrel.round + SCHISM.rounds}, unless a temple rises in one of them. Decide what the quarrel is about. This costs no action.</p>
      <label>They disagree about <select name="cause">${ask.causes.map((c) => `<option value="${esc(c.key)}" ${c === now ? 'selected' : ''}>${esc(c.label)}: ${esc(c.stay ? `${c.stay.name} and ${c.leave.name}` : c.leave.name)}</option>`).join('')}</select></label>
      ${ask.sides.map(side).join('')}
      ${ask.sides.includes('leave') ? '' : `<p class="hint">The side that leaves follows a twin god, who names them. They may become the ${esc(now.leave.name)}.</p>`}
      ${now.first || ask.sides.includes('leave') ? '' : `<p class="hint">Those who stay keep their name.</p>`}
      ${ui.splitErr?.id === st.id ? `<p class="error" role="alert">${esc(ui.splitErr.text)}</p>` : ''}
      <p>${ask.sides.length ? '<button>Save this split</button>' : ''} ${st.quarrel.plan ? '<span class="hint">Saved. You can change it until the state splits.</span>' : '<span class="hint">If you leave it, your people decide for themselves.</span>'}</p></form></details>`;
  }).join('');
}

function planningPanel() {
  const pid = g.planIndex;
  if (!G.actionsFor(g, pid).includes(ui.action)) ui.action = 'settle';
  const p = g.players[pid];
  const b = G.budget(g, pid);
  const orders = G.ordersFor(g, pid);
  const sel = ui.selected;
  const shapes = [...Object.entries(RELIEF), ...Object.entries(BIOMES).filter(([, v]) => !v.water)].map(([k, v]) => [k, esc(v.name)]);
  const effects = choicesFor(ARTIFACT_EFFECTS, p.domains).map((k) => { const e = ARTIFACT_EFFECTS[k]; return [k, `${esc(e.name)}${e.domain ? ` (${esc(e.domain)})` : ''}<span class="hint">${esc(e.text)}</span>`]; });
  const actions = sel === null ? [] : G.actionsFor(g, pid).map((k) => { const a = ACTIONS[k]; return [k, `${esc(a.name)}${a.domain ? ` [${esc(a.domain)}]` : ''} (${G.actionCost(g, pid, k, sel)})`, G.checkOrder(g, pid, k, sel) || (locked(g, k, !!a.domain) ? LOCKED : null)]; });
  const allTraits = [...new Set([...p.traits, raceTrait(p.people?.race), ...p.raceTraits, ...G.kinTraits(g, pid)])].filter(Boolean);
  const traits = allTraits.map((t) => ALL_TRAITS[t]?.name).filter(Boolean);
  return `<h2>${chip(p)} ${esc(p.godName)}: plan in secret</h2>
    <p class="hint">${esc(p.name)} · Domains: <strong>${p.domains.map(esc).join(' & ')}</strong>${p.chosen ? ` · Chosen people: ${esc(g.world.peoples.find((x) => x.id === p.chosen)?.name)}` : ''}${traits.length ? ` (${traits.map(esc).join(', ')})` : ''}</p>
    <section class="ambitions" aria-label="Your Ambitions"><h3>Your Ambitions</h3><ul>${G.ambitions(g, pid).map((a) => `<li><strong>${esc(a.domain)}: ${esc(a.name)}.</strong> ${esc(a.text)}: <strong>${a.now}</strong>${a.next !== null ? ` of ${a.next} for the next step` : ', every step reached'}. <span class="hint">Steps ${a.steps.join(' / ')}, reached ${a.reached} of ${a.steps.length}, +${AMBITION_POWER} Divine Power each.</span></li>`).join('')}</ul></section>
    <details><summary>Your powers</summary><ul class="powers">${p.domains.map((d) => `<li><strong>${esc(d)}.</strong> ${esc(DOMAIN_POWERS[d].passive)} <em>${esc(ACTIONS[DOMAIN_POWERS[d].action].name)}:</em> ${esc(ACTIONS[DOMAIN_POWERS[d].action].help)}</li>`).join('')}
      ${allTraits.map((t) => `<li><strong>${esc(ALL_TRAITS[t].name)}.</strong> ${esc(ALL_TRAITS[t].text)}</li>`).join('')}</ul></details>
    ${p.secrets.length ? `<details open><summary>Your secrets</summary><ul>${p.secrets.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details>` : ''}
    ${p.prayer?.round === g.round ? `<p class="claim"><strong>Your peoples pray for ${esc(p.prayer.text)}.</strong> ${esc(PRAYERS[p.prayer.kind].answer)}${['peace', 'truce'].includes(p.prayer.kind) ? ' (pacts in diplomacy)' : ''}. Answered: +${PRAYER.power} Divine Power and +${PRAYER.devotion} Devotion. Ignored: ${PRAYER.ignored} Devotion.${orders.some((o) => G.answers(g, pid, p.prayer, o)) ? ' <strong>An order below answers it.</strong>' : ''}</p>` : ''}
    ${quarrels(pid)}
    <p><strong>Actions ${b.actions}/${b.max}</strong>${b.max > G.MAX_ACTIONS ? ' (extra from saved time or an hourglass)' : ''} · Hexes ${b.hexes}/${G.maxHexes(g, pid)}</p>
    <ol class="orders">${orders.map((o, k) => `<li>${esc(ACTIONS[o.type].name)} at ${hexLabel(g.world, o.hex)}${o.detail ? `: ${esc(o.type === 'artifact' ? o.detail.replace(/^(\w+)\|/, (m, e) => `${ARTIFACT_EFFECTS[e]?.name || e}, `).replace(/\|(\w+)$/, (m, t) => ` (${RELIC_TYPES[t]?.name || t})`) : ['beget', 'sire'].includes(o.type) ? `with ${(o.type === 'sire' ? G.sireMates : G.mates)(g, pid).find(([k]) => k === o.detail)?.[1] || 'its other parent'}` : o.detail)}` : ''}${o.cost > 1 ? ` (${o.cost} actions)` : ''}${G.answers(g, pid, p.prayer?.round === g.round ? p.prayer : null, o) ? ' · <em>answers the prayer</em>' : ''}
      <button class="ghost" data-del="${k}" aria-label="Remove order ${k + 1}">✕</button></li>`).join('')}</ol>
    <label class="aim">Show where I can <select id="aim">${G.actionsFor(g, pid).map((k) => `<option value="${k}" ${k === ui.action ? 'selected' : ''}>${esc(ACTIONS[k].name)}</option>`).join('')}</select></label>
    <p class="hint">Shaded hexes can't take it. Point at one to see why.</p>
    ${sel === null ? '<p>Select a hex on the map to give an order there.</p>' : `
    <form id="order">
      <p>Order at <strong>${hexLabel(g.world, sel)}</strong></p>
      ${picker('type', 'Action', actions.filter(([, , why]) => !why), '', ui.action)}
      ${actions.some(([, , why]) => why) ? `<details class="hint"><summary>${actions.filter(([, , why]) => why).length} more actions can't be used here</summary><ul>${actions.filter(([, , why]) => why).map(([, label, why]) => `<li>${label}: ${esc(why)}</li>`).join('')}</ul></details>` : ''}
      <p class="hint" id="ohelp"></p>
      <p class="hint" id="opreview" aria-live="polite"></p>
      <label id="odetail">Name or details <input name="detail" maxlength="200"></label>
      ${picker('shape', 'Shape into', shapes, 'oshape')}
      ${picker('kind', 'Kind', LEGEND_KINDS.map((k) => [k, esc(k)]), 'olegend')}
      ${picker('build', 'Building', Object.entries(BUILDINGS).map(([k, x]) => [k, `${esc(x.name)}<span class="hint">${esc(x.text)}</span>`]), 'obuild')}
      ${picker('effect', 'Effect', effects, 'oeffect')}
      ${picker('rtype', 'Type', Object.entries(RELIC_TYPES).map(([k, t]) => [k, esc(t.name)]), 'orelic')}
      ${picker('rite', 'Domain to claim', G.riteDomains(g).map((d) => [d, esc(d)]), 'orite')}
      ${picker('mate', 'Other parent', G.mates(g, pid).map(([k, n]) => [k, esc(n)]), 'omate')}
      ${picker('sire', 'Other parent', G.sireMates(g, pid).map(([k, n]) => [k, esc(n)]), 'osire')}
      <p class="error" id="err" role="alert"></p>
      <button>Add order</button>
    </form>`}
    <p class="row"><button class="primary" data-next>Submit orders${pid < g.players.length - 1 && !g.players[pid + 1].ai ? ` and pass to ${esc(g.players[pid + 1].name)}` : ''}</button>
      ${g.solo && !orders.length ? '<button id="autoplan" title="Uses the same rules as the AI gods, from your domains">Let the AI plan for me</button>' : ''}</p>`;
}

function nextPhase() {
  const was = g.phase;
  AI.advance(g);
  ui.dip = '';
  if (was === 'planning') { ui.curtain = true; ui.selected = null; ui.cursor = null; }
  stopTimer();
  render();
}

function bindPhase() {
  for (const b of app.querySelectorAll('[data-next]')) b.onclick = nextPhase;
  document.getElementById('starttimer')?.addEventListener('click', () => startTimer(g.diplomacyMin));
  document.getElementById('endage')?.addEventListener('click', () => { if (!ui.confirmEnd) { ui.confirmEnd = true; return render(); } ui.confirmEnd = false; G.endAge(g); render(); });
  document.getElementById('autoplan')?.addEventListener('click', () => { AI.planTurn(g, g.planIndex); render(); });
  const me = g.players.find((p) => !p.ai)?.id;
  for (const b of app.querySelectorAll('[data-pact]')) b.onclick = () => {
    const r = AI.proposePact(g, me, +b.dataset.pact);
    ui.dip = `${G.godName(g, +b.dataset.pact)} ${r.accepted ? 'accepts' : 'refuses'} (rolled ${r.roll}${r.mod ? `, ${r.mod > 0 ? '+' : ''}${r.mod}` : ''}; 8 or more accepts).`;
    render();
  };
  for (const b of app.querySelectorAll('[data-accept]')) b.onclick = () => {
    G.makePact(g, +b.dataset.accept, me);
    g.offers = g.offers.filter((o) => o.from !== +b.dataset.accept);
    ui.dip = `You swear a pact with ${G.godName(g, +b.dataset.accept)}.`;
    render();
  };
  const heard = (r) => r.rolls.map((x) => `${G.godName(g, x.to)} ${x.accepted ? 'accepts' : 'refuses'} (${x.roll}${x.mod ? `${x.mod > 0 ? '+' : ''}${x.mod}` : ''})`).join(', ');
  const verdict = (r) => { const pan = G.pantheonOf(g, me); ui.dip = `${heard(r)}; 8 or more accepts. ${r.ok ? `You stand together in ${pan.name}.${r.rolls.some((x) => x.accepted && !pan.members.includes(x.to)) ? ' There was no room for every god who accepted.' : ''}` : 'No bond is sworn this round.'}`; render(); say(ui.dip); };
  app.querySelector('[data-call]')?.addEventListener('click', () => verdict(AI.callPantheon(g, me, document.getElementById('panname')?.value)));
  for (const b of app.querySelectorAll('[data-askjoin]')) b.onclick = () => verdict(AI.askToJoin(g, me, g.pantheons[+b.dataset.askjoin]));
  for (const b of app.querySelectorAll('[data-join]')) b.onclick = () => { const pan = g.pantheons[+b.dataset.join]; ui.dip = G.unite(g, [me], pan) || `You join ${pan.name}.`; render(); say(ui.dip); };
  document.getElementById('unite')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    ui.panErr = G.unite(g, f.getAll('god').map(Number), f.get('pan') === '' ? null : g.pantheons[+f.get('pan')], f.get('name'));
    render();
    if (!ui.panErr) say(g.log.at(-1).text);
  });
  const settled = (c) => say(`${hexLabel(g.world, c.hex)}: ${c.rolls ? `rolls ${c.rolls.map((r) => `${G.godName(g, r.p)} ${r.roll}`).join(', ')}. ` : ''}${c.winner === 'all' ? 'All orders stand' : `${G.godName(g, c.winner)} prevails`}.`);
  for (const b of app.querySelectorAll('[data-roll]')) b.onclick = () => { const c = g.clashes[+b.dataset.roll]; G.rollOff(g, c); render(); settled(c); };
  for (const b of app.querySelectorAll('[data-win]')) b.onclick = () => { const [k, w] = b.dataset.win.split(':'); g.clashes[+k].winner = w === 'all' ? 'all' : +w; render(); settled(g.clashes[+k]); };
  for (const b of app.querySelectorAll('[data-show]')) b.onclick = () => { ui.selected = ui.cursor = +b.dataset.show; render(); centerOn(ui.selected); document.getElementById('map').focus(); };
  for (const form of app.querySelectorAll('[data-quarrel]')) {
    const st = g.states[+form.dataset.quarrel];
    const save = (names) => {
      const f = new FormData(form), side = (k) => (names ? { name: f.get(`${k}-name`), trait: f.get(`${k}-trait`), belief: f.get(`${k}-belief`) } : {});
      const err = G.planSplit(g, st, { cause: f.get('cause'), stay: side('stay'), leave: side('leave') });
      ui.splitErr = err && { id: st.id, text: err };
      render();
      if (names && !err) say('The split is saved.');
      app.querySelector(`[data-quarrel="${st.id}"] ${names ? 'button' : 'select'}`)?.focus();
    };
    form.elements.cause.onchange = () => save(false); // a new cause brings its own names
    form.onsubmit = (e) => { e.preventDefault(); save(true); };
  }
  for (const b of app.querySelectorAll('[data-del]')) b.onclick = () => { G.ordersFor(g, g.planIndex).splice(+b.dataset.del, 1); render(); };
  const aim = (t) => { ui.action = t; const a = document.getElementById('aim'); if (a) a.value = t; drawMap(); if (ui.selected !== null) document.getElementById('hexinfo').innerHTML = hexCard(ui.selected); };
  const aimSel = document.getElementById('aim');
  if (aimSel) aimSel.onchange = () => { aim(aimSel.value); say(`Showing where you can ${ACTIONS[aimSel.value].name.toLowerCase()}.`); };
  const form = document.getElementById('order');
  if (!form) return;
  const sync = () => {
    const t = new FormData(form).get('type') || '';
    document.getElementById('ohelp').textContent = ACTIONS[t]?.help || 'You have no actions left for this hex.';
    const pr = g.players[g.planIndex].prayer;
    const prays = t && pr?.round === g.round && G.answers(g, g.planIndex, pr, { type: t, hex: ui.selected, detail: t === 'inspire' ? new FormData(form).get('build') : '' });
    document.getElementById('opreview').textContent = t ? `${previewText(G.previewOrder(g, g.planIndex, t, ui.selected))}${prays ? ` Answers your peoples' prayer: +${PRAYER.power} Divine Power, +${PRAYER.devotion} Devotion.` : ''}` : '';
    document.getElementById('oshape').hidden = t !== 'shape';
    document.getElementById('olegend').hidden = t !== 'legend';
    document.getElementById('oeffect').hidden = t !== 'artifact';
    document.getElementById('orelic').hidden = t !== 'artifact';
    document.getElementById('obuild').hidden = t !== 'inspire';
    document.getElementById('orite').hidden = t !== 'ascend';
    document.getElementById('omate').hidden = t !== 'beget';
    document.getElementById('osire').hidden = t !== 'sire';
    document.getElementById('odetail').hidden = !['settle', 'spawn', 'landmark', 'state', 'artifact', 'legend', 'raise', 'waystation', 'inter', 'custom'].includes(t);
  };
  form.onchange = (e) => { if (e.target.name === 'type') aim(e.target.value); sync(); };
  sync();
  form.onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const t = f.get('type');
    if (!t) return;
    const detail = t === 'shape' ? f.get('shape') : t === 'legend' ? `${f.get('kind')}: ${f.get('detail')}` : t === 'artifact' ? `${f.get('effect')}|${f.get('detail')}|${f.get('rtype')}` : t === 'ascend' ? f.get('rite') : t === 'beget' ? f.get('mate') : t === 'sire' ? f.get('sire') : t === 'inspire' ? f.get('build') : f.get('detail');
    const err = G.addOrder(g, g.planIndex, t, ui.selected, detail);
    if (err) { document.getElementById('err').textContent = err; return; }
    render();
    say(`Order added: ${ACTIONS[t].name} at ${hexLabel(g.world, ui.selected)}.`);
  };
}

// What an order brings if it works, in Divine Power and Ambition progress.
function previewText(r) {
  if (!r) return '';
  const moves = r.ambitions.filter((a) => a.to !== a.from).map((a) => `${a.domain} Ambition ${a.from} → ${a.to}${a.next !== null ? ` (next step at ${a.next})` : ''}${a.step ? ', a step reached' : ''}`);
  const power = r.power ? `${r.power > 0 ? '+' : ''}${r.power} Divine Power now` : 'no Divine Power now';
  return `If it works: ${[power, ...moves].join(' · ')}.${!r.power && !moves.length ? ' It may still pay off later, or guard what you have.' : ''}`;
}

const devotionText = (p) => { const d = G.devotion(g, p.id); return `${d}${d >= DEVOTION.fervent ? ' <span class="hint">Fervent</span>' : d <= DEVOTION.restless ? ' <span class="hint">Restless</span>' : ''}`; };

function scoreboard() {
  const s = G.scores(g);
  const top = Math.max(1, ...g.players.map((p) => s[p.id].power));
  return `<section class="card tight"><h3>Divine Power</h3><table class="scores"><thead><tr><th scope="col">God</th><th scope="col">Power</th><th scope="col">Settl.</th><th scope="col">States</th><th scope="col" title="Divine Power from Ambition steps">Amb.</th><th scope="col" title="Devotion, 0 to 10: how the god's peoples feel about it">Dev.</th><th scope="col">Legacy</th><th scope="col">Land</th></tr></thead><tbody>
    ${g.players.map((p) => { const x = s[p.id]; const legacy = `${x.artifacts} artifacts, ${x.legends} legends, ${x.wonders} wonders, ${x.evils} evils fought down, ${x.thrones} thrones claimed; bonus power: Ambitions ${x.ambition}, trade ${x.trade}, children and demigods ${x.children}, domains ${x.domain}, faith ${x.faith}, favor ${x.favor}`;
      return `<tr><th scope="row">${chip(p)} ${esc(p.godName)}${p.child ? ' <span class="hint">child</span>' : p.twin !== undefined ? ' <span class="hint">twin</span>' : ''}</th><td><span class="bar" style="--c:${p.color};--w:${(x.power / top) * 100}%">${x.power}</span></td><td>${x.settlements}</td><td>${x.states}</td><td>${x.ambition}</td><td>${devotionText(p)}</td><td title="${esc(legacy)}">${x.artifacts + x.legends + x.wonders + x.evils + x.thrones}</td><td>${Math.round(x.share * 100)}%</td></tr>`; }).join('')}
    </tbody></table><p class="hint">Early wins (Hegemony, Concord, a pantheon's Dominion) are claimed for a round first: see the wiki. Legacy counts artifacts, legends, wonders, evils fought down and thrones claimed (point at it for the full breakdown). Devotion of 8 or more (Fervent) gives a god's peoples 2 more deeds a round; 3 or less (Restless) brings trouble; at 0 a town forsakes its god.</p></section>`;
}

function chronicle() {
  const items = g.log.slice(-40).reverse();
  return `<details class="card tight"><summary>Chronicle (${g.log.length} entries)</summary><ul class="log">${items.map((e) => `<li class="k-${esc(e.kind)}"><span class="hint">R${e.round}</span> ${esc(e.text)}</li>`).join('')}</ul></details>`;
}

// How the races of this world divided. Folded like the gods' tree, and full width for the same reason.
function peoplesTree() {
  const tree = G.familyTree(g);
  return tree.length ? `<details class="card tight" id="peopletree"><summary>Family tree of the peoples</summary>
    <p class="hint">Each frame is a race that split, with the small trait each lineage gained. What each one believes is below the drawing.</p>
    <div class="treewrap" tabindex="0" role="group" aria-label="Drawing of the peoples">${peopleTree(tree)}</div>${lineageHtml(tree)}</details>` : '';
}

// Save and export actions, folded away so the phase panel leads the sidebar.
const menu = (extra) => `<details class="card tight menu" ${ui.confirmNew || g.watch ? 'open' : ''}><summary>Save, export &amp; new game</summary><div class="row">${exportButtons()}${extra}</div></details>`;

function exportButtons() {
  return `<button data-exp="md">Download setting (Markdown)</button><button data-exp="json">Save game file (JSON)</button><button data-exp="svg">Download map (SVG)</button>`;
}

function bindExports() {
  const name = `godstein-${g.world?.seed || 'game'}`;
  for (const b of app.querySelectorAll('[data-exp]')) b.onclick = () => {
    if (b.dataset.exp === 'md') download(`${name}.md`, toMarkdown(g), 'text/markdown');
    if (b.dataset.exp === 'json') download(`${name}.json`, JSON.stringify(g, null, 1), 'application/json');
    if (b.dataset.exp === 'svg') download(`${name}.svg`, renderMap(g.world, hexOpts()), 'image/svg+xml');
  };
}

// ---------- End ----------

// One line per god, best first; opening it shows everything else about how that god finished.
function godResult(x, place) {
  const p = g.players[x.id], t = G.tarot(g, x.id);
  const won = g.winner && (g.winner.ids || [g.winner.id]).includes(p.id);
  const n = (k, one) => `${k} ${one}${k === 1 ? '' : 's'}`;
  // The other half of a schism: the god this twin split from, or the twin that split from this god.
  const other = g.players.find((q) => q.id === p.twin || q.twin === p.id), card = other && G.tarot(g, other.id);
  const drew = card ? ` That god's Tarot card: <strong>${esc(card.name)}</strong>.` : '';
  const split = !other ? '' : p.twin === undefined ? `<li>Schism, round ${other.born}: ${chip(other)} ${esc(other.godName)} split away as its twin.${drew}</li>`
    : `<li>Schism, round ${p.born}: split from ${chip(other)} ${esc(other.godName)}.${drew} ${esc(p.lore)}</li>`;
  return `<li><details><summary><span class="godline"><span class="place"><span class="sr-only">Place </span>${place}</span>${chip(p)}<strong>${esc(p.godName)}${p.ai ? '' : ` <span class="hint">${esc(p.name)}</span>`}${p.twin !== undefined ? ` <span class="hint">twin of ${esc(other.godName)}</span>` : ''}${won ? ' <span class="tag">Winner</span>' : ''}</strong><span class="power">${x.power}<span class="sr-only"> Divine Power</span></span></span></summary>
    <ul><li>${esc(p.name)} · ${p.domains.map(esc).join(' & ')}</li><li>${n(x.followers, 'follower')}</li>
    <li>Legacy: ${n(x.artifacts, 'artifact')}, ${n(x.legends, 'legend')}, ${n(x.wonders, 'wonder')}, ${n(x.evils, 'evil')} fought down, ${n(x.thrones, 'throne')} claimed</li>
    ${t ? `<li>Tarot: <strong>${esc(t.name)}</strong>, ${t.done ? 'fulfilled' : 'not fulfilled'}. ${esc(t.text)}: ${t.now} of ${t.target}</li>` : ''}
    ${split}</ul></details></li>`;
}

// Folded, because it is as wide as the page; it opens above the ranking and the map.
function familyTree() {
  return `<details class="card tight" id="godtree"><summary>Family tree of the gods</summary>
    <p class="hint">Each frame is a pantheon. A solid line leads down to a child or a demigod. Rounded cards are not gods: lesser powers that had a child with a god, and demigods still on their quests. A dashed line joins twins made by a schism, side by side.</p>
    <div class="treewrap" tabindex="0" role="group" aria-label="Family tree of the gods">${godTree(g)}<ul class="sr-only">${godTreeText(g).map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div></details>`;
}

function renderEnd() {
  stopTimer();
  const s = G.scores(g).sort(G.rank);
  const cards = s.map((x) => G.tarot(g, x.id)).filter(Boolean);
  app.innerHTML = `<div class="game end">
    <header class="card tight"><h1 class="screen">The Age of Gods is over</h1><p class="outcome">${esc(g.winner?.text || '')}</p>
      <div class="row">${exportButtons()}<button id="newgame" class="ghost">${g.watch ? watchBack() : 'New game'}</button></div></header>
    <div class="trees">${familyTree()}${peoplesTree()}</div>
    <aside class="side" aria-label="Results">
      <section class="card tight"><div class="rankhead"><h2>Final ranking</h2><button id="allgods" class="ghost">Open all</button></div>
      <p class="hint">By Divine Power. Open a god for its domains, followers${cards.length ? ', legacy and secret Tarot card' : ' and legacy'}.</p>
      <ol class="ranking">${s.map((x) => godResult(x, 1 + s.filter((y) => G.rank(y, x) < 0).length)).join('')}</ol>
      ${cards.length ? `<p class="hint">${cards.filter((t) => t.done).length} of ${cards.length} AI gods fulfilled their Tarot card. Cards score no Divine Power.</p>` : ''}</section>
      ${pantheons(true)}
      ${chronicle()}
    </aside>
    <section class="mapcol" aria-label="World map">${mapPanel()}
      <section class="card tight" id="hexinfo"><p class="hint">Hidden wonders and sealed evils are now shown. Select a hex to see what is there.</p></section></section></div>`;
  // Redraw only the map: a full render would shut every god the player has opened.
  bindMap((cursorOnly) => { drawMap(); document.getElementById('hexinfo').innerHTML = hexCard(cursorOnly ? ui.cursor : ui.selected); });
  bindExports();
  const gods = [...app.querySelectorAll('.ranking details')], all = document.getElementById('allgods');
  all.onclick = () => { const open = gods.some((d) => !d.open); for (const d of gods) d.open = open; };
  for (const d of gods) d.ontoggle = () => { all.textContent = gods.every((x) => x.open) ? 'Close all' : 'Open all'; };
  document.getElementById('newgame').onclick = () => { if (g.watch) return leaveWatch(); localStorage.removeItem(KEY); g = null; render(); };
}

// ---------- Timer ----------

function startTimer(min) {
  stopTimer();
  const end = Date.now() + min * 60000;
  const tick = () => {
    const el = document.getElementById('timer');
    if (!el) return;
    const left = Math.max(0, Math.round((end - Date.now()) / 1000));
    el.textContent = left ? `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : '⏱ Time!';
    el.classList.toggle('out', !left);
    if (!left) { stopTimer(); say('Time is up.'); }
  };
  ui.timer = setInterval(tick, 1000);
  setTimeout(tick, 0);
}

function stopTimer() {
  clearInterval(ui.timer);
  ui.timer = null;
}

// ---------- Wiki: a modal over any screen, so opening it mid-game keeps the game as it was. ----------

function bindWiki() {
  const dlg = document.getElementById('wiki'), q = document.getElementById('wikiq'), box = document.getElementById('wikicontent'), count = document.getElementById('wikicount');
  const filter = () => {
    const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const sec of box.querySelectorAll('section')) {
      let any = false;
      for (const art of sec.querySelectorAll('article')) {
        const hit = words.every((w) => art.textContent.toLowerCase().includes(w) || sec.firstElementChild.textContent.toLowerCase().includes(w));
        art.hidden = !hit; any ||= hit; shown += hit;
      }
      sec.hidden = !any;
    }
    count.textContent = words.length ? (shown ? `${shown} ${shown === 1 ? 'entry matches' : 'entries match'}.` : 'Nothing matches. Try another word.') : '';
  };
  document.getElementById('wikiopen').onclick = () => {
    box.innerHTML = wikiHtml(wikiSections(g?.world ? G.familyTree(g) : [])); // rebuilt on each open, so it always shows the current rules
    filter();
    dlg.showModal();
    q.focus();
  };
  document.getElementById('wikiclose').onclick = () => dlg.close();
  q.oninput = filter;
  box.onclick = (e) => {
    const a = e.target.closest('a[href^="#wiki-"]');
    if (!a) return;
    e.preventDefault();
    if (q.value) { q.value = ''; filter(); }
    const h = document.getElementById(`${a.getAttribute('href').slice(1)}-h`);
    h.tabIndex = -1; h.scrollIntoView(); h.focus();
  };
}

bindWiki();
bindKeywords();
render();
