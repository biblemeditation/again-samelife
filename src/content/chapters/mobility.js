// Chapter 3 — 지체장애 「7시, 그 식당」 (spec §5.2 ch3)
export const mobility = {
  id: 'mobility',
  label: '지체장애',
  title: '7시, 그 식당',
  ox: {
    statement: '장애는 대부분 태어날 때부터 생긴다',
    answer: false,
    explanation: '장애가 생긴 원인의 88.1%는 태어난 뒤의 질환이나 사고예요. 장애는 어느 날 누구에게나 생길 수 있고, 나이가 들면서 생기기도 해요.',
    factId: 'kr-acquired',
  },
  persona: {
    name: '박도현',
    age: 45,
    job: '고등학교 수학 교사',
    likes: '휠체어 농구, 맛집 탐방',
    tools: ['휠체어', '편의시설 지도 앱'],
    portrait: 'mobility',
    variants: [
      { id: 'manual', weight: 60, label: '수동 휠체어 사용', description: '팔 힘으로 휠체어를 움직여요. 낮은 턱은 넘지만 계단은 오를 수 없어요.' },
      { id: 'power', weight: 40, label: '전동 휠체어 사용', description: '배터리로 움직이는 휠체어예요. 무거워서 누가 들어 올릴 수도 없어요.' },
    ],
    onsets: [
      { key: 'accident', weight: 70, label: '30대에 교통사고로 척수를 다쳤어요' },
      { key: 'disease', weight: 30, label: '40대 초반, 척수 질환으로 다리를 쓰지 못하게 됐어요' },
    ],
  },
  intro: {
    lines: [
      '반가워요, 박도현이에요. 고등학교에서 수학을 가르쳐요. 주말엔 휠체어 농구를 해요.',
      '오늘 저녁 7시에 오랜 친구들과 새로 생긴 식당에서 만나기로 했어요.',
      '집에서 출발은 6시 20분. 40분이면 넉넉하겠죠? 걸어서 가는 사람에게는요.',
    ],
  },
  budget: 3,
  cards: [
    {
      id: 'ramp', title: '식당 입구 경사로와 자동문', quality: 'good',
      description: '입구 계단 옆에 완만한 경사로를 놓고 문을 자동문으로 바꿔요.',
      feedback: '계단 두 칸이 사라지면 도현 씨도 정문으로 들어갈 수 있어요.',
      features: ['ramp'], helps: ['stroller', 'suitcase'],
    },
    {
      id: 'lowfloor', title: '저상버스 확대', quality: 'good',
      description: '모든 시내버스를 바닥이 낮고 경사판이 있는 저상버스로 바꿔요.',
      feedback: '지금은 시내버스 절반 이상이 계단 버스예요. 모든 버스가 바뀌면 도현 씨는 오는 버스를 그냥 타면 돼요.',
      features: ['lowfloor'], helps: ['walker'], factId: 'lowfloor-bus',
    },
    {
      id: 'elevator', title: '엘리베이터 실시간 알림과 빠른 수리', quality: 'good',
      description: '역 엘리베이터 상태를 앱으로 알리고, 고장 나면 바로 고쳐요.',
      feedback: '엘리베이터가 멈추면 휠체어 사용자에게는 역 전체가 없는 것과 같아요.',
      features: ['elevator'], helps: ['crutches'],
    },
    {
      id: 'lift-by-staff', title: '직원이 들어 올려 드립니다', quality: 'partial',
      description: '계단 앞에서 직원이 휠체어를 들어 옮겨 줘요.',
      feedback: '들어 올리는 건 위험하고, 전동 휠체어는 너무 무거워요. 매번 낯선 사람에게 몸을 맡겨야 해요.',
      features: ['help'], helps: [],
    },
    {
      id: 'back-door', title: '장애인 전용 뒷문', quality: 'partial',
      description: '정문 대신 주방 쪽 뒷문에 경사로를 둬요.',
      feedback: '들어갈 수는 있지만, 친구들이 정문으로 들어갈 때 혼자 쓰레기통 옆길로 돌아가야 해요.',
      features: ['ramp-back'], helps: [],
    },
    {
      id: 'paint', title: '계단 미끄럼 방지 페인트', quality: 'bad',
      description: '입구 계단에 미끄럼 방지 페인트를 칠해요.',
      feedback: '걷는 사람은 덜 미끄럽겠지만, 계단은 그대로예요.',
      features: [], helps: [],
    },
  ],
  replay: { requires: { manual: ['ramp'], power: ['ramp'] } },
  outcomes: {
    independent: '도현 씨는 7시 전에 정문으로 들어가 친구들과 같은 테이블에 앉았어요. “여기 좋다!” 오늘의 이야기는 음식 이야기였어요.',
    assisted: '식당엔 들어갔어요. 하지만 누군가 들어 올려 주거나 뒷문으로 돌아가야 했어요.',
    blocked: '식당 앞 계단 두 칸은 그대로였어요. 친구들은 결국 다른 식당을 찾아야 했어요.',
  },
  beneficiaries: [
    { id: 'stroller', name: '유모차를 미는 부모', text: '경사로 덕분에 아이를 깨우지 않고 들어갔어요.', icon: 'stroller' },
    { id: 'suitcase', name: '여행 캐리어를 끄는 사람', text: '무거운 캐리어를 들지 않아도 됐어요.', icon: 'suitcase' },
    { id: 'walker', name: '보행보조기를 쓰는 어르신', text: '계단 없는 저상버스라 넘어질 걱정 없이 탔어요.', icon: 'walker' },
    { id: 'crutches', name: '목발을 짚은 회사원', text: '무릎 수술 뒤 한 달, 엘리베이터가 매일 출근길을 지켜 줬어요.', icon: 'crutches' },
  ],
  reveal: {
    etiquette: '휠체어는 몸의 일부예요. 허락 없이 밀거나 기대지 마세요. 도움이 필요해 보이면 먼저 물어보고, 원하는 방식대로 도와주세요. 오래 대화할 땐 눈높이를 맞춰 주세요.',
    factIds: ['kr-acquired', 'lowfloor-bus', 'mobility-impaired'],
  },
  scenes: {
    map: [
      'HP.#.......',
      '..B#.#####.',
      'E..S.#b....',
      '...#.#...G#',
      '...#.#e...#',
      '.....######',
    ],
    legend: {
      H: '집', G: '식당 입구', B: '버스 정류장 (집 앞)', b: '버스 정류장 (식당 앞)', E: '지하철역 엘리베이터 (집 앞)', e: '지하철역 출구 (식당 앞)',
      S: '육교 계단', P: '인도 위 불법 주차', '#': '건물', '.': '보도',
    },
    skill: {
      heading: '도현 씨의 방법: 미리 조사하기',
      intro: '도현 씨는 어디를 가든 먼저 지도 앱으로 길을 살펴봐요. 엘리베이터는 되는지, 입구에 계단은 없는지. 두 가지를 같이 확인해 보세요.',
      checks: [
        { id: 'elevator', label: '역 엘리베이터 상태 확인', result: '집 앞 지하철역 엘리베이터: 점검 중 (오늘 오후 9시까지)' },
        { id: 'entrance', label: '식당 입구 사진 보기', result: '사진을 확대해 보니… 입구에 계단이 두 칸 있어요. 경사로는 보이지 않아요.' },
      ],
      done: '도현 씨는 약속 하나를 위해 매번 이렇게 조사해요. 걸어서 다니는 사람이라면 하지 않아도 되는 일이에요.',
    },
    barrier: {
      heading: '오늘의 문턱: 7시까지 식당 가기',
      goal: '목표: 오후 7시까지 식당 입구에 도착하기',
      howTo: '지도를 누르거나 Tab으로 이동한 뒤 방향키로 움직여요. 휴대폰에서는 아래 방향 버튼을 쓰세요. 정류장에서는 ‘버스 기다리기’, 역에서는 ‘지하철 타기’를 누를 수 있어요.',
      blocked: '식당 문 앞까지 왔어요. 하지만 계단 두 칸 앞에서 멈췄어요. 친구가 나와서 “다른 데 갈까?” 하고 물어요.',
      late: '약속 시간이 한참 지났어요. 친구들에게 먼저 먹으라고 문자를 보냈어요.',
      reflection: '저는 길을 잘 찾아요. 길이 저를 받아 주지 않을 뿐이에요.',
    },
    replay: {
      heading: '다시, 같은 하루',
      intro: '같은 날, 같은 6시 20분이에요. 바뀐 건 당신이 고친 거리뿐이에요.',
      late: '식당엔 정문으로 들어갔지만 약속엔 늦었어요. 저상버스가 오기를 한참 기다렸거든요. 저상버스 확대나 엘리베이터 수리가 있었다면 어땠을까요?',
    },
  },
};
