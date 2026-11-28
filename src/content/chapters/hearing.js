// Chapter 2 — 청각장애 「이름을 불렀는데」 (spec §5.2 ch2)
export const hearing = {
  id: 'hearing',
  label: '청각장애',
  title: '이름을 불렀는데',
  ox: {
    statement: '수어는 전 세계 공통어다',
    answer: false,
    explanation: '수어는 나라마다 달라요. 한국수어는 한국어를 손으로 옮긴 것이 아니라 고유한 문법을 가진 독립된 언어예요. 2016년부터 법으로 농인의 공용어가 됐어요.',
    factId: 'ksl-law',
  },
  persona: {
    name: '한결',
    age: 27,
    job: '그래픽 디자이너',
    likes: '클라이밍, 무성 코미디 영화',
    tools: ['영상통화 수어', '문자 메시지', '진동 알림 시계'],
    portrait: 'hearing',
    variants: [
      { id: 'deaf-signer', weight: 70, label: '농인 (한국수어 사용)', description: '소리를 거의 듣지 않아요. 한국수어가 첫 번째 언어이고, 한국어는 글로 읽고 써요.' },
      { id: 'hearing-aid', weight: 30, label: '난청 (보청기 사용)', description: '보청기를 끼면 소리는 들리지만, 시끄러운 곳에서는 말소리가 잘 구분되지 않아요.' },
    ],
    onsets: [
      { key: 'congenital', weight: 60, label: '태어날 때부터 잘 듣지 못했어요' },
      { key: 'childhood-illness', weight: 40, label: '세 살 때 높은 열이 난 뒤로 청력이 크게 떨어졌어요' },
    ],
  },
  intro: {
    lines: [
      '안녕하세요, 한결이에요. 방금 수어로 인사했는데, 글로 옮겨 드릴게요.',
      '저는 그래픽 디자이너예요. 회의는 문자와 화면 공유로 하고, 친구들과는 영상통화로 수어를 해요.',
      '오늘은 손목이 아파서 병원에 가요. 예약은 어제 해 뒀어요.',
    ],
  },
  budget: 3,
  cards: [
    {
      id: 'board', title: '대기번호 전광판', quality: 'good',
      description: '호출 번호와 진료실을 화면에 크게 띄워요.',
      feedback: '눈으로 차례를 확인할 수 있어요. 시끄러운 대기실에서는 모두에게 도움이 돼요.',
      features: ['visual-call'], helps: ['student', 'elder'],
    },
    {
      id: 'pager', title: '진동 호출기와 문자 알림', quality: 'good',
      description: '차례가 되면 진동이 울리고 휴대폰으로 문자가 와요.',
      feedback: '잠깐 자리를 비워도 차례를 놓치지 않아요.',
      features: ['visual-call'], helps: ['parent'],
    },
    {
      id: 'interpreter', title: '수어통역과 필담 태블릿', quality: 'good',
      description: '진료실에서 수어통역을 연결하거나 태블릿으로 글을 주고받아요.',
      feedback: '대기실을 지나도 진료실에서 대화가 막히면 소용없어요. 의사와 직접 이야기할 수 있어야 해요.',
      features: ['consult'], helps: ['worker'], factId: 'relay-107',
    },
    {
      id: 'louder', title: '더 큰 소리로 부르기', quality: 'partial',
      description: '간호사가 이름을 더 크게 불러요.',
      feedback: '보청기를 쓰는 사람에게는 조금 나을 수 있지만, 농인에게는 아무 차이가 없어요.',
      features: [], helps: [],
    },
    {
      id: 'companion', title: '보호자 동반 요청', quality: 'partial',
      description: '듣는 사람과 함께 오라고 안내해요.',
      feedback: '어른인 한결 씨가 매번 누군가를 데려와야 하고, 자기 몸 이야기를 남을 거쳐 해야 해요.',
      features: ['help'], helps: [],
    },
    {
      id: 'tv', title: '대기실 TV 볼륨 키우기', quality: 'bad',
      description: '기다리는 동안 지루하지 않게 TV 소리를 키워요.',
      feedback: '호출 소리가 더 묻혀요. 모두에게 더 불편해져요.',
      features: [], helps: [],
    },
  ],
  replay: { requires: { 'deaf-signer': ['visual-call', 'consult'], 'hearing-aid': ['visual-call'] } },
  outcomes: {
    independent: '전광판에 번호가 뜨자 한결 씨는 제때 진료실에 들어갔어요. 그리고 자기 몸 이야기를 의사에게 직접 했어요.',
    assisted: '진료는 받았어요. 하지만 순서를 놓칠 뻔했거나, 누군가 대신 말해 줘야 했어요.',
    blocked: '이름은 또 목소리로만 불렸어요. 한결 씨는 순서가 지난 걸 한참 뒤에야 알았어요.',
  },
  beneficiaries: [
    { id: 'student', name: '이어폰을 낀 대학생', text: '음악을 들으면서도 전광판으로 차례를 확인했어요.', icon: 'student' },
    { id: 'elder', name: '청력이 약해진 어르신', text: '새로 등록하는 장애 중 청각장애가 가장 많아요. 나이가 들면 누구나 겪을 수 있어요.', icon: 'elder' },
    { id: 'parent', name: '아이를 달래던 부모', text: '우는 아이를 안고 복도에 나가 있어도 문자로 차례를 알았어요.', icon: 'parent' },
    { id: 'worker', name: '외국인 노동자', text: '빠른 한국어 말소리는 어려웠지만, 태블릿 글은 번역해서 볼 수 있었어요.', icon: 'worker' },
  ],
  reveal: {
    etiquette: '얼굴을 보고 말하고, 입을 가리지 마세요. 필담이나 휴대폰 메모도 좋은 대화 방법이에요. 크게 소리치지 않아도 돼요. 수어통역사와 함께 있을 때도 통역사가 아니라 당사자를 보고 이야기하세요.',
    factIds: ['ksl-law', 'relay-107', 'kr-new-hearing'],
  },
  scenes: {
    skill: {
      heading: '한결 씨의 방법: 손말이음센터 107',
      intro: '한결 씨는 음성 전화 대신 영상통화로 수어를 해요. 손말이음센터(107)의 중계사가 병원에 음성으로 전해 줘요. 어제 했던 예약 통화를 따라가 보세요.',
      steps: [
        {
          clinic: '병원에 연결됐어요. 한결 씨가 할 말을 골라 주세요.',
          choices: [
            { sign: '내일 오후에 진료 예약하고 싶어요.', relay: '“안녕하세요, 청각장애인 통화 중계입니다. 내일 오후 진료 예약을 원하세요.”', ok: true },
            { sign: '오늘 날씨가 좋네요.', reply: '지금은 예약 이야기를 해 볼까요?' },
          ],
        },
        {
          clinic: '병원: “내일 오후 3시 괜찮으세요?”',
          choices: [
            { sign: '네, 3시 좋아요.', relay: '“네, 3시 좋다고 하세요.”', ok: true },
            { sign: '다시 말씀해 주세요.', reply: '중계사가 병원의 말을 다시 글로 보여 줘요. “내일 오후 3시 괜찮으세요?”' },
          ],
        },
        {
          clinic: '병원: “성함 알려 주세요. 오시면 접수처에 말씀하시고요.”',
          choices: [
            { sign: '한결이에요. 저는 청각장애가 있어서 호출은 문자로 부탁드려요.', relay: '“한결 님이시고, 청각장애가 있어서 호출은 문자로 부탁하세요.”', ok: true },
          ],
        },
      ],
      ending: '병원: “아… 저희는 이름을 불러서 호출해요. 대기실에서 잘 들어 주세요.”',
      signLabel: '수어',
      relayLabel: '중계사 → 병원',
    },
    barrier: {
      heading: '오늘의 문턱: 병원 대기실',
      soundNote: '이 장면에는 소리가 없어요. 한결 씨가 보는 대로 보여 드릴게요.',
      hearingAidNote: '보청기를 꼈지만, 시끄러운 대기실에서는 이름이 웅웅거리게만 들려요.',
      goal: '목표: 내 차례에 진료실로 들어가기 (한결 씨 번호: A-27)',
      begin: '대기실 의자에 앉기',
      stand: '일어나기',
      nurse: '간호사',
      speech: '알아들을 수 없는 말소리',
      early: '아직 한결 씨 차례가 아니었어요. 간호사가 고개를 저으며 다시 앉으라고 손짓해요.',
      late: '순서가 지나갔어요. 한결 씨 이름은 이미 불렸대요.',
      lucky: '운이 좋았어요. 마침 일어났는데 한결 씨 차례였어요. 다음에도 그럴까요?',
      reflection: '저는 얼마든지 기다릴 수 있어요. 차례를 눈으로 알려 주기만 한다면요.',
    },
    replay: {
      heading: '다시, 같은 하루',
      intro: '같은 병원, 같은 대기실이에요. 바뀐 건 당신이 고친 것들뿐이에요.',
      board: '대기 현황',
      buzz: '지잉— 호출기가 울려요',
      notYet: '아직이에요. 전광판과 호출기를 보세요.',
      doctor: '의사가 태블릿에 글을 써서 보여 줘요.',
      question: '“손목이 언제부터 아팠어요?”',
      answers: [
        { text: '3일 전부터요. 마우스를 쓸 때 특히 아파요.', ok: true },
        { text: '(말없이 손목을 가리킨다)' },
      ],
      followUp: '“손목터널증후군 초기 같아요. 쉬면서 이 스트레칭을 해 보세요.”',
      tryAgain: '의사가 조금 더 자세히 알려 달라고 써요.',
    },
  },
};
