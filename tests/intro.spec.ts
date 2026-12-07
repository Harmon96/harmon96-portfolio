import { expect, test } from '@playwright/test';

const waterName = '화면을 세 번 눌러 주세요';
const waterReplayName = '물방울 인트로 다시 보기';
const openingMedia = /\/media\/portfolio-opening(?:-portrait)?\.(?:mp4|webp)$/;

for (const interacted of [false, true]) {
  test(`늦게 도착한 번들이 읽고 있던 홈을 가리지 않는다 (${interacted ? '먼저 탐색' : '대기'})`, async ({ page }) => {
    const start = new Date('2026-12-01T09:00:00Z');
    await page.clock.install({ time: start });
    await page.clock.pauseAt(new Date(start.getTime() + 500));
    let resumeBundle = () => {};
    const bundleGate = new Promise<void>(resolve => { resumeBundle = resolve; });
    await page.route(/\/assets\/index-[^/]+\.js$/, async route => {
      await bundleGate;
      await route.continue();
    });
    try {
      await page.goto('./', { waitUntil: 'commit' });
      const work = page.getByRole('link', { name: '주요 작업 보기', exact: true });
      await expect(work).toBeVisible();
      await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement, '::before').content)).toBe('none');
      if (interacted) await work.focus();
      else await page.clock.fastForward(1600);
      resumeBundle();
      await expect(page.getByRole('button', { name: waterReplayName })).toBeAttached();
      await expect(page.getByRole('dialog')).toHaveCount(0);
      if (interacted) await expect(work).toBeFocused();
    } finally {
      resumeBundle();
    }
  });
}

for (const entry of ['동작 줄이기', '작업 북마크'] as const) {
  test(entry + '로 들어오면 바로 작업 목록을 읽을 수 있다', async ({ page }) => {
    if (entry === '동작 줄이기') await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(entry === '동작 줄이기' ? './' : './#projects');
    await expect(page.getByRole('button', { name: waterReplayName })).toBeAttached();
    await expect(page.getByRole('dialog', { name: waterName })).toBeHidden();
    if (entry === '동작 줄이기') await page.getByRole('link', { name: '주요 작업 보기', exact: true }).click();
    await expect(page.locator('#projects')).toBeInViewport();
  });
}

test('홈 첫 방문에 물방울을 세 번 떨어뜨리면 본문이 열리고 같은 탭에서 다시 열면 바로 진입한다', async ({ page, isMobile }) => {
  const openingMediaRequests: string[] = [];
  page.on('request', request => { if (openingMedia.test(request.url())) openingMediaRequests.push(request.url()); });
  await page.goto('./');
  const dialog = page.getByRole('dialog', { name: waterName });
  const water = dialog.getByRole('button', { name: '물방울 떨어뜨리기' });
  await expect(dialog).toBeVisible();
  await expect(water).toHaveAccessibleDescription('3번 남았습니다.');
  await expect(dialog.locator('#water-progress')).toBeVisible();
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
    await expect(water).toHaveAccessibleDescription(count === 3 ? '본문으로 이동합니다.' : `${3 - count}번 남았습니다.`);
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
  await expect(page.getByRole('button', { name: '오프닝 영상 보기' })).toHaveCount(0);
  expect(openingMediaRequests).toEqual([]);
  await page.reload();
  await expect(page.getByRole('button', { name: waterReplayName })).toBeAttached();
  await expect(dialog).toHaveCount(0);
  const replay = page.getByRole('button', { name: waterReplayName });
  await replay.scrollIntoViewIfNeeded();
  const replayScroll = await page.evaluate(() => window.scrollY);
  expect(replayScroll).toBeGreaterThan(0);
  await replay.click();
  await expect(water).toHaveAccessibleDescription('3번 남았습니다.');
  await dialog.getByRole('button', { name: '닫기', exact: true }).click();
  await expect(replay).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(replayScroll);
  await page.locator('#projects').getByRole('link', { name: /직접구매/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: /직접구매/ })).toBeVisible();
  await expect(dialog).toHaveCount(0);
});

test('첫 방문에서 본문 바로 보기로 건너뛰면 본문에 초점이 옮겨진다', async ({ page }) => {
  await page.goto('./');
  const dialog = page.getByRole('dialog', { name: waterName });
  await dialog.getByRole('button', { name: '본문 바로 보기', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('#main')).toBeFocused();
});

test('모션 감소 설정에서도 수면을 직접 열면 키보드로 조작하고 Escape로 닫을 수 있다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  const dialog = page.getByRole('dialog', { name: waterName });
  const replay = page.getByRole('button', { name: waterReplayName });
  await replay.scrollIntoViewIfNeeded();
  const replayScroll = await page.evaluate(() => window.scrollY);
  await replay.press('Enter');
  await expect(dialog.getByRole('button', { name: '물방울 떨어뜨리기' })).toBeFocused();
  await expect(dialog.getByRole('button', { name: '물방울 떨어뜨리기' })).toHaveCSS('outline-style', 'solid');
  await page.mouse.move(200, 200, { steps: 10 });
  await expect(dialog.locator('.water-trail span').first()).toBeHidden();
  await page.keyboard.press('Space');
  await expect(dialog.locator('#water-progress')).toHaveText('2번 남았습니다.');
  await expect(dialog.locator('.water-ring')).toBeHidden();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(replay).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(replayScroll);
  await replay.click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(replay).toBeFocused();
});

for (const bookmark of ['./#experiments', './playground/#experiments']) {
  test(bookmark + ' 북마크에서 작업 목록을 연다', async ({ page, baseURL }) => {
    await page.goto(bookmark);
    await expect(page).toHaveURL(new URL('#projects', baseURL).href);
    await expect(page.getByRole('button', { name: waterReplayName })).toBeAttached();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('link', { name: '실험', exact: true })).toHaveCount(0);
    await expect(page.locator('#experiments')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: '주요 작업' })).toBeInViewport();
  });
}
