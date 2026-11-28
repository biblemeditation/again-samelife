import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toggleCard, evaluate, helpedPeople } from '../../src/logic/solutions.js';
import { fixtureChapter as fx } from '../fixtures/chapter.js';

test('toggleCard enforces budget', () => {
  const s = ['a', 'b', 'c'];
  assert.equal(toggleCard(s, 'd', 3), s);
  assert.deepEqual(toggleCard(s, 'b', 3), ['a', 'c']);
  assert.deepEqual(toggleCard([], 'a', 3), ['a']);
});

test('evaluate: all required features → independent', () => {
  assert.deepEqual(evaluate(fx, 'blind', ['voice', 'braille', 'ad']), { outcome: 'independent', features: ['voice'], missing: [] });
});

test('evaluate: partial card only → assisted', () => {
  const r = evaluate(fx, 'blind', ['bell']);
  assert.equal(r.outcome, 'assisted');
  assert.deepEqual(r.missing, ['voice']);
  assert.deepEqual(r.features, ['help']);
});

test('evaluate: bad card only → blocked', () => {
  assert.equal(evaluate(fx, 'blind', ['ad']).outcome, 'blocked');
  assert.equal(evaluate(fx, 'blind', []).outcome, 'blocked');
});

test('evaluate: variant changes requirement', () => {
  const r = evaluate(fx, 'low-vision', ['voice']);
  assert.equal(r.outcome, 'assisted');
  assert.deepEqual(r.missing, ['magnify']);
});

test('evaluate: extraFeatures satisfy requirement', () => {
  const ch = { ...fx, replay: { requires: { x: ['easy-notice'] } } };
  assert.equal(evaluate(ch, 'x', [], ['easy-notice']).outcome, 'independent');
});

test('evaluate: unknown variant has no requirements', () => {
  assert.equal(evaluate(fx, 'nobody', ['ad']).outcome, 'independent');
});

test('helpedPeople is unique and ordered', () => {
  const ch = structuredClone(fx);
  ch.cards[1].helps = ['tourist', 'grandpa'];
  const people = helpedPeople(ch, ['keypad', 'voice']);
  assert.deepEqual(people.map((p) => p.id), ['grandpa', 'tourist']);
});

test('helpedPeople adds people helped by non-card features', () => {
  const ch = structuredClone(fx);
  ch.featureHelps = { 'easy-notice': ['courier'] };
  assert.deepEqual(helpedPeople(ch, [], ['easy-notice']).map((p) => p.id), ['courier']);
  assert.deepEqual(helpedPeople(ch, [], []).map((p) => p.id), []);
});
