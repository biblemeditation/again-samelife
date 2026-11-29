// One event on its own (?event=…): for facilitators and tests. Uses a fresh life from the seed.
import { h } from '../../engine/dom.js';
import { PROTAGONISTS } from '../../content/life/protagonists.js';
import { eventById } from '../../content/life/index.js';
import { drawProfile } from '../../life/schedule.js';
import { DEFAULT_SOCIETY, DOMAINS } from '../../life/society.js';
import { button } from '../../ui/widgets.js';
import { runSpecial } from './specials.js';
import { eventText } from '../../life/state.js';

/** ?society=open: every domain at its highest level, to preview the changed world. */
const OPEN_SOCIETY = Object.fromEntries(DOMAINS.map((d) => [d, 5]));

export function singleEventScene(ctx) {
  const { eventId, who, onset, society: societyParam } = ctx.params;
  const event = eventById(eventId);
  if (!event) { queueMicrotask(() => ctx.go('title')); return undefined; }
  const profile = drawProfile(ctx.store.progress.seed, PROTAGONISTS, { who: who ?? event.types?.[0], onset });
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
  stage.append(h('p', { class: 'muted', text: '이 이벤트는 인생 화면에서 볼 수 있어요.' }));
  return undefined;
}
