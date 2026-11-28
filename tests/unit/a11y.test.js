import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applySettings, timerMs, isReducedMotion } from '../../src/engine/a11y.js';
import { DEFAULT_SETTINGS } from '../../src/engine/store.js';

function fakeRoot(attrs = {}) {
  const a = { ...attrs };
  return {
    a,
    setAttribute: (k, v) => { a[k] = String(v); },
    removeAttribute: (k) => { delete a[k]; },
    getAttribute: (k) => (k in a ? a[k] : null),
    hasAttribute: (k) => k in a,
  };
}
const mql = { matches: false };

test('auto theme keeps a data-theme set by the host page', () => {
  const root = fakeRoot({ 'data-theme': 'dark' });
  applySettings({ ...DEFAULT_SETTINGS, theme: 'auto' }, root, mql);
  assert.equal(root.a['data-theme'], 'dark');
});

test('game theme choice wins, and auto removes only what the game set', () => {
  const root = fakeRoot({ 'data-theme': 'dark' });
  applySettings({ ...DEFAULT_SETTINGS, theme: 'light' }, root, mql);
  assert.equal(root.a['data-theme'], 'light');
  applySettings({ ...DEFAULT_SETTINGS, theme: 'auto' }, root, mql);
  assert.equal(root.a['data-theme'], 'dark');
});

test('applySettings sets size, contrast and motion attributes', () => {
  const root = fakeRoot();
  applySettings({ ...DEFAULT_SETTINGS, textSize: 'l', contrast: 'high', reducedMotion: 'on' }, root, mql);
  assert.equal(root.a['data-text-size'], 'l');
  assert.equal(root.a['data-contrast'], 'high');
  assert.equal(root.a['data-reduced-motion'], 'true');
});

test('timerMs scales by setting', () => {
  assert.equal(timerMs(1000, { timers: 'normal' }), 1000);
  assert.equal(timerMs(1000, { timers: 'extended' }), 3000);
  assert.equal(timerMs(1000, { timers: 'off' }), Infinity);
});

test('isReducedMotion follows setting then system', () => {
  assert.equal(isReducedMotion({ reducedMotion: 'on' }, { matches: false }), true);
  assert.equal(isReducedMotion({ reducedMotion: 'off' }, { matches: true }), false);
  assert.equal(isReducedMotion({ reducedMotion: 'auto' }, { matches: true }), true);
});
