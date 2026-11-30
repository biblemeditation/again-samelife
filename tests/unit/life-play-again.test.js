// Phase 5b: a life that is worth living again — health can recover, and the second life does not end the same way for most.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LIFE } from '../../src/content/life/index.js';
import { DRIFT_RULES } from '../../src/content/life/drift.js';
import { applyDrift } from '../../src/life/moments.js';
import { summaryFor, stageDoors, recordFrom } from '../../src/life/endings.js';
import { eventById } from '../../src/content/life/index.js';
import { ARCS_BY_ID } from '../../src/content/life/arcs.js';
import { FACTS } from '../../src/content/facts.js';
import { simulatePeople } from '../support/simulate.js';

const ROWS = simulatePeople(800);
const TYPES = ['mobility', 'sight', 'hearing', 'develop'];
const life = (gauges) => ({ gauges, driftStages: [], shifts: [] });
const SOCIETY = { education: 2, work: 2, mobility: 2, info: 2, care: 2 };

test('when health is low, the next stage brings rest: health back at the cost of a plan, or without the cost where 돌봄 is open', () => {
  const g = { health: 4, relation: 5, independence: 5, dream: 5 };
  const today = applyDrift(life(g), 'young', SOCIETY, DRIFT_RULES);
  assert.equal(today.life.gauges.health, 5);
  assert.equal(today.life.gauges.dream, 4);
  const open = applyDrift(life(g), 'young', { ...SOCIETY, care: 4 }, DRIFT_RULES);
  assert.equal(open.life.gauges.health, 5);
  assert.equal(open.life.gauges.dream, 5);
  assert.notEqual(today.lines[0].text, open.lines[0].text);
});

test('in simulation, health ends near the middle, not near the bottom, in both lives', () => {
  for (const type of TYPES) for (const k of [0, 1]) {
    const rows = ROWS.filter((r) => r.type === type);
    const mean = rows.reduce((n, r) => n + r.lives[k].gauges.health, 0) / rows.length;
    assert.ok(mean >= 4.5, `${type} life ${k + 1}: health ${mean.toFixed(1)}`);
  }
});

test('the second life does not end the same way for most people of a type, and 단단한 일상 can be reached', () => {
  for (const type of TYPES) {
    const ends = ROWS.filter((r) => r.type === type).map((r) => r.endings[1]);
    const counts = {};
    for (const id of ends) counts[id] = (counts[id] ?? 0) + 1;
    const [topId, n] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    assert.ok(n / ends.length <= 0.5, `${type}: ${topId} ${(n / ends.length).toFixed(2)}`);
  }
  const steady = ROWS.filter((r) => r.endings[1] === 'steady').length / ROWS.length;
  assert.ok(steady >= 0.04, `steady ${steady.toFixed(3)}`);
});

test('help at work eases the strain: a work door gives health, not 자립', () => {
  for (const e of LIFE.events) for (const c of e.choices ?? []) {
    if (c.requires?.domain !== 'work') continue;
    assert.ok(!(c.effects?.independence > 0), `${e.id}.${c.id}`);
  }
});

test('문이 닫혔던 삶 speaks differently when some doors did open', () => {
  const closed = LIFE.endings.find((e) => e.id === 'closed');
  const none = { history: [{ eventId: 'x', locked: ['a', 'b', 'c'], opened: [] }] };
  const some = { history: [{ eventId: 'x', locked: ['a', 'b', 'c'], opened: ['d'] }] };
  assert.equal(summaryFor(closed, none), closed.summary);
  assert.notEqual(summaryFor(closed, some), closed.summary);
  assert.match(summaryFor(closed, some), /열린 문도/);
  const dream = LIFE.endings.find((e) => e.id === 'dream');
  assert.equal(summaryFor(dream, some), dream.summary);
});

test('each stage has a question, and its answer counts the doors it met: closed and opened', () => {
  const r = ROWS.find((x) => x.lives[0].history.some((h) => h.locked?.length));
  const l = r.lives[0];
  const all = ['child', 'school', 'teen', 'young', 'middle', 'old'].map((s) => stageDoors(l, s, eventById));
  assert.equal(all.reduce((n, d) => n + d.closed, 0), l.history.reduce((n, h) => n + (h.locked?.length ?? 0), 0));
  assert.equal(all.reduce((n, d) => n + d.opened, 0), l.history.reduce((n, h) => n + (h.opened?.length ?? 0), 0));
});

test('a life leaves its mark in the record book: who was met, how stories ended, which doors opened', () => {
  const r = ROWS.find((x) => x.lives[1].history.some((h) => h.opened?.length) && Object.values(x.lives[1].arcs).some((a) => a.ended));
  const rec = recordFrom(r.lives[1], ARCS_BY_ID);
  assert.deepEqual(rec.met, [r.type]);
  assert.ok(rec.stories.length >= 1 && rec.stories.every((s) => /^[a-z]+:.+/.test(s)), rec.stories.join(' | '));
  assert.ok(rec.doors.length >= 1 && rec.doors.every((d) => d.includes('.')));
});

test('a few facts can be guessed first: three options, one of them the real figure', () => {
  const guessable = Object.values(FACTS).filter((f) => f.guess);
  assert.ok(guessable.length >= 6, `${guessable.length}`);
  for (const f of guessable) {
    assert.ok(f.guess.question.endsWith('?'), f.id);
    assert.equal(f.guess.options.length, 3, f.id);
    assert.ok(Number.isInteger(f.guess.answer) && f.guess.answer >= 0 && f.guess.answer < 3, f.id);
    assert.ok(LIFE.events.some((e) => e.factId === f.id), `${f.id} is behind some scene`);
  }
});
