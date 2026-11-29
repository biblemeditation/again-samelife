// Boot: services, settings, first scene.
import { createStore, safeStorage } from './engine/store.js';
import { applySettings, announce } from './engine/a11y.js';
import { createRouter } from './engine/router.js';
import { createSpeech } from './engine/speech.js';
import { createSfx } from './engine/sfx.js';
import { applyUrlParams } from './engine/params.js';
import { CONFIG } from './content/config.js';
import { COPY } from './content/copy.js';
import { titleScene } from './scenes/title.js';
import { openSettings } from './scenes/settings.js';
import { chapterScene, setArtProvider } from './scenes/chapter/runner.js';
import { art } from './ui/art.js';
import { prologueScene } from './scenes/prologue.js';
import { lotteryScene } from './scenes/lottery.js';
import { epilogueScene } from './scenes/epilogue.js';
import { singleEventScene } from './scenes/life/single.js';

function boot() {
  document.documentElement.lang = 'ko';
  const store = createStore({ storage: safeStorage() });
  const { start, scene, event, who, onset, society } = applyUrlParams(globalThis.location?.search, store);
  applySettings(store.settings);
  store.subscribe(applySettings);

  const getSettings = () => store.settings;
  setArtProvider(art);
  const services = { store, announce, art, config: CONFIG, speech: createSpeech({ getSettings }), sfx: createSfx({ getSettings }) };
  const router = createRouter({
    root: document.getElementById('app'),
    scenes: {
      title: titleScene,
      prologue: prologueScene,
      chapter: chapterScene,
      lottery: lotteryScene,
      epilogue: epilogueScene,
      event: singleEventScene,
    },
    services,
    gameName: COPY.title,
  });

  const settingsButton = document.getElementById('open-settings');
  settingsButton.addEventListener('click', () => openSettings(services, settingsButton));

  if (event) router.go('event', { eventId: event, who, onset, society });
  else if (start) router.go('chapter', { chapterId: start, step: 'intro' });
  else if (scene) router.go(scene);
  else router.go('title');
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
