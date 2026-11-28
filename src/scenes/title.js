// Title screen: who you'll meet, how a day works, one question about screen readers, start.
import { h } from '../engine/dom.js';
import { COPY } from '../content/copy.js';

const FLOW = [
  ['만나기', '누군가의 하루를 만나요'],
  ['겪기', '그 하루를 막는 문턱을 겪어요'],
  ['고치기', '설계자가 되어 바꿔요'],
  ['다시', '같은 하루를 다시 살아요'],
];

export function titleScene(ctx) {
  ctx.setTitle('');
  const { store } = ctx;

  const yes = h('button', { class: 'btn btn--small', type: 'button', 'aria-pressed': String(store.settings.screenReaderMode) }, '네, 쓰고 있어요');
  const no = h('button', { class: 'btn btn--small', type: 'button', 'aria-pressed': String(!store.settings.screenReaderMode) }, '아니요');
  const sync = () => {
    yes.setAttribute('aria-pressed', String(store.settings.screenReaderMode));
    no.setAttribute('aria-pressed', String(!store.settings.screenReaderMode));
  };
  yes.addEventListener('click', () => { store.setSetting('screenReaderMode', true); sync(); ctx.announce('스크린리더 모드를 켰어요. 게임 음성은 나오지 않아요.'); });
  no.addEventListener('click', () => { store.setSetting('screenReaderMode', false); sync(); ctx.announce('스크린리더 모드를 껐어요.'); });

  const start = h('button', { class: 'btn btn--primary btn--hero', type: 'button', on: { click: () => { ctx.sfx?.play('tap'); ctx.go('prologue'); } } }, '시작하기');

  ctx.root.append(
    h('section', { class: 'scene title' },
      ctx.art ? h('div', { class: 'title__hero' }, ctx.art('hero')) : null,
      h('div', { class: 'title__head' },
        h('p', { class: 'eyebrow', text: '장애 이해 게임' }),
        h('h1', { class: 'display title__name' }, h('span', { class: 'title__mark', text: '다시' }), ', 같은 하루'),
        h('p', { class: 'lead', text: COPY.subtitle }),
      ),
      h('div', { class: 'title__cta' }, start, h('p', { class: 'small muted', text: '약 15분 · 네 사람의 하루' })),
      h('ol', { class: 'flow', 'aria-label': '하루는 이렇게 흘러가요' },
        FLOW.map(([name, desc]) => h('li', { class: 'flow__step' }, h('span', { class: 'flow__name', text: name }), h('span', { class: 'flow__desc', text: desc })))),
      h('div', { class: 'sr-ask', role: 'group', 'aria-labelledby': 'sr-question' },
        h('div', { class: 'sr-ask__text' },
          h('h2', { id: 'sr-question', class: 'sr-ask__q', text: '스크린리더를 쓰고 있나요?' }),
          h('p', { class: 'small muted', text: '쓰고 있다면 게임 음성이 겹치지 않게 맞춰 드릴게요. 설정에서 언제든 바꿀 수 있어요.' })),
        h('div', { class: 'actions' }, yes, no),
      ),
    ),
  );
}
