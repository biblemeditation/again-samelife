// What the reused chapter scenes share: the person speaking in their own voice.
import { narration } from '../../ui/widgets.js';

/** The persona speaking in their own voice, with their face. */
export function voice(api, lines) {
  return narration(lines, { label: `${api.chapter.persona.name} 씨의 말`, avatar: api.art?.(api.chapter.persona.portrait) });
}
