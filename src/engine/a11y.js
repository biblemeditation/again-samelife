// Accessibility helpers shared by every scene.

export function announce(text, { assertive = false } = {}) {
  if (typeof document === 'undefined' || !document.getElementById) return;
  const region = document.getElementById(assertive ? 'live-assertive' : 'live-polite');
  if (!region) return;
  region.textContent = '';
  setTimeout(() => { region.textContent = text; }, 50);
}

export function focusHeading(container) {
  const heading = container?.querySelector?.('h1, h2');
  if (!heading) return;
  if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
  heading.focus({ preventScroll: false });
}

export function isReducedMotion(settings, mql) {
  if (settings.reducedMotion === 'on') return true;
  if (settings.reducedMotion === 'off') return false;
  const query = mql ?? globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  return Boolean(query?.matches);
}

/** Scales a time limit by the player's timer setting. */
export function timerMs(baseMs, settings) {
  if (settings.timers === 'off') return Infinity;
  if (settings.timers === 'extended') return baseMs * 3;
  return baseMs;
}

export function applySettings(settings, root = document.documentElement) {
  root.setAttribute('data-text-size', settings.textSize);
  root.setAttribute('data-contrast', settings.contrast);
  if (settings.theme === 'auto') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', settings.theme);
  root.setAttribute('data-reduced-motion', String(isReducedMotion(settings)));
}
