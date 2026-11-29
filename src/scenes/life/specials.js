// Special events in a life: the chapter scenes reused as "my own way" (adapt) and one big event per type.
// The chapter modules take (ctx, api); this builds that api from the life profile and the society.
import { chapterById } from '../../content/chapters/index.js';
import sight from '../chapter/sight.js';
import hearing from '../chapter/hearing.js';
import develop from '../chapter/develop.js';
import mobility from '../chapter/mobility.js';
import { playBusStop } from './busstop.js';

const MODULES = { sight, hearing, develop, mobility };
export const INFO_OPEN_AT = 4;

/** Adapt events are shorter than the chapter versions: two orders, two relay steps. */
function trimmedChapter(chapter) {
  const skill = chapter.scenes.skill;
  if (chapter.id === 'develop') return withSkill(chapter, { ...skill, orders: skill.orders.slice(0, 2), intro: skill.intro.replace('주문 세 개', '주문 두 개') });
  if (chapter.id === 'hearing') return withSkill(chapter, { ...skill, steps: [skill.steps[0], skill.steps[skill.steps.length - 1]] });
  return chapter;
}
function withSkill(chapter, skill) {
  return { ...chapter, scenes: { ...chapter.scenes, skill } };
}

function goodCards(chapter) {
  return chapter.cards.filter((card) => card.quality === 'good');
}

function personaFor(chapter, profile) {
  const variant = chapter.persona.variants.find((v) => v.id === profile.variantId) ?? chapter.persona.variants[0];
  const onset = chapter.persona.onsets.find((o) => o.key === profile.onsetKey) ?? null;
  return { variantId: variant.id, variant, onsetKey: profile.onsetKey, onset };
}

/**
 * Runs one special event inside `container` and calls onDone('success'|'fail') once.
 * Returns the scene's cleanup (timers), if any.
 */
export function runSpecial(kind, typeId, container, ctx, { profile, society, onDone }) {
  let finished = false;
  const finish = (outcome) => {
    if (finished) return;
    finished = true;
    onDone(outcome);
  };
  if (kind === 'big' && typeId === 'mobility') {
    return playBusStop(container, ctx, { mobilityLevel: society.mobility, profile, onDone: finish });
  }
  const mod = MODULES[typeId];
  const base = chapterById(typeId);
  if (!mod || !base) { queueMicrotask(() => finish('skip')); return undefined; }
  const chapter = kind === 'adapt' ? trimmedChapter(base) : base;
  const open = kind === 'big' && society.info >= INFO_OPEN_AT;
  const cards = goodCards(chapter);
  const outcome = kind === 'adapt' || open ? 'success' : 'fail';
  const scratch = {};
  if (open && typeId === 'develop') scratch.picks = chapter.rewrite.items.map((it) => it.options.findIndex((o) => o.easiest));
  const api = {
    chapter,
    persona: personaFor(chapter, profile),
    result: open ? { outcome: 'independent', features: [...new Set(cards.flatMap((c) => c.features ?? []))], missing: [] } : null,
    selected: open ? cards.map((c) => c.id) : [],
    scratch,
    ox: null,
    ordinal: '',
    isLast: false,
    art: ctx.art,
    setSelected() {},
    setResult() {},
    setOx() {},
    next: () => finish(outcome),
  };
  const render = kind === 'adapt' ? mod.skill : open ? mod.replay : mod.barrier;
  return render({ ...ctx, root: container }, api);
}
