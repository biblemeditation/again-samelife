// Stand-in for chapter steps not built yet.
import { h } from '../../engine/dom.js';
import { button } from '../../ui/widgets.js';

const step = (ctx, api) => {
  ctx.root.append(h('h2', { class: 'h2', text: '준비 중인 장면' }), h('div', { class: 'actions' }, button('다음 장면으로', () => api.next())));
};

export default { skill: step, barrier: step, replay: step };
