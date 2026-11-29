// "정류장": buses roll in one by one at the real low-floor odds for this society's mobility level.
import { h } from '../../engine/dom.js';
import { createRng } from '../../engine/rng.js';
import { isReducedMotion } from '../../engine/a11y.js';
import { FACTS } from '../../content/facts.js';
import { LOWFLOOR_BY_LEVEL, createBusStop, busStopStep } from '../../logic/busstop.js';
import { button } from '../../ui/widgets.js';

const clock = (m) => `오후 ${Math.floor(m / 60) - 12}:${String(m % 60).padStart(2, '0')}`;
const RESULT_TEXT = {
  'on-time': '제시간에 도착했어요!',
  late: '도착은 했지만 약속에 늦었어요.',
  'gave-up': '약속을 다음으로 미뤘어요.',
};

export function playBusStop(container, ctx, { mobilityLevel, onDone }) {
  const rng = createRng(((ctx.store.progress.seed ^ 0xb05) + mobilityLevel) >>> 0);
  const rate = LOWFLOOR_BY_LEVEL[mobilityLevel] ?? LOWFLOOR_BY_LEVEL[2];
  const elevatorWorks = mobilityLevel >= 3;
  const reduced = isReducedMotion(ctx.store.settings);
  let stop = createBusStop();
  const clockEl = h('p', { class: 'busstop__clock' });
  const buses = h('ol', { class: 'busstop__buses', 'aria-label': '들어온 버스' });
  const log = h('p', { class: 'busstop__log', 'aria-live': 'polite' });
  const fact = h('p', { class: 'fact-chip', hidden: true }, FACTS['lowfloor-bus'].short, ` (국토교통부, ${FACTS['lowfloor-bus'].year})`);
  const actions = h('div', { class: 'actions' },
    button('버스 기다리기', () => act('wait')),
    button('지하철역으로 가기', () => act('subway'), { variant: 'secondary' }),
    button('약속 미루기', () => act('postpone'), { variant: 'ghost' }),
  );
  const result = h('div', { class: 'busstop__result panel stack', hidden: true });

  function draw() {
    const left = stop.deadline - stop.minute;
    clockEl.textContent = `${clock(stop.minute)} · ${left >= 0 ? `약속까지 ${left}분` : `${-left}분 늦었어요`}`;
  }
  function act(action) {
    const before = stop;
    stop = busStopStep(stop, action, { rng, lowFloorRate: rate, elevatorWorks });
    if (stop.buses.length > before.buses.length) {
      const low = stop.buses[stop.buses.length - 1] === 'low';
      const card = h('li', { class: `bus-card ${low ? 'is-low' : 'is-step'}${reduced ? '' : ' is-arriving'}` },
        h('span', { class: 'bus-card__no', text: `${stop.buses.length}번째 버스` }),
        h('strong', { text: low ? '저상버스 — 탈 수 있어요' : '계단 버스 — 탈 수 없어요' }));
      buses.append(card);
      fact.hidden = false;
      ctx.sfx?.play(low ? 'chime' : 'buzz');
      ctx.announce(low ? '저상버스가 왔어요. 경사판을 펴고 탔어요.' : '계단 버스가 왔어요. 탈 수 없어요. 9분 뒤 다음 버스가 와요.');
    } else if (action === 'subway' && stop.elevatorBroken && !stop.result) {
      log.textContent = '역 엘리베이터가 고장 났어요. 계단밖에 없어서 다시 정류장으로 돌아왔어요.';
      ctx.sfx?.play('buzz');
    }
    draw();
    if (stop.result) finish();
  }
  function finish() {
    actions.remove();
    result.replaceChildren(
      h('p', { class: 'lead', text: RESULT_TEXT[stop.result] }),
      h('div', { class: 'actions' }, button('계속', () => onDone(stop.result === 'on-time' ? 'success' : 'fail'))),
    );
    result.hidden = false;
    result.querySelector('button').focus();
  }

  container.append(h('div', { class: 'busstop stack' },
    h('p', { class: 'goal', text: '목표: 오후 7시까지 약속 장소에 도착하기' }),
    clockEl,
    h('div', { class: 'busstop__board panel stack' }, h('p', { class: 'busstop__title', text: '정류장 도착 안내' }), buses),
    fact, log, actions, result,
  ));
  draw();
  return () => {};
}
