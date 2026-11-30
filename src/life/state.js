// A life in progress: current event, open/locked choices, and applying what happened.
import { band } from './society.js';
import { advanceArc } from './arcs.js';

const GAUGES = ['health', 'relation', 'independence', 'dream'];
const clampGauge = (n) => Math.max(0, Math.min(10, Math.round(n)));

export function newLife(profile, schedule, society) {
  return { profile, society: { ...society }, schedule: [...schedule], index: 0, gauges: { ...profile.start }, history: [], flags: [], momentStages: [], driftStages: [], shifts: [], arcs: {}, arcStages: [] };
}

export const isOver = (life) => life.index >= life.schedule.length;
/** This event in this person's words: `byType[typeId]` can give its own situation text and choice labels; rules stay the same. */
export function forType(event, typeId) {
  const own = event?.byType?.[typeId];
  if (!own) return event;
  return { ...event, text: own.text ?? event.text, choices: (event.choices ?? []).map((c) => (own.labels?.[c.id] ? { ...c, label: own.labels[c.id] } : c)) };
}

export const currentEvent = (life, eventById) => (isOver(life) ? null : forType(eventById(life.schedule[life.index]), life.profile?.typeId));

export function resolveEvent(event, society) {
  const b = event.domain ? band(society[event.domain], event.highAt) : 'low';
  const choices = (event.choices ?? []).map((choice) => {
    const open = !choice.requires || society[choice.requires.domain] >= choice.requires.min;
    return { choice, open, reason: open ? null : (choice.locked ?? '지금은 고를 수 없어요'), band: b };
  });
  return { event, band: b, choices };
}

/** From this value up, a gain is one smaller: the top is hard to hold, and gauges do not pile up at 10. */
export const SOFT_CAP = 9;

/** Gauges after a choice's effects: 0–10, and a gain from SOFT_CAP or more is one smaller. */
export function applyEffects(gauges, effects) {
  const out = { ...gauges };
  for (const k of GAUGES) {
    const d = effects?.[k] ?? 0;
    out[k] = clampGauge(out[k] + (d > 0 && out[k] >= SOFT_CAP ? d - 1 : d));
  }
  return out;
}

/** Gauges that moved less than the choice said: { gauge, value, why: 'high' | 'full' | 'empty' }. */
export function cappedGains(effects, before, after) {
  const out = [];
  for (const k of GAUGES) {
    const d = effects?.[k] ?? 0;
    const moved = after[k] - before[k];
    if (d > 0 && moved < d) out.push({ gauge: k, value: after[k], why: after[k] === 10 ? 'full' : 'high' });
    else if (d < 0 && moved > d) out.push({ gauge: k, value: after[k], why: 'empty' });
  }
  return out;
}

function advance(life, entry, effects, flags = []) {
  const gauges = applyEffects(life.gauges, effects);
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

/**
 * Whether a choice's result needs a screen of its own, or can be shown on top of the next screen (fewer clicks):
 * its own screen for a special, for a fact read for the first time in this run, and at the end of the life.
 * `life` is the life after the choice; `previous` is the first life when this is the second.
 */
export function outcomeNeedsScreen(event, life, previous, eventById) {
  if (event.kind === 'adapt' || event.kind === 'big') return true;
  if (isOver(life)) return true;
  if (!event.factId) return false;
  const met = [...(previous?.history ?? []), ...life.history.slice(0, -1)];
  return !met.some((h) => eventById(h.eventId)?.factId === event.factId);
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
