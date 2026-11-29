// "오늘부터 하나만" — the pledge picker and the share card it makes.
import { h } from '../engine/dom.js';
import { COPY } from '../content/copy.js';
import { drawShareCard, shareCardAlt, shareText } from './share-card.js';
import { button } from './widgets.js';

/** data: { changes: string[], helpedCount: number }. Saves the pick to the store and redraws the card. */
export function pledgeSection(ctx, { changes, helpedCount }) {
  const { store, config } = ctx;
  const share = h('div', { class: 'share stack', 'aria-live': 'polite' });

  function renderShare(pledgeId) {
    const pledge = COPY.pledges.find((p) => p.id === pledgeId);
    if (!pledge) { share.replaceChildren(h('p', { class: 'small muted', text: '다짐을 고르면 카드가 만들어져요.' })); return; }
    const canvas = document.createElement('canvas');
    const data = { pledgeText: pledge.text, changes, helpedCount, campaign: config?.campaign };
    drawShareCard(canvas, data);
    const url = canvas.toDataURL('image/png');
    const text = shareText(data);
    const copied = h('span', { class: 'small muted', 'aria-live': 'polite' });
    const textBox = h('p', { class: 'share__text', hidden: true, text });
    const copyBtn = button('문구 복사', async () => {
      try {
        await navigator.clipboard.writeText(text);
        copied.textContent = '복사했어요.';
      } catch {
        copied.textContent = '복사가 막혀 있어요. 아래 문구를 길게 눌러 복사해 주세요.';
        textBox.hidden = false;
      }
    }, { variant: 'secondary' });
    const actions = [copyBtn];
    if (config?.target !== 'artifact') {
      actions.unshift(h('a', { class: 'btn btn--primary', href: url, download: 'same-life-pledge.png' }, '이미지 저장'));
    }
    share.replaceChildren(...[
      h('img', { class: 'share__image', src: url, alt: shareCardAlt(data), width: '540', height: '675' }),
      config?.target === 'artifact' ? h('p', { class: 'small muted', text: '이미지를 길게 누르거나 오른쪽 클릭해서 저장하세요.' }) : null,
      h('div', { class: 'actions' }, actions, copied),
      textBox,
    ].filter(Boolean));
  }

  const pledges = h('fieldset', { class: 'pledges' },
    h('legend', { class: 'h3', text: COPY.epilogue.pledgeHeading }),
    COPY.pledges.map((p) => h('label', { class: 'choice pledge' },
      h('input', {
        type: 'radio', name: 'pledge', id: `pledge-${p.id}`, value: p.id, checked: store.progress.pledge === p.id,
        on: { change: () => { store.setPledge(p.id); renderShare(p.id); } },
      }),
      h('span', { text: p.text }))));
  renderShare(store.progress.pledge);
  return h('div', { class: 'panel stack-lg' }, pledges,
    h('div', { class: 'stack' }, h('h3', { class: 'h3', text: COPY.epilogue.shareHeading }), share));
}

/** Splits a closing line after its first sentence, keeping the space (no regex lookbehind: older iOS). */
export function closingLines(text) {
  const cut = text.indexOf('. ');
  return cut === -1 ? [text] : [text.slice(0, cut + 2), text.slice(cut + 2)];
}
