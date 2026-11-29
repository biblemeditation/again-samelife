// The choice buttons of an event: open ones act, locked ones explain why (society, never the person).
import { h } from '../../engine/dom.js';
import { COPY } from '../../content/copy.js';

const L = COPY.life;

/** resolved = resolveEvent(...). onPick(choiceId), onLocked(reason); badgeFor(choiceId) → true marks the life-1 pick. */
export function choiceButtons(resolved, { onPick, onLocked, badgeFor = () => false }) {
  return h('div', { class: 'life-choices', role: 'group', 'aria-label': L.choicesLabel },
    resolved.choices.map(({ choice, open, reason }) => h('button', {
      class: `life-choice${open ? '' : ' is-locked'}`, type: 'button', 'aria-disabled': open ? null : 'true',
      'data-path': choice.path ?? null, 'data-end': choice.end ? 'true' : null, 'data-domain': choice.requires?.domain ?? null,
      on: { click: () => (open ? onPick(choice.id) : onLocked(reason)) },
    },
    h('span', { class: 'life-choice__label' },
      open ? null : h('span', { class: 'life-choice__lock', 'aria-hidden': 'true', text: '🔒 ' }),
      open ? null : h('span', { class: 'sr-only', text: L.lockedSr }),
      h('span', { class: 'life-choice__text', text: choice.label })),
    open ? null : h('span', { class: 'life-choice__reason', text: reason }),
    badgeFor(choice.id) ? h('span', { class: 'life-choice__badge', text: L.pastBadge }) : null)));
}
