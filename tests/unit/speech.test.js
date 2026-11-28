import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSpeech } from '../../src/engine/speech.js';
import { DEFAULT_SETTINGS, createStore } from '../../src/engine/store.js';
import { applyUrlParams } from '../../src/engine/params.js';

function fakeSynth(voices) {
  const spoken = [];
  return {
    spoken,
    getVoices: () => voices,
    speak(u) { spoken.push(u); u.onend?.(); },
    cancel() { this.cancelled = (this.cancelled ?? 0) + 1; },
    addEventListener() {},
  };
}
class FakeUtt { constructor(text) { this.text = text; } }

test('speech unavailable without ko voice', async () => {
  const synth = fakeSynth([{ lang: 'en-US' }]);
  const s = createSpeech({ getSettings: () => DEFAULT_SETTINGS, synth, Utterance: FakeUtt });
  assert.equal(s.available, false);
  await s.speak('안녕');
  assert.deepEqual(synth.spoken, []);
});

test('speech speaks with ko voice', async () => {
  const ko = { lang: 'ko-KR', name: 'Yuna' };
  const synth = fakeSynth([{ lang: 'en-US' }, ko]);
  const s = createSpeech({ getSettings: () => DEFAULT_SETTINGS, synth, Utterance: FakeUtt });
  assert.equal(s.available, true);
  await s.speak('안녕', { rate: 1.5 });
  assert.equal(synth.spoken.length, 1);
  assert.equal(synth.spoken[0].text, '안녕');
  assert.equal(synth.spoken[0].lang, 'ko-KR');
  assert.equal(synth.spoken[0].voice, ko);
  assert.equal(synth.spoken[0].rate, 1.5);
});

test('speech is silent in screenReaderMode', async () => {
  const synth = fakeSynth([{ lang: 'ko-KR' }]);
  const s = createSpeech({ getSettings: () => ({ ...DEFAULT_SETTINGS, screenReaderMode: true }), synth, Utterance: FakeUtt });
  await s.speak('안녕');
  assert.deepEqual(synth.spoken, []);
});

test('speech is silent when speech setting off', async () => {
  const synth = fakeSynth([{ lang: 'ko-KR' }]);
  const s = createSpeech({ getSettings: () => ({ ...DEFAULT_SETTINGS, speech: false }), synth, Utterance: FakeUtt });
  await s.speak('안녕');
  assert.deepEqual(synth.spoken, []);
});

test('speech without synth is a safe no-op', async () => {
  const s = createSpeech({ getSettings: () => DEFAULT_SETTINGS, synth: undefined, Utterance: undefined });
  assert.equal(s.available, false);
  await s.speak('안녕');
  s.cancel();
});

function memoryStorage() {
  const d = {};
  return { getItem: (k) => d[k] ?? null, setItem: (k, v) => { d[k] = v; }, removeItem: (k) => { delete d[k]; } };
}

test('applyUrlParams handles seed, timers, start', () => {
  const store = createStore({ storage: memoryStorage() });
  const out = applyUrlParams('?seed=42&timers=off&start=hearing', store);
  assert.equal(store.progress.seed, 42);
  assert.equal(store.settings.timers, 'off');
  assert.deepEqual(out, { start: 'hearing' });
});

test('applyUrlParams ignores unknown start and bad values', () => {
  const store = createStore({ storage: memoryStorage(), seed: 3 });
  assert.deepEqual(applyUrlParams('?start=nope&timers=fast&seed=-1', store), {});
  assert.equal(store.settings.timers, 'normal');
  assert.equal(store.progress.seed, 3);
});

test('applyUrlParams reset clears progress', () => {
  const store = createStore({ storage: memoryStorage(), seed: 3 });
  store.recordChapter('sight', { variantId: 'a', onsetKey: 'b', selectedCards: [], outcome: 'blocked' });
  applyUrlParams('?reset=1', store);
  assert.deepEqual(store.progress.completed, []);
});

test('applyUrlParams passes allowed scene names only', () => {
  const store = createStore({ storage: memoryStorage() });
  assert.deepEqual(applyUrlParams('?scene=epilogue', store), { scene: 'epilogue' });
  assert.deepEqual(applyUrlParams('?scene=chapter', store), {});
});
