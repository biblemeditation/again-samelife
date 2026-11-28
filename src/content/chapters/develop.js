// Chapter 4 — 발달장애 「오늘은 무정차」 (spec §5.2 ch4)
import { REGISTRY } from '../registry.js';

const share = (key) => REGISTRY.types.find((t) => t.key === key).percent;

export const develop = {
  id: 'develop',
  label: '발달장애',
  title: '오늘은 무정차',
  ox: {
    statement: '발달장애인에게는 알아듣기 쉽게 반말로 말하는 게 좋다',
    answer: false,
    explanation: '성인이라면 다른 어른과 똑같이 존댓말로 대해야 해요. 필요한 건 반말이 아니라 쉬운 말이에요. 짧고 분명하게, 한 번에 하나씩 말하면 돼요.',
    factId: 'easy-read',
  },
  persona: {
    name: '정다온',
    age: 22,
    job: '카페 바리스타',
    likes: '매일 같은 출근길, 라떼아트',
    tools: ['그림 일정표', '소음 차단 헤드폰'],
    portrait: 'develop',
    variants: [
      { id: 'autism', weight: share('autism'), label: '자폐성장애', description: '소리와 빛에 예민하고, 예상하지 못한 변화가 생기면 힘들어요. 정해진 순서가 있으면 일을 정확하게 해내요.' },
      { id: 'intellectual', weight: share('intellectual'), label: '지적장애', description: '어려운 낱말과 긴 문장을 이해하는 데 시간이 걸려요. 쉬운 말과 그림이 있으면 혼자서 잘 해내요.' },
    ],
    onsets: [
      { key: 'congenital', weight: 70, label: '태어날 때부터 있었어요' },
      { key: 'unknown', weight: 30, label: '언제, 왜 생겼는지는 정확히 알 수 없어요' },
    ],
  },
  intro: {
    lines: [
      '안녕하세요. 정다온이에요. 카페에서 바리스타로 일해요. 라떼아트는 제가 제일 잘해요.',
      '저는 매일 같은 시간에 같은 지하철을 타요. 순서가 정해져 있으면 마음이 편해요.',
      '그런데 오늘 아침, 공원역에 처음 보는 안내문이 붙어 있어요.',
    ],
  },
  designMode: 'rewrite',
  budget: 1,
  cards: [
    {
      id: 'pictogram', title: '그림 안내판', quality: 'good',
      description: '글 옆에 그림 기호로 할 일을 함께 보여 줘요.',
      feedback: '글을 읽기 어려운 사람도 그림을 보고 바로 알 수 있어요.',
      features: ['pictogram'], helps: ['migrant', 'child'],
    },
    {
      id: 'quiet', title: '조용한 대기 공간', quality: 'good',
      description: '시끄러운 승강장 옆에 소음이 적은 쉼터를 만들어요.',
      feedback: '감각이 예민한 사람이 잠깐 숨을 고를 수 있어요. 마음이 진정되면 안내도 더 잘 읽혀요.',
      features: ['quiet'], helps: ['elder'],
    },
    {
      id: 'guardian', title: '보호자에게 설명하기', quality: 'partial',
      description: '역무원이 보호자에게 전화해서 대신 설명해요.',
      feedback: '다온 씨는 성인이에요. 자기 출근길은 스스로 알 수 있어야 해요.',
      features: [], helps: [],
    },
  ],
  rewrite: {
    original: '금일 시청역은 선로 개량 공사 관계로 09시부터 18시까지 무정차 통과하오니, 시청역 이용 고객께서는 인접 역을 이용하시어 이용에 착오 없으시기 바랍니다.',
    items: [
      {
        idea: '시청역에 서지 않는다는 것',
        options: [
          { text: '금일 시청역은 선로 개량 공사 관계로 무정차 통과합니다.', principle: '어려운 한자어가 많아요 (금일, 무정차).' },
          { text: '오늘은 지하철이 시청역에 서지 않아요.', easiest: true },
          { text: '시청역 무정차 통과 시행 안내', principle: '낱말만 이어 붙여서 무슨 뜻인지 알기 어려워요.' },
        ],
      },
      {
        idea: '언제까지인지',
        options: [
          { text: '09:00~18:00 적용', principle: '기호와 숫자만 있어서 읽기 어려워요.' },
          { text: '익일 운행 재개 전까지 적용됩니다.', principle: '어려운 낱말이 있고, 언제까지인지 분명하지 않아요.' },
          { text: '아침 9시부터 저녁 6시까지예요.', easiest: true },
        ],
      },
      {
        idea: '무엇을 해야 하는지',
        options: [
          { text: '시청역에 가는 사람은 을지로역에서 내리세요.', easiest: true },
          { text: '시청역 이용 고객께서는 인접 역을 이용하시기 바랍니다.', principle: '해야 할 일이 흐릿하고, 어느 역인지 알려 주지 않아요.' },
          { text: '인접 역 하차 후 도보 이동을 권장드리오니 참고하시기 바랍니다.', principle: '문장이 길고 어려운 말이 많아요.' },
        ],
      },
      {
        idea: '그다음은 어떻게 가는지',
        options: [
          { text: '도보 약 10분 소요 예상', principle: '문장이 끝나지 않아서 뜻이 흐려요.' },
          { text: '을지로역에서 시청역까지는 걸어서 10분이에요.', easiest: true },
          { text: '을지로역 하차 시 1번 출구 이용 후 도보로 이동하시면 되며 약 10분 정도 소요될 것으로 예상됩니다.', principle: '한 문장에 정보가 너무 많아요.' },
        ],
      },
    ],
    pictograms: ['🚇 시청역 ✕', '🕘 9시 ~ 6시', '⬇ 을지로역에서 내리기', '🚶 걸어서 10분'],
  },
  replay: { requires: { autism: ['easy-notice'], intellectual: ['easy-notice'] } },
  featureLabels: { 'easy-notice': '쉬운 말로 고쳐 쓴 안내문' },
  featureHelps: { 'easy-notice': ['worker'] },
  outcomes: {
    independent: '다온 씨는 고쳐 쓴 안내문을 읽고 을지로역에서 내려 걸어갔어요. 늦지 않게 카페 문을 열고, 오늘의 첫 라떼를 만들었어요.',
    assisted: '다온 씨는 결국 역무원에게 물어봤어요. 설명이 빨라서 두 번이나 다시 물어야 했어요.',
    blocked: '안내문은 그대로였어요. 다온 씨는 승강장에 한참 서 있다가 매니저에게 전화를 걸었어요.',
  },
  beneficiaries: [
    { id: 'migrant', name: '한국어를 배우는 이주민', text: '짧은 문장과 그림 덕분에 사전을 찾지 않아도 됐어요.', icon: 'migrant' },
    { id: 'child', name: '혼자 등교하는 초등학생', text: '그림을 보고 어디서 내려야 할지 바로 알았어요.', icon: 'child' },
    { id: 'elder', name: '시끄러운 곳이 힘든 어르신', text: '조용한 쉼터에서 잠깐 쉬며 안내를 천천히 다시 읽었어요.', icon: 'elder' },
    { id: 'worker', name: '급한 직장인', text: '바쁘게 지나가다 봐도 할 일이 한눈에 들어왔어요.', icon: 'worker' },
  ],
  reveal: {
    etiquette: '성인에게는 존댓말로 말해 주세요. 보호자가 아니라 본인에게 이야기하세요. 천천히, 한 번에 하나씩 말하고, 대답을 재촉하지 마세요. 그림이나 글로 함께 보여 주면 더 좋아요.',
    factIds: ['easy-read', 'kr-registered'],
  },
  scenes: {
    skill: {
      heading: '다온 씨의 방법: 정해진 순서',
      intro: '다온 씨는 아침마다 같은 순서로 움직이고, 카페에서는 주문표를 정확하게 읽어 음료를 만들어요. 다온 씨처럼 주문 세 개를 처리해 보세요.',
      routine: ['7:30 일어나기', '8:20 공원역에서 지하철 타기', '8:40 시청역에서 내리기', '9:00 카페 문 열기'],
      orders: [
        { ticket: '아이스 카페라떼, 샷 추가', options: ['아이스 라떼 + 샷 추가', '따뜻한 라떼', '아이스 아메리카노'], answer: 0 },
        { ticket: '따뜻한 아메리카노', options: ['아이스 아메리카노', '따뜻한 아메리카노', '따뜻한 바닐라라떼'], answer: 1 },
        { ticket: '바닐라라떼, 우유 적게', options: ['바닐라라떼', '카페라떼, 우유 적게', '바닐라라떼, 우유 적게'], answer: 2 },
      ],
      wrong: '주문표를 다시 볼까요?',
      done: '다온 씨는 이 일을 정확하고 빠르게 해요. 순서가 분명하면요.',
    },
    barrier: {
      heading: '오늘의 문턱: 처음 보는 안내문',
      setup: '공원역 승강장. 안내방송이 울리고, 사람들이 바쁘게 지나가요. 기둥에 이런 안내문이 붙어 있어요.',
      reduce: '과부하 표현 줄이기',
      noise: ['삐—', '안내 말씀 드립니다', '뚜벅뚜벅', '열차가 들어오고 있습니다', '스크린도어가 열립니다', '웅성웅성'],
      question: '다온 씨는 어떻게 해야 할까요?',
      choices: [
        { text: '평소처럼 시청역에서 내려요', result: '다온 씨는 평소대로 탔다가, 서지 않는 시청역을 지나쳐 버렸어요.' },
        { text: '을지로역에서 내려서 걸어가요', ok: true, result: '맞아요. 하지만 다온 씨가 이 문장을 이해하기까지 한참 걸렸어요. 그사이 열차를 두 대 보냈어요.' },
        { text: '오늘은 지하철이 안 다녀요', result: '다온 씨는 지하철이 안 다니는 줄 알고 역 밖으로 나왔어요.' },
      ],
      timeout: '안내방송과 소음 속에서 다온 씨는 문장을 끝까지 읽지 못했어요.',
      reflection: '저는 순서만 알면 잘해요. 그 순서를 알아볼 수 있게만 써 주세요.',
    },
    design: {
      heading: '설계자가 되어 바꾸기: 안내문 다시 쓰기',
      intro: '원래 안내문을 네 문장으로 나눠 고쳐 쓸 거예요. 문장마다 가장 이해하기 쉬운 것을 골라 주세요.',
      correct: '좋아요! 쉬운 문장이에요.',
      wrongPrefix: '이 문장은 어려워요.',
      next: '다음 문장',
      cardsHeading: '하나만 더 바꿀 수 있어요',
      cardsIntro: '안내문 말고도 역에서 바꿀 것을 하나 골라 주세요.',
    },
    replay: {
      heading: '다시, 같은 하루',
      intro: '같은 공원역, 같은 아침이에요. 기둥에는 당신이 고쳐 쓴 안내문이 붙어 있어요.',
      quiet: '승강장 옆에 조용한 쉼터가 생겼어요. 다온 씨는 헤드폰을 쓰고 잠깐 숨을 골랐어요.',
      question: '다온 씨는 어떻게 할까요?',
      hint: '안내문 셋째 줄을 다시 볼까요?',
    },
  },
};
