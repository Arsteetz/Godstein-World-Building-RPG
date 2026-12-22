// The Lesser powers bot (trial): powers that seek godhood and children, and gods that hold them down. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import { planTurn } from '../js/ai.js';
import { startGame, stepGame, setupGame } from '../js/sim.js';
import { isLand, neighbors } from '../js/world.js';
import { LESSER_POWERS, POWER_GOALS, POWER_WILL } from '../js/data.js';
import { toMarkdown } from '../js/export.js';
import { godTree, godTreeText } from '../js/tree.js';

const play = (powersBot, seed = 'will') => {
  const run = startGame({ gods: 6, rounds: 8, seed, powersBot });
  while (stepGame(run));
  return run.g;
};
// A game with one titan as its only power, and a town of god 0 beside it.
function titanBeside(seed) {
  const g = setupGame({ gods: 3, rounds: 10, seed, powersBot: true });
  for (const c of G.powers(g)) c.feature = null;
  const c = g.world.cells.find((x) => isLand(x) && x.relief === 'lowland' && !x.feature && !x.settlement && neighbors(g.world, x.i).every((n) => isLand(g.world.cells[n]) && !g.world.cells[n].settlement && !g.world.cells[n].feature));
  c.feature = { type: 'power', kind: 'titan', name: 'the Old Titan', favor: {}, patron: null, courted: 3, might: 0 };
  const t = g.world.cells[neighbors(g.world, c.i)[0]];
  t.settlement = { name: 'Foot', god: 0, people: null, fort: 3, state: null, capital: false, founded: 1, buildings: [] };
  g.round = 3; g.phase = 'planning'; g.orders = {};
  return [g, c, t];
}
const resolve = (g) => { g.clashes = G.findClashes(g); for (const c of g.clashes) c.winner = 'all'; const out = G.resolveRound(g).join('\n'); g.round++; g.phase = 'planning'; return out; };

test('one bot moves the powers toward goals of their own, and one line leads the results', () => {
  const seen = new Set(), run = startGame({ gods: 6, rounds: 8, seed: 'will', powersBot: true });
  while (stepGame(run)) {
    const { g } = run;
    for (const c of G.willful(g)) if (c.feature.goal) { seen.add(c.feature.goal.kind); assert.ok(c.feature.goal.until <= g.round + POWER_WILL.rethink); }
    if (g.phase === 'results') assert.ok(g.lastResults.every((t, k) => !k || !t.startsWith('The powers\' round: ')));
  }
  assert.ok(seen.has('rise') && seen.has('child') && [...seen].every((k) => POWER_GOALS[k]));
  assert.ok(run.g.log.some((e) => e.text.startsWith('The powers\' round: ')));
});

test('games without the bot have none of it, and the same seed with it plays the same', () => {
  const off = play(false);
  assert.ok(!off.world.cells.some((c) => c.feature?.might !== undefined || c.feature?.goal) && !off.log.some((e) => e.text.startsWith('The powers\' round: ')));
  assert.deepEqual(play(true).log, play(true).log);
});

test('a power at the edge of godhood gives the gods a round, then becomes a full god that owes nobody', () => {
  const [g, titan] = titanBeside('rise');
  Object.assign(titan.feature, { might: POWER_WILL.need - 1, goal: { kind: 'rise', until: 99 } });
  const gods = g.players.length;
  assert.match(resolve(g), /Old Titan stands at the edge of godhood/);
  assert.equal(g.players.length, gods);
  assert.match(resolve(g), /Old Titan is a lesser power no longer! It rises to full godhood/);
  const p = g.players.find((x) => x.risen);
  assert.ok(p.ai && !p.child && p.domains.length === 1 && !g.unclaimed.includes(p.domains[0]) && !g.pacts.some((x) => x.a === p.id || x.b === p.id));
  assert.equal(titan.settlement.god, p.id);
  assert.notEqual(titan.feature?.type, 'power');
  assert.match(godTree(g), /Risen lesser power/);
  assert.ok(godTreeText(g).some((t) => /once a lesser power/.test(t)));
  assert.match(toMarkdown(g), /\*\*Once:\*\* the Old Titan, a lesser power that rose/);
});

test('a throne of its own domains is taken first', () => {
  const [g, titan] = titanBeside('own');
  Object.assign(titan.feature, { might: POWER_WILL.need, brink: true });
  for (const c of g.world.cells) if (c.feature?.type === 'throne') c.feature = null;
  const [d] = LESSER_POWERS.titan.domains;
  if (!g.unclaimed.includes(d)) { g.players.forEach((p) => { p.domains = p.domains.filter((x) => x !== d); }); g.unclaimed.push(d); }
  resolve(g);
  assert.ok(LESSER_POWERS.titan.domains.includes(g.players.find((x) => x.risen).domains[0]));
});

test('its patron\'s court and a failed strike pull a power back from the edge', () => {
  const [g, titan] = titanBeside('pull');
  Object.assign(titan.feature, { might: POWER_WILL.need, brink: true, patron: 0, favor: { 0: 3 }, goal: { kind: 'ward', until: 99 } });
  assert.equal(G.addOrder(g, 0, 'court', titan.i), null);
  const out = resolve(g);
  assert.match(out, /keeps the Old Titan in its service \(might 8 of 10\)/);
  assert.ok(!g.players.some((p) => p.risen));
  for (let k = 0; k < 20; k++) {
    const [h, t] = titanBeside('strike');
    h.rng += k;
    Object.assign(t.feature, { might: POWER_WILL.need, brink: true, goal: { kind: 'rise', until: 99 } });
    G.addOrder(h, 0, 'attack', t.i);
    const told = resolve(h);
    assert.ok(!h.players.some((p) => p.risen), 'struck or slain, it does not rise');
    if (/its might wanes \(8 of 10\)/.test(told)) return;
  }
  assert.fail('no strike was thrown back');
});

test('a power offers itself to a god, and grows in might when their demigod is born', () => {
  const [g, titan, foot] = titanBeside('child');
  titan.feature.goal = { kind: 'child', until: 99 };
  resolve(g);
  assert.equal(titan.feature.favor[0], 1);
  assert.ok(!G.powerMoves(g, titan).child.some((p) => p.id === 0), 'it does not offer twice');
  titan.feature.goal = { kind: 'ward', until: 99 };
  const was = titan.feature.might;
  g.orders = {};
  assert.equal(G.addOrder(g, 0, 'sire', foot.i, `power:${titan.i}`), null);
  assert.match(resolve(g), /Old Titan grows in might through its child/);
  assert.ok(titan.feature.might >= was + POWER_WILL.child);
});

test('AI gods hold down a power that nears godhood: the patron courts it, another god strikes it', () => {
  for (const [patron, type] of [[0, 'court'], [null, 'attack']]) {
    const [g, titan] = titanBeside('curb');
    Object.assign(titan.feature, { might: POWER_WILL.need, brink: true, patron, favor: patron === null ? {} : { 0: 5 } });
    g.players[0].tarot = undefined;
    planTurn(g, 0);
    assert.ok(G.ordersFor(g, 0).some((o) => o.type === type && o.hex === titan.i), `${type} it`);
  }
});
