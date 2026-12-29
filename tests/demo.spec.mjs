import { expect } from 'playwright/test';
import { fixture, ready } from '../scripts/browser.mjs';
import { scene, test } from './browser.mjs';
import tokens from '../tokens/tokens.json' with { type: 'json' };

for (const width of [390, 1440]) {
  test(`Витрина · сравнение, история и фокус · ${width}px`, async ({ page, tab }) => {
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
    for (const column of await columns.all()) {
      const gap = await column.locator('.post-card').evaluateAll(([first, second]) =>
        second.getBoundingClientRect().top - first.getBoundingClientRect().bottom);
      expect(gap, 'Между карточками постов должен быть отступ').toBeGreaterThan(0);
    }
    await expect(columns.locator('.theme-toggle')).toHaveCount(0);
    await expect(button('Сравнить')).toHaveAttribute('aria-pressed', 'true');
    await page.evaluate(() => { window.sameDocument = true; });
    await button('Светлая').click();
    await check('light');
    // После клика программный focus() не включает :focus-visible в Firefox.
    await toggle.press(`Shift+${tab}`);
    await page.keyboard.press(tab);
    await expect(toggle).toBeFocused();
    await page.keyboard.press('Enter');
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
    await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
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

test('Врезки · компактная заметка и видимое предупреждение', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/demo/?theme=light#callout-note');
  await ready(page);
  const note = page.getByRole('note', { name: 'Заметка' });
  await expect(note).toBeInViewport();
  const danger = page.locator('#callout-danger');
  const padding = el => parseFloat(getComputedStyle(el).paddingTop);
  expect(await note.evaluate(padding)).toBeLessThan(await danger.evaluate(padding));
  await expect(danger.locator('details')).not.toHaveAttribute('open');
  await expect(danger.locator('.callout__content > p')).toContainText('проверьте резервную копию');
  await expect(danger.locator('.callout__content > p')).toBeVisible();
  await danger.locator('summary').press('Enter');
  await expect(danger.locator('.collapse__content')).toBeVisible();
});

test('Указатель · клавиатура, фильтр, локальные цели и уникальные id', async ({ page, tab }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/demo/');
  await ready(page);
  const nav = page.getByRole('navigation', { name: 'Указатель витрины' });
  await expect(nav.getByRole('heading')).toHaveText(['Основы', 'Компоненты', 'Сценарии', 'Поверхности']);
  const search = nav.getByRole('searchbox');
  await search.fill('неизвестный компонент');
  await expect(nav.getByRole('status')).toContainText('Ничего не найдено');
  await expect(nav.getByRole('link')).toHaveCount(0);
  await search.fill('  pRoJeCtCaRd ');
  await expect(nav.getByRole('link')).toHaveText('Проекты');
  await search.press(tab);
  await expect(nav.getByRole('link')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#light-projects')).toBeFocused();
  const section = page.getByRole('region', { name: 'Проекты' }).first();
  await section.locator('summary').click();
  await expect(section.locator('details')).toContainText('<ProjectCard');
  await expect(section.locator('details')).toContainText('--bg-elev');
  await search.fill('maintenance');
  await nav.getByRole('link').click();
  await expect(page.locator('#light-maintenance')).toBeInViewport();
  await search.fill('auto');
  await nav.getByRole('link').click();
  const menu = page.locator('.showcase').first().locator('.header-bilingual');
  await menu.locator('summary').press('Enter');
  await expect(menu.getByRole('link', { name: 'Reliability engineering handbook' })).toBeVisible();
  await menu.locator('summary').press('Escape');
  await expect(menu.locator('summary')).toBeFocused();
  await search.clear();
  expect(await page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map(el => el.id);
    return {
      duplicates: ids.filter((id, i) => ids.indexOf(id) !== i),
      broken: [...document.links].filter(link => !ids.includes(decodeURIComponent(link.hash.slice(1)))).map(link => link.href),
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  })).toEqual({ duplicates: [], broken: [], overflow: 0 });
});

test('Ширина · реальные media queries, история и ссылки после смены темы', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/demo/?theme=dark&width=320#code-block');
  const frame = page.frameLocator('iframe');
  const column = frame.locator('.showcase');
  const size = value => page.getByRole('button', { name: `${value} px` });
  const check = async width => {
    await expect(column).toHaveCSS('width', `${width}px`);
    expect(await column.evaluate(el => {
      const win = el.ownerDocument.defaultView;
      return [win.innerWidth, win.matchMedia('(min-width: 768px)').matches, el.ownerDocument.documentElement.scrollWidth];
    })).toEqual([width, width >= 768, width]);
    const grid = frame.locator('.grid--2');
    expect(await grid.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(width >= 768 ? 2 : 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  };
  await check(320);
  await expect(frame.locator('#code-block')).toBeInViewport();
  await page.evaluate(() => { window.sameDocument = true; });
  await frame.locator('.showcase > .header .theme-toggle').click();
  await size(390).click();
  await check(390);
  await size(768).click();
  await check(768);
  await frame.getByRole('link', { name: 'Вывод без подсветки' }).click();
  await expect(page).toHaveURL(/\?theme=light&width=768#code-collapse$/);
  expect(await page.evaluate(() => window.sameDocument)).toBe(true);
  await page.goBack();
  await expect(frame.locator('#code-block')).toBeInViewport();
  await page.goBack();
  await check(390);
  await page.goForward();
  await check(768);
  await page.reload();
  await check(768);
  await expect(column).toHaveAttribute('data-theme', 'light');
  await expect(frame.locator('#code-block')).toBeInViewport();
  await page.getByRole('button', { name: 'Полная' }).click();
  await expect(page.locator('#code-block')).toBeInViewport();
  await size(320).click();
  await check(320);
});

test('Сравнение · один раздел в двух окнах, независимая прокрутка', async ({ page }) => {
  await page.goto('/demo/?width=390#dark-projects');
  const light = page.frameLocator('iframe[title^="Светлая"]');
  const dark = page.frameLocator('iframe[title^="Тёмная"]');
  await expect(dark.locator('#dark-projects')).toBeInViewport();
  await expect(light.locator('#light-projects')).toBeInViewport();
  await dark.getByRole('link', { name: 'maintenance', exact: true }).click();
  await expect(page).toHaveURL(/\?width=390#dark-maintenance$/);
  await expect(light.locator('#light-maintenance')).toBeInViewport();
  await dark.locator('body').evaluate(el => el.ownerDocument.defaultView.scrollTo(0, 0));
  await expect(dark.locator('#dark-maintenance')).not.toBeInViewport();
  await expect(light.locator('#light-maintenance')).toBeInViewport();
  await page.getByRole('searchbox').fill('maintenance');
  await page.locator('.demo-catalog a').click();
  await expect(dark.locator('#dark-maintenance')).toBeInViewport();
  const top = target => target.evaluate(el => el.getBoundingClientRect().top);
  expect(Math.abs(await top(light.locator('#light-maintenance')) - await top(dark.locator('#dark-maintenance')))).toBeLessThan(2);
});

test('Витрина · один материал в трёх форматах, Tab не попадает на обложку', async ({ page, tab }) => {
  await page.goto('/demo/?theme=light#post-formats');
  await ready(page);
  const formats = page.getByRole('region', { name: 'Форматы публикации' });
  const title = await formats.getByRole('heading', { level: 3 }).first().innerText();
  await expect(formats.getByRole('heading', { level: 3 })).toHaveText([title, title, title]);
  await expect(formats.getByRole('link', { name: title })).toHaveCount(3);
  await formats.locator('summary').focus();
  for (const href of ['#talks', '#talks', '#slides', '#resume-print', '#talks']) {
    await page.keyboard.press(tab);
    const link = formats.locator('a:focus-visible');
    await expect(link).toHaveAttribute('href', href);
    await expect(link).not.toHaveCSS('outline-style', 'none');
  }
});

test('Витрина · карточка → статья → код и возврат по истории', async ({ page }) => {
  await page.goto('/demo/?theme=dark#burn-rate');
  await ready(page);
  const card = page.locator('#burn-rate .post-card__title a');
  await expect(page.locator('#recent-ru a')).toHaveAttribute('href', '#article');
  await card.press('Enter');
  await expect(page).toHaveURL(/#article$/);
  const article = page.locator('.demo-article');
  await expect(article.locator('.post__title')).toHaveText(await card.innerText());
  await expect(article).toHaveCSS('max-width', tokens.size['content-width']);
  await article.getByRole('link', { name: /расчёт на Python/ }).click();
  await expect(page).toHaveURL(/#burn-rate-code$/);
  await page.reload();
  await expect(page.locator('#burn-rate-code')).toBeInViewport();
  await expect(page.locator('#burn-rate-code code')).toContainText('rate = errors / budget');
  await page.goBack();
  await expect(page.locator('#article')).toBeInViewport();
});

test('Витрина · профиль → опыт → печать только резюме в двух темах', async ({ page }) => {
  await page.goto('/demo/?width=320#dark-profile');
  const dark = page.frameLocator('iframe[title^="Тёмная"]');
  const menu = dark.getByRole('navigation', { name: 'Разделы резюме' });
  await expect(menu.getByRole('link')).toHaveCount(7);
  await dark.getByRole('link', { name: 'К опыту работы' }).click();
  await expect(dark.locator('#dark-experience')).toBeFocused();
  await expect(menu.locator('[aria-current="location"]')).toHaveText('Опыт');
  await dark.getByRole('link', { name: 'К печатной версии' }).click();
  await expect(page).toHaveURL(/\?width=320#dark-resume-print$/);
  for (const [theme, label] of [['light', 'Светлая'], ['dark', 'Тёмная']]) {
    const frame = page.frameLocator(`iframe[title^="${label}"]`);
    await expect(frame.locator(`#${theme}-resume-print`)).toBeInViewport();
    const preview = frame.locator('.demo-paper');
    expect(await preview.evaluate(el => el.scrollWidth > el.clientWidth && el.ownerDocument.documentElement.scrollWidth === 320)).toBe(true);
    const paper = frame.frameLocator('.demo-paper iframe');
    const sheet = paper.locator('.sheet');
    await expect(sheet.locator('h1')).toHaveText('Анна Орлова');
    await expect(sheet.locator('table')).toHaveText(await frame.locator(`#${theme}-experience + .md-content table`).textContent());
    await expect(paper.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(sheet.locator('a, button, nav, footer')).toHaveCount(0);
    await expect(sheet.locator('address')).toContainText('anna@example.org');
    await expect(frame.locator('.resume')).toHaveCSS('max-width', tokens.size['resume-width']);
    expect(await sheet.evaluate(el => [el.offsetWidth, el.offsetHeight])).toEqual([794, 1123]);
    await sheet.evaluate(el => { el.ownerDocument.defaultView.print = () => { el.dataset.printed = 'yes'; }; });
    await frame.getByRole('button', { name: 'Распечатать резюме' }).click();
    await expect(sheet).toHaveAttribute('data-printed', 'yes');
  }
  await page.emulateMedia({ media: 'print' });
  await expect(dark.frameLocator('.demo-paper iframe').locator('.sheet')).toHaveCSS('padding-top', '0px');
});

test('Витрина · подписи палитры и переход к графику', async ({ page }) => {
  await page.goto('/demo/#dark-palette');
  for (const theme of ['light', 'dark']) {
    const swatches = page.locator(`#${theme}-chart-series i`);
    await expect(swatches).toHaveCount(8);
    await expect(swatches).toHaveText(Array(8).fill(''));
    await expect(page.locator(`#${theme}-chart-series span`)).toHaveText(Array.from({ length: 8 }, (_, i) => `Серия ${i + 1}`));
  }
  await page.locator('#dark-chart-series + p a').click();
  await expect(page.locator('#dark-latency-chart svg')).toBeInViewport();
});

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
