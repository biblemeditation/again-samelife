// Chapter 2 — hearing: a relay call, a voice-only waiting room, and the clinic you fixed.
import { h } from '../../engine/dom.js';
import { timerMs } from '../../engine/a11y.js';
import { createRng } from '../../engine/rng.js';
import { buildCalls, judgeStand, isMissed } from '../../logic/waiting-room.js';
import { button, narration, celebrate } from '../../ui/widgets.js';
import { renderReplayFallback, isIndependent, voice } from './shared.js';

const TICK = 250;
const WAVES = '((( ～～～ )))';

// ── Skill: 107 relay call ────────────────────────────────────
function skill(ctx, api) {
  const copy = api.chapter.scenes.skill;
  let stepIndex = 0;
  const log = h('div', { class: 'relay', role: 'log', 'aria-live': 'polite', 'aria-label': '통화 기록' });
  const choices = h('div', { class: 'actions relay__choices' });
  const line = (who, text, cls) => log.append(h('p', { class: `relay__line relay__line--${cls}` }, h('span', { class: 'relay__who', text: who }), h('span', { text })));

  function showStep() {
    const step = copy.steps[stepIndex];
    line('병원', step.clinic, 'clinic');
    choices.replaceChildren(...step.choices.map((choice) => h('button', {
      class: 'btn relay__choice', type: 'button',
      on: { click: () => pick(choice) },
    }, h('span', { class: 'relay__sign', 'aria-hidden': 'true', text: '🤟' }), ` ${copy.signLabel}: ${choice.sign}`)));
  }
  function pick(choice) {
    ctx.sfx?.play('tap');
    line(`한결 (${copy.signLabel})`, choice.sign, 'sign');
    if (!choice.ok) { line('중계사', choice.reply, 'note'); return; }
    line(copy.relayLabel, choice.relay, 'relay');
    stepIndex += 1;
    if (stepIndex < copy.steps.length) { showStep(); choices.querySelector('button').focus(); return; }
    line('병원', copy.ending, 'clinic');
    choices.replaceChildren(button('다음 장면으로', () => api.next()));
    choices.querySelector('button').focus();
  }

  ctx.root.append(
    h('h2', { class: 'h2', text: copy.heading }),
    h('p', { class: 'lead', text: copy.intro }),
    h('div', { class: 'relay-call panel stack' },
      h('div', { class: 'relay-call__parties', 'aria-hidden': 'true' },
        h('span', { class: 'party party--sign', text: '한결 · 영상통화(수어)' }),
        h('span', { class: 'party__arrow', text: '⇄' }),
        h('span', { class: 'party party--relay', text: '107 중계사' }),
        h('span', { class: 'party__arrow', text: '⇄' }),
        h('span', { class: 'party party--clinic', text: '병원 · 음성' }),
      ),
      log,
      choices,
    ),
  );
  showStep();
}

// ── Shared waiting room view ─────────────────────────────────
function waitingRoom({ readable }) {
  const bubble = h('p', { class: 'nurse__bubble', hidden: true });
  const seats = ['A', 'B', 'C'].map((k) => h('li', { class: 'seat', 'aria-hidden': 'true' }, h('span', { class: 'seat__person' }), h('span', { class: 'seat__tag', text: '환자' })));
  const me = h('li', { class: 'seat seat--me' }, h('span', { class: 'seat__person' }), h('span', { class: 'seat__tag', text: '한결 (나)' }));
  const status = h('p', { class: 'room__status', 'aria-live': 'polite' });
  const room = h('div', { class: 'room panel' },
    h('div', { class: 'nurse' }, h('span', { class: 'nurse__label', text: '간호사' }), bubble),
    h('ul', { class: 'seats', role: 'list' }, seats.slice(0, 2), me, seats.slice(2)),
    status,
  );
  function call(text, seatIndex) {
    bubble.hidden = false;
    if (readable) {
      bubble.textContent = text;
      bubble.removeAttribute('aria-label');
      bubble.removeAttribute('role');
    } else {
      bubble.textContent = WAVES;
      bubble.setAttribute('role', 'img');
      bubble.setAttribute('aria-label', '알아들을 수 없는 말소리');
    }
    bubble.classList.remove('is-new');
    void bubble.offsetWidth;
    bubble.classList.add('is-new');
    if (seatIndex !== null && seats[seatIndex]) {
      seats[seatIndex].classList.add('is-gone');
      seats[seatIndex].querySelector('.seat__tag').textContent = '빈 자리';
      status.textContent = '간호사가 무언가 말했어요. 누군가 일어나 진료실로 들어갔어요.';
    } else {
      // Same cue a sighted player gets: something was said, and nobody stood up.
      status.textContent = '간호사가 무언가 말했어요. 아무도 일어나지 않았어요.';
    }
  }
  return { room, call, status };
}

// ── Barrier: names called by voice only ──────────────────────
function barrier(ctx, api) {
  const copy = api.chapter.scenes.barrier;
  const settings = ctx.store.settings;
  const windowMs = timerMs(8000, settings);
  const { calls, roomChange } = buildCalls(createRng((ctx.store.progress.seed + 177) >>> 0));
  let t = 0;
  let interval = null;
  let shown = 0;
  let changeShown = false;

  const intro = h('div', { class: 'panel stack barrier__intro' },
    h('p', { class: 'notice', text: copy.soundNote }),
    api.persona.variantId === 'hearing-aid' ? h('p', { class: 'muted', text: copy.hearingAidNote }) : null,
    h('p', { class: 'goal', text: copy.goal }),
    h('div', { class: 'actions' }, button(copy.begin, start)),
  );
  const stage = h('div', { class: 'barrier__stage stack', hidden: true });
  ctx.root.append(h('h2', { class: 'h2', text: copy.heading }), intro, stage);
  const view = waitingRoom({ readable: false });

  function end(kind) {
    clearInterval(interval);
    interval = null;
    const text = { early: copy.early, late: copy.late, correct: copy.lucky }[kind];
    stage.replaceChildren(h('div', { class: 'barrier__end stack-lg' },
      h('p', { class: 'lead', tabindex: '-1', text }),
      voice(api, [copy.reflection]),
      h('div', { class: 'actions' }, button('다음 장면으로', () => api.next())),
    ));
    stage.querySelector('.lead').focus();
  }
  function start() {
    ctx.speech?.cancel();
    intro.hidden = true;
    stage.hidden = false;
    stage.append(view.room, h('div', { class: 'actions' }, button(copy.stand, () => end(judgeStand(calls, t, { windowMs })))));
    stage.querySelector('.actions button').focus();
    let otherSeat = 0;
    interval = setInterval(() => {
      t += TICK;
      if (!changeShown && t >= roomChange.atMs) { changeShown = true; view.call(roomChange.text, null); }
      while (shown < calls.length && t >= calls[shown].atMs) {
        const c = calls[shown];
        view.call(`${c.number} ${c.name} 님, ${c.room}번 진료실로 오세요`, c.isPlayer ? null : otherSeat++);
        shown += 1;
      }
      if (isMissed(calls, t, { windowMs })) end('late');
    }, TICK);
  }
  return () => { if (interval) clearInterval(interval); };
}

// ── Replay: board, pager, tablet ─────────────────────────────
function replay(ctx, api) {
  const copy = api.chapter.scenes.replay;
  const { chapter } = api;
  ctx.root.append(h('h2', { class: 'h2', text: copy.heading }), h('p', { class: 'lead', text: copy.intro }));
  if (!isIndependent(api)) { renderReplayFallback(ctx, api); return undefined; }

  const features = api.result.features;
  const hasBoard = api.selected.includes('board') || !api.selected.includes('pager');
  const hasPager = api.selected.includes('pager');
  const { calls, roomChange } = buildCalls(createRng((ctx.store.progress.seed + 277) >>> 0), { startMs: 1500, gapMs: [2000, 3000] });
  let t = 0;
  let shown = 0;
  let playerCalled = false;
  let changeShown = false;
  let interval = null;

  const board = h('ol', { class: 'board', 'aria-live': 'polite', 'aria-label': copy.board });
  const pager = h('p', { class: 'pager', hidden: true, text: copy.buzz });
  const view = waitingRoom({ readable: false });
  const success = h('div', { class: 'replay__success panel stack', hidden: true });
  const standBtn = button('일어나기', stand);
  const stageEls = [
    hasBoard ? h('div', { class: 'board-wrap panel' }, h('p', { class: 'board__title', text: copy.board }), board) : null,
    pager,
    view.room,
    h('div', { class: 'actions' }, standBtn),
    success,
  ];
  ctx.root.append(...stageEls.filter(Boolean));

  function addRow(text, isPlayer) {
    if (!hasBoard) return;
    board.append(h('li', { class: `board__row${isPlayer ? ' is-player' : ''}`, text }));
  }
  function win() {
    clearInterval(interval);
    interval = null;
    ctx.sfx?.play('success');
    success.replaceChildren(celebrate(), narration([chapter.outcomes.independent]), h('div', { class: 'actions' }, button('다음 장면으로', () => api.next())));
    success.hidden = false;
    success.querySelector('button').focus();
  }
  function consult() {
    standBtn.closest('.actions').remove();
    const q = h('div', { class: 'tablet panel stack', role: 'group', 'aria-label': '필담 태블릿' },
      h('p', { class: 'muted', text: copy.doctor }),
      h('p', { class: 'tablet__screen', text: copy.question }),
    );
    const note = h('p', { class: 'small', 'aria-live': 'polite' });
    const answers = h('div', { class: 'actions' }, copy.answers.map((a) => button(a.text, () => {
      if (!a.ok) { note.textContent = copy.tryAgain; return; }
      answers.remove();
      q.append(h('p', { class: 'tablet__screen', text: copy.followUp }));
      win();
    }, { variant: 'secondary' })));
    q.append(answers, note);
    success.before(q);
    answers.querySelector('button').focus();
  }
  function stand() {
    if (!playerCalled) { view.status.textContent = copy.notYet; return; }
    ctx.sfx?.play('tap');
    if (features.includes('consult')) consult();
    else win();
  }
  interval = setInterval(() => {
    t += TICK;
    if (!changeShown && t >= roomChange.atMs) { changeShown = true; addRow(`진료실 변경 · 3번 진료실`, false); view.call(roomChange.text, null); }
    while (shown < calls.length && t >= calls[shown].atMs) {
      const c = calls[shown];
      addRow(`${c.number} ${c.name} 님 · ${c.room}번 진료실`, c.isPlayer);
      view.call(`${c.number} ${c.name} 님`, c.isPlayer ? null : shown - (shown > 2 ? 1 : 0));
      if (c.isPlayer) {
        playerCalled = true;
        ctx.sfx?.play('chime');
        if (hasPager) { pager.hidden = false; pager.classList.add('is-buzzing'); }
        ctx.announce(`${c.number} ${c.name} 님 차례예요. 3번 진료실.`);
      }
      shown += 1;
    }
  }, TICK);
  return () => { if (interval) clearInterval(interval); };
}

export default { skill, barrier, replay };
