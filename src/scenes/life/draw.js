// "누구의 삶일까요?" — draw the person by real registration shares, then show the birth card and one O/X.
import { h } from '../../engine/dom.js';
import { isReducedMotion } from '../../engine/a11y.js';
import { COPY } from '../../content/copy.js';
import { FACTS } from '../../content/facts.js';
import { REGISTRY } from '../../content/registry.js';
import { PROTAGONISTS, protagonistById } from '../../content/life/protagonists.js';
import { startRun } from '../../run.js';
import { button, factCard } from '../../ui/widgets.js';
import { societyMeters, whyDetails } from './society-view.js';

const C = COPY.draw;

function birthCard(ctx, run, person) {
  const variant = person.variants.find((v) => v.id === run.profile.variantId) ?? person.variants[0];
  const onset = person.onsets.find((o) => o.key === run.profile.onsetKey);
  const fact = (term, value) => h('div', { class: 'persona__fact' }, h('dt', { text: term }), h('dd', { text: value }));
  return h('article', { class: 'persona idcard birth', 'aria-labelledby': 'birth-name' },
    h('div', { class: 'idcard__top' },
      h('span', { class: 'idcard__label', text: C.cardLabel }),
      h('span', { class: 'idcard__type', text: person.label })),
    h('div', { class: 'idcard__body' },
      ctx.art ? h('div', { class: 'persona__art' }, ctx.art(`${person.portrait}-child`, { label: `어린 ${person.name} 일러스트` })) : null,
      h('div', { class: 'persona__body' },
        h('h3', { id: 'birth-name', class: 'persona__name', tabindex: '-1', text: person.name }),
        h('p', { class: 'idcard__job', text: '0세 · 이제 막 태어났어요' }))),
    h('dl', { class: 'persona__facts' },
      fact(C.typeTerm, `${person.label} · ${variant.label}. ${variant.description}`),
      fact(C.onsetTerm, onset?.label ?? '')),
    h('div', { class: 'birth__society stack' },
      h('p', { class: 'birth__society-title', text: C.societyTitle }),
      societyMeters(run.life.society).element,
      whyDetails()),
    h('p', { class: 'idcard__note small muted', text: COPY.disclaimer }),
  );
}

function oxPanel(run, person) {
  const buttons = [['o', C.oxYes], ['x', C.oxNo]].map(([answer, label]) => h('button', {
    class: 'btn btn--secondary ox__btn', type: 'button', 'data-answer': answer, 'aria-pressed': 'false',
    on: {
      click: () => {
        run.ox = answer === 'o';
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.answer === answer)));
      },
    },
  }, label));
  return h('div', { class: 'panel stack ox', role: 'group', 'aria-labelledby': 'ox-q' },
    h('p', { class: 'eyebrow', text: C.oxEyebrow }),
    h('h3', { id: 'ox-q', class: 'h3', text: person.ox.statement }),
    h('p', { class: 'small muted', text: C.oxHint }),
    h('div', { class: 'actions' }, buttons));
}

export function drawScene(ctx) {
  const { who, onset, exclude } = ctx.params;
  ctx.setTitle(C.heading);
  const ids = PROTAGONISTS.map((p) => p.id);
  const max = Math.max(...REGISTRY.types.map((t) => t.percent));
  const list = h('ol', { class: 'registry', role: 'list', 'aria-label': `${REGISTRY.year}년 등록장애인 유형별 비율` },
    REGISTRY.types.map((t) => {
      const playable = t.chapter && ids.includes(t.chapter);
      return h('li', { class: `registry__item${playable ? ' is-playable' : ''}` },
        h('span', { class: 'registry__label' }, t.label, playable ? h('span', { class: 'registry__tag', text: C.tag }) : null),
        h('span', { class: 'registry__bar', 'aria-hidden': 'true' }, h('span', { class: 'registry__fill', style: `width:${(t.percent / max) * 100}%` })),
        h('span', { class: 'registry__value', text: `${t.percent.toFixed(1)}%` }));
    }));
  const slot = h('p', { class: 'lottery__slot', 'aria-hidden': 'true' });
  const result = h('div', { class: 'draw__result stack-lg', hidden: true });
  let timer = null;
  let settle = null;

  const drawBtn = button(C.draw, () => {
    if (drawBtn.getAttribute('aria-disabled') === 'true') return;
    drawBtn.setAttribute('aria-disabled', 'true');
    const run = startRun(ctx.store.progress.seed, { who, onset, exclude });
    ctx.store.advanceSeed(); // the next visit meets someone else (?seed= in the address still fixes the draw)
    const person = protagonistById(run.profile.typeId);
    const show = () => {
      if (!result.isConnected) return;
      slot.textContent = '';
      result.className = `draw__result stack-lg chapter--${person.id}`;
      result.replaceChildren(birthCard(ctx, run, person), oxPanel(run, person),
        h('div', { class: 'actions' }, button(C.begin, () => ctx.go('teaser'))));
      result.hidden = false;
      ctx.sfx?.play('chime');
      const onsetLabel = person.onsets.find((o) => o.key === run.profile.onsetKey)?.label ?? '';
      ctx.announce(`${person.name} 씨의 삶이에요. ${person.label}. ${onsetLabel}`);
      result.querySelector('#birth-name').focus();
    };
    if (isReducedMotion(ctx.store.settings)) { show(); return; }
    const labels = PROTAGONISTS.map((p) => p.label);
    let i = 0;
    timer = setInterval(() => { slot.textContent = labels[i++ % labels.length]; ctx.sfx?.play('step'); }, 110);
    settle = setTimeout(() => { clearInterval(timer); timer = null; settle = null; show(); }, 1000);
  });

  ctx.root.append(h('section', { class: 'scene scene--draw' },
    h('p', { class: 'eyebrow', text: C.eyebrow }),
    h('h2', { class: 'h2', text: C.heading }),
    h('p', { class: 'lead', text: C.note }),
    exclude && protagonistById(exclude) ? h('p', { class: 'draw__note', text: C.exclude(protagonistById(exclude).label) }) : null,
    // The draw comes first, on the first screen of a phone; the 15 types and the fact are there to open (spec Phase 5.1).
    h('div', { class: 'actions' }, drawBtn, slot),
    result,
    h('details', { class: 'panel stack draw__types' },
      h('summary', { class: 'h3', text: C.typesSummary(REGISTRY.year) }),
      list,
      h('p', { class: 'small muted', text: `출처: ${REGISTRY.source}` }),
      h('p', { class: 'small', text: C.otherTypesNote })),
    FACTS['kr-acquired'] ? factCard(FACTS['kr-acquired']) : null));
  return () => {
    if (timer) clearInterval(timer);
    if (settle) clearTimeout(settle);
  };
}
