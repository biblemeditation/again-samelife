// Phase 4: one life reads as one story — no scene contradicts an earlier one, scenes happen at a fitting age,
// and a late onset does not crowd the years right after it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LIFE, eventById } from '../../src/content/life/index.js';
import { marksOf, fits } from '../../src/life/marks.js';
import { pickMoment, settle } from '../../src/life/moments.js';
import { lifeTimeline } from '../../src/life/timeline.js';
import { newLife, currentEvent, forType } from '../../src/life/state.js';
import { closedDoors } from '../../src/life/endings.js';
import { validateEvent } from '../../src/content/life/validate.js';
import { drawProfile, buildSchedule, stageTargets, STAGE_TARGET } from '../../src/life/schedule.js';
import { simulatePeople } from '../support/simulate.js';
import { contradictions, ageMisses, busiest, CONTRADICTIONS } from '../support/story.js';

const ch = (id, extra = {}) => ({ id, label: id, effects: {}, result: id, ...extra });
const ev = (id, kind, stage, extra = {}) => ({ id, kind, stage, types: ['all'], art: 'scene-home', title: id, text: id, choices: [ch('a'), ch('b')], ...extra });

test('marks come from events met and choices made; an event with `unless` does not fit a life that holds one', () => {
  const events = [ev('work', 'life', 'young', { marks: ['job'] }), ev('love', 'life', 'young', { choices: [ch('marry', { marks: ['together'] }), ch('wait')] })];
  const byId = (id) => events.find((e) => e.id === id);
  const life = { history: [{ eventId: 'work', choiceId: 'a' }, { eventId: 'love', choiceId: 'marry' }] };
  assert.deepEqual([...marksOf(life, byId)].sort(), ['job', 'together']);
  assert.deepEqual([...marksOf({ history: [{ eventId: 'love', choiceId: 'wait' }] }, byId)], []);
  assert.equal(fits({ unless: ['job'] }, new Set(['job'])), false);
  assert.equal(fits({ unless: ['job'] }, new Set(['shop'])), true);
  assert.equal(fits({}, new Set(['job'])), true);
});

test('a scene that no longer fits gives way, the same way every time: a story start to an unused moment, a society event to another', () => {
  const events = [
    ev('y-mark', 'life', 'young', { marks: ['job'] }),
    ev('arc-j-1-start', 'life', 'young', { unless: ['job'], arc: { id: 'j', step: 1, of: 2, path: 'start' } }),
    ev('y-free', 'life', 'young'),
    ev('soc-a', 'society', 'young', { unless: ['job'], domain: 'care', factId: 'kr-living' }),
    ev('soc-b', 'society', 'young', { domain: 'care', factId: 'kr-living' }),
  ];
  const byId = (id) => events.find((e) => e.id === id) ?? null;
  const profile = { seed: 3, typeId: 'sight', onsetStage: null, onsetAge: 0, adaptStage: 'child', bigStage: 'young', start: { health: 5, relation: 5, independence: 5, dream: 5 } };
  const deps = { events, eventById: byId, rules: [] };
  const base = { ...newLife(profile, ['y-mark', 'arc-j-1-start', 'soc-a'], {}), index: 1, history: [{ eventId: 'y-mark', choiceId: 'a' }], driftStages: ['young'], momentStages: [], arcStages: ['young'] };
  const one = settle(base, {}, deps);
  assert.equal(one.kind, 'swap');
  assert.equal(one.life.schedule[1], 'y-free');
  assert.deepEqual(settle(base, {}, deps).life.schedule, one.life.schedule, 'the same life gives way the same way');
  const two = settle({ ...one.life, index: 2 }, {}, deps);
  assert.equal(two.kind, 'swap');
  assert.equal(two.life.schedule[2], 'soc-b');
  const none = settle({ ...base, history: [] }, {}, deps);
  assert.equal(none.kind, null, 'without the mark nothing changes');
});

test('a 지금의 나 moment that does not fit the life gives way to the next one', () => {
  const events = [
    ev('gauge-relation-high-adult', 'gauge', 'any', { unless: ['shop'] }),
    ev('gauge-dream-high-adult', 'gauge', 'any'),
  ];
  const gauges = { health: 5, relation: 10, independence: 5, dream: 9 };
  assert.equal(pickMoment(gauges, 'young', events), 'gauge-relation-high-adult');
  assert.equal(pickMoment(gauges, 'young', events, [], new Set(['shop'])), 'gauge-dream-high-adult');
});

test('every contradiction rule names scenes and choices that exist', () => {
  for (const rule of CONTRADICTIONS) for (const ref of [...rule.after, ...rule.then]) {
    const [id, choice] = ref.split('.');
    const e = eventById(id);
    assert.ok(e, `${rule.id}: ${id}`);
    if (choice) assert.ok(e.choices.some((c) => c.id === choice), `${rule.id}: ${ref}`);
  }
});

test('in 1,000 simulated people, both lives, no scene contradicts an earlier one', () => {
  for (const style of ['random', 'starter', 'relation']) {
    const found = simulatePeople(1000, { style }).flatMap((r) => r.lives.flatMap((l) => contradictions(l).map((c) => `${r.seed}:${c.id}:${c.eventId}`)));
    assert.deepEqual(found.slice(0, 5), [], `${style}: ${found.length}`);
  }
});

test('scenes tied to an age carry a hint', () => {
  const near = (id) => eventById(id)?.near;
  assert.equal(near('soc-child-kindergarten'), 5);
  assert.equal(near('soc-school-admission'), 8);
  assert.equal(near('soc-teen-trip'), 16);
  assert.equal(near('soc-teen-career'), 17);
  assert.equal(near('arc-study-1-start'), 18);
  assert.equal(near('arc-study-2-college'), 21);
  assert.equal(near('arc-firstjob-1-start'), 25);
  assert.equal(near('arc-firstjob-3-leader'), 65);
  for (const e of LIFE.events.filter((x) => x.near != null)) {
    const stage = ['child', 'school', 'teen', 'young', 'middle', 'old'].indexOf(e.stage);
    const from = [0, 8, 14, 20, 35, 65][stage];
    const to = [8, 14, 20, 35, 65, 85][stage];
    assert.ok(e.near >= from && e.near < to, `${e.id} near ${e.near} is inside its stage`);
  }
});

test('in 1,000 simulated people, a scene with an age hint happens within two years of it', () => {
  const misses = simulatePeople(1000).flatMap((r) => r.lives.flatMap((l) => ageMisses(l).map((m) => `${r.type}/${r.profile.onsetKey}:${m.eventId} ${m.near}→${m.age}`)));
  assert.deepEqual(misses.slice(0, 5), [], `${misses.length} misses`);
});

test('after a late onset, the stage ends with room: fewer everyday events, the rest in the next stage', () => {
  const late = drawProfile(1, LIFE.protagonists, { who: 'mobility', onset: 'accident' });
  const t = stageTargets(late);
  assert.equal(t.young, 2, 'one before the onset, one after it');
  assert.equal(t.middle, STAGE_TARGET.middle + 3);
  assert.equal(late.bigStage, 'middle', 'the big day comes after the years right after the onset');
  const early = drawProfile(1, LIFE.protagonists, { who: 'sight', onset: 'disease' });
  assert.equal(stageTargets(early).young, 4);
  assert.equal(early.bigStage, 'young');
  const birth = drawProfile(1, LIFE.protagonists, { who: 'hearing', onset: 'congenital' });
  assert.deepEqual(stageTargets(birth), STAGE_TARGET);
});

test('in simulation, no three years hold more than six events, and the years after a late onset are not crowded', () => {
  const rows = simulatePeople(600);
  const most = Math.max(...rows.flatMap((r) => r.lives.map((l) => busiest(l))));
  assert.ok(most <= 6, `busiest three years: ${most}`);
  for (const r of rows.filter((x) => x.profile.onsetStage === 'young')) {
    const l = r.lives[0];
    const line = lifeTimeline(l.profile, l.schedule, eventById);
    const after = line.filter((x, i) => i < l.index && x.age >= l.profile.onsetAge && x.age < 35 && eventById(x.eventId).kind !== 'gauge').length;
    // About one event a year, besides 집으로 돌아온 날 and 다시 일터로 right after the onset (before: 9–10 in three years).
    assert.ok(after <= 35 - l.profile.onsetAge + 2, `${r.type}/${r.profile.onsetKey} seed ${r.seed}: ${after}`);
  }
});

test('the schedule still holds every turning point', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const p = drawProfile(seed, LIFE.protagonists);
    const s = buildSchedule(p, LIFE.events, seed);
    if (p.onsetStage) assert.ok(s.some((id) => eventById(id).kind === 'onset'));
    assert.ok(s.some((id) => eventById(id).kind === 'big'), `${seed} big`);
  }
});

const TYPES = ['sight', 'hearing', 'mobility', 'develop'];

test('the shared society events of middle and old age speak to each person: their own situation, the same doors', () => {
  const shared = LIFE.events.filter((e) => e.kind === 'society' && ['middle', 'old'].includes(e.stage) && e.types.includes('all'));
  assert.deepEqual(shared.map((e) => e.id).sort(), ['soc-middle-dinner', 'soc-middle-promotion', 'soc-middle-support', 'soc-old-alone', 'soc-old-checkup']);
  const rules = (e) => e.choices.map((c) => JSON.stringify([c.id, c.effects, c.requires, c.byLevel, c.flags, c.marks]));
  for (const e of shared) {
    assert.equal(new Set(TYPES.map((t) => forType(e, t).text)).size, 4, `${e.id}: four situations`);
    for (const t of TYPES) {
      assert.deepEqual(rules(forType(e, t)), rules(e), `${e.id}/${t}: only the words change`);
      for (const id of Object.keys(e.byType[t].labels ?? {})) assert.ok(e.choices.some((c) => c.id === id), `${e.id}/${t}: ${id}`);
    }
    assert.ok(TYPES.some((t) => Object.keys(e.byType[t].labels ?? {}).length), `${e.id}: a door named in the person's own words`);
  }
});

test('the person playing meets their own wording, and the closed doors at the end use it too', () => {
  const e = eventById('soc-middle-promotion');
  const profile = { ...drawProfile(1, LIFE.protagonists, { who: 'hearing' }) };
  const life = newLife(profile, ['soc-middle-promotion'], { education: 1, work: 1, mobility: 1, info: 1, care: 1 });
  const shown = currentEvent(life, eventById);
  assert.equal(shown.text, e.byType.hearing.text);
  const door = e.choices.find((c) => c.requires);
  const own = e.byType.hearing.labels?.[door.id] ?? door.label;
  assert.equal(shown.choices.find((c) => c.id === door.id).label, own);
  const lived = { ...life, history: [{ eventId: e.id, choiceId: 'prove', locked: [door.id] }] };
  assert.equal(closedDoors(lived, LIFE.events)[0].choiceLabel, own);
});

test('the content check catches a bad age hint, mark or wording', () => {
  const good = { id: 'x', kind: 'society', stage: 'middle', types: ['all'], domain: 'care', factId: 'kr-living', art: 'scene-home', title: 't', text: 't', choices: [ch('a'), ch('b')] };
  assert.deepEqual(validateEvent({ ...good, near: 40, unless: ['job'], byType: { sight: { text: 's', labels: { a: 'A' } } } }), []);
  assert.ok(validateEvent({ ...good, near: 'soon' }).some((m) => m.includes('near')));
  assert.ok(validateEvent({ ...good, unless: 'job' }).some((m) => m.includes('unless')));
  assert.ok(validateEvent({ ...good, byType: { cat: { text: 's' } } }).some((m) => m.includes('bad type')));
  assert.ok(validateEvent({ ...good, byType: { sight: { labels: { z: 'Z' } } } }).some((m) => m.includes('unknown choice')));
});

test('an event never takes the first year of the next stage', () => {
  const ends = { child: 8, school: 14, teen: 20, young: 35, middle: 65, old: 86 };
  for (const r of simulatePeople(300)) for (const l of r.lives) {
    for (const x of lifeTimeline(l.profile, l.schedule, eventById)) assert.ok(x.age < ends[x.stage], `${r.seed}: ${x.stage} at ${x.age}`);
  }
});
