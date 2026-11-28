// TODO-COPY: minimal stub so the chapter runner has data. Task 7 replaces this file.
export const sight = {
  id: 'sight',
  label: '시각장애',
  title: '점심 한 잔',
  ox: { statement: '시각장애인은 모두 앞이 전혀 보이지 않는다', answer: false, explanation: 'TODO-COPY', factId: 'blind-share' },
  persona: {
    name: '서지우', age: 34, job: '앱 서비스 QA 엔지니어', likes: '오디오북 3배속 듣기, 동네 빵집', tools: ['스크린리더', '흰지팡이'], portrait: 'sight',
    variants: [
      { id: 'low-vision', weight: 88, label: '저시력', description: 'TODO-COPY' },
      { id: 'blind', weight: 12, label: '전맹', description: 'TODO-COPY' },
    ],
    onsets: [{ key: 'disease', weight: 80, label: 'TODO-COPY' }, { key: 'accident', weight: 15, label: 'TODO-COPY' }, { key: 'congenital', weight: 5, label: 'TODO-COPY' }],
  },
  intro: { lines: ['TODO-COPY'] },
  budget: 3,
  cards: [
    { id: 'voice', title: '음성 안내와 이어폰 단자', description: 'TODO-COPY', quality: 'good', feedback: 'TODO-COPY', features: ['voice'], helps: ['tourist'], factId: 'kiosk-law' },
    { id: 'keypad', title: '누를 수 있는 물리 키패드', description: 'TODO-COPY', quality: 'good', feedback: 'TODO-COPY', features: ['keypad'], helps: ['courier'] },
    { id: 'magnify', title: '화면 확대와 고대비 모드', description: 'TODO-COPY', quality: 'good', feedback: 'TODO-COPY', features: ['magnify'], helps: ['grandpa'] },
    { id: 'braille', title: '점자 스티커 붙이기', description: 'TODO-COPY', quality: 'partial', feedback: 'TODO-COPY', features: [], helps: [], factId: 'braille-literacy' },
    { id: 'bell', title: '직원 호출 벨', description: 'TODO-COPY', quality: 'partial', feedback: 'TODO-COPY', features: ['help'], helps: [] },
    { id: 'ad', title: '더 큰 광고 화면', description: 'TODO-COPY', quality: 'bad', feedback: 'TODO-COPY', features: [], helps: [] },
  ],
  replay: { requires: { 'low-vision': ['magnify'], blind: ['voice'] } },
  outcomes: { independent: 'TODO-COPY', assisted: 'TODO-COPY', blocked: 'TODO-COPY' },
  beneficiaries: [
    { id: 'grandpa', name: '노안이 온 할아버지', text: 'TODO-COPY', icon: 'grandpa' },
    { id: 'tourist', name: '한국어가 서툰 관광객', text: 'TODO-COPY', icon: 'tourist' },
    { id: 'courier', name: '손에 짐을 든 배달 기사', text: 'TODO-COPY', icon: 'courier' },
  ],
  reveal: { etiquette: 'TODO-COPY', factIds: ['blind-share', 'braille-literacy', 'kiosk-law'] },
  scenes: {},
};
