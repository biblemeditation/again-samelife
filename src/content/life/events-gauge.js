// "지금의 나": moments that come when a gauge is very low (≤3) or very high (≥9) at the end of a stage.
// Low moments: a way to recover, and a door that society opens or keeps closed — never the person's fault.
// High moments: a chance that costs something, so no gauge just runs away.
const low = (gauge, band, domain, factId, art, title, text, choices, extra = {}) =>
  ({ id: `gauge-${gauge}-low-${band}`, kind: 'gauge', stage: 'any', types: ['all'], gauge, level: 'low', band, domain, factId, art, title, text, choices, ...extra });
const high = (gauge, band, art, title, text, choices, extra = {}) =>
  ({ id: `gauge-${gauge}-high-${band}`, kind: 'gauge', stage: 'any', types: ['all'], gauge, level: 'high', band, art, title, text, choices, ...extra });
const c = (id, label, effects, result, flags) => ({ id, label, effects, result, ...(flags ? { flags } : {}) });
const lock = (id, label, domain, min, locked, effects, result) => ({ id, label, requires: { domain, min }, locked, effects, result });
const lv = (id, label, lowRes, highRes) => ({ id, label, byLevel: { low: { effects: lowRes[0], result: lowRes[1] }, high: { effects: highRes[0], result: highRes[1] } } });

export const GAUGE_EVENTS = [
  // ── 건강 ──
  low('health', 'youth', 'education', 'kr-special-ed', 'scene-school', '결석이 늘어요', '자주 아파서 학교에 가지 못한 날이 늘었어요. 수업 진도가 걱정돼요.', [
    lock('remote', '원격 수업으로 이어 듣기', 'education', 4, '학교에 원격 수업 지원이 아직 없어요', { health: 1, dream: 1 }, '집에서 쉬면서도 수업을 따라갔어요.'),
    c('rest', '푹 쉬며 회복하기', { health: 2, dream: -1 }, '몸은 회복됐지만, 밀린 공부가 쌓였어요.'),
    lv('friend', '친구에게 필기 부탁하기',
      [{ relation: 1 }, '친구가 노트를 빌려줬어요. 그래도 따라잡기는 벅찼어요.'],
      [{ relation: 1, health: 1 }, '보조 선생님이 보충 자료를 챙겨 줬어요. 마음 편히 쉬었어요.']),
  ]),
  low('health', 'adult', 'work', 'kr-employment', 'scene-office', '몸살이 길어져요', '몸살이 몇 주째 낫지 않아요. 일을 쉬어야 할 것 같아요.', [
    lock('sickleave', '유급 병가 쓰기', 'work', 4, '회사에 병가와 편의 제공 기준이 없어요', { health: 2 }, '월급 걱정 없이 쉬고 다시 일터로 돌아갔어요.'),
    c('rest', '일을 줄이고 쉬기', { health: 1, dream: -1 }, '일을 줄였더니 몸은 나아졌지만, 하던 일이 멀어졌어요.'),
    c('push', '참고 출근하기', { independence: 1, health: -1 }, '일은 지켰지만 회복이 더뎠어요.'),
  ]),
  low('health', 'old', 'care', 'kr-living', 'scene-home', '기운이 많이 떨어졌어요', '요즘 기운이 없어 장 보러 나가기도 힘들어요.', [
    lock('visit', '방문 돌봄 서비스 받기', 'care', 4, '신청해도 대기가 길어 차례가 오지 않아요', { health: 2, independence: 1 }, '돌봄 선생님이 오가며 식사와 산책을 챙겨 줬어요.'),
    c('family', '가족에게 도움 청하기', { health: 1 }, '가족이 장을 봐 줬어요. 고맙고 든든했어요.'),
    c('slow', '천천히 혼자 해 보기', { independence: 1, health: -1 }, '시간은 걸렸지만 스스로 해냈어요. 몸은 더 지쳤어요.'),
  ]),
  high('health', 'youth', 'scene-yard', '계주 선수로 뽑혔어요', '체육대회 반 대표 계주 선수로 뽑혔어요.', [
    c('run', '연습에 몰두하기', { relation: 1, dream: 1, health: -2 }, '반 친구들과 함께 뛰었어요. 무리해서 발목이 조금 아팠어요.'),
    c('cheer', '응원단으로 바꾸기', { relation: 1, health: -1 }, '목이 쉬도록 응원했어요. 감기 기운이 돌았어요.'),
  ]),
  high('health', 'adult', 'scene-park', '생활체육 대회', '동호회 친구가 생활체육 대회에 같이 나가자고 해요.', [
    c('race', '대회에 나가기', { relation: 1, dream: 1, health: -2 }, '끝까지 경기를 마쳤어요! 며칠은 몸이 뻐근했어요.'),
    c('pass', '이번엔 응원만 하기', { relation: 1, health: -1 }, '경기가 끝나고 친구를 안아 줬어요. 새벽부터 함께하느라 피곤했어요.'),
  ]),
  high('health', 'old', 'scene-park', '운동 모임 대장', '동네 운동 모임에서 대장을 맡아 달래요.', [
    c('lead', '대장 맡기', { relation: 1, independence: 1, health: -2 }, '매주 일정을 짜고 이웃을 챙겼어요. 몸이 많이 고단했어요.'),
    c('join', '함께 참여만 하기', { relation: 1, health: -1 }, '이웃들과 함께 움직였어요. 오래 움직여 조금 고단했어요.'),
  ]),
  // ── 관계 ──
  low('relation', 'youth', 'education', 'kr-special-ed', 'scene-school', '점심시간에 혼자예요', '점심시간마다 혼자 밥을 먹어요. 말을 걸 기회가 잘 오지 않아요.', [
    lock('peer', '또래 지원 프로그램 참여하기', 'education', 4, '학교에 또래 지원 프로그램이 없어요', { relation: 2 }, '짝꿍 활동으로 대화할 친구가 생겼어요.'),
    c('club', '동아리 문 두드려 보기', { relation: 1 }, '긴장했지만 한 명과 연락처를 주고받았어요.'),
    c('alone', '혼자만의 시간 즐기기', { independence: 1 }, '책을 읽으며 나만의 시간을 보냈어요.'),
  ]),
  low('relation', 'adult', 'care', 'kr-living', 'scene-cafe', '연락하는 사람이 줄었어요', '요즘은 연락하는 사람이 몇 명 남지 않았어요.', [
    lock('group', '자조 모임에 나가기', 'care', 4, '근처에 참여할 수 있는 모임이 없어요', { relation: 2 }, '비슷한 경험을 한 사람들과 매달 만나기로 했어요.'),
    c('call', '옛 친구에게 먼저 연락하기', { relation: 1 }, '오랜만의 통화가 한 시간을 넘겼어요.'),
    c('work', '일에 더 집중하기', { dream: 1, relation: -1 }, '일은 잘 풀렸지만 주말이 조용했어요.'),
  ]),
  low('relation', 'old', 'care', 'kr-living', 'scene-park', '이웃 얼굴을 잘 몰라요', '이 동네에 오래 살았는데 이웃 얼굴을 잘 몰라요.', [
    lock('center', '복지관 프로그램 참여하기', 'care', 3, '복지관까지 가는 길이 멀고 프로그램이 적어요', { relation: 2 }, '노래 교실에서 이웃 친구가 생겼어요.'),
    c('greet', '먼저 인사 건네기', { relation: 1 }, '엘리베이터에서 인사를 나누다 차 한잔 마시는 사이가 됐어요.'),
    c('plant', '화분 키우기', { health: 1 }, '화분을 돌보며 하루가 조금 덜 적적했어요.'),
  ]),
  high('relation', 'youth', 'scene-school', '동아리 회장 추천', '친구들이 동아리 회장을 맡아 달라고 해요.', [
    c('lead', '회장 맡기', { independence: 1, dream: 1, health: -2 }, '행사를 꾸리느라 몸은 지쳤지만 뿌듯했어요.'),
    c('decline', '이번엔 사양하기', { dream: 1, relation: -1 }, '회장은 사양하고 내 공부에 집중했어요. 친구들은 조금 서운해했어요.'),
  ]),
  high('relation', 'adult', 'scene-office', '함께 일하자는 제안', '오랜 친구가 같이 작은 가게를 열자고 해요.', [
    { ...c('open', '함께 가게 열기', { dream: 2, relation: -2 }, '꿈에 한 발 다가갔어요. 바쁜 나날에 친구와 다투기도 했어요.'), marks: ['shop'] },
    c('advise', '틈틈이 도와주기', { relation: 1, dream: -1 }, '친구 가게 일을 돕느라 내 일은 조금 미뤘어요. 친구가 무척 고마워했어요.'),
  ], { unless: ['shop'] }),
  high('relation', 'old', 'scene-home', '북적이는 집', '손주와 이웃이 자주 찾아와 집이 북적여요.', [
    c('host', '집을 사랑방으로 열기', { relation: 1, health: -2 }, '웃음이 끊이지 않았어요. 저녁이면 많이 고단했어요.'),
    c('quiet', '쉬는 날도 정하기', { health: 1, relation: -1 }, '찾아오는 날과 쉬는 날을 정했어요. 조금 조용해졌지만 몸이 편해졌어요.'),
  ]),
  // ── 자립 ──
  low('independence', 'youth', 'education', 'kr-special-ed', 'scene-home', '부모님이 대신 정해요', '옷도, 학원도, 진로도 부모님이 대신 정해 줘요.', [
    lock('selfed', '스스로 정하기 수업 듣기', 'education', 4, '학교에 스스로 정하기를 연습하는 수업이 없어요', { independence: 2 }, '작은 것부터 스스로 고르고 정하는 연습을 했어요.'),
    c('talk', '부모님과 이야기해 보기', { independence: 1, relation: 1 }, '용돈만큼은 내가 관리하기로 했어요.'),
    c('follow', '이번엔 따르기', { relation: 1, independence: -1 }, '다툼은 없었지만 마음 한구석이 답답했어요.'),
  ]),
  low('independence', 'adult', 'care', 'kr-living', 'scene-home', '독립을 두고 고민해요', '혼자 살아 보고 싶은데, 가족은 걱정이 많아요.', [
    { ...lock('support', '활동지원 받으며 혼자 살기', 'care', 4, '활동지원 시간이 부족해 혼자 살기 어려워요', { independence: 2, dream: 1 }, '필요한 도움을 받으며 내 집에서 살기 시작했어요.'), marks: ['alone'] },
    { ...c('step', '가까운 곳에서 천천히 독립하기', { independence: 1, relation: 1 }, '본가 근처에 방을 얻어 하나씩 익혔어요.'), marks: ['alone'] },
    c('stay', '가족과 계속 살기', { relation: 1, independence: -1 }, '든든했지만 내 생활은 조금 줄었어요.'),
  ], { unless: ['alone', 'together'] }),
  low('independence', 'old', 'care', 'kr-living', 'scene-hospital', '요양원 이야기', '가족 사이에서 요양원 이야기가 나오기 시작했어요.', [
    lock('home', '재가 돌봄으로 집에서 살기', 'care', 4, '집으로 오는 돌봄 서비스가 충분하지 않아요', { independence: 2, health: 1 }, '익숙한 집에서 돌봄을 받으며 지내기로 했어요.'),
    c('choose', '직접 둘러보고 고르기', { independence: 1 }, '몇 곳을 둘러보고 마음에 드는 곳을 내가 골랐어요.'),
    c('leave', '가족에게 맡기기', { relation: 1, independence: -1 }, '가족이 알아서 정했어요. 편했지만 서운함도 남았어요.'),
  ]),
  high('independence', 'youth', 'scene-street', '혼자 떠나는 기차 여행', '방학에 혼자 기차 여행을 떠나 보고 싶어요.', [
    c('go', '혼자 떠나기', { dream: 1, health: -1 }, '길을 헤매느라 녹초가 됐어요. 그래도 끝까지 다녀왔어요.'),
    c('friends', '친구와 함께 가기', { relation: 1, dream: -1 }, '친구 일정에 맞추느라 가고 싶던 곳 몇 군데는 뺐어요. 그래도 즐거웠어요.'),
  ]),
  high('independence', 'adult', 'scene-office', '후배들의 질문', '후배들이 일하는 방법을 묻느라 줄을 서요.', [
    c('mentor', '멘토 모임 만들기', { relation: 1, dream: -1 }, '후배들을 챙기느라 내 일은 뒤로 밀렸어요. 그래도 뿌듯했어요.'),
    c('focus', '내 일에 집중하기', { dream: 1, relation: -1 }, '성과는 좋았지만 조금 외로웠어요.'),
  ]),
  high('independence', 'old', 'scene-street', '주민 모임 대표', '아파트 주민 모임에서 대표를 맡아 달라고 해요.', [
    c('lead', '대표 맡기', { relation: 1, dream: 1, health: -2 }, '입구에 경사로를 놓자는 안건을 통과시켰어요. 회의가 많아 많이 피곤했어요.', ['advocate']),
    c('advise', '조언만 하기', { relation: 1, dream: -1 }, '젊은 대표를 돕느라 하려던 일은 잠시 미뤘어요.'),
  ]),
  // ── 꿈 ──
  low('dream', 'youth', 'education', 'kr-special-ed', 'scene-school', '하고 싶은 게 없어요', '요즘은 하고 싶은 게 없다고 느껴져요. 뭘 좋아하는지도 잘 모르겠어요.', [
    lock('explore', '진로 체험 프로그램 참여하기', 'education', 4, '내게 맞는 진로 체험 프로그램이 없어요', { dream: 2 }, '일일 체험에서 처음으로 "해 보고 싶다"는 마음이 들었어요.'),
    c('hobby', '작은 취미 시작하기', { dream: 1 }, '그림 그리기를 시작했어요. 생각보다 재미있었어요.'),
    c('rest', '잠시 쉬어 가기', { health: 1 }, '서두르지 않기로 했어요.'),
  ]),
  low('dream', 'adult', 'work', 'kr-employment', 'scene-office', '꿈을 접어야 할까', '하고 싶던 일이 자꾸 멀어져요. 꿈을 접어야 할까 고민돼요.', [
    lock('training', '직업 훈련과 근로지원 받기', 'work', 4, '내게 맞는 직업 훈련과 지원이 없어요', { dream: 2, independence: 1 }, '훈련을 마치고 원하던 분야에 첫발을 내디뎠어요.'),
    c('side', '퇴근 후 조금씩 준비하기', { dream: 1, health: -1 }, '피곤했지만 꿈이 다시 가까워졌어요.'),
    c('new', '새로운 꿈 찾기', { dream: 1 }, '다른 길에서 하고 싶은 일을 새로 찾았어요.'),
  ]),
  low('dream', 'old', 'info', 'kiosk-law', 'scene-home', '해 보고 싶었던 일', '젊을 때 해 보고 싶었던 일이 문득 떠올라요.', [
    lock('online', '온라인 평생교육 강좌 듣기', 'info', 4, '강좌 사이트가 누구나 쓰기 어렵게 만들어져 있어요', { dream: 2 }, '집에서 강좌를 들으며 오래된 꿈을 다시 꺼냈어요.'),
    c('diary', '기록으로 남기기', { dream: 1 }, '하고 싶던 일들을 공책에 적어 손주에게 들려줬어요.'),
    c('let', '지난 일로 두기', { health: 1 }, '아쉬움을 내려놓으니 마음이 편해졌어요.'),
  ]),
  high('dream', 'youth', 'scene-school', '공모전 공고', '꿈과 관련된 공모전 공고를 봤어요.', [
    c('enter', '밤새 준비해 도전하기', { independence: 1, health: -1 }, '상은 받지 못했지만 실력이 늘었어요. 며칠 피곤했어요.'),
    c('team', '친구들과 팀으로 나가기', { relation: 1, dream: -1 }, '내 아이디어는 조금 줄었지만, 함께 준비하는 시간이 즐거웠어요.'),
  ]),
  high('dream', 'adult', 'scene-office', '큰 프로젝트', '오래 원하던 분야의 큰 프로젝트를 맡아 달래요.', [
    c('take', '맡아서 해내기', { dream: 1, independence: 1, health: -2 }, '해냈어요! 대신 한동안 잠이 부족했어요.'),
    c('share', '동료와 나눠 맡기', { relation: 1, dream: -1 }, '내 몫은 줄었지만, 함께 나누니 부담도 줄었어요.'),
  ]),
  high('dream', 'old', 'scene-cafe', '강연 제안', '내 삶의 이야기를 들려 달라는 강연 제안이 왔어요.', [
    c('talk', '강연하기', { relation: 1, health: -1 }, '떨렸지만 많은 사람이 고개를 끄덕였어요. 하루는 푹 쉬어야 했어요.'),
    c('write', '글로 남기기', { independence: 1, relation: -1 }, '강연 대신 혼자 조용히 이야기를 글로 썼어요.'),
  ]),
];
