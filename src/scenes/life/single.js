// One event on its own (?event=…): for facilitators and tests. Uses a fresh life from the seed.
import { h } from '../../engine/dom.js';
import { PROTAGONISTS } from '../../content/life/protagonists.js';
import { eventById } from '../../content/life/index.js';
import { drawProfile } from '../../life/schedule.js';
import { DEFAULT_SOCIETY, DOMAINS } from '../../life/society.js';
import { button } from '../../ui/widgets.js';
import { runSpecial } from './specials.js';
import { eventText, resolveEvent, forType } from '../../life/state.js';
import { COPY } from '../../content/copy.js';
import { choiceButtons } from './choices.js';

/** ?society=open: every domain at its highest level, to preview the changed world. */
const OPEN_SOCIETY = Object.fromEntries(DOMAINS.map((d) => [d, 5]));

export function singleEventScene(ctx) {
  const { eventId, who, onset, society: societyParam } = ctx.params;
  const found = eventById(eventId);
  if (!found) { queueMicrotask(() => ctx.go('title')); return undefined; }
  const profile = drawProfile(ctx.store.progress.seed, PROTAGONISTS, { who: who ?? found.types?.[0], onset });
  const event = forType(found, profile.typeId);
  const society = societyParam === 'open' ? { ...OPEN_SOCIETY } : { ...DEFAULT_SOCIETY };
  ctx.setTitle(event.title);
  const stage = h('div', { class: 'stack-lg' });
  const section = h('section', { class: 'scene scene--single' },
    h('h2', { class: 'h2', text: event.title }), h('p', { class: 'lead', text: eventText(event, society) }), stage);
  ctx.root.append(section);
  const done = (outcome) => {
    const o = event.outcomes?.[outcome];
    stage.replaceChildren(h('div', { class: 'panel stack single__outcome' },
      h('p', { text: o?.result || '이 장면을 넘겼어요.' }),
      h('div', { class: 'actions' }, button('처음으로', () => ctx.go('title'), { variant: 'secondary' }))));
  };
  if (event.kind === 'adapt' || event.kind === 'big') return runSpecial(event.kind, profile.typeId, stage, ctx, { profile, society, onDone: done });
  // Any other event: its choices for this society, and the result of the one picked.
  const resolved = resolveEvent(event, society);
  stage.append(choiceButtons(resolved, {
    onPick: (id) => {
      const choice = event.choices.find((c) => c.id === id);
      const result = (choice.byLevel?.[resolved.band] ?? choice).result;
      stage.replaceChildren(h('div', { class: 'panel stack single__outcome' },
        h('p', { text: result }),
        h('div', { class: 'actions' }, button('처음으로', () => ctx.go('title'), { variant: 'secondary' }))));
    },
    onLocked: (reason) => ctx.announce(`${COPY.life.locked} ${reason}`),
  }));
  return undefined;
}
