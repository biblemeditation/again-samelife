// The glimpse right after the birth card: one scene this person will really meet as an adult, in today's society.
import { lifeTimeline } from './timeline.js';
import { resolveEvent } from './state.js';

/**
 * { eventId, age } of the glimpse, or null. After a later onset it is going back to work (다시 일터로);
 * otherwise the first society scene from age 20 with a door today's society keeps closed.
 * A scene that can give way (`unless`) is never the glimpse, so the player always meets it later.
 */
export function teaserEvent(profile, schedule, eventById, society) {
  const line = lifeTimeline(profile, schedule, eventById);
  const closed = (e) => resolveEvent(e, society).choices.some((c) => !c.open);
  const find = (pick) => schedule.findIndex((id, i) => {
    const e = eventById(id);
    return e.kind === 'society' && !e.unless && line[i].age >= 20 && closed(e) && pick(e);
  });
  let i = find((e) => e.followsOnset === 2);
  if (i < 0) i = find(() => true);
  return i < 0 ? null : { eventId: schedule[i], age: line[i].age };
}
