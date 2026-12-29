import { test as base, expect } from 'playwright/test';
import { fixture, pageOptions, watchErrors, withServer } from '../scripts/browser.mjs';

export const test = base.extend({
  // test.use() в общем модуле действует только на первый файл в воркере.
  contextOptions: pageOptions,
  // В WebKit на macOS ссылки и кнопки входят в обход с Option.
  tab: async ({ browserName }, use) => use(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab'),
  baseURL: async ({}, use) => withServer(use),
  page: async ({ page }, use) => {
    const errors = [];
    watchErrors(page, errors);
    await use(page);
    expect(errors).toEqual([]);
  },
});

export async function scene(page, name, theme, width) {
  await page.setViewportSize({ width, height: 800 });
  await fixture(page, `<div id="scene" data-name="${name}"></div><script src="/test-results/scenes.js"></script>`,
    theme, { disableAnimations: false });
  await expect(page.locator('#scene')).not.toBeEmpty();
}
