import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, DEFAULT_SETTINGS, STORAGE_KEY, LEGACY_KEY, safeStorage } from '../../src/engine/store.js';

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return { data, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, removeItem: (k) => { delete data[k]; } };
}

test('storage key is v2', () => {
  assert.equal(STORAGE_KEY, 'same-day/v2');
  assert.equal(LEGACY_KEY, 'same-day/v1');
});

test('store persists settings, endings and pledge', () => {
  const storage = memoryStorage();
  const a = createStore({ storage, seed: 5 });
  a.setSetting('textSize', 'l');
  a.addEnding('dream');
  a.setPledge('ask');
  const b = createStore({ storage });
  assert.equal(b.settings.textSize, 'l');
  assert.deepEqual(b.progress, { seed: 5, endingsSeen: ['dream'], pledge: 'ask', record: { met: [], stories: [], doors: [] } });
});

test('endingsSeen persists and dedupes', () => {
  const storage = memoryStorage();
  const s = createStore({ storage });
  s.addEnding('dream');
  s.addEnding('dream');
  s.addEnding('together');
  assert.deepEqual(createStore({ storage }).progress.endingsSeen, ['dream', 'together']);
});

test('store reads v1 settings when v2 is absent', () => {
  const v1 = JSON.stringify({ settings: { textSize: 'l', contrast: 'high' }, progress: { seed: 1, completed: ['sight'], results: {} } });
  const s = createStore({ storage: memoryStorage({ 'same-day/v1': v1 }) });
  assert.equal(s.settings.textSize, 'l');
  assert.equal(s.settings.contrast, 'high');
  assert.deepEqual(s.progress.endingsSeen, []);
});

test('store v2 ignores corrupted progress', () => {
  const saved = JSON.stringify({ settings: {}, progress: { seed: 2, endingsSeen: 'x', pledge: 3 } });
  const s = createStore({ storage: memoryStorage({ [STORAGE_KEY]: saved }) });
  assert.deepEqual(s.progress.endingsSeen, []);
  assert.equal(s.progress.pledge, null);
  assert.equal(s.progress.seed, 2);
  const broken = createStore({ storage: memoryStorage({ [STORAGE_KEY]: '{oops' }) });
  assert.deepEqual(broken.settings, DEFAULT_SETTINGS);
});

test('store drops non-string endings', () => {
  const saved = JSON.stringify({ progress: { seed: 2, endingsSeen: ['dream', 4, null, 'self'] } });
  assert.deepEqual(createStore({ storage: memoryStorage({ [STORAGE_KEY]: saved }) }).progress.endingsSeen, ['dream', 'self']);
});

test('store rejects unknown setting keys and bad types', () => {
  const s = createStore({ storage: memoryStorage() });
  assert.throws(() => s.setSetting('nope', 1), /Unknown setting: nope/);
  assert.throws(() => s.setSetting('sound', 'yes'), /Unknown setting/);
});

test('store survives throwing storage', () => {
  const throwing = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };
  const s = createStore({ storage: safeStorage({ localStorage: throwing }) });
  assert.deepEqual(s.settings, DEFAULT_SETTINGS);
  s.addEnding('dream');
  assert.deepEqual(s.progress.endingsSeen, ['dream']);
});

test('safeStorage falls back when localStorage getter throws', () => {
  const win = {};
  Object.defineProperty(win, 'localStorage', { get() { throw new Error('denied'); } });
  const st = safeStorage(win);
  st.setItem('a', '1');
  assert.equal(st.getItem('a'), '1');
});

test('resetProgress keeps settings and the ending gallery', () => {
  const s = createStore({ storage: memoryStorage(), seed: 1 });
  s.setSetting('contrast', 'high');
  s.addEnding('quiet');
  s.setPledge('ask');
  s.resetProgress(99);
  assert.equal(s.settings.contrast, 'high');
  assert.deepEqual(s.progress, { seed: 99, endingsSeen: ['quiet'], pledge: null, record: { met: [], stories: [], doors: [] } });
});

test('subscribe notifies on setting change and unsubscribes', () => {
  const s = createStore({ storage: memoryStorage() });
  const calls = [];
  const off = s.subscribe((settings) => calls.push(settings.theme));
  s.setSetting('theme', 'dark');
  off();
  s.setSetting('theme', 'light');
  assert.deepEqual(calls, ['dark']);
});

test('settings and progress getters return copies', () => {
  const s = createStore({ storage: memoryStorage() });
  s.settings.textSize = 'l';
  s.progress.endingsSeen.push('x');
  assert.equal(s.settings.textSize, 'm');
  assert.deepEqual(s.progress.endingsSeen, []);
});

test('advanceSeed moves to a new seed and keeps the gallery and pledge', () => {
  const store = createStore({ storage: memoryStorage(), seed: 3 });
  store.addEnding('dream');
  store.setPledge('ask');
  store.advanceSeed(99);
  assert.equal(store.progress.seed, 99);
  assert.deepEqual(store.progress.endingsSeen, ['dream']);
  assert.equal(store.progress.pledge, 'ask');
  store.advanceSeed();
  assert.notEqual(store.progress.seed, 99);
});

test('the record book keeps the people met, story endings and doors opened, once each, across visits', () => {
  const storage = memoryStorage();
  const a = createStore({ storage, seed: 1 });
  a.addRecord({ met: ['sight'], stories: ['dog:콩이와 끝까지 함께했어요'], doors: ['soc-young-bus.lowfloor'] });
  a.addRecord({ met: ['sight', 'hearing'], stories: ['dog:콩이와 끝까지 함께했어요'], doors: [] });
  assert.deepEqual(createStore({ storage }).progress.record, { met: ['sight', 'hearing'], stories: ['dog:콩이와 끝까지 함께했어요'], doors: ['soc-young-bus.lowfloor'] });
});

test('progress saved before the record book still loads, with an empty record book; bad entries are dropped', () => {
  const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify({ progress: { seed: 3, endingsSeen: ['dream'], pledge: null } }) });
  assert.deepEqual(createStore({ storage }).progress.record, { met: [], stories: [], doors: [] });
  const bad = memoryStorage({ [STORAGE_KEY]: JSON.stringify({ progress: { seed: 3, endingsSeen: [], record: { met: ['sight', 7, null], stories: 'x', doors: [['a']] } } }) });
  assert.deepEqual(createStore({ storage: bad }).progress.record, { met: ['sight'], stories: [], doors: [] });
});

test('a new life or a fresh start keeps the record book', () => {
  const s = createStore({ storage: memoryStorage(), seed: 1 });
  s.addRecord({ met: ['develop'] });
  s.advanceSeed(5);
  s.resetProgress(9);
  assert.deepEqual(s.progress.record.met, ['develop']);
});
