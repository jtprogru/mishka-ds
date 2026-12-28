import { expect } from 'playwright/test';
import { scene, test } from './browser.mjs';

for (const theme of ['light', 'dark']) {
  for (const width of [390, 1024]) {
    test(`Сайт · ${theme} · ${width}px`, async ({ page }) => {
      await scene(page, 'web', theme, width);
      for (const [name, selector] of [['header', '.header'], ['article', '#article'], ['code', '.codeblock'], ['cards', '#cards']]) {
        await expect.soft(page.locator(selector).first()).toHaveScreenshot(`${name}-${theme}-${width}.png`);
      }
    });
  }
  test(`Резюме и слайды · ${theme}`, async ({ page }) => {
    await scene(page, 'resume', theme, 880);
    await expect.soft(page.locator('.container')).toHaveScreenshot(`resume-${theme}-880.png`);
    await scene(page, 'slides', theme, 1024);
    await expect.soft(page.locator('.deck')).toHaveScreenshot(`slides-${theme}-1024.png`);
  });
}

test('Лист A4 и обе стороны визитки · light · 1024px', async ({ page }) => {
  await scene(page, 'paper', 'light', 1024);
  await expect.soft(page.locator('.sheet').first()).toHaveScreenshot('sheet.png');
  await expect.soft(page.locator('.card').first()).toHaveScreenshot('front.png');
  await expect.soft(page.locator('.card--back')).toHaveScreenshot('back.png');
});
