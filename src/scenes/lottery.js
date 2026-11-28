// "다음은 누구의 하루일까요?" — draw the next chapter by real registration shares.
import { h } from '../engine/dom.js';
import { createRng } from '../engine/rng.js';
import { isReducedMotion } from '../engine/a11y.js';
import { COPY } from '../content/copy.js';
import { REGISTRY, chapterWeights } from '../content/registry.js';
import { CHAPTERS, chapterById } from '../content/chapters/index.js';
import { drawNextChapter } from '../logic/lottery.js';
import { button } from '../ui/widgets.js';

export function lotteryScene(ctx) {
  ctx.setTitle('다음 하루 뽑기');
  const { progress } = ctx.store;
  const remaining = CHAPTERS.map((c) => c.id).filter((id) => !progress.completed.includes(id));
  if (!remaining.length) { queueMicrotask(() => ctx.go('epilogue')); return undefined; }
  const max = Math.max(...REGISTRY.types.map((t) => t.percent));

  const list = h('ol', { class: 'registry', role: 'list', 'aria-label': `${REGISTRY.year}년 등록장애인 유형별 비율` },
    REGISTRY.types.map((t) => {
      const playable = t.chapter && remaining.includes(t.chapter);
      return h('li', { class: `registry__item${playable ? ' is-playable' : ''}` },
        h('span', { class: 'registry__label' }, t.label, playable ? h('span', { class: 'registry__tag', text: '이번 게임에서 만나요' }) : null),
        h('span', { class: 'registry__bar', 'aria-hidden': 'true' }, h('span', { class: 'registry__fill', style: `width:${(t.percent / max) * 100}%` })),
        h('span', { class: 'registry__value', text: `${t.percent.toFixed(1)}%` }),
      );
    }));

  const slot = h('p', { class: 'lottery__slot', 'aria-hidden': 'true' });
  const result = h('div', { class: 'lottery__result panel', hidden: true, tabindex: '-1' });
  let timer = null;
  let settle = null;
  const drawBtn = button(COPY.lottery.draw, () => {
    drawBtn.setAttribute('aria-disabled', 'true');
    drawBtn.disabled = true;
    const rng = createRng((progress.seed + progress.completed.length * 101) >>> 0);
    const pick = drawNextChapter(remaining, chapterWeights(REGISTRY, remaining), rng);
    const chapter = chapterById(pick);
    const show = () => {
      if (!result.isConnected) return;
      slot.textContent = '';
      result.replaceChildren(...[
        ctx.art ? h('div', { class: 'lottery__art' }, ctx.art(chapter.persona.portrait)) : null,
        h('p', { class: 'eyebrow', text: '뽑힌 하루' }),
        h('p', { class: 'lottery__pick' }, h('strong', { text: chapter.label }), ` · ${chapter.persona.name} 씨의 하루 「${chapter.title}」`),
        h('div', { class: 'actions' }, button(COPY.lottery.begin, () => ctx.go('chapter', { chapterId: pick, step: 'intro' }))),
      ].filter(Boolean));
      result.className = `lottery__result panel chapter--${pick}`;
      result.hidden = false;
      ctx.sfx?.play('chime');
      ctx.announce(`뽑힌 하루: ${chapter.label}, ${chapter.persona.name} 씨의 하루`);
      result.focus();
    };
    if (isReducedMotion(ctx.store.settings)) { show(); return; }
    const labels = remaining.map((id) => chapterById(id).label);
    let i = 0;
    timer = setInterval(() => { slot.textContent = labels[i++ % labels.length]; ctx.sfx?.play('step'); }, 120);
    settle = setTimeout(() => { clearInterval(timer); timer = null; settle = null; show(); }, 1100);
  });

  ctx.root.append(
    h('section', { class: 'scene scene--lottery' },
      h('p', { class: 'eyebrow', text: `${progress.completed.length}개의 하루를 지났어요` }),
      h('h2', { class: 'h2', text: COPY.lottery.heading }),
      h('p', { class: 'lead', text: COPY.lottery.note }),
      h('div', { class: 'panel stack' },
        h('h3', { class: 'h3', text: `법으로 정한 장애 유형 15가지 (${REGISTRY.year}년 등록 비율)` }),
        list,
        h('p', { class: 'small muted', text: `출처: ${REGISTRY.source}` }),
        h('p', { class: 'small', text: COPY.lottery.otherTypesNote }),
      ),
      h('div', { class: 'actions' }, drawBtn, slot),
      result,
      h('div', { class: 'actions' }, button(COPY.lottery.stopEarly, () => ctx.go('epilogue'), { variant: 'ghost' })),
    ),
  );
  return () => {
    if (timer) clearInterval(timer);
    if (settle) clearTimeout(settle);
  };
}
