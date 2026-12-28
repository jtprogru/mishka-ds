import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

export async function withBrowser(run) {
  const server = createServer(serve);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  let browser;
  try {
    browser = await chromium.launch();
    const errors = [];
    const newPage = async (width = 1280) => {
      const page = await browser.newPage({
        baseURL: `http://127.0.0.1:${server.address().port}`,
        viewport: { width, height: 800 }, deviceScaleFactor: 1,
        locale: 'ru-RU', timezoneId: 'UTC', colorScheme: 'light', reducedMotion: 'reduce',
      });
      page.setDefaultTimeout(5000);
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => {
        if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
      });
      return page;
    };
    await run(newPage);
    assert.equal(errors.length, 0, errors.join('\n'));
  } finally {
    server.close();
    await browser?.close();
  }
}

export async function ready(page) {
  await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; }' });
  // fonts.ready завершается и при подстановке системного шрифта.
  await page.evaluate(async () => {
    const faces = ['400 16px "IBM Plex Sans"', '700 16px "IBM Plex Sans"', '400 16px Iosevka'];
    await Promise.all(faces.map(async face => {
      const loaded = await document.fonts.load(face, 'Мишка ABC').catch(error => {
        throw new Error(`Не загружен локальный шрифт ${face}: ${error.message}`);
      });
      if (!loaded.length) throw new Error(`Нет @font-face для ${face}`);
    }));
    await document.fonts.ready;
  });
}

export async function fixture(page, markup, theme = 'light') {
  console.log(`fixture: ${theme} ${page.viewportSize().width}px`);
  // Подменяем только HTML: CSS и относительные URL шрифтов остаются на одном origin.
  await page.route('/fixture', route => route.fulfill({
    contentType: 'text/html; charset=utf-8',
    body: `<!doctype html><html lang="ru" data-theme="${theme}">
      <link rel="stylesheet" href="/dist/styles/mishka-ds.css"><body>${markup}</body></html>`,
  }), { times: 1 });
  await page.goto('/fixture');
  await ready(page);
}
