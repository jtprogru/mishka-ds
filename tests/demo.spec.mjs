import { expect } from 'playwright/test';
import { fixture, ready } from '../scripts/browser.mjs';
import { scene, test } from './browser.mjs';
import tokens from '../tokens/tokens.json' with { type: 'json' };

for (const width of [390, 1440]) {
  test(`Витрина · сравнение, история и фокус · ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/demo/?from=test');
    await ready(page);
    const columns = page.locator('.showcase');
    const modes = page.getByRole('group', { name: 'Режим витрины' });
    const button = name => modes.getByRole('button', { name });
    const toggle = page.locator('.showcase > .header .theme-toggle');
    const check = async theme => {
      await expect(columns).toHaveCount(1);
      await expect(columns).toHaveAttribute('data-theme', theme);
      await expect(columns).toHaveCSS('width', `${width}px`);
      await expect(columns.locator('.page-header__meta')).toHaveText(`тема: ${theme}`);
      await expect(button(theme === 'dark' ? 'Тёмная' : 'Светлая')).toHaveAttribute('aria-pressed', 'true');
      await expect(toggle).toHaveAttribute('aria-pressed', String(theme === 'dark'));
      await expect(toggle.locator('svg')).toBeVisible();
      await expect(toggle.locator('circle')).toHaveCount(theme === 'light' ? 1 : 0);
      expect(await columns.evaluate(el => getComputedStyle(el).getPropertyValue('--bg').trim())).toBe(tokens.color[theme].bg);
    };
    await expect(columns).toHaveCount(2);
    await expect(columns.first()).toHaveCSS('width', `${width === 390 ? width : width / 2}px`);
    await expect(columns.locator('.theme-toggle')).toHaveCount(0);
    await expect(button('Сравнить')).toHaveAttribute('aria-pressed', 'true');
    await page.evaluate(() => { window.sameDocument = true; });
    await button('Светлая').click();
    await check('light');
    await toggle.press('Enter');
    await check('dark');
    await expect(toggle).toBeFocused();
    await expect(toggle).not.toHaveCSS('outline-style', 'none');
    await expect(page).toHaveURL(/\/demo\/\?from=test&theme=dark$/);
    await page.goBack();
    await check('light');
    await page.goForward();
    await check('dark');
    await toggle.click();
    await check('light');
    await button('Сравнить').press('Space');
    await expect(columns).toHaveCount(2);
    await expect(columns.first()).toHaveAttribute('data-theme', 'light');
    await expect(columns.last()).toHaveAttribute('data-theme', 'dark');
    await expect(page).toHaveURL(/\/demo\/\?from=test$/);
    expect(await page.evaluate(() => window.sameDocument)).toBe(true);
  });

  test(`Витрина · старые ссылки и якоря · ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const column = page.locator('.showcase');
    for (const theme of ['light', 'dark']) {
      await page.goto(`/demo/#${theme}`);
      await expect(column).toHaveCount(1);
      await expect(column).toHaveAttribute('data-theme', theme);
      await expect(column).toHaveCSS('width', `${width}px`);
    }
    await page.goto('/demo/?theme=dark#code-block');
    await ready(page);
    await expect(column).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('#code-block')).toBeInViewport();
    await page.evaluate(() => { window.sameDocument = true; });
    await page.getByRole('button', { name: 'Светлая' }).click();
    await expect(page).toHaveURL(/\?theme=light#code-block$/);
    await expect(page.locator('#code-block')).toBeInViewport();
    await page.goBack();
    await expect(column).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('#code-block')).toBeInViewport();
    const header = page.locator('.showcase > .header');
    if (width === 390) await header.locator('summary').click();
    await header.getByRole('link', { name: 'Проекты' }).click();
    await expect(page).toHaveURL(/\?theme=dark#projects$/);
    await expect(page.locator('#projects')).toBeInViewport();
    await header.locator('.theme-toggle').click();
    await expect(page).toHaveURL(/\?theme=light#projects$/);
    await expect(page.locator('#projects')).toBeInViewport();
    await page.getByRole('button', { name: 'Сравнить' }).click();
    await expect(page).toHaveURL(/\/demo\/#light-projects$/);
    await expect(page.locator('#light-projects')).toBeInViewport();
    await page.evaluate(() => { location.hash = 'dark-code'; });
    await expect(page.locator('#dark-code')).toBeInViewport();
    await page.evaluate(() => { location.hash = 'light'; });
    await expect(column).toHaveAttribute('data-theme', 'light');
    await expect(page).toHaveURL(/\?theme=light$/);
    await page.evaluate(() => { location.hash = ''; });
    expect(await page.evaluate(() => window.sameDocument)).toBe(true);
  });
}

test('ThemeProvider · независимые scoped-темы и контролируемое значение', async ({ page }) => {
  await scene(page, 'providers', 'light', 1024);
  const toggles = page.getByRole('button', { name: 'Переключить тему' });
  await toggles.first().click();
  await expect(toggles.first()).toHaveAttribute('aria-pressed', 'true');
  await expect(toggles.last()).toHaveAttribute('aria-pressed', 'false');
  await toggles.last().click();
  await expect(toggles.last()).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('Шапка · парные логотипы и три состояния переключателя Hugo', async ({ page }) => {
  const pair = '<span class="header__logo-icon header__logo-icon--light"></span><span class="header__logo-icon header__logo-icon--dark"></span>';
  await fixture(page, `<header>${pair}</header><div data-theme="dark">${pair}<div data-theme="light">${pair}</div></div>
    <button class="theme-toggle">${['monitor', 'sun', 'moon'].map(icon => `<span class="theme-toggle__icon" data-icon="${icon}"></span>`).join('')}</button>`);
  const html = page.locator('html');
  const logos = page.locator('.header__logo-icon:visible');
  for (const theme of ['light', 'dark']) {
    await html.evaluate((el, theme) => { el.dataset.theme = theme; }, theme);
    await expect(logos).toHaveClass([new RegExp(`--${theme}$`), /--dark$/, /--light$/]);
    await html.evaluate((el, theme) => { delete el.dataset.theme; el.className = theme; }, theme);
    await expect(logos).toHaveClass([new RegExp(`--${theme}$`), /--dark$/, /--light$/]);
  }
  for (const [pref, icon] of [['auto', 'monitor'], ['light', 'sun'], ['dark', 'moon']]) {
    await html.evaluate((el, pref) => { el.dataset.themePref = pref; }, pref);
    await expect(page.locator('.theme-toggle__icon:visible')).toHaveAttribute('data-icon', icon);
  }
});
