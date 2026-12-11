// Lesser powers: placement, courting, patrons and boons. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import { generateWorld, isLand, neighbors, distance } from '../js/world.js';

function setup(seed = 'powers-a') {
  const g = G.newGame({ names: ['Ana', 'Bo', 'Cy'], rounds: 10, seed });
  g.players.forEach((p, k) => { G.keepDomains(g, k, p.hand.slice(0, 2)); p.godName = `God ${p.name}`; p.people = { name: `${p.name}folk`, race: 'Humans' }; });
  G.finishKeep(g); G.resolveSwap(g); G.finishDraft(g); G.chooseMap(g, g.mapSeeds[0]);
  g.round = 2; g.phase = 'planning';
  return g;
}
const resolve = (g) => { g.clashes = G.findClashes(g); for (const c of g.clashes) c.winner = 'all'; const out = G.resolveRound(g).join('\n'); g.round++; g.phase = 'planning'; return out; };
// A titan on a hex, and a walled town of the god beside it.
function titanBeside(g, pid) {
  const c = g.world.cells.find((x) => isLand(x) && x.relief === 'lowland' && !x.feature && !x.settlement && neighbors(g.world, x.i).every((n) => isLand(g.world.cells[n]) && !g.world.cells[n].settlement && !g.world.cells[n].feature));
  c.feature = { type: 'power', kind: 'titan', name: 'the Old Titan', favor: {}, patron: null };
  const t = g.world.cells[neighbors(g.world, c.i)[0]];
  t.settlement = { name: 'Foot', god: pid, people: 'humans-north', fort: 3, state: null, capital: false, founded: 1, buildings: [] };
  return [c, t];
}

test('maps get 1 lesser power for every 3 gods', () => {
  for (let s = 0; s < 10; s++) assert.equal(generateWorld(`p-${s}`, 6).cells.filter((c) => c.feature?.type === 'power').length, 2);
});

test('courting raises favour; at 3 the god becomes patron, gains 2 Divine Power and the boon', () => {
  const g = setup();
  const [titan, foot] = titanBeside(g, 0);
  assert.match(G.checkOrder(g, 1, 'court', titan.i) || '', /settlement within 3/);
  for (let k = 0; k < 3; k++) { G.addOrder(g, 0, 'court', titan.i); var out = resolve(g); }
  assert.equal(titan.feature.favor[0], 3);
  assert.match(out, /takes God Ana as its patron/);
  const p0 = G.scores(g)[0].power;
  titan.feature.patron = null;
  assert.equal(p0 - G.scores(g)[0].power, 2);
  titan.feature.patron = 0;
  const walls = foot.settlement.fort;
  G.addOrder(g, 0, 'fortify', foot.i);
  const log = resolve(g);
  // Lairs and deeds may move the walls later in the round: count them out.
  const lost = (log.match(/batters Foot \(−1 wall/g) || []).length, gained = (log.match(/Foot raise new walls/g) || []).length;
  assert.equal(foot.settlement.fort, walls + 2 - lost + gained, 'the titan adds a wall to Fortify');
});

test('a rival must outbid the patron, not match it', () => {
  const g = setup('outbid');
  const [titan] = titanBeside(g, 0);
  titan.feature.favor = { 0: 3 }; titan.feature.patron = 0;
  titan.feature.favor[1] = 3;
  resolve(g);
  assert.equal(titan.feature.patron, 0);
  titan.feature.favor[1] = 4;
  assert.match(resolve(g), /takes God Bo as its patron/);
});
