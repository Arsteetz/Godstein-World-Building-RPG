// The web player UI: lobby, domain draft, map vote, round loop and export. Hot-seat: one device is passed around.
import * as G from './game.js';
import * as AI from './ai.js';
import { ALIGNMENTS, GOD_TERRAINS, ACTIONS, BIOMES, RELIEF, UNCLAIMED_EFFECTS, LEGEND_KINDS, DOMAIN_INFO } from './data.js';
import { renderMap, describeHex, hexFacts, MAP_KEY } from './map.js';
import { hexLabel } from './world.js';
import { toMarkdown, download } from './export.js';
import { randomSeed } from './rng.js';

const KEY = 'godstein-save-v1';
const app = document.getElementById('app');
const live = document.getElementById('live');
let g = null;
const ui = { selected: null, cursor: null, curtain: true, timer: null, zoom: 100, previews: {}, msg: '', dip: '', confirmNew: false };

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const god = (id) => esc(G.godName(g, id));
const chip = (p) => `<span class="chip" style="--c:${p.color}">${esc(p.letter)}</span>`;

function save() {
  try { if (g) localStorage.setItem(KEY, JSON.stringify(g)); } catch (e) { ui.msg = 'Could not autosave (browser storage full or blocked). Use "Save game file" to keep your game.'; }
}

function loadSaved() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}

const validSave = (x) => x && x.version === 1 && Array.isArray(x.players) && typeof x.stage === 'string';

const say = (t) => { live.textContent = t; };
const TITLES = { draft: 'Domain draft', maps: 'Choose a world', play: 'Age of Gods', end: 'The Age of Gods is over' };

function render() {
  const was = document.activeElement?.id;
  if (!g) renderLobby();
  else ({ draft: renderDraft, maps: renderMaps, play: renderPlay, end: renderEnd })[g.stage]();
  document.title = g ? `${TITLES[g.stage]}${g.round && g.stage === 'play' ? `, round ${g.round}` : ''} · Godstein` : 'Godstein';
  // innerHTML drops focus to <body>: put it back on the same control, or on the new screen's heading so it is announced.
  if (!document.activeElement || document.activeElement === document.body) {
    const el = (was && document.getElementById(was)) || app.querySelector('#phase h2') || app.querySelector('h1, h2');
    if (el) { if (!el.matches('button, input, select, textarea, a[href], [tabindex]')) el.tabIndex = -1; el.focus(); }
  }
  save();
}

// ---------- Lobby ----------

function renderLobby() {
  const saved = loadSaved();
  const n = +(app.dataset.players || 4);
  const solo = (app.dataset.mode || 'solo') === 'solo';
  const ais = +(app.dataset.ais || 3);
  app.innerHTML = `
  <section class="card narrow">
    <h1>Godstein</h1>
    <p class="lead">You are gods. Shape a hex world over 400 years of history, then take home a setting for your next campaign.</p>
    ${validSave(saved) ? `<p><button id="resume" class="primary">Resume saved game${saved.round ? ` (round ${saved.round})` : ''}</button></p>` : ''}
    <form id="lobby">
      <h2>New game</h2>
      <label>Mode <select id="mode"><option value="solo" ${solo ? 'selected' : ''}>Solo: you against AI gods</option><option value="group" ${solo ? '' : 'selected'}>Group: pass one device around</option></select></label>
      ${solo ? `<div class="row"><label>Your name <input name="p0" required maxlength="24" value="${esc(app.dataset.p0 || '')}" autocomplete="off"></label>
        <label>AI gods <select id="ais">${[2, 3, 4, 5].map((k) => `<option ${k === ais ? 'selected' : ''}>${k}</option>`).join('')}</select></label></div>
        <p class="hint">Each AI god draws its domains in secret and plays a strategy set by them. The game settles every roll and clash for you.</p>`
      : `<label>Players <select id="count">${[3, 4, 5, 6].map((k) => `<option ${k === n ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
      <fieldset class="names"><legend>Player names</legend>
        ${[...Array(n)].map((_, k) => `<label>Player ${k + 1} <input name="p${k}" required maxlength="24" value="${esc(app.dataset[`p${k}`] || '')}" autocomplete="off"></label>`).join('')}
      </fieldset>`}
      <div class="row">
        <label>Rounds <select name="rounds">${[8, 9, 10].map((k) => `<option>${k}</option>`).join('')}</select></label>
        ${solo ? '' : `<label>Diplomacy (min) <input name="dip" type="number" min="1" max="30" value="5"></label>
        <label>Planning (min) <input name="plan" type="number" min="1" max="30" value="3"></label>`}
      </div>
      ${solo ? '' : '<label class="check"><input type="checkbox" name="skip"> Skip timers (for quick testing)</label>'}
      ${solo ? '' : '<p class="hint">Hot-seat: pass one device around the table. Each player\'s cards and orders stay hidden behind a "pass the device" screen.</p>'}
      <button class="primary">Start the domain draft</button>
    </form>
    <p class="loadrow"><label class="filebtn">Load a saved game file <input type="file" id="loadfile" class="sr-only" accept=".json,application/json"></label></p>
    ${ui.msg ? `<p class="error" role="alert">${esc(ui.msg)}</p>` : ''}
  </section>`;
  const keep = (key) => (e) => {
    for (const inp of app.querySelectorAll('input[name^=p]')) app.dataset[inp.name] = inp.value;
    app.dataset[key] = e.target.value;
    render();
  };
  document.getElementById('mode').onchange = keep('mode');
  for (const [id, key] of [['count', 'players'], ['ais', 'ais']]) { const el = document.getElementById(id); if (el) el.onchange = keep(key); }
  document.getElementById('resume')?.addEventListener('click', () => { g = saved; ui.curtain = true; render(); });
  document.getElementById('loadfile').onchange = async (e) => {
    try {
      const data = JSON.parse(await e.target.files[0].text());
      if (!validSave(data)) throw new Error();
      g = data; ui.msg = ''; render();
    } catch { ui.msg = 'That file is not a Godstein save.'; render(); }
  };
  document.getElementById('lobby').onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const names = [...Array(solo ? 1 : n)].map((_, k) => f.get(`p${k}`).trim());
    g = G.newGame({ names, ais: solo ? ais : 0, rounds: +f.get('rounds'), diplomacyMin: +f.get('dip') || 5, planningMin: +f.get('plan') || 3, skipTimers: solo || !!f.get('skip'), seed: randomSeed() });
    if (solo) AI.setupAis(g);
    ui.curtain = true; ui.msg = '';
    render();
  };
}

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

function renderDraft() {
  const p = g.players[g.draftIndex];
  if (ui.curtain) return curtain(p.name, 'You will draw 3 domain cards in secret and keep 2.', render);
  const opt = (list, v) => list.map((x) => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('');
  app.innerHTML = `<section class="card narrow">
    <h1 class="screen">${esc(p.name)}: your god</h1>
    <form id="sheet">
      <fieldset><legend>Your cards: keep 2, discard 1</legend>
        <div class="cards">${p.hand.map((d) => `<label class="domain"><input type="checkbox" name="d" value="${esc(d)}" ${p.domains.includes(d) ? 'checked' : ''}><span class="sigil" aria-hidden="true">${DOMAIN_INFO[d]?.[0] || '✦'}</span><span class="dname">${esc(d)}</span><span class="dline">${esc(DOMAIN_INFO[d]?.[1] || '')}</span></label>`).join('')}</div>
        <p class="hint">You may tell others your domains, but never show your cards. You may lie.</p>
      </fieldset>
      <label>God's name <input name="godName" required maxlength="40" value="${esc(p.godName)}"></label>
      <label>Alignment <select name="alignment">${opt(ALIGNMENTS, p.alignment || 'True Neutral')}</select></label>
      <label>Followers (a race like dwarves, or a group like blacksmiths) <input name="followers" maxlength="40" value="${esc(p.followers)}"></label>
      <label>Signature artifact <input name="artifact" maxlength="60" value="${esc(p.artifact)}" placeholder="e.g. the Scythe of Dusk"></label>
      <div class="row">
        <label>Strongest terrain <select name="strong">${opt(GOD_TERRAINS, p.strong)}</select></label>
        <label>Weakest terrain <select name="weak">${opt(GOD_TERRAINS, p.weak || 'island')}</select></label>
      </div>
      <label>Lore (optional, any length) <textarea name="lore" rows="4">${esc(p.lore)}</textarea></label>
      <p class="error" id="err" role="alert"></p>
      <button class="primary">Done: hide my sheet</button>
    </form></section>`;
  document.getElementById('sheet').onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const picks = f.getAll('d');
    if (picks.length !== 2) { document.getElementById('err').textContent = 'Keep exactly 2 domains.'; return; }
    Object.assign(p, { domains: picks, discarded: p.hand.find((d) => !picks.includes(d)) });
    for (const k of ['godName', 'alignment', 'followers', 'artifact', 'strong', 'weak', 'lore']) p[k] = String(f.get(k)).trim();
    g.draftIndex++;
    ui.curtain = true;
    AI.skipAiDraft(g);
    render();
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
    <ul class="unclaimed">${g.unclaimed.map((d) => `<li><strong>${esc(d)}</strong>${UNCLAIMED_EFFECTS[d] ? `: ${esc(UNCLAIMED_EFFECTS[d])}` : ': an empty throne any god may claim.'}</li>`).join('')}</ul>
    ${g.unclaimed.includes('Time') ? `<p><strong>Time is unclaimed:</strong> this Age of Gods lasts ${g.rounds} rounds.</p>` : ''}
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
    <div style="width:${ui.zoom}%">${renderMap(g.world, { players: g.players, states: g.states, selected: ui.selected, cursor: ui.cursor, event: g.phase === 'event' ? g.event?.hex : null, ...opts })}</div></div>
    <div class="maptools"><label>Zoom <input type="range" id="zoom" min="100" max="300" step="25" value="${ui.zoom}"></label>
    <details class="legend" id="mapkey" ${ui.keyClosed ? '' : 'open'}><summary>Map key</summary><div class="keygrid">${MAP_KEY.map((g) => `<table class="keytable"><caption>${esc(g.group)}</caption><thead><tr><th scope="col">Symbol</th><th scope="col">Meaning</th></tr></thead><tbody>${g.items.map((k) => `<tr><td>${k.svg}</td><th scope="row">${esc(k.label)}${k.note ? `<span class="hint">${esc(k.note)}</span>` : ''}</th></tr>`).join('')}</tbody></table>`).join('')}</div></details></div>
    <div class="hextip card tight" id="hextip" hidden></div>`;
}

const hexOpts = () => ({ players: g.players, states: g.states, artifacts: g.artifacts, reveal: g.stage === 'end' });

// What is on a hex, as a card: title, terrain line, then one row per thing with the same marker the map draws.
function hexCard(i) {
  const f = hexFacts(g.world, i, hexOpts());
  return `<div class="hexhead">${f.biome}<div><strong>${esc(f.title)}</strong><div class="hint">${esc(f.sub)}</div></div></div>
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
      live.textContent = describeHex(w, ui.cursor, hexOpts());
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
  document.getElementById('mapkey').ontoggle = (e) => { ui.keyClosed = !e.target.open; };
  document.getElementById('zoom').oninput = (e) => { ui.zoom = +e.target.value; m.firstElementChild.style.width = `${ui.zoom}%`; };
}

function renderPlay() {
  const planning = g.phase === 'planning';
  const pid = g.planIndex;
  if (planning && ui.curtain) return curtain(g.players[pid].name, 'Plan your orders in secret.', () => { if (!g.skipTimers) startTimer(g.planningMin); render(); });
  const marked = planning ? new Set(G.ordersFor(g, pid).map((o) => o.hex)) : new Set();
  const era = G.era(g);
  app.innerHTML = `<div class="game">
    <section class="mapcol" aria-label="World map">${mapPanel({ marked })}
      ${planning ? '' : `<div class="below">${scoreboard()}${chronicle()}</div>`}</section>
    <aside class="side">
      <header class="card tight roundbar"><h1 class="sr-only">Godstein, round ${g.round}</h1><div><strong>Round ${g.round} of ${g.rounds}</strong> · Years ${G.years(g.round)} · ${era[0].toUpperCase() + era.slice(1)} era
        <span id="timer" class="timer" aria-live="off"></span></div>${phaseTracker()}</header>
      <section class="card phase" id="phase">${phasePanel()}</section>
      <section class="card tight" id="hexinfo" aria-live="polite">${ui.selected === null ? '<p class="hint">Point at a hex to see what is there; click to select it.</p>' : hexCard(ui.selected)}</section>
      ${menu(`<button id="newgame" class="ghost">${ui.confirmNew ? 'Really abandon this game?' : 'New game'}</button>`)}
    </aside></div>`;
  bindMap((cursorOnly) => {
    if (cursorOnly) { document.getElementById('map').firstElementChild.innerHTML = renderMap(g.world, { players: g.players, states: g.states, selected: ui.selected, cursor: ui.cursor, marked, event: g.phase === 'event' ? g.event?.hex : null }); return; }
    render();
    document.getElementById('map').focus();
  });
  bindPhase();
  bindExports();
  document.getElementById('newgame').onclick = () => {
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
      return `<h2>What happened</h2><ul class="results">${(g.lastResults || []).map((t) => `<li>${esc(t)}</li>`).join('') || '<li>The gods rested.</li>'}</ul>
        <button class="primary" data-next>${g.round >= g.rounds ? 'End the Age of Gods' : `Begin round ${g.round + 1}`}</button>`;
  }
  return '';
}

function soloDiplomacy() {
  const me = g.players.find((p) => !p.ai).id;
  const mood = { friendly: 'seems friendly', neutral: 'is wary of you', rival: 'is hostile' };
  const row = (a) => {
    const offer = (g.offers || []).some((o) => o.from === a.id);
    const act = G.hasPact(g, me, a.id) ? '<em>pact sworn</em>'
      : offer ? `<button data-accept="${a.id}">Accept their pact offer</button>`
      : (g.asked || []).includes(a.id) ? '<span class="hint">refused this round</span>'
      : `<button data-pact="${a.id}">Propose a pact</button>`;
    return `<li>${chip(a)} <strong>${god(a.id)}</strong> ${mood[AI.stance(g, a.id, me)]}. ${act}</li>`;
  };
  return `<h2>Diplomacy</h2><p>The AI gods' domains are hidden. Their mood toward you is the only clue.</p>
    <ul class="pacts">${g.players.filter((p) => p.ai).map(row).join('')}</ul>
    ${ui.dip ? `<p role="status">${esc(ui.dip)}</p>` : ''}
    <p class="hint">In a pact, neither god attacks the other. Some gods always keep their word; some break it when it suits them. Breaking one yourself makes enemies.</p>
    <button class="primary" data-next>End diplomacy: start planning</button>`;
}

function planningPanel() {
  const pid = g.planIndex;
  const p = g.players[pid];
  const b = G.budget(g, pid);
  const orders = G.ordersFor(g, pid);
  const sel = ui.selected;
  const shapeOpts = [...Object.entries(RELIEF), ...Object.entries(BIOMES).filter(([, v]) => !v.water)].map(([k, v]) => `<option value="${k}">${esc(v.name)}</option>`).join('');
  return `<h2>${chip(p)} ${esc(p.godName)}: plan in secret</h2>
    <p class="hint">${esc(p.name)} · Domains: <strong>${p.domains.map(esc).join(' & ')}</strong> · Strongest ${esc(p.strong)}, weakest ${esc(p.weak)}${p.chosen ? ` · Chosen people: ${esc(g.world.peoples.find((x) => x.id === p.chosen)?.name)}` : ''}</p>
    ${p.secrets.length ? `<details open><summary>Your secrets</summary><ul>${p.secrets.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></details>` : ''}
    <p><strong>Actions ${b.actions}/${G.MAX_ACTIONS}</strong> · Hexes ${b.hexes}/${G.MAX_HEXES}</p>
    <ol class="orders">${orders.map((o, k) => `<li>${esc(ACTIONS[o.type].name)} at ${hexLabel(g.world, o.hex)}${o.detail ? `: ${esc(o.detail)}` : ''}${o.cost > 1 ? ` (${o.cost} actions)` : ''}
      <button class="ghost" data-del="${k}" aria-label="Remove order ${k + 1}">✕</button></li>`).join('')}</ol>
    ${sel === null ? '<p>Select a hex on the map to give an order there.</p>' : `
    <form id="order">
      <p>Order at <strong>${hexLabel(g.world, sel)}</strong></p>
      <label>Action <select name="type" id="otype">${Object.entries(ACTIONS).map(([k, a]) => { const err = G.checkOrder(g, pid, k, sel); return `<option value="${k}" ${err ? 'disabled' : ''} title="${esc(err || a.help)}">${esc(a.name)} (${G.actionCost(g, pid, k, sel)})${err ? ' — not here' : ''}</option>`; }).join('')}</select></label>
      <p class="hint" id="ohelp"></p>
      <label id="odetail">Name or details <input name="detail" maxlength="200"></label>
      <label id="oshape" hidden>Shape into <select name="shape">${shapeOpts}</select></label>
      <label id="olegend" hidden>Kind <select name="kind">${LEGEND_KINDS.map((k) => `<option>${k}</option>`).join('')}</select></label>
      <p class="error" id="err" role="alert"></p>
      <button>Add order</button>
    </form>`}
    <p class="row"><button class="primary" data-next>Submit orders${pid < g.players.length - 1 && !g.players[pid + 1].ai ? ` and pass to ${esc(g.players[pid + 1].name)}` : ''}</button>
      ${g.solo && !orders.length ? '<button id="autoplan" title="Uses the same rules as the AI gods, from your domains">Let the AI plan for me</button>' : ''}</p>`;
}

function bindPhase() {
  for (const b of app.querySelectorAll('[data-next]')) b.onclick = () => {
    const was = g.phase;
    AI.advance(g);
    ui.dip = '';
    if (was === 'planning') { ui.curtain = true; ui.selected = null; ui.cursor = null; }
    stopTimer();
    render();
  };
  document.getElementById('starttimer')?.addEventListener('click', () => startTimer(g.diplomacyMin));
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
  const settled = (c) => say(`${hexLabel(g.world, c.hex)}: ${c.rolls ? `rolls ${c.rolls.map((r) => `${G.godName(g, r.p)} ${r.roll}`).join(', ')}. ` : ''}${c.winner === 'all' ? 'All orders stand' : `${G.godName(g, c.winner)} prevails`}.`);
  for (const b of app.querySelectorAll('[data-roll]')) b.onclick = () => { const c = g.clashes[+b.dataset.roll]; G.rollOff(g, c); render(); settled(c); };
  for (const b of app.querySelectorAll('[data-win]')) b.onclick = () => { const [k, w] = b.dataset.win.split(':'); g.clashes[+k].winner = w === 'all' ? 'all' : +w; render(); settled(g.clashes[+k]); };
  for (const b of app.querySelectorAll('[data-del]')) b.onclick = () => { G.ordersFor(g, g.planIndex).splice(+b.dataset.del, 1); render(); };
  const form = document.getElementById('order');
  if (!form) return;
  const type = document.getElementById('otype');
  if (type.selectedOptions[0]?.disabled) type.value = [...type.options].find((o) => !o.disabled)?.value || '';
  const sync = () => {
    const t = type.value;
    document.getElementById('ohelp').textContent = ACTIONS[t]?.help || 'You have no actions left for this hex.';
    document.getElementById('oshape').hidden = t !== 'shape';
    document.getElementById('olegend').hidden = t !== 'legend';
    document.getElementById('odetail').hidden = ['shape', 'fortify', 'attack'].includes(t);
  };
  type.onchange = sync; sync();
  form.onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const t = f.get('type');
    if (!t) return;
    const detail = t === 'shape' ? f.get('shape') : t === 'legend' ? `${f.get('kind')}: ${f.get('detail')}` : f.get('detail');
    const err = G.addOrder(g, g.planIndex, t, ui.selected, detail);
    if (err) { document.getElementById('err').textContent = err; return; }
    render();
    say(`Order added: ${ACTIONS[t].name} at ${hexLabel(g.world, ui.selected)}.`);
  };
}

function scoreboard() {
  const s = G.scores(g);
  const top = Math.max(1, ...g.players.map((p) => s[p.id].power));
  return `<section class="card tight"><h3>Divine Power</h3><table class="scores"><thead><tr><th scope="col">God</th><th scope="col">Power</th><th scope="col">Settl.</th><th scope="col">States</th><th scope="col">Land</th></tr></thead><tbody>
    ${g.players.map((p) => `<tr><th scope="row">${chip(p)} ${esc(p.godName)}</th><td><span class="bar" style="--c:${p.color};--w:${(s[p.id].power / top) * 100}%">${s[p.id].power}</span></td><td>${s[p.id].settlements}</td><td>${s[p.id].states}</td><td>${Math.round(s[p.id].share * 100)}%</td></tr>`).join('')}
    </tbody></table><p class="hint">A god whose states hold 25% of the land wins by dominance.</p></section>`;
}

function chronicle() {
  const items = g.log.slice(-40).reverse();
  return `<details class="card tight"><summary>Chronicle (${g.log.length} entries)</summary><ul class="log">${items.map((e) => `<li class="k-${esc(e.kind)}"><span class="hint">R${e.round}</span> ${esc(e.text)}</li>`).join('')}</ul></details>`;
}

// Save and export actions, folded away so the phase panel leads the sidebar.
const menu = (extra) => `<details class="card tight menu" ${ui.confirmNew || g.stage === 'end' ? 'open' : ''}><summary>Save, export &amp; new game</summary><div class="row">${exportButtons()}${extra}</div></details>`;

function exportButtons() {
  return `<button data-exp="md">Download setting (Markdown)</button><button data-exp="json">Save game file (JSON)</button><button data-exp="svg">Download map (SVG)</button>`;
}

function bindExports() {
  const name = `godstein-${g.world?.seed || 'game'}`;
  for (const b of app.querySelectorAll('[data-exp]')) b.onclick = () => {
    if (b.dataset.exp === 'md') download(`${name}.md`, toMarkdown(g), 'text/markdown');
    if (b.dataset.exp === 'json') download(`${name}.json`, JSON.stringify(g, null, 1), 'application/json');
    if (b.dataset.exp === 'svg') download(`${name}.svg`, renderMap(g.world, { players: g.players, states: g.states, reveal: g.stage === 'end' }), 'image/svg+xml');
  };
}

// ---------- End ----------

function renderEnd() {
  stopTimer();
  const s = G.scores(g).sort((a, b) => b.power - a.power);
  app.innerHTML = `<div class="game">
    <section class="mapcol" aria-label="World map">${mapPanel({ reveal: true })}</section>
    <aside class="side">
      <section class="card"><h1 class="screen">The Age of Gods is over</h1><p class="lead">${esc(g.winner?.text || '')}</p>
      <table class="scores"><thead><tr><th scope="col">God</th><th scope="col">Power</th><th scope="col">Followers</th><th scope="col">Legacy</th><th scope="col">Domains</th></tr></thead><tbody>
      ${s.map((x) => { const p = g.players[x.id]; return `<tr><th scope="row">${chip(p)} ${esc(p.godName)}<br><span class="hint">${esc(p.name)}</span></th><td>${x.power}</td><td>${x.followers}</td><td>${x.artifacts + x.wonders + x.legends}</td><td>${p.domains.map(esc).join(' & ')}</td></tr>`; }).join('')}
      </tbody></table>
      <p class="hint">Hidden wonders and sealed evils are now shown on the map. The setting export has the whole history.</p></section>
      ${menu('<button id="newgame" class="ghost">New game</button>')}
      ${chronicle()}
    </aside></div>`;
  bindMap(() => render());
  bindExports();
  document.getElementById('newgame').onclick = () => { localStorage.removeItem(KEY); g = null; render(); };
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

render();
