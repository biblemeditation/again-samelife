// Story checks over simulated lives: pairs of scenes that contradict each other, and ages that do not fit a scene.
// Kept apart from the game's own rules (src/life/marks.js) so the tests check the result, not the mechanism.
import { eventById } from '../../src/content/life/index.js';
import { lifeTimeline } from '../../src/life/timeline.js';

/**
 * Once something in `after` has happened (an event met, or `eventId.choiceId` chosen), no event in `then` may follow.
 * Written from the scene texts: each pair is a sentence the player would read as a contradiction.
 */
export const CONTRADICTIONS = [
  { id: 'first-job-twice', why: '이미 일하던 사람이 "드디어 첫 직장에 출근해요"를 만나요',
    after: ['onset-mobility-accident', 'soc-onset-work-mobility', 'soc-onset-work-sight', 'arc-coding-3-paused', 'arc-coding-3-dev.join', 'arc-coding-3-dev.flex', 'arc-study-2-college.job'],
    then: ['arc-firstjob-1-start'] },
  { id: 'alone-while-together', why: '함께 사는 사람이 "혼자 사는 집"을 만나요',
    after: ['arc-love-2-date.marry', 'arc-independent-3-quiet.share'],
    then: ['soc-old-alone'] },
  { id: 'leave-home-twice', why: '이미 혼자 살거나 함께 사는 사람이 혼자 살 집을 구하거나 독립을 고민해요',
    after: ['arc-independent-1-start.move', 'arc-independent-1-start.service', 'gauge-independence-low-adult.support', 'gauge-independence-low-adult.step', 'arc-love-2-date.marry'],
    then: ['arc-independent-1-start', 'gauge-independence-low-adult'] },
  { id: 'shop-twice', why: '가게를 연 사람에게 가게를 열 기회가 또 와요',
    after: ['arc-shop-1-start.open', 'gauge-relation-high-adult.open', 'arc-parttime-3-baker.take', 'arc-parttime-3-baker.own'],
    then: ['arc-shop-1-start', 'gauge-relation-high-adult'] },
  { id: 'lead-twice', why: '이미 팀장인 사람이 "팀장은 힘들지 않겠어요?"라는 승진 심사를 받아요',
    after: ['arc-coding-4-builder.lead', 'arc-firstjob-2-work.promote'],
    then: ['soc-middle-promotion'] },
];

/** The contradictions in one life: [{ id, at, eventId }]. */
export function contradictions(life) {
  const out = [];
  for (const rule of CONTRADICTIONS) {
    const start = life.history.findIndex((h) => rule.after.includes(h.eventId) || rule.after.includes(`${h.eventId}.${h.choiceId}`));
    if (start < 0) continue;
    life.history.slice(start + 1).forEach((h, k) => { if (rule.then.includes(h.eventId)) out.push({ id: rule.id, at: start + 1 + k, eventId: h.eventId }); });
  }
  return out;
}

/** Events with an age hint (`near`) that happen more than `slack` years away from it: [{ eventId, near, age }]. */
export function ageMisses(life, slack = 2) {
  const line = lifeTimeline(life.profile, life.schedule, eventById);
  return life.schedule.flatMap((id, i) => {
    const near = eventById(id).near;
    if (near == null || i >= life.index) return [];
    return Math.abs(line[i].age - near) > slack ? [{ eventId: id, near, age: line[i].age }] : [];
  });
}

/** The most events (gauge moments aside) that land in any `years`-long window of this life. */
export function busiest(life, years = 3) {
  const line = lifeTimeline(life.profile, life.schedule, eventById).filter((x, i) => i < life.index && eventById(x.eventId).kind !== 'gauge');
  let most = 0;
  for (const x of line) most = Math.max(most, line.filter((y) => y.age >= x.age && y.age < x.age + years).length);
  return most;
}
