// Phase 3: people whose disability comes in adulthood (most 지체·시각 lives) meet society's doors as often as the others.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LIFE, eventById } from '../../src/content/life/index.js';
import { drawProfile, buildSchedule } from '../../src/life/schedule.js';
import { lifeTimeline } from '../../src/life/timeline.js';
import { simulatePeople } from '../support/simulate.js';

const ADULT = ['young', 'middle'];
const people = (n = 300) => Array.from({ length: n }, (_, i) => {
  const profile = drawProfile(i + 1, LIFE.protagonists);
  return { profile, schedule: buildSchedule(profile, LIFE.events, i + 1) };
});
const adultOnset = people().filter((p) => ADULT.includes(p.profile.onsetStage));

test('before a disability that comes in adulthood, childhood and school are shorter', () => {
  assert.ok(adultOnset.length > 100);
  for (const { profile, schedule } of adultOnset) {
    const line = lifeTimeline(profile, schedule, eventById);
    const moments = (stage) => line.filter((x) => x.stage === stage && eventById(x.eventId).kind === 'life').length;
    assert.ok(moments('child') <= 1 && moments('school') <= 2 && moments('teen') <= 2, `${profile.typeId}/${profile.onsetKey}: ${moments('child')}·${moments('school')}·${moments('teen')}`);
    if (profile.onsetStage === 'middle') assert.ok(moments('young') <= 3, `young ${moments('young')}`);
  }
});

test('right after the body changes come 집으로 돌아온 날 and 다시 일터로, each with a closed door and a source', () => {
  for (const { profile, schedule } of adultOnset) {
    const at = schedule.findIndex((id) => eventById(id).kind === 'onset');
    const next = schedule.slice(at + 1, at + 3).map(eventById);
    assert.deepEqual(next.map((e) => e.kind), ['society', 'society'], `${profile.typeId}/${profile.onsetKey}`);
    assert.deepEqual(next.map((e) => e.followsOnset), [1, 2]);
    for (const e of next) {
      assert.ok(e.types.includes(profile.typeId));
      assert.ok(e.factId && e.choices.some((c) => c.requires), e.id);
    }
  }
});

test('a later onset still leaves a life before it: the stage of the onset starts at its own age', () => {
  for (const { profile, schedule } of adultOnset) {
    const line = lifeTimeline(profile, schedule, eventById);
    const stage = line.filter((x) => x.stage === profile.onsetStage);
    const onset = stage.findIndex((x) => eventById(x.eventId).kind === 'onset');
    assert.ok(onset >= 1, `${profile.typeId}/${profile.onsetKey}: something happens before the onset in its stage`);
    assert.ok(stage.slice(0, onset).every((x) => x.age < profile.onsetAge));
    const start = profile.onsetStage === 'young' ? 20 : 35;
    // A scene tied to an age (Phase 4.2) keeps its age; anything else comes early in the years before the onset.
    const first = stage[0];
    assert.ok(first.age <= Math.ceil((start + profile.onsetAge) / 2) || eventById(first.eventId).near === first.age, `first ${profile.onsetStage} event at ${first.age}, onset ${profile.onsetAge}`);
  }
});

test('지체 and 시각 have their own doors in middle and old age', () => {
  for (const type of ['mobility', 'sight']) {
    const own = (stage) => LIFE.events.filter((e) => e.kind === 'society' && e.stage === stage && e.types.includes(type) && !e.types.includes('all') && !e.followsOnset);
    assert.ok(own('middle').length >= 2, `${type} middle ${own('middle').length}`);
    assert.ok(own('old').length >= 1, `${type} old ${own('old').length}`);
  }
});

test('in simulation, 지체 and 시각 lives meet closed doors as a social model game needs', () => {
  const rows = simulatePeople(800).filter((r) => ['mobility', 'sight'].includes(r.type));
  const l1 = rows.map((r) => r.lives[0]);
  const locked = l1.reduce((n, l) => n + l.history.reduce((m, h) => m + (h.locked?.length ?? 0), 0), 0) / l1.length;
  const closed = rows.filter((r) => r.endings[0] === 'closed').length / rows.length;
  const before = l1.reduce((n, l) => n + Math.max(0, l.history.findIndex((h) => h.kind === 'onset')) / l.history.length, 0) / l1.length;
  assert.ok(locked >= 6, `locked ${locked.toFixed(1)}`);
  assert.ok(closed >= 0.25 && closed <= 0.45, `closed ${closed.toFixed(2)}`);
  // 0.32 → 0.33 in Phase 4: a story scene with no slot left goes on before a later onset instead of crowding the years after it (docs/decisions.md).
  assert.ok(before <= 0.33, `before onset ${before.toFixed(3)}`);
});
