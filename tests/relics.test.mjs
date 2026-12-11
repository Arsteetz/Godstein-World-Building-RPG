// Relic types and cursed relics. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import { relicType } from '../js/data.js';
import { isLand, neighbors } from '../js/world.js';

function setup(seed = 'relics') {
  const g = G.newGame({ names: ['Ana', 'Bo'], rounds: 8, seed });
  g.players.forEach((p, k) => { G.keepDomains(g, k, p.hand.slice(0, 2)); p.godName = `God ${p.name}`; p.people = { name: `${p.name}folk`, race: 'Humans' }; });
  G.finishKeep(g); G.resolveSwap(g); G.finishDraft(g); G.chooseMap(g, g.mapSeeds[0]);
  g.phase = 'planning';
  return g;
}
const home = (g) => {
  const c = g.world.cells.find((x) => isLand(x) && x.relief === 'lowland' && !x.feature && !x.settlement && neighbors(g.world, x.i).every((n) => isLand(g.world.cells[n])));
  c.settlement = { name: 'Home', god: 0, people: 'humans-north', fort: 0, state: null, capital: false, founded: 1, buildings: [] };
  return c;
};
const resolve = (g) => { g.clashes = G.findClashes(g); for (const c of g.clashes) c.winner = 'all'; return G.resolveRound(g); };

test('a relic name gives away its type, and a name with no telling word makes a jewel', () => {
  assert.equal(relicType('the Drowned Bell'), 'instrument');
  assert.equal(relicType('Scythe of Dusk'), 'weapon');
  assert.equal(relicType('the Aegis of Morn'), 'armor');
  assert.equal(relicType('Whatsit'), 'jewel');
});

test('armor adds defense, a jewel adds power, and regalia only in a capital', () => {
  const g = setup(); const h = home(g);
  const d0 = G.defense(g, h.i), p0 = G.scores(g)[0].power;
  g.artifacts.push({ id: 90, name: 'Aegis', effect: 'beacon', type: 'armor', god: 0, hex: h.i, round: 1 });
  assert.equal(G.defense(g, h.i), d0 + 1);
  const p1 = G.scores(g)[0].power;
  g.artifacts[g.artifacts.length - 1].type = 'jewel';
  assert.equal(G.scores(g)[0].power, p1 + 1, 'a jewel is worth 1 more than armor');
  g.artifacts[g.artifacts.length - 1].type = 'regalia';
  assert.equal(G.scores(g)[0].power, p1, 'regalia outside a capital adds nothing');
  h.settlement.capital = true;
  assert.ok(G.scores(g)[0].power > p0);
});

test('a cursed relic drains Devotion unless a temple holds it', () => {
  const g = setup('curse'); const h = home(g);
  g.artifacts.push({ id: 91, name: 'the Black Pearl', effect: 'beacon', type: 'jewel', cursed: true, god: 0, hex: h.i, round: 1 });
  const out = resolve(g).join(' ');
  assert.match(out, /curse on the Black Pearl gnaws/);
  h.settlement.buildings = ['temple'];
  g.phase = 'planning';
  assert.doesNotMatch(resolve(g).join(' '), /curse on the Black Pearl/);
});

test('an artifact order can name its type, and old saves get one from the name', () => {
  const g = setup('order'); const h = home(g);
  G.addOrder(g, 0, 'artifact', h.i, 'beacon|the Horn of Ash|key');
  resolve(g);
  assert.equal(g.artifacts.find((a) => a.name === 'the Horn of Ash')?.type, 'key');
  g.artifacts.push({ id: 92, name: 'the Old Cup', god: null, hex: null });
  G.migrate(g);
  assert.equal(g.artifacts.at(-1).type, 'vessel');
});
