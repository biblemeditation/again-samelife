// URL parameters for facilitators and tests: ?seed= ?reset=1 ?timers= ?start=<chapterId> ?scene=prologue|lottery|epilogue
import { CHAPTER_IDS } from '../content/validate.js';

export const START_IDS = CHAPTER_IDS;
export const SCENE_IDS = ['prologue', 'lottery', 'epilogue'];

export function applyUrlParams(search, store, startIds = START_IDS) {
  const params = new URLSearchParams(search ?? '');
  const out = {};
  if (params.get('reset') === '1') store.resetProgress();
  const seed = params.get('seed');
  if (seed !== null && /^\d+$/.test(seed) && Number(seed) <= 0xffffffff) store.resetProgress(Number(seed));
  const timers = params.get('timers');
  if (['normal', 'extended', 'off'].includes(timers)) store.setSetting('timers', timers);
  const start = params.get('start');
  if (start && startIds.includes(start)) out.start = start;
  const scene = params.get('scene');
  if (scene && SCENE_IDS.includes(scene)) out.scene = scene;
  return out;
}
