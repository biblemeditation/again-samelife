// Scene state machine: one scene on screen at a time.
import { focusHeading } from './a11y.js';

export function createRouter({ root, scenes, services = {}, gameName = '다시, 같은 삶' }) {
  const GAME_NAME = gameName;
  let cleanup = null;
  let current = null;
  let rendering = false;

  function go(id, params = {}) {
    if (!scenes[id]) throw new Error(`Unknown scene: ${id}`);
    if (rendering) {
      queueMicrotask(() => go(id, params));
      return;
    }
    services.speech?.cancel?.();
    if (typeof cleanup === 'function') {
      try { cleanup(); } catch (err) { console.error(err); }
    }
    cleanup = null;
    root.replaceChildren();
    current = { id, params };
    document.title = GAME_NAME;
    const ctx = {
      ...services,
      root,
      params,
      go,
      setTitle(text) { document.title = text ? `${text} · ${GAME_NAME}` : GAME_NAME; },
    };
    rendering = true;
    try {
      cleanup = scenes[id](ctx) ?? null;
    } finally {
      rendering = false;
    }
    focusHeading(root);
  }

  return {
    go,
    current: () => (current ? { id: current.id, params: { ...current.params } } : null),
  };
}
