// Meeting people with other disabilities. The player chooses how to act — and learns the etiquette.
const ev = (id, stage, types, art, title, text, choices) => ({ id, stage, kind: 'encounter', types, art, title, text, choices });
const c = (id, label, effects, result) => ({ id, label, effects, result });

export const ENCOUNTER_EVENTS = [
  ev('enc-school-deaf', 'school', ['hearing'], 'scene-school', '농인 친구가 전학 왔어요', '새로 온 친구는 한국수어를 써요.', [
    c('sign', '수어로 인사하는 법 배우기', { relation: 1 }, '손바닥을 펴서 흔드는 인사를 배웠어요. 친구가 활짝 웃었어요.'),
    c('loud', '크게 또박또박 말하기', { relation: 0 }, '친구가 난처해했어요. 크게 소리치지 않아도 돼요. 얼굴을 보고 말하는 게 중요해요.'),
    c('note', '필담 노트 건네기', { relation: 1 }, '노트 한 권이 둘만의 대화장이 됐어요.'),
  ]),
  ev('enc-school-blind', 'school', ['sight'], 'scene-yard', '체육 시간 짝꿍', '시각장애가 있는 친구와 체육 시간 짝이 됐어요.', [
    c('grab', '팔을 잡고 끌어 주기', { relation: 0 }, '친구가 깜짝 놀랐어요. 갑자기 잡지 말고, 먼저 물어보세요.'),
    c('ask', '"도와줄까?" 하고 먼저 묻기', { relation: 1 }, '친구는 "내 팔꿈치를 잡게 해 줘"라고 알려 줬어요.'),
    c('ignore', '모른 척하기', { relation: -1 }, '친구는 혼자 줄을 섰어요. 서로 한 마디도 하지 않았어요.'),
  ]),
  ev('enc-school-develop', 'school', ['develop'], 'scene-school', '모둠 활동', '통합학급 친구가 모둠 활동을 어려워해요.', [
    c('roles', '쉬운 말로 역할 나누기', { relation: 1 }, '친구가 그림 담당을 맡았어요. 우리 모둠 그림이 제일 멋졌어요.'),
    c('do', '대신 다 해 주기', { relation: 0 }, '빨리 끝났지만, 친구는 할 일이 없었어요. 친구도 자기 몫을 할 수 있어요.'),
    c('wait', '천천히 기다려 주기', { relation: 1 }, '조금 오래 걸렸지만, 친구가 자기 생각을 말했어요.'),
  ]),
  ev('enc-school-wheelchair', 'school', ['mobility'], 'scene-yard', '소풍 장소', '휠체어를 쓰는 친구와 같은 반이 됐어요. 소풍 장소가 산이래요.', [
    c('suggest', '모두 갈 수 있는 곳을 제안하기', { relation: 1 }, '반 투표로 장소가 바뀌었어요. 모두 같이 갔어요.'),
    c('push', '허락 없이 휠체어 밀어 주기', { relation: 0 }, '친구가 "잠깐!" 하고 멈췄어요. 휠체어는 몸의 일부예요. 먼저 물어보세요.'),
    c('go', '그냥 가기', { relation: -1 }, '친구는 그날 학교에 남았어요.'),
  ]),
  ev('enc-young-wheelchair', 'young', ['mobility'], 'scene-cafe', '회식 장소 정하기', '휠체어를 쓰는 동료와 함께 회식 장소를 정해요.', [
    c('ask', '동료에게 편한 곳을 먼저 묻기', { relation: 1 }, '동료가 단골집을 알려 줬어요. 입구에 턱이 없었어요.'),
    c('usual', '늘 가던 2층 술집으로 정하기', { relation: -1 }, '동료는 "이번엔 빠질게"라고 했어요.'),
  ]),
  ev('enc-young-develop', 'young', ['develop'], 'scene-office', '후배에게 업무 설명', '발달장애가 있는 후배에게 새 업무를 알려 줘야 해요.', [
    c('steps', '한 번에 하나씩, 쉬운 말로', { relation: 1 }, '후배가 순서표를 만들어 붙였어요. 실수가 하나도 없었어요.'),
    c('banmal', '어린아이 대하듯 반말로', { relation: -1 }, '후배의 표정이 굳었어요. 성인에게는 존댓말이 기본이에요.'),
    c('guardian', '보호자에게 대신 설명하기', { relation: -1 }, '후배는 자기 일인데 자기만 몰랐어요. 본인에게 직접 말하세요.'),
  ]),
  ev('enc-young-kidney', 'young', ['kidney'], 'scene-cafe', '보이지 않는 장애', '친구가 일주일에 세 번 투석을 받아요. 겉으로는 티가 나지 않아요.', [
    c('schedule', '투석 일정에 맞춰 약속 잡기', { relation: 1 }, '목요일 저녁이 우리의 정기 모임이 됐어요.'),
    c('fine', '"괜찮아 보이는데?"라고 말하기', { relation: -1 }, '친구가 웃었지만 쓸쓸해 보였어요. 보이지 않는 장애도 있어요.'),
  ]),
  ev('enc-young-sight', 'young', ['sight'], 'scene-cafe', '카페 손님', '카페에서 흰지팡이를 든 손님이 주문을 기다려요.', [
    c('ask', '"도와드릴까요?" 묻고 메뉴 읽어 드리기', { relation: 1 }, '손님이 좋아하는 메뉴를 골랐어요. 다음에도 인사하는 사이가 됐어요.'),
    c('dog', '안내견을 쓰다듬기', { relation: -1 }, '손님이 "일하는 중이에요"라고 말했어요. 안내견은 만지거나 부르지 마세요.'),
  ]),
];
