import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseMap, createTrip, stepTrip, tripResult, rollBus } from '../../src/logic/route.js';
import { mobility } from '../../src/content/chapters/mobility.js';

const map = parseMap(mobility.scenes.map);
const at = (pos, features = []) => ({ ...createTrip(map, { features }), pos });
const moves = (trip, dirs, opts = { rng: () => 0.5 }) => dirs.reduce((t, dir) => stepTrip(t, map, { type: 'move', dir }, opts), trip);

function shortestWalk() {
  const key = (p) => `${p.x},${p.y}`;
  const seen = new Set([key(map.start)]);
  let frontier = [map.start];
  for (let d = 1; d < 200; d++) {
    const next = [];
    for (const p of frontier) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const q = { x: p.x + dx, y: p.y + dy };
        if (q.x === map.goal.x && q.y === map.goal.y) return d;
        const c = map.cells[q.y]?.[q.x];
        if (!c || '#SP'.includes(c) || seen.has(key(q))) continue;
        seen.add(key(q));
        next.push(q);
      }
    }
    frontier = next;
  }
  return Infinity;
}

test('map has required stops and size', () => {
  assert.equal(map.width, 11);
  assert.equal(map.height, 6);
  for (const k of ['B', 'b', 'E', 'e']) assert.ok(map.stops[k], k);
  assert.deepEqual(map.start, { x: 0, y: 0 });
  assert.deepEqual(map.goal, { x: 9, y: 3 });
});

test('parseMap throws when a stop is missing', () => {
  assert.throws(() => parseMap(['H..', '..G']), /map: missing B/);
});

test('walking only is late: at least 24 cells', () => {
  const steps = shortestWalk();
  assert.ok(steps >= 24, String(steps));
  assert.ok(380 + steps * 2 > 420);
});

test('obstacle move keeps position and logs reason', () => {
  const t = moves(createTrip(map), ['right']);
  assert.deepEqual(t.pos, map.start);
  assert.match(t.log.at(-1), /불법 주차/);
  const s = moves(at({ x: 2, y: 2 }), ['right']);
  assert.deepEqual(s.pos, { x: 2, y: 2 });
  assert.match(s.log.at(-1), /계단/);
  const edge = moves(createTrip(map), ['up']);
  assert.deepEqual(edge.pos, map.start);
});

test('each move costs 2 minutes', () => {
  const t = moves(createTrip(map), ['down', 'right']);
  assert.deepEqual(t.pos, { x: 1, y: 1 });
  assert.equal(t.minute, 384);
});

test('step bus roll uses rate', () => {
  const t = at(map.stops.B);
  const stay = stepTrip(t, map, { type: 'bus' }, { rng: () => 0.5 });
  assert.deepEqual(stay.pos, t.pos);
  assert.equal(stay.minute, t.minute + 9);
  assert.match(stay.log.at(-1), /계단 버스/);
  const ride = stepTrip(t, map, { type: 'bus' }, { rng: () => 0.1 });
  assert.deepEqual(ride.pos, map.stops.b);
  assert.equal(ride.minute, t.minute + 8);
});

test('rollBus compares with rate', () => {
  assert.equal(rollBus(() => 0.443), true);
  assert.equal(rollBus(() => 0.444), false);
  assert.equal(rollBus(() => 0.9, 1), true);
});

test('lowfloor feature always boards', () => {
  const ride = stepTrip(at(map.stops.B, ['lowfloor']), map, { type: 'bus' }, { rng: () => 0.99 });
  assert.deepEqual(ride.pos, map.stops.b);
});

test('subway needs a working elevator', () => {
  const broken = stepTrip(at(map.stops.E), map, { type: 'subway' }, { rng: () => 0.5 });
  assert.deepEqual(broken.pos, map.stops.E);
  assert.match(broken.log.at(-1), /엘리베이터/);
  const works = stepTrip(at(map.stops.E, ['elevator']), map, { type: 'subway' }, { rng: () => 0.5 });
  assert.deepEqual(works.pos, map.stops.e);
});

test('actions at the wrong cell do nothing', () => {
  const t = stepTrip(createTrip(map), map, { type: 'bus' }, { rng: () => 0.1 });
  assert.deepEqual(t.pos, map.start);
  assert.match(t.log.at(-1), /여기서는 할 수 없어요/);
});

test('door blocked without ramp, arrives with ramp', () => {
  const blocked = moves(at({ x: 9, y: 2 }), ['down']);
  assert.equal(blocked.blockedAtDoor, true);
  assert.deepEqual(blocked.pos, { x: 9, y: 2 });
  assert.equal(tripResult(blocked), 'blocked');
  const arrived = moves(at({ x: 9, y: 2 }, ['ramp']), ['down']);
  assert.equal(arrived.arrived, true);
});

test('best fixed route is on time', () => {
  let t = createTrip(map, { features: ['ramp', 'lowfloor'] });
  t = moves(t, ['down', 'right', 'right']);
  t = stepTrip(t, map, { type: 'bus' }, { rng: () => 0.99 });
  t = moves(t, ['right', 'right', 'right', 'down']);
  assert.equal(tripResult(t), 'on-time');
  assert.equal(t.minute, 402);
});

test('subway route with elevator is on time', () => {
  let t = createTrip(map, { features: ['ramp', 'elevator'] });
  t = moves(t, ['down', 'down']);
  t = stepTrip(t, map, { type: 'subway' }, { rng: () => 0.5 });
  t = moves(t, ['right', 'right', 'right', 'up']);
  assert.equal(tripResult(t), 'on-time');
});

test('arriving after the deadline is late', () => {
  const t = { ...moves(at({ x: 9, y: 2 }, ['ramp']), ['down']), minute: 421 };
  assert.equal(tripResult(t), 'late');
});

test('in-progress until arrived or blocked', () => {
  assert.equal(tripResult(createTrip(map)), 'in-progress');
});

import { describeSurroundings } from '../../src/logic/route.js';

test('describeSurroundings names the current cell and its neighbours', () => {
  const text = describeSurroundings(at(map.stops.B), map, mobility.scenes.legend);
  assert.match(text, /지금 위치: 버스 정류장 \(집 앞\)/);
  assert.match(text, /오른쪽: 건물/);
  assert.match(text, /아래: 보도/);
  const corner = describeSurroundings(createTrip(map), map, mobility.scenes.legend);
  assert.match(corner, /위: 지도 끝/);
  assert.match(corner, /오른쪽: 인도 위 불법 주차/);
});
