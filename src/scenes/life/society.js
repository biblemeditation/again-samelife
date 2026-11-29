// "사회 바꾸기" — spend a budget of 5 on policy cards, see each area open up, then live the same life again.
import { h } from '../../engine/dom.js';
import { COPY } from '../../content/copy.js';
import { EVENTS } from '../../content/life/index.js';
import { POLICIES, POLICY_BUDGET } from '../../content/life/policies.js';
import { protagonistById } from '../../content/life/protagonists.js';
import { DOMAINS, DOMAIN_LABELS, applyPolicies, policyCost } from '../../life/society.js';
import { newLife } from '../../life/state.js';
import { doorsOpenedBy, domainMet } from '../../life/endings.js';
import { getRun } from '../../run.js';
import { button } from '../../ui/widgets.js';

const C = COPY.society;

/** How many doors each area kept closed in the first life. */
function closedByDomain(life) {
  const counts = {};
  for (const entry of life.history) {
    if (!entry.locked?.length) continue;
    const event = EVENTS.find((e) => e.id === entry.eventId);
    for (const id of entry.locked) {
      const d = event?.choices.find((c) => c.id === id)?.requires?.domain ?? event?.domain;
      if (d) counts[d] = (counts[d] ?? 0) + 1;
    }
  }
  return counts;
}

export function societyScene(ctx) {
  const run = getRun();
  const first = run?.lives[0];
  if (!first) { queueMicrotask(() => ctx.go('title')); return undefined; }
  const person = protagonistById(run.profile.typeId);
  const base = first.society;
  const closed = closedByDomain(first);
  let picks = [...run.policies];
  ctx.setTitle(C.eyebrow);

  const budget = h('p', { class: 'budget' });
  const groups = {};
  const cards = {};

  const groupEls = DOMAINS.map((d) => {
    const change = h('p', { class: 'policy-group__change' });
    const segs = Array.from({ length: 5 }, () => h('span', { class: 'society-meters__seg' }));
    const met = domainMet(first, d, EVENTS);
    const list = h('ul', { class: 'policies', role: 'list' }, POLICIES.filter((p) => p.domain === d).map((p) => {
      // Which of this person's closed doors this card alone would have opened in life 1.
      const opens = doorsOpenedBy(p, first, EVENTS, base);
      const helps = h('div', { class: 'policy__helps small', hidden: true },
        opens.length ? h('p', {}, h('strong', { text: `${C.wouldOpen}: ` }), opens.map((o) => `${EVENTS.find((e) => e.id === o.eventId)?.title ?? ''} · ${o.choiceLabel}`).join(', ')) : null,
        p.helps.length ? h('p', {}, h('strong', { text: `${C.helps}: ` }), p.helps.join(', ')) : null,
        h('p', { class: 'muted', text: p.feedback }));
      const btn = h('button', {
        class: `policy${p.quality === 'partial' ? ' policy--partial' : ''}`, type: 'button', 'aria-pressed': 'false', 'data-cost': String(p.cost), 'data-opens': String(opens.length),
        on: { click: () => toggle(p) },
      },
      h('span', { class: 'policy__title', text: p.title }),
      h('span', { class: 'policy__desc', text: p.description }),
      h('span', { class: 'policy__meta' },
        h('span', { class: 'policy__cost', text: `${C.cost} ${p.cost}` }),
        p.quality === 'partial' ? h('span', { class: 'policy__tag', text: C.partial }) : null,
        opens.length ? h('span', { class: 'policy__doors', text: C.opensChip(opens.length) }) : null,
        met ? null : h('span', { class: 'policy__far', text: C.farChip })));
      cards[p.id] = { btn, helps, policy: p };
      return h('li', { class: 'policies__item' }, btn, helps);
    }));
    groups[d] = { change, segs };
    return h('section', { class: 'policy-group panel stack', 'data-domain': d, 'aria-labelledby': `pg-${d}` },
      h('div', { class: 'policy-group__head' },
        h('h3', { id: `pg-${d}`, class: 'h3', text: DOMAIN_LABELS[d] }),
        closed[d] ? h('span', { class: 'policy-group__tag', text: `${C.closedTag} ${closed[d]}개` }) : null),
      h('div', { class: 'policy-group__meter', 'aria-hidden': 'true' }, segs),
      change,
      list);
  });

  function remaining() { return POLICY_BUDGET - policyCost(picks, POLICIES); }
  function update() {
    const after = applyPolicies(base, picks, POLICIES);
    const left = remaining();
    budget.replaceChildren(h('span', { text: `${C.budget} ${left}` }),
      h('span', { class: 'budget__dots', 'aria-hidden': 'true' }, Array.from({ length: POLICY_BUDGET }, (_, i) => h('span', { class: `budget__dot${i < left ? ' is-left' : ''}` }))));
    for (const d of DOMAINS) {
      const { change, segs } = groups[d];
      const from = Math.round(base[d]);
      const to = after[d];
      change.textContent = to !== from ? `${C.level} ${from} → ${to}` : `${C.level} ${from}`;
      segs.forEach((s, i) => { s.classList.toggle('is-on', i < from); s.classList.toggle('is-new', i >= from && i < to); });
    }
    for (const { btn, helps, policy } of Object.values(cards)) {
      const on = picks.includes(policy.id);
      btn.setAttribute('aria-pressed', String(on));
      helps.hidden = !on;
      if (!on && policy.cost > left) btn.setAttribute('aria-disabled', 'true');
      else btn.removeAttribute('aria-disabled');
    }
  }
  function toggle(policy) {
    if (picks.includes(policy.id)) {
      picks = picks.filter((id) => id !== policy.id);
      update();
      ctx.announce(`${policy.title} ${C.unpicked} ${C.budget} ${remaining()}.`);
      return;
    }
    if (policy.cost > remaining()) { ctx.sfx?.play('buzz'); ctx.announce(C.overBudget); return; }
    const before = applyPolicies(base, picks, POLICIES)[policy.domain];
    picks = [...picks, policy.id];
    ctx.sfx?.play('tap');
    update();
    const after = applyPolicies(base, picks, POLICIES)[policy.domain];
    const level = after !== before ? `${DOMAIN_LABELS[policy.domain]} ${before} → ${after}.` : `${DOMAIN_LABELS[policy.domain]} ${C.levelSame}`;
    const who = policy.helps.length ? ` ${C.helps}: ${policy.helps.join(', ')}.` : '';
    ctx.announce(`${policy.title} ${C.picked} ${level} ${C.budget} ${remaining()}.${who}`);
  }
  function start() {
    run.policies = [...picks];
    run.lives = [first];
    run.life = newLife(run.profile, run.schedule, applyPolicies(base, picks, POLICIES));
    ctx.go('play', { lifeNo: 2 });
  }

  ctx.root.append(h('section', { class: `scene scene--society chapter--${person.id}` },
    h('p', { class: 'eyebrow', text: C.eyebrow }),
    h('h2', { class: 'h2', text: C.heading }),
    h('p', { class: 'lead', text: C.lead }),
    h('div', { class: 'budget-bar' }, budget),
    h('div', { class: 'policy-groups' }, groupEls),
    h('div', { class: 'actions' }, button(C.start, start))));
  update();
  return undefined;
}
