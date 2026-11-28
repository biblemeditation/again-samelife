// Settings dialog (native <dialog>). Every change applies immediately.
import { h } from '../engine/dom.js';

const RADIO_GROUPS = [
  { key: 'textSize', legend: '글자 크기', options: [['s', '작게'], ['m', '보통'], ['l', '크게']] },
  { key: 'theme', legend: '화면 색', options: [['auto', '기기 설정 따르기'], ['light', '밝게'], ['dark', '어둡게']] },
  { key: 'timers', legend: '시간 제한', options: [['normal', '보통'], ['extended', '길게 (3배)'], ['off', '끄기']] },
];

function radioGroup(store, { key, legend, options }) {
  const current = store.settings[key];
  return h('fieldset', {},
    h('legend', { text: legend }),
    h('div', { class: 'choice-row' },
      options.map(([value, label]) => h('label', { class: 'choice' },
        h('input', {
          type: 'radio', name: `set-${key}`, id: `set-${key}-${value}`, value,
          checked: current === value,
          on: { change: () => store.setSetting(key, value) },
        }),
        h('span', { text: label }),
      )),
    ),
  );
}

function checkbox(store, id, label, { get, set, hint }) {
  return h('label', { class: 'choice' },
    h('input', { type: 'checkbox', id, checked: get(store.settings), on: { change: (e) => set(e.target.checked) } }),
    h('span', {}, label, hint ? h('span', { class: 'small muted', text: ` ${hint}` }) : null),
  );
}

export function openSettings(services, opener = document.activeElement) {
  const { store, speech } = services;
  const dialog = document.getElementById('settings-dialog');
  const close = h('button', { class: 'btn btn--primary', type: 'button', on: { click: () => dialog.close() } }, '닫기');
  const speechHint = speech && !speech.available ? '(이 브라우저에는 한국어 음성이 없어서 자막으로 보여드려요)' : '';

  dialog.replaceChildren(
    h('div', { class: 'settings__inner' },
      h('h2', { id: 'settings-title', class: 'h2', text: '설정' }),
      h('p', { class: 'small muted', text: '바꾸는 즉시 적용돼요. 이 기기에만 저장돼요.' }),
      ...RADIO_GROUPS.map((g) => radioGroup(store, g)),
      h('fieldset', {},
        h('legend', { text: '보기와 듣기' }),
        checkbox(store, 'set-contrast', '고대비', { get: (s) => s.contrast === 'high', set: (v) => store.setSetting('contrast', v ? 'high' : 'normal') }),
        checkbox(store, 'set-motion', '움직임 줄이기', { get: (s) => s.reducedMotion === 'on', set: (v) => store.setSetting('reducedMotion', v ? 'on' : 'auto') }),
        checkbox(store, 'set-sound', '효과음', { get: (s) => s.sound, set: (v) => store.setSetting('sound', v) }),
        checkbox(store, 'set-speech', '음성으로 읽어주기', { get: (s) => s.speech, set: (v) => store.setSetting('speech', v), hint: speechHint }),
        checkbox(store, 'set-sr', '스크린리더를 쓰고 있어요', {
          get: (s) => s.screenReaderMode,
          set: (v) => store.setSetting('screenReaderMode', v),
          hint: '(게임 음성을 끄고, 화면 가리기 연출을 생략해요)',
        }),
      ),
      h('div', { class: 'actions' }, close),
    ),
  );

  dialog.addEventListener('close', () => opener?.focus?.(), { once: true });
  dialog.showModal();
  dialog.querySelector('input:checked, input')?.focus();
}
