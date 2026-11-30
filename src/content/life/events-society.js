// Society meets the person. Options open or close with the area's level; results change with it.
const ev = (id, stage, types, domain, factId, art, title, text, choices, extra = {}) =>
  ({ id, stage, kind: 'society', types, domain, factId, art, title, text, choices, ...extra });
const open = (id, label, effects, result, flags) => ({ id, label, effects, result, ...(flags ? { flags } : {}) });
const lv = (id, label, low, high) => ({ id, label, byLevel: { low: { effects: low[0], result: low[1] }, high: { effects: high[0], result: high[1] } } });
const lock = (id, label, domain, min, locked, effects, result) => ({ id, label, requires: { domain, min }, locked, effects, result });
const EARLY = ['sight', 'hearing', 'develop'];

/**
 * The shared middle- and old-age events in each person's own situation (src/life/state.js forType).
 * Only the words change: the doors, their locks and what each choice does stay the same for everyone.
 */
const OWN = {
  support: {
    sight: { text: '활동지원 시간이 줄었다는 통지를 받아요. 장 보기와 우편물 읽기를 함께하던 시간이에요.' },
    hearing: { text: '활동지원 시간이 줄었다는 통지를 받아요. 병원과 관공서에 함께 가 주던 시간이에요.', labels: { voice: '농인 단체와 함께 목소리 내기' } },
    mobility: { text: '활동지원 시간이 줄었다는 통지를 받아요. 아침에 일어나 출근 준비를 함께하던 시간이에요.' },
    develop: { text: '활동지원 시간이 줄었다는 통지를 받아요. 은행 일과 병원 예약을 함께하던 시간이에요.', labels: { voice: '자기권리옹호 모임과 함께 목소리 내기' } },
  },
  promotion: {
    sight: { text: '승진 심사에서 "화면을 보기 어려운데 팀장은 힘들지 않겠어요?"라는 말이 들려요.', labels: { accommodation: '화면 읽기 프로그램과 자료 지원 요청하기' } },
    hearing: { text: '승진 심사에서 "회의가 많은데 팀장은 힘들지 않겠어요?"라는 말이 들려요.', labels: { accommodation: '회의 문자통역 지원 요청하기' } },
    mobility: { text: '승진 심사에서 "현장에 자주 나가야 하는데 팀장은 힘들지 않겠어요?"라는 말이 들려요.', labels: { accommodation: '휠체어로 갈 수 있는 회의실과 출장 지원 요청하기' } },
    develop: { text: '승진 심사에서 "일이 복잡해지는데 팀장은 힘들지 않겠어요?"라는 말이 들려요.', labels: { accommodation: '쉬운 업무 안내서와 직무 지도 요청하기' } },
  },
  dinner: {
    sight: { text: '회식 장소가 정해졌어요. 조명이 어둡고, 메뉴는 벽에 붙은 작은 글씨뿐인 곳이에요.', labels: { list: '메뉴를 미리 받아 볼 수 있는 식당 목록 만들기' } },
    hearing: { text: '회식 장소가 정해졌어요. 음악 소리가 커서 입 모양도 대화도 따라가기 어려운 곳이에요.', labels: { list: '조용히 대화할 수 있는 식당 목록 만들기' } },
    mobility: { text: '회식 장소가 정해졌어요. 지하 1층, 엘리베이터 없이 계단만 있는 곳이에요.', labels: { suggest: '1층 식당을 제안하기', list: '휠체어로 갈 수 있는 식당 목록 만들기' } },
    develop: { text: '회식 장소가 정해졌어요. 시끄럽고 북적이고, 메뉴판이 어려운 말로 가득한 곳이에요.', labels: { list: '그림 메뉴가 있는 식당 목록 만들기' } },
  },
  checkup: {
    sight: { text: '건강검진 안내문은 작은 글씨뿐이고, 검사실마다 위치를 찾기 어려워요.', labels: { family: '가족과 함께 검사실 다니기' } },
    hearing: { text: '건강검진 대기실에서는 이름을 소리로만 불러요. 검사 안내도 말로만 해요.' },
    mobility: { text: '건강검진 기계에 휠체어에서 옮겨 오르기 어려워요. 탈의실도 좁아요.' },
    develop: { text: '건강검진 안내가 어려운 말로 빠르게 지나가요. 다음에 무엇을 해야 할지 헷갈려요.' },
  },
  alone: {
    sight: { text: '혼자 사는 집. 밤늦게 약 이름을 확인하거나 도움이 필요할 때 부를 곳이 마땅치 않아요.' },
    hearing: { text: '혼자 사는 집. 초인종도 화재 경보도 소리로만 울려요. 도움이 필요할 때 부를 곳이 마땅치 않아요.', labels: { neighbors: '이웃과 문자 연락망 만들기' } },
    mobility: { text: '혼자 사는 집. 밤늦게 침대에서 휠체어로 옮겨 앉다 넘어지면 부를 곳이 마땅치 않아요.', labels: { service: '방문 돌봄 서비스 신청하기' } },
    develop: { text: '혼자 사는 집. 낯선 고지서나 전화가 오면 물어볼 곳이 마땅치 않아요.' },
  },
};

export const SOCIETY_EVENTS = [
  // ── 어린 시절 ──
  ev('soc-child-kindergarten', 'child', EARLY, 'education', 'kr-special-ed', 'scene-school', '유치원 입학 상담',
    '입학 상담에서 "아이에게 맞는 곳이 아닐 수도 있어요"라는 말을 들어요.', [
      lv('other', '다른 유치원 찾아보기',
        [{ relation: -1 }, '세 곳을 더 돌았어요. 받아 준 곳은 집에서 멀었어요.'],
        [{ relation: 1 }, '두 번째 유치원이 보조 교사를 붙여 줬어요. 친구들과 같은 반이 됐어요.']),
      lock('support', '통합 지원 인력 요청하기', 'education', 4, '이 지역엔 통합 지원 인력이 모자라요', { relation: 1, independence: 1 }, '선생님 한 분이 곁에서 도와줬어요. 친구들 사이에서 놀며 배웠어요.'),
      open('home', '집에서 지내기', { relation: -1, health: 1 }, '집에서 가족과 지냈지만, 또래 친구를 만날 기회는 적었어요.'),
    ], { near: 5 }),
  ev('soc-child-therapy', 'child', EARLY, 'care', 'kr-income', 'scene-hospital', '먼 치료실',
    '재활 치료를 받아야 해요. 치료실은 버스로 한 시간 거리예요.', [
      lv('go', '꾸준히 다니기',
        [{ health: 1, relation: -1 }, '매주 왕복 두 시간. 가족 모두가 지쳐 갔어요.'],
        [{ health: 1, relation: 1 }, '동네 복지관에 치료 프로그램이 생겨 가까이서 다녔어요.']),
      lock('voucher', '바우처로 가까운 곳 이용하기', 'care', 4, '바우처로 쓸 수 있는 곳이 아직 근처에 없어요', { health: 1, independence: 1 }, '가까운 곳에서 치료받고, 남는 시간엔 놀았어요.'),
      open('pause', '잠시 쉬기', { health: -1 }, '치료를 쉬는 동안 가족의 고민이 깊어졌어요.'),
    ]),
  // ── 학교 ──
  ev('soc-school-admission', 'school', EARLY, 'education', 'kr-placement', 'scene-school', '입학 상담',
    '"특수학교로 가는 게 좋지 않겠어요?" 집 앞 학교 상담에서 들은 말이에요.', [
      lv('nearby', '집 앞 학교 통합학급',
        [{ relation: -1, dream: 1 }, '보조 인력이 없어 수업을 따라가기 벅찼어요. 그래도 동네 친구들과 같은 학교였어요.'],
        [{ relation: 1, dream: 1 }, '보조 교사와 함께 친구들 사이에서 배웠어요.']),
      open('special', '조금 멀어도 특수학교', { independence: 1, health: -1 }, '통학 버스로 한 시간씩 다녔어요. 나를 잘 아는 선생님들이 있었어요.'),
      lock('wish', '원하는 학교에 바로 배치받기', 'education', 4, '희망한 학교에 자리가 없대요', { dream: 1, relation: 1 }, '원하던 학교에 다니며 좋아하는 과목을 찾았어요.'),
    ], { near: 8 }),
  ev('soc-school-textbook', 'school', ['sight'], 'info', 'braille-literacy', 'scene-school', '작은 글씨 교과서',
    '새 교과서를 받았는데 글씨가 너무 작아요.', [
      lock('large', '확대 교과서·전자 교과서 받기', 'info', 3, '확대 교과서가 학기 중간에야 도착한대요', { dream: 1, independence: 1 }, '첫날부터 친구들과 같은 쪽을 펼쳤어요.'),
      open('friend', '친구에게 읽어 달라고 하기', { relation: 1, independence: -1 }, '짝꿍이 매일 읽어 줬어요. 고맙지만, 혼자 읽고 싶은 날도 있었어요.'),
      lv('magnifier', '돋보기로 혼자 읽기',
        [{ independence: 1, health: -1 }, '눈이 금방 피곤해졌지만 혼자 해냈어요.'],
        [{ independence: 1 }, '선생님이 큰 글씨 학습지를 따로 챙겨 줬어요.']),
    ]),
  ev('soc-school-class', 'school', ['hearing'], 'info', 'ksl-law', 'scene-school', '빨리 지나가는 수업',
    '선생님 말이 빨라서 수업 내용을 자꾸 놓쳐요.', [
      lock('interpreter', '수어통역·문자통역 받기', 'info', 4, '학교에 통역 지원이 아직 없어요', { dream: 1, relation: 1 }, '통역 덕분에 처음으로 수업에서 손을 들었어요.'),
      lv('front', '앞자리에서 입 모양 보기',
        [{ independence: 1, health: -1 }, '하루 종일 입 모양을 보느라 머리가 아팠어요.'],
        [{ independence: 1 }, '선생님이 판서와 자막 자료를 함께 써 줬어요.']),
      open('notes', '친구 필기 빌리기', { relation: 1 }, '친구가 필기를 보여 줬어요. 둘은 단짝이 됐어요.'),
    ]),
  ev('soc-school-homework', 'school', ['develop'], 'info', 'easy-read', 'scene-school', '어려운 안내문',
    '숙제 안내문이 어려운 말로만 적혀 있어요.', [
      lock('easy', '쉬운 안내문 받기', 'info', 3, '학교에 쉬운 정보 자료가 없어요', { independence: 1, dream: 1 }, '짧은 문장과 그림을 보고 혼자 숙제를 했어요.'),
      open('parent', '가족이 대신 읽어 주기', { relation: 1, independence: -1 }, '가족이 읽어 줬어요. 숙제는 했지만, 혼자 해 보고 싶었어요.'),
      lv('try', '혼자 해 보기',
        [{ independence: 1, dream: -1 }, '무엇을 해야 하는지 몰라 엉뚱한 숙제를 했어요.'],
        [{ independence: 1, dream: 1 }, '선생님이 할 일을 하나씩 다시 알려 줬어요.']),
    ]),
  // ── 청소년 ──
  ev('soc-teen-trip', 'teen', EARLY, 'mobility', 'kr-transit-discrimination', 'scene-street', '수학여행 안내문',
    '"안전 문제로 보호자 동행이 필요합니다." 나에게만 온 안내문이에요.', [
      open('guardian', '보호자와 함께 가기', { independence: -1 }, '친구들과 다른 방을 썼어요. 반쪽짜리 여행이었어요.'),
      lock('aide', '학교 지원 인력과 함께 가기', 'mobility', 3, '여행길을 함께할 이동 지원이 마련되지 않았대요', { relation: 1, independence: 1 }, '지원 선생님과 함께, 친구들과 같은 버스를 탔어요.'),
      lv('skip', '가지 않기',
        [{ relation: -1 }, '친구들의 여행 사진을 보며 혼자 하루를 보냈어요.'],
        [{ relation: -1, independence: 1 }, '가지 않기로 직접 정했어요. 대신 친구들과 다른 날 놀러 갔어요.']),
    ], { near: 16 }),
  ev('soc-teen-career', 'teen', EARLY, 'education', 'kr-employment', 'scene-school', '진로 상담',
    '진로 상담 선생님이 "현실적인 직업"만 권해요.', [
      lv('say', '하고 싶은 일 말하기',
        [{ dream: 1, relation: -1 }, '선생님은 고개를 저었어요. 그래도 꿈을 놓지 않았어요.'],
        [{ dream: 2 }, '선생님이 필요한 지원을 함께 찾아 줬어요.']),
      open('follow', '권하는 대로 하기', { dream: -1, health: 1 }, '무난한 길을 골랐어요. 마음 한쪽이 허전했어요.'),
      lock('experience', '직업 체험 프로그램 참여', 'education', 4, '장애학생을 위한 체험 자리가 없대요', { dream: 1, independence: 1 }, '하고 싶던 일의 현장을 직접 봤어요.'),
    ], { near: 17 }),
  // ── 청년: 유형별 ──
  ev('soc-young-interview-mobility', 'young', ['mobility'], 'work', 'kr-employment', 'scene-office', '면접 날',
    '면접 장소가 엘리베이터 없는 건물 3층이에요.', [
      lv('call', '계단 앞에서 전화해 1층 면접 요청',
        [{ dream: -1 }, '면접관이 내려오긴 했지만, 주차장 옆 자리에서 어색하게 면접을 봤어요.'],
        [{ dream: 1 }, '회사가 바로 1층 회의실을 준비해 줬어요.']),
      open('other', '다른 회사 찾기', { dream: -1, independence: 1 }, '다른 회사에 지원했어요. 다시 처음부터였어요.'),
      lock('assistant', '근로지원인과 함께 면접 보기', 'work', 4, '근로지원인 연결까지 몇 달이 걸린대요', { dream: 1, independence: 1 }, '근로지원인과 함께 면접을 봤고, 붙었어요.'),
    ]),
  ev('soc-young-interview-hearing', 'young', ['hearing'], 'work', 'kr-employment', 'scene-office', '전화 응대 필수',
    '마음에 드는 채용 공고. 그런데 "전화 응대 필수"라고 적혀 있어요.', [
      lv('apply', '문자로 응대할 수 있다고 적고 지원하기',
        [{ dream: -1 }, '서류에서 떨어졌어요. 이유는 알려 주지 않았어요.'],
        [{ dream: 2 }, '회사가 메신저 응대로 바꿔 주었고, 합격했어요.']),
      open('skip', '지원하지 않기', { dream: -1 }, '다른 공고를 찾아 다시 밤을 새웠어요.'),
      lock('relay', '수어통역 면접 신청하기', 'info', 4, '면접 통역 지원 제도가 아직 없어요', { dream: 1, relation: 1 }, '수어로 내 이야기를 마음껏 했어요.'),
    ]),
  ev('soc-young-interview-sight', 'young', ['sight'], 'work', 'kr-employment', 'scene-office', '읽히지 않는 지원서',
    '온라인 지원서가 스크린리더로 읽히지 않아요.', [
      lv('mail', '담당자에게 메일로 지원하기',
        [{ dream: -1 }, '답장은 "시스템으로만 받는다"였어요.'],
        [{ dream: 1, independence: 1 }, '담당자가 접근 가능한 양식을 바로 보내 줬어요.']),
      open('family', '가족 도움으로 작성하기', { relation: 1, independence: -1 }, '가족이 대신 눌러 줬어요. 지원은 했지만, 내 손으로 하고 싶었어요.'),
      lock('accessible', '접근성 인증받은 지원 시스템 이용', 'info', 4, '접근성을 지킨 채용 사이트가 드물어요', { dream: 1, independence: 1 }, '혼자 지원서를 냈고, 면접 연락을 받았어요.'),
    ]),
  ev('soc-young-interview-develop', 'young', ['develop'], 'work', 'kr-employment', 'scene-office', '어려운 면접 질문',
    '면접 질문이 길고 어려운 말투성이예요.', [
      lv('ask', '천천히 다시 물어봐도 되는지 묻기',
        [{ dream: -1 }, '면접관이 시계를 봤어요. 마음이 급해졌어요.'],
        [{ dream: 2 }, '면접관이 쉬운 말로 다시 물어봐 줬어요. 내가 잘하는 일을 말할 수 있었어요.']),
      lock('agency', '지원 기관과 함께 준비하기', 'work', 3, '지원 기관 대기가 길어요', { dream: 1, independence: 1 }, '미리 연습한 덕분에 차분하게 대답했어요.'),
      open('guess', '대충 대답하기', { dream: -1 }, '무슨 질문이었는지 모른 채 면접이 끝났어요.'),
    ]),
  ev('soc-young-bus', 'young', ['mobility'], 'mobility', 'lowfloor-bus', 'scene-street', '출근 버스',
    '출근길 정류장. 들어오는 버스가 계단 버스예요. 버스 두 대 중 한 대 이상은 이래요.', [
      lv('wait', '다음 저상버스 기다리기',
        [{ dream: -1, health: -1 }, '세 대를 보내고서야 탔어요. 회의에 늦었어요.'],
        [{ independence: 1 }, '바로 뒤에 저상버스가 왔어요.']),
      open('taxi', '택시 타기', { independence: 1, health: -1 }, '제시간에 도착했지만, 한 달 교통비가 걱정됐어요.'),
      open('complain', '버스 회사에 민원 넣기', { relation: 1, health: -1 }, '몇 번이고 전화하고 글을 남겼어요. 답장은 왔고, 바뀌는 건 더뎠지만 기록이 남았어요.', ['advocate']),
    ], { textHigh: '출근길 정류장. 들어오는 버스가 하필 오래된 버스예요. 바닥이 높고 경사판이 없어요. 요즘은 거의 없는 일이에요.' }),
  ev('soc-young-app', 'young', ['sight'], 'info', 'kiosk-law', 'scene-cafe', '읽히지 않는 앱',
    '배달 앱이 새로 바뀌었는데, 버튼 이름이 "버튼"으로만 읽혀요.', [
      lv('try', '이리저리 눌러 보기',
        [{ independence: -1 }, '한 시간 만에 겨우 주문했어요.'],
        [{ independence: 1 }, '업데이트로 버튼 이름이 다 붙어 있었어요.']),
      open('report', '접근성 문제 신고하기', { relation: 1, health: -1 }, '개발팀에서 고치겠다는 답장이 왔어요. 문의하고 기다리느라 진이 빠졌어요.', ['advocate']),
      open('call', '가게에 직접 전화하기', { independence: 1 }, '전화 주문은 됐지만, 쿠폰은 쓸 수 없었어요.'),
    ]),
  ev('soc-young-hospital', 'young', ['hearing'], 'care', 'relay-107', 'scene-hospital', '마스크 너머',
    '병원에서 의사 말이 마스크에 가려 하나도 안 보여요.', [
      lv('write', '필담을 부탁하기',
        [{ health: -1 }, '의사는 바쁘다며 짧게만 적어 줬어요.'],
        [{ health: 1, independence: 1 }, '진료실에 필담 태블릿이 있었어요.']),
      lock('interpreter', '수어통역사와 함께 진료받기', 'care', 4, '통역 예약이 다음 주에야 된대요', { health: 1, relation: 1 }, '내 몸 상태를 처음으로 자세히 들었어요.'),
      open('family', '가족에게 대신 들어 달라기', { relation: 1, independence: -1 }, '진료는 받았지만, 내 몸 이야기를 남을 거쳐 들었어요.'),
    ]),
  ev('soc-young-bank', 'young', ['develop'], 'info', 'easy-read', 'scene-office', '은행 상품 설명서',
    '첫 월급으로 적금을 들려는데, 설명서가 너무 어려워요.', [
      lv('ask', '창구 직원에게 묻기',
        [{ independence: -1 }, '직원은 보호자와 같이 오라고 했어요.'],
        [{ independence: 1, dream: 1 }, '쉬운 말 설명서를 받아 혼자 가입했어요.']),
      lock('easy', '쉬운 정보 설명서 요청', 'info', 3, '쉬운 설명서가 아직 없어요', { independence: 1 }, '그림과 짧은 문장으로 된 설명서를 받았어요.'),
      open('later', '다음에 하기', { dream: -1 }, '돈은 그냥 통장에 두었어요.'),
    ]),
  // ── 중년: 모두 ──
  ev('soc-middle-support', 'middle', ['all'], 'care', 'kr-living', 'scene-home', '줄어든 지원 시간',
    '활동지원 시간이 줄었다는 통지를 받아요.', [
      lv('appeal', '재심사 신청하기',
        [{ health: -1, independence: -1 }, '결과가 나오기까지 석 달, 그사이 하루가 버거웠어요.'],
        [{ independence: 1 }, '내 생활에 맞게 시간이 다시 조정됐어요.']),
      open('family', '가족에게 부탁하기', { relation: -1, independence: -1 }, '가족이 시간을 쪼개 도왔어요. 모두 지쳐 갔어요.'),
      open('voice', '자조모임과 함께 목소리 내기', { relation: 1, health: -1 }, '같은 처지의 사람들과 의견서를 냈어요. 모임을 꾸리느라 몸은 고단했어요.', ['advocate']),
    ], { byType: OWN.support }),
  ev('soc-middle-promotion', 'middle', ['all'], 'work', 'kr-quota', 'scene-office', '승진 심사',
    '승진 심사에서 "팀장은 힘들지 않겠어요?"라는 말이 들려요.', [
      lv('prove', '실적으로 보여 주기',
        [{ dream: -1 }, '실적은 좋았지만, 결과는 그대로였어요.'],
        [{ dream: 2 }, '실적대로 평가받아 팀장이 됐어요.']),
      lock('accommodation', '합리적 편의 제공 요청하기', 'work', 4, '회사에 편의 제공 기준이 없어요', { dream: 1, independence: 1 }, '필요한 지원을 받으며 팀을 이끌었어요.'),
      open('report', '인권위에 진정하기', { relation: 1, health: -1 }, '오래 걸렸지만, 회사가 기준을 바꾸기로 했어요.', ['advocate']),
    ], { unless: ['lead'], byType: OWN.promotion }),
  ev('soc-middle-dinner', 'middle', ['all'], 'mobility', 'kr-transit-discrimination', 'scene-cafe', '회식 장소',
    '회식 장소가 정해졌어요. 계단, 시끄러운 소리, 어려운 메뉴판… 나에겐 쉽지 않은 곳이에요.', [
      lv('suggest', '다른 곳을 제안하기',
        [{ relation: -1 }, '"이번만 그냥 가자"는 말에 결국 빠졌어요.'],
        [{ relation: 1 }, '팀이 모두 갈 수 있는 곳으로 바꿨어요.']),
      open('skip', '이번엔 빠지기', { relation: -1, health: 1 }, '집에서 쉬었지만, 다음 날 대화에 끼기 어려웠어요.'),
      open('list', '모두가 갈 수 있는 맛집 목록 만들기', { relation: 1, dream: -1 }, '주말을 들여 목록을 만들었어요. 하려던 일은 미뤘지만, 목록이 회사 게시판에 올라갔어요.', ['advocate']),
    ], { byType: OWN.dinner }),
  // ── 노년: 모두 ──
  ev('soc-old-checkup', 'old', ['all'], 'care', 'who-early-death', 'scene-hospital', '건강검진',
    '건강검진 기계에 오르기 어렵고, 안내도 알아듣기 힘들어요.', [
      open('skip', '검진 미루기', { health: -1 }, '검진을 미뤘어요. 마음 한쪽이 불안했어요.'),
      lock('friendly', '장애친화 건강검진기관 찾기', 'care', 4, '가까운 곳에 장애친화 검진기관이 없어요', { health: 2 }, '모든 검사를 편하게 받았어요.'),
      lv('family', '가족과 함께 가기',
        [{ health: 1, relation: -1 }, '가족이 하루 휴가를 냈어요. 미안한 마음이 컸어요.'],
        [{ health: 1, relation: 1 }, '병원 동행 서비스와 가족이 함께해 줬어요.']),
    ], { byType: OWN.checkup }),
  ev('soc-old-alone', 'old', ['all'], 'care', 'kr-living', 'scene-home', '혼자 사는 집',
    '혼자 사는 집. 밤늦게 도움이 필요할 때 부를 곳이 마땅치 않아요.', [
      lv('service', '돌봄 서비스 신청하기',
        [{ independence: -1 }, '대기자가 많아 반년을 기다렸어요.'],
        [{ independence: 1, health: 1 }, '정해진 시간에 와 주는 돌봄 덕분에 집에서 계속 살았어요.']),
      open('neighbors', '이웃과 연락망 만들기', { relation: 1 }, '옆집과 아침 인사 문자를 주고받았어요.'),
      lock('center', '자립생활센터 프로그램 참여', 'care', 3, '근처 센터 정원이 다 찼어요', { independence: 1, relation: 1 }, '새 친구들과 일주일에 두 번 모였어요.'),
    ], { unless: ['together'], byType: OWN.alone }),
];
