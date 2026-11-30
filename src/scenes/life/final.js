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
import { endingFor, closedDoors, openDoorCount, doorChanges, lifeChanged, summaryFor, recordFrom } from '../../life/endings.js';
import { ARCS_BY_ID } from '../../content/life/arcs.js';
import { getRun, clearRun } from '../../run.js';
import { button, factCard } from '../../ui/widgets.js';
import { pledgeSection, closingLines } from '../../ui/pledge.js';
import { gaugeList, storyList, recordBook } from './ending.js';

const C = COPY.final;

function lifeColumn(title, life) {
  const ending = endingFor(life, ENDINGS);
  return h('li', { class: 'final__life panel stack' },
    h('h3', { class: 'h3', text: title }),
    h('p', { class: 'final__ending', text: ending.name }),
    h('p', { class: 'small muted', text: summaryFor(ending, life) }),
    gaugeList(life.gauges),
    storyList(life),
    h('p', { class: 'final__doors' },
      h('strong', { text: `열린 문 ${openDoorCount(life, EVENTS)}개` }), ` · 닫혔던 문 ${closedDoors(life, EVENTS).length}개`));
}

/** What became of life 1's closed doors: how many opened (and which), what is still closed, what never came up. */
function doorsSection(doors) {
  if (!doors.closed.length) return h('p', { class: 'final__doors-note', text: C.noClosed });
  const byDomain = {};
  for (const d of doors.stillClosed) if (d.domain) byDomain[d.domain] = (byDomain[d.domain] ?? 0) + 1;
  const still = Object.entries(byDomain).map(([d, n]) => `‘${DOMAIN_LABELS[d]}’ ${n}개`).join(', ');
  return h('section', { class: 'panel stack final__doors-change', 'aria-labelledby': 'final-doors' },
    h('h3', { id: 'final-doors', class: 'h3', text: C.doorsTitle }),
    h('p', { class: 'final__doors-count' }, h('strong', { text: C.doorsOpened(doors.closed.length, doors.opened.length) }), doors.opened.length ? null : ` ${C.notReached}`),
    doors.opened.length ? h('ul', { class: 'doors' }, doors.opened.map((d) => h('li', { class: 'doors__item' },
      h('span', { class: 'doors__event small muted', text: EVENTS.find((e) => e.id === d.eventId)?.title ?? '' }),
      h('span', { class: 'doors__label', text: d.choiceLabel })))) : null,
    still ? h('p', { class: 'small', text: C.stillClosed(still) }) : null,
    doors.unmet.length ? h('p', { class: 'small muted', text: C.unmet(doors.unmet.length) }) : null);
}

export function finalScene(ctx) {
  const run = getRun();
  const [first, second] = run?.lives ?? [];
  if (!first || !second) { queueMicrotask(() => ctx.go('title')); return undefined; }
  const person = protagonistById(run.profile.typeId);
  ctx.store.addEnding(endingFor(second, ENDINGS).id);
  ctx.store.addRecord(recordFrom(second, ARCS_BY_ID));
  ctx.setTitle(C.eyebrow);
  const chosen = run.policies.map((id) => POLICIES.find((p) => p.id === id)).filter(Boolean);
  const helpedCount = new Set(chosen.flatMap((p) => p.helps)).size;
  const changes = chosen.map((p) => p.title);
  const raised = DOMAINS.filter((d) => second.society[d] !== first.society[d]);
  const doors = doorChanges(first, second, EVENTS);
  // "바뀐 건 세상이었습니다" only when the change reached this person; otherwise say so honestly.
  const closing = lifeChanged(first, second, EVENTS, ENDINGS) ? COPY.epilogue.closing : C.closingSame;
  const restart = () => { const exclude = run.profile.typeId; ctx.store.resetProgress(randomSeed()); clearRun(); ctx.go('draw', { exclude }); };
  const campaign = ctx.config?.campaign ?? {};

  ctx.root.append(h('section', { class: `scene scene--final final chapter--${person.id}` },
    h('p', { class: 'eyebrow', text: `${C.eyebrow} · ${person.name}` }),
    h('h2', { class: 'h2', text: C.heading }),
    h('ul', { class: 'final__lives', role: 'list' }, lifeColumn(COPY.life.lifeName[1], first), lifeColumn(COPY.life.lifeName[2], second)),
    doorsSection(doors),
    h('p', { class: 'lead', text: `${person.name} 씨는 ${C.same}` }),
    h('p', { class: 'display final__closing' }, closingLines(closing).map((line) => h('span', { class: 'line', text: line }))),
    h('div', { class: 'final__again panel stack' },
      h('div', { class: 'final__again-item' }, button(C.retry, () => ctx.go('society')), h('p', { class: 'small muted', text: C.retryHint })),
      h('div', { class: 'final__again-item' }, button(C.other, restart, { variant: 'secondary' }), h('p', { class: 'small muted', text: C.otherHint }))),
    h('section', { class: 'panel stack', 'aria-labelledby': 'final-changed' },
      h('h3', { id: 'final-changed', class: 'h3', text: C.changed }),
      chosen.length
        ? h('ul', { class: 'final__changes' }, chosen.map((p) => h('li', { text: p.title })))
        : h('p', { class: 'muted', text: C.noChange }),
      raised.length ? h('p', { class: 'small' }, raised.map((d) => `${DOMAIN_LABELS[d]} ${first.society[d]} → ${second.society[d]}`).join(' · ')) : null,
      helpedCount ? h('p', { class: 'final__count' }, h('strong', { text: `${C.helped}: ` }), [...new Set(chosen.flatMap((p) => p.helps))].join(', ')) : null),
    // 생각 나누기 (spec Phase 5.5): for a class or a group; nothing typed or saved.
    h('details', { class: 'discuss panel stack' },
      h('summary', { text: C.discussTitle }),
      h('p', { class: 'small muted', text: C.discussNote }),
      h('ol', { class: 'discuss__list' }, C.discuss.map((q) => h('li', { text: q })))),
    recordBook(ctx.store.progress, endingFor(second, ENDINGS).id),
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
