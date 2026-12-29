# mishka-ds

[![code: PolyForm NC 1.0](https://img.shields.io/badge/code-PolyForm%20NC%201.0-0b7285)](LICENSE)
[![brand: all rights reserved](https://img.shields.io/badge/brand-all%20rights%20reserved-24273a)](LICENSE)
[![docs: CC BY-NC-SA 4.0](https://img.shields.io/badge/docs-CC%20BY--NC--SA%204.0-7dc4e4?labelColor=1e2030)](LICENSE)
[![fonts: SIL OFL 1.1](https://img.shields.io/badge/fonts-SIL%20OFL%201.1-179299)](fonts/)
[![palette: catppuccin](https://img.shields.io/badge/palette-catppuccin-df8e1d)](BRAND.md)
[![contrast: selected pairs](https://img.shields.io/badge/contrast-selected%20pairs-589b4b)](#проверка-контрастов)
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
| Совместимость | `compat.css` (генерится) | старые имена токенов, включая алиасы подвала резюме |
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
make check      # CSS, типы, контраст и словари, без сборки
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
npm run test:behavior # витрина, темы, меню, буфер обмена, контраст, границы контента и печать
npm run test:behavior -- -g 'Контраст ·' # только матрица контраста и отрицательные примеры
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

- **Hugo** — подключение слоёв и шрифтов через `sync-ds.sh`, навигация, сетка и фильтр проектов, код с Chroma и положение кнопки копирования. Для тестовой статьи **Mermaid** 11.17.2 рисует новую схему без CDN: проверяем цвета узлов и связи, а не только наличие пререндеров блога.
- **Astro** — собранный `dist/` вместо старой версии подмодуля. Профиль и опыт, семь ссылок, текущий раздел, ширина и подвал на 320, 390, 880 и 1440 px. При печати из обеих тем проверяем, что меню скрыто, а контакт и его адрес остались.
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

Компоненты: каркас (`Container`, `Prose`, `Grid`, `PageHeader`, `SectionTitle`, `Breadcrumbs`), навигация статьи (`TableOfContents`, `HeadingAnchor`), переходы между материалами (`ArticleNavigation`, `SeriesNavigation`, `Pagination`, `SearchTrigger`), контент (`Callout`, `CodeBlock`, `InlineCode`, `Kbd`, `Collapse`, `Quote`, `ThinPlace`, `RefreshBanner`, `CtaCard`), карточки и пилюли (`PostCard`, `ProjectCard`, `CompactCard`, `Tag`, `Badge`), `Icon` и `iconPaths`, обвязка сайта (`SiteHeader`, `SiteFooter`, `BearMark`, `ThemeToggle`), слайды (`Deck`, `Slide`, `SlideCover`, `SlideSection`, `SlideFact`, `SlideStatement`, `SlideQuote`, `SlideBullets`, `SlideTwoCols`, `SlideOutro`) и печать (`Sheet`, `BusinessCard`). Плюс `ThemeProvider` с хуком `useTheme`.

### Локализация

Без `LocaleProvider` интерфейс русский. Оберни английскую часть страницы в провайдер: он добавит `div` с `lang`, не меняя язык документа или соседних блоков. Для направления текста укажи `dir="rtl"` или `dir="ltr"`. В [витрине](#локальная-витрина) открой `/demo/?theme=light&width=320#locales`.

```tsx
import { CodeBlock, LocaleProvider, ProjectCard, Tag } from '@jtprogru/mishka-ds';

<LocaleProvider locale="en-GB" messages={{ en: { copy: 'Copy command' } }}>
  <ProjectCard name="srekit" href="/projects/srekit" lang="Go" featured status="maintenance" />
  <CodeBlock lang="bash" code="srekit --help" />
  <LocaleProvider locale="ru">
    <Tag href="/tags/sre" variant="cloud" count={21}>SRE</Tag>
  </LocaleProvider>
</LocaleProvider>
```

Явная подпись (`copyLabel`, `statusLabel`, `pinnedLabel`, `logoLabel`, `label`, `aria-label`) важнее словаря. Затем идут сообщения потребителя для региона и языка, встроенные переводы региона и языка, русский текст. Вложенный провайдер наследует дополнения и может заменить отдельные ключи. Неизвестная локаль без словаря или некорректный тег возвращают `ru`. Для SSR передай серверу и клиенту одни и те же данные: провайдер не читает язык браузера. `useLocale()` возвращает `{ locale, messages }` (тип `LocaleValue`).

Словари содержат меню, доступные имена, статусы, состояния копирования, подписи врезок и диагностику слайдов. Тексты статей, названия проектов, подписи пунктов навигации, `Icon.title` и `SocialLink.label` передаёт автор. Декоративные иконки скрыты от скринридера. `lang` у `CodeBlock` означает язык подсветки, у `ProjectCard` — стек, а не локаль интерфейса.

Для третьего языка передай словарь по тегу BCP 47. Пример частичного перевода: `<LocaleProvider locale="fr-CA" messages={{ fr: { pinned: 'Épinglé' }, 'fr-CA': { menu: 'Sections' } }}>…</LocaleProvider>`. Для полного перевода скопируй `src/messages/ru.json` и проверь его через `satisfies Messages`. В `homeWithTitle` и `sectionLink` оставь `{title}`, в `partPosition` и `pagePosition` — `{current}` и `{total}`, в каждой форме `posts` — `{count}`. Список форм даёт `new Intl.PluralRules(locale).resolvedOptions().pluralCategories`. Поле `posts` заменяется целиком, нужна как минимум форма `other`.

Для Astro можно импортировать `@jtprogru/mishka-ds/messages/en.json` напрямую. Для Hugo скопируй `dist/messages/{ru,en}.json` в `data/mishka/` и читай, например, `{{ (index site.Data.mishka site.Language.Lang).menu }}` для `ru` и `en`. Это обычные JSON, не React и не замена встроенного `i18n` Hugo. `make check` и `make build` проверяют ключи, подстановки и формы обоих поставляемых словарей.

### Врезки Callout

```tsx
<Callout className="callout--compact">Окно метрики — <code>1h</code>.</Callout>
<Callout type="danger" title="Риск потери данных">
  <p>Перед удалением тома проверьте резервную копию.</p>
  <Collapse summary="Как проверить копию">Восстановите данные на отдельном томе.</Collapse>
</Callout>
```

У `note`, `tip`, `important`, `warn` и `danger` разные иконки. Без `title` React задаёт доступное имя по типу врезки: из словаря провайдера, с `lang="en"` или `lang="en-GB"` на самой врезке — на английском. Для своего перевода передайте `aria-label`. Важное действие и риск оставляйте в видимом тексте, под `Collapse` убирайте подробности.

Внутри и вне `Prose` текстовая ссылка подчёркнута, встроенный код переносится и использует `--fg` на `--code-inline-bg`. Между абзацами врезки — `--gap-sm`. Светлая заливка смешивает 6% цвета типа с `--bg-elev`, тёмная — 10%. В печати тип различим по форме чёрной иконки и тексту. Примеры: `/demo/?theme=light&width=320#callout-note`.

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

`headingAs` принимает `h2`, `h3` или `h4`. Если `date` — объект `Date`, `Intl.DateTimeFormat` выводит длинную дату в UTC. Готовые `ReactNode` и время чтения остаются как есть. Старую строку `date="14 марта · 9 минут"` можно оставить. Если передать `readingTime` отдельно, карточка сама поставит разделитель. Во всех форматах `pinned` добавляет звезду и подпись из словаря («Закреплено» или «Pinned»), `pinnedLabel` заменяет её. Рубрики ведут по своим ссылкам.

### Категории Tag и PostCard

`color` у `<Tag variant="category">`, `<Tag variant="cloud">` и категорий `PostCard` задаёт цвет круглого маркера. Шаблоны Hugo по-прежнему передают его через `style="--tag-bg: …"` на `.tag--cat`. Текст и фон берутся из `--tag-category-fg` и `--tag-category-bg`, а счётчик использует ту же пару, что и у обычного облака. Цвет можно не указывать. В облаке `Intl.NumberFormat` форматирует число, а скринридер получает счётчик с формой слова по `Intl.PluralRules`: «1 запись», «2 записи», «11 записей».

### Статусы проектов

```tsx
<ProjectCard name="srekit" href="https://github.com/jtprogru/srekit" external lang="Go" featured status="active" />
<ProjectCard name={<em>Руководство</em>} href="/guide/" status="maintenance" />
```

У карточки одна ссылка на всю площадь. Подчёркнутое имя проекта задаёт ей доступное имя, даже если передано как JSX. Не вкладывай другие ссылки и кнопки в имя, стек или описание.

Для перехода на другой сайт передай `external`: рядом с именем появится ↗, у ссылки — `rel="external"`. Компонент не задаёт `target` и не угадывает назначение по `https://`: абсолютный адрес может вести на тот же сайт. В шаблоне Hugo адрес, `target` и `rel` по-прежнему задаёт сама тема.

`ProjectCard` выводит стек как техническую подпись, а статус — отдельной меткой. Без `status` и `statusLabel` её нет. Явный `active` теперь показывает «Активен», `maintenance` — «На поддержке», `archived` — «В архиве». Свою подпись можно передать через `statusLabel`, в том числе без `status` (оформление `active`).

`featured` добавляет рекомендацию независимо от статуса. Прежний `status="featured"` по-прежнему показывает только рекомендацию и принимает `statusLabel` для неё. Если передать оба варианта одновременно, метка не дублируется.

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

### Длинная статья

Открой `/demo/?theme=light#dis` или [пример из 15 разделов](demo/article.tsx). На ширине **самой колонки** от `64rem` оглавление закреплено рядом с текстом шириной до `--content-width` (720 px). В узкой колонке под заголовком видна свёрнутая строка с текущим разделом. Раскрытый список занимает место в потоке, не перекрывая текст. Поэтому две темы рядом могут показывать узкий вариант даже на широком экране.

```tsx
const items = [
  { id: 'обзор', label: 'Обзор', level: 2 },
  { id: 'проверка', label: 'Проверка', level: 3 },
] as const;

<article>
  <h1 id="top" tabIndex={-1}>Повтор запроса</h1>
  <div className="post-layout">
    <TableOfContents items={items} contentId="body" progress />
    <Prose className="post__content" id="body">
      <h2 id="обзор" tabIndex={-1}>Обзор<HeadingAnchor targetId="обзор" label="Обзор" /></h2>
      <p>Клиент повторил запрос после тайм-аута.</p>
      <h3 id="проверка" tabIndex={-1}>Проверка<HeadingAnchor targetId="проверка" label="Проверка" /></h3>
      <p>Сверь номер заказа в обоих ответах.</p>
    </Prose>
  </div>
  <a className="post__back" href="#top">К началу статьи ↑</a>
</article>
```

- Передай `TocItem[]` в порядке чтения. `level` — уровень заголовка от 2 до 6. Движок страницы задаёт уникальный `id` без `#` и без URL-кодирования. Подписи могут повторяться. `HeadingAnchor` кодирует фрагмент, но не строит адрес из текста и не меняет `id`.
- Если заголовков меньше двух, `TableOfContents` ничего не выводит. У короткой заметки оставь только постоянные ссылки. Для длинного текста добавь оглавление и обычную ссылку наверх. Без JS работают ссылки и `details`. `tocOpen` задаёт начальное раскрытие явно; без него сервер отдаёт свёрнутый список, клиент раскрывает его в боковой колонке.
- Если движок уже знает текущий раздел, передай `currentId` без `contentId`. Иначе передай `contentId` самого текста: компонент отслеживает только указанные заголовки внутри него и меняет `aria-current="location"`, не меняя URL и фокус. Для нестандартной закреплённой шапки задай `--toc-top` на `.post-layout` и согласуй `scroll-margin-top` заголовков с `scroll-padding-top` документа.
- `progress` включай вместе с `contentId`. Индикатор появляется только при необходимости прокрутки: 0% у начала текста, 100% при появлении нижней границы текста в окне. Подвал и рекомендации оставь за пределами `Prose`. При печати остаётся одна колонка без оглавления, индикатора и ссылок навигации.
- Для перевода служебных строк добавь в полный словарь `contents`, `sectionLink` с `{title}` и `readingProgress`. У частичных словарей есть запасные переводы. `aria-label` у `HeadingAnchor` важнее словаря.

### Архив, серия и поиск

Открой `/demo/?theme=dark&width=320#material-archive`. Нажми «Найти в архиве», отправь запрос «уведомления» и открой статью на второй странице. Следующая по дате статья — про доставку, вторая часть серии — про группировку. «Вернуться к выдаче» открывает ту же страницу с тем же запросом. [Архив, выдача и серия](demo/materials.tsx) используют одни и те же три записи.

```tsx
<SeriesNavigation title="Оповещения" href="/series/alerts/" parts={parts} current={1} />
<ArticleNavigation prev={older} next={newer} />
<Pagination current={2} total={3} prev="/search/?q=алерт" next="/search/?q=алерт&page=3" />
<SearchTrigger href="/search/" />
<SearchTrigger dialogId="local-search" label="Найти в архиве" />
<dialog id="local-search" aria-label="Поиск по архиву">
  <form action="/search/" method="get">
    <label>Запрос <input name="q" type="search" /></label>
    <button type="submit">Найти</button>
    <button formMethod="dialog">Отмена</button>
  </form>
</dialog>
```

- `parts` — массив `{ title, href }` в порядке чтения. `older` и `newer` — такие же объекты, но их выбирает архив. Пропусти отсутствующего соседа. Без обоих `ArticleNavigation` ничего не выводит. На узкой колонке ссылки встают друг под другом.
- `current` отсчитывается от единицы. Текущая часть и страница — текст с `aria-current="page"`. На единственной странице остаётся «Страница 1 из 1». Для пустой выдачи покажи сообщение вместо пагинации.
- Передавай готовые адреса. При смене страницы меняй только номер, сохраняя `q` и фильтры. При новом запросе сбрасывай номер. Ссылку назад строй из тех же параметров, чтобы она работала и в новой вкладке.
- `href` работает без JS. С `dialogId` кнопка открывает нативный `dialog` в том же документе. Первым поставь поле запроса. При закрытии фокус возвращается на кнопку. В [примере](demo/materials.tsx) первое Escape закрывает окно даже при заполненном `type="search"`. Индекс и поиск по сайту остаются у Hugo.
- В полный словарь `Messages` добавь `adjacentArticles`, `previousArticle`, `nextArticle`, `series`, `partPosition`, `pagination`, `previousPage`, `nextPage`, `pagePosition`, `search`. Частичные переводы можно не менять.

### Резюме и печать

В `/demo/?theme=dark#profile` откройте опыт, затем печатную версию. Веб-резюме (`.resume`) ограничено `--resume-width` (880 px), колонка статьи — `--content-width` (720 px). Для Astro достаточно CSS, [разметка остаётся у сайта](MIGRATION.md#резюме-savinmiru--astro).

| Часть | На экране | На бумаге |
|---|---|---|
| Профиль и опыт | `PageHeader`, `SectionTitle`, список и таблица с `thead` | Заголовок держится со следующим блоком, таблица переносится по строкам |
| Навигация | `.resume__nav`: семь ссылок, `aria-current="location"` для якоря или `page` для страницы | `nav` скрыт |
| Контакты | `address.resume__contacts` в основном тексте | Телефон и почту пишите текстом. К внешним HTTP(S)-ссылкам добавляется адрес, к якорям нет |
| Инверсный подвал | `.resume__footer`: `--resume-footer-bg` и `--resume-footer-fg` | Скрыт, не оставляйте единственную копию контактов в подвале |

Для печати веб-страницы нужен `print-web.css`. Для отдельного макета A4 подключите также `print-sheet.css` или возьмите полный `styles.css`:

```tsx
<div className="sheet-preview" role="region" aria-label="Просмотр резюме" tabIndex={0}>
  <Sheet>{profile}</Sheet>
  <Sheet>{experience}</Sheet>
</div>
```

На узком экране прокручивается обёртка. У листа ширина 210 мм и минимальная высота 297 мм, поля 18 мм. При печати поля задаёт только `@page`, каждый `Sheet` начинается с новой страницы. Если содержимое длиннее страницы, оно продолжится на следующей. Для визитки используйте отдельный документ с `@page { size: 96mm 56mm; margin: 0; }`.

`--paper-bg`, `--paper-fg`, `--paper-muted`, `--paper-meta`, `--paper-link` и `--paper-border` не зависят от темы. На экране `.sheet` подставляет их в привычные `--bg`, `--fg`, `--fg-muted`, `--fg-subtle`, `--accent` и `--border`. При печати то же происходит на каждой границе темы, в том числе внутри `[data-theme]` и `html.dark`.

## Клавиатура и состояния

В [витрине](demo/demo.tsx) первый Tab показывает «К содержимому». Enter пропускает настройки и указатель. В меню выберите «Записи», затем откройте закреплённую карточку. В статье пройдите по ссылке `#` у «Расчёт burn-rate», к коду и обратно к карточке. Shift+Tab обходит те же цели в обратном порядке.

Для своей страницы поставьте `<a class="skip-link" href="#content">К содержимому</a>` перед навигацией, а `id="content" tabindex="-1"` — на единственный `main`. Так фрагмент получает фокус без лишней остановки Tab. У каждого заголовка свой `id`, даже если текст повторяется. Для ссылки `#` укажите `aria-label` с названием раздела.

| Элемент | Покой, наведение и фокус с клавиатуры | Остальные состояния |
| --- | --- | --- |
| Ссылка, якорь | Enter открывает `href`. Ссылка меняет цвет или подчёркивается, при Tab видна рамка. `#` появляется при наведении на заголовок, при фокусе и без hover на сенсорном экране | `aria-current="page"` для страницы, `location` для места на ней |
| `SiteHeader`, `Collapse` | У `summary` есть подпись и рамка фокуса. Enter или пробел меняют `open` у `details` | Раскрытие сообщает сам браузер. В React-меню Escape возвращает фокус на «Меню», выход по Tab закрывает панель |
| Карточка, тег | При наведении меняется оформление карточки или тега. Фокус главной ссылки обводит карточку, фокус рубрики — только рубрику | Ссылка в заголовке или `aria-labelledby` на видимое имя проекта. Рубрика — отдельная ссылка, не потомок основной. Закрепление и статус проекта не означают выбор |
| Кнопка, переключатель | Подпись или доступное имя, при наведении меняется фон или подчёркивание, при Tab видна рамка. Enter и пробел активируют кнопку | `:active` — момент нажатия, `aria-pressed` — выбранный режим или включённая тёмная тема. Для недоступной кнопки используйте `disabled` |
| Копирование | Кнопка с именем видна до наведения, при фокусе обведена | Пока идёт запись, `aria-disabled="true"` блокирует повтор вместе с проверкой в обработчике, фокус сохраняется. `role="status"` сообщает ожидание, успех или ошибку. При ошибке видна подсказка о ручном копировании |

Для компактных действий на сенсорном экране `--touch-target` задаёт минимум `2.75rem` (44 CSS px при базе 16 px). Это не меняет высоту строк со ссылками внутри абзацев. При `prefers-reduced-motion: reduce` карточки не сдвигаются, прокрутка мгновенная. В режиме `prefers-contrast: more` рамка копирования берёт цвет текста панели: фон кода чёрный в обеих темах. [Браузерные проверки](tests/accessibility.spec.mjs) не заменяют проверку со скринридером.

## Роли компонентов

Если нужно выделить текущий раздел, меняй `--nav-current-fg`, а не `--accent`. Например, `.header { --nav-current-fg: var(--fg); }` оставляет подчёркивание и не перекрашивает ссылки статьи. Общие значения меняй в `src/styles/tokens.css`, локальные — на самом компоненте внутри нужной темы: `var()` подставляется там, где объявлена роль.

| Основа | Роль и состояние | Компонент и потребитель |
|---|---|---|
| `--accent` на `--bg` или `--bg-elev` | `--nav-current-fg`, при наведении в шапке — `--nav-current-hover-bg` | `SiteHeader`, меню Hugo и текущий раздел `.resume__nav`. Текущий пункт подчёркнут |
| `--accent` | `--focus-ring` для `:focus-visible` | Ссылки, меню, переключатель, фильтры, копирование. На инверсном подвале — `currentColor` |
| `--fg` на `--accent-soft`, рамка `--accent` | `--card-pinned-fg/bg`, `--card-pinned-border` | `Badge` и закреплённый `PostCard` в ленте. В архиве остаются звезда и текст без рамки |
| `--fg` на `--bg-sunken` | `--tag-category-fg/bg` | Рубрики блога. `--tag-bg` красит только маркер, при наведении текст использует `--fg` на `--accent-soft` |
| `--fg` на `--accent-soft`, `--c-warn-text` на непрозрачной подложке темы, `--fg-muted` на `--bg-sunken` | Пары `--status-featured-fg/bg`, `--status-maintenance-fg/bg`, `--status-archived-fg/bg` соответственно. Для `active` — `--status-active-fg/bg` (`--fg` на `--bg-sunken`) | Метки `ProjectCard`. Подпись и пара сохраняются при наведении на карточку и фокусе |
| `--code-fg` на `--code-bg` | `--code-toolbar-fg/bg` | Язык, путь и действие `CodeBlock`, язык и кнопка Hugo. Подсветка кода использует `--syn-*` |
| `--bg` на `--accent`, при наведении на `--accent-hover` | `--cta-fg`, `--cta-bg`, `--cta-hover-bg` | Кнопка `CtaCard`. `--cta-icon-fg` по умолчанию Sapphire, `variant="telegram"` включает `--cta-telegram-icon` только для декоративной иконки |

`-fg/bg` в таблице обозначает две переменные с окончаниями `-fg` и `-bg`. У статьи своя колонка `--content-width` (720 px), у профиля и контактов — `--resume-width` (880 px). Текст профиля использует `--fg`, ссылки контактов — `--accent` и `--accent-hover`. Подвал получает инверсную пару `--resume-footer-fg/bg`. На листе и в печати действуют `--paper-*`.

Для `Deck` размеры холста задают `--slide-width` и `--slide-height`, поля — `--slide-pad-block` (3rem) и `--slide-pad-inline` (`--gap-2xl`). `--fs-display-*` остаются только на слайдах. У подписей — `--fg-muted`, у номера и подвала — `--fg-subtle`. Серии `--chart-1`…`--chart-8` различай также подписью, маркером или штрихом.

| Формат | Что получает потребитель |
|---|---|
| `dist/styles/index.css` и `mishka-ds.css` | Одни и те же слои через импорты или плоским файлом. В CSS остаются `var()`, вложенные темы, `prefers-contrast: more` и печать. Hugo выбирает [часть слоёв](MIGRATION.md#блог-jtprogru--hugo-mishka) |
| `tokens/tokens.json` | Раскрытые `color.light`, `color.dark` и шкалы для инструментов без CSS. Медиазапросы не входят в JSON |
| `dist/chroma/chroma.css` | Один набор классов на обе темы: `--code-*` и `--syn-*` для кода, `--c-danger-text` и `--c-tip-text` для удаления и добавления строк |
| `dist/mermaid/*.json` | Отдельный конфиг на тему: `--fg` для текста узлов, `--fg-muted` для линий, `--bg-elev`, `--bg-sunken`, `--accent-soft` для подложек. Различие маршрутов обозначай также подписью или пунктиром в самой схеме |
| `dist/unocss/index.js` | Ссылки на палитру, включая серии, и значения шкал. Без ролей шапки, статусов и CTA. Тема `bear v0.3.1` не подключает пресет автоматически |

[Как переходить по одному потребителю](MIGRATION.md#переход-на-роли-компонентов). Для проверки обеих сборок CSS после `make test-fixtures` запусти `npm run test:behavior -- -g 'Роли ·'`.

## Что генерирует сборка

`make build` пересоздаёт `dist/` и `demo/demo.js`. Не правь производные вручную:

- `src/styles/tokens.css` → `src/styles/themes-scoped.css` с исходными ссылками и отдельно → `tokens/tokens.json` → `dist/mermaid/*.json`, `dist/unocss/index.js`. В исходнике токенов используй прямые ссылки `var(--имя)`. Цикл или отсутствующая ссылка останавливают сборку с цепочкой имён.
- `scripts/gen-compat.mjs` → `src/styles/compat.css`; `scripts/gen-chroma.mjs` → `dist/chroma/chroma.css`. Оба генератора ссылаются на переменные CSS.
- `src/styles/fonts.css` → `dist/styles/fonts-hugo.css` с путями `/fonts/…`. Плоский `dist/styles/mishka-ds.css` объединяет слои в порядке `src/styles/index.css`.
- `scripts/gen-cover.mjs` → `assets/cover.svg` из токенов, знака и шрифтов. `make cover` дополнительно делает PNG, если есть `rsvg-convert`.

### Начертания шрифтов

Для обычного текста используй `font-weight: var(--fw-regular)` (400), для выделения — `var(--fw-bold)` (700). Оба веса есть в прямом и курсивном начертаниях у IBM Plex Sans и Iosevka. В JSON это группа `fontWeight`. Отдельного файла 600 нет: для всех 11 прежних запросов 600 Chromium выбирал IBM Plex Sans Bold.

Внутри `<strong><em><code>…</code></em></strong>` код наследует жирный курсив. Раньше Chromium выбирал Iosevka Italic 400, теперь — Iosevka Bold Italic 700. Три новых файла занимают 81 936 байт в `fonts/iosevka/`. В npm-пакет они входят дважды: в `fonts/` и `dist/fonts/`. Браузер загружает только нужные диапазоны символов из одного каталога: для латиницы и основной кириллицы вместе это 52 876 байт. Обычные комментарии в коде остаются курсивом 400.

`make css` (входит в `make check`; те же проверки есть в `make build`) проверяет веса и стили в CSS пакета и витрины. Используй отдельные свойства: из сокращений допустимо `font: inherit`. `scripts/gen-fonts.mjs --check` сверяет `fonts.css` с матрицей `@font-face`, проверяет заголовки и размеры WOFF2 без записи. После `make test-fixtures` запусти `npm run test:behavior -- -g 'Начертания ·'`: в Chromium тест сверяет имена шрифтов, которыми браузер действительно нарисовал текст.

Для пересборки шрифтов нужен `pyftsubset`. `make fonts` нарезает сабсеты `@fontsource/ibm-plex-sans` и `@fontsource/iosevka` по `unicode-range` и записывает `fonts/` и `src/styles/fonts.css`. Результат коммитится, обычной сборке `pyftsubset` не нужен.

По той же схеме собирается знак. Источник — артворк `brand/mishka-mark-source.svg`, из него `scripts/gen-mark-geometry.mjs` делает `src/components/markGeometry.ts`, а из геометрии — `brand/mark.svg`, `brand/logo.svg`, `brand/mascot.svg` и знак внутри `brand/card.html`. Менять надо артворк, а не производные.

## Проверка контрастов

До генерации JSON сборка запускает `scripts/check-css.mjs` — структурную проверку таблиц стилей: баланс комментариев и построчный разбор `tokens.css`. Она ловит то, чего не видит проверка контраста: `tokens.json` собирается регуляркой и битый синтаксис вокруг объявления игнорирует, а браузер по правилу восстановления теряет и мусорную строку, и соседнее с ней объявление. Ровно так однажды пропал `--chart-1` в светлой теме при зелёных проверках.

**Без браузера.** `make contrast` (входит в `make check`) и генератор используют один разбор `src/styles/tokens.css` из `scripts/tokens.mjs`. Проверка сравнивает результат с `tokens/tokens.json` без записи. Если JSON устарел, она показывает первую отличающуюся строку. После правки токенов запусти `make build`, затем `make check`.

`scripts/check-contrast.mjs` проверяет заданные пары непрозрачных `#RGB` и `#RRGGBB` в обеих темах и на бумаге. Это проверка значений, а не селекторов: например, `--c-*-text` проверяется на `--bg-elev`, но заголовок `Callout` использует `--fg` на смеси с цветом типа.

**В браузере.** `make test-browser` проверяет [матрицу компонентов](tests/contrast.spec.mjs) на светлом и тёмном корне, внутри противоположной темы и при `prefers-contrast: more` на корне. Для интерактивных элементов проверяются покой, наведение и фокус. В `test-results/behavior/*/contrast.txt` записаны тема, состояние, селектор, итоговые цвета текста и фона, отношение и порог.

| Пример | Что измеряем |
|---|---|
| Навигация | Текущий пункт на однородном фоне, включая наведение и фокус |
| Теги | Обычный, рубрика с цветом и без, облако и его счётчик |
| Карточки | `active`, `featured`, `maintenance`, `archived`, имя и стек проекта, закрепление, заголовок и метаданные публикации, дата в архиве |
| Код | Назначение, язык, путь, подпись переноса на панели и цвет номера на выделенной строке |
| Внутри и вне `Prose` | Заголовок, абзац, ссылка и встроенный код во всех пяти врезках; заголовок, описание и кнопка `CtaCard` |
| Витрина | Восемь подписей **под** плашками и крупное число в примере шкалы |

Порог обычного текста — 4,5:1. От 24 CSS px или от 14 pt при весе 700 и выше — 3:1. Округление только в отчёте. Для ссылок врезок есть `--callout-link`: обычный `--accent` на прежней светлой смеси `danger` (10%) давал 3,90:1.

Браузер раскрывает `color-mix()`. Тест складывает однородные слои sRGB от текста до фона страницы с учётом альфа-канала и `opacity` каждой группы. Градиенты, фоновые изображения, фильтры, маски и режимы наложения приводят к ошибке с причиной. Проверка не моделирует перекрытия соседними элементами и не подтверждает доступность всей страницы.

Две ошибки, которые выявила проверка:

- `--accent-600` `#209fb5` на светлом фоне давал 2.78:1 и не проходил даже AA large, хотя брендбук разрешал набирать им крупный текст. Затемнён до `#1c8a9d` — 3.59:1 на фоне страницы и 3.34 на карточке.
- `--fg-subtle` на тёмной теме давал 4.14:1 — ниже AA. Поднят до Macchiato overlay2 `#939ab7`, 5.29:1.

Для соседних серий графиков действует отдельный порог яркостного разделения 1.14:1, не норматив WCAG для текста. Порядок восьми цветов посчитан перебором всех перестановок и максимизирует минимальное расстояние сразу в обеих темах. Потолок задаёт сама палитра: акцентные тона catppuccin лежат в узкой полосе яркости, и в тёмной теме достижимый максимум — 1.15:1. Поэтому в системе жёсткое правило — цвет в графике всегда дублируется вторым различителем.

В светлой теме четыре серии пришлось успокоить отдельно. Latte отдаёт акценты в полную силу, и Red, Green, Mauve и Peach выбивались из ряда — рядом с приглушёнными Sapphire, Lavender, Yellow и Teal они резали глаз. Хрома сведена к средней по остальным сериям в OKLCH: тон сохранён, упала только насыщенность. Разделение соседей после правки — 1.21:1, выше прежнего.

Подсветка синтаксиса проверяется теми же парами: десять ролей `--syn-*` на обычной и выделенной строках (`--code-bg`, `--code-highlight-bg`) в обеих темах. В светлой роли catppuccin пришлось затемнить — сырой `catppuccin-latte` держит AA не везде.

## Код в технической статье

В `/demo/?theme=dark&width=320#code-block` проверьте имя контейнера в YAML, скопируйте команду и раскройте журнал. В [этом примере](demo/examples.tsx) один блок показывает, что редактировать, второй — что запустить, третий — какой результат ожидать.

```tsx
<CodeBlock kind="file" lang="yaml" filename="deploy/Production/mishka.yaml"
  code={manifest} wrap lineNumbers highlightLines={[[6, 8], 12]} />
<CodeBlock kind="command" lang="bash" code="kubectl logs -n prod pod/mishka -c app --tail=100" wrap={false} />
<Collapse summary="Журнал обработчика · 100 строк">
  <CodeBlock kind="output" code={output} lineNumbers highlightLines={[100]} wrap highlight={() => null} />
</Collapse>
```

- Прежний `<CodeBlock code={code} lang="bash" />` не получает новых элементов управления. `kind` задаёт назначение, `lang` — язык подсветки, `filename` — путь с сохранением регистра. Для `output` копирование по умолчанию выключено, включить его можно через `copyable`.
- Без `wrap` длинная строка прокручивается. `wrap` и `wrap={false}` добавляют флажок с начальным состоянием «включено» и «выключено» соответственно. Перенос и `Collapse` работают без JS.
- `lineNumbers` нумерует исходные строки с единицы. Пустая строка имеет номер, продолжение длинной — нет. Завершающий перевод строки не создаёт лишний номер. `highlightLines` принимает номера и диапазоны с обеими границами: `[[6, 8], 12]` отмечает 6, 7, 8 и 12, в том числе без нумерации. У выделения есть фон и знак ◆. В тексте статьи назовите важные строки и объясните, что в них проверить.
- При печати код переносится, флажок и кнопка скрыты. Номера и ◆ остаются. В браузерах с `::details-content` закрытый `Collapse` с `kind="output"` раскрывается на бумаге. В старых браузерах раскройте его до печати.
- В полный словарь `Messages` добавьте `command`, `file`, `output` и `wrapLines`. Для частичных переводов изменений нет.

Кнопка передаёт в Clipboard API исходную строку `code`, без пути и разметки. `copyLabel` задаёт доступное имя. Повторное нажатие во время записи не запускает вторую. При успехе появляется галочка, при отказе или отсутствии API — подсказка о ручном копировании. О состоянии сообщает `role="status"`.

Для серверной подсветки передайте синхронную функцию `highlight(code, lang)`. Она должна вернуть **доверенный HTML** с экранированным исходником или `null` для простого текста. Без неё `CodeBlock` ищет глобальный `hljs`, затем пробует загрузить `highlight.js/lib/common` в браузере. Нет библиотеки — остаётся текст. `highlight.js` — необязательная peer-зависимость, в бандл пакета не входит.

Для нумерации или выделения передавайте разметку формата highlight.js: экранированный исходник и вложенные `<span class="…">`. Подсветка выполняется для всего блока. Если токен продолжается на следующей строке, его классы сохраняются. При других тегах, незакрытых `span` или изменённом тексте эти режимы показывают исходник без подсветки. Без построчной разметки контракт `highlight` прежний.

Панель использует `--code-toolbar-fg` и `--code-toolbar-bg`, код — `--code-fg`, `--code-bg` и `--syn-*`. В Hugo нумерацию и выделение строит Chroma. [Ограничения копирования в теме](MIGRATION.md#блог-jtprogru--hugo-mishka).

## Чего система не покрывает

Пакет не поставляет растровых производных знака: `brand/` отдаёт вектор — `mark.svg`, `logo.svg`, `mascot.svg` и два фавикона под светлый и тёмный интерфейс. Нарезка favicon 16/32, apple-touch 180 и PWA 192/512 остаётся за площадкой. Как устроен знак и почему он одноцветный — в [BRAND.md](BRAND.md#3-идентичность-знак-логотип-маскот).

## Лицензия

Единой лицензии на репозиторий нет, условия разные по видам материалов — полностью в [LICENSE](LICENSE).

Код, токены и стили — [PolyForm Noncommercial 1.0.0](LICENSES/PolyForm-Noncommercial-1.0.0.md): бери, меняй и распространяй для любых некоммерческих целей, коммерческое использование — по отдельной письменной лицензии. Документация — CC BY-NC-SA 4.0.

Бренд — нет. Знак, маскот, фавиконы, макет визитки, геометрия в `markGeometry.ts`, `BRAND.md` и само имя «Мишка на сервере» остаются моими: всё это в разделе 2 лицензии, все права защищены. Форкать код можно, медведя в форке надо заменить на своего.

Шрифты в `fonts/` чужие: сабсеты Iosevka и IBM Plex Sans под SIL OFL 1.1, тексты лицензий лежат рядом с файлами.

Вопросы по коммерческой лицензии или разрешению на бренд — jtprogru@gmail.com, [@jtprogru](https://t.me/jtprogru).
