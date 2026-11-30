// 맛보기: right after the birth card, one grown-up scene this person will really meet, in today's society —
// with the door that is still closed. Then the life starts from the beginning (spec Phase 5.2).
import { h } from '../../engine/dom.js';
import { COPY } from '../../content/copy.js';
import { eventById } from '../../content/life/index.js';
import { protagonistById } from '../../content/life/protagonists.js';
import { eventText, resolveEvent, forType } from '../../life/state.js';
import { teaserEvent } from '../../life/teaser.js';
import { getRun } from '../../run.js';
import { button } from '../../ui/widgets.js';

const C = COPY.teaser;
const L = COPY.life;

export function teaserScene(ctx) {
  const run = getRun();
  if (!run) { queueMicrotask(() => ctx.go('title')); return undefined; }
  const begin = () => ctx.go('play', { lifeNo: 1 });
  const glimpse = teaserEvent(run.profile, run.schedule, eventById, run.life.society);
  if (!glimpse) { queueMicrotask(begin); return undefined; }
  // The play screen marks this scene "기억나요?" when the life reaches it.
  run.teaser = glimpse.eventId;
  const person = protagonistById(run.profile.typeId);
  const event = forType(eventById(glimpse.eventId), run.profile.typeId);
  const { choices } = resolveEvent(event, run.life.society);
  const title = C.heading(glimpse.age, person.name);
  ctx.setTitle(title);
  const heading = h('h2', { class: 'h2', tabindex: '-1', text: title });
  ctx.root.append(h('section', { class: `scene scene--teaser stack-lg chapter--${person.id}` },
    h('p', { class: 'eyebrow', text: C.eyebrow }),
    heading,
    h('article', { class: 'teaser panel stack' },
      ctx.art ? h('div', { class: 'teaser__art' }, ctx.art(event.art)) : null,
      h('h3', { class: 'h3 teaser__title', text: event.title }),
      h('p', { class: 'lead', text: eventText(event, run.life.society) }),
      h('p', { class: 'small muted', text: C.choicesLabel }),
      h('ul', { class: 'teaser__choices' }, choices.map((c) => h('li', { class: `teaser__choice${c.open ? '' : ' is-locked'}` },
        h('span', { class: 'teaser__label', text: c.choice.label }),
        c.open ? null : h('span', { class: 'teaser__lock small', text: `${L.lockedSr}${c.reason}` })))),
      h('p', { class: 'teaser__cost', text: C.cost })),
    h('p', { class: 'small muted', text: C.note }),
    h('div', { class: 'actions' }, button(C.start, begin))));
  heading.focus();
  return undefined;
}
