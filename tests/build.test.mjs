import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bundle } from '../scripts/build.mjs';

test('js/godstein.js is up to date (run npm run build after editing js/)', () => {
  assert.equal(readFileSync(new URL('../js/godstein.js', import.meta.url), 'utf8'), bundle());
});
