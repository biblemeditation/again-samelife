// The end of the first life: the ending, the life looked back on, the doors, the O/X answer, the gallery.
import { h } from '../../engine/dom.js';
import { COPY } from '../../content/copy.js';
import { FACTS } from '../../content/facts.js';
import { EVENTS, eventById } from '../../content/life/index.js';
import { ENDINGS } from '../../content/life/endings.js';
import { protagonistById } from '../../content/life/protagonists.js';
import { STAGES } from '../../life/schedule.js';
import { endingFor, closedDoors, openDoors, summaryFor } from '../../life/endings.js';
import { arcStories } from '../../life/arcs.js';
import { ARCS_BY_ID } from '../../content/life/arcs.js';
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

function gallery(seen, currentId) {
  return h('section', { class: 'gallery panel stack', 'aria-labelledby': 'gallery-title' },
    h('div', { class: 'gallery__head' },
      h('h3', { id: 'gallery-title', class: 'h3', text: C.gallery }),
      h('p', { class: 'gallery__count', text: `모은 엔딩 ${ENDINGS.filter((e) => seen.includes(e.id)).length}/${ENDINGS.length}` })),
    h('ul', { class: 'gallery__list', role: 'list' }, ENDINGS.map((e) => {
      const isSeen = seen.includes(e.id);
      return h('li', { class: `gallery__item${isSeen ? ' is-seen' : ''}${e.id === currentId ? ' is-current' : ''}` },
        isSeen ? e.name : h('span', {}, h('span', { 'aria-hidden': 'true', text: '？？？' }), h('span', { class: 'sr-only', text: C.unseen })));
    })));
}

export function endingScene(ctx) {
  const run = getRun();
  const life = run?.lives[0];
  if (!life) { queueMicrotask(() => ctx.go('title')); return undefined; }
  const person = protagonistById(run.profile.typeId);
  const ending = endingFor(life, ENDINGS);
  ctx.store.addEnding(ending.id);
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
        h('ol', { class: 'recap' }, recapByStage(run, life).map(({ stage, items, shifts }) => h('li', { class: 'recap__stage' },
          h('p', { class: 'recap__label', text: stage.label }),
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
    gallery(ctx.store.progress.endingsSeen, ending.id),
    h('div', { class: 'actions' }, button(C.toSociety, () => ctx.go('society')))));
  return undefined;
}
