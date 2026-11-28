// Small UI pieces shared by scenes.
import { h } from '../engine/dom.js';
import { COPY } from '../content/copy.js';

export function button(label, onClick, { variant = 'primary', id } = {}) {
  return h('button', { class: `btn btn--${variant}`, type: 'button', id, on: { click: onClick } }, label);
}

export function skipButton(onSkip) {
  return h('div', { class: 'skipbar' },
    h('button', { class: 'btn btn--ghost btn--small', type: 'button', on: { click: onSkip } }, '이 장면 건너뛰기'));
}

/** A person's own words. With an avatar it renders as a speech bubble; without, as a story card. */
export function narration(lines, { label, avatar } = {}) {
  const quote = h('blockquote', { class: 'narration', 'aria-label': label }, lines.map((line) => h('p', { text: line })));
  if (!avatar) return quote;
  return h('figure', { class: 'speech' }, h('div', { class: 'speech__avatar' }, avatar), quote);
}

const FIGURE = /(\d[\d,.]*\s?(?:%|억|만|명|번)?)/;

/** A sourced fact. The first figure in the sentence is shown large (hidden from screen readers: the sentence says it). */
export function factCard(fact) {
  const m = fact.short.match(FIGURE);
  return h('article', { class: `fact${m ? ' fact--figure' : ''}` },
    m ? h('p', { class: 'fact__figure', 'aria-hidden': 'true', text: m[1].trim() }) : null,
    h('div', { class: 'fact__body' },
      h('p', { class: 'fact__short', text: fact.short }),
      h('p', { class: 'fact__source small muted' }, `출처: ${fact.source}, ${fact.year}`, fact.basis ? ` · ${fact.basis}` : ''),
      h('details', { class: 'fact__more' },
        h('summary', { text: '자세히 보기' }),
        h('p', { text: fact.text }),
        h('a', { href: fact.url, target: '_blank', rel: 'noopener noreferrer' }, '원문 보기', h('span', { class: 'sr-only', text: ' (새 창)' })),
      ),
    ),
  );
}

/** "오늘 만날 사람" as an ID card. */
export function personaCard(chapter, persona, { art } = {}) {
  const p = chapter.persona;
  const fact = (term, value) => h('div', { class: 'persona__fact' }, h('dt', { text: term }), h('dd', { text: value }));
  return h('article', { class: 'persona idcard', 'aria-labelledby': `persona-${chapter.id}` },
    h('div', { class: 'idcard__top' },
      h('span', { class: 'idcard__label', text: '오늘 만날 사람' }),
      h('span', { class: 'idcard__type', text: chapter.label })),
    h('div', { class: 'idcard__body' },
      art ? h('div', { class: 'persona__art' }, art) : null,
      h('div', { class: 'persona__body' },
        h('h3', { id: `persona-${chapter.id}`, class: 'persona__name' }, p.name, h('span', { class: 'persona__age', text: ` ${p.age}세` })),
        h('p', { class: 'idcard__job', text: p.job }),
        h('ul', { class: 'chips', 'aria-label': '쓰는 도구' }, p.tools.map((t) => h('li', { class: 'chip', text: t }))),
      ),
    ),
    h('dl', { class: 'persona__facts' },
      fact('좋아하는 것', p.likes),
      fact(chapter.label, `${persona.variant.label}. ${persona.variant.description}`),
      fact('장애가 생긴 때', persona.onset.label),
    ),
    h('p', { class: 'idcard__note small muted', text: COPY.disclaimer }),
  );
}

/** A burst of tactile-paving dots for a success moment. Decorative; still under reduced motion. */
export function celebrate() {
  return h('div', { class: 'celebrate', 'aria-hidden': 'true' },
    Array.from({ length: 14 }, (_, i) => h('span', { class: 'celebrate__dot', style: `--i:${i}` })));
}
