// The two lives side by side, the closing line, and one pledge to take away.
import { h } from '../../engine/dom.js';
import { randomSeed } from '../../engine/rng.js';
import { COPY } from '../../content/copy.js';
import { FACTS } from '../../content/facts.js';
import { EVENTS } from '../../content/life/index.js';
import { ENDINGS } from '../../content/life/endings.js';
import { POLICIES } from '../../content/life/policies.js';
import { protagonistById } from '../../content/life/protagonists.js';
import { DOMAINS, DOMAIN_LABELS } from '../../life/society.js';
import { endingFor, closedDoors, openDoorCount } from '../../life/endings.js';
import { getRun, clearRun } from '../../run.js';
import { button, factCard } from '../../ui/widgets.js';
import { pledgeSection, closingLines } from '../../ui/pledge.js';
import { gaugeList, storyList } from './ending.js';

const C = COPY.final;

function lifeColumn(title, life) {
  const ending = endingFor(life, ENDINGS);
  return h('li', { class: 'final__life panel stack' },
    h('h3', { class: 'h3', text: title }),
    h('p', { class: 'final__ending', text: ending.name }),
    h('p', { class: 'small muted', text: ending.summary }),
    gaugeList(life.gauges),
    storyList(life),
    h('p', { class: 'final__doors' },
      h('strong', { text: `열린 문 ${openDoorCount(life, EVENTS)}개` }), ` · 닫혔던 문 ${closedDoors(life, EVENTS).length}개`));
}

export function finalScene(ctx) {
  const run = getRun();
  const [first, second] = run?.lives ?? [];
  if (!first || !second) { queueMicrotask(() => ctx.go('title')); return undefined; }
  const person = protagonistById(run.profile.typeId);
  ctx.store.addEnding(endingFor(second, ENDINGS).id);
  ctx.setTitle(C.eyebrow);
  const chosen = run.policies.map((id) => POLICIES.find((p) => p.id === id)).filter(Boolean);
  const helpedCount = new Set(chosen.flatMap((p) => p.helps)).size;
  const changes = chosen.map((p) => p.title);
  const raised = DOMAINS.filter((d) => second.society[d] !== first.society[d]);
  const campaign = ctx.config?.campaign ?? {};

  ctx.root.append(h('section', { class: `scene scene--final final chapter--${person.id}` },
    h('p', { class: 'eyebrow', text: `${C.eyebrow} · ${person.name}` }),
    h('h2', { class: 'h2', text: C.heading }),
    h('ul', { class: 'final__lives', role: 'list' }, lifeColumn(COPY.life.lifeName[1], first), lifeColumn(COPY.life.lifeName[2], second)),
    h('p', { class: 'lead', text: `${person.name} 씨는 ${C.same}` }),
    h('p', { class: 'display final__closing' }, closingLines(COPY.epilogue.closing).map((line) => h('span', { class: 'line', text: line }))),
    h('section', { class: 'panel stack', 'aria-labelledby': 'final-changed' },
      h('h3', { id: 'final-changed', class: 'h3', text: C.changed }),
      chosen.length
        ? h('ul', { class: 'final__changes' }, chosen.map((p) => h('li', { text: p.title })))
        : h('p', { class: 'muted', text: C.noChange }),
      raised.length ? h('p', { class: 'small' }, raised.map((d) => `${DOMAIN_LABELS[d]} ${first.society[d]} → ${second.society[d]}`).join(' · ')) : null,
      helpedCount ? h('p', { class: 'final__count' }, h('strong', { text: `${C.helped}: ` }), [...new Set(chosen.flatMap((p) => p.helps))].join(', ')) : null),
    h('p', { class: 'lead', text: COPY.epilogue.diversity }),
    h('div', { class: 'facts' }, ['who-1in6', 'kr-acquired'].map((id) => factCard(FACTS[id]))),
    pledgeSection(ctx, { changes, helpedCount }),
    h('p', { class: 'narration', text: COPY.epilogue.limits }),
    h('div', { class: 'stack' },
      h('h3', { class: 'h3', text: '더 알아보기' }),
      h('ul', { class: 'reading' }, COPY.reading.map((r) => h('li', {}, h('strong', { text: r.title }), ` — ${r.author}, ${r.year}. `, h('span', { class: 'muted', text: r.note }))))),
    campaign.name ? h('p', { class: 'small' }, campaign.url ? h('a', { href: campaign.url, target: '_blank', rel: 'noopener noreferrer' }, campaign.name) : campaign.name) : null,
    h('div', { class: 'actions' }, button(COPY.epilogue.again, () => { ctx.store.resetProgress(randomSeed()); clearRun(); ctx.go('title'); }, { variant: 'secondary' }))));
  return undefined;
}
