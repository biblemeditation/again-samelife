import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickMoment, checkMoment, applyDrift, settle, GAUGE_LOW, GAUGE_HIGH } from '../../src/life/moments.js';
import { lifeTimeline } from '../../src/life/timeline.js';
import { newLife, isOver, currentEvent, applyChoice } from '../../src/life/state.js';
import { DRIFT_RULES } from '../../src/content/life/drift.js';
import { validateEvent } from '../../src/content/life/validate.js';

const GAUGES = ['health', 'relation', 'independence', 'dream'];
const gaugeEvent = (gauge, level, band) => ({
  id: `gauge-${gauge}-${level}-${band}`, kind: 'gauge', stage: 'any', types: ['all'], gauge, level, band,
  art: 'scene-home', title: `${gauge} ${level}`, text: '지금의 나',
  ...(level === 'low' ? { domain: 'care', factId: 'kr-living' } : {}),
  choices: level === 'low'
    ? [{ id: 'rest', label: '쉬기', effects: { health: 1 }, result: '쉬었어요.' }, { id: 'support', label: '지원 받기', requires: { domain: 'care', min: 4 }, locked: '이 지역엔 지원이 모자라요', effects: { health: 2 }, result: '도움을 받았어요.' }]
    : [{ id: 'go', label: '도전하기', effects: { dream: 1, health: -1 }, result: '도전했어요.' }, { id: 'pass', label: '다음에', effects: {}, result: '다음을 기약했어요.' }],
});
const MOMENTS = GAUGES.flatMap((g) => ['low', 'high'].flatMap((l) => ['youth', 'adult', 'old'].map((b) => gaugeEvent(g, l, b))));
const plain = (id, stage) => ({ id, kind: 'life', stage, types: ['all'], art: 'scene-home', title: id, text: id, choices: [{ id: 'a', label: 'a', effects: {} }, { id: 'b', label: 'b', effects: {} }] });
const PLAIN = [plain('s1', 'school'), plain('s2', 'school'), plain('t1', 'teen'), plain('o1', 'old')];
const EVENTS = [...PLAIN, ...MOMENTS];
const byId = (id) => EVENTS.find((e) => e.id === id) ?? null;
const PROFILE = { seed: 1, typeId: 'sight', variantId: 'v', onsetKey: 'congenital', onsetStage: null, onsetAge: 0, adaptStage: 'child', bigStage: 'young', start: { health: 5, relation: 5, independence: 5, dream: 5 } };
const SOCIETY = { education: 3, work: 2, mobility: 2, info: 2, care: 2 };
const lifeWith = (schedule, gauges, index = 0, society = SOCIETY) => ({ ...newLife({ ...PROFILE, start: gauges }, schedule, society), index });
const deps = { events: EVENTS, eventById: byId, rules: DRIFT_RULES };

test('thresholds are 3 and 9', () => {
  assert.equal(GAUGE_LOW, 3);
  assert.equal(GAUGE_HIGH, 9);
  assert.equal(pickMoment({ health: 5, relation: 8, independence: 5, dream: 5 }, 'young', EVENTS), null);
});

test('pickMoment returns null in childhood and when no gauge is extreme', () => {
  assert.equal(pickMoment({ health: 5, relation: 6, independence: 4, dream: 7 }, 'young', EVENTS), null);
  assert.equal(pickMoment({ health: 1, relation: 5, independence: 5, dream: 5 }, 'child', EVENTS), null);
});

test('ties go low first, then 건강→관계→자립→꿈', () => {
  assert.equal(pickMoment({ health: 2, relation: 5, independence: 5, dream: 9 }, 'young', EVENTS), 'gauge-health-low-adult');
  assert.equal(pickMoment({ health: 5, relation: 9, independence: 9, dream: 5 }, 'teen', EVENTS), 'gauge-relation-high-youth');
  assert.equal(pickMoment({ health: 5, relation: 8, independence: 5, dream: 1 }, 'old', EVENTS), 'gauge-dream-low-old');
});

test('a used moment falls to the next candidate', () => {
  assert.equal(pickMoment({ health: 2, relation: 9, independence: 5, dream: 5 }, 'teen', EVENTS, ['gauge-health-low-youth']), 'gauge-relation-high-youth');
});

test('a moment after the last event delays the end', () => {
  let life = lifeWith(['o1'], { health: 1, relation: 5, independence: 5, dream: 5 }, 1);
  assert.equal(isOver(life), true);
  life = checkMoment(life, 'old', EVENTS);
  assert.equal(isOver(life), false);
  assert.equal(currentEvent(life, byId).id, 'gauge-health-low-old');
  life = applyChoice(life, 'rest', byId);
  assert.equal(isOver(life), true);
  assert.equal(checkMoment(life, 'old', EVENTS).schedule.length, 2);
});

test('drift clamps and records the real change', () => {
  const { life, lines } = applyDrift(lifeWith(['s1'], { health: 0, relation: 5, independence: 5, dream: 9 }), 'school', SOCIETY, DRIFT_RULES);
  // Rest lifts health to 1, then the strain of a big dream takes it back (Phase 5b); each line records what really moved.
  assert.deepEqual(lines.map((l) => [l.id, l.effects]), [['health-low', { health: 1, dream: -1 }], ['dream-strain', { health: -1 }]]);
  assert.equal(life.gauges.health, 0);
  assert.equal(life.gauges.dream, 8);
  assert.equal(life.shifts[0].stage, 'school');
  assert.deepEqual(life.driftStages, ['school']);
});

test('a drift lift never lands on a gauge that is already high', () => {
  const { lines } = applyDrift(lifeWith(['s1'], { health: 9, relation: 9, independence: 9, dream: 8 }), 'school', SOCIETY, DRIFT_RULES);
  assert.deepEqual(lines.map((l) => l.id), []);
});

test('drift caps at two lines and honours 돌봄', () => {
  const g = { health: 2, relation: 9, independence: 9, dream: 5 };
  const closed = applyDrift(lifeWith(['s1'], g), 'school', SOCIETY, DRIFT_RULES);
  assert.deepEqual(closed.lines.map((l) => l.id), ['relation-high', 'health-low']);
  assert.deepEqual(closed.lines[1].effects, { health: 1, dream: -1 });
  const open = applyDrift(lifeWith(['s1'], g, 0, { ...SOCIETY, care: 4 }), 'school', { ...SOCIETY, care: 4 }, DRIFT_RULES);
  assert.deepEqual(open.lines.map((l) => l.id), ['relation-high', 'health-low']);
  assert.equal(open.lines[1].text, '활동지원 덕분에 쉬면서도 하고 싶은 일을 이어 갔어요.');
  assert.deepEqual(open.lines[1].effects, { health: 1 });
  assert.equal(open.life.gauges.dream, 5);
});

test('settle is idempotent at a boundary', () => {
  let life = lifeWith(['s1', 't1'], { health: 1, relation: 5, independence: 5, dream: 5 }, 1);
  let s = settle(life, SOCIETY, deps);
  assert.equal(s.kind, 'moment');
  life = s.life;
  assert.equal(settle(life, SOCIETY, deps).kind, null);
  assert.deepEqual(life.schedule, ['s1', 'gauge-health-low-youth', 't1']);
  life = applyChoice(life, 'rest', byId);
  s = settle(life, SOCIETY, deps);
  assert.equal(s.kind, 'drift');
  life = s.life;
  assert.equal(settle(life, SOCIETY, deps).kind, null);
  assert.deepEqual(life.momentStages, ['school']);
  assert.deepEqual(life.driftStages, ['teen']);
  assert.equal(life.schedule.length, 3);
});

test('settle never drifts into childhood and checks no moment before the first event', () => {
  const life = lifeWith([plain('c1', 'child').id], { health: 1, relation: 9, independence: 5, dream: 5 });
  const events = [...EVENTS, plain('c1', 'child')];
  assert.equal(settle(life, SOCIETY, { ...deps, events, eventById: (id) => events.find((e) => e.id === id) }).kind, null);
});

test('lifeTimeline gives a moment its predecessor stage and age and leaves other ages alone', () => {
  const base = lifeTimeline(PROFILE, ['s1', 's2', 't1'], byId);
  const withMoment = lifeTimeline(PROFILE, ['s1', 's2', 'gauge-health-low-youth', 't1'], byId);
  assert.deepEqual(withMoment, [base[0], base[1], { eventId: 'gauge-health-low-youth', stage: base[1].stage, age: base[1].age }, base[2]]);
});

test('validateEvent accepts the gauge shape and rejects a low event without a gated choice', () => {
  assert.deepEqual(validateEvent(gaugeEvent('health', 'low', 'adult')), []);
  assert.deepEqual(validateEvent(gaugeEvent('dream', 'high', 'old')), []);
  const bad = gaugeEvent('health', 'low', 'adult');
  bad.choices = bad.choices.filter((c) => !c.requires);
  bad.choices.push({ id: 'x', label: 'x', effects: {} });
  assert.ok(validateEvent(bad).some((e) => /gated/.test(e)));
  const noTrade = gaugeEvent('dream', 'high', 'old');
  noTrade.choices = [{ id: 'a', label: 'a', effects: { dream: 1 } }, { id: 'b', label: 'b', effects: {} }];
  assert.ok(validateEvent(noTrade).some((e) => /trade/.test(e)));
  const wrongId = { ...gaugeEvent('dream', 'high', 'old'), id: 'gauge-x' };
  assert.ok(validateEvent(wrongId).length > 0);
});
