import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LOWFLOOR_BY_LEVEL, createBusStop, busStopStep } from '../../src/logic/busstop.js';

const opts = (r, extra = {}) => ({ rng: () => r, lowFloorRate: 0.444, elevatorWorks: false, ...extra });

test('low-floor odds by mobility level (level 2 is the real 44.4%)', () => {
  assert.deepEqual(LOWFLOOR_BY_LEVEL, { 1: 0.25, 2: 0.444, 3: 0.65, 4: 0.85, 5: 1 });
});

test('first wait rolls immediately', () => {
  const s = busStopStep(createBusStop(), 'wait', opts(0.9));
  assert.deepEqual(s.buses, ['step']);
  assert.equal(s.minute, 380);
  assert.equal(s.result, null);
});

test('step bus keeps you waiting 9 minutes', () => {
  let s = busStopStep(createBusStop(), 'wait', opts(0.9));
  s = busStopStep(s, 'wait', opts(0.9));
  assert.equal(s.minute, 389);
  assert.deepEqual(s.buses, ['step', 'step']);
});

test('low-floor bus arrives on time', () => {
  const s = busStopStep(createBusStop(), 'wait', opts(0.1));
  assert.deepEqual(s.buses, ['low']);
  assert.equal(s.minute, 394);
  assert.equal(s.result, 'on-time');
});

test('four step buses make you late', () => {
  let s = createBusStop();
  for (let i = 0; i < 4; i++) s = busStopStep(s, 'wait', opts(0.9));
  s = busStopStep(s, 'wait', opts(0.1));
  assert.equal(s.minute, 430);
  assert.equal(s.result, 'late');
});

test('rate 1 always boards', () => {
  assert.equal(busStopStep(createBusStop(), 'wait', opts(0.999, { lowFloorRate: 1 })).result, 'on-time');
});

test('broken elevator costs 5 minutes, working one gets you there', () => {
  const broken = busStopStep(createBusStop(), 'subway', opts(0.5));
  assert.equal(broken.minute, 385);
  assert.equal(broken.result, null);
  assert.equal(broken.elevatorBroken, true);
  const works = busStopStep(createBusStop(), 'subway', opts(0.5, { elevatorWorks: true }));
  assert.equal(works.minute, 402);
  assert.equal(works.result, 'on-time');
});

test('postpone gives up', () => {
  assert.equal(busStopStep(createBusStop(), 'postpone', opts(0.5)).result, 'gave-up');
});

test('no change after result', () => {
  const done = busStopStep(createBusStop(), 'postpone', opts(0.5));
  assert.equal(busStopStep(done, 'wait', opts(0.1)), done);
});

test('clockLabel counts minutes from noon', async () => {
  const { clockLabel } = await import('../../src/logic/busstop.js');
  assert.equal(clockLabel(380), '오후 6:20');
  assert.equal(clockLabel(425), '오후 7:05');
});
