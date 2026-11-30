// The end of the first life: the ending, the life looked back on, the doors, the O/X answer, the record book.
import { h } from '../../engine/dom.js';
import { COPY } from '../../content/copy.js';
import { FACTS } from '../../content/facts.js';
import { EVENTS, eventById } from '../../content/life/index.js';
import { ENDINGS } from '../../content/life/endings.js';
import { protagonistById, PROTAGONISTS } from '../../content/life/protagonists.js';
import { STAGES } from '../../life/schedule.js';
import { endingFor, closedDoors, openDoors, summaryFor, recordFrom, stageDoors } from '../../life/endings.js';
import { arcStories } from '../../life/arcs.js';
import { ARCS, ARCS_BY_ID } from '../../content/life/arcs.js';
import { getRun, lifeTimeline } from '../../run.js';
import { forType } from '../../life/state.js';
import { button, factCard } from '../../ui/widgets.js';

const C = COPY.ending;
const GAUGES = ['health', 'relation', 'independence', 'dream'];

/** What was chosen at each event, grouped by stage. */
export function recapByStage(run, life) {
  const line = lifeTimeline(run.profile, life.schedule, eventById);
  return STAGES.map((stage, k) => ({
    stage,
    // Drift is applied as the next stage begins; it sums up the time of this one.
    shifts: (life.shifts ?? []).filter((s) => s.stage === STAGES[k + 1]?.id),
    doors: stageDoors(life, stage.id, eventById),
    items: life.history.map((entry, i) => ({ entry, at: line[i] })).filter((x) => x.at?.stage === stage.id).map(({ entry }) => {
      const event = forType(eventById(entry.eventId), run.profile.typeId);
      const outcome = entry.choiceId.startsWith('special:') ? entry.choiceId.slice('special:'.length) : null;
      const label = outcome ? C.outcomeWord[outcome] : (event.choices.find((c) => c.id === entry.choiceId)?.label ?? '');
      return { title: event.title, label };
    }),
  })).filter((s) => s.items.length);
}

export function gaugeList(gauges, cls = 'end-gauges') {
  return h('ul', { class: cls }, GAUGES.map((k) => h('li', {},
    h('span', { class: 'end-gauges__label', text: COPY.life.gauges[k] }),
    h('span', { class: 'end-gauges__bar', 'aria-hidden': 'true' }, h('span', { style: `width:${gauges[k] * 10}%` })),
    h('span', { class: 'end-gauges__value', text: `${gauges[k]}/10` }))));
}

function doorList(doors, empty, withReason) {
  if (!doors.length) return h('p', { class: 'muted', text: empty });
  return h('ul', { class: 'doors' }, doors.map((d) => h('li', { class: 'doors__item' },
    h('span', { class: 'doors__event small muted', text: eventById(d.eventId)?.title ?? '' }),
    h('span', { class: 'doors__label', text: d.choiceLabel }),
    withReason ? h('span', { class: 'doors__reason small', text: d.reason }) : null)));
}

/** The story arcs this life met, with how each ended (or that it goes on). */
export function storyList(life) {
  const stories = arcStories(life, ARCS_BY_ID);
  if (!stories.length) return h('p', { class: 'muted', text: C.noStories });
  return h('ul', { class: 'stories' }, stories.map((s) => h('li', { class: 'stories__item' },
    h('strong', { text: s.title }), s.ending ? `: ${s.ending}` : ` · ${C.continuing}`)));
}

function oxReveal(run, person) {
  const ox = person.ox;
  const mark = (v) => (v ? 'O' : 'X');
  const verdict = run.ox === null ? C.oxNone : run.ox === ox.answer ? C.oxRight : C.oxWrong;
  const fact = FACTS[ox.factId];
  return h('div', { class: 'panel stack ox-reveal' },
    h('div', { class: 'reveal__ox' },
      h('div', { class: `stamp stamp--${ox.answer ? 'o' : 'x'}`, 'aria-hidden': 'true', text: mark(ox.answer) }),
      h('div', { class: 'stack' },
        h('p', { class: 'small muted', text: C.oxLabel }),
        h('p', { class: 'ox__statement', text: `“${ox.statement}”` }),
        h('p', { class: 'reveal__answer' },
          h('strong', { text: `정답: ${mark(ox.answer)}` }),
          run.ox === null ? ` · ${verdict}` : ` · 내 답: ${mark(run.ox)} · ${verdict}`),
        h('p', { text: ox.explanation }))),
    fact ? factCard(fact) : null);
}

// Everything the record book can hold: every story ending and every door society can open.
const ALL_STORIES = new Set(ARCS.flatMap((a) => a.steps.flatMap((s) => Object.values(s.variants).flatMap((v) => v.choices.filter((c) => c.end).map((c) => `${a.id}:${c.end}`)))));
const ALL_DOORS = new Set(EVENTS.flatMap((e) => (e.choices ?? []).filter((c) => c.requires).map((c) => `${e.id}.${c.id}`)));

/** 기록장 (spec Phase 5.4): the endings collected, the people met, the stories finished, the doors opened — on this device. */
export function recordBook(progress, currentId) {
  const seen = progress.endingsSeen;
  const r = progress.record ?? { met: [], stories: [], doors: [] };
  const met = PROTAGONISTS.filter((p) => r.met.includes(p.id));
  return h('section', { class: 'record panel stack', 'aria-labelledby': 'record-title' },
    h('div', { class: 'gallery__head' },
      h('h3', { id: 'record-title', class: 'h3', text: C.record }),
      h('p', { class: 'small muted', text: C.recordNote })),
    h('div', { class: 'gallery stack' },
      h('p', { class: 'gallery__count', text: C.recordEndings(ENDINGS.filter((e) => seen.includes(e.id)).length, ENDINGS.length) }),
      h('ul', { class: 'gallery__list', role: 'list', 'aria-label': C.gallery }, ENDINGS.map((e) => {
        const isSeen = seen.includes(e.id);
        return h('li', { class: `gallery__item${isSeen ? ' is-seen' : ''}${e.id === currentId ? ' is-current' : ''}` },
          isSeen ? e.name : h('span', {}, h('span', { 'aria-hidden': 'true', text: '？？？' }), h('span', { class: 'sr-only', text: C.unseen })));
      }))),
    h('ul', { class: 'record__rows', role: 'list' },
      h('li', { class: 'record__row' }, h('strong', { text: C.recordMet(met.length, PROTAGONISTS.length) }),
        met.length ? h('span', { class: 'record__names', text: met.map((p) => `${p.name} (${p.label})`).join(' · ') }) : null),
      h('li', { class: 'record__row' }, h('strong', { text: C.recordStories(r.stories.filter((s) => ALL_STORIES.has(s)).length, ALL_STORIES.size) })),
      h('li', { class: 'record__row' }, h('strong', { text: C.recordDoors(r.doors.filter((d) => ALL_DOORS.has(d)).length, ALL_DOORS.size) }))));
}

export function endingScene(ctx) {
  const run = getRun();
  const life = run?.lives[0];
  if (!life) { queueMicrotask(() => ctx.go('title')); return undefined; }
  const person = protagonistById(run.profile.typeId);
  const ending = endingFor(life, ENDINGS);
  ctx.store.addEnding(ending.id);
  ctx.store.addRecord(recordFrom(life, ARCS_BY_ID));
  ctx.setTitle(ending.name);
  const closed = closedDoors(life, EVENTS);
  const open = openDoors(life, EVENTS);

  ctx.root.append(h('section', { class: `scene scene--ending chapter--${person.id}`, 'data-ending': ending.id },
    h('div', { class: 'ending-hero' },
      ctx.art ? h('div', { class: 'ending-hero__art' }, ctx.art(ending.art)) : null,
      h('div', { class: 'stack' },
        h('p', { class: 'eyebrow', text: `${C.eyebrow} · ${person.name}` }),
        h('h2', { class: 'display', text: ending.name }),
        h('p', { class: 'lead', text: summaryFor(ending, life) }))),
    h('div', { class: 'ending-grid' },
      h('section', { class: 'panel stack', 'aria-labelledby': 'recap-title' },
        h('h3', { id: 'recap-title', class: 'h3', text: C.recap }),
        h('ol', { class: 'recap' }, recapByStage(run, life).map(({ stage, items, shifts, doors }) => h('li', { class: 'recap__stage' },
          h('p', { class: 'recap__label', text: stage.label }),
          // 이 시기의 물음 and this life's answer to it (spec Phase 5.3).
          h('p', { class: 'small muted recap__answer', text: `${COPY.life.stageQuestion[stage.id]} → ${COPY.life.answerLine(doors.closed, doors.opened)}` }),
          h('ul', { class: 'recap__items' },
            items.map((x) => h('li', {}, h('span', { class: 'muted', text: `${x.title} · ` }), x.label)),
            shifts.map((sh) => h('li', { class: 'recap__shift' }, h('span', { class: 'muted', text: `${COPY.life.driftTitle} · ` }), sh.text,
              Object.keys(sh.effects).length ? ` (${Object.entries(sh.effects).map(([g, d]) => `${COPY.life.gauges[g]} ${d > 0 ? '+' : '−'}${Math.abs(d)}`).join(', ')})` : ''))))))),
      h('div', { class: 'stack' },
        h('section', { class: 'panel stack', 'aria-labelledby': 'stories-title' },
          h('h3', { id: 'stories-title', class: 'h3', text: C.stories }),
          storyList(life)),
        h('section', { class: 'panel stack', 'aria-labelledby': 'gauges-title' },
          h('h3', { id: 'gauges-title', class: 'h3', text: C.gauges }),
          gaugeList(life.gauges)),
        h('section', { class: 'panel stack doors-panel', 'aria-labelledby': 'closed-title' },
          h('h3', { id: 'closed-title', class: 'h3', text: `${C.closedDoors} ${closed.length}개` }),
          h('p', { class: 'small muted', text: C.closedNote }),
          doorList(closed, C.noClosed, true)),
        h('section', { class: 'panel stack', 'aria-labelledby': 'open-title' },
          h('h3', { id: 'open-title', class: 'h3', text: `${C.openDoors} ${open.length}개` }),
          doorList(open, C.noOpen, false)))),
    oxReveal(run, person),
    recordBook(ctx.store.progress, ending.id),
    h('div', { class: 'actions' }, button(C.toSociety, () => ctx.go('society')))));
  return undefined;
}
