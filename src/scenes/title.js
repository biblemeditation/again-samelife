// Title screen: name, promise, one question about screen readers, start.
import { h } from '../engine/dom.js';

export function titleScene(ctx) {
  ctx.setTitle('');
  const { store } = ctx;

  const yes = h('button', { class: 'btn', type: 'button', 'aria-pressed': String(store.settings.screenReaderMode) }, '네, 쓰고 있어요');
  const no = h('button', { class: 'btn', type: 'button', 'aria-pressed': String(!store.settings.screenReaderMode) }, '아니요');
  const sync = () => {
    yes.setAttribute('aria-pressed', String(store.settings.screenReaderMode));
    no.setAttribute('aria-pressed', String(!store.settings.screenReaderMode));
  };
  yes.addEventListener('click', () => { store.setSetting('screenReaderMode', true); sync(); ctx.announce('스크린리더 모드를 켰어요. 게임 음성은 나오지 않아요.'); });
  no.addEventListener('click', () => { store.setSetting('screenReaderMode', false); sync(); ctx.announce('스크린리더 모드를 껐어요.'); });

  const start = h('button', { class: 'btn btn--primary', type: 'button', on: { click: () => { ctx.sfx?.play('tap'); ctx.go('prologue'); } } }, '시작하기');

  ctx.root.append(
    h('section', { class: 'scene title' },
      ctx.art ? h('div', { class: 'title__hero' }, ctx.art('hero')) : null,
      h('p', { class: 'eyebrow', text: '80억 명의 하루 중 하나' }),
      h('h1', { class: 'display', text: '다시, 같은 하루' }),
      h('p', { class: 'lead', text: '누군가의 하루를 함께 겪고, 그 하루를 막던 문턱을 직접 고쳐 보세요. 15분 정도 걸려요.' }),
      h('div', { class: 'panel stack', role: 'group', 'aria-labelledby': 'sr-question' },
        h('h2', { id: 'sr-question', class: 'h3', text: '스크린리더를 쓰고 있나요?' }),
        h('p', { class: 'small muted', text: '쓰고 있다면 게임 음성이 겹치지 않게 맞춰 드릴게요. 설정에서 언제든 바꿀 수 있어요.' }),
        h('div', { class: 'actions' }, yes, no),
      ),
      h('div', { class: 'actions' }, start),
    ),
  );
}
