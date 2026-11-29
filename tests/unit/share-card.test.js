import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shareCardAlt, shareText } from '../../src/ui/share-card.js';

test('shareCardAlt mentions pledge and helped count', () => {
  const alt = shareCardAlt({ pledgeText: '영상에 자막 달기', changes: ['음성 안내'], helpedCount: 7 });
  assert.match(alt, /영상에 자막 달기/);
  assert.match(alt, /함께 좋아지는 사람들 7가지/);
  assert.doesNotMatch(alt, /7명/);
  assert.match(alt, /1가지/);
});

test('shareText adds hashtag only when set', () => {
  assert.equal(shareText({ pledgeText: 'A', campaign: { hashtag: '' } }), 'A — 다시, 같은 삶');
  assert.equal(shareText({ pledgeText: 'A', campaign: { hashtag: '#문턱없는하루' } }), 'A — 다시, 같은 삶 #문턱없는하루');
});
