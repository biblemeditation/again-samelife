import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialKiosk, kioskReducer, isGoalMet, kioskButtons, KIOSK_MENU } from '../../src/logic/kiosk.js';

const T = { timeoutMs: 30000 };
const press = (s, target, opts = T) => kioskReducer(s, { type: 'press', target }, opts);
const run = (s, targets, opts = T) => targets.reduce((acc, t) => press(acc, t, opts), s);

test('menu has coffee with americano at 3000', () => {
  const coffee = KIOSK_MENU.find((c) => c.id === 'coffee');
  assert.equal(coffee.items.find((i) => i.id === 'americano').price, 3000);
});

test('happy path reaches goal (accessible)', () => {
  const s = run(initialKiosk({ accessible: true }), ['start', 'item:americano', 'temp:ice', 'add', 'checkout', 'pay-card']);
  assert.equal(s.screen, 'done');
  assert.ok(isGoalMet(s));
});

test('barrier popup blocks presses until closed', () => {
  let s = press(initialKiosk({ accessible: false }), 'start');
  assert.equal(s.screen, 'menu');
  assert.equal(s.popup, true);
  s = press(s, 'item:americano');
  assert.equal(s.screen, 'menu');
  s = press(s, 'close-popup');
  assert.equal(s.popup, false);
  s = press(s, 'item:americano');
  assert.equal(s.screen, 'options');
});

test('popup appears only once', () => {
  let s = run(initialKiosk({ accessible: false }), ['start', 'close-popup', 'item:americano', 'back']);
  assert.equal(s.screen, 'menu');
  assert.equal(s.popup, false);
});

test('accessible kiosk shows no popup', () => {
  assert.equal(press(initialKiosk({ accessible: true }), 'start').popup, false);
});

test('idle timeout resets to start and counts', () => {
  let s = press(initialKiosk({ accessible: false }), 'start');
  s = kioskReducer(s, { type: 'tick', ms: 29999 }, T);
  assert.equal(s.screen, 'menu');
  s = kioskReducer(s, { type: 'tick', ms: 1 }, T);
  assert.equal(s.screen, 'start');
  assert.equal(s.resets, 1);
});

test('presses reset idle time', () => {
  let s = press(initialKiosk({ accessible: true }), 'start');
  s = kioskReducer(s, { type: 'tick', ms: 20000 }, T);
  s = press(s, 'cat:tea');
  s = kioskReducer(s, { type: 'tick', ms: 20000 }, T);
  assert.equal(s.screen, 'menu');
});

test('timeoutMs Infinity never resets', () => {
  let s = press(initialKiosk({ accessible: false }), 'start');
  s = kioskReducer(s, { type: 'tick', ms: 10_000_000 }, { timeoutMs: Infinity });
  assert.equal(s.screen, 'menu');
  assert.equal(s.resets, 0);
});

test('add requires temperature, checkout requires cart', () => {
  let s = run(initialKiosk({ accessible: true }), ['start', 'item:americano', 'add']);
  assert.equal(s.screen, 'options');
  assert.deepEqual(s.cart, []);
  s = run(s, ['back', 'checkout']);
  assert.equal(s.screen, 'menu');
});

test('category switch changes visible items', () => {
  const s = run(initialKiosk({ accessible: true }), ['start', 'cat:tea']);
  assert.equal(s.category, 'tea');
  assert.ok(kioskButtons(s, { labelled: true }).some((b) => b.target.startsWith('item:') && /차/.test(b.label)));
});

test('kioskButtons hides names when unlabelled', () => {
  const s = run(initialKiosk({ accessible: false }), ['start', 'close-popup']);
  const hidden = kioskButtons(s, { labelled: false });
  assert.ok(hidden.length >= 4);
  assert.ok(hidden.every((b) => b.srLabel === '버튼'));
  const shown = kioskButtons(s, { labelled: true });
  assert.ok(shown.every((b) => b.srLabel === b.label));
});

test('popup screen offers only the close button', () => {
  const s = press(initialKiosk({ accessible: false }), 'start');
  assert.deepEqual(kioskButtons(s, { labelled: true }).map((b) => b.target), ['close-popup']);
});

test('wrong order is not goal', () => {
  const hot = run(initialKiosk({ accessible: true }), ['start', 'item:americano', 'temp:hot', 'add', 'checkout', 'pay-card']);
  assert.equal(hot.screen, 'done');
  assert.equal(isGoalMet(hot), false);
  const two = run(initialKiosk({ accessible: true }), ['start', 'item:americano', 'temp:ice', 'add', 'item:americano', 'temp:ice', 'add', 'checkout', 'pay-card']);
  assert.equal(isGoalMet(two), false);
});

test('done screen ignores further presses and ticks', () => {
  let s = run(initialKiosk({ accessible: true }), ['start', 'item:americano', 'temp:ice', 'add', 'checkout', 'pay-card']);
  s = kioskReducer(s, { type: 'tick', ms: 100000 }, T);
  assert.equal(s.screen, 'done');
});
