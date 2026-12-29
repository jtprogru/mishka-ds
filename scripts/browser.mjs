import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

export const pageOptions = {
  deviceScaleFactor: 1, locale: 'ru-RU', timezoneId: 'UTC', colorScheme: 'light', reducedMotion: 'reduce',
};

export function watchErrors(page, errors) {
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
}

export async function withServer(run, directory) {
  const server = createServer((req, res) => serve(req, res, directory));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    await run(`http://127.0.0.1:${server.address().port}`);
  } finally {
    server.close();
  }
}

export async function withBrowser(run, directory) {
  await withServer(async baseURL => {
    const browser = await chromium.launch();
    try {
      const errors = [];
      await run(async (width = 1280) => {
        const page = await browser.newPage({ ...pageOptions, baseURL, viewport: { width, height: 800 } });
        page.setDefaultTimeout(5000);
        watchErrors(page, errors);
        return page;
      });
      assert.equal(errors.length, 0, errors.join('\n'));
    } finally {
      await browser.close();
    }
  }, directory);
}

export async function ready(page, { disableAnimations = true } = {}) {
  if (disableAnimations) {
    await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; }' });
  }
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

export async function fixture(page, markup, theme = 'light', options) {
  console.log(`fixture: ${theme} ${page.viewportSize().width}px`);
  // Подменяем только HTML: CSS и относительные URL шрифтов остаются на одном origin.
  const html = route => route.fulfill({
    contentType: 'text/html; charset=utf-8',
    // WebKit при перехвате запроса может отбросить charset из Content-Type.
    body: `<!doctype html><html lang="ru" data-theme="${theme}">
      <meta charset="utf-8"><link rel="stylesheet" href="/dist/styles/mishka-ds.css"><body>${markup}</body></html>`,
  });
  // В Chromium снятие перехвата во время загрузки CSS или шрифтов может подвесить запрос.
  await page.route('/fixture', html);
  try {
    await page.goto('/fixture');
    await ready(page, options);
  } finally {
    await page.unroute('/fixture', html);
  }
}
