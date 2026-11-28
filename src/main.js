// Boot: services, settings, first scene.
import { createStore, safeStorage } from './engine/store.js';
import { applySettings, announce } from './engine/a11y.js';
import { createRouter } from './engine/router.js';
import { createSpeech } from './engine/speech.js';
import { createSfx } from './engine/sfx.js';
import { applyUrlParams } from './engine/params.js';
import { h } from './engine/dom.js';
import { titleScene } from './scenes/title.js';
import { openSettings } from './scenes/settings.js';

function placeholder(title) {
  return (ctx) => {
    ctx.root.append(h('section', { class: 'scene' }, h('h2', { class: 'h2', text: title }),
      h('button', { class: 'btn', type: 'button', on: { click: () => ctx.go('title') } }, '처음으로')));
  };
}

function boot() {
  document.documentElement.lang = 'ko';
  const store = createStore({ storage: safeStorage() });
  const { start } = applyUrlParams(globalThis.location?.search, store);
  applySettings(store.settings);
  store.subscribe(applySettings);

  const getSettings = () => store.settings;
  const services = { store, announce, speech: createSpeech({ getSettings }), sfx: createSfx({ getSettings }) };
  const router = createRouter({
    root: document.getElementById('app'),
    scenes: { title: titleScene, prologue: placeholder('프롤로그') },
    services,
  });

  const settingsButton = document.getElementById('open-settings');
  settingsButton.addEventListener('click', () => openSettings(services, settingsButton));

  if (start) router.go('chapter', { chapterId: start, step: 'intro' });
  else router.go('title');
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
