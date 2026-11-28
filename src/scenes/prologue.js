// Prologue: a village of 100 people.
import { h } from '../engine/dom.js';
import { COPY } from '../content/copy.js';
import { FACTS } from '../content/facts.js';
import { peopleGrid } from '../ui/people-grid.js';
import { button, narration, factCard } from '../ui/widgets.js';

export function prologueScene(ctx) {
  ctx.setTitle('프롤로그');
  const groups = [
    { count: 16, label: '전 세계 기준, 장애가 있는 사람(6명 중 1명)' },
    { count: 5, label: '한국에 장애인으로 등록한 사람(5.1%)' },
  ];
  const grid = peopleGrid({ total: 100, groups });
  const toggles = [
    h('button', { class: 'btn btn--small', type: 'button', 'aria-pressed': 'true' }, '세계 기준 보기 (16명)'),
    h('button', { class: 'btn btn--small', type: 'button', 'aria-pressed': 'false' }, '한국 등록 기준 보기 (5명)'),
  ];
  toggles.forEach((btn, i) => btn.addEventListener('click', () => {
    grid.highlight(i);
    toggles.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    ctx.announce(groups[i].label);
  }));
  ctx.root.append(
    h('section', { class: 'scene scene--prologue' },
      h('p', { class: 'eyebrow', text: '프롤로그' }),
      h('h2', { class: 'display', text: COPY.prologue.heading }),
      narration(COPY.prologue.lines),
      h('figure', { class: 'village panel' },
        grid.element,
        h('figcaption', { class: 'village__controls' }, h('div', { class: 'actions' }, toggles)),
      ),
      h('div', { class: 'facts' }, ['who-1in6', 'kr-registered', 'registered-vs-who'].map((id) => factCard(FACTS[id]))),
      h('div', { class: 'actions' }, button(COPY.prologue.start, () => ctx.go('chapter', { chapterId: 'sight', step: 'intro' }))),
    ),
  );
}
