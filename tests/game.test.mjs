// Plays a short scripted game through every phase. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import { isLand, neighbors } from '../js/world.js';
import { toMarkdown } from '../js/export.js';

function setup() {
  const g = G.newGame({ names: ['Ana', 'Bo', 'Cy'], rounds: 3, seed: 'test' });
  for (const p of g.players) {
    assert.equal(p.hand.length, 3);
    p.domains = p.hand.slice(0, 2);
    p.godName = `God of ${p.name}`;
    p.followers = `${p.name}folk`;
  }
  G.finishDraft(g);
  assert.equal(g.unclaimed.length, 20 - 6);
  G.chooseMap(g, g.mapSeeds[0]);
  return g;
}

test('a full game runs from draft to export', () => {
  const g = setup();
  const land = g.world.cells.filter((c) => isLand(c) && c.relief !== 'mountains');
  while (g.stage === 'play') {
    if (g.phase === 'planning') {
      const pid = g.planIndex;
      const mine = g.world.cells.filter((c) => c.settlement?.god === pid);
      if (!mine.length) G.addOrder(g, pid, 'settle', land[pid * 7].i, '');
      else if (mine.length < 3) for (const n of neighbors(g.world, mine[0].i).filter((i) => land.includes(g.world.cells[i])).slice(0, 2)) G.addOrder(g, pid, 'settle', n, '');
      else {
        G.addOrder(g, pid, 'fortify', mine[0].i);
        if (mine[0].settlement.state === null) assert.equal(G.addOrder(g, pid, 'state', mine[0].i, ''), null);
      }
      assert.ok(G.budget(g, pid).actions <= G.MAX_ACTIONS);
    }
    if (g.phase === 'execution') for (const c of g.clashes) G.rollOff(g, c);
    G.nextPhase(g);
  }
  assert.equal(g.stage, 'end');
  assert.ok(g.winner);
  assert.ok(g.states.length >= 1);
  const md = toMarkdown(g);
  assert.match(md, /## Pantheon/);
  assert.match(md, /## History/);
  assert.doesNotThrow(() => JSON.parse(JSON.stringify(g)));
});

test('order limits: 3 actions, 3 hexes, legal targets', () => {
  const g = setup();
  G.nextPhase(g); // to planning
  const land = g.world.cells.filter((c) => isLand(c) && c.relief === 'lowland' && c.biome === 'grassland' && !c.settlement);
  assert.match(G.checkOrder(g, 0, 'fortify', land[0].i), /your own settlements/);
  assert.match(G.checkOrder(g, 0, 'settle', g.world.cells.find((c) => !isLand(c)).i), /land/);
  assert.equal(G.addOrder(g, 0, 'landmark', land[0].i, 'A'), null);
  assert.equal(G.addOrder(g, 0, 'landmark', land[1].i, 'B'), null);
  assert.equal(G.addOrder(g, 0, 'landmark', land[2].i, 'C'), null);
  assert.match(G.addOrder(g, 0, 'landmark', land[3].i, 'D'), /left/);
});

test('two gods on one hex is a clash; the loser\'s order fails', () => {
  const g = setup();
  G.nextPhase(g);
  const hex = g.world.cells.find((c) => isLand(c) && c.relief === 'lowland' && c.biome === 'grassland' && !c.settlement).i;
  G.addOrder(g, 0, 'settle', hex, 'Alpha');
  G.addOrder(g, 1, 'settle', hex, 'Beta');
  g.phase = 'planning'; g.planIndex = g.players.length - 1;
  G.nextPhase(g);
  assert.equal(g.clashes.length, 1);
  g.clashes[0].winner = 1;
  G.nextPhase(g);
  assert.equal(g.world.cells[hex].settlement.name, 'Beta');
});

test('attacks can conquer a settlement', () => {
  const g = setup();
  const w = g.world;
  const hex = w.cells.find((c) => isLand(c) && c.relief === 'lowland' && !c.river && ['grassland', 'savanna', 'desert'].includes(c.biome)).i;
  w.cells[hex].settlement = { name: 'Target', god: 1, people: 'humans-north', fort: 0, state: null, capital: false, founded: 1 };
  let won = false;
  for (let k = 0; k < 20 && !won; k++) {
    g.orders = { 0: [{ type: 'attack', hex, detail: '', cost: 1 }, { type: 'attack', hex, detail: '', cost: 1 }, { type: 'attack', hex, detail: '', cost: 1 }] };
    g.clashes = [];
    G.resolveRound(g);
    won = w.cells[hex].settlement?.god === 0;
  }
  assert.ok(won, 'a triple attack on an open settlement wins within 20 tries');
});
