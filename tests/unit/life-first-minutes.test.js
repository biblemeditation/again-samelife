// Phase 5a: the first five minutes. A glimpse of the person's future right after the birth card,
// and fewer clicks: a choice's result shows on the next screen unless it brings something new to read.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LIFE, eventById } from '../../src/content/life/index.js';
import { drawProfile, buildSchedule } from '../../src/life/schedule.js';
import { lifeTimeline } from '../../src/life/timeline.js';
import { DEFAULT_SOCIETY } from '../../src/life/society.js';
import { newLife, resolveEvent, applyChoice, outcomeNeedsScreen } from '../../src/life/state.js';
import { teaserEvent } from '../../src/life/teaser.js';

const person = (seed, who) => {
  const profile = drawProfile(seed, LIFE.protagonists, { who });
  return { profile, schedule: buildSchedule(profile, LIFE.events, seed) };
};

test('the glimpse is a society scene of this very life, grown up, with a door today\'s society keeps closed', () => {
  for (const who of ['sight', 'hearing', 'mobility', 'develop']) for (let seed = 1; seed <= 100; seed++) {
    const { profile, schedule } = person(seed, who);
    const t = teaserEvent(profile, schedule, eventById, DEFAULT_SOCIETY);
    assert.ok(t, `${who} ${seed}`);
    const e = eventById(t.eventId);
    assert.ok(schedule.includes(e.id), `${e.id} is in the schedule`);
    assert.equal(e.kind, 'society');
    assert.ok(resolveEvent(e, DEFAULT_SOCIETY).choices.some((c) => !c.open), `${e.id} has a closed door`);
    assert.ok(t.age >= 20, `${e.id} at ${t.age}`);
    assert.equal(t.age, lifeTimeline(profile, schedule, eventById)[schedule.indexOf(e.id)].age);
    if (['young', 'middle'].includes(profile.onsetStage)) assert.equal(e.followsOnset, 2, 'after a later onset: going back to work');
  }
});

test('a result gets its own screen only when it brings something new: a fact seen for the first time, a special, or the end of the life', () => {
  const profile = drawProfile(3, LIFE.protagonists, { who: 'hearing' });
  const life = newLife(profile, ['life-school-club', 'soc-school-class', 'life-school-book', 'soc-teen-career'], DEFAULT_SOCIETY);
  const a = applyChoice(life, 'choir', eventById);
  assert.equal(outcomeNeedsScreen(eventById('life-school-club'), a, null, eventById), false, 'an everyday moment without a fact');
  const b = applyChoice({ ...a }, 'front', eventById);
  assert.equal(outcomeNeedsScreen(eventById('soc-school-class'), b, null, eventById), true, 'a fact seen for the first time');
  const seen = { history: [{ eventId: 'soc-school-class', choiceId: 'front' }] };
  assert.equal(outcomeNeedsScreen(eventById('soc-school-class'), b, seen, eventById), false, 'the same fact was read in the first life');
  assert.equal(outcomeNeedsScreen(eventById('adapt-hearing'), b, null, eventById), true, 'a special');
  const last = { ...b, index: b.schedule.length };
  assert.equal(outcomeNeedsScreen(eventById('life-school-book'), last, null, eventById), true, 'the end of the life');
});
