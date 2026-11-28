import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scoreRewrite, rewriteFeatures } from '../../src/logic/notice.js';
import { develop } from '../../src/content/chapters/develop.js';

test('scoreRewrite counts easiest picks and collects principles', () => {
  const items = [
    { options: [{ text: 'a', principle: '문장이 길어요' }, { text: 'b', easiest: true }, { text: 'c', principle: '어려운 한자어가 있어요' }] },
    { options: [{ text: 'd', easiest: true }, { text: 'e', principle: '문장이 길어요' }, { text: 'f', principle: 'x' }] },
  ];
  assert.deepEqual(scoreRewrite(items, [1, 1]), { correct: 1, total: 2, missedPrinciples: ['문장이 길어요'] });
  assert.deepEqual(scoreRewrite(items, [0, 1]), { correct: 0, total: 2, missedPrinciples: ['문장이 길어요'] });
});

test('scoreRewrite treats missing picks as wrong without principle', () => {
  const items = [{ options: [{ text: 'a', easiest: true }, { text: 'b', principle: 'p' }] }];
  assert.deepEqual(scoreRewrite(items, []), { correct: 0, total: 1, missedPrinciples: [] });
});

test('rewriteFeatures allows one miss', () => {
  assert.deepEqual(rewriteFeatures({ correct: 4, total: 4 }), ['easy-notice']);
  assert.deepEqual(rewriteFeatures({ correct: 3, total: 4 }), ['easy-notice']);
  assert.deepEqual(rewriteFeatures({ correct: 2, total: 4 }), []);
});

test('develop data: every rewrite item has exactly one easiest option', () => {
  assert.equal(develop.rewrite.items.length, 4);
  for (const item of develop.rewrite.items) {
    assert.equal(item.options.filter((o) => o.easiest).length, 1);
    for (const o of item.options) if (!o.easiest) assert.ok(o.principle, o.text);
  }
});

test('develop variant weights follow the registry', () => {
  const [autism, intellectual] = develop.persona.variants;
  assert.equal(autism.weight, 1.8);
  assert.equal(intellectual.weight, 8.9);
});
