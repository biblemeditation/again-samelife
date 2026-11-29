import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advanceArc, activeArcs, dueSteps, placeArcs, arcStories, flattenArcs, ARC_MAX_ACTIVE, ARC_OVERFLOW } from '../../src/life/arcs.js';
import { settle } from '../../src/life/moments.js';
import { lifeTimeline } from '../../src/life/timeline.js';
import { newLife, applyChoice } from '../../src/life/state.js';
import { buildSchedule, STAGES } from '../../src/life/schedule.js';
import { validateArcs } from '../../src/content/life/validate.js';

const step = (arc, n, of, path, stage, choices) => ({
  id: `arc-${arc}-${n}-${path}`, kind: 'life', stage, types: ['all'], art: 'scene-home', title: `${arc}${n}`, text: `${arc} ${n}`, arc: { id: arc, step: n, of, path }, choices,
});
const ch = (id, extra = {}) => ({ id, label: id, effects: {}, result: id, ...extra });
const ARCS = [
  { id: 'a', title: 'A', steps: [
    { stage: 'child', variants: { start: step('a', 1, 3, 'start', 'child', [ch('go', { path: 'x' }), ch('no')]) } },
    { stage: 'school', variants: { x: step('a', 2, 3, 'x', 'school', [ch('more', { path: 'y' }), ch('stop', { end: 'a 끝' })]) } },
    { stage: 'teen', variants: { y: step('a', 3, 3, 'y', 'teen', [ch('fin', { end: 'a 완' }), ch('fin2', { end: 'a 완2' })]) } },
  ] },
  { id: 'b', title: 'B', steps: [
    { stage: 'child', variants: { start: step('b', 1, 3, 'start', 'child', [ch('go', { path: 'p' }), ch('no')]) } },
    { stage: 'teen', variants: { p: step('b', 2, 3, 'p', 'teen', [ch('k', { path: 'q' }), ch('e', { end: 'b 끝' })]) } },
    { stage: 'young', variants: { q: step('b', 3, 3, 'q', 'young', [ch('f', { end: 'b 완' }), ch('g', { end: 'b 완2' })]) } },
  ] },
  { id: 'c', title: 'C', steps: [
    { stage: 'school', variants: { start: step('c', 1, 2, 'start', 'school', [ch('go', { path: 'm' }), ch('no')]) } },
    { stage: 'teen', variants: { m: step('c', 2, 2, 'm', 'teen', [ch('f', { end: 'c 끝' }), ch('g', { end: 'c 끝2' })]) } },
  ] },
  { id: 'e', title: 'E', steps: [
    { stage: 'child', variants: { start: step('e', 1, 3, 'start', 'child', [ch('go', { path: 'z' }), ch('no')]) } },
    { stage: 'school', variants: { z: step('e', 2, 3, 'z', 'school', [ch('w', { path: 'zz' }), ch('v', { end: 'e 끝' })]) } },
    { stage: 'teen', variants: { zz: step('e', 3, 3, 'zz', 'teen', [ch('f', { end: 'e 완' }), ch('g', { end: 'e 완2' })]) } },
  ] },
];
const plain = (id, stage, kind = 'life') => ({ id, kind, stage, types: ['all'], art: 'scene-home', title: id, text: id, choices: [ch('a'), ch('b')], ...(kind === 'society' ? { domain: 'care', factId: 'kr-living' } : {}) });
const PLAIN = [plain('c1', 'child'), plain('s1', 'school'), plain('s2', 'school'), plain('s3', 'school'), plain('soc-s', 'school', 'society'), plain('t1', 'teen'), plain('y1', 'young'), plain('m1', 'middle'), plain('o1', 'old')];
const EVENTS = [...PLAIN, ...flattenArcs(ARCS)];
const byId = (id) => EVENTS.find((e) => e.id === id) ?? null;
const arcsById = Object.fromEntries(ARCS.map((a) => [a.id, a]));
const PROFILE = { seed: 1, typeId: 'sight', variantId: 'v', onsetKey: 'congenital', onsetStage: null, onsetAge: 0, adaptStage: 'child', bigStage: 'young', start: { health: 5, relation: 5, independence: 5, dream: 5 } };
const SOCIETY = { education: 3, work: 2, mobility: 2, info: 2, care: 3 };
const lifeWith = (schedule, arcs, index) => ({ ...newLife(PROFILE, schedule, SOCIETY), arcs, index });
const DEPS = { arcsById, events: EVENTS, eventById: byId };

test('limits: two arcs at once, overflow as many as can be due', () => {
  assert.equal(ARC_MAX_ACTIVE, 2);
  assert.equal(ARC_OVERFLOW, ARC_MAX_ACTIVE);
});

test('a starter choice with a path starts the arc; one without does not', () => {
  const ev = byId('arc-a-1-start');
  assert.deepEqual(advanceArc({}, ev, ev.choices[0]), { a: { step: 1, path: 'x', ended: false, ending: null } });
  assert.deepEqual(advanceArc({}, ev, ev.choices[1]), {});
  const life = applyChoice(lifeWith(['arc-a-1-start', 's1'], {}, 0), 'go', byId);
  assert.deepEqual(activeArcs(life.arcs), ['a']);
});

test('a choice with end closes the arc with its ending line', () => {
  const ev = byId('arc-a-2-x');
  assert.deepEqual(advanceArc({ a: { step: 1, path: 'x', ended: false, ending: null } }, ev, ev.choices[1]), { a: { step: 2, path: 'x', ended: true, ending: 'a 끝' } });
});

test('due steps fill this stage life slots in seed order and keep earlier entries', () => {
  const life = placeArcs(lifeWith(['c1', 's1', 's2', 't1'], { a: { step: 1, path: 'x', ended: false, ending: null } }, 1), 'school', DEPS);
  assert.deepEqual(life.schedule, ['c1', 'arc-a-2-x', 's2', 't1']);
  assert.deepEqual(dueSteps(life.arcs, arcsById, 'school', life.schedule), [], 'a placed step is not due again');
});

test('a starter waits its turn and is swapped only when it comes up while two arcs are active', () => {
  const arcs = { a: { step: 1, path: 'x', ended: false, ending: null }, b: { step: 1, path: 'p', ended: false, ending: null } };
  let life = placeArcs(lifeWith(['c1', 's1', 'arc-c-1-start', 't1'], arcs, 1), 'school', DEPS);
  assert.deepEqual(life.schedule, ['c1', 'arc-a-2-x', 'arc-c-1-start', 't1'], 'not swapped up front');
  life = { ...life, index: 2, arcStages: life.arcStages };
  const deps = { events: EVENTS, eventById: byId, rules: [], arcsById };
  const swapped = settle(life, SOCIETY, deps);
  assert.equal(swapped.kind, 'swap');
  const put = swapped.life.schedule[2];
  assert.ok(['s1', 's2', 's3'].includes(put), `a standalone school moment, got ${put}`);
  assert.deepEqual(settle(life, SOCIETY, deps).life.schedule, swapped.life.schedule, 'the same life swaps the same way');
  assert.equal(settle(swapped.life, SOCIETY, deps).kind, null);
  const free = { ...life, arcs: { a: arcs.a } };
  assert.equal(settle(free, SOCIETY, deps).kind, null, 'with room, the starter stays');
});

test('due steps overflow at the end of their own stage', () => {
  const arcs = { a: { step: 1, path: 'x', ended: false, ending: null }, e: { step: 1, path: 'z', ended: false, ending: null } };
  const life = placeArcs(lifeWith(['c1', 'soc-s', 't1'], arcs, 1), 'school', DEPS);
  assert.deepEqual(life.schedule, ['c1', 'soc-s', 'arc-a-2-x', 'arc-e-2-z', 't1']);
  const line = lifeTimeline(PROFILE, life.schedule, byId);
  assert.deepEqual(line.map((x) => x.stage), ['child', 'school', 'school', 'school', 'teen']);
});

test('settle places arcs once per stage', () => {
  let life = lifeWith(['arc-a-1-start', 's1', 's2', 't1'], {}, 0);
  life = applyChoice(life, 'go', byId);
  const deps = { events: EVENTS, eventById: byId, rules: [], arcsById };
  const first = settle(life, SOCIETY, deps);
  assert.ok(['drift', 'arcs'].includes(first.kind));
  assert.deepEqual(first.life.schedule, ['arc-a-1-start', 'arc-a-2-x', 's2', 't1']);
  const again = settle(first.life, SOCIETY, deps);
  assert.equal(again.kind, null);
  assert.deepEqual(again.life.schedule, first.life.schedule);
  assert.deepEqual(again.life.arcStages, ['school']);
});

test('follow-up steps never enter the seed pools', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const schedule = buildSchedule(PROFILE, EVENTS, seed);
    assert.ok(schedule.every((id) => !(byId(id).arc && byId(id).arc.step > 1)), `seed ${seed}`);
  }
});

test('arcStories marks running arcs as continuing', () => {
  const life = { arcs: { a: { step: 2, path: 'x', ended: true, ending: 'a 끝' }, b: { step: 2, path: 'q', ended: false, ending: null } } };
  assert.deepEqual(arcStories(life, arcsById), [{ id: 'a', title: 'A', ending: 'a 끝' }, { id: 'b', title: 'B', ending: null }]);
});

test('validateArcs catches dangling paths, missing path/end, final choices without end and decreasing stages', () => {
  assert.deepEqual(validateArcs(ARCS.filter((a) => a.id !== 'c')), []);
  const clone = (a) => JSON.parse(JSON.stringify(a));
  const dangling = clone(ARCS[0]); dangling.steps[1].variants.x.choices[0].path = 'nope';
  assert.ok(validateArcs([dangling]).some((e) => /nope/.test(e)));
  const bare = clone(ARCS[0]); delete bare.steps[1].variants.x.choices[1].end;
  assert.ok(validateArcs([bare]).some((e) => /path or end/.test(e)));
  const open = clone(ARCS[0]); delete open.steps[2].variants.y.choices[0].end;
  assert.ok(validateArcs([open]).some((e) => /final/.test(e)));
  const back = clone(ARCS[0]); back.steps[2].stage = 'child';
  assert.ok(validateArcs([back]).some((e) => /stage/.test(e)));
});
