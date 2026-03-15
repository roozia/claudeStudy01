# Life Hub Project Guide for Claude Code

이 문서는 React 프론트엔드와 Spring Boot 백엔드로 구성된 **Life Hub** 애플리케이션의 구조와 구현 내용을 정리한 가이드입니다.

## 1. 프로젝트 개요
Life Hub는 사용자에게 실시간 날씨 기반 쇼핑 추천, 인생 명언 및 도서 연동, 그리고 행운의 로또 번호 생성 서비스를 제공하는 웹 애플리케이션입니다.

## 2. 기술 스택
- **Frontend**: React 19, Vite, Tailwind CSS, Lucide React, Motion (Framer Motion)
- **Backend**: Java 17+, Spring Boot 3.x, Spring Web, RestTemplate/WebClient
- **APIs**: 기상청 초단기예보 API, 네이버 지도 API, 쿠팡 파트너스/yes24 (URL 연동)

## 3. 아키텍처
- **Frontend (Port 5173)**: UI 렌더링 및 사용자 인터랙션 담당. 백엔드 API(`/api/**`)를 호출합니다.
- **Backend (Port 8080)**: 외부 API(기상청)와의 통신을 대행(Proxy)하고 비즈니스 로직을 처리합니다. CORS 설정을 통해 프론트엔드와 통신합니다.

## 4. 주요 기능별 구현 로직

### A. 날씨 & 쇼핑 추천 (WeatherMenu)
1. **위치 정보**: 브라우저 Geolocation API로 위도/경도를 획득합니다.
2. **좌표 변환**: 위/경도를 기상청 격자 좌표(nx, ny)로 변환합니다 (`dfs_xy_conv` 로직).
3. **API 호출**: 백엔드의 `/api/weather` 엔드포인트를 호출합니다.
4. **추천 로직**: 받아온 기온(T1H)에 따라 4가지 카테고리(Hot, Warm, Cool, Cold)로 분류하여 쇼핑 키워드를 매칭합니다.

### B. 인생 명언 & 도서 (QuotesMenu)
1. **명언 생성**: 클라이언트 사이드에서 엄선된 명언 리스트 중 랜덤하게 하나를 선택합니다.
2. **도서 연동**: 선택된 명언의 저자 또는 관련 키워드로 교보문고 검색 URL을 생성하여 연결합니다.

### C. 행운의 로또 (LottoMenu)
1. **번호 생성**: 1~45 사이의 중복되지 않는 숫자 6개를 랜덤 추출합니다.
2. **광고 로직**: 첫 번째 시도는 즉시 생성하며, 두 번째 시도부터는 3~5초의 가상 광고 타이머가 작동한 후 번호를 공개합니다.

## 5. 백엔드(Spring Boot) 주요 엔드포인트
- `GET /api/weather`: 기상청 API를 호출하여 결과를 반환합니다.
    - Query Params: `nx`, `ny`, `baseDate`, `baseTime`
- `CORS Configuration`: 프론트엔드 도메인에 대해 허용 설정이 필요합니다.

## 6. 실행 방법
### Backend
```bash
cd backend
./mvnw spring-boot:run
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```