// Story arcs: multi-stage stories whose next scene depends on the path chosen before.
// Pure functions over a life. Only starters enter the seed schedule; follow-ups are placed when their stage begins.
import { STAGES } from './schedule.js';
import { lifeTimeline } from './timeline.js';

export const ARC_MAX_ACTIVE = 2;
// As many extra scenes as can be due at once, so a due scene always shows in its own stage.
export const ARC_OVERFLOW = ARC_MAX_ACTIVE;

const stageIndex = (id) => STAGES.findIndex((s) => s.id === id);
const isFollowUp = (e) => Boolean(e?.arc && e.arc.step > 1);
const isStarter = (e) => Boolean(e?.arc && e.arc.step === 1);

export const flattenArcs = (arcs) => arcs.flatMap((a) => a.steps.flatMap((s) => Object.values(s.variants)));

/** The arc state after this choice. A starter choice without a path does not start the arc. */
export function advanceArc(state, event, choice) {
  const arc = event.arc;
  if (!arc) return state;
  if (choice.end) return { ...state, [arc.id]: { step: arc.step, path: arc.path, ended: true, ending: choice.end } };
  if (choice.path) return { ...state, [arc.id]: { step: arc.step, path: choice.path, ended: false, ending: null } };
  return state;
}

export const activeArcs = (state) => Object.entries(state ?? {}).filter(([, s]) => !s.ended).map(([id]) => id);

/** The next scene of each active arc that is due by this stage and not already in the schedule. */
export function dueSteps(state, arcsById, stageId, scheduled = []) {
  const out = [];
  for (const id of activeArcs(state)) {
    const next = arcsById[id]?.steps[state[id].step];
    const ev = next?.variants[state[id].path];
    if (!ev || stageIndex(next.stage) > stageIndex(stageId) || scheduled.includes(ev.id)) continue;
    out.push(ev.id);
  }
  return out;
}

/**
 * When a stage begins: due arc scenes take this stage's '삶의 순간' slots (standalone first, then starters, in seed order),
 * the rest are added at the stage's end, and starters beyond the free capacity give way to unused standalone moments.
 */
export function placeArcs(life, stageId, { arcsById, events, eventById }) {
  if (life.arcStages.includes(stageId)) return life;
  const schedule = [...life.schedule];
  const line = lifeTimeline(life.profile, schedule, eventById);
  const inStage = [];
  for (let j = life.index; j < schedule.length; j++) if (line[j].stage === stageId) inStage.push(j);
  const lifeAt = (j) => eventById(schedule[j]).kind === 'life';
  const standalone = inStage.filter((j) => lifeAt(j) && !eventById(schedule[j]).arc);
  const starters = inStage.filter((j) => lifeAt(j) && isStarter(eventById(schedule[j])));
  const due = dueSteps(life.arcs, arcsById, stageId, schedule);
  const slots = [...standalone, ...starters];
  const filled = Math.min(due.length, slots.length);
  for (let k = 0; k < filled; k++) schedule[slots[k]] = due[k];
  const overflow = due.slice(filled, filled + ARC_OVERFLOW);
  const capacity = Math.max(0, ARC_MAX_ACTIVE - activeArcs(life.arcs).length);
  const waiting = starters.filter((j) => isStarter(eventById(schedule[j]))).slice(capacity);
  const unused = events.filter((e) => e.kind === 'life' && !e.arc && e.stage === stageId
    && (e.types.includes('all') || e.types.includes(life.profile.typeId)) && !schedule.includes(e.id));
  const drop = new Set();
  waiting.forEach((j, i) => { if (unused[i]) schedule[j] = unused[i].id; else drop.add(j); });
  const last = inStage.length ? inStage[inStage.length - 1] : life.index - 1;
  const kept = schedule.filter((_, j) => !drop.has(j) || j > last);
  const at = last + 1 - [...drop].filter((j) => j <= last).length;
  kept.splice(at, 0, ...overflow);
  return { ...life, schedule: kept, arcStages: [...life.arcStages, stageId] };
}

/** The stories this life started, with their ending line, or null while the story is still going. */
export function arcStories(life, arcsById) {
  return Object.entries(life.arcs ?? {}).map(([id, s]) => ({ id, title: arcsById[id]?.title ?? id, ending: s.ended ? s.ending : null }));
}

export { isFollowUp };
