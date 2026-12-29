/** После make build и установки Chromium: npm run test:cards. */
import assert from 'node:assert/strict';
import { fixture, withBrowser } from './browser.mjs';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { Badge, Grid, PostCard, ProjectCard } from '../dist/index.js';
import { contrast } from './contrast.mjs';

const longLabel = 'Исправления только для ' + 'долгосрочноПоддерживаемыхВерсий'.repeat(2);
const projects = ['active', 'featured', 'maintenance', 'archived'].map(status =>
  h(ProjectCard, { name: status, href: `#${status}`, status, description: 'Описание проекта', lang: 'Go' }),
);
const grid = h(Grid, null, ...projects,
  h(ProjectCard, { name: 'legacy', href: '#legacy', status: 'maintenance', statusLabel: longLabel }),
  h(PostCard, { title: 'Статья', href: '#post', pinned: true }),
);
const markup = render(h('main', { className: 'container' }, ...projects, h(Badge, { variant: 'pinned' }, 'Закреплено'), grid));

function rgb(value) {
  assert.match(value, /^rgb\(\d+, \d+, \d+\)$/, `Ожидался непрозрачный цвет: ${value}`);
  return value.match(/\d+/g).map(Number);
}

async function check(scope, state) {
  const pairs = await scope.locator('.proj-card__name, .proj-card__lang, .proj-card__desc, .proj-card__badge, .badge--pinned').evaluateAll(nodes =>
    nodes.map(node => {
      const style = getComputedStyle(node);
      let bg, opacity = 1;
      for (let el = node; el; el = el.parentElement) {
        const layer = getComputedStyle(el);
        opacity *= Number(layer.opacity);
        if (layer.backgroundColor !== 'rgba(0, 0, 0, 0)') bg ??= layer.backgroundColor;
      }
      return {
        label: node.textContent, fg: style.color, bg, opacity,
        decoration: style.textDecorationLine, name: node.matches('.proj-card__name'),
      };
    }),
  );
  assert.ok(pairs.length, state);
  for (const { label, fg, bg, opacity, decoration, name } of pairs) {
    assert.equal(opacity, 1, `${state} ${label}: прозрачность`);
    assert.equal(decoration, name ? 'underline' : 'none', `${state} ${label}: оформление текста`);
    const ratio = contrast(rgb(fg), rgb(bg));
    assert.ok(ratio >= 4.5, `${state} ${label}: ${fg} / ${bg} = ${ratio.toFixed(2)}:1`);
  }
}

await withBrowser(async newPage => {
  for (const theme of ['light', 'dark']) {
    const page = await newPage(320);
    await fixture(page, markup, theme);
    await check(page, `${theme} rest`);
    assert.deepEqual(await page.locator('.grid .proj-card__badge').allTextContents(), ['Активен', 'Рекомендую', 'На поддержке', 'В архиве', longLabel]);
    assert.deepEqual(await page.locator('.post-card .badge--pinned').allTextContents(), ['Закреплено']);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}: 320px`);
    assert.ok(await page.getByText(longLabel).evaluate(el =>
      el.clientHeight > parseFloat(getComputedStyle(el).lineHeight) * 2 && el.scrollWidth <= el.clientWidth,
    ), `${theme}: длинная подпись должна переноситься внутри карточки`);
    // В WebKit ширина первой метки после загрузки шрифта может округлиться вниз.
    for (const badge of await page.locator('main > .proj-card .proj-card__badge').all()) {
      const lines = await badge.evaluate(el => {
        el.style.width = `${Math.floor(el.getBoundingClientRect().width)}px`;
        const range = document.createRange();
        range.selectNodeContents(el);
        const count = range.getClientRects().length;
        el.style.removeProperty('width');
        return count;
      });
      assert.equal(lines, 1, `${theme}: ${await badge.textContent()} не должен разрываться при округлении ширины`);
    }
    await page.setViewportSize({ width: 1280, height: 900 });
    await check(page, `${theme} grid`);
    for (const card of await page.getByRole('article').all()) {
      await card.hover();
      await check(card, `${theme} hover`);
      await page.mouse.move(0, 0);
      await page.keyboard.press('Tab');
      assert.ok(await card.locator('a').evaluate(el => el.matches(':focus-visible')));
      await check(card, `${theme} focus`);
    }
    await page.close();
    console.log(`${theme}: контраст карточек и статусов, перенос подписи, мышь и клавиатура ✓`);
  }
});
