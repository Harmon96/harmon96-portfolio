# 임재혁 — 프론트엔드 개발자

[공개 포트폴리오 보기](https://harmon96.github.io/harmon96-portfolio/)

홈에서 회사별 주요 작업과 경력을 읽을 수 있습니다. 상단의 ‘3D 전시’를 열면 프로젝트를 조형물로 둘러볼 수 있습니다. 주사위로 테마를 바꾸거나 옆의 화살표로 원하는 테마를 고를 수 있습니다.

홈 첫 방문에는 전시 조형물로 만든 무음 오프닝이 재생됩니다. ‘건너뛰기’로 바로 들어가거나 홈 하단의 ‘오프닝 다시 보기’로 다시 재생할 수 있습니다. 같은 탭에서 돌아올 때, 북마크로 본문에 바로 들어올 때, 기기의 동작 줄이기가 켜져 있을 때는 본문이 바로 열립니다.

## 실행

Node.js 22.12 이상이 필요합니다. `.nvmrc`는 Node 22를 사용합니다.

```sh
npm ci
npm run dev
```

개발: http://127.0.0.1:5173

```sh
npm run build
npm run preview
npm test
```

검증된 정적 결과 미리보기: http://127.0.0.1:4173

빌드에는 타입 검사가 포함됩니다. 홈, Playground, 각 사례와 404 페이지를 HTML로 생성한 뒤 브라우저에서 hydrate합니다. 콘텐츠는 JavaScript 실행 전에도 존재합니다. 빌드와 개발 시 동일한 `App`과 콘텐츠 데이터를 사용합니다.

## 구조

```text
src/
  content/        경력·사례와 설명용 흐름 데이터
  components/     입체 작업 공간, 상세 조형물, 레이아웃·흐름도
  scene/          Three.js 조형물, 카메라·조명·입력·리소스 수명 주기
  pages/          홈과 프로젝트 상세
  hooks/          모션 설정과 스크롤 위치 감지
  lib/            배포 기본 경로와 URL 처리
  styles.css      기존 상세 페이지와 기본 스타일
  exhibition.css  소개·경력 공통 레이아웃
  spatial.css     화면 전체의 작업 공간과 반응형
scripts/
  build.tsx       Vite 빌드와 페이지 HTML 생성
  preview.ts      실제 파일·404를 제공하는 로컬 미리보기
tests/            브라우저 기반 탐색·회귀 검증
docs/             참고 사이트와 설계 근거
```

## GitHub Pages 배포

`main`에 푸시하면 GitHub Actions가 타입 검사와 정적 빌드를 실행한 뒤 `dist/`를 GitHub Pages에 배포합니다. 로컬에서 같은 경로로 빌드와 브라우저 검사를 실행할 수 있습니다.

```sh
export PORTFOLIO_BASE_PATH=/harmon96-portfolio/
npm run build
npm test
npm run preview
```

홈과 Playground, 각 프로젝트 상세는 독립된 HTML 파일로 생성됩니다. 배포 설정은 [.github/workflows/pages.yml](.github/workflows/pages.yml)에 있습니다.

## Playground 조작

- 작품을 잡고 드래그하면 그 작품만 회전합니다. 키보드에서는 작품을 선택한 뒤 캔버스에서 방향키로 돌리고 Home 키로 처음 방향에 돌아갑니다.
- 작품, 작품 옆 이름, 전시장 아래 목록 중 어디에서 골라도 같은 작품 설명이 열립니다. Escape 또는 ‘전체 작업’으로 목록에 돌아갈 수 있습니다. 구현 기록이 있는 작품에는 ‘사례 읽기’가 표시됩니다.
- JavaScript나 WebGL을 사용할 수 없어도 실무 사례를 읽을 수 있습니다.

## 콘텐츠 관리

`src/content/portfolio.ts`에서 공개 프로필과 사례를 수정합니다. 사실 확인용 비공개 메모는 버전 관리·빌드 대상 밖인 `.private/`에 보관합니다. 회사 내부 URL과 고객 자료를 소스에 넣지 않습니다. 설정하지 않은 연락처 버튼은 렌더링하지 않습니다.

홈은 `homeSummary`가 있는 작업을 회사별로 보여줍니다. 직접구매와 배송·물류는 담당 범위, 구현 기록, 실제 화면을 볼 수 있는 공개 가이드가 있는 사례로 이어집니다. 의류 사입, 전력 설비 단선결선도, 스마트 그리드는 홈에서 요약을 읽을 수 있습니다. 상세에서 목록으로 돌아가거나 다음 작업을 열면 출발한 홈 또는 Playground의 작업 순서를 따릅니다. 기존 공유 주소도 계속 사용할 수 있습니다.

[디자인과 인터랙션 설계](docs/design-direction.md)

## 검증

`npm test`는 먼저 만들어진 `dist/`를 대상으로 Chrome을 실행합니다. Chrome이 없는 환경은 Playwright Chromium을 설치하고 `PLAYWRIGHT_CHANNEL=chromium npm test`로 실행합니다. 이 값은 테스트 전용입니다. 기본 경로가 있는 빌드를 검증하려면 같은 경로를 `PORTFOLIO_BASE_PATH`로 전달합니다.

공식 참고: [Vite 정적 배포](https://vite.dev/guide/static-deploy.html), [React renderToString](https://react.dev/reference/react-dom/server/renderToString).

로컬 시각 검토 자료는 git에서 제외된 `artifacts/spatial-review/`에 있습니다. 실제 조작 영상은 `interaction.webm`, 측정 환경과 결과는 `metrics.json`을 확인하세요.
