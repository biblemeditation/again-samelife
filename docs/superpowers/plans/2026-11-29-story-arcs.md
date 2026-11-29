# Story Arcs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add 20 branching multi-stage story arcs. A choice decides the next scene, and every arc ends. Life moments become varied and connected without making a life longer.

**Architecture:**
- An arc is a data bundle: steps by stage, step variants keyed by the path chosen before.
- A pure engine (`src/life/arcs.js`) tracks arc state on the life and fills the stage's '삶의 순간' slots with due arc steps when the stage begins.
- This hooks into the existing `settle()` boundary step after drift, so the play screen and the balance simulation stay on one code path.
- Only arc starters enter the seed pools. Follow-up steps are inserted per life.

**Tech Stack:** vanilla ES modules, esbuild single-file build, `node --test`, Playwright + axe-core 4.10.2.

**Spec:** `docs/superpowers/specs/2026-11-29-story-arcs-design.md`

## Global Constraints

- **Copy:** Korean, plain. No forbidden terms (`보통 사람`, 장애우, 장애자, 정상인, 극복, 앓다/앓는/앓고, 장님, 벙어리, 귀머거리, 절름발이, 불구). Numbers only with a cited fact. No tragedy or overcoming framing.
- **Every arc scene fits every protagonist** (some have a disability from birth):
  - No body or sense assumptions. The guard regex is `/걸어서|걷기|걸었|달리|뛰어|눈으로 보|귀로 듣|소리를 듣|목소리만/` over arc titles, texts, labels and results.
  - Locks come only from society (`requires {domain,min}` + `locked` reason about society).
- **Arc shape:**
  - 3–5 steps; an arc starting in 중년 has exactly 2.
  - Step stages strictly increase.
  - Step 1 has the single variant `start`.
  - Every non-final choice carries `path` or `end`. The exception is step 1, where choices without `path` mean "the arc doesn't start", and at least one choice must carry `path`.
  - Each `path` used at step n has a variant at step n+1.
  - Every final-step choice carries `end` (a one-line arc ending).
- **Pacing:**
  - `ARC_MAX_ACTIVE = 2`.
  - Due steps fill the stage's not-yet-played `life` slots in seed order; up to `ARC_OVERFLOW = 1` more is appended at the stage's end.
  - A due step that still has no place waits for the next stage, because a step is due when the current stage index ≥ its stage index.
  - At stage start, starters beyond the remaining capacity (`2 − active`) in that stage are swapped for unused standalone life events of the stage, or removed if none are left.
- **Second life:** seed events, starters included, keep their order. Arcs follow that life's choices. The past-choice badge and 빠르게 넘기기 work on arc scenes (kind `life`).
- **Balance:** all existing balance tests stay green. A life gets at most +2 events on average versus now (19.8 seed + ~3.4 moments).
- **Platform and a11y:** no regex lookbehind and no `.at()` in `src`. Keyboard and screen-reader parity, axe clean, no horizontal scroll at 360px with large text.

## Review Focus

1. **A third arc starter while two arcs are active** → it never shows as a starter; the slot gets a standalone moment (Task 1 test `starters beyond capacity are swapped at stage start`).
2. **A due step in a stage with no free life slot** → appended once; a second unplaced step waits for the next stage and still ends later (Task 1 test `due steps overflow once and the rest wait`).
3. **render() twice at the same boundary** → arc steps are placed once (Task 1 test `settle places arcs once per stage`).
4. **Life 2, different path** → a different next scene appears (Task 4 E2E `a different choice in life 2 leads to a different scene`).
5. **An arc still running at the end of 노년** → the ending lists it as "이야기는 계속돼요", never as broken (Task 4 E2E `ending lists my stories`, Task 1 test `arcStories marks running arcs as continuing`).

---

### Task 1: Arc engine

**Files:**
- Create: `src/life/arcs.js`
- Modify:
  - `src/life/state.js`: `newLife` adds `arcs: {}` and `arcStages: []`; `applyChoice` calls `advanceArc`.
  - `src/life/schedule.js`: life pools exclude follow-ups, i.e. `!(e.arc && e.arc.step > 1)`.
  - `src/life/moments.js`: `settle` places arcs after drift.
  - `src/content/life/validate.js`: adds `validateArcs`.
- Test: `tests/unit/life-arcs.test.js` (inline fixture arcs)

**Interfaces:**
- **Arc content shape:**
  - An arc is `{ id, title, steps: [{ stage, variants: { [path]: Event } }] }`.
  - Each step Event is a normal event with `kind: 'life'`, `types: ['all']`, `stage` = the step stage, `id: 'arc-<arcId>-<step>-<path>'`, and `arc: { id, step, of, path }`.
  - Choices may carry `path: string` or `end: string`.
- **Produces, in `src/life/arcs.js`:**
  - `ARC_MAX_ACTIVE = 2`, `ARC_OVERFLOW = 1`.
  - `flattenArcs(arcs) -> Event[]`: all step events.
  - `advanceArc(arcState, event, choice) -> arcState`:
    - A step-1 choice without `path` returns the state unchanged.
    - `path` sets `{ step, path, ended: false }`.
    - `end` sets `{ step, path: event.arc.path, ended: true, ending: choice.end }`.
  - `activeArcs(arcState) -> string[]`.
  - `dueSteps(arcState, arcsById, stageId) -> eventId[]`: for each active arc whose next step's stage index ≤ the current stage index, the variant for its path.
  - `placeArcs(life, stageId, { arcsById, events, eventById }) -> Life`:
    - Idempotent via `life.arcStages`.
    - Fills the remaining slots of this stage: entries at index ≥ `life.index` whose timeline stage is `stageId`, kind is `life` and which are not arc follow-ups.
    - Then appends up to `ARC_OVERFLOW` more at the last entry of this stage.
    - Swaps starters beyond capacity.
    - Never touches entries before `life.index`.
  - `arcStories(life, arcsById) -> Array<{ id, title, ending: string | null }>`: arcs started in this life; `ending === null` means it is still running.
- **`state.applyChoice`** updates `life.arcs` through `advanceArc` when `event.arc` exists.
- **`settle`:** after step (b) (drift, or nothing at 어린 시절) it runs `placeArcs` for `to` when `to` is not in `arcStages`. It returns `kind: 'drift'` when drift ran, otherwise `'arcs'` when only arcs were placed.
- **`validateArcs(arcs) -> string[]`** enforces the Global Constraints arc shape, plus reachability (every variant is reached by some path) and unique ids.

- [ ] **Step 1: Write the failing tests** in `tests/unit/life-arcs.test.js`. The fixture has 3 arcs: `a` (child→school→teen), `b` (child→teen→young) and `c` (child→school), plus plain life events per stage.
  - `a starter choice with a path starts the arc; one without does not`
  - `a choice with end closes the arc with its ending line`
  - `due steps fill this stage's life slots in seed order and keep earlier entries`
  - `starters beyond capacity are swapped at stage start`: 2 active arcs plus a stage holding starter `c` → `c` is replaced by an unused standalone, or removed.
  - `due steps overflow once and the rest wait`: a stage with zero life slots and 2 due steps → one is appended, and the other is placed at the next stage.
  - `settle places arcs once per stage`: settle twice at a boundary leaves the schedule unchanged the second time.
  - `follow-up steps never enter the seed pools`: `buildSchedule` over fixture events contains no `arc.step > 1`.
  - `arcStories marks running arcs as continuing`
  - `validateArcs catches a dangling path, a non-final choice without path/end, a final choice without end, and decreasing stages`
- [ ] **Step 2: Run** `node --test tests/unit/life-arcs.test.js`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement** the Interfaces above.
- [ ] **Step 4: Run** `npm run test:unit`. Expected: all pass. Existing balance numbers must not move, because no arc content exists yet.
- [ ] **Step 5: Commit** `feat: story arc engine`

### Task 2: Arcs that start in 어린 시절 and 학교 (7)

**Files:**
- Create: `src/content/life/arcs.js` (exports `ARCS`, `ARC_EVENTS = flattenArcs(ARCS)`, `arcById`) and `src/content/life/arcs-early.js`
- Modify:
  - `src/content/life/index.js`: `EVENTS` includes `ARC_EVENTS`; `LIFE.arcs = ARCS`.
  - `src/content/life/events-life.js`: remove `life-child-pet` and `life-child-drawing`, which become arcs.
- Test: `tests/unit/life-content.test.js`

**Arcs (step stages; paths are the implementer's call):**

| id | title | steps |
|---|---|---|
| `dog` | 강아지 | child → school → teen → young |
| `drawing` | 그림 | child → school → teen → young |
| `neighbor` | 옆집 친구 | child → teen → young → old |
| `sport` | 운동 | school → teen → young |
| `writing` | 책과 글쓰기 | school → teen → young → middle |
| `coding` | 코딩 | school → teen → young → middle |
| `newfriend` | 전학 온 친구 | school → teen → young |

- At least 3 of these 7 put a society-gated choice in some step. Examples: 운동 "장애인 체육 지원 프로그램" (education ≥4); 코딩 "접근성 개발자 교육" (work ≥4).

- [ ] **Step 1: Write the failing tests:**
  - `story arcs pass validateArcs`: `validateArcs(ARCS)` is `[]`.
  - `arc scenes make no body or sense assumptions`: the Global regex over every arc event's title, text, choice labels and results.
  - `arcs pass through society doors`: at least 6 arcs overall have a `requires` choice. This test is written now with the threshold `>= 3`, and Task 3 raises it to 6.
  - `arc counts by start stage`: start stages within `{child: 3, school: 4}`. Task 3 extends this.
  - The existing content tests (`validateLifeContent`, forbidden terms, percentage sourcing, open choice at every level) cover arc events through `EVENTS`.
- [ ] **Step 2: Run** `node --test tests/unit/life-content.test.js`. Expected: FAIL (`arcs.js` missing).
- [ ] **Step 3: Write** the 7 arcs and remove the two standalone events.
- [ ] **Step 4: Run** `npm run test:unit`. Expected: all pass. If balance fails, record the numbers in the ledger and leave tuning to Task 5. Commit only when green: if balance is red, tune effect numbers in this task until green and ledger it.
- [ ] **Step 5: Commit** `feat: story arcs that start in childhood and school`

### Task 3: Arcs that start in 청소년, 청년 and 중년 (13)

**Files:**
- Create: `src/content/life/arcs-later.js`
- Modify:
  - `src/content/life/arcs.js`: includes them.
  - `src/content/life/events-life.js`: remove `life-teen-band`, `life-teen-job`, `life-young-home`, `life-young-travel`, `life-young-love` and `life-middle-parents`, which become arcs.
- Test: `tests/unit/life-content.test.js` (raise the society-door threshold to 6 and the arc total to 20)

**Arcs:**

| id | title | steps | society door (at least) |
|---|---|---|---|
| `band` | 밴드 | teen → young → middle → old | 공연장 접근성 (mobility/info) |
| `parttime` | 아르바이트 | teen → young → middle | |
| `study` | 진학 | teen → young → middle | 장애학생지원센터 (education ≥4) |
| `volunteer` | 봉사 동아리 | teen → young → middle → old | (an end choice may carry `flags: ['advocate']`) |
| `love` | 사랑 | young → middle → old | |
| `firstjob` | 첫 직장 | young → middle → old | 근로지원인 (work ≥4) |
| `independent` | 독립 | young → middle → old | 활동지원 (care ≥4) |
| `travel` | 여행 | young → middle → old | 이동 지원 (mobility ≥4) |
| `garden` | 텃밭 | young → middle → old | |
| `caregiving` | 부모님 돌봄 | middle → old | 돌봄 서비스 (care ≥4) |
| `latestudy` | 늦깎이 공부 | middle → old | 원격 강의 (info ≥4) |
| `shop` | 가게 | middle → old | |
| `dreamagain` | 다시 만난 꿈 | middle → old | |

- [ ] **Step 1: Raise the test thresholds** (society doors ≥ 6, `ARCS.length === 20`, start stages `{child: 3, school: 4, teen: 4, young: 5, middle: 4}`).
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Write** the 13 arcs and remove the six standalone events.
- [ ] **Step 4: Run** `npm run test:unit`. Expected: all pass, balance included. Tune effect numbers here if needed and ledger it.
- [ ] **Step 5: Commit** `feat: story arcs that start as teens, young adults and in middle age`

### Task 4: Play, ending and final wiring

**Files:**
- Modify: `src/scenes/life/play.js`, `src/scenes/life/ending.js`, `src/scenes/life/final.js`, `src/content/copy.js`, `styles/components.css`
- Test: `tests/e2e/life.test.js`

**Interfaces:**
- **Copy:**
  - `COPY.life.arcEyebrow = (title, step, of) => \`이야기 · ${title} (${step}/${of})\``
  - `COPY.life.arcNext = (title, stageLabel) => \`${title} 이야기는 ${stageLabel}이 되면 이어져요.\``. Use `${stageLabel}`+`이/가` correctly: 청년이, 중년이, 노년이, 학교에 들어가면, 청소년이. Implement as a map `ARC_NEXT_STAGE = { school: '학교에 들어가면', teen: '청소년이 되면', young: '청년이 되면', middle: '중년이 되면', old: '노년이 되면' }`.
  - `COPY.life.arcEnd = (title, ending) => \`${title}: ${ending}\``
  - `COPY.ending.stories = '내 삶의 이야기들'`, `COPY.ending.continuing = '이야기는 계속돼요'`
- **Play:**
  - An arc scene's eyebrow uses `arcEyebrow`.
  - The outcome panel adds `.arc-note`, built with `arcNext` when the chosen choice has `path` and a next step exists, or `arcEnd` when it has `end`.
  - The note is included in the outcome announcement.
- **Ending:** `.stories` panel from `arcStories(life, arcById)`; each item is the title + ending, or `continuing`.
- **Final:** each life column lists its stories.

- [ ] **Step 1: Write the failing E2E tests:**
  - `an arc scene shows its story and what comes next`: play until an eyebrow matches `/^이야기 · .+ \(\d\/\d\)$/`; press an open choice; `.arc-note` is visible; `#live-polite` includes its text when a note shows; runAxe is `[]`.
  - `ending lists my stories`: on the ending, `.stories li` count ≥ 1; each item is `title: ending` or contains `이야기는 계속돼요`.
  - `a different choice in life 2 leads to a different scene`:
    - In life 1, record the first arc scene where a step-2 path exists, along with the next scene title.
    - In life 2, choose a different open choice that has another path at that scene.
    - Assert the arc's next scene title differs from life 1's.
    - If no such choice exists in this seed, pick a seed where it does and ledger the seed.
  - `final compares the stories of both lives`: `.final__life .stories` appears in both columns.
- [ ] **Step 2: Run** `npm run build && node --test tests/e2e/life.test.js`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `npm test`. Expected: all pass. The `full.test.js` keyboard run and axe stay green.
- [ ] **Step 5: Commit** `feat: story arcs on the play, ending and final screens`

### Task 5: Balance and variety

**Files:**
- Modify: `tests/unit/life-balance.test.js`; arc effect numbers only if needed.

- [ ] **Step 1: Write the failing tests** (the simulation already goes through `settle`, so it picks up arcs):
  - `a life meets 3–5 story arcs on average`
  - `most started arcs reach an ending`: ended / started ≥ 0.75.
  - `two different games share fewer life moments than before`: mean overlap of `life`-kind event ids between seed pairs `(i, i+1)` for i in 1..100 is < 0.48.
  - `a life is at most two events longer than before`: mean history length ≤ 19.8 + 3.4 + 2.
- [ ] **Step 2: Run.** Expected: some pass, some fail, depending on content. Record the numbers.
- [ ] **Step 3: Tune**, in this order, and ledger each change:
  1. arc effect sizes;
  2. `ARC_MAX_ACTIVE` / `ARC_OVERFLOW`;
  3. starter placement in pools.
  All older balance tests stay green.
- [ ] **Step 4: Run** `npm run test:unit`. Expected: all pass.
- [ ] **Step 5: Commit** `fix: balance and variety with story arcs`

### Task 6: Docs, deliverable, ship

- [ ] **Step 1:** Run `npm test`. Expected: all green, 0 skipped.
- [ ] **Step 2:**
  - README: one bullet for 이야기 줄기; add `src/content/life/arcs-*.js` to the file table; check the 30-minute and event-count lines.
  - `docs/decisions.md`: this plan's rulings.
  - Rebuild and copy `dist/same-day.html` to `다시-같은-삶.html`.
  - Commit `docs: story arcs in README and decisions; rebuild`.
- [ ] **Step 3 (after the final review and its fix pass):**
  - Republish the artifact (same URL, label `이야기 줄기`).
  - Push `story-arcs`, open a PR with `gh api`, and merge it (merge commit) as the user asked.
