import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng, randomSeed, weightedPick } from '../../src/engine/rng.js';

test('createRng is deterministic per seed', () => {
  const a = createRng(42), b = createRng(42);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
  const r = createRng(7);
  const values = Array.from({ length: 1000 }, () => r());
  assert.ok(values.every((v) => v >= 0 && v < 1));
});

test('different seeds give different sequences', () => {
  assert.notEqual(createRng(1)(), createRng(2)());
});

test('randomSeed returns a uint32', () => {
  const s = randomSeed();
  assert.ok(Number.isInteger(s) && s >= 0 && s <= 0xffffffff);
});

test('weightedPick respects weights and throws on zero total', () => {
  const items = [{ id: 'a', weight: 1 }, { id: 'b', weight: 0 }];
  assert.equal(weightedPick(items, () => 0.99).id, 'a');
  const xy = [{ id: 'x', weight: 3 }, { id: 'y', weight: 1 }];
  assert.equal(weightedPick(xy, () => 0.74).id, 'x');
  assert.equal(weightedPick(xy, () => 0.76).id, 'y');
  assert.throws(() => weightedPick([{ weight: 0 }], () => 0.5), /no positive weights/);
  assert.throws(() => weightedPick([], () => 0.5), /no positive weights/);
});
