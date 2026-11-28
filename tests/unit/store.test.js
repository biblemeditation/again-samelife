import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, DEFAULT_SETTINGS, STORAGE_KEY, safeStorage } from '../../src/engine/store.js';

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: (k) => { delete data[k]; },
  };
}

test('store persists settings and progress', () => {
  const storage = memoryStorage();
  const a = createStore({ storage, seed: 5 });
  a.setSetting('textSize', 'l');
  a.recordChapter('sight', { variantId: 'blind', onsetKey: 'disease', selectedCards: ['voice'], outcome: 'independent' });
  const b = createStore({ storage });
  assert.equal(b.settings.textSize, 'l');
  assert.deepEqual(b.progress.completed, ['sight']);
  assert.equal(b.progress.results.sight.outcome, 'independent');
  assert.equal(b.progress.seed, 5);
});

test('store rejects unknown setting keys and bad types', () => {
  const s = createStore({ storage: memoryStorage() });
  assert.throws(() => s.setSetting('nope', 1), /Unknown setting: nope/);
  assert.throws(() => s.setSetting('sound', 'yes'), /Unknown setting/);
  assert.throws(() => s.setSetting('textSize', 'xl'), /Unknown setting/);
});

test('store survives throwing storage', () => {
  const throwing = {
    getItem() { throw new Error('blocked'); },
    setItem() { throw new Error('blocked'); },
    removeItem() { throw new Error('blocked'); },
  };
  const s = createStore({ storage: safeStorage({ localStorage: throwing }) });
  assert.deepEqual(s.settings, DEFAULT_SETTINGS);
  s.setSetting('sound', false);
  assert.equal(s.settings.sound, false);
});

test('safeStorage falls back when localStorage getter throws', () => {
  const win = {};
  Object.defineProperty(win, 'localStorage', { get() { throw new Error('denied'); } });
  const st = safeStorage(win);
  st.setItem('a', '1');
  assert.equal(st.getItem('a'), '1');
});

test('store ignores corrupted JSON', () => {
  const s = createStore({ storage: memoryStorage({ [STORAGE_KEY]: '{oops' }) });
  assert.deepEqual(s.settings, DEFAULT_SETTINGS);
  assert.deepEqual(s.progress.completed, []);
});

test('store drops unknown and mistyped saved values', () => {
  const saved = JSON.stringify({ settings: { textSize: 'l', sound: 'loud', bogus: 1 }, progress: { completed: 'x' } });
  const s = createStore({ storage: memoryStorage({ [STORAGE_KEY]: saved }) });
  assert.equal(s.settings.textSize, 'l');
  assert.equal(s.settings.sound, true);
  assert.equal('bogus' in s.settings, false);
  assert.deepEqual(s.progress.completed, []);
});

test('recordChapter appends completed once', () => {
  const s = createStore({ storage: memoryStorage() });
  const r = { variantId: 'v', onsetKey: 'o', selectedCards: [], outcome: 'blocked' };
  s.recordChapter('sight', r);
  s.recordChapter('sight', r);
  assert.deepEqual(s.progress.completed, ['sight']);
});

test('resetProgress keeps settings, clears progress', () => {
  const s = createStore({ storage: memoryStorage(), seed: 1 });
  s.setSetting('contrast', 'high');
  s.recordChapter('sight', { variantId: 'v', onsetKey: 'o', selectedCards: [], outcome: 'blocked' });
  s.setPledge('captions');
  s.resetProgress(99);
  assert.equal(s.settings.contrast, 'high');
  assert.deepEqual(s.progress, { seed: 99, completed: [], results: {}, pledge: null });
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
  s.progress.completed.push('x');
  assert.equal(s.settings.textSize, 'm');
  assert.deepEqual(s.progress.completed, []);
});

test('store drops malformed saved chapter results', () => {
  const saved = JSON.stringify({ progress: { seed: 1, completed: ['sight', 'hearing'], results: {
    sight: { variantId: 'blind', onsetKey: 'disease', selectedCards: {}, outcome: 'independent' },
    hearing: { variantId: 'deaf-signer', onsetKey: 'congenital', selectedCards: ['board'], outcome: 'weird' },
    mobility: { variantId: 'manual', onsetKey: 'accident', selectedCards: ['ramp'], outcome: 'independent', features: ['ramp'] },
  } } });
  const s = createStore({ storage: memoryStorage({ [STORAGE_KEY]: saved }) });
  assert.deepEqual(Object.keys(s.progress.results), ['mobility']);
  assert.deepEqual(s.progress.completed, []);
});
