// Chapter 2 clinic waiting room: when names are called, and whether standing up was in time.
const NAME_POOL = ['김민서', '이준호', '박서연', '최도윤', '정하은', '윤지호'];
const OTHER_NUMBERS = ['A-24', 'A-25', 'A-26', 'A-28'];

export function buildCalls(rng, { playerNumber = 'A-27', playerName = '한결', others = 3, startMs = 4000, gapMs = [5000, 9000] } = {}) {
  const pool = [...NAME_POOL];
  const pickName = () => pool.splice(Math.floor(rng() * pool.length), 1)[0];
  const total = others + 1;
  const calls = [];
  let at = startMs;
  let otherIndex = 0;
  for (let i = 0; i < total; i++) {
    if (i > 0) at += gapMs[0] + Math.floor(rng() * (gapMs[1] - gapMs[0]));
    if (i === 2) calls.push({ atMs: at, number: playerNumber, name: playerName, room: 3, isPlayer: true });
    else calls.push({ atMs: at, number: OTHER_NUMBERS[otherIndex++], name: pickName(), room: rng() < 0.5 ? 1 : 2, isPlayer: false });
  }
  const roomChange = { atMs: calls[1].atMs + Math.floor((calls[2].atMs - calls[1].atMs) / 2), text: '진료실이 3번으로 바뀌었습니다' };
  return { calls, roomChange };
}

const playerCall = (calls) => calls.find((c) => c.isPlayer);

export function judgeStand(calls, tMs, { windowMs }) {
  const p = playerCall(calls);
  if (tMs < p.atMs) return 'early';
  if (tMs <= p.atMs + windowMs) return 'correct';
  return 'late';
}

export function isMissed(calls, tMs, { windowMs }) {
  return tMs > playerCall(calls).atMs + windowMs;
}
