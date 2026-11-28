// Chapter 3 — mobility: planning ahead, a city that says no, and the street you fixed.
import { h } from '../../engine/dom.js';
import { createRng } from '../../engine/rng.js';
import { FACTS } from '../../content/facts.js';
import { parseMap, createTrip, stepTrip, tripResult, describeSurroundings } from '../../logic/route.js';
import { button, narration } from '../../ui/widgets.js';
import { renderReplayFallback, isIndependent } from './shared.js';

const GLYPH = { H: '집', G: '식당', B: '버스', b: '버스', E: '역', e: '역', S: '계단', P: '차', '#': '', '.': '' };
const KIND = { H: 'home', G: 'goal', B: 'bus', b: 'bus', E: 'metro', e: 'metro', S: 'stairs', P: 'car', '#': 'building', '.': 'walk' };
const KEY_DIR = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

function clock(minute) {
  const hh = Math.floor(minute / 60);
  const mm = String(minute % 60).padStart(2, '0');
  return `오후 ${hh - 12 > 0 ? hh - 12 : hh}:${mm}`;
}

/** The interactive trip: map, clock, status, log, controls. Calls onChange(trip) after every action. */
function tripView(ctx, chapter, { features, lowFloorRate, rng, onChange }) {
  const map = parseMap(chapter.scenes.map);
  const legend = chapter.scenes.legend;
  let trip = createTrip(map, { features });
  let busFactShown = false;
  let logShown = 0;

  const grid = h('div', {
    class: 'map', tabindex: '0', role: 'group',
    'aria-label': '도시 지도. 방향키로 도현 씨를 움직여요.',
    'aria-describedby': `trip-status-${chapter.id}`,
    style: `--cols:${map.width}`,
  });
  const cells = map.cells.map((row) => row.map((c) => {
    const cell = h('span', { class: `cell cell--${KIND[c]}`, 'aria-hidden': 'true' }, GLYPH[c] ? h('span', { class: 'cell__glyph', text: GLYPH[c] }) : null);
    grid.append(cell);
    return cell;
  }));
  const marker = h('span', { class: 'marker', 'aria-hidden': 'true', text: '도현' });
  const clockEl = h('p', { class: 'trip__clock' });
  const status = h('p', { class: 'trip__status', id: `trip-status-${chapter.id}`, 'aria-live': 'polite' });
  const log = h('div', { class: 'trip__log', role: 'log', 'aria-live': 'polite', 'aria-label': '이동 기록' });
  const factSlot = h('div', { class: 'trip__fact' });

  function render() {
    cells.flat().forEach((c) => c.classList.remove('is-here'));
    const here = cells[trip.pos.y][trip.pos.x];
    here.classList.add('is-here');
    here.append(marker);
    const left = trip.deadline - trip.minute;
    clockEl.textContent = `${clock(trip.minute)} · ${left >= 0 ? `약속까지 ${left}분` : `${-left}분 늦었어요`}`;
    status.textContent = describeSurroundings(trip, map, legend);
    // Append only new lines: the log is a live region, so re-adding old lines would re-announce them.
    for (const line of trip.log.slice(logShown)) log.append(h('p', { text: line }));
    logShown = trip.log.length;
    while (log.children.length > 4) log.firstElementChild.remove();
  }
  function act(action) {
    const before = trip;
    trip = stepTrip(trip, map, action, { rng, lowFloorRate });
    if (trip.pos !== before.pos && action.type === 'move') ctx.sfx?.play('step');
    const last = trip.log.length !== before.log.length ? trip.log[trip.log.length - 1] : '';
    if (/계단 버스|고장|막고|계단이/.test(last)) ctx.sfx?.play('buzz');
    if (!busFactShown && /버스가 왔어요/.test(last)) {
      busFactShown = true;
      factSlot.append(h('p', { class: 'fact-chip' }, FACTS['lowfloor-bus'].short, h('span', { class: 'muted', text: ` (${FACTS['lowfloor-bus'].source.split(',')[0]}, ${FACTS['lowfloor-bus'].year})` })));
    }
    render();
    onChange(trip);
  }
  grid.addEventListener('keydown', (e) => {
    const dir = KEY_DIR[e.key];
    if (!dir) return;
    e.preventDefault();
    act({ type: 'move', dir });
  });
  const pad = h('div', { class: 'dpad' },
    button('↑ 위로 이동', () => act({ type: 'move', dir: 'up' }), { variant: 'secondary' }),
    button('← 왼쪽으로 이동', () => act({ type: 'move', dir: 'left' }), { variant: 'secondary' }),
    button('→ 오른쪽으로 이동', () => act({ type: 'move', dir: 'right' }), { variant: 'secondary' }),
    button('↓ 아래로 이동', () => act({ type: 'move', dir: 'down' }), { variant: 'secondary' }),
  );
  const actions = h('div', { class: 'actions' },
    button('버스 기다리기', () => act({ type: 'bus' }), { variant: 'secondary' }),
    button('지하철 타기', () => act({ type: 'subway' }), { variant: 'secondary' }),
  );
  const legendList = h('ul', { class: 'map-legend small', 'aria-label': '지도 범례' },
    Object.entries(legend).filter(([k]) => GLYPH[k] !== undefined && k !== 'b' && k !== 'e').map(([k, v]) =>
      h('li', {}, h('span', { class: `legend__swatch cell--${KIND[k]}`, 'aria-hidden': 'true', text: GLYPH[k] || ' ' }), v)));
  const element = h('div', { class: 'trip stack' },
    clockEl,
    h('div', { class: 'trip__layout' }, h('div', { class: 'map-wrap' }, grid, legendList), h('div', { class: 'stack trip__side' }, status, pad, actions, log, factSlot)),
  );
  render();
  return { element, focus: () => grid.focus(), get trip() { return trip; } };
}

// ── Skill: plan ahead ────────────────────────────────────────
function skill(ctx, api) {
  const copy = api.chapter.scenes.skill;
  const done = new Set();
  const results = h('div', { class: 'stack', 'aria-live': 'polite' });
  const finish = h('div', { class: 'stack', hidden: true }, narration([copy.done], { label: '도현 씨의 말' }), h('div', { class: 'actions' }, button('다음 장면으로', () => api.next())));
  ctx.root.append(
    h('h2', { class: 'h2', text: copy.heading }),
    h('p', { class: 'lead', text: copy.intro }),
    h('div', { class: 'panel stack planner' },
      h('p', { class: 'planner__title', text: '편의시설 지도 · 오늘 저녁 약속 경로' }),
      h('div', { class: 'actions' }, copy.checks.map((c) => button(c.label, () => {
        if (done.has(c.id)) return;
        done.add(c.id);
        ctx.sfx?.play('tap');
        results.append(h('p', { class: 'planner__result' }, h('strong', { text: `${c.label}: ` }), c.result));
        if (done.size === copy.checks.length) { finish.hidden = false; }
      }, { variant: 'secondary' }))),
      results,
    ),
    finish,
  );
}

// ── Barrier ─────────────────────────────────────────────────
function barrier(ctx, api) {
  const { chapter } = api;
  const copy = chapter.scenes.barrier;
  const lateLimit = ctx.store.settings.timers === 'off' ? Infinity : 10;
  const container = h('div', { class: 'stack' });
  ctx.root.append(h('h2', { class: 'h2', text: copy.heading }), h('p', { class: 'goal', text: copy.goal }), h('p', { class: 'small muted', text: copy.howTo }), container);
  let ended = false;
  const view = tripView(ctx, chapter, {
    features: [], lowFloorRate: 0.444, rng: createRng((ctx.store.progress.seed + 377) >>> 0),
    onChange: (trip) => {
      if (ended) return;
      const r = tripResult(trip);
      if (r === 'blocked') end(copy.blocked);
      else if (trip.minute > trip.deadline + lateLimit) end(copy.late);
    },
  });
  container.append(view.element);
  function end(text) {
    ended = true;
    container.replaceChildren(h('div', { class: 'barrier__end stack-lg' },
      h('p', { class: 'lead', tabindex: '-1', text }),
      narration([copy.reflection], { label: '도현 씨의 말' }),
      h('div', { class: 'actions' }, button('다음 장면으로', () => api.next())),
    ));
    container.querySelector('.lead').focus();
  }
}

// ── Replay ──────────────────────────────────────────────────
function replay(ctx, api) {
  const { chapter } = api;
  const copy = chapter.scenes.replay;
  ctx.root.append(h('h2', { class: 'h2', text: copy.heading }), h('p', { class: 'lead', text: copy.intro }));
  if (!isIndependent(api)) { renderReplayFallback(ctx, api); return; }
  const features = api.result.features;
  const success = h('div', { class: 'replay__success panel stack', hidden: true });
  let ended = false;
  const view = tripView(ctx, chapter, {
    features, lowFloorRate: features.includes('lowfloor') ? 1 : 0.444, rng: createRng((ctx.store.progress.seed + 477) >>> 0),
    onChange: (trip) => {
      if (ended || !trip.arrived) return;
      ended = true;
      ctx.sfx?.play('success');
      const text = tripResult(trip) === 'on-time' ? chapter.outcomes.independent : copy.late;
      success.replaceChildren(narration([text]), h('div', { class: 'actions' }, button('다음 장면으로', () => api.next())));
      success.hidden = false;
      success.querySelector('button').focus();
    },
  });
  ctx.root.append(view.element, success);
}

export default { skill, barrier, replay };
