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
    name: '1688 직접구매 서비스',
    company: 'Super-Label',
    homeSummary: '상품 조회부터 결제, 주문 현황 확인까지 구매 화면을 기획하고 프론트엔드를 혼자 개발했습니다.',
    description: '사업자가 중국 도매 플랫폼 1688의 상품을 골라 직접 결제하고 주문 상태를 확인하는 서비스입니다.',
    decision: '상품 상세에서 고른 옵션과 수량을 결제할 때 다시 입력할 필요가 없도록 했습니다.',
    role: '구매 화면 상세 기획 · 프론트엔드 단독 개발 · 출시 후 운영',
    questions: ['다음 화면에 어떤 값을 넘겨야 할까?', '달러로 얼마를 충전해야 할까?'],
    details: {
      milestone: '2025년 2월',
      guide: { label: '상품 검색과 장바구니 담기 가이드', href: 'https://super-label.com/blog/step1-1688-product-search' },
      sections: [
        {
          id: 'implementation',
          title: '상품 옵션과 수량 관리',
          paragraphs: [
            '기존 React 구조와 디자인 시안을 살펴보고 화면마다 필요한 입력값과 다음 화면에 넘길 값을 정했습니다. 상품 조회와 장바구니, 충전·결제, 주문 현황 화면을 혼자 구현했습니다.',
            '상품 상세에서 고른 옵션과 수량은 Zustand로 관리했습니다. 입력을 중단해도 임시 저장한 상품을 다시 불러올 수 있게 했습니다.',
          ],
        },
        {
          id: 'funding',
          title: '위안화 상품값과 달러 충전액',
          paragraphs: [
            '위안화 상품값에 환율을 적용해 결제에 필요한 달러 충전액을 계산했습니다. 이진 부동소수점 오차를 줄이려고 big.js로 10진수 연산을 하고 충전 요청 전에 최종 금액을 검증했습니다.',
          ],
        },
        {
          id: 'result',
          title: '출시 후 상품 조회 오류 수정',
          paragraphs: [
            '출시 전 테스트에서 받은 의견을 반영했습니다. 상품 조회부터 결제, 주문 현황 확인까지 담은 구매 화면은 2025년 2월에 공개됐습니다.',
            '출시 뒤에는 외부 인증이 만료되거나 상품 조회에 실패해도 로딩이 끝나지 않는 문제가 있었습니다. 조회에 실패하면 대기를 끝내 고객이 화면을 벗어날 수 있도록 고쳤습니다.',
          ],
        },
        {
          id: 'mobile',
          title: '모바일 장바구니 개선',
          paragraphs: [
            '장바구니의 상품 선택, 옵션 수정과 주문 금액 확인 화면을 휴대폰에 맞게 구성했습니다. 선택한 상품으로 주문서를 만드는 흐름도 모바일에서 이용할 수 있도록 개선했습니다.',
          ],
        },
        {
          id: 'onboarding',
          title: '가입과 계정 연동 가이드',
          paragraphs: [
            '2026년 7월에 사용성 테스트를 제안했습니다. 처음 쓰는 고객들과 가입부터 출고 신청까지 함께 해 보니 1688·알리페이·월드퍼스트에 가입하고 계정을 연동할 때 다음 단계를 찾기 어려웠습니다. 8월에는 가입부터 계정번호 등록까지 한 단계씩 안내하는 가이드를 추가했습니다.',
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
    number: '03',
    name: '도매 의류 사입 서비스',
    company: 'Super-Label',
    homeSummary: '상품과 판매처를 검색하고 주문·결제하는 화면을 구현했습니다.',
    description: '2025년 초기 구축과 2026년 재구축에 참여했습니다. 의류를 사입하는 고객이 상품과 판매처를 찾아 주문하고 결제하는 화면을 만들었습니다.',
    role: '상품·판매처 검색 및 주문·결제 화면 개발',
    questions: [],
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
