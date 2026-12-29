import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { expect } from 'playwright/test';
import { ArticleNavigation, LocaleProvider, Pagination, SearchTrigger, SeriesNavigation } from '../dist/index.js';
import { fixture, ready } from '../scripts/browser.mjs';
import { test } from './browser.mjs';

const prev = { title: 'Почему инфраструктура не восстанавливается после переключения на резервную базу', href: '/older/' };
const next = { title: 'РезервированиеБезОбщейТочкиОтказа'.repeat(3), href: '/newer/' };
const parts = [next, { title: 'Вторая часть', href: '/second/' }, prev];

test('Навигация · нет пустых целей, порядок серии и крайние страницы', async ({ page }) => {
  expect(render(h(ArticleNavigation, { prev: { ...prev, href: ' ' }, next: { ...next, title: '' } }))).toBe('');
  expect(render(h(SeriesNavigation, { parts: [], current: 1 }))).toBe('');
  expect(render(h(Pagination, { current: 1, total: 0 }))).toBe('');
  expect(render(h(SearchTrigger, { href: ' ' }))).toBe('');
  const markup = [1, 2, 3].map(current => [
    h(SeriesNavigation, { title: 'SRE', href: '/series/', parts, current }),
    h(Pagination, { current, total: 3, prev: '/before/', next: '/after/' }),
  ].map(node => render(node)).join('')).join('');
  await fixture(page, markup + render(h(LocaleProvider, { locale: 'en' },
    h(SeriesNavigation, { title: 'SRE', href: '/series/', parts: [next], current: 1 }),
    h(Pagination, { current: 1, total: 1, prev: '/before/', next: '/after/' }),
    h(ArticleNavigation, { prev }), h(ArticleNavigation, { next }),
    h(SearchTrigger, { href: '/search/?q=two+words&tag=sre' }))));
  const series = page.locator('.series-nav');
  const pagination = page.locator('.pagination');
  await expect(series.locator('[aria-current="page"]')).toHaveText([...parts, next].map(part => part.title));
  await expect(series.last()).toContainText('Part 1 of 1');
  await expect(series.last().locator('ol a')).toHaveCount(0);
  await expect(series.first().locator('.series-nav__header a')).toHaveAttribute('href', '/series/');
  for (const [i, part] of parts.entries()) {
    await expect(series.nth(i).locator('li')).toHaveText(parts.map(entry => entry.title));
    expect(await series.nth(i).locator('li a').evaluateAll(nodes => nodes.map(a => a.pathname)))
      .toEqual(parts.filter(entry => entry !== part).map(entry => entry.href));
  }
  await expect(pagination.locator('[aria-current="page"]')).toHaveText([
    'Страница 1 из 3', 'Страница 2 из 3', 'Страница 3 из 3', 'Page 1 of 1',
  ]);
  for (const [i, rels] of [['next'], ['prev', 'next'], ['prev'], []].entries()) {
    expect(await pagination.nth(i).locator('a').evaluateAll(nodes => nodes.map(a => a.rel))).toEqual(rels);
  }
  await expect(page.locator('.post-nav').first().getByRole('link')).toHaveAttribute('rel', 'prev');
  await expect(page.locator('.post-nav').last().getByRole('link')).toHaveAttribute('rel', 'next');
  await expect(page.getByRole('link', { name: 'Search', exact: true })).toHaveAttribute('href', '/search/?q=two+words&tag=sre');
  await expect(page.locator('a[aria-current], a:not([href]), a[href=""], a[href="#"]')).toHaveCount(0);
});

test.describe('Навигация · касание', () => {
  test.use({ hasTouch: true });
  test('Локальный поиск в узкой колонке и переход по дате', async ({ page }) => {
    await page.goto('/demo/?theme=dark&width=320#material-archive');
    const frame = page.frameLocator('main > .demo-viewport > iframe');
    const trigger = frame.locator('button.search-trigger');
    await expect(frame.locator('#material-archive')).toBeInViewport();
    for (const link of await frame.locator('.search-trigger, .series-nav a, .pagination a').all()) {
      const box = await link.boundingBox();
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    }
    await trigger.tap();
    await expect(frame.getByRole('searchbox')).toBeFocused();
    await frame.getByRole('button', { name: 'Отмена' }).tap();
    await expect(trigger).toBeFocused();
    await frame.locator('a.search-trigger').tap();
    await expect(page).toHaveURL(/q=.+#results$/);
    await frame.locator('.post-nav__next a').tap();
    await expect(frame.locator('.series-nav__header')).toContainText('Часть 3 из 3');
    await expect(frame.locator('.post-nav__next')).toHaveCount(0);
    await frame.locator('.series-nav__header a').tap();
    await expect(frame.locator('#cycle')).toBeInViewport();
  });
});

for (const theme of ['light', 'dark']) {
  test(`Навигация · Hugo и React, длинные подписи и печать · ${theme}`, async ({ page }) => {
    const legacy = `<nav class="post-nav" aria-label="Соседние посты">
      <div class="post-nav__prev"><a href="/older/" rel="prev"><span class="post-nav__label">← Предыдущий</span><span class="post-nav__title">${prev.title}</span></a></div>
      <div class="post-nav__next"><a href="/newer/" rel="next"><span class="post-nav__label">Следующий →</span><span class="post-nav__title">${next.title}</span></a></div>
    </nav>`;
    await fixture(page, `<main class="container">${legacy}${render(h(ArticleNavigation, { prev, next }))}
      ${render(h(SeriesNavigation, { title: 'Проверка', href: '/all/', parts, current: 2 }))}
      ${render(h(Pagination, { current: 2, total: 3, prev: '/p1/', next: '/p3/' }))}
      ${render(h(SearchTrigger, { href: '/search/' }))}</main>`, theme);
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      for (const nav of await page.locator('.post-nav').all()) {
        const [left, right] = await nav.locator('a').evaluateAll(links => links.map(link => link.getBoundingClientRect()));
        if (width === 320) expect(right.y).toBeGreaterThanOrEqual(left.bottom);
        else expect(right.y).toBe(left.y);
      }
      // У строчных ссылок clientWidth равен нулю. Проверяем каждую строку относительно nav.
      expect(await page.locator('nav').evaluateAll(nodes => nodes.every(nav => {
        const box = nav.getBoundingClientRect();
        return nav.scrollWidth <= nav.clientWidth + 1 && [...nav.querySelectorAll('a')].every(link =>
          [...link.getClientRects()].every(r => r.left >= box.left - 1 && r.right <= box.right + 1));
      }))).toBe(true);
      await page.emulateMedia({ media: 'print' });
      await expect(page.locator('nav:visible, .search-trigger:visible')).toHaveCount(0);
      await page.emulateMedia({ media: 'screen' });
    }
  });

  test(`Навигация · поиск с клавиатуры, выдача и серия · ${theme}`, async ({ page, tab }) => {
    await page.setViewportSize({ width: theme === 'light' ? 320 : 1440, height: 800 });
    await page.goto(`/demo/?theme=${theme}&tag=sre&tag=ops&page=3#material-archive`);
    await ready(page);
    const materials = page.locator('.demo-materials');
    const trigger = materials.locator('button.search-trigger');
    const dialog = materials.getByRole('dialog');
    const input = dialog.getByRole('searchbox');
    const query = 'Уведомления';
    const press = key => page.keyboard.press(key);
    await expect(page.locator('#material-archive')).toBeFocused();
    await press(tab);
    await expect(materials.locator('a.search-trigger')).toBeFocused();
    await press(tab);
    await expect(trigger).toBeFocused();
    await press('Space');
    await expect(input).toBeFocused();
    await press('Escape');
    await expect(trigger).toBeFocused();
    await press('Enter');
    await dialog.getByRole('button', { name: 'Отмена' }).click();
    await expect(trigger).toBeFocused();
    await press('Enter');
    await input.fill(query);
    await press('Enter');
    const check = async (target, number) => {
      await expect(page.locator(`#${target}`)).toBeFocused();
      const url = new URL(page.url());
      expect(url.hash).toBe(`#${target}`);
      expect(url.searchParams.get('q')).toBe(query);
      expect(url.searchParams.getAll('tag')).toEqual(['sre', 'ops']);
      expect(url.searchParams.get('page')).toBe(number === 1 ? null : String(number));
      expect(url.searchParams.get('theme')).toBe(theme);
    };
    await check('results', 1);
    await press(tab);
    await press(tab);
    await expect(materials.locator('.pagination__next')).toBeFocused();
    await press('Enter');
    await expect(materials.locator('.pagination__pos')).toHaveText('Страница 2 из 3');
    await check('results', 2);
    const returnUrl = page.url();
    await press(tab);
    await expect(materials.locator('#results + .lp-card a')).toBeFocused();
    await press('Enter');
    await check('reader', 2);
    await expect(materials.locator('.series-nav__header')).toContainText('Часть 1 из 3');
    await expect(materials.locator('.post-nav__next')).toContainText('доставку');
    const second = materials.locator('.series-nav ol a').first();
    await expect(second).toContainText('группировать');
    await second.press('Enter');
    await expect(materials.locator('.series-nav__header')).toContainText('Часть 2 из 3');
    await check('reader', 2);
    await expect(materials.locator('.post-nav__prev')).toHaveCount(0);
    await materials.getByText('Вернуться к выдаче').press('Enter');
    await expect(page).toHaveURL(returnUrl);
    await check('results', 2);
    await materials.locator('.pagination__next').press('Enter');
    await expect(materials.locator('.pagination__pos')).toHaveText('Страница 3 из 3');
    await check('results', 3);
    await materials.locator('.pagination__prev').press('Enter');
    await expect(page).toHaveURL(returnUrl);
  });
}
