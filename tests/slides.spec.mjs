import { expect } from 'playwright/test';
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
        current.forEach((rects, i) => {
          const label = `${layout}, ${width}px, слайд ${i + 1}`;
          expect(rects.length, label).toBe(original[i].length);
          expect(Math.max(...rects.map((v, j) => Math.abs(v - original[i][j]))), label).toBeLessThan(0.2);
        });
        await expect(page.locator('.slide__warning:visible')).toHaveCount(0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      }
      await page.setViewportSize({ width: 288, height: 800 });
      await page.locator('.slide__links a').click();
      await expect(page).toHaveURL(/#contact$/);
    }
  });
}

test('Витрина · в окне 320 px обе раскадровки помещаются в колонку 288 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/demo/#light-slides');
  const slides = page.locator('.deck--storyboard .slide');
  await expect(slides).toHaveCount(16);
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
