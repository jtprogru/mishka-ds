import { expect } from 'playwright/test';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { HeadingAnchor, LocaleProvider, TableOfContents } from '../dist/index.js';
import { ready } from '../scripts/browser.mjs';
import { test } from './browser.mjs';

const items = [
  { id: 'обзор', label: 'Обзор', level: 2 },
  { id: 'обзор-1', label: 'Обзор', level: 3 },
  { id: 'тест:50%', label: 'Проверка', level: 4 },
];

test('Оглавление · 0 и 1 раздел без пустой навигации', () => {
  for (const short of [[], items.slice(0, 1)]) {
    expect(render(h(TableOfContents, { items: short, tocOpen: true }))).toBe('');
  }
  expect(render(h(HeadingAnchor, { targetId: 'обзор', label: 'Обзор', 'aria-label': 'Адрес' }))).toContain('aria-label="Адрес"');
});

test.describe('HTML без JS', () => {
  test.use({ javaScriptEnabled: false });
  test('Оглавление · нативные ссылки, tocOpen и текущий раздел', async ({ page, tab }) => {
    const article = render(h(LocaleProvider, { locale: 'en' },
      h(TableOfContents, { items, tocOpen: true, currentId: items[1].id }),
      ...items.map(item => h(`h${item.level}`, { id: item.id, tabIndex: -1 }, item.label,
        h(HeadingAnchor, { targetId: item.id, label: item.label })))));
    await page.route('/static', route => route.fulfill({ contentType: 'text/html',
      body: `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/dist/styles/index.css">${article}` }));
    await page.goto('/static');
    const nav = page.getByRole('navigation', { name: 'Contents' });
    await expect(nav).toBeVisible();
    await expect(nav.locator('ol ol ol a')).toHaveText('Проверка');
    await expect(nav.locator('a[aria-current="location"]')).toHaveAttribute('href', `#${encodeURIComponent(items[1].id)}`);
    await expect(page.getByRole('link', { name: 'Link to section “Обзор”' })).toHaveCount(2);
    await expect(page.locator('progress')).toHaveCount(0);
    await page.keyboard.press(tab);
    await expect(page.locator('summary')).toBeFocused();
    await page.keyboard.press('Space');
    await expect(nav).toBeHidden();
    await page.keyboard.press('Enter');
    for (const item of items) await page.keyboard.press(tab);
    await expect(nav.getByText('Проверка')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('h4')).toBeFocused();
    expect(decodeURIComponent(new URL(page.url()).hash)).toBe('#тест:50%');
  });
});

for (const width of [320, 1440]) {
  test(`Оглавление · разделы, история, прокрутка и печать · ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    await page.goto('/demo/?theme=light#сбой');
    await ready(page, { disableAnimations: false });
    const layout = page.locator('.post-layout');
    const toc = layout.locator('.toc');
    const details = toc.locator('details');
    const body = layout.locator('.post__content');
    const current = toc.locator('[aria-current="location"]');
    const progress = toc.getByRole('progressbar', { name: 'Прогресс чтения' });
    const check = async id => {
      await expect(current).toHaveAttribute('href', `#${encodeURIComponent(id)}`);
      await expect(page.locator(`#${id}`)).toBeInViewport();
      const heading = await page.locator(`#${id}`).boundingBox();
      const header = await page.locator('.showcase > .header').boundingBox();
      expect(heading.y).toBeGreaterThanOrEqual(header.y + header.height);
    };
    await check('сбой');
    const ids = await body.locator('[id]').evaluateAll(nodes => nodes.map(el => el.id));
    expect(new Set(ids).size).toBe(15);
    for (const links of [toc.locator('nav a'), body.locator('.heading-anchor')]) {
      expect(await links.evaluateAll(nodes => nodes.map(el => decodeURIComponent(el.hash.slice(1))))).toEqual(ids);
    }
    await expect(toc.locator('ol ol a', { hasText: 'Что измерить' })).toHaveCount(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (width === 320) {
      await expect(details).not.toHaveAttribute('open');
      await expect(toc.locator('.toc__current')).toHaveText('Два заказа вместо одного');
      await details.locator('summary').press('Enter');
    } else {
      await expect(toc).toHaveCSS('position', 'sticky');
      await expect(body).toHaveCSS('width', '720px');
      expect((await toc.boundingBox()).x).toBeGreaterThan((await body.boundingBox()).x + 720);
    }
    await expect(details).toHaveAttribute('open');
    await toc.locator('a[href="#timeout"]').click();
    await check('timeout');
    if (width === 320) {
      await expect(details).not.toHaveAttribute('open');
      await expect(toc.locator('.toc__current')).toBeInViewport();
    }
    const mid = await progress.evaluate(el => el.value);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(100);
    await body.locator('#signal-2 .heading-anchor').press('Enter');
    await check('signal-2');
    await page.goBack();
    await check('timeout');
    await page.goForward();
    await check('signal-2');
    await page.locator('.showcase > .header .theme-toggle').click();
    await expect(page.locator('.showcase')).toHaveAttribute('data-theme', 'dark');
    await check('signal-2');
    await page.locator('#signal-2').focus();
    await page.locator('#итог').evaluate(el => el.scrollIntoView());
    await check('итог');
    await expect(page.locator('#signal-2')).toBeFocused();
    await expect(progress).toHaveJSProperty('value', 100);
    await page.locator('#projects').evaluate(el => el.scrollIntoView());
    await expect(progress).toHaveJSProperty('value', 100);
    await page.locator('.post__back').click();
    await expect(page.locator('#dis')).toBeInViewport();
    await expect(progress).toHaveJSProperty('value', 0);
    await page.setViewportSize({ width: width === 320 ? 1440 : 320, height: 720 });
    await expect(body).toHaveCSS('width', width === 320 ? '720px' : '288px');
    await expect(details).toHaveJSProperty('open', width === 320);
    await page.emulateMedia({ media: 'print' });
    await expect(layout).toHaveCSS('display', 'block');
    await expect(page.locator('.toc__details:visible, .heading-anchor:visible, .post__back:visible, progress:visible')).toHaveCount(0);
    await expect(body.locator('#итог')).toBeVisible();
  });
}

test('Оглавление · прямой адрес при смене ширины и двухстрочной шапке', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 720 });
  await page.goto('/demo/?theme=dark#timeout');
  await ready(page);
  const target = page.locator('#timeout');
  const current = page.locator('.toc a[href="#timeout"]');
  await expect(current).toHaveAttribute('aria-current', 'location');
  for (const width of [320, 600, 1440]) {
    await page.setViewportSize({ width, height: 720 });
    await expect(target).toBeInViewport();
    await expect(target).toBeFocused();
    await expect(current).toHaveAttribute('aria-current', 'location');
    if (width === 600) {
      const header = page.locator('.showcase > .header');
      await expect(header).toHaveAttribute('data-nav-fits');
      expect((await header.boundingBox()).height).toBeGreaterThan(80);
      await expect.poll(() => page.evaluate(() => {
        const box = selector => document.querySelector(selector).getBoundingClientRect();
        const toc = box('.toc');
        return Math.abs(toc.top - box('.showcase > .header').bottom) < 1 && toc.bottom < box('#timeout').top;
      })).toBe(true);
    }
  }
});

test('Оглавление · два документа с кириллицей и независимой прокруткой', async ({ page }) => {
  await page.goto('/demo/?width=320#dark-итог');
  const dark = page.frameLocator('iframe[title^="Тёмная"]');
  const light = page.frameLocator('iframe[title^="Светлая"]');
  await expect(dark.locator('#dark-итог')).toBeInViewport();
  await expect(light.locator('#light-итог')).toBeInViewport();
  await expect(dark.locator('.toc__current')).toHaveText('Что осталось проверить');
  await light.locator('#light-trace').evaluate(el => el.scrollIntoView());
  await expect(light.locator('.toc__current')).toHaveText('След запроса');
  await expect(dark.locator('.toc__current')).toHaveText('Что осталось проверить');
});
