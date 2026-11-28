# 일러스트 브리프 (Art brief)

## 출처와 방식
- **직접 그린 대체 작업(fallback)**: 원래 계획은 Recraft로 생성하는 것이었어요. 작업 시점(2026-11-28)에 이 환경의 Recraft API 자격 증명이 거부됐어요("Authorization header format must be Bearer {token}"). 그래서 같은 기준으로 직접 그렸어요.
- 모든 그림은 `src/ui/art-markup.js`의 코드로 그려요. 사람 하나를 만드는 함수 `person()`에 소품(지팡이, 휠체어, 수어하는 손, 헤드폰 등)을 더하는 방식이라, 모든 그림이 같은 시각 언어를 써요.

## 브리프
```
Subject:     게임 속 인물 4명(서지우·한결·박도현·정다온) 상반신 초상, 함께 좋아진 사람 아이콘 14종, 타이틀 히어로(네 사람 + 노란 점자블록 띠)
Style:       플랫 벡터, 둥근 형태, 외곽선 없이 면으로, 웃는 얼굴, 일상 소품으로서의 보조기기
Palette:     #14213d #ffc800 #0b6e6d #ffffff #f6f7f4 / 배경 #dbe7ff #d5f2ef #ffe1d6 #e7ddff #fff1c2 / 피부 #f2c9a0 #d9a273 #a86b45 #f6d7b8 / 보조 #3b2a20 #7a5a43 #b9bfc9 #5b6475 #e94b3c #c58c2b #8a4fff #ffd9a8
Background:  아이콘마다 연한 단색 배경(원형·사각 프레임이 잘라 냄)
Output:      인라인 SVG (viewBox 0 0 120 120, 히어로 0 0 480 160)
Variants:    키마다 1개
```

## 피한 것
- 선글라스 + 지팡이 같은 시각장애 클리셰, 슬픈 표정, 도움받는 자세
- 보조기기를 '특징'처럼 크게 강조하기 (일상 소품 크기로)

## 접근성
- 인물 초상은 `role="img"` + `aria-label`(예: "서지우 일러스트"), 나머지는 옆에 이름 텍스트가 있으므로 장식(`aria-hidden`)
- 색 팔레트는 `tests/unit/art.test.js`가 검사해요
