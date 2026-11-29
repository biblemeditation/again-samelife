// A life in progress: current event, open/locked choices, and applying what happened.
import { band } from './society.js';
import { advanceArc } from './arcs.js';

const GAUGES = ['health', 'relation', 'independence', 'dream'];
const clampGauge = (n) => Math.max(0, Math.min(10, Math.round(n)));

export function newLife(profile, schedule, society) {
  return { profile, society: { ...society }, schedule: [...schedule], index: 0, gauges: { ...profile.start }, history: [], flags: [], momentStages: [], driftStages: [], shifts: [], arcs: {}, arcStages: [] };
}

export const isOver = (life) => life.index >= life.schedule.length;
export const currentEvent = (life, eventById) => (isOver(life) ? null : eventById(life.schedule[life.index]));

export function resolveEvent(event, society) {
  const b = event.domain ? band(society[event.domain], event.highAt) : 'low';
  const choices = (event.choices ?? []).map((choice) => {
    const open = !choice.requires || society[choice.requires.domain] >= choice.requires.min;
    return { choice, open, reason: open ? null : (choice.locked ?? '지금은 고를 수 없어요'), band: b };
  });
  return { event, band: b, choices };
}

function advance(life, entry, effects, flags = []) {
  const gauges = { ...life.gauges };
  for (const k of GAUGES) gauges[k] = clampGauge(gauges[k] + (effects?.[k] ?? 0));
  return { ...life, gauges, index: life.index + 1, history: [...life.history, entry], flags: [...life.flags, ...flags] };
}

export function applyChoice(life, choiceId, eventById) {
  const event = currentEvent(life, eventById);
  const resolved = resolveEvent(event, life.society);
  const item = resolved.choices.find((c) => c.choice.id === choiceId);
  if (!item) throw new Error(`unknown choice: ${choiceId}`);
  if (!item.open) throw new Error(`locked choice: ${choiceId}`);
  const variant = item.choice.byLevel?.[resolved.band] ?? item.choice;
  const effects = variant.effects ?? {};
  const locked = resolved.choices.filter((c) => !c.open).map((c) => c.choice.id);
  const opened = resolved.choices.filter((c) => c.open && c.choice.requires).map((c) => c.choice.id);
  const next = advance(life, { eventId: event.id, kind: event.kind, choiceId, band: resolved.band, effects, locked, opened, result: variant.result ?? '' }, effects, item.choice.flags);
  return event.arc ? { ...next, arcs: advanceArc(life.arcs ?? {}, event, item.choice) } : next;
}

export function applySpecialResult(life, outcome, eventById) {
  const event = currentEvent(life, eventById);
  const o = event.outcomes?.[outcome] ?? {};
  const effects = outcome === 'skip' ? {} : (o.effects ?? {});
  const b = event.domain ? band(life.society[event.domain], event.highAt) : 'low';
  return advance(life, { eventId: event.id, kind: event.kind, choiceId: `special:${outcome}`, band: b, effects, locked: [], opened: [], result: o.result ?? '' }, effects);
}

/** The event text for this society: an open area can have its own wording (event.textHigh). */
export function eventText(event, society) {
  return event.textHigh && event.domain && band(society[event.domain], event.highAt) === 'high' ? event.textHigh : event.text;
}

/** Skipping a special shows nothing but keeps what would happen: the person still learns their way,
 *  and a big event goes the way society decides (info/mobility level 4 or more opens it). */
export function skipOutcome(event, society) {
  if (event.kind !== 'big') return 'success';
  const level = event.special === 'busstop' ? society.mobility : society.info;
  return level >= 4 ? 'success' : 'fail';
}
