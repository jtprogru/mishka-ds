import { expect } from 'playwright/test';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { CompactCard, PostCard, ProjectCard } from '../dist/index.js';
import { fixture, ready } from '../scripts/browser.mjs';
import { contrast } from '../scripts/contrast.mjs';
import { test } from './browser.mjs';

for (const theme of ['light', 'dark']) {
  test(`Фокус · пропуск навигации → статья → код → карточка · ${theme}`, async ({ page, tab }) => {
    await page.setViewportSize({ width: 320, height: 480 });
    await page.emulateMedia({ contrast: 'more', reducedMotion: 'reduce' });
    await page.goto(`/demo/?theme=${theme}`);
    await ready(page, { disableAnimations: false });
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => {} } }));
    const press = key => page.keyboard.press(key);
    const focused = async selector => {
      const target = page.locator(selector);
      await expect(target).toBeFocused();
      await expect(target).toBeInViewport();
      await expect(target).toHaveCSS('opacity', '1');
      await expect(target).toHaveCSS('outline-style', 'solid');
    };
    async function next(selector) {
      await press(tab);
      await focused(selector);
    }
    const header = '.showcase > .header ';
    const menu = header + 'summary';
    await next('.skip-link');
    await press('Enter');
    await focused('main#content');
    await next(header + '.header__logo');
    await next(header + '.theme-toggle');
    await next(menu);
    await press('Space');
    await next(header + '.header__menu-panel a[href="#callouts"]');
    await press('Escape');
    await focused(menu);
    await press('Enter');
    for (const link of await page.locator(header + '.header__menu-panel a').all()) {
      await press(tab);
      await expect(link).toBeFocused();
    }
    await next('.showcase .breadcrumbs a[href="#intro"]');
    await expect(page.locator(header + 'details')).not.toHaveAttribute('open');
    await press(`Shift+${tab}`);
    await focused(menu);
    await press('Enter');
    for (const id of ['callouts', 'code', 'quotes', 'posts']) await next(header + `.header__menu-panel a[href="#${id}"]`);
    await press('Enter');
    await focused('#posts');
    await next('#posts a');
    await next('.demo-states a[href="#burn-rate"]');
    await press('Enter');
    await focused('#burn-rate');
    const title = '#burn-rate .post-card__title a';
    await next(title);
    await press('Enter');
    await focused('#article');
    await next('#article a');
    await next('.demo-states a[href="#burn-rate-code"]');
    await next('#article ~ details summary');
    await next('#calculation .heading-anchor');
    await expect(page.locator('#calculation .heading-anchor')).toHaveAccessibleName('Ссылка на раздел «Расчёт burn-rate»');
    await press('Enter');
    await focused('#calculation');
    await next('#calculation .heading-anchor');
    await next('.demo-article a[href="#burn-rate-code"]');
    await press('Enter');
    await focused('#burn-rate-code');
    await next('#burn-rate-code button');
    const [ring, panel] = await page.locator('#burn-rate-code button').evaluate(el =>
      [getComputedStyle(el).outlineColor, getComputedStyle(el.parentElement).backgroundColor]
        .map(color => color.match(/\d+/g).map(Number)));
    expect(contrast(ring, panel)).toBeGreaterThanOrEqual(3);
    await press('Space');
    await expect(page.locator('#burn-rate-code [role="status"]')).toHaveText('Скопировано');
    await focused('#burn-rate-code button');
    await next('.demo-article a[href="#fact"]');
    await next('.demo-article a[href="#burn-rate"]');
    await press('Enter');
    await focused('#burn-rate');
    await next(title);
    await expect(page.locator('#burn-rate')).toHaveCSS('outline-style', 'solid');
    await next('#burn-rate a[href="#sre"]');
    await expect(page.locator('#burn-rate')).toHaveCSS('outline-style', 'none');
    await press(`Shift+${tab}`);
    await focused(title);
  });
}

test('Фокус · пропуск указателя в режиме сравнения с iframe при масштабе 200%', async ({ page, tab }) => {
  await page.setViewportSize({ width: 640, height: 960 });
  await page.goto('/demo/?width=320');
  await ready(page);
  await page.addStyleTag({ content: 'html { zoom: 2 }' });
  const frame = page.locator('main iframe').first();
  const logo = frame.contentFrame().locator('.showcase > .header .header__logo');
  await expect(logo).toBeVisible();
  await page.keyboard.press(tab);
  await expect(page.locator('.skip-link')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.keyboard.press(tab);
  if (await frame.evaluate(el => el.contentDocument.activeElement === el.contentDocument.body)) {
    await expect(frame).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press(tab);
  }
  await expect(logo).toBeFocused();
  await expect(logo).toBeInViewport();
  await expect(logo).toHaveCSS('outline-style', 'solid');
  await expect(frame).not.toHaveAttribute('data-document-focus');
});

test('Фокус · повторяющиеся JSX-заголовки, карточки и независимые категории', async ({ page, tab }) => {
  const title = h('em', null, 'SRE');
  const categories = [{ label: 'Go', href: '#go' }];
  await fixture(page, render(h('main', { className: 'container post-list' },
    h(PostCard, { title, categories, href: '#post' }), h(CompactCard, { title, categories, href: '#compact' }),
    h(ProjectCard, { name: title, href: '#first' }), h(ProjectCard, { name: title, href: '#second' }))));
  const links = page.getByRole('link');
  await expect(page.locator('.proj-card__link[aria-labelledby]')).toHaveCount(2);
  await expect(links).toHaveCount(6);
  const ids = await page.locator('[id]').evaluateAll(nodes => nodes.map(el => el.id));
  expect(new Set(ids).size).toBe(ids.length);
  for (const [i, href] of ['#post', '#go', '#compact', '#go', '#first', '#second'].entries()) {
    await page.keyboard.press(tab);
    const link = links.nth(i);
    await expect(link).toBeFocused();
    await expect(link).toHaveAccessibleName(href === '#go' ? 'Go' : 'SRE');
    await expect(link).toHaveAttribute('href', href);
    await expect(link).toHaveCSS('outline-style', 'solid');
    const card = page.locator('article:focus-within');
    if (i < 4) await expect(card).toHaveCSS('outline-style', href === '#go' ? 'none' : 'solid');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(href + '$'));
  }
});

test.describe('Касание', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 640 } });
  for (const theme of ['light', 'dark']) {
    test(`Без hover · якорь, код и рубрика при 200% текста · ${theme}`, async ({ page }) => {
      await page.goto(`/demo/?theme=${theme}#article`);
      await ready(page);
      expect(await page.evaluate(() => matchMedia('(hover: none)').matches)).toBe(true);
      const anchor = page.locator('#calculation .heading-anchor');
      await expect(anchor).toHaveCSS('opacity', '1');
      for (const selector of ['.heading-anchor', '#burn-rate-code button', '#burn-rate a.tag', '.showcase > .header summary', '.showcase > .header .theme-toggle']) {
        const box = await page.locator(selector).first().boundingBox();
        expect(Math.min(box.width, box.height), selector).toBeGreaterThanOrEqual(44);
      }
      await page.addStyleTag({ content: 'html { font-size: 200% }' });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await anchor.tap();
      await expect(page).toHaveURL(/#calculation$/);
      await page.locator('.demo-article a[href="#burn-rate-code"]').tap();
      await expect(page.locator('#burn-rate-code button')).toBeInViewport();
      await page.locator('#burn-rate a[href="#sre"]').tap();
      await expect(page).toHaveURL(/#sre$/);
    });
  }
});
