// Mortal agency: buildings, unbidden legends, archmagi, cults and wars peoples start on their own. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import { isLand, neighbors, distance } from '../js/world.js';
import { MORTAL_DEEDS, MORTAL_MOVES } from '../js/data.js';

function setup(seed, domains) {
  const g = G.newGame({ names: ['Ana', 'Bo', 'Cy'], rounds: 30, seed });
  g.players.forEach((p, k) => { G.keepDomains(g, k, domains?.[k] || ['Peace', 'Life']); p.godName = `God ${p.name}`; p.people = { name: `${p.name}folk`, race: 'Elves' }; });
  G.finishKeep(g); G.resolveSwap(g); G.finishDraft(g);
  G.chooseMap(g, g.mapSeeds[0]);
  g.unclaimed = []; // no wild beasts, storms or dusk raids getting in the way
  g.phase = 'planning';
  return g;
}
const town = (g, pid, cell, fort = 0) => { cell.settlement = { name: `T${cell.i}`, god: pid, people: 'humans-north', fort, state: null, capital: false, founded: 1 }; return cell; };
const flat = (g) => g.world.cells.filter((c) => isLand(c) && c.relief === 'lowland' && !c.feature && !c.settlement && !c.river);
const resolve = (g) => { g.clashes = G.findClashes(g); for (const c of g.clashes) c.winner = 'all'; const out = G.resolveRound(g); g.round++; g.phase = 'planning'; return out.join('\n'); };

test('Inspire raises the chosen building; a castle defends and a magic school makes artifacts cheaper', () => {
  const g = setup('inspire');
  const home = town(g, 0, flat(g)[0]);
  const before = G.defense(g, home.i);
  const cost = G.actionCost(g, 0, 'artifact', home.i);
  assert.equal(G.addOrder(g, 0, 'inspire', home.i, 'castle'), null);
  assert.equal(G.addOrder(g, 0, 'inspire', home.i, 'school'), null);
  assert.match(resolve(g), /raise a castle[\s\S]*raise a magic school/);
  assert.deepEqual(home.settlement.buildings, ['castle', 'school']);
  assert.equal(G.defense(g, home.i), before + 2);
  assert.equal(G.actionCost(g, 0, 'artifact', home.i), cost - 1);
  assert.match(G.checkOrder(g, 0, 'inspire', home.i), /at most 2/);
});

test('a cult takes root where another god\'s faith spreads from its temple, and rises unless answered', (t) => {
  const { max } = MORTAL_DEEDS;
  t.after(() => { MORTAL_DEEDS.max = max; });
  MORTAL_DEEDS.max = 0; // no deeds: they can end a cult or plant one of their own
  const calm = (g) => { g.players.forEach((p) => { p.devotion = 5; }); return resolve(g); }; // unanswered prayers would end in apostasy
  const g = setup('temple');
  const land = flat(g);
  const shrine = town(g, 1, land[0]);
  shrine.settlement.buildings = ['temple'];
  for (const c of g.world.cells) if (isLand(c) && distance(g.world, c.i, shrine.i) <= 3) Object.assign(c, { biome: 'grassland', relief: 'lowland' }); // open land, so the faith reaches 3 hexes
  const near = land.filter((c) => distance(g.world, c.i, shrine.i) >= 2 && distance(g.world, c.i, shrine.i) <= 3);
  const [a, b] = near.filter((c, k, all) => all.indexOf(c) === k);
  town(g, 0, a).settlement.founded = 99; town(g, 0, b).settlement.founded = 99; // too young to raise a temple of their own, which would hold the faith back
  for (let k = 0; k < 3; k++) G.spreadFaith(g); // the faith spreads one ring a round
  assert.equal(distance(g.world, a.i, shrine.i) === 2 ? a.faith : b.faith, 1);
  let out = '';
  for (let k = 0; k < 20 && !a.settlement.cult && !b.settlement.cult; k++) out += calm(g);
  const victim = a.settlement.cult ? a : b;
  const other = victim === a ? b : a;
  assert.match(out, /a cult of God Bo takes root/);
  assert.equal(victim.settlement.cult.god, 1);
  // Answered in time, the cult is gone (the temple goes too, so no new cult takes root in its place).
  shrine.settlement.buildings = [];
  assert.equal(G.addOrder(g, 0, 'cult', victim.i), null);
  const stamp = calm(g);
  assert.match(stamp, /stamps out the cult/);
  // A fresh cult may take root the same round; the stamped one is gone either way.
  if (victim.settlement.cult) assert.match(stamp, new RegExp(`cult of .* takes root in God Ana's ${victim.settlement.name}`));
  // Left alone, a cult rises after 2 rounds and the town turns to the god it worships.
  other.settlement.cult = { god: 1, name: 'God Bo', round: g.round };
  victim.settlement.cult = undefined;
  calm(g); calm(g);
  assert.equal(other.settlement.god, 0);
  assert.match(calm(g), /cult of God Bo rises in .*turns to God Bo/); // checked in the log: an apostasy may follow the same round
});

test('a god can call a cult that worships it to rise in a rival\'s town', () => {
  const g = setup('call');
  const [a] = flat(g);
  town(g, 0, a).settlement.cult = { god: 1, name: 'God Bo', round: g.round };
  assert.match(G.checkOrder(g, 2, 'cult', a.i), /worships you/);
  assert.equal(G.addOrder(g, 1, 'cult', a.i), null);
  const out = resolve(g);
  assert.match(out, /calls the (faithful|cult)/);
  if (/breaks from/.test(out)) assert.equal(a.settlement.god, 1);
});

test('an archmage wards its home, founds a magic school and leaves a staff', () => {
  const g = setup('archmage');
  const home = town(g, 0, flat(g)[0]);
  assert.equal(G.addOrder(g, 0, 'legend', home.i, 'archmage: Quill'), null);
  const out = resolve(g);
  assert.match(out, /archmage, Quill, rises/);
  assert.match(out, /founds a magic school/);
  assert.ok(home.settlement.buildings.includes('school'));
  const quill = g.legends.find((l) => l.name === 'Quill');
  quill.born = quill.dies - 1; // too short a span to ascend as a demigod
  for (let k = 0; k < 4; k++) resolve(g);
  assert.ok(g.artifacts.some((a) => a.name === 'the Staff of Quill' && a.hex === home.i));
});

test('warlike peoples march on weak neighbours with no god\'s word, but not across a pact, and Peace peoples never do', () => {
  const g = setup('war', [['War', 'Chaos'], ['Life', 'Nature'], ['Peace', 'Order']]);
  const [a] = flat(g);
  const b = neighbors(g.world, a.i).map((n) => g.world.cells[n]).find((c) => isLand(c) && !c.feature);
  town(g, 0, a, 3).settlement.buildings = ['camp'];
  town(g, 1, b);
  G.makePact(g, 0, 1);
  let out = '';
  // No god orders anything here, so every prayer goes unanswered: hold Devotion steady so apostasy doesn't free a town.
  for (let k = 0; k < 8; k++) { b.settlement.fort = 0; delete a.settlement.cult; delete b.settlement.cult; for (const p of g.players) p.devotion = 5; out += resolve(g); }
  assert.doesNotMatch(out, /With no god's word/);
  G.breakPact(g, 0, 1);
  for (let k = 0; k < 20 && b.settlement.god === 1; k++) { b.settlement.fort = 0; g.bonds = []; delete a.settlement.cult; delete b.settlement.cult; for (const p of g.players) p.devotion = 5; out += resolve(g); }
  assert.match(out, /With no god's word, the .* march .* on God Bo's \w+/);
  // A Peace god's people never start a war.
  const g2 = setup('peace', [['Peace', 'War'], ['Life', 'Nature'], ['Order', 'Forge']]);
  const [c] = flat(g2);
  const d = neighbors(g2.world, c.i).map((n) => g2.world.cells[n]).find((x) => isLand(x) && !x.feature);
  town(g2, 0, c, 3).settlement.buildings = ['camp'];
  town(g2, 1, d);
  let out2 = '';
  for (let k = 0; k < 12; k++) out2 += resolve(g2);
  assert.doesNotMatch(out2, /of \w+ march .* on God Bo's/);
});

test('Devotion: losses lower it, deeds pick by it, and at 0 a town forsakes its god', () => {
  const g = setup('devotion');
  const [a, b] = flat(g).filter((c, k, all) => all.every((x) => x === c || distance(g.world, x.i, c.i) > 0)).slice(0, 2);
  town(g, 0, a, 0).settlement.capital = true;
  town(g, 0, b, 0);
  assert.equal(G.devotion(g, 0), 5);
  // Restless peoples lean to trouble; Fervent ones rarely make it.
  const places = { feud: a, festival: a };
  g.players[0].devotion = 2;
  const restless = G.deedWeights(g, 0, places);
  g.players[0].devotion = 9;
  const fervent = G.deedWeights(g, 0, places);
  assert.ok(restless.feud / restless.festival > 8 * (fervent.feud / fervent.festival));
  // At 0, the least-defended town that isn't a capital breaks away, and Devotion steadies at 3.
  g.players[0].devotion = 0;
  const out = resolve(g);
  assert.match(out, new RegExp(`Apostasy! The people of ${b.settlement.name} forsake God Ana`));
  assert.equal(b.settlement.god, null);
  assert.equal(a.settlement.god, 0, 'the capital stays');
  assert.ok(G.devotion(g, 0) >= 3);
});

test('a spawned people settles down into a hamlet of its own', () => {
  const g = setup('migrate', [['Life', 'Travel'], ['Peace', 'Order'], ['Peace', 'Order']]);
  const land = flat(g);
  const home = town(g, 0, land[0], 3);
  g.players[0].chosen = 'humans-north';
  G.addOrder(g, 0, 'spawn', home.i === land[1].i ? land[2].i : land[1].i, 'Goliaths');
  let out = resolve(g);
  const people = g.world.peoples.find((p) => p.god === 0 && p.race === 'Goliaths');
  assert.ok(people, 'the spawned people exists');
  for (let k = 0; k < 15 && !g.world.cells.some((c) => c.settlement?.people === people.id); k++) out += resolve(g);
  assert.match(out, /Goliaths tribes settle down and build/);
  const hamlet = g.world.cells.find((c) => c.settlement?.people === people.id);
  assert.equal(hamlet.settlement.god, 0, 'the hamlet is its god\'s');
});

test('gods cannot found a settlement next to another, and bigger realms do more deeds', () => {
  const g = setup('gap');
  const [home] = flat(g);
  town(g, 0, home);
  const next = neighbors(g.world, home.i).find((n) => isLand(g.world.cells[n]) && g.world.cells[n].relief !== 'mountains');
  assert.match(G.checkOrder(g, 0, 'settle', next), /Too close/);
  g.players[0].devotion = 5;
  assert.equal(G.deedCount(g, 0, 1), 2);
  assert.equal(G.deedCount(g, 0, 10), 6);
  assert.equal(G.deedCount(g, 0, 40), MORTAL_MOVES * MORTAL_DEEDS.max);
  g.players[0].devotion = 9; // Fervent: two more
  assert.equal(G.deedCount(g, 0, 40), MORTAL_MOVES * (MORTAL_DEEDS.max + 1));
});

test('a faith spreads a ring a round from a holy site, stops at water, loses to a stronger faith and fades without its site', () => {
  const g = setup('faith');
  const w = g.world;
  for (const c of w.cells) if (isLand(c)) Object.assign(c, { biome: 'grassland', relief: 'lowland', river: false, feature: null, landmark: null, settlement: null, faith: null });
  const shrine = town(g, 1, flat(g).find((c) => w.cells.filter((x) => isLand(x) && distance(w, x.i, c.i) <= 4).length >= 55));
  shrine.settlement.buildings = ['temple'];
  const ring = (r) => w.cells.filter((c) => isLand(c) && distance(w, c.i, shrine.i) === r);
  G.spreadFaith(g);
  assert.equal(shrine.faith, 1);
  assert.ok(ring(1).every((c) => c.faith === null), 'one ring a round');
  for (let k = 0; k < 6; k++) G.spreadFaith(g);
  assert.ok(ring(4).every((c) => c.faith === 1), 'reach 5 covers 4 hexes of open land');
  assert.ok(ring(5).every((c) => c.faith !== 1), 'and no further');
  assert.ok(w.cells.filter((c) => !isLand(c)).every((c) => c.faith === null), 'water holds no faith');
  // A rival's temple 2 hexes away holds the hexes where it is stronger.
  const rival = town(g, 2, ring(2)[0]);
  rival.settlement.buildings = ['temple'];
  for (let k = 0; k < 6; k++) G.spreadFaith(g);
  assert.equal(rival.faith, 2);
  assert.equal(shrine.faith, 1);
  shrine.settlement = null; rival.settlement = null;
  G.spreadFaith(g);
  assert.ok(w.cells.every((c) => c.faith === null), 'with no holy site left, the faith fades');
});
