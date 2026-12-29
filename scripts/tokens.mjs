/* Разбирает src/styles/tokens.css и раскладывает его в машиночитаемый
   tokens/tokens.json. Это не второй источник правды: CSS остаётся первичным,
   JSON генерится из него и нужен инструментам, которые CSS не умеют —
   генератору темы mermaid, скриптам обложек, дизайн-агенту.

   В JSON едут только базовые light/dark и безусловные шкалы.
   Scoped CSS сохраняет ссылки var() и системный режим повышенного контраста. */

import { readFileSync } from 'node:fs';

export const tokenFile = new URL('../tokens/tokens.json', import.meta.url);

/** Верхнеуровневые блоки `селектор { … }`, включая @media. */
function topLevelBlocks(source) {
  const blocks = [];
  let i = 0;
  let selectorStart = 0;
  while (i < source.length) {
    if (source.startsWith('/*', i)) {
      const end = source.indexOf('*/', i + 2);
      i = end === -1 ? source.length : end + 2;
      selectorStart = i;
      continue;
    }
    if (source[i] === '{') {
      const selector = source.slice(selectorStart, i).trim();
      let depth = 1;
      let j = i + 1;
      while (j < source.length && depth > 0) {
        if (source.startsWith('/*', j)) { const e = source.indexOf('*/', j + 2); j = e === -1 ? source.length : e + 2; continue; }
        if (source[j] === '{') depth++;
        else if (source[j] === '}') depth--;
        j++;
      }
      blocks.push({ selector, body: source.slice(i + 1, j - 1) });
      i = j;
      selectorStart = i;
      continue;
    }
    i++;
  }
  return blocks;
}

/** `--name: value;` → { name: value }. Комментарии внутри значения обрезаются. */
function declarations(body) {
  const out = {};
  const clean = body.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const line of clean.split(';')) {
    const m = line.match(/^\s*(--[\w-]+)\s*:\s*([\s\S]+?)\s*$/);
    if (m) out[m[1].slice(2)] = m[2].replace(/\s+/g, ' ').trim();
  }
  return out;
}

/** В источнике токенов разрешены прямые ссылки var(--name), без CSS-фолбэков. */
function resolveMap(map, scale = {}) {
  const values = { __proto__: null, ...scale, ...map };
  function resolveKey(key, path = []) {
    const chain = [...path, key];
    const value = values[key];
    if (path.includes(key) || value === undefined) {
      throw new Error(`${value === undefined ? 'Нет токена' : 'Цикл'}: --${chain.join(' → --')}`);
    }
    const result = value.replace(/var\(\s*--([\w-]+)\s*\)/g, (_, ref) => resolveKey(ref, chain));
    if (result.includes('var(')) throw new Error(`Не удалось раскрыть --${key}: ${value}`);
    return result;
  }
  return Object.fromEntries(Object.keys(map).map(key => [key, resolveKey(key)]));
}

const group = (map, prefixes) =>
  Object.fromEntries(Object.entries(map).filter(([k]) => prefixes.some((p) => k.startsWith(p))));

export function tokenSource() {
  const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');
  const themes = { light: {}, dark: {} }, more = { light: {}, dark: {} };
  const scale = {}, roles = {}, wide = {};
  function collect(source, target) {
    for (const { selector, body } of topLevelBlocks(source)) {
      if (selector === '@media (prefers-contrast: more)') collect(body, more);
      else if (selector.startsWith('@media (min-width:')) {
        for (const block of topLevelBlocks(body)) Object.assign(wide, declarations(block.body));
      }
      else if (selector.includes('data-theme="dark"')) Object.assign(target.dark, declarations(body));
      else if (selector.includes('data-theme="light"')) Object.assign(target.light, declarations(body));
      else if (selector.includes('[data-theme]')) Object.assign(roles, declarations(body));
      else if (selector === ':root') Object.assign(scale, declarations(body));
    }
  }
  collect(css, themes);
  return { themes, more, scale, roles, wide };
}

export function readTokens() {
  const { themes, more, scale, roles, wide } = tokenSource();
  const resolved = resolveMap(scale);
  resolveMap({ ...scale, ...wide });
  const color = {};
  for (const scheme of ['light', 'dark']) {
    const base = { ...themes[scheme], ...roles };
    color[scheme] = resolveMap(base, resolved);
    resolveMap({ ...base, ...more[scheme] }, resolved);
  }
  return {
    $meta: {
      name: 'mishka-ds',
      branding: 'BRANDING 0.2 — catppuccin Latte/Macchiato, акцент Sapphire',
      source: 'src/styles/tokens.css',
      note: 'Файл сгенерирован scripts/gen-tokens-json.mjs. Руками не править.',
    },
    color,
    font: group(resolved, ['font-']),
    fontWeight: group(resolved, ['fw-']),
    fontSize: group(resolved, ['fs-']),
    lineHeight: group(resolved, ['lh-']),
    space: group(resolved, ['gap-']),
    radius: group(resolved, ['radius-']),
    paper: group(resolved, ['paper-']),
    size: group(resolved, ['content-width', 'resume-width', 'container-width', 'header-height', 'touch-target', 'slide-width', 'slide-height', 'slide-pad-']),
    motion: group(resolved, ['transition']),
  };
}

export const formatTokens = tokens => JSON.stringify(tokens, null, 2) + '\n';
