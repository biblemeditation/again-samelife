// The run in progress: who this life belongs to, its fixed schedule, and the lives lived so far.
// Kept in memory for this visit only; the store keeps just the endings collected and the pledge.
import { drawProfile, buildSchedule } from './life/schedule.js';
import { newLife } from './life/state.js';
import { DEFAULT_SOCIETY } from './life/society.js';
import { LIFE } from './content/life/index.js';

let current = null;

export function startRun(seed, { who, onset, exclude } = {}) {
  const profile = drawProfile(seed, LIFE.protagonists, { who, onset, exclude });
  const schedule = buildSchedule(profile, LIFE.events, seed);
  current = { seed, profile, schedule, ox: null, policies: [], lives: [], life: newLife(profile, schedule, DEFAULT_SOCIETY) };
  return current;
}
export const getRun = () => current;
export function clearRun() { current = null; }

export { stageOf, lifeTimeline } from './life/timeline.js';

const CHILD_STAGES = ['child', 'school', 'teen'];

/** Which portrait to show at this point of the life: a child, a plain adult before a later onset, the adult with their tools, or the older self. */
export function portraitKey(profile, stageId, age) {
  const t = profile.typeId;
  if (CHILD_STAGES.includes(stageId)) return `${t}-child`;
  if (stageId === 'old') return `${t}-old`;
  return profile.onsetStage && age < profile.onsetAge ? `${t}-plain` : t;
}
