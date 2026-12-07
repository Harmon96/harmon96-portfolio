import { expect, test, type Page } from '@playwright/test';

const themes = ['spatial', 'glass', 'clay', 'minimal', 'type', 'blueprint', 'retro', 'collage', 'cinema', 'organic'] as const;
type ThemeId = (typeof themes)[number];
const themeLabels: Record<ThemeId, string> = {
  spatial: '기본', glass: '글래스모피즘', clay: '클레이모피즘', minimal: '미니멀리즘', type: '타이포그래픽',
  blueprint: '블루프린트', retro: '레트로 데스크톱', collage: '종이 콜라주', cinema: '시네마틱', organic: '오가닉',
};

function themeButton(page: Page) {
  return page.getByRole('button', { name: '무작위로 테마 바꾸기', exact: true });
}

async function waitForThemeTransition(page: Page) {
  await expect(page.locator('html[data-theme-transitioning]:not([data-theme-transitioning="false"])')).toHaveCount(0);
  await expect(themeButton(page)).toBeEnabled();
}

async function changeTheme(page: Page, input: 'click' | 'Enter' | 'Space' = 'click') {
  const root = page.locator('html');
  const currentTheme = async () => await root.getAttribute('data-theme') ?? 'spatial';
  const previous = await currentTheme();
  expect(themes).toContain(previous);
  if (input === 'click') await themeButton(page).click();
  else await themeButton(page).press(input);
  await expect.poll(currentTheme).not.toBe(previous);
  await waitForThemeTransition(page);
  const current = await currentTheme();
  expect(themes).toContain(current);
  return current as ThemeId;
}

async function expectCurrentTheme(page: Page, theme: ThemeId) {
  const picker = page.getByRole('button', { name: '테마 선택', exact: true });
  await expect(picker.locator('.theme-picker-current')).toHaveText(themeLabels[theme]);
  await expect(picker).toHaveAccessibleDescription(`현재 ${themeLabels[theme]} 테마`);
  await expect(page.locator('[data-theme-toast]')).toHaveCount(0);
}

test('첫 방문에서 키보드로 열 가지 테마를 한 바퀴 돌고, 다음 전환에도 직전 테마를 반복하지 않는다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#projects');
  await expect(page.locator('html')).not.toHaveAttribute('data-theme');
  await expect(themeButton(page)).toBeVisible();
  await expectCurrentTheme(page, 'spatial');
  const seen = ['spatial'];
  for (let i = 1; i < themes.length; i++) {
    seen.push(await changeTheme(page, i % 2 ? 'Enter' : 'Space'));
    await expect(themeButton(page)).toBeFocused();
    await expect(page).toHaveURL(/#projects$/);
  }
  expect(seen.sort()).toEqual([...themes].sort());
  await changeTheme(page, 'Enter');
  expect(await page.evaluate(() => document.getAnimations().some((animation) => animation.playState === 'running'))).toBe(false);
});

test('정상 모션에서 빠르게 연타하면 한 번만 테마를 바꾸고 전환이 끝난 뒤 다시 입력을 받는다', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('./#projects');
  await expect(themeButton(page)).toBeEnabled();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme');
  const observed = await page.evaluateHandle(() => {
    const previousThemes: (string | null)[] = [];
    const observer = new MutationObserver((entries) => {
      previousThemes.push(...entries.map((entry) => entry.oldValue));
    });
    observer.observe(document.documentElement, { attributeFilter: ['data-theme'], attributeOldValue: true });
    return { previousThemes, observer };
  });
  if (isMobile) {
    const bounds = (await themeButton(page).boundingBox())!;
    const x = bounds.x + bounds.width / 2;
    const y = bounds.y + bounds.height / 2;
    await page.touchscreen.tap(x, y);
    await page.touchscreen.tap(x, y);
  } else {
    await themeButton(page).dblclick({ delay: 20 });
  }
  await expect(page.locator('html')).toHaveAttribute('data-theme', /\S/);
  await waitForThemeTransition(page);
  const changes = await observed.evaluate(({ previousThemes, observer }) => {
    observer.disconnect();
    const history = [...previousThemes, document.documentElement.dataset.theme];
    return previousThemes.filter((theme, index) => theme !== history[index + 1]);
  });
  expect(changes).toEqual([null]);
  await observed.dispose();
  await changeTheme(page);
});

test('작업에서 고른 테마는 상세에서도 유지되고 기본 테마로 돌아갈 수 있다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#projects');
  const root = page.locator('html');
  await expect(root).not.toHaveAttribute('data-theme');
  await expect(themeButton(page)).toBeVisible();
  await changeTheme(page);
  await page.getByRole('button', { name: '테마 선택', exact: true }).click();
  await page.getByRole('menuitemradio', { name: '블루프린트', exact: true }).click();
  await expect(root).toHaveAttribute('data-theme', 'blueprint');
  await expect(page.locator('.portfolio-identity')).toHaveCSS('background-color', 'rgb(255, 204, 154)');
  await page.locator('#projects').getByRole('link', { name: /직접구매/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('직접구매');
  await expect(root).toHaveAttribute('data-theme', 'blueprint');
  await expect(themeButton(page)).toBeVisible();
  await page.reload();
  await expect(root).toHaveAttribute('data-theme', 'blueprint');
  await page.getByRole('button', { name: '테마 선택', exact: true }).click();
  await page.getByRole('menuitemradio', { name: '기본', exact: true }).click();
  await expect(root).not.toHaveAttribute('data-theme');
  await page.getByRole('link', { name: '임재혁 포트폴리오 홈', exact: true }).click();
  await expect(root).not.toHaveAttribute('data-theme');
  await expect(page.locator('.portfolio-identity')).toHaveCSS('background-color', 'rgb(37, 59, 182)');
});

test('320px 작업 화면에서 주사위와 테마 목록이 화면 안에 들어온다', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#projects');
  const choose = page.getByRole('button', { name: '테마 선택', exact: true });
  for (const theme of ['기본', '글래스모피즘', '시네마틱']) {
    await expect(themeButton(page)).toBeInViewport();
    await choose.click();
    const menu = page.getByRole('menu', { name: '테마 선택' });
    const bounds = (await menu.boundingBox())!;
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);
    expect(bounds.height).toBeLessThanOrEqual(272);
    await page.keyboard.press('End');
    const last = menu.getByRole('menuitemradio', { name: '오가닉', exact: true });
    await expect(last).toBeFocused();
    await expect(last).toBeInViewport({ ratio: 1 });
    await expect.poll(() => menu.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
    await menu.getByRole('menuitemradio', { name: theme, exact: true }).click();
    await waitForThemeTransition(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});

test('320px에서 모든 테마의 작업 목록과 상세 본문을 읽을 수 있다', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#projects');
  const list = page.locator('#projects');
  const link = list.getByRole('link', { name: /직접구매/ });
  const workThemes: string[] = [];
  for (let index = 0; index < themes.length; index++) {
    const theme = index === 0 ? 'spatial' : await changeTheme(page, 'Enter');
    workThemes.push(theme);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await expect(link).toBeVisible();
    await expect(themeButton(page)).toBeInViewport();
  }
  expect(workThemes.sort()).toEqual([...themes].sort());
  const lastTheme = await page.locator('html').getAttribute('data-theme');
  await link.click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('직접구매');
  if (!lastTheme) await expect(page.locator('html[data-theme]')).toHaveCount(0);
  else await expect(page.locator('html')).toHaveAttribute('data-theme', lastTheme);
  await expect(themeButton(page)).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(page.getByRole('main').getByText('Zustand')).toBeVisible();
});

test('연속 전환 뒤에도 헤더에 마지막 테마 이름이 남는다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#projects');
  const dice = themeButton(page);
  await expect(dice).toBeVisible();

  const start = new Date('2026-01-01T12:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  await expectCurrentTheme(page, await changeTheme(page, 'Enter'));
  const latest = await changeTheme(page, 'Enter');
  await expectCurrentTheme(page, latest);
  await expect(page.getByRole('status')).toHaveCount(1);
  await expect(dice).toBeFocused();
  await page.clock.fastForward(2500);
  await expectCurrentTheme(page, latest);
  if (latest === 'spatial') await expect(page.locator('html')).not.toHaveAttribute('data-theme');
  else await expect(page.locator('html')).toHaveAttribute('data-theme', latest);
});

test.describe('JavaScript 비활성화', () => {
  test.use({ javaScriptEnabled: false });
  test('포트폴리오에서 프로젝트 목록과 직접구매 본문을 읽을 수 있다', async ({ page }) => {
    await page.goto('./#projects');
    await expect(page.locator('html[data-theme]')).toHaveCount(0);
    await expect(themeButton(page)).toBeHidden();
    await page.locator('#projects').getByRole('link', { name: /직접구매/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('직접구매');
    await expect(page.getByRole('main').getByText('Zustand')).toBeVisible();
  });
});

test('열 가지 테마의 한글 사례 제목과 본문, 선택 목록에 지정한 웹폰트가 렌더링된다', async ({ page }) => {
  const display: Record<ThemeId, string> = {
    spatial: 'IBMPlexSansKR', glass: 'Orbit', clay: 'Jua', minimal: 'Hahmlet',
    type: 'BlackHanSans', blueprint: 'NanumGothicCoding', retro: 'Galmuri11',
    collage: 'Gaegu', cinema: 'SongMyung', organic: 'GowunBatang',
  };
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./projects/1688-direct-purchase/');
  const client = await page.context().newCDPSession(page);
  await client.send('DOM.enable');
  await client.send('CSS.enable');
  const { root } = await client.send('DOM.getDocument');

  async function expectRenderedFamily(selector: string, family: string) {
    const { nodeId } = await client.send('DOM.querySelector', { nodeId: root.nodeId, selector });
    const { fonts } = await client.send('CSS.getPlatformFontsForNode', { nodeId });
    expect(fonts.length, selector).toBeGreaterThan(0);
    for (const font of fonts) {
      expect(font.isCustomFont, `${selector} rendered with ${font.familyName}`).toBe(true);
      expect(font.familyName.replaceAll(' ', ''), selector).toMatch(new RegExp('^' + family));
    }
  }
  for (const theme of themes) {
    await page.getByRole('button', { name: '테마 선택', exact: true }).click();
    await page.getByRole('menuitemradio', { name: themeLabels[theme], exact: true }).click();
    if (theme === 'spatial') await expect(page.locator('html')).not.toHaveAttribute('data-theme');
    else await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await waitForThemeTransition(page);
    await page.getByRole('button', { name: '테마 선택', exact: true }).click();
    await expect(page.getByRole('menu')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const bodyFamily = ['collage', 'organic'].includes(theme) ? 'GowunDodum' : 'IBMPlexSansKR';
    const readingFamily = theme === 'minimal' ? 'Hahmlet' : bodyFamily;
    const menuFamily = theme === 'retro' ? 'Galmuri11' : bodyFamily;
    await expectRenderedFamily('.project-opening h1', display[theme]);
    await expectRenderedFamily('.project-opening .case-description', readingFamily);
    await expectRenderedFamily('.theme-picker-menu button:nth-child(2) > span:nth-child(2)', menuFamily);
    await page.keyboard.press('Escape');
  }
  await client.detach();
});
