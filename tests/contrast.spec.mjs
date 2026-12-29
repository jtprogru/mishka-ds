import { writeFileSync } from 'node:fs';
import { expect } from 'playwright/test';
import { ready } from '../scripts/browser.mjs';
import { contrast } from '../scripts/contrast.mjs';
import { scene, test } from './browser.mjs';

// Два пикселя без сглаживания: внутри штриха и рядом. Браузер уже раскрыл
// var() и color-mix(). Складываем слои в sRGB с предумноженной альфой.
function pixels(node) {
  function rgba(value) {
    const rgb = value.match(/^rgba?\(([^)]+)\)$/);
    const srgb = value.match(/^color\(srgb ([^)]+)\)$/);
    if (!rgb && !srgb) throw new Error(`неподдерживаемый цвет: ${value}`);
    const [r, g, b, a = 1] = (rgb ?? srgb)[1].split(/[, /]+/).map(Number);
    const channels = [r, g, b].map(c => srgb ? c * 255 : c);
    if (!channels.every(c => c >= 0 && c <= 255) || !(a >= 0 && a <= 1)) {
      throw new Error(`цвет вне sRGB: ${value}`);
    }
    return [...channels.map(c => c * a), a];
  }
  const text = getComputedStyle(node);
  if (text.textShadow !== 'none' || text.webkitTextFillColor !== text.color) {
    throw new Error(`неподдерживаемая отрисовка текста: ${text.textShadow}, ${text.webkitTextFillColor}`);
  }
  const size = parseFloat(text.fontSize);
  const large = size >= 24 || (size >= 14 * 96 / 72 && Number(text.fontWeight) >= 700);
  let fg = rgba(text.color), bg = [0, 0, 0, 0];
  for (let el = node; el; el = el.parentElement) {
    const s = getComputedStyle(el);
    for (const prop of ['backgroundImage', 'filter', 'backdropFilter', 'maskImage', 'mixBlendMode']) {
      if (s[prop] !== (prop === 'mixBlendMode' ? 'normal' : 'none')) {
        throw new Error(`неподдерживаемая подложка ${el.tagName}: ${prop}=${s[prop]}`);
      }
    }
    const layer = rgba(s.backgroundColor);
    // Opacity применяется ко всей группе после наложения текста на её фон.
    const over = pixel => pixel.map((c, i) => (c + layer[i] * (1 - pixel[3])) * Number(s.opacity));
    fg = over(fg);
    bg = over(bg);
  }
  if (bg[3] !== 1) throw new Error('нет непрозрачной подложки');
  return { fg: fg.slice(0, 3), bg: bg.slice(0, 3), threshold: large ? 3 : 4.5 };
}

// Контекст, элемент состояния, проверяемые тексты относительно контекста.
const cases = [
  ['.header__nav', 'a', 'a'],
  ...['tag', 'plain', 'sre', 'cloud'].map(name => [`a[href="#${name}"]`, ':scope', ':scope', ...(name === 'cloud' ? ['.tag__count'] : [])]),
  ...['active', 'featured', 'maintenance', 'archived'].map(status => [
    `.proj-card:has(.proj-card__badge--${status})`, 'a', '.proj-card__name', '.proj-card__badge', '.proj-card__lang',
  ]),
  ['.post-card', 'a', '.badge--pinned', '.post-card__meta', '.post-card__title a'],
  ['.lp-card', 'a', '.lp-card__date'],
  ['.codeblock', null, '.codeblock__lang', '.codeblock__filename', '.codeblock__kind', '.codeblock__wrap', 'mark .codeblock__gutter'],
  ...['plain', 'prose'].flatMap(context => [
    ...['note', 'tip', 'important', 'warn', 'danger'].map(type => [
      `#${context} .callout--${type}`, 'a', '.callout__title', '.callout__content p', 'a', 'code',
    ]),
    [`#${context} .telegram-cta`, 'a', '.telegram-cta__title', '.telegram-cta__text', '.telegram-cta__link'],
  ]),
];

async function measure(locator, label) {
  const { fg, bg, threshold } = await locator.evaluate(pixels);
  const ratio = contrast(fg, bg);
  const rgb = channels => `rgb(${channels.map(c => c.toFixed(2)).join(' ')})`;
  const ok = ratio >= threshold;
  return { ok, line: `${ok ? '✓' : '✗'} ${label}: ${rgb(fg)} / ${rgb(bg)} = ${ratio.toFixed(3)}:1, порог ${threshold}:1` };
}

test('Контраст · регрессии Tag и maintenance, прозрачность и неподдерживаемый фон', async ({ page }) => {
  await scene(page, 'contrast', 'light', 1024);
  await ready(page);
  // Вернуть прежние правила только в этой фикстуре: на основной теме они уже исправлены.
  await page.addStyleTag({ content: `
    .tag--cat { background: var(--tag-bg, var(--bg-sunken)); color: var(--bg); }
    .proj-card__badge--maintenance {
      background: color-mix(in srgb, var(--c-warn) 14%, transparent);
      color: color-mix(in srgb, var(--c-warn) 85%, var(--fg));
    }
  ` });
  for (const [theme, selector] of [['light', 'a[href="#plain"]'], ['light', '.proj-card__badge--maintenance'], ['dark', 'a[href="#sre"]']]) {
    await page.locator('html').evaluate((el, value) => { el.dataset.theme = value; }, theme);
    const old = await measure(page.locator(selector), `${theme} ${selector}`);
    expect(old.ok, old.line).toBe(false);
    console.log(`Ожидаемый отказ: ${old.line}`);
  }
  await page.setContent(`<body style="background: white">
    <div style="opacity: .5; background: red"><span style="color: rgb(255 255 255 / .5); background: rgb(0 0 0 / .5)">Текст</span></div>
    <p style="color: color(srgb .465325 .465325 .465325)">У порога</p>
  </body>`);
  // 4,4999:1 округляется до 4,500:1 только в отчёте.
  const edge = await measure(page.locator('p'), '4,4999');
  expect(edge.ok, edge.line).toBe(false);
  const text = page.locator('span');
  expect(await text.evaluate(pixels)).toEqual({ fg: [223.125, 191.25, 191.25], bg: [191.25, 127.5, 127.5], threshold: 4.5 });
  await page.locator('div').evaluate(el => { el.style.backgroundImage = 'linear-gradient(white, black)'; });
  await expect(text.evaluate(pixels)).rejects.toThrow(/backgroundImage/);
});

for (const theme of ['light', 'dark']) {
  for (const mode of ['root', 'nested', 'more']) {
    test(`Контраст · ${theme} · ${mode}`, async ({ page }, info) => {
      const outer = theme === 'light' ? 'dark' : 'light';
      await page.emulateMedia({ contrast: mode === 'more' ? 'more' : 'no-preference' });
      await scene(page, 'contrast', mode === 'nested' ? outer : theme, 1024);
      await ready(page);
      if (mode === 'nested') {
        const scope = page.locator('#scene');
        await scope.evaluate((el, value) => { el.dataset.theme = value; }, theme);
        const bg = await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor);
        await expect(scope).not.toHaveCSS('background-color', bg);
        await expect(scope).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      }
      if (mode === 'more') {
        expect(await page.evaluate(() => matchMedia('(prefers-contrast: more)').matches)).toBe(true);
        await expect(page.locator('body')).toHaveCSS('color', theme === 'light' ? 'rgb(0, 0, 0)' : 'rgb(255, 255, 255)');
      }
      const results = [];
      const check = async (node, name) => {
        const label = `${theme} ${mode} ${name}`;
        await expect(node, label).toBeVisible();
        results.push(await test.step(label, () => measure(node, label)));
      };
      for (const [selector, target, ...texts] of cases) {
        const scope = page.locator(selector);
        const find = css => css === ':scope' ? scope : scope.locator(css);
        const link = target && find(target);
        for (const state of target ? ['rest', 'hover', 'focus'] : ['rest']) {
          if (state === 'hover') await link.hover();
          if (state === 'focus') {
            await page.mouse.move(0, 0);
            await link.focus();
            await expect(link).toBeFocused();
          }
          for (const text of texts) await check(find(text), `${selector} ${state} ${text}`);
        }
        if (target) await link.blur();
      }
      if (mode === 'nested') {
        await page.goto(`/demo/?theme=${theme}#palette`);
        await ready(page);
        const legend = page.locator('.demo-palette span');
        await expect(legend).toHaveCount(8);
        for (const [i, node] of (await legend.all()).entries()) await check(node, `demo rest Серия ${i + 1}`);
        await check(page.locator('#display-lg'), 'demo rest крупный текст');
      }
      const failures = results.filter(result => !result.ok).map(result => result.line);
      writeFileSync(info.outputPath('contrast.txt'), results.map(r => r.line).join('\n') + '\n');
      console.log(`${theme} ${mode}: ${results.length} измерений, ниже порога: ${failures.length}`);
      expect(failures).toEqual([]);
    });
  }
}
