// The end of the first life: the ending's name and summary. (Gallery, closed doors and the O/X answer follow.)
import { h } from '../../engine/dom.js';
import { ENDINGS } from '../../content/life/endings.js';
import { endingFor } from '../../life/endings.js';
import { getRun } from '../../run.js';
import { button } from '../../ui/widgets.js';

export function endingScene(ctx) {
  const life = getRun()?.lives[0];
  if (!life) { queueMicrotask(() => ctx.go('title')); return undefined; }
  const ending = endingFor(life, ENDINGS);
  ctx.setTitle(ending.name);
  ctx.root.append(h('section', { class: 'scene scene--ending' },
    h('p', { class: 'eyebrow', text: '첫 번째 삶의 끝' }),
    h('h2', { class: 'display', text: ending.name }),
    h('p', { class: 'lead', text: ending.summary }),
    h('div', { class: 'actions' }, button('처음으로', () => ctx.go('title')))));
  return undefined;
}
