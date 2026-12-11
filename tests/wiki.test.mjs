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
