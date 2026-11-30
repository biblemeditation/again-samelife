// How the gauges move each other over a stage. Checked in order when a new stage begins; at most two apply.
// Where society is open (돌봄 4+), two of them turn out differently: support changes what a hard time does.
// A lift only lands on a gauge that is not already high, so drift never pins a gauge at the top.
export const DRIFT_RULES = [
  { id: 'relation-high', when: (g) => g.relation >= 8 && g.health < 8, effects: { health: 1 }, text: '기댈 사람이 곁에 있었어요.' },
  // A way back for health: rest costs a plan in today's society; with 돌봄 open it does not (Phase 5b).
  {
    id: 'health-low', when: (g) => g.health <= 4, effects: { health: 1, dream: -1 }, text: '몸이 힘들어 하고 싶은 일을 잠시 미루고 쉬었어요.',
    alt: { domain: 'care', min: 4, effects: { health: 1 }, text: '활동지원 덕분에 쉬면서도 하고 싶은 일을 이어 갔어요.' },
  },
  { id: 'independence-high', when: (g) => g.independence >= 8 && g.dream < 8, effects: { dream: 1 }, text: '스스로 정하니 하고 싶은 일이 또렷해졌어요.' },
  { id: 'dream-strain', when: (g) => g.dream >= 8 && g.health <= 5, effects: { health: -1 }, text: '꿈을 좇느라 조금 무리했어요.' },
  {
    id: 'relation-low', when: (g) => g.relation <= 3, effects: { health: -1 }, text: '혼자 견디는 시간이 길었어요.',
    alt: { domain: 'care', min: 4, effects: { relation: 1 }, text: '동네 복지관에서 사람들을 만났어요.' },
  },
];
