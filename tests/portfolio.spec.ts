import { expect, test } from '@playwright/test';
import { homeWaterIntroKey } from '../src/lib/opening';

const homeIntro = '고객이 복잡한 일을 화면에서 끝낼 수 있게 순서와 예외를 설계합니다.';

const commerceCases = [
  ['1688-direct-purchase', '1688 상품 직접구매', 'Zustand'],
  ['delivery-logistics', '배송·물류 신청 서비스', '입고 상태를 확인합니다'],
  ['style-label', '도매 의류 사입 서비스', '2026년 재구축'],
] as const;

const loginCase = ['frontend-reliability', '확장 프로그램 응답 지연과 로그인 복구', '5초 안에 응답이 없으면'] as const;
const singleLineDiagram = ['single-line-diagram', '전력 설비 단선결선도', '라이브러리를 비교해 JointJS'] as const;
const smartGrid = ['smart-grid', '도시형 스마트 그리드 웹사이트', 'Vue 3와 Pinia'] as const;
const allCases = [...commerceCases, loginCase, singleLineDiagram, smartGrid] as const;
const roleKeywords = {
  '1688-direct-purchase': /기획.*개발.*운영/,
  'delivery-logistics': /출고.*이동 규칙/,
  'style-label': /검색|탐색/,
  'frontend-reliability': /Sentry/,
  'single-line-diagram': /라이브러리 선정/,
  'smart-grid': /차트/,
};

// First-time visits are tested in intro.spec.ts.
test.beforeEach(async ({ page }) => {
  await page.addInitScript((key) => sessionStorage.setItem(key, '1'), homeWaterIntroKey);
});

test('홈에서 직접 맡은 일과 경력을 읽고 사례를 둘러본다', async ({ page, baseURL }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('임재혁');
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
  await expect(page.locator('canvas, [data-theme-toast]')).toHaveCount(0);
  await expect(page.getByRole('button', { name: '테마 선택', exact: true })).toBeVisible();
  await expect(page.locator('.portfolio-intro')).toHaveText(homeIntro);
  await expect(page.getByRole('heading', { name: '1688 상품 직접구매', exact: true })).toBeInViewport();
  const work = page.locator('#projects');
  await page.getByRole('link', { name: '주요 작업 보기', exact: true }).click();
  await expect(work.getByRole('heading', { name: '주요 작업', exact: true })).toBeInViewport();
  await expect(work.getByRole('heading', { level: 3 })).toHaveText(['Super-Label', 'EIPGRID']);
  await expect(work.getByRole('heading', { level: 4 })).toHaveCount(allCases.length);
  for (const [slug, name] of allCases) {
    const card = work.locator('#work-' + slug);
    await expect(card.getByRole('heading')).toHaveText(name);
    await expect(card.getByRole('link', { name, exact: true }))
      .toHaveAttribute('href', new URL(`projects/${slug}/`, baseURL).pathname);
  }
  await expect(work.getByRole('link')).toHaveCount(allCases.length);
  await expect(page.getByRole('main').getByRole('link', { name: /GitHub/ })).toHaveAttribute('href', /^https:\/\/github\.com\/harmon96\/?$/i);
  await expect(page.getByRole('main').getByRole('link', { name: /Velog/ })).toHaveAttribute('href', 'https://velog.io/@harmon/posts');
  await expect(page.locator('main a[href="mailto:jaehyeok1584@gmail.com"]')).toBeVisible();
  const purchase = work.getByRole('link', { name: '1688 상품 직접구매', exact: true });
  await purchase.click();
  await expect(page.locator('#implementation figcaption')).toHaveText('옵션과 수량이 이어지는 두 화면');
  await expect(page.getByRole('main').getByText('Zustand')).toBeVisible();
  await page.getByRole('link', { name: /다음 작업.*배송·물류 신청 서비스/ }).click();
  await expect(page).toHaveURL(new URL('projects/delivery-logistics/', baseURL).href);
  await expect(page.locator('#implementation figcaption')).toHaveText('같은 트래킹 번호로 묶인 상품의 이동 규칙');
  await expect(page.getByRole('heading', { level: 2, name: '입고 오류가 섞인 묶음' })).toBeVisible();
  await page.getByRole('link', { name: /다음 작업.*도매 의류 사입 서비스/ }).click();
  await expect(page).toHaveURL(new URL('projects/style-label/', baseURL).href);
  await expect(page.getByRole('heading', { name: '도매 의류 사입 서비스', exact: true })).toBeInViewport();
  const footer = page.getByRole('contentinfo');
  await expect(footer.getByRole('link', { name: /GitHub/ })).toHaveAttribute('href', /^https:\/\/github\.com\/harmon96\/?$/i);
  await expect(footer.getByRole('link', { name: /Velog/ })).toHaveAttribute('href', 'https://velog.io/@harmon/posts');
  await expect(footer.locator('a[href="mailto:jaehyeok1584@gmail.com"]')).toBeVisible();

  await expect(page.getByRole('link', { name: /3D 전시/ })).toHaveCount(0);
  await expect(page.locator('a[href*="/playground/"], img[src*="exhibition-still"]')).toHaveCount(0);
});

test('이전 전시 주소는 작업 목록 또는 해당 사례를 열고 북마크를 유지한다', async ({ page, baseURL }) => {
  await page.goto('./playground/');
  await expect(page).toHaveURL(new URL('#projects', baseURL).href);
  await expect(page.getByRole('heading', { name: '주요 작업' })).toBeInViewport();
  await page.goto('./playground/#work-delivery-logistics');
  await expect(page).toHaveURL(new URL('#work-delivery-logistics', baseURL).href);
  for (const [slug, name] of [...commerceCases, smartGrid]) {
    await page.goto(`./playground/projects/${slug}/?source=bookmark#result`);
    await expect(page).toHaveURL(new URL(`projects/${slug}/?source=bookmark#result`, baseURL).href);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
    await expect(page.locator('#result')).toBeVisible();
  }
});

for (const [slug, name, excerpt] of allCases) {
  test(name + ': 직접 접근과 새로고침 후 본문을 읽고 목록으로 돌아간다', async ({ page, baseURL }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    const response = await page.goto('./projects/' + slug + '/');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(name + ' — 임재혁의 프로젝트');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
    await expect(page.getByRole('main').getByText(excerpt)).toBeVisible();
    const company = slug === 'smart-grid' || slug === 'single-line-diagram' ? 'EIPGRID' : 'Super-Label';
    const header = page.getByRole('article').locator('header');
    const fact = (label: string) => header.locator('dl > div')
      .filter({ has: page.getByText(label, { exact: true }) }).getByRole('definition');
    await expect(fact('소속')).toHaveText(company);
    await expect(fact('담당 범위')).toHaveText(roleKeywords[slug]);
    await expect(page.locator('canvas')).toHaveCount(0);
    await expect(page.getByRole('button', { name: '테마 선택', exact: true })).toBeVisible();
    for (const anchor of ['scope', 'context', 'implementation', 'result']) {
      await expect(page.locator('#' + anchor)).toHaveCount(1);
    }
    if (slug === '1688-direct-purchase' || slug === 'delivery-logistics') {
      const decision = header.locator('.case-decision');
      await expect(decision).toBeInViewport();
      const facts = (await header.locator('.project-facts').boundingBox())!;
      const diagram = (await page.locator('#implementation .case-diagram').boundingBox())!;
      expect(facts.y + facts.height).toBeLessThan(diagram.y);
      await expect(fact('서비스 이용 가이드').getByRole('link')).toHaveAttribute('href', /^https:\/\/super-label\.com\/blog\//);
      await expect(page.locator('#implementation').getByRole('heading', { level: 2 })).toBeVisible();
      await expect(page.locator('#result').getByRole('heading', { level: 2 })).toBeVisible();
    }
    if (slug === '1688-direct-purchase') {
      await expect(fact('출시')).toHaveText('2025년 2월');
      await expect(page.locator('#funding').getByRole('heading', { name: '위안화 상품값과 달러 충전액' })).toBeVisible();
    }
    await page.getByRole('link', { name: '주요 작업으로', exact: true }).click();
    await expect(page).toHaveURL(new URL('#projects', baseURL).href);
    await expect(page.locator('#projects')).toBeInViewport();
    expect(errors).toEqual([]);
  });
}

test('홈에서 경력 앵커로 이동하고 뒤로가기로 작업 목록에 복귀한다', async ({ page }) => {
  await page.goto('./#projects');
  const careerLink = page.getByRole('navigation', { name: '주요 메뉴' }).getByRole('link', { name: '경력', exact: true });
  await careerLink.click();
  await expect(page).toHaveURL(/#experience$/);
  await expect(page.getByRole('heading', { name: '경력', exact: true })).toBeInViewport();
  await expect(careerLink).toHaveAttribute('aria-current', 'location');
  await expect.poll(() => page.evaluate(() => {
    const scale = new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.reading-progress')!).transform).a;
    return Math.abs(scale - scrollY / (document.documentElement.scrollHeight - innerHeight));
  })).toBeLessThan(.01);
  await page.goBack();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator('#projects')).toBeInViewport();
});

test('320~1440px 화면에서 대표 사례 제목을 먼저 읽고 조작이 잘리지 않는다', async ({ page }) => {
  for (const [width, height] of [[320, 568], [390, 664], [768, 900], [1024, 900], [1280, 720], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    for (const path of ['./', './projects/delivery-logistics/']) {
      await page.goto(path);
      if (path === './') {
        const firstCase = page.locator('.featured-work').first();
        await expect(firstCase.getByRole('heading')).toBeInViewport();
        const ordering = await firstCase.evaluate(card => ({
          titleBottom: card.querySelector('h4')!.getBoundingClientRect().bottom,
          thumbnailTop: card.querySelector('.case-preview')!.getBoundingClientRect().top,
        }));
        expect(ordering.titleBottom).toBeLessThan(ordering.thumbnailTop);
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
      for (const button of await page.locator('button:visible').all()) {
        const box = await button.boundingBox();
        expect(box?.width).toBeGreaterThanOrEqual(24);
        expect(box?.height).toBeGreaterThanOrEqual(24);
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
      }
    }
  }
});

test('JavaScript 없이도 홈에서 사례를 읽고 작업 목록으로 돌아간다', async ({ browser, baseURL, viewport, isMobile }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport, isMobile, hasTouch: isMobile });
  const page = await context.newPage();
  await page.goto(baseURL!);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', await page.title());
  const homeDescription = await page.locator('meta[name="description"]').getAttribute('content');
  expect(homeDescription).toBe(`프로덕트 개발자 임재혁입니다. ${homeIntro}`);
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', homeDescription!);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /portfolio-cover\.jpg\?v=[0-9a-f]{12}$/);
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', '프로덕트 개발자 임재혁의 파란색 포트폴리오 표지');
  await page.locator('#projects').getByRole('link', { name: '1688 상품 직접구매', exact: true }).click();
  await page.getByRole('link', { name: '주요 작업으로', exact: true }).press('Enter');
  await expect(page).toHaveURL(new URL('#projects', baseURL).href);
  await page.goto('./playground/');
  await expect(page).toHaveURL(new URL('#projects', baseURL).href);
  await page.goto('./playground/projects/1688-direct-purchase/');
  await expect(page).toHaveURL(new URL('projects/1688-direct-purchase/', baseURL).href);
  const canonicalPath = new URL('projects/1688-direct-purchase/', baseURL).pathname;
  await expect(page.locator('link[rel="canonical"]'))
    .toHaveJSProperty('href', new URL(canonicalPath, process.env.PORTFOLIO_SITE_ORIGIN ?? baseURL).href);
  for (const [slug, name, excerpt] of allCases) {
    await page.goto(new URL(`projects/${slug}/`, baseURL).href);
    await expect(page).toHaveTitle(`${name} — 임재혁의 프로젝트`);
    await expect(page.getByRole('main').getByText(excerpt)).toBeVisible();
    const summary = await page.locator('meta[name="description"]').getAttribute('content');
    expect(summary).toMatch(/\S/);
    expect(await page.locator('meta[property="og:description"]').getAttribute('content')).toBe(summary);
  }
  await context.close();
});

test('올바른 정적 경로·자산·404와 깨지지 않은 앵커', async ({ page, request, baseURL }) => {
  const response = await page.goto(new URL('missing-page/', baseURL).href);
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('페이지를 찾을 수 없습니다');
  await page.getByRole('link', { name: '주요 작업 보기', exact: true }).click();
  await expect(page).toHaveURL(new URL('#projects', baseURL).href);
  for (const path of ['./', ...allCases.map(([slug]) => `./projects/${slug}/`)]) {
    await page.goto(path);
    expect(await page.locator('h1').count()).toBe(1);
    const brokenAnchors = await page
      .locator('a[href^="#"]')
      .evaluateAll((links) =>
        links
          .filter((link) => !document.getElementById(link.getAttribute('href')!.slice(1)))
          .map((link) => link.getAttribute('href')),
      );
    expect(brokenAnchors).toEqual([]);
    const resources = await page
      .locator('link[rel="stylesheet"], script[src], link[rel="icon"]')
      .evaluateAll((elements) =>
        elements.map((el) => el.getAttribute('href') ?? el.getAttribute('src')),
      );
    for (const resource of resources)
      expect((await request.get(new URL(resource!, page.url()).href)).status()).toBe(200);
  }
});
