// Life 2 replays life 1: moments society did not touch go by on their own; the rest is lived again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eventById } from '../../src/content/life/index.js';
import { replayPick } from '../../src/life/replay.js';
import { doorChanges, doorsOpenedBy, domainMet } from '../../src/life/endings.js';
import { DEFAULT_SOCIETY } from '../../src/life/society.js';
import { simulatePeople, randomPolicies } from '../support/simulate.js';

const gated = { id: 'g', kind: 'life', choices: [{ id: 'a', label: '그냥 하기', effects: {} }, { id: 'b', label: '지원받아 하기', requires: { domain: 'work', min: 4 }, locked: '없어요', effects: {} }] };
const prev = (entries) => ({ history: entries });

test('replayPick: society, big days, the body changing and moments are always lived', () => {
  for (const kind of ['society', 'big', 'onset', 'gauge']) {
    const ev = { id: `k-${kind}`, kind, choices: [{ id: 'a', effects: {} }] };
    assert.equal(replayPick(ev, DEFAULT_SOCIETY, prev([{ eventId: ev.id, kind, band: 'low', locked: [], choiceId: 'a' }])), null, kind);
  }
});

test('replayPick: an untouched moment repeats the life-1 choice; a new one is lived', () => {
  const ev = eventById('life-child-friend');
  assert.equal(replayPick(ev, DEFAULT_SOCIETY, prev([{ eventId: ev.id, kind: 'life', band: 'low', locked: [], choiceId: 'swing' }])), 'swing');
  assert.equal(replayPick(ev, DEFAULT_SOCIETY, prev([])), null);
  assert.equal(replayPick(ev, DEFAULT_SOCIETY, null), null, 'life 1 never replays');
});

test('replayPick: when society opened a door in the moment, the player chooses again', () => {
  const before = prev([{ eventId: 'g', kind: 'life', band: 'low', locked: ['b'], choiceId: 'a' }]);
  assert.equal(replayPick(gated, { ...DEFAULT_SOCIETY, work: 2 }, before), 'a');
  assert.equal(replayPick(gated, { ...DEFAULT_SOCIETY, work: 4 }, before), null);
});

test('replayPick: 나만의 방법 repeats how it went', () => {
  const ev = { id: 'adapt-x', kind: 'adapt', choices: undefined };
  assert.equal(replayPick(ev, DEFAULT_SOCIETY, prev([{ eventId: 'adapt-x', kind: 'adapt', band: 'low', locked: [], choiceId: 'special:skip' }])), 'special:skip');
});

test('doorChanges: closed doors in life 1 that opened, stayed closed, or never came up in life 2', () => {
  const events = [gated, { id: 'h', kind: 'society', domain: 'care', choices: [{ id: 'x', label: '돌봄 받기', requires: { domain: 'care', min: 4 }, locked: '대기' }] },
    { id: 'k', kind: 'life', choices: [{ id: 'y', label: '버스 타기', requires: { domain: 'mobility', min: 4 }, locked: '계단' }] }];
  const first = prev([{ eventId: 'g', locked: ['b'] }, { eventId: 'h', locked: ['x'] }, { eventId: 'k', locked: ['y'] }]);
  const second = prev([{ eventId: 'g', locked: [] }, { eventId: 'h', locked: ['x'] }]);
  const d = doorChanges(first, second, events);
  assert.deepEqual(d.closed.map((x) => x.choiceId), ['b', 'x', 'y']);
  assert.deepEqual(d.opened.map((x) => x.choiceLabel), ['지원받아 하기']);
  assert.deepEqual(d.stillClosed.map((x) => x.choiceId), ['x']);
  assert.deepEqual(d.unmet.map((x) => x.choiceId), ['y']);
  assert.deepEqual(d.stillClosedDomains, ['care']);
});

test('doorsOpenedBy: the life-1 doors one policy alone would have opened', () => {
  const events = [gated];
  const first = prev([{ eventId: 'g', locked: ['b'] }]);
  const strong = { id: 'w2', domain: 'work', effects: { work: 2 } };
  const weak = { id: 'w1', domain: 'work', effects: { work: 1 } };
  const other = { id: 'm', domain: 'mobility', effects: { mobility: 2 } };
  assert.deepEqual(doorsOpenedBy(strong, first, events, DEFAULT_SOCIETY).map((x) => x.choiceId), ['b']);
  assert.deepEqual(doorsOpenedBy(weak, first, events, DEFAULT_SOCIETY), []);
  assert.deepEqual(doorsOpenedBy(other, first, events, DEFAULT_SOCIETY), []);
});

test('domainMet: whether an area ever came up in this life', () => {
  const events = [gated, { id: 'h', kind: 'society', domain: 'care', choices: [{ id: 'x' }] }];
  const first = prev([{ eventId: 'g', locked: ['b'] }, { eventId: 'h', locked: [] }]);
  assert.equal(domainMet(first, 'work', events), true);
  assert.equal(domainMet(first, 'care', events), true);
  assert.equal(domainMet(first, 'education', events), false);
});

test('in simulation, life 2 asks for 9–14 direct decisions on average and never fewer than 5', () => {
  const direct = (row) => row.lives[1].history.filter((h) => replayPick(eventById(h.eventId), row.lives[1].society, row.lives[0]) === null).length;
  for (const opts of [{}, { policies: (_, seed) => randomPolicies(seed) }]) {
    const rows = simulatePeople(400, opts);
    const counts = rows.map(direct);
    const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
    assert.ok(mean >= 9 && mean <= 14, `mean direct decisions ${mean.toFixed(1)}`);
    assert.ok(Math.min(...counts) >= 5, `fewest ${Math.min(...counts)}`);
  }
});

test('lifeChanged: a door opened or the ending changed', async () => {
  const { lifeChanged } = await import('../../src/life/endings.js');
  const endings = [{ id: 'up', when: (g) => g.dream >= 9 }, { id: 'quiet' }];
  const g = (dream) => ({ health: 5, relation: 5, independence: 5, dream });
  const first = { gauges: g(5), flags: [], history: [{ eventId: 'g', locked: ['b'] }] };
  assert.equal(lifeChanged(first, { gauges: g(5), flags: [], history: [{ eventId: 'g', locked: ['b'] }] }, [gated], endings), false);
  assert.equal(lifeChanged(first, { gauges: g(5), flags: [], history: [{ eventId: 'g', locked: [] }] }, [gated], endings), true, 'door opened');
  assert.equal(lifeChanged(first, { gauges: g(9), flags: [], history: [{ eventId: 'g', locked: ['b'] }] }, [gated], endings), true, 'ending changed');
});

test('drawProfile can leave out the person just met, keeping the others in proportion', async () => {
  const { drawProfile } = await import('../../src/life/schedule.js');
  const { LIFE: content } = await import('../../src/content/life/index.js');
  const counts = {};
  for (let seed = 1; seed <= 600; seed++) {
    const p = drawProfile(seed, content.protagonists, { exclude: 'mobility' });
    counts[p.typeId] = (counts[p.typeId] ?? 0) + 1;
  }
  assert.equal(counts.mobility, undefined);
  assert.ok(counts.hearing > counts.sight && counts.hearing > counts.develop, JSON.stringify(counts));
  assert.equal(drawProfile(5, content.protagonists, { who: 'sight', exclude: 'sight' }).typeId, 'sight', 'an explicit ?who= still wins');
});
