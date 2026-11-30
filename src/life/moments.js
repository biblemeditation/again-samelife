// "지금의 나": a gauge at ≤3 or ≥9 adds a moment at the end of a stage; at each new stage the gauges move each other.
// Pure functions over a life. The seed schedule stays as it is; moments are inserted into this life only.
import { lifeTimeline } from './timeline.js';
import { placeArcs, giveWay } from './arcs.js';
import { marksOf, fits } from './marks.js';

export const GAUGE_LOW = 3;
export const GAUGE_HIGH = 9;
export const MOMENT_BAND = { school: 'youth', teen: 'youth', young: 'adult', middle: 'adult', old: 'old' };
const GAUGES = ['health', 'relation', 'independence', 'dream'];
const MAX_DRIFT_LINES = 2;
const clampGauge = (n) => Math.max(0, Math.min(10, Math.round(n)));

/**
 * The moment for these gauges at the end of this stage, or null. Farthest from 5.5 first; ties: low, then gauge order.
 * A moment that does not fit what the life has become (`marks`, src/life/marks.js) gives way to the next one.
 */
export function pickMoment(gauges, stageId, events, usedIds = [], marks = new Set()) {
  const band = MOMENT_BAND[stageId];
  if (!band) return null;
  const candidates = GAUGES
    .map((gauge, order) => {
      const v = gauges[gauge];
      const level = v <= GAUGE_LOW ? 'low' : v >= GAUGE_HIGH ? 'high' : null;
      return level ? { gauge, level, order, distance: Math.abs(v - 5.5) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.distance - a.distance || (a.level === b.level ? 0 : a.level === 'low' ? -1 : 1) || a.order - b.order);
  for (const c of candidates) {
    const id = `gauge-${c.gauge}-${c.level}-${band}`;
    if (!usedIds.includes(id) && events.some((e) => e.id === id && fits(e, marks))) return id;
  }
  return null;
}

/** Checks this stage once; if a moment fits, it becomes the next event of this life. */
export function checkMoment(life, stageId, events, eventById = (x) => events.find((e) => e.id === x)) {
  if (life.momentStages.includes(stageId)) return life;
  const id = pickMoment(life.gauges, stageId, events, life.schedule, marksOf(life, eventById));
  const schedule = id ? [...life.schedule.slice(0, life.index), id, ...life.schedule.slice(life.index)] : life.schedule;
  return { ...life, schedule, momentStages: [...life.momentStages, stageId] };
}

/** Applies up to two drift rules for the stage just begun. Conditions read the gauges as the stage begins. */
export function applyDrift(life, stageId, society, rules) {
  if (life.driftStages.includes(stageId)) return { life, lines: [] };
  const start = life.gauges;
  const gauges = { ...start };
  const lines = [];
  for (const rule of rules) {
    if (lines.length >= MAX_DRIFT_LINES) break;
    if (!rule.when(start)) continue;
    const open = rule.alt && society[rule.alt.domain] >= rule.alt.min;
    const { effects: wanted, text } = open ? rule.alt : rule;
    const effects = {};
    for (const [k, d] of Object.entries(wanted)) {
      const next = clampGauge(gauges[k] + d);
      if (next !== gauges[k]) effects[k] = next - gauges[k];
      gauges[k] = next;
    }
    lines.push({ id: rule.id, text, effects });
  }
  return {
    life: { ...life, gauges, driftStages: [...life.driftStages, stageId], shifts: [...life.shifts, ...lines.map((l) => ({ ...l, stage: stageId }))] },
    lines,
  };
}

/**
 * One step at a stage boundary, in the order the player meets them: the finished stage's moment, then the new stage's drift
 * and story scenes. Then, before any event, a scene that no longer fits the life gives way (src/life/arcs.js giveWay).
 */
export function settle(life, society, { events, eventById, rules, arcsById = null }) {
  const line = lifeTimeline(life.profile, life.schedule, eventById);
  const from = line[life.index - 1]?.stage ?? null;
  const to = line[life.index]?.stage ?? null;
  if (from && from !== to && !life.momentStages.includes(from)) {
    const checked = checkMoment(life, from, events, eventById);
    if (checked.schedule.length !== life.schedule.length) return { life: checked, kind: 'moment', lines: [] };
    life = checked;
  }
  const needDrift = Boolean(to && to !== from && to !== 'child' && !life.driftStages.includes(to));
  const needArcs = Boolean(arcsById && to && to !== from && !life.arcStages.includes(to));
  if (needDrift || needArcs) {
    let lines = [];
    if (needDrift) ({ life, lines } = applyDrift(life, to, society, rules));
    // The new stage's story scenes take their places once its drift is known.
    if (needArcs) life = placeArcs(life, to, { arcsById, eventById });
    return { life, kind: needDrift ? 'drift' : 'arcs', lines };
  }
  const swapped = giveWay(life, { events, eventById });
  if (swapped !== life) return { life: swapped, kind: 'swap', lines: [] };
  return { life, kind: null, lines: [] };
}
