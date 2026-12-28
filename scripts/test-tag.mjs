/** После make build и установки Chromium: npm run test:tag. */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { PostCard, Tag } from '../dist/index.js';
import { contrast } from './contrast.mjs';

const colors = [undefined, '', 'invalid', 'transparent', '#fff', '#000', '#d20f39', '#8839ef', '#209fb5'];
const categories = colors.map((color, i) => ({ color, label: color || `Без цвета ${i}`, href: `#cat-${i}` }));
const tags = (variant) => categories.map(({ label, color }, i) =>
  render(h(Tag, { variant, color, count: 0, href: `#${variant}-${i}` }, label)),
).join(' ');
const card = render(h(PostCard, { title: 'Статья', href: '#post', categories }));
// Hugo задаёт класс категории даже без --tag-bg, а имя оборачивает в span.
const hugo = ['', 'style="--tag-bg: #d20f39"'].map((style, i) => `
  <a class="tag tag--cloud tag--cat" href="#hugo-${i}" ${style}>
    <span class="tag__name">SRE</span><span class="tag__count">0</span>
  </a>`).join('');

function rgb(value) {
  assert.match(value, /^rgb\(\d+, \d+, \d+\)$/, `Ожидался непрозрачный цвет: ${value}`);
  return value.match(/\d+/g).map(Number);
}

async function measure(link, state) {
  const pairs = await link.evaluate(async (el) => {
    await Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished));
    const count = el.querySelector('.tag__count');
    const label = el.querySelector('.tag__name') ?? el;
    return [label, count].filter(Boolean).map(node => {
      const style = getComputedStyle(node);
      const bg = getComputedStyle(node === label ? el : node).backgroundColor;
      const opaque = style.opacity === '1' && getComputedStyle(el).opacity === '1';
      return { name: `${el.hash} ${node.textContent}`, fg: style.color, bg, opaque };
    });
  });
  for (const { name, fg, bg, opaque } of pairs) {
    const ratio = contrast(rgb(fg), rgb(bg));
    assert.ok(ratio >= 4.5, `${name} ${state}: ${fg} / ${bg} = ${ratio.toFixed(2)}:1`);
    assert.ok(opaque, `${name} ${state}: полупрозрачный текст или ссылка`);
  }
}

const browser = await chromium.launch();
try {
  for (const theme of ['light', 'dark']) {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    page.setDefaultTimeout(4000);
    await page.setContent(`<!doctype html><html data-theme="${theme}"><main class="container">
      <p>${tags('category')}</p>${card}<p>${tags('cloud')}</p>${hugo}</main></html>`);
    await page.addStyleTag({ path: 'dist/styles/mishka-ds.css' });
    const counts = page.locator('.tag__count');
    assert.deepEqual(await counts.allTextContents(), Array(colors.length + 2).fill('0'));
    const links = await page.getByRole('link').all();
    assert.equal(links.length, colors.length * 3 + 3); // Теги, карточка с заголовком, облако и два примера Hugo.
    for (const link of links) {
      const href = await link.getAttribute('href');
      if (href !== '#post') {
        await measure(link, 'rest');
        await link.hover();
        await measure(link, 'hover');
        await page.mouse.move(0, 0);
      }
      await page.keyboard.press('Tab');
      assert.ok(await link.evaluate(el => el.matches(':focus-visible')), href);
      if (href !== '#post') await measure(link, 'focus');
      await page.keyboard.press('Enter');
      assert.equal(await page.evaluate(() => location.hash), href);
    }
    const markers = await page.locator('a[style*="#d20f39"]').evaluateAll(els =>
      els.map(el => getComputedStyle(el, '::before').backgroundColor),
    );
    assert.deepEqual(markers, Array(4).fill('rgb(210, 15, 57)')); // Tag, PostCard, cloud и Hugo.
    for (const link of links) {
      const href = await link.getAttribute('href');
      const count = link.locator('.tag__count');
      if (await count.count()) await count.click();
      else await link.click();
      assert.equal(await page.evaluate(() => location.hash), href);
    }
    await page.close();
    console.log(`${theme}: контраст тегов и счётчиков, мышь и клавиатура ✓`);
  }
} finally {
  await browser.close();
}
