// Steps every chapter shares: meet, redesign, who-else-benefited, reveal.
import { h } from '../../engine/dom.js';
import { FACTS } from '../../content/facts.js';
import { toggleCard, evaluate, helpedPeople } from '../../logic/solutions.js';
import { button, narration, factCard, personaCard } from '../../ui/widgets.js';

const QUALITY = {
  good: { label: '문턱이 낮아져요', cls: 'good' },
  partial: { label: '절반의 해결', cls: 'partial' },
  bad: { label: '문턱은 그대로예요', cls: 'bad' },
};

/** The persona speaking in their own voice, with their face. */
export function voice(api, lines) {
  return narration(lines, { label: `${api.chapter.persona.name} 씨의 말`, avatar: api.art?.(api.chapter.persona.portrait) });
}

export function renderIntro(ctx, api) {
  const { chapter } = api;
  const personaSection = h('div', { class: 'stack-lg intro__persona', hidden: true },
    personaCard(chapter, api.persona, { art: api.art?.(chapter.persona.portrait, { label: `${chapter.persona.name} 일러스트` }) }),
    voice(api, chapter.intro.lines),
    h('div', { class: 'actions' }, button('하루 시작하기', () => api.next())),
  );
  const answerNote = h('p', { class: 'small muted', 'aria-live': 'polite' });
  const choose = (answer) => {
    api.setOx(answer);
    yes.setAttribute('aria-pressed', String(answer === true));
    no.setAttribute('aria-pressed', String(answer === false));
    answerNote.textContent = '답은 이 하루가 끝날 때 알려 드릴게요.';
    const wasHidden = personaSection.hidden;
    personaSection.hidden = false;
    if (wasHidden) personaSection.querySelector('h3')?.scrollIntoView({ block: 'nearest' });
  };
  const yes = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false', on: { click: () => choose(true) } }, '맞다');
  const no = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false', on: { click: () => choose(false) } }, '아니다');

  ctx.root.append(
    h('h2', { class: 'display chapter__title', text: chapter.title }),
    h('div', { class: 'panel stack ox', role: 'group', 'aria-labelledby': `ox-${chapter.id}` },
      h('h3', { id: `ox-${chapter.id}`, class: 'h3', text: '먼저, 하나만 맞혀 볼까요?' }),
      h('p', { class: 'ox__statement', text: `“${chapter.ox.statement}”` }),
      h('div', { class: 'actions' }, yes, no),
      answerNote,
    ),
    personaSection,
  );
}

export function renderDesign(ctx, api) {
  const { chapter } = api;
  const budget = chapter.budget;
  const counter = h('p', { class: 'design__counter', 'aria-live': 'polite' });
  const hint = h('p', { class: 'small muted design__hint', 'aria-live': 'polite' });
  const confirm = button('이대로 바꾸기', () => {
    if (api.selected.length !== budget) {
      hint.textContent = `카드를 ${budget}장 골라 주세요.`;
      return;
    }
    api.setResult(evaluate(chapter, api.persona.variantId, api.selected));
    ctx.sfx?.play('success');
    api.next();
  });
  const items = chapter.cards.map((card) => {
    const quality = QUALITY[card.quality];
    const fact = card.factId ? FACTS[card.factId] : null;
    const feedback = h('div', { class: `card-feedback card-feedback--${quality.cls}`, hidden: true },
      h('p', { class: 'card-feedback__badge', text: quality.label }),
      h('p', { text: card.feedback }),
      fact ? h('p', { class: 'card-feedback__source' }, `${fact.short} (출처: ${fact.source}, ${fact.year}${fact.basis ? ` · ${fact.basis}` : ''})`) : null,
    );
    const btn = h('button', { class: 'card-choice', type: 'button', 'aria-pressed': 'false' },
      h('span', { class: 'card-choice__title', text: card.title }),
      h('span', { class: 'card-choice__desc', text: card.description }),
    );
    btn.addEventListener('click', () => {
      const before = api.selected;
      const after = toggleCard(before, card.id, budget);
      if (after === before) {
        hint.textContent = `${budget}장을 모두 골랐어요. 바꾸려면 고른 카드를 한 번 더 눌러 빼 주세요.`;
        return;
      }
      api.setSelected(after);
      ctx.sfx?.play('tap');
      hint.textContent = '';
      if (after.includes(card.id)) ctx.announce(`${card.title}: ${quality.label}. ${card.feedback}`);
      sync();
    });
    return { card, btn, feedback, li: h('li', { class: 'design__item' }, btn, feedback) };
  });
  function sync() {
    const full = api.selected.length >= budget;
    for (const { card, btn, feedback } of items) {
      const on = api.selected.includes(card.id);
      btn.setAttribute('aria-pressed', String(on));
      feedback.hidden = !on;
      if (full && !on) btn.setAttribute('aria-disabled', 'true');
      else btn.removeAttribute('aria-disabled');
    }
    counter.textContent = `${api.selected.length}/${budget}장 선택`;
    if (api.selected.length === budget) confirm.removeAttribute('aria-disabled');
    else confirm.setAttribute('aria-disabled', 'true');
  }
  ctx.root.append(
    h('h2', { class: 'h2', text: '설계자가 되어 바꾸기' }),
    h('p', { class: 'lead', text: `이제 당신이 이 공간을 고칠 수 있어요. 예산은 카드 ${budget}장이에요. ${api.chapter.persona.name} 씨가 혼자서도 해낼 수 있게 골라 보세요.` }),
    counter,
    h('ul', { class: 'design__grid', role: 'list' }, items.map((i) => i.li)),
    hint,
    h('div', { class: 'actions' }, confirm),
  );
  sync();
}

export function renderHelped(ctx, api) {
  const people = helpedPeople(api.chapter, api.selected, api.result?.features ?? []);
  ctx.root.append(
    h('h2', { class: 'h2', text: '함께 좋아진 사람들' }),
    people.length
      ? h('p', { class: 'lead', text: `${api.chapter.persona.name} 씨를 위해 바꾼 것이 이 사람들에게도 도움이 됐어요.` })
      : h('p', { class: 'lead', text: '이번에는 함께 좋아진 사람이 없었어요. 다른 카드를 골랐다면 어땠을까요?' }),
    people.length
      ? h('ul', { class: 'helped', role: 'list' }, people.map((p) => h('li', { class: 'helped__item panel' },
        api.art ? h('div', { class: 'helped__art' }, api.art(p.icon)) : null,
        h('div', {}, h('h3', { class: 'h3', text: p.name }), h('p', { text: p.text })),
      )))
      : null,
    h('div', { class: 'actions' }, button('알아두기로 넘어가기', () => api.next())),
  );
}

export function renderReveal(ctx, api) {
  const { chapter } = api;
  const choice = api.ox;
  const answerText = chapter.ox.answer ? '맞다' : '아니다';
  let verdict = '답을 고르지 않았어요.';
  if (choice === chapter.ox.answer) verdict = '맞혔어요!';
  else if (choice !== null && choice !== undefined) verdict = '많은 사람이 그렇게 생각해요. 그래서 이 하루를 준비했어요.';
  ctx.root.append(
    h('h2', { class: 'h2', text: '알아두기' }),
    h('div', { class: 'panel reveal__ox' },
      h('div', { class: `stamp stamp--${chapter.ox.answer ? 'o' : 'x'}`, 'aria-hidden': 'true', text: chapter.ox.answer ? 'O' : 'X' }),
      h('div', { class: 'stack' },
        h('p', { class: 'small muted', text: '처음 문제' }),
        h('p', { class: 'ox__statement', text: `“${chapter.ox.statement}”` }),
        h('p', { class: 'reveal__answer' }, h('strong', { text: `정답: ${answerText}` }), ` · ${verdict}`),
        h('p', { text: chapter.ox.explanation }),
      ),
    ),
    h('div', { class: 'facts' }, chapter.reveal.factIds.map((id) => factCard(FACTS[id]))),
    h('aside', { class: 'etiquette panel', 'aria-labelledby': `etiquette-${chapter.id}` },
      h('h3', { id: `etiquette-${chapter.id}`, class: 'h3', text: '이렇게 해 주세요' }),
      h('p', { text: chapter.reveal.etiquette }),
    ),
    h('div', { class: 'actions' }, button(api.isLast ? '마지막 이야기로' : '다음 하루로', () => api.next())),
  );
}

/** Replay for outcomes short of independent: say what was missing and offer another try. */
export function renderReplayFallback(ctx, api) {
  const { chapter } = api;
  const result = api.result ?? { outcome: 'blocked', features: [], missing: [] };
  const missingCards = result.missing
    .map((f) => chapter.featureLabels?.[f] ?? chapter.cards.find((c) => c.quality === 'good' && (c.features ?? []).includes(f))?.title)
    .filter(Boolean);
  ctx.root.append(h('div', { class: 'panel stack replay__fallback' },
    narration([chapter.outcomes[result.outcome]]),
    missingCards.length ? h('p', {}, h('strong', { text: '빠진 것: ' }), [...new Set(missingCards)].join(', ')) : null,
    h('div', { class: 'actions' },
      button('카드 다시 고르기', () => ctx.go('chapter', { chapterId: chapter.id, step: 'design' })),
      button('다음 장면으로', () => api.next(), { variant: 'secondary' })),
  ));
}

export const isIndependent = (api) => api.result?.outcome === 'independent';
