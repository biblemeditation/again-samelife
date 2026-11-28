# 「다시, 같은 하루」 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Korean disability-awareness web game described in the spec: 4 chapters (sight, hearing, mobility, developmental) that each run meet → skill → barrier → redesign → replay → who-else-benefited → reveal, framed by a stats-weighted "draw" (1in8b homage), shipped as one self-contained HTML file plus an artifact variant.

**Architecture:** Vanilla ES modules in `src/` (no framework), split into a tiny engine (router, store, a11y, speech, sfx), pure game logic (`src/logic`, unit-tested in Node), data-only content (`src/content`, validated by tests), and DOM scenes (`src/scenes`). `scripts/build.js` bundles with esbuild into a single inline HTML file for two targets: `standalone` (full document, works from file:// or any static host) and `artifact` (fragment without doctype/html/head/body, per claude.ai artifact contract).

**Tech Stack:** Node 22, esbuild 0.24.0 (bundle only), Node built-in test runner (`node --test`) for unit tests, pre-installed Playwright (`require('playwright')`, do NOT install another) + axe-core 4.10.2 for E2E and accessibility checks. Google Fonts only external resource. Recraft (proxy-authenticated, `external.api.recraft.ai`) for illustrations.

**Spec:** `docs/design.md` (Korean). Section numbers below (§5.2 etc.) refer to it.

## Global Constraints

- All UI copy Korean, `<html lang="ko">`; plain short sentences; personas labelled "가상의 인물".
- Never use in content: 장애우, 장애자, 정상인, 극복, 앓다/앓는, 장님, 벙어리, 귀머거리, 절름발이, 불구 — except inside quotes ('…' or ‘…’) when teaching the correct term (§2.1, §5.4).
- Every number on screen comes from `src/content/facts.js` with source + year; press-only figures carry `basis: '보도 기준'` (§2.2, §9).
- Barrier segments 60–90 s, always skippable; timers obey settings `timers: 'normal'|'extended'|'off'` (extended ×3, off = no limit) (§2.3, §6).
- Every interactive element has an accessible name EXCEPT the chapter-1 barrier kiosk buttons when `CONFIG.intentionalBarrierLabels === true` (default true); then their accessible name is exactly `버튼` (§5.2 ch1, §11).
- `screenReaderMode` on → game TTS silent, screen-curtain visuals skipped, instructions phrased for the user's own screen reader (§6).
- No flashing > 3/s; reduced motion via `prefers-reduced-motion` and the `reducedMotion: 'auto'|'on'|'off'` setting (§6).
- Touch targets ≥ 44×44 px; contrast ≥ 4.5:1; no horizontal page scroll at 360 px wide, including at text size `l` (§3, §6).
- Artifact target: no `<a download>`, no Web Share, no `alert/confirm/prompt`, no external scripts; fonts from fonts.googleapis.com only; every `localStorage` access in try/catch (artifact page contract).
- Visual system (§7, refined): signage/wayfinding look. Tokens: ground cool off-white `#F6F7F4`, ink navy `#14213D`, tactile yellow `#FFC800` (accent, used boldly in one place per screen: tactile-dot motif / primary action), signal teal `#0E7C7B`, muted `#5B6475`; dark theme ground `#0F1626`, ink `#EEF1F6`, same yellow. Fonts: `Black Han Sans` (title, chapter titles, big numbers only), `IBM Plex Sans KR` (body/UI), `Gowun Batang` (first-person narration only); each with system fallback stack.
- Commit after every task with message ending in the session's attribution lines; no model identifiers in code or commits.

## Review Focus

1. **Screen-reader user plays with game TTS on** → expect no double speech: `screenReaderMode` makes `speech.speak` a no-op (Task 2 test `speech is silent in screenReaderMode`).
2. **Storage blocked or corrupted** (artifact preview, private window, bad JSON from an older version) → expect the game to start with defaults, never crash (Task 1 tests `store survives throwing storage`, `store ignores corrupted JSON`).
3. **`timers: 'off'`** → expect kiosk never auto-resets, waiting room never auto-misses, notice never times out (Task 7/8/10 tests with `timeoutMs: Infinity`).
4. **360 px phone + text size `l`** → expect no horizontal scroll in kiosk, map, notice and card grid (Task 12 test `no horizontal overflow at 360px large text`).
5. **Browser with no Korean TTS voice** (most headless/Linux, some Android) → expect captions-only play, never an English voice reading Korean (Task 2 test `speech unavailable without ko voice`).

---

## File Structure

```
disability-game/
  package.json                 type: module; scripts build / test:unit / test:e2e / test
  .gitignore                   node_modules, dist
  index.template.html          shell with <!--STYLES--> <!--SCRIPT--> placeholders
  scripts/build.js             esbuild bundle → dist/same-day.html + dist/same-day.artifact.html
  scripts/serve.js             static server for dist/ (used by E2E)
  styles/tokens.css            color/type tokens, themes, text sizes, high contrast
  styles/base.css              layout, buttons, cards, dialog, tactile motif, focus
  styles/scenes.css            kiosk, phone, waiting room, map, notice, epilogue
  src/main.js                  boot: store, services, URL params, router, first scene
  src/engine/dom.js            h(), svgFrom()
  src/engine/rng.js            createRng, randomSeed, weightedPick
  src/engine/store.js          settings + progress persistence
  src/engine/a11y.js           announce, focusHeading, isReducedMotion, timerMs, applySettings
  src/engine/router.js         scene state machine
  src/engine/speech.js         Web Speech wrapper (ko only)
  src/engine/sfx.js            Web Audio synthesized effects
  src/content/config.js        CONFIG (campaign blanks, intentionalBarrierLabels, build target)
  src/content/facts.js         FACTS
  src/content/registry.js      REGISTRY (15 types) + chapterWeights()
  src/content/copy.js          COPY (title, prologue, lottery, epilogue, pledges, reading list)
  src/content/validate.js      validateChapter(), findForbiddenTerms()
  src/content/chapters/index.js  CHAPTERS (ordered array)
  src/content/chapters/{sight,hearing,mobility,develop}.js
  src/logic/lottery.js         drawPersona, drawNextChapter
  src/logic/solutions.js       toggleCard, evaluate, helpedPeople
  src/logic/epilogue.js        epilogueModel
  src/logic/kiosk.js           ch1 kiosk reducer
  src/logic/waiting-room.js    ch2 call schedule + judging
  src/logic/route.js           ch3 map + trip
  src/logic/notice.js          ch4 rewrite scoring
  src/ui/widgets.js            button, skipButton, narration, factCard, personaCard
  src/ui/people-grid.js        prologue 100-person grid
  src/ui/share-card.js         canvas pledge card
  src/ui/art.js                illustration registry (imports SVG as text)
  src/scenes/title.js, settings.js, prologue.js, lottery.js, epilogue.js
  src/scenes/chapter/runner.js       step machine + session
  src/scenes/chapter/shared.js       intro, design, helped, reveal renderers
  src/scenes/chapter/{sight,hearing,mobility,develop}.js  skill/barrier/replay(/design)
  assets/illustrations/*.svg
  tests/unit/*.test.js
  tests/e2e/helpers.js, *.test.js
  README.md                    운영자용: 실행, 문구 수정, 설정, 배포
```

Session-wide interface contracts (all tasks rely on these names):

- Scene: `(ctx) => (void | () => void)`; `ctx = { root, params, go(id, params?), setTitle(text), store, speech, sfx, announce, config }`.
- Scene ids: `'title' | 'prologue' | 'chapter' | 'lottery' | 'epilogue'`. `'chapter'` params: `{ chapterId, step }`.
- Chapter steps: `STEPS = ['intro','skill','barrier','design','replay','helped','reveal']`.
- Chapter module (`src/scenes/chapter/<id>.js`) default export: `{ skill(ctx, api), barrier(ctx, api), replay(ctx, api), design?(ctx, api) }`; `api = { chapter, persona, selected: string[], result: EvalResult|null, next(), setSelected(ids), setResult(r) }`.

---

### Task 1: Scaffold, build pipeline, engine core

**Files:**
- Create: `package.json`, `.gitignore`, `index.template.html`, `scripts/build.js`, `scripts/serve.js`, `styles/tokens.css`, `styles/base.css`, `styles/scenes.css` (empty stub), `src/main.js`, `src/engine/{dom,rng,store,a11y,router}.js`, `src/scenes/title.js` (placeholder heading + start button)
- Test: `tests/unit/rng.test.js`, `tests/unit/store.test.js`, `tests/unit/router.test.js`, `tests/e2e/helpers.js`, `tests/e2e/smoke.test.js`

**Interfaces:**
- Produces:
  - `h(tag: string, attrs?: object, ...children: (Node|string|null|false)[]): HTMLElement` — attrs: `class`, `text`, `on: {event: fn}`, `aria-*`, `data-*`, other attributes; `true` → empty attribute, `false/null/undefined` → omitted. No `innerHTML` path.
  - `svgFrom(markup: string, { label?: string }): SVGElement` — label → `role="img"` + `aria-label`; else `aria-hidden="true"` + `focusable="false"`.
  - `createRng(seed: number): () => number` (mulberry32, [0,1)); `randomSeed(): number` (uint32); `weightedPick(items: {weight:number}[], rng): item` — throws `Error('weightedPick: no positive weights')`.
  - `STORAGE_KEY = 'same-day/v1'`; `DEFAULT_SETTINGS = { textSize:'m', contrast:'normal', theme:'auto', reducedMotion:'auto', sound:true, speech:true, screenReaderMode:false, timers:'normal' }`.
  - `safeStorage(win = globalThis): {getItem, setItem, removeItem}` — never throws, in-memory fallback.
  - `createStore({ storage, seed? }): Store` with `settings` (copy), `setSetting(key, value)` (throws `Error('Unknown setting: <key>')` on unknown key or wrong value type), `progress` (copy: `{ seed, completed: string[], results: {[chapterId]: ChapterResult}, pledge: string|null }`), `recordChapter(id, result)`, `setPledge(id)`, `resetProgress(seed)`, `subscribe(fn): unsubscribe`. `ChapterResult = { variantId, onsetKey, selectedCards: string[], outcome: 'independent'|'assisted'|'blocked' }`.
  - `announce(text, { assertive = false } = {})` writes into `#live-polite` / `#live-assertive` (clear, then set after 50 ms); `focusHeading(container)`; `isReducedMotion(settings, mql?)`; `timerMs(baseMs, settings)` → base | base×3 | `Infinity`; `applySettings(settings, root = document.documentElement)` sets `data-text-size`, `data-contrast`, `data-theme` (removed when `'auto'`), `data-reduced-motion` (`'true'|'false'`).
  - `createRouter({ root, scenes, services }): { go(id, params = {}), current(): {id, params} }`. `go` calls `services.speech?.cancel()`, runs previous cleanup, `root.replaceChildren()`, renders, `focusHeading(root)`, sets `document.title` to `"<title> · 다시, 같은 하루"` or `"다시, 같은 하루"`. A `go` issued while rendering is deferred with `queueMicrotask`. Unknown id throws `Error('Unknown scene: <id>')`.
  - Build: `node scripts/build.js` writes `dist/same-day.html` (full document) and `dist/same-day.artifact.html` (same content minus `<!doctype>`, `<html>`, `<head>`, `<body>` wrapper tags; keeps `<title>`, `<meta name="claude:viewport-fit-sides" content="cover">`, font `<link>`, `<style>`, markup, `<script>`). esbuild: `bundle: true, format: 'iife', target: 'es2020', loader: { '.svg': 'text' }, define: { __SAME_DAY_TARGET__: '"standalone"' | '"artifact"' }`.
  - Shell markup (both targets): `<header class="topbar">` with game name and a `설정` button (`id="open-settings"`), `<main id="app">`, `<div id="live-polite" class="sr-only" aria-live="polite">`, `<div id="live-assertive" class="sr-only" aria-live="assertive">`, `<dialog id="settings-dialog">`.
  - `tests/e2e/helpers.js`: `startServer(): Promise<{url, close}>` (spawns `scripts/serve.js` on port 0), `openGame(query = ''): Promise<{browser, page, close}>` (chromium, viewport 1280×800, deviceScaleFactor 1), `runAxe(page, { exclude = [] } = {}): Promise<Violation[]>` (injects `node_modules/axe-core/axe.min.js`, runs wcag2a/wcag2aa/wcag21aa/wcag22aa tags).

- [ ] **Step 1: `git init`, write `package.json`** with `"type": "module"`, devDependencies pinned `"esbuild": "0.24.0"`, `"axe-core": "4.10.2"`, scripts: `"build": "node scripts/build.js"`, `"test:unit": "node --test tests/unit/"`, `"test:e2e": "npm run build && node --test --test-concurrency=1 tests/e2e/"`, `"test": "npm run test:unit && npm run test:e2e"`. Run `npm install`. Expected: installs 2 packages, no playwright installed.
- [ ] **Step 2: Write failing unit tests**

```js
// tests/unit/rng.test.js
test('createRng is deterministic per seed', () => {
  const a = createRng(42), b = createRng(42);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
  assert.ok([...Array(1000)].map(createRng(7)).every(v => v >= 0 && v < 1));
});
test('weightedPick respects weights and throws on zero total', () => {
  const items = [{ id: 'a', weight: 1 }, { id: 'b', weight: 0 }];
  assert.equal(weightedPick(items, () => 0.99).id, 'a');
  assert.equal(weightedPick([{id:'x',weight:3},{id:'y',weight:1}], () => 0.74).id, 'x');
  assert.equal(weightedPick([{id:'x',weight:3},{id:'y',weight:1}], () => 0.76).id, 'y');
  assert.throws(() => weightedPick([{ weight: 0 }], () => 0.5), /no positive weights/);
});
// tests/unit/store.test.js
test('store persists settings and progress', ...)            // setSetting('textSize','l') → new store on same storage reads 'l'
test('store rejects unknown setting keys and bad types', ...) // setSetting('nope',1) throws /Unknown setting/; setSetting('sound','yes') throws
test('store survives throwing storage', ...)                  // storage whose getItem/setItem throw → settings equal DEFAULT_SETTINGS, setSetting works in memory
test('store ignores corrupted JSON', ...)                     // storage.getItem returns '{oops' → defaults, no throw
test('recordChapter appends completed once', ...)             // record 'sight' twice → completed deepEqual ['sight']
test('resetProgress keeps settings, clears progress', ...)
// tests/unit/router.test.js  (fake root: { replaceChildren(){}, querySelector(){ return null } }; stub document.title via globalThis.document = { title: '' })
test('router runs cleanup of previous scene', ...)
test('router throws on unknown scene', ...)                   // /Unknown scene: nope/
test('router cancels speech on navigation', ...)
test('go during render is deferred', ...)                     // scene A calls ctx.go('b') synchronously → after await Promise.resolve(), current().id === 'b' and A's render finished first
```

- [ ] **Step 3: Run** `npm run test:unit` — Expected: FAIL (modules missing).
- [ ] **Step 4: Implement** `src/engine/{dom,rng,store,a11y,router}.js` per Interfaces. Store merges saved settings over `DEFAULT_SETTINGS` key-by-key, dropping unknown keys and values of the wrong type.
- [ ] **Step 5: Run** `npm run test:unit` — Expected: PASS.
- [ ] **Step 6: Implement shell + build:** `index.template.html`, `styles/tokens.css` (all tokens from Global Constraints on bare `:root`; dark under `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {…} }` and `:root[data-theme="dark"]`; `[data-contrast="high"]` overrides ink to pure `#000`/`#fff` and borders 2px; `[data-text-size="s"|"m"|"l"]` → root font-size 15/17/20px), `styles/base.css` (body background token, side gutter `max(16px, env(safe-area-inset-left, 0px))` both sides, visible `:focus-visible` 3px yellow+navy outline, `.sr-only`, `.btn` min 44px, `@media (prefers-reduced-motion: reduce)` and `[data-reduced-motion="true"]` kill transitions/animations), `src/main.js` (create store with `safeStorage()`, `applySettings`, router with `title` scene), `src/scenes/title.js` (h1 `다시, 같은 하루`, subtitle, `시작하기` button), `scripts/build.js`, `scripts/serve.js`.
- [ ] **Step 7: Write E2E smoke test** `tests/e2e/smoke.test.js`: `title renders and is axe-clean` — page h1 text `다시, 같은 하루`; `document.documentElement.lang === 'ko'`; `runAxe(page)` returns `[]`. And `artifact build has no document wrapper` — read `dist/same-day.artifact.html`; assert it does not match `/<!doctype|<html|<head|<body/i` and contains `<title>`.
- [ ] **Step 8: Run** `npm run test:e2e` — Expected: PASS (2 tests).
- [ ] **Step 9: Commit** `feat: scaffold game shell, build pipeline and engine core`.

---

### Task 2: Settings dialog, speech, sound

**Files:**
- Create: `src/engine/speech.js`, `src/engine/sfx.js`, `src/scenes/settings.js`
- Modify: `src/main.js` (services, URL params, settings button), `src/scenes/title.js` (settings entry + screen-reader question)
- Test: `tests/unit/speech.test.js`, `tests/e2e/settings.test.js`

**Interfaces:**
- Consumes: `createStore`, `applySettings`, `h` (Task 1).
- Produces:
  - `createSpeech({ getSettings, synth = globalThis.speechSynthesis, Utterance = globalThis.SpeechSynthesisUtterance }): { readonly available: boolean, speak(text, { rate = 1 } = {}): Promise<void>, cancel() }` — `available` true only if `synth` exists and some voice has `lang` starting `ko` (re-checked on `voiceschanged`). `speak` resolves immediately without speaking when `!available || !settings.speech || settings.screenReaderMode`. Uses the ko voice, `lang = 'ko-KR'`.
  - `createSfx({ getSettings, AudioCtx = globalThis.AudioContext }): { play(name) }` — names `'tap'|'success'|'fail'|'step'|'chime'|'buzz'`; lazy context on first call; no-op when `!settings.sound` or no AudioContext; unknown name → no-op.
  - `openSettings(services)` in `src/scenes/settings.js`: populates and `showModal()`s `#settings-dialog` with labelled controls (radio groups for textSize s/m/l, theme auto/light/dark, timers normal/extended/off; checkboxes for high contrast, reduced motion (`'on'` when checked, `'auto'` when unchecked), sound, speech, screenReaderMode). Each change → `store.setSetting` → `applySettings`. Close button `닫기`; Esc closes; focus returns to opener.
  - URL params (standalone only; ignored if absent): `?seed=<uint>` → `store.resetProgress(seed)`; `?reset=1` → reset progress; `?timers=off|extended|normal` → setting; `?start=<chapterId>` → first scene is `chapter {chapterId, step:'intro'}`. Implemented as `applyUrlParams(search: string, store): { start?: string }` exported from `src/main.js`'s helper `src/engine/params.js`.
  - Title screen asks once: "스크린리더를 쓰고 있나요?" with buttons `네, 쓰고 있어요` / `아니요` → sets `screenReaderMode`, then shows `시작하기` (→ `prologue`).

- [ ] **Step 1: Write failing tests**

```js
// tests/unit/speech.test.js — fake synth: { getVoices: () => voices, speak: u => spoken.push(u.text), cancel(){}, addEventListener(){} }
test('speech unavailable without ko voice', async () => {
  const s = createSpeech({ getSettings: () => DEFAULT_SETTINGS, synth: fakeSynth([{ lang: 'en-US' }]), Utterance: FakeUtt });
  assert.equal(s.available, false);
  await s.speak('안녕');
  assert.deepEqual(spoken, []);
});
test('speech speaks with ko voice', ...)                // voices [{lang:'ko-KR'}] → spoken ['안녕'], utterance.lang 'ko-KR'
test('speech is silent in screenReaderMode', ...)       // settings {...DEFAULT_SETTINGS, screenReaderMode:true} → spoken []
test('speech is silent when speech setting off', ...)
test('applyUrlParams handles seed, timers, start', ...) // '?seed=42&timers=off&start=hearing' → store.progress.seed 42, settings.timers 'off', returns {start:'hearing'}; unknown chapter id in start → returns {}
```

- [ ] **Step 2: Run** `npm run test:unit` — Expected: FAIL.
- [ ] **Step 3: Implement** `speech.js`, `sfx.js`, `src/engine/params.js` (`applyUrlParams`; valid start ids are the four chapter ids as a local constant until Task 3 provides `CHAPTERS`).
- [ ] **Step 4: Run** `npm run test:unit` — Expected: PASS.
- [ ] **Step 5: Implement** `settings.js`, wire `#open-settings`, title-screen question.
- [ ] **Step 6: Write E2E** `tests/e2e/settings.test.js`: `settings dialog changes html attributes` — open via keyboard (Tab to `설정`, Enter), choose text size 크게 → `html[data-text-size="l"]`; tick 고대비 → `html[data-contrast="high"]`; reload → attributes persist; Esc closes and focus is back on `설정`; `runAxe` on open dialog returns `[]`.
- [ ] **Step 7: Run** `npm run test:e2e` — Expected: PASS.
- [ ] **Step 8: Commit** `feat: settings dialog, speech and sound services`.

---

### Task 3: Content layer and validators

**Files:**
- Create: `src/content/{config,facts,registry,copy,validate}.js`, `src/content/chapters/index.js` (exports `CHAPTERS = []` for now, filled by Tasks 7–10)
- Modify: `src/engine/params.js` (valid start ids from `CHAPTERS` ids ∪ the four ids)
- Test: `tests/unit/content.test.js`

**Interfaces:**
- Produces:
  - `CONFIG = { campaign: { name: '', url: '', hashtag: '' }, intentionalBarrierLabels: true, target: typeof __SAME_DAY_TARGET__ !== 'undefined' ? __SAME_DAY_TARGET__ : 'standalone' }`.
  - `FACTS: Record<id, { id, short: string, text: string, source: string, year: number, url: string, basis?: '보도 기준' }>` with exactly these ids and values from spec §2.2: `who-1in6` (13억 명, 6명 중 1명, WHO 2022), `kr-registered` (263만 1천 명, 5.1%, 65세 이상 55.3%, 보건복지부 2025), `kr-types` (지체 43.0%, 청각 16.8%, 시각 9.4%), `kr-new-hearing` (신규 등록 중 청각 31.7%), `kr-acquired` (후천적 88.1%, 질환 58.1%, 사고 29.9%, 2023 실태조사), `braille-literacy` (13.7% + 학습 중 2.6%, basis 보도 기준), `blind-share` (전맹 12%대, basis 보도 기준), `lowfloor-bus` (44.4%, 서울 71%, 울산 18.7%, 국토교통부 2025), `mobility-impaired` (1,613만 명, 31.5%), `kiosk-law` (2026.1.28까지 단계적 의무, 휠체어 이용자 78.5%), `ksl-law` (2016 한국수화언어법), `relay-107` (손말이음센터 107), `simulation-research` (Silverman et al. 2015), `easy-read` (쉬운 정보: 쉬운 단어·짧은 문장·큰 글씨·그림, 국립장애인도서관 「발달장애인용 읽기 쉬운 책 개발 지침」), `registered-vs-who` (등록 기준 5.1% vs WHO '상당한 장애' 16%: 정의가 다름). URLs: the source URLs listed in the spec conversation (mohw.go.kr press releases, who.int publication page, newsis/khan for 교통약자, korea.kr for kiosk, mcst.go.kr for 한국수어).
  - `REGISTRY = { year, source, url, types: [{ key, label, percent, chapter?: 'sight'|'hearing'|'mobility'|'develop' }] }` — all 15 legal types. Use 2024 MOHW figures; if the per-type 2024 table cannot be found, use 2023 (지체 43.7, 청각 16.4, 시각 9.4, 뇌병변 9.1, 지적 8.7, …) and set `year: 2023`. Mapping: 지체→mobility, 청각→hearing, 시각→sight, 지적+자폐성→develop.
  - `chapterWeights(registry, chapterIds: string[]): Record<string, number>` — sum of `percent` per mapped chapter, only for ids given.
  - `COPY = { title, subtitle, disclaimer, srQuestion, prologue: { lines: string[] }, lottery: { heading, note, otherTypesNote, stopEarly }, epilogue: { closing: '그 사람은 그대로였습니다. 바뀐 건 세상이었습니다.', diversity, limits, again }, pledges: [{ id, text }] (5 from §5.4), reading: [{ title, author, year, note }] (4 books + WHO + 107 from §5.4) }`.
  - `validateChapter(chapter, facts = FACTS): string[]` — returns error strings; rules: `id` in four ids; `persona.variants` non-empty with positive weights and unique ids; `persona.onsets` non-empty positive weights; `ox.answer` boolean and `ox.factId` in facts; `budget` integer; if `designMode !== 'rewrite'`: exactly 6 cards, `budget === 3`, ≥2 `good`, ≥1 `partial`, ≥1 `bad`; if `'rewrite'`: exactly 3 cards, `budget === 1`, ≥1 good, `rewrite.items.length >= 3` each with exactly one `easiest`; card ids unique; every `card.helps` id in `beneficiaries`; every `card.factId` / `reveal.factIds` in facts; every `replay.requires[variantId]` key is a variant id and every feature is supplied by some good card's `features` (or `'easy-notice'` for rewrite mode); `outcomes` has `independent`, `assisted`, `blocked` strings.
  - `findForbiddenTerms(value: unknown): { term, path, excerpt }[]` — walks strings in nested objects/arrays; terms from Global Constraints; an occurrence wrapped in `'…'` or `‘…’` is allowed.

- [ ] **Step 1: Write failing tests**

```js
// tests/unit/content.test.js
test('every fact has source, year and https url', () => {
  for (const f of Object.values(FACTS)) { assert.ok(f.source && f.year >= 2006 && /^https:\/\//.test(f.url), f.id); }
});
test('registry has 15 types summing to ~100', () => {
  assert.equal(REGISTRY.types.length, 15);
  const sum = REGISTRY.types.reduce((s, t) => s + t.percent, 0);
  assert.ok(sum > 99 && sum < 101, String(sum));
});
test('chapterWeights sums mapped types', () => {
  const w = chapterWeights(REGISTRY, ['mobility', 'develop']);
  assert.deepEqual(Object.keys(w).sort(), ['develop', 'mobility']);
  assert.ok(w.mobility > w.develop);
});
test('findForbiddenTerms flags bare terms, allows quoted teaching', () => {
  assert.equal(findForbiddenTerms({ a: '장애를 극복한 사람' }).length, 1);
  assert.equal(findForbiddenTerms(["'장애우' 대신 '장애인'"]).length, 0);
});
test('COPY and FACTS contain no forbidden terms', () => {
  assert.deepEqual(findForbiddenTerms(COPY), []);
  assert.deepEqual(findForbiddenTerms(FACTS), []);
});
test('validateChapter reports structural errors', () => {
  assert.ok(validateChapter({ id: 'nope' }).length > 0);
});
test('every chapter in CHAPTERS validates and is clean', () => {
  for (const c of CHAPTERS) { assert.deepEqual(validateChapter(c), [], c.id); assert.deepEqual(findForbiddenTerms(c), [], c.id); }
});
```

- [ ] **Step 2: Run** `npm run test:unit` — Expected: FAIL.
- [ ] **Step 3: Look up** the 2024 per-type registered-disability table (WebSearch "2024년 등록장애인 현황 장애유형별" on mohw.go.kr / koddi.or.kr); record whichever year you can verify.
- [ ] **Step 4: Implement** the five content modules and `chapters/index.js`.
- [ ] **Step 5: Run** `npm run test:unit` — Expected: PASS.
- [ ] **Step 6: Commit** `feat: content layer (facts, registry, copy) with validators`.

---

### Task 4: Pure game logic — lottery, solutions, epilogue model

**Files:**
- Create: `src/logic/{lottery,solutions,epilogue}.js`
- Test: `tests/unit/lottery.test.js`, `tests/unit/solutions.test.js`, `tests/unit/epilogue.test.js` (use a fixture chapter object in the test file matching the Task 3 schema)

**Interfaces:**
- Consumes: `weightedPick` (Task 1), `chapterWeights` (Task 3).
- Produces:
  - `drawPersona(chapter, rng): { variantId, variant, onsetKey, onset }`.
  - `drawNextChapter(remainingIds: string[], weights: Record<string, number>, rng): string | null` — `null` when empty; ids with no weight get weight 1.
  - `toggleCard(selected: string[], cardId: string, budget: number): string[]` — remove if present; add if `selected.length < budget`; else return `selected` unchanged (same reference).
  - `evaluate(chapter, variantId, selectedIds, extraFeatures: string[] = []): EvalResult` where `EvalResult = { outcome: 'independent'|'assisted'|'blocked', features: string[], missing: string[] }`. Features = union of selected cards' `features` (all qualities) + `extraFeatures`. `missing` = `replay.requires[variantId]` minus features. Outcome: `missing.length === 0` → independent; else any selected card with quality `good`/`partial` → assisted; else blocked.
  - `helpedPeople(chapter, selectedIds): Beneficiary[]` — unique, in `chapter.beneficiaries` order, from selected cards' `helps`.
  - `epilogueModel(progress, chapters): { completedCount, people: [{ chapterId, name, label, outcome }], changes: string[] /* selected good+partial card titles */, helpedCount: number /* unique beneficiaries across chapters */ }` — only chapters in `progress.completed`, in completion order.

- [ ] **Step 1: Write failing tests**

```js
test('drawPersona uses variant and onset weights', () => {
  const p = drawPersona(fixture, () => 0.0);   // first variant, first onset
  assert.equal(p.variantId, fixture.persona.variants[0].id);
  assert.equal(drawPersona(fixture, () => 0.999).variantId, fixture.persona.variants.at(-1).id);
});
test('drawNextChapter returns null when none remain', () => assert.equal(drawNextChapter([], {}, () => 0.5), null));
test('drawNextChapter weights by registry', () => {
  assert.equal(drawNextChapter(['mobility', 'hearing'], { mobility: 43, hearing: 17 }, () => 0.70), 'mobility');
  assert.equal(drawNextChapter(['mobility', 'hearing'], { mobility: 43, hearing: 17 }, () => 0.72), 'hearing');
});
test('toggleCard enforces budget', () => {
  const s = ['a', 'b', 'c'];
  assert.equal(toggleCard(s, 'd', 3), s);
  assert.deepEqual(toggleCard(s, 'b', 3), ['a', 'c']);
  assert.deepEqual(toggleCard([], 'a', 3), ['a']);
});
test('evaluate: all required features → independent', ...)   // fixture requires {blind:['voice']}; select voice card → {outcome:'independent', missing:[]}
test('evaluate: partial card only → assisted', ...)
test('evaluate: bad card only → blocked', ...)
test('evaluate: variant changes requirement', ...)            // low-vision requires ['magnify']; selecting voice only → assisted, missing ['magnify']
test('evaluate: extraFeatures satisfy requirement', ...)      // evaluate(fx,'x',[],['easy-notice']) with requires {x:['easy-notice']} → independent
test('helpedPeople is unique and ordered', ...)
test('epilogueModel counts unique helped people across chapters', ...)
test('epilogueModel with one chapter completed', ...)         // completedCount 1, people length 1
```

- [ ] **Step 2: Run** `npm run test:unit` — Expected: FAIL.
- [ ] **Step 3: Implement** the three modules.
- [ ] **Step 4: Run** `npm run test:unit` — Expected: PASS.
- [ ] **Step 5: Commit** `feat: lottery, solution evaluation and epilogue model`.

---

### Task 5: Chapter runner and shared chapter steps

**Files:**
- Create: `src/scenes/chapter/runner.js`, `src/scenes/chapter/shared.js`, `src/ui/widgets.js`, `src/scenes/chapter/placeholder.js`
- Modify: `src/main.js` (register `chapter` scene), `styles/base.css` (card grid, persona card, fact card)
- Test: `tests/e2e/chapter-flow.test.js`

**Interfaces:**
- Consumes: `CHAPTERS`, `FACTS`, `drawPersona`, `toggleCard`, `evaluate`, `helpedPeople`, `createRng`, store.
- Produces:
  - `STEPS` (exported from runner). `chapterScene(ctx)` handles `params: { chapterId, step }`. Session per chapter kept in a module-level `Map` keyed by chapterId: `{ persona, selected: [], result: null }`, created on `intro` using `createRng(store.progress.seed + chapterIndex)`. Step order follows `STEPS`; `api.next()` → next step; after `reveal`, `store.recordChapter(id, { variantId, onsetKey, selectedCards, outcome })` then `go('lottery')` if any chapter not completed else `go('epilogue')`.
  - Module lookup: `MODULES = { sight, hearing, mobility, develop }`, falling back to `placeholder` (each of skill/barrier/replay renders an h2 `준비 중인 장면` and a `다음` button) until Tasks 7–10 replace entries.
  - Every step screen has: h2 step heading, a progress line `"<label> · <n>/7"` rendered as a tactile linear-block bar (`role="progressbar"`, `aria-valuenow`), content, primary button. Barrier steps get `skipButton` (`이 장면 건너뛰기`).
  - `renderIntro(ctx, api)`: OX question (two buttons `맞다` / `아니다`, choice stored in session, no answer shown), then persona card (`personaCard`) with fields 이름, 나이, 하는 일, 좋아하는 것, 쓰는 도구, 장애가 생긴 때 (from onset label), variant description, line `이 인물은 실제 통계와 공개된 당사자 경험을 참고해 만든 가상의 인물입니다.`, then `intro.lines` in narration style.
  - `renderDesign(ctx, api)`: heading `설계자가 되어 바꾸기`, counter `"<n>/<budget>장 선택"` (aria-live polite), cards as toggle buttons (`aria-pressed`), selecting shows that card's `feedback` inline below it; when full, unselected cards get `aria-disabled="true"` and a hint; `이대로 바꾸기` button enabled only when `selected.length === budget`; on confirm → `api.setResult(evaluate(...))`, `api.next()`. Chapter modules may override via `design`.
  - `renderHelped(ctx, api)`: heading `함께 좋아진 사람들`, list of `helpedPeople` (illustration + name + text); if empty, line `이번에는 함께 좋아진 사람이 없었어요. 다른 카드를 골랐다면 어땠을까요?`.
  - `renderReveal(ctx, api)`: OX answer (`정답: 아니다` etc. + whether player was right, without scolding) + explanation, fact cards for `reveal.factIds` (each shows `short`, `출처: <source>, <year>` and a `<details>` with `text` + link), etiquette box, button `다음 하루로` (or `마지막 이야기로` when last).
  - widgets: `button(label, onClick, { variant = 'primary'|'secondary' } = {})`, `skipButton(onSkip)`, `narration(lines: string[])` (`Gowun Batang`, `<blockquote>`), `factCard(fact)`, `personaCard(chapter, persona)`.

- [ ] **Step 1: Write failing E2E** `tests/e2e/chapter-flow.test.js` using `?seed=1&start=sight&timers=off`. The runner needs data, so add a minimal valid `sight` stub to `src/content/chapters/sight.js` (6 cards, 2 variants, 3 beneficiaries, copy placeholders marked `TODO-COPY`; Task 7 replaces it) and list it in `CHAPTERS`. Test `chapter runs all seven steps by keyboard`: answer OX with keyboard, advance, placeholder skill/barrier, select 3 cards by keyboard (`Space`), confirm, placeholder replay, helped list visible, reveal shows `정답`, then lands on lottery scene placeholder (h1 or h2 contains `다음 하루`). Also `card budget blocks a fourth pick` (4th card has `aria-disabled="true"`, counter `3/3장 선택`). Also `each step is axe-clean` (runAxe at intro, design, reveal → `[]`).
- [ ] **Step 2: Run** `npm run test:e2e` — Expected: FAIL.
- [ ] **Step 3: Implement** runner, shared, widgets, placeholder; stub `lottery` scene registered in `main.js` (h2 `다음 하루` + `엔딩 보기` → epilogue stub) so navigation resolves.
- [ ] **Step 4: Run** `npm run test:e2e` — Expected: PASS.
- [ ] **Step 5: Commit** `feat: chapter runner with intro, design, helped and reveal steps`.

---

### Task 6: Prologue, lottery, epilogue, share card

**Files:**
- Create: `src/scenes/prologue.js`, `src/scenes/lottery.js` (replace stub), `src/scenes/epilogue.js`, `src/ui/people-grid.js`, `src/ui/share-card.js`
- Modify: `src/main.js`, `styles/scenes.css`
- Test: `tests/e2e/frame.test.js`, `tests/unit/share-card.test.js`

**Interfaces:**
- Consumes: `COPY`, `REGISTRY`, `chapterWeights`, `drawNextChapter`, `epilogueModel`, `CONFIG`, store.
- Produces:
  - Prologue (§5.3): `peopleGrid({ total: 100, groups: [{ count: 16, label: '전 세계 기준 장애가 있는 사람(6명 중 1명)' }, { count: 5, label: '한국 등록장애인(5.1%)' }] })` — a 10×10 grid of person glyphs, `role="img"` with an `aria-label` summarizing the counts; two toggle buttons switch which group is highlighted; fact chips for `who-1in6`, `kr-registered`, `registered-vs-who`. Button `첫 번째 하루 만나기` → `chapter {sight, intro}` (sight is always first, §5).
  - Lottery (§5.3): heading `다음은 누구의 하루일까요?`; 15-type horizontal bar list from `REGISTRY` (playable types marked `이번 게임에서 만나요`), `COPY.lottery.otherTypesNote` about invisible disabilities; `뽑기` button runs `drawNextChapter(remaining, chapterWeights(REGISTRY, remaining), rng)` with `rng = createRng(seed + completed.length * 101)`; slot animation ≤1.2 s (none when reduced motion), result announced via `announce`; then `이 하루 시작하기` → chapter intro. Secondary `여기서 마치고 엔딩 보기` → epilogue.
  - Epilogue (§5.4): renders `epilogueModel` — people row (portraits of completed chapters), closing line `COPY.epilogue.closing` as h2 in display type, changes list, helped count, `COPY.epilogue.diversity` with `who-1in6` and `kr-acquired` facts, pledge picker (5 radio options, `store.setPledge`), share card preview, limits text, reading list, `처음부터 다시` (resets progress with new seed, keeps settings).
  - `drawShareCard(canvas, { pledgeText, changes: string[], helpedCount, campaign }): void` — 1080×1350, light palette, title, pledge in large type, up to 3 change bullets, helped count, campaign name/hashtag only if non-empty. `shareCardAlt({ pledgeText, changes, helpedCount }): string` — Korean sentence used as `<img alt>`.
  - Share actions: `CONFIG.target === 'standalone'` → `이미지 저장` (`<a download="same-day-pledge.png">` from `canvas.toDataURL`) and `문구 복사` (clipboard, fallback select text). `'artifact'` → show the image inline with caption `이미지를 길게 누르거나 오른쪽 클릭해서 저장하세요` plus `문구 복사`; no download link, no Web Share.

- [ ] **Step 1: Write failing tests**

```js
// tests/unit/share-card.test.js
test('shareCardAlt mentions pledge and helped count', () => {
  const alt = shareCardAlt({ pledgeText: '영상에 자막 달기', changes: ['음성 안내'], helpedCount: 7 });
  assert.match(alt, /영상에 자막 달기/); assert.match(alt, /7명/);
});
// tests/e2e/frame.test.js
test('prologue → sight intro', ...)                 // title → screen-reader question → 시작하기 → grid img has aria-label containing '100명' → 첫 번째 하루 만나기 → persona card visible
test('lottery draws a remaining chapter deterministically', ...) // ?seed=5, set progress completed ['sight'] via page.evaluate on localStorage before load; 뽑기 → result text names one of 지체장애/청각장애/발달장애; reload with same seed → same result
test('epilogue adapts to one completed chapter', ...)            // completed ['sight'] → 엔딩 보기 → closing line visible, exactly 1 person portrait, pledge radios = 5
test('standalone share offers download, artifact build does not', ...) // dist/same-day.html has 이미지 저장 link with download attr; serve artifact fragment wrapped in minimal doc → no a[download]
test('frame scenes are axe-clean', ...)                          // prologue, lottery, epilogue → []
```

- [ ] **Step 2: Run** tests — Expected: FAIL.
- [ ] **Step 3: Implement** scenes and UI modules.
- [ ] **Step 4: Run** `npm test` — Expected: PASS.
- [ ] **Step 5: Commit** `feat: prologue, stats-weighted lottery, adaptive epilogue and share card`.

---

### Task 7: Chapter 1 — 시각장애 「점심 한 잔」

**Files:**
- Create: `src/logic/kiosk.js`, `src/scenes/chapter/sight.js`
- Modify: `src/content/chapters/sight.js` (full data, replacing stub), `src/content/chapters/index.js`, `src/scenes/chapter/runner.js` (MODULES.sight), `styles/scenes.css` (phone, kiosk, vision filters)
- Test: `tests/unit/kiosk.test.js`, `tests/e2e/sight.test.js`

**Interfaces:**
- Consumes: runner `api`, `timerMs`, `isReducedMotion`, speech, sfx, `CONFIG.intentionalBarrierLabels`.
- Produces:
  - Data (§5.2 ch1): persona 서지우, 34, 앱 서비스 QA 엔지니어, likes 오디오북 3배속 · 동네 빵집, tools 스크린리더 · 흰지팡이; variants `low-vision` (weight 88, 저시력, 좁은 시야 + 흐림) and `blind` (weight 12, 전맹); onsets `disease` (망막색소변성증, 20대 후반, weight 80), `accident` (weight 15), `congenital` (weight 5). Cards: `voice` (음성 안내 + 이어폰 단자, good, features ['voice'], factId `kiosk-law`), `keypad` (물리 키패드, good, ['keypad']), `magnify` (화면 확대·고대비, good, ['magnify']), `braille` (점자 스티커, partial, factId `braille-literacy`), `bell` (직원 호출 벨, partial, ['help']), `ad` (더 큰 광고 화면, bad). `replay.requires = { 'low-vision': ['magnify'], blind: ['voice'] }`. Beneficiaries: 노안이 온 할아버지, 한국어가 서툰 관광객, 손에 짐을 든 배달 기사, 키가 작은 어린이. OX statement `시각장애인은 모두 앞이 전혀 보이지 않는다`, answer false, factId `blind-share`. Reveal facts `blind-share`, `braille-literacy`, `kiosk-law`; etiquette from §5.2.
  - `KIOSK_MENU` (categories 커피/차/디저트, coffee items 아메리카노 3,000원 · 카페라떼 3,500원 · 바닐라라떼 4,000원).
  - `initialKiosk({ accessible: boolean }): KioskState` = `{ screen: 'start', accessible, popup: false, popupShown: false, category: null, item: null, temp: null, cart: [], idleMs: 0, resets: 0 }`.
  - `kioskReducer(state, action, { timeoutMs }): KioskState`. Actions `{ type: 'press', target }` with targets `'start'`, `'cat:<id>'`, `'item:<id>'`, `'temp:ice'|'temp:hot'`, `'add'`, `'checkout'`, `'pay-card'`, `'back'`, `'close-popup'`; and `{ type: 'tick', ms }`. Rules: `start`→`menu` with `category: 'coffee'`; in barrier mode the first entry to `menu` sets `popup: true, popupShown: true`; while `popup`, every press except `close-popup` is ignored (idle still resets); `item`→`options`; `add` requires `temp` → push `{ item, temp }`, back to `menu`, clear item/temp; `checkout` requires cart → `pay`; `pay-card` → `done`; any press resets `idleMs`; `tick` adds ms and, if `idleMs >= timeoutMs` and screen not `start`/`done`, returns `initialKiosk` with `resets + 1`.
  - `isGoalMet(state): boolean` — `screen === 'done'` and cart deep-equals `[{ item: 'americano', temp: 'ice' }]`.
  - `kioskButtons(state, { labelled: boolean }): { target, label, srLabel }[]` — buttons for the current screen (popup → only close button labelled `X` visually); `srLabel = labelled ? label : '버튼'`.
  - Scene behaviour:
    - **skill**: phone mockup with "화면 커튼" (black screen + caption strip). Items list (알림 3개, 메시지 `민지: 점심 같이 먹을래?`, reply options `좋아!`/`오늘은 안 돼`). Keys: `ArrowRight/ArrowLeft` move, `Enter` activates; on-screen buttons `이전 항목`, `다음 항목`, `선택` for touch; swipe left/right on the phone element. Each focus change → `speech.speak(itemText, { rate: 1.2 })` + caption text + `announce`. Goal: open the message and pick `좋아!` → plays a 3-second sample `speech.speak('…', { rate: 2.5 })` with caption `익숙해지면 이렇게 빠르게 들어요.` → `다음`. In `screenReaderMode`, no curtain; render the phone items as a real `role="list"` of buttons and instruct "평소 쓰시는 스크린리더로 메시지를 찾아 답장해 보세요".
    - **barrier**: brief note before it starts: `이 키오스크는 일부러 접근성을 지키지 않게 만들었어요.` (always shown when `intentionalBarrierLabels`). Kiosk rendered with `kioskButtons(state, { labelled: !CONFIG.intentionalBarrierLabels })`, tiny icon-only buttons, popup ad, idle countdown text (`처음 화면까지 N초`), `timeoutMs = timerMs(30000, settings)`; low-vision variant → CSS filter class `vision-tunnel` (radial mask + blur 2px); blind variant → curtain (dark overlay) and game TTS reads the focused button's `srLabel`. Queue line bubbles `아직이에요?` appear every 15 s (max 2). Ends when: goal met (rare), 2 resets, 75 s elapsed (not counted when timers `off`; then only resets/skip end it), or skip. Then narration: `이 키오스크는 제가 쓸 수 있게 만들어지지 않았어요.` → next.
    - **replay**: kiosk with `accessible: true`; features from `api.result.features`: `voice` → "이어폰 꽂기" button starts audio guidance and arrow/Enter navigation identical to the skill step; `magnify` → large high-contrast layout; `keypad` → numbered physical-keypad overlay (keys 1–9 select the n-th button). If `api.result.outcome === 'independent'`, success text `outcomes.independent`; `'assisted'` → the order completes after a staff-assist beat with `outcomes.assisted`; `'blocked'` → `outcomes.blocked`, then continue.

- [ ] **Step 1: Write failing unit tests**

```js
test('happy path reaches goal (accessible)', () => {
  let s = initialKiosk({ accessible: true });
  for (const t of ['start', 'item:americano', 'temp:ice', 'add', 'checkout', 'pay-card']) s = kioskReducer(s, { type: 'press', target: t }, { timeoutMs: 30000 });
  assert.ok(isGoalMet(s));
});
test('barrier popup blocks presses until closed', ...)   // accessible:false: start → popup true; press item:americano → screen still 'menu'; close-popup → popup false
test('popup appears only once', ...)
test('idle timeout resets to start and counts', ...)      // tick 30000 on 'menu' → screen 'start', resets 1
test('timeoutMs Infinity never resets', ...)              // tick 10_000_000 → screen unchanged
test('add requires temperature', ...)
test('kioskButtons hides names when unlabelled', ...)     // every srLabel === '버튼' with labelled:false; equals label with labelled:true
test('wrong order is not goal', ...)                      // hot americano → isGoalMet false
```

- [ ] **Step 2: Run** `npm run test:unit` — Expected: FAIL.
- [ ] **Step 3: Implement** `src/logic/kiosk.js`.
- [ ] **Step 4: Run** `npm run test:unit` — Expected: PASS (including `every chapter in CHAPTERS validates and is clean` with full sight data).
- [ ] **Step 5: Write failing E2E** `tests/e2e/sight.test.js` (`?start=sight&timers=off&seed=<s>`; pick `s` with a one-off node script so `drawPersona(sight, createRng(s + 0))` yields `blind`, and another seed for `low-vision`; hard-code both seeds in the test):
  - `skill step completes by keyboard` — ArrowRight until caption contains `민지`, Enter, ArrowRight to `좋아!`, Enter → text `익숙해지면` visible.
  - `barrier kiosk buttons are named 버튼 for screen readers` — all `.kiosk button` have accessible name `버튼` (`page.getByRole('button', { name: '버튼', exact: true })` count ≥ 4).
  - `barrier can be skipped` — `이 장면 건너뛰기` → design step heading.
  - `replay with voice card succeeds for blind variant` — select voice, keypad, magnify → replay → `이어폰 꽂기` → complete order with arrows/Enter → `outcomes.independent` text visible.
  - `intentionalBarrierLabels off names kiosk buttons` — build-time? No: run with `page.addInitScript(() => { window.__SAME_DAY_FORCE_LABELS__ = true })` and have `sight.js` read `CONFIG.intentionalBarrierLabels && !globalThis.__SAME_DAY_FORCE_LABELS__`; expect a button named `아메리카노`.
  - `axe clean on skill, design, replay` (barrier excluded with `exclude: ['.kiosk--barrier']`, comment why).
- [ ] **Step 6: Implement** `src/scenes/chapter/sight.js`, styles; register module.
- [ ] **Step 7: Run** `npm test` — Expected: PASS.
- [ ] **Step 8: Commit** `feat: chapter 1 (sight) — screen reader tutorial and kiosk`.

---

### Task 8: Chapter 2 — 청각장애 「이름을 불렀는데」

**Files:**
- Create: `src/logic/waiting-room.js`, `src/scenes/chapter/hearing.js`, `src/content/chapters/hearing.js`
- Modify: `src/content/chapters/index.js`, runner MODULES, `styles/scenes.css`
- Test: `tests/unit/waiting-room.test.js`, `tests/e2e/hearing.test.js`

**Interfaces:**
- Produces:
  - Data (§5.2 ch2): persona 한결, 27, 그래픽 디자이너, 농인, 한국수어가 첫 번째 언어, likes 클라이밍 · 무성 코미디 영화; variants `deaf-signer` (weight 70, 한국수어 사용) and `hearing-aid` (weight 30, 보청기 사용, 말소리가 잘 구분되지 않음); onsets `congenital` (60), `childhood-illness` (40). Cards: `board` (대기번호 전광판, good, ['visual-call']), `pager` (진동 호출기·문자 알림, good, ['visual-call']), `interpreter` (수어통역·필담 태블릿, good, ['consult']), `louder` (큰 소리로 부르기, partial), `companion` (보호자 동반 요청, partial, ['help']), `tv` (대기실 TV 볼륨 키우기, bad). `replay.requires = { 'deaf-signer': ['visual-call', 'consult'], 'hearing-aid': ['visual-call'] }`. Beneficiaries: 이어폰을 낀 대학생, 청력이 약해진 어르신 (factId-linked text `kr-new-hearing`), 아이를 달래던 부모, 외국인 노동자. OX `수어는 전 세계 공통어다` false, factId `ksl-law`. Reveal facts `ksl-law`, `relay-107`, `kr-new-hearing`.
  - `buildCalls(rng, { playerNumber = 'A-27', playerName = '한결', others = 3, startMs = 4000, gapMs = [5000, 9000] } = {}): { calls: Call[], roomChange: { atMs, text: '진료실이 3번으로 바뀌었습니다' } }` — `Call = { atMs, number, name, room, isPlayer }`; player is always the 3rd call; other names from a fixed pool of 6 Korean names; `roomChange.atMs` between call 2 and call 3.
  - `judgeStand(calls, tMs, { windowMs }): 'early'|'correct'|'late'`; `isMissed(calls, tMs, { windowMs }): boolean`. `windowMs = timerMs(8000, settings)`.
  - Scene: **skill** — 3-step choice sequence showing a 107 relay video-call booking (left panel: 한결 signing, depicted by illustration + caption `(수어) 내일 오후 진료 예약하고 싶어요`; right panel: 중계사 speaking to clinic as text) → next. **barrier** — game sound muted (`sfx` off for scene) and a visible note `이 장면에는 소리가 없어요. 한결 씨가 보는 대로 보여드려요.`; waiting room with 4 seated figures; at each call, a speech bubble of unreadable glyph waves (`aria-label="알아들을 수 없는 말소리"`) and the called figure stands; button `일어나기` (always enabled). Room change shows as a bubble too. Result: `early` → `아직 한결 씨 차례가 아니었어요`; `late`/missed → `순서가 지나갔어요`; `correct` (luck) → `운이 좋았어요. 다음에도 그럴까요?`. Ends after a judgment or after the player's call + window (not when `off`) or skip. **replay** — with `visual-call` the board shows `A-27 한결 님 · 3번 진료실` and the phone vibrates (CSS shake unless reduced motion; text `지잉—`) at the player's call; with `consult` an extra scene: the doctor types on a tablet and 한결 replies by choosing a typed answer. Outcome text per `api.result.outcome`.

- [ ] **Step 1: Write failing unit tests**

```js
test('player is always third call and room change sits between call 2 and 3', ...)
test('judgeStand early / correct / late', () => {
  const { calls } = buildCalls(createRng(1));
  const p = calls.find(c => c.isPlayer);
  assert.equal(judgeStand(calls, p.atMs - 1, { windowMs: 8000 }), 'early');
  assert.equal(judgeStand(calls, p.atMs + 8000, { windowMs: 8000 }), 'correct');
  assert.equal(judgeStand(calls, p.atMs + 8001, { windowMs: 8000 }), 'late');
});
test('windowMs Infinity is never missed', ...)
test('buildCalls is deterministic per seed', ...)
```

- [ ] **Step 2: Run** — FAIL. **Step 3: Implement** logic. **Step 4: Run** — PASS.
- [ ] **Step 5: Write failing E2E** `tests/e2e/hearing.test.js` (`?start=hearing&timers=off&seed=…`): `standing immediately is early` (press `일어나기` at once → text `아직`); `replay with board+pager+interpreter shows number and tablet dialog`; `barrier bubbles have accessible label 알아들을 수 없는 말소리`; `axe clean on skill, barrier, replay`.
- [ ] **Step 6: Implement** data, scene, styles. **Step 7: Run** `npm test` — PASS.
- [ ] **Step 8: Commit** `feat: chapter 2 (hearing) — relay call and waiting room`.

---

### Task 9: Chapter 3 — 지체장애 「7시, 그 식당」

**Files:**
- Create: `src/logic/route.js`, `src/scenes/chapter/mobility.js`, `src/content/chapters/mobility.js`
- Modify: index, runner MODULES, `styles/scenes.css`
- Test: `tests/unit/route.test.js`, `tests/e2e/mobility.test.js`

**Interfaces:**
- Produces:
  - Data (§5.2 ch3): persona 박도현, 45, 고등학교 수학 교사, likes 휠체어 농구 · 맛집 탐방; variants `manual` (60, 수동 휠체어), `power` (40, 전동 휠체어); onsets `accident` (70, 30대 교통사고 척수 손상), `disease` (30). Cards: `ramp` (식당 입구 경사로·자동문, good, ['ramp']), `lowfloor` (저상버스 확대, good, ['lowfloor']), `elevator` (엘리베이터 실시간 알림·빠른 수리, good, ['elevator']), `lift-by-staff` (직원이 들어 올려 드립니다, partial, ['help']), `back-door` (장애인 전용 뒷문, partial, ['ramp-back']), `paint` (계단 미끄럼 방지 페인트, bad). `replay.requires = { manual: ['ramp'], power: ['ramp'] }` plus trip feasibility decided by the route (see below). Beneficiaries: 유모차를 미는 부모, 여행 캐리어를 끄는 사람, 보행보조기를 쓰는 어르신, 목발을 짚은 회사원. OX `장애는 대부분 태어날 때부터 생긴다` false, factId `kr-acquired`. Reveal facts `kr-acquired`, `lowfloor-bus`, `mobility-impaired`. Map rows stored in data as `scenes.map: string[]`.
  - Map legend: `.` sidewalk, `#` building, `H` home (start), `G` restaurant door (goal), `B` bus stop (near home), `b` bus stop (near restaurant), `E` subway elevator (near home), `e` subway exit (near restaurant), `S` stairs (blocked), `P` parked car (blocked). Design the map so walking only from H to G takes ≥ 24 cells (≥ 48 min), H→B ≤ 3 cells and b→G ≤ 4 cells, H→E ≤ 4 cells and e→G ≤ 4 cells.
  - `parseMap(rows: string[]): { width, height, cells: string[][], start: {x, y}, goal: {x, y}, stops: { B, b, E, e } }` — throws `Error('map: missing <char>')` if H, G, B, b, E or e is absent.
  - `createTrip(map, { features = [], startMinute = 380, deadlineMinute = 420 } = {}): Trip` = `{ pos, minute, deadline, features, log: [], arrived: false, blockedAtDoor: false }`.
  - `stepTrip(trip, map, action, { rng, lowFloorRate = 0.444 }): Trip`. `move` (dir up/down/left/right): out of bounds or `#`/`S`/`P` → unchanged position + log entry naming the obstacle (`계단이에요`, `불법 주차 차량이 막고 있어요`, `건물이에요`); else +2 min. Entering `G`: `ramp` in features → `arrived: true`; else `blockedAtDoor: true`, log `입구에 계단이 두 칸 있어요` (position stays at G's neighbour). `bus` at `B`: `features.includes('lowfloor') || rollBus(rng, lowFloorRate)` → pos = `b`, +8 min, log `저상버스가 왔어요`; else +9 min, log `계단 버스가 왔어요. 탈 수 없어요`. `subway` at `E`: `elevator` feature → pos = `e`, +10 min; else +3 min, log `엘리베이터가 고장 났어요`. Actions at the wrong cell → unchanged + log `여기서는 할 수 없어요`.
  - `rollBus(rng, rate = 0.444): boolean` — `rng() < rate`.
  - `tripResult(trip): 'in-progress'|'on-time'|'late'|'blocked'` — arrived → on-time if `minute <= deadline` else late; blockedAtDoor → blocked; else in-progress.
  - Scene: **skill** — planning app view showing the map with accessibility icons; player taps 2 hints (엘리베이터 상태, 식당 입구 사진) → next. **barrier** — the map as an accessible grid (`role="grid"`, cells with labels like `보도`, `계단`, `버스 정류장`); arrow keys move (and on-screen d-pad buttons), buttons `버스 기다리기` / `지하철 타기` appear on stops; clock `오후 6:20 → 7:00` with remaining minutes; bus arrivals announce the roll result and show `이번 버스: 저상버스` / `계단 버스 — 탑승 불가` with the fact chip `lowfloor-bus`. Deadline (when timers not `off`) ends the barrier at `minute > deadline + 10`; also ends at `blocked`, `arrived`, or skip. **replay** — same map with `api.result.features`; when `lowfloor` chosen, rate = 1. Outcome text derived from `tripResult` combined with `api.result.outcome` (independent requires `ramp`).

- [ ] **Step 1: Write failing unit tests**

```js
const map = parseMap(mobility.scenes.map);
test('map has required stops', () => assert.ok(map.stops.B && map.stops.e));
test('walking only is late or blocked without features', ...)  // BFS shortest walk length*2 + 380 > 420
test('step bus roll uses rate', () => {
  let t = tripAt(map, map.stops.B);
  assert.equal(stepTrip(t, map, { type: 'bus' }, { rng: () => 0.5 }).pos, t.pos);          // 0.5 ≥ 0.444 → step bus, stay
  assert.deepEqual(stepTrip(t, map, { type: 'bus' }, { rng: () => 0.1 }).pos, map.stops.b);
});
test('lowfloor feature always boards', ...)                    // rng () => 0.99 with features ['lowfloor'] → pos b
test('door blocked without ramp, arrives with ramp', ...)
test('obstacle move keeps position and logs reason', ...)       // move into S → log last includes '계단'
test('best fixed route is on time', ...)                         // features ['ramp','lowfloor']: H→B, bus, b→G → tripResult 'on-time'
```

- [ ] **Step 2: Run** — FAIL. **Step 3: Implement**. **Step 4: Run** — PASS.
- [ ] **Step 5: Write failing E2E** `tests/e2e/mobility.test.js`: `keyboard can reach bus stop and wait` (arrow keys → `버스 기다리기` visible → press → status text contains `버스`); `fixed replay arrives on time with ramp + lowfloor`; `grid cells have labels`; axe clean on barrier & replay.
- [ ] **Step 6: Implement** data, scene, styles. **Step 7: Run** `npm test` — PASS.
- [ ] **Step 8: Commit** `feat: chapter 3 (mobility) — route puzzle with real low-floor odds`.

---

### Task 10: Chapter 4 — 발달장애 「오늘은 무정차」

**Files:**
- Create: `src/logic/notice.js`, `src/scenes/chapter/develop.js`, `src/content/chapters/develop.js`
- Modify: index, runner MODULES, `styles/scenes.css`
- Test: `tests/unit/notice.test.js`, `tests/e2e/develop.test.js`

**Interfaces:**
- Produces:
  - Data (§5.2 ch4): persona 정다온, 22, 카페 바리스타, likes 매일 같은 출근길 · 라떼아트, tools 그림 일정표 · 소음 차단 헤드폰; variants `autism` (weight from REGISTRY 자폐성 share, label 자폐성 장애) and `intellectual` (지적장애 share); onsets `congenital` (70), `unknown` (30, 원인을 알 수 없음). `designMode: 'rewrite'`, `budget: 1`, cards `quiet` (조용한 대기 공간, good, ['quiet']), `pictogram` (그림 안내판, good, ['pictogram']), `guardian` (보호자에게 설명, partial). `rewrite.items` — 4 sentences from the dense notice `금일 당 역은 선로 개량 공사 관계로 10시부터 익일 04시까지 무정차 통과하오니 이용에 착오 없으시기 바랍니다.` broken into ideas; each item has 3 options with exactly one `easiest: true` and a `principle` string on the others (`문장이 길어요`, `어려운 한자어가 있어요`, `해야 할 일이 뒤에 있어요`, …). Barrier question `다온 씨는 어떻게 해야 할까요?` with 3 choices (correct: `다음 역에서 내려서 갈아타요`). `replay.requires = { autism: ['easy-notice'], intellectual: ['easy-notice'] }`. Beneficiaries: 한국어를 배우는 이주민, 초등학생, 급한 직장인, 어르신. OX `발달장애인에게는 알아듣기 쉽게 반말로 말하는 게 좋다` false, factId `easy-read`. Reveal facts `easy-read`, `kr-registered`.
  - `scoreRewrite(items, picks: number[]): { correct: number, total: number, missedPrinciples: string[] }` — picks[i] is the chosen option index; missed principles are the `principle` strings of wrongly chosen options (deduped).
  - `rewriteFeatures(score): string[]` — `['easy-notice']` when `correct >= total - 1`, else `[]`.
  - Scene: **skill** — cafe mini-game: three orders appear one at a time on a ticket (`아이스 라떼, 샷 추가`); player picks the matching cup among 3; 다온's routine card shown alongside; all three right or wrong both proceed, with line `다온 씨는 이 일을 정확하고 빠르게 해요.` **barrier** — the dense notice in small type, plus ambient overlay texts (`삐—`, `안내 말씀 드립니다`, 발소리) drifting at the edges (static positions and no motion under reduced motion; option `과부하 표현 줄이기` sets overlay opacity 0.3); question with 3 choices; timer `timerMs(20000, settings)`; any choice or timeout → narration that the notice, not 다온, was the problem. **design** (override) — rewrite mini-game, one item at a time: choose the easiest of 3, show principle feedback for a wrong pick; after all items, choose 1 of the 3 cards; `api.setResult(evaluate(chapter, variantId, [cardId], rewriteFeatures(score)))`. **replay** — the rewritten notice composed from the player's picks (with pictogram row if `pictogram`; quiet booth note if `quiet`), and 다온 finds the transfer by themself when independent.

- [ ] **Step 1: Write failing unit tests**

```js
test('scoreRewrite counts easiest picks and collects principles', () => {
  const items = [{ options: [{ text: 'a', principle: '문장이 길어요' }, { text: 'b', easiest: true }, { text: 'c', principle: '어려운 한자어가 있어요' }] },
                 { options: [{ text: 'd', easiest: true }, { text: 'e', principle: '문장이 길어요' }, { text: 'f', principle: 'x' }] }];
  assert.deepEqual(scoreRewrite(items, [1, 1]), { correct: 1, total: 2, missedPrinciples: ['문장이 길어요'] });
});
test('rewriteFeatures allows one miss', ...)   // {correct:3,total:4} → ['easy-notice']; {correct:2,total:4} → []
test('develop data: every rewrite item has exactly one easiest option', ...)
```

- [ ] **Step 2: Run** — FAIL. **Step 3: Implement**. **Step 4: Run** — PASS.
- [ ] **Step 5: Write failing E2E** `tests/e2e/develop.test.js`: `rewrite with all easiest picks → replay shows rewritten notice and independent outcome`; `reduced motion renders overlays without animation` (`html[data-reduced-motion="true"]`, overlay elements have computed `animation-name: none`); axe clean on skill, design, replay.
- [ ] **Step 6: Implement** data, scene, styles. **Step 7: Run** `npm test` — PASS.
- [ ] **Step 8: Commit** `feat: chapter 4 (developmental) — easy-read rewrite`.

---

### Task 11: Illustrations and visual polish

**Files:**
- Create: `assets/illustrations/{hero,sight,hearing,mobility,develop}.svg` and beneficiary pictograms `assets/illustrations/people/*.svg`, `src/ui/art.js`
- Modify: scenes that show portraits/beneficiaries, `styles/*.css`
- Test: `tests/e2e/visual.test.js`

**Interfaces:**
- Produces: `art(key: string, { label?: string } = {}): SVGElement` (uses `svgFrom`); unknown key → a neutral person glyph (never throws). Keys: `hero`, the 4 chapter ids, and every beneficiary `icon` id used in chapter data.

- [ ] **Step 1: Load the `zizi-skills:design-assets` skill** and follow it. Generate with Recraft (vector illustration style; flat shapes; palette navy `#14213D`, yellow `#FFC800`, teal `#0E7C7B`, skin tones varied; people doing ordinary things; assistive tools drawn as everyday objects; no sunglasses-cane cliché, no sad faces). Brief per persona from §5.2. Fall back to hand-authored simple SVG for any asset Recraft cannot deliver. Optimize SVGs (strip metadata, keep viewBox) — target total < 400 KB.
- [ ] **Step 2: Write failing E2E** `tests/e2e/visual.test.js`: `every art key in chapter data resolves to an svg` (page.evaluate over CHAPTERS beneficiaries via a test hook `window.__SAME_DAY_DEBUG__.artKeys()` exposed only in standalone builds) ; `decorative svgs are aria-hidden, portraits have labels`; screenshots of title, persona card, kiosk, map, epilogue at 1280×800 and 390×844 in light and dark saved to `tests/e2e/__screens__/` for manual review (not asserted).
- [ ] **Step 3: Implement** `art.js`, wire into intro, helped, epilogue, title hero; finish styling of tactile-dot motif (CSS radial-gradient dot field on primary surfaces), chapter title in `Black Han Sans`, narration in `Gowun Batang`.
- [ ] **Step 4: Run** `npm test` — PASS. Review screenshots once; fix visible defects in one pass.
- [ ] **Step 5: Commit** `feat: illustrations and visual polish`.

---

### Task 12: End-to-end verification, docs, publish

**Files:**
- Create: `tests/e2e/full.test.js`, `README.md`
- Modify: whatever the tests reveal

**Interfaces:**
- Consumes: everything.

- [ ] **Step 1: Write E2E** `tests/e2e/full.test.js`:
  - `full playthrough by keyboard only` — `?seed=11&timers=off`, never uses the mouse: title → prologue → 4 chapters (skipping barrier steps, choosing the 3 good cards / easiest rewrites) → epilogue shows 4 portraits and the closing line.
  - `no horizontal overflow at 360px large text` — viewport 360×740, setting text size `l`; at title, persona card, kiosk (barrier + replay), map, notice, design grid, epilogue: `document.documentElement.scrollWidth <= window.innerWidth`.
  - `axe clean across every scene` — collects violations from each step of the playthrough (barrier kiosk excluded when `intentionalBarrierLabels`), expect `[]`.
  - `works with storage blocked` — `page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); })` → title renders, start works.
  - `no console errors` across the playthrough.
- [ ] **Step 2: Run** `npm test` — fix failures until PASS.
- [ ] **Step 3: Write `README.md`** (Korean, for operators): 파일 하나로 여는 법(`dist/same-day.html`), 문구·팩트 수정 위치(`src/content/…`) and rebuild command, `CONFIG` fields (campaign name/url/hashtag, `intentionalBarrierLabels` and when to turn it off: 웹접근성 품질인증), test commands, 당사자 검수 권고, source list.
- [ ] **Step 4: Build** `npm run build`; copy `dist/same-day.html` to `/home/user/disability-game/다시-같은-하루.html` for easy sharing.
- [ ] **Step 5: Publish** `dist/same-day.artifact.html` with the Artifact tool (`icon: "game"`, description: one sentence), then share the link.
- [ ] **Step 6: Commit** `chore: full verification, operator README`.
