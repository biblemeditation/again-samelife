// Chapter 4 — developmental: a precise routine, a notice nobody can read, and the notice you rewrote.
import { h } from '../../engine/dom.js';
import { timerMs } from '../../engine/a11y.js';
import { evaluate } from '../../logic/solutions.js';
import { scoreRewrite, rewriteFeatures } from '../../logic/notice.js';
import { button, narration } from '../../ui/widgets.js';
import { renderReplayFallback, isIndependent } from './shared.js';

// ── Skill: cafe orders ──────────────────────────────────────
function skill(ctx, api) {
  const copy = api.chapter.scenes.skill;
  let index = 0;
  const ticket = h('p', { class: 'orders__ticket' });
  const cups = h('div', { class: 'actions orders__cups' });
  const hint = h('p', { class: 'orders__hint small', 'aria-live': 'polite' });
  const counter = h('p', { class: 'small muted', 'aria-live': 'polite' });
  const finish = h('div', { class: 'stack', hidden: true }, narration([copy.done], { label: '다온 씨' }), h('div', { class: 'actions' }, button('다음 장면으로', () => api.next())));

  function show() {
    const order = copy.orders[index];
    counter.textContent = `주문 ${index + 1}/${copy.orders.length}`;
    ticket.textContent = order.ticket;
    cups.replaceChildren(...order.options.map((label, i) => button(label, () => pick(i), { variant: 'secondary' })));
  }
  function pick(i) {
    if (i !== copy.orders[index].answer) { hint.textContent = copy.wrong; ctx.sfx?.play('buzz'); return; }
    ctx.sfx?.play('success');
    hint.textContent = '';
    index += 1;
    if (index < copy.orders.length) { show(); cups.querySelector('button').focus(); return; }
    ticket.textContent = '모든 주문 완료!';
    cups.replaceChildren();
    counter.textContent = '';
    finish.hidden = false;
    finish.querySelector('button').focus();
  }
  ctx.root.append(
    h('h2', { class: 'h2', text: copy.heading }),
    h('p', { class: 'lead', text: copy.intro }),
    h('div', { class: 'orders-layout' },
      h('aside', { class: 'routine panel', 'aria-label': '다온 씨의 아침 순서' },
        h('p', { class: 'routine__title', text: '다온 씨의 아침 순서' }),
        h('ol', { class: 'routine__list' }, copy.routine.map((r) => h('li', { text: r })))),
      h('div', { class: 'orders panel stack' }, counter, h('p', { class: 'small muted', text: '주문표' }), ticket, cups, hint),
    ),
    finish,
  );
  show();
}

// ── Barrier: the dense notice ───────────────────────────────
function barrier(ctx, api) {
  const { chapter } = api;
  const copy = chapter.scenes.barrier;
  const limit = timerMs(20000, ctx.store.settings);
  let timer = null;
  let tick = null;
  let ended = false;
  const timerText = h('p', { class: 'notice__timer', 'aria-hidden': 'true' });
  const overload = h('div', { class: 'overload', 'aria-hidden': 'true' },
    copy.noise.map((n, i) => h('span', { class: `overload__item overload__item--${i}`, text: n })));
  const reduceBtn = h('button', { class: 'btn btn--small btn--ghost', type: 'button', 'aria-pressed': 'false' }, copy.reduce);
  reduceBtn.addEventListener('click', () => {
    const on = !overload.classList.contains('is-reduced');
    overload.classList.toggle('is-reduced', on);
    reduceBtn.setAttribute('aria-pressed', String(on));
  });
  const station = h('div', { class: 'station' },
    h('div', { class: 'notice-board is-dense' }, h('p', { class: 'notice-board__title', text: '안내 말씀' }), h('p', { text: chapter.rewrite.original })),
    overload);
  const stage = h('div', { class: 'stack-lg' },
    h('p', { text: copy.setup }),
    h('div', { class: 'actions' }, reduceBtn),
    timerText,
    station,
    h('div', { class: 'panel stack', role: 'group', 'aria-labelledby': 'develop-question' },
      h('h3', { id: 'develop-question', class: 'h3', text: copy.question }),
      h('div', { class: 'actions' }, copy.choices.map((c) => button(c.text, () => end(c.result), { variant: 'secondary' })))),
  );
  const seconds = Math.round(limit / 1000);
  const intro = h('div', { class: 'panel stack' },
    h('p', { text: Number.isFinite(limit) ? `이 장면에는 ${seconds}초 제한 시간이 있어요. 설정에서 늘리거나 끌 수 있어요.` : '이 장면의 제한 시간은 꺼져 있어요.' }),
    h('div', { class: 'actions' }, button('안내문 앞에 서기', start)));
  stage.hidden = true;
  ctx.root.append(h('h2', { class: 'h2', text: copy.heading }), intro, stage);

  function start() {
    intro.remove();
    stage.hidden = false;
    reduceBtn.focus();
    if (!Number.isFinite(limit)) return;
    const endsAt = Date.now() + limit;
    const draw = () => { timerText.textContent = `남은 시간 ${Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))}초`; };
    draw();
    ctx.announce(`${seconds}초 안에 골라 주세요.`);
    tick = setInterval(draw, 1000);
    timer = setTimeout(() => end(copy.timeout), limit);
  }

  function end(text) {
    if (ended) return;
    ended = true;
    clearTimeout(timer);
    clearInterval(tick);
    stage.replaceChildren(h('div', { class: 'barrier__end stack-lg' },
      h('p', { class: 'lead', tabindex: '-1', text }),
      narration([copy.reflection], { label: '다온 씨의 말' }),
      h('div', { class: 'actions' }, button('다음 장면으로', () => api.next())),
    ));
    stage.querySelector('.lead').focus();
  }
  return () => { clearTimeout(timer); clearInterval(tick); };
}

// ── Design: rewrite the notice, then one more change ────────
function design(ctx, api) {
  const { chapter } = api;
  const copy = chapter.scenes.design;
  const items = chapter.rewrite.items;
  const picks = [];
  let index = 0;
  const draft = h('ol', { class: 'draft' });
  const area = h('div', { class: 'rewrite panel stack' });
  const cardsArea = h('div', { class: 'stack', hidden: true });

  function showItem() {
    const item = items[index];
    const feedback = h('div', { class: 'rewrite__feedback', 'aria-live': 'polite' });
    const optionButtons = item.options.map((o, i) => h('button', {
      class: 'rewrite__option', type: 'button',
      on: { click: () => choose(i, optionButtons, feedback) },
    }, o.text));
    area.replaceChildren(
      h('p', { class: 'small muted', text: `문장 ${index + 1}/${items.length} · ${item.idea}` }),
      h('div', { class: 'rewrite__options' }, optionButtons),
      feedback,
    );
  }
  function choose(i, optionButtons, feedback) {
    if (picks[index] !== undefined) return;
    picks[index] = i;
    const item = items[index];
    const chosen = item.options[i];
    optionButtons.forEach((b, j) => {
      b.setAttribute('aria-disabled', 'true');
      if (item.options[j].easiest) b.classList.add('is-easiest');
      if (j === i) b.classList.add('is-chosen');
    });
    ctx.sfx?.play(chosen.easiest ? 'success' : 'buzz');
    draft.append(h('li', { text: chosen.text }));
    const last = index === items.length - 1;
    const nextBtn = h('button', { class: 'btn btn--primary rewrite__next', type: 'button', on: { click: advance } }, last ? '마지막으로 하나 더' : copy.next);
    feedback.replaceChildren(
      h('p', {}, chosen.easiest ? copy.correct : `${copy.wrongPrefix} ${chosen.principle}`),
      chosen.easiest ? null : h('p', { class: 'small muted', text: `쉬운 문장: ${item.options.find((o) => o.easiest).text}` }),
      nextBtn,
    );
    nextBtn.focus();
  }
  function advance() {
    index += 1;
    if (index < items.length) { showItem(); area.querySelector('button').focus(); return; }
    area.replaceChildren(h('p', { class: 'small muted', text: '안내문 고쳐 쓰기 완료' }));
    showCards();
  }
  function showCards() {
    let selected = null;
    const confirm = button('이대로 바꾸기', () => {
      if (!selected) { hint.textContent = '하나를 골라 주세요.'; return; }
      const score = scoreRewrite(items, picks);
      api.scratch.picks = [...picks];
      api.setSelected([selected]);
      api.setResult(evaluate(chapter, api.persona.variantId, [selected], rewriteFeatures(score)));
      api.next();
    });
    confirm.setAttribute('aria-disabled', 'true');
    const hint = h('p', { class: 'small muted', 'aria-live': 'polite' });
    const buttons = chapter.cards.map((card) => {
      const fb = h('p', { class: 'card-feedback small', hidden: true, text: card.feedback });
      const b = h('button', { class: 'card-choice', type: 'button', 'aria-pressed': 'false' },
        h('span', { class: 'card-choice__title', text: card.title }),
        h('span', { class: 'card-choice__desc', text: card.description }));
      b.addEventListener('click', () => {
        selected = card.id;
        buttons.forEach(({ btn, feedback }, k) => {
          const on = chapter.cards[k].id === selected;
          btn.setAttribute('aria-pressed', String(on));
          feedback.hidden = !on;
        });
        confirm.removeAttribute('aria-disabled');
        hint.textContent = '';
      });
      return { btn: b, feedback: fb, li: h('li', { class: 'design__item' }, b, fb) };
    });
    cardsArea.replaceChildren(
      h('h3', { class: 'h3', text: copy.cardsHeading }),
      h('p', { text: copy.cardsIntro }),
      h('ul', { class: 'design__grid', role: 'list' }, buttons.map((x) => x.li)),
      hint,
      h('div', { class: 'actions' }, confirm),
    );
    cardsArea.hidden = false;
    cardsArea.querySelector('h3').setAttribute('tabindex', '-1');
    cardsArea.querySelector('h3').focus();
  }

  ctx.root.append(
    h('h2', { class: 'h2', text: copy.heading }),
    h('p', { class: 'lead', text: copy.intro }),
    h('details', { class: 'panel' }, h('summary', { text: '원래 안내문 보기' }), h('p', { class: 'small', text: chapter.rewrite.original })),
    area,
    h('div', { class: 'panel stack' }, h('p', { class: 'small muted', text: '고쳐 쓴 안내문' }), draft),
    cardsArea,
  );
  showItem();
}

// ── Replay: the notice you rewrote ──────────────────────────
function replay(ctx, api) {
  const { chapter } = api;
  const copy = chapter.scenes.replay;
  ctx.root.append(h('h2', { class: 'h2', text: copy.heading }), h('p', { class: 'lead', text: copy.intro }));
  if (!isIndependent(api)) { renderReplayFallback(ctx, api); return; }
  const features = api.result.features;
  const picks = api.scratch.picks ?? chapter.rewrite.items.map((it) => it.options.findIndex((o) => o.easiest));
  const lines = chapter.rewrite.items.map((it, i) => it.options[picks[i]]?.text ?? it.options.find((o) => o.easiest).text);
  const hint = h('p', { class: 'replay__hint small', 'aria-live': 'polite' });
  const success = h('div', { class: 'replay__success panel stack', hidden: true });
  const question = h('div', { class: 'panel stack', role: 'group', 'aria-labelledby': 'develop-replay-q' },
    h('h3', { id: 'develop-replay-q', class: 'h3', text: copy.question }),
    h('div', { class: 'actions' }, chapter.scenes.barrier.choices.map((c) => button(c.text, () => {
      if (!c.ok) { hint.textContent = copy.hint; ctx.sfx?.play('buzz'); return; }
      question.remove();
      ctx.sfx?.play('success');
      success.replaceChildren(narration([chapter.outcomes.independent]), h('div', { class: 'actions' }, button('다음 장면으로', () => api.next())));
      success.hidden = false;
      success.querySelector('button').focus();
    }, { variant: 'secondary' }))),
    hint);
  ctx.root.append(
    features.includes('quiet') ? h('p', { class: 'notice', text: copy.quiet }) : null,
    h('div', { class: 'notice-board is-easy' },
      h('p', { class: 'notice-board__title', text: '오늘 시청역 안내' }),
      h('ol', { class: 'notice-board__lines' }, lines.map((l) => h('li', { text: l })))),
    features.includes('pictogram') ? h('ul', { class: 'pictos', 'aria-label': '그림 안내' }, chapter.rewrite.pictograms.map((p) => h('li', { text: p }))) : null,
    question,
    success,
  );
}

export default { skill, barrier, design, replay };
