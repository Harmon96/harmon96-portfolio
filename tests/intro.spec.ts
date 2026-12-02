import { expect, test } from '@playwright/test';

const openingName = '포트폴리오 오프닝';
const replayName = '오프닝 다시 보기';
const openingFilm = /\/media\/portfolio-opening(?:-portrait)?\.mp4$/;

test('첫 방문 방향에 맞는 영상이 회전 후에도 끝까지 재생되고 같은 세션에서는 다시 열리지 않는다', async ({ page, baseURL, viewport }) => {
  const { width, height } = viewport!;
  const filmPath = height > width ? 'media/portfolio-opening-portrait.mp4' : 'media/portfolio-opening.mp4';
  const filmURL = new URL(filmPath, baseURL);
  const probe = await page.request.get(filmURL.href, { headers: { Range: 'bytes=0-1' } });
  expect(probe.status()).toBe(206);
  expect(probe.headers()['content-range']).toMatch(/^bytes 0-1\/\d+$/);
  expect(await probe.body()).toHaveLength(2);
  const requests = new Set<string>();
  page.on('request', request => { if (openingFilm.test(request.url())) requests.add(request.url()); });
  await page.addInitScript(() => {
    document.addEventListener('ended', event => {
      if (event.target instanceof HTMLVideoElement) performance.mark('opening-ended');
    }, true);
  });
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  const opening = page.getByRole('dialog', { name: openingName });
  await expect(opening.getByRole('button', { name: '건너뛰기' })).toBeFocused();
  await expect(opening.locator('video')).toHaveAttribute('src', filmURL.pathname);
  await page.setViewportSize({ width: height, height: width });
  await expect.poll(() => page.evaluate(() => performance.getEntriesByName('opening-ended').length),
    { timeout: 15_000 }).toBe(1);
  await expect(opening).toBeHidden();
  expect([...requests]).toEqual([filmURL.href]);
  await page.setViewportSize({ width, height });
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();

  requests.clear();
  await page.reload();
  await expect(page.getByRole('button', { name: replayName })).toBeAttached();
  await expect(opening).toBeHidden();
  expect(requests.size).toBe(0);
});

test('오프닝을 바로 건너뛰고 푸터에서 다시 연 뒤 Escape로 닫는다', async ({ page }) => {
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  const opening = page.getByRole('dialog', { name: openingName });
  await opening.getByRole('button', { name: '건너뛰기' }).click();
  await expect(opening).toBeHidden();
  const replay = page.getByRole('contentinfo').getByRole('button', { name: replayName });
  await replay.click();
  await expect(opening.getByRole('button', { name: '건너뛰기' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(opening).toBeHidden();
  await expect(replay).toBeFocused();
});

for (const entry of ['동작 줄이기', '작업 북마크'] as const) {
  test(entry + '로 들어오면 홈 영상 요청 없이 작업 목록을 읽는다', async ({ page }) => {
    let filmRequests = 0;
    page.on('request', request => { if (openingFilm.test(request.url())) filmRequests++; });
    if (entry === '동작 줄이기') await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(entry === '동작 줄이기' ? './' : './#projects');
    await expect(page.getByRole('button', { name: replayName })).toBeAttached();
    await expect(page.getByRole('dialog', { name: openingName })).toBeHidden();
    if (entry === '동작 줄이기') await page.getByRole('link', { name: '주요 작업 보기', exact: true }).click();
    await expect(page.locator('#projects')).toBeInViewport();
    expect(filmRequests).toBe(0);
  });
}

test('오프닝 영상을 받지 못해도 주요 작업으로 이동할 수 있다', async ({ page }) => {
  await page.route(openingFilm, route => route.abort('failed'));
  const failed = page.waitForEvent('requestfailed', request => openingFilm.test(request.url()));
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  await failed;
  await expect(page.getByRole('dialog', { name: openingName })).toBeHidden();
  await page.getByRole('link', { name: '주요 작업 보기', exact: true }).click();
  await expect(page.locator('#projects')).toBeInViewport();
});

test('첫 방문에 세 번 물방울을 떨어뜨리면 전시장이 열리고 재방문은 바로 진입한다', async ({ page, isMobile }) => {
  await page.goto('./#projects');
  await expect(page.locator('#projects')).toBeVisible();
  await expect(page.locator('.water-intro, canvas')).toHaveCount(0);
  await page.getByRole('navigation', { name: '주요 메뉴' }).getByRole('link', { name: '3D 전시', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: '물방울을 세 번 떨어뜨려 주세요' });
  const water = dialog.getByRole('button', { name: '물방울 떨어뜨리기' });
  await expect(dialog).toBeVisible();
  await expect(water).toHaveAccessibleDescription('입장까지 3번 남았습니다.');
  const trail = dialog.locator('.water-trail span');
  if (!isMobile) {
    await page.mouse.move(45, 180);
    await page.mouse.move(200, 200, { steps: 10 });
    await expect(trail.first()).toBeVisible();
    await expect(trail.first()).toHaveText(/[·◦]/);
    await expect(trail).toHaveCount(0);
  }
  let firstWidth = 0;
  for (let count = 1; count <= 3; count++) {
    const position = { x: 40 + count * 10, y: 200 };
    if (isMobile) await water.tap({ position });
    else await water.click({ position });
    await expect(water).toHaveAccessibleDescription(count === 3 ? '전시로 들어갑니다.' : `입장까지 ${3 - count}번 남았습니다.`);
    const ring = water.locator('.water-ring').nth(count - 1);
    await expect(ring).toContainText('·');
    await expect(ring).toContainText('◦');
    const size = await ring.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2, width: element.clientWidth };
    });
    expect(size.x).toBeCloseTo(position.x, 0);
    expect(size.y).toBeCloseTo(position.y, 0);
    if (count === 1) firstWidth = size.width;
    if (count === 3) expect(size.width).toBeGreaterThan(firstWidth);
    if (isMobile) await expect(trail).toHaveCount(0);
  }
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('#main')).toBeFocused();
  await page.reload();
  await expect(page.getByRole('button', { name: '인트로 다시 보기' })).toBeAttached();
  await expect(dialog).toHaveCount(0);
  await page.getByRole('button', { name: '인트로 다시 보기' }).click();
  await expect(water).toHaveAccessibleDescription('입장까지 3번 남았습니다.');
  await dialog.getByRole('button', { name: '전시 바로 보기', exact: true }).click();
  await expect(page.locator('#main')).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('모션 감소 설정에서 키보드로 입장하고 Escape로 다시 보기를 닫는다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./playground/');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: '물방울 떨어뜨리기' })).toBeFocused();
  await page.mouse.move(200, 200, { steps: 10 });
  await expect(dialog.locator('.water-trail span').first()).toBeHidden();
  await page.keyboard.press('Space');
  await expect(dialog.locator('#water-progress')).toHaveText('입장까지 2번 남았습니다.');
  await expect(dialog.locator('.water-ring')).toBeHidden();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await expect(dialog).toHaveCount(0);
  await page.getByRole('button', { name: '스마트 그리드 미리보기', exact: true }).click();
  await page.getByRole('button', { name: '인트로 다시 보기' }).click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('.workspace-detail h2')).toHaveText('스마트 그리드');
});

for (const bookmark of ['./#experiments', './playground/#experiments']) {
  test(bookmark + ' 북마크에서 작업 목록을 연다', async ({ page, baseURL }) => {
    await page.goto(bookmark);
    await expect(page).toHaveURL(new URL('playground/#projects', baseURL).href);
    await expect(page.getByRole('button', { name: '인트로 다시 보기' })).toBeAttached();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('link', { name: '실험', exact: true })).toHaveCount(0);
    await expect(page.locator('#experiments')).toHaveCount(0);
    await expect(page.getByRole('navigation', { name: '프로젝트 목록' }).getByRole('link')).toHaveCount(4);
  });
}
