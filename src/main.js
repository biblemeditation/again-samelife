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
import { art } from './ui/art.js';
import { prologueScene } from './scenes/prologue.js';
import { drawScene } from './scenes/life/draw.js';
import { playScene } from './scenes/life/play.js';
import { endingScene } from './scenes/life/ending.js';
import { societyScene } from './scenes/life/society.js';
import { finalScene } from './scenes/life/final.js';
import { singleEventScene } from './scenes/life/single.js';
import { teaserScene } from './scenes/life/teaser.js';

function boot() {
  document.documentElement.lang = 'ko';
  const store = createStore({ storage: safeStorage() });
  const { scene, event, who, onset, society } = applyUrlParams(globalThis.location?.search, store);
  applySettings(store.settings);
  store.subscribe(applySettings);

  const getSettings = () => store.settings;
  const services = { store, announce, art, config: CONFIG, speech: createSpeech({ getSettings }), sfx: createSfx({ getSettings }) };
  const router = createRouter({
    root: document.getElementById('app'),
    scenes: {
      title: titleScene,
      prologue: prologueScene,
      draw: drawScene,
      teaser: teaserScene,
      play: playScene,
      ending: endingScene,
      society: societyScene,
      final: finalScene,
      event: singleEventScene,
    },
    services,
    gameName: COPY.title,
  });

  const settingsButton = document.getElementById('open-settings');
  settingsButton.addEventListener('click', () => openSettings(services, settingsButton));

  if (event) router.go('event', { eventId: event, who, onset, society });
  else if (who) router.go('draw', { who, onset });
  else if (scene) router.go(scene);
  else router.go('title');
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
