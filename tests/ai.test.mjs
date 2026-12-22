// Solo mode: one human against AI gods plays a whole game with no human input beyond "next".
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import * as AI from '../js/ai.js';
import * as SIM from '../js/sim.js';
import { DOMAINS, DOMAIN_TITLES } from '../js/data.js';
import { neighbors, distance, isLand } from '../js/world.js';

function soloGame(ais, seed) {
  const g = G.newGame({ names: ['Me'], ais, rounds: 8, skipTimers: true, seed });
  AI.setupAis(g);
  const me = g.players[0];
  me.godName = 'Me God';
  G.keepDomains(g, 0, me.hand.slice(0, 2));
  g.draftIndex = 1;
  AI.skipAiDraft(g);
  assert.equal(g.stage, 'swap');
  assert.equal(g.pool.length, ais + 1, 'every discarded card goes to the pool');
  g.draftIndex = 1;
  AI.skipAiDraft(g);
  assert.equal(g.stage, 'sheet');
  g.draftIndex = 1;
  AI.skipAiDraft(g);
  assert.equal(g.stage, 'maps');
  for (const p of g.players.filter((x) => x.ai)) {
    assert.equal(p.domains.length, 2);
    assert.ok(p.godName && p.followers && p.traits.length === 2 && p.artifactEffect);
  }
  G.chooseMap(g, g.mapSeeds[0]);
  AI.afterPhase(g);
  return g;
}

for (const [ais, seed] of [[2, 'solo-a'], [3, 'solo-b'], [5, 'solo-c']]) {
  test(`solo game with ${ais} AI gods runs to the end`, () => {
    const g = soloGame(ais, seed);
    let attacks = 0;
    while (g.stage === 'play') {
      if (g.phase === 'diplomacy' && g.players[1]) AI.proposePact(g, 0, 1);
      if (g.phase === 'planning') {
        assert.equal(g.planIndex, 0, 'only the human plans by hand');
        AI.planTurn(g, 0); // the "let the AI plan for me" button
      }
      if (g.phase === 'execution') {
        assert.ok(g.clashes.every((c) => c.winner !== undefined), 'solo clashes are settled automatically');
        for (const p of g.players) {
          const b = G.budget(g, p.id);
          assert.ok(b.actions <= b.max && b.max <= G.MAX_ACTIONS + 4 && b.hexes <= G.MAX_HEXES);
        }
        attacks += Object.values(g.orders).flat().filter((o) => o.type === 'attack').length;
        assert.ok(Object.keys(g.orders).length >= 2, 'AI gods gave orders');
      }
      AI.advance(g);
    }
    assert.equal(g.stage, 'end');
    for (const p of g.players.filter((x) => x.ai)) assert.ok(g.world.cells.some((c) => c.settlement?.god === p.id) || g.log.some((l) => l.text.includes(p.godName)), `${p.godName} did something`);
    assert.doesNotThrow(() => JSON.parse(JSON.stringify(g)));
    assert.ok(g.world.cells.every((c) => c.coastal === undefined), 'no scratch fields left in the save');
    console.log(`  ${ais} AIs: winner ${g.winner.text} · attacks ${attacks} · pacts ${g.pacts.length}`);
  });
}

test('pact keepers never attack a pact partner; anti-runaway targets the leader', () => {
  const g = soloGame(3, 'pact');
  g.players[1].domains = ['Order', 'War'];
  g.unclaimed = g.unclaimed.filter((d) => !['Order', 'War'].includes(d));
  AI.advance(g); // to planning
  const w = g.world;
  // Give the human a big lead next to the AI's settlement.
  const land = w.cells.filter((c) => !c.water && c.relief === 'lowland' && !c.settlement && !c.feature);
  const home = land[0];
  home.settlement = { name: 'AIhome', god: 1, people: 'humans-north', fort: 0, state: null, capital: false, founded: 1 };
  const near = land.filter((c) => c !== home && Math.abs(c.r - home.r) <= 2 && Math.abs(c.c - home.c) <= 2).slice(0, 2);
  for (const c of near) c.settlement = { name: 'Mine', god: 0, people: 'humans-south', fort: 0, state: null, capital: false, founded: 1 };
  g.artifacts.push({ id: 99, name: 'x', god: 0, hex: near[0].i }, { id: 100, name: 'y', god: 0, hex: near[0].i }, { id: 101, name: 'z', god: 0, hex: near[0].i });
  assert.equal(AI.leader(g), 0);
  G.makePact(g, 0, 1);
  g.orders = {};
  AI.planTurn(g, 1);
  assert.ok(!G.ordersFor(g, 1).some((o) => o.type === 'attack' && w.cells[o.hex].settlement?.god === 0), 'Order keeps its pact');
  g.pacts = [];
  g.orders = {};
  AI.planTurn(g, 1);
  assert.ok(G.ordersFor(g, 1).some((o) => o.type === 'attack' && w.cells[o.hex].settlement?.god === 0), 'without a pact, War/anti-runaway attacks the leader');
});

test('AI gods make artifacts that do something and unite a second state', () => {
  const ONCE = ['hourglass', 'compass', 'dice', 'lawcode', 'orb', 'sunblade', 'heartwood'];
  let made = 0, second = 0;
  for (const seed of ['art-1', 'art-2', 'art-3']) {
    const run = SIM.startGame({ gods: 6, rounds: 16, seed });
    const { g } = run;
    do {
      if (g.phase !== 'execution') continue;
      for (const o of Object.values(g.orders).flat().filter((x) => x.type === 'artifact')) {
        const effect = o.detail.split('|')[0], held = g.artifacts.filter((a) => a.god === o.pid && !a.lost && a.hex !== null);
        made++;
        assert.ok(effect !== 'anvil' || g.world.cells[o.hex].settlement.fort < 5, 'no Anvil for a town at full walls');
        assert.ok(!held.some((a) => a.effect === effect && (a.hex === o.hex || ONCE.includes(effect))), `no second ${effect}`);
      }
    } while (SIM.stepGame(run));
    second += g.players.filter((p) => g.states.filter((s) => s.god === p.id && s.fallen === null).length >= 2).length;
  }
  assert.ok(made > 0 && second > 0);
});

test('an AI god\'s title comes from its thrones after the swap, and a claimed third joins it', () => {
  assert.deepEqual(Object.keys(DOMAIN_TITLES).sort(), [...DOMAINS].sort(), 'every domain has title words');
  const thirds = [];
  for (const seed of ['title-1', 'title-2', 'title-3', 'title-4']) {
    const g = SIM.setupGame({ gods: 8, rounds: 8, seed });
    const check = () => {
      for (const p of g.players.filter((q) => !q.parents)) {
        const [a, b, c] = p.domains;
        assert.equal(p.godName.slice(p.godName.indexOf(' ')), ` the ${DOMAIN_TITLES[a][0]}-${DOMAIN_TITLES[b][1]}${c ? ` and ${DOMAIN_TITLES[c][1]}` : ''}`);
      }
    };
    check();
    for (let n = 0; n < 500 && g.stage !== 'end'; n++) AI.advance(g);
    check();
    thirds.push(...g.players.filter((p) => p.domains.length === 3));
  }
  assert.ok(thirds.length, 'some god claimed a third throne');
});

test('an AI god settles for a throne only beside one it knows of, and otherwise follows its domains', () => {
  const g = SIM.setupGame({ gods: 4, rounds: 8, seed: 'throne-settle' });
  const first = (known, rng) => {
    const h = Object.assign(structuredClone(g), { rng }), p = h.players[0];
    Object.assign(p, { domains: ['Life', 'Peace'], tarot: undefined, chosen: null });
    for (const c of h.world.cells) if (c.feature?.type === 'throne') c.feature = null;
    const spot = h.world.cells.find((c) => isLand(c) && !c.settlement && !c.feature && c.relief === 'lowland'
      && neighbors(h.world, c.i).every((n) => isLand(h.world.cells[n]) && !h.world.cells[n].settlement && !h.world.cells[n].feature));
    if (known) spot.feature = { type: 'throne', domain: 'War', hidden: false };
    h.round = 1;
    h.orders = {};
    AI.planTurn(h, 0);
    return { order: h.orders[0][0], gap: distance(h.world, spot.i, h.orders[0][0].hex) };
  };
  const rolls = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  assert.ok(rolls.some((r) => first(false, r).order.type === 'spawn'), 'with no throne in sight, Life often spawns its people first');
  for (const { order, gap } of rolls.map((r) => first(true, r))) assert.ok(order.type === 'settle' && gap <= 1, 'a known throne draws a town beside it');
});
