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

export function narration(lines, { label } = {}) {
  return h('blockquote', { class: 'narration', 'aria-label': label }, lines.map((line) => h('p', { text: line })));
}

export function factCard(fact) {
  return h('article', { class: 'fact' },
    h('p', { class: 'fact__short', text: fact.short }),
    h('p', { class: 'fact__source small muted' }, `출처: ${fact.source}, ${fact.year}`, fact.basis ? ` · ${fact.basis}` : ''),
    h('details', { class: 'fact__more' },
      h('summary', { text: '자세히 보기' }),
      h('p', { text: fact.text }),
      h('a', { href: fact.url, target: '_blank', rel: 'noopener noreferrer' }, '원문 보기', h('span', { class: 'sr-only', text: ' (새 창)' })),
    ),
  );
}

export function personaCard(chapter, persona, { art } = {}) {
  const p = chapter.persona;
  const fact = (term, value) => h('div', { class: 'persona__fact' }, h('dt', { text: term }), h('dd', { text: value }));
  return h('article', { class: 'persona panel', 'aria-labelledby': `persona-${chapter.id}` },
    art ? h('div', { class: 'persona__art' }, art) : null,
    h('div', { class: 'persona__body' },
      h('p', { class: 'eyebrow', text: '오늘 만날 사람' }),
      h('h3', { id: `persona-${chapter.id}`, class: 'persona__name' }, p.name, h('span', { class: 'persona__age', text: ` ${p.age}세` })),
      h('dl', { class: 'persona__facts' },
        fact('하는 일', p.job),
        fact('좋아하는 것', p.likes),
        fact('쓰는 도구', p.tools.join(', ')),
        fact(chapter.label, `${persona.variant.label}. ${persona.variant.description}`),
        fact('장애가 생긴 때', persona.onset.label),
      ),
      h('p', { class: 'small muted', text: COPY.disclaimer }),
    ),
  );
}
