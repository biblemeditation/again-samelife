// Chapter-3 mini-game "정류장": buses arrive with real low-floor odds; a 7 o'clock appointment waits.
export const LOWFLOOR_BY_LEVEL = { 1: 0.25, 2: 0.444, 3: 0.65, 4: 0.85, 5: 1 };
const BUS_GAP = 9;
const BUS_RIDE = 14;
const SUBWAY_RIDE = 22;
const BROKEN_ELEVATOR = 5;

/** Minutes are counted from noon: 380 → "오후 6:20". */
export const clockLabel = (minute) => `오후 ${Math.floor(minute / 60)}:${String(minute % 60).padStart(2, '0')}`;

export function createBusStop({ startMinute = 380, deadline = 420 } = {}) {
  return { minute: startMinute, deadline, buses: [], result: null, elevatorBroken: false };
}

const arrive = (stop, minute) => ({ ...stop, minute, result: minute <= stop.deadline ? 'on-time' : 'late' });

export function busStopStep(stop, action, { rng, lowFloorRate, elevatorWorks }) {
  if (stop.result) return stop;
  if (action === 'wait') {
    const minute = stop.buses.length ? stop.minute + BUS_GAP : stop.minute;
    const low = rng() < lowFloorRate;
    const next = { ...stop, minute, buses: [...stop.buses, low ? 'low' : 'step'] };
    return low ? arrive(next, minute + BUS_RIDE) : next;
  }
  if (action === 'subway') {
    if (elevatorWorks) return arrive(stop, stop.minute + SUBWAY_RIDE);
    return { ...stop, minute: stop.minute + BROKEN_ELEVATOR, elevatorBroken: true };
  }
  if (action === 'postpone') return { ...stop, result: 'gave-up' };
  return stop;
}
