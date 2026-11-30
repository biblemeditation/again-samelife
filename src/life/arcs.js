// Story arcs: multi-stage stories whose next scene depends on the path chosen before.
// Pure functions over a life. Only starters enter the seed schedule; follow-ups are placed when their stage begins.
import { STAGES } from './schedule.js';
import { lifeTimeline, orderByHint } from './timeline.js';
import { createRng } from '../engine/rng.js';
import { marksOf, fits } from './marks.js';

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
 * and the rest are added at the stage's end, so every due scene shows in its own stage. A scene tied to an age (`near`)
 * takes the slot on its side of the onset (or comes just before the onset), and the stage is then ordered by age hints.
 * In the onset's stage, scenes with no slot left come just before the onset, not in the crowded years after it.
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
  const near = (id) => eventById(id).near;
  const onsetAt = schedule.findIndex((id) => eventById(id).kind === 'onset');
  const split = onsetAt >= life.index && line[onsetAt]?.stage === stageId;
  const onSide = (j, n) => !split || (j < onsetAt ? n <= life.profile.onsetAge + 1 : n >= life.profile.onsetAge - 2);
  const beforeOnset = [];
  const extra = [];
  for (const id of [...due].sort((x, y) => (near(x) ?? Infinity) - (near(y) ?? Infinity))) {
    const n = near(id);
    if (n == null) {
      // With no slot left, a story goes on in the years before a later onset, which are long and quiet, rather than right after it.
      if (slots.length) schedule[slots.shift()] = id; else (split ? beforeOnset : extra).push(id);
      continue;
    }
    const fitting = slots.filter((j) => onSide(j, n));
    if (fitting.length) {
      const j = fitting.reduce((x, k) => (Math.abs(line[k].age - n) < Math.abs(line[x].age - n) ? k : x));
      schedule[j] = id;
      slots.splice(slots.indexOf(j), 1);
    } else if (split && n < life.profile.onsetAge) beforeOnset.push(id);
    else extra.push(id);
  }
  const last = inStage.length ? inStage[inStage.length - 1] : life.index - 1;
  schedule.splice(last + 1, 0, ...extra.slice(0, ARC_OVERFLOW));
  if (beforeOnset.length) schedule.splice(onsetAt, 0, ...beforeOnset.slice(0, ARC_OVERFLOW));
  return { ...life, schedule: orderByHint(life.profile, schedule, eventById, life.index), arcStages: [...life.arcStages, stageId] };
}

/**
 * The scene that comes up gives way when it no longer fits this life: a story start while two stories are running,
 * or a scene whose `unless` names a mark the life holds (src/life/marks.js). A '삶의 순간' gives way to an unused
 * standalone moment of its stage, a society event to an unused society event of its stage, picked by the seed
 * (so the same life gives way the same way). With nothing left to take its place, the scene is dropped.
 */
export function giveWay(life, { events, eventById }) {
  const ev = life.index < life.schedule.length ? eventById(life.schedule[life.index]) : null;
  if (!ev || !['life', 'society'].includes(ev.kind)) return life;
  const marks = marksOf(life, eventById);
  const busy = isStarter(ev) && activeArcs(life.arcs).length >= ARC_MAX_ACTIVE;
  if (!busy && fits(ev, marks)) return life;
  const forType = (e) => e.types.includes('all') || e.types.includes(life.profile.typeId);
  const unused = events.filter((e) => e.kind === ev.kind && !e.arc && e.stage === ev.stage && forType(e)
    && !e.when && !e.followsOnset && e.near == null && fits(e, marks) && !life.schedule.includes(e.id));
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

