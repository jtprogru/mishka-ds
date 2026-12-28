import { expect } from 'playwright/test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CodeBlock } from '../dist/index.js';
import { contrast } from '../scripts/contrast.mjs';
import { scene, test } from './browser.mjs';

async function checkCodeLayout(page) {
  for (const block of await page.locator('.codeblock').all()) {
    const pre = await block.locator('pre').boundingBox();
    expect(await block.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    for (const item of await block.locator('.codeblock__lang, .codeblock__filename, button').all()) {
      const box = await item.boundingBox();
      expect(box.y + box.height).toBeLessThanOrEqual(pre.y);
    }
  }
}

test('CodeBlock · серверная подсветка без браузера', () => {
  const html = renderToStaticMarkup(createElement(CodeBlock, {
    code: 'return', lang: 'js', filename: 'A&B.js', copyable: false,
    highlight: (code, lang) => `<span class="hljs-keyword ${lang}">${code}</span>`,
  }));
  expect(html).toContain('<span class="codeblock__filename">A&amp;B.js</span>');
  expect(html).toContain('<span class="hljs-keyword js">return</span>');
  expect(html).not.toContain('<button');
});

for (const theme of ['light', 'dark']) {
  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`Сайт · ${theme} · ${width}px`, async ({ page }) => {
      await scene(page, 'web', theme, width);
      const toggle = page.getByRole('button', { name: 'Переключить тему' });
      const copy = page.getByRole('button', { name: 'Скопировать код' });

      await test.step('Клавиатура и меню, в том числе в узкой колонке', async () => {
        const headers = page.getByRole('banner');
        await expect(headers).toHaveCount(2);
        for (const [i, header] of (await headers.all()).entries()) {
          const menu = header.locator('summary');
          const link = header.getByRole('link', { name: 'Статьи' });
          if (i === 1 || width < 768) {
            await expect(menu).toBeVisible();
            await menu.press('Enter');
            await page.keyboard.press('Tab');
            await expect(link).toBeFocused();
            await page.keyboard.press('Escape');
            await expect(menu).toBeFocused();
            await expect(link).toHaveCount(0);
          } else {
            await expect(link).toBeVisible();
          }
        }
      });

      await test.step('Тема, фокус и reduced motion без тестового сброса CSS', async () => {
        const body = page.locator('body');
        const bg = await body.evaluate(el => getComputedStyle(el).backgroundColor);
        await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
        for (const button of [toggle, copy]) {
          const duration = await button.evaluate(el => getComputedStyle(el).transitionDuration);
          for (const value of duration.split(',')) expect(parseFloat(value)).toBeLessThan(0.001);
        }
        await toggle.press('Enter');
        await expect(toggle).toBeFocused();
        await expect(toggle).not.toHaveCSS('outline-style', 'none');
        await expect(toggle).toHaveAttribute('aria-pressed', String(theme === 'light'));
        await expect(body).not.toHaveCSS('background-color', bg);
        await toggle.press('Space');
        await expect(body).toHaveCSS('background-color', bg);
      });

      await test.step('Имена и цели ссылок карточек и вложенной категории', async () => {
        const cards = page.locator('#cards');
        for (const [name, href] of [['Дежурства', '#post'], ['SRE', '#sre'], ['uptime', '#project'], ['Архив', '#archive'], ['checks', '#checks']]) {
          const link = cards.getByRole('link', { name, exact: true });
          await expect(link).toHaveAttribute('href', href);
          await link.click();
          expect(new URL(page.url()).hash).toBe(href);
        }
      });

      await test.step('Отказ Clipboard, отсутствие API и повтор с исходным текстом', async () => {
        const status = page.getByRole('status');
        await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
          configurable: true, value: { writeText: async () => { throw new DOMException('Denied', 'NotAllowedError'); } },
        }));
        await copy.press('Enter');
        await expect(status).toContainText('вручную');
        await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
          value: { writeText: async text => { window.copied = text; } },
        }));
        await copy.press('Enter');
        await expect(status).toHaveText('Скопировано');
        expect(await page.evaluate(() => window.copied)).toBe(await page.locator('pre code').first().textContent());
        await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
        await copy.press('Enter');
        await expect(status).toContainText('вручную');
        await expect(status).toBeVisible();
      });

      await test.step('Границы контента, первая строка и локальная прокрутка', async () => {
        const overflow = await page.locator('body, body *').evaluateAll(nodes => nodes
          .filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 1 && !el.matches('pre, table'))
          .map(el => `${el.tagName}.${el.className} +${el.scrollWidth - el.clientWidth}px`));
        expect(overflow).toEqual([]);
        await expect(page.locator('.codeblock__lang')).toHaveCount(2);
        await checkCodeLayout(page);
        const scrollers = [page.locator('pre').first()];
        if (width < 768) scrollers.push(page.locator('table'));
        for (const el of scrollers) {
          await expect(el).toHaveCSS('overflow-x', 'auto');
          expect(await el.evaluate(node => { node.scrollLeft = 100; return node.scrollLeft; })).toBeGreaterThan(0);
        }
      });

      await test.step('Контраст подписи языка', async () => {
        const [fg, bg] = await page.locator('.codeblock__lang').first().evaluate(el =>
          [getComputedStyle(el).color, getComputedStyle(el.parentElement).backgroundColor]);
        const rgb = color => color.match(/\d+/g).map(Number);
        expect(contrast(rgb(fg), rgb(bg)), `${fg} / ${bg}`).toBeGreaterThanOrEqual(4.5);
      });
    });
  }

  test(`Callout · тип, текст и раскрытие на 320 px · ${theme}`, async ({ page, browserName }) => {
    await scene(page, 'callouts', theme, 320);
    const notes = page.locator('#plain .callout, #prose .callout');
    await expect(notes).toHaveCount(10);
    for (const name of ['Заметка', 'Совет', 'Важно', 'Предупреждение', 'Осторожно']) {
      await expect(page.getByRole('note', { name, exact: true })).toHaveCount(2);
    }
    const styles = await notes.evaluateAll(nodes => nodes.map(note => {
      const [first, last] = note.querySelectorAll('p');
      const code = getComputedStyle(note.querySelector('code'));
      return {
        overflow: note.scrollWidth - note.clientWidth,
        start: getComputedStyle(first).marginTop, end: getComputedStyle(last).marginBottom,
        gap: Math.round(last.getBoundingClientRect().top - first.getBoundingClientRect().bottom),
        font: code.fontFamily, bg: code.backgroundColor, color: code.color,
        link: getComputedStyle(note.querySelector('a')).textDecorationLine,
      };
    }));
    for (const style of styles) {
      expect(style).toMatchObject({ overflow: 0, start: '0px', end: '0px', gap: 8, link: 'underline' });
      expect(style.font).toContain('Iosevka');
      expect(style.bg).not.toBe('rgba(0, 0, 0, 0)');
      expect(style).toEqual(styles[0]);
    }
    const help = page.getByRole('note', { name: 'Справка' });
    for (const item of await help.locator('button code, pre code').all()) {
      await expect(item).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    }
    for (const item of await help.locator('a').all()) await expect(item).toHaveCSS('text-decoration-line', 'none');
    const warning = page.getByRole('note', { name: 'Warning' });
    const summary = warning.locator('summary');
    await expect(warning.getByText('Check the backup.')).toBeVisible();
    await expect(warning.getByText('Check the latest restore.')).toBeHidden();
    await notes.last().locator('a').focus();
    await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
    await expect(summary).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(warning.getByText('Check the latest restore.')).toBeVisible();
    await page.keyboard.press('Space');
    await expect(warning.getByText('Check the latest restore.')).toBeHidden();
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('body')).toHaveCSS('min-height', '0px');
    for (const note of await notes.all()) {
      await expect(note.locator('.callout__icon')).toHaveCSS('color', 'rgb(0, 0, 0)');
      await expect(note.locator('a')).toHaveCSS('text-decoration-line', 'underline');
    }
  });

  test(`CodeBlock · панель, буфер и печать · ${theme}`, async ({ page, browserName }) => {
    await scene(page, 'code', theme, 320);
    const yaml = page.locator('#yaml');
    const filename = yaml.locator('.codeblock__filename');
    const copy = yaml.getByRole('button', { name: 'Скопировать YAML' });
    const status = yaml.getByRole('status');
    const source = `metadata:\n  name: ${'api-'.repeat(32)}worker\n  description: '<api> & worker'  \n`;
    await expect(filename).toHaveText('clusters/Production/monitoring/PrometheusRule-ErrorBudgetBurn.yaml');
    await expect(filename).toHaveCSS('text-transform', 'none');
    await expect(yaml.locator('.hljs-attr').first()).toHaveText('metadata:');
    expect(await yaml.locator('code').textContent()).toBe(source);
    await expect(page.locator('#log .codeblock__filename')).toHaveText('logs/API.log');
    await expect(page.locator('#log code')).toHaveText('<api> & worker');
    await expect(page.locator('#log code *, #log button, #plain > :not(pre)')).toHaveCount(0);
    for (const width of [320, 390, 768]) {
      await page.setViewportSize({ width, height: 800 });
      await expect(copy).toBeVisible();
      const lines = el => Math.round(el.clientHeight / parseFloat(getComputedStyle(el).lineHeight));
      expect(await yaml.locator('.codeblock__lang').evaluate(lines)).toBe(1);
      if (width === 320) expect(await filename.evaluate(lines)).toBeGreaterThan(1);
      await checkCodeLayout(page);
      expect(await yaml.locator('pre').evaluate(el => { el.scrollLeft = 80; return el.scrollLeft; })).toBeGreaterThan(0);
    }
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: text => new Promise(resolve => {
        (window.writes ??= []).push(text);
        window.finishCopy = resolve;
      }),
    } }));
    await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
    await expect(copy).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(copy).toHaveAttribute('aria-disabled', 'true');
    await expect(status).toHaveText('Копирование…');
    await page.keyboard.press('Enter');
    expect(await page.evaluate(() => window.writes)).toEqual([source]);
    await page.evaluate(() => window.finishCopy());
    await expect(status).toHaveText('Скопировано');
    await expect(copy).toBeFocused();
    await expect(status).toBeEmpty();
    await page.emulateMedia({ media: 'print' });
    await expect(filename).toBeVisible();
    await expect(filename).toHaveCSS('color', 'rgb(0, 0, 0)');
    await expect(yaml.locator('.hljs-attr').first()).toHaveCSS('color', 'rgb(0, 0, 0)');
    await expect(yaml.locator('.codeblock__lang')).toBeVisible();
    await expect(page.locator('.codeblock__copy:visible, .codeblock__status:visible')).toHaveCount(0);
    expect(await yaml.locator('pre').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  });

  test(`Публикации · три формата и старые вызовы · ${theme}`, async ({ page }) => {
    await scene(page, 'posts', theme, 320);
    const cards = page.getByRole('article');
    const [featured, standard, compact, minimal, narrow, legacy] = await cards.all();
    const title = await featured.getByRole('heading', { level: 2 }).innerText();
    await expect(standard.getByRole('heading', { level: 3 })).toHaveText(title);
    await expect(compact.getByRole('heading', { level: 4 })).toHaveText(title);
    await expect(legacy.getByRole('heading', { level: 3 })).toHaveText(title);
    await expect(legacy.getByRole('link', { name: title })).toHaveAttribute('href', '#archive');
    await expect(legacy.locator('.lp-card__date')).toHaveText('14 марта 2026');
    await expect(minimal.locator('img, .post-card__meta, .post-card__excerpt')).toHaveCount(0);
    await expect(compact.locator('.post-card__excerpt')).toHaveCount(0);
    await expect(cards.locator('.badge--pinned')).toHaveText(['Закреплено', 'Pinned', 'Закреплено']);
    await expect(cards.locator('.badge--pinned svg[aria-hidden="true"]')).toHaveCount(3);
    await expect(featured.locator('.post-card__cover')).toBeVisible();
    await expect(cards.locator('.post-card__meta, .lp-card__date')).toHaveText([
      ...Array(4).fill('14 марта 2026 · 9 минут'), '14 марта 2026',
    ]);
    await page.locator('.post-list').evaluate(el => { el.style.filter = 'grayscale(1)'; });

    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(narrow.locator('.post-card__body')).not.toHaveCSS('width', '0px');
      await featured.hover();
      await expect(featured.locator('.badge')).toHaveCount(0);
      await expect(standard.locator('.badge--pinned')).toBeVisible();
      await expect(compact.locator('.badge--pinned')).toBeVisible();
      expect(await cards.evaluateAll(nodes => nodes.every(el => el.scrollWidth <= el.clientWidth + 1))).toBe(true);
      for (const archive of [compact, legacy]) {
        expect(await archive.getByRole('heading').evaluate(el => el.scrollHeight <= el.clientHeight + 1)).toBe(true);
      }
      const lines = el => Math.round(el.clientHeight / parseFloat(getComputedStyle(el).lineHeight));
      expect(await featured.locator('.post-card__excerpt').evaluate(lines)).toBeGreaterThan(2);
      expect(await standard.locator('.post-card__excerpt').evaluate(lines)).toBe(2);
      for (const card of [featured, standard, compact]) {
        expect(await card.locator('.post-card__meta, .lp-card__date').evaluate(lines)).toBe(1);
        await card.getByRole('link', { name: 'SRE' }).click();
        await expect(page).toHaveURL(/#sre$/);
        await card.click({ position: { x: 4, y: 5 } });
        await expect(page).toHaveURL(/#post$/);
      }
    }
  });

  test(`A4 · палитра листа, вложенные темы и ссылки · ${theme}`, async ({ page }) => {
    await scene(page, 'paper', theme, 390);
    const preview = page.locator('.sheet-preview');
    const sheets = preview.locator('.sheet');
    const first = sheets.first();
    const last = sheets.last();
    const white = 'rgb(255, 255, 255)';
    const black = 'rgb(0, 0, 0)';
    const palette = () => sheets.locator('h1, .section-title, .page-header__lede, p, a, th, td, caption')
      .evaluateAll(nodes => nodes.map(el => getComputedStyle(el).color));
    const screen = await palette();
    for (const color of screen) expect(contrast(color.match(/\d+/g).map(Number), [255, 255, 255])).toBeGreaterThanOrEqual(4.5);
    await expect(first.locator('h1')).toHaveCSS('color', black);
    await expect(last.locator('p')).toHaveCSS('color', black);
    await expect(last.locator('.md-content')).toHaveCSS('background-color', white);
    await expect(last.locator('table')).toHaveCSS('display', 'table');
    await expect(first).toHaveCSS('background-color', white);
    expect(await preview.evaluate(el => el.clientWidth === 390 && el.scrollWidth === 794)).toBe(true);
    expect(await sheets.evaluateAll(nodes => nodes.map(el => [el.offsetWidth, el.offsetHeight]))).toEqual([[794, 1123], [794, 1123]]);
    expect(await first.evaluate(el => parseFloat(getComputedStyle(el).paddingTop))).toBeCloseTo(18 * 96 / 25.4, 1);
    const card = page.locator('.card').first();
    const face = await card.evaluate(el => getComputedStyle(el).backgroundColor);
    expect(await card.evaluate(el => [el.offsetWidth, el.offsetHeight])).toEqual([363, 212]);

    await preview.evaluate(el => { el.dataset.theme = 'dark'; });
    await expect(preview).not.toHaveCSS('background-color', white);
    expect(await palette()).toEqual(screen);
    await page.evaluate(() => {
      document.documentElement.removeAttribute('data-theme');
      document.documentElement.className = 'dark';
    });
    expect(await palette()).toEqual(screen);
    await page.emulateMedia({ media: 'print' });
    expect(await palette()).toEqual(screen);
    await expect(page.locator('body')).toHaveCSS('background-color', white);
    await expect(preview).toHaveCSS('background-color', white);
    await expect(preview).toHaveCSS('overflow', 'visible');
    await expect(last).toHaveCSS('margin-top', '0px');
    await expect(last).toHaveCSS('break-after', 'auto');
    await expect(last.locator('nav')).toBeHidden();
    await expect(last.locator('tbody tr')).toHaveCSS('break-inside', 'avoid');
    await expect(last.locator('.section-title')).toHaveCSS('break-after', 'avoid');
    await expect(card).toHaveCSS('background-color', face);
    const links = last.locator('a[href^="https"]:not([aria-hidden])');
    await expect(links).toHaveCount(4);
    for (const link of await links.all()) {
      await expect(link).not.toHaveCSS('position', 'absolute');
      expect(await link.evaluate(el => getComputedStyle(el, '::after').position)).toBe('static');
      expect(await link.evaluate(el => getComputedStyle(el, '::after').content)).not.toMatch(/^(none|"")$/);
    }
    expect(await last.locator('.post-card__cover-wrap').evaluate(el => getComputedStyle(el, '::after').content)).toBe('none');
  });

  test(`Печать · ${theme} · 1024px`, async ({ page }) => {
    await scene(page, 'web', theme, 1024);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(page.locator('.header:visible, .codeblock__copy:visible')).toHaveCount(0);
    await expect(page.locator('.codeblock__lang').first()).toBeVisible();
    const url = await page.locator('#article a').evaluate(el => getComputedStyle(el, '::after').content);
    expect(url).toContain('https://example.org/api');
    await scene(page, 'paper', theme, 1024);
    const sheet = page.locator('.sheet').first();
    await expect(sheet).toHaveCSS('box-shadow', 'none');
    await expect(sheet).toHaveCSS('break-after', 'page');
    await expect(sheet).toHaveCSS('padding-top', '0px');
    const guides = await page.locator('.card--guides').evaluate(el => getComputedStyle(el, '::after').content);
    expect(guides).toBe('none');
  });
}
