import test from 'node:test';
import assert from 'node:assert/strict';
import { wikiSections, wikiHtml } from '../js/wiki.js';
import { DOMAINS, ACTIONS, EVENTS, PEOPLE_TRAITS, ARTIFACT_EFFECTS, WONDERS, BIOMES, BUILDINGS } from '../js/data.js';

test('the wiki has an entry for every domain, action, event, trait, artifact effect, wonder and biome', () => {
  const titles = new Set(wikiSections().flatMap((s) => s.entries.map((e) => e.title)));
  const want = [...DOMAINS, ...Object.values(ACTIONS).map((a) => a.name), ...Object.values(EVENTS).map((e) => e.name),
    ...Object.values(PEOPLE_TRAITS).map((t) => t.name), ...Object.values(ARTIFACT_EFFECTS).map((t) => t.name), ...WONDERS, ...Object.values(BIOMES).map((b) => b.name), ...Object.values(BUILDINGS).map((b) => b.name), 'Cults', 'Archmage'];
  assert.deepEqual(want.filter((t) => !titles.has(t)), []);
  const html = wikiHtml();
  assert.doesNotMatch(html, /undefined|NaN/);
});

test('keywords: game terms in text point at their wiki entry', async () => {
  const { keywords, keywordParts } = await import('../js/wiki.js');
  const { map } = keywords();
  for (const t of ['Oathmeet', 'The Spell Blight', 'Hostage Egg', 'Genie court', 'Cults']) assert.ok(map.get(t)?.text, `${t} has a tooltip`);
  const parts = keywordParts('Oathmeet came, and The Spell Blight struck the Arcane Well. Peacefully, nothing.');
  assert.deepEqual(parts.filter((x) => x.kw).map((x) => x.kw), ['Oathmeet', 'The Spell Blight', 'Arcane Well']);
  assert.deepEqual(keywordParts('Phelor the Sundered Crown made a Crown.', ['Phelor the Sundered Crown']).filter((x) => x.kw).length, 1);
  assert.equal(parts.map((x) => x.kw || x).join(''), 'Oathmeet came, and The Spell Blight struck the Arcane Well. Peacefully, nothing.');
});
