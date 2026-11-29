import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startRun, getRun, lifeTimeline } from '../../src/run.js';
import { eventById } from '../../src/content/life/index.js';
import { STAGES } from '../../src/life/schedule.js';

test('startRun draws the profile and schedule from the seed and keeps it as the current run', () => {
  const run = startRun(3, { who: 'sight', onset: 'disease' });
  assert.equal(getRun(), run);
  assert.equal(run.profile.typeId, 'sight');
  assert.equal(run.profile.onsetKey, 'disease');
  assert.equal(run.life.index, 0);
  assert.deepEqual(run.lives, []);
  assert.equal(run.ox, null);
  assert.deepEqual(startRun(3, { who: 'sight', onset: 'disease' }).schedule, run.schedule);
});

test('lifeTimeline gives every event a stage and an age that never go backwards', () => {
  for (const [seed, who, onset] of [[3, 'sight', 'disease'], [7, 'mobility', 'disease'], [2, 'hearing', 'childhood-illness'], [9, 'develop']]) {
    const run = startRun(seed, { who, onset });
    const line = lifeTimeline(run.profile, run.schedule, eventById);
    assert.equal(line.length, run.schedule.length);
    const order = STAGES.map((s) => s.id);
    for (let i = 1; i < line.length; i++) {
      assert.ok(order.indexOf(line[i].stage) >= order.indexOf(line[i - 1].stage), `${who} stage order`);
      assert.ok(line[i].age >= line[i - 1].age, `${who} age order`);
    }
    assert.deepEqual([...new Set(line.map((x) => x.stage))], order);
    const onsetAt = line.find((x) => eventById(x.eventId).kind === 'onset');
    if (onsetAt) assert.equal(onsetAt.age, run.profile.onsetAge);
    for (const x of line) {
      const s = STAGES.find((st) => st.id === x.stage);
      assert.ok(x.age >= s.age, `${x.eventId} age ${x.age} within ${s.id}`);
    }
  }
});

test('portraitKey follows age: child until 20, plain adult before a later onset, old from 65', async () => {
  const { portraitKey } = await import('../../src/run.js');
  const late = startRun(3, { who: 'sight', onset: 'disease' }).profile;
  assert.equal(portraitKey(late, 'school', 10), 'sight-child');
  assert.equal(portraitKey(late, 'young', 22), 'sight-plain');
  assert.equal(portraitKey(late, 'young', 28), 'sight');
  assert.equal(portraitKey(late, 'old', 70), 'sight-old');
  const born = startRun(4, { who: 'develop', onset: 'congenital' }).profile;
  assert.equal(portraitKey(born, 'young', 22), 'develop');
});
