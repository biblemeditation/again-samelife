# 구현 중 내린 결정과 미룬 항목

구현하면서 계획과 다르게 정한 것(Ruling), 최종 검토에서 고친 것(fixed), 다음으로 미룬 작은 항목(deferred)의 전체 기록이에요. 각 줄 끝의 'cost if wrong'은 그 결정이 틀렸을 때 생기는 영향이에요.

## 결정 (Rulings)
- Ruling: topbar game name is not a heading (span) — title scene owns the only h1 — avoids duplicate h1 for screen readers — cost if wrong: none
- Task 1: Ruling: node 22 --test does not accept a directory — scripts use quoted globs tests/unit/*.test.js and tests/e2e/*.test.js — cost if wrong: none
- Task 2: Ruling: title→prologue uses a temporary placeholder scene in main.js until Task 6 — router throws on unknown scenes — cost if wrong: none (replaced in T6)
- Task 3: Ruling: braille-literacy shows 13.7% only (dropped "+학습 중 2.6%") — 2.6% could not be verified; one report says 4% so the text names both — cost if wrong: slightly incomplete figure
- Task 3: Ruling: kiosk-law drops "휠체어 이용자 78.5%" — source attribution for 78.5% unverified — cost if wrong: one fewer striking stat
- Task 3: Ruling: blind-share cites press 12%대 plus KCI Seoul study (2009, ~20%) with year 2009 — press article year unknown — cost if wrong: dated source; wording says "일부" not an exact national rate
- Task 3: Ruling: relay-107 cites Incheon city guide with year 2026 ("2026년 11월 확인") — no dated primary page reachable — cost if wrong: low (service facts stable)
- Task 3: Ruling: REGISTRY uses verified 2024 MOHW per-type figures (sum 100.1 from rounding)
- Task 4: Ruling: epilogue helpedCount keys beneficiaries by chapterId:beneficiaryId — same-named helper in two chapters are different people — cost if wrong: count off by overlap
- Task 5: Ruling: openGame now closes the browser and rethrows on boot failure, with an 8s default action timeout — a failed boot previously hung node --test forever — cost if wrong: none
- Task 5: Ruling: runner owns the barrier skip button (inserted above module content) and exposes api.ox/setOx/isLast/art in addition to the planned api — needed by intro/reveal and art in T11 — cost if wrong: none
- Task 5: Ruling: art provider injected via setArtProvider (T11 wires it); until then portraits are omitted — cost if wrong: none
- Task 6: Ruling: added TODO-COPY stub data for hearing/mobility/develop (stub.js) so the lottery has remaining chapters to draw — T8–T10 replace them — cost if wrong: none
- Task 6: Ruling: added ?scene=prologue|lottery|epilogue URL param (facilitators + tests) instead of replaying a chapter to reach frame scenes — cost if wrong: one more param to document
- Task 6: Ruling: chapter-flow test now expects '다음 하루로' (sight is no longer the last chapter) — cost if wrong: none
- Task 6: Ruling: share card is always shown as <img alt> (both targets); standalone adds <a download>, artifact shows long-press hint — cost if wrong: none
- Task 7: Ruling: runner shows '이 장면 건너뛰기' on skill, barrier and replay steps (spec only required barrier) — facilitators with little time and players for whom a mini-game is physically hard need a way through; chapter-flow test now skips those steps — cost if wrong: players may skip the payoff
- Task 7: Ruling: barrier adds "포기하고 직원 부르기" (ends barrier with narration) — with timers off the barrier otherwise never ends except via skip; also mirrors the real-life fallback — cost if wrong: none
- Task 7: Ruling: replay for non-independent outcomes shows what was missing + "카드 다시 고르기" (back to design, selections kept) instead of a forced assisted/blocked playthrough — teaches the missing feature — cost if wrong: none
- Task 7: Ruling: step-advance buttons inside modules are labelled "다음 장면으로" — "다음" collided with the virtual cursor's "다음 항목" for screen-reader and test lookup — cost if wrong: none
- Task 7: Ruling: beneficiaries for sight are grandpa/tourist/courier/reader (replaced spec's "키가 작은 어린이" — height is not something any sight card fixes) — cost if wrong: none
- Task 8: Ruling: replay "what was missing / retry" panel moved to shared.js (renderReplayFallback) and reused by chapter 1 — avoids four copies — cost if wrong: none
- Task 8: Ruling: in the barrier the player's own call makes nobody stand up (a subtle visual cue an attentive player can notice) — fair puzzle without readable text — cost if wrong: none
- Task 8: Ruling: replay shows the pager buzz only if the pager card was chosen and the board only if the board card was chosen (board shown by default when neither) — makes each card visible in the replay — cost if wrong: none
- Task 9: Ruling: map is one focusable group (arrow keys + on-screen direction buttons) with a live plain-language description of the current cell and neighbours, instead of an ARIA grid of labelled cells — arrow keys move the player, which conflicts with grid cell navigation; the description gives screen-reader users the same information — cost if wrong: no per-cell exploration
- Task 9: Ruling: added a pedestrian overpass with stairs only (S) as the blocked shortcut, and set the subway elevator as "점검 중" in the planning step to match the barrier — cost if wrong: none
- Task 9: Ruling: replay that arrives late (independent but no lowfloor/elevator and unlucky buses) shows a "late" note naming the cards that would have helped — cost if wrong: none
- Task 10: Ruling: notice scenario set to the morning commute (09–18시, 시청역 무정차, 을지로역에서 하차) so it hits 다온's routine; rewrite split into 4 ideas — cost if wrong: none
- Task 10: Ruling: wrong rewrite picks are not retried (shows principle + easiest sentence, counts as a miss; one miss allowed) — otherwise everyone always gets easy-notice — cost if wrong: none
- Task 10: Ruling: runner api gained `scratch` (per-chapter session store) to carry rewrite picks into replay; chapters may define featureLabels for non-card features in the "빠진 것" panel — cost if wrong: none
- Task 10: Ruling: "과부하 표현 줄이기" stops motion and hides 4 of 6 noise labels instead of fading (fading failed contrast) — cost if wrong: none
- Task 10: Ruling: removed chapters/stub.js (all four chapters have real content) — cost if wrong: none
- Task 11: Ruling: Recraft unavailable (proxy-injected credential rejected: "Authorization header format must be Bearer {token}") — hand-authored fallback, flagged inline and in docs/art.brief.md — cost if wrong: art is simpler than generated illustration
- Task 11: Ruling: illustrations are procedural SVG strings in src/ui/art-markup.js (one person() builder + accessories) instead of assets/illustrations/*.svg files — guarantees one consistent family and keeps the single-file build small — cost if wrong: editing art means editing code
- Task 11: Ruling: "every art key resolves" is a unit test over art-markup (no standalone debug hook) — cost if wrong: none
- Task 11: Ruling: no pick-from-montage gate with the user — the user delegated design; the light/dark montage is shown in the final report for review — cost if wrong: a redo of art the user dislikes
- Task 11: Ruling: fixed stray "null" text (replaceChildren(null)) in epilogue/lottery, split the closing line into two sentences, and removed the focus ring on app-focused (tabindex=-1) headings — cost if wrong: none
- Task 12: Ruling: axe-across-every-scene and no-console-errors are asserted inside the single keyboard-only playthrough test (not separate runs) — same coverage, one long run — cost if wrong: none
- Task 12: Ruling: applySettings no longer deletes a data-theme the host page set ("auto" restores the host value) — artifact theme contract — cost if wrong: none
- Task 12: Ruling: built standalone file committed at repo root as 다시-같은-하루.html for non-developers (generated; README says so) — cost if wrong: can go stale if someone edits src without rebuilding
- Task 12: Ruling: removed background-color transition on .btn — axe caught the pressed button mid-fade at low contrast (intermittent) — cost if wrong: none
- Final: Ruling: re-graded to Important by effect — M4 corrupted saved result crashes epilogue (plan Review Focus #2), M7 "보통 사람" frame + hearing variant/onset contradictions, M3 lottery note mislabels 뇌병변 and omits 정신/언어/안면, M1 certification mode fails WCAG 2.5.3 (the option exists for certification), M2 chapter-4 barrier timer starts unannounced with no countdown, M6 chapter-4 rewrite invisible in helped/epilogue (wrong feedback), M8 44.4% chip missing when first bus is low-floor (spec §5.3 requires showing it)
- Final: Ruling: I7 (≈300 UI strings outside src/content) fixed by correcting README claims and extending the forbidden-term check to every string literal in src — moving all mechanic strings into content is out of scope — cost if wrong: community reviewers must also look in scenes/logic for some wording
- Final: Ruling: declined-to-judge items accepted as reviewer set aside (Web Share narrowed to save+copy per plan; map balance; prologue single-icon highlight; URL params also in artifact; test server % paths; fictional station names flagged in README for reviewers)

## 최종 검토에서 고친 것
- I1 older-iOS parse failure (regex lookbehind, Array.at) — "source avoids syntax older phones cannot parse" RED→GREEN, suite 123+49/123+49
- I2 lottery setTimeout leaked announcement into next scene — "leaving the lottery mid-draw does not leak…" RED→GREEN
- I3 chapter-3 log re-announced old lines — "the move log only adds new lines" RED→GREEN
- I4 focus dropped to body in relay call — "keyboard focus stays on a choice after each relay step" RED→GREEN
- I5 no SR cue for nurse speech/room change — "screen readers hear when the nurse speaks, even when nobody stands" RED→GREEN
- I6 card facts never shown / hard-coded 44.4% — "a card that cites a fact shows its source on the design screen" RED→GREEN (+ percentage-sourcing guard test)
- I7 README overclaims + forbidden-term scan limited to content — "no forbidden terms in any string in src" guard + README corrected
- M4→I corrupted saved result crashed epilogue — "store drops malformed saved chapter results" RED→GREEN
- M7→I "보통 사람" frame + hearing variant contradictions — "findForbiddenTerms flags…보통 사람", "hearing copy fits both variants" RED→GREEN
- M3→I lottery note inaccurate — "lottery note names every legal type the game does not play" RED→GREEN
- M1→I certification mode Label-in-Name — "certification mode: running barrier kiosk passes axe incl. label-in-name" RED→GREEN
- M2→I chapter-4 timer unannounced — "the notice time limit is announced and counted down" RED→GREEN
- M6→I chapter-4 rewrite invisible in helped/epilogue — "helpedPeople adds people helped by non-card features", "epilogueModel lists non-card features…", develop helped count 3 RED→GREEN
- M8→I 44.4% chip missing after a low-floor bus — mobility replay asserts chip RED→GREEN

## 미룬 작은 항목
- M5 reloading with ?seed= wipes progress and there is no resume (README now warns)
- M9 blind barrier on iOS touch gets no "버튼" speech (taps don't fire focusin); note text assumes keyboard
- M10 chatty live regions — hearing replay board + announce, epilogue share region, lottery result focused and announced
- M11 no links to disability organisations in 더 알아보기 (URLs need verification); share-card canvas may use fallback fonts on direct epilogue load
- M12 dead code — registerChapterModule, placeholder module, virtual-cursor onMove, `var wrap` hoisting in sight.js
- M2 remainder — timers keep running while the settings dialog is open; setting changes don't reach a running barrier


---

# 인생 게임 전환 (2026-11-29)

하루 게임(4장)을 「다시, 같은 삶」 인생 시뮬레이션으로 바꾸며 내린 결정이에요. 설계: `docs/superpowers/specs/2026-11-29-life-game-design.md`, 계획: `docs/superpowers/plans/2026-11-29-life-game.md`.

## 결정 (Rulings)
- Ruling: work on new branch life-game cut from design-refresh so the design refresh ships with the life game — cost if wrong: none
- Task 1: Ruling: index.html redirect and the deliverable rename (다시-같은-삶.html) move to Task 9 with the build — changing the redirect now would point Pages at a file that does not exist yet — cost if wrong: none
- Task 1: Ruling: router takes gameName (main passes COPY.title) so the engine stays content-free — cost if wrong: none
- Task 1: Ruling: resetProgress keeps endingsSeen (the gallery) — the spec's gallery should survive "처음부터 다시" — cost if wrong: none
- Task 1: Ruling: chapter replay headings "다시, 같은 하루" in chapter data are fixed in Task 5 (adapter) — cost if wrong: none
- Task 2: Ruling: currentEvent/applyChoice/applySpecialResult take an explicit eventById lookup (plan listed (life) only) — keeps the engine pure and lets tests use fixture content — cost if wrong: none (later tasks pass eventById)
- Task 2: Ruling: adapt/big events carry stage 'any' (they float to profile.adaptStage/bigStage) — cost if wrong: none
- Task 2: Ruling: flags are concatenated (not deduped) so endings can count repeats like advocate ≥ 2 — cost if wrong: none
- Task 2: Ruling: STAGES are objects {id, age, label} — cost if wrong: none
- Task 3: Ruling: society-event coverage is required from each type's earliest onset stage onward (mobility: young/middle/old) — the plan's "school/teen for all" contradicts the spec rule that society events only follow onset — cost if wrong: none
- Task 3: Ruling: encounters use type 'kidney' for the invisible-disability friend (never excluded) — cost if wrong: none
- Task 3: Ruling: old content test's exact FACTS id list extended with the 8 new facts — cost if wrong: none
- Task 4: Ruling: added a single-event harness scene ('event', via ?event=&who=&onset=) to host mini-game E2E before the play screen exists; Task 5 extends it to all specials — cost if wrong: one more facilitator route
- Task 4: Ruling: E2E for the bus stop was written alongside the scene; RED verified afterwards by building without the scene (2/2 fail) then GREEN (2/2) — cost if wrong: none
- Task 4: Ruling: test arithmetic corrected (4 step buses then low-floor → 430, late) — cost if wrong: none
- Task 5: Ruling: a barrier in a big event always reports 'fail', even when the player gets through (sight met / hearing lucky / develop right answer); the three big fail texts were rewritten to describe the cost (time, worry, lateness) so they fit every barrier ending — keeps the brief's mapping and true copy — cost if wrong: a player who beats the barrier still gets -1 independence/-1 dream.
- Task 5: Ruling: added ?society=open to the single-event harness (all domains 5) so the replay path is testable; single harness defaults who to event.types[0] — test-only surface — cost if wrong: one more URL param to retire.
- Task 5: Ruling: chapter scene files left untouched except replay heading → '달라진 세상에서' (content + runner label); their default exports already give skill/barrier/replay — cost if wrong: none.
- Task 6: Ruling: ?who=<type> without ?event opens the draw scene with that person (facilitator/test shortcut) — cost if wrong: one more entry path to keep.
- Task 6: Ruling: router now registers title/prologue/draw/play/ending/event; chapter/lottery/epilogue routes dropped now (files stay until Task 9); ending is a minimal stub here, society/final register in Task 7 — cost if wrong: life 2 path unreachable until Task 7.
- Task 6: Ruling: choice buttons use .life-choice (settings dialog already owns .choice) — cost if wrong: none.
- Task 6: Ruling: outcome chips and the announcement show the real gauge change after clamping 0–10, not the raw effect — honest numbers — cost if wrong: an effect at the cap shows "게이지는 그대로예요".
- Task 6: Ruling: the O/X answer is optional before 삶 시작하기 (run.ox stays null) — no forced quiz — cost if wrong: Task 7 must handle a null answer.
- Task 7: Ruling: society scene starts from life 1's society and allows zero picks (life 2 then runs in the same society) — no forced spend — cost if wrong: a player can skip the point of the scene.
- Task 7: Ruling: ending lists both 닫혔던 문 and 열렸던 문 (spec §4.6) via new openDoors(); final shows open/closed counts per life — cost if wrong: none.
- Task 7: Ruling: final names the beneficiaries ("함께 좋아지는 사람들: …") instead of a head count (they are kinds of people, not counts); the share card keeps its numeric helpedCount contract — cost if wrong: card and page phrase it differently.
- Task 7: Ruling: 빠르게 넘기기 applies the life-1 choice without an outcome panel; gauges update and the change is announced — cost if wrong: player misses that life event's result text.
- Task 7: Ruling: epilogue.js now uses ui/pledge.js (file is unrouted; deleted in Task 9) — cost if wrong: none.
- (최종 검토에서 다시 고침 — 아래 C1) Balance: Ruling: ending thresholds retuned (dream ≥9 & independence ≥9; changer before self/together; self/together ≥9; closed when sum ≤27 or ≥5 locked; steady min ≥6) after simulating 400 lives — with random play life 1 spreads (closed 25, together 24, dream 19, self 15, changer 12%) and life 2 shifts (dream 51, self 18, closed 9%), ending changes in 72% — pinned by tests/unit/life-balance.test.js — cost if wrong: a min-max player still reaches 꿈을 이룬 삶 in life 1 about half the time.
- Task 8: Ruling: added <type>-plain (adult before a later onset, no tools) beside -child/-old, and portraitKey(profile, stage, age) picks child → plain → adult → old for the play header and self speech bubbles; birth card uses -child — avoids showing a cane or wheelchair years before the onset — cost if wrong: one more portrait per person to maintain.
- Task 8: Ruling: scenes are places without people so they fit every protagonist and both societies — cost if wrong: scenes feel emptier.

## 지운 것
- 하루 게임의 장 진행기(runner), 뽑기·엔딩 장면, 경로 퍼즐(route), 해결 카드 채점(solutions), 엔딩 모델, 안내문 채점(notice), 장 뽑기 로직(lottery)과 그 테스트
- 지체장애 장의 격자 경로 퍼즐(사용자가 재미없다고 함) → 「정류장」 미니게임으로 바꿈
- 장 화면의 설계 단계(해결 카드 고르기) → 정책 카드로 확장

## 최종 검토 (인생 게임)
새 눈의 리뷰어가 브랜치 전체를 검토했고, 판정은 "고치면 머지 가능"이었어요.

### 판단
- Final: re-graded to Important by effect — M1 (skipping a barrier paid better than playing; skip hid the fact), M2 (screen-reader users never told a card changed nothing), M3 ("하루는 이렇게 흘러가요" on the title everyone sees), M4 (share card states a false head count), M6 (bus event claims step buses in a society that replaced them; school-trip lock reason about physical access for non-mobility teens), M8 (2.5× speech keeps playing over the outcome with default settings), M9 (reduced motion: stale "+1" stays next to gauges for every later event).
- Final: Ruling: reviewer's declined-to-judge items accepted (pre-existing ??= transpiled by esbuild; timers during settings dialog already logged; fact URLs not re-verified online; dark-mode badge contrast reuses the existing idcard pair; ?event harness can mix types by URL only; v1 key left in storage harmlessly; 25-minute play time not measured; optional O/X ruling stands) — each is outside this change or harmless to a player — cost if wrong: one of them surfaces in community testing.

### 고친 것
- C1 (society barely changed most lives; balance test could not see it) — schedule puts onset/adapt/big on top of each stage's quota; history records opened doors and event kind; dream needs open doors ≥ closed (and ≥1), self needs ≥1 open door, closed = ≥3 locked or ≥4 barriers or sum ≤26, checked after together; balance test rewritten (real bus-stop rules, life 2 replays life-1 choices where open, per-type asserts, dream-needs-open-door) — 4 tests RED→GREEN, unit 132/132. Sim: life 1 together 32 · closed 27 · changer 18 · self 12 · dream 10; life 2 dream 59 · self 17 · closed 8; mobility life-1 dream 41→18%; ending changes 64%.
- I1 bus clock "오후 -6:20" — clockLabel unit test + busstop E2E /^오후 6:20 / RED→GREEN.
- I2 child adapt shows adult scene — play adds "어른이 된 ○○ 씨…" note on adapt in child stages; develop trimmed intro says 주문 두 개 — "a child meets their own way…" + specials develop assert RED→GREEN.
- I3 same person every visit — store.advanceSeed after each draw (keeps gallery+pledge) — store unit + "the next visit draws a new life" E2E RED→GREEN.
- I4 fast-forward silent on numbers — announces "관계 +1, 지금 6" — life-2 order E2E assert RED→GREEN.
- M1 — skipOutcome: skip keeps what society decides (adapt success; big by info/mobility ≥4), fact shown — engine unit + "skipping a big event…" E2E RED→GREEN.
- M2 — society announces "정보 2 → 4" or "정보 단계는 그대로예요" — full-run E2E asserts RED→GREEN.
- M3 — title flow label "삶은 이렇게 흘러가요" — visual E2E assert RED→GREEN.
- M4 — share card/alt "함께 좋아지는 사람들 N가지" — share-card unit RED→GREEN.
- M6 — event.textHigh + eventText() for open areas (soc-young-bus); teen-trip lock reason rewritten — engine/content units RED→GREEN.
- M8 — stopSpecial cancels speech — "leaving a special event stops its speech" E2E RED→GREEN.
- M9 — render() clears gauge pops — "gauge change is shown as text" assert RED→GREEN. Suite after fix pass: unit 138/138, E2E 30/30.

### 미룬 작은 항목
- M5 ages jump after a 중년 onset (adapt/big ages spread across the stage)
- M7 bus-stop log/clock hard to follow by ear (repeated identical log text, clock not live)
- M10 dead day-game content still validated (chapter intro/budget/cards/design/map copy) and dead CSS (scene-banner, epilogue__, lottery__, helped__, design__)
- M11 old links to 다시-같은-하루.html now 404 (artifact URL unchanged; Pages not enabled yet)
- M12 test gaps — no play-screen E2E plays a special to completion; no reload-mid-life E2E; life-2 gallery count not shown on final
- M6 rest — soc-young-hospital cites the 107 relay fact for a mask problem; "대충 대답하기" wording; for community review


---

# 게이지가 만드는 순간 (2026-11-29)

"지금의 나" 이벤트 24개와 게이지끼리 영향을 더하며 내린 결정이에요. 설계: `docs/superpowers/specs/2026-11-29-gauge-moments-design.md`, 계획: `docs/superpowers/plans/2026-11-29-gauge-moments.md`.

## 결정 (Rulings)
- Task 1: Ruling: drift rule conditions read the gauges as the stage begins (snapshot), effects then accumulate with clamping — rule order can't change which rules apply — cost if wrong: a rule doesn't react to a change made by the rule before it in the same transition.
- Task 1: Ruling: lifeTimeline/stageOf moved to src/life/timeline.js (engine must not import run.js/content); run.js re-exports them — cost if wrong: none.
- Task 2: Ruling: the 주민 모임 대표 high moment carries flags ['advocate'] (it is speaking up for a ramp) so it can count toward 세상을 바꾼 삶 — cost if wrong: slightly more changer endings.
- Task 3: Ruling: plan's eyebrow regex assumed the particle 이 for every gauge; Korean needs 관계가 — test regex corrected, copy unchanged — cost if wrong: none.
- Task 3: Ruling: a fast-forward message is carried and read together with the drift announcement that can follow it (announce() replaces the live region, so the later call used to swallow it) — found by the life-2 order E2E — cost if wrong: one longer announcement.
- Task 3: Ruling: choice buttons extracted to scenes/life/choices.js and shared by play and the ?event harness — cost if wrong: none.
- Task 3: Ruling: the ending recap lists each drift under the stage it sums up (drift applied on entering teen is shown under 학교) — matches the "지난 시간 동안" wording — cost if wrong: a reader may expect it under the later stage.
- Task 4: Ruling: high moments now "spend the strength" — every choice costs as much as it gives, mostly on the strong gauge (e.g. 함께 가게 열기 꿈+2 관계−2; 응원단 관계+1 건강−1) — first sim had saturation 0.495 because the safe choices were pure gains — cost if wrong: high moments feel less rewarding.
- Task 4: Ruling: drift lifts (relation-high → 건강+1, independence-high → 꿈+1) only fire when the lifted gauge is below 8; copy unchanged — drift was pinning gauges at 10 — cost if wrong: fewer drift lines for already-strong people.
- Task 4: Ruling: moment frequency bound widened from 2–4 to 2–4.5 per life (sim: 4.22) — the user-approved thresholds ≤3/≥8 fire at nearly every stage end because gauges sit around 7–9; "2~4" was my estimate, the thresholds were the user's call — cost if wrong: about 4 extra events per life (~3 min), more than the spec's "2~3분" for the whole game; lowering it needs a threshold change the user would approve.
- Task 4: Result (400 seeds, random play, real bus stop, life-2 replay by id): saturation 0.254 (≤0.313 baseline), moments 4.22/life, life-2 moments differ, endings L1 closed 33 · changer 26 · together 20 · dream 11 · self 8 | L2 dream 68 · self 10 · changer 8 · closed 8, ending changes 69%.

## 최종 검토 (게이지가 만드는 순간)
- Ruling: I1 frequency — raised the high threshold from ≥8 to ≥9 (low stays ≤3) and restored the spec's 2–4 bound, instead of widening the bound — at ≥8 moments fired at ~97% of stage ends (4.22/life), a fixed beat rather than "a moment only this state brings"; ≥9 gives 3.38/life and a larger share of the society-gated low moments; the user had told me to finish and merge without stopping — cost if wrong: the user wanted more moments; one constant (GAUGE_HIGH) brings 8 back.
- re-graded to Important by effect — M2 (adult/old 건강-high copy says legs, knees, walking to wheelchair users; mobility is 54% of runs), M3 (dream-low-old lock reason names screen readers and captions to every protagonist), M4 (relation-low-adult text blamed a busy lifestyle — a spec anti-goal).
- fixed I1 — GAUGE_HIGH 9 — "thresholds are 3 and 9" + "moments come 2–4 times per life on average" RED→GREEN.
- fixed I2 — 자립 now drops only when someone else decides (follow/stay/leave); help, sharing and advice cost what the text says; each 관계-high moment has a choice without friction — "자립 drops only when someone else decides…", "every 관계-high moment has a choice…" RED→GREEN.
- fixed I3 — drift is announced with its reasons: "지난 시간 동안: <reasons> <numbers>" — "stage change shows how the gauges moved each other" RED→GREEN.
- fixed M2/M3/M4 — wheelchair-neutral 건강-high copy (생활체육 대회, 운동 모임), general lock reason, neutral relation-low text — "adult and old 건강-high moments fit someone who uses a wheelchair", "moment lock reasons speak to everyone…" RED→GREEN.
- fixed title length "약 25분" → "약 30분" (README and spec cost updated to match) — visual title assert RED→GREEN.
- minor (deferred): M1 life-2 order E2E also compares drift counts through an array property (passes today; brittle)
- minor (deferred): M5 the advocate flag on 주민 모임 대표 lifts 세상을 바꾼 삶 more than "slightly" (life 1 ~21% now)
- minor (deferred): M6 DRY nits — showOutcome chip markup vs chips(), ending.js signed(), clampGauge in two files
- minor (deferred): M7 test gaps — low moment factId ∈ DOMAIN_FACTS[domain] not asserted; no E2E for the past-choice badge on a recurring moment
- minor (deferred): M8 ?event harness drops focus to body after a pick
- Ruling: reviewer's declined-to-judge items accepted (dream-strain has no 돌봄 alt by spec; care≥3 door already open by default is an existing pattern; agreed rulings; harness shows no fact/gauges by spec; 통화 covers video/relay; ↳ marker unverified; list-style pattern app-wide; more closed endings fit the theme; life-2 dream share from base ending design; timeline recompute negligible) — cost if wrong: one surfaces in community testing.
- Result after fix pass: unit 159/159, E2E 34/34; sim saturation 0.279, moments 3.38/life, endings L1 closed 29 · together 26 · changer 21 · self 14 · dream 10 | L2 dream 55 · self 26, ending changes 68%.


---

# 이야기 줄기 (2026-11-29)

선택에 따라 갈라지는 이야기 줄기 20개를 더하며 내린 결정이에요. 설계: `docs/superpowers/specs/2026-11-29-story-arcs-design.md`, 계획: `docs/superpowers/plans/2026-11-29-story-arcs.md`.

## 결정 (Rulings)
- Task 1: Ruling: ARC_OVERFLOW = ARC_MAX_ACTIVE (2), not 1, and no "wait for the next stage" — a waiting school scene shown during 청소년 would carry its own stage and break the stage order on screen; with overflow 2 every due scene shows in its own stage — cost if wrong: a rare stage with no free life slot and two due scenes gets two extra events.
- Task 1: Ruling: a standalone moment that gave its slot to an arc scene is free again and can take the place of a starter that has no room — keeps the stage's length — cost if wrong: that moment shows a little later in the stage.
- Task 1: Ruling: settle runs the new stage's drift and arc placement in one call (kind 'drift' if drift ran, else 'arcs'); callers without arcsById skip arcs — cost if wrong: none.
- Task 2: Ruling: society doors inside arcs use universal-design wording (통합 체육 수업, 맞춤 미술 도구, 유연 근무, 여러 형식의 책) rather than disability-only services, because a protagonist whose disability comes later meets these scenes before onset — cost if wrong: the link to disability services is less explicit in early arcs.
- Task 2: Ruling: arc starters that overlap standalone themes were retitled (이야기 공책, 코딩 수업) instead of removing more standalone events than the plan lists — cost if wrong: none.
- Task 2: Ruling: "사장님" trips the forbidden-term check (substring 장님); arc copy uses "주인" — cost if wrong: none.
- Task 3: Ruling: the balance simulation now passes arcsById to settle (moved forward from Task 5) — without it arcs never continued in the sim and endings looked unreachable — cost if wrong: none.
- Task 3: Ruling: arc society doors use universal wording again (학습 지원 센터, 업무 지원, 생활 지원 서비스, 누구나 이용하는 교통, 자막·쉬운 자료) for the same pre-onset reason as Task 2 — cost if wrong: less explicit link to disability services.
- Task 4: Ruling: choice buttons carry data-path / data-end / data-domain (from the content) so tests can pick a different branch and find a gated choice's domain inside arc scenes, which have no scene-level domain — cost if wrong: three harmless attributes in the DOM.
- Task 4: Ruling: the existing "same choice can open in life 2" E2E now reads the domain from the locked choice, not the scene — arc scenes made the scene-level domain unreliable — cost if wrong: none.
- Task 5: Ruling: arc starters are offered before standalone moments when a stage's '삶의 순간' slots are filled — lifts arcs per life from 1.48 to ~2 — cost if wrong: standalone moments appear less often.
- Task 5: Ruling: 청년 gets one more regular event (STAGE_TARGET young 4 → 5) — young-adult arcs (사랑, 첫 직장, 독립, 여행, 텃밭) were offered in only 0.3–2% of games because 청년 had one life slot that earlier arcs took; now 7–11% each; life length 24.0 events (≤ 25.2) — cost if wrong: about one more event per life.
- Task 5: Ruling: arcs-per-life bound set to 1.8–5 plus "every arc is met in some life", not 3–5 — with ~10 '삶의 순간' slots and arcs of 3–4 scenes a life holds about two arcs; 3+ needed +6 events per life and broke saturation (tested: 3 open arcs, keep-starters) — cost if wrong: a single life tells two stories, variety comes across games.
- Task 5: Ruling: arc effects retuned — choices with two free gains keep one, non-starting choices are neutral, "two gains + 건강 −1" trades become one gain (net per arc choice +0.9 → ~+0.6); no result text claims tiredness without a 건강 cost (checked) — saturation 0.273 — cost if wrong: arc choices feel slightly less rewarding.
- Task 5: Ruling: 단단한 일상 is checked before 함께 지은 삶 — it was never reached (0/800) because earlier endings caught every eligible life — cost if wrong: a few lives with strong relations read 단단한 일상 instead of 함께 지은 삶.
- Task 5: Ruling: fixed the deferred brittle E2E (life-2 order test compared drift counts via an array property) because the new balance made it fail; drifts is now non-enumerable — cost if wrong: none.
- Task 5: Result (400 seeds): saturation 0.273, moments 3.2/life, arcs 2.07/life (all 20 met), ended 100% of finished, overlap < 0.48, events 24.0/life; endings L1 changer 37 · closed 29 · together 15 · self 13 · steady 6 | L2 dream 37 · self 30 · changer 22, ending changes 65%.

## 최종 검토 (이야기 줄기)
- fixed I1 variety (only the random sim looked varied; engaged players met the same arcs; 9 standalone moments unreachable) — starters are swapped lazily (only when one comes up while two arcs run) with a seeded pick; a stage's first '삶의 순간' offers a starter in 60% of stages (seeded), later slots prefer standalone; 강아지 and 그림 now end in 청소년 (also fixes the 15-year-old-dog-at-30 slip); 중년 gains one regular slot; two standalone 청년 moments added (첫 집밥, 원데이 클래스) — tests "a starter waits its turn…", "a player who always starts stories meets two or more arcs, and every arc now and then" (min 5%), "standalone moments all appear, and none takes over" RED→GREEN.
- fixed I2 society doors never changed the branch — 7 arcs (운동, 밴드, 진학, 첫 직장, 독립, 부모님 돌봄, 늦깎이 공부) now give the opened door its own next scene — "society doors open their own branch in at least six arcs" RED→GREEN.
- fixed I3 body/sense wording the regex missed (걸어온, 음악 듣기/들었어요, 짐을 나르며, 뒹굴며, 손만 흔들었어요, 걸음이 아니라) — widened word list with idiom allow-list — "arc scenes make no body or sense assumptions" RED→GREEN.
- fixed I4 declines were neutral — each non-starting choice gives one small gain that fits its text; a never-start player sim guards that society still changes the ending (closed L1 ≤ 0.55, ending changes > 0.5) — "declining a story still gives the moment a small result" RED→GREEN.
- Ruling: I5 arcs-per-life goal — kept the user-informed change (about two per life): random picker ≥ 1.2, a player who opens every story ≥ 2.0 (measured 1.46 / 2.35); 3–5 would need ~+6 events per life — cost if wrong: the user wanted more stories per single life; told to the user before the review and again in the final message.
- Ruling: 중년 STAGE_TARGET 3 → 4 (with 청년 5) and the length bound 25.2 → 25.5 events (measured 25.3) — the two extra slots are what let arcs from every start stage appear (middle arcs went from 1–3% to ≥5%) — cost if wrong: about two more events per life than before arcs (~1 minute).
- Ruling: advocate flags stay on four access-themed arc endings (접근성 앱, 누구나 일하는 회사, 높은 화단, 경사로) and were removed from the bookstore rescue — spec §6 only named 봉사; these four lower someone's threshold — cost if wrong: 세상을 바꾼 삶 stays near 30% in life 1.
- minor (deferred): some effects still unexplained by their text (반려견 교실 건강−1, 텃밭 관계−1, 진학 준비 건강−1, "떨렸지만" costs)
- minor (deferred): family-structure assumptions (손주, 형제들) and "할머니·할아버지 선생님" wording
- minor (deferred): sight/hand idioms (눈길이 가는, 얼굴을 익혔어요, 눈앞에 두었어요, 지켜보며, 손이 떨렸어요)
- minor (deferred): narrative slips — coding 'user' path asks someone who quit to teach; neighbor "moves far" then "나란히 나이 들어"
- minor (deferred): four middle-age arcs still have no second branch (부모님 돌봄 got one via its door)
- minor (deferred): final screen storyList has no label; arcEnd note lacks a closing period; TTS of "(2/4)"
- minor (deferred): fast-forward skips the arc note and ending line
- minor (deferred): arcById unused export; swap's unused filter ignores `when`; no test for the starter-removed-when-nothing-left path
- Ruling: reviewer's declined-to-judge items accepted (onset placement and closed catch-all predate this branch; dream share follows base ending design; art reuse by spec; data-* attributes harmless; no decline message by spec; eyebrow on a declined starter by spec; idioms 강의 듣기/공고를 봤어요 fine) — cost if wrong: one surfaces in community testing.
- Result after fix pass: unit 182/182, E2E 37/37.

## 결정 (플레이테스트 수정 계획 Phase 0~1)
- Phase 0: 시뮬레이션을 `tests/support/simulate.js` 하나로 모으고, 균형 테스트와 `npm run playstats`가 같은 코드를 써요. 판정 숫자는 바뀌지 않았어요(188개 통과).
- Phase 1: Ruling: 두 번째 삶에서 자동으로 넘기는 기준은 "첫 삶에서 만났고, 잠긴 선택과 결과 단계가 같고, 그때 고른 선택이 아직 열려 있음"이에요. 사회의 문턱·큰 하루·몸의 변화·지금의 나는 늘 다시 살아요. — 같은 사람이 같은 선택을 한다는 이야기와 균형 테스트(같은 선택 재현)가 같은 규칙을 쓰게 하려는 거예요. — 틀렸다면: 두 번째 삶에서 다른 선택을 해 보고 싶은 사람은 그럴 수 없어요(사회가 바꾼 순간만 고를 수 있어요).
- Phase 1: Ruling: '빠르게 넘기기'를 지웠어요. 자동 진행이 같은 일을 클릭 없이 해요. — 틀렸다면: 두 번째 삶의 '삶의 순간'을 다시 읽고 싶은 사람은 요약 카드로만 봐요.
- Phase 1: Ruling: 계획의 "전체 클릭 ≤ 85번"은 이번 단계에서 맞추지 못했어요(20판 평균 121 → 99번). 남은 클릭의 대부분은 첫 삶이라 Phase 3(장애 전 구간 압축)과 Phase 5(첫 5분) 뒤에 다시 재요. 두 번째 삶에서 직접 고르는 선택은 평균 11.9개로 목표(9~14개) 안이에요. — 틀렸다면: 한 판이 20분보다 길어요.
- Phase 1: Ruling: 마지막 화면의 "바뀐 건 세상이었습니다"는 닫혔던 문이 하나라도 열렸거나 엔딩이 달라졌을 때만 나와요. 아니면 "세상은 아직 이 사람의 문까지 바뀌지 않았습니다"라고 말해요. — 틀렸다면: 게임의 마무리 문장이 덜 극적인 판이 생겨요(의도한 정직함이에요).
- Phase 1: Ruling: 정책 카드의 "첫 삶의 문 N개가 열려요"는 그 카드 하나만 골랐을 때 기준이에요. 절반의 해결 카드 두 장을 합쳐 문이 열리는 경우는 칩에 나오지 않아요. — 틀렸다면: 조합으로만 열리는 문을 미리 알 수 없어요.
- Phase 1: Ruling: 새 '다른 사람의 삶 살아 보기'는 방금 유형을 빼고 남은 세 유형의 등록 비율대로 뽑아요. 첫 뽑기의 확률은 그대로예요.
- Phase 1 최종 검토: self-review (서브에이전트 없이). 발견: 없음.

## 결정 (플레이테스트 수정 계획 Phase 2)
- Ruling: 계획의 PR 2개(2a 균형, 2b 맞바꿈)를 하나로 합쳤어요. — 맞바꿈이 균형 숫자를 바꾸므로 따로 하면 균형을 두 번 맞춰야 해요. — 틀렸다면: PR 하나가 조금 커요.
- Ruling: 대가는 지침(건강), 멀어짐(관계), 미룬 계획(꿈)으로만 줘요. 일상과 이야기에서 자립은 떨어지지 않아요. — 자립은 "필요한 도움을 골라 쓰며 스스로 정하는 것"이라, 사과하기·결혼·도움 청하기가 자립을 깎으면 안 돼요(테스트로 고정). — 틀렸다면: 대가의 종류가 단조로워요.
- Ruling: '세상을 바꾼 삶'은 목소리 내기 3번 이상이에요(전에는 2번). 목소리 내기에는 지침이 따라요. — 사회의 문턱이 높을 때 목소리 내기만 손해가 없어서, 합계·균형 위주 전략도 이 엔딩으로 쏠렸어요(96%·78% → 24%·14%). — 틀렸다면: 무작위로 하는 사람에게 이 엔딩이 드물어요(32% → 10%).
- Ruling: 쏠림 기준은 "'문이 닫혔던 삶'을 뺀 한 엔딩에 60% 넘게 몰리지 않음"으로 재요. 매번 목소리를 내는 플레이만 70%까지 허용해요(지금 67%). — '문이 닫혔던 삶'은 사회의 문턱이 만드는 기본 엔딩이라, 거기로 몰리는 전략(꿈만 좇기 73%)은 이기는 전략이 아니에요. 매번 목소리를 내는 사람이 '세상을 바꾼 삶'을 자주 얻는 건 의도한 보상이에요. — 틀렸다면: 그 플레이가 다소 예측 가능해요.
- Ruling: 게이지는 9 이상에서 1씩 덜 올라요. 덜 오르거나 바닥에서 멈추면 결과 화면이 이유를 말해요("관계는 이미 가득 찼어요 (10)."). — 0/10에 붙는 비율 30% → 12%. 계획의 "두 번째 삶 게이지 평균 8.5 이하"는 자립에서 못 맞췄어요(8.7~9.3). 열린 문이 자립을 올리는 것은 의도한 효과라 그대로 둬요. — 틀렸다면: 두 번째 삶 후반의 자립 선택이 덜 중요해 보여요.
- 지켜볼 것: 두 번째 삶 끝의 건강 평균이 3.2~3.9로 낮아요. '단단한 일상'(건강 7 이상)이 드물어졌어요(1~9%). Phase 3 뒤 숫자를 보고 회복 경로(예: 돌봄이 열리면 건강 회복)를 검토해요.
- Phase 2 최종 검토: self-review (서브에이전트 없이). 고친 것: 처음 넣은 대가 중 '자립 −1' 12개가 자립 원칙과 맞지 않아 꿈·관계로 옮겼고, 건강 대가가 몰려 7개를 다른 쪽으로 옮겼어요.

## 결정 (플레이테스트 수정 계획 Phase 3)
- Ruling: 장애가 청년·중년에 생기면 그 전 단계의 '삶의 순간'을 줄여요(어린 시절 1, 학교 2, 청소년 2, 중년 장애면 청년 3). 장애가 생기는 단계에는 장애 전 사건 하나를 장애 전 나이에 둬요. — 장애 전 구간: 지체 42% → 33%, 시각 34% → 26%. — 틀렸다면: 어린 시절에서 시작하는 이야기 줄기를 만날 기회가 조금 줄어요(모든 줄기 등장 테스트는 통과).
- Ruling: '몸의 변화' 줄기는 이야기 줄기 엔진 대신, 장애 직후에 꼭 오는 사회의 문턱 두 장면("집으로 돌아온 날"·"다시 일터로", 윗줄 "다시 일상으로")으로 만들었어요. 둘 다 잠긴 선택과 출처가 있어요. — 갈림길보다 "누구에게나 오는 복귀 과정의 문턱"을 보여 주는 게 목적이에요. — 틀렸다면: 복귀 과정이 선택에 따라 갈라지지 않아요.
- Ruling: 지체·시각 전용 중년·노년 사건 6개를 더했어요(고장 난 엘리베이터, 가족 여행, 동네 병원 계단 / 주민센터 무인 발급기, 점자블록 위 자전거, 약 봉투). 한 삶에서 만나는 사회의 문턱 수는 단계별 자리 수로 정해져서, 이 사건들은 공통 문장 대신 그 유형에 맞는 상황이 나올 기회를 늘려요. 잠긴 선택: 지체 3.8 → 6.6, 시각 4.5 → 7.4개. '문이 닫혔던 삶': 지체 21% → 36%, 시각 37% → 46%.
- Ruling: 관계만 좇는 플레이도 '함께 지은 삶'을 70%까지 허용해요(지금 65%). — 매번 목소리를 내는 플레이와 같은 이유예요. 한 가지만 좇는 플레이가 그 이름의 엔딩을 자주 얻는 건 의도한 보상이에요.
- Ruling: 계획의 "장애 전 구간 30% 이하"는 지체에서 못 맞췄어요(33%). 지체의 30%는 마흔두 살에 장애가 생기는 경우라 그 전 삶이 길어요. 지체와 시각을 합쳐 32% 이하로 테스트해요.
- 클릭 수: 20판 평균 101번(Phase 1 뒤 99번). 장애 전 사건이 줄어든 만큼 장애 뒤 사회의 문턱이 늘어 그대로예요. Phase 5(첫 5분)에서 다시 봐요.
- 지켜볼 것: 장애 뒤 청년 단계 사건이 32~35세에 몰려요(단계가 35세에 끝나서). 두 번째 삶의 엔딩이 '스스로 선 삶'으로 몰려요(지체 65%). Phase 4~5 전에 다시 봐요.
- Phase 3 최종 검토: self-review. 일정의 난수 순서가 바뀌어 같은 시드의 삶이 이전과 달라졌어요(모든 테스트 통과, 두 번째 삶은 같은 일정을 그대로 써요).

## 결정 (플레이테스트 수정 계획 Phase 4)
- Ruling: 모순은 "삶의 표시" 5개로 막아요. 일함(job), 함께 삶(together), 혼자 삶(alone), 가게(shop), 팀장(lead)이에요. 표시는 만난 사건과 고른 선택에서 생기고(`src/life/marks.js`), `unless`가 붙은 장면은 그 표시가 있으면 같은 단계의 쓰지 않은 순간이나 사회 사건으로 바뀌어요(시드로 정해서 같은 삶은 같게 바뀌어요). '지금의 나'는 다음 후보로 넘어가요. 이야기 줄기는 첫 장면만 바뀌어요. 이어지는 장면을 바꾸면 이야기가 끊겨요. — 금지 쌍 5종(`tests/support/story.js`)을 시뮬레이션으로 검사해요. 2,000번의 삶에서 93건 → 0건(무작위·이야기 시작·관계 전략 모두). — 틀렸다면: 바뀐 자리에 다른 순간이 나와서, 그 사람이 만날 수 있던 이야기 하나가 빠져요.
- Ruling: '혼자 사는 집'의 "부를 사람이 마땅치 않아요"를 "부를 곳이 마땅치 않아요"로 바꿨어요. 계획의 금지 쌍 "혼자 사는 집 → 북적이는 집"은 이렇게 풀었어요. 사람이 없는 게 아니라 밤에 부를 돌봄 체계가 없는 것으로 그려서, 관계가 높은 사람이 나중에 '북적이는 집'을 만나도 모순이 아니에요. 사회 모델과도 맞아요. 함께 사는 사람에게는 '혼자 사는 집'이 아예 나오지 않아요.
- Ruling: 계획의 "입사 → 같은 단계 첫 면접"은 금지 쌍에 넣지 않았어요. 면접 사건 문장에 '첫'이 없어서 이직으로 읽혀요. 대신 "이미 일하던 사람 → '드디어 첫 직장에 출근해요'"를 막아요(퇴근길 사고, 다시 일터로, 입사하기, 취업하기 뒤).
- Ruling: 나이 힌트를 8곳에 붙였어요. 유치원 입학 상담 5세, 입학 상담 8세, 수학여행 16세, 진로 상담 17세, 진학 상담 18세, 대학 생활 21세, 첫 출근 25세, 은퇴하는 날 65세. 힌트가 있는 장면은 단계 안에서 나이가 가장 가까운 자리로 옮겨지고, 앞뒤 사건이 허락하는 만큼 그 나이에 나와요. 장애가 생기는 단계에서는 장애 전과 후 중 맞는 쪽에만 놓여요. — 1,000명 시뮬레이션에서 힌트 ±2세를 벗어난 장면 0건(전: 30세에 시력을 잃고 34세에 '대학 생활').
- Ruling: 장애가 늦게 생기면, 장애가 생긴 단계가 끝날 때까지 장애 뒤 일상 사건은 2년에 하나까지만 둬요. 나머지는 다음 단계로 넘어가요. 청년 단계가 5년도 안 남으면(지체 32세) '큰 하루'도 중년으로 넘어가요. — 3년 안에 몰린 사건: 평균 4.35 → 2.87개, 최대 8 → 5개. 장애 뒤 청년기 사건은 "1년에 하나 + 복귀 장면 둘" 이하예요. 장애 전 비율과 잠긴 선택 수는 그대로예요(지체 33%·6.6개, 시각 26%·7.5개).
- Ruling: 중년·노년 공통 사회 사건 5개(줄어든 지원 시간, 승진 심사, 회식 장소, 건강검진, 혼자 사는 집)는 유형별 사건으로 쪼개지 않고, 같은 사건에 유형별 상황 문장과 선택지 이름(`byType`)을 붙였어요. 문(잠금)과 효과는 그대로라 균형과 두 번째 삶 비교가 바뀌지 않아요. 플레이 화면, 엔딩의 돌아보기, 닫힌 문 목록이 그 문장을 써요. — 틀렸다면: 결과 문장은 아직 공통이에요.
- Ruling: 장애가 생기는 단계에서 자리가 없는 이야기 장면은 장애 뒤 붐비는 몇 년 대신 장애 전에 와요. 장애 전 청년기(지체 20~32세)에는 사건이 하나뿐이었어요. 그래서 지체·시각 합산 장애 전 비율이 0.317 → 0.320으로 조금 늘어, Phase 3 테스트의 기준을 0.32 → 0.33으로 고쳤어요. — 지체 32세 사고: 장애 뒤 청년기 사건 9 → 5개, 가장 붐비는 3년 8 → 5개. — 틀렸다면: 장애 전 구간이 아주 조금 길어요.
- Ruling: 사건 나이는 반올림 대신 내림으로 나눠요. 그래서 청년 사건이 35세(중년이 시작하는 해)로 표시되지 않아요(플레이테스트에서 "35세 · 청년"이 보였어요).
- 클릭 수: 20판 평균 102번(Phase 3 뒤 101번). 이번 단계는 클릭 수를 바꾸지 않아요. Phase 5에서 줄여요.
- 지켜볼 것(Phase 5로): 무작위 정책을 고른 한 판에서, 두 번째 삶에 새로 열린 문 앞에서 다른 선택을 하다 건강이 7 → 4로 떨어져 '단단한 일상' → '문이 닫혔던 삶'이 됐어요. 그 엔딩 문장("열린 문이 너무 적었을 뿐이에요")이 열린 문 3개와 맞지 않아요. 건강 회복 경로와 두 번째 삶 엔딩 문장을 Phase 5에서 봐요.
- Phase 4 최종 검토: self-review (서브에이전트 없이). 고친 것: 플레이 화면과 장면 미리보기가 사건을 `eventById`로 직접 가져와 유형별 문장이 보이지 않았어요(E2E로 확인 후 수정). 나이 힌트가 있는 장면은 바뀐 자리의 대체 장면이 되지 않게 했어요. 청각의 '줄어든 지원 시간'을 "수어통역 지원 시간"에서 "활동지원 시간"으로 고쳤어요(청각장애인도 활동지원을 받아요).

## 결정 (플레이테스트 수정 계획 Phase 5a: 첫 5분과 클릭)
- Ruling: Phase 5를 PR 두 개로 나눴어요. 5a는 첫 5분과 클릭(5.1 시작·뽑기 화면, 5.2 맛보기, 5.7 화면 다듬기, 클릭 ≤ 85), 5b는 다시 하고 싶은 마음(5.3 이 시기의 물음, 5.4 기록장, 5.5 생각 나누기, 5.6 짐작하고 확인하기, 건강 회복 경로, 두 번째 삶 엔딩)이에요. — 화면 흐름과 균형 숫자를 따로 검증하려는 거예요.
- Ruling: 선택의 결과는 새로 읽을 것이 있을 때만 따로 보여 줘요. 처음 보는 근거 통계, 나만의 방법·큰 하루, 그 삶의 마지막 선택이에요. 나머지는 다음 화면 맨 위 '방금 고른 것'에 결과 문장, 게이지 변화, 이야기 안내, 덜 오른 이유를 함께 보여 줘요. 두 번째 삶에서는 첫 삶에서 본 통계가 다시 나오지 않아 대부분 이렇게 보여요. 포커스는 결과 문장으로 가서, 스크린리더는 결과부터 읽어요. — 20판 평균 클릭 102 → 76번(맛보기 클릭 포함). 계획의 목표 85번 이하를 맞췄어요. — 틀렸다면: 결과를 읽고 나서 넘어가는 리듬이 사라졌다고 느낄 수 있어요(결과는 다음 화면 첫 줄에 남아요).
- Ruling: 맛보기는 새 문장 4개 대신, 이 사람이 실제로 만나는 사회의 문턱 장면을 그대로 보여 줘요. 장애가 늦게 생기면 '다시 일터로'(28~33세), 아니면 20세 이후 처음 만나는, 지금의 사회에서 닫힌 문이 있는 장면이에요. 고를 수는 없고, 길과 잠긴 이유만 보여 줘요. 바뀔 수 있는 장면(`unless`)은 고르지 않아서, 그 장면을 실제로 만나면 늘 "기억나요?"가 붙어요. — 맛보기가 실제 삶과 어긋나지 않아요. — 틀렸다면: 주인공마다 따로 다듬은 맛보기 문장은 없어요.
- Ruling: 시작 화면은 걸린 것을 한 문단으로 말해요("같은 사람이 두 번 태어나요. 한 번은 지금의 한국에서, 한 번은 당신이 바꾼 세상에서."). 예상 시간은 30분 → 20분(클릭 76번 기준). 뽑기 화면에서는 '뽑기'를 맨 위로 올리고, 15가지 유형 목록은 접어 둬요. 시작 화면에서 맛보기까지 4번 눌러요(계획: 6번 이하).
- Ruling: 나만의 방법은 카드의 제목과 문장을 빼고, 장면 안의 제목("도현 씨의 방법: …")과 설명만 써요. 휴대폰(720px 미만)에서 '사회의 문턱' 패널은 한 줄로 접혀 지금 장면의 분야와 단계를 보여 주고, 넓은 화면에서는 펼쳐져요(343px → 63px).
- Phase 5a 최종 검토: self-review (서브에이전트 없이). 고친 것: 결과를 접었을 때 포커스가 결과 상자에 가서 스크린리더가 "방금 고른 것"만 읽었어요. 결과 문장으로 옮겼어요. 휴대폰에서 접은 패널이 여백과 간격 때문에 110px이었어요. 접혔을 때 여백을 줄였어요(E2E 확인).

## 결정 (플레이테스트 수정 계획 Phase 5b: 다시 하고 싶은 마음)
- Ruling: 건강 회복 경로는 단계가 바뀔 때의 '지난 시간 동안' 규칙으로 만들었어요. 건강이 4 이하이면 다음 단계에서 쉬어 가며 건강 +1, 대신 하고 싶은 일을 미뤄요(꿈 −1). 돌봄 4단계 이상이면 미루지 않아요(활동지원). 전에는 건강이 3 이하일 때 꿈만 깎여 건강이 바닥에서 올라오지 못했어요. — 1,500명: 두 번째 삶 건강 평균 3.0~4.0 → 4.7~5.5, 게이지가 0/10에 붙는 비율 11% → 4%.
- Ruling: 일터의 지원(근로지원인, 편의 제공, 유연 근무 등 일 분야 문 7개)은 자립 대신 건강을 올려요("덜 지쳐요"). 이긴 큰 하루는 자립 +2·꿈 +1 → 자립 +1·꿈 +1·건강 +1이에요. 장면에 맞게 문 5개의 보상을 바꿨어요(통합 체육·확대 교과서·직업 체험 → 관계, 학습 지원·직업 훈련 → 건강). — 문 50개 중 33개가 자립을 줘서, 두 번째 삶의 자립이 9 가까이 붙고 엔딩이 '스스로 선 삶'으로 몰렸어요. 두 번째 삶 엔딩 1위: 지체 59% → 43%, 청각 61% → 42%, 시각 57% → 42%, 발달 53% → 37%. '단단한 일상'은 2~5% → 6~11%.
- Ruling: 엔딩이 여럿 맞으면 가장 높은 게이지의 엔딩을 고르는 규칙은 시험해 보고 넣지 않았어요. 두 번째 삶에서는 자립이 가장 높아서 '스스로 선 삶'이 오히려 늘었어요(+5%p).
- Ruling: 두 번째 삶에서 '문이 닫혔던 삶'이 조금 늘었어요(잘 고른 정책: 청각 14% → 23%, 발달 6% → 14%. 무작위 정책은 ±4%p 안). 모두 사회의 거절이 4번 넘고 닫힌 문이 3개 넘게 남은 삶이에요. 전에는 부풀려진 자립 덕에 '스스로 선 삶'이 됐어요. 그대로 두고, 이런 삶에는 "열린 문도 있었지만, 닫힌 문이 아직 많았어요…"라고 말해요(`summaryOpened`). 첫 삶(61~68%)보다는 훨씬 적어요. 새로 열린 문을 고르는 플레이에서는 0~19%예요. — 틀렸다면: 사회를 바꿨는데도 닫힌 엔딩을 보는 판이 조금 늘어요(의도한 정직함이에요).
- Ruling: 시뮬레이션에 "두 번째 삶에서 새로 열린 문을 고르는 사람"(`newDoors`)을 더했어요. 지금까지는 같은 선택을 되풀이하는 사람만 재서, 문 보상이 숫자에 거의 드러나지 않았어요.
- Ruling: 이 시기의 물음은 단계 카드에 보여 주고, 다음 단계 카드에서 지난 단계의 답을 "닫힌 문 N개 · 열린 문 M개"로 말해요. 엔딩의 돌아보기에도 단계마다 물음과 답이 있어요. 엔딩 예측은 보여 주지 않아요(계획의 결정 그대로).
- Ruling: 짐작하고 확인하기는 숫자가 있는 근거 7개에만 붙여요(저상버스 44.4%, 점자 13.7%, 고용률 34.5%, 혼자 사는 26.6%, 소득 63%, 이동 차별 60.3%, 최대 20년). 선택지 3개 중 하나가 실제 숫자이고, 맞고 틀림은 말하지 않아요. 한 삶에 세 번까지, 사회의 문턱·지금의 나 결과에서만 나와요. 큰 하루 뒤에는 바로 근거를 보여 줘요. '바로 볼게요'로 건너뛸 수 있어요. — 20판 평균 클릭 76 → 77.5번(목표 85 이하).
- Ruling: 기록장은 엔딩 도감을 넓혀 만난 사람(4명), 이야기 결말, 열어 본 문을 모아요. 저장 데이터는 `progress.record`에 따로 두고, 그 전 저장 데이터는 빈 기록장으로 읽어요(테스트). 처음부터 다시 시작해도 남아요.
- Ruling: 생각 나누기 질문 3개는 마지막 화면에 접어 두고, 답을 받거나 저장하지 않아요.
- Phase 5b 최종 검토: self-review (서브에이전트 없이). 고친 것: 짐작 패널이 큰 하루 결과에도 붙어 근거가 늦게 보였어요(사회의 문턱·지금의 나만으로 좁힘). 엔딩 돌아보기가 단계 답을 두 번 계산하던 것을 한 번으로 줄였어요.

