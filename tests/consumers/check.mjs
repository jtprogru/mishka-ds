import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect } from 'playwright/test';
import { ready, withBrowser } from '../../scripts/browser.mjs';
import tokens from '../../tokens/tokens.json' with { type: 'json' };

const [consumer, directory] = process.argv.slice(2);
const rgb = hex => `rgb(${hex.slice(1).match(/../g).map(pair => parseInt(pair, 16)).join(', ')})`;

async function hugo(page, colors) {
  await expect(page.locator('.header__nav a')).toHaveCount(6);
  await expect(page.locator('.codeblock .chroma .kn')).toHaveCSS('color', rgb(colors['syn-keyword']));
  const fonts = await page.evaluate(async () => {
    await document.fonts.load('italic 700 16px Iosevka', 'Мишка Bear');
    return performance.getEntriesByType('resource').map(e => new URL(e.name).pathname);
  });
  for (const subset of ['latin', 'cyrillic']) {
    expect(fonts).toContain(`/fonts/iosevka/iosevka-700i-${subset}.woff2`);
  }
  const warning = page.locator('.callout--warn');
  await expect(warning.locator('.callout__title')).toHaveCSS('color', rgb(colors.fg));
  await expect(warning.locator('a')).toHaveCSS('text-decoration-line', 'underline');
  await expect(warning.locator('code')).toHaveCSS('background-color', rgb(colors['code-inline-bg']));
  const toc = page.locator('.post > .toc');
  await expect(page.locator('.toc')).toHaveCount(1);
  await expect(toc.locator('details')).toHaveAttribute('open');
  await expect(toc.locator('#TableOfContents')).toHaveCount(1);
  expect(await toc.locator('a').evaluateAll(links => links.map(a => decodeURIComponent(a.hash)))).toEqual(['#source', '#схема']);
  await expect(page.locator('#схема .heading-anchor')).toHaveAttribute('href', '#схема');
  await warning.locator('a').focus();
  await page.keyboard.press('Tab');
  const anchor = page.locator('#source .heading-anchor');
  await expect(anchor).toBeFocused();
  await expect(anchor).toHaveCSS('opacity', '1');
  await expect(anchor).toHaveAttribute('href', '#source');
  const block = page.locator('.codeblock');
  const lang = block.locator('.codeblock__lang');
  await expect(block.locator('.chroma .ln')).toHaveText(['1', '2', '3']);
  const selected = block.locator('.chroma .line.hl');
  await expect(selected.locator('.ln')).toHaveText(['2', '3']);
  expect(await block.locator('.cl').evaluateAll(nodes => nodes.map(n => n.textContent).join('')))
    .toBe('package main\n// Проверяем выделение двух строк.\nfunc main() {}');
  await expect(selected.first()).toHaveCSS('background-color', rgb(colors['code-highlight-bg']));
  expect(await selected.first().evaluate(el => getComputedStyle(el, '::before').content)).toContain('◆');
  await expect(lang).toHaveCSS('color', rgb(colors['code-toolbar-fg']));
  await block.evaluate(el => {
    el.style.setProperty('--code-toolbar-fg', 'var(--bg)');
    el.style.setProperty('--code-toolbar-bg', 'var(--fg)');
  });
  await expect(lang).toHaveCSS('color', rgb(colors.bg));
  await expect(block).toHaveCSS('background-color', rgb(colors.fg));
  await expect(block.locator('pre.chroma')).toHaveCSS('background-color', rgb(colors['code-bg']));
  await block.evaluate(el => {
    el.style.removeProperty('--code-toolbar-fg');
    el.style.removeProperty('--code-toolbar-bg');
  });
  for (const width of [1280, 320, 390, 768]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await warning.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    const pre = await block.locator('pre').boundingBox();
    for (const selector of ['.codeblock__lang', '.codeblock__copy']) {
      const box = await block.locator(selector).boundingBox();
      expect(box.y + box.height, `${selector} перекрывает команду`).toBeLessThanOrEqual(pre.y);
    }
  }
  const adjacent = page.locator('.post-nav');
  await expect(adjacent).toBeVisible();
  expect(await adjacent.locator('a[rel="prev"], a[rel="next"]').count()).toBeGreaterThan(0);
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await adjacent.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
  await page.emulateMedia({ media: 'print' });
  await expect(adjacent).toBeHidden();
  await expect(block.locator('.codeblock__copy')).toBeHidden();
  await expect(block.locator('.codeblock__lang')).toBeVisible();
  await expect(block.locator('.chroma .kn')).toHaveCSS('color', rgb(tokens.paper['paper-fg']));
  await expect(selected.first()).toHaveCSS('background-color', rgb(tokens.paper['paper-bg']));
  await page.emulateMedia({ media: 'screen' });
  await page.setViewportSize({ width: 1280, height: 800 });
  const diagram = page.locator('pre.mermaid svg');
  const nodes = diagram.locator('.node > rect.label-container');
  await expect(nodes).toHaveCount(2);
  for (const node of await nodes.all()) await expect(node).toHaveCSS('fill', rgb(colors['bg-elev']));
  await expect(diagram.locator('.flowchart-link')).toHaveCSS('stroke', rgb(colors['fg-muted']));

  for (const [path, selector] of [['/posts/', '.post-card--pinned'], ['/', '.lp-card--pinned']]) {
    await page.goto(path);
    const card = page.locator(selector).filter({ has: page.locator('a[href$="/mishka-fixture/"]') });
    const badge = card.locator('.badge--pinned');
    await expect(badge).toBeVisible();
    await expect(badge).toHaveCSS('color', rgb(colors['card-pinned-fg']));
    await expect(badge).toHaveCSS('background-color', rgb(colors['card-pinned-bg']));
    await expect(badge).toHaveAttribute('title', 'Закреплено');
    expect(await badge.evaluate(el => getComputedStyle(el, '::after').content)).toContain('Закреплено');
    if (path === '/posts/') await expect(card.locator('.tag--cat')).toHaveText('SRE');
  }

  await page.goto('/posts/');
  const pages = page.locator('.pagination');
  await pages.locator('a[rel="next"]').click();
  await expect(pages.locator('.pagination__pos')).toHaveText(/^2\s*\//);
  await expect(pages.locator('a[rel="prev"]')).toBeVisible();
  const query = 'Проверка стилей статьи';
  await page.goto(`/search/?q=${encodeURIComponent(query)}`);
  await expect(page.locator('#search-input')).toHaveValue(query);
  await expect(page.locator('.search-result__link[href$="/mishka-fixture/"]')).toContainText(query);

  await page.goto('/projects/');
  await ready(page);
  const projects = page.locator('.projects__grid .proj-card:visible');
  await expect(projects).toHaveCount(18);
  for (const width of [1280, 768, 320]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.locator('.projects__grid, .proj-card').evaluateAll(nodes =>
      nodes.every(el => el.scrollWidth <= el.clientWidth))).toBe(true);
  }
  await page.locator('[data-filter="go"]').click();
  await expect(projects).toHaveCount(11);
  await expect(projects.locator('.proj-card__lang')).toHaveText(Array(11).fill('Go'));
  await page.locator('[data-filter="all"]').click();
  await expect(projects).toHaveCount(18);
}

async function astro(page, theme) {
  const main = page.locator('main');
  const footer = page.locator('.site-footer');
  const colors = tokens.color[theme];
  const contact = main.locator('a[href="https://t.me/jtprogru"]');
  for (const path of ['/', '/experience/']) {
    if (path !== '/') {
      await page.emulateMedia({ media: 'screen' });
      await page.goto(path);
      await ready(page);
    }
    await expect(main).toHaveCSS('max-width', tokens.size['resume-width']);
    await expect(main).toHaveCSS('color', rgb(colors.fg));
    await expect(footer).toHaveCSS('color', rgb(colors['resume-footer-fg']));
    await expect(footer).toHaveCSS('background-color', rgb(colors['resume-footer-bg']));
    await expect(page.locator('.site-nav a')).toHaveCount(7);
    if (path === '/') await expect(main.locator('.hero h1')).toBeVisible();
    else await expect(page.locator('.site-nav [aria-current="page"]')).toHaveText('Опыт');
    for (const width of [320, 390, 880, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await expect(main).toHaveCSS('width', `${Math.min(width, 880)}px`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
    await page.emulateMedia({ media: 'print' });
    await expect(footer).toBeHidden();
    await expect(page.locator('.site-header')).toBeHidden();
    await expect(main.locator('h1')).toHaveCSS('color', rgb(tokens.paper['paper-fg']));
    if (path === '/') {
      await expect(contact).toBeVisible();
      expect(await contact.evaluate(el => getComputedStyle(el, '::after').content)).toContain('https://t.me/jtprogru');
    }
  }
}

async function engineering(page, theme) {
  // Третий слайд: при смене темы Mermaid должен перерисовать уже открытый SVG.
  await page.route(/\/(3|7)$/, route => route.continue({ url: new URL('/', route.request().url()).href }));
  await page.goto('/3');
  const diagram = page.locator('#slide-content .slidev-layout:visible .mermaid svg');
  await expect(diagram.locator('.node > rect.label-container')).toHaveCount(3);
  const arrow = diagram.locator('.flowchart-link').first();
  await expect(arrow).toHaveCSS('stroke', rgb(tokens.color[theme]['fg-muted']));
  await page.keyboard.press('d');
  const next = theme === 'light' ? 'dark' : 'light';
  await expect(page.locator('html')).toContainClass(next);
  await expect(arrow).toHaveCSS('stroke', rgb(tokens.color[next]['fg-muted']));

  await page.goto('/7');
  const diff = page.locator('#slide-content .slidev-layout.code:visible pre');
  await expect(diff).toContainText('max_retries=0');
  expect(await diff.evaluate(el => {
    const layout = el.closest('.slidev-layout');
    const before = el.clientHeight;
    el.querySelector('code').lastElementChild.append('x'.repeat(180));
    return el.clientHeight > before && el.scrollWidth <= el.clientWidth && layout.scrollWidth <= layout.clientWidth;
  })).toBe(true);
}

async function slides(page) {
  const canvas = page.locator('#slide-content');
  await expect(canvas).toHaveCSS('width', tokens.size['slide-width']);
  await expect(canvas).toHaveCSS('height', tokens.size['slide-height']);
  const mascot = canvas.locator('.slidev-layout.cover .bear-mascot-svg svg').first();
  await expect(mascot).toBeVisible();
  const source = readFileSync(new URL('../../brand/mascot.svg', import.meta.url), 'utf8');
  const paths = await mascot.evaluate((svg, source) => {
    const geometry = el => Array.from(el.querySelectorAll('path'), path => path.getAttribute('d'));
    return [geometry(svg), geometry(new DOMParser().parseFromString(source, 'image/svg+xml'))];
  }, source);
  expect(paths[0].length).toBeGreaterThan(0);
  expect(paths[0]).toEqual(paths[1]);
}

await withBrowser(async newPage => {
  for (const theme of ['light', 'dark']) {
    console.log(`${consumer} · ${theme} · 1280px`);
    const page = await newPage();
    // Не загружаем аналитику, CDN или ресурсы опубликованных сайтов.
    await page.route('**/*', route => new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort());
    await page.emulateMedia({ colorScheme: theme });
    if (consumer === 'hugo' || consumer === 'astro') {
      await page.goto(consumer === 'hugo' ? '/mishka-fixture/' : '/');
      await ready(page);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      if (consumer === 'hugo') await hugo(page, tokens.color[theme]);
      else await astro(page, theme);
    } else {
      await page.addInitScript(() => localStorage.setItem('slidev-wake-lock', 'false'));
      if (consumer === 'engineering') await engineering(page, theme);
      else {
        await page.goto('/');
        await expect(page.locator('html')).toContainClass(theme);
        await slides(page);
      }
    }
    await page.close();
  }
}, resolve(directory));
