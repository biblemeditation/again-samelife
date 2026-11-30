// Where each event of a life sits: its stage and the age it happens at.
import { STAGES } from './schedule.js';

/** The stage an event belongs to in this life. Adapt and big events follow the onset. */
export function stageOf(event, profile) {
  if (event.followsOnset) return profile.onsetStage;
  if (event.stage !== 'any') return event.stage;
  return event.kind === 'adapt' ? profile.adaptStage : profile.bigStage;
}

const LAST_AGE = 85;
/** Kinds whose place in a stage can move; turning points keep theirs. */
const MOVABLE = ['life', 'society', 'encounter'];

/**
 * The stretch of years each event (gauge moments aside, as null) is spread over: its stage, or in the onset's stage,
 * the years before the onset or from it. `key` names the stretch; `spread` is the even age at its place in it.
 */
function stretches(profile, schedule, eventById) {
  const base = [];
  schedule.forEach((id, j) => { if (eventById(id).kind !== 'gauge') base.push(j); });
  const stages = base.map((j) => stageOf(eventById(schedule[j]), profile));
  const onsetAt = base.findIndex((j) => eventById(schedule[j]).kind === 'onset');
  const parts = base.map((j, i) => {
    const stage = stages[i];
    const k = STAGES.findIndex((s) => s.id === stage);
    let from = STAGES[k].age;
    let to = STAGES[k + 1]?.age ?? LAST_AGE;
    let key = stage;
    if (onsetAt >= 0 && stage === profile.onsetStage && profile.onsetAge > from) {
      const before = i < onsetAt;
      if (before) to = profile.onsetAge; else from = profile.onsetAge;
      key = `${stage}:${before ? 'before' : 'after'}`;
    }
    return { at: j, stage, key, from, to };
  });
  const out = new Array(schedule.length).fill(null);
  parts.forEach((p, i) => {
    const same = parts.filter((q) => q.key === p.key).length;
    const pos = parts.slice(0, i).filter((q) => q.key === p.key).length;
    // Rounded down, so an event never takes the next stage's first year (a 청년 event is at most 34).
    out[p.at] = { ...p, spread: p.from + Math.floor(((pos + 0.5) * (p.to - p.from)) / same) };
  });
  return out;
}

/**
 * Every scheduled event with its stage and age. Ages spread across the stage and never go backwards.
 * A scene tied to an age (`near`) takes that age, as far as the events around it allow.
 * A gauge moment takes the stage and age of the event before it and never moves another event's age.
 */
export function lifeTimeline(profile, schedule, eventById) {
  const parts = stretches(profile, schedule, eventById);
  const out = [];
  let prev = 0;
  schedule.forEach((id, j) => {
    const e = eventById(id);
    const p = parts[j];
    if (!p) {
      const before = out[out.length - 1];
      out.push({ eventId: id, stage: before?.stage ?? 'child', age: before?.age ?? 0 });
      return;
    }
    let age = p.spread;
    if (e.kind === 'onset') age = profile.onsetAge;
    else if (e.near != null) {
      const next = parts.slice(j + 1).find(Boolean);
      const hi = next && next.key === p.key ? next.spread : p.to - 1;
      age = Math.min(Math.max(e.near, p.from), Math.max(p.from, hi));
    }
    age = Math.max(age, prev);
    prev = age;
    out.push({ eventId: id, stage: p.stage, age });
  });
  return out;
}

/**
 * From `start` on, each scene tied to an age (`near`) moves to the place in its stretch whose age is nearest to it;
 * the other everyday events keep their order in the places left, and turning points stay where they are.
 */
export function orderByHint(profile, schedule, eventById, start = 0) {
  const parts = stretches(profile, schedule, eventById);
  const out = [...schedule];
  const keys = [...new Set(parts.filter(Boolean).map((p) => p.key))];
  for (const key of keys) {
    const places = parts.filter((p) => p && p.key === key && p.at >= start && MOVABLE.includes(eventById(schedule[p.at]).kind) && !eventById(schedule[p.at]).followsOnset);
    const hinted = places.filter((p) => eventById(schedule[p.at]).near != null);
    if (!hinted.length) continue;
    const taken = new Map();
    for (const h of [...hinted].sort((a, b) => eventById(schedule[a.at]).near - eventById(schedule[b.at]).near)) {
      const near = eventById(schedule[h.at]).near;
      const best = places.filter((p) => !taken.has(p.at)).reduce((x, p) => (Math.abs(p.spread - near) < Math.abs(x.spread - near) ? p : x));
      taken.set(best.at, schedule[h.at]);
    }
    const rest = places.filter((p) => eventById(schedule[p.at]).near == null).map((p) => schedule[p.at]);
    for (const p of places) out[p.at] = taken.get(p.at) ?? rest.shift();
  }
  return out;
}
