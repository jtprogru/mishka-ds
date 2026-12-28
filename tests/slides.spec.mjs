import { readFileSync } from 'node:fs';
import { expect } from 'playwright/test';
import { ready } from '../scripts/browser.mjs';
import { scene, test } from './browser.mjs';

// Сравниваем в координатах исходника: каждый фрагмент строки, поля, подвал и маскот.
function geometry(slides) {
  return slides.map(slide => {
    const box = slide.getBoundingClientRect();
    const scale = box.width / 980;
    const rects = Array.from(slide.querySelectorAll('.slide__body, .slide__footer, .slide__page, .slide__mascot'),
      el => el.getBoundingClientRect());
    const range = document.createRange();
    range.selectNodeContents(slide.querySelector('.slide__canvas'));
    rects.push(...range.getClientRects());
    return rects.flatMap(r => [r.x - box.x, r.y - box.y, r.width, r.height].map(n => n / scale));
  });
}

function expectSameGeometry(original, current, context) {
  current.forEach((rects, i) => {
    const label = `${context}, слайд ${i + 1}`;
    expect(rects.length, label).toBe(original[i].length);
    expect(Math.max(...rects.map((v, j) => Math.abs(v - original[i][j]))), label).toBeLessThan(0.2);
  });
}

const talk = readFileSync(new URL('../skills/mishka-deck/examples/engineering.md', import.meta.url), 'utf8');
const titles = [...talk.matchAll(/^# (.+)$/gm)].map(match => match[1]);

for (const theme of ['light', 'dark']) {
  test(`Deck · поля и переносы восьми композиций · ${theme}`, async ({ page }) => {
    let original;
    for (const layout of ['column', 'storyboard']) {
      await scene(page, layout, theme, 980);
      const slides = page.locator('.slide');
      await expect(slides).toHaveCount(8);
      await expect(slides.first().locator('.slide__canvas')).toHaveCSS('width', '980px');
      await expect(slides.first().locator('.slide__canvas')).toHaveCSS('height', '552px');
      // Растягиваем ячейку на все треки, чтобы проверить и миниатюру 700 px.
      if (layout === 'storyboard') await page.addStyleTag({ content: '.deck > .slide { grid-column: 1 / -1 }' });
      for (const width of [980, 288, 320, 365, 700]) {
        await page.setViewportSize({ width, height: 800 });
        const box = await slides.first().boundingBox();
        expect(box.width).toBe(width);
        expect(box.height).toBeCloseTo(width * 9 / 16, 1);
        const current = await slides.evaluateAll(geometry);
        original ??= current;
        expectSameGeometry(original, current, `${layout}, ${width}px`);
        await expect(page.locator('.slide__warning:visible')).toHaveCount(0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      }
      await page.setViewportSize({ width: 288, height: 800 });
      await page.locator('.slide__links a').click();
      await expect(page).toHaveURL(/#contact$/);
    }
  });

  test(`Инженерный доклад · холст, раскадровка и подписи · ${theme}`, async ({ page }) => {
    await page.goto(`/demo/?theme=${theme}#latency-chart`);
    await ready(page);
    const deck = page.locator('.engineering');
    const slides = deck.locator('.slide');
    const toggle = page.getByRole('button', { name: 'По одному в ряд' });
    await toggle.click();
    await deck.evaluate(el => { el.style.width = '980px'; });
    await expect(slides.first()).toHaveCSS('width', '980px');
    await expect(slides.locator('.slide__title')).toHaveText(titles);
    await expect(slides.locator('.slide__page')).toHaveText(['1', '2', '3', '4', '5', '6', '7']);
    await expect(deck.locator('.slide__warning')).toHaveCount(0);
    const original = await slides.evaluateAll(geometry);
    await toggle.click();
    await expect(deck).toHaveClass(/deck--storyboard/);
    expect((await slides.first().boundingBox()).width).toBeLessThan(490);
    expectSameGeometry(original, await slides.evaluateAll(geometry), theme);
    await expect(deck.locator('.slide__warning')).toHaveCount(0);

    // inspect проверяет SVG как единый блок, но не его внутренние подписи.
    for (const svg of await deck.locator('svg').all()) {
      expect(await svg.evaluate(el => {
        const box = el.getBoundingClientRect();
        const labels = [...el.querySelectorAll('text')].map(t => t.getBoundingClientRect());
        return labels.every((a, i) => a.left >= box.left && a.right <= box.right && a.top >= box.top && a.bottom <= box.bottom &&
          labels.slice(i + 1).every(b => a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom));
      })).toBe(true);
    }
    await expect(deck.locator('.engineering-flow [stroke-dasharray]')).toBeVisible();
    const chart = deck.locator('.engineering-chart');
    await expect(chart.locator('circle')).toHaveCount(6);
    // У горизонтального пути getBoundingClientRect().height === 0 даже со штрихом.
    await expect(chart.locator('[stroke-dasharray]')).toHaveCSS('stroke', /^rgb\(/);
    await expect(chart).toContainText('Цель 300');
    await expect(chart).toContainText('p95 · 180');
    await expect(deck.locator('del')).toHaveText(/^- .*max_retries=2/);
    await expect(deck.locator('ins')).toHaveText(/^\+ .*max_retries=0/);
    const diff = deck.locator('pre');
    await diff.locator('ins').evaluate(el => { el.textContent += 'x'.repeat(180); });
    expect(await diff.evaluate(el => el.scrollWidth <= el.clientWidth && el.clientHeight > 4 * parseFloat(getComputedStyle(el).lineHeight))).toBe(true);
    await expect(deck.locator('.slide__warning')).toHaveCount(0);
  });
}

test('Витрина · раскадровки докладов сохраняют номера и прямые ссылки', async ({ page }) => {
  await page.goto('/demo/?theme=light#cyber-model-infosys');
  await ready(page);
  const cyber = page.getByRole('group', { name: /Обратная связь · 2026/ });
  const pkbd = page.getByRole('group', { name: /Личная база знаний · 2025/ });
  await expect(cyber.locator('.slide__page')).toHaveText(['12', '13', '20']);
  await expect(pkbd.locator('.slide__page')).toHaveText(['4', '13', '19', '25', '27', '29']);
  await expect(page.locator('.demo-talk + .deck .slide__warning')).toHaveCount(0);
  await page.getByRole('searchbox').fill('Ретрай-шторм');
  await page.locator('.demo-catalog a').click();
  await expect(cyber.locator('#cyber-retry')).toBeInViewport();
  await page.getByRole('link', { name: 'Вопросики?', exact: true }).click();
  await expect(page).toHaveURL(/#pkbd-questions$/);
  await page.getByRole('button', { name: 'Сравнить' }).click();
  await expect(page.locator('#light-pkbd-questions')).toBeInViewport();
  await expect(page.locator('#dark-pkbd-questions')).toContainText('Вопросики?');
});

test('Витрина · в окне 320 px все раскадровки помещаются в колонку 288 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/demo/#light-slides');
  const slides = page.locator('.deck--storyboard .slide');
  await expect(slides).toHaveCount(52);
  await page.evaluate(() => document.fonts.ready);
  expect(await slides.evaluateAll(els => els.every(el => el.clientWidth === 288 && el.clientHeight === 162))).toBe(true);
  await expect(page.locator('.slide__warning')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('Slide · диагностика исходника не зависит от масштаба', async ({ page }) => {
  await scene(page, 'overflow', 'light', 320);
  const warning = page.locator('.slide__warning');
  const text = page.locator('.slide__body p');
  await expect(warning).not.toBeVisible();
  await text.evaluate(el => { el.textContent = 'Длинная строка. '.repeat(200); });
  await expect(warning).toContainText('За полями');
  await page.setViewportSize({ width: 980, height: 800 });
  await expect(warning).toBeVisible();
  await text.evaluate(el => { el.textContent = 'Короткий текст'; });
  await expect(warning).not.toBeVisible();
  await text.evaluate(el => { el.style.cssText = 'position: absolute; inset: auto 0 3rem'; });
  await expect(warning).toContainText('Пересечение');
  await text.evaluate(el => el.removeAttribute('style'));
  await expect(warning).not.toBeVisible();
  await page.locator('.slide__page').evaluate(el => { el.style.cssText = 'position: absolute; left: 4rem'; });
  await expect(warning).toContainText('Пересечение');
});
