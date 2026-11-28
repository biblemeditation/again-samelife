import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildCalls, judgeStand, isMissed } from '../../src/logic/waiting-room.js';
import { createRng } from '../../src/engine/rng.js';

test('player is always third call and room change sits between call 2 and 3', () => {
  for (const seed of [1, 2, 3, 99]) {
    const { calls, roomChange } = buildCalls(createRng(seed));
    assert.equal(calls.length, 4);
    assert.equal(calls.findIndex((c) => c.isPlayer), 2);
    assert.equal(calls[2].number, 'A-27');
    assert.equal(calls[2].name, '한결');
    assert.ok(roomChange.atMs > calls[1].atMs && roomChange.atMs < calls[2].atMs);
    assert.match(roomChange.text, /3번/);
  }
});

test('calls are spaced by the gap range and start at startMs', () => {
  const { calls } = buildCalls(createRng(5), { startMs: 1000, gapMs: [2000, 3000] });
  assert.equal(calls[0].atMs, 1000);
  for (let i = 1; i < calls.length; i++) {
    const gap = calls[i].atMs - calls[i - 1].atMs;
    assert.ok(gap >= 2000 && gap < 3000, String(gap));
  }
});

test('other callers have distinct names from the pool', () => {
  const { calls } = buildCalls(createRng(7));
  const others = calls.filter((c) => !c.isPlayer).map((c) => c.name);
  assert.equal(new Set(others).size, others.length);
  assert.ok(!others.includes('한결'));
});

test('judgeStand early / correct / late', () => {
  const { calls } = buildCalls(createRng(1));
  const p = calls.find((c) => c.isPlayer);
  assert.equal(judgeStand(calls, p.atMs - 1, { windowMs: 8000 }), 'early');
  assert.equal(judgeStand(calls, p.atMs, { windowMs: 8000 }), 'correct');
  assert.equal(judgeStand(calls, p.atMs + 8000, { windowMs: 8000 }), 'correct');
  assert.equal(judgeStand(calls, p.atMs + 8001, { windowMs: 8000 }), 'late');
});

test('isMissed respects the window', () => {
  const { calls } = buildCalls(createRng(1));
  const p = calls.find((c) => c.isPlayer);
  assert.equal(isMissed(calls, p.atMs + 8000, { windowMs: 8000 }), false);
  assert.equal(isMissed(calls, p.atMs + 8001, { windowMs: 8000 }), true);
});

test('windowMs Infinity is never missed', () => {
  const { calls } = buildCalls(createRng(1));
  assert.equal(isMissed(calls, 10_000_000, { windowMs: Infinity }), false);
  assert.equal(judgeStand(calls, 10_000_000, { windowMs: Infinity }), 'correct');
});

test('buildCalls is deterministic per seed', () => {
  assert.deepEqual(buildCalls(createRng(42)), buildCalls(createRng(42)));
});
