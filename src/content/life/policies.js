// Policy cards for "사회 바꾸기". Budget 5. Effects are summed per area, then rounded down.
const p = (id, domain, title, description, effects, cost, quality, helps, feedback) => ({ id, domain, title, description, effects, cost, quality, helps, feedback });

export const POLICY_BUDGET = 5;

export const POLICIES = [
  p('edu-aide', 'education', '통합교육 보조인력', '일반학교 통합학급마다 보조 교사를 배치해요.', { education: 1 }, 1, 'good', ['배우는 속도가 느린 아이', '한국어가 서툰 다문화 가정 학생'], '친구들 사이에서 함께 배울 수 있어요.'),
  p('edu-placement', 'education', '희망 학교 배치 보장', '장애학생이 원하는 학교에 다닐 수 있게 자리와 지원을 늘려요.', { education: 2 }, 2, 'good', ['먼 통학이 힘든 아이들'], '집 앞 학교와 특수학교 중에서 스스로 고를 수 있어요.'),
  p('work-assistant', 'work', '근로지원인 확대', '일하는 데 필요한 도움을 주는 근로지원인을 바로 연결해요.', { work: 2 }, 2, 'good', ['다치고 일터로 돌아온 노동자'], '면접부터 업무까지, 필요한 지원과 함께 일해요.'),
  p('work-quota', 'work', '의무고용 강화와 합리적 편의', '의무고용을 지키게 하고, 회사가 편의 제공 기준을 갖추게 해요.', { work: 1 }, 1, 'good', ['아이를 키우는 직장인'], '"그 몸으로 되겠어?" 대신 "무엇이 필요해요?"를 묻는 회사가 돼요.'),
  p('mob-bus', 'mobility', '저상버스 100%', '모든 시내버스를 바닥이 낮고 경사판이 있는 버스로 바꿔요.', { mobility: 2 }, 2, 'good', ['유모차를 미는 부모', '여행 캐리어를 끄는 사람'], '오는 버스를 그냥 타면 돼요.'),
  p('mob-elevator', 'mobility', '엘리베이터 실시간 수리', '역 엘리베이터 상태를 알리고, 고장 나면 바로 고쳐요.', { mobility: 1 }, 1, 'good', ['목발을 짚은 회사원'], '엘리베이터가 멈추면 역 전체가 없는 것과 같아요.'),
  p('mob-staff', 'mobility', '직원이 들어 올려 주기', '계단 앞에서 직원이 휠체어를 들어 옮겨 줘요.', { mobility: 0.5 }, 1, 'partial', [], '위험하고, 매번 낯선 사람에게 몸을 맡겨야 해요. 절반의 해결이에요.'),
  p('info-voice', 'info', '키오스크·앱 음성 안내', '키오스크와 앱에 음성 안내, 확대, 버튼 이름을 붙여요.', { info: 1 }, 1, 'good', ['노안이 온 어르신', '한국어가 서툰 관광객'], '스크린리더로도, 큰 글씨로도 쓸 수 있어요.'),
  p('info-sign', 'info', '수어통역·쉬운 정보', '병원, 관공서, 학교에 수어통역과 쉬운 정보를 갖춰요.', { info: 2 }, 2, 'good', ['한국어를 배우는 이주민', '글을 막 배우는 어린이'], '내 언어로, 내가 이해하는 말로 정보를 얻어요.'),
  p('info-bell', 'info', '직원 호출 벨', '도움이 필요하면 누를 수 있는 벨을 달아요.', { info: 0.5 }, 1, 'partial', [], '도움은 받지만 혼자 할 수는 없어요. 절반의 해결이에요.'),
  p('care-support', 'care', '활동지원 시간 확대', '필요한 만큼 활동지원을 받을 수 있게 시간을 늘려요.', { care: 2 }, 2, 'good', ['돌봄에 지친 가족'], '내 생활에 맞춰 도움을 받으며 집에서 살아요.'),
  p('care-checkup', 'care', '장애친화 건강검진기관', '누구나 편하게 검진받을 수 있는 병원을 동네마다 만들어요.', { care: 1 }, 1, 'good', ['거동이 불편한 어르신'], '미루던 검진을 제때 받아요.'),
];
