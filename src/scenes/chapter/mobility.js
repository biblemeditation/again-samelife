// Mobility: planning ahead with an accessibility map (adapt). The big event is the bus stop (scenes/life/busstop.js).
import { h } from '../../engine/dom.js';
import { button } from '../../ui/widgets.js';
import { voice } from './shared.js';

// ── Skill: plan ahead ────────────────────────────────────────
function skill(ctx, api) {
  const copy = api.chapter.scenes.skill;
  const done = new Set();
  const results = h('div', { class: 'stack', 'aria-live': 'polite' });
  const finish = h('div', { class: 'stack', hidden: true }, voice(api, [copy.done]), h('div', { class: 'actions' }, button('다음 장면으로', () => api.next())));
  ctx.root.append(
    h('h2', { class: 'h2', text: copy.heading }),
    h('p', { class: 'lead', text: copy.intro }),
    h('div', { class: 'panel stack planner' },
      h('p', { class: 'planner__title', text: '편의시설 지도 · 오늘 저녁 약속 경로' }),
      h('div', { class: 'actions' }, copy.checks.map((c) => button(c.label, () => {
        if (done.has(c.id)) return;
        done.add(c.id);
        ctx.sfx?.play('tap');
        results.append(h('p', { class: 'planner__result' }, h('strong', { text: `${c.label}: ` }), c.result));
        if (done.size === copy.checks.length) { finish.hidden = false; }
      }, { variant: 'secondary' }))),
      results,
    ),
    finish,
  );
}

export default { skill };
