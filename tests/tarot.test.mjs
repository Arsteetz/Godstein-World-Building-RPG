// Tarot: each AI god's secret second ambition, shown only when the game ends. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../js/game.js';
import * as AI from '../js/ai.js';
import * as SIM from '../js/sim.js';
import { toMarkdown } from '../js/export.js';
import { TAROT } from '../js/data.js';

test('each AI god is dealt its own card, never one that repeats its domains, and a human gets none', () => {
  const g = G.newGame({ names: ['Me'], ais: 9, rounds: 8, skipTimers: true, seed: 'tarot-deal' });
  AI.setupAis(g);
  G.keepDomains(g, 0, g.players[0].hand.slice(0, 2));
  while (g.stage !== 'maps') { g.draftIndex = 1; AI.skipAiDraft(g); }
  const cards = g.players.filter((p) => p.ai).map((p) => p.tarot);
  assert.equal(new Set(cards).size, 9);
  for (const p of g.players.filter((x) => x.ai)) assert.ok(TAROT[p.tarot] && !p.domains.includes(TAROT[p.tarot].by));
  assert.equal(g.players[0].tarot, undefined);
});

test('every card can be measured and steers a turn', () => {
  const start = SIM.setupGame({ gods: 4, rounds: 8, seed: 'tarot-plan' });
  for (const k of Object.keys(TAROT)) {
    const g = structuredClone(start);
    for (const p of g.players) p.tarot = k;
    for (let n = 0; n < 8; n++) AI.advance(g);
    const t = G.tarot(g, 0);
    assert.ok(Number.isFinite(t.now) && t.target > 0, k);
    if (k === 'lovers') assert.ok(t.target <= 3, 'never more pacts than other gods');
  }
});

test('cards stay out of the log and export until the end, then the export shows them; they score nothing', () => {
  const run = SIM.startGame({ gods: 3, rounds: 3, seed: 'tarot-end' });
  assert.doesNotMatch(toMarkdown(run.g), /Tarot/);
  while (SIM.stepGame(run));
  const { g } = run;
  assert.equal(g.stage, 'end');
  assert.equal(toMarkdown(g).match(/\*\*Tarot:\*\*/g).length, 3);
  assert.ok(!g.log.some((e) => /tarot/i.test(e.text)));
  const before = G.scores(g).map((s) => s.power);
  for (const p of g.players) delete p.tarot;
  assert.deepEqual(G.scores(g).map((s) => s.power), before);
  assert.equal(G.tarot(g, 0), null, 'a save from before the cards still opens');
});
