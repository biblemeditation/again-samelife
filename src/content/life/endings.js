// How a life can end. Checked in order; the last one is the default. No ending blames the person.
// Thresholds are tuned by tests/unit/life-balance.test.js: endings spread in life 1 and shift once society opens.
const sum = (g) => g.health + g.relation + g.independence + g.dream;
const lockedCount = (life) => life.history.reduce((n, h) => n + (h.locked?.length ?? 0), 0);
const openedCount = (life) => life.history.reduce((n, h) => n + (h.opened?.length ?? 0), 0);
/** Times society said no: a low-band society result or a big event lost to a barrier. */
const barrierCount = (life) => life.history.filter((h) => (h.kind === 'society' && h.band === 'low') || h.choiceId === 'special:fail').length;
/** Endings that credit open doors need doors that were open, at least as many as stayed closed. */
const doorsHeld = (life) => openedCount(life) >= 1 && openedCount(life) >= lockedCount(life);

export const ENDINGS = [
  { id: 'dream', name: '꿈을 이룬 삶', art: 'scene-office', summary: '하고 싶은 일을 끝까지 붙잡았고, 결국 해냈어요. 열린 문들이 그 길을 받쳐 주었어요.', when: (g, flags, life) => g.dream >= 9 && g.independence >= 8 && doorsHeld(life) },
  { id: 'changer', name: '세상을 바꾼 삶', art: 'scene-street', summary: '목소리를 냈고, 그 목소리가 다음 사람의 문턱을 낮췄어요.', when: (g, flags) => flags.filter((f) => f === 'advocate').length >= 3 },
  { id: 'self', name: '스스로 선 삶', art: 'scene-home', summary: '내 삶의 결정은 내가 내렸어요. 필요한 도움은 골라 쓰며 스스로 섰어요.', when: (g, flags, life) => g.independence >= 9 && openedCount(life) >= 1 },
  { id: 'steady', name: '단단한 일상', art: 'scene-cafe', summary: '큰 사건은 없어도 단단한 하루하루가 쌓였어요.', when: (g) => g.health >= 7 && Math.min(g.relation, g.independence, g.dream) >= 6 },
  { id: 'together', name: '함께 지은 삶', art: 'scene-park', summary: '곁에 늘 사람이 있었어요. 서로 기대고 서로를 도우며 함께 살았어요.', when: (g) => g.relation >= 9 },
  { id: 'closed', name: '문이 닫혔던 삶', art: 'scene-street', summary: '이 사람에게 모자란 것은 없었어요. 열린 문이 너무 적었을 뿐이에요. 같은 사람이라도 사회가 바뀌면 다른 삶을 살 수 있어요.',
    summaryOpened: '열린 문도 있었지만, 닫힌 문이 아직 많았어요. 이 사람에게 모자란 것은 없었어요. 사회가 더 바뀌면 이 삶도 더 달라질 수 있어요.', when: (g, flags, life) => lockedCount(life) >= 3 || barrierCount(life) >= 4 || sum(g) <= 26 },
  { id: 'quiet', name: '조용히 흘러간 삶', art: 'scene-home', summary: '특별한 일도, 넘을 수 없는 벽도 많지 않았어요. 그래도 매 순간 선택이 있었어요.' },
];
