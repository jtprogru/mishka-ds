# Разработка и сборка

## Установка

В клоне пакета нужны Make, Node.js (в CI — 24) и npm. Для локальной проверки:

```bash
make install    # npm ci при наличии лока, иначе npm install
make build      # dist/, токены, знак, обложка, демо и проверки CSS и контраста
make check      # CSS, типы, контраст и словари, без сборки
make help       # весь список
make demo       # витрина на http://localhost:4321/demo/, следит за исходниками
```

Makefile — обёртка над `scripts/*.mjs` для того, кто пакет разрабатывает. Npm-скрипты остались на месте и делают то же самое: `npm run build`, `npm run demo`, `npm run contrast`, `npm run typecheck`. Отдельными целями вынесено то, чего в npm-скриптах не было: `make css` — структурная проверка стилей, `make mark` — пересборка знака из артворка, `make fonts` — нарезка сабсетов (нужен `pyftsubset`, поэтому шаг ручной), `make skills-link` — симлинк `skills/*` в `~/.claude/skills`.

[Как пользоваться витриной](demo.md) · [Браузерные и визуальные проверки](testing.md) · [Проверка контрастов](accessibility.md#проверка-контрастов)

## Что генерирует сборка

`make build` пересоздаёт `dist/` и `demo/demo.js`. Не правь производные вручную:

- `src/styles/tokens.css` → `src/styles/themes-scoped.css` с исходными ссылками и отдельно → `tokens/tokens.json` → `dist/mermaid/*.json`, `dist/unocss/index.js`. В исходнике токенов используй прямые ссылки `var(--имя)`. Цикл или отсутствующая ссылка останавливают сборку с цепочкой имён.
- `scripts/gen-compat.mjs` → `src/styles/compat.css`; `scripts/gen-chroma.mjs` → `dist/chroma/chroma.css`. Оба генератора ссылаются на переменные CSS.
- `src/styles/fonts.css` → `dist/styles/fonts-hugo.css` с путями `/fonts/…`. Плоский `dist/styles/mishka-ds.css` объединяет слои в порядке `src/styles/index.css`.
- `scripts/gen-cover.mjs` → `assets/cover.svg` из токенов, знака и шрифтов. `make cover` дополнительно делает PNG, если есть `rsvg-convert`.

## Начертания шрифтов

Для обычного текста используй `font-weight: var(--fw-regular)` (400), для выделения — `var(--fw-bold)` (700). Оба веса есть в прямом и курсивном начертаниях у IBM Plex Sans и Iosevka. В JSON это группа `fontWeight`. Отдельного файла 600 нет: для всех 11 прежних запросов 600 Chromium выбирал IBM Plex Sans Bold.

Внутри `<strong><em><code>…</code></em></strong>` код наследует жирный курсив. Раньше Chromium выбирал Iosevka Italic 400, теперь — Iosevka Bold Italic 700. Три новых файла занимают 81 936 байт в `fonts/iosevka/`. В npm-пакет они входят дважды: в `fonts/` и `dist/fonts/`. Браузер загружает только нужные диапазоны символов из одного каталога: для латиницы и основной кириллицы вместе это 52 876 байт. Обычные комментарии в коде остаются курсивом 400.

`make css` (входит в `make check`; те же проверки есть в `make build`) проверяет веса и стили в CSS пакета и витрины. Используй отдельные свойства: из сокращений допустимо `font: inherit`. `scripts/gen-fonts.mjs --check` сверяет `fonts.css` с матрицей `@font-face`, проверяет заголовки и размеры WOFF2 без записи. После `make test-fixtures` запусти `npm run test:behavior -- -g 'Начертания ·'`: в Chromium тест сверяет имена шрифтов, которыми браузер действительно нарисовал текст.

Для пересборки шрифтов нужен `pyftsubset`. `make fonts` нарезает сабсеты `@fontsource/ibm-plex-sans` и `@fontsource/iosevka` по `unicode-range` и записывает `fonts/` и `src/styles/fonts.css`. Результат коммитится, обычной сборке `pyftsubset` не нужен.

## Сборка знака

Источник — артворк `brand/mishka-mark-source.svg`, из него `scripts/gen-mark-geometry.mjs` делает `src/components/markGeometry.ts`, а из геометрии — `brand/mark.svg`, `brand/logo.svg`, `brand/mascot.svg` и знак внутри `brand/card.html`. Менять надо артворк, а не производные.

[← К оглавлению](../README.md#документация)
