// Game-wide copy. Chapter copy lives in chapters/*.js.
export const COPY = {
  title: '다시, 같은 삶',
  subtitle: '실제 통계로 뽑힌 누군가의 삶을 살아보고, 그 삶을 막던 문턱을 바꿔 다시 살아보세요.',
  disclaimer: '이 게임의 인물은 실제 통계와 공개된 당사자 경험을 참고해 만든 가상의 인물입니다.',
  srQuestion: '스크린리더를 쓰고 있나요?',
  prologue: {
    heading: '100명이 사는 마을',
    lines: [
      '세상을 100명이 사는 마을이라고 생각해 볼게요.',
      '전 세계 기준으로는 이 중 16명 정도가 장애와 함께 살아요.',
      '한국에 장애인으로 등록한 사람은 5명 정도예요.',
      '이제 이 중 한 사람의 하루를 함께 살아볼 거예요.',
    ],
    start: '첫 번째 하루 만나기',
  },
  lottery: {
    heading: '다음은 누구의 하루일까요?',
    note: '실제 등록장애인 비율에 따라 뽑아요. 등록한 사람이 많은 유형일수록 뽑힐 확률이 높아요.',
    otherTypesNote: '이 게임에서는 네 가지 유형만 만나요. 뇌병변, 신장, 정신, 언어, 장루·요루, 간, 호흡기, 뇌전증, 심장, 안면장애도 법으로 정한 장애예요. 정신장애나 신장·심장장애처럼 겉으로 잘 보이지 않는 장애도 많아요.',
    draw: '뽑기',
    begin: '이 하루 시작하기',
    stopEarly: '여기서 마치고 엔딩 보기',
  },
  epilogue: {
    closing: '그 사람은 그대로였습니다. 바뀐 건 세상이었습니다.',
    diversity: '장애는 ‘그들’의 이야기가 아니라, 우리가 함께 사는 세상의 이야기예요. 한 사람을 위해 고친 문턱은 결국 모두가 지나가는 길이 돼요.',
    limits: '15분으로 누군가의 삶을 다 알 수는 없어요. 이 게임은 시작일 뿐이에요. 당사자의 목소리를 직접 들어 주세요.',
    again: '처음부터 다시',
    pledgeHeading: '오늘부터 하나만',
    shareHeading: '나의 다짐 카드',
  },
  pledges: [
    { id: 'patience', text: '키오스크 앞에서 천천히 하는 사람을 재촉하지 않을게요' },
    { id: 'captions', text: '내가 올리는 영상에 자막을 달게요' },
    { id: 'tactile', text: '점자블록 위에 물건을 두거나 차를 세우지 않을게요' },
    { id: 'words', text: "'장애우' 대신 '장애인', '정상인' 대신 '비장애인'이라고 말할게요" },
    { id: 'ask', text: "도움이 필요해 보이면 먼저 '도와드릴까요?' 하고 물어볼게요" },
  ],
  reading: [
    { title: '실격당한 자들을 위한 변론', author: '김원영', year: 2018, note: '사계절. 장애를 가진 몸으로 존엄하게 사는 일에 대한 변론' },
    { title: '사이보그가 되다', author: '김초엽·김원영', year: 2021, note: '사계절. 기술과 장애, 몸에 대한 두 작가의 대화' },
    { title: '어쩌면 이상한 몸', author: '장애여성공감 엮음', year: 2018, note: '오월의봄. 장애여성들이 직접 쓴 몸과 삶의 이야기' },
    { title: 'Global report on health equity for persons with disabilities', author: 'WHO', year: 2022, note: '전 세계 장애인 건강 형평성 보고서' },
    { title: 'Inclusive Design Toolkit', author: 'Microsoft', year: 2016, note: '한 사람을 위한 해결이 많은 사람에게 이어진다는 포용적 디자인 안내서' },
    { title: '손말이음센터 107', author: '한국지능정보사회진흥원', year: 2026, note: '청각·언어장애인 통신중계 서비스. 국번 없이 107' },
  ],
};
