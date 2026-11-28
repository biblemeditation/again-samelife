import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawPersona, drawNextChapter } from '../../src/logic/lottery.js';
import { fixtureChapter as fx } from '../fixtures/chapter.js';

test('drawPersona uses variant and onset weights', () => {
  const first = drawPersona(fx, () => 0.0);
  assert.equal(first.variantId, fx.persona.variants[0].id);
  assert.equal(first.onsetKey, fx.persona.onsets[0].key);
  assert.equal(first.variant, fx.persona.variants[0]);
  const last = drawPersona(fx, () => 0.999);
  assert.equal(last.variantId, fx.persona.variants.at(-1).id);
  assert.equal(last.onset.key, fx.persona.onsets.at(-1).key);
});

test('drawPersona low-vision is far more likely than blind', () => {
  let seed = 0;
  const rng = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const counts = { 'low-vision': 0, blind: 0 };
  for (let i = 0; i < 2000; i++) counts[drawPersona(fx, rng).variantId]++;
  assert.ok(counts['low-vision'] > counts.blind * 4, JSON.stringify(counts));
});

test('drawNextChapter returns null when none remain', () => {
  assert.equal(drawNextChapter([], {}, () => 0.5), null);
});

test('drawNextChapter weights by registry', () => {
  const w = { mobility: 43, hearing: 17 };
  assert.equal(drawNextChapter(['mobility', 'hearing'], w, () => 0.70), 'mobility');
  assert.equal(drawNextChapter(['mobility', 'hearing'], w, () => 0.72), 'hearing');
});

test('drawNextChapter gives unweighted ids weight 1', () => {
  assert.equal(drawNextChapter(['develop'], {}, () => 0.3), 'develop');
});
