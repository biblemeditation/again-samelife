// A tiny screen-reader simulation: one focusable surface, ←/→ (or swipe) to move, Enter (or double-tap) to activate.
// Every move is spoken (when a Korean voice exists) and always shown as a caption.
import { h } from '../engine/dom.js';

let uid = 0;

export function createVirtualCursor({ label, speak, onActivate, onMove, onKey, sfx, content }) {
  const id = `vc-${++uid}`;
  let items = [];
  let index = 0;
  const caption = h('p', { class: 'vc__caption caption-strip', id: `${id}-caption`, 'aria-live': 'polite' });
  const surface = h('div', {
    class: 'vc__surface', tabindex: '0', role: 'group',
    'aria-label': label, 'aria-describedby': `${id}-help`,
  }, content ?? null);

  function say(text, opts) {
    caption.textContent = text;
    speak?.(text, opts);
  }
  function current() { return items[index]; }
  function move(delta) {
    if (!items.length) return;
    const next = index + delta;
    if (next < 0 || next >= items.length) {
      sfx?.play('buzz');
      say(`${next < 0 ? '첫' : '마지막'} 항목이에요. ${current().label}`);
      return;
    }
    index = next;
    sfx?.play('step');
    onMove?.(index, current());
    say(current().label);
  }
  function activate() {
    if (!items.length) return;
    sfx?.play('tap');
    onActivate?.(current(), index);
  }
  function setItems(next, { prefix = '', keepIndex = false } = {}) {
    items = next;
    if (!keepIndex || index >= items.length) index = 0;
    onMove?.(index, current());
    if (items.length) say(`${prefix}${current().label}`);
  }

  surface.addEventListener('keydown', (e) => {
    if (onKey?.(e) === true) { e.preventDefault(); return; }
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
  });
  let startX = null;
  surface.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  surface.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (dx > 40) move(1);
    else if (dx < -40) move(-1);
  });
  surface.addEventListener('dblclick', (e) => { e.preventDefault(); activate(); });

  const controls = h('div', { class: 'vc__controls' },
    h('button', { class: 'btn btn--small', type: 'button', on: { click: () => move(-1) } }, '← 이전 항목'),
    h('button', { class: 'btn btn--small', type: 'button', on: { click: () => move(1) } }, '다음 항목 →'),
    h('button', { class: 'btn btn--small btn--primary', type: 'button', on: { click: activate } }, '선택'),
  );
  const help = h('p', { id: `${id}-help`, class: 'small muted vc__help', text: '이 화면을 누르거나 Tab으로 이동한 뒤, → 다음 항목, ← 이전 항목, Enter 선택. 휴대폰에서는 화면을 좌우로 밀고 ‘선택’을 누르세요.' });
  const element = h('div', { class: 'vc' }, surface, caption, controls, help);
  return { element, surface, caption, say, setItems, current, focus: () => surface.focus() };
}
