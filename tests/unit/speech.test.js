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

test('applyUrlParams handles seed and timers', () => {
  const store = createStore({ storage: memoryStorage() });
  applyUrlParams('?seed=42&timers=off', store);
  assert.equal(store.progress.seed, 42);
  assert.equal(store.settings.timers, 'off');
});

test('applyUrlParams handles who/onset/event', () => {
  const store = createStore({ storage: memoryStorage() });
  assert.deepEqual(applyUrlParams('?who=mobility&onset=disease&event=young-interview', store), { who: 'mobility', onset: 'disease', event: 'young-interview' });
  assert.deepEqual(applyUrlParams('?who=cat', store), {});
});

test('applyUrlParams ignores bad values', () => {
  const store = createStore({ storage: memoryStorage(), seed: 3 });
  assert.deepEqual(applyUrlParams('?timers=fast&seed=-1&onset=<x>&event=a b', store), {});
  assert.equal(store.settings.timers, 'normal');
  assert.equal(store.progress.seed, 3);
});

test('applyUrlParams passes allowed scene names only', () => {
  const store = createStore({ storage: memoryStorage() });
  assert.deepEqual(applyUrlParams('?scene=draw', store), { scene: 'draw' });
  assert.deepEqual(applyUrlParams('?scene=play', store), {});
});

test('applyUrlParams passes society=open for the single-event harness', () => {
  const store = createStore({ storage: memoryStorage() });
  assert.deepEqual(applyUrlParams('?event=big-sight&society=open', store), { event: 'big-sight', society: 'open' });
  assert.deepEqual(applyUrlParams('?society=wide', store), {});
});
