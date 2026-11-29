# Gauge Moments Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the four gauges shape the life: extreme gauges add "지금의 나" choice moments at the end of each stage, and gauges nudge each other at every stage change.

**Architecture:** Moments and drift are pure engine functions in `src/life/moments.js`. One `settle()` step decides, at a stage boundary, first whether to insert a moment into this life's schedule, then whether to apply drift. The seed schedule (`buildSchedule`) is untouched. `play.js` and the balance simulation call the same `settle()`, so the shipped order and the tested order are the same code. Content is data: 24 gauge events in `src/content/life/events-gauge.js`, drift rules in `src/content/life/drift.js`.

**Tech Stack:** vanilla ES modules, esbuild single-file build, `node --test`, Playwright + axe-core 4.10.2 (pre-installed browser).

**Spec:** `docs/superpowers/specs/2026-11-29-gauge-moments-design.md` (base game: `docs/superpowers/specs/2026-11-29-life-game-design.md`)

## Global Constraints

- UI copy is Korean, plain and friendly. No forbidden terms (`보통 사람`, 장애우, 장애자, 정상인, 극복, 앓다/앓는/앓고, 장님, 벙어리, 귀머거리, 절름발이, 불구). `findForbiddenTerms` scans every string in `src`.
- Social model: a low gauge never locks a choice. Only society domains lock (`requires {domain,min}` + `locked` reason about society). Low-gauge copy describes the situation and society and never blames the person.
- Thresholds: a moment fires when some gauge is **≤ 3** or **≥ 8**. Pick the gauge farthest from 5.5. On a tie, low comes before high, then the order 건강 → 관계 → 자립 → 꿈.
- Moments happen at the end of 학교·청소년·청년·중년·노년, never 어린 시절. At most one per stage, 0–5 per life. A life never sees the same gauge event twice.
- 24 gauge events = 4 gauges × low/high × band (`youth` = school/teen, `adult` = young/middle, `old` = old). Each has 2–3 choices, at least one always open. A low event has `domain` + `factId` and at least one society-gated choice. A high event trades something (at least one choice with a + and a − effect).
- Drift runs on entering school, teen, young, middle and old. It applies at most 2 lines, in rule order. A line that changes nothing because 돌봄 ≥ 4 still counts and is shown. Effects clamp to 0–10.
- Second life: the seed events keep the same order. Moments follow that life's gauges. Moments are always played (no 빠르게 넘기기). The past-choice badge appears when the same moment recurs.
- Every gauge change is told in numbers and words ("건강 +1, 지금 6"). Keyboard and screen-reader parity. axe clean. No horizontal scroll at 360px with large text.
- Source must parse on older iOS: no regex lookbehind, no `.at()` in `src`.
- The balance test must stay green. Final-gauge saturation (share at 0 or 10, life 1 + life 2, random play) must be **≤ 0.313**, the measured baseline.

## Review Focus

1. **A moment at the very end of 노년** → the life is not over until the moment is chosen; then the ending, with no transition and no drift (Task 1 test `a moment after the last event delays the end`).
2. **Two gauges equally far from 5.5** (건강 2, 꿈 9) → the low one wins (Task 1 test `ties go low first, then 건강→관계→자립→꿈`).
3. **Drift at a cap** (건강 10 + "+1") → stays 10; the line is still shown and the announcement says the real change only (Task 1 test `drift clamps and records the real change`).
4. **Life 2 with a different set of moments** → the past-choice badge matches by event id, not index, and the balance replay matches by event id (Task 3 E2E `life 2 keeps the same seed events in order`, Task 4 replay by id).
5. **render() called twice at the same boundary** (focus, re-render) → a moment is inserted once and drift applied once (Task 1 test `settle is idempotent at a boundary`).

---

### Task 1: Engine — timeline move, moments, drift, settle

**Files:**
- Create: `src/life/timeline.js` (move `stageOf`, `lifeTimeline` from `src/run.js`), `src/life/moments.js`, `src/content/life/drift.js`
- Modify: `src/run.js` (re-export `stageOf`, `lifeTimeline` from `./life/timeline.js`), `src/life/state.js` (`newLife` adds `momentStages: [], driftStages: [], shifts: []`), `src/content/life/validate.js` (accept kind `gauge`)
- Test: `tests/unit/life-moments.test.js` (fixture gauge events inline)

**Interfaces:**
- Produces:
  - `lifeTimeline(profile, schedule, eventById) -> Array<{eventId, stage, age}>`. A `kind: 'gauge'` entry takes the stage and age of the entry before it. The age spread of other entries ignores gauge entries, so inserting a moment never moves another event's age.
  - `GAUGE_LOW = 3`, `GAUGE_HIGH = 8`, `MOMENT_BAND = { school: 'youth', teen: 'youth', young: 'adult', middle: 'adult', old: 'old' }`
  - `pickMoment(gauges, stageId, events, usedIds = []) -> string | null`. Candidates are tried in priority order; the first one whose `gauge-<gauge>-<level>-<band>` event exists and is unused wins.
  - `checkMoment(life, stageId, events) -> Life`. Pushes `stageId` to `momentStages`. If `pickMoment(life.gauges, stageId, events, idsInLifeSchedule)` returns an id, inserts it at `life.index`.
  - `applyDrift(life, stageId, society, rules) -> { life, lines: Array<{ id, text, effects }> }`. Pushes `stageId` to `driftStages` and appends lines (with `stage`) to `life.shifts`. `effects` in a line are the real clamped changes.
  - `settle(life, society, { events, eventById, rules }) -> { life, kind: 'moment' | 'drift' | null, lines }`. Let `line = lifeTimeline(...)`, `from = line[index-1]?.stage ?? null` and `to = line[index]?.stage ?? null`. Then:
    - (a) if `from && from !== to` and `from` is not in `momentStages`: `checkMoment`; if something was inserted, return kind `'moment'`.
    - (b) if `to && to !== from && to !== 'child'` and `to` is not in `driftStages`: `applyDrift`, return kind `'drift'` with its lines (possibly empty).
    - (c) otherwise kind `null`.
  - `DRIFT_RULES`: `{ id, when(g) -> boolean, effects, text, alt?: { domain, min, effects, text } }`, in this order with this copy:
    1. `relation-high`: `g.relation >= 8` → `{ health: 1 }` "기댈 사람이 곁에 있었어요."
    2. `health-low`: `g.health <= 3` → `{ dream: -1 }` "몸이 힘들어 하고 싶은 일을 잠시 미뤘어요." · alt `{ domain: 'care', min: 4, effects: {}, text: '활동지원 덕분에 하고 싶은 일을 이어 갔어요.' }`
    3. `independence-high`: `g.independence >= 8` → `{ dream: 1 }` "스스로 정하니 하고 싶은 일이 또렷해졌어요."
    4. `dream-strain`: `g.dream >= 8 && g.health <= 5` → `{ health: -1 }` "꿈을 좇느라 조금 무리했어요."
    5. `relation-low`: `g.relation <= 3` → `{ health: -1 }` "혼자 견디는 시간이 길었어요." · alt `{ domain: 'care', min: 4, effects: { relation: 1 }, text: '동네 복지관에서 사람들을 만났어요.' }`
  - `validateEvent` for `kind: 'gauge'` requires:
    - `stage === 'any'`, `types` `['all']`;
    - `gauge` in the 4 gauges, `level` in `low|high`, `band` in `youth|adult|old`;
    - `id === \`gauge-${gauge}-${level}-${band}\``;
    - a low event has `domain` + `factId` and at least one choice with `requires`;
    - a high event has at least one choice whose effects include both a + and a −.

- [ ] **Step 1: Write the failing tests** in `tests/unit/life-moments.test.js` (inline fixture: the 24 ids built from gauge×level×band with two plain choices each, the low ones with `domain: 'care'`, `factId: 'kr-living'`, and one `requires` choice):
  - `pickMoment returns null in childhood and when no gauge is extreme`: `pickMoment({health:5,relation:6,independence:4,dream:7}, 'young', E)` → `null`; `pickMoment({health:1,...}, 'child', E)` → `null`.
  - `ties go low first, then 건강→관계→자립→꿈`: `{health:2, relation:5, independence:5, dream:9}` at `'young'` → `'gauge-health-low-adult'`; `{health:5, relation:9, independence:9, dream:5}` at `'teen'` → `'gauge-relation-high-youth'`; `{health:5, relation:8, independence:5, dream:1}` at `'old'` → `'gauge-dream-low-old'`.
  - `a used moment falls to the next candidate`: `{health:2, relation:9,...}` at `'teen'` with `usedIds=['gauge-health-low-youth']` → `'gauge-relation-high-youth'`.
  - `a moment after the last event delays the end`: a life at `index === schedule.length` with health 1 at stage `'old'`; `checkMoment` → `isOver` false, `currentEvent` is `gauge-health-low-old`; after `applyChoice` on its open choice → `isOver` true; `checkMoment` again for `'old'` inserts nothing.
  - `drift clamps and records the real change`: gauges `{health:10, relation:9, independence:5, dream:5}` → lines `[{id:'relation-high', effects:{}}]`, health stays 10, `life.shifts[0].stage === 'school'`.
  - `drift caps at two lines and honours 돌봄`: gauges `{health:2, relation:9, independence:9, dream:5}` with care 2 → line ids `['relation-high','health-low']`. With care 4 → line 2 is the alt text with `effects: {}` and still counted.
  - `settle is idempotent at a boundary`: settle twice at the same index → one insertion and one drift (`momentStages`/`driftStages` each contain the stage once).
  - `lifeTimeline gives a moment its predecessor's stage and age and leaves other ages alone`: the timeline of a schedule with one gauge id inserted equals the old timeline with one copied entry spliced in.
  - `validateEvent accepts the gauge shape and rejects a low event without a gated choice`.

- [ ] **Step 2: Run** `node --test tests/unit/life-moments.test.js`. Expected: FAIL (module `src/life/moments.js` not found).
- [ ] **Step 3: Implement** the Interfaces above. Then run `npm run test:unit`; the existing `run.test.js` must still pass through the `run.js` re-exports.
- [ ] **Step 4: Run** `npm run test:unit`. Expected: all pass.
- [ ] **Step 5: Commit** `feat: gauge moments and drift in the life engine`

### Task 2: Content — 24 "지금의 나" events

**Files:**
- Create: `src/content/life/events-gauge.js` (`export const GAUGE_EVENTS`)
- Modify: `src/content/life/index.js` (`EVENTS` includes `GAUGE_EVENTS`)
- Test: `tests/unit/life-content.test.js`

**Interfaces:**
- Consumes: the gauge event shape and validator from Task 1.
- Produces: the 24 events with ids `gauge-<health|relation|independence|dream>-<low|high>-<youth|adult|old>`.
  - Art reuses the 8 scenes.
  - Low events point at a fact of their domain from `DOMAIN_FACTS`.
  - Situations (the title and situation are fixed here; the rest of the copy is the implementer's call within the Global Constraints):

| gauge | low youth / adult / old (domain) | high youth / adult / old |
|---|---|---|
| health | 자주 아파 결석이 늘어요 (education) / 몸살이 길어져요 (work) / 기운이 많이 떨어졌어요 (care) | 체육대회 계주 선수 / 마라톤 대회 초대 / 동네 걷기 모임 대장 |
| relation | 점심시간에 혼자예요 (education) / 연락하는 사람이 줄었어요 (care) / 이웃 얼굴을 잘 몰라요 (care) | 동아리 회장 추천 / 친구가 함께 일하자고 해요 / 손주와 이웃이 자주 찾아와요 |
| independence | 모든 걸 부모님이 대신 정해요 (education) / 독립을 두고 가족과 고민해요 (care) / 요양원 이야기가 나와요 (care) | 혼자 기차 여행 계획 / 후배들이 조언을 구해요 / 주민 모임 대표 제안 |
| dream | 하고 싶은 게 없다고 느껴져요 (education) / 꿈을 접어야 할까 고민돼요 (work) / 해 보고 싶었던 일이 떠올라요 (info) | 공모전에 도전할 기회 / 큰 프로젝트 제안 / 강연 제안 |

- [ ] **Step 1: Write the failing tests** in `tests/unit/life-content.test.js`:
  - `there are 24 gauge moments, one per gauge × level × band`: `GAUGE_EVENTS.length === 24`, and the id set equals the 24 built ids.
  - `low moments lean on society, high moments trade something`: every low event has `domain`, `factId` and a `requires` choice whose `locked` reason does not mention the person (`/못해서|부족해서|탓/` absent); every high event has a choice with both a + and a − effect.
  - the existing `every event has an open choice at every society level`, `validateLifeContent`, the forbidden-terms test and the percentage-sourcing test must also cover the gauge events. They do once they are in `EVENTS`, so these are the RED checks.
- [ ] **Step 2: Run** `node --test tests/unit/life-content.test.js`. Expected: FAIL (`GAUGE_EVENTS` missing).
- [ ] **Step 3: Write** `events-gauge.js` and add it to `EVENTS`.
- [ ] **Step 4: Run** `npm run test:unit`. Expected: all pass.
- [ ] **Step 5: Commit** `feat: 24 gauge moments`

### Task 3: Play, ending and harness wiring

**Files:**
- Modify: `src/scenes/life/play.js`, `src/scenes/life/ending.js` (recap uses `life.schedule`; shows that stage's `shifts` lines), `src/scenes/life/single.js` (a non-special event renders its choices and the chosen result), `src/content/copy.js`, `styles/components.css`
- Test: `tests/e2e/life.test.js`, `tests/e2e/specials.test.js` (harness case)

**Interfaces:**
- Consumes: `settle`, `lifeTimeline` (Task 1), `GAUGE_EVENTS` via `LIFE.events`, `DRIFT_RULES`.
- Produces (copy):
  - `COPY.life.kinds.gauge = '지금의 나'`
  - `COPY.life.momentCause = { low: { health: '건강이 많이 낮아요', relation: '관계가 많이 낮아요', independence: '자립이 많이 낮아요', dream: '꿈이 많이 낮아요' }, high: { health: '건강이 아주 좋아요', relation: '관계가 아주 좋아요', independence: '자립이 아주 높아요', dream: '꿈이 아주 커요' } }`
  - `COPY.life.driftTitle = '지난 시간 동안'`
- Play behavior:
  - `render()` first calls `settle(run.life, run.life.society, deps)` and keeps a returned drift's lines for the next transition card.
  - The timeline is recomputed from `run.life.schedule` on every render.
  - A gauge event's eyebrow is `지금의 나 · <cause>`.
  - The transition card lists the drift lines (`.drift__line`: text + `.delta` chips) under `driftTitle`, updates the gauges with pops, and announces the delta sentence.
  - `.life-event--gauge` never shows 빠르게 넘기기.

- [ ] **Step 1: Write the failing E2E tests** in `tests/e2e/life.test.js`:
  - `a gauge moment names its cause`: play by first open choice from `?who=hearing&onset=congenital&seed=8&timers=off` until `.life-event--gauge` appears (≤ 120 steps). Assert:
    - the eyebrow matches `/^지금의 나 · (건강|관계|자립|꿈)이 (많이 낮아요|아주 (좋아요|높아요|커요))$/`;
    - runAxe is `[]`;
    - pressing a choice shows the outcome panel.
  - `stage change shows how the gauges moved each other`: play until a transition with `.drift__line`. Assert:
    - each line has text, and its chips match `/^(건강|관계|자립|꿈) [+−]\d$/` when present;
    - `#live-polite` matches `/지금 \d+/` when a chip exists;
    - no horizontal overflow at 360px with large text, on a second page opened at that size.
  - `life 2 keeps the same seed events in order` replaces `life 2 keeps the same event order`: it records titles only for `.life-event:not(.life-event--gauge)`, and asserts life-2 equals life-1. The `playToEnd` helper must not press 빠르게 넘기기 on `.life-event--gauge`; assert the button is absent there.
  - `ending recap shows how the gauges moved`: on the ending, `.recap` contains `지난 시간 동안` whenever the run had drift lines (read `.drift__line` count during play).
  - In `tests/e2e/specials.test.js`, `the harness opens a gauge moment`: `?event=gauge-health-low-adult&who=sight&seed=1&timers=off` shows two or more `.life-choice` buttons, and clicking the first shows `.single__outcome`.
- [ ] **Step 2: Run** `npm run build && node --test tests/e2e/life.test.js tests/e2e/specials.test.js`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement** the play/ending/single wiring, copy and CSS (`.drift`, `.drift__line`).
- [ ] **Step 4: Run** `npm test`. Expected: all pass. `full.test.js` (keyboard both lives, axe) must stay green with moments in the flow.
- [ ] **Step 5: Commit** `feat: gauge moments and drift on the play screen`

### Task 4: Balance with moments and drift

**Files:**
- Modify: `tests/unit/life-balance.test.js`, `src/content/life/endings.js` (only if thresholds need retuning), `src/content/life/events-gauge.js` (effect numbers only, if needed)

**Interfaces:**
- Consumes: `settle`, `DRIFT_RULES`, `LIFE.events`.
- The simulation calls `settle` exactly as `play.js` does before each step, and replays life-1 choices **by event id** (`first.history.find(h => h.eventId === ev.id)`), not by index.

- [ ] **Step 1: Write the failing tests** (extend the file; the existing four tests stay):
  - `moments come 2–4 times per life on average`: the mean count of `kind === 'gauge'` entries in history, over all lives, is in `[2, 4]`.
  - `the second life meets different moments`: share of runs where the life-2 moment id list ≠ life-1 > 0.3.
  - `gauges stick at 0 or 10 no more than before`: saturation over both lives ≤ 0.313.
- [ ] **Step 2: Run** `node --test tests/unit/life-balance.test.js`. Expected: FAIL until the sim uses `settle` (moment counts are 0).
- [ ] **Step 3: Switch the sim to `settle`.** If a balance assertion then fails, tune in this order and ledger each change:
  1. gauge-event effect sizes (keep high events as trade-offs);
  2. drift rules' effects (copy stays);
  3. ending thresholds.
- [ ] **Step 4: Run** `npm run test:unit`. Expected: all pass, the 4 old balance tests included.
- [ ] **Step 5: Commit** `fix: balance with gauge moments and drift`

### Task 5: Docs, deliverable, verification

**Files:**
- Modify: `README.md` (one bullet each for 지금의 나 and 게이지끼리 영향, plus the `?event=gauge-…` example), `docs/decisions.md` (this plan's rulings), `다시-같은-삶.html` (rebuilt copy of `dist/same-day.html`)

- [ ] **Step 1:** Run `npm test`. Expected: all green, 0 skipped.
- [ ] **Step 2:** Update README and decisions, rebuild, copy the deliverable, then commit `docs: gauge moments in README and decisions; rebuild`.
- [ ] **Step 3 (after the final review and its fix pass):** republish the artifact (same URL, label `게이지 순간`), push branch `gauge-moments`, open a PR with `gh api`.
