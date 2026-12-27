/** После make build и установки Chromium: npm run test:header. */
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { SiteHeader } from '../dist/index.js';

const labels = ['Врезки', 'Код', 'Цитаты', 'Записи', 'Проекты', 'Слайды'];
const nav = labels.map((label, i) => ({ label, href: '#target', active: i === 0 }));
const render = (props) => renderToString(createElement(SiteHeader, { nav, showThemeToggle: false, ...props }));
assert.doesNotMatch(render({ nav: [] }), /<details|<nav/);
assert.match(render({}), /data-mobile-nav="menu"/);

const { outputFiles } = await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
      import { createElement as h } from 'react';
      import { createRoot } from 'react-dom/client';
      import { ThemeProvider, SiteHeader } from './dist/index.js';
      const root = createRoot(document.querySelector('#fixture'));
      window.header = (props) => root.render(h(ThemeProvider, null, h(SiteHeader, {
        ...props, actions: props.action && h('button', null, props.action)
      })));
    `,
  },
  bundle: true,
  write: false,
});
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const resize = width => page.setViewportSize({ width, height: 800 });
  const settle = () => page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  const noOverflow = async () => assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, 'page overflow',
  );
  const summary = page.locator('summary');
  const current = page.locator('a[aria-current="page"]:visible');
  const list = page.locator('.header__nav');
  const menuOpen = () => page.locator('details').evaluate(el => el.open);

  await resize(320);
  await page.goto(pathToFileURL('demo/index.html').href);
  await page.waitForSelector('.header');
  for (const width of [320, 390, 479, 480, 767, 768, 1440]) {
    await resize(width);
    await settle();
    console.log('demo', width);
    await noOverflow();
    for (const theme of ['light', 'dark']) {
      const col = page.locator(`.showcase[data-theme="${theme}"]`);
      const main = col.locator(':scope > .header');
      assert.equal(await main.locator('.header__logo-text').isVisible(), width >= 480);
      assert.equal(await main.locator('.header__nav').isVisible(), width >= 767);
      const examples = col.locator('.header-examples');
      assert.equal(await examples.locator('summary:visible').count(), 1);
      const links = examples.getByRole('link');
      assert.equal(await links.count(), 8); // два лого и шесть разделов
      await examples.locator('summary:visible').evaluate(el => el.click());
      assert.equal(await links.count(), 14);
      assert.deepEqual(await examples.locator('.header__menu-panel a:visible').allTextContents(), labels);
      await examples.locator('summary:visible').evaluate(el => el.click());
    }
  }

  // Обе темы в узких колонках одного широкого окна.
  await page.addStyleTag({ content: '.split { grid-template-columns: repeat(4, 1fr) }' });
  await settle();
  assert.equal(await page.locator('.showcase > .header summary:visible').count(), 2);

  // Серверная разметка работает до гидратации, в том числе в auto.
  await resize(390);
  await page.setContent(`<!doctype html><div id="fixture">${render({ mobileNav: 'auto' })}</div>`);
  await page.addStyleTag({ path: 'dist/styles/mishka-ds.css' });
  // Состояние auto зависит от рендера React и следующего уведомления ResizeObserver.
  const expectLayout = async (mode) => {
    try {
      await (mode === 'inline' ? list : summary).waitFor({ state: 'visible' });
    } catch (error) {
      console.error(await page.locator('.header').evaluate(el => ({
        mode: el.dataset.mobileNav,
        width: el.clientWidth,
        links: Array.from(el.querySelectorAll('.header__nav a'), a => a.offsetWidth),
        tools: el.querySelector('.header__tools')?.offsetWidth,
      })));
      throw error;
    }
  };
  await summary.click();
  assert.equal(await current.count(), 1);
  assert.equal(await page.getByRole('link').count(), 7);

  // Старый Hugo: nav рядом с actions и div вместо nav в панели.
  await page.locator('#fixture').evaluate(el => {
    const header = el.querySelector('header');
    header.removeAttribute('data-mobile-nav');
    const actions = header.querySelector('.header__actions');
    actions.before(header.querySelector('.header__nav'));
    const panel = actions.querySelector('.header__menu-panel');
    panel.outerHTML = `<div class="header__menu-panel">${panel.innerHTML}</div>`;
  });
  assert.equal(await current.count(), 1);
  await resize(768);
  assert.equal(await current.count(), 1);
  assert(await list.isVisible());
  await resize(320);
  await page.locator('header').evaluate(el => el.dataset.mobileNav = 'inline');
  assert(await list.isVisible());
  assert.equal(await summary.isVisible(), false);
  await noOverflow();

  await page.addScriptTag({ content: outputFiles[0].text });
  const show = async (props = {}) => {
    await page.evaluate(props => window.header(props), { nav, ...props });
    await settle();
  };
  await show();
  assert.equal(await page.getByRole('link', { name: 'Мишка на сервере — на главную' }).count(), 1);
  assert.match(await summary.ariaSnapshot(), /Меню/);
  await page.locator('.header__logo').focus();
  await page.keyboard.press('Tab');
  assert(await page.locator('.theme-toggle:focus').count());
  await page.keyboard.press('Tab');
  assert(await page.locator('summary:focus').count());
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  assert.equal(await page.getByRole('navigation', { name: 'Главная навигация' }).count(), 1);
  assert.equal(await current.count(), 1);
  assert(await current.evaluate(el => el === document.activeElement && getComputedStyle(el).textDecorationLine === 'underline'));
  await page.keyboard.press('Escape');
  assert.equal(await menuOpen(), false);
  assert(await page.locator('summary:focus').count());
  await page.keyboard.press('Space');
  assert(await menuOpen());
  await resize(768);
  await settle();
  assert.equal(await menuOpen(), false);
  await resize(320);
  await summary.click();
  await current.click();
  assert.equal(await menuOpen(), false);

  const short = nav.slice(0, 3);
  const long = [{ ...nav[0], label: 'Инфраструктура'.repeat(8) }, ...short.slice(1)];
  await show({ mobileNav: 'auto', nav: short });
  await expectLayout('inline');
  await resize(780);
  const zoom = await page.addStyleTag({ content: 'body { zoom: 200% }' });
  await settle();
  await expectLayout('inline');
  assert.equal(await page.locator('.header__logo-text').isVisible(), false);
  await noOverflow();
  await show({ mobileNav: 'auto' });
  await expectLayout('menu');
  await summary.click();
  await noOverflow();
  await summary.click();
  await zoom.evaluate(el => el.remove());
  await resize(320);
  await show({ mobileNav: 'auto', nav: short, action: 'Подписаться' });
  await expectLayout('menu');
  await show({ mobileNav: 'auto', nav: long });
  await expectLayout('menu');
  await summary.click();
  await noOverflow();
  await show({ mobileNav: 'auto', nav: short });
  await expectLayout('inline');
  await settle();
  assert.equal(await menuOpen(), false);
  await show({ nav: [] });
  assert.equal(await summary.count(), 0);

  await show({ mobileNav: 'inline', nav: long });
  await noOverflow();
  await show({ mobileNav: 'inline' });
  await page.evaluate(() => {
    const wrapper = document.querySelector('.header').parentElement;
    wrapper.insertAdjacentHTML('beforeend', '<main class="md-content" style="padding-block:150vh"><h2 id="target">Раздел</h2></main>');
  });
  await current.click();
  await page.waitForFunction(() => window.scrollY > 0 && document.querySelector('#target').getBoundingClientRect().top < innerHeight);
  assert(await page.evaluate(() => document.querySelector('#target').getBoundingClientRect().top >=
    document.querySelector('.header').getBoundingClientRect().bottom));
  assert.deepEqual(errors, []);
  console.log('SiteHeader OK');
} finally {
  await browser.close();
}
