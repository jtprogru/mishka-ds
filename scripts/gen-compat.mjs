/* Генерит src/styles/compat.css — старые имена токенов трёх проектов.

   Почему генерится, а не пишется руками. Кастомное свойство подставляет var()
   в момент объявления, а не в момент использования: если написать
   `--text: var(--fg)` один раз на :root, то во вложенном блоке с другой темой
   `--text` останется со значением, вычисленным на :root. То есть светлым.

   Именно это и сломало витрину: страница была тёмной, а врезки внутри неё —
   светлыми, пока components.css читал старое имя --bg-elevated.
   Все алиасы пересчитываются на каждом узле, меняющем тему, включая лист A4. */

import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** Старое имя → каноническое. Цветные алиасы повторяются в каждой теме. */
const themed = {
  // hugo-mishka (блог jtprog.ru)
  'bg-elevated': 'bg-elev',
  text: 'fg',
  'text-muted': 'fg-muted',
  'text-subtle': 'fg-subtle',
  'code-text': 'code-fg',
  info: 'c-note',
  success: 'c-tip',
  warning: 'c-warn',
  danger: 'c-danger',

  // savinmi.ru (резюме, Astro)
  rule: 'border',
  link: 'accent',
  'link-hover': 'accent-hover',
  primary: 'accent',
  'callout-note': 'c-note',
  'callout-tip': 'c-tip',
  'callout-important': 'c-important',
  'callout-warn': 'c-warn',
  'callout-danger': 'c-danger',
  'header-bg': 'bg',
  'footer-bg': 'resume-footer-bg',
  'footer-fg': 'resume-footer-fg',

  // slidev-theme-bear (презентации)
  'slidev-theme-primary': 'accent-400',
  'slidev-code-background': 'bg-elev',
};

/** Не зависят от темы — достаточно одного объявления на :root. */
const static_ = {
  'font-text': 'font-sans',
  'font-code': 'font-mono',
};

/* На границе листа var() тоже нужно вычислить заново. */
const selectors = [':root', '[data-theme]', 'html.light', 'html.dark', '.theme-light', '.theme-dark', '.sheet'];

const out = [
  '/* СГЕНЕРИРОВАНО scripts/gen-compat.mjs. Руками не править.',
  '',
  '   Алиасы старых имён для hugo-mishka, savinmi.ru и slidev-theme-bear.',
  '   Блок задан на каждой границе темы намеренно: var() подставляется',
  '   в момент объявления, и алиас, объявленный только на :root, застрял бы в',
  '   светлых значениях внутри тёмного поддерева. */',
  '',
  `${selectors.join(',\n')} {`,
  ...Object.entries(themed).map(([alias, canon]) => `  --${alias}: var(--${canon});`),
  '}',
  '',
  ':root {',
  ...Object.entries(static_).map(([alias, canon]) => `  --${alias}: var(--${canon});`),
  '}',
  '',
].join('\n');

writeFileSync(resolve(root, 'src/styles/compat.css'), out);
console.log(`compat.css: ${Object.keys(themed).length} алиасов × ${selectors.length} селекторов`);
