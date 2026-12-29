import { createElement as h } from 'react';
import { renderToString, renderToStaticMarkup as render } from 'react-dom/server';
import { expect } from 'playwright/test';
import {
  Badge, Breadcrumbs, Callout, CodeBlock, Grid, LocaleProvider, PostCard, ProjectCard, RefreshBanner,
  SiteHeader, Tag, ThemeProvider, ThemeToggle,
} from '../dist/index.js';
import { fixture, ready } from '../scripts/browser.mjs';
import { test } from './browser.mjs';
import { LocaleSample } from './locale.mjs';

test('Локаль · SSR, гидратация, смена языка и состояния копирования', async ({ page }) => {
  const html = renderToString(h(LocaleSample));
  expect(html).toContain('14 March 2026');
  expect(html).toContain('21 posts');
  expect(html).not.toMatch(/[а-яё]/i);
  const errors = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  await page.setViewportSize({ width: 320, height: 800 });
  await fixture(page, `<div id="scene" data-name="locale">${html}</div><script src="/test-results/scenes.js"></script>`);
  await expect(page.locator('#outer')).toHaveAttribute('lang', 'en-GB');
  await expect(page.locator('.header__logo')).toHaveAccessibleName('SRE — home');
  await expect(page.locator('.theme-toggle')).toHaveAccessibleName('Toggle theme');
  await expect(page.locator('summary')).toHaveText('Menu');
  for (const nav of await page.locator('.header nav').all()) await expect(nav).toHaveAttribute('aria-label', 'Main navigation');
  await expect(page.locator('.breadcrumbs')).toHaveAccessibleName('Breadcrumbs');
  await expect(page.locator('.callout')).toHaveAccessibleName('Warning');
  await expect(page.locator('.badge')).toHaveText('Pinned');
  await expect(page.locator('.proj-card__link')).toHaveAccessibleName('DB');
  await expect(page.locator('.proj-card__badge')).toHaveText(['Featured', 'Maintenance']);
  const banners = page.locator('.refresh-banner__label');
  await expect(banners).toHaveText(['Last revised', 'Revised']);
  const copy = page.locator('.codeblock__copy');
  const status = page.locator('.codeblock__status');
  await expect(copy).toHaveAccessibleName('Copy code');
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: {
    writeText: () => new Promise(resolve => { window.copied = resolve; }),
  } }));
  await copy.click();
  await expect(status).toHaveText('Copying…');
  await page.evaluate(() => window.copied());
  await expect(status).toHaveText('Copied');
  await page.evaluate(() => { navigator.clipboard.writeText = async () => { throw Error('denied'); }; });
  await copy.click();
  await expect(status).toHaveText('Could not copy. Select the text and copy it manually.');
  await page.getByRole('button', { name: 'RU' }).click();
  await expect(copy).toHaveAccessibleName('Скопировать код');
  await expect(status).toContainText('вручную');
  await expect(banners).toHaveText(['актуализировано', 'Revised']);
  await expect(page.locator('.proj-card__badge')).toHaveText(['Рекомендую', 'На поддержке']);
  await expect(page.locator('.post-card__meta')).toContainText('14 марта 2026');
  await expect(page.locator('.tag')).toHaveAccessibleName('API 21 запись');
  expect(errors).toEqual([]);
});

test('Локаль · словари, регион, запасной язык, авторские подписи и статусы', async ({ page }) => {
  const project = props => h(ProjectCard, { name: 'API', href: '#api', ...props });
  const pinned = h(Badge, { variant: 'pinned' });
  const custom = { en: { pinned: 'Sticky', active: 'Running', copy: 'Copy', breadcrumbs: 'Path' }, fr: { pinned: 'Épinglé' } };
  await fixture(page, render(h(ThemeProvider, null,
    pinned, h(LocaleProvider, { locale: 'xx-YY' }, pinned), h(LocaleProvider, { locale: 'bad_tag' }, pinned),
    h(LocaleProvider, { locale: 'fr-CA', messages: custom }, pinned),
    h(LocaleProvider, { locale: 'en-US', messages: custom }, pinned,
      h(ThemeToggle, { label: 'Switch' }), h(SiteHeader, { logoLabel: 'Start', showThemeToggle: false }),
      h(RefreshBanner, { label: h('em', null, 'As of') }), h(Breadcrumbs, { label: 'Trail', items: [] }),
      h(Callout, { type: 'tip', lang: 'ru' }), h(Callout, { 'aria-label': 'Help' }),
      h(PostCard, { title: 'API', href: '#api', pinned: true, pinnedLabel: 'Pin', date: h('time', null, '14.03'), readingTime: '5m' }),
      h(CodeBlock, { copyLabel: 'Save', code: 'true' }),
      project({}), project({ status: 'active' }), project({ status: 'active', statusLabel: 'Ready' }),
      project({ status: 'featured' }), project({ status: 'featured', featured: true, statusLabel: 'Pick' }),
      project({ status: 'archived', featured: true }), project({ statusLabel: h('em', null, 'Live') })))));
  await expect(page.locator('.badge')).toHaveText(['Закреплено', 'Закреплено', 'Закреплено', 'Épinglé', 'Sticky', 'Pin']);
  await expect(page.locator('.proj-card').first().locator('.proj-card__badge')).toHaveCount(0);
  await expect(page.locator('.proj-card__badge')).toHaveText(['Running', 'Ready', 'Featured', 'Pick', 'Featured', 'Archived', 'Live']);
  await expect(page.locator('.post-card__meta time')).toHaveText('14.03');
  await expect(page.locator('.post-card__meta')).toHaveText('14.03 · 5m');
  await expect(page.locator('.refresh-banner__label em')).toHaveText('As of');
  for (const [selector, name] of [['.theme-toggle', 'Switch'], ['.header__logo', 'Start'], ['.codeblock__copy', 'Save'],
    ['.breadcrumbs', 'Trail'], ['.callout--tip', 'Совет'], ['.callout--note', 'Help']]) {
    await expect(page.locator(selector)).toHaveAccessibleName(name);
  }
});

for (const locale of ['ru', 'en']) {
  test(`ProjectCard · рекомендация, стек и один переход на 320 px · ${locale}`, async ({ page, browserName }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const name = 'obsidian-vault-full-statistics-plugin'.repeat(2);
    const labels = locale === 'ru' ? ['Активен', 'На поддержке', 'В архиве'] : ['Active', 'Maintenance', 'Archived'];
    const featuredLabel = locale === 'ru' ? 'Рекомендую' : 'Featured';
    const projects = ['active', 'maintenance', 'archived'].flatMap(status => [false, true].map(featured =>
      h(ProjectCard, { status, featured, name: h('em', null, `${name}-${status}`), lang: 'TypeScript+JavaScript'.repeat(3),
        href: 'https://example.org/repo', external: true })));
    await fixture(page, render(h('main', { className: 'container' },
      h(LocaleProvider, { locale, className: 'container' }, h(Grid, null,
        h(ProjectCard, { name: 'Docs', href: '#docs', status: 'featured', statusLabel: 'Top' }), ...projects)),
      h('p', { id: 'docs' }, 'README'))));
    const cards = page.locator('.proj-card');
    await expect(cards.first().locator('.proj-card__lang, .proj-card__external')).toHaveCount(0);
    await expect(cards.first().locator('.proj-card__badge')).toHaveText('Top');
    for (const [i, label] of labels.entries()) {
      await expect(cards.nth(1 + i * 2).locator('.proj-card__badge')).toHaveText([label]);
      await expect(cards.nth(2 + i * 2).locator('.proj-card__badge')).toHaveText([featuredLabel, label]);
    }
    for (const card of await cards.all()) {
      await expect(card.getByRole('link')).toHaveAccessibleName(await card.locator('h3').textContent());
    }
    await expect(cards.locator('a[target]')).toHaveCount(0);
    await expect(cards.locator('a[rel="external"]')).toHaveCount(6);
    await expect(cards.locator('.proj-card__external[aria-hidden="true"]:visible')).toHaveCount(6);
    expect(await page.locator('.grid, .proj-card, .proj-card__head, .proj-card__name, .proj-card__lang').evaluateAll(nodes =>
      nodes.every(el => el.scrollWidth <= el.clientWidth))).toBe(true);
    await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
    const link = page.getByRole('link', { name: 'Docs' });
    await expect(link).toBeFocused();
    await expect(link).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#docs$/);
  });
}

test('Локаль · формы счётчика и два языка в витрине', async ({ page }) => {
  const counts = [0, 1, 2, 5, 11, 21, 12345];
  const links = locale => render(h(LocaleProvider, { locale }, ...counts.map(count =>
    h(Tag, { variant: 'cloud', href: '#api', count }, 'API'))));
  await fixture(page, links('ru') + links('en'));
  for (const [lang, words] of [['ru', ['записей', 'запись', 'записи', 'записей', 'записей', 'запись', 'записей']],
    ['en', counts.map(n => n === 1 ? 'post' : 'posts')]]) {
    const tags = page.locator(`div[lang="${lang}"] .tag`);
    for (const [i, count] of counts.entries()) {
      const number = count.toLocaleString(lang);
      await expect(tags.nth(i).locator('.tag__count')).toHaveText(number);
      await expect(tags.nth(i)).toHaveAccessibleName(`API ${number} ${words[i]}`);
    }
  }
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/demo/?theme=dark#locales');
  await ready(page);
  await expect(page.locator('#locale-ru .codeblock__copy')).toHaveAccessibleName('Скопировать код');
  await expect(page.locator('#locale-en .codeblock__copy')).toHaveAccessibleName('Copy code');
  await expect(page.locator('#locale-ru .proj-card__badge')).toHaveText(['Рекомендую', 'На поддержке']);
  await expect(page.locator('#locale-en .proj-card__badge')).toHaveText(['Featured', 'Maintenance']);
});

test('Локаль · длинные переводы и RTL при 320 px', async ({ page }) => {
  const text = 'LongTranslation'.repeat(6);
  await page.setViewportSize({ width: 320, height: 800 });
  await fixture(page, render(h(LocaleProvider, { locale: 'en', dir: 'rtl', messages: {
    en: { menu: text, maintenance: text, pinned: text, updated: text },
  } }, h(ThemeProvider, null,
    h(SiteHeader, { nav: [{ label: text, href: '#api' }] }),
    h(ProjectCard, { name: 'API', href: '#api', status: 'maintenance' }),
    h(RefreshBanner), h(PostCard, { title: 'API', href: '#api', pinned: true })))));
  await page.locator('summary').click();
  await expect(page.locator('.header__menu-panel')).toBeInViewport({ ratio: 0.99 });
  await expect(page.locator('.header')).toHaveCSS('direction', 'rtl');
  await expect(page.locator('.proj-card__badge')).toHaveText(text);
  const overflow = await page.locator('body, body *').evaluateAll(nodes => nodes.filter(el =>
    el.clientWidth && el.scrollWidth > el.clientWidth + 1).map(el => el.className));
  expect(overflow).toEqual([]);
});
