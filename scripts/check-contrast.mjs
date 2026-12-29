#!/usr/bin/env node
/*
 * Проверка контрастности бренд-токенов ≥ WCAG AA (BRANDING §8).
 *
 * Считает WCAG contrast ratio для перечисленных ниже пар «цвет текста / фон»
 * в обеих темах и падает с кодом 1, если хоть одна пара ниже порога. Значения
 * совпадают с WebAIM Contrast Checker до второго знака.
 *
 * Вход — src/styles/tokens.css. Сверяем JSON без перезаписи. Фактические
 * состояния компонентов и смешанные фоны проверяет make test-browser.
 *
 * Зависимостей нет намеренно: формула WCAG детерминирована, а лишний пакет
 * в CI не нужен.
 *
 *   node scripts/check-contrast.mjs
 */

import { existsSync, readFileSync } from 'node:fs';
import { formatTokens, readTokens, tokenFile } from './tokens.mjs';
import { contrast } from './contrast.mjs';

const AA_NORMAL = 4.5; // обычный текст
const AA_LARGE = 3.0;  // крупный (≥ 24px или ≥ 18.66px bold)

const tokens = readTokens();
const expected = formatTokens(tokens);
const actual = existsSync(tokenFile) ? readFileSync(tokenFile, 'utf8') : '';
if (actual !== expected) {
  const lines = actual.split('\n');
  const wanted = expected.split('\n');
  let i = 0;
  while (lines[i] === wanted[i]) i++;
  console.error('✗ tokens/tokens.json не соответствует src/styles/tokens.css. Запустите make build.');
  console.error(`Строка ${i + 1}:\n  ожидалось: ${wanted[i]?.trim() || 'конец файла'}\n  в файле:   ${lines[i]?.trim() || 'нет значения'}`);
  process.exit(1);
}

const opaqueHex = value => /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(value);

const toRgb = (hex) => {
  const h = hex.replace('#', '');
  const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => Number.parseInt(n.slice(i, i + 2), 16));
};

/** Пары, обязательные для обеих тем. */
const commonPairs = [
  ['fg', 'bg', 'основной текст / фон страницы', AA_NORMAL],
  ['resume-footer-fg', 'resume-footer-bg', 'инверсный подвал резюме', AA_NORMAL],
  ['fg', 'bg-elev', 'основной текст / карточка', AA_NORMAL],
  ['fg-muted', 'bg', 'мета и подписи / фон', AA_NORMAL],
  ['fg-muted', 'bg-elev', 'мета, язык, описание и счётчик / карточка', AA_NORMAL],
  ['fg-subtle', 'bg-elev', 'метаданные публикации / карточка', AA_NORMAL],
  ['fg-muted', 'bg-sunken', 'тег / фон пилюли', AA_NORMAL],
  ...['active', 'featured', 'maintenance', 'archived'].map(status =>
    [`status-${status}-fg`, `status-${status}-bg`, `статус проекта: ${status}`, AA_NORMAL]),
  ['card-pinned-fg', 'card-pinned-bg', 'закреплённый пост', AA_NORMAL],
  ['nav-current-fg', 'bg', 'текущий раздел / страница', AA_NORMAL],
  ['nav-current-fg', 'bg-elev', 'текущий раздел / меню', AA_NORMAL],
  ['nav-current-fg', 'nav-current-hover-bg', 'текущий раздел при наведении', AA_NORMAL],
  ['focus-ring', 'bg', 'рамка фокуса / страница', 3],
  ['focus-ring', 'bg-elev', 'рамка фокуса / карточка', 3],
  ['cta-fg', 'cta-bg', 'действие CTA', AA_NORMAL],
  ['cta-fg', 'cta-hover-bg', 'действие CTA при наведении', AA_NORMAL],
  ['tag-category-fg', 'tag-category-bg', 'категория / фон пилюли', AA_NORMAL],
  ['fg', 'accent-soft', 'тег при наведении / фон пилюли', AA_NORMAL],
  ['fg-subtle', 'bg', 'тихие подписи / фон', AA_NORMAL],
  ['fg', 'code-inline-bg', 'встроенный код в прозе и врезках', AA_NORMAL],
  ['code-fg', 'code-bg', 'код / подложка кода', AA_NORMAL],
  ['code-toolbar-fg', 'code-toolbar-bg', 'язык и имя файла / панель кода', AA_NORMAL],
  ...['note', 'tip', 'important', 'warn', 'danger'].map(type =>
    [`c-${type}-text`, 'bg-elev', `токен c-${type}-text / bg-elev`, AA_NORMAL]),
  ['accent', 'bg', 'ссылка / фон страницы', AA_NORMAL],
  ['accent', 'bg-elev', 'ссылка / карточка', AA_NORMAL],
  ['accent-hover', 'bg', 'ссылка при наведении / фон', AA_NORMAL],

  /* Подсветка синтаксиса. Роли catppuccin читаются на подложке кода, и это
     проверяется машиной, а не глазами: код читают дольше и внимательнее
     любого другого текста, а роли легко уплывают при правке палитры. */
  ['syn-keyword', 'code-bg', 'синтаксис: ключевое слово', AA_NORMAL],
  ['syn-string', 'code-bg', 'синтаксис: строка', AA_NORMAL],
  ['syn-number', 'code-bg', 'синтаксис: число', AA_NORMAL],
  ['syn-constant', 'code-bg', 'синтаксис: константа', AA_NORMAL],
  ['syn-comment', 'code-bg', 'синтаксис: комментарий', AA_NORMAL],
  ['syn-function', 'code-bg', 'синтаксис: функция', AA_NORMAL],
  ['syn-type', 'code-bg', 'синтаксис: тип', AA_NORMAL],
  ['syn-variable', 'code-bg', 'синтаксис: переменная', AA_NORMAL],
  ['syn-operator', 'code-bg', 'синтаксис: оператор', AA_NORMAL],
  ['syn-meta', 'code-bg', 'синтаксис: мета', AA_NORMAL],
];
const highlighted = commonPairs.filter(([fg, bg]) => bg === 'code-bg' || fg === 'c-tip-text' || fg === 'c-danger-text');
for (const [fg] of highlighted) {
  commonPairs.push([fg, 'code-highlight-bg', `выделенная строка: ${fg}`, AA_NORMAL]);
}

/* accent-600 проверяется по порогу для крупного текста: BRANDING §2 разрешает
   его только на крупном кегле. Проверяем и на фоне страницы, и на карточке —
   именно вторая пара строже и именно её обычно забывают. */
const largePairs = [
  ['accent-600', 'bg', 'акцент на крупном тексте / фон', AA_LARGE],
  ['accent-600', 'bg-elev', 'акцент на крупном тексте / карточка', AA_LARGE],
];
const lightPairs = largePairs;
const darkPairs = largePairs;

const themes = [
  { name: 'light · catppuccin Latte', vars: tokens.color.light, pairs: [...commonPairs, ...lightPairs] },
  { name: 'dark · catppuccin Macchiato', vars: tokens.color.dark, pairs: [...commonPairs, ...darkPairs] },
  { name: 'Лист A4 и печать', vars: tokens.paper, pairs: [
    ['paper-fg', 'paper-bg', 'текст', AA_NORMAL],
    ['paper-muted', 'paper-bg', 'вводный текст', AA_NORMAL],
    ['paper-meta', 'paper-bg', 'подпись', AA_NORMAL],
    ['paper-link', 'paper-bg', 'ссылка', AA_NORMAL],
  ] },
];

let failed = 0;

for (const theme of themes) {
  console.log(`\n=== ${theme.name} ===`);
  for (const [fgTok, bgTok, label, threshold] of theme.pairs) {
    const fg = theme.vars[fgTok];
    const bg = theme.vars[bgTok];
    if (!opaqueHex(fg) || !opaqueHex(bg)) {
      console.log(`  ✗ ${label}: нужен непрозрачный #RGB или #RRGGBB (--${fgTok}=${fg}, --${bgTok}=${bg})`);
      failed++;
      continue;
    }
    const ratio = contrast(toRgb(fg), toRgb(bg));
    const ok = ratio >= threshold;
    if (!ok) failed++;
    const level = threshold === AA_LARGE ? 'AA large' : 'AA';
    console.log(
      `  ${ok ? '✓' : '✗'} ${label.padEnd(34)} ${fg} на ${bg}  ${ratio.toFixed(2)}:1  ${level}`
      + `  порог ${threshold}:1`,
    );
  }
}

/* Категориальная палитра: меряем яркостное разделение соседних серий. Это не
   про WCAG — цветовые заливки под него не подпадают, — а про ч/б печать и
   дешёвый проектор, где от оттенка остаётся одна яркость.
   Тона catppuccin лежат в узкой полосе яркости, особенно в тёмной теме, и
   развести восемь серий по яркости внутри палитры физически нельзя. Отсюда
   правило системы: цвет в графике всегда дублируется вторым различителем —
   подписью у линии, формой маркера или штриховкой. Падаем только если две
   соседние серии практически совпали (ниже SERIES_MIN). */
/* 1.15:1 — доказанный потолок для восьми акцентов catppuccin (перебор всех
   перестановок, см. комментарий в tokens.css). Порог чуть ниже: он ловит
   регрессию порядка, а не требует невозможного. */
const SERIES_MIN = 1.14;
console.log('\n=== категориальная палитра (яркостное разделение соседей) ===');
for (const theme of ['light', 'dark']) {
  const vars = tokens.color[theme];
  const series = [1, 2, 3, 4, 5, 6, 7, 8].map(i => vars[`chart-${i}`]);
  const bad = series.findIndex(color => !opaqueHex(color));
  if (bad !== -1) {
    console.error(`  ✗ ${theme}: --chart-${bad + 1}=${series[bad]}, нужен непрозрачный #RGB или #RRGGBB`);
    failed++;
    continue;
  }
  let min = Number.POSITIVE_INFINITY;
  const collisions = [];
  for (let i = 1; i < series.length; i++) {
    const ratio = contrast(toRgb(series[i - 1]), toRgb(series[i]));
    min = Math.min(min, ratio);
    if (ratio < SERIES_MIN) collisions.push(`${i}↔${i + 1} (${ratio.toFixed(2)}:1)`);
  }
  if (collisions.length) failed++;
  console.log(
    `  ${collisions.length ? '✗' : '✓'} ${theme}: минимум ${min.toFixed(2)}:1`
    + `${collisions.length ? ` — слились ${collisions.join(', ')}` : ' — второй различитель обязателен'}`,
  );
}

if (failed) {
  console.error(`\n✗ Ошибок проверки токенов: ${failed}. Проверьте src/styles/tokens.css.`);
  process.exit(1);
}
console.log('\n✓ JSON актуален. Перечисленные пары токенов прошли проверку. Стили компонентов — make test-browser.');
