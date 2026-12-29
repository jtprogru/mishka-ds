import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { expect } from 'playwright/test';
import { CodeBlock, Collapse, LocaleProvider } from '../dist/index.js';
import { ready } from '../scripts/browser.mjs';
import { test } from './browser.mjs';

const source = `  <worker> & 'api'\n\n\t${'long-'.repeat(30)}  \nend`;
const fits = el => el.scrollWidth <= el.clientWidth + 1;
// В WebKit Playwright считает закрытый details скрытым даже при печатном ::details-content.
const printed = el => el.checkVisibility() && el.getBoundingClientRect().bottom <= el.closest('details').getBoundingClientRect().bottom;
const numbers = block => block.locator('.codeblock__gutter').evaluateAll(nodes => nodes.map(n => n.dataset.number));

test('CodeBlock · вложенные токены, пустые строки и резервный текст', async ({ page }) => {
  const html = '<span class="hljs-meta"><span class="hljs-string">  &lt;worker&gt; &amp; &#x27;api&#x27;\n\n\t' +
    'long-'.repeat(30) + '  </span>\nend</span>';
  const block = (id, markup) => h(CodeBlock, {
    id, code: source, highlight: () => markup, highlightLines: [[2, 3], 3, 0, [4, 1], 99],
  });
  await page.setContent(render(h('main', null, block('nested', html), block('raw', null),
    block('unsupported', '<b>different\nmarkup</b>'), block('unclosed', html.slice(0, -7)),
    block('changed', html.replace('end', 'other')))));
  for (const id of ['nested', 'raw', 'unsupported', 'unclosed', 'changed']) {
    const code = page.locator(`#${id} code`);
    expect(await code.textContent()).toBe(source);
    await expect(code.locator('.codeblock__line')).toHaveCount(4);
    await expect(code.locator('mark')).toHaveCount(2);
    await expect(code.locator('[data-number], b')).toHaveCount(0);
    if (id !== 'nested') await expect(code.locator('.hljs-meta')).toHaveCount(0);
  }
  await expect(page.locator('#nested mark .hljs-meta > .hljs-string')).toHaveCount(2);
  await expect(page.locator('#nested .codeblock__line:last-child .hljs-meta')).toHaveText('end');
});

test.describe('HTML без JS и highlight.js', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  test('CodeBlock · английские подписи, перенос, раскрытие и печать', async ({ page, tab }) => {
    const markup = render(h(LocaleProvider, { locale: 'en' },
      h(CodeBlock, { code: source, kind: 'command', lang: 'bash', wrap: false, lineNumbers: true }),
      h(CodeBlock, { code: source, kind: 'file', lang: 'bash', filename: 'Run.sh', highlightLines: [4] }),
      h(Collapse, { summary: 'Details' }, h(CodeBlock, { kind: 'output', code: 'done' }))));
    await page.route('/static', route => route.fulfill({ contentType: 'text/html',
      body: `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/dist/styles/index.css">${markup}` }));
    await page.goto('/static');
    await expect(page.locator('.codeblock__kind')).toHaveText(['Command', 'File', 'Output']);
    await expect(page.locator('.codeblock__lang')).toHaveText(['bash', 'bash']);
    await expect(page.locator('.codeblock--output button')).toHaveCount(0);
    const wrap = page.getByRole('checkbox', { name: 'Wrap lines' });
    const command = page.locator('.codeblock--command');
    expect(await command.locator('code').textContent()).toBe(source);
    expect(await command.locator('pre').evaluate(fits)).toBe(false);
    await page.keyboard.press(tab);
    await expect(wrap).toBeFocused();
    await page.keyboard.press('Space');
    await expect(wrap).toBeChecked();
    expect(await command.locator('pre').evaluate(fits)).toBe(true);
    expect(await numbers(command)).toEqual(['1', '2', '3', '4']);
    const result = page.locator('.codeblock--output');
    await expect(result).toBeHidden();
    await page.locator('summary').press('Enter');
    await expect(result).toBeVisible();
    await page.locator('summary').press('Enter');
    await expect(result).toBeHidden();
    await page.emulateMedia({ media: 'print' });
    expect(await result.evaluate(printed)).toBe(true);
    await expect(page.locator('.codeblock__filename')).toBeVisible();
    await expect(page.locator('.codeblock__wrap:visible, .codeblock__copy:visible')).toHaveCount(0);
    expect(await page.locator('.codeblock--file pre').evaluate(fits)).toBe(true);
  });
});

for (const theme of ['light', 'dark']) {
  test(`CodeBlock · файл → команда → 100 строк журнала · ${theme}`, async ({ page, tab }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`/demo/?theme=${theme}#code-block`);
    await ready(page);
    const file = page.locator('#code-block');
    const command = page.locator('#code-command');
    const details = page.locator('#code-collapse');
    const wrap = file.getByRole('checkbox', { name: 'Перенос строк' });
    const pre = file.locator('pre');
    const path = file.locator('.codeblock__filename');
    await expect(path).toHaveText('deploy/Production/mishka.yaml');
    expect(await path.evaluate(el => el.clientHeight / parseFloat(getComputedStyle(el).lineHeight))).toBeLessThan(1.1);
    await expect(file.locator('.codeblock__kind')).toHaveText('Файл');
    await expect(file.locator('mark .codeblock__gutter')).toHaveCount(4);
    expect(await numbers(file.locator('mark'))).toEqual(['6', '7', '8', '12']);
    await expect(file.locator('mark:nth-child(8) .hljs-string')).toContainText('Пишет в журнал');
    const marker = file.locator('mark .codeblock__gutter').first();
    await expect(marker).toHaveAttribute('aria-hidden', 'true');
    expect(await marker.evaluate(el => getComputedStyle(el, '::before').content)).toContain('◆');
    const code = await file.locator('code').textContent();
    expect(code).toContain('обработки.\n\nspec:\n  containers:\n');
    expect(code.endsWith('\n')).toBe(true);
    const height = () => file.locator('.codeblock__line:nth-child(8)').evaluate(el => el.offsetHeight);
    const initial = await height();
    const ids = Array.from({ length: 13 }, (_, i) => String(i + 1));
    expect(await numbers(file)).toEqual(ids);
    expect(await pre.evaluate(fits)).toBe(true);
    await file.locator('.codeblock__copy').focus();
    await page.keyboard.press(`Shift+${tab}`);
    await expect(wrap).toBeFocused();
    await expect(wrap).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('Space');
    await expect(wrap).not.toBeChecked();
    expect(await pre.evaluate(fits)).toBe(false);
    expect(await height()).toBeLessThan(initial);
    expect(await numbers(file)).toEqual(ids);
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: async text => (window.writes ??= []).push(text),
    } }));
    for (const checked of [false, true]) {
      if (checked) await wrap.press('Space');
      await page.keyboard.press(tab);
      await expect(file.locator('.codeblock__copy')).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(file.getByRole('status')).toHaveText('Скопировано');
    }
    expect(await page.evaluate(() => window.writes)).toEqual([code, code]);
    await expect(command.locator('.codeblock__kind')).toHaveText('Команда');
    await expect(command.locator('.codeblock__line')).toHaveCount(0);
    await command.getByRole('checkbox').press('Space');
    expect(await command.locator('pre').evaluate(fits)).toBe(true);
    await details.locator('summary').press('Enter');
    const output = details.locator('.codeblock');
    await expect(output.locator('.codeblock__kind')).toHaveText('Результат');
    await expect(output.locator('button, .codeblock__lang, [class^="hljs-"]')).toHaveCount(0);
    await expect(output.locator('.codeblock__line')).toHaveCount(100);
    await expect(output.locator('mark')).toHaveText('job=100 queue=orders result=ok');
    expect(await output.locator('pre').evaluate(fits)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await details.locator('summary').press('Space');
    await expect(output).toBeHidden();
    await page.emulateMedia({ media: 'print' });
    expect(await output.locator('mark').evaluate(printed)).toBe(true);
    await expect(file.locator('mark .hljs-string').first()).toHaveCSS('color', 'rgb(0, 0, 0)');
    await expect(marker).toBeVisible();
    await expect(file.locator('.codeblock__wrap')).toBeHidden();
  });
}
