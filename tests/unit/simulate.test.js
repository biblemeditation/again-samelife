// The shared simulation helpers used by the balance tests and `npm run playstats`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LIFE } from '../../src/content/life/index.js';
import { chooser, changedInLife2, costlessShare, randomPolicies, simulatePeople, strategyEndings } from '../support/simulate.js';
import { createRng } from '../../src/engine/rng.js';

const item = (id, effects = {}, flags) => ({ choice: { id, effects, ...(flags ? { flags } : {}) }, open: true });

test('changedInLife2 counts new events and events whose band, locks or pick differ', () => {
  const first = { history: [
    { eventId: 'a', kind: 'life', band: 'low', locked: [], choiceId: 'x' },
    { eventId: 'b', kind: 'society', band: 'low', locked: ['l'], choiceId: 'y' },
    { eventId: 'c', kind: 'society', band: 'low', locked: [], choiceId: 'z' },
  ] };
  const second = { history: [
    { eventId: 'a', kind: 'life', band: 'low', locked: [], choiceId: 'x' }, // same
    { eventId: 'b', kind: 'society', band: 'low', locked: [], choiceId: 'y' }, // a door opened
    { eventId: 'c', kind: 'society', band: 'high', locked: [], choiceId: 'z' }, // result changed
    { eventId: 'g', kind: 'gauge', band: 'low', locked: [], choiceId: 'q' }, // new moment
  ] };
  assert.equal(changedInLife2(first, second), 3);
});

test('costlessShare counts events where no choice costs anything, by kind', () => {
  const events = [
    { id: 'e1', kind: 'life', choices: [{ id: 'a', effects: { health: 1 } }, { id: 'b', effects: { dream: 1 } }] },
    { id: 'e2', kind: 'life', choices: [{ id: 'a', effects: { health: 1, relation: -1 } }, { id: 'b', effects: { dream: 1 } }] },
    { id: 'e3', kind: 'life', arc: { id: 'x', step: 1, of: 2 }, choices: [{ id: 'a', effects: {} }] },
    { id: 'e4', kind: 'society', choices: [{ id: 'a', byLevel: { low: { effects: { dream: -1 } }, high: { effects: { dream: 1 } } } }] },
  ];
  const share = costlessShare(events);
  assert.deepEqual(share.life, { n: 2, costless: 1 });
  assert.deepEqual(share.arc, { n: 1, costless: 1 });
  assert.deepEqual(share.society, { n: 1, costless: 0 });
});

test('chooser styles: advocate prefers advocacy, gauge styles take the biggest gain', () => {
  const ev = { id: 'e', kind: 'life' };
  const open = [item('a', { health: 1 }), item('b', { dream: 2 }), item('c', { relation: 1 }, ['advocate'])];
  const life = { gauges: { health: 5, relation: 5, independence: 5, dream: 5 } };
  assert.equal(chooser('advocate', createRng(1))(ev, open, {}, life).choice.id, 'c');
  assert.equal(chooser('dream', createRng(1))(ev, open, {}, life).choice.id, 'b');
  assert.equal(chooser('health', createRng(1))(ev, open, {}, life).choice.id, 'a');
});

test('randomPolicies stays within budget and is seeded', () => {
  const a = randomPolicies(7, LIFE.policies);
  assert.deepEqual(a, randomPolicies(7, LIFE.policies));
  const cost = a.reduce((n, id) => n + LIFE.policies.find((p) => p.id === id).cost, 0);
  assert.ok(cost <= 5 && cost >= 4, `cost ${cost}`);
});

test('simulatePeople returns both lives, endings and the profile type per person', () => {
  const rows = simulatePeople(6);
  assert.equal(rows.length, 6);
  for (const r of rows) {
    assert.ok(['sight', 'hearing', 'mobility', 'develop'].includes(r.type));
    assert.equal(r.lives.length, 2);
    assert.equal(r.endings.length, 2);
  }
});

test('strategyEndings plays one person with every strategy', () => {
  const ends = strategyEndings(3, ['random', 'advocate']);
  assert.deepEqual(Object.keys(ends), ['random', 'advocate']);
  assert.ok(ends.advocate.length === 3);
});
