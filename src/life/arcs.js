// Story arcs: multi-stage stories whose next scene depends on the path chosen before.
// Pure functions over a life. Only starters enter the seed schedule; follow-ups are placed when their stage begins.
import { STAGES } from './schedule.js';
import { lifeTimeline } from './timeline.js';
import { createRng } from '../engine/rng.js';

export const ARC_MAX_ACTIVE = 2;
// As many extra scenes as can be due at once, so a due scene always shows in its own stage.
export const ARC_OVERFLOW = ARC_MAX_ACTIVE;

const stageIndex = (id) => STAGES.findIndex((s) => s.id === id);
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
 * and the rest are added at the stage's end, so every due scene shows in its own stage.
 */
export function placeArcs(life, stageId, { arcsById, eventById }) {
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
  const last = inStage.length ? inStage[inStage.length - 1] : life.index - 1;
  schedule.splice(last + 1, 0, ...due.slice(filled, filled + ARC_OVERFLOW));
  return { ...life, schedule, arcStages: [...life.arcStages, stageId] };
}

/**
 * A starter that comes up while two stories are running gives way to an unused standalone moment of its stage,
 * picked by the seed (so the same life swaps the same way). Starters wait until they actually come up.
 */
export function swapStarter(life, { events, eventById }) {
  const ev = life.index < life.schedule.length ? eventById(life.schedule[life.index]) : null;
  if (!isStarter(ev) || activeArcs(life.arcs).length < ARC_MAX_ACTIVE) return life;
  const unused = events.filter((e) => e.kind === 'life' && !e.arc && e.stage === ev.stage
    && (e.types.includes('all') || e.types.includes(life.profile.typeId)) && !life.schedule.includes(e.id));
  const schedule = [...life.schedule];
  if (unused.length) {
    const rng = createRng(((life.profile.seed >>> 0) ^ Math.imul(life.index + 1, 2654435761)) >>> 0);
    schedule[life.index] = unused[Math.floor(rng() * unused.length)].id;
  } else {
    schedule.splice(life.index, 1);
  }
  return { ...life, schedule };
}

/** The stories this life started, with their ending line, or null while the story is still going. */
export function arcStories(life, arcsById) {
  return Object.entries(life.arcs ?? {}).map(([id, s]) => ({ id, title: arcsById[id]?.title ?? id, ending: s.ended ? s.ending : null }));
}

