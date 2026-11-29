// URL parameters for facilitators and tests:
// ?seed= ?reset=1 ?timers= ?who=<type> ?onset=<key> ?event=<eventId> ?society=open ?scene=prologue|draw
import { CHAPTER_IDS } from '../content/validate.js';

export const WHO_IDS = CHAPTER_IDS;
export const SCENE_IDS = ['prologue', 'draw'];
const SLUG = /^[a-z0-9-]{1,40}$/;

export function applyUrlParams(search, store) {
  const params = new URLSearchParams(search ?? '');
  const out = {};
  if (params.get('reset') === '1') store.resetProgress();
  const seed = params.get('seed');
  if (seed !== null && /^\d+$/.test(seed) && Number(seed) <= 0xffffffff) store.resetProgress(Number(seed));
  const timers = params.get('timers');
  if (['normal', 'extended', 'off'].includes(timers)) store.setSetting('timers', timers);
  const who = params.get('who');
  if (who && WHO_IDS.includes(who)) out.who = who;
  const onset = params.get('onset');
  if (onset && SLUG.test(onset) && out.who) out.onset = onset;
  const event = params.get('event');
  if (event && SLUG.test(event)) out.event = event;
  if (params.get('society') === 'open') out.society = 'open';
  const scene = params.get('scene');
  if (scene && SCENE_IDS.includes(scene)) out.scene = scene;
  return out;
}
