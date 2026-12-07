export type Project = {
  slug: string;
  number: string;
  name: string;
  company: 'Super-Label' | 'EIPGRID';
  description: string;
  decision?: string;
  role: string;
  questions: string[];
  homeSummary?: string;
  details?: {
    milestone?: string;
    guide?: { label: string; href: string };
    sections: { id: string; title: string; paragraphs: string[] }[];
  };
};

const role = '프로덕트 개발자';
const intro = '고객이 복잡한 일을 화면에서 끝낼 수 있게 순서와 예외를 설계합니다.';

export const profile = {
  name: '임재혁',
  role,
  intro,
  description: `${role} 임재혁입니다. ${intro}`,
  links: [
    { label: 'GitHub', href: 'https://github.com/Harmon96' },
    { label: 'Velog', href: 'https://velog.io/@harmon/posts' },
    { label: '이메일', href: 'mailto:jaehyeok1584@gmail.com' },
  ],
  careers: [
    {
      company: 'Super-Label',
      period: '2024.10–현재',
      role: 'Frontend Engineer',
      description: [
        '1688 직접구매의 상세 기획과 프론트엔드 개발, 출시 후 운영을 맡았습니다. 배송 신청 화면을 개편하고 의류 사입 서비스의 초기 구축과 재구축에 참여했습니다.',
      ],
    },
    {
      company: 'EIPGRID',
      period: '2021.12–2024.10',
      role: 'Frontend Engineer',
      description: [
        '전력 사용량 대시보드와 설비 도면을 보여 주는 화면을 개발했습니다. Webpack에서 Vite로 전환하자고 제안하고 동료와 작업을 나눠 진행했습니다.',
      ],
    },
  ],
};

export const projects: Project[] = [
  {
    slug: '1688-direct-purchase',
    number: '01',
    name: '1688 상품 직접구매',
    company: 'Super-Label',
    homeSummary: '상품 조회부터 충전·결제까지 구매 화면의 상세 기획과 프론트엔드 개발을 맡았습니다.',
    description: '사업자가 중국 도매 플랫폼 1688의 상품을 직접 주문하는 서비스입니다.',
    decision: '상품 상세에서 고른 옵션과 수량을 장바구니와 결제 화면에서도 이어 쓸 수 있게 했습니다.',
    role: '구매 화면 상세 기획 · 프론트엔드 단독 개발 · 출시 후 운영',
    questions: ['다음 화면에 어떤 값을 넘겨야 할까?', '달러로 얼마를 충전해야 할까?'],
    details: {
      milestone: '2025년 2월',
      guide: { label: '상품 검색과 장바구니 담기 가이드', href: 'https://super-label.com/blog/step1-1688-product-search' },
      sections: [
        {
          id: 'implementation',
          title: '구매 단계마다 이어지는 선택',
          paragraphs: [
            '기존 React 구조와 디자인 시안을 바탕으로 상품 조회부터 충전·결제까지 화면별로 받을 입력과 다음 화면에 넘길 값을 정했습니다. 구매 화면의 프론트엔드는 혼자 구현했습니다.',
            '상품 상세에서 고른 옵션과 수량은 Zustand로 관리했습니다. 입력을 중단해도 임시 저장한 상품을 다시 불러올 수 있게 했습니다.',
          ],
        },
        {
          id: 'funding',
          title: '위안화 상품값과 달러 충전액',
          paragraphs: [
            '위안화 상품값을 바탕으로 결제에 필요한 달러 충전액을 계산했습니다. 환율을 적용할 때는 이진 부동소수점 오차를 줄이려고 big.js로 10진수 연산을 했습니다.',
          ],
        },
        {
          id: 'result',
          title: '출시 후 상품 조회 오류',
          paragraphs: [
            '출시 후 외부 인증이 만료되거나 상품 조회에 실패하면 로딩이 끝나지 않는 경우가 있었습니다. 이때 로딩을 종료하고 고객이 조회 화면을 벗어날 수 있게 고쳤습니다.',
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
    homeSummary: '배송 신청 중 같은 트래킹 번호의 상품이 따로 옮겨지지 않도록 했습니다.',
    description: '배송할 상품을 등록한 뒤 배송 유형을 선택해 출고를 신청하는 서비스입니다.',
    decision: '같은 트래킹 번호의 상품은 함께 옮기고, 입고 오류가 하나라도 있으면 묶음 전체를 원래 목록에 남깁니다.',
    role: '등록·분류·출고 화면 구현 · 상품 이동 규칙 설계',
    questions: ['상품 하나를 끌었을 때 무엇을 함께 옮길까?', '묶음 안에 이동할 수 없는 상품이 있으면 어떻게 할까?'],
    details: {
      guide: { label: '일반 화물 출고 신청 가이드', href: 'https://super-label.com/blog/general-freight-shipping-application' },
      sections: [
        {
          id: 'implementation',
          title: '같은 트래킹 번호의 상품은 한 묶음으로',
          paragraphs: [
            '목록에서 상품 하나를 드래그하면 같은 트래킹 번호의 상품을 찾아 한 묶음으로 옮깁니다. 이동 버튼에도 같은 규칙을 적용했습니다.',
          ],
        },
        {
          id: 'result',
          title: '입고 오류가 섞인 묶음',
          paragraphs: [
            '합배송 목록으로 옮기기 전에 묶음 전체의 입고 상태를 확인합니다. 입고 오류가 하나라도 있으면 어느 상품도 옮기지 않습니다.',
            '회귀 테스트에서는 이동 버튼과 드래그 각각으로 정상 상품만 있는 묶음은 모두 옮겨지고 입고 오류가 섞인 묶음은 그대로 남는지 확인했습니다.',
          ],
        },
      ],
    },
  },
  {
    slug: 'style-label',
    number: '04',
    name: '도매 의류 사입 서비스',
    company: 'Super-Label',
    homeSummary: '상품과 판매처를 검색하고 주문·결제하는 화면을 구현했습니다.',
    description: '2025년 초기 구축과 2026년 재구축에 참여했습니다. 의류를 사입하는 고객이 상품과 판매처를 찾아 주문하고 결제하는 화면을 만들었습니다.',
    role: '상품·판매처 검색 및 주문·결제 화면 개발',
    questions: [],
  },
  {
    slug: 'frontend-reliability',
    number: '03',
    name: '확장 프로그램 응답 지연과 로그인 복구',
    company: 'Super-Label',
    homeSummary: '확장 프로그램이 응답하지 않으면 5초 뒤 대기를 끝내고 홈으로 돌아가도록 고쳤습니다.',
    description: '브라우저 확장 프로그램이 응답하지 않으면 웹 로그인 화면에서 로딩이 끝나지 않았습니다.',
    role: '로그인 예외 처리 · Sentry 오류 분류 · 회귀 검증',
    questions: ['웹에서 확장 프로그램을 얼마나 기다릴까?', '대기가 끝난 뒤 도착한 응답은 어떻게 다룰까?'],
    details: {
      sections: [
        {
          id: 'implementation',
          title: '응답 대기 시간 5초',
          paragraphs: [
            '정상 응답이 오면 로그인을 계속합니다. 5초 안에 응답이 없으면 대기를 끝내고 안내를 띄운 뒤 홈으로 돌아가도록 했습니다.',
          ],
        },
        {
          id: 'result',
          title: '대기가 끝난 뒤 도착한 응답',
          paragraphs: [
            '홈으로 돌아간 뒤에 응답이 와도 로그인 처리를 다시 시작하지 않도록 했습니다. 시간 초과는 Sentry에서 별도 원인으로 구분했습니다.',
          ],
        },
      ],
    },
  },
];

const singleLineDiagram: Project = {
  slug: 'single-line-diagram',
  number: '06',
  name: '전력 설비 단선결선도',
  company: 'EIPGRID',
  homeSummary: 'JointJS를 골라 설비 기호와 연결선을 표시하는 화면을 혼자 구현했습니다.',
  description: '전력 설비가 서로 어떻게 연결되는지 보여 주는 화면입니다. 라이브러리를 비교해 JointJS를 골랐고, 전달받은 설비 기호를 배치한 뒤 연결 데이터에 따라 선을 그렸습니다.',
  role: '라이브러리 선정 · 단선결선도 화면 구현',
  questions: [],
};

export const smartGrid: Project = {
  slug: 'smart-grid',
  number: '05',
  name: '도시형 스마트 그리드 웹사이트',
  company: 'EIPGRID',
  homeSummary: '웹사이트 전체 화면과 차트를 Vue 3로 구현했습니다.',
  description: '디자인 시안을 바탕으로 웹사이트 전체 화면과 데이터를 보여 주는 차트를 구현했습니다. Vue 3와 Pinia, Vite를 사용했습니다.',
  role: '페이지 구현 · 차트 개발',
  questions: [],
};

export const allProjects = [...projects, singleLineDiagram, smartGrid];
export const homeProjects = allProjects.filter((project) => project.homeSummary);
