// Story arcs that start in childhood or school. Every scene fits every protagonist (some have a disability from birth).
import { arc, step, scene, go, end, pass, gate } from './arc-kit.js';

export const EARLY_ARCS = [
  arc('dog', '강아지', [
    step('child', { start: scene('scene-home', '강아지가 왔어요', '집에 작은 강아지가 왔어요. 이름을 지어 줘야 해요.', [
      go('name', '이름 짓고 밥 챙기기 맡기', { relation: 1, independence: 1 }, '"콩이"라고 이름 지었어요. 아침마다 밥을 챙겨요.', 'care'),
      go('play', '같이 노는 담당 하기', { relation: 1 }, '콩이와 마당에서 뒹굴며 놀았어요.', 'play'),
      pass('parents', '부모님께 맡기기', { health: 1 }, '콩이는 부모님이 돌보기로 했어요.'),
    ]) }),
    step('school', {
      care: scene('scene-home', '말을 안 듣는 콩이', '콩이가 말을 잘 안 들어요. 동네에 반려견 교실이 있대요.', [
        go('class', '반려견 교실 다니기', { dream: 1, health: -1 }, '콩이가 "기다려"를 배웠어요. 둘 다 칭찬받았어요.', 'trained'),
        go('home', '집에서 천천히 가르치기', { relation: 1 }, '느려도 콩이만의 속도로 배웠어요.', 'gentle'),
      ]),
      play: scene('scene-park', '콩이와 동네 친구들', '콩이 덕분에 동네 아이들과 친해졌어요.', [
        go('friends', '다 같이 공원에 가기', { relation: 1 }, '콩이를 따라 아이들이 모였어요.', 'gentle'),
        go('trick', '콩이에게 재주 가르치기', { dream: 1, relation: -1 }, '친구들과 놀 시간은 줄었지만 콩이가 손을 내밀었어요.', 'trained'),
      ]),
    }),
    step('teen', {
      trained: scene('scene-hospital', '콩이의 봉사', '훈련을 잘 받은 콩이에게 요양원 방문 봉사 제안이 왔어요.', [
        go('visit', '함께 방문 봉사 하기', { relation: 1, dream: 1, health: -1 }, '어르신들이 콩이를 기다리게 됐어요.', 'old'),
        go('rest', '집에서 쉬게 하기', { health: 1 }, '콩이도 나도 푹 쉬었어요.', 'old'),
      ]),
      gentle: scene('scene-home', '나이 든 콩이', '콩이가 예전보다 많이 자요. 수의사 선생님이 이제 나이가 들었대요.', [
        go('stay', '콩이 곁을 더 지키기', { relation: 1, dream: -1 }, '공부 시간을 조금 줄이고 콩이 곁에 있었어요.', 'old'),
        go('share', '가족과 돌봄 순서 정하기', { independence: 1 }, '가족 모두가 번갈아 콩이를 돌봤어요.', 'old'),
      ]),
    }),
    step('young', { old: scene('scene-park', '콩이와의 작별', '열다섯 살 콩이가 무지개다리를 건넜어요.', [
      end('album', '사진첩 만들기', { relation: 1 }, '콩이와의 날들을 사진첩에 담았어요.', '콩이와 함께 자랐어요'),
      end('shelter', '보호소에서 봉사하기', { relation: 1, dream: 1, health: -1 }, '다른 강아지들에게 콩이에게 받은 사랑을 나눠요.', '콩이가 남긴 사랑을 나눴어요'),
    ]) }),
  ]),

  arc('drawing', '그림', [
    step('child', { start: scene('scene-school', '그림 그리기 대회', '동네 그림 그리기 대회가 열려요.', [
      go('enter', '대회에 나가기', { dream: 1 }, '큰 종이에 우리 가족을 그렸어요.', 'draw'),
      go('home', '집에서 마음껏 그리기', { independence: 1 }, '방 벽 한쪽이 내 그림으로 가득해졌어요.', 'draw'),
      pass('play', '친구랑 놀기', { relation: 1 }, '그림 대신 친구와 하루를 보냈어요.'),
    ]) }),
    step('school', { draw: scene('scene-school', '미술 시간', '선생님이 내 그림을 칭찬하며 미술 학원 이야기를 꺼냈어요.', [
      go('academy', '미술 학원 다니기', { dream: 1, relation: -1 }, '친구들과 놀 시간은 줄었지만 실력이 늘었어요.', 'serious'),
      go('club', '미술 동아리 들기', { relation: 1 }, '친구들과 함께 큰 그림을 그렸어요.', 'fun'),
      gate('tools', '맞춤 미술 도구 지원받기', 'education', 4, '학교에 학생마다 맞는 미술 도구를 지원하는 제도가 없어요', { independence: 1, dream: 1 }, '내게 맞는 도구로 마음껏 그렸어요.', { path: 'serious' }),
    ]) }),
    step('teen', {
      serious: scene('scene-school', '미술 입시', '미술 대학에 가고 싶어요. 준비할 게 많아요.', [
        go('prepare', '입시 준비하기', { dream: 1, health: -1 }, '밤늦게까지 그렸어요.', 'pro'),
        go('own', '내 방식대로 그리기', { independence: 1 }, '입시 대신 나만의 그림책을 만들기 시작했어요.', 'hobby'),
      ]),
      fun: scene('scene-street', '벽화 동아리', '동아리에서 동네 담벼락에 벽화를 그리자고 해요.', [
        go('mural', '벽화 그리기', { relation: 1, dream: 1, health: -1 }, '담벼락이 밝아졌어요. 동네 사람들이 고맙대요.', 'hobby'),
        go('show', '작은 전시회 열기', { dream: 1, relation: -1 }, '준비하느라 친구들과 다퉜지만 전시는 멋졌어요.', 'pro'),
      ]),
    }),
    step('young', {
      pro: scene('scene-office', '그림으로 일하기', '일러스트 일을 해 보자는 연락이 왔어요.', [
        end('freelance', '프리랜서로 일하기', { dream: 1, independence: 1, health: -1 }, '내 그림이 책 표지에 실렸어요.', '그림으로 일하는 사람이 됐어요'),
        end('steady', '회사 다니며 주말에 그리기', { health: 1 }, '주말마다 그림을 그려요.', '그림은 평생 친구가 됐어요'),
      ]),
      hobby: scene('scene-cafe', '그림 모임', '그림 그리는 사람들 모임에 초대받았어요.', [
        end('join', '모임에 나가기', { relation: 1 }, '매주 모여 그리며 친구가 늘었어요.', '그림으로 사람들을 만났어요'),
        end('alone', '혼자 그리기', { independence: 1 }, '조용히 나만의 그림을 쌓아 갔어요.', '그림은 나만의 쉼터가 됐어요'),
      ]),
    }),
  ]),

  arc('neighbor', '옆집 친구', [
    step('child', { start: scene('scene-yard', '옆집 아이', '옆집에 같은 또래 아이가 이사 왔어요.', [
      go('hello', '먼저 인사하기', { relation: 1 }, '"우리 같이 놀래?" 그날부터 매일 만났어요.', 'friend'),
      pass('shy', '다음에 인사하기', { independence: 1 }, '오늘은 멀찍이서 손만 흔들었어요.'),
    ]) }),
    step('teen', { friend: scene('scene-school', '다른 학교', '중학교가 갈라졌어요. 옆집 친구와 만날 시간이 줄었어요.', [
      go('keep', '주말마다 만나기', { relation: 1, dream: -1 }, '공부 시간을 쪼개 주말마다 만났어요.', 'close'),
      go('drift', '각자 생활에 집중하기', { independence: 1, relation: -1 }, '연락이 조금씩 뜸해졌어요.', 'apart'),
    ]) }),
    step('young', {
      close: scene('scene-home', '친구의 이사', '옆집 친구가 멀리 이사 간대요. 짐 싸는 걸 도와 달래요.', [
        go('help', '이사 돕기', { relation: 1, health: -1 }, '짐을 나르며 어릴 적 이야기를 했어요.', 'close'),
        go('gift', '선물로 마음 전하기', { independence: 1 }, '새집에 둘 화분을 선물했어요.', 'close'),
      ]),
      apart: scene('scene-cafe', '뜻밖의 연락', '오랫동안 연락이 없던 옆집 친구에게서 메시지가 왔어요.', [
        go('reply', '반갑게 답하기', { relation: 1 }, '밤새 이야기를 나눴어요.', 'close'),
        go('later', '나중에 답하기', { independence: 1 }, '바빠서 답을 미뤘어요.', 'apart'),
      ]),
    }),
    step('old', {
      close: scene('scene-park', '평생 친구', '어릴 적 옆집 친구와 나란히 나이 들어 가요.', [
        end('tea', '매주 차 마시기', { relation: 1 }, '오래된 이야기에 또 웃어요.', '평생 친구가 곁에 있었어요'),
        end('trip', '둘이 여행 가기', { relation: 1, dream: 1, health: -1 }, '어릴 적 약속했던 바다에 갔어요.', '어릴 적 약속을 지켰어요'),
      ]),
      apart: scene('scene-cafe', '다시 만난 친구', '동창 모임에서 옆집 친구를 다시 만났어요.', [
        end('again', '연락을 이어 가기', { relation: 1 }, '그동안의 시간을 이야기로 채웠어요.', '멀어졌던 친구를 다시 만났어요'),
        end('memory', '추억으로 남기기', { independence: 1 }, '반가운 인사로 충분했어요.', '어린 날의 친구로 남았어요'),
      ]),
    }),
  ]),

  arc('sport', '운동', [
    step('school', { start: scene('scene-yard', '운동 동아리', '학교에 새 운동 동아리가 생겼어요.', [
      go('join', '동아리 들기', { health: 1, relation: 1 }, '땀 흘리며 친구들과 웃었어요.', 'play'),
      gate('together', '누구나 함께하는 통합 체육 수업 듣기', 'education', 4, '학교에 모두가 함께하는 체육 수업이 아직 없어요', { health: 1, independence: 1 }, '내 몸에 맞는 방법으로 운동을 시작했어요.', { path: 'play' }),
      pass('cheer', '응원하기', { relation: 1 }, '친구들을 응원하며 즐거웠어요.'),
    ]) }),
    step('teen', { play: scene('scene-yard', '대회 제안', '코치 선생님이 대회에 나가 보자고 해요.', [
      go('team', '선수반 들어가기', { dream: 1, health: -1 }, '매일 훈련했어요.', 'athlete'),
      go('fun', '즐기면서 하기', { relation: 1 }, '승패보다 함께하는 게 좋았어요.', 'fun'),
    ]) }),
    step('young', {
      athlete: scene('scene-park', '큰 무대', '전국 대회 출전권을 땄어요.', [
        end('compete', '대회에 나가기', { dream: 2, health: -1 }, '최선을 다했어요. 기록이 남았어요.', '운동선수로 땀 흘린 청춘이에요'),
        end('coach', '후배 가르치기', { relation: 1, independence: 1, health: -1 }, '후배들의 코치가 됐어요.', '운동을 가르치는 사람이 됐어요'),
      ]),
      fun: scene('scene-park', '운동 친구들', '졸업하고도 운동 친구들이 모이자고 해요.', [
        end('club', '동호회 만들기', { relation: 1, health: 1, dream: -1 }, '주말마다 모여 운동해요.', '운동 친구들과 오래 함께했어요'),
        end('solo', '혼자 꾸준히 하기', { health: 1, independence: 1, relation: -1 }, '나만의 운동 습관을 지켰어요.', '몸을 돌보는 습관이 남았어요'),
      ]),
    }),
  ]),

  arc('writing', '책과 글쓰기', [
    step('school', { start: scene('scene-school', '이야기 공책', '국어 시간에 쓴 짧은 글을 선생님이 칭찬했어요.', [
      go('write', '이야기 더 써 보기', { dream: 1 }, '공책에 첫 이야기를 완성했어요.', 'write'),
      go('club', '독서 모임 들기', { relation: 1 }, '책 이야기를 나눌 친구가 생겼어요.', 'read'),
      pass('next', '다음 숙제 하기', { independence: 1 }, '칭찬은 마음속에 잘 넣어 두었어요.'),
    ]) }),
    step('teen', {
      write: scene('scene-school', '문예부', '문예부에서 함께 글 쓸 사람을 찾아요.', [
        go('join', '문예부 들기', { relation: 1, dream: 1, health: -1 }, '마감에 쫓기며 문집을 만들었어요.', 'writer'),
        go('blog', '혼자 블로그에 쓰기', { independence: 1 }, '구독자가 조금씩 늘었어요.', 'writer'),
      ]),
      read: scene('scene-school', '독서 토론', '독서 모임이 토론 대회에 나가재요.', [
        go('debate', '토론 대회 나가기', { dream: 1, health: -1 }, '떨렸지만 끝까지 내 생각을 전했어요.', 'reader'),
        go('cozy', '편하게 읽고 이야기하기', { relation: 1 }, '느긋한 독서 모임이 좋았어요.', 'reader'),
      ]),
    }),
    step('young', {
      writer: scene('scene-office', '공모전', '청년 문학 공모전 공고를 봤어요.', [
        go('submit', '원고 보내기', { dream: 1, health: -1 }, '몇 달을 고쳐 쓴 원고를 보냈어요.', 'author'),
        go('work', '직장 다니며 틈틈이 쓰기', { independence: 1 }, '퇴근 후 한 줄씩 썼어요.', 'author'),
      ]),
      reader: scene('scene-cafe', '동네 책방', '단골 책방 주인이 독서 모임을 맡아 달래요.', [
        go('host', '모임 맡기', { relation: 1, health: -1 }, '매달 사람들이 모였어요.', 'reader'),
        gate('formats', '누구나 읽는 책 모임 만들기', 'info', 4, '점자·음성·쉬운 글로 된 책을 구하기 어려워요', { relation: 1, dream: 1 }, '여러 형식의 책으로 누구나 함께 읽는 모임이 됐어요.', { path: 'reader' }),
      ]),
    }),
    step('middle', {
      author: scene('scene-office', '내 이름의 책', '출판사에서 책을 내자는 연락이 왔어요.', [
        end('publish', '책 내기', { dream: 2, health: -1 }, '서점에 내 이름이 적힌 책이 놓였어요.', '작가가 됐어요'),
        end('share', '글을 연재하며 나누기', { relation: 1 }, '온라인에 연재하며 독자들과 대화했어요.', '글로 사람들과 이어졌어요'),
      ]),
      reader: scene('scene-cafe', '책방의 위기', '단골 책방이 문을 닫을 위기래요.', [
        end('save', '책방 살리기 모임 만들기', { relation: 1, dream: 1, health: -1 }, '이웃들과 힘을 모아 책방을 지켰어요.', '동네 책방을 지켰어요', ['advocate']),
        end('last', '마지막 날 함께하기', { relation: 1 }, '마지막 모임에서 다 같이 책을 읽었어요.', '책 모임의 추억이 남았어요'),
      ]),
    }),
  ]),

  arc('coding', '코딩', [
    step('school', { start: scene('scene-school', '코딩 수업', '컴퓨터 시간에 처음으로 코딩을 해 봤어요.', [
      go('more', '더 배워 보기', { dream: 1 }, '처음 만든 게임이 움직였어요.', 'code'),
      pass('other', '다른 것에 관심 두기', { relation: 1 }, '코딩보다 친구들과의 시간이 좋았어요.'),
    ]) }),
    step('teen', { code: scene('scene-school', '앱 대회', '청소년 앱 대회가 열려요.', [
      go('team', '팀 꾸려 나가기', { relation: 1, dream: 1, health: -1 }, '밤새 버그를 잡았어요.', 'dev'),
      go('quit', '공부에 집중하기', { independence: 1, dream: -1 }, '코딩은 잠시 쉬기로 했어요.', 'paused'),
    ]) }),
    step('young', {
      dev: scene('scene-office', '첫 개발 일', '스타트업에서 개발자를 찾아요.', [
        go('join', '입사하기', { dream: 1, independence: 1, health: -1 }, '첫 월급으로 노트북을 바꿨어요.', 'builder'),
        gate('flex', '유연 근무로 일하기', 'work', 4, '회사에 유연 근무 제도가 없어요', { independence: 1, health: 1 }, '내 리듬에 맞춰 일하며 실력을 마음껏 냈어요.', { path: 'builder' }),
      ]),
      paused: scene('scene-office', '다시 떠오른 코딩', '일하다 보니 반복 작업을 줄일 방법이 필요해요. 예전에 배운 코딩이 떠올라요.', [
        go('relearn', '다시 배우기', { dream: 1, health: -1 }, '퇴근 후 온라인 강의를 들었어요.', 'builder'),
        go('leave', '지금 일에 집중하기', { health: 1 }, '익숙한 방식으로 일했어요.', 'user'),
      ]),
    }),
    step('middle', {
      builder: scene('scene-office', '모두를 위한 앱', '누구나 쓸 수 있는 앱을 만들자는 제안이 왔어요.', [
        end('build', '접근성을 갖춘 앱 만들기', { dream: 1, relation: 1, health: -1 }, '화면 읽기와 큰 글씨를 지원하는 앱을 냈어요.', '모두가 쓰는 앱을 만들었어요', ['advocate']),
        end('lead', '팀을 이끌기', { independence: 1, relation: -1 }, '개발팀장이 됐어요. 책임이 무거웠어요.', '개발팀을 이끌었어요'),
      ]),
      user: scene('scene-school', '코딩 교실', '동네 아이들에게 코딩을 가르쳐 달래요.', [
        end('teach', '가르치기', { relation: 1 }, '아이들의 첫 게임을 함께 만들었어요.', '아이들에게 코딩을 가르쳤어요'),
        end('decline', '사양하기', { health: 1 }, '내 일과 쉼에 집중했어요.', '코딩은 추억으로 남았어요'),
      ]),
    }),
  ]),

  arc('newfriend', '전학 온 친구', [
    step('school', { start: scene('scene-school', '전학 온 친구', '우리 반에 전학 온 친구가 혼자 앉아 있어요.', [
      go('sit', '옆에 앉기', { relation: 1 }, '점심을 같이 먹었어요.', 'close'),
      pass('busy', '원래 친구들과 놀기', { health: 1 }, '원래 친구들과 운동장에서 놀았어요.'),
    ]) }),
    step('teen', { close: scene('scene-school', '오해', '친구가 내 이야기를 다른 사람에게 했다는 소문이 돌아요.', [
      go('ask', '직접 물어보기', { relation: 1 }, '오해였어요. 더 가까워졌어요.', 'best'),
      go('avoid', '거리 두기', { independence: 1, relation: -1 }, '한동안 말을 안 했어요.', 'apart'),
    ]) }),
    step('young', {
      best: scene('scene-cafe', '친구의 결혼식', '그 친구가 결혼식 축사를 부탁했어요.', [
        end('speech', '축사하기', { relation: 1, health: -1 }, '떨렸지만 진심을 전했어요.', '평생의 단짝을 얻었어요'),
        end('letter', '편지로 마음 전하기', { relation: 1 }, '긴 편지를 건넸어요.', '글로 우정을 전했어요'),
      ]),
      apart: scene('scene-street', '우연한 만남', '지하철역에서 그 친구와 마주쳤어요.', [
        end('talk', '먼저 말 걸기', { relation: 1 }, '그때 일을 웃으며 털어놓았어요.', '오해를 풀고 다시 친구가 됐어요'),
        end('nod', '인사만 하기', { independence: 1 }, '짧은 인사로 충분했어요.', '학창 시절의 친구로 남았어요'),
      ]),
    }),
  ]),
];
