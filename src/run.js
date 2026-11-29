// The run in progress: who this life belongs to, its fixed schedule, and the lives lived so far.
// Kept in memory for this visit only; the store keeps just the endings collected and the pledge.
import { drawProfile, buildSchedule, STAGES } from './life/schedule.js';
import { newLife } from './life/state.js';
import { DEFAULT_SOCIETY } from './life/society.js';
import { LIFE } from './content/life/index.js';

let current = null;

export function startRun(seed, { who, onset } = {}) {
  const profile = drawProfile(seed, LIFE.protagonists, { who, onset });
  const schedule = buildSchedule(profile, LIFE.events, seed);
  current = { seed, profile, schedule, ox: null, policies: [], lives: [], life: newLife(profile, schedule, DEFAULT_SOCIETY) };
  return current;
}
export const getRun = () => current;
export function clearRun() { current = null; }

/** The stage an event belongs to in this life. Adapt and big events follow the onset. */
export function stageOf(event, profile) {
  if (event.stage !== 'any') return event.stage;
  return event.kind === 'adapt' ? profile.adaptStage : profile.bigStage;
}

const LAST_AGE = 85;

/** Every scheduled event with its stage and the age it happens at. Ages spread across the stage and never go backwards. */
export function lifeTimeline(profile, schedule, eventById) {
  const stages = schedule.map((id) => stageOf(eventById(id), profile));
  let prev = 0;
  return schedule.map((id, i) => {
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
}

const CHILD_STAGES = ['child', 'school', 'teen'];

/** Which portrait to show at this point of the life: a child, a plain adult before a later onset, the adult with their tools, or the older self. */
export function portraitKey(profile, stageId, age) {
  const t = profile.typeId;
  if (CHILD_STAGES.includes(stageId)) return `${t}-child`;
  if (stageId === 'old') return `${t}-old`;
  return profile.onsetStage && age < profile.onsetAge ? `${t}-plain` : t;
}
