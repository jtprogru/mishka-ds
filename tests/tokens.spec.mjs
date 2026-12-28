import { expect } from 'playwright/test';
import { fixture, ready } from '../scripts/browser.mjs';
import tokens from '../tokens/tokens.json' with { type: 'json' };
import { test } from './browser.mjs';

const rgb = hex => `rgb(${hex.slice(1).match(/../g).map(c => parseInt(c, 16)).join(', ')})`;

for (const theme of ['light', 'dark']) {
  test(`Роли · корень, вложенные темы, Slidev и бумага · ${theme}`, async ({ page }) => {
    const outer = theme === 'light' ? 'dark' : 'light';
    await fixture(page, `<div data-theme="${outer}">
      <div id="nested" data-theme="${theme}"></div><div id="class" class="theme-${theme}"></div>
      <div class="sheet"><div id="paper" data-theme="${theme}"></div></div>
    </div>`, theme);
    const values = selector => page.locator(selector).evaluate((node, names) => {
      const style = getComputedStyle(node);
      return Object.fromEntries(names.map(name => [name, style.getPropertyValue('--' + name).trim()]));
    }, Object.keys(tokens.color[theme]));
    const paper = {
      'nav-current-fg': tokens.paper['paper-link'], 'focus-ring': tokens.paper['paper-link'],
      'code-toolbar-bg': tokens.paper['paper-code-bg'], 'tag-category-fg': tokens.paper['paper-fg'],
      'card-pinned-bg': tokens.paper['paper-bg'], 'badge-pinned-fg': tokens.paper['paper-fg'],
      'status-maintenance-fg': tokens.paper['paper-fg'], 'badge-maintenance-bg': tokens.paper['paper-bg'],
    };
    const check = async contrast => {
      await page.emulateMedia({ media: 'screen', contrast });
      const root = await values('html');
      if (contrast === 'more') {
        expect(root.bg).not.toBe(tokens.color[theme].bg);
        expect(root['badge-archived-fg']).toBe(root['status-archived-fg']);
      } else expect(root).toEqual(tokens.color[theme]);
      expect(await values('#nested')).toEqual(root);
      expect(await values('#class')).toEqual(root);
      expect(await values('#paper')).toMatchObject(paper);
      await page.locator('html').evaluate((el, name) => { el.removeAttribute('data-theme'); el.className = name; }, theme);
      expect(await values('html')).toEqual(root);
      await page.emulateMedia({ media: 'print' });
      for (const selector of ['html', '#nested', '#class']) expect(await values(selector)).toMatchObject(paper);
      await page.locator('html').evaluate((el, name) => { el.className = ''; el.dataset.theme = name; }, theme);
      return root;
    };
    const normal = await check('no-preference');
    const more = await check('more');
    await page.locator('link[rel="stylesheet"]').evaluate(link => new Promise((resolve, reject) => {
      link.onload = () => resolve();
      link.onerror = reject;
      link.href = '/dist/styles/index.css';
    }));
    expect(await check('no-preference')).toEqual(normal);
    expect(await check('more')).toEqual(more);
  });

  test(`Роли · навигация не перекрашивает статью, слайды и CTA · ${theme}`, async ({ page }) => {
    await page.goto(`/demo/?theme=${theme}#posts`);
    await ready(page);
    const current = page.locator('.showcase > .header .header__nav [aria-current="page"]');
    const read = () => page.evaluate(() => {
      const style = selector => getComputedStyle(document.querySelector(selector));
      return {
        article: style('.demo-article .md-content a').color,
        slide: style('.slide__canvas').color,
        node: style('.engineering-flow rect').fill,
        series: style('.engineering-chart polyline').stroke,
        cta: style('#cta-example .telegram-cta__link').backgroundColor,
      };
    });
    const before = await read();
    const colors = tokens.color[theme];
    await expect(current).toHaveCSS('color', rgb(colors['nav-current-fg']));
    await expect(page.locator('#cta-example .telegram-cta__icon')).toHaveCSS('color', rgb(colors['cta-icon-fg']));
    await expect(page.locator('#subscribe .telegram-cta__icon')).toHaveCSS('color', rgb(colors['cta-telegram-icon']));
    await expect(page.locator('#subscribe .telegram-cta__link')).toHaveCSS('background-color', before.cta);
    const replacement = colors['nav-current-fg'] === colors.fg ? 'fg-muted' : 'fg';
    await page.locator('.showcase').evaluate((el, key) => el.style.setProperty('--nav-current-fg', `var(--${key})`), replacement);
    await expect(current).toHaveCSS('color', rgb(colors[replacement]));
    expect(await read()).toEqual(before);
  });
}
