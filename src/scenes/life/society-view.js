// The five areas of society as meters, and the facts behind their levels.
import { h } from '../../engine/dom.js';
import { COPY } from '../../content/copy.js';
import { FACTS } from '../../content/facts.js';
import { DOMAIN_FACTS } from '../../content/life/domains.js';
import { DOMAINS, DOMAIN_LABELS } from '../../life/society.js';

const MAX_LEVEL = 5;

function meterAttrs(domain, level) {
  const n = Math.round(level);
  return {
    role: 'meter', 'aria-label': `${DOMAIN_LABELS[domain]} 분야`,
    'aria-valuemin': '1', 'aria-valuemax': String(MAX_LEVEL), 'aria-valuenow': String(n),
    'aria-valuetext': `${MAX_LEVEL}단계 중 ${n}단계`,
  };
}

/** One row per area. Returns { element, update(society, focusDomain) }. */
export function societyMeters(society, { focus = null } = {}) {
  const rows = {};
  const list = h('ul', { class: 'society-meters', role: 'list' }, DOMAINS.map((d) => {
    const segs = Array.from({ length: MAX_LEVEL }, () => h('span', { class: 'society-meters__seg' }));
    const bar = h('span', { class: 'society-meters__bar' }, segs);
    const value = h('span', { class: 'society-meters__value', 'aria-hidden': 'true' });
    const li = h('li', { class: `society-meters__item society-meters__item--${d}` },
      h('span', { class: 'society-meters__label', 'aria-hidden': 'true', text: DOMAIN_LABELS[d] }), bar, value);
    rows[d] = { li, bar, segs, value };
    return li;
  }));
  function update(next, focusDomain = null) {
    for (const d of DOMAINS) {
      const { li, bar, segs, value } = rows[d];
      const n = Math.round(next[d]);
      for (const [k, v] of Object.entries(meterAttrs(d, n))) bar.setAttribute(k, v);
      segs.forEach((s, i) => s.classList.toggle('is-on', i < n));
      value.textContent = `${n}/${MAX_LEVEL}`;
      li.classList.toggle('is-focus', d === focusDomain);
    }
  }
  update(society, focus);
  return { element: list, update };
}

/** "왜 이 높이?" — each area's facts, short form with source. */
export function whyDetails() {
  return h('details', { class: 'why' },
    h('summary', { text: COPY.life.why }),
    h('div', { class: 'why__body stack' }, DOMAINS.map((d) => h('div', { class: 'why__domain' },
      h('p', { class: 'why__title', text: DOMAIN_LABELS[d] }),
      h('ul', { class: 'why__facts' }, DOMAIN_FACTS[d].map((id) => {
        const f = FACTS[id];
        return h('li', { class: 'small' }, f.short, h('span', { class: 'muted', text: ` (${f.source.split(',')[0]}, ${f.year}${f.basis ? `, ${f.basis}` : ''})` }));
      }))))));
}
