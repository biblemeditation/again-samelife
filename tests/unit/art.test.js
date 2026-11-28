import { test } from 'node:test';
import assert from 'node:assert/strict';
import { artMarkup, ART_KEYS } from '../../src/ui/art-markup.js';
import { CHAPTERS } from '../../src/content/chapters/index.js';

test('every portrait and beneficiary icon has art', () => {
  const keys = new Set(['hero']);
  for (const c of CHAPTERS) {
    keys.add(c.persona.portrait);
    for (const b of c.beneficiaries) keys.add(b.icon);
  }
  const missing = [...keys].filter((k) => !ART_KEYS.includes(k));
  assert.deepEqual(missing, []);
});

test('art markup is a self-contained svg with a viewBox', () => {
  for (const key of ART_KEYS) {
    const svg = artMarkup(key);
    assert.match(svg, /^<svg [^>]*viewBox="0 0 \d+ \d+"/, key);
    assert.match(svg, /<\/svg>$/, key);
    assert.doesNotMatch(svg, /<script|href=/i, key);
  }
});

test('unknown key falls back to a neutral person', () => {
  assert.match(artMarkup('nope'), /^<svg /);
});

test('art palette sticks to the design tokens and skin tones', () => {
  const allowed = new Set(['#14213d', '#ffc800', '#0b6e6d', '#ffffff', '#f6f7f4', '#dbe7ff', '#d5f2ef', '#ffe1d6', '#e7ddff', '#fff1c2',
    '#f2c9a0', '#d9a273', '#a86b45', '#f6d7b8', '#3b2a20', '#7a5a43', '#b9bfc9', '#5b6475', '#e94b3c', '#c58c2b', '#8a4fff', '#ffd9a8']);
  for (const key of ART_KEYS) {
    const colors = artMarkup(key).toLowerCase().match(/#[0-9a-f]{6}/g) ?? [];
    for (const c of colors) assert.ok(allowed.has(c), `${key}: ${c}`);
  }
});
