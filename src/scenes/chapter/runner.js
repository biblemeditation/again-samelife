// Runs one chapter through its seven steps and records the result.
import { h } from '../../engine/dom.js';
import { createRng } from '../../engine/rng.js';
import { CHAPTERS, chapterById } from '../../content/chapters/index.js';
import { drawPersona } from '../../logic/lottery.js';
import { skipButton } from '../../ui/widgets.js';
import { renderIntro, renderDesign, renderHelped, renderReveal } from './shared.js';
import placeholder from './placeholder.js';
import sight from './sight.js';
import hearing from './hearing.js';
import mobility from './mobility.js';
import develop from './develop.js';

export const STEPS = ['intro', 'skill', 'barrier', 'design', 'replay', 'helped', 'reveal'];
export const STEP_LABELS = {
  intro: '만나기',
  skill: '그 사람의 방법',
  barrier: '오늘의 문턱',
  design: '설계자가 되어 바꾸기',
  replay: '다시, 같은 하루',
  helped: '함께 좋아진 사람들',
  reveal: '알아두기',
};

const MODULES = { sight, hearing, mobility, develop };
export function registerChapterModule(id, mod) { MODULES[id] = mod; }

const sessions = new Map();
let artProvider = null;
export function setArtProvider(fn) { artProvider = fn; }

export const ORDINALS = ['첫 번째', '두 번째', '세 번째', '네 번째'];

/** The band at the top of every step: whose day it is, which step, and tactile-paving progress. */
function sceneBanner(chapter, index, ordinal) {
  const n = index + 1;
  return h('div', { class: 'scene-banner' },
    artProvider ? h('div', { class: 'scene-banner__avatar' }, artProvider(chapter.persona.portrait)) : null,
    h('div', { class: 'scene-banner__text' },
      h('p', { class: 'scene-banner__chapter' }, `${ordinal} 하루 · ${chapter.persona.name} · ${chapter.label}`),
      h('p', { class: 'scene-banner__step progress__label', text: `${n}/7 · ${STEP_LABELS[STEPS[index]]}` })),
    h('div', {
      class: 'progress__bar', role: 'progressbar', 'aria-label': '이 하루의 진행',
      'aria-valuemin': '1', 'aria-valuemax': '7', 'aria-valuenow': String(n),
      'aria-valuetext': `7단계 중 ${n}단계, ${STEP_LABELS[STEPS[index]]}`,
    }, STEPS.map((_, i) => h('span', { class: `progress__seg${i <= index ? ' is-done' : ''}${i === index ? ' is-current' : ''}` }))),
  );
}

export function chapterScene(ctx) {
  const { chapterId, step = 'intro' } = ctx.params;
  const chapter = chapterById(chapterId);
  const index = STEPS.indexOf(step);
  if (!chapter || index === -1) { queueMicrotask(() => ctx.go('title')); return undefined; }

  if (step === 'intro' || !sessions.has(chapterId)) {
    const rng = createRng((ctx.store.progress.seed + CHAPTERS.indexOf(chapter)) >>> 0);
    sessions.set(chapterId, { persona: drawPersona(chapter, rng), selected: [], result: null, ox: null, scratch: {} });
  }
  const session = sessions.get(chapterId);
  const completed = ctx.store.progress.completed;
  const remainingAfter = CHAPTERS.filter((c) => c.id !== chapterId && !completed.includes(c.id));
  const ordinal = ORDINALS[Math.min(completed.filter((id) => id !== chapterId).length, 3)];

  const api = {
    chapter,
    persona: session.persona,
    get selected() { return session.selected; },
    get result() { return session.result; },
    get ox() { return session.ox; },
    get scratch() { return session.scratch; },
    isLast: remainingAfter.length === 0,
    ordinal,
    art: artProvider,
    setSelected(ids) { session.selected = ids; },
    setResult(r) { session.result = r; },
    setOx(v) { session.ox = v; },
    next() {
      if (index < STEPS.length - 1) {
        ctx.go('chapter', { chapterId, step: STEPS[index + 1] });
        return;
      }
      ctx.store.recordChapter(chapterId, {
        variantId: session.persona.variantId,
        onsetKey: session.persona.onsetKey,
        selectedCards: session.selected,
        outcome: session.result?.outcome ?? 'blocked',
        features: session.result?.features ?? [],
      });
      sessions.delete(chapterId);
      ctx.go(remainingAfter.length ? 'lottery' : 'epilogue');
    },
  };

  ctx.setTitle(`${chapter.label} · ${STEP_LABELS[step]}`);
  const section = h('section', { class: `scene chapter chapter--${chapterId} step--${step}` }, sceneBanner(chapter, index, ordinal));
  if (step === 'skill' || step === 'barrier' || step === 'replay') section.append(skipButton(() => api.next()));
  ctx.root.append(section);

  const mod = MODULES[chapterId] ?? placeholder;
  const renderers = {
    intro: renderIntro,
    skill: mod.skill,
    barrier: mod.barrier,
    design: mod.design ?? renderDesign,
    replay: mod.replay,
    helped: renderHelped,
    reveal: renderReveal,
  };
  return renderers[step]({ ...ctx, root: section }, api);
}
