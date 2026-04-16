# 한화 AI 인력사무소

자연어 BI 웹앱 — "대빵"(편집장 에이전트)이 5명의 AI 직원(리서처 에이전트)에게 보험/투자 CSV 데이터를 분석시키는 B급 감성 한국어 서비스입니다.

## 빠른 시작

```bash
# 1. 의존성 설치
npm install

# 2. 환경변수 설정
cp .env.example .env
# .env 파일에 GEMINI_API_KEY 입력

# 3. 개발 서버 실행
npm run dev
# http://localhost:3000
```

## 기술 스택

- **Backend** — Node.js, Express
- **AI** — Google Gemini 2.5 Flash (`@google/generative-ai`)
- **Frontend** — Vanilla JS, Chart.js, marked.js
- **Data** — PapaParse로 CSV 파싱, 인메모리 캐싱
- **배포** — Vercel

## 아키텍처

### 백엔드 파이프라인: Planner → Researchers → Editor

모든 흐름은 SSE 스트리밍(`POST /api/query-stream`)으로 처리됩니다.

```
사용자 질문
    │
    ▼
 Planner (질문 분석 & 라우팅)
    │
    ▼
 Researchers (순차 실행, 1.5초 간격)
    ├── product.js    → products_catalog.csv
    ├── policy.js     → customer_profiles / policy_headers / policy_coverages
    ├── loss-ratio.js → loss_ratio_timeseries.csv
    ├── investment.js → 투자 관련 6개 CSV
    └── lazy.js       → 사전 작성된 개그 응답 (API 호출 없음)
    │
    ▼
 Editor (결과 종합 → 최종 답변 + 차트 추천)
```

### 주요 모듈

| 모듈 | 역할 |
|------|------|
| `api/lib/gemini.js` | Gemini API 래퍼, JSON 구조화 출력 |
| `api/lib/csv-loader.js` | CSV 로드 & 인메모리 캐싱 |
| `api/lib/researcher.js` | 리서처 실행기 (대형 CSV 자동 truncate) |
| `api/lib/planner.js` | 질문 라우팅 & 거부 판단 |
| `api/lib/editor.js` | 리서처 결과 종합 & 최종 답변 생성 |
| `api/prompts/*.txt` | 한국어 시스템 프롬프트 |

### 프론트엔드

| 파일 | 역할 |
|------|------|
| `public/js/api.js` | SSE 스트리밍 클라이언트 |
| `public/js/cards.js` | 5명 직원 카드 UI & 콘솔 로그 시뮬레이션 |
| `public/js/app.js` | 메인 오케스트레이터 |
| `public/js/answer.js` | 편집장 결과 렌더링 (마크다운) |
| `public/js/chart.js` | Chart.js 래퍼 (다크 네온 팔레트) |

### SSE 이벤트 프로토콜

`status` · `plan` · `refused` · `researcher_start` · `researcher_skip` · `researcher_done` · `researcher_error` · `editor_start` · `editor_done` · `done` · `error`

## 데이터

CSV 파일은 `data/` 디렉토리에 위치합니다.

| 파일 | 내용 |
|------|------|
| `products_catalog.csv` | 보험 상품 카탈로그 |
| `customer_profiles.csv` | 고객 프로필 |
| `policy_headers.csv` | 보험 계약 헤더 |
| `policy_coverages.csv` | 보험 담보 내역 |
| `loss_ratio_timeseries.csv` | 손해율 시계열 |
| `investment_products.csv` | 투자 상품 |
| `nav_timeseries.csv` | 기준가 시계열 |
| `market_benchmarks.csv` | 시장 벤치마크 |
| `customer_holdings.csv` | 고객 보유 현황 |
| `risk_profiles.csv` | 위험 프로필 |
| `transactions.csv` | 거래 내역 |

## Rate Limiting

Gemini 무료 티어 제한(5 RPM)에 맞춰 리서처를 **순차 실행**(1.5초 간격)합니다. Planner 1회 + 리서처 최대 4회 + Editor 1회 = 최대 6 API 호출/질문.

## 환경변수

| 변수 | 설명 |
|------|------|
| `GEMINI_API_KEY` | Google Gemini API 키 |

## 라이선스

Private
