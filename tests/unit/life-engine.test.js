import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DOMAINS, DEFAULT_SOCIETY, clampLevel, band, applyPolicies, policyCost } from '../../src/life/society.js';
import { STAGES, STAGE_TARGET, drawProfile, buildSchedule, PRE_ONSET_TARGET } from '../../src/life/schedule.js';
import { newLife, currentEvent, resolveEvent, applyChoice, applySpecialResult, isOver } from '../../src/life/state.js';
import { endingFor, closedDoors } from '../../src/life/endings.js';
import { protagonists, lifeEvents, eventById, endings, policies } from '../fixtures/life.js';

const stageOf = (id) => {
  const e = eventById(id);
  return e.stage;
};
const play = (life, pick = (r) => r.choices.find((c) => c.open).choice.id) => {
  let l = life;
  while (!isOver(l)) {
    const e = currentEvent(l, eventById);
    l = e.special ? applySpecialResult(l, 'success', eventById) : applyChoice(l, pick(resolveEvent(e, l.society)), eventById);
  }
  return l;
};

test('society constants and helpers', () => {
  assert.deepEqual(DOMAINS, ['education', 'work', 'mobility', 'info', 'care']);
  assert.deepEqual(DEFAULT_SOCIETY, { education: 3, work: 2, mobility: 2, info: 2, care: 3 });
  assert.equal(clampLevel(0), 1);
  assert.equal(clampLevel(9), 5);
  assert.equal(band(3), 'low');
  assert.equal(band(4), 'high');
  assert.equal(band(3, 3), 'high');
});

test('applyPolicies sums, rounds down after summing, clamps to 1..5, and policyCost adds costs', () => {
  const s = applyPolicies(DEFAULT_SOCIETY, ['bus', 'bell', 'bell2'], policies);
  assert.equal(s.mobility, 4);
  assert.equal(s.info, 3);
  assert.equal(applyPolicies({ ...DEFAULT_SOCIETY, mobility: 5 }, ['bus'], policies).mobility, 5);
  assert.equal(applyPolicies(DEFAULT_SOCIETY, ['bell'], policies).info, 2);
  assert.equal(policyCost(['bus', 'bell'], policies), 3);
});

test('stages and targets', () => {
  assert.deepEqual(STAGES.map((s) => s.id), ['child', 'school', 'teen', 'young', 'middle', 'old']);
  assert.deepEqual(STAGES.map((s) => s.age), [0, 8, 14, 20, 35, 65]);
  assert.deepEqual(STAGES.map((s) => s.label), ['어린 시절', '학교', '청소년', '청년', '중년', '노년']);
  assert.deepEqual(STAGE_TARGET, { child: 2, school: 3, teen: 3, young: 5, middle: 4, old: 2 });
});

test('same seed gives the same profile and schedule', () => {
  const a = drawProfile(7, protagonists);
  const b = drawProfile(7, protagonists);
  assert.deepEqual(a, b);
  assert.deepEqual(buildSchedule(a, lifeEvents, 7), buildSchedule(b, lifeEvents, 7));
  for (const k of ['health', 'relation', 'independence', 'dream']) assert.ok(a.start[k] >= 4 && a.start[k] <= 6);
});

test('who and onset overrides', () => {
  const p = drawProfile(3, protagonists, { who: 'mobility', onset: 'disease' });
  assert.equal(p.typeId, 'mobility');
  assert.equal(p.onsetKey, 'disease');
  assert.equal(p.onsetStage, 'middle');
  assert.equal(p.onsetAge, 42);
  assert.equal(p.adaptStage, 'middle');
  assert.equal(p.bigStage, 'middle');
  assert.equal(drawProfile(3, protagonists, { who: 'mobility', onset: 'nope' }).typeId, 'mobility');
});

test('middle-age onset moves adapt and big events to middle', () => {
  const p = drawProfile(3, protagonists, { who: 'mobility', onset: 'disease' });
  const sched = buildSchedule(p, lifeEvents, 3);
  const iOnset = sched.indexOf('onset-mobility-disease');
  const iAdapt = sched.indexOf('adapt-mobility');
  const iBig = sched.indexOf('big-mobility');
  assert.ok(iOnset >= 0 && iAdapt === iOnset + 1 && iBig === iAdapt + 1, JSON.stringify(sched));
  assert.equal(stageOf(sched[iOnset]), 'middle');
  const firstSociety = sched.findIndex((id) => eventById(id).kind === 'society');
  assert.ok(firstSociety > iOnset);
});

test('from-birth onset puts adapt in child and big in young', () => {
  const p = drawProfile(5, protagonists, { who: 'sight', onset: 'congenital' });
  assert.equal(p.onsetStage, null);
  assert.equal(p.adaptStage, 'child');
  assert.equal(p.bigStage, 'young');
  const sched = buildSchedule(p, lifeEvents, 5);
  assert.equal(sched[0], 'adapt-sight');
  assert.ok(!sched.some((id) => eventById(id).kind === 'onset'));
  assert.ok(sched.includes('big-sight'));
});

test('society never changes the schedule', () => {
  const p = drawProfile(11, protagonists);
  const sched = buildSchedule(p, lifeEvents, 11);
  const a = newLife(p, sched, DEFAULT_SOCIETY);
  const b = newLife(p, sched, { education: 5, work: 5, mobility: 5, info: 5, care: 5 });
  assert.deepEqual(play(a).history.map((h) => h.eventId), play(b).history.map((h) => h.eventId));
});

test('stage targets are met and no event repeats', () => {
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const p = drawProfile(seed, protagonists);
    const sched = buildSchedule(p, lifeEvents, seed);
    assert.equal(new Set(sched).size, sched.length);
    const perStage = {};
    for (const id of sched) {
      const e = eventById(id);
      const st = e.stage === 'any' ? null : e.stage;
      if (st) perStage[st] = (perStage[st] ?? 0) + 1;
    }
    const order = STAGES.map((x) => x.id);
    const pre = (st) => ['young', 'middle'].includes(p.onsetStage) && order.indexOf(st) < order.indexOf(p.onsetStage);
    for (const [st, n] of Object.entries(STAGE_TARGET)) assert.ok((perStage[st] ?? 0) + sched.filter((id) => eventById(id).stage === 'any' && [p.adaptStage, p.bigStage].includes(st)).length >= (pre(st) ? (PRE_ONSET_TARGET[st] ?? n) : n), `${seed} ${st}`);
  }
});

test('locked choice is reported with reason and cannot be applied', () => {
  const ev = eventById('soc-young-0');
  const r = resolveEvent(ev, DEFAULT_SOCIETY);
  const locked = r.choices.find((c) => c.choice.id === 'locked');
  assert.equal(locked.open, false);
  assert.equal(locked.reason, '아직 지원 제도가 없어요');
  assert.equal(resolveEvent(ev, { ...DEFAULT_SOCIETY, work: 4 }).choices.find((c) => c.choice.id === 'locked').open, true);
  const life = { ...newLife(drawProfile(1, protagonists), ['soc-young-0'], DEFAULT_SOCIETY) };
  assert.throws(() => applyChoice(life, 'locked', eventById), /locked choice: locked/);
});

test('band picks high result when domain level reaches highAt', () => {
  const p = drawProfile(1, protagonists);
  const low = applyChoice(newLife(p, ['soc-young-0'], DEFAULT_SOCIETY), 'banded', eventById);
  const high = applyChoice(newLife(p, ['soc-young-0'], { ...DEFAULT_SOCIETY, work: 4 }), 'banded', eventById);
  assert.equal(low.history[0].band, 'low');
  assert.equal(low.history[0].result, '낮은 결과');
  assert.equal(low.gauges.dream, p.start.dream - 1);
  assert.equal(high.history[0].result, '높은 결과');
  assert.equal(high.gauges.dream, p.start.dream + 2);
});

test('gauges clamp to 0..10', () => {
  const p = { ...drawProfile(1, protagonists), start: { health: 10, relation: 10, independence: 0, dream: 0 } };
  const l = applySpecialResult(newLife(p, ['big-mobility'], DEFAULT_SOCIETY), 'fail', eventById);
  assert.equal(l.gauges.independence, 0);
  const l2 = applyChoice(newLife(p, ['life-child-0'], DEFAULT_SOCIETY), 'a', eventById);
  assert.equal(l2.gauges.relation, 10);
});

test('history records locked choices for closedDoors', () => {
  const p = drawProfile(1, protagonists);
  const l = applyChoice(newLife(p, ['soc-young-0'], DEFAULT_SOCIETY), 'open', eventById);
  assert.deepEqual(l.history[0].locked, ['locked']);
  assert.deepEqual(closedDoors(l, lifeEvents).map(({ eventId, choiceId, choiceLabel, reason }) => ({ eventId, choiceId, choiceLabel, reason })), [{ eventId: 'soc-young-0', choiceId: 'locked', choiceLabel: '선택 locked', reason: '아직 지원 제도가 없어요' }]);
});

test('special outcome applies success/fail/skip', () => {
  const p = drawProfile(1, protagonists);
  const s = applySpecialResult(newLife(p, ['big-mobility'], DEFAULT_SOCIETY), 'success', eventById);
  assert.equal(s.gauges.independence, Math.min(10, p.start.independence + 2));
  assert.equal(s.history[0].choiceId, 'special:success');
  const k = applySpecialResult(newLife(p, ['big-mobility'], DEFAULT_SOCIETY), 'skip', eventById);
  assert.deepEqual(k.gauges, p.start);
  assert.ok(isOver(k));
});

test('flags accumulate with repeats', () => {
  const ev = { id: 'x', stage: 'teen', kind: 'life', types: ['all'], choices: [{ id: 'adv', label: 'l', effects: {}, result: 'r', flags: ['advocate'] }] };
  const byId = (id) => (id === 'x' ? ev : null);
  let l = newLife(drawProfile(1, protagonists), ['x', 'x'], DEFAULT_SOCIETY);
  l = applyChoice(applyChoice(l, 'adv', byId), 'adv', byId);
  assert.deepEqual(l.flags, ['advocate', 'advocate']);
});

test('endingFor picks first matching ending, default last', () => {
  const life = (g, history = []) => ({ gauges: g, flags: [], history });
  assert.equal(endingFor(life({ health: 5, relation: 5, independence: 5, dream: 9 }), endings).id, 'dream');
  assert.equal(endingFor(life({ health: 2, relation: 2, independence: 2, dream: 2 }), endings).id, 'closed');
  assert.equal(endingFor(life({ health: 6, relation: 6, independence: 6, dream: 6 }), endings).id, 'quiet');
});

test('newLife copies inputs and starts at index 0', () => {
  const p = drawProfile(1, protagonists);
  const soc = { ...DEFAULT_SOCIETY };
  const l = newLife(p, ['a'], soc);
  soc.work = 5;
  assert.equal(l.society.work, 2);
  assert.equal(l.index, 0);
  assert.deepEqual(l.gauges, p.start);
  assert.equal(currentEvent(newLife(p, [], soc), eventById), null);
});


test('skipping a special keeps the outcome society decides: adapt still teaches, a big event follows the domain', async () => {
  const { skipOutcome } = await import('../../src/life/state.js');
  const soc = (info, mobility) => ({ education: 3, work: 2, mobility, info, care: 3 });
  assert.equal(skipOutcome({ kind: 'adapt' }, soc(2, 2)), 'success');
  assert.equal(skipOutcome({ kind: 'big', special: 'kiosk', domain: 'info' }, soc(2, 2)), 'fail');
  assert.equal(skipOutcome({ kind: 'big', special: 'kiosk', domain: 'info' }, soc(4, 2)), 'success');
  assert.equal(skipOutcome({ kind: 'big', special: 'busstop', domain: 'mobility' }, soc(2, 2)), 'fail');
  assert.equal(skipOutcome({ kind: 'big', special: 'busstop', domain: 'mobility' }, soc(2, 4)), 'success');
});

test('eventText uses the open-society wording when the area is open', async () => {
  const { eventText } = await import('../../src/life/state.js');
  const ev = { domain: 'mobility', text: '계단 버스예요.', textHigh: '저상버스가 와요.' };
  assert.equal(eventText(ev, { mobility: 2 }), '계단 버스예요.');
  assert.equal(eventText(ev, { mobility: 4 }), '저상버스가 와요.');
  assert.equal(eventText({ text: 'a' }, { mobility: 5 }), 'a');
});
