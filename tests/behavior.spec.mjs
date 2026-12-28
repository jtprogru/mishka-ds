import { expect } from 'playwright/test';
import { contrast } from '../scripts/contrast.mjs';
import { scene, test } from './browser.mjs';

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
        for (const block of await page.locator('.codeblock').all()) {
          const pre = await block.locator('pre').boundingBox();
          for (const control of await block.locator('.codeblock__lang, button').all()) {
            const box = await control.boundingBox();
            expect(box.y + box.height).toBeLessThanOrEqual(pre.y);
          }
        }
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
