// Turning points: the onset (one plain line), the person's own way of doing things, and one big event.
const onset = (id, type, key, stage, title, text, choices, extra = {}) => ({ id, stage, kind: 'onset', types: [type], onset: key, speaker: 'self', art: 'scene-hospital', title, text, choices, ...extra });
const c = (id, label, effects, result) => ({ id, label, effects, result });
const OUTCOMES_ADAPT = { success: { effects: { independence: 1, dream: 1 }, result: '나만의 방법이 생겼어요. 익숙해지니 할 수 있는 일이 늘었어요.' }, fail: { effects: {}, result: '' }, skip: { effects: {}, result: '' } };
const big = (id, type, special, domain, factId, art, title, text, success, fail) => ({
  id, stage: 'any', kind: 'big', types: [type], special, domain, factId, art, title, text,
  outcomes: { success: { effects: { independence: 1, dream: 1, health: 1 }, result: success }, fail: { effects: { independence: -1, dream: -1 }, result: fail }, skip: { effects: {}, result: '' } },
});

export const SPECIAL_EVENTS = [
  onset('onset-sight-disease', 'sight', 'disease', 'young', '시야가 좁아져요', '언제부턴가 계단 끝이 잘 보이지 않았어요. 병원에서 망막색소변성증이라는 이야기를 들었어요.', [
    c('family', '가족에게 이야기하기', { relation: 1 }, '가족이 같이 방법을 찾아보자고 했어요.'),
    c('peers', '같은 경험을 한 사람들 찾아보기', { dream: 1 }, '온라인 모임에서 먼저 겪은 사람들의 조언을 들었어요.'),
  ]),
  onset('onset-sight-accident', 'sight', 'accident', 'young', '사고 뒤의 눈', '사고로 시신경을 다쳤어요. 빛과 큰 형태 정도만 보여요.', [
    c('rehab', '시각 재활 프로그램 신청하기', { independence: 1 }, '흰지팡이 쓰는 법부터 차근차근 배우기로 했어요.'),
    c('family', '가족과 함께 정리하기', { relation: 1 }, '가족과 집 안 물건 자리를 새로 정했어요.'),
  ]),
  onset('onset-hearing-childhood-illness', 'hearing', 'childhood-illness', 'child', '세 살의 겨울', '높은 열이 난 뒤로 소리에 반응이 적어졌어요. 검사 결과 청력이 크게 떨어졌대요.', [
    c('sign', '가족 모두 수어를 배우기', { relation: 1, independence: 1 }, '식탁에서 손으로 나누는 대화가 시작됐어요.'),
    c('aid', '보청기를 맞추기', { health: 1 }, '작은 소리들이 조금씩 다시 들어왔어요.'),
  ]),
  onset('onset-mobility-accident', 'mobility', 'accident', 'young', '퇴근길', '퇴근길 교통사고로 척수를 다쳤어요. 이제 휠체어를 타요.', [
    c('rehab', '재활 운동 시작하기', { health: 1 }, '팔 힘을 기르며 휠체어 다루는 법을 익혔어요.'),
    c('choose', '나에게 맞는 휠체어 고르기', { independence: 1 }, '가볍고 잘 굴러가는 휠체어를 골랐어요.'),
  ], { marks: ['job'] }), // 퇴근길: the person was working
  onset('onset-mobility-disease', 'mobility', 'disease', 'middle', '다리에 힘이 빠져요', '척수 질환으로 다리에 힘이 점점 빠졌어요. 휠체어를 쓰기로 했어요.', [
    c('rehab', '재활 운동 시작하기', { health: 1 }, '꾸준한 운동으로 몸의 균형을 다시 잡았어요.'),
    c('home', '집 안 문턱부터 없애기', { independence: 1 }, '문턱 세 개를 없애니 집 안이 다시 내 공간이 됐어요.'),
  ]),
  { id: 'adapt-sight', stage: 'any', kind: 'adapt', types: ['sight'], special: 'adapt', speaker: 'self', art: 'scene-home', title: '나만의 방법: 스크린리더', text: '화면의 글과 버튼을 소리로 듣는 법을 배워요. 익숙해지면 메시지도, 일도 다 할 수 있어요.', outcomes: OUTCOMES_ADAPT },
  { id: 'adapt-hearing', stage: 'any', kind: 'adapt', types: ['hearing'], special: 'adapt', speaker: 'self', art: 'scene-home', title: '나만의 방법: 손말이음센터 107', text: '영상통화로 수어를 하면 중계사가 상대에게 음성으로 전해 줘요. 전화도 내 방식으로 할 수 있어요.', outcomes: OUTCOMES_ADAPT },
  { id: 'adapt-mobility', stage: 'any', kind: 'adapt', types: ['mobility'], special: 'adapt', speaker: 'self', art: 'scene-street', title: '나만의 방법: 미리 조사하기', text: '어디를 가든 먼저 지도 앱으로 길을 살펴요. 엘리베이터와 입구 계단부터 확인해요.', outcomes: OUTCOMES_ADAPT },
  { id: 'adapt-develop', stage: 'any', kind: 'adapt', types: ['develop'], special: 'adapt', speaker: 'self', art: 'scene-cafe', title: '나만의 방법: 정해진 순서', text: '그림 일정표로 하루의 순서를 정해요. 순서가 분명하면 무엇이든 정확하게 해요.', outcomes: OUTCOMES_ADAPT },
  big('big-sight', 'sight', 'kiosk', 'info', 'kiosk-law', 'scene-cafe', '점심 한 잔', '점심시간, 회사 앞 카페. 주문은 키오스크로만 받아요.',
    '혼자서 아이스 아메리카노를 주문했어요. 키오스크가 내 방법을 알아들었어요.', '주문 하나에 한참이 걸렸어요. 점심시간이 거의 다 지나갔어요.'),
  big('big-hearing', 'hearing', 'waiting', 'info', 'relay-107', 'scene-hospital', '이름을 불렀는데', '병원 대기실. 차례가 되면 이름을 불러 준대요.',
    '전광판에 내 번호가 떴어요. 제때 들어가 의사와 직접 이야기했어요.', '이름은 목소리로만 불렸어요. 내 차례를 알 방법이 없어 내내 마음을 졸였어요.'),
  big('big-develop', 'develop', 'notice', 'info', 'easy-read', 'scene-street', '오늘은 무정차', '출근길 역에 처음 보는 안내문이 붙어 있어요.',
    '쉬운 안내문을 읽고 을지로역에서 내려 늦지 않게 출근했어요.', '안내문을 이해하는 데 한참 걸렸어요. 결국 회사에 늦었어요.'),
  big('big-mobility', 'mobility', 'busstop', 'mobility', 'lowfloor-bus', 'scene-street', '7시, 그 약속', '오랜 친구들과 7시 약속. 버스를 타야 해요.',
    '제시간에 도착해 친구들과 같은 테이블에 앉았어요.', '약속 시간에 맞추지 못했어요. 친구들에게 먼저 먹으라고 문자를 보냈어요.'),
];
