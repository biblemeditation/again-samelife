// One life, event by event: the gauges, the society around the person, the stages, and the choice in front of them.
import { h } from '../../engine/dom.js';
import { isReducedMotion } from '../../engine/a11y.js';
import { COPY } from '../../content/copy.js';
import { FACTS } from '../../content/facts.js';
import { LIFE, eventById } from '../../content/life/index.js';
import { DRIFT_RULES } from '../../content/life/drift.js';
import { ARCS_BY_ID } from '../../content/life/arcs.js';
import { protagonistById } from '../../content/life/protagonists.js';
import { STAGES } from '../../life/schedule.js';
import { DOMAIN_LABELS } from '../../life/society.js';
import { isOver, resolveEvent, applyChoice, applySpecialResult, eventText, skipOutcome, cappedGains, forType, outcomeNeedsScreen } from '../../life/state.js';
import { settle } from '../../life/moments.js';
import { replayPick } from '../../life/replay.js';
import { stageDoors } from '../../life/endings.js';
import { getRun, lifeTimeline, portraitKey } from '../../run.js';
import { button, narration, factCard, skipButton } from '../../ui/widgets.js';
import { societyMeters, whyDetails } from './society-view.js';
import { choiceButtons } from './choices.js';
import { runSpecial } from './specials.js';

const L = COPY.life;
const GAUGES = ['health', 'relation', 'independence', 'dream'];
const SPECIAL_KINDS = ['adapt', 'big'];
const CHILD_STAGES = ['child', 'school', 'teen'];
const signed = (d) => `${d > 0 ? '+' : '−'}${Math.abs(d)}`;
const SETTLE = { events: LIFE.events, eventById, rules: DRIFT_RULES, arcsById: ARCS_BY_ID };
const chips = (effects) => Object.entries(effects).filter(([, d]) => d)
  .map(([k, d]) => h('li', { class: `delta delta--${d > 0 ? 'up' : 'down'}`, text: `${L.gauges[k]} ${signed(d)}` }));
/** "관계 +1, 지금 6. 꿈 −1, 지금 3" — every gauge change in numbers and words (spec §4.3). */
const deltaSentence = (before, after) => GAUGES.filter((k) => after[k] !== before[k])
  .map((k) => `${L.gauges[k]} ${signed(after[k] - before[k])}, 지금 ${after[k]}`).join('. ');

function gaugeView() {
  const rows = {};
  const list = h('ul', { class: 'gauges', 'aria-label': L.gaugesLabel }, GAUGES.map((k) => {
    const fill = h('span', { class: 'gauge__fill' });
    const bar = h('span', { class: 'gauge__bar', role: 'meter', 'aria-label': L.gauges[k], 'aria-valuemin': '0', 'aria-valuemax': '10' }, fill);
    const value = h('span', { class: 'gauge__value', 'aria-hidden': 'true' });
    const pop = h('span', { class: 'gauge__pop', 'aria-hidden': 'true' });
    rows[k] = { bar, fill, value, pop };
    return h('li', { class: `gauge gauge--${k}` }, h('span', { class: 'gauge__label', 'aria-hidden': 'true', text: L.gauges[k] }), bar, value, pop);
  }));
  function update(gauges, before = null, { motion = true } = {}) {
    for (const k of GAUGES) {
      const { bar, fill, value, pop } = rows[k];
      const n = gauges[k];
      bar.setAttribute('aria-valuenow', String(n));
      bar.setAttribute('aria-valuetext', `10 중 ${n}`);
      fill.style.width = `${n * 10}%`;
      value.textContent = String(n);
      const d = before ? n - before[k] : 0;
      pop.textContent = d ? signed(d) : '';
      pop.className = `gauge__pop${d ? ` is-shown ${d > 0 ? 'is-up' : 'is-down'}` : ''}${d && motion ? ' is-animated' : ''}`;
    }
  }
  return { element: list, update };
}

function timelineView() {
  const items = STAGES.map((s) => {
    const state = h('span', { class: 'sr-only' });
    const li = h('li', { class: 'timeline__stage', 'data-stage': s.id },
      h('span', { class: 'timeline__dot', 'aria-hidden': 'true' }), h('span', { class: 'timeline__label', text: s.label }), state);
    return { li, state };
  });
  const list = h('ol', { class: 'timeline', 'aria-label': L.timeline }, items.map((x) => x.li));
  function update(stageId) {
    const cur = STAGES.findIndex((s) => s.id === stageId);
    items.forEach(({ li, state }, i) => {
      li.classList.toggle('is-done', i < cur);
      li.classList.toggle('is-current', i === cur);
      if (i === cur) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
      state.textContent = ` (${i < cur ? L.stageState.done : i === cur ? L.stageState.now : L.stageState.next})`;
    });
  }
  return { element: list, update };
}

export function playScene(ctx) {
  const run = getRun();
  if (!run) { queueMicrotask(() => ctx.go('title')); return undefined; }
  const lifeNo = ctx.params.lifeNo === 2 ? 2 : 1;
  const person = protagonistById(run.profile.typeId);
  const previous = lifeNo === 2 ? run.lives[0] : null;
  const motion = () => !isReducedMotion(ctx.store.settings);
  let shownStage = null;
  let specialCleanup = null;
  let pendingDrift = null;
  let replayed = []; // life 2: moments repeated on their own since the last stage card
  let guessesLeft = 3; // 짐작하고 확인하기: at most three times in a life (spec Phase 5.6)
  let pendingAfter = null; // a result with nothing new to read: shown on top of the next screen instead of its own (fewer clicks)

  ctx.setTitle(`${person.name} 씨의 ${L.lifeName[lifeNo]}`);
  const avatar = ctx.art ? h('div', { class: 'life-head__avatar' }) : null;
  let avatarKey = null;
  const ageEl = h('span', { class: 'life-head__age' });
  const stageEl = h('span', { class: 'life-head__stage' });
  const gauges = gaugeView();
  const timeline = timelineView();
  const society = societyMeters(run.life.society);
  const main = h('div', { class: 'life-main', 'data-phase': 'event' });
  // 사회의 문턱: one line on a phone (the area the scene is about, and its level), open on a wide screen (spec Phase 5.7).
  const stripFocus = h('span', { class: 'society-strip__focus' });
  const wide = typeof matchMedia === 'function' && matchMedia('(min-width: 720px)').matches;
  const strip = h('details', { class: 'society-strip panel stack', open: wide },
    h('summary', { class: 'society-strip__head' },
      h('h3', { id: 'society-strip-title', class: 'h3' }, L.societyTitle, stripFocus),
      h('span', { class: 'small muted society-strip__note', text: L.societyNote })),
    society.element,
    whyDetails());
  const section = h('section', { class: `scene scene--play chapter--${person.id}` },
    h('header', { class: 'life-head' },
      h('div', { class: 'life-head__who' },
        avatar,
        h('div', {},
          h('p', { class: 'life-head__name', text: `${person.name} · ${L.lifeName[lifeNo]}` }),
          h('p', { class: 'life-head__when' }, ageEl, ' · ', stageEl))),
      gauges.element),
    main,
    strip,
    timeline.element);
  ctx.root.append(section);
  gauges.update(run.life.gauges);

  function stopSpecial() {
    ctx.speech?.cancel();
    if (!specialCleanup) return;
    try { specialCleanup(); } catch (err) { console.error(err); }
    specialCleanup = null;
  }
  function setHead(age, stage) {
    const key = portraitKey(run.profile, stage.id, age);
    if (avatar && key !== avatarKey) { avatarKey = key; avatar.replaceChildren(ctx.art(key)); }
    ageEl.textContent = `${age}세`;
    stageEl.textContent = stage.label;
    timeline.update(stage.id);
  }
  function say(text) {
    if (text) ctx.announce(text);
  }
  function focusIn(el) {
    if (!el) return;
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus();
  }

  function render() {
    stopSpecial();
    // At a stage boundary: first the finished stage's "지금의 나", then the new stage's drift (same order as the balance test).
    const before = run.life.gauges;
    const settled = settle(run.life, run.life.society, SETTLE);
    run.life = settled.life;
    if (settled.kind === 'drift') pendingDrift = { lines: settled.lines, before };
    gauges.update(run.life.gauges); // clears the last "+1" pops
    if (isOver(run.life)) {
      if (replayed.length) { showRecap(); return; }
      run.lives[lifeNo - 1] = run.life;
      ctx.go(lifeNo === 2 ? 'final' : 'ending');
      return;
    }
    const at = lifeTimeline(run.profile, run.life.schedule, eventById)[run.life.index];
    const stage = STAGES.find((s) => s.id === at.stage);
    if (shownStage !== stage.id) { showTransition(stage); return; }
    const event = forType(eventById(at.eventId), run.profile.typeId); // in this person's own words
    // Life 2: where society changed nothing, the same person makes the same choice — it goes by on its own.
    const again = lifeNo === 2 ? replayPick(event, run.life.society, previous) : null;
    if (again) { repeat(event, again); render(); return; }
    showEvent(event, at, stage);
  }

  function repeat(event, choiceId) {
    const before = run.life.gauges;
    const outcome = choiceId.startsWith('special:') ? choiceId.slice('special:'.length) : null;
    run.life = outcome ? applySpecialResult(run.life, outcome, eventById) : applyChoice(run.life, choiceId, eventById);
    const label = outcome ? COPY.ending.outcomeWord[outcome] : (event.choices.find((c) => c.id === choiceId)?.label ?? '');
    const effects = Object.fromEntries(GAUGES.map((k) => [k, run.life.gauges[k] - before[k]]).filter(([, d]) => d));
    replayed.push({ title: event.title, label, effects });
  }

  /** The moments life 2 repeated since the last card, as a list; empties the queue. */
  function recapBlock() {
    if (!replayed.length) return null;
    const items = replayed;
    replayed = [];
    return h('div', { class: 'replay stack' },
      h('p', { class: 'replay__title', text: L.replayTitle }),
      h('p', { class: 'small muted', text: L.replayNote }),
      h('ul', { class: 'replay__list' }, items.map((x) => h('li', { class: 'replay__item' },
        h('span', { class: 'replay__text' }, h('span', { class: 'muted', text: `${x.title} · ` }), x.label),
        Object.keys(x.effects).length ? h('ul', { class: 'deltas', 'aria-label': L.deltasLabel }, chips(x.effects)) : null))));
  }

  function showRecap() {
    main.dataset.phase = 'recap';
    const count = replayed.length;
    const after = takeAfter();
    if (after) gauges.update(run.life.gauges, after.before, { motion: motion() });
    main.replaceChildren(after?.el ?? '', h('div', { class: 'life-transition panel stack' },
      h('h2', { class: 'h2', text: L.replayEnd }),
      recapBlock(),
      h('div', { class: 'actions' }, button(L.continue, render))));
    say([after?.spoken, L.replaySaid(count)].filter(Boolean).join(' '));
    focusIn(after?.nodes[0] ?? main.querySelector('h2'));
  }

  function showTransition(stage) {
    main.dataset.phase = 'transition';
    setHead(stage.age, stage);
    society.update(run.life.society);
    const drift = pendingDrift?.lines.length ? pendingDrift : null;
    const repeatedCount = replayed.length;
    const recap = recapBlock();
    const intro = lifeNo === 2 && stage.id === STAGES[0].id ? h('p', { class: 'life-transition__note', text: L.replayIntro }) : null;
    // 이 시기의 물음, and how the time just past answered its own (spec Phase 5.3).
    const k = STAGES.findIndex((s) => s.id === stage.id);
    const past = k > 0 ? STAGES[k - 1] : null;
    const doors = past ? stageDoors(run.life, past.id, eventById) : null;
    const after = takeAfter();
    main.replaceChildren(after?.el ?? '', h('div', { class: 'life-transition panel stack' },
      h('p', { class: 'life-transition__age', 'aria-hidden': 'true', text: `${stage.age}세` }),
      h('h2', { class: 'h2', text: `${L.stageIntro[stage.id]} · ${stage.age}세` }),
      h('p', { class: 'lead', text: L.stageLine[stage.id] }),
      doors ? h('p', { class: 'life-transition__answer' }, h('strong', { text: `${L.answerLabel(past.label)}: ` }), L.answerLine(doors.closed, doors.opened)) : null,
      h('p', { class: 'life-transition__question' }, h('strong', { text: `${L.questionLabel} · ` }), L.stageQuestion[stage.id]),
      intro,
      recap,
      drift ? h('div', { class: 'drift stack' },
        h('p', { class: 'drift__title', text: L.driftTitle }),
        h('ul', { class: 'drift__lines' }, drift.lines.map((l) => h('li', { class: 'drift__line' },
          h('span', { class: 'drift__text', text: l.text }),
          Object.keys(l.effects).length ? h('ul', { class: 'deltas', 'aria-label': L.deltasLabel }, chips(l.effects)) : null)))) : null,
      h('div', { class: 'actions' }, button(L.continue, () => { shownStage = stage.id; pendingDrift = null; render(); }))));
    // Read what the card shows: the repeated moments, then the drift's reasons and numbers (spec §4.2).
    const spoken = [after?.spoken ?? '', repeatedCount ? L.replaySaid(repeatedCount) : ''];
    if (after) gauges.update(run.life.gauges, after.before, { motion: motion() });
    if (drift) {
      gauges.update(run.life.gauges, after?.before ?? drift.before, { motion: motion() });
      const change = deltaSentence(drift.before, run.life.gauges);
      spoken.push(`${L.driftTitle}: ${drift.lines.map((l) => l.text).join(' ')}${change ? ` ${change}` : ''}`);
    }
    say(spoken.filter(Boolean).join(' '));
    focusIn(after?.nodes[0] ?? main.querySelector('h2'));
  }

  function showEvent(event, at, stage) {
    const special = SPECIAL_KINDS.includes(event.kind);
    main.dataset.phase = special ? 'special' : 'event';
    setHead(at.age, stage);
    society.update(run.life.society, event.domain ?? null);
    stripFocus.textContent = event.domain ? ` · ${DOMAIN_LABELS[event.domain]} ${Math.round(run.life.society[event.domain])}/5` : '';
    const after = takeAfter();
    const kind = event.arc ? L.arcEyebrow(ARCS_BY_ID[event.arc.id].title, event.arc.step, event.arc.of)
      : event.series ? `${event.series} · ${DOMAIN_LABELS[event.domain]}`
      : event.kind === 'gauge' ? `${L.kinds.gauge} · ${L.momentCause[event.level][event.gauge]}`
        : event.domain ? `${L.kinds[event.kind]} · ${DOMAIN_LABELS[event.domain]}` : L.kinds[event.kind];
    const card = h('article', { class: `life-event life-event--${event.kind}`, 'data-domain': event.domain ?? null },
      ctx.art ? h('div', { class: 'life-event__art' }, ctx.art(event.art)) : null,
      h('div', { class: 'life-event__body stack' },
        h('p', { class: 'eyebrow', text: kind }),
        lifeNo === 1 && run.teaser === event.id ? h('p', { class: 'life-event__remember small', text: L.remember }) : null,
        // 나만의 방법: the scene below brings its own heading and words, so the card does not repeat them (spec Phase 5.7).
        event.kind === 'adapt' ? null : h('h2', { class: 'h2', text: event.title }),
        event.kind === 'adapt' ? null : event.speaker === 'self'
          ? narration([eventText(event, run.life.society)], { label: `${person.name} 씨의 말`, avatar: ctx.art?.(portraitKey(run.profile, stage.id, at.age)) })
          : h('p', { class: 'lead', text: eventText(event, run.life.society) }),
        event.kind === 'adapt' && CHILD_STAGES.includes(stage.id) ? h('p', { class: 'life-event__note small', text: L.adaptLater(person.name) }) : null));
    const slot = h('div', { class: 'life-slot stack' });
    main.replaceChildren(after?.el ?? '', card, slot);
    if (special) startSpecial(event, slot);
    else showChoices(event, slot);
    if (after) {
      gauges.update(run.life.gauges, after.before, { motion: motion() });
      say(after.spoken);
    }
    focusIn(after?.nodes[0] ?? card.querySelector('h2') ?? slot.querySelector('h2'));
  }

  function showChoices(event, slot) {
    const resolved = resolveEvent(event, run.life.society);
    const before = previous?.history.find((x) => x.eventId === event.id)?.choiceId ?? null;
    slot.append(choiceButtons(resolved, { onPick: (id) => pick(event, slot, id), onLocked: explain, badgeFor: (id) => id === before }));
  }

  /** For a story scene: where the story goes next, or how it ended. */
  function arcNote(event, choiceId) {
    if (!event.arc) return '';
    const arc = ARCS_BY_ID[event.arc.id];
    const choice = event.choices.find((c) => c.id === choiceId);
    if (choice?.end) return L.arcEnd(arc.title, choice.end);
    const next = choice?.path ? arc.steps[event.arc.step] : null;
    return next ? L.arcNext(arc.title, L.arcNextStage[next.stage]) : '';
  }

  function explain(reason) {
    ctx.sfx?.play('buzz');
    ctx.announce(`${L.locked} ${reason}`);
  }

  function pick(event, slot, choiceId) {
    const before = run.life;
    run.life = applyChoice(run.life, choiceId, eventById);
    ctx.sfx?.play('tap');
    if (outcomeNeedsScreen(event, run.life, previous, eventById)) { showOutcome(event, slot, before); return; }
    pendingAfter = { ...outcomeParts(event, before), title: event.title };
    render();
  }

  /** The pending result as a block for the top of the next screen, once; null when there is none. */
  function takeAfter() {
    const a = pendingAfter;
    pendingAfter = null;
    if (!a) return null;
    return { ...a, el: h('section', { class: 'life-after panel stack', 'aria-label': L.afterTitle }, h('p', { class: 'eyebrow', text: `${L.afterTitle} · ${a.title}` }), ...a.nodes) };
  }

  function startSpecial(event, slot) {
    let settled = false;
    const finish = (outcome, skipped = false) => {
      if (settled) return;
      settled = true;
      const before = run.life;
      run.life = applySpecialResult(run.life, outcome, eventById);
      stopSpecial();
      showOutcome(event, slot, before, { skipped });
    };
    const box = h('div', { class: 'life-special stack' });
    slot.append(skipButton(() => finish(skipOutcome(event, run.life.society), true)), box);
    specialCleanup = runSpecial(event.kind, run.profile.typeId, box, ctx, { profile: run.profile, society: run.life.society, onDone: finish }) ?? null;
  }

  /** What a choice did: its result, where the story goes, the gauge changes, and why a gauge moved less than said. */
  function outcomeParts(event, before, { skipped = false } = {}) {
    const after = run.life;
    const entry = after.history[after.history.length - 1];
    const deltas = GAUGES.map((k) => ({ k, d: after.gauges[k] - before.gauges[k] })).filter((x) => x.d !== 0);
    const note = arcNote(event, entry.choiceId);
    // A gauge that moved less than the choice said says why (near the top, full, or at the bottom), so it never looks like a bug.
    const capped = cappedGains(entry.effects, before.gauges, after.gauges).map((c) => L.capped[c.why](L.gaugeTopic[c.gauge], c.value));
    const nodes = [
      h('p', { class: 'life-outcome__result', text: [skipped ? L.skipped : '', entry.result].filter(Boolean).join(' ') || L.skipped }),
      note ? h('p', { class: 'arc-note', text: note }) : null,
      deltas.length
        ? h('ul', { class: 'deltas', 'aria-label': L.deltasLabel }, deltas.map(({ k, d }) =>
          h('li', { class: `delta delta--${d > 0 ? 'up' : 'down'}`, text: `${L.gauges[k]} ${signed(d)}` })))
        : (capped.length ? null : h('p', { class: 'small muted', text: L.noChange })),
      capped.length ? h('ul', { class: 'capped small muted' }, capped.map((t) => h('li', { text: t }))) : null,
    ].filter(Boolean);
    const spoken = [note, deltas.length ? deltaSentence(before.gauges, after.gauges) : '', ...capped].filter(Boolean).join(' ');
    return { nodes, spoken, before: before.gauges };
  }

  function showOutcome(event, slot, before, { skipped = false } = {}) {
    main.dataset.phase = 'outcome';
    const parts = outcomeParts(event, before, { skipped });
    const fact = event.factId ? FACTS[event.factId] : null;
    const done = h('div', { class: 'actions' }, button(L.continue, render));
    // 짐작하고 확인하기: guess the figure first, then the real one, with no right or wrong (spec Phase 5.6).
    // Not after a special: the big day already was the experience.
    const guess = fact?.guess && guessesLeft > 0 && !SPECIAL_KINDS.includes(event.kind) ? fact.guess : null;
    let tail = [fact ? factCard(fact) : null, done];
    if (guess) {
      guessesLeft -= 1;
      const reveal = h('p', { class: 'guess__reveal' });
      const show = (label) => {
        reveal.textContent = label ? L.guessReveal(label) : L.guessSkipped;
        panel.replaceWith(reveal, factCard(fact), done);
        focusIn(reveal);
      };
      const panel = h('div', { class: 'guess stack', role: 'group', 'aria-labelledby': 'guess-q' },
        h('p', { class: 'eyebrow', text: L.guessLabel }),
        h('p', { id: 'guess-q', class: 'guess__q', text: guess.question }),
        h('div', { class: 'actions guess__options' },
          ...guess.options.map((o) => button(o, () => show(o), { variant: 'secondary' })),
          button(L.guessSkip, () => show(null), { variant: 'ghost' })));
      tail = [panel];
    }
    slot.replaceChildren(h('div', { class: 'life-outcome panel stack' }, ...parts.nodes, ...tail));
    gauges.update(run.life.gauges, before.gauges, { motion: motion() });
    if (parts.spoken) ctx.announce(parts.spoken);
    focusIn(parts.nodes[0]);
  }

  render();
  return stopSpecial;
}
