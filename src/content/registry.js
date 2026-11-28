// 15 legal disability types in Korea with their share of registered people (lottery weights).
export const REGISTRY = {
  year: 2024,
  source: '보건복지부, 2024년 등록장애인 현황',
  url: 'https://www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=1485363&tag=&nPage=1',
  types: [
    { key: 'physical', label: '지체장애', percent: 43.0, chapter: 'mobility' },
    { key: 'hearing', label: '청각장애', percent: 16.8, chapter: 'hearing' },
    { key: 'visual', label: '시각장애', percent: 9.4, chapter: 'sight' },
    { key: 'brain', label: '뇌병변장애', percent: 8.9 },
    { key: 'intellectual', label: '지적장애', percent: 8.9, chapter: 'develop' },
    { key: 'kidney', label: '신장장애', percent: 4.2 },
    { key: 'mental', label: '정신장애', percent: 3.9 },
    { key: 'autism', label: '자폐성장애', percent: 1.8, chapter: 'develop' },
    { key: 'speech', label: '언어장애', percent: 0.9 },
    { key: 'ostomy', label: '장루·요루장애', percent: 0.7 },
    { key: 'liver', label: '간장애', percent: 0.6 },
    { key: 'respiratory', label: '호흡기장애', percent: 0.4 },
    { key: 'epilepsy', label: '뇌전증장애', percent: 0.3 },
    { key: 'heart', label: '심장장애', percent: 0.2 },
    { key: 'facial', label: '안면장애', percent: 0.1 },
  ],
};

export function chapterWeights(registry, chapterIds) {
  const weights = {};
  for (const id of chapterIds) weights[id] = 0;
  for (const type of registry.types) {
    if (type.chapter && type.chapter in weights) weights[type.chapter] += type.percent;
  }
  return weights;
}
