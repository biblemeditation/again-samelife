// Where each event of a life sits: its stage and the age it happens at.
import { STAGES } from './schedule.js';

/** The stage an event belongs to in this life. Adapt and big events follow the onset. */
export function stageOf(event, profile) {
  if (event.stage !== 'any') return event.stage;
  return event.kind === 'adapt' ? profile.adaptStage : profile.bigStage;
}

const LAST_AGE = 85;

/**
 * Every scheduled event with its stage and age. Ages spread across the stage and never go backwards.
 * A gauge moment takes the stage and age of the event before it and never moves another event's age.
 */
export function lifeTimeline(profile, schedule, eventById) {
  const base = schedule.filter((id) => eventById(id).kind !== 'gauge');
  const stages = base.map((id) => stageOf(eventById(id), profile));
  let prev = 0;
  const ages = base.map((id, i) => {
    const stage = stages[i];
    const k = STAGES.findIndex((s) => s.id === stage);
    const from = STAGES[k].age;
    const to = STAGES[k + 1]?.age ?? LAST_AGE;
    const same = stages.filter((s) => s === stage).length;
    const pos = stages.slice(0, i).filter((s) => s === stage).length;
    let age = from + Math.round(((pos + 0.5) * (to - from)) / same);
    if (eventById(id).kind === 'onset') age = profile.onsetAge;
    age = Math.max(age, prev);
    prev = age;
    return { eventId: id, stage, age };
  });
  const out = [];
  let b = 0;
  for (const id of schedule) {
    if (eventById(id).kind === 'gauge') {
      const before = out[out.length - 1];
      out.push({ eventId: id, stage: before?.stage ?? 'child', age: before?.age ?? 0 });
    } else {
      out.push(ages[b]);
      b += 1;
    }
  }
  return out;
}
