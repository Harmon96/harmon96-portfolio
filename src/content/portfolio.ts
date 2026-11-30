export type Project = {
  slug: string;
  number: string;
  name: string;
  company: 'Super-Label' | 'EIPGRID';
  description: string;
  role: string;
  questions: string[];
  homeSummary?: string;
  details?: {
    milestone?: string;
    guide?: { label: string; href: string };
    sections: { id: string; title: string; paragraphs: string[] }[];
  };
};

const intro = '전력 사용량 대시보드와 설비 도면을 개발했고 지금은 해외 상품 직접구매와 배송 신청 화면을 만듭니다.';

export const profile = {
  name: '임재혁',
  role: '프론트엔드 개발자',
  intro,
  description: `프론트엔드 개발자 임재혁입니다. ${intro}`,
  links: [
    { label: 'GitHub', href: 'https://github.com/Harmon96' },
    { label: 'Velog', href: 'https://velog.io/@harmon/posts' },
    { label: '이메일', href: 'mailto:jaehyeok1584@gmail.com' },
  ],
  careers: [
    {
      company: 'Super-Label',
      period: '2024.10 입사',
      role: 'Frontend Engineer',
      description: [
        '1688 직접구매 화면을 기획하고 출시 후 운영까지 맡았습니다. 배송 신청 서비스를 개편하고 의류 사입 서비스의 초기 구축과 재구축에 참여했습니다.',
      ],
    },
    {
      company: 'EIPGRID',
      period: '2021.12 — 2024.10',
      role: 'Frontend Engineer',
      description: [
        '전력 사용량 대시보드와 설비 도면을 개발했습니다. 개발 환경을 Webpack에서 Vite로 옮기자고 제안했고 전환 작업은 동료와 나눠 맡았습니다.',
      ],
    },
  ],
};

export const projects: Project[] = [
  {
    slug: '1688-direct-purchase',
    number: '01',
    name: '해외 상품 직접구매',
    company: 'Super-Label',
    homeSummary: '직접구매 서비스의 상세 기획을 맡고 프론트엔드 전체를 혼자 구현했습니다.',
    description: '사업자가 1688 상품을 직접 주문하는 서비스입니다. 상품 링크를 붙여 넣고 옵션과 수량을 고른 뒤 필요한 금액을 충전해 결제합니다.',
    role: '구매 화면 상세 기획 · 프론트엔드 단독 개발 · 출시 후 운영',
    questions: ['다음 화면에 어떤 값을 넘겨야 할까?', '달러로 얼마를 충전해야 할까?'],
    details: {
      milestone: '2025년 2월',
      guide: { label: '상품 검색·장바구니 화면 보기', href: 'https://super-label.com/blog/step1-1688-product-search' },
      sections: [
        {
          id: 'implementation',
          title: '상품 상세에서 고른 옵션과 수량',
          paragraphs: [
            '처음 받은 건 React 기본 구조와 디자인 시안이었습니다. 상품 조회부터 장바구니, 결제까지 각 화면에서 무엇을 입력하고 다음 화면에 어떤 값을 넘길지 정했습니다.',
            '상품 상세에서 고른 옵션과 수량은 주문할 때까지 필요했습니다. 두 값을 Zustand로 관리하고 입력을 중단해도 임시 저장한 상품을 다시 불러올 수 있게 했습니다.',
          ],
        },
        {
          id: 'funding',
          title: '위안화 상품값과 달러 충전액',
          paragraphs: [
            '상품값은 위안화인데 충전은 달러로 합니다. 환율을 적용해 얼마를 충전해야 하는지 보여 주는 계산기를 만들었습니다. 부동소수점 오차를 줄이려고 금액은 big.js로 계산했습니다.',
          ],
        },
        {
          id: 'result',
          title: '출시 후 상품 조회 오류',
          paragraphs: [
            '출시 후 외부 인증이 만료되거나 상품 조회에 실패했을 때 로딩이 끝나지 않는 경우가 있었습니다. 오류가 나면 로딩을 끝내고 조회 화면에서 나갈 수 있게 고쳤습니다.',
          ],
        },
      ],
    },
  },
  {
    slug: 'delivery-logistics',
    number: '02',
    name: '배송·물류 신청 서비스',
    company: 'Super-Label',
    homeSummary: '상품 등록부터 배송 유형 분류, 출고 신청까지 대부분의 화면을 구현했습니다.',
    description: '배송을 신청할 때는 등록한 상품을 배송 유형별로 나눕니다. 어느 목록으로 옮길 수 있는지, 어떤 상품을 함께 옮겨야 하는지 정해 화면에 반영했습니다.',
    role: '등록·분류·출고 화면 구현 · 상품 이동 규칙 설계',
    questions: ['상품 하나를 끌었을 때 무엇을 함께 옮길까?', '묶음 안에 이동할 수 없는 상품이 있으면 어떻게 할까?'],
    details: {
      guide: { label: '배송 분류·출고 신청 화면 보기', href: 'https://super-label.com/blog/general-freight-shipping-application' },
      sections: [
        {
          id: 'implementation',
          title: '트래킹번호가 같은 상품',
          paragraphs: [
            '디자인 시안에는 상품을 끌어 다른 목록으로 옮기는 동작이 있었습니다. 한 줄만 잡아도 같은 트래킹번호로 들어온 상품은 함께 옮겨야 했습니다.',
            '같은 트래킹번호의 상품을 찾아 한 번에 옮기는 함수를 만들었습니다. 이동 버튼과 드래그 동작에 같은 함수를 연결했습니다.',
          ],
        },
        {
          id: 'result',
          title: '입고 오류가 섞인 묶음',
          paragraphs: [
            '같은 번호로 들어온 두 상품 중 하나에 입고 오류가 있으면 둘 다 합배송으로 옮길 수 없습니다. 묶음 전체의 입고 상태를 먼저 확인해 오류가 하나라도 있으면 원래 목록에 그대로 남겼습니다.',
            '정상 상품만 있는 묶음과 입고 오류가 섞인 묶음으로 회귀 테스트를 작성했습니다. 버튼과 드래그 어느 쪽으로 옮겨도 묶음이 갈라지지 않는지 확인했습니다.',
          ],
        },
      ],
    },
  },
  {
    slug: 'frontend-reliability',
    number: '03',
    name: '확장 프로그램 로그인 오류',
    company: 'Super-Label',
    description: '확장 프로그램이 응답하지 않으면 로그인 화면에서 로딩이 계속됐습니다. 5초 안에 응답이 없으면 안내를 띄우고 홈으로 돌아가게 했습니다. 그 뒤에 도착한 응답은 무시합니다.',
    role: '로그인 예외 처리 · Sentry 오류 분류 · 회귀 검증',
    questions: ['웹에서 확장 프로그램을 얼마나 기다릴까?', '대기가 끝난 뒤 도착한 응답은 어떻게 다룰까?'],
  },
  {
    slug: 'style-label',
    number: '04',
    name: '의류 사입 커머스',
    company: 'Super-Label',
    homeSummary: '상품·스토어 검색과 주문·결제 화면을 구현했습니다. 상품 상세를 보고 돌아와도 목록에서 보던 위치를 유지합니다.',
    description: '2025년 초기 구축과 2026년 재구축에 참여해 상품·스토어 검색과 주문 화면을 만들었습니다. 상품 상세에서 목록으로 돌아오면 보던 위치에서 이어 볼 수 있게 했습니다.',
    role: '상품·스토어 탐색과 주문·결제 UI 개발',
    questions: [],
  },
];

const singleLineDiagram: Project = {
  slug: 'single-line-diagram',
  number: '06',
  name: '전력 설비 단선결선도',
  company: 'EIPGRID',
  homeSummary: '라이브러리를 비교해 JointJS를 골랐고 전달받은 설비 기호와 연결 데이터로 단선결선도를 표시하는 화면을 혼자 구현했습니다.',
  description: '단선결선도에 쓸 라이브러리를 비교해 JointJS를 골랐습니다. 전달받은 설비 기호를 배치하고 연결 데이터에 따라 기호 사이에 선을 그리는 화면을 혼자 구현했습니다.',
  role: '라이브러리 선정 · 단선결선도 화면 구현',
  questions: [],
};

export const smartGrid: Project = {
  slug: 'smart-grid',
  number: '05',
  name: '스마트 그리드',
  company: 'EIPGRID',
  homeSummary: '도시형 스마트 그리드 홈페이지의 전체 페이지와 차트를 Vue 3로 구현했습니다.',
  description: '디자인 시안을 받아 도시형 스마트 그리드 홈페이지의 전체 페이지와 차트를 만들었습니다. Vue 3와 Pinia, Vite를 사용했습니다.',
  role: '페이지 구현 · 차트 개발',
  questions: [],
};

export const allProjects = [...projects, singleLineDiagram, smartGrid];
export const homeProjects = allProjects.filter((project) => project.homeSummary);
