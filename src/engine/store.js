// Settings and progress, persisted to localStorage when it is available.
import { randomSeed } from './rng.js';

export const STORAGE_KEY = 'same-day/v2';
export const LEGACY_KEY = 'same-day/v1';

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

/** 기록장: the people met, how stories ended ('arcId:ending'), the doors opened ('eventId.choiceId'). */
const RECORD_KEYS = ['met', 'stories', 'doors'];
const emptyRecord = () => ({ met: [], stories: [], doors: [] });

function freshProgress(seed) {
  return { seed, endingsSeen: [], pledge: null, record: emptyRecord() };
}

function readKey(storage, key) {
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

/** v2 if present; otherwise carry over only the settings from v1. */
function readSaved(storage) {
  const v2 = readKey(storage, STORAGE_KEY);
  if (v2) return v2;
  const v1 = readKey(storage, LEGACY_KEY);
  return v1 ? { settings: v1.settings } : {};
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

function sanitizeProgress(saved, fallbackSeed) {
  const p = freshProgress(fallbackSeed);
  if (!saved || typeof saved !== 'object') return p;
  if (Number.isInteger(saved.seed) && saved.seed >= 0) p.seed = saved.seed;
  if (Array.isArray(saved.endingsSeen)) p.endingsSeen = [...new Set(saved.endingsSeen.filter((e) => typeof e === 'string'))];
  if (typeof saved.pledge === 'string') p.pledge = saved.pledge;
  // Saved before the record book: it starts empty. Only strings are kept, once each.
  const r = saved.record;
  if (r && typeof r === 'object') for (const k of RECORD_KEYS) if (Array.isArray(r[k])) p.record[k] = [...new Set(r[k].filter((x) => typeof x === 'string'))];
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
    addEnding(id) {
      if (!progress.endingsSeen.includes(id)) progress.endingsSeen.push(id);
      persist();
    },
    /** Adds to the record book; what is already there stays once. */
    addRecord(entry = {}) {
      for (const k of RECORD_KEYS) for (const x of entry[k] ?? []) if (typeof x === 'string' && !progress.record[k].includes(x)) progress.record[k].push(x);
      persist();
    },
    setPledge(id) {
      progress.pledge = id;
      persist();
    },
    /** A new life next time: change the seed, keep the gallery and the pledge. */
    advanceSeed(newSeed = randomSeed()) {
      let next = newSeed >>> 0;
      if (next === progress.seed) next = (next + 1) >>> 0;
      progress = { ...progress, seed: next };
      persist();
    },
    resetProgress(newSeed = randomSeed()) {
      progress = { ...freshProgress(newSeed), endingsSeen: progress.endingsSeen, record: progress.record };
      persist();
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
