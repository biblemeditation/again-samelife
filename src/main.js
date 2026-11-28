// Boot: services, settings, first scene.
import { createStore, safeStorage } from './engine/store.js';
import { applySettings, announce } from './engine/a11y.js';
import { createRouter } from './engine/router.js';
import { createSpeech } from './engine/speech.js';
import { createSfx } from './engine/sfx.js';
import { applyUrlParams } from './engine/params.js';
import { h } from './engine/dom.js';
import { CONFIG } from './content/config.js';
import { titleScene } from './scenes/title.js';
import { openSettings } from './scenes/settings.js';
import { chapterScene } from './scenes/chapter/runner.js';

function placeholder(title, cls) {
  return (ctx) => {
    ctx.root.append(h('section', { class: `scene ${cls}` }, h('h2', { class: 'h2', text: title }),
      h('button', { class: 'btn', type: 'button', on: { click: () => ctx.go('epilogue') } }, '엔딩 보기')));
  };
}

function boot() {
  document.documentElement.lang = 'ko';
  const store = createStore({ storage: safeStorage() });
  const { start } = applyUrlParams(globalThis.location?.search, store);
  applySettings(store.settings);
  store.subscribe(applySettings);

  const getSettings = () => store.settings;
  const services = { store, announce, config: CONFIG, speech: createSpeech({ getSettings }), sfx: createSfx({ getSettings }) };
  const router = createRouter({
    root: document.getElementById('app'),
    scenes: {
      title: titleScene,
      prologue: placeholder('프롤로그', 'scene--prologue'),
      chapter: chapterScene,
      lottery: placeholder('다음 하루', 'scene--lottery'),
      epilogue: placeholder('엔딩', 'scene--epilogue'),
    },
    services,
  });

  const settingsButton = document.getElementById('open-settings');
  settingsButton.addEventListener('click', () => openSettings(services, settingsButton));

  if (start) router.go('chapter', { chapterId: start, step: 'intro' });
  else router.go('title');
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
