// Title screen.
import { h } from '../engine/dom.js';

export function titleScene(ctx) {
  ctx.setTitle('');
  const start = h('button', { class: 'btn btn--primary', type: 'button', on: { click: () => ctx.go('title') } }, '시작하기');
  ctx.root.append(
    h('section', { class: 'scene title' },
      h('p', { class: 'eyebrow', text: '80억 명의 하루 중 하나' }),
      h('h1', { class: 'display', text: '다시, 같은 하루' }),
      h('p', { class: 'lead', text: '누군가의 하루를 함께 겪고, 그 하루를 막던 문턱을 직접 고쳐 보세요.' }),
      h('div', { class: 'actions' }, start),
    ),
  );
}
