// Domain powers, the swap pool, thrones, legends, artifacts and joint attacks on evils. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import { ACTIONS, DOMAINS, HIDDEN_THRONES, DOMAIN_POWERS, UNCLAIMED_EFFECTS, PEOPLE_TRAITS, ARTIFACT_EFFECTS } from '../js/data.js';
import { isLand, neighbors } from '../js/world.js';

function setup(seed = 'powers', domains) {
  const g = G.newGame({ names: ['Ana', 'Bo', 'Cy'], rounds: 8, seed });
  g.players.forEach((p, k) => { G.keepDomains(g, k, domains?.[k] || p.hand.slice(0, 2)); p.godName = `God ${p.name}`; p.people = { name: `${p.name}folk`, race: 'Elves' }; });
  G.finishKeep(g);
  G.resolveSwap(g);
  G.finishDraft(g);
  G.chooseMap(g, g.mapSeeds[0]);
  for (const c of G.powers(g)) c.feature = null; // they act on their own, which would stir the dice
  g.phase = 'planning';
  return g;
}
const town = (g, pid, cell, fort = 0) => { cell.settlement = { name: `T${cell.i}`, god: pid, people: 'humans-north', fort, state: null, capital: false, founded: 1 }; return cell; };
const flat = (g) => g.world.cells.filter((c) => isLand(c) && c.relief === 'lowland' && !c.feature && !c.settlement && !c.river && neighbors(g.world, c.i).every((n) => isLand(g.world.cells[n])));
// Two more towns beside home, so a state can be founded there.
const realm = (g, pid, home) => { for (const n of neighbors(g.world, home.i).map((i) => g.world.cells[i]).filter((c) => isLand(c) && !c.settlement).slice(0, 2)) town(g, pid, n); };
const resolve = (g) => { g.clashes = G.findClashes(g); for (const c of g.clashes) c.winner = 'all'; return G.resolveRound(g); };

test('the rules data covers every domain', () => {
  for (const d of DOMAINS) {
    assert.ok(UNCLAIMED_EFFECTS[d], `${d} has an unclaimed effect`);
    assert.ok(DOMAIN_POWERS[d] && ACTIONS[DOMAIN_POWERS[d].action]?.domain === d, `${d} has its own action`);
    assert.ok(Object.values(PEOPLE_TRAITS).some((t) => t.domain === d), `${d} has a people trait`);
    assert.ok(Object.values(ARTIFACT_EFFECTS).some((t) => t.domain === d), `${d} has an artifact effect`);
  }
});

test('two gods picking the same pool domain both miss it, and half the empty thrones are hidden at the start', () => {
  const g = G.newGame({ names: ['Ana', 'Bo', 'Cy'], seed: 'swap' });
  g.players.forEach((p, k) => G.keepDomains(g, k, p.hand.slice(0, 2)));
  G.finishKeep(g);
  const prize = g.pool[2];
  g.players[0].swap = { take: prize, give: g.players[0].domains[0] };
  g.players[1].swap = { take: prize, give: g.players[1].domains[1] };
  const other = g.pool[0];
  g.players[2].swap = { take: other, give: g.players[2].domains[0] };
  const before = [...g.players[2].domains];
  G.resolveSwap(g);
  assert.ok(!g.players[0].domains.includes(prize) && !g.players[1].domains.includes(prize));
  assert.ok(g.players[2].domains.includes(other) && !g.players[2].domains.includes(before[0]));
  assert.ok(g.pool.includes(before[0]), 'the traded-away domain returns to the pool');
  G.finishDraft(g);
  G.chooseMap(g, g.mapSeeds[0]);
  assert.ok(g.unclaimed.includes(prize));
  const thrones = g.world.cells.filter((c) => c.feature?.type === 'throne');
  assert.equal(thrones.length, Math.round(g.unclaimed.length * HIDDEN_THRONES));
  assert.ok(thrones.every((c) => c.feature.hidden && g.unclaimed.includes(c.feature.domain)));
  assert.equal(new Set(thrones.map((c) => c.feature.domain)).size, thrones.length);
  const [throne] = thrones, d = throne.feature.domain;
  // Settle next to it: the throne is found, then claimed.
  g.phase = 'planning';
  const spot = neighbors(g.world, throne.i).map((n) => g.world.cells[n]).find((c) => isLand(c) && !c.feature && c.relief !== 'mountains');
  town(g, 0, spot);
  g.players[0].known.push(throne.i);
  assert.equal(G.addOrder(g, 0, 'claim', throne.i), null);
  resolve(g);
  assert.ok(g.players[0].domains.includes(d) && !g.unclaimed.includes(d));
  assert.equal(G.scores(g)[0].thrones, 1);
});

test('a throne taken by a god that already holds 3 domains gives 1 Divine Power and hides elsewhere', () => {
  const g = setup('overflow-2');
  g.players[0].domains = ['Peace', 'Order', 'Life'];
  const [home] = flat(g);
  town(g, 0, home);
  const at = neighbors(g.world, home.i).map((n) => g.world.cells[n]).find((c) => isLand(c) && !c.feature && !c.settlement);
  at.feature = { type: 'throne', domain: 'War', hidden: false };
  g.players[0].known.push(at.i);
  const favor = g.players[0].favor || 0;
  assert.equal(G.addOrder(g, 0, 'claim', at.i), null);
  assert.match(resolve(g).join(' '), /gives 1 Divine Power and vanishes/);
  assert.equal(g.players[0].domains.length, 3);
  assert.ok((g.players[0].favor || 0) >= favor + 1);
  const moved = g.world.cells.find((c) => c.feature?.type === 'throne' && c.feature.domain === 'War');
  assert.ok(moved && moved !== at && moved.feature.hidden, 'the throne hides somewhere else');
});

test('every domain action resolves and changes something', () => {
  for (const d of DOMAINS) {
    const g = setup(`act-${d}`);
    g.players[0].domains = [d, 'Order' === d ? 'Peace' : 'Order'];
    const land = flat(g);
    const home = town(g, 0, land[0], 1);
    const foe = town(g, 1, g.world.cells.find((c) => c !== home && isLand(c) && !c.settlement && G.checkOrder(g, 0, 'attack', c.i) !== null && Math.abs(c.c - home.c) <= 1 && Math.abs(c.r - home.r) === 2) || land[1], 2);
    g.artifacts.push({ id: 99, name: 'Thing', effect: 'crown', god: 1, hex: foe.i });
    if (d === 'Order') { g.orders = {}; realm(g, 0, home); G.addOrder(g, 0, 'state', home.i); resolve(g); g.phase = 'planning'; }
    if (d === 'Darkness') foe.settlement.fort = 0;
    if (d === 'Death') home.feature = null, land[3].feature = { type: 'ruins', explored: true };
    const ring = neighbors(g.world, home.i).map((n) => g.world.cells[n]).filter((c) => isLand(c) && !c.settlement);
    if (d === 'Spirit') ring[0].people = 'humans-south';
    const type = DOMAIN_POWERS[d].action;
    const hex = [home, foe, ...ring, land[2], land[3], ...land.slice(4)].find((c) => G.checkOrder(g, 0, type, c.i) === null);
    assert.ok(hex, `${d}: ${type} has a legal target (${G.checkOrder(g, 0, type, foe.i)})`);
    const before = JSON.stringify([g.world.cells, g.players, g.artifacts, g.pacts]);
    g.orders = {};
    assert.equal(G.addOrder(g, 0, type, hex.i, ''), null);
    const out = resolve(g);
    assert.ok(out.length, `${d} logged a result`);
    assert.notEqual(JSON.stringify([g.world.cells, g.players, g.artifacts, g.pacts]), before, `${d}: ${type} changed the game`);
    g.players[2].domains = DOMAINS.filter((x) => x !== d).slice(0, 2);
    assert.match(G.checkOrder(g, 2, type, hex.i) || '', /Only a god of/, `${type} needs ${d}`);
  }
});

test('gods attacking the same awake evil fight together, and a failed strike wounds it', () => {
  const g = setup('evil');
  const land = flat(g);
  const lair = land[5];
  lair.feature = { type: 'evil', name: 'the Worm', awake: true, hidden: false, threat: 6 };
  for (const pid of [0, 1]) { assert.equal(G.addOrder(g, pid, 'attack', lair.i), null); while (G.addOrder(g, pid, 'attack', lair.i) === null); }
  assert.equal(G.findClashes(g).length, 0, 'no clash on a shared enemy');
  const out = resolve(g).join(' ');
  assert.match(out, /together/);
  const f = lair.feature;
  assert.ok(f.sealed || f.threat < 7, 'sealed, or wounded before it grows');
  if (f.sealed) assert.equal(g.evilsDefeated.length, 2, 'both gods score');
});

test('legends act every round, and artifacts carry their effect', () => {
  const g = setup('legend');
  g.unclaimed = []; // no Twilight raids or Psychic madness to cut the legend short
  const land = flat(g);
  const home = town(g, 0, land[0], 0);
  const monster = neighbors(g.world, home.i).map((n) => g.world.cells[n]).find((c) => isLand(c) && !c.settlement);
  monster.feature = { type: 'monster', name: 'horde' };
  G.addOrder(g, 0, 'legend', home.i, 'hero: Aldric');
  const out = resolve(g).join(' ');
  assert.match(out, /hero, Aldric, rises/);
  assert.match(out, /The hero Aldric (rides out|fights|trains)/);
  const d0 = G.defense(g, home.i);
  g.artifacts.push({ id: 50, name: 'Aegis', effect: 'ward', god: 0, hex: home.i });
  assert.equal(G.defense(g, home.i), d0 + 2, 'a ward artifact adds 2 defense');
  g.players[0].traits = ['berserkers'];
  assert.equal(G.defense(g, home.i), d0 + 1, 'berserkers pay 1 defense');
});

test('a legend raised among tribes makes its home in the nearest settlement and lives out its rounds', () => {
  const g = setup('legend-tribe');
  g.unclaimed = []; // no Twilight raids or Psychic madness to cut the legend short
  const land = flat(g);
  const home = town(g, 0, land[0], 0);
  g.players[0].chosen = 'humans-north';
  const camp = land.find((c) => c.i !== home.i && !neighbors(g.world, home.i).includes(c.i) && !c.settlement);
  camp.people = 'humans-north';
  g.world.peoples.find((p) => p.id === 'humans-north').god = 0;
  assert.equal(G.addOrder(g, 0, 'legend', camp.i, 'prophet: Wren'), null);
  const out = resolve(g).join(' ');
  assert.match(out, new RegExp(`makes their home in ${home.settlement.name}`));
  const l = g.legends.find((x) => x.name === 'Wren');
  assert.equal(l.hex, home.i);
  assert.ok(l.alive, 'still alive after the round it rose');
  for (const c of g.world.cells) if (c.settlement?.god === 0) c.settlement = null;
  assert.match(G.checkOrder(g, 0, 'legend', camp.i), /settlements to call home/);
});

test('a would-be god slain by a god hands over its throne', () => {
  const g = setup('pretender');
  const land = flat(g);
  town(g, 0, land[0]);
  const d = G.riteDomains(g)[0];
  const spot = neighbors(g.world, land[0].i).map((n) => g.world.cells[n]).find((c) => isLand(c) && !c.settlement);
  spot.feature = { type: 'pretender', name: 'the Wyrm', domain: d, ascends: 5 };
  let tries = 0;
  while (spot.feature && tries++ < 20) { g.orders = {}; for (let k = 0; k < 3; k++) G.addOrder(g, 0, 'attack', spot.i); resolve(g); }
  assert.ok(g.players[0].domains.includes(d), 'the slayer claims the domain');
});

test('old saves load with the new fields filled in', () => {
  const g = setup('old');
  for (const p of g.players) { delete p.traits; delete p.favor; delete p.known; delete p.people; }
  delete g.pool;
  G.migrate(g);
  assert.ok(g.players.every((p) => Array.isArray(p.traits) && p.favor === 0 && p.people));
  assert.doesNotThrow(() => G.scores(g));
});

test('a domain action can\'t be stacked on one hex in a round', () => {
  const g = setup('law', [['Order', 'Peace']]);
  const home = town(g, 0, flat(g)[0]);
  realm(g, 0, home);
  assert.equal(G.addOrder(g, 0, 'state', home.i), null);
  resolve(g);
  g.phase = 'planning';
  assert.equal(G.addOrder(g, 0, 'law', home.i), null);
  assert.match(G.addOrder(g, 0, 'law', home.i), /already ordered/);
});

test('an endless age runs past 10 rounds and ends by target, dominance or by hand', () => {
  const g = G.newGame({ names: ['Ana', 'Bo', 'Cy'], rounds: 0, seed: 'endless' });
  g.players.forEach((p, k) => { G.keepDomains(g, k, p.hand.slice(0, 2)); p.godName = `God ${p.name}`; });
  G.finishKeep(g); G.resolveSwap(g); G.finishDraft(g);
  assert.equal(g.rounds, 0, 'Time unclaimed does not roll a length for an endless age');
  G.chooseMap(g, g.mapSeeds[0]);
  for (const c of G.powers(g)) c.feature = null; // in 12 idle rounds one would become a god
  while (g.round < 12 && g.stage === 'play') G.nextPhase(g);
  assert.equal(g.stage, 'play');
  assert.equal(G.era(g), 'late');
  assert.equal(G.checkVictory(g), null);
  g.players[1].favor++; // nobody acted, so break the dead heat
  G.endAge(g);
  assert.equal(g.stage, 'end');
  assert.match(g.winner.text, /most Divine Power/);
  assert.equal(g.winner.id, 1);
});
