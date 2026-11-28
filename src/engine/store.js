// Settings and progress, persisted to localStorage when it is available.
import { randomSeed } from './rng.js';

export const STORAGE_KEY = 'same-day/v1';

export const DEFAULT_SETTINGS = Object.freeze({
  textSize: 'm',
  contrast: 'normal',
  theme: 'auto',
  reducedMotion: 'auto',
  sound: true,
  speech: true,
  screenReaderMode: false,
  timers: 'normal',
});

const ALLOWED = {
  textSize: ['s', 'm', 'l'],
  contrast: ['normal', 'high'],
  theme: ['auto', 'light', 'dark'],
  reducedMotion: ['auto', 'on', 'off'],
  timers: ['normal', 'extended', 'off'],
};

function isValidSetting(key, value) {
  if (!(key in DEFAULT_SETTINGS)) return false;
  if (ALLOWED[key]) return ALLOWED[key].includes(value);
  return typeof value === typeof DEFAULT_SETTINGS[key];
}

/** A storage object that never throws; falls back to memory. */
export function safeStorage(win = globalThis) {
  const memory = new Map();
  let real = null;
  try {
    real = win.localStorage ?? null;
  } catch {
    real = null;
  }
  return {
    getItem(key) {
      try {
        if (real) return real.getItem(key);
      } catch { /* blocked */ }
      return memory.has(key) ? memory.get(key) : null;
    },
    setItem(key, value) {
      memory.set(key, String(value));
      try {
        if (real) real.setItem(key, String(value));
      } catch { /* blocked */ }
    },
    removeItem(key) {
      memory.delete(key);
      try {
        if (real) real.removeItem(key);
      } catch { /* blocked */ }
    },
  };
}

function freshProgress(seed) {
  return { seed, completed: [], results: {}, pledge: null };
}

function readSaved(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function sanitizeSettings(saved) {
  const settings = { ...DEFAULT_SETTINGS };
  if (saved && typeof saved === 'object') {
    for (const [key, value] of Object.entries(saved)) {
      if (isValidSetting(key, value)) settings[key] = value;
    }
  }
  return settings;
}

const OUTCOMES = ['independent', 'assisted', 'blocked'];
const isStringArray = (v) => Array.isArray(v) && v.every((x) => typeof x === 'string');
function isValidResult(r) {
  return Boolean(r) && typeof r === 'object'
    && typeof r.variantId === 'string' && typeof r.onsetKey === 'string'
    && isStringArray(r.selectedCards) && OUTCOMES.includes(r.outcome)
    && (r.features === undefined || isStringArray(r.features));
}

function sanitizeProgress(saved, fallbackSeed) {
  const p = freshProgress(fallbackSeed);
  if (!saved || typeof saved !== 'object') return p;
  if (Number.isInteger(saved.seed) && saved.seed >= 0) p.seed = saved.seed;
  if (Array.isArray(saved.completed)) p.completed = saved.completed.filter((c) => typeof c === 'string');
  if (saved.results && typeof saved.results === 'object' && !Array.isArray(saved.results)) {
    for (const [id, r] of Object.entries(saved.results)) if (isValidResult(r)) p.results[id] = r;
  }
  p.completed = p.completed.filter((id) => id in p.results);
  if (typeof saved.pledge === 'string') p.pledge = saved.pledge;
  return p;
}

const clone = (v) => JSON.parse(JSON.stringify(v));

export function createStore({ storage = safeStorage(), seed } = {}) {
  const saved = readSaved(storage);
  let settings = sanitizeSettings(saved.settings);
  let progress = sanitizeProgress(saved.progress, seed ?? randomSeed());
  if (seed !== undefined && !saved.progress) progress.seed = seed;
  const listeners = new Set();

  function persist() {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify({ settings, progress }));
    } catch { /* ignore */ }
  }

  return {
    get settings() { return { ...settings }; },
    get progress() { return clone(progress); },
    setSetting(key, value) {
      if (!isValidSetting(key, value)) throw new Error(`Unknown setting: ${key}=${String(value)}`);
      settings = { ...settings, [key]: value };
      persist();
      for (const fn of listeners) fn({ ...settings });
    },
    recordChapter(chapterId, result) {
      if (!progress.completed.includes(chapterId)) progress.completed.push(chapterId);
      progress.results[chapterId] = clone(result);
      persist();
    },
    setPledge(id) {
      progress.pledge = id;
      persist();
    },
    resetProgress(newSeed = randomSeed()) {
      progress = freshProgress(newSeed);
      persist();
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
