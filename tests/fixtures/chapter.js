// A small, valid chapter used by unit tests.
export const fixtureChapter = {
  id: 'sight',
  label: '시각장애',
  title: '테스트 장',
  ox: { statement: '테스트 문장', answer: false, explanation: '설명', factId: 'blind-share' },
  persona: {
    name: '테스트', age: 30, job: '개발자', likes: '빵', tools: ['스크린리더'], portrait: 'sight',
    variants: [
      { id: 'low-vision', weight: 88, label: '저시력', description: '조금 보여요' },
      { id: 'blind', weight: 12, label: '전맹', description: '보이지 않아요' },
    ],
    onsets: [{ key: 'disease', weight: 80, label: '질환' }, { key: 'accident', weight: 20, label: '사고' }],
  },
  intro: { lines: ['안녕하세요.'] },
  budget: 3,
  cards: [
    { id: 'voice', title: '음성', description: 'd', quality: 'good', feedback: 'f', features: ['voice'], helps: ['tourist'], factId: 'kiosk-law' },
    { id: 'keypad', title: '키패드', description: 'd', quality: 'good', feedback: 'f', features: ['keypad'], helps: ['courier'] },
    { id: 'magnify', title: '확대', description: 'd', quality: 'good', feedback: 'f', features: ['magnify'], helps: ['grandpa'] },
    { id: 'braille', title: '점자', description: 'd', quality: 'partial', feedback: 'f', features: [], helps: [] },
    { id: 'bell', title: '벨', description: 'd', quality: 'partial', feedback: 'f', features: ['help'], helps: [] },
    { id: 'ad', title: '광고', description: 'd', quality: 'bad', feedback: 'f', features: [], helps: [] },
  ],
  replay: { requires: { 'low-vision': ['magnify'], blind: ['voice'] } },
  outcomes: { independent: 'i', assisted: 'a', blocked: 'b' },
  beneficiaries: [
    { id: 'grandpa', name: '할아버지', text: 't', icon: 'grandpa' },
    { id: 'tourist', name: '관광객', text: 't', icon: 'tourist' },
    { id: 'courier', name: '배달 기사', text: 't', icon: 'courier' },
  ],
  reveal: { etiquette: 'e', factIds: ['blind-share'] },
  scenes: {},
};
