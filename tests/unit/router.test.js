import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../../src/engine/router.js';

function fakeRoot() {
  return { cleared: 0, replaceChildren() { this.cleared++; }, querySelector() { return null; } };
}

beforeEach(() => { globalThis.document = { title: '' }; });

test('router runs cleanup of previous scene', () => {
  const log = [];
  const scenes = {
    a: () => { log.push('render a'); return () => log.push('cleanup a'); },
    b: () => { log.push('render b'); },
  };
  const r = createRouter({ root: fakeRoot(), scenes, services: {} });
  r.go('a');
  r.go('b');
  assert.deepEqual(log, ['render a', 'cleanup a', 'render b']);
  assert.equal(r.current().id, 'b');
});

test('router throws on unknown scene', () => {
  const r = createRouter({ root: fakeRoot(), scenes: {}, services: {} });
  assert.throws(() => r.go('nope'), /Unknown scene: nope/);
});

test('router cancels speech on navigation', () => {
  let cancels = 0;
  const r = createRouter({ root: fakeRoot(), scenes: { a() {} }, services: { speech: { cancel() { cancels++; } } } });
  r.go('a');
  r.go('a');
  assert.equal(cancels, 2);
});

test('router passes params and services, sets title', () => {
  let seen;
  const r = createRouter({
    root: fakeRoot(),
    scenes: { a(ctx) { seen = ctx; ctx.setTitle('설정'); } },
    services: { store: 'S' },
  });
  r.go('a', { x: 1 });
  assert.deepEqual(seen.params, { x: 1 });
  assert.equal(seen.store, 'S');
  assert.equal(document.title, '설정 · 다시, 같은 하루');
  r.go('a');
  assert.deepEqual(r.current().params, {});
});

test('title defaults to game name', () => {
  const r = createRouter({ root: fakeRoot(), scenes: { a() {} }, services: {} });
  r.go('a');
  assert.equal(document.title, '다시, 같은 하루');
});

test('go during render is deferred', async () => {
  const log = [];
  const scenes = {
    a: (ctx) => { ctx.go('b'); log.push('a finished'); },
    b: () => { log.push('render b'); },
  };
  const r = createRouter({ root: fakeRoot(), scenes, services: {} });
  r.go('a');
  assert.deepEqual(log, ['a finished']);
  await Promise.resolve();
  assert.deepEqual(log, ['a finished', 'render b']);
  assert.equal(r.current().id, 'b');
});
