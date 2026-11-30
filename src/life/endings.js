// How a life ends, and which doors society kept closed along the way.
import { clampLevel } from './society.js';
import { forType } from './state.js';
import { lifeTimeline } from './timeline.js';

/** The doors a life met in one stage: { closed, opened } (이 시기의 물음's answer). */
export function stageDoors(life, stageId, eventById) {
  const line = lifeTimeline(life.profile, life.schedule, eventById);
  let closed = 0;
  let opened = 0;
  life.history.forEach((h, i) => {
    if (line[i]?.stage !== stageId) return;
    closed += h.locked?.length ?? 0;
    opened += h.opened?.length ?? 0;
  });
  return { closed, opened };
}

/** What a life adds to the record book: the person, the stories that ended ('arcId:ending'), the doors opened. */
export function recordFrom(life, arcsById) {
  return {
    met: [life.profile.typeId],
    stories: Object.entries(life.arcs ?? {}).filter(([id, s]) => s.ended && arcsById[id]).map(([id, s]) => `${id}:${s.ending}`),
    doors: life.history.flatMap((h) => (h.opened ?? []).map((c) => `${h.eventId}.${c}`)),
  };
}

/** The ending's words for this life: an ending can say something else once some doors opened (`summaryOpened`). */
export function summaryFor(ending, life) {
  const opened = (life.history ?? []).reduce((n, h) => n + (h.opened?.length ?? 0), 0);
  return ending.summaryOpened && opened >= 1 ? ending.summaryOpened : ending.summary;
}

export function endingFor(life, endings) {
  return endings.find((e) => !e.when || e.when(life.gauges, life.flags, life)) ?? endings[endings.length - 1];
}

/** The choices society kept locked: { eventId, choiceId, choiceLabel, reason, domain, min }. */
export function closedDoors(life, events) {
  const doors = [];
  for (const h of life.history) {
    if (!h.locked?.length) continue;
    const event = forType(events.find((e) => e.id === h.eventId), life.profile?.typeId);
    for (const id of h.locked) {
      const c = event?.choices?.find((x) => x.id === id);
      if (c) doors.push({ eventId: h.eventId, choiceId: id, choiceLabel: c.label, reason: c.locked ?? '지금은 고를 수 없어요', domain: c.requires?.domain ?? event.domain ?? null, min: c.requires?.min ?? null });
    }
  }
  return doors;
}

/** What became of life 1's closed doors in life 2: opened, still closed, or never met (the moment did not come). */
export function doorChanges(first, second, events) {
  const closed = closedDoors(first, events);
  const opened = [];
  const stillClosed = [];
  const unmet = [];
  for (const door of closed) {
    const entry = second.history.find((h) => h.eventId === door.eventId);
    if (!entry) unmet.push(door);
    else if ((entry.locked ?? []).includes(door.choiceId)) stillClosed.push(door);
    else opened.push(door);
  }
  const stillClosedDomains = [...new Set(stillClosed.map((d) => d.domain).filter(Boolean))];
  return { closed, opened, stillClosed, unmet, stillClosedDomains };
}

/** Whether the changed society reached this person: a closed door opened, or the life ended differently. */
export function lifeChanged(first, second, events, endings) {
  return doorChanges(first, second, events).opened.length > 0 || endingFor(first, endings).id !== endingFor(second, endings).id;
}

/** Life 1's closed doors this one policy, on its own, would have opened. */
export function doorsOpenedBy(policy, first, events, base) {
  const level = clampLevel(base[policy.domain] + (policy.effects[policy.domain] ?? 0));
  return closedDoors(first, events).filter((d) => d.domain === policy.domain && d.min !== null && d.min <= level);
}

/** Whether an area of society came up at all in this life (an event in it, or a choice that needs it). */
export function domainMet(life, domain, events) {
  return life.history.some((h) => {
    const event = events.find((e) => e.id === h.eventId);
    return event?.domain === domain || (event?.choices ?? []).some((c) => c.requires?.domain === domain);
  });
}

/** Choices that needed a society level and were open: the doors society kept open. */
export function openDoors(life, events) {
  const doors = [];
  for (const h of life.history) {
    const event = forType(events.find((e) => e.id === h.eventId), life.profile?.typeId);
    for (const c of event?.choices ?? []) {
      if (c.requires && !(h.locked ?? []).includes(c.id)) doors.push({ eventId: h.eventId, choiceLabel: c.label });
    }
  }
  return doors;
}
export const openDoorCount = (life, events) => openDoors(life, events).length;
