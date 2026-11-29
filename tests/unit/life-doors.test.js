import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDoorCount, closedDoors } from '../../src/life/endings.js';

const events = [
  { id: 'e1', choices: [{ id: 'a' }, { id: 'b', requires: { domain: 'work', min: 4 }, locked: '지원이 없어요' }, { id: 'c', requires: { domain: 'info', min: 3 } }] },
  { id: 'e2', choices: [{ id: 'x' }] },
  { id: 'e3', special: 'kiosk', outcomes: {} },
];

test('openDoorCount counts gated choices that were open; closedDoors lists the locked ones', () => {
  const life = { history: [{ eventId: 'e1', locked: ['b'] }, { eventId: 'e2', locked: [] }, { eventId: 'e3', locked: [] }] };
  assert.equal(openDoorCount(life, events), 1);
  assert.deepEqual(closedDoors(life, events), [{ eventId: 'e1', choiceId: 'b', choiceLabel: undefined, reason: '지원이 없어요', domain: 'work', min: 4 }]);
  assert.equal(openDoorCount({ history: [{ eventId: 'e1', locked: [] }] }, events), 2);
});
