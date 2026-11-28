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
