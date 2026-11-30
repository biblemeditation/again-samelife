// What a life has become so far — has a job, lives with someone, runs a shop — so later scenes do not contradict it.
// A mark comes from an event met (`event.marks`) or a choice made (`choice.marks`); a scene with `unless` gives way.

/** The marks this life holds, from the events it met and the choices it made. */
export function marksOf(life, eventById) {
  const out = new Set();
  for (const h of life.history ?? []) {
    const e = eventById(h.eventId);
    if (!e) continue;
    for (const m of e.marks ?? []) out.add(m);
    for (const m of e.choices?.find((c) => c.id === h.choiceId)?.marks ?? []) out.add(m);
  }
  return out;
}

/** Whether this event still fits a life holding these marks. */
export const fits = (event, marks) => !(event?.unless ?? []).some((m) => marks.has(m));
