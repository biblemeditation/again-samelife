// Boot: services, settings, first scene.
import { createStore, safeStorage } from './engine/store.js';
import { applySettings, announce } from './engine/a11y.js';
import { createRouter } from './engine/router.js';
import { titleScene } from './scenes/title.js';

function boot() {
  document.documentElement.lang = 'ko';
  const store = createStore({ storage: safeStorage() });
  applySettings(store.settings);
  store.subscribe(applySettings);

  const services = { store, announce };
  const router = createRouter({
    root: document.getElementById('app'),
    scenes: { title: titleScene },
    services,
  });
  router.go('title');
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
