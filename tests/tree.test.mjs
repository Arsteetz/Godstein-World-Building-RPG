// The family tree of the gods on the end screen. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as SIM from '../js/sim.js';
import { unite } from '../js/game.js';
import { layoutTree, godTree, godTreeText } from '../js/tree.js';

test('rows follow generations, no two cards overlap, and no line crosses a card', () => {
  const n = (id, group, parents = [], twin) => ({ id, group, parents, twin });
  // Two pantheons and loners: siblings, a grandchild of gods two rows apart, a twin across frames, and one god with several families.
  const nodes = [n(0, 'a'), n(1, 'a'), n(2, 'a'), n(3, 'a'), n(7, 'a', [0, 2]), n(8, 'a', [0, 2]), n(9, 'a', [7, 1]), n(4, 'b'), n(5, 'b'), n(10, 'b', [4]), n(11, 'b', [4, 5]), n(6, null), n(12, null, [], 1), n(13, null, [], 9), n(14, 'a', [], 2), n(15, 'a', [], 7), n(16, 'a', [14, 3])];
  const t = layoutTree(nodes), W = 144, H = 72;
  assert.deepEqual([0, 7, 9, 12, 13, 14, 15, 16].map((id) => t.at.get(id).row), [0, 1, 2, 0, 2, 0, 1, 1]); // a twin stands level with its original
  for (const [a, b] of [[2, 14], [7, 15]]) assert.equal(t.at.get(b).x - t.at.get(a).x, W + 16, 'and right beside it in the same pantheon');
  const cards = nodes.map((x) => t.at.get(x.id));
  for (const a of cards) for (const b of cards) if (a !== b) assert.ok(a.y !== b.y || Math.abs(a.x - b.x) >= W);
  for (const x of nodes) { const a = t.at.get(x.id), box = t.boxes.find((q) => q.group === x.group); assert.ok(a.x >= box.x && a.x + W <= box.x + box.w); }
  for (const { d } of t.lines) for (const path of d.split('M').slice(1)) {
    let [x, y] = path.match(/^[\d.]+ [\d.]+/)[0].split(' ').map(Number);
    for (const [, axis, v] of path.matchAll(/([HV])([\d.]+)/g)) {
      const [x2, y2] = axis === 'H' ? [+v, y] : [x, +v];
      for (const c of cards) assert.ok(Math.max(x, x2) <= c.x || Math.min(x, x2) >= c.x + W || Math.max(y, y2) <= c.y || Math.min(y, y2) >= c.y + H, `${d} crosses a card`);
      [x, y] = [x2, y2];
    }
  }
});

test('the tree shows every god, its pantheon and how it came to be, with names escaped', () => {
  const g = SIM.setupGame({ gods: 6, rounds: 8, seed: 'tree' });
  g.pantheons = []; g.pacts = [];
  unite(g, [0, 1, 2], null, 'the <Test> Court');
  g.players.push({ ...g.players[0], id: 6, godName: 'Ona the Dawn-Born', child: true, parents: [0, 1], born: 3 }, { ...g.players[0], id: 7, godName: 'Ira of Vale, the Ice-Maker', twin: 3, born: 4 });
  g.pantheons[0].members.push(6);
  const svg = godTree(g), text = godTreeText(g);
  assert.match(svg, /The &lt;Test&gt; Court/);
  assert.doesNotMatch(svg, /<Test>/);
  assert.match(svg, /Godly child, round 3/);
  assert.match(svg, /Twin, round 4/);
  assert.equal(svg.match(/>Tarot: /g).length, 8);
  assert.match(text[0], /\. Tarot: .*fulfilled\.$/);
  assert.equal(svg.match(/class="tcard/g).length, 8);
  assert.ok(text[6].includes(`child of ${g.players[0].godName} and ${g.players[1].godName}: in the <Test> Court.`));
  assert.match(text[7], /twin of .*: in no pantheon/);
});
