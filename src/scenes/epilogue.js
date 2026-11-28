// Ending: the world that changed, a pledge, and where to learn more.
import { h } from '../engine/dom.js';
import { randomSeed } from '../engine/rng.js';
import { COPY } from '../content/copy.js';
import { FACTS } from '../content/facts.js';
import { CHAPTERS, chapterById } from '../content/chapters/index.js';
import { epilogueModel } from '../logic/epilogue.js';
import { drawShareCard, shareCardAlt, shareText } from '../ui/share-card.js';
import { button, factCard } from '../ui/widgets.js';

/** Splits the closing line after its first sentence, keeping the space (no regex lookbehind: older iOS). */
function closingLines(text) {
  const cut = text.indexOf('. ');
  return cut === -1 ? [text] : [text.slice(0, cut + 2), text.slice(cut + 2)];
}

export function epilogueScene(ctx) {
  ctx.setTitle('엔딩');
  const { store, config } = ctx;
  const model = epilogueModel(store.progress, CHAPTERS);
  const artFor = ctx.art;

  const people = h('ul', { class: 'epilogue__people', role: 'list' },
    model.people.map((p) => h('li', { class: `epilogue__person chapter--${p.chapterId}` },
      artFor ? h('div', { class: 'epilogue__art' }, artFor(chapterById(p.chapterId).persona.portrait)) : null,
      h('span', { class: 'epilogue__name', text: p.name }),
      h('span', { class: 'small muted', text: p.label }),
    )));

  const share = h('div', { class: 'share stack', 'aria-live': 'polite' });
  function renderShare(pledgeId) {
    const pledge = COPY.pledges.find((p) => p.id === pledgeId);
    if (!pledge) { share.replaceChildren(h('p', { class: 'small muted', text: '다짐을 고르면 카드가 만들어져요.' })); return; }
    const canvas = document.createElement('canvas');
    const data = { pledgeText: pledge.text, changes: model.changes, helpedCount: model.helpedCount, campaign: config?.campaign };
    drawShareCard(canvas, data);
    const url = canvas.toDataURL('image/png');
    const text = shareText(data);
    const copied = h('span', { class: 'small muted', 'aria-live': 'polite' });
    const copyBtn = button('문구 복사', async () => {
      try {
        await navigator.clipboard.writeText(text);
        copied.textContent = '복사했어요.';
      } catch {
        copied.textContent = '복사가 막혀 있어요. 아래 문구를 길게 눌러 복사해 주세요.';
        textBox.hidden = false;
      }
    }, { variant: 'secondary' });
    const textBox = h('p', { class: 'share__text', hidden: true, text });
    const actions = [copyBtn];
    if (config?.target !== 'artifact') {
      actions.unshift(h('a', { class: 'btn btn--primary', href: url, download: 'same-day-pledge.png' }, '이미지 저장'));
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
      h('span', { text: p.text }),
    )));

  const campaign = config?.campaign ?? {};
  ctx.root.append(
    h('section', { class: 'scene scene--epilogue' },
      h('p', { class: 'eyebrow', text: model.completedCount ? `${model.completedCount}명의 하루를 함께 살았어요` : '엔딩' }),
      model.completedCount ? people : null,
      h('h2', { class: 'display epilogue__closing' }, closingLines(COPY.epilogue.closing).map((line) => h('span', { class: 'line', text: line }))),
      h('div', { class: 'panel stack' },
        h('h3', { class: 'h3', text: '내가 바꾼 세상' }),
        model.changes.length
          ? h('ul', { class: 'epilogue__changes' }, model.changes.map((c) => h('li', { text: c })))
          : h('p', { class: 'muted', text: '아직 바꾼 문턱이 없어요. 다시 해 보면 다른 하루를 만날 수 있어요.' }),
        h('p', { class: 'epilogue__count' }, '함께 좋아진 사람 ', h('strong', { text: `${model.helpedCount}명` })),
      ),
      h('p', { class: 'lead', text: COPY.epilogue.diversity }),
      h('div', { class: 'facts' }, ['who-1in6', 'kr-acquired'].map((id) => factCard(FACTS[id]))),
      h('div', { class: 'panel stack-lg' }, pledges,
        h('div', { class: 'stack' }, h('h3', { class: 'h3', text: COPY.epilogue.shareHeading }), share)),
      h('p', { class: 'narration', text: COPY.epilogue.limits }),
      h('div', { class: 'stack' },
        h('h3', { class: 'h3', text: '더 알아보기' }),
        h('ul', { class: 'reading' }, COPY.reading.map((r) => h('li', {}, h('strong', { text: r.title }), ` — ${r.author}, ${r.year}. `, h('span', { class: 'muted', text: r.note })))),
      ),
      campaign.name ? h('p', { class: 'small' }, campaign.url ? h('a', { href: campaign.url, target: '_blank', rel: 'noopener noreferrer' }, campaign.name) : campaign.name) : null,
      h('div', { class: 'actions' }, button(COPY.epilogue.again, () => { store.resetProgress(randomSeed()); ctx.go('title'); }, { variant: 'secondary' })),
    ),
  );
  renderShare(store.progress.pledge);
}
