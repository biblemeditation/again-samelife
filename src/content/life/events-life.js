// Everyday life — the same for everyone. These give a life its rhythm; they only move gauges.
const ev = (id, stage, art, title, text, choices) => ({ id, stage, kind: 'life', types: ['all'], art, title, text, choices });
const c = (id, label, effects, result) => ({ id, label, effects, result });

export const LIFE_EVENTS = [
  // 어린 시절
  ev('life-child-friend', 'child', 'scene-yard', '놀이터의 첫 친구', '놀이터에서 같은 또래 아이가 말을 걸어요.', [
    c('play', '같이 모래성 쌓기', { relation: 1 }, '해 질 때까지 모래성을 쌓았어요. 첫 친구가 생겼어요.'),
    c('swing', '혼자 그네 타기', { health: 1 }, '그네를 높이 타며 바람을 느꼈어요.'),
  ]),
  ev('life-child-move', 'child', 'scene-home', '이사 가는 날', '새 동네로 이사를 가요.', [
    c('explore', '새 동네 탐험하기', { dream: 2, relation: -1 }, '골목마다 처음 보는 가게가 있었어요. 예전 친구들과는 연락이 뜸해졌어요.'),
    c('letter', '예전 친구에게 편지 쓰기', { relation: 1 }, '삐뚤빼뚤한 글씨로 편지를 보냈어요.'),
  ]),
  // 학교
  ev('life-school-club', 'school', 'scene-school', '방과후 수업', '방과후 수업을 하나 골라야 해요.', [
    c('coding', '코딩 교실', { dream: 2, relation: -1 }, '내가 만든 그림이 화면에서 움직였어요. 그 바람에 친구들과는 덜 놀았어요.'),
    c('choir', '합창부', { relation: 1 }, '목소리가 하나로 모이는 순간이 좋았어요.'),
    c('soccer', '축구부', { health: 1 }, '운동장을 달리며 땀을 흘렸어요.'),
  ]),
  ev('life-school-book', 'school', 'scene-home', '좋아하는 책', '푹 빠질 만한 책 시리즈를 발견했어요.', [
    c('finish', '끝까지 다 읽기', { dream: 2, relation: -1 }, '마지막 권까지 혼자 단숨에 읽었어요. 그동안 친구들과는 덜 놀았어요.'),
    c('share', '친구와 돌려 읽기', { relation: 1 }, '다음 권을 누가 먼저 읽을지로 한참 다퉜어요.'),
  ]),
  ev('life-school-quarrel', 'school', 'scene-yard', '친구와 다퉜어요', '사소한 일로 친한 친구와 다퉜어요.', [
    c('sorry', '먼저 사과하기', { relation: 1 }, '먼저 사과했어요. 다음 날 다시 같이 하교했어요.'),
    c('time', '시간을 두고 기다리기', { independence: 1 }, '며칠 뒤 친구가 먼저 말을 걸어 왔어요.'),
  ]),
  ev('life-school-allowance', 'school', 'scene-home', '첫 용돈', '처음으로 용돈을 받았어요.', [
    c('save', '저금통에 모으기', { independence: 1 }, '한 달 뒤 저금통이 묵직해졌어요.'),
    c('gift', '친구 생일 선물 사기', { relation: 2, dream: -1 }, '용돈을 다 털어 선물을 샀어요. 사고 싶던 건 다음으로 미뤘지만, 친구가 환하게 웃었어요.'),
  ]),
  // 청소년
  ev('life-teen-dream', 'teen', 'scene-school', '장래희망 적기', '종이에 장래희망을 적어 내야 해요.', [
    c('real', '진짜 하고 싶은 일 적기', { dream: 2, relation: -1 }, '적고 나니 가슴이 두근거렸어요. "현실을 생각해야지"라는 말도 들었어요.'),
    c('safe', '무난한 직업 적기', { health: 1 }, '아직은 잘 모르겠어서 무난하게 적었어요.'),
  ]),
  ev('life-teen-diary', 'teen', 'scene-home', '나만의 기록', '요즘 생각이 많아요.', [
    c('write', '일기 쓰기', { independence: 1 }, '쓰다 보니 내 마음이 조금 정리됐어요.'),
    c('talk', '친구와 밤새 이야기하기', { relation: 2, health: -1 }, '같은 고민을 하는 친구와 밤새 이야기했어요. 다음 날은 꾸벅꾸벅 졸았어요.'),
  ]),
  // 청년
  ev('life-young-cooking', 'young', 'scene-home', '첫 집밥', '처음으로 친구들을 집에 초대해 밥을 차려요.', [
    c('cook', '직접 요리하기', { independence: 2, dream: -1 }, '처음으로 한 상을 차렸어요. 장 보고 요리하느라 하고 싶던 일은 미뤘어요.'),
    c('potluck', '각자 한 가지씩 가져오기', { relation: 1 }, '식탁이 가득 찼어요.'),
  ]),
  ev('life-young-class', 'young', 'scene-school', '원데이 클래스', '퇴근 후 배워 보고 싶은 원데이 클래스가 있어요.', [
    c('try', '신청하기', { dream: 2, health: -1 }, '퇴근 후라 피곤했지만, 새로운 재미를 하나 찾았어요.'),
    c('rest', '오늘은 쉬기', { health: 1 }, '푹 쉬고 다음 기회를 노리기로 했어요.'),
  ]),
  ev('life-young-license', 'young', 'scene-office', '자격증 공부', '일에 필요한 자격증 시험이 있어요.', [
    c('study', '도전하기', { dream: 1, health: -1 }, '밤을 새워 공부했고, 합격했어요.'),
    c('rest', '이번엔 쉬기', { health: 1 }, '몸을 먼저 챙기기로 했어요.'),
  ]),
  // 중년
  ev('life-middle-hobby', 'middle', 'scene-park', '새 취미', '오랜만에 나를 위한 시간이 생겼어요.', [
    c('garden', '텃밭 가꾸기', { health: 1 }, '상추가 자라는 걸 보는 재미가 쏠쏠했어요.'),
    c('photo', '사진 동호회', { relation: 2, dream: -1 }, '주말마다 사람들과 출사를 다녔어요. 내 작품 정리는 자꾸 밀렸어요.'),
  ]),
  ev('life-middle-chance', 'middle', 'scene-office', '새로운 기회', '새 프로젝트를 맡아 볼 수 있어요.', [
    c('take', '맡아 보기', { dream: 1, health: -1 }, '힘들었지만, 끝냈을 때 뿌듯했어요.'),
    c('keep', '지금 일 지키기', { health: 1 }, '익숙한 일을 더 단단하게 했어요.'),
  ]),
  ev('life-middle-reunion', 'middle', 'scene-cafe', '오랜 친구들', '학창 시절 친구들이 모이자고 해요.', [
    c('go', '나가기', { relation: 2, dream: -1 }, '옛날이야기로 밤늦게까지 웃었어요. 다음 날 하려던 일은 미뤘어요.'),
    c('rest', '쉬기', { health: 1 }, '조용히 쉬며 다음을 기약했어요.'),
  ]),
  // 노년
  ev('life-old-walk', 'old', 'scene-park', '공원에서', '날씨 좋은 날, 동네 공원이에요.', [
    c('walk', '매일 걷기', { health: 1 }, '매일 같은 시간 공원을 돌았어요.'),
    c('chess', '이웃과 장기 두기', { relation: 1 }, '단골 장기 친구가 생겼어요.'),
  ]),
  ev('life-old-memoir', 'old', 'scene-home', '살아온 이야기', '살아온 이야기를 남겨 볼까 해요.', [
    c('write', '글로 남기기', { dream: 2, health: -1 }, '몇 달을 매달려 얇은 책 한 권을 냈어요. 몸은 꽤 고단했어요.'),
    c('tell', '손주에게 들려주기', { relation: 1 }, '손주가 같은 이야기를 또 해 달라고 졸랐어요.'),
  ]),
  ev('life-old-learn', 'old', 'scene-home', '새로 배우기', '복지관에 새 강좌가 열렸어요.', [
    c('learn', '배우기', { dream: 1, independence: 1, relation: -1 }, '나이 들어 배우는 재미도 있었어요. 숙제를 하느라 모임에는 덜 나갔어요.'),
    c('volunteer', '봉사하기', { relation: 1 }, '누군가에게 도움이 되는 하루가 좋았어요.'),
  ]),
  ev('life-old-phone', 'old', 'scene-home', '스마트폰 새 기능', '영상통화 하는 법을 배워 보래요.', [
    c('self', '혼자 익히기', { independence: 1 }, '몇 번 헤맸지만 혼자 해냈어요.'),
    c('family', '가족에게 배우기', { relation: 1 }, '손주가 차근차근 알려 줬어요.'),
  ]),
];
