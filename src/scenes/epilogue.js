// Ending: the world that changed, a pledge, and where to learn more.
import { h } from '../engine/dom.js';
import { randomSeed } from '../engine/rng.js';
import { COPY } from '../content/copy.js';
import { FACTS } from '../content/facts.js';
import { CHAPTERS, chapterById } from '../content/chapters/index.js';
import { epilogueModel } from '../logic/epilogue.js';
import { pledgeSection, closingLines } from '../ui/pledge.js';
import { button, factCard } from '../ui/widgets.js';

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
      pledgeSection(ctx, { changes: model.changes, helpedCount: model.helpedCount }),
      h('p', { class: 'narration', text: COPY.epilogue.limits }),
      h('div', { class: 'stack' },
        h('h3', { class: 'h3', text: '더 알아보기' }),
        h('ul', { class: 'reading' }, COPY.reading.map((r) => h('li', {}, h('strong', { text: r.title }), ` — ${r.author}, ${r.year}. `, h('span', { class: 'muted', text: r.note })))),
      ),
      campaign.name ? h('p', { class: 'small' }, campaign.url ? h('a', { href: campaign.url, target: '_blank', rel: 'noopener noreferrer' }, campaign.name) : campaign.name) : null,
      h('div', { class: 'actions' }, button(COPY.epilogue.again, () => { store.resetProgress(randomSeed()); ctx.go('title'); }, { variant: 'secondary' })),
    ),
  );
}
