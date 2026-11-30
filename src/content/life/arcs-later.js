// Story arcs that start as a teen, a young adult or in middle age. Every scene fits every protagonist.
import { arc, step, scene, go, end, pass, gate, marked } from './arc-kit.js';

export const LATER_ARCS = [
  arc('band', '밴드', [
    step('teen', { start: scene('scene-school', '밴드 결성', '친구들이 밴드를 만들자고 해요.', [
      go('join', '밴드에 들어가기', { relation: 2, dream: -1 }, '창고에서 첫 합주를 했어요. 연습하느라 내 공부 계획은 자꾸 밀렸어요.', 'band'),
      pass('study', '공부에 집중하기', { independence: 1 }, '밴드 대신 내 계획을 지켰어요.'),
    ]) }),
    step('young', { band: scene('scene-street', '첫 공연', '작은 공연장에서 첫 공연을 할 수 있대요.', [
      go('play', '무대에 서기', { dream: 1, health: -1 }, '떨렸지만 박수가 쏟아졌어요.', 'stage'),
      gate('open', '누구나 오는 공연으로 만들기', 'mobility', 4, '공연장에 경사로와 엘리베이터가 없어요', { relation: 1 }, '경사로를 갖춘 공연장에서 모두가 함께 즐겼어요.', { path: 'access' }),
      go('quit', '밴드 그만두기', { independence: 1, dream: -1 }, '각자의 길을 가기로 했어요.', 'quit'),
    ]) }),
    step('middle', {
      access: scene('scene-street', '모두의 무대', '누구나 오는 공연이 입소문을 탔어요. 지역 축제에서 무대를 맡아 달래요.', [
        go('festival', '축제 무대 맡기', { dream: 1, health: -1 }, '객석의 모두가 같은 노래를 불렀어요.', 'veteran'),
        go('share', '다른 밴드에 방법 알려 주기', { relation: 1 }, '누구나 오는 공연을 만드는 법을 나눴어요.', 'veteran'),
      ]),
      stage: scene('scene-office', '데뷔 제안', '음반 회사에서 연락이 왔어요.', [
        go('sign', '음반 내기', { dream: 1, health: -1 }, '우리 노래가 라디오에 나왔어요.', 'veteran'),
        go('indie', '동네 무대 지키기', { relation: 1 }, '단골 관객들과 오래 함께했어요.', 'veteran'),
      ]),
      quit: scene('scene-home', '다시 꺼낸 악기', '창고에서 오래된 악기를 발견했어요. 옛 밴드 친구들이 떠올라요.', [
        go('call', '친구들에게 연락하기', { relation: 2, dream: -1 }, '"다시 해 볼까?" 모두가 웃었어요. 주말마다 모이느라 하려던 일은 자꾸 뒤로 밀렸어요.', 'veteran'),
        go('alone', '혼자 연주하기', { independence: 1 }, '저녁마다 혼자 연주했어요.', 'solo'),
      ]),
    }),
    step('old', {
      veteran: scene('scene-park', '마지막 무대', '동네 축제에서 공연해 달래요.', [
        end('play', '함께 무대에 서기', { relation: 1 }, '흰머리 멤버들과 신나게 연주했어요.', '무대 위에서 함께 나이 들었어요'),
        end('pass', '젊은 밴드에게 무대 넘기기', { relation: 1 }, '객석에서 후배들을 응원했어요.', '음악을 다음 사람에게 넘겼어요'),
      ]),
      solo: scene('scene-home', '손주와 악기', '손주가 악기를 가르쳐 달래요.', [
        end('teach', '가르쳐 주기', { relation: 1 }, '함께 노래 한 곡을 완성했어요.', '음악이 손주에게 이어졌어요'),
        end('listen', '함께 음악 즐기기', { health: 1 }, '나란히 앉아 옛 노래를 즐겼어요.', '음악은 늘 곁에 있었어요'),
      ]),
    }),
  ]),

  arc('parttime', '아르바이트', [
    step('teen', { start: scene('scene-cafe', '첫 아르바이트', '방학 동안 동네 빵집에서 일할 사람을 구해요.', [
      go('work', '일해 보기', { independence: 1, health: -1 }, '첫 월급으로 가족에게 선물을 샀어요.', 'bakery'),
      pass('rest', '방학은 쉬기', { health: 1 }, '푹 쉬며 다음 학기를 준비했어요.'),
    ]) }),
    step('young', { bakery: scene('scene-cafe', '빵집 주인의 제안', '빵집 주인이 제빵을 제대로 배워 보지 않겠냐고 해요.', [
      go('learn', '제빵 배우기', { dream: 1, health: -1 }, '새벽마다 반죽을 배웠어요.', 'baker'),
      go('regular', '단골손님으로 남기', { relation: 1 }, '다른 일을 하며 주말마다 빵을 사러 가요.', 'regular'),
    ]) }),
    step('middle', {
      baker: scene('scene-cafe', '빵집을 이어받기', '빵집 주인이 은퇴하며 가게를 맡아 달래요.', [
        marked(end('take', '가게 이어받기', { dream: 1 }, '같은 자리에서 같은 빵 냄새를 이어 가요.', '동네 빵집을 이어받았어요'), 'shop'),
        marked(end('own', '내 가게 열기', { dream: 1, relation: -1 }, '조금 떨어진 곳에 나만의 빵집을 열었어요.', '나만의 빵집을 열었어요'), 'shop'),
      ]),
      regular: scene('scene-cafe', '단골의 추억', '오래 다닌 빵집이 문을 닫는대요.', [
        end('party', '마지막 날 함께하기', { relation: 1 }, '단골들이 모여 감사 인사를 전했어요.', '빵집과의 추억이 남았어요'),
        end('recipe', '레시피 물려받기', { dream: 1 }, '빵집 주인이 레시피 한 장을 건넸어요.', '그 빵 맛을 집에서 이어 가요'),
      ]),
    }),
  ]),

  arc('study', '진학', [
    step('teen', { start: scene('scene-school', '진학 상담', '대학에 가서 더 공부하고 싶은 분야가 생겼어요.', [
      go('prepare', '진학 준비하기', { dream: 1, health: -1 }, '목표가 생기니 하루가 빨리 갔어요.', 'college'),
      pass('work', '바로 일하기로 하기', { independence: 1 }, '일하며 내 길을 찾기로 했어요.'),
    ], { near: 18 }) }),
    step('young', { college: scene('scene-school', '대학 생활', '수업이 어렵고 과제가 많아요.', [
      gate('support', '학생지원센터의 학습 지원 받기', 'education', 4, '학교에 학습 지원 센터가 없어요', { dream: 1, independence: 1 }, '필요한 지원을 받으며 수업을 따라갔어요.', { path: 'supported' }),
      go('group', '스터디 모임 만들기', { relation: 1, health: -1 }, '함께 밤새 공부했어요.', 'research'),
      marked(go('job', '졸업하고 바로 취업하기', { independence: 1 }, '배운 것을 일터에서 써 보기로 했어요.', 'career'), 'job'),
    ], { near: 21 }) }),
    step('middle', {
      supported: scene('scene-school', '지원이 열어 준 길', '학습 지원 덕분에 끝까지 공부했어요. 학생지원센터에서 함께 일하자고 해요.', [
        end('center', '학생지원센터에서 일하기', { relation: 1 }, '지원이 필요한 학생들의 길잡이가 됐어요.', '배움의 문을 다음 사람에게 열어 줬어요'),
        end('research', '연구를 이어 가기', { dream: 1 }, '지원을 받으며 쌓은 실력으로 연구자가 됐어요.', '연구자가 됐어요'),
      ]),
      research: scene('scene-office', '연구의 길', '교수님이 연구를 계속해 보자고 해요.', [
        end('phd', '연구자가 되기', { dream: 1 }, '내 이름이 들어간 논문이 나왔어요.', '연구자가 됐어요'),
        end('teach', '가르치는 일 하기', { relation: 1 }, '후배들에게 배운 것을 나눠요.', '배운 것을 가르치는 사람이 됐어요'),
      ]),
      career: scene('scene-office', '전문가', '회사에서 그 분야 전문가로 인정받았어요.', [
        end('expert', '전문가로 일하기', { dream: 1 }, '어려운 문제가 생기면 다들 나를 찾아요.', '그 분야의 전문가가 됐어요'),
        end('mentor', '후배 이끌기', { relation: 1 }, '후배들의 길잡이가 됐어요.', '후배들의 길잡이가 됐어요'),
      ]),
    }),
  ]),

  arc('volunteer', '봉사 동아리', [
    step('teen', { start: scene('scene-street', '봉사 동아리', '동네 문제를 함께 해결하는 봉사 동아리가 있대요.', [
      go('join', '동아리 들기', { relation: 2, dream: -1 }, '첫 활동으로 동네 지도를 만들었어요. 주말 내내 활동하느라 하려던 일은 뒷전이 됐어요.', 'help'),
      pass('later', '나중에 해 보기', { independence: 1 }, '지금은 내 일에 집중하기로 했어요.'),
    ]) }),
    step('young', { help: scene('scene-street', '불편한 길', '동네 지도를 만들다 보니 계단만 있는 입구가 많았어요.', [
      go('report', '구청에 개선 요청하기', { relation: 2, health: -1 }, '주민 서명을 모아 요청서를 냈어요. 서명을 받으러 다니느라 녹초가 됐어요.', 'activist'),
      go('job', '직장 다니며 가끔 봉사하기', { independence: 1 }, '한 달에 한 번 봉사를 이어 가요.', 'weekend'),
    ]) }),
    step('middle', {
      activist: scene('scene-office', '단체를 만들자', '함께하던 사람들이 정식 단체를 만들자고 해요.', [
        go('found', '단체 만들기', { dream: 2, health: -1 }, '작은 사무실에 간판을 달았어요. 첫해엔 쉬는 날이 거의 없었어요.', 'elder'),
        go('help', '돕는 사람으로 남기', { relation: 1 }, '뒤에서 든든하게 도왔어요.', 'elder'),
      ]),
      weekend: scene('scene-park', '주말 봉사', '주말 봉사 모임이 십 년째예요.', [
        go('lead', '모임 이끌기', { relation: 1, health: -1 }, '새 회원들을 맞이했어요.', 'elder'),
        go('keep', '꾸준히 참여하기', { health: 1 }, '내 속도로 오래 함께했어요.', 'elder'),
      ]),
    }),
    step('old', { elder: scene('scene-street', '바뀐 동네', '처음 지도를 만들던 동네에 경사로가 생겼어요.', [
      end('speak', '젊은 활동가들에게 이야기하기', { relation: 1 }, '우리가 바꾼 길 이야기를 들려줬어요.', '함께 동네를 바꿨어요', ['advocate']),
      end('walkway', '새 길에서 사진 찍기', { relation: 1 }, '동료들과 새 경사로 앞에서 사진을 찍었어요.', '바뀐 동네를 눈앞에 두었어요'),
    ]) }),
  ]),

  arc('love', '사랑', [
    step('young', { start: scene('scene-cafe', '마음이 가는 사람', '모임에서 자꾸 눈길이 가는 사람이 생겼어요.', [
      go('ask', '먼저 차 한잔 하자고 하기', { relation: 2, dream: -1 }, '두 시간이 십 분처럼 지나갔어요. 그날 하려던 일은 하나도 못 했어요.', 'date'),
      pass('wait', '천천히 지켜보기', { independence: 1 }, '마음은 잠시 아껴 두기로 했어요.'),
    ]) }),
    step('middle', { date: scene('scene-home', '함께하는 삶', '오래 만난 사람과 앞으로를 이야기해요.', [
      marked(go('marry', '함께 살기로 하기', { relation: 2, dream: -1 }, '작은 결혼식을 올렸어요. 둘의 생활을 꾸리느라 혼자 하던 일은 잠시 줄었어요.', 'together'), 'together'),
      go('own', '각자의 삶을 지키며 만나기', { independence: 1 }, '따로 또 같이 사는 방식을 골랐어요.', 'apart'),
    ]) }),
    step('old', {
      together: scene('scene-park', '오래된 우리', '함께한 지 수십 년이 지났어요.', [
        end('trip', '둘만의 여행 떠나기', { relation: 1 }, '처음 만났던 곳을 다시 찾았어요.', '오래 함께해 온 사람이 곁에 있어요'),
        end('home', '집에서 함께 차 마시기', { health: 1 }, '창가에서 나란히 차를 마셔요.', '같은 창가에서 함께 나이 들었어요'),
      ]),
      apart: scene('scene-cafe', '따로 또 같이', '여전히 일주일에 한 번 만나요.', [
        end('keep', '이대로 지내기', { relation: 1 }, '서로의 삶을 응원하며 지내요.', '서로의 삶을 지키며 사랑했어요'),
        end('closer', '가까이 이사하기', { relation: 1 }, '서로의 집이 가까운 곳으로 이사했어요. 저녁마다 차를 마셔요.', '나이 들어 더 가까워졌어요'),
      ]),
    }),
  ]),

  arc('firstjob', '첫 직장', [
    step('young', { start: scene('scene-office', '첫 출근', '드디어 첫 직장에 출근해요.', [
      go('eager', '열심히 배우기', { dream: 1, health: -1 }, '모르는 건 메모하며 하나씩 익혔어요.', 'work'),
      gate('support', '업무 지원을 받으며 일하기', 'work', 4, '회사에 업무 지원 제도가 없어요', { independence: 1 }, '필요한 지원을 받으며 실력을 마음껏 냈어요.', { path: 'supported' }),
      pass('elsewhere', '다른 길을 찾아보기', { independence: 1 }, '이 회사는 나와 맞지 않는 것 같아 다른 길을 찾았어요.'),
    ], { near: 25, marks: ['job'], unless: ['job'] }) }),
    step('middle', {
      supported: scene('scene-office', '지원과 함께 자란 일', '업무 지원을 받으며 실력을 쌓았어요. 회사가 지원 제도를 넓히는 일을 맡아 달래요.', [
        go('policy', '제도 넓히는 일 맡기', { relation: 1, health: -1 }, '다른 동료들도 필요한 지원을 받게 됐어요.', 'leader'),
        go('startup', '경험을 살려 창업하기', { dream: 1, relation: -1 }, '누구나 함께 일하는 회사를 차렸어요.', 'founder'),
      ]),
      work: scene('scene-office', '갈림길', '승진 제안과 창업 아이디어가 동시에 왔어요.', [
      marked(go('promote', '승진해서 팀 이끌기', { independence: 1 }, '팀장이 됐어요.', 'leader'), 'lead'),
      go('startup', '회사를 나와 창업하기', { dream: 2, health: -1, relation: -1 }, '작은 사무실에서 새 일을 시작했어요.', 'founder'),
    ]),
    }),
    step('old', {
      leader: scene('scene-office', '은퇴하는 날', '오랜 회사를 떠나는 날이에요.', [
        end('speech', '송별회에서 인사하기', { relation: 1 }, '함께 일한 사람들의 박수를 받았어요.', '오래 일한 자리를 잘 마쳤어요'),
        end('advise', '후배들에게 노트 남기기', { relation: 1 }, '배운 것들을 노트에 담아 남겼어요.', '배운 것을 다음 사람에게 남겼어요'),
      ], { near: 65 }),
      founder: scene('scene-office', '회사의 열 번째 생일', '창업한 회사가 열 살이 됐어요.', [
        end('hire', '누구나 일할 수 있는 회사로 만들기', { relation: 1 }, '다양한 사람들이 함께 일하는 회사가 됐어요.', '모두가 일할 수 있는 회사를 만들었어요', ['advocate']),
        end('handover', '다음 대표에게 넘기기', { health: 1 }, '믿는 동료에게 회사를 맡겼어요.', '만든 회사를 다음 사람에게 넘겼어요'),
      ]),
    }),
  ]),

  arc('independent', '독립', [
    step('young', { start: scene('scene-home', '독립', '혼자 살 집을 구하고 있어요.', [
      marked(go('move', '혼자 살아 보기', { independence: 1, health: -1 }, '작은 원룸이 내 첫 집이 됐어요.', 'alone'), 'alone'),
      marked(gate('service', '생활 지원 서비스를 이용하며 혼자 살기', 'care', 4, '동네에 생활 지원 서비스가 부족해요', { independence: 1 }, '필요한 도움을 골라 쓰며 내 집에서 살기 시작했어요.', { path: 'supported' }), 'alone'),
      pass('stay', '조금 더 가족과 살기', { relation: 1 }, '독립은 조금 미루기로 했어요.'),
    ], { unless: ['alone', 'together'] }) }),
    step('middle', {
      supported: scene('scene-home', '내가 고른 도움', '생활 지원을 받으며 사는 삶이 익숙해졌어요. 동네 모임에서 경험을 나눠 달래요.', [
        go('share', '경험 나누기', { relation: 2, dream: -1 }, '혼자 살기를 준비하는 이웃들이 용기를 얻었어요. 모임을 이끄느라 내 계획은 조금 뒤로 밀렸어요.', 'neighbor'),
        go('own', '내 생활에 집중하기', { independence: 1 }, '필요한 도움을 골라 쓰며 내 생활을 꾸렸어요.', 'quiet'),
      ]),
      alone: scene('scene-street', '동네 사람들', '이 동네에서 산 지 오래됐어요. 이웃들이 반상회에 나와 달래요.', [
      go('join', '반상회 나가기', { relation: 1, health: -1 }, '이웃들 얼굴을 하나씩 익혔어요.', 'neighbor'),
      go('quiet', '조용히 지내기', { independence: 1 }, '나만의 리듬으로 지냈어요.', 'quiet'),
    ]),
    }),
    step('old', {
      neighbor: scene('scene-park', '마을 어른', '동네 아이들이 나를 "할머니·할아버지 선생님"이라고 불러요.', [
        end('help', '동네 일 거들기', { relation: 1 }, '골목 축제를 함께 준비했어요.', '동네의 어른이 됐어요'),
        end('rest', '조용히 지켜보기', { health: 1 }, '창가에서 동네를 지켜보며 웃어요.', '정든 동네에서 나이 들었어요'),
      ]),
      quiet: scene('scene-home', '나의 집', '오래 산 집에 내 손때가 가득해요.', [
        end('stay', '이 집에서 계속 살기', { independence: 1 }, '내 방식대로 사는 하루가 좋아요.', '내 집에서 내 방식대로 살았어요'),
        marked(end('share', '젊은 세입자와 함께 살기', { relation: 1 }, '빈방을 내주고 저녁을 함께 먹어요.', '집을 나누며 함께 살았어요'), 'together'),
      ]),
    }),
  ]),

  arc('travel', '여행', [
    step('young', { start: scene('scene-street', '첫 여행', '처음으로 혼자 멀리 떠나 볼 기회가 생겼어요.', [
      go('go', '떠나기', { dream: 1, health: -1 }, '낯선 도시에서 오래 기억할 하루를 보냈어요.', 'trip'),
      gate('access', '누구나 이용하는 교통으로 여행하기', 'mobility', 4, '여행지 교통이 모두에게 열려 있지 않아요', { dream: 1 }, '저상버스와 안내가 잘된 길로 편하게 다녀왔어요.', { path: 'trip' }),
      pass('home', '집 근처에서 쉬기', { health: 1 }, '가까운 공원에서 쉬었어요.'),
    ]) }),
    step('middle', { trip: scene('scene-office', '해외 일 제안', '여행에서 만난 사람이 해외에서 함께 일하자고 해요.', [
      go('abroad', '해외로 가기', { dream: 2, relation: -1, health: -1 }, '새 나라에서 새 일을 시작했어요.', 'abroad'),
      go('club', '동네 여행 모임 만들기', { relation: 1 }, '한 달에 한 번 가까운 곳을 함께 다녀요.', 'club'),
    ]) }),
    step('old', {
      abroad: scene('scene-home', '돌아온 고향', '오랜 해외 생활을 마치고 돌아왔어요.', [
        end('write', '여행기 쓰기', { dream: 1 }, '다닌 나라들 이야기를 책으로 묶었어요.', '세상을 돌아보고 돌아왔어요'),
        end('host', '여행자에게 방 내주기', { relation: 1 }, '세계 각지 손님들을 맞이해요.', '세상이 우리 집으로 찾아와요'),
      ]),
      club: scene('scene-park', '여행 모임 스무 해', '동네 여행 모임이 스무 해가 됐어요.', [
        end('celebrate', '기념 여행 가기', { relation: 1 }, '첫 여행지를 다 함께 다시 찾았어요.', '여행 친구들과 오래 함께했어요'),
        end('album', '사진첩 만들기', { relation: 1 }, '스무 해의 사진을 한 권에 담았어요.', '함께 다닌 길이 사진으로 남았어요'),
      ]),
    }),
  ]),

  arc('garden', '텃밭', [
    step('young', { start: scene('scene-park', '작은 텃밭', '주말농장 분양 공고를 봤어요.', [
      go('grow', '텃밭 가꾸기', { health: 1, relation: -1 }, '처음 딴 상추가 정말 맛있었어요.', 'garden'),
      pass('pot', '화분 하나로 시작하기', { health: 1 }, '창가 화분에서 방울토마토가 자라요.'),
    ]) }),
    step('middle', { garden: scene('scene-park', '도시 농부', '텃밭 이웃들이 마을 정원을 함께 만들자고 해요.', [
      go('village', '마을 정원 만들기', { relation: 2, health: -1 }, '빈터가 꽃밭이 됐어요. 정원을 가꾸느라 며칠 몸살이 났어요.', 'village'),
      go('mine', '내 텃밭 지키기', { independence: 1 }, '나만의 작은 밭을 정성껏 가꿨어요.', 'mine'),
    ]) }),
    step('old', {
      village: scene('scene-park', '모두의 정원', '마을 정원에 높이를 맞춘 화단을 만들자는 이야기가 나왔어요.', [
        end('raised', '누구나 가꾸는 높은 화단 만들기', { relation: 1 }, '앉아서도, 휠체어로도 가꿀 수 있는 화단이 생겼어요.', '누구나 가꾸는 정원을 만들었어요', ['advocate']),
        end('teach', '아이들에게 씨앗 심기 가르치기', { relation: 1 }, '아이들이 첫 싹을 보고 환호했어요.', '정원이 다음 세대로 이어졌어요'),
      ]),
      mine: scene('scene-home', '오래된 텃밭', '수십 년 가꾼 텃밭에서 올해도 수확했어요.', [
        end('share', '수확물 나누기', { relation: 1 }, '이웃들에게 채소를 한 바구니씩 나눴어요.', '텃밭의 기쁨을 나눴어요'),
        end('rest', '조금씩 줄여 가기', { health: 1 }, '밭을 반으로 줄이고 여유를 찾았어요.', '내 속도로 텃밭을 가꿨어요'),
      ]),
    }),
  ]),

  arc('caregiving', '부모님 돌봄', [
    step('middle', { start: scene('scene-hospital', '부모님이 편찮으세요', '부모님이 편찮으셔서 돌봄이 필요해요.', [
      go('family', '가족이 돌아가며 돌보기', { relation: 1, health: -1 }, '형제들과 요일을 나눠 돌봤어요.', 'care'),
      gate('service', '돌봄 서비스와 함께 돌보기', 'care', 4, '돌봄 서비스 대기가 길어 차례가 오지 않아요', { relation: 1, health: 1 }, '전문 돌봄과 가족의 시간이 함께했어요.', { path: 'shared' }),
      pass('visit', '자주 찾아뵙기', { relation: 1 }, '주말마다 찾아가 식사를 함께했어요.'),
    ]) }),
    step('old', {
      shared: scene('scene-home', '함께 나눈 돌봄', '돌봄 서비스 덕분에 부모님 곁을 지키면서 내 삶도 이어 갔어요.', [
        end('both', '돌봄을 나눈 이야기 남기기', { relation: 1 }, '돌봄을 나누는 방법을 글로 남겼어요.', '돌봄을 나누며 부모님 곁을 지켰어요'),
        end('guide', '서비스 이용법 알려 주기', { relation: 1, health: -1 }, '같은 길을 가는 가족들에게 이용법을 알려 줘요.', '돌봄의 길을 다음 가족에게 열어 줬어요'),
      ]),
      care: scene('scene-home', '돌봄이 남긴 것', '부모님과 함께한 시간을 돌아봐요.', [
      end('thanks', '고마움을 기록하기', { relation: 1 }, '부모님과 나눈 이야기를 글로 남겼어요.', '부모님 곁을 지켰어요'),
      end('help', '돌봄 가족 모임 돕기', { relation: 1 }, '같은 길을 가는 가족들에게 경험을 나눠요.', '돌봄의 경험을 나눴어요'),
    ]),
    }),
  ]),

  arc('latestudy', '늦깎이 공부', [
    step('middle', { start: scene('scene-school', '늦깎이 학생', '예전에 못다 한 공부를 다시 해 보고 싶어요.', [
      go('night', '야간 강의 듣기', { dream: 1, health: -1 }, '퇴근 후 강의실로 향했어요.', 'study'),
      gate('online', '원격 강의로 공부하기', 'info', 4, '원격 강의에 자막과 쉬운 자료가 없어요', { dream: 1, independence: 1 }, '내 속도로 원격 강의를 들었어요.', { path: 'online' }),
      pass('book', '책으로 혼자 공부하기', { independence: 1 }, '도서관 책으로 조금씩 공부했어요.'),
    ]) }),
    step('old', {
      online: scene('scene-home', '집에서 받은 학위', '원격 강의로 집에서 공부를 마쳤어요.', [
        end('make', '누구나 듣는 강의 만들기', { relation: 1, health: -1 }, '자막과 쉬운 자료를 갖춘 강의를 직접 만들었어요.', '배움을 누구에게나 열었어요'),
        end('enjoy', '다음 공부 고르기', { health: 1 }, '다음엔 무엇을 배울지 설레요.', '평생 배우는 사람이 됐어요'),
      ]),
      study: scene('scene-school', '졸업식', '드디어 학위를 받는 날이에요.', [
      end('lecture', '배운 것을 강의하기', { dream: 2, health: -1 }, '평생교육원에서 강의를 맡았어요. 준비하느라 밤이 짧았어요.', '늦게 배운 것을 가르치게 됐어요'),
      end('enjoy', '배움 자체를 즐기기', { health: 1 }, '다음엔 무엇을 배울지 설레요.', '평생 배우는 사람이 됐어요'),
    ]),
    }),
  ]),

  arc('shop', '가게', [
    step('middle', { start: scene('scene-cafe', '동네 가게', '오래 꿈꾸던 작은 가게를 열 기회가 생겼어요.', [
      marked(go('open', '가게 열기', { dream: 1, health: -1 }, '간판을 다는 날 손이 떨렸어요.', 'shop'), 'shop'),
      pass('wait', '조금 더 준비하기', { independence: 1 }, '서두르지 않기로 했어요.'),
    ], { unless: ['shop'] }) }),
    step('old', { shop: scene('scene-cafe', '동네 지킴이', '가게가 동네 사랑방이 됐어요.', [
      end('keep', '가게 계속 지키기', { relation: 1 }, '단골들이 오늘도 들러요.', '동네 가게를 지켰어요'),
      end('ramp', '입구에 경사로 놓기', { relation: 1 }, '이제 누구나 편하게 들어와요.', '누구나 들어오는 가게를 만들었어요', ['advocate']),
    ]) }),
  ]),

  arc('dreamagain', '다시 만난 꿈', [
    step('middle', { start: scene('scene-home', '어릴 적 꿈', '오래된 일기장에서 어릴 적 꿈을 발견했어요.', [
      go('try', '다시 도전하기', { dream: 1, health: -1 }, '주말마다 조금씩 준비했어요.', 'dream'),
      pass('smile', '웃으며 덮어 두기', { health: 1 }, '그때의 나에게 미소를 보냈어요.'),
    ]) }),
    step('old', { dream: scene('scene-park', '꿈의 무대', '오래 준비한 꿈을 펼칠 날이 왔어요.', [
      end('do', '해내기', { dream: 2, health: -1 }, '어릴 적 내가 바라던 모습이 됐어요. 그날까지 몸을 아끼지 않았어요.', '어릴 적 꿈을 이뤘어요'),
      end('share', '꿈을 나누기', { relation: 1 }, '나처럼 꿈을 다시 꺼낸 사람들과 모임을 만들었어요.', '꿈을 다시 꺼내는 사람들과 함께했어요'),
    ]) }),
  ]),
];
