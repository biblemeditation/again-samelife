// How a life ends, and which doors society kept closed along the way.
export function endingFor(life, endings) {
  return endings.find((e) => !e.when || e.when(life.gauges, life.flags, life)) ?? endings[endings.length - 1];
}

export function closedDoors(life, events) {
  const doors = [];
  for (const h of life.history) {
    if (!h.locked?.length) continue;
    const event = events.find((e) => e.id === h.eventId);
    for (const id of h.locked) {
      const c = event?.choices?.find((x) => x.id === id);
      if (c) doors.push({ eventId: h.eventId, choiceLabel: c.label, reason: c.locked ?? '지금은 고를 수 없어요' });
    }
  }
  return doors;
}

/** Choices that needed a society level and were open: the doors society kept open. */
export function openDoors(life, events) {
  const doors = [];
  for (const h of life.history) {
    const event = events.find((e) => e.id === h.eventId);
    for (const c of event?.choices ?? []) {
      if (c.requires && !(h.locked ?? []).includes(c.id)) doors.push({ eventId: h.eventId, choiceLabel: c.label });
    }
  }
  return doors;
}
export const openDoorCount = (life, events) => openDoors(life, events).length;
