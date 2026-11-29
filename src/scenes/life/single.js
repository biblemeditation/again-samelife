// One event on its own (?event=…): for facilitators and tests. Uses a fresh life from the seed.
import { h } from '../../engine/dom.js';
import { PROTAGONISTS } from '../../content/life/protagonists.js';
import { eventById } from '../../content/life/index.js';
import { drawProfile } from '../../life/schedule.js';
import { DEFAULT_SOCIETY } from '../../life/society.js';
import { button } from '../../ui/widgets.js';
import { playBusStop } from './busstop.js';

export function singleEventScene(ctx) {
  const { eventId, who, onset } = ctx.params;
  const event = eventById(eventId);
  if (!event) { queueMicrotask(() => ctx.go('title')); return undefined; }
  const profile = drawProfile(ctx.store.progress.seed, PROTAGONISTS, { who, onset });
  const society = { ...DEFAULT_SOCIETY };
  ctx.setTitle(event.title);
  const stage = h('div', { class: 'stack-lg' });
  const section = h('section', { class: 'scene scene--single' },
    h('h2', { class: 'h2', text: event.title }), h('p', { class: 'lead', text: event.text }), stage);
  ctx.root.append(section);
  const done = (outcome) => {
    const o = event.outcomes?.[outcome];
    stage.replaceChildren(h('div', { class: 'panel stack single__outcome' },
      h('p', { text: o?.result || '이 장면을 넘겼어요.' }),
      h('div', { class: 'actions' }, button('처음으로', () => ctx.go('title'), { variant: 'secondary' }))));
  };
  if (event.special === 'busstop') return playBusStop(stage, ctx, { mobilityLevel: society.mobility, profile, onDone: done });
  stage.append(h('p', { class: 'muted', text: '이 이벤트는 인생 화면에서 볼 수 있어요.' }));
  return undefined;
}
