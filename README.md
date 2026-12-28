# mishka-ds

[![code: PolyForm NC 1.0](https://img.shields.io/badge/code-PolyForm%20NC%201.0-0b7285)](LICENSE)
[![brand: all rights reserved](https://img.shields.io/badge/brand-all%20rights%20reserved-24273a)](LICENSE)
[![docs: CC BY-NC-SA 4.0](https://img.shields.io/badge/docs-CC%20BY--NC--SA%204.0-7dc4e4?labelColor=1e2030)](LICENSE)
[![fonts: SIL OFL 1.1](https://img.shields.io/badge/fonts-SIL%20OFL%201.1-179299)](fonts/)
[![palette: catppuccin](https://img.shields.io/badge/palette-catppuccin-df8e1d)](BRAND.md)
[![contrast: WCAG AA](https://img.shields.io/badge/contrast-WCAG%20AA-589b4b)](#проверка-контрастов)
[![last commit](https://img.shields.io/github/last-commit/jtprogru/mishka-ds?color=8a6ec6)](https://github.com/jtprogru/mishka-ds/commits/main)
[![stars](https://img.shields.io/github/stars/jtprogru/mishka-ds?color=209fb5)](https://github.com/jtprogru/mishka-ds)

<!-- markdownlint-disable MD033 -->
<p align="center">
  <img src="assets/cover.svg" alt="mishka-ds — дизайн-система «Мишка на сервере»: токены, шрифты, знак и компоненты для блога, резюме, слайдов, схем и печати" width="900">
</p>
<!-- markdownlint-enable MD033 -->

Дизайн-система «Мишка на сервере». Один источник цвета, шрифтов, ритма и правил для всего, что выходит под этим именем: блога [jtprog.ru](https://jtprog.ru/), резюме [savinmi.ru](https://savinmi.ru/), презентаций на `slidev-theme-bear`, схем в постах и печатной продукции.

Система не придумана заново — она собрана из четырёх репозиториев, где одно и то же жило четырьмя копиями. Одна и та же роль называлась `--text` в теме блога, `--fg` в слайдах и резюме, `--rule` вместо `--border` в третьем месте; шрифты подключались тремя разными способами; контрасты проверялись только в презентациях. Копии успели разойтись: конфиги mermaid в блоге остались в палитре, от которой бренд ушёл год назад.

Скиллы, которые опираются на систему (сборка докладов и прочее), — в [skills/](skills/README.md).

Большая картинка — как работать с брендом во всех ипостасях, от favicon до конференц-слайда и визитки — в [BRAND.md](BRAND.md). [Карта подключений](MIGRATION.md) показывает, какие ревизии используют четыре проекта, как обновить их и откатить. Блог забирает часть стилей через тему Hugo, резюме собирает подмодуль, обе презентации закрепляют тему Slidev. Публикация в npm для этих путей не нужна.

## Слои

| Слой | Файл | Назначение |
|---|---|---|
| Токены | `src/styles/tokens.css` | общие значения и темы на `:root` |
| Темы для вложенных узлов и `html.dark` / `html.light` | `themes-scoped.css` (генерится) | превью и переключение темы классом |
| Совместимость | `compat.css` (генерится) | старые имена токенов и цвета подвала резюме |
| Шрифты | `fonts.css` + `fonts/` | IBM Plex Sans и Iosevka |
| База: reset, типографика, каркас, a11y | `base.css` | web-поверхности |
| Обвязка сайта: шапка, подвал, тогглер | `components-shell.css` | блог и React |
| Компоненты | `components.css` | блог и React |
| Подсветка синтаксиса · highlight.js | `code.css` | React, где код красит `highlight.js` |
| Слайды | `slides.css` | React-раскадровка, не CSS установленной темы Slidev |
| Печать веб-страницы: `@media print` | `print-web.css` | блог, резюме |
| Печатный документ: лист A4, визитка | `print-sheet.css` | `.sheet` и `.card` |

Это порядок импортов в `styles.css`. Отдельно `scripts/gen-chroma.mjs` строит `dist/chroma/chroma.css` для Hugo на тех же ролях `--syn-*`, что и `code.css` для highlight.js.

React-компоненты собственных стилей не имеют: они выводят те же классы, что и Go-шаблоны темы (`.callout--warn`, `.post-card__title`), поэтому одна таблица обслуживает и сайт, и превью, и дизайн-агента.

## Установка

В клоне пакета нужны Make, Node.js (в CI — 24) и npm. Для локальной проверки:

```bash
make install    # npm ci при наличии лока, иначе npm install
make build      # dist/, токены, знак, обложка, демо и проверки CSS и контраста
make check      # css + typecheck + contrast, без сборки
make help       # весь список
make demo       # витрина на http://localhost:4321/demo/, следит за исходниками
```

Makefile — обёртка над `scripts/*.mjs` для того, кто пакет разрабатывает. Npm-скрипты остались на месте и делают то же самое: `npm run build`, `npm run demo`, `npm run contrast`, `npm run typecheck`. Отдельными целями вынесено то, чего в npm-скриптах не было: `make css` — структурная проверка стилей, `make mark` — пересборка знака из артворка, `make fonts` — нарезка сабсетов (нужен `pyftsubset`, поэтому шаг ручной), `make skills-link` — симлинк `skills/*` в `~/.claude/skills`.

### Локальная витрина

В указателе над примерами введите название, имя компонента или состояние: `Проекты`, `ProjectCard`, `maintenance`. Фильтр сужает только указатель. Нажмите Tab и Enter, чтобы перейти к результату. У каждого примера есть ссылки на варианты и раскрывающийся блок с JSX, ролями токенов и ограничениями.

По умолчанию «Сравнить» показывает две фиксированные темы рядом, на узком экране — друг под другом. В режимах «Светлая» и «Тёмная» тему можно менять и в шапке примера. «Полная» использует окно браузера. Кнопки 320, 390 и 768 px задают настоящее окно `iframe` для каждой темы: медиазапросы отрабатывают по выбранной ширине. Если пример шире экрана, прокручивается только его область.

Тема, ширина и раздел сохраняются в адресе без перезагрузки. Например:

- `/demo/?theme=dark#code-block` — код в тёмной теме на всю ширину;
- `/demo/?theme=light&width=320#header-auto` — шапка с длинными подписями на русском и английском;
- `/demo/?width=390#dark-maintenance` — один статус в обеих темах. Ссылка открывает нужное место в обоих окнах, дальше их можно прокручивать независимо.

Старые `#light`, `#dark` и ссылки на разделы сравнения вроде `#dark-code` продолжают работать.

Сквозные сценарии:

- `/demo/?theme=dark#posts` — откройте «Burn-rate» из списка или компактной карточки в «Свежем». В статье перейдите к расчёту на Python (`#burn-rate-code`), скопируйте код или откройте слайд с результатом.
- `/demo/?theme=light&width=320#profile` — перейдите к опыту работы, затем к печатной версии (`#resume-print`). Лист A4 прокручивается отдельно. Кнопка «Распечатать резюме» печатает только документ с учебными данными, а не всю витрину.
- `/demo/?width=390#dark-cyber-model-infosys` и `/demo/?width=390#dark-pkbd` — выбранные кадры [двух докладов](MIGRATION.md#slidev-theme-bear-презентации) в обеих темах. Номера соответствуют исходникам, компоновка и шрифты — дизайн-системе.
- `/demo/?theme=light#palette` — подписи рядом с образцами цвета и ссылка на [инженерный пример](#раскадровка-deck-и-slide) с точками p95 и пунктиром цели.

Макет визитки — `brand/card.html`, печатается прямо из браузера.

`make demo` не только собирает и поднимает сервер, но и следит за `src/`, `demo/`, `brand/`, `tokens/` и `scripts/`: правка исходника пересобирает пакет, открытая вкладка перезагружается сама. Без слежения — `make serve`.

### Браузерные проверки

В чистом клоне:

```bash
make install
npx playwright install chromium --only-shell
make test-browser
```

`make test-browser` пересобирает пакет и примеры из `tests/scenes.jsx`. Проверки сами поднимают локальный HTTP-сервер на свободном порту без watch и закрывают его при выходе, в том числе при ошибке. `make serve` не нужен. `make check` не требует ни браузера, ни Docker.

После `make test-fixtures` можно запустить одну проверку без пересборки:

```bash
npm run test:header  # меню, клавиатура, границы ширины, масштаб 200%
npm run test:tag     # контраст и ссылки в React и разметке Hugo
npm run test:cards   # статусы, фокус, наведение и перенос на 320 px
npm run test:behavior # указатель, ширины и ссылки витрины, темы, меню, буфер обмена, границы контента и печать
```

Матрица поведения: 320, 390, 768, 1024 и 1440 px, в том числе узкая колонка в широком окне. Проверяем `prefers-reduced-motion` без подмены CSS. Для печати эмулируем `@media print` в Chromium, не физический принтер.

### Визуальные эталоны

`make test-visual` пересобирает пакет и сравнивает скриншоты с `tests/visual.spec.mjs-snapshots/`. Нужен Docker с поддержкой `linux/amd64`, на Apple Silicon — эмуляция. При первом запуске Docker скачает закреплённый в `Makefile` образ Playwright. Сам контейнер работает без внешней сети. Витрина и примеры используют стили и шрифты из `dist/`, `ru-RU`, UTC и масштаб 1. Перед снимком Playwright отключает анимации.

1. При расхождении открой `npx playwright show-report test-results/report`. В отчёте — причина, ожидаемый и фактический кадры и разница. PNG лежат в `test-results/visual/`. При отсутствии эталона сравнение падает, не создавая его.
2. Только если изменение ожидаемое, выполни `make update-visual`. Проверь изменённые PNG в `git status`, затем повтори `make test-visual`.

[На PR](https://github.com/jtprogru/mishka-ds/blob/main/.github/workflows/check.yml) выполняется `make -k test-browser test-visual`, в том числе для изменений только в CSS. При ошибке скачай артефакт `browser-regressions`. Сборки потребителей запускаются отдельным заданием `consumers`.

### Проверка потребителей

`make test-consumers` собирает пакет и проверяет его на четырёх проектах из [MIGRATION.md](MIGRATION.md). Кроме Node.js 24, `npm ci` и Chromium из инструкции выше нужны Git, Bash, Hugo 0.170.0, Bun 1.4.5, Python 3, `rsvg-convert` и доступ к GitHub и npm. Если версии инструментов задаёт mise:

```bash
mise exec node@24 hugo@0.170.0 bun@1.4.5 -- make test-consumers
```

Скрипт загружает закреплённые ревизии в одноразовые каталоги. В обеих темах Chromium открывает только локальные сборки:

- **Hugo** — подключение слоёв и шрифтов через `sync-ds.sh`, навигация, код с Chroma и положение кнопки копирования. Для тестовой статьи **Mermaid** 11.17.2 рисует новую схему без CDN: проверяем цвета узлов и связи, а не только наличие пререндеров блога.
- **Astro** — собранный `dist/` вместо старой версии подмодуля, локальная ширина 880 px, подвал, отсутствие прокрутки на 390 px и печать.
- **Slidev** — синхронизация бренда в `slidev-theme-bear` из lock обоих докладов, сборка каждого доклада с обновлёнными ресурсами установленной темы, сверка размеров холста и контуров маскота на обложке. На зависимостях `cyber-model-infosys` отдельно собирается учебный доклад. В нём проверяем перерисовку Mermaid при смене темы и перенос длинной строки diff.

Деплоя и экспорта слайдов нет. Рабочие копии сайтов и докладов не нужны; временные каталоги удаляются и при ошибке.

## Что отдаёт пакет

Примеры для сборщика, который разрешает `exports` собранного пакета. Выбери полный CSS или отдельные слои. В `savinmi.ru` настроен алиас только для полного CSS.

```js
import '@jtprogru/mishka-ds/styles.css';          // всё
import '@jtprogru/mishka-ds/tokens.css';          // только переменные
import '@jtprogru/mishka-ds/print-web.css';       // печать страницы из браузера
import '@jtprogru/mishka-ds/print-sheet.css';     // лист A4 и визитка
import { theme, shortcuts } from '@jtprogru/mishka-ds/unocss';   // Slidev
import tokens from '@jtprogru/mishka-ds/tokens.json' with { type: 'json' };
```

Плюс `dist/chroma/chroma.css` для подсветки кода в Hugo, `dist/mermaid/*.json` для схем, `dist/brand/*` для знака и маскота, `dist/styles/fonts-hugo.css` для Hugo с абсолютными путями к шрифтам.

React:

```tsx
import '@jtprogru/mishka-ds/styles.css';
import { ThemeProvider, Callout, CodeBlock } from '@jtprogru/mishka-ds';

<ThemeProvider defaultTheme="dark">
  <Callout type="warn" title="Осторожно">
    <p>Откат деплоя приоритетнее, чем разбор root cause.</p>
  </Callout>
  <CodeBlock lang="bash" code="kubectl rollout undo deploy/api" />
</ThemeProvider>
```

Компоненты: каркас (`Container`, `Prose`, `Grid`, `PageHeader`, `SectionTitle`, `Breadcrumbs`), контент (`Callout`, `CodeBlock`, `InlineCode`, `Kbd`, `Collapse`, `Quote`, `ThinPlace`, `RefreshBanner`, `CtaCard`), карточки и пилюли (`PostCard`, `ProjectCard`, `CompactCard`, `Tag`, `Badge`), `Icon` и `iconPaths`, обвязка сайта (`SiteHeader`, `SiteFooter`, `BearMark`, `ThemeToggle`), слайды (`Deck`, `Slide`, `SlideCover`, `SlideSection`, `SlideFact`, `SlideStatement`, `SlideQuote`, `SlideBullets`, `SlideTwoCols`, `SlideOutro`) и печать (`Sheet`, `BusinessCard`). Плюс `ThemeProvider` с хуком `useTheme`.

### Раскадровка Deck и Slide

`Slide` верстается на холсте 980 × 552 px (`--slide-width`, `--slide-height`), как в [обоих докладах на bear v0.3.1](MIGRATION.md#slidev-theme-bear-презентации). Внешняя рамка сохраняет 16:9. CSS масштабирует весь холст, включая поля, SVG и ссылки. В отличие от пересчёта отдельных кеглей в `cqw`, это сохраняет переносы и размеры вложенных компонентов относительно слайда. Одиночный `Slide`, колонка и сетка используют один механизм.

```tsx
<Deck layout="storyboard" inspect>
  <SlideCover title="Burn-rate" subtitle="SRE-митап" />
  <SlideFact value="14.4×" caption="Скорость сгорания" footer="SRE-митап" page={2} />
</Deck>
```

При редактировании включите `inspect` на `Deck` или отдельном `Slide`. «За полями» означает, что содержимое не помещается на исходном холсте или в своей области. «Пересечение» указывает на наложение блоков. Сократите текст или разделите слайд: уменьшение миниатюры ошибку не исправит. Проверяются область текста, колонки, подвал, маскот и их непосредственные дочерние элементы, но не внутренняя разметка произвольного SVG. Укажите размер маскота на исходном холсте: он занимает отдельную колонку. По умолчанию проверка выключена, `inspect={false}` отключает её для одного слайда в проверяемой колоде.

В витрине откройте `/demo/?theme=light#engineering`: семь композиций одного учебного инцидента на `Slide` и `SlideTwoCols`. «По одному в ряд» переключает сетку в колонку. Прямые ссылки: `/demo/?theme=dark#latency-chart` — график с подписями, `/demo/#light-code-diff` — правка в обеих темах. [Поля, ограничения и перенос в Slidev](skills/mishka-deck/SKILL.md#инженерные-композиции) · [Пример на bear v0.3.1](skills/mishka-deck/examples/engineering.md).

Для ручной HTML-разметки: внутри `.slide` оберните `.slide__body`, `.slide__footer` и `.slide__mascot` в один `.slide__canvas`. В React это делает `Slide`.

### Карточки публикаций

В `/demo/?theme=light#post-formats` одна запись показана тремя способами. Передайте в `post` заголовок `title`, ссылку `href` и, если есть, `date`, `readingTime`, `excerpt` и `categories`.

```tsx
<div className="post-list">
  <PostCard {...post} variant="featured" cover={{ src: '/cover.svg' }} />
  <PostCard {...post} pinned excerptLines={2} />
  <PostCard {...post} variant="compact" headingAs="h3" />
</div>
```

- `featured` — крупный заголовок, обложка над текстом. Без обложки пустого места не остаётся.
- `standard` — прежний `PostCard` по умолчанию. Если хватает места, обложка слева. Без `excerptLines` анонс виден целиком, положительное целое число задаёт предел в строках.
- `compact` — строка с разделителем, без анонса. Заголовок переносится целиком. `CompactCard` остаётся адаптером: `meta` передаётся как `date`, заголовок по умолчанию `h3` вместо `h2`.

`headingAs` принимает `h2`, `h3` или `h4`. Дату и время чтения форматирует вызывающий код. Старую строку `date="14 марта · 9 минут"` можно оставить. Если передать `readingTime` отдельно, карточка сама поставит разделитель. Во всех форматах `pinned` добавляет звезду и подпись «Закреплено» (`pinnedLabel="Pinned"` для английского текста). Рубрики ведут по своим ссылкам.

### Категории Tag и PostCard

`color` у `<Tag variant="category">`, `<Tag variant="cloud">` и категорий `PostCard` задаёт цвет круглого маркера. Шаблоны Hugo по-прежнему передают его через `style="--tag-bg: …"` на `.tag--cat`. Текст и фон берутся из `--tag-category-fg` и `--tag-category-bg`, а счётчик использует ту же пару, что и у обычного облака. Цвет можно не указывать.

### Статусы проектов

`ProjectCard` выводит язык как техническую подпись, а статус — отдельной меткой. Для `active` метки нет, у остальных статусов текст можно заменить через `statusLabel`.

### Навигация SiteHeader

```tsx
import { SiteHeader, ThemeProvider } from '@jtprogru/mishka-ds';

const nav = [
  { label: 'Записи', href: '/posts/', active: true },
  { label: 'Проекты', href: '/projects/' },
  { label: 'Об авторе', href: '/about/' },
];

<ThemeProvider>
  <SiteHeader nav={nav} mobileNav="auto" />
</ThemeProvider>
```

При ширине **самой шапки** от 768 px разделы видны рядом с логотипом. В узких колонках компоновку задаёт `mobileNav`.

| Режим | Поведение |
| --- | --- |
| `menu` (по умолчанию) | Нативная кнопка «Меню» открывает список даже без JavaScript. |
| `inline` | Разделы занимают вторую строку. Длинные подписи переносятся, при нехватке высоты список прокручивается. |
| `auto` | До гидратации работает `menu`. React измеряет ссылки с отступами и резервирует ширину дополнительных действий и переключателя темы. Если места хватает, показывает разделы открыто. |

Пустой массив убирает навигацию. Пометьте один пункт `active: true`, чтобы он получил подчёркивание и `aria-current="page"`. Если `title` передан разметкой, имя ссылки на главную можно указать в `logoLabel`. Escape закрывает раскрытое меню и возвращает фокус на «Меню».

Для **Hugo** это пример адаптации после обновления CSS, а не готовая настройка текущей темы. Сохрани оба списка из `site.Menus.main` и добавь атрибут в существующий шаблон. В конфиге задай `params.mobileNav` равным `inline` или `menu`. Без атрибута и при `auto` без измерения в JS работает `menu`.

```go-html-template
<header class="header" data-mobile-nav="{{ site.Params.mobileNav | default "menu" }}">
```

Сравнить режимы можно в `make demo`.

## Что генерирует сборка

`make build` пересоздаёт `dist/` и `demo/demo.js`. Не правь производные вручную:

- `src/styles/tokens.css` → `tokens/tokens.json` → `src/styles/themes-scoped.css`, `dist/mermaid/*.json`, `dist/unocss/index.js`.
- `scripts/gen-compat.mjs` → `src/styles/compat.css`; `scripts/gen-chroma.mjs` → `dist/chroma/chroma.css`. Оба генератора ссылаются на переменные CSS.
- `src/styles/fonts.css` → `dist/styles/fonts-hugo.css` с путями `/fonts/…`. Плоский `dist/styles/mishka-ds.css` объединяет слои в порядке `src/styles/index.css`.
- `scripts/gen-cover.mjs` → `assets/cover.svg` из токенов, знака и шрифтов. `make cover` дополнительно делает PNG, если есть `rsvg-convert`.

Шрифты собираются отдельным ручным шагом: `node scripts/gen-fonts.mjs` режет `@fontsource/ibm-plex-sans` и `@fontsource/iosevka` на unicode-range сабсеты и пишет `fonts/` вместе с `fonts.css`. Обе гарнитуры поставляются с прямыми 400 и 700. Курсив IBM Plex Sans — 400 и 700, Iosevka — только 400. Запрос `font-weight: 600` в существующих стилях не означает, что есть отдельный файл 600. Нужен `pyftsubset`; результат коммитится, поэтому обычная сборка его не требует.

По той же схеме собирается знак. Источник — артворк `brand/mishka-mark-source.svg`, из него `scripts/gen-mark-geometry.mjs` делает `src/components/markGeometry.ts`, а из геометрии — `brand/mark.svg`, `brand/logo.svg`, `brand/mascot.svg` и знак внутри `brand/card.html`. Менять надо артворк, а не производные.

## Проверка контрастов

До генерации JSON сборка запускает `scripts/check-css.mjs` — структурную проверку таблиц стилей: баланс комментариев и построчный разбор `tokens.css`. Она ловит то, чего не видит проверка контраста: `tokens.json` собирается регуляркой и битый синтаксис вокруг объявления игнорирует, а браузер по правилу восстановления теряет и мусорную строку, и соседнее с ней объявление. Ровно так однажды пропал `--chart-1` в светлой теме при зелёных проверках.

`make contrast` (`npm run contrast`) читает **готовый** `tokens/tokens.json`. `make check` его не обновляет. После правки токенов запускай `make build`, иначе можно проверить предыдущие значения.

`scripts/check-contrast.mjs` проверяет перечисленные в нём пары в обеих темах: от 4.5:1 для обычного текста и от 3:1 для крупного `--accent-600`. Для ссылок используй `--accent` (Latte: `--accent-700`, Macchiato: `--accent-300`), а не декоративный `--accent-400`. Это не аудит всей страницы: например, проверка `--c-*-text` на `--bg-elev` не измеряет заголовок `Callout` с `--fg` на смешанном фоне.

Две ошибки, которые выявила проверка:

- `--accent-600` `#209fb5` на светлом фоне давал 2.78:1 и не проходил даже AA large, хотя брендбук разрешал набирать им крупный текст. Затемнён до `#1c8a9d` — 3.59:1 на фоне страницы и 3.34 на карточке.
- `--fg-subtle` на тёмной теме давал 4.14:1 — ниже AA. Поднят до Macchiato overlay2 `#939ab7`, 5.29:1.

Для соседних серий графиков действует отдельный порог яркостного разделения 1.14:1, не норматив WCAG для текста. Порядок восьми цветов посчитан перебором всех перестановок и максимизирует минимальное расстояние сразу в обеих темах. Потолок задаёт сама палитра: акцентные тона catppuccin лежат в узкой полосе яркости, и в тёмной теме достижимый максимум — 1.15:1. Поэтому в системе жёсткое правило — цвет в графике всегда дублируется вторым различителем.

В светлой теме четыре серии пришлось успокоить отдельно. Latte отдаёт акценты в полную силу, и Red, Green, Mauve и Peach выбивались из ряда — рядом с приглушёнными Sapphire, Lavender, Yellow и Teal они резали глаз. Хрома сведена к средней по остальным сериям в OKLCH: тон сохранён, упала только насыщенность. Разделение соседей после правки — 1.21:1, выше прежнего.

Подсветка синтаксиса проверяется теми же парами: десять ролей `--syn-*` против подложки кода, обе темы. В светлой роли catppuccin пришлось затемнить — сырой `catppuccin-latte` держит AA не везде.

## Чего система не покрывает

Своего движка подсветки в пакете нет — есть раскладка ролей. `CodeBlock` красит код через `highlight.js`, если тот доступен: передан пропом `highlight`, лежит в глобальном `hljs` или установлен как пакет. Не нашлось ничего — блок рендерит простой текст, это рабочее состояние. Цвета берутся из токенов `--syn-*` и проверяются на AA вместе с остальными парами; сам `highlight.js` объявлен опциональной peer-зависимостью и в бандл не едет.

Пакет не поставляет растровых производных знака: `brand/` отдаёт вектор — `mark.svg`, `logo.svg`, `mascot.svg` и два фавикона под светлый и тёмный интерфейс. Нарезка favicon 16/32, apple-touch 180 и PWA 192/512 остаётся за площадкой. Как устроен знак и почему он одноцветный — в [BRAND.md](BRAND.md#3-идентичность-знак-логотип-маскот).

## Лицензия

Единой лицензии на репозиторий нет, условия разные по видам материалов — полностью в [LICENSE](LICENSE).

Код, токены и стили — [PolyForm Noncommercial 1.0.0](LICENSES/PolyForm-Noncommercial-1.0.0.md): бери, меняй и распространяй для любых некоммерческих целей, коммерческое использование — по отдельной письменной лицензии. Документация — CC BY-NC-SA 4.0.

Бренд — нет. Знак, маскот, фавиконы, макет визитки, геометрия в `markGeometry.ts`, `BRAND.md` и само имя «Мишка на сервере» остаются моими: всё это в разделе 2 лицензии, все права защищены. Форкать код можно, медведя в форке надо заменить на своего.

Шрифты в `fonts/` чужие: сабсеты Iosevka и IBM Plex Sans под SIL OFL 1.1, тексты лицензий лежат рядом с файлами.

Вопросы по коммерческой лицензии или разрешению на бренд — jtprogru@gmail.com, [@jtprogru](https://t.me/jtprogru).
