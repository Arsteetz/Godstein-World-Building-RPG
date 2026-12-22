// Solo mode: one human against AI gods plays a whole game with no human input beyond "next".
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import * as AI from '../js/ai.js';
import * as SIM from '../js/sim.js';
import { ACTIONS, DOMAINS, DOMAIN_TITLES, SETTLE_GAP } from '../js/data.js';
import { distance } from '../js/world.js';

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
      for (const p of g.players.filter((q) => !q.parents && !q.risen && q.twin === undefined)) {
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

test('AI gods use the actions of their domains, not only the common ones', () => {
  const { orders } = SIM.runGame({ gods: 4, rounds: 6, seed: 'domain-actions' });
  const sum = (keys) => keys.reduce((t, k) => t + orders[k], 0);
  const share = sum(Object.keys(orders).filter((k) => ACTIONS[k].domain)) / sum(Object.keys(orders));
  assert.ok(share >= 0.1, `domain actions are ${(100 * share).toFixed(1)}% of orders`);
});

test('AI gods weigh the odds: towns kept apart, fair fights, fewer orders lost', () => {
  let orders = 0, lost = 0, attacks = 0;
  for (const seed of ['odds-1', 'odds-2', 'odds-3']) {
    const run = SIM.startGame({ gods: 8, rounds: 8, seed }), { g } = run;
    do {
      if (g.phase !== 'execution') continue;
      const before = JSON.stringify(g);
      for (const p of g.players) {
        const mine = G.ordersFor(g, p.id), towns = mine.filter((o) => o.type === 'settle' || o.type === 'beget');
        orders += mine.length;
        assert.ok(towns.every((a) => towns.every((b) => a === b || distance(g.world, a.hex, b.hex) > SETTLE_GAP)), 'its own new towns leave room for each other');
        if (g.claims?.length || G.trait(g, p.id, 'stormriders')) continue; // these strike whatever the odds
        for (const o of mine.filter((x) => x.type === 'attack' && g.world.cells[x.hex].settlement)) {
          attacks++;
          assert.ok(G.attackChance(g, p.id, o.hex, mine.filter((x) => x.type === 'attack' && x.hex === o.hex).length) >= 0.5, 'attacks only at fair odds');
        }
      }
      assert.equal(JSON.stringify(g), before, 'weighing the odds changes nothing');
    } while (SIM.stepGame(run));
    lost += g.log.filter((e) => /fails: (lost the clash|another settlement|the hex is taken)|and is repelled/.test(e.text)).length;
  }
  assert.ok(attacks > 0);
  assert.ok(lost / orders < 0.12, `${lost} of ${orders} orders came to nothing`);
});
