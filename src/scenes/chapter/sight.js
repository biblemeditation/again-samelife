// Chapter 1 — sight: screen-reader tutorial, an inaccessible kiosk, and the kiosk you fixed.
import { h } from '../../engine/dom.js';
import { timerMs } from '../../engine/a11y.js';
import { FACTS } from '../../content/facts.js';
import { initialKiosk, kioskReducer, isGoalMet, kioskButtons, kioskTitle } from '../../logic/kiosk.js';
import { createVirtualCursor } from '../../ui/virtual-cursor.js';
import { button, narration, factCard } from '../../ui/widgets.js';

const TICK = 250;

function speakWith(ctx) {
  return (text, opts) => ctx.speech?.speak(text, opts);
}

// ── Kiosk view ────────────────────────────────────────────────
function renderKiosk(state, { labelled, mode, numbered = false, onPress, inert = false }) {
  const buttons = kioskButtons(state, { labelled });
  const isBarrier = mode === 'barrier';
  const title = h('p', { class: 'kiosk__title', 'aria-hidden': isBarrier && !labelled ? 'true' : null, text: kioskTitle(state) });
  const list = h('div', { class: 'kiosk__buttons' }, buttons.map((b, i) => {
    const kind = b.target.split(':')[0];
    const btn = h('button', {
      class: `kiosk__btn kiosk__btn--${kind}${state.temp && b.target === `temp:${state.temp}` ? ' is-selected' : ''}`,
      type: 'button',
      'data-target': b.target,
      'data-sr': b.srLabel,
      'aria-label': isBarrier ? b.srLabel : null,
      'aria-pressed': kind === 'temp' && !isBarrier ? String(state.temp === b.target.split(':')[1]) : null,
      on: { click: () => onPress(b.target) },
    },
    numbered && i < 9 ? h('span', { class: 'kiosk__num', 'aria-hidden': 'true', text: String(i + 1) }) : null,
    isBarrier ? b.visual : b.label);
    return btn;
  }));
  const el = h('div', {
    class: `kiosk kiosk--${mode}${state.popup ? ' has-popup' : ''}`,
    role: labelled ? 'group' : null,
    'aria-label': labelled ? `키오스크: ${kioskTitle(state)}` : null,
    inert: inert || null,
  }, title, list);
  if (state.popup) el.prepend(h('div', { class: 'kiosk__ad', 'aria-hidden': 'true' }, h('strong', { text: '신메뉴 딸기 라떼!' }), h('span', { text: '지금 주문하면 사이즈 업' })));
  if (state.screen === 'done') el.append(h('p', { class: 'kiosk__done', text: '주문이 접수됐어요.' }));
  return el;
}

// ── Skill: the phone ─────────────────────────────────────────
function skill(ctx, api) {
  const copy = api.chapter.scenes.skill;
  const sr = ctx.store.settings.screenReaderMode;
  let screen = 'home';
  let done = false;
  const phoneScreen = h('div', { class: 'phone__screen' });
  const phone = h('div', { class: `phone${sr ? '' : ' is-curtained'}` }, phoneScreen);
  const success = h('div', { class: 'panel stack skill__success', hidden: true });
  const itemsFor = (s) => (s === 'home' ? copy.home : copy.thread).map((label, i) => ({ label, i }));

  let vc = null;
  function feedback(text) {
    if (vc) vc.say(text);
    else ctx.announce(text);
  }
  function finish() {
    done = true;
    success.replaceChildren(
      h('p', { class: 'skill__fast', text: copy.fastCaption }),
      h('div', { class: 'actions' }, button('다음 장면으로', () => api.next())),
    );
    success.hidden = false;
    if (vc) vc.say(copy.fast, { rate: 2.5 });
    else ctx.announce(copy.fastCaption);
    ctx.sfx?.play('success');
  }
  function activate(item) {
    if (done) return;
    if (screen === 'home') {
      if (item.i === 3) { screen = 'thread'; show('메시지 화면. '); } else feedback(copy.notNeeded);
    } else if (item.i === 1) finish();
    else if (item.i === 2) feedback(copy.wrongReply);
    else if (item.i === 3) { screen = 'home'; show('홈 화면. '); } else feedback(item.label);
  }
  function show(prefix = '') {
    if (vc) {
      vc.setItems(itemsFor(screen), { prefix });
      return;
    }
    const list = h('ul', { class: 'phone__list', role: 'list' }, itemsFor(screen).map((item) =>
      h('li', {}, h('button', { class: 'phone__item', type: 'button', on: { click: () => activate(item) } }, item.label))));
    phoneScreen.replaceChildren(list);
    if (prefix) list.querySelector('button')?.focus();
  }

  ctx.root.append(
    h('h2', { class: 'h2', text: copy.heading }),
    h('p', { class: 'lead', text: sr ? copy.srIntro : copy.intro }),
    h('p', { class: 'goal', text: copy.goal }),
  );
  if (sr) {
    ctx.root.append(phone);
  } else {
    phoneScreen.append(h('p', { class: 'phone__curtain', text: '화면 커튼 켜짐' }));
    vc = createVirtualCursor({
      label: '지우 씨의 휴대폰 화면 (화면 커튼 켜짐)',
      speak: speakWith(ctx), sfx: ctx.sfx, onActivate: activate, content: phone,
    });
    ctx.root.append(vc.element);
  }
  ctx.root.append(success);
  show();
}

// ── Barrier: the kiosk nobody tested ─────────────────────────
function barrier(ctx, api) {
  const copy = api.chapter.scenes.barrier;
  const settings = ctx.store.settings;
  const sr = settings.screenReaderMode;
  const variant = api.persona.variantId;
  const labelled = !ctx.config?.intentionalBarrierLabels || Boolean(globalThis.__SAME_DAY_FORCE_LABELS__);
  const timeoutMs = timerMs(30000, settings);
  const limitMs = timerMs(75000, settings);
  let state = initialKiosk({ accessible: false });
  let interval = null;
  let wall = 0;
  let lastResets = 0;
  const queueShown = new Set();

  const intro = h('div', { class: 'panel stack barrier__intro' },
    h('p', { class: 'goal', text: copy.goal }),
    !labelled ? h('p', { text: copy.intentionalNote }) : null,
    !sr ? h('p', { class: 'muted', text: variant === 'blind' ? copy.blindNote : copy.lowVisionNote }) : null,
    h('div', { class: 'actions' }, button(copy.begin, start)),
  );
  const stage = h('div', { class: 'barrier__stage stack', hidden: true });
  ctx.root.append(h('h2', { class: 'h2', text: copy.heading }), intro, stage);

  const kioskHolder = h('div', { class: `kiosk-stage${!sr && variant === 'low-vision' ? ' vision-tunnel' : ''}${!sr && variant === 'blind' ? ' vision-curtain' : ''}` });
  const timerText = h('p', { class: 'kiosk__timer small', 'aria-hidden': 'true' });
  const queue = h('div', { class: 'queue', 'aria-live': 'polite' });
  const caption = h('p', { class: 'caption-strip barrier__caption', 'aria-hidden': 'true' });

  function draw() {
    const hadFocus = kioskHolder.contains(document.activeElement);
    kioskHolder.replaceChildren(renderKiosk(state, { labelled, mode: 'barrier', onPress: press }));
    if (hadFocus) kioskHolder.querySelector('button')?.focus();
    timerText.textContent = Number.isFinite(timeoutMs) && state.screen !== 'start' ? `처음 화면까지 ${Math.max(0, Math.ceil((timeoutMs - state.idleMs) / 1000))}초` : '';
  }
  function press(target) {
    ctx.sfx?.play('tap');
    state = kioskReducer(state, { type: 'press', target }, { timeoutMs });
    draw();
    if (isGoalMet(state)) end('met');
  }
  function end(kind) {
    clearInterval(interval);
    interval = null;
    const text = { met: copy.endMet, gaveUp: copy.endGaveUp, timeout: copy.endTimeout }[kind];
    stage.replaceChildren(h('div', { class: 'barrier__end stack-lg' },
      h('p', { class: 'lead', text }),
      narration([copy.reflection], { label: '지우 씨의 말' }),
      factCard(FACTS['simulation-research']),
      h('div', { class: 'actions' }, button('다음 장면으로', () => api.next())),
    ));
    stage.querySelector('.lead').setAttribute('tabindex', '-1');
    stage.querySelector('.lead').focus();
  }
  function start() {
    intro.hidden = true;
    stage.hidden = false;
    stage.append(kioskHolder, timerText, caption, queue, h('div', { class: 'actions' }, button(copy.giveUp, () => end('gaveUp'), { variant: 'secondary' })));
    kioskHolder.addEventListener('focusin', (e) => {
      const sr2 = e.target?.dataset?.sr;
      if (!sr2 || sr || variant !== 'blind') return;
      caption.textContent = sr2;
      ctx.speech?.speak(sr2);
    });
    draw();
    kioskHolder.querySelector('button')?.focus();
    interval = setInterval(() => {
      wall += TICK;
      state = kioskReducer(state, { type: 'tick', ms: TICK }, { timeoutMs });
      if (state.resets !== lastResets) {
        lastResets = state.resets;
        ctx.sfx?.play('buzz');
        ctx.announce('시간이 지나 화면이 처음으로 돌아갔어요.');
        draw();
      } else if (Number.isFinite(timeoutMs)) {
        timerText.textContent = state.screen !== 'start' ? `처음 화면까지 ${Math.max(0, Math.ceil((timeoutMs - state.idleMs) / 1000))}초` : '';
      }
      copy.queue.forEach((line, i) => {
        const at = 15000 * (i + 1);
        if (wall >= at && !queueShown.has(i)) {
          queueShown.add(i);
          queue.append(h('p', { class: 'queue__bubble', text: line }));
        }
      });
      if (state.resets >= 2 || wall >= limitMs) end('timeout');
    }, TICK);
  }
  return () => { if (interval) clearInterval(interval); };
}

// ── Replay: the kiosk you fixed ──────────────────────────────
function replay(ctx, api) {
  const copy = api.chapter.scenes.replay;
  const { chapter } = api;
  const result = api.result ?? { outcome: 'blocked', features: [], missing: [] };
  const sr = ctx.store.settings.screenReaderMode;
  const variant = api.persona.variantId;
  ctx.root.append(h('h2', { class: 'h2', text: copy.heading }), h('p', { class: 'lead', text: copy.intro }));

  if (result.outcome !== 'independent') {
    const missingCards = result.missing.map((f) => chapter.cards.find((c) => c.quality === 'good' && c.features.includes(f))?.title).filter(Boolean);
    ctx.root.append(h('div', { class: 'panel stack replay__fallback' },
      narration([chapter.outcomes[result.outcome]]),
      missingCards.length ? h('p', {}, h('strong', { text: `${copy.missingLabel}: ` }), missingCards.join(', ')) : null,
      h('div', { class: 'actions' },
        button(copy.retry, () => ctx.go('chapter', { chapterId: chapter.id, step: 'design' })),
        button('다음 장면으로', () => api.next(), { variant: 'secondary' })),
    ));
    return undefined;
  }

  const has = (f) => result.features.includes(f);
  let state = initialKiosk({ accessible: true });
  const holder = h('div', { class: `kiosk-stage${!sr && variant === 'low-vision' ? ' vision-tunnel is-light' : ''}${!sr && variant === 'blind' ? ' vision-curtain' : ''}` });
  const success = h('div', { class: 'replay__success panel stack', hidden: true });
  const hints = h('div', { class: 'stack small muted' }, has('keypad') ? h('p', { text: copy.keypadHint }) : null);
  let vc = null;

  function buttonsNow() { return kioskButtons(state, { labelled: true }); }
  function press(target) {
    const before = state.screen;
    state = kioskReducer(state, { type: 'press', target }, { timeoutMs: Infinity });
    if (state.screen === 'done') {
      if (isGoalMet(state)) { win(); return; }
      ctx.announce('주문 내용이 달라요. 처음부터 다시 해 볼게요.');
      state = initialKiosk({ accessible: true });
    }
    draw();
    if (vc) {
      if (state.screen !== before || state.popup) vc.setItems(buttonsNow().map((b) => ({ label: b.label, target: b.target })), { prefix: `${kioskTitle(state)}. ` });
      else {
        const label = target.startsWith('temp:') ? `${target === 'temp:ice' ? '아이스' : '따뜻하게'} 선택됨` : '선택됨';
        vc.setItems(buttonsNow().map((b) => ({ label: b.label, target: b.target })), { keepIndex: true, prefix: `${label}. ` });
      }
    } else if (state.screen !== before) {
      ctx.announce(kioskTitle(state));
    }
  }
  function draw() {
    const hadFocus = holder.contains(document.activeElement) && !vc;
    holder.replaceChildren(renderKiosk(state, { labelled: true, mode: 'large', numbered: has('keypad'), onPress: press, inert: Boolean(vc) }));
    if (hadFocus) holder.querySelector('button')?.focus();
  }
  function digit(e) {
    if (!has('keypad') || !/^[1-9]$/.test(e.key)) return false;
    const b = buttonsNow()[Number(e.key) - 1];
    if (b) press(b.target);
    return true;
  }
  function win() {
    holder.replaceChildren(renderKiosk(state, { labelled: true, mode: 'large', onPress: () => {} }));
    ctx.sfx?.play('success');
    success.replaceChildren(narration([chapter.outcomes.independent]), h('div', { class: 'actions' }, button('다음 장면으로', () => api.next())));
    success.hidden = false;
    success.querySelector('button').focus();
    if (vc) vc.say(chapter.outcomes.independent);
    else ctx.announce(chapter.outcomes.independent);
  }

  const useVoice = has('voice') && variant === 'blind' && !sr;
  if (useVoice) {
    const plug = button(copy.plugIn, () => {
      plug.remove();
      vc = createVirtualCursor({
        label: '고친 키오스크 (이어폰 음성 안내)',
        speak: (t, o) => ctx.speech?.speak(t, o), sfx: ctx.sfx, content: holder,
        onActivate: (item) => press(item.target),
        onKey: digit,
      });
      wrap.replaceChildren(vc.element);
      draw();
      vc.setItems(buttonsNow().map((b) => ({ label: b.label, target: b.target })), { prefix: '음성 안내를 시작할게요. ' });
      vc.focus();
    });
    var wrap = h('div', { class: 'stack' }, h('p', { class: 'muted', text: copy.voiceHint }), plug, holder);
    ctx.root.append(wrap, hints, success);
  } else {
    holder.addEventListener('keydown', (e) => { if (digit(e)) e.preventDefault(); });
    if (has('voice') && !sr) {
      holder.addEventListener('focusin', (e) => { if (e.target?.dataset?.sr) ctx.speech?.speak(e.target.dataset.sr); });
    }
    ctx.root.append(holder, hints, success);
  }
  draw();
  return undefined;
}

export default { skill, barrier, replay };
