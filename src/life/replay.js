// Life 2 replays life 1. The same person makes the same choice wherever society changed nothing,
// so those moments go by on their own; what society touched is lived again by the player.
import { resolveEvent } from './state.js';

/** Kinds that are always lived again: society's doors, the big days, the body changing, and "지금의 나". */
export const ALWAYS_LIVED = ['society', 'big', 'onset', 'gauge'];

/**
 * In life 2, the choice id to repeat automatically, or null when the player should choose.
 * A moment repeats when life 1 met it, the same choices are locked, the result band is the same,
 * and the life-1 choice is still open. 나만의 방법 repeats how it went (`special:<outcome>`).
 */
export function replayPick(event, society, previous) {
  if (!previous || !event || ALWAYS_LIVED.includes(event.kind)) return null;
  const before = previous.history.find((h) => h.eventId === event.id);
  if (!before) return null;
  if (event.kind === 'adapt') return before.choiceId;
  const resolved = resolveEvent(event, society);
  const locked = resolved.choices.filter((c) => !c.open).map((c) => c.choice.id);
  const was = before.locked ?? [];
  const sameDoors = locked.length === was.length && locked.every((id) => was.includes(id));
  const sameBand = (before.band ?? resolved.band) === resolved.band;
  const stillOpen = resolved.choices.some((c) => c.open && c.choice.id === before.choiceId);
  return sameDoors && sameBand && stillOpen ? before.choiceId : null;
}
