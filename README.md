# 버드나무 Web

다양한 주제의 재판을 살펴보고, 선택지에 투표한 뒤 의견을 나누는 커뮤니티 서비스입니다.

[배포 서비스 열기](https://birdnamu.vercel.app/)

## 주요 기능

- **회원**: 회원가입, 로그인 및 계정 관리
- **재판**: 재판 글 작성, 카테고리별 조회 및 검색
- **투표**: 선택지 투표 및 투표 후 결과 확인
- **의견** — 의견·답글 작성, 내 의견 수정·삭제, 좋아요
- **피드** — 인기 게시물과 미투표 재판 중심의 숏폼 탐색
- **마이페이지** — 프로필, 내가 쓴 글과 댓글, 좋아요, 내 투표 목록, 대표 칭호

## 기술 스택

- React
- TypeScript
- Vite
- Tailwind CSS
- npm
- Oxlint

## 프로젝트 시작하기

### 1. 사전 준비

Node.js 22.12 이상(22 LTS 권장)과 npm이 필요합니다. Vite는 Node.js 20.19 이상인 20.x에서도 실행할 수 있습니다.

설치 여부와 버전은 다음 명령어로 확인할 수 있습니다.

```bash
node --version
npm --version
```

### 2. 저장소 클론

```bash
git clone https://github.com/UMC-Hackathon-11th-A/web.git
cd web
```

### 3. 환경 변수 설정

예제 파일을 복사해 로컬 환경 변수 파일을 만듭니다.

```bash
cp .env.example .env.local
```

로컬 개발에서는 Vite 개발 서버가 `/api` 요청을 백엔드로 넘겨 줍니다(프록시). 요청이 같은 출처로 나가므로 CORS 설정 없이 로그인 쿠키와 `Authorization` 헤더가 전달됩니다. `.env.local`의 `DEV_API_PROXY_TARGET`에 백엔드 주소를 적고, `VITE_API_BASE_URL`은 비워 둡니다. 로컬 백엔드를 실행하는 경우 기본값을 사용합니다.

```env
VITE_API_BASE_URL=
DEV_API_PROXY_TARGET=http://localhost:8080
```

| 변수 | 쓰는 곳 | 설명 |
| --- | --- | --- |
| `VITE_API_BASE_URL` | 개발 중 브라우저 | API 직접 요청용 주소. 로컬 프록시를 쓰면 비웁니다. 운영 빌드는 같은 출처의 /api를 요청합니다. |
| `DEV_API_PROXY_TARGET` | 로컬 개발 서버 | `/api` 요청을 넘길 백엔드 주소. 운영 빌드에는 쓰이지 않습니다. |

환경 변수를 수정한 뒤에는 로컬 개발 서버를 다시 실행합니다. 운영 요청 경로는 아래 배포 기준을 따릅니다.

### 4. 의존성 설치

```bash
npm ci
```

### 5. 개발 서버 실행

```bash
npm run dev
```

터미널에 표시되는 로컬 주소로 접속합니다.

### 6. 프로덕션 빌드

```bash
npm run build
```

### 7. 코드 검사

```bash
npm run lint
```

### 8. Vercel 배포

Vercel 프로젝트 설정은 아래와 같습니다.

| 항목 | 값 |
| --- | --- |
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm ci` |

Vercel 배포에서는 브라우저가 웹과 같은 출처의 `/api`를 호출합니다. Vercel은 이를 HTTPS 백엔드로 전달합니다. 이전에 등록한 `VITE_API_BASE_URL`은 운영 빌드에서 쓰지 않습니다. `DEV_API_PROXY_TARGET`은 로컬 개발 서버에서만 사용합니다.

저장소 루트의 `vercel.json`에는 API 전달 규칙이 화면 경로보다 먼저 적용됩니다. `/api/...`는 백엔드로 전달하며 Vercel CDN에서 캐시하지 않습니다. `/login`, `/settings` 같은 웹 경로는 `index.html`로 열고 정적 파일은 그대로 제공됩니다. 배포 후에는 모바일에서 로그인 직후 이동과 새로고침 뒤의 `POST /api/auth/refresh`를 확인합니다.

## 폴더 구조

```text
web/
├── public/                    # 정적 파일
├── src/
│   ├── app/
│   │   └── routes/            # 라우팅 설정
│   ├── assets/                # 이미지, 아이콘 등
│   ├── features/              # 기능별 코드
│   │   ├── auth/              # 인증 및 계정
│   │   ├── court/             # 재판 글, 카테고리, 재판 정보
│   │   ├── vote/              # 투표 및 결과
│   │   ├── opinion/           # 의견 및 좋아요
│   │   ├── feed/              # 홈 및 숏폼 피드
│   │   └── mypage/            # 마이페이지 및 내 활동
│   ├── pages/                 # 화면 단위 컴포넌트
│   ├── shared/                # 여러 기능에서 사용하는 공통 코드
│   │   ├── api/               # 공통 API 설정
│   │   ├── components/        # 공통 UI 및 레이아웃
│   │   ├── hooks/             # 공통 훅
│   │   ├── styles/            # 공통 스타일
│   │   ├── types/             # 공통 타입
│   │   └── utils/             # 공통 함수
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── CONTRIBUTING.md            # 협업 규칙
├── README.md
├── package.json
├── package-lock.json
├── vercel.json                # 경로 직접 접속을 위한 설정
└── vite.config.ts
```

### 코드 배치 기준

- 기능 전용 코드는 해당 `features/` 폴더에 둡니다.
- 여러 기능에서 사용하는 범용 코드는 `shared/`에 둡니다.
- 여러 기능을 조합한 화면은 `pages/`에 둡니다.
- 기능별 API, 컴포넌트, 훅, 타입 폴더는 필요할 때 추가합니다.
- 다른 기능에서 재사용하더라도 특정 도메인에 속한 코드는 해당 기능 폴더에서 관리할 수 있습니다.
- 빈 폴더는 Git에서 추적할 수 있도록 `.gitkeep`을 사용합니다.

## 개발자별 주요 담당 기능

| 담당자 | 주요 기능 |
| --- | --- |
| 제온 | 회원가입, 로그인 및 계정 설정 |
| 욱 | 재판 글, 카테고리, 목록 및 검색 |
| 제니 | 투표, 결과 공개 및 재판 상세 |
| 국 | 의견 및 좋아요 |
| 레드 | 홈, 숏폼 및 마이페이지 활동 집계 |

각 개발자는 담당 기능의 화면과 API를 함께 개발하며, 공통 데이터와 응답 형식은 팀원들과 합의합니다.

## 협업 규칙

브랜치 전략, 커밋 컨벤션, 코딩 컨벤션 및 PR 규칙은
[CONTRIBUTING.md](./CONTRIBUTING.md)를 참고해 주세요.

일반적인 작업 흐름은 다음과 같습니다.

```text
develop → 작업 브랜치 → PR 및 리뷰 → develop
```

## 관련 저장소

- [백엔드 저장소](https://github.com/UMC-Hackathon-11th-A/server)
- [배포 Swagger](https://api.umc-dopamine-a.p-e.kr/swagger-ui/index.html)
