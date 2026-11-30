// When a disability comes in adulthood (most 지체·시각 lives): going home and going back to work right after
// the body changes, and 지체·시각's own doors later in life. Locks are society's, never the person's.
const ev = (id, stage, types, domain, factId, art, title, text, choices, extra = {}) =>
  ({ id, stage, kind: 'society', types, domain, factId, art, title, text, choices, ...extra });
const open = (id, label, effects, result) => ({ id, label, effects, result });
const lv = (id, label, low, high) => ({ id, label, byLevel: { low: { effects: low[0], result: low[1] }, high: { effects: high[0], result: high[1] } } });
const lock = (id, label, domain, min, locked, effects, result) => ({ id, label, requires: { domain, min }, locked, effects, result });

/** Shown above the two scenes that follow the onset: the way back to everyday life. */
const SERIES = '다시 일상으로';
const after = (n) => ({ followsOnset: n, series: SERIES });

export const ACQUIRED_EVENTS = [
  // ── 몸이 바뀐 뒤: 집으로, 일터로 ──
  ev('soc-onset-home-mobility', 'any', ['mobility'], 'care', 'kr-income', 'scene-home', '집으로 돌아온 날',
    '퇴원해 집에 왔어요. 현관 문턱과 좁은 화장실이 휠체어를 막아요.', [
      lock('support', '활동지원사와 함께 생활 다시 시작하기', 'care', 4, '활동지원 신청 결과가 몇 달 뒤에 나온대요', { independence: 2 }, '내가 정한 시간에 도움을 받으며 집안일을 다시 시작했어요.'),
      lv('family', '가족에게 도움받기',
        [{ relation: -1 }, '가족이 일을 줄여 가며 도왔어요. 서로 많이 지쳤어요.'],
        [{ relation: 1 }, '활동지원과 가족의 도움을 나눠 받으며 다들 숨을 돌렸어요.']),
      open('fix', '모아 둔 돈으로 집 고치기', { independence: 1, dream: -1 }, '문턱을 없애고 손잡이를 달았어요. 하려던 일은 미뤘어요.'),
    ], after(1)),
  ev('soc-onset-work-mobility', 'any', ['mobility'], 'work', 'kr-employment', 'scene-office', '다시 일터로',
    '회사에 돌아가는 날이 정해졌어요. 내 자리는 엘리베이터 없는 2층이에요.', [
      lv('ask', '1층 자리를 요청하기',
        [{ dream: -1 }, '"자리가 없다"는 답만 돌아왔어요. 결국 다른 부서로 옮겼어요.'],
        [{ dream: 1 }, '책상을 1층으로 옮기고, 입구에 경사로도 생겼어요.']),
      lock('assist', '근로지원인과 함께 복귀하기', 'work', 4, '근로지원인 연결까지 몇 달이 걸린대요', { dream: 1, independence: 1 }, '필요한 일을 함께 나누며 예전처럼 일했어요.'),
      open('rest', '일을 쉬며 다음을 준비하기', { health: 1, dream: -2 }, '몸은 쉬었지만, 일하던 나를 오래 그리워했어요.'),
    ], { ...after(2), marks: ['job'] }),
  ev('soc-onset-home-sight', 'any', ['sight'], 'care', 'braille-literacy', 'scene-home', '집으로 돌아온 날',
    '집에 돌아왔어요. 익숙하던 집 안에서 물건 자리를 처음부터 다시 익혀야 해요.', [
      lock('rehab', '재활 교사에게 집에서 배우기', 'care', 4, '방문 재활 교육은 대기가 반년이래요', { independence: 2 }, '흰지팡이 쓰는 법과 물건 정리법을 하나씩 배웠어요.'),
      lv('center', '복지관 프로그램 신청하기',
        [{ dream: -1 }, '가까운 복지관엔 자리가 없었어요. 버스를 두 번 갈아타는 곳에 이름을 올렸어요.'],
        [{ independence: 1, relation: 1 }, '같은 경험을 한 사람들과 함께 배우며 힘을 얻었어요.']),
      open('alone', '혼자 하나씩 익히기', { independence: 1, health: -1 }, '여러 번 부딪히며 집 안을 다시 내 공간으로 만들었어요.'),
    ], after(1)),
  ev('soc-onset-work-sight', 'any', ['sight'], 'work', 'kr-quota', 'scene-office', '다시 일터로',
    '회사로 돌아가요. 업무 프로그램이 화면 읽기 프로그램으로는 잘 읽히지 않아요.', [
      lv('ask', '회사에 프로그램 개선 요청하기',
        [{ dream: -1 }, '"예산이 없다"는 답이 돌아왔어요. 맡을 수 있는 일이 줄었어요.'],
        [{ dream: 1 }, '다음 달 업데이트에서 버튼 이름이 다 붙었어요.']),
      lock('assist', '보조공학기기 지원받기', 'work', 4, '지원 신청이 몇 달째 심사 중이에요', { dream: 1, independence: 1 }, '점자정보단말기와 맞춤 설정으로 예전처럼 일했어요.'),
      open('colleague', '동료에게 도움 청하기', { dream: 1, relation: -1 }, '일은 이어 갔지만, 바쁜 동료에게 매번 부탁하기가 미안했어요.'),
    ], { ...after(2), marks: ['job'] }),

  // ── 지체: 중년과 노년 ──
  ev('soc-middle-elevator-mobility', 'middle', ['mobility'], 'mobility', 'kr-transit-discrimination', 'scene-street', '고장 난 엘리베이터',
    '약속 장소로 가는 역. 엘리베이터에 "점검 중" 안내가 붙어 있어요.', [
      lv('wait', '고칠 때까지 기다리기',
        [{ dream: -1, health: -1 }, '한 시간을 기다렸지만 고쳐지지 않았어요. 약속을 취소했어요.'],
        [{ independence: 1 }, '미리 온 알림을 보고 다른 출구로 돌아 제시간에 도착했어요.']),
      open('next', '엘리베이터가 있는 다른 역까지 가기', { independence: 1, health: -1 }, '세 정거장을 더 가서야 내릴 수 있었어요.'),
      lock('staff', '역무원과 다른 출구로 가기', 'mobility', 3, '이 역엔 도와줄 직원이 따로 없어요', { independence: 1 }, '역무원이 경사로가 있는 출구까지 함께 가 줬어요.'),
    ]),
  ev('soc-middle-trip-mobility', 'middle', ['mobility'], 'mobility', 'mobility-impaired', 'scene-street', '가족 여행',
    '가족이 기차 여행을 가재요. 휠체어석은 열차마다 몇 자리뿐이에요.', [
      lv('book', '휠체어석 예매하기',
        [{ relation: -1 }, '원하는 날의 휠체어석은 이미 다 팔렸어요. 가족만 다녀왔어요.'],
        [{ relation: 1 }, '모두 같은 칸에 앉아 수다를 떨며 다녀왔어요.']),
      open('car', '차를 빌려 직접 가기', { relation: 1, health: -1 }, '함께 다녀왔지만, 오래 운전해 몸이 고단했어요.'),
      lock('bus', '저상 고속버스 타기', 'mobility', 4, '저상 고속버스는 아직 몇 노선뿐이에요', { relation: 1, independence: 1 }, '버스로 편하게 다녀왔어요.'),
    ]),
  ev('soc-old-clinic-mobility', 'old', ['mobility'], 'care', 'who-early-death', 'scene-hospital', '동네 병원 계단',
    '휠체어를 오래 밀어 온 어깨가 아파요. 동네 의원 입구에는 계단이 세 칸 있어요.', [
      lv('far', '멀리 있는 큰 병원 가기',
        [{ health: -1 }, '왕복 세 시간이 걸렸어요. 진료는 십 분이었어요.'],
        [{ health: 1 }, '가까운 장애친화 검진기관에서 편하게 진료받았어요.']),
      open('later', '병원은 미루고 하던 일 하기', { health: -2, dream: 1 }, '하던 일은 마쳤지만, 통증이 오래갔어요.'),
      lock('visit', '방문 진료 받기', 'care', 4, '방문 진료가 우리 동네엔 아직 없어요', { health: 2 }, '의사가 집으로 찾아와 진료했어요.'),
    ]),

  // ── 시각: 중년과 노년 ──
  ev('soc-middle-kiosk-sight', 'middle', ['sight'], 'info', 'kiosk-law', 'scene-office', '주민센터 무인 발급기',
    '서류를 떼러 주민센터에 갔어요. 창구 대신 터치스크린 발급기만 있어요.', [
      lv('staff', '직원을 찾아 부탁하기',
        [{ dream: -1 }, '직원이 바빠 한참을 기다렸어요. 오후 일정이 밀렸어요.'],
        [{ independence: 1 }, '발급기에 음성 안내가 켜져 있어 혼자 뗐어요.']),
      open('online', '집에 가서 온라인으로 떼기', { independence: 1, health: -1 }, '집에 돌아와 화면 읽기 프로그램으로 한참 걸려 뗐어요.'),
      lock('voice', '음성 안내로 혼자 발급받기', 'info', 4, '이 발급기엔 음성 안내가 없어요', { independence: 2 }, '이어폰을 꽂으니 음성 안내가 나왔어요. 혼자 서류를 뗐어요.'),
    ]),
  ev('soc-middle-sidewalk-sight', 'middle', ['sight'], 'mobility', 'kr-transit-discrimination', 'scene-street', '점자블록 위 자전거',
    '출근길 점자블록 위에 자전거와 입간판이 늘어서 있어요.', [
      lv('slow', '지팡이로 짚으며 천천히 가기',
        [{ health: -1 }, '두 번 부딪히고 나서야 길을 찾았어요.'],
        [{ independence: 1 }, '정비된 점자블록을 따라 막힘없이 출근했어요.']),
      open('report', '구청에 신고하기', { relation: 1, health: -1 }, '위치를 적어 신고했어요. 다음 주에 간판 몇 개가 치워졌어요.'),
      lock('app', '보행 안내 앱으로 다른 길 찾기', 'info', 4, '이 길의 보행 정보가 아직 앱에 없어요', { independence: 1 }, '앱이 막힌 곳을 알려 줘 다른 길로 갔어요.'),
    ]),
  ev('soc-old-medicine-sight', 'old', ['sight'], 'info', 'who-early-death', 'scene-hospital', '약 봉투',
    '새로 받은 약 봉투의 작은 글씨를 읽을 수가 없어요. 먹는 시간이 헷갈려요.', [
      lv('ask', '약국에 다시 묻기',
        [{ health: -1 }, '바쁜 약사에게 다 묻지 못하고 왔어요. 약을 헷갈렸어요.'],
        [{ health: 1 }, '약사가 음성으로 복약 안내를 다시 해 줬어요.']),
      open('family', '가족에게 읽어 달라고 하기', { relation: 1, health: -1 }, '가족이 올 때까지 이틀을 기다렸어요.'),
      lock('voice', '음성 복약 안내 받기', 'info', 4, '이 약국엔 음성 안내 서비스가 없어요', { health: 1, independence: 1 }, '약 봉투의 코드를 휴대폰에 대니 복용법을 읽어 줬어요.'),
    ]),
];
