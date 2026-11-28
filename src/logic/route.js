// Chapter 3 route puzzle: a small city grid, real low-floor bus odds, and one restaurant door.
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const BLOCKED = { '#': '건물이에요. 지나갈 수 없어요.', S: '육교 계단이에요. 계단뿐이라 건널 수 없어요.', P: '불법 주차 차량이 인도를 막고 있어요.' };
const MOVE_MIN = 2;
const BUS_RIDE_MIN = 8;
const BUS_WAIT_MIN = 9;
const SUBWAY_MIN = 10;
const BROKEN_ELEVATOR_MIN = 3;

export function parseMap(rows) {
  const cells = rows.map((r) => [...r]);
  const find = (ch) => {
    for (let y = 0; y < cells.length; y++) {
      const x = cells[y].indexOf(ch);
      if (x !== -1) return { x, y };
    }
    return null;
  };
  const found = {};
  for (const ch of ['H', 'G', 'B', 'b', 'E', 'e']) {
    found[ch] = find(ch);
    if (!found[ch]) throw new Error(`map: missing ${ch}`);
  }
  return {
    width: cells[0].length,
    height: cells.length,
    cells,
    start: found.H,
    goal: found.G,
    stops: { B: found.B, b: found.b, E: found.E, e: found.e },
  };
}

export function rollBus(rng, rate = 0.444) {
  return rng() < rate;
}

export function createTrip(map, { features = [], startMinute = 380, deadlineMinute = 420 } = {}) {
  return { pos: { ...map.start }, minute: startMinute, deadline: deadlineMinute, features: [...features], log: [], arrived: false, blockedAtDoor: false };
}

const same = (a, b) => a.x === b.x && a.y === b.y;
const withLog = (trip, line, patch = {}) => ({ ...trip, ...patch, log: [...trip.log, line] });

export function stepTrip(trip, map, action, { rng, lowFloorRate = 0.444 }) {
  if (trip.arrived) return trip;
  if (action.type === 'move') {
    const [dx, dy] = DIRS[action.dir] ?? [0, 0];
    const next = { x: trip.pos.x + dx, y: trip.pos.y + dy };
    const cell = map.cells[next.y]?.[next.x];
    if (!cell) return withLog(trip, '지도 끝이에요.');
    if (BLOCKED[cell]) return withLog(trip, BLOCKED[cell]);
    if (cell === 'G') {
      if (trip.features.includes('ramp')) return withLog(trip, '경사로를 따라 정문으로 들어갔어요.', { pos: next, minute: trip.minute + MOVE_MIN, arrived: true, blockedAtDoor: false });
      return withLog(trip, '입구에 계단이 두 칸 있어요. 들어갈 수 없어요.', { blockedAtDoor: true });
    }
    return { ...trip, pos: next, minute: trip.minute + MOVE_MIN, blockedAtDoor: false };
  }
  if (action.type === 'bus') {
    if (!same(trip.pos, map.stops.B)) return withLog(trip, '여기서는 할 수 없어요. 집 앞 버스 정류장으로 가세요.');
    const lowFloor = trip.features.includes('lowfloor') || rollBus(rng, lowFloorRate);
    if (lowFloor) return withLog(trip, '저상버스가 왔어요. 경사판을 펴고 탔어요.', { pos: { ...map.stops.b }, minute: trip.minute + BUS_RIDE_MIN });
    return withLog(trip, '계단 버스가 왔어요. 탈 수 없어요. 다음 버스를 기다려요.', { minute: trip.minute + BUS_WAIT_MIN });
  }
  if (action.type === 'subway') {
    if (!same(trip.pos, map.stops.E)) return withLog(trip, '여기서는 할 수 없어요. 집 앞 지하철역 엘리베이터로 가세요.');
    if (trip.features.includes('elevator')) return withLog(trip, '엘리베이터를 타고 지하철로 이동했어요.', { pos: { ...map.stops.e }, minute: trip.minute + SUBWAY_MIN });
    return withLog(trip, '엘리베이터가 고장 났어요. 계단밖에 없어요.', { minute: trip.minute + BROKEN_ELEVATOR_MIN });
  }
  return trip;
}

export function tripResult(trip) {
  if (trip.arrived) return trip.minute <= trip.deadline ? 'on-time' : 'late';
  if (trip.blockedAtDoor) return 'blocked';
  return 'in-progress';
}

/** Plain-language description of where you are and what's around (for screen readers and everyone). */
export function describeSurroundings(trip, map, legend) {
  const here = map.cells[trip.pos.y][trip.pos.x];
  const parts = [];
  for (const [dir, label] of [['up', '위'], ['down', '아래'], ['left', '왼쪽'], ['right', '오른쪽']]) {
    const [dx, dy] = DIRS[dir];
    const c = map.cells[trip.pos.y + dy]?.[trip.pos.x + dx];
    parts.push(`${label}: ${c ? legend[c] : '지도 끝'}`);
  }
  return `지금 위치: ${legend[here]}. ${parts.join(', ')}.`;
}
